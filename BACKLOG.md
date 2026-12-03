# Feature Backlog

How this works: every feature — proposed, in progress, or done — gets one
entry below. When you think of something new, add it (or ask Claude to);
when priorities shift, edit the `Priority`/`Status` line; when it ships,
check off its acceptance criteria and flip `Status` to `Done`. Nothing
lives only in chat history — if it's not here, treat it as not tracked.

**Priority**: `P0` blocking/urgent · `P1` next up · `P2` nice to have, no rush
**Status**: `Backlog` → `Ready` → `In Progress` → `Done` (or `Blocked`, with why)

---

## Open

### F-009 · Stroke order hints
- **Status:** Backlog
- **Priority:** P2
- **Acceptance:**
  - [ ] Faint stroke-order guide renders inside each box on the Handwrite canvas
  - [ ] Doesn't interfere with drawing, erasing, or AI grading
  - [ ] Toggleable, or at least unobtrusive enough to ignore
- **Notes:** From the original recommended next steps. Needs a stroke-order data source per character (e.g. HanziWriter-style stroke data) — worth scoping the data source before estimating effort.

### F-010 · Richer teacher dashboard
- **Status:** Backlog
- **Priority:** P1
- **Acceptance:**
  - [ ] Per-session drill-down (not just aggregate XP/session list) — e.g. which questions Owen got wrong in a given Quest round
  - [ ] Filterable by game and/or date range
  - [ ] Still reads only from `progress`/`sessions` already being written — no new write paths needed
- **Notes:** `js/dashboard.js` currently shows total XP per student + a flat recent-sessions list. This extends it, doesn't replace it.

### F-011 · Add a new weekly vocab set without editing code
- **Status:** Backlog
- **Priority:** P1
- **Acceptance:**
  - [ ] Admin can add a new `vocabSets/{setId}` (word list + optional sentences) from the UI, not by hand-editing `js/data.js`
  - [ ] New set becomes selectable/playable across all 5 games without further code changes
  - [ ] Existing `c4` set and all students' progress under it are unaffected
- **Notes:** Right now `DEFAULT_VOCAB_SETS` in `js/data.js` is the only seed path, and there's no set-picker UI at all — every game hardcodes `SET_ID = 'c4'`. This is really two features (admin authoring UI + a set-picker for students); may be worth splitting once scoped. F-017 solved the *pushing an edited set live* half of this — what's left is authoring without a code edit at all, plus supporting more than one set at a time.

### F-012 · Delete the legacy single-file games
- **Status:** Backlog
- **Priority:** P2
- **Acceptance:**
  - [ ] Confirm the live PWA fully covers what `char4-*.html` and `_template.html` provided
  - [ ] Remove those files and the "Superseded" section of `ARCHITECTURE.md`
- **Notes:** Deliberately left in place until the new PWA was proven out (see `ARCHITECTURE.md` §11). All 5 games are now ported and tested — this is just cleanup, do whenever.

---

## Done

### F-001 · Design system + storage-key foundation
- **Status:** Done
- **Priority:** —
- **Acceptance:**
  - [x] Shared theme/CSS/JS pattern documented (`_template.html`, superseded by `css/styles.css` once the PWA rewrite happened)
  - [x] `cls_<charset>_<game>_<metric>` localStorage convention documented (superseded by Firebase paths — see `ARCHITECTURE.md` §6)

### F-002 · Static PWA + Firebase architecture
- **Status:** Done
- **Priority:** —
- **Acceptance:**
  - [x] File layout, state pattern, window-exposure pattern documented and implemented
  - [x] `database.rules.json` implements owner-or-admin isolation for `progress`/`sessions`
  - [x] Verified without a real Firebase project via `test/run.mjs`

### F-003 · 汉字 QUEST ported to the PWA
- **Status:** Done — `js/quest.js`

### F-004 · 段落 RECALL ported to the PWA
- **Status:** Done — `js/recall.js`

### F-005 · 汉字 WALL ported to the PWA
- **Status:** Done — `js/wall.js`

### F-006 · 手写 TRACE ported to the PWA, AI grading working
- **Status:** Done — `js/handwrite.js` + `api/grade.js`
- **Notes:** AI grading proxies through a Vercel serverless function (`ANTHROPIC_API_KEY` server-side only) instead of the old client-side call. Confirmed working live.

### F-007 · 听写 DICTATION ported to the PWA
- **Status:** Done — `js/dictation.js` (same AI-grading path as Handwrite)

### F-008 · Teacher (admin) dashboard + score visibility
- **Status:** Done — `js/dashboard.js`
- **Notes:** Shows per-student total XP and a recent-sessions list across all games. See F-010 for the deeper version.

### F-013 · Deploy to a real domain
- **Status:** Done
- **Acceptance:**
  - [x] Hosted on Vercel from the `main` branch
  - [x] `chinese-spelling-learning.com` DNS pointed at Vercel via Namecheap
  - [x] Firebase Authorized Domains updated for the custom domain

### F-014 · 拼音 DINO — pinyin dodge game, 6th real game
- **Status:** Done — `js/dino.js`
- **Acceptance:**
  - [x] Perspective ("3D road") endless runner, jump every cactus, obstacles labeled with pinyin instead of blank
  - [x] Landed on mechanic B from the original draft: no jump/no-jump choice, every cactus must be jumped, the gold one matches the current target word for a score+XP bonus and picks a new target
  - [x] Speed ramps with score for difficulty progression
  - [x] XP (`floor(score/5)`) + high score + a session log entry, same pattern as Wall (`js/wall.js`)
- **Notes:** Prototyped first as standalone `dino-pinyin.html` (flat 2D) and `dino-pinyin-3d.html` (the perspective version that shipped), both still in the repo unlinked from the app. Two real bugs were caught in testing before it shipped: a units mismatch made the first cactus-speed tuning ~6x too fast, and the jump-arc physics briefly had duplicate/conflicting integration code.

### F-015 · Spaceship game-select hub — "Fly there" alternate navigation
- **Status:** Done — `js/spacehub.js`
- **Acceptance:**
  - [x] Added as a second option alongside the flat grid (a "🚀 OR FLY THERE INSTEAD" button on the home screen), not a full replacement — a returning student can still just tap a card
  - [x] One planet per entry in `nav.js`'s `GAMES` list (now includes Dino), using each game's real accent color
  - [x] Landing on a planet actually launches that game for real (`navTo(id)` + `enter_<id>()`, the exact same call the flat grid's cards make) — the prototype's version only linked out to the homepage
  - [x] Dodgeable asteroids with a 3-shield HUD; losing all shields resets the current approach rather than the whole journey
- **Notes:** Prototyped first as standalone `space-hub.html`, still in the repo unlinked from the app. One real bug caught in testing before it shipped: the "have you arrived" check compared the planet's rendered radius against a threshold it could mathematically never reach, so the ship would fly forever and never land.

### F-016 · 汉字 CLAW — claw machine + read-aloud pronunciation check, 7th real game
- **Status:** Done — `js/claw.js`
- **Acceptance:**
  - [x] Canvas claw machine: move left/right, drop to catch a word tile from a face-down pile (revealed only after catching, not shown in advance)
  - [x] Read-aloud check via the Web Speech API, transcript graded by Claude through `/api/grade`'s new text-only path (no image) — first game to grade something other than a photo
  - [x] Self-grade buttons always visible alongside the mic (not just as an error fallback) since speech recognition support varies a lot by browser/device
  - [x] XP + high score ("best caught") + a session log entry once the round (all 10 words) completes, same pattern as the other games
- **Notes:** Prototyped first as standalone `claw-machine-draft.html`. Two rounds of user feedback on the draft before building the real version: words were shown face-up in the pile (fixed to face-down, revealed only on catch) and the mic appeared to hang forever when speech recognition got no response (fixed with a 6s timeout that falls back to self-grade — this also surfaced that Claude artifacts sandbox microphone access entirely, so the mic itself could only be verified once deployed). Testing this one required real debugging, not just code review: `js/claw.js`'s `nextClawRound()` re-centers the claw after every catch, which broke an initial incremental-sweep test strategy that assumed continuous position tracking (caught only 6/10) — fixed by having every drop attempt independently re-establish position from the left clamp before moving to its target column.

### F-017 · Weekly vocab update mechanism + 听写(十三)《寻路大挑战》 content
- **Status:** Done — `syncVocabSets()` in `js/data.js`
- **Acceptance:**
  - [x] `c4`'s content replaced with this week's actual homework (10 words + 2 sentences, transcribed from a photo of the worksheet — see BACKLOG history for what F-011 still needs beyond this)
  - [x] Admin-only "🔄 SYNC THIS WEEK'S VOCAB" button on the home screen force-writes `DEFAULT_VOCAB_SETS` to Firebase and reloads — unlike `ensureSeedVocabSets()`, which only ever writes once to an empty store
  - [x] Existing progress under `c4` (already-earned XP, session history) is untouched — only the vocab content changes, not the set id or any student's saved data
- **Notes:** This is *not* the no-code authoring UI F-011 originally asked for — updating the word list still means editing `DEFAULT_VOCAB_SETS` in code and pushing. What it solves is the other half: getting an already-edited set into the *live* database without needing separate Firebase console access, which is the part that would otherwise block every single week's homework update. F-011 is still open for the actual authoring-without-code-edits + multi-set-picker UI.
- **Update (听写十四):** Content refreshed a second time using this same mechanism — `c4` now holds 真和假/快和慢/甜和苦/圆圆的眼睛/灰色的毛/肚子饿/胖胖的身体/短短的尾巴/咬了一口/躺在床上 plus two sentences (哥哥…, 兔子…), replacing 听写十三. Confirms the sync mechanism works for repeat weekly updates, not just the first one.

### F-018 · 每日任务 Daily Mission — P3 Science / Maths / 华语 daily habit + rewards
- **Status:** Done — `js/daily.js` + `js/daily-content.js`
- **Acceptance:**
  - [x] Each day: 3 Science + 3 Maths + 3 华语 multiple-choice questions with a "why" explanation after every answer, plus one open-ended 好奇心 question to discuss with a parent
  - [x] Content follows the Singapore MOE P3 syllabuses (Science/Maths in English as taught in school); one 华语 question per day comes from this week's 听写 vocab set
  - [x] Wrong bank questions come back via spaced review (1 → 3 → 7 → 14 days); weak maths topics are picked more often; maths is generated so it never runs out
  - [x] Stars per correct answer + subject/day/wonder bonuses; streak with 🧊 rest cards (earned every 7 days, max 2); a growth tree by total days; 11 badges
  - [x] Reward shop (parent-editable list in `REWARDS`); redeeming shows a ticket and the parent marks it handed over from the dashboard
  - [x] Dashboard shows each student's streak, stars, last 7 days, weak maths topics and pending rewards
  - [x] No `database.rules.json` change needed — everything lives under the existing `progress/{uid}` subtree
- **Notes:** To add questions, append to `SCIENCE`/`CHINESE`/`WONDERS` with NEW ids (never reuse an id — they're keys in the review queue). To change rewards or their star prices, edit `REWARDS`. Possible follow-ups: parent-editable rewards from the UI, a P4 content bank once the school year rolls over.

### F-019 · 小星 — AI learning buddy (个人成长 AI 学习伙伴)
- **Status:** Done — `js/buddy.js` + `api/buddy.js`
- **Acceptance:**
  - [x] Chat with 小星 from the home screen; quick-start chips (science secret, maths quiz, 听写 review, today's wrong questions); optional voice input
  - [x] 「问问小星」 after every Daily Mission answer and on the wonder question opens the chat with that question already asked
  - [x] Replies are personalised from the child's own data and follow a guide-don't-tell teaching style with child-safety rules
  - [x] Personalised cheer on the daily celebration screen
  - [x] Parent dashboard shows what the child asked
  - [x] Endpoint only serves signed-in users (Firebase ID token check); degrades gracefully when the AI is unreachable
- **Notes:** Needs `ANTHROPIC_API_KEY` in Vercel (same as AI grading). Ideas: weekly AI-written growth report for parents; 小星 suggesting which game to play based on weak words; reading 小星's replies aloud.

