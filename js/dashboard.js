// dashboard.js — teacher/admin view: XP per student + recent session history.
// Reads the admin-only whole-collection view of progress/ and sessions/
// (see database.rules.json — only the ADMIN_EMAIL account can read these roots).

import { S, loadDashboard, adminSaveProgressPath } from './data.js';
import { liveStreak, todayKey } from './daily.js';
import { MATH_TOPIC_LABELS } from './daily-content.js';
import { esc, fmtDate } from './utils.js';
import { navTo } from './nav.js';

export function enterDashboard() {
  navTo('dashboard');
  var listEl = document.getElementById('dash-list');
  listEl.innerHTML = '<div class="dash-row"><span class="dash-name">Loading…</span></div>';
  loadDashboard().then(renderDashboard);
}

export function dashboardBackToApp() {
  navTo('home');
}

export function renderDashboard() {
  var listEl = document.getElementById('dash-list');
  var sessEl = document.getElementById('dash-sessions');
  listEl.innerHTML = '';
  sessEl.innerHTML = '';

  var users = S.dashboard.users || {};
  var progress = S.dashboard.progress || {};
  var sessions = S.dashboard.sessions || {};

  // No "list all users" API without the Admin SDK — the real roster is
  // whichever uids have actually written a progress record.
  var uids = Object.keys(progress);
  if (uids.length === 0) {
    listEl.innerHTML = '<div class="dash-row"><span class="dash-name">No student activity yet.</span></div>';
  }
  for (var i = 0; i < uids.length; i++) {
    var uid = uids[i];
    var profile = users[uid] || {};
    var name = profile.displayName || profile.email || uid.slice(0, 6);
    var recs = progress[uid] || {};
    var totalXp = 0;
    for (var key in recs) totalXp += (recs[key].xp || 0);
    var row = document.createElement('div');
    row.className = 'dash-row';
    row.innerHTML = '<span class="dash-name">' + esc(name) + '</span><span class="dash-xp">' + totalXp + ' XP</span>';
    listEl.appendChild(row);
  }

  renderDailyDashboard();
  renderBuddyDashboard();

  var allSessions = [];
  for (var uid2 in sessions) {
    var profile2 = users[uid2] || {};
    var name2 = profile2.displayName || uid2.slice(0, 6);
    var userSessions = sessions[uid2] || {};
    for (var sid in userSessions) {
      var s = userSessions[sid];
      allSessions.push({ name: name2, game: s.game, score: s.score, total: s.total, xpEarned: s.xpEarned, ts: s.ts });
    }
  }
  allSessions.sort(function(a, b) { return b.ts - a.ts; });

  if (allSessions.length === 0) {
    sessEl.innerHTML = '<div class="session-row"><span>No sessions logged yet.</span></div>';
  }
  for (var i2 = 0; i2 < Math.min(30, allSessions.length); i2++) {
    var s2 = allSessions[i2];
    var row2 = document.createElement('div');
    row2.className = 'session-row';
    row2.innerHTML = '<span>' + esc(s2.name) + ' · ' + esc(s2.game) + '</span><span>' + s2.score + '/' + s2.total + ' · +' + s2.xpEarned + 'XP · ' + fmtDate(s2.ts) + '</span>';
    sessEl.appendChild(row2);
  }
}

// ── 每日任务 habit view for parents ─────────────────────────────────────────
var WD = ['日', '一', '二', '三', '四', '五', '六'];
var TOPIC_NAMES = MATH_TOPIC_LABELS;

function shiftKey(k, n) {
  var p = k.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2] + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function renderDailyDashboard() {
  var el = document.getElementById('dash-daily');
  if (!el) return;
  var users = S.dashboard.users || {};
  var progress = S.dashboard.progress || {};
  var today = todayKey();
  var html = '';
  for (var uid in progress) {
    var recs = progress[uid] || {};
    var raw = recs.daily_meta;
    if (!raw) continue;
    var m = { streak: raw.streak || 0, lastDone: raw.lastDone || '', freezes: raw.freezes || 0 };
    var profile = users[uid] || {};
    var name = profile.displayName || profile.email || uid.slice(0, 6);

    var days = '';
    for (var i = 6; i >= 0; i--) {
      var k = shiftKey(today, -i);
      var d = recs['daily_' + k];
      var p = k.split('-');
      var dow = new Date(+p[0], +p[1] - 1, +p[2]).getDay();
      var cls = '', mark = '';
      if (d && d.complete) { cls = 'ok'; mark = '✓'; }
      else if (d) {
        var n = (d.sci && d.sci.done ? 1 : 0) + (d.math && d.math.done ? 1 : 0) + (d.chi && d.chi.done ? 1 : 0);
        if (n) { cls = 'part'; mark = n + '/3'; }
      }
      days += '<div class="dd-day ' + cls + '">' + WD[dow] + '<div>' + mark + '</div></div>';
    }

    var weak = Object.keys(raw.weak || {}).sort(function(a, b) { return raw.weak[b] - raw.weak[a]; })
      .slice(0, 3).map(function(t) { return TOPIC_NAMES[t] || t; });
    var reviewCount = Object.keys(raw.review || {}).length;

    var redeemHtml = '';
    var red = recs.daily_redeem || {};
    var rids = Object.keys(red).sort(function(a, b) { return red[b].ts - red[a].ts; });
    for (var r = 0; r < rids.length; r++) {
      var x = red[rids[r]];
      if (x.status === 'done') continue;
      redeemHtml += '<div class="dd-redeem"><span>🎁 ' + esc(x.icon || '') + ' ' + esc(x.name) + ' · ' + x.cost + '⭐ · ' + fmtDate(x.ts) + '</span>' +
        '<button onclick="markRedeemed(\'' + uid + '\',\'' + rids[r] + '\')">✅ 已兑现</button></div>';
    }

    html += '<div class="dd-card"><div class="dd-top"><span>' + esc(name) + '</span>' +
      '<span class="dd-nums">🔥 ' + liveStreak(m) + ' · ⭐ ' + (raw.stars || 0) + ' · 📅 ' + (raw.totalDays || 0) + ' 天</span></div>' +
      '<div class="dd-days">' + days + '</div>' +
      '<div class="dd-meta">最长连续 ' + (raw.best || 0) + ' 天 · 一共赚过 ' + (raw.earned || 0) + '⭐ · 待复习题 ' + reviewCount +
      (weak.length ? '<br>数学需要多练：' + esc(weak.join('、')) : '') + '</div>' +
      redeemHtml + '</div>';
  }
  el.innerHTML = html || '<div class="session-row"><span>还没有人开始每日任务。</span></div>';
}

export function markRedeemed(uid, rid) {
  adminSaveProgressPath(uid, 'daily_redeem/' + rid + '/status', 'done').then(function() {
    var recs = S.dashboard.progress[uid];
    if (recs && recs.daily_redeem && recs.daily_redeem[rid]) recs.daily_redeem[rid].status = 'done';
    renderDailyDashboard();
  renderBuddyDashboard();
  });
}

// ── what the child asked 小星 — a window into their curiosity ───────────────
function renderBuddyDashboard() {
  var el = document.getElementById('dash-buddy');
  if (!el) return;
  var users = S.dashboard.users || {};
  var progress = S.dashboard.progress || {};
  var html = '';
  for (var uid in progress) {
    var recs = progress[uid] || {};
    var qs = [];
    for (var key in recs) {
      if (key.indexOf('buddy_') !== 0) continue;
      var log = recs[key] || {};
      for (var id in log) if (log[id] && log[id].r === 'u') qs.push(log[id]);
    }
    if (!qs.length) continue;
    qs.sort(function(a, b) { return b.ts - a.ts; });
    var profile = users[uid] || {};
    var name = profile.displayName || profile.email || uid.slice(0, 6);
    html += '<div class="dd-card"><div class="dd-top"><span>' + esc(name) + '</span><span class="dd-nums">💬 ' + qs.length + ' 个问题</span></div>';
    for (var i = 0; i < Math.min(12, qs.length); i++) {
      html += '<div class="db-q"><span>' + esc(qs[i].t.length > 90 ? qs[i].t.slice(0, 90) + '…' : qs[i].t) + '</span><span class="db-ts">' + fmtDate(qs[i].ts) + '</span></div>';
    }
    html += '</div>';
  }
  el.innerHTML = html || '<div class="session-row"><span>还没有人问过小星问题。</span></div>';
}
