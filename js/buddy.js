// buddy.js — 小星, the AI learning buddy (chat). Talks to api/buddy.js,
// which holds the Anthropic key and the buddy's personality + safety rules.
//
// What makes it a *personal* buddy rather than a generic chatbot: every
// request carries a small profile built from the child's own data — streak,
// today's wrong answers, weak maths topics, this week's 听写 words, and what
// they asked about recently — so 小星 can say "yesterday you wondered about
// sharks…" or "let's try one more Time question".
//
// Storage: progress/{uid}/buddy_<YYYY-MM-DD>/{msgId} = {r:'u'|'a', t, ts}.
// Each message is written on its own path (saveProgressPath), so the parent
// dashboard can read the child's questions without any risk of overwrites.

import { S, saveProgressPath } from './data.js';
import { getIdToken } from './firebase.js';
import { esc, toast } from './utils.js';
import { navTo } from './nav.js';
import { getMeta, liveStreak, todayKey, getTodayRecord } from './daily.js';
import { MATH_TOPIC_LABELS } from './daily-content.js';

var busy = false;
var offline = false; // last request failed — show a gentle "try again" bubble
var returnTo = 'home'; // where the ← button goes: 'home' or 'daily'
var recognizer = null;

var CHIPS = [
  { icon: '🔬', label: '讲一个科学小秘密', text: '给我讲一个有趣的科学小秘密吧！' },
  { icon: '🔢', label: '考考我数学', text: '出一道数学题考考我，要适合小三的我。' },
  { icon: '📝', label: '帮我复习听写', text: '帮我复习这个星期的听写词语，一个一个考我。' },
  { icon: '❓', label: '我今天错的题', text: '帮我看看我今天做错的题，我想弄明白。' }
];

// ── messages ────────────────────────────────────────────────────────────────
function dayLog(k) { return S.progress['buddy_' + k] || {}; }

function todaysMessages() {
  var log = dayLog(todayKey());
  return Object.keys(log).map(function(id) { return log[id]; })
    .sort(function(a, b) { return a.ts - b.ts; });
}

function addMessage(role, text) {
  var k = todayKey();
  var id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  var msg = { r: role, t: text, ts: Date.now() };
  S.progress['buddy_' + k] = S.progress['buddy_' + k] || {};
  S.progress['buddy_' + k][id] = msg;
  saveProgressPath('buddy_' + k + '/' + id, msg);
  return msg;
}

// Child's questions from earlier days, newest first — "things they were curious about".
function recentQuestions(limit) {
  var today = todayKey(), out = [];
  var keys = Object.keys(S.progress).filter(function(k) { return k.indexOf('buddy_') === 0 && k !== 'buddy_' + today; }).sort().reverse();
  for (var i = 0; i < keys.length && out.length < limit; i++) {
    var log = S.progress[keys[i]];
    var msgs = Object.keys(log).map(function(id) { return log[id]; })
      .filter(function(m) { return m.r === 'u'; }).sort(function(a, b) { return b.ts - a.ts; });
    for (var j = 0; j < msgs.length && out.length < limit; j++) out.push(msgs[j].t);
  }
  return out;
}

// ── profile sent with every request ─────────────────────────────────────────
export function buildProfile() {
  var m = getMeta();
  var day = getTodayRecord();
  var wrong = [], doneSubjects = [];
  if (day) {
    ['sci', 'math', 'chi'].forEach(function(id) {
      var rec = day[id];
      if (!rec) return;
      if (rec.done) doneSubjects.push({ sci: 'Science', math: 'Maths', chi: '华语' }[id]);
      (rec.ans || []).forEach(function(ok, i) {
        var q = rec.qs[i];
        if (!ok && q) wrong.push(q.q + ' → ' + q.o[q.a]);
      });
    });
  }
  var weak = Object.keys(m.weak).sort(function(a, b) { return m.weak[b] - m.weak[a]; })
    .slice(0, 3).map(function(t) { return MATH_TOPIC_LABELS[t] || t; });
  var set = S.vocabSets.c4;
  return {
    name: S.user || '',
    date: todayKey(),
    streak: liveStreak(m),
    totalDays: m.totalDays,
    todayStatus: day && day.complete ? 'all 3 subjects done today' : (doneSubjects.length ? 'done so far: ' + doneSubjects.join(', ') : 'not started yet'),
    wrongToday: wrong,
    weakMath: weak,
    vocab: ((set && set.vocab) || []).map(function(v) { return v.char; }),
    recentQuestions: recentQuestions(5)
  };
}

function callBuddy(mode, messages) {
  return getIdToken().then(function(idToken) {
    return fetch('/api/buddy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: idToken, mode: mode, messages: messages, profile: buildProfile() })
    });
  }).then(function(r) {
    if (!r.ok) throw new Error('buddy ' + r.status);
    return r.json();
  }).then(function(d) {
    if (!d || !d.text) throw new Error('empty');
    return d.text;
  });
}

// A short personalised cheer for the daily-mission celebration screen.
// Resolves null on any failure — the caller just hides the bubble.
export function buddyCheer() {
  return callBuddy('cheer', []).catch(function() { return null; });
}

// ── UI ──────────────────────────────────────────────────────────────────────
export function refreshBuddyEntry() {
  var el = document.getElementById('buddy-entry');
  if (!el) return;
  var n = todaysMessages().filter(function(m) { return m.r === 'u'; }).length;
  el.innerHTML = '<div class="be-avatar">🤖</div><div class="be-main"><div class="be-title">小星 · AI 学习伙伴</div>' +
    '<div class="be-sub">' + (n ? '今天已经聊了 ' + n + ' 个问题，继续问吧！' : '有什么想知道的？问我吧！') + '</div></div><div class="be-go">💬</div>';
}

// seed: optional question to send immediately (e.g. from a wrong answer).
// from: 'home' | 'daily' — where the ← button returns to.
export function openBuddy(seed, from) {
  returnTo = from || 'home';
  navTo('buddy');
  renderChips();
  renderLog();
  if (seed) sendBuddy(seed);
  else setTimeout(function() { var i = document.getElementById('buddy-input'); if (i && window.innerWidth > 600) i.focus(); }, 50);
}

export function buddyBack() {
  stopListening();
  refreshBuddyEntry();
  if (returnTo === 'daily' && window.dailyHome) { navTo('daily'); window.dailyHome(); }
  else navTo('home');
}

function greetingBubble() {
  var m = getMeta();
  var name = S.user || '小朋友';
  var streak = liveStreak(m);
  var line = streak >= 2 ? '你已经连续学习 ' + streak + ' 天了，真了不起！' : '今天也一起学点有趣的东西吧！';
  return '嗨，' + name + '！我是小星 🌟 你的学习小伙伴。' + line + '\n科学、数学、华语，或者任何「为什么」，都可以问我哦。';
}

function bubble(role, text) {
  return '<div class="bb-row ' + (role === 'u' ? 'bb-me' : 'bb-star') + '">' +
    (role === 'u' ? '' : '<div class="bb-av">🤖</div>') +
    '<div class="bb-bubble">' + esc(text).replace(/\n/g, '<br>') + '</div></div>';
}

function renderLog() {
  var msgs = todaysMessages();
  var html = bubble('a', greetingBubble());
  for (var i = 0; i < msgs.length; i++) html += bubble(msgs[i].r, msgs[i].t);
  if (offline) html += bubble('a', '哎呀，小星现在连不上网络 😴 等一下再问我一次好吗？');
  if (busy) html += '<div class="bb-row bb-star"><div class="bb-av">🤖</div><div class="bb-bubble bb-typing"><span></span><span></span><span></span></div></div>';
  var log = document.getElementById('buddy-log');
  log.innerHTML = html;
  log.scrollTop = log.scrollHeight;
  window.scrollTo(0, document.body.scrollHeight);
  document.getElementById('buddy-chips').style.display = msgs.length ? 'none' : 'flex';
}

function renderChips() {
  document.getElementById('buddy-chips').innerHTML = CHIPS.map(function(c, i) {
    return '<button class="bb-chip" onclick="buddyChip(' + i + ')">' + c.icon + ' ' + esc(c.label) + '</button>';
  }).join('');
  var mic = document.getElementById('buddy-mic');
  mic.style.display = (window.SpeechRecognition || window.webkitSpeechRecognition) ? '' : 'none';
}

export function buddyChip(i) { sendBuddy(CHIPS[i].text); }

export function buddySubmit() {
  var input = document.getElementById('buddy-input');
  var text = input.value.trim();
  if (!text) return;
  input.value = '';
  sendBuddy(text);
}

export function buddyKey(e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); buddySubmit(); }
}

export function sendBuddy(text) {
  if (busy) return;
  text = String(text).slice(0, 500);
  addMessage('u', text);
  busy = true;
  offline = false;
  renderLog();
  var history = todaysMessages().map(function(m) { return { role: m.r === 'u' ? 'user' : 'assistant', text: m.t }; });
  callBuddy('chat', history).then(function(reply) {
    addMessage('a', reply);
  }).catch(function() {
    offline = true; // shown until the next send; not saved, so the chat history stays clean
  }).then(function() {
    busy = false;
    renderLog();
  });
}

// ── voice input (optional, where the browser supports it) ──────────────────
function stopListening() {
  if (recognizer) { try { recognizer.stop(); } catch (e) {} recognizer = null; }
  var mic = document.getElementById('buddy-mic');
  if (mic) mic.classList.remove('listening');
}

export function buddyMic() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;
  if (recognizer) { stopListening(); return; }
  recognizer = new SR();
  recognizer.lang = 'zh-CN';
  recognizer.interimResults = false;
  recognizer.maxAlternatives = 1;
  document.getElementById('buddy-mic').classList.add('listening');
  recognizer.onresult = function(ev) {
    var said = ev.results[0][0].transcript;
    var input = document.getElementById('buddy-input');
    input.value = (input.value ? input.value + ' ' : '') + said;
  };
  recognizer.onerror = function() { toast('没听清楚，可以再说一次或者打字哦'); };
  recognizer.onend = stopListening;
  try { recognizer.start(); } catch (e) { stopListening(); }
}
