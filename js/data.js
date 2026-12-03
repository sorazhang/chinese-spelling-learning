// data.js — the only file that knows about Firebase paths.
// Every feature file works with plain objects on S and calls a named
// save/load function here without knowing where things live in the DB.
//
// Firebase shape (see ARCHITECTURE.md and database.rules.json):
//   vocabSets/{setId}                  -- shared, admin-writable, everyone-readable
//   users/{uid}                        -- {displayName, email} — personal, admin can read all
//   progress/{uid}/{setId_gameId}      -- {xp, streak, correct, updatedAt} — personal, admin can read all
//   sessions/{uid}/{sessionId}         -- {setId, game, score, total, xpEarned, ts} — personal, admin can read all

import { fbAuth, fbDb, ADMIN_EMAIL, ref, get, set, push, onValue } from './firebase.js';

export var S = {
  user: '',          // display name
  email: '',
  role: 'student',    // 'admin' | 'student'
  uid: null,
  pinyinOn: true,
  pinyinListeners: [], // fns to call when pinyin is toggled (each feature registers its own refresh)
  vocabSets: {},      // setId -> {label, vocab:[...], sentences:[...]}
  progress: {},        // recordId ("c4_quest") -> {xp,streak,correct,updatedAt} — current user only
  dashboard: {         // admin-only aggregate view
    users: {},          // uid -> {displayName,email}
    progress: {},        // uid -> { recordId -> record }
    sessions: {}          // uid -> { sessionId -> record }
  }
};

function progressKey(setId, game) { return setId + '_' + game; }

// ── vocab sets ──────────────────────────────────────────────────────────────
export function loadVocabSets() {
  return get(ref(fbDb, 'vocabSets')).then(function(snap) {
    S.vocabSets = snap.val() || {};
    return S.vocabSets;
  });
}

export function saveVocabSet(setId, data) {
  return set(ref(fbDb, 'vocabSets/' + setId), data);
}

// Seed data for a fresh Firebase project (nothing under vocabSets/ yet) —
// also the source of truth an admin can re-sync from at any time via
// syncVocabSets() below, e.g. when this week's homework changes.
export var DEFAULT_VOCAB_SETS = {
  c4: {
    label: '听写 (十四)',
    vocab: [
      { char: '真和假', py: 'zhēn hé jiǎ', en: 'true and false' },
      { char: '快和慢', py: 'kuài hé màn', en: 'fast and slow' },
      { char: '甜和苦', py: 'tián hé kǔ', en: 'sweet and bitter' },
      { char: '圆圆的眼睛', py: 'yuán yuán de yǎn jing', en: 'round eyes' },
      { char: '灰色的毛', py: 'huī sè de máo', en: 'grey fur' },
      { char: '肚子饿', py: 'dù zi è', en: 'hungry' },
      { char: '胖胖的身体', py: 'pàng pàng de shēn tǐ', en: 'a chubby body' },
      { char: '短短的尾巴', py: 'duǎn duǎn de wěi ba', en: 'a short tail' },
      { char: '咬了一口', py: 'yǎo le yī kǒu', en: 'took a bite' },
      { char: '躺在床上', py: 'tǎng zài chuáng shàng', en: 'lying on the bed' }
    ],
    sentences: [
      { chars: ['真', '和', '假'], py: ['zhēn', 'hé', 'jiǎ'], en: 'true and false', full: '真和假' },
      { chars: ['快', '和', '慢'], py: ['kuài', 'hé', 'màn'], en: 'fast and slow', full: '快和慢' },
      { chars: ['甜', '和', '苦'], py: ['tián', 'hé', 'kǔ'], en: 'sweet and bitter', full: '甜和苦' },
      { chars: ['圆', '圆', '的', '眼', '睛'], py: ['yuán', 'yuán', 'de', 'yǎn', 'jing'], en: 'round eyes', full: '圆圆的眼睛' },
      { chars: ['灰', '色', '的', '毛'], py: ['huī', 'sè', 'de', 'máo'], en: 'grey fur', full: '灰色的毛' },
      { chars: ['肚', '子', '饿'], py: ['dù', 'zi', 'è'], en: 'hungry', full: '肚子饿' },
      { chars: ['胖', '胖', '的', '身', '体'], py: ['pàng', 'pàng', 'de', 'shēn', 'tǐ'], en: 'a chubby body', full: '胖胖的身体' },
      { chars: ['短', '短', '的', '尾', '巴'], py: ['duǎn', 'duǎn', 'de', 'wěi', 'ba'], en: 'a short tail', full: '短短的尾巴' },
      { chars: ['咬', '了', '一', '口'], py: ['yǎo', 'le', 'yī', 'kǒu'], en: 'took a bite', full: '咬了一口' },
      { chars: ['躺', '在', '床', '上'], py: ['tǎng', 'zài', 'chuáng', 'shàng'], en: 'lying on the bed', full: '躺在床上' },
      { chars: ['哥', '哥', '可', '以', '去', '打', '扫', '客', '厅', '或', '者', '收', '拾', '房', '间'], py: ['gē', 'ge', 'kě', 'yǐ', 'qù', 'dǎ', 'sǎo', 'kè', 'tīng', 'huò', 'zhě', 'shōu', 'shi', 'fáng', 'jiān'], en: 'Older brother can go clean the living room or tidy up the room.', full: '哥哥可以去打扫客厅或者收拾房间。' },
      { chars: ['兔', '子', '的', '耳', '朵', '长', '长', '的', '眼', '睛', '红', '红', '的'], py: ['tù', 'zi', 'de', 'ěr', 'duo', 'cháng', 'cháng', 'de', 'yǎn', 'jing', 'hóng', 'hóng', 'de'], en: "The rabbit's ears are long, and its eyes are red.", full: '兔子的耳朵长长的，眼睛红红的。' }
    ]
  }
};

export function ensureSeedVocabSets() {
  if (Object.keys(S.vocabSets).length > 0) return Promise.resolve(S.vocabSets);
  var writes = [];
  for (var setId in DEFAULT_VOCAB_SETS) {
    writes.push(saveVocabSet(setId, DEFAULT_VOCAB_SETS[setId]));
  }
  return Promise.all(writes).then(loadVocabSets);
}

// Force-overwrites every vocab set in Firebase from DEFAULT_VOCAB_SETS,
// regardless of what's already there — unlike ensureSeedVocabSets, which
// only ever writes once to an empty store. This is what an admin uses to
// push a new week's homework live: update DEFAULT_VOCAB_SETS above, push
// the code, then tap "sync vocab" in the app instead of needing separate
// Firebase console access.
export function syncVocabSets() {
  var writes = [];
  for (var setId in DEFAULT_VOCAB_SETS) {
    writes.push(saveVocabSet(setId, DEFAULT_VOCAB_SETS[setId]));
  }
  return Promise.all(writes).then(loadVocabSets);
}

// ── user profile ────────────────────────────────────────────────────────────
export function saveUserProfile(uid, profile) {
  return set(ref(fbDb, 'users/' + uid), profile);
}

export function loadUserProfile(uid) {
  return get(ref(fbDb, 'users/' + uid)).then(function(snap) { return snap.val(); });
}

// ── per-user progress (xp/streak/correct) ───────────────────────────────────
export function loadProgress() {
  if (!S.uid) return Promise.resolve({});
  return get(ref(fbDb, 'progress/' + S.uid)).then(function(snap) {
    S.progress = snap.val() || {};
    return S.progress;
  });
}

export function getProgressRecord(setId, game) {
  return S.progress[progressKey(setId, game)] || { xp: 0, streak: 0, correct: 0 };
}

export function saveProgressRecord(setId, game, record) {
  var key = progressKey(setId, game);
  record.updatedAt = Date.now();
  S.progress[key] = record;
  if (!S.uid) return Promise.resolve();
  return set(ref(fbDb, 'progress/' + S.uid + '/' + key), record);
}

// Writes one leaf/sub-node under the current user's progress tree, e.g.
// 'daily_redeem/<id>' — used where the parent (admin) may also write a
// sibling field of the same record, so neither side ever overwrites the
// other's change by re-saving a whole stale record.
export function saveProgressPath(subpath, val) {
  if (!S.uid) return Promise.resolve();
  return set(ref(fbDb, 'progress/' + S.uid + '/' + subpath), val);
}

// Admin-only (enforced by database.rules.json): write one field under a
// specific student's progress tree, e.g. marking a reward as handed over.
export function adminSaveProgressPath(uid, subpath, val) {
  return set(ref(fbDb, 'progress/' + uid + '/' + subpath), val);
}

// ── session history log (append-only) ───────────────────────────────────────
export function logSession(entry) {
  if (!S.uid) return Promise.resolve();
  entry.ts = Date.now();
  return push(ref(fbDb, 'sessions/' + S.uid), entry);
}

// ── admin dashboard reads (whole-collection, admin-only per rules) ─────────
export function loadDashboard() {
  return Promise.all([
    get(ref(fbDb, 'users')).then(function(snap) { S.dashboard.users = snap.val() || {}; }),
    get(ref(fbDb, 'progress')).then(function(snap) { S.dashboard.progress = snap.val() || {}; }),
    get(ref(fbDb, 'sessions')).then(function(snap) { S.dashboard.sessions = snap.val() || {}; })
  ]).then(function() { return S.dashboard; });
}

// ── auth helpers used by auth.js/app.js ─────────────────────────────────────
export function isAdmin(email) { return email === ADMIN_EMAIL; }
