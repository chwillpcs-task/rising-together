/* Rising Together POC-9 — Half-card Tall/Compact LIFF + Flex chat
 * loop, Spinoff Agenda item 1, 2026-12-03. Tools only, no scene.
 *
 * Take (agenda item 1, verbatim in the record): a Flex card in chat
 * opens a half-height LIFF sheet (Tall about 75%, Compact about
 * 50%), the chat stays visible above it, a 30-60 second job runs
 * inside, then it collapses back to chat with a consequence card.
 * The user never feels they left LINE.
 *
 * Spinoff (agenda item 1): play the loop, tools only, no scene:
 * Flex card -> Tall sheet -> Compact sheet -> job tap -> close ->
 * consequence card lands in chat -> share -> return/resume. The
 * user does, discovers, decides, returns — not pushed content.
 *
 * POC proof (agenda item 1): POC-9, tools only, all together,
 * conflicts checked: share vs return, respond vs share, deep
 * links vs return/resume, Flex vs Rich Menu. Separate LIFF app for
 * the test; the live Chofu LIFF is not overwritten.
 *
 * What this build is, plainly:
 * - A "Half-card — TEST" sheet inside the test shell, in two
 *   sizes: Tall (about 75% of the screen) and Compact (about 50%),
 *   switchable in the sheet, with the size named on screen.
 * - The chat-stays-visible idea is shown HONESTLY: in this test
 *   shell there is no real LINE chat above the sheet, and the sheet
 *   says so. It is a preview of the sheet sizes, not a claim that
 *   chat is visible when it is not.
 * - One story job only: visit the five places in order — the
 *   fence trade, Miki's lost ball, Rin's jacket, Mrs. Umi's wall,
 *   and the ridge — inside 45 seconds (inside the agenda's 30-60
 *   second span). One neighbour per place, from the story
 *   catalogue (js/stories.js), cross-checked by the tests.
 * - A consequence card after the job: a Flex-format PREVIEW only,
 *   NOT sent — the same rule as Stage 4 Step 20/21. Its Share /
 *   Respond / Return to chat buttons are wired to the existing
 *   share / respond / return behaviour. Nothing is sent by the
 *   preview itself.
 * - Return/resume: closing the sheet returns to the shell, and the
 *   last half-card run is remembered in the one device save
 *   (RT.setLastHalfcard), so the next open says what happened last.
 *   A deep link with a job parameter (?halfcard=1&job=places)
 *   lands on the half-card.
 *
 * Conflicts, checked here, not just claimed:
 * - Share vs return: one action lock across the consequence
 *   card's Share and Return buttons — while either is in flight
 *   the other is disabled, so a share-then-return tap cannot race.
 * - Respond vs share: Respond opens the Respond sheet and
 *   sends nothing by itself; Share uses the existing RTtalk.share
 *   (opt-in tap, honest outside-LINE answer). Neither fires the
 *   other.
 * - Deep links vs return/resume: the deep link is read from ONE
 *   source (page query wholly, else liff.state wholly), the same
 *   single-source rule as parseDeepLink in js/liff.js; the resume
 *   line reads the device save, never the link.
 * - Flex vs Rich Menu: this sheet previews ONE Flex-format card
 *   only. No Rich Menu is created, set, or changed here; the Stage
 *   4 Rich Menu preview is untouched.
 *
 * What this sheet does NOT do: no Flex card is sent, no Rich Menu
 * is set, no webhook is deployed, no push, no broadcast, no
 * notification, no message. The timer is a display countdown only
 * (setInterval, stopped on done / time-out / close) — it sends
 * nothing and it does not push the visitor anywhere.
 *
 * Node: require('./halfcard.js'). Browser: window.RThalfcard.
 * Self-initialising on DOMContentLoaded; it does not touch app.js.
 */
'use strict';

/* Nothing is sent from this sheet. Stated in the code, in the
 * sheet, and in the tests — the same sentence in all three places. */
var NO_SEND_NOTE = 'Nothing is sent from this sheet — no push, no broadcast, no notification, no message. The consequence card above is a preview only, NOT sent.';
var NOT_SENT_LABEL = 'NOT sent in this build — preview only.';
var HONEST_CHAT_NOTE = 'Preview of the sheet sizes — in this test shell there is no real LINE chat above the sheet. In LINE the chat stays visible above it; here there is no chat above it, and this does not claim there is.';

/* The one story job: visit the five places in order, inside
 * 45 seconds — inside the agenda's 30-60 second span.
 * JOB_STEPS are the five places, by letter only; STEP_PLACES
 * names each place with its story title. */
var JOB_ID = 'places';
var JOB_DURATION_SEC = 45;
var JOB_MIN_SEC = 30;
var JOB_MAX_SEC = 60;
var JOB_STEPS = ['A', 'B', 'C', 'D', 'E'];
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
var JOB_TITLE = 'Visit the five places in order';
var JOB_START_HINT = 'Tap the fence trade to start the 45-second timer.';

/* The two sheet sizes. Tall is about 75% of the screen, Compact
 * about 50% — the agenda's sizes, named on screen. */
var MODES = [
  { id: 'tall', label: 'Tall', pct: 75, className: 'halfcard-tall' },
  { id: 'compact', label: 'Compact', pct: 50, className: 'halfcard-compact' }
];
var DEFAULT_MODE = 'tall';

function modeFor(id) {
  for (var i = 0; i < MODES.length; i++) {
    if (MODES[i].id === id) { return MODES[i]; }
  }
  return null;
}
function modeLineFor(id) {
  var m = modeFor(id) || modeFor(DEFAULT_MODE);
  return 'Sheet size: ' + m.label + ' — about ' + m.pct + '% of the screen.';
}

/* Seconds left on the job timer, clamped to 0..JOB_DURATION_SEC.
 * startedMs / nowMs are epoch milliseconds. Never throws. */
function remainingSec(startedMs, nowMs) {
  if (typeof startedMs !== 'number' || typeof nowMs !== 'number' ||
      !isFinite(startedMs) || !isFinite(nowMs)) {
    return JOB_DURATION_SEC;
  }
  var elapsed = Math.floor((nowMs - startedMs) / 1000);
  if (elapsed < 0) { elapsed = 0; }
  var left = JOB_DURATION_SEC - elapsed;
  return (left < 0) ? 0 : left;
}

/* The next place letter the job expects, or null when all five are
 * visited. taps is the list of letters tapped so far, in order. */
function nextExpected(taps) {
  var list = Array.isArray(taps) ? taps : [];
  if (list.length >= JOB_STEPS.length) { return null; }
  return JOB_STEPS[list.length];
}

/* One tap on a place letter. Returns { ok, taps, done, reason }.
 * Wrong order and repeats are refused — the taps list is unchanged
 * and the reason says why. Never throws. */
function tapStep(taps, letter) {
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
  list.push(letter);
  return { ok: true, taps: list, done: list.length === JOB_STEPS.length, reason: 'tapped' };
}

/* The job state from the taps so far and the seconds left:
 * 'done' when all five are tapped, 'timed-out' when the timer hit
 * zero first, 'in-progress' otherwise. Never throws. */
function jobState(taps, secondsLeft) {
  var list = Array.isArray(taps) ? taps : [];
  if (list.length >= JOB_STEPS.length) { return 'done'; }
  if (typeof secondsLeft === 'number' && secondsLeft <= 0) { return 'timed-out'; }
  return 'in-progress';
}

function progressLine(taps) {
  var list = Array.isArray(taps) ? taps : [];
  if (!list.length) { return 'Visited: none yet — the fence trade first, then the other four places, in order.'; }
  var titles = list.map(function (l) { return stepTitle(l); });
  var next = nextExpected(list);
  return 'Visited: ' + titles.join(', ') + ' — next: ' + (next ? stepTitle(next) : 'done') + '.';
}
function timerLine(secondsLeft) {
  return secondsLeft + ' seconds left.';
}

/* The deep link for the half-card: the test LIFF URL with
 * ?episode=1&halfcard=1&job=places. liffUrl is RTtalk.LIFF_URL. */
function halfcardLink(liffUrl) {
  var base = (typeof liffUrl === 'string' && liffUrl) ? liffUrl : '';
  return base + '?episode=1&halfcard=1&job=' + JOB_ID;
}

/* Read a ?halfcard= deep link from ONE source only: the page query
 * wins wholly, else liff.state wholly, never a merge — the same
 * single-source rule as parseDeepLink in js/liff.js and
 * parseMomentParam in js/feed.js. Returns { open: true, job } when
 * the link names this half-card, or null. Never throws. */
function parseHalfcardParam(search, liffState) {
  function readOne(q) {
    if (!q || typeof q !== 'string') { return null; }
    try {
      var s = q.charAt(0) === '?' ? q.slice(1) : q;
      var params = new URLSearchParams(s);
      if (params.get('halfcard') !== '1') { return null; }
      var job = params.get('job');
      if (job !== JOB_ID) { return null; }
      return { open: true, job: job };
    } catch (e) { return null; }
  }
  var fromSearch = readOne(search);
  if (fromSearch) { return fromSearch; }
  return readOne(liffState);
}

/* The consequence card as Flex-format data (preview only, NOT
 * sent): a bubble with a hero, two body lines, and three footer
 * actions — open the test app, respond, and a postback that
 * names this test. liffUrl is RTtalk.LIFF_URL. Never throws. */
function consequenceFlex(liffUrl, result) {
  var link = halfcardLink(liffUrl);
  var base = (typeof liffUrl === 'string' && liffUrl) ? liffUrl : '';
  var done = result === 'done';
  return {
    type: 'flex',
    altText: 'Half-card test — ' + (done ? 'five places visited.' : 'five places not all visited.'),
    contents: {
      type: 'bubble',
      hero: {
        type: 'box', layout: 'vertical', backgroundColor: '#06C755',
        paddingAll: '20px',
        contents: [
          { type: 'text', text: done ? 'Five places visited' : 'Time ran out', weight: 'bold', size: 'xl', color: '#FFFFFF', wrap: true },
          { type: 'text', text: 'A preview card — format only.', size: 'sm', color: '#FFFFFF', margin: 'sm', wrap: true }
        ]
      },
      body: {
        type: 'box', layout: 'vertical', spacing: 'sm',
        contents: [
          { type: 'text', text: consequenceBody(result), size: 'sm', color: '#333333', wrap: true },
          { type: 'text', text: 'Preview only. Never send this card to a visitor.', size: 'sm', color: '#333333', margin: 'md', wrap: true }
        ]
      },
      footer: {
        type: 'box', layout: 'vertical', spacing: 'sm',
        contents: [
          { type: 'button', style: 'primary', color: '#06C755', action: { type: 'uri', label: 'Open the test app', uri: link } },
          { type: 'button', style: 'secondary', color: '#06C755', action: { type: 'uri', label: 'Respond', uri: base + '?episode=1&talkback=1' } },
          { type: 'button', style: 'secondary', action: { type: 'postback', label: 'Five places visited', data: 'halfcard-test=done' } }
        ]
      }
    }
  };
}

function consequenceBody(result) {
  if (result === 'done') {
    return "Five places visited — the fence trade, Miki's lost ball, Rin's jacket, Mrs. Umi's wall, and the ridge, in order, inside 45 seconds.";
  }
  if (result === 'timed-out') {
    return 'Time ran out — the five places were not all visited. Try again from the sheet.';
  }
  if (result === 'left') {
    return 'Left unfinished — the sheet was closed before all five places were visited.';
  }
  return 'Visit the five places, in order, inside 45 seconds.';
}

/* The record saved for return/resume: one string
 * 'places:<result>:<date>', result 'done', 'timed-out', or 'left'.
 * A plain string — the engine stores it as-is in the one device
 * save (RT.setLastHalfcard) and validates it there. Returns the
 * string, or null when the date is not a real ISO date. */
function recordFor(jobId, result, today) {
  var r = (result === 'done' || result === 'timed-out' || result === 'left') ? result : 'left';
  if (jobId !== JOB_ID) { return null; }
  if (typeof today !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(today)) { return null; }
  return JOB_ID + ':' + r + ':' + today;
}

/* Read a saved half-card record string back into { job, result,
 * at }, or null when it is not a record string. Never throws. */
function parseLastHalfcard(saved) {
  if (typeof saved !== 'string') { return null; }
  var parts = saved.split(':');
  if (parts.length !== 3 || parts[0] !== JOB_ID) { return null; }
  if (parts[1] !== 'done' && parts[1] !== 'timed-out' && parts[1] !== 'left') { return null; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(parts[2])) { return null; }
  return { job: parts[0], result: parts[1], at: parts[2] };
}

/* One honest line for a returning visitor to the half-card sheet,
 * or null when no half-card run was finished or left yet.
 * lastHalfcard is the saved record string. */
function resumeHalfcardLine(lastHalfcard) {
  var rec = parseLastHalfcard(lastHalfcard);
  if (!rec) { return null; }
  if (rec.result === 'done') {
    return 'Welcome back — last half-card: five places visited, done on ' + rec.at + '.';
  }
  if (rec.result === 'timed-out') {
    return 'Welcome back — last half-card: time ran out on ' + rec.at + '.';
  }
  return 'Welcome back — last half-card: left unfinished on ' + rec.at + '.';
}

/* One action lock across the consequence card's Share and Return
 * buttons (share vs return, checked): while either action is in
 * flight the other cannot start. Pure; no DOM, no network. */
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

/* The three consequence actions, as data: Share, Respond, Return
 * to chat. Respond and Return are in-app; Share uses the
 * existing RTtalk.share with the half-card deep link carried as
 * the extra query. Nothing here sends by itself. */
var CONSEQUENCE_ACTIONS = [
  { id: 'share', label: 'Share' },
  { id: 'talk', label: 'Respond' },
  { id: 'return', label: 'Return to chat' }
];
var SHARE_EXTRA_QUERY = 'halfcard=1&job=places';

/* Browser wiring only: open/close the sheet, the two sizes, the
 * five shape taps with a 45-second display countdown, the
 * consequence preview, and its three actions. No send, no Rich
 * Menu change, no webhook, no push. Runs on DOMContentLoaded; in
 * Node (no document) it does nothing. */
function wireHalfcard(doc) {
  if (!doc) { return false; }
  var openBtn = doc.getElementById('halfcard-open');
  var sheet = doc.getElementById('halfcard-sheet');
  var closeBtn = doc.getElementById('halfcard-close');
  if (!openBtn || !sheet) { return false; }
  var modeLine = doc.getElementById('halfcard-mode-line');
  var resumeEl = doc.getElementById('halfcard-resume');
  var jobLine = doc.getElementById('halfcard-title-line');
  var timerEl = doc.getElementById('halfcard-timer');
  var progressEl = doc.getElementById('halfcard-progress');
  var doneBox = doc.getElementById('halfcard-done');
  var resultEl = doc.getElementById('halfcard-result');
  var flexBox = doc.getElementById('halfcard-flex-preview');
  var timeoutBox = doc.getElementById('halfcard-timeout');
  var restartBtn = doc.getElementById('halfcard-restart');
  var actionStatus = doc.getElementById('halfcard-action-status');
  var shareBtn = doc.getElementById('halfcard-share');
  var talkBtn = doc.getElementById('halfcard-talk');
  var returnBtn = doc.getElementById('halfcard-return');

  var mode = DEFAULT_MODE;
  var taps = [];
  var startedMs = null;
  var timerId = null;
  var state = 'idle'; /* 'idle' | 'running' | 'done' | 'timed-out' */
  var lock = createActionLock();

  function todayISO() {
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return null; }
  }
  function saveRecord(result) {
    try {
      var rec = recordFor(JOB_ID, result, todayISO());
      if (window.RT && window.RT.setLastHalfcard) { window.RT.setLastHalfcard(rec); }
      return rec;
    } catch (e) { return null; }
  }
  function stopTimer() {
    if (timerId !== null) {
      try { clearInterval(timerId); } catch (e) { /* ignore */ }
      timerId = null;
    }
  }
  function renderMode() {
    var m = modeFor(mode) || modeFor(DEFAULT_MODE);
    sheet.classList.remove('halfcard-tall', 'halfcard-compact');
    sheet.classList.add(m.className);
    if (modeLine) { modeLine.textContent = modeLineFor(m.id); }
    var btns = sheet.querySelectorAll('[data-halfcard-mode]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-halfcard-mode') === m.id;
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function renderProgress() {
    if (progressEl) { progressEl.textContent = progressLine(taps); }
    if (timerEl) {
      timerEl.textContent = (state === 'running' && startedMs !== null)
        ? timerLine(remainingSec(startedMs, Date.now()))
        : JOB_START_HINT;
    }
    var btns = sheet.querySelectorAll('[data-halfcard-step]');
    for (var i = 0; i < btns.length; i++) {
      var letter = btns[i].getAttribute('data-halfcard-step');
      btns[i].disabled = (state === 'done' || state === 'timed-out' || taps.indexOf(letter) !== -1);
    }
  }
  function renderFlexPreview(result) {
    if (!flexBox) { return; }
    var liffUrl = (window.RTtalk && window.RTtalk.LIFF_URL) ? window.RTtalk.LIFF_URL : '';
    var card = consequenceFlex(liffUrl, result);
    var hero = card.contents.hero.contents;
    var body = card.contents.body.contents;
    var html = '<div class="flex-hero"><p class="flex-hero-title">' + hero[0].text +
      '</p><p class="flex-hero-sub">' + hero[1].text + '</p></div>' +
      '<div class="flex-body"><p>' + body[0].text + '</p><p>' + body[1].text + '</p></div>' +
      '<div class="flex-footer"><p class="flex-not-sent">' + NOT_SENT_LABEL + '</p></div>';
    flexBox.innerHTML = html;
  }
  function showConsequence(result) {
    state = result === 'done' ? 'done' : 'timed-out';
    stopTimer();
    saveRecord(result);
    if (timeoutBox) { timeoutBox.hidden = true; }
    if (doneBox) { doneBox.hidden = false; }
    if (resultEl) { resultEl.textContent = consequenceBody(result); }
    renderFlexPreview(result);
    renderProgress();
  }
  function resetJob() {
    stopTimer();
    taps = [];
    startedMs = null;
    state = 'idle';
    if (doneBox) { doneBox.hidden = true; }
    if (timeoutBox) { timeoutBox.hidden = true; }
    if (actionStatus) { actionStatus.textContent = ''; }
    renderProgress();
  }
  function openSheet() {
    sheet.hidden = false;
    renderMode();
    resetJob();
    if (resumeEl && window.RT && window.RT.getCurrentSave) {
      try {
        var line = resumeHalfcardLine(window.RT.getCurrentSave().lastHalfcard);
        resumeEl.textContent = line || '';
      } catch (e) { resumeEl.textContent = ''; }
    }
    if (jobLine) { jobLine.textContent = JOB_TITLE + ' — 45 seconds.'; }
  }
  function closeSheet() {
    /* Closing mid-run remembers the run as left unfinished, so
     * return/resume names it honestly on the next open. */
    if (state === 'running') { saveRecord('left'); }
    stopTimer();
    sheet.hidden = true;
  }

  openBtn.addEventListener('click', openSheet);
  if (closeBtn) {
    closeBtn.addEventListener('click', closeSheet);
  }
  var modeBtns = sheet.querySelectorAll('[data-halfcard-mode]');
  for (var i = 0; i < modeBtns.length; i++) {
    modeBtns[i].addEventListener('click', function (ev) {
      var id = ev.target ? ev.target.getAttribute('data-halfcard-mode') : null;
      if (modeFor(id)) { mode = id; renderMode(); }
    });
  }
  var stepBtns = sheet.querySelectorAll('[data-halfcard-step]');
  for (var j = 0; j < stepBtns.length; j++) {
    stepBtns[j].addEventListener('click', function (ev) {
      if (state === 'done' || state === 'timed-out') { return; }
      var letter = ev.target ? ev.target.getAttribute('data-halfcard-step') : null;
      /* The 45-second timer starts on the first tap — stated on
       * screen as the start hint, not on open. */
      if (state === 'idle') {
        state = 'running';
        startedMs = Date.now();
        timerId = setInterval(function () {
          var left = remainingSec(startedMs, Date.now());
          if (timerEl) { timerEl.textContent = timerLine(left); }
          if (left <= 0) {
            if (timeoutBox) { timeoutBox.hidden = false; }
            showConsequence('timed-out');
          }
        }, 1000);
      }
      var out = tapStep(taps, letter);
      if (!out.ok) {
        if (progressEl) {
          progressEl.textContent = (out.reason === 'wrong-order')
            ? 'Tap in order — next is ' + (stepTitle(nextExpected(taps)) || '') + '.'
            : 'That place is already visited — next is ' + (stepTitle(nextExpected(taps)) || '') + '.';
        }
        return;
      }
      taps = out.taps;
      if (out.done) { showConsequence('done'); return; }
      renderProgress();
    });
  }
  if (restartBtn) {
    restartBtn.addEventListener('click', resetJob);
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
      window.RTtalk.share(1, hotspot, line, null, SHARE_EXTRA_QUERY).then(function (result) {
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

  /* Deep-link landing: ?halfcard=1&job=places in the page query,
   * else liff.state — one source only, never a merge. */
  try {
    var stateStr = (window.RTtalk && window.RTtalk.getStateString)
      ? window.RTtalk.getStateString() : null;
    var landing = parseHalfcardParam(window.location.search, stateStr);
    if (landing) { openSheet(); }
  } catch (e) { /* a bad deep link opens nothing */ }
  return true;
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('DOMContentLoaded', function () {
    wireHalfcard(document);
  });
}

var api = {
  JOB_ID: JOB_ID,
  JOB_DURATION_SEC: JOB_DURATION_SEC,
  JOB_MIN_SEC: JOB_MIN_SEC,
  JOB_MAX_SEC: JOB_MAX_SEC,
  JOB_STEPS: JOB_STEPS,
  STEP_PLACES: STEP_PLACES,
  stepTitle: stepTitle,
  JOB_TITLE: JOB_TITLE,
  JOB_START_HINT: JOB_START_HINT,
  MODES: MODES,
  DEFAULT_MODE: DEFAULT_MODE,
  NO_SEND_NOTE: NO_SEND_NOTE,
  NOT_SENT_LABEL: NOT_SENT_LABEL,
  HONEST_CHAT_NOTE: HONEST_CHAT_NOTE,
  CONSEQUENCE_ACTIONS: CONSEQUENCE_ACTIONS,
  SHARE_EXTRA_QUERY: SHARE_EXTRA_QUERY,
  modeFor: modeFor,
  modeLineFor: modeLineFor,
  remainingSec: remainingSec,
  nextExpected: nextExpected,
  tapStep: tapStep,
  jobState: jobState,
  progressLine: progressLine,
  timerLine: timerLine,
  halfcardLink: halfcardLink,
  parseHalfcardParam: parseHalfcardParam,
  consequenceFlex: consequenceFlex,
  consequenceBody: consequenceBody,
  recordFor: recordFor,
  parseLastHalfcard: parseLastHalfcard,
  resumeHalfcardLine: resumeHalfcardLine,
  createActionLock: createActionLock,
  wireHalfcard: wireHalfcard
};
if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
if (typeof window !== 'undefined') { window.RThalfcard = api; }
