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
    label: '听写 (十三) · 寻路大挑战',
    vocab: [
      { char: '养鱼和虾', py: 'yǎng yú hé xiā', en: 'raising fish and shrimp' },
      { char: '一片森林', py: 'yī piàn sēn lín', en: 'a forest' },
      { char: '走过木桥', py: 'zǒu guò mù qiáo', en: 'walk across a wooden bridge' },
      { char: '沿着小路', py: 'yán zhe xiǎo lù', en: 'along the small path' },
      { char: '去沙滩', py: 'qù shā tān', en: 'go to the beach' },
      { char: '一棵大树', py: 'yī kē dà shù', en: 'a big tree' },
      { char: '一张地图', py: 'yī zhāng dì tú', en: 'a map' },
      { char: '请人指路', py: 'qǐng rén zhǐ lù', en: 'ask someone for directions' },
      { char: '急忙回家', py: 'jí máng huí jiā', en: 'hurry home' },
      { char: '非常漂亮', py: 'fēi cháng piào liang', en: 'very beautiful' }
    ],
    sentences: [
      { chars: ['养', '鱼', '和', '虾'], py: ['yǎng', 'yú', 'hé', 'xiā'], en: 'raising fish and shrimp', full: '养鱼和虾' },
      { chars: ['一', '片', '森', '林'], py: ['yī', 'piàn', 'sēn', 'lín'], en: 'a forest', full: '一片森林' },
      { chars: ['走', '过', '木', '桥'], py: ['zǒu', 'guò', 'mù', 'qiáo'], en: 'walk across a wooden bridge', full: '走过木桥' },
      { chars: ['沿', '着', '小', '路'], py: ['yán', 'zhe', 'xiǎo', 'lù'], en: 'along the small path', full: '沿着小路' },
      { chars: ['去', '沙', '滩'], py: ['qù', 'shā', 'tān'], en: 'go to the beach', full: '去沙滩' },
      { chars: ['一', '棵', '大', '树'], py: ['yī', 'kē', 'dà', 'shù'], en: 'a big tree', full: '一棵大树' },
      { chars: ['一', '张', '地', '图'], py: ['yī', 'zhāng', 'dì', 'tú'], en: 'a map', full: '一张地图' },
      { chars: ['请', '人', '指', '路'], py: ['qǐng', 'rén', 'zhǐ', 'lù'], en: 'ask someone for directions', full: '请人指路' },
      { chars: ['急', '忙', '回', '家'], py: ['jí', 'máng', 'huí', 'jiā'], en: 'hurry home', full: '急忙回家' },
      { chars: ['非', '常', '漂', '亮'], py: ['fēi', 'cháng', 'piào', 'liang'], en: 'very beautiful', full: '非常漂亮' },
      { chars: ['虽', '然', '我', '们', '没', '有', '得', '到', '第', '一', '名', '但', '是', '仍', '然', '很', '开', '心'], py: ['suī', 'rán', 'wǒ', 'men', 'méi', 'yǒu', 'dé', 'dào', 'dì', 'yī', 'míng', 'dàn', 'shì', 'réng', 'rán', 'hěn', 'kāi', 'xīn'], en: "Although we didn't get first place, we were still very happy.", full: '虽然我们没有得到第一名，但是仍然很开心。' },
      { chars: ['放', '学', '后', '我', '们', '一', '起', '讨', '论', '功', '课'], py: ['fàng', 'xué', 'hòu', 'wǒ', 'men', 'yī', 'qǐ', 'tǎo', 'lùn', 'gōng', 'kè'], en: 'After school, we discuss our homework together.', full: '放学后，我们一起讨论功课。' }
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
