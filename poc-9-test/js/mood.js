/* Rising Together POC-9 — Mood / format engine, Spinoff Agenda
 * item 2, 2026-12-03. Tools only, no scene.
 *
 * Take (agenda item 2): one engine that switches format by the
 * mood of the moment, so episodes do not all feel the same:
 * warm-nostalgic, arcade-excitement, exploratory-diorama,
 * playful-chat, plus two more. The 50-episode list is a catalogue
 * of spinoff leads, not a build list.
 *
 * Spinoff (agenda item 2): play the same story moment in
 * different moods and formats — scroll, a timed run, a diorama
 * grid, a chat, a two-player handoff, a quiet run. Dynamic, not
 * push. The visitor picks a mood; the same moment renders in
 * that mood and format.
 *
 * POC proof (agenda item 2): a mood setting that actually changes
 * format, timing, and HUD — each of the 6 formatTypes
 * demonstrated once. A single-format pass does not count.
 *
 * What this build is, plainly:
 * - A "Mood — TEST" sheet inside the test shell, opened by a
 *   "Mood" button in the Today strip, next to Half-card.
 * - Six moods, each with its own formatType, its own timing, its
 *   own HUD line, and its own accent taken from the one decided
 *   palette, Shenmue warmth. No new art, no new colour: the
 *   15-figure strip, mascots MASCOT-01 / MASCOT-02, and the
 *   Shenmue warmth palette only.
 * - The same story moment in every mood: visit the five places
 *   in order — the fence trade, Miki's lost ball, Rin's jacket,
 *   Mrs. Umi's wall, and the ridge. The mood changes how it is
 *   shown, how long it runs, and what the HUD says — never what
 *   the moment is.
 * - Format, timing, and HUD, per mood:
 *   warm-nostalgic — scroll — 60 seconds — a slow vertical list
 *   arcade-excitement — timed — 20 seconds — a fast row, big timer
 *   exploratory-diorama — diorama — 45 seconds — a grid to look over
 *   playful-chat — chat — 45 seconds — the taps read as replies
 *   steady-handoff — handoff — 60 seconds — the last shape needs
 *     a partner tap, so it cannot finish solo
 *   quiet-focus — quiet — no timer — one shape at a time, no clock
 * - Return/resume: closing the sheet returns to the shell, and
 *   the last mood run is remembered in the one device save
 *   (RT.setLastMood), so the next open says what happened last.
 *   A deep link with a format parameter (?mood=1&format=<id>)
 *   lands on the mood sheet in that mood.
 *
 * What this sheet does NOT do: no Flex card is sent.
 * No Rich Menu is created, set, or changed here. No webhook is
 * deployed, no push, no broadcast, no notification, no message.
 * The timer is a display countdown
 * only (setInterval, stopped on done / time-out / close) — it
 * sends nothing and it does not push the visitor anywhere. The
 * quiet mood has no timer at all.
 *
 * Node: require('./mood.js'). Browser: window.RTmood.
 * Self-initialising on DOMContentLoaded; it does not touch app.js.
 */
'use strict';

/* Nothing is sent from this sheet. Stated in the code, in the
 * sheet, and in the tests — the same sentence in all three places. */
var NO_SEND_NOTE = 'Nothing is sent from this sheet — no push, no broadcast, no notification, no message. The preview above is a preview only, NOT sent.';
var NOT_SENT_LABEL = 'NOT sent in this build — preview only.';

/* The one story moment, in every mood: visit the five places in
 * order. STEPS are the five places, by letter only; STEP_PLACES
 * names each place with its story title. */
var STEPS = ['A', 'B', 'C', 'D', 'E'];
var STEP_PLACES = {
  'A': 'The fence trade',
  'B': "Miki's lost ball",
  'C': 'The jacket that fits nobody',
  'D': "Mrs. Umi's wall of promises",
  'E': 'The ridge that gave its soil'
};
function stepTitle(letter) {
  return STEP_PLACES[letter] || null;
}
var MOMENT_TITLE = 'Five places — visit them in order';

/* The six moods. Each one names its formatType, its timing in
 * seconds (0 means no timer — the quiet mood), its HUD line, and
 * its accent. Every accent is a hex already in the one decided
 * palette, Shenmue warmth (js/engine.js PALETTES): cedar, muted
 * sage, slate twilight, warm tungsten, golden-hour light,
 * mahogany. No new colour. */
var MOODS = [
  { id: 'warm-nostalgic', label: 'Warm-nostalgic', formatType: 'scroll',
    seconds: 60, layout: 'mood-scroll', accent: '#8A6B4F',
    hud: 'Take your time — scroll through the places, one by one.',
    blurb: 'Slow, warm, one place at a time down the list.' },
  { id: 'arcade-excitement', label: 'Arcade-excitement', formatType: 'timed',
    seconds: 20, layout: 'mood-timed', accent: '#FFB85C',
    hud: 'Fast — 20 seconds, tap in order, watch the clock.',
    blurb: 'Quick and bright, the clock front and centre.' },
  { id: 'exploratory-diorama', label: 'Exploratory-diorama', formatType: 'diorama',
    seconds: 45, layout: 'mood-diorama', accent: '#3A4A5E',
    hud: 'Look over the grid — tap each place where it sits.',
    blurb: 'A small grid to look over before each tap.' },
  { id: 'playful-chat', label: 'Playful-chat', formatType: 'chat',
    seconds: 45, layout: 'mood-chat', accent: '#8A9A7B',
    hud: 'Chat back and forth — each tap is a reply.',
    blurb: 'The taps read as replies in a chat.' },
  { id: 'steady-handoff', label: 'Steady-handoff', formatType: 'handoff',
    seconds: 60, layout: 'mood-handoff', accent: '#6B3A2A',
    hud: 'Two taps each — the last place needs a partner tap.',
    blurb: 'Places A to D are yours; the ridge needs a partner tap.' },
  { id: 'quiet-focus', label: 'Quiet-focus', formatType: 'quiet',
    seconds: 0, layout: 'mood-quiet', accent: '#E8A85C',
    hud: 'Quiet — no timer, one place at a time.',
    blurb: 'No clock at all, one place shown at a time.' }
];
var DEFAULT_MOOD = 'warm-nostalgic';

function moodFor(id) {
  for (var i = 0; i < MOODS.length; i++) {
    if (MOODS[i].id === id) { return MOODS[i]; }
  }
  return null;
}
function moodLineFor(id) {
  var m = moodFor(id) || moodFor(DEFAULT_MOOD);
  return 'Mood: ' + m.label + ' — ' + m.formatType + ' format, ' +
    (m.seconds > 0 ? m.seconds + ' seconds.' : 'no timer.');
}
/* The six formatTypes, in mood order. All six must be distinct —
 * a single-format pass does not count (agenda item 2). */
function formatTypes() {
  return MOODS.map(function (m) { return m.formatType; });
}
/* Timing for a mood, in seconds. 0 means no timer (quiet-focus). */
function timingFor(id) {
  var m = moodFor(id) || moodFor(DEFAULT_MOOD);
  return m.seconds;
}
/* The HUD line for a mood. */
function hudFor(id) {
  var m = moodFor(id) || moodFor(DEFAULT_MOOD);
  return m.hud;
}
/* The accent hex for a mood — always a Shenmue warmth hex. */
function accentFor(id) {
  var m = moodFor(id) || moodFor(DEFAULT_MOOD);
  return m.accent;
}
/* The layout class for a mood — the sheet carries it, and the
 * styles re-flow the same five step buttons. */
function layoutFor(id) {
  var m = moodFor(id) || moodFor(DEFAULT_MOOD);
  return m.layout;
}

/* Seconds left on the timed run, clamped to 0..seconds.
 * startedMs / nowMs are epoch milliseconds. A mood with 0
 * seconds has no timer: this returns 0 and never counts down.
 * Never throws. */
function remainingSec(startedMs, nowMs, seconds) {
  if (typeof seconds !== 'number' || seconds <= 0) { return 0; }
  if (typeof startedMs !== 'number' || typeof nowMs !== 'number' ||
      !isFinite(startedMs) || !isFinite(nowMs)) {
    return seconds;
  }
  var elapsed = Math.floor((nowMs - startedMs) / 1000);
  if (elapsed < 0) { elapsed = 0; }
  var left = seconds - elapsed;
  return (left < 0) ? 0 : left;
}

/* The next place letter the moment expects, or null when all five
 * are visited. taps is the list of letters tapped so far, in order. */
function nextExpected(taps) {
  var list = Array.isArray(taps) ? taps : [];
  if (list.length >= STEPS.length) { return null; }
  return STEPS[list.length];
}

/* One tap on a place letter, in a mood. Returns
 * { ok, taps, done, reason }. Wrong order and repeats are refused
 * — the taps list is unchanged and the reason says why. In the
 * handoff mood, the ridge (E) needs a partner tap first: without it the
 * tap is refused with reason 'needs-partner', so the moment
 * cannot finish solo. Never throws. */
function tapStep(taps, letter, moodId, partnerTapped) {
  var list = Array.isArray(taps) ? taps.slice() : [];
  var want = nextExpected(list);
  if (want === null) {
    return { ok: false, taps: list, done: true, reason: 'already-done' };
  }
  if (letter !== want) {
    if (list.indexOf(letter) !== -1) {
      return { ok: false, taps: list, done: false, reason: 'already-tapped' };
    }
    return { ok: false, taps: list, done: false, reason: 'wrong-order' };
  }
  if (moodId === 'steady-handoff' && letter === 'E' && !partnerTapped) {
    return { ok: false, taps: list, done: false, reason: 'needs-partner' };
  }
  list.push(letter);
  return { ok: true, taps: list, done: list.length === STEPS.length, reason: 'tapped' };
}

/* The run state from the taps so far and the seconds left:
 * 'done' when all five are tapped, 'timed-out' when the timer hit
 * zero first, 'in-progress' otherwise. A mood with no timer
 * (seconds 0) never times out. Never throws. */
function runState(taps, secondsLeft, seconds) {
  var list = Array.isArray(taps) ? taps : [];
  if (list.length >= STEPS.length) { return 'done'; }
  if (typeof seconds === 'number' && seconds > 0 &&
      typeof secondsLeft === 'number' && secondsLeft <= 0) {
    return 'timed-out';
  }
  return 'in-progress';
}

function progressLine(taps, moodId) {
  var list = Array.isArray(taps) ? taps : [];
  var m = moodFor(moodId) || moodFor(DEFAULT_MOOD);
  if (!list.length) {
    return m.label + ' — visited: none yet — the fence trade first, then the other four places, in order.';
  }
  var titles = list.map(function (l) { return stepTitle(l); });
  var next = nextExpected(list);
  return m.label + ' — visited: ' + titles.join(', ') + ' — next: ' + (next ? stepTitle(next) : 'done') + '.';
}
function timerLine(secondsLeft, moodId) {
  var m = moodFor(moodId) || moodFor(DEFAULT_MOOD);
  if (m.seconds <= 0) { return 'No timer in this mood.'; }
  return secondsLeft + ' seconds left — ' + m.label + '.';
}
function startHint(moodId) {
  var m = moodFor(moodId) || moodFor(DEFAULT_MOOD);
  if (m.seconds <= 0) { return 'Tap the fence trade to start — no timer in this mood.'; }
  return 'Tap the fence trade to start the ' + m.seconds + '-second timer.';
}

/* The deep link for a mood: the test LIFF URL with
 * ?episode=1&mood=1&format=<mood id>. liffUrl is RTtalk.LIFF_URL. */
function moodLink(liffUrl, moodId) {
  var base = (typeof liffUrl === 'string' && liffUrl) ? liffUrl : '';
  var m = moodFor(moodId) || moodFor(DEFAULT_MOOD);
  return base + '?episode=1&mood=1&format=' + m.id;
}

/* Read a ?mood= deep link from ONE source only: the page query
 * wins wholly, else liff.state wholly, never a merge — the same
 * single-source rule as parseHalfcardParam in js/halfcard.js and
 * parseDeepLink in js/liff.js. Returns { open: true, format }
 * when the link names a real mood, or null. Never throws. */
function parseMoodParam(search, liffState) {
  function readOne(q) {
    if (!q || typeof q !== 'string') { return null; }
    try {
      var s = q.charAt(0) === '?' ? q.slice(1) : q;
      var params = new URLSearchParams(s);
      if (params.get('mood') !== '1') { return null; }
      var format = params.get('format');
      if (!moodFor(format)) { return null; }
      return { open: true, format: format };
    } catch (e) { return null; }
  }
  var fromSearch = readOne(search);
  if (fromSearch) { return fromSearch; }
  return readOne(liffState);
}

/* The record saved for return/resume: one string
 * 'mood:<mood id>:<result>:<date>', result 'done', 'timed-out',
 * or 'left'. A plain string — the engine stores it as-is in the
 * one device save (RT.setLastMood) and validates it there.
 * Returns the string, or null when the mood or date is not real. */
function recordFor(moodId, result, today) {
  var r = (result === 'done' || result === 'timed-out' || result === 'left') ? result : 'left';
  if (!moodFor(moodId)) { return null; }
  if (typeof today !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(today)) { return null; }
  return 'mood:' + moodId + ':' + r + ':' + today;
}

/* Read a saved mood record string back into
 * { mood, result, at }, or null when it is not a record string.
 * Never throws. */
function parseLastMood(saved) {
  if (typeof saved !== 'string') { return null; }
  var parts = saved.split(':');
  if (parts.length !== 4 || parts[0] !== 'mood') { return null; }
  if (!moodFor(parts[1])) { return null; }
  if (parts[2] !== 'done' && parts[2] !== 'timed-out' && parts[2] !== 'left') { return null; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(parts[3])) { return null; }
  return { mood: parts[1], result: parts[2], at: parts[3] };
}

/* One honest line for a returning visitor to the mood sheet,
 * or null when no mood run was finished or left yet.
 * lastMood is the saved record string. */
function resumeMoodLine(lastMood) {
  var rec = parseLastMood(lastMood);
  if (!rec) { return null; }
  var m = moodFor(rec.mood);
  if (rec.result === 'done') {
    return 'Welcome back — last mood run: ' + m.label + ', done on ' + rec.at + '.';
  }
  if (rec.result === 'timed-out') {
    return 'Welcome back — last mood run: ' + m.label + ', time ran out on ' + rec.at + '.';
  }
  return 'Welcome back — last mood run: ' + m.label + ', left unfinished on ' + rec.at + '.';
}

function resultBody(result, moodId) {
  var m = moodFor(moodId) || moodFor(DEFAULT_MOOD);
  if (result === 'done') {
    return 'Done in ' + m.label + ' — all five places visited, in order.';
  }
  if (result === 'timed-out') {
    return 'Time ran out in ' + m.label + ' — the five places were not all visited. Try again, or pick another mood.';
  }
  if (result === 'left') {
    return 'Left unfinished in ' + m.label + ' — the sheet was closed before all five places were visited.';
  }
  return 'Visit the five places, in order, in ' + m.label + '.';
}

/* One action lock across the sheet's Share and Return buttons
 * (share vs return, checked): while either action is in flight
 * the other cannot start. Pure; no DOM, no network. */
function createActionLock() {
  var inFlight = false;
  return {
    canAct: function () { return !inFlight; },
    begin: function () {
      if (inFlight) { return false; }
      inFlight = true;
      return true;
    },
    end: function () { inFlight = false; }
  };
}

/* The three actions after a run: Share, Respond, Return to
 * chat. Respond and Return are in-app; Share uses the existing
 * RTtalk.share with the mood deep link carried as the extra
 * query. Nothing here sends by itself. */
var ACTIONS = [
  { id: 'share', label: 'Share' },
  { id: 'talk', label: 'Respond' },
  { id: 'return', label: 'Return to chat' }
];
function shareExtraQuery(moodId) {
  var m = moodFor(moodId) || moodFor(DEFAULT_MOOD);
  return 'mood=1&format=' + m.id;
}

/* Browser wiring only: open/close the sheet, the six mood
 * buttons, the five shape taps with a per-mood display countdown
 * (none in the quiet mood), the partner tap in the handoff mood,
 * the done / time-out blocks, and the three actions. No send, no
 * Rich Menu change, no webhook, no push. Runs on
 * DOMContentLoaded; in Node (no document) it does nothing. */
function wireMood(doc) {
  if (!doc) { return false; }
  var openBtn = doc.getElementById('mood-open');
  var sheet = doc.getElementById('mood-sheet');
  var closeBtn = doc.getElementById('mood-close');
  if (!openBtn || !sheet) { return false; }
  var modeLine = doc.getElementById('mood-mode-line');
  var hudEl = doc.getElementById('mood-hud');
  var resumeEl = doc.getElementById('mood-resume');
  var titleLine = doc.getElementById('mood-title-line');
  var timerEl = doc.getElementById('mood-timer');
  var progressEl = doc.getElementById('mood-progress');
  var accentEl = doc.getElementById('mood-accent');
  var doneBox = doc.getElementById('mood-done');
  var resultEl = doc.getElementById('mood-result');
  var timeoutBox = doc.getElementById('mood-timeout');
  var restartBtn = doc.getElementById('mood-restart');
  var actionStatus = doc.getElementById('mood-action-status');
  var shareBtn = doc.getElementById('mood-share');
  var talkBtn = doc.getElementById('mood-talk');
  var returnBtn = doc.getElementById('mood-return');
  var partnerBtn = doc.getElementById('mood-partner');
  var partnerLine = doc.getElementById('mood-partner-line');

  var mood = DEFAULT_MOOD;
  var taps = [];
  var partnerTapped = false;
  var startedMs = null;
  var timerId = null;
  var state = 'idle'; /* 'idle' | 'running' | 'done' | 'timed-out' */
  var lock = createActionLock();

  function todayISO() {
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return null; }
  }
  function saveRecord(result) {
    try {
      var rec = recordFor(mood, result, todayISO());
      if (window.RT && window.RT.setLastMood) { window.RT.setLastMood(rec); }
      return rec;
    } catch (e) { return null; }
  }
  function stopTimer() {
    if (timerId !== null) {
      try { clearInterval(timerId); } catch (e) { /* ignore */ }
      timerId = null;
    }
  }
  function renderMood() {
    var m = moodFor(mood) || moodFor(DEFAULT_MOOD);
    for (var i = 0; i < MOODS.length; i++) {
      sheet.classList.remove(MOODS[i].layout);
    }
    sheet.classList.add(m.layout);
    sheet.setAttribute('data-mood', m.id);
    if (modeLine) { modeLine.textContent = moodLineFor(m.id); }
    if (hudEl) { hudEl.textContent = m.hud; }
    if (accentEl) { accentEl.style.backgroundColor = m.accent; }
    var btns = sheet.querySelectorAll('[data-mood-id]');
    for (var j = 0; j < btns.length; j++) {
      var on = btns[j].getAttribute('data-mood-id') === m.id;
      btns[j].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var isHandoff = m.id === 'steady-handoff';
    if (partnerBtn) { partnerBtn.hidden = !isHandoff; }
    if (partnerLine) {
      partnerLine.hidden = !isHandoff;
      if (isHandoff) {
        partnerLine.textContent = partnerTapped
          ? 'Partner tapped — the ridge is open now.'
          : 'The ridge needs a partner tap — tap the partner button first.';
      }
    }
  }
  function renderProgress() {
    if (progressEl) { progressEl.textContent = progressLine(taps, mood); }
    if (timerEl) {
      var m = moodFor(mood) || moodFor(DEFAULT_MOOD);
      timerEl.textContent = (state === 'running' && startedMs !== null && m.seconds > 0)
        ? timerLine(remainingSec(startedMs, Date.now(), m.seconds), mood)
        : startHint(mood);
    }
    var btns = sheet.querySelectorAll('[data-mood-step]');
    for (var i = 0; i < btns.length; i++) {
      var letter = btns[i].getAttribute('data-mood-step');
      var tapped = taps.indexOf(letter) !== -1;
      /* The quiet mood shows one shape at a time: every step
       * except the next expected one is disabled. */
      var quietHidden = (mood === 'quiet-focus' && letter !== nextExpected(taps));
      btns[i].disabled = (state === 'done' || state === 'timed-out' || tapped || quietHidden);
    }
  }
  function showConsequence(result) {
    state = result === 'done' ? 'done' : 'timed-out';
    stopTimer();
    saveRecord(result);
    if (timeoutBox) { timeoutBox.hidden = true; }
    if (doneBox) { doneBox.hidden = false; }
    if (resultEl) { resultEl.textContent = resultBody(result, mood); }
    renderProgress();
  }
  function resetRun() {
    stopTimer();
    taps = [];
    partnerTapped = false;
    startedMs = null;
    state = 'idle';
    if (doneBox) { doneBox.hidden = true; }
    if (timeoutBox) { timeoutBox.hidden = true; }
    if (actionStatus) { actionStatus.textContent = ''; }
    renderMood();
    renderProgress();
  }
  function openSheet(withMood) {
    if (withMood && moodFor(withMood)) { mood = withMood; }
    sheet.hidden = false;
    resetRun();
    if (resumeEl && window.RT && window.RT.getCurrentSave) {
      try {
        var line = resumeMoodLine(window.RT.getCurrentSave().lastMood);
        resumeEl.textContent = line || '';
      } catch (e) { resumeEl.textContent = ''; }
    }
    if (titleLine) { titleLine.textContent = MOMENT_TITLE + '.'; }
  }
  function closeSheet() {
    /* Closing mid-run remembers the run as left unfinished, so
     * return/resume names it honestly on the next open. */
    if (state === 'running') { saveRecord('left'); }
    stopTimer();
    sheet.hidden = true;
  }

  openBtn.addEventListener('click', function () { openSheet(null); });
  if (closeBtn) {
    closeBtn.addEventListener('click', closeSheet);
  }
  var moodBtns = sheet.querySelectorAll('[data-mood-id]');
  for (var i = 0; i < moodBtns.length; i++) {
    moodBtns[i].addEventListener('click', function (ev) {
      var id = ev.target ? ev.target.getAttribute('data-mood-id') : null;
      if (moodFor(id)) { mood = id; resetRun(); }
    });
  }
  if (partnerBtn) {
    partnerBtn.addEventListener('click', function () {
      partnerTapped = true;
      renderMood();
      renderProgress();
    });
  }
  var stepBtns = sheet.querySelectorAll('[data-mood-step]');
  for (var j = 0; j < stepBtns.length; j++) {
    stepBtns[j].addEventListener('click', function (ev) {
      if (state === 'done' || state === 'timed-out') { return; }
      var letter = ev.target ? ev.target.getAttribute('data-mood-step') : null;
      var m = moodFor(mood) || moodFor(DEFAULT_MOOD);
      /* The per-mood timer starts on the first tap — stated on
       * screen as the start hint, not on open. The quiet mood
       * has no timer, so no countdown is started there. */
      if (state === 'idle') {
        state = 'running';
        startedMs = Date.now();
        if (m.seconds > 0) {
          timerId = setInterval(function () {
            var left = remainingSec(startedMs, Date.now(), m.seconds);
            if (timerEl) { timerEl.textContent = timerLine(left, mood); }
            if (left <= 0) {
              if (timeoutBox) { timeoutBox.hidden = false; }
              showConsequence('timed-out');
            }
          }, 1000);
        }
      }
      var out = tapStep(taps, letter, mood, partnerTapped);
      if (!out.ok) {
        if (progressEl) {
          if (out.reason === 'wrong-order') {
            progressEl.textContent = 'Tap in order — next is ' + (stepTitle(nextExpected(taps)) || '') + '.';
          } else if (out.reason === 'needs-partner') {
            progressEl.textContent = 'The ridge needs a partner tap first — tap the partner button, then the ridge.';
          } else {
            progressEl.textContent = 'That place is already visited — next is ' + (stepTitle(nextExpected(taps)) || '') + '.';
          }
        }
        return;
      }
      taps = out.taps;
      if (out.done) { showConsequence('done'); return; }
      renderProgress();
    });
  }
  if (restartBtn) {
    restartBtn.addEventListener('click', resetRun);
  }
  function setActionButtons(disabled) {
    [shareBtn, talkBtn, returnBtn].forEach(function (b) {
      if (b) { b.disabled = disabled; }
    });
  }
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      if (!lock.begin()) { return; }
      setActionButtons(true);
      if (actionStatus) { actionStatus.textContent = 'Sharing…'; }
      if (!window.RTtalk) {
        if (actionStatus) { actionStatus.textContent = 'Sharing needs LINE — open this from the chat in LINE. Nothing was shared.'; }
        lock.end();
        setActionButtons(false);
        return;
      }
      var hotspot = (window.RT && window.RT.getCurrentHotspot) ? window.RT.getCurrentHotspot() : '';
      var line = (window.RT && window.RT.shareLineFor) ? window.RT.shareLineFor(hotspot) : '';
      window.RTtalk.share(1, hotspot, line, null, shareExtraQuery(mood)).then(function (result) {
        if (actionStatus) { actionStatus.textContent = result.message; }
        lock.end();
        setActionButtons(false);
      });
    });
  }
  if (talkBtn) {
    talkBtn.addEventListener('click', function () {
      sheet.hidden = true;
      var talkSheet = doc.getElementById('talkback-sheet');
      if (talkSheet) { talkSheet.hidden = false; }
    });
  }
  if (returnBtn) {
    returnBtn.addEventListener('click', function () {
      if (!lock.begin()) { return; }
      setActionButtons(true);
      if (!window.RTtalk) {
        if (actionStatus) { actionStatus.textContent = 'You are not in LINE — close this tab to go back. Nothing was closed.'; }
        lock.end();
        setActionButtons(false);
        return;
      }
      window.RTtalk.close().then(function (result) {
        if (actionStatus) { actionStatus.textContent = result.message; }
        lock.end();
        setActionButtons(false);
      });
    });
  }

  /* Deep-link landing: ?mood=1&format=<id> in the page query,
   * else liff.state — one source only, never a merge. */
  try {
    var stateStr = (window.RTtalk && window.RTtalk.getStateString)
      ? window.RTtalk.getStateString() : null;
    var landing = parseMoodParam(window.location.search, stateStr);
    if (landing) { openSheet(landing.format); }
  } catch (e) { /* a bad deep link opens nothing */ }
  return true;
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('DOMContentLoaded', function () {
    wireMood(document);
  });
}

var api = {
  STEPS: STEPS,
  STEP_PLACES: STEP_PLACES,
  stepTitle: stepTitle,
  MOMENT_TITLE: MOMENT_TITLE,
  MOODS: MOODS,
  DEFAULT_MOOD: DEFAULT_MOOD,
  NO_SEND_NOTE: NO_SEND_NOTE,
  NOT_SENT_LABEL: NOT_SENT_LABEL,
  ACTIONS: ACTIONS,
  moodFor: moodFor,
  moodLineFor: moodLineFor,
  formatTypes: formatTypes,
  timingFor: timingFor,
  hudFor: hudFor,
  accentFor: accentFor,
  layoutFor: layoutFor,
  remainingSec: remainingSec,
  nextExpected: nextExpected,
  tapStep: tapStep,
  runState: runState,
  progressLine: progressLine,
  timerLine: timerLine,
  startHint: startHint,
  moodLink: moodLink,
  parseMoodParam: parseMoodParam,
  recordFor: recordFor,
  parseLastMood: parseLastMood,
  resumeMoodLine: resumeMoodLine,
  resultBody: resultBody,
  createActionLock: createActionLock,
  shareExtraQuery: shareExtraQuery,
  wireMood: wireMood
};
if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
if (typeof window !== 'undefined') { window.RTmood = api; }
