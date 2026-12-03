// daily.js — 每日任务 DAILY MISSION: a small, same-every-day habit loop.
//
// Every day: 3 Science + 3 Maths + 3 华语 multiple-choice questions, each
// followed by a short "why" explanation, plus one open-ended 好奇心 (wonder)
// question to talk over with a parent. ~10 minutes. Stars are earned, saved
// up, and exchanged for real-life rewards a parent hands over.
//
// Why it's built this way (habit + learning science, kept deliberately simple):
//  - SMALL & FIXED: the same short routine every day beats long, irregular
//    sessions. Nine questions is finishable even on a tired school night.
//  - SPACED REVIEW: a bank question answered wrong comes back the next day,
//    then after 3, 7 and 14 days once it's right (Leitner boxes). A wrong
//    maths topic gets picked more often until it's answered right.
//  - EXPLAIN, DON'T JUST MARK: every answer shows a one-line "why", so a
//    wrong answer still teaches something.
//  - KIND STREAKS: a 🧊 rest card (earned every 7-day streak, max 2) covers
//    a missed day automatically, so one sick day doesn't wipe out weeks of
//    effort — streak anxiety is the #1 way habit apps lose kids.
//  - VISIBLE GROWTH: a tree that grows with total days learned (never shrinks).
//  - 陪伴: the wonder question ends with a "talk about it together" prompt.
//
// Storage (all under the existing owner-or-admin progress/{uid} subtree, so
// no database.rules.json change was needed):
//   progress/{uid}/daily_meta          -- {stars, earned, streak, best, lastDone, totalDays,
//                                          freezes, badges, seen, review, weak, wonderIdx}
//   progress/{uid}/daily_<YYYY-MM-DD>   -- that day's questions + answers (so a reload
//                                          mid-mission resumes, not regenerates)
//   progress/{uid}/daily_redeem/{id}    -- reward requests; the parent flips .status
//                                          to 'done' from the dashboard (written per-field,
//                                          see saveProgressPath in data.js)

import { S, saveProgressRecord, saveProgressPath, logSession } from './data.js';
import { esc, shuffle, toast, spawnFloater } from './utils.js';
import { navTo } from './nav.js';
import {
  SCIENCE, CHINESE, WONDERS, MATH_TOPICS, MATH_FOCUS,
  REWARDS, BADGES, TREE_STAGES, MATH_TOPIC_LABELS
} from './daily-content.js';
import { openBuddy, buddyCheer } from './buddy.js';

var N_PER_SUBJECT = 3;
var REVIEW_GAPS = [1, 3, 7, 14]; // days until a reviewed item comes back, per box
var STAR_CORRECT = 1, STAR_SUBJECT_DONE = 1, STAR_DAY_DONE = 3, STAR_WONDER = 2;
var MAX_FREEZES = 2;

export var SUBJECTS = [
  { id: 'sci', icon: '🔬', name: '科学', en: 'SCIENCE', color: '#22ffaa', lang: 'en-GB' },
  { id: 'math', icon: '🔢', name: '数学', en: 'MATHS', color: '#00f5ff', lang: 'en-GB' },
  { id: 'chi', icon: '📝', name: '华语', en: 'CHINESE', color: '#ffa500', lang: 'zh-CN' }
];
var WEEKDAY_ZH = ['日', '一', '二', '三', '四', '五', '六'];
var MATH_TOPIC_NAMES = MATH_TOPIC_LABELS;

// ── dates (local time — "today" is the child's today, not UTC's) ──────────
function keyOf(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
export function todayKey() { return keyOf(new Date()); }
function parseKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function addDays(k, n) { var d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); }
function daysBetween(a, b) { // b - a, in whole days
  var pa = a.split('-'), pb = b.split('-');
  return Math.round((Date.UTC(+pb[0], +pb[1] - 1, +pb[2]) - Date.UTC(+pa[0], +pa[1] - 1, +pa[2])) / 86400000);
}

// ── state ───────────────────────────────────────────────────────────────────
function clean(o) { return JSON.parse(JSON.stringify(o)); } // Firebase rejects `undefined`

export function getMeta() {
  var m = S.progress.daily_meta || {};
  return {
    stars: m.stars || 0, earned: m.earned || 0, streak: m.streak || 0, best: m.best || 0,
    lastDone: m.lastDone || '', totalDays: m.totalDays || 0, freezes: m.freezes || 0,
    badges: m.badges || {}, seen: m.seen || {}, review: m.review || {}, weak: m.weak || {},
    wonderIdx: m.wonderIdx || 0
  };
}
function saveMeta(m) { return saveProgressRecord('daily', 'meta', clean(m)); }

function getDay(k) { return S.progress['daily_' + (k || todayKey())] || null; }
export function getTodayRecord() { return getDay(); }
function saveDay(day) { return saveProgressRecord('daily', day.date, clean(day)); }

// Current streak as the child should see it right now: still alive if the
// last completed day was yesterday/today, or if rest cards cover the gap.
export function liveStreak(m) {
  if (!m.lastDone) return 0;
  var missed = daysBetween(m.lastDone, todayKey()) - 1;
  if (missed <= 0) return m.streak;
  return missed <= m.freezes ? m.streak : 0;
}

function treeStage(totalDays) {
  var cur = TREE_STAGES[0], next = null;
  for (var i = 0; i < TREE_STAGES.length; i++) {
    if (totalDays >= TREE_STAGES[i].n) cur = TREE_STAGES[i];
    else { next = TREE_STAGES[i]; break; }
  }
  return { cur: cur, next: next };
}

// ── question selection ──────────────────────────────────────────────────────
function prepBankQ(item, isReview) {
  var order = shuffle([0, 1, 2, 3]);
  return {
    qid: item.id, t: item.t, q: item.q, why: item.why, review: !!isReview,
    o: order.map(function(i) { return item.o[i]; }),
    a: order.indexOf(item.a)
  };
}

// Due reviews first (at most 1 per subject so a day never feels like a
// re-test), then never-seen questions, then the least-recently-seen ones.
function pickFromBank(bank, n, m, today) {
  var out = [], used = {};
  var due = bank.filter(function(x) { return m.review[x.id] && m.review[x.id].due <= today; })
    .sort(function(a, b) { return m.review[a.id].due < m.review[b.id].due ? -1 : 1; });
  if (due.length && n > 0) { out.push(prepBankQ(due[0], true)); used[due[0].id] = true; }

  var unseen = shuffle(bank.filter(function(x) { return !m.seen[x.id] && !used[x.id]; }));
  while (out.length < n && unseen.length) { var u = unseen.shift(); used[u.id] = true; out.push(prepBankQ(u, false)); }

  if (out.length < n) {
    var old = bank.filter(function(x) { return !used[x.id]; })
      .sort(function(a, b) { return (m.seen[a.id] || '') < (m.seen[b.id] || '') ? -1 : 1; });
    while (out.length < n && old.length) out.push(prepBankQ(old.shift(), false));
  }
  return out;
}

function prepMathQ(topic) {
  var g = MATH_TOPICS[topic]();
  var order = shuffle([0, 1, 2, 3]);
  return { topic: topic, t: g.t, q: g.q, why: g.why, o: order.map(function(i) { return g.o[i]; }), a: order.indexOf(0) };
}

// Warm-up times table → today's weekday focus → the weakest topic so far
// (or the other focus topic if nothing is weak).
function pickMath(m) {
  var focus = MATH_FOCUS[new Date().getDay()];
  var weakest = null, worst = 0;
  for (var t in m.weak) if (m.weak[t] > worst && MATH_TOPICS[t]) { worst = m.weak[t]; weakest = t; }
  var topics = ['timesTables', focus[0], weakest || focus[1]];
  return topics.slice(0, N_PER_SUBJECT).map(prepMathQ);
}

// One question from this week's 听写 list (ties the habit to school
// homework), the rest from the 华语 bank.
function vocabQ() {
  var set = S.vocabSets.c4;
  var v = (set && set.vocab) || [];
  if (v.length < 4) return null;
  var target = v[Math.floor(Math.random() * v.length)];
  var wrongs = shuffle(v.filter(function(x) { return x.char !== target.char; })).slice(0, 3);
  var kind = Math.floor(Math.random() * 3);
  var q, opts, correct;
  if (kind === 0) {
    q = '「' + target.char + '」是什么意思？'; correct = target.en;
    opts = [target.en].concat(wrongs.map(function(w) { return w.en; }));
  } else if (kind === 1) {
    q = '哪个词语的拼音是「' + target.py + '」？'; correct = target.char;
    opts = [target.char].concat(wrongs.map(function(w) { return w.char; }));
  } else {
    q = '哪个词语的意思是 "' + target.en + '"？'; correct = target.char;
    opts = [target.char].concat(wrongs.map(function(w) { return w.char; }));
  }
  opts = shuffle(opts);
  return {
    t: '本周听写', q: q, o: opts, a: opts.indexOf(correct),
    why: target.char + '（' + target.py + '）= ' + target.en + '。这是本周的听写词语，记得写一写！'
  };
}

function pickChinese(m, today) {
  var vq = vocabQ();
  var bank = pickFromBank(CHINESE, vq ? N_PER_SUBJECT - 1 : N_PER_SUBJECT, m, today);
  return vq ? [vq].concat(bank) : bank;
}

function newDay(today) {
  var m = getMeta();
  var sci = pickFromBank(SCIENCE, N_PER_SUBJECT, m, today);
  return {
    date: today,
    sci: { qs: sci, ans: [], done: false },
    math: { qs: pickMath(m), ans: [], done: false },
    chi: { qs: pickChinese(m, today), ans: [], done: false },
    wonder: false, complete: false, stars: 0
  };
}

function ensureToday() {
  var today = todayKey();
  var day = getDay(today);
  if (!day) { day = newDay(today); saveDay(day); }
  // Firebase drops empty arrays — restore them.
  for (var i = 0; i < SUBJECTS.length; i++) {
    var sub = day[SUBJECTS[i].id];
    if (!sub.ans) sub.ans = [];
  }
  return day;
}

// ── entry card on the student home screen ───────────────────────────────────
export function refreshDailyEntry() {
  var el = document.getElementById('daily-entry');
  if (!el) return;
  var m = getMeta();
  var day = getDay();
  var doneCount = 0;
  if (day) for (var i = 0; i < SUBJECTS.length; i++) if (day[SUBJECTS[i].id] && day[SUBJECTS[i].id].done) doneCount++;
  var stage = treeStage(m.totalDays).cur;
  var status = day && day.complete ? '✅ 今天完成啦！' : (doneCount ? '继续加油：' + doneCount + '/3' : '今天的任务等着你！');
  el.innerHTML =
    '<div class="de-tree">' + stage.icon + '</div>' +
    '<div class="de-main"><div class="de-title">每日任务 DAILY MISSION</div>' +
    '<div class="de-status">' + status + '</div></div>' +
    '<div class="de-stats"><div>🔥 ' + liveStreak(m) + '</div><div>⭐ ' + m.stars + '</div></div>';
  el.classList.toggle('de-done', !!(day && day.complete));
}

// ── daily home ──────────────────────────────────────────────────────────────
function showDailyScreen(id) {
  var screens = document.querySelectorAll('#view-daily .screen');
  for (var i = 0; i < screens.length; i++) screens[i].classList.remove('active');
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

export function enterDaily() {
  navTo('daily');
  ensureToday();
  renderDailyHome();
  showDailyScreen('daily-home');
}

export function dailyBackToApp() {
  stopSpeaking();
  refreshDailyEntry();
  navTo('home');
}

export function dailyHome() {
  stopSpeaking();
  renderDailyHome();
  showDailyScreen('daily-home');
}

function greeting() {
  var h = new Date().getHours();
  return h < 12 ? '早上好' : (h < 18 ? '下午好' : '晚上好');
}

function renderDailyHome() {
  var m = getMeta();
  var day = ensureToday();
  var now = new Date();
  var ts = treeStage(m.totalDays);

  document.getElementById('daily-greet').textContent = greeting() + '，' + (S.user || '小朋友') + '！';
  document.getElementById('daily-date').textContent =
    (now.getMonth() + 1) + '月' + now.getDate() + '日 · 星期' + WEEKDAY_ZH[now.getDay()];

  document.getElementById('daily-tree').innerHTML =
    '<div class="tree-icon">' + ts.cur.icon + '</div>' +
    '<div class="tree-name">我的学习树：' + ts.cur.name + '</div>' +
    '<div class="tree-next">' + (ts.next
      ? '再学 <b>' + (ts.next.n - m.totalDays) + '</b> 天，就会变成 ' + ts.next.icon + ' ' + ts.next.name
      : '满级啦！你是真正的学习高手 🎉') + '</div>';

  document.getElementById('daily-stats').innerHTML =
    stat('🔥', liveStreak(m), '连续天数') + stat('⭐', m.stars, '星星') +
    stat('📅', m.totalDays, '累计天数') + stat('🧊', m.freezes, '休息卡');

  // this week, Monday → Sunday
  var todayK = todayKey();
  var dow = (now.getDay() + 6) % 7; // 0 = Monday
  var weekHtml = '';
  for (var i = 0; i < 7; i++) {
    var k = addDays(todayK, i - dow);
    var d = getDay(k);
    var cls = d && d.complete ? 'wk-done' : (k === todayK ? 'wk-today' : (k < todayK ? 'wk-miss' : ''));
    weekHtml += '<div class="wk-day ' + cls + '"><div class="wk-lbl">' + WEEKDAY_ZH[(i + 1) % 7] + '</div><div class="wk-dot">' +
      (d && d.complete ? '✓' : (k === todayK ? '•' : '')) + '</div></div>';
  }
  document.getElementById('daily-week').innerHTML = weekHtml;

  var cards = '';
  for (var s = 0; s < SUBJECTS.length; s++) {
    var sub = SUBJECTS[s], rec = day[sub.id];
    var answered = rec.ans.length, right = rec.ans.filter(Boolean).length;
    var topic = sub.id === 'math'
      ? MATH_TOPIC_NAMES[MATH_FOCUS[now.getDay()][0]] + ' · ' + MATH_TOPIC_NAMES[MATH_FOCUS[now.getDay()][1]]
      : uniq(rec.qs.map(function(q) { return q.t; })).join(' · ');
    var badge = rec.done ? '<span class="mc-badge mc-ok">✅ ' + right + '/' + rec.qs.length + '</span>'
      : (answered ? '<span class="mc-badge">' + answered + '/' + rec.qs.length + '</span>' : '<span class="mc-badge mc-go">GO ▶</span>');
    cards += '<div class="mission-card' + (rec.done ? ' mc-done' : '') + '" style="--c:' + sub.color + '" onclick="startSubject(\'' + sub.id + '\')">' +
      '<div class="mc-icon">' + sub.icon + '</div>' +
      '<div class="mc-body"><div class="mc-name">' + sub.name + ' <span>' + sub.en + '</span></div><div class="mc-topic">' + esc(topic) + '</div></div>' +
      badge + '</div>';
  }
  var w = todaysWonder(m, day);
  cards += '<div class="mission-card wonder-card' + (day.wonder ? ' mc-done' : '') + '" style="--c:#ff44aa" onclick="openWonder()">' +
    '<div class="mc-icon">💡</div>' +
    '<div class="mc-body"><div class="mc-name">好奇心 <span>WONDER</span></div><div class="mc-topic">' + esc(w.q) + '</div></div>' +
    (day.wonder ? '<span class="mc-badge mc-ok">✅</span>' : '<span class="mc-badge">+' + STAR_WONDER + '⭐</span>') + '</div>';
  document.getElementById('daily-missions').innerHTML = cards;

  document.getElementById('daily-today-note').innerHTML = day.complete
    ? '🎉 今天的任务全部完成！明天见～ 已获得 <b>' + day.stars + '</b> ⭐'
    : '完成三科就能得到额外 <b>+' + STAR_DAY_DONE + '⭐</b>，还能让学习树长大！';
}

function todaysWonder(m, day) {
  var n = WONDERS.length;
  return day.wonder ? WONDERS[((m.wonderIdx - 1) % n + n) % n] : WONDERS[m.wonderIdx % n];
}

function stat(icon, n, lbl) {
  return '<div class="stat"><div class="stat-icon">' + icon + '</div><div class="stat-num">' + n + '</div><div class="stat-lbl">' + lbl + '</div></div>';
}
function uniq(a) { var o = []; for (var i = 0; i < a.length; i++) if (o.indexOf(a[i]) === -1) o.push(a[i]); return o; }

// ── quiz flow ───────────────────────────────────────────────────────────────
var cur = { subj: null, idx: 0, locked: false };

function subjectInfo(id) { for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].id === id) return SUBJECTS[i]; return null; }

export function startSubject(id) {
  var day = ensureToday();
  var rec = day[id];
  if (rec.done) { renderSubjectReview(id); return; }
  cur = { subj: id, idx: rec.ans.length, locked: false };
  showDailyScreen('daily-quiz');
  renderQ();
}

function renderQ() {
  var day = ensureToday();
  var info = subjectInfo(cur.subj);
  var rec = day[cur.subj];
  var q = rec.qs[cur.idx];
  var quiz = document.getElementById('daily-quiz');
  quiz.style.setProperty('--c', info.color);

  var dots = '';
  for (var i = 0; i < rec.qs.length; i++) {
    dots += '<div class="dot' + (i < rec.ans.length ? (rec.ans[i] ? ' correct' : ' wrong') : (i === cur.idx ? ' active' : '')) + '"></div>';
  }
  document.getElementById('dq-head').innerHTML =
    '<span class="dq-subj">' + info.icon + ' ' + info.name + ' ' + info.en + '</span><span class="dq-count">' + (cur.idx + 1) + ' / ' + rec.qs.length + '</span>';
  document.getElementById('dq-dots').innerHTML = dots;
  document.getElementById('dq-topic').textContent = q.t + (q.review ? ' · 🔁 复习' : '');
  document.getElementById('dq-text').textContent = q.q;
  document.getElementById('dq-text').className = cur.subj === 'chi' ? 'dq-zh' : '';

  var opts = '';
  for (var j = 0; j < q.o.length; j++) {
    opts += '<button class="dq-opt" onclick="answerDaily(' + j + ')"><span class="dq-letter">' + 'ABCD'[j] + '</span><span>' + esc(q.o[j]) + '</span></button>';
  }
  document.getElementById('dq-opts').innerHTML = opts;
  document.getElementById('dq-feedback').className = 'dq-feedback';
  document.getElementById('dq-feedback').innerHTML = '';
  cur.locked = false;
}

export function answerDaily(choice) {
  if (cur.locked) return;
  cur.locked = true;
  var day = ensureToday();
  var rec = day[cur.subj];
  var q = rec.qs[cur.idx];
  var ok = choice === q.a;
  var m = getMeta();
  var today = todayKey();

  rec.ans.push(ok);
  if (ok) { day.stars += STAR_CORRECT; m.stars += STAR_CORRECT; m.earned += STAR_CORRECT; }

  // spaced repetition bookkeeping
  if (q.qid) {
    m.seen[q.qid] = today;
    var r = m.review[q.qid];
    if (!ok) m.review[q.qid] = { due: addDays(today, REVIEW_GAPS[0]), box: 0 };
    else if (r) {
      var box = r.box + 1;
      if (box >= REVIEW_GAPS.length) delete m.review[q.qid];
      else m.review[q.qid] = { due: addDays(today, REVIEW_GAPS[box]), box: box };
    }
  }
  if (q.topic) {
    var w = m.weak[q.topic] || 0;
    m.weak[q.topic] = ok ? Math.max(0, w - 1) : w + 1;
    if (!m.weak[q.topic]) delete m.weak[q.topic];
  }

  var last = rec.ans.length >= rec.qs.length;
  if (last) {
    rec.done = true;
    day.stars += STAR_SUBJECT_DONE; m.stars += STAR_SUBJECT_DONE; m.earned += STAR_SUBJECT_DONE;
    var right = rec.ans.filter(Boolean).length;
    logSession({ setId: 'daily', game: 'daily-' + cur.subj, score: right, total: rec.qs.length, xpEarned: right * STAR_CORRECT + STAR_SUBJECT_DONE });
  }
  var newBadges = [];
  var freezeUsed = 0;
  if (last && !day.complete && day.sci.done && day.math.done && day.chi.done) {
    var res = completeDay(day, m);
    newBadges = res.badges; freezeUsed = res.freezeUsed;
  }
  saveMeta(m);
  saveDay(day);

  // show result
  var btns = document.querySelectorAll('#dq-opts .dq-opt');
  for (var i = 0; i < btns.length; i++) {
    btns[i].classList.add('dim');
    if (i === q.a) btns[i].classList.add('correct');
    else if (i === choice) btns[i].classList.add('wrong');
  }
  if (ok) spawnFloater('⭐');
  var fb = document.getElementById('dq-feedback');
  fb.className = 'dq-feedback show ' + (ok ? 'fb-ok' : 'fb-no');
  var nextLabel = last ? (day.complete && cur.subj && justCompleted ? '🎉 看看我的成绩' : '✅ 完成 · 回到任务') : '下一题 →';
  fb.innerHTML =
    '<div class="fb-title">' + (ok ? pick(PRAISE) + ' +' + STAR_CORRECT + '⭐' : '差一点！正确答案是 ' + 'ABCD'[q.a]) + '</div>' +
    '<div class="fb-why">💡 ' + esc(q.why) + '</div>' +
    (!ok && q.qid ? '<div class="fb-again">🔁 这题明天会再出现，到时候一定能答对！</div>' : '') +
    '<div class="dq-actions"><button class="dq-ask" onclick="askBuddyAboutQ()">🤖 问问小星' + (ok ? '' : '为什么') + '</button>' +
    '<button class="btn-primary dq-next" onclick="nextDaily()">' + nextLabel + '</button></div>';
  lastResult = { last: last, completedNow: justCompleted, badges: newBadges, freezeUsed: freezeUsed, q: q, choice: choice, ok: ok, subj: cur.subj };
  justCompleted = false;
}

var PRAISE = ['答对了！', '太棒了！', '真聪明！', 'Excellent!', '好厉害！', 'Well done!'];
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
var justCompleted = false;
var lastResult = null;

// Opens 小星 with the question just answered — the buddy explains it in a
// new way and checks understanding, instead of the child just moving on.
export function askBuddyAboutQ() {
  if (!lastResult || !lastResult.q) return;
  stopSpeaking();
  var q = lastResult.q, info = subjectInfo(lastResult.subj);
  var text = '我在做' + info.name + '题：「' + q.q + '」\n选项：' + q.o.join(' / ') + '\n' +
    (lastResult.ok
      ? '我选了「' + q.o[q.a] + '」，答对了！可以再多讲一点吗？'
      : '我选了「' + q.o[lastResult.choice] + '」，可是正确答案是「' + q.o[q.a] + '」。为什么呢？');
  openBuddy(text, 'daily');
}

export function nextDaily() {
  stopSpeaking();
  if (!lastResult) return;
  if (!lastResult.last) { cur.idx++; renderQ(); return; }
  if (lastResult.completedNow) { renderCelebrate(lastResult); showDailyScreen('daily-celebrate'); return; }
  toast(subjectInfo(cur.subj).name + ' 完成！+' + STAR_SUBJECT_DONE + '⭐ 完成奖励');
  dailyHome();
}

// Streak / tree / badges — runs once, the moment all 3 subjects are done.
function completeDay(day, m) {
  var today = day.date;
  var freezeUsed = 0;
  if (m.lastDone !== today) {
    if (!m.lastDone) m.streak = 1;
    else {
      var missed = daysBetween(m.lastDone, today) - 1;
      if (missed <= 0) m.streak += 1;
      else if (missed <= m.freezes) { m.freezes -= missed; freezeUsed = missed; m.streak += 1; }
      else m.streak = 1;
    }
    if (m.streak % 7 === 0) m.freezes = Math.min(MAX_FREEZES, m.freezes + 1);
    m.best = Math.max(m.best, m.streak);
    m.totalDays += 1;
    m.lastDone = today;
  }
  day.complete = true;
  day.stars += STAR_DAY_DONE; m.stars += STAR_DAY_DONE; m.earned += STAR_DAY_DONE;

  var newBadges = [];
  for (var i = 0; i < BADGES.length; i++) {
    var b = BADGES[i];
    if (m.badges[b.id]) continue;
    var val = b.kind === 'streak' ? m.streak : m.totalDays;
    if (val >= b.n) { m.badges[b.id] = today; newBadges.push(b); }
  }
  justCompleted = true;
  return { badges: newBadges, freezeUsed: freezeUsed };
}

function renderCelebrate(res) {
  var m = getMeta();
  var day = ensureToday();
  var ts = treeStage(m.totalDays);
  var right = 0, total = 0;
  for (var i = 0; i < SUBJECTS.length; i++) { var r = day[SUBJECTS[i].id]; right += r.ans.filter(Boolean).length; total += r.qs.length; }
  var html =
    '<div class="cel-burst">🎉</div>' +
    '<div class="cel-title">今日任务完成！</div>' +
    '<div class="cel-sub">MISSION COMPLETE</div>' +
    '<div class="cel-score">' + right + ' / ' + total + '</div>' +
    '<div class="cel-stars">今天获得 <b>' + day.stars + '</b> ⭐（含完成奖励 +' + STAR_DAY_DONE + '）</div>' +
    '<div class="cel-row"><div>🔥<b>' + m.streak + '</b><span>连续天数</span></div><div>' + ts.cur.icon + '<b>' + m.totalDays + '</b><span>学习树 · ' + ts.cur.name + '</span></div></div>';
  if (res.freezeUsed) html += '<div class="cel-note">🧊 用了 ' + res.freezeUsed + ' 张休息卡，连续记录保住啦！</div>';
  if (m.streak % 7 === 0 && m.freezes > 0) html += '<div class="cel-note">🧊 连续 ' + m.streak + ' 天！获得一张休息卡（最多 ' + MAX_FREEZES + ' 张）</div>';
  for (var b = 0; b < res.badges.length; b++) {
    html += '<div class="cel-badge"><span>' + res.badges[b].icon + '</span><div><b>新徽章！</b><br>' + esc(res.badges[b].name) + '</div></div>';
  }
  if (!day.wonder) html += '<div class="cel-note">💡 别忘了今天的好奇心问题，和爸爸妈妈聊一聊还有 +' + STAR_WONDER + '⭐</div>';
  html += '<div class="cel-cheer" id="cel-cheer" style="display:none"><div class="bb-av">🤖</div><div class="cel-cheer-text" id="cel-cheer-text"></div></div>';
  html += '<button class="btn-primary" onclick="dailyHome()">回到任务页</button>' +
    '<button class="btn-secondary" onclick="openShop()">🎁 去奖励商店</button>';
  document.getElementById('daily-celebrate-body').innerHTML = html;
  buddyCheer().then(function(text) {
    var box = document.getElementById('cel-cheer');
    if (!text || !box) return;
    document.getElementById('cel-cheer-text').textContent = '小星说：' + text;
    box.style.display = 'flex';
  });
  for (var k = 0; k < 6; k++) setTimeout(function() { spawnFloater(pick(['⭐', '🎉', '✨', '🌟'])); }, k * 180);
}

// Looking back at a finished subject (tapping a ✅ card)
function renderSubjectReview(id) {
  var day = ensureToday();
  var info = subjectInfo(id);
  var rec = day[id];
  var html = '<div class="back-btn" onclick="dailyHome()"><span class="back-arrow">←</span><span class="back-label" style="color:' + info.color + '">' + info.icon + ' ' + info.name + ' · 今日回顾</span></div>';
  for (var i = 0; i < rec.qs.length; i++) {
    var q = rec.qs[i];
    html += '<div class="rv-item ' + (rec.ans[i] ? 'rv-ok' : 'rv-no') + '"><div class="rv-q">' + (rec.ans[i] ? '✅ ' : '❌ ') + esc(q.q) + '</div>' +
      '<div class="rv-a">答案：' + esc(q.o[q.a]) + '</div><div class="rv-why">💡 ' + esc(q.why) + '</div></div>';
  }
  html += '<button class="btn-secondary" onclick="dailyHome()">← 回到任务页</button>';
  document.getElementById('daily-review-body').innerHTML = html;
  showDailyScreen('daily-review');
}

// ── wonder question ─────────────────────────────────────────────────────────
export function openWonder() {
  var m = getMeta();
  var day = ensureToday();
  var w = todaysWonder(m, day);
  document.getElementById('dw-q').textContent = w.q;
  document.getElementById('dw-en').textContent = w.en;
  document.getElementById('dw-a').textContent = w.a;
  document.getElementById('dw-talk').textContent = w.talk;
  document.getElementById('dw-answer').style.display = day.wonder ? 'block' : 'none';
  document.getElementById('dw-reveal').style.display = day.wonder ? 'none' : 'block';
  document.getElementById('dw-done').style.display = day.wonder ? 'none' : 'block';
  document.getElementById('dw-done-note').style.display = day.wonder ? 'block' : 'none';
  showDailyScreen('daily-wonder');
}

export function wonderAskBuddy() {
  var day = ensureToday();
  var w = todaysWonder(getMeta(), day);
  openBuddy('我想多知道一点：' + w.q, 'daily');
}

export function revealWonder() {
  document.getElementById('dw-answer').style.display = 'block';
  document.getElementById('dw-reveal').style.display = 'none';
}

export function finishWonder() {
  var day = ensureToday();
  if (day.wonder) return;
  var m = getMeta();
  day.wonderQ = todaysWonder(m, day).q;
  day.wonder = true;
  day.stars += STAR_WONDER;
  m.stars += STAR_WONDER; m.earned += STAR_WONDER;
  m.wonderIdx = (m.wonderIdx || 0) + 1; // tomorrow gets the next one; todaysWonder() keeps showing today's
  saveMeta(m);
  saveDay(day);
  logSession({ setId: 'daily', game: 'daily-wonder', score: 1, total: 1, xpEarned: STAR_WONDER });
  spawnFloater('💡');
  toast('好奇心 +' + STAR_WONDER + '⭐  明天还有新问题！');
  dailyHome();
}

// ── reward shop + badges ────────────────────────────────────────────────────
export function openShop() {
  renderShop();
  showDailyScreen('daily-shop');
}

function redemptions() {
  var r = S.progress.daily_redeem || {};
  return Object.keys(r).map(function(k) { var x = r[k]; x.id = k; return x; })
    .sort(function(a, b) { return b.ts - a.ts; });
}

function renderShop() {
  var m = getMeta();
  document.getElementById('shop-stars').textContent = m.stars;
  var html = '';
  for (var i = 0; i < REWARDS.length; i++) {
    var r = REWARDS[i];
    var can = m.stars >= r.cost;
    html += '<div class="shop-item' + (can ? '' : ' locked') + '">' +
      '<div class="shop-icon">' + r.icon + '</div><div class="shop-name">' + esc(r.name) + '</div>' +
      '<button class="shop-btn" ' + (can ? 'onclick="redeemReward(\'' + r.id + '\')"' : 'disabled') + '>' +
      (can ? r.cost + '⭐ 兑换' : '还差 ' + (r.cost - m.stars) + '⭐') + '</button></div>';
  }
  document.getElementById('shop-list').innerHTML = html;

  var hist = redemptions().slice(0, 8);
  document.getElementById('shop-history').innerHTML = hist.length ? hist.map(function(x) {
    return '<div class="hist-row"><span>' + esc(x.icon || '🎁') + ' ' + esc(x.name) + '</span><span class="' + (x.status === 'done' ? 'h-done' : 'h-wait') + '">' +
      (x.status === 'done' ? '✅ 已兑现' : '⏳ 等爸爸妈妈兑现') + '</span></div>';
  }).join('') : '<div class="hist-empty">还没有兑换过 — 先存星星吧！</div>';

  var bhtml = '';
  for (var b = 0; b < BADGES.length; b++) {
    var bd = BADGES[b], got = !!m.badges[bd.id];
    bhtml += '<div class="badge' + (got ? ' got' : '') + '" title="' + esc(bd.name) + '"><div class="badge-icon">' + (got ? bd.icon : '🔒') + '</div><div class="badge-name">' + esc(bd.name) + '</div></div>';
  }
  document.getElementById('shop-badges').innerHTML = bhtml;
  document.getElementById('shop-lifetime').textContent = '一共赚过 ' + m.earned + ' ⭐ · 最长连续 ' + m.best + ' 天';
}

export function redeemReward(rid) {
  var r = null;
  for (var i = 0; i < REWARDS.length; i++) if (REWARDS[i].id === rid) r = REWARDS[i];
  var m = getMeta();
  if (!r || m.stars < r.cost) return;
  if (!window.confirm('用 ' + r.cost + '⭐ 兑换「' + r.name + '」吗？')) return;
  m.stars -= r.cost;
  saveMeta(m);
  var id = 'x' + Date.now().toString(36);
  var entry = { rid: r.id, icon: r.icon, name: r.name, cost: r.cost, ts: Date.now(), status: 'pending' };
  S.progress.daily_redeem = S.progress.daily_redeem || {};
  S.progress.daily_redeem[id] = entry;
  saveProgressPath('daily_redeem/' + id, entry);
  document.getElementById('ticket-body').innerHTML =
    '<div class="ticket"><div class="ticket-top">🎟️ 兑换券 REWARD TICKET</div>' +
    '<div class="ticket-icon">' + r.icon + '</div><div class="ticket-name">' + esc(r.name) + '</div>' +
    '<div class="ticket-who">' + esc(S.user || '') + ' · ' + new Date().toLocaleDateString() + '</div>' +
    '<div class="ticket-foot">拿给爸爸妈妈看吧！🎉</div></div>' +
    '<button class="btn-primary" onclick="openShop()">好的！</button>';
  showDailyScreen('daily-ticket');
  for (var k = 0; k < 5; k++) setTimeout(function() { spawnFloater('🎁'); }, k * 200);
}

// ── read aloud (helps a P3 reader with longer English science questions) ───
function stopSpeaking() { try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {} }

export function speakDaily() {
  if (!window.speechSynthesis || !cur.subj) { toast('这个设备不支持朗读'); return; }
  var day = ensureToday();
  var q = day[cur.subj].qs[cur.idx];
  var info = subjectInfo(cur.subj);
  stopSpeaking();
  var text = q.q.replace(/（　）/g, '什么').replace(/___/g, 'blank') + '。 ' + q.o.map(function(o, i) { return 'ABCD'[i] + '， ' + o; }).join('。 ');
  var u = new SpeechSynthesisUtterance(text);
  u.lang = info.lang;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}
