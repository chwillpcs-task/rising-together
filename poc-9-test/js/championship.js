/* Rising Together — Chofu championship opening, 2026-12-06.
 *
 * Creative Brief v1.0 (6 Dec 2026), Corrections 002/003/004/005/007,
 * IE-03 v0.2 / v0.3. The opening, in five beats, 36 seconds working
 * reference, not a locked duration.
 *
 * REVISION v2, 2026-12-06, after Carl's LINE verdict 12:08 CST
 * (NOT a pass): the v1 plates were rejected — the room painting
 * showed all three players light-skinned, the walk plate told
 * no story, the play was a flat diagram, the change beat showed
 * a schoolgirl who adds nothing, and the today bowl was a
 * generic American football field. v2 replaces all five beats
 * with new painted plates (v1.31, v1.36):
 *   1. Room, 0-10s: the picture Carl liked, 13:19 CST —
 *      img/chofu-room-v2-2026-12-06.jpg. Two players visibly
 *      Black, one visibly Japanese, green lockers, the field
 *      through the open door. School name: fix LATER, per Carl
 *      13:22 CST — no school name is added here.
 *   2. Walk, 10-16s: img/chofu-walk-v2-2026-12-06.png, Work,
 *      verified 13:52 CST. Three players from behind, walking
 *      together down a base-housing street toward the field.
 *   3. One play, 16-20s: img/chofu-play-v2-2026-12-06.jpg, a
 *      full anime painting of the handoff in motion, low
 *      sideline view. One simple play only. John, quarterback,
 *      hands to Henry, tailback; Tony, fullback, opens the lane.
 *      No required yardage, score, tackle, touchdown, or outcome.
 *      No replay, no slow motion, no scoreboard. The v1 flat
 *      diagram is retired and is NOT rendered here.
 *   4. Change, 20-31s: four square frames in order,
 *      img/chofu-change-v2-2026-12-06-1.jpg to -4.jpg, one
 *      frame at a time, full plate visible, so the
 *      transformation reads panel to panel: base housing
 *      around the field, houses receding, a stadium bowl under
 *      construction, the present-day grand stadium. No
 *      schoolgirl image. No crossfade of stills. This is an
 *      artistic transition, explicitly NOT a claim the old
 *      field occupied the exact modern pitch. DEFECT, stated
 *      plainly: panel 4 shows a red athletics track around
 *      the pitch — Ajinomoto Stadium has no running track;
 *      that detail is invented. Panel 1 mixes American yard
 *      lines with a soccer centre circle.
 *   5. Today, 31-36s and hold: img/chofu-today-v2-2026-12-06.jpg,
 *      Ajinomoto Stadium as a grand facility — two-tier bowl
 *      under a ring roof, soccer pitch, crowd. No goalposts,
 *      no yard lines, no linemen. A restrained title appears
 *      only after the arrival reads.
 *
 * Depiction, from the brief, as revised by Carl: rear views
 * only for the play figures, names on backs, helmets, no faces,
 * no likeness, no voice, no dialogue, no quotes, no portrait
 * in the play figures. Tony and Henry are distinct, respectful
 * silhouettes with different posture and movement. No jersey
 * numbers are put into this module: this module adds none, and
 * no number appears in any figure this module draws. EXCEPTION,
 * Carl-approved for one picture only (v1.27): the Room v2
 * plate Carl liked shows faces — two Black players and one
 * Japanese player, visible. That exception is for that plate
 * only; no faces are added anywhere else by this module.
 *
 * Art: original TASK plates only, warm grounded anime, Shenmue
 * warmth (weathered cedar, muted sage, slate-blue twilight, warm
 * tungsten light, golden-hour light). No bright electric colours.
 * The opening panel is hidden until the visitor begins it; the
 * four-screen sequence stays in place underneath, reached from
 * "More stories" at the end.
 *
 * Sound: silent first. No dialogue, music, photographs, archival
 * audio, or sound effects in this module. Nothing is sent: no
 * push, no broadcast, no network, no LINE send or share call.
 *
 * Copy: English captions only in the experience. Japanese
 * equivalents are drafted in the build report as unreviewed
 * proposals — competent Japanese review is required before any
 * Japanese wording is shown to a visitor, so none is shown here.
 *
 * Reduced motion: when the visitor prefers reduced motion, or
 * taps "Still frames", there is no auto-advance and no movement
 * animation — the same five still frames, advanced by tap, with
 * a dissolve. The before/after meaning survives the stills.
 * In stills mode the Change beat shows all four frames at once,
 * in a grid, so the transformation reads without animation.
 *
 * Welcome placement: Welcome is first, always. "Begin in Chofu"
 * opens this opening, not the four-screen sequence — the
 * championship opening is the first story now (Correction 002,
 * Brief v1.0). The four-screen sequence is preserved unchanged
 * and is reached from this opening's "More stories" button,
 * through the existing first-view wiring. This module does not
 * edit first.js, welcome.js, or app.js; it adds one capture-phase
 * listener on the Welcome button, on a plain open only, and lets
 * the existing wiring run on any other open.
 *
 * 2026-12-06 fix, confirmed in a real browser: tapping "Begin
 * in Chofu" DID open this opening, but Welcome stayed on screen
 * over it. The hide itself worked — the sheet was re-shown
 * afterwards by welcome.js, whose LIFF-init callback re-opens
 * Welcome when init resolves, and init in a real browser can
 * resolve after the tap. So Begin now also sets the shared
 * dismissed flag (window.RTwelcomeDismissed and the body flag)
 * that welcome.js checks before any re-open, and open() exposes
 * isRunning() so welcome.js can tell the opening is running.
 * The flag is NOT cleared when the opening closes to the
 * four-screen sequence: Welcome stays closed for the visit.
 *
 * 2026-12-06, Next double-advance fix, round 1: a live browser
 * re-check (2:56-2:58 PM CST) saw each manual "Next" tap
 * advance TWO beats — Room 1/5 straight to One play 3/5,
 * One play 3/5 straight to Today 5/5. No duplicate listener
 * exists in this module or anywhere else in the shell, and
 * show() already clears the old beat timer before arming a
 * fresh full-duration one, so the second advance came from a
 * second activation of the control itself: a touch tap can
 * deliver the click twice (tap plus a synthesized mouse
 * click), and a fast double-tap lands twice, and every call
 * advanced one beat unconditionally. A manual advance was
 * therefore ignored if one landed less than 500 ms ago
 * (NEXT_GUARD_MS), per control, so one tap could never skip a
 * beat. That per-control guard fixed the double-delivered
 * tap, but NOT the timer-plus-tap race: a second live
 * re-check (3:13-3:16 PM CST) showed Room to Walk passing
 * three times, while a Next tap from Play made late in its
 * short 4-second beat still landed on Today, skipping
 * Change — the Play timer had already fired (Play to
 * Change) a moment before the tap (Change to Today), so one
 * tap appeared to skip a beat. Round 2 replaces the
 * per-control guard with one global advance guard: the last
 * beat advance, from the auto-advance timer OR from a manual
 * Next tap, is recorded, and a manual Next tap landing less
 * than 500 ms after any advance is ignored, so a timer
 * firing and a tap landing together produce exactly one beat
 * change. The timer callback records the advance but is not
 * itself gated — it cannot fire within 500 ms of a manual
 * advance, because show() clears the old timer when a manual
 * advance lands, and the existing tests fire timers at the
 * same fake-clock time as a manual tap. Pause keeps its own
 * small guard, because a double tap on Pause would toggle
 * twice and look like nothing happened. Still frames and
 * Replay was idempotent then — a second tap landed on the same
 * state — so it needed no guard. Still frames was idempotent
 * too, until 2026-12-06: a live browser re-check (3:24-3:30 PM
 * CST) found Still frames was a one-way trap — its handler set
 * stillsOnly = true and nothing ever set it back, so after one
 * tap there was no way back to auto-advance except reloading
 * the page, and Pause / Resume could not restart the timer
 * either, because schedule() returns early while stillsOnly is
 * true. So Still frames is now a toggle (tap again to turn
 * stills off and resume auto-advance from the current beat
 * with a full-duration timer), it gets its own small guard
 * like Pause (a double-delivered tap must not toggle twice
 * and look like nothing happened), Replay resets stillsOnly,
 * and the button label says which way it goes — "Still
 * frames" when motion is playing, "Play motion" when stills
 * are on. Replay stays idempotent and needs no guard. The
 * vertical mark seen
 * mid-transition in the Change beat is the intentional
 * field-centre anchor (2px, 0.35, picture area only), not a
 * wipe: no wipe or crossfade transition is defined for the
 * Change frames; swaps are instant. Round 2 also preloads
 * the next beat's plate (all four Change frames when the
 * next beat is the Change), so a Next tap shows the image
 * at once instead of a dark stage for 1-2 seconds while the
 * plate loads. Preloading is best-effort and never breaks
 * the opening: a failed preload only means the plate loads
 * on demand, as before. Pinned by section-40 tests
 * (champ-v2-17 to champ-v2-22).
 *
 * This module is NOT covered by the old story guard in
 * test/test.js (that guard was written for the clean POC-5 shell
 * and bans the very words this opening needs — the room, the
 * cast names, the snap). Its own tests are in test/test.js,
 * section 36, and they check this module on its own terms:
 * beats, timing, depiction rules, no numbers, no send, no
 * network, no audio, reduced-motion alternative, and that the
 * four-screen baseline is untouched. Section 37 tests the v2
 * revision: the new plates, the four Change frames, and the
 * removed line.
 *
 * Node: require('./championship.js'). Browser: window.RTchamp.
 * Self-initialising on DOMContentLoaded; it does not touch
 * app.js, and app.js does not touch it.
 */
'use strict';

/* The cast, dramatization positions (Brief v1.0; IE-03 v0.2).
 * Yearbook positions differ (Tony: running back; Henry:
 * running back / defensive back) — the fullback / tailback
 * roles here are dramatization, not yearbook fact. */
var CAST = [
  { name: 'OKABAYASHI', role: 'quarterback', beat: 'John, quarterback' },
  { name: 'REED', role: 'fullback', beat: 'Tony, fullback' },
  { name: 'WILLIAMS', role: 'tailback', beat: 'Henry, tailback' }
];

/* The five beats. Seconds are the working reference from Brief
 * v1.0 / IE-03 v0.3 (36 seconds total), not locked. */
/* The four Change frames, in order. Square plates, shown one at a
 * time, full plate visible. See the header for the red-track
 * defect and the artistic-transition disclosure. */
var CHANGE_FRAMES = [
  'img/chofu-change-v2-2026-12-06-1.jpg',
  'img/chofu-change-v2-2026-12-06-2.jpg',
  'img/chofu-change-v2-2026-12-06-3.jpg',
  'img/chofu-change-v2-2026-12-06-4.jpg'
];
var CHANGE_FRAME_MS = 2750;
var CHANGE_ALTS = [
  'Kanto Mura base housing around the small football field, 1971',
  'The houses receding, open ground and trees where the base stood',
  'A modern stadium bowl under construction around the same field',
  'The present-day grand stadium in a modern city'
];
/* Pure, Node-testable: which Change frame is showing after the
 * given milliseconds inside the Change beat. */
function changeFrameIndex(elapsedMs) {
  var ms = (typeof elapsedMs === 'number' && isFinite(elapsedMs)) ? elapsedMs : 0;
  if (ms < 0) { ms = 0; }
  var i = Math.floor(ms / CHANGE_FRAME_MS);
  if (i >= CHANGE_FRAMES.length) { i = CHANGE_FRAMES.length - 1; }
  return i;
}

var BEATS = [
  {
    id: 'room',
    seconds: 10,
    img: 'img/chofu-room-v2-2026-12-06.jpg',
    alt: 'Three players in the school room before the championship game, the field through the open door',
    caption: 'Chofu High School — the room before the championship game',
    note: 'A dramatized Chofu story inspired by real places.'
  },
  {
    id: 'walk',
    seconds: 6,
    img: 'img/chofu-walk-v2-2026-12-06.png',
    alt: 'Three players from behind, walking together down a base-housing street toward the field',
    caption: 'Out of the room, toward the field — Kanto Mura',
    note: 'The three walk together. No one speaks.'
  },
  {
    id: 'play',
    seconds: 4,
    img: 'img/chofu-play-v2-2026-12-06.jpg',
    alt: 'One play. OKABAYASHI hands to WILLIAMS. REED opens the lane.',
    caption: 'One play. John hands to Henry. Tony opens the lane.',
    note: 'No score is claimed. No outcome is claimed.'
  },
  {
    id: 'change',
    seconds: 11,
    img: 'img/chofu-change-v2-2026-12-06-1.jpg',
    alt: 'The place changes, frame by frame: base housing, open ground, a stadium under construction, the present-day stadium',
    caption: 'The same field. A different time.',
    note: 'The field stays in the middle while the place changes.'
  },
  {
    id: 'today',
    seconds: 5,
    img: 'img/chofu-today-v2-2026-12-06.jpg',
    alt: 'Ajinomoto Stadium today: a grand two-tier bowl, a soccer pitch, a crowd',
    caption: 'Chofu — today',
    note: 'Rising Together, brought to you by TASK.'
  }
];

var TOTAL_SECONDS = 36;

/* Pure, Node-testable. Never throws. */
function totalSeconds() { return TOTAL_SECONDS; }
function beatCount() { return BEATS.length; }
function beatAt(i) {
  var n = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
  if (n < 0) { n = 0; }
  if (n >= BEATS.length) { n = BEATS.length - 1; }
  return BEATS[n];
}
function beatIndexAtElapsed(seconds) {
  var s = (typeof seconds === 'number' && isFinite(seconds)) ? seconds : 0;
  if (s < 0) { s = 0; }
  var acc = 0;
  for (var i = 0; i < BEATS.length; i++) {
    acc += BEATS[i].seconds;
    if (s < acc) { return i; }
  }
  return BEATS.length - 1;
}
function nextBeatIndex(i) {
  var n = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
  if (n < 0) { return 0; }
  if (n >= BEATS.length - 1) { return BEATS.length - 1; }
  return n + 1;
}
function isLastBeat(i) {
  var n = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
  return n >= BEATS.length - 1;
}
function beatPositionLabel(i) {
  var n = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
  if (n < 0) { n = 0; }
  if (n >= BEATS.length) { n = BEATS.length - 1; }
  return (n + 1) + ' / ' + BEATS.length;
}
function castNames() { return CAST.map(function (c) { return c.name; }); }
function castByRole(role) {
  for (var i = 0; i < CAST.length; i++) {
    if (CAST[i].role === role) { return CAST[i]; }
  }
  return null;
}

/* One play, as positions on the field. Formation: John under
 * centre, Tony directly behind him, Henry deeper. After the
 * snap: John pivots and hands to Henry, Tony moves ahead
 * through the gap, Henry reads Tony's shoulder and cuts. All
 * three stay rear views, helmets on, names on backs. The
 * positions are percentages across / down the field plate,
 * so the same diagram works at any screen size. */
var PLAY_FORMATION = {
  quarterback: { x: 50, y: 62 },
  fullback: { x: 50, y: 74 },
  tailback: { x: 58, y: 86 }
};
var PLAY_AFTER_SNAP = {
  quarterback: { x: 44, y: 66 },
  fullback: { x: 56, y: 52 },
  tailback: { x: 62, y: 58 }
};
function playPosition(role, snapped) {
  var table = snapped ? PLAY_AFTER_SNAP : PLAY_FORMATION;
  var p = table[role];
  if (!p) { return null; }
  return { x: p.x, y: p.y };
}

/* A rear-view figure, drawn as inline SVG by this module only.
 * Helmet, jersey with the name on the back, long sleeves and
 * gloves — no face, no number, no skin-tone label. Build and
 * posture differ by role: the quarterback stands tallest and
 * holds the ball, the fullback is widest and leads, the
 * tailback is lowest and cuts. */
function figureSvg(role) {
  var c = castByRole(role);
  if (!c) { return ''; }
  var name = c.name;
  var build = role === 'fullback' ? 'M18 34 h44 v34 q0 6 -6 6 h-30 q-6 0 -6 -6 z'
    : role === 'tailback' ? 'M22 36 h36 v30 q0 6 -6 6 h-24 q-6 0 -6 -6 z'
    : 'M20 34 h40 v34 q0 6 -6 6 h-28 q-6 0 -6 -6 z';
  return '<svg viewBox="0 0 80 110" role="img" aria-label="' + name + ', ' + role + ', from behind">' +
    '<circle cx="40" cy="18" r="14" fill="#9e2b1f" stroke="#f2f0e4" stroke-width="2"/>' +
    '<rect x="38" y="4" width="4" height="28" fill="#f2f0e4"/>' +
    '<path d="' + build + '" fill="#f2f0e4" stroke="#9e2b1f" stroke-width="2"/>' +
    '<text x="40" y="52" text-anchor="middle" font-size="8" font-weight="700" fill="#9e2b1f" font-family="sans-serif">' + name + '</text>' +
    '<rect x="26" y="72" width="10" height="26" rx="4" fill="#2e3440"/>' +
    '<rect x="44" y="72" width="10" height="26" rx="4" fill="#2e3440"/>' +
    '</svg>';
}

/* Browser wiring only. Builds the five beats inside the empty
 * #championship panel in the page, runs the 36-second sequence
 * on "Begin in Chofu", and hands the visitor to Respond or to
 * the preserved four-screen sequence at the end. Runs on
 * DOMContentLoaded; in Node (no document) it does nothing. */
function wireChampionship(doc) {
  if (!doc) { return false; }
  var panel = doc.getElementById('championship');
  var stage = doc.getElementById('champ-stage');
  var caption = doc.getElementById('champ-caption');
  var note = doc.getElementById('champ-note');
  var position = doc.getElementById('champ-position');
  var progress = doc.getElementById('champ-progress');
  var nextBtn = doc.getElementById('champ-next');
  var pauseBtn = doc.getElementById('champ-pause');
  var stillBtn = doc.getElementById('champ-still');
  var replayBtn = doc.getElementById('champ-replay');
  var respondBtn = doc.getElementById('champ-respond');
  var moreBtn = doc.getElementById('champ-more');
  if (!panel || !stage || !caption || !nextBtn) { return false; }

  var reduced = false;
  try {
    reduced = !!(doc.defaultView && doc.defaultView.matchMedia &&
      doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) { reduced = false; }
  var stillsOnly = reduced;
  var current = 0;
  var timer = null;
  var paused = false;
  var running = false;

  function clearTimer() {
    if (timer !== null) {
      var t = timer; timer = null;
      if (doc.defaultView && doc.defaultView.clearTimeout) { doc.defaultView.clearTimeout(t); }
      else if (typeof clearTimeout === 'function') { clearTimeout(t); }
    }
    clearChangeTimer();
  }
  var changeTimer = null;
  var changeIndex = 0;
  function clearChangeTimer() {
    if (changeTimer !== null) {
      var ct = changeTimer; changeTimer = null;
      if (doc.defaultView && doc.defaultView.clearTimeout) { doc.defaultView.clearTimeout(ct); }
      else if (typeof clearTimeout === 'function') { clearTimeout(ct); }
    }
  }
  function updateChangeFrames() {
    if (!stage.querySelectorAll) { return; }
    var frames = stage.querySelectorAll('.champ-change-frame');
    if (!frames || !frames.length) { return; }
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].classList) { frames[i].classList.toggle('champ-change-hidden', i !== changeIndex); }
    }
  }
  function startChangeChain() {
    clearChangeTimer();
    if (!running || paused || stillsOnly) { return; }
    if (!BEATS[current] || BEATS[current].id !== 'change') { return; }
    if (changeIndex >= CHANGE_FRAMES.length - 1) { return; }
    var set = (doc.defaultView && doc.defaultView.setTimeout) || setTimeout;
    changeTimer = set(function () {
      changeTimer = null;
      if (!running || paused || stillsOnly) { return; }
      if (panel.getAttribute('data-beat') !== 'change') { return; }
      if (changeIndex >= CHANGE_FRAMES.length - 1) { return; }
      changeIndex += 1;
      updateChangeFrames();
      startChangeChain();
    }, CHANGE_FRAME_MS);
  }
  function schedule() {
    clearTimer();
    if (stillsOnly || paused || !running) { return; }
    var beat = BEATS[current];
    var set = (doc.defaultView && doc.defaultView.setTimeout) || setTimeout;
    /* Round 2, 2026-12-06: the timer records its advance in
     * lastAdvanceMs, so a manual Next tap landing just after
     * the timer fired is ignored by the global guard instead
     * of advancing a second beat. The timer itself is not
     * gated: it cannot fire within 500 ms of a manual
     * advance, because show() clears the old timer when a
     * manual advance lands. */
    timer = set(function () {
      lastAdvanceMs = Date.now();
      show(nextBeatIndex(current));
    }, beat.seconds * 1000);
  }

  /* Round 2, 2026-12-06: preload the next beat's plate, so a
   * Next tap shows the image at once instead of a dark stage
   * for 1-2 seconds while the plate loads. Only the next
   * beat is preloaded — when it is the Change, all four of
   * its frames — and each plate is preloaded at most once.
   * Best-effort: a failed preload never breaks the opening,
   * the plate simply loads on demand when its beat starts,
   * as before. The four-screen baseline images are not
   * preloaded here. */
  var preloaded = {};
  function preload(src) {
    if (!src || preloaded[src]) { return; }
    preloaded[src] = true;
    try {
      var img = doc.createElement('img');
      img.src = src;
    } catch (e) { /* best-effort only */ }
  }
  function preloadNextBeat() {
    var n = nextBeatIndex(current);
    if (n === current) { return; }
    var beat = BEATS[n];
    if (!beat) { return; }
    if (beat.id === 'change') {
      CHANGE_FRAMES.forEach(preload);
    } else {
      preload(beat.img);
    }
  }

  /* The v1 flat diagram renderer was retired in v2, 2026-12-06:
 * the play is now a painted plate, not SVG figures on a green
 * field. The formation record (PLAY_FORMATION, PLAY_AFTER_SNAP,
 * playPosition, figureSvg) is kept, exported, and tested — it is
 * the formation record, not a rendered diagram. */
  function show(i) {
    current = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
    if (current < 0) { current = 0; }
    if (current >= BEATS.length) { current = BEATS.length - 1; }
    var beat = BEATS[current];
    panel.setAttribute('data-beat', beat.id);
    panel.classList.toggle('champ-stills', stillsOnly);
    clearChangeTimer();
    changeIndex = 0;
    stage.innerHTML = '';
    if (stage.classList) { stage.classList.remove('champ-change-stills'); }
    if (beat.id === 'change') {
      /* Four square frames in order, one at a time, full plate
       * visible. In stills mode all four show at once, in a
       * grid, so the transformation reads without animation. */
      var html = '';
      CHANGE_FRAMES.forEach(function (src, i) {
        html += '<img class="champ-img champ-change-frame' +
          (stillsOnly ? '' : (i === 0 ? '' : ' champ-change-hidden')) +
          '" src="' + src + '" alt="' + CHANGE_ALTS[i] + '">';
      });
      html += '<div class="champ-anchor" aria-hidden="true"></div>';
      stage.innerHTML = html;
      if (stillsOnly && stage.classList) { stage.classList.add('champ-change-stills'); }
    } else {
      /* Single painted plate. Rendered as HTML, not by
       * createElement, so the alt text — including the play
       * caption naming the three players — is in the stage
       * markup the tests read. */
      stage.innerHTML = '<img class="champ-img" src="' + beat.img + '" alt="' + beat.alt + '">';
    }
    caption.textContent = beat.caption;
    if (note) { note.textContent = beat.note; }
    if (position) { position.textContent = beatPositionLabel(current); }
    if (progress) { progress.style.width = Math.round(((current + 1) / BEATS.length) * 100) + '%'; }
    var last = isLastBeat(current);
    nextBtn.hidden = last;
    if (pauseBtn) { pauseBtn.hidden = last; }
    if (stillBtn) { stillBtn.hidden = last; }
    if (replayBtn) { replayBtn.hidden = !last; }
    if (respondBtn) { respondBtn.hidden = !last; }
    if (moreBtn) { moreBtn.hidden = !last; }
    schedule();
    /* The Change frame chain is armed AFTER schedule(), on
     * purpose. schedule() clears the beat timer, and clearing
     * the beat timer also clears the Change timer
     * (clearTimer -> clearChangeTimer). Arming the chain
     * before schedule() meant it was cancelled at once: the
     * Change beat sat on frame 1 for its whole 11 seconds and
     * the transformation never moved. Found in a real-browser
     * render check, 2026-12-06, fixed the same day; section
     * 38, champ-v2-9, pins the order. startChangeChain()
     * guards on the current beat, so calling it for every
     * beat is safe — it returns at once unless the beat is
     * the Change. */
    startChangeChain();
    /* Preload the next beat's plate now, while the current
     * beat plays, so a Next tap — manual or timed — shows
     * the image at once. Called after startChangeChain() so
     * the chain arming stays the documented last step of
     * entering a beat. */
    preloadNextBeat();
    return current;
  }

  function open() {
    /* 2026-12-06 fix: mark Welcome dismissed for this visit, so
     * the async re-opener in welcome.js cannot re-show it after
     * Begin. The flag is set here and in the Begin listener. */
    if (typeof window !== 'undefined') { window.RTwelcomeDismissed = true; }
    if (doc.body && doc.body.dataset) { doc.body.dataset.welcomeDismissed = '1'; }
    panel.hidden = false;
    if (doc.body) {
      doc.body.classList.remove('first-view');
      doc.body.classList.add('champ-view');
    }
    running = true;
    paused = false;
    current = 0;
    show(0);
    return true;
  }
  function isRunning() { return running; }
  function closeToFirstView() {
    clearTimer();
    running = false;
    panel.hidden = true;
    if (doc.body) { doc.body.classList.remove('champ-view'); }
    var firstView = (typeof window !== 'undefined') ? window.RTfirstView : null;
    if (firstView && firstView.enterFirstView) { firstView.enterFirstView(); return true; }
    if (doc.body) { doc.body.classList.add('first-view'); }
    return true;
  }

  /* 2026-12-06, Next double-advance fix, round 2: one tap
   * must advance exactly one beat, even when the tap lands
   * just after the auto-advance timer fired. Round 1 used a
   * per-control guard, which stopped a double-delivered tap
   * but not a timer-plus-tap pair: the Play timer fires
   * (Play to Change) and a tap lands a moment later (Change
   * to Today), and one tap appears to skip Change. So the
   * guard is now global: lastAdvanceMs records the last beat
   * advance, from the timer callback in schedule() OR from a
   * manual Next tap, and a manual Next tap landing less than
   * ADVANCE_GUARD_MS after any advance is ignored. 500 ms
   * is far shorter than any beat (4-11 s), so a deliberate
   * second tap after seeing the new beat is never swallowed,
   * and a negative delta (the clock moved backwards) never
   * swallows a tap. Direct show() calls — open(), Replay,
   * Still frames, and the tests — do not record an advance:
   * they are restarts or re-renders, not advances, and
   * recording them would swallow the first Next tap after
   * an open. Pause keeps its own small guard, because a
   * double tap on Pause would toggle twice and look like
   * nothing happened; Pause changes no beat, so it does not
   * touch lastAdvanceMs. Still frames is a toggle since the
   * 2026-12-06 one-way-trap fix (see the header), so it
   * keeps its own small guard too, for the same reason —
   * a double-delivered tap must not toggle stills on and
   * straight off again and look like nothing happened.
   * Toggling stills changes no beat, so it does not touch
   * lastAdvanceMs either. */
  var ADVANCE_GUARD_MS = 500;
  var lastAdvanceMs = 0;
  function advanceAllowed() {
    var now = Date.now();
    var delta = now - lastAdvanceMs;
    if (delta >= 0 && delta < ADVANCE_GUARD_MS) { return false; }
    lastAdvanceMs = now;
    return true;
  }
  var lastPauseMs = 0;
  function pauseAllowed() {
    var now = Date.now();
    var delta = now - lastPauseMs;
    if (delta >= 0 && delta < ADVANCE_GUARD_MS) { return false; }
    lastPauseMs = now;
    return true;
  }
  var lastStillMs = 0;
  function stillAllowed() {
    var now = Date.now();
    var delta = now - lastStillMs;
    if (delta >= 0 && delta < ADVANCE_GUARD_MS) { return false; }
    lastStillMs = now;
    return true;
  }
  function stillLabel() { return stillsOnly ? 'Play motion' : 'Still frames'; }

  nextBtn.addEventListener('click', function () {
    if (!advanceAllowed()) { return; }
    show(nextBeatIndex(current));
  });
  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      if (!pauseAllowed()) { return; }
      paused = !paused;
      pauseBtn.textContent = paused ? 'Resume' : 'Pause';
      schedule();
      if (!paused && BEATS[current] && BEATS[current].id === 'change') { startChangeChain(); }
    });
  }
  /* 2026-12-06, Still frames one-way-trap fix: Still frames
   * is a toggle, not a one-way switch. Tap once for stills
   * (no auto-advance, Change shows all four frames at once);
   * tap again to turn stills off — show(current) re-renders
   * the beat and schedule() arms a fresh full-duration timer,
   * so auto-advance resumes from the current beat. The label
   * always says which way the next tap goes. The guard stops
   * a double-delivered tap toggling stills on and straight
   * off again. open() deliberately does NOT reset stillsOnly:
   * a reduced-motion visitor starts in stills mode by
   * preference, and that preference survives a re-open. */
  if (stillBtn) {
    stillBtn.textContent = stillLabel();
    stillBtn.addEventListener('click', function () {
      if (!stillAllowed()) { return; }
      stillsOnly = !stillsOnly;
      stillBtn.textContent = stillLabel();
      show(current);
    });
  }
  if (replayBtn) {
    replayBtn.addEventListener('click', function () {
      paused = false;
      if (pauseBtn) { pauseBtn.textContent = 'Pause'; }
      /* Replay always returns to the normal auto-advancing
       * opening from the Room — including after Still frames,
       * which otherwise left no way back to auto-advance
       * except reloading the page. */
      stillsOnly = false;
      if (stillBtn) { stillBtn.textContent = stillLabel(); }
      running = true;
      show(0);
    });
  }
  if (respondBtn) {
    respondBtn.addEventListener('click', function () {
      var talkSheet = doc.getElementById('talkback-sheet');
      if (talkSheet) { talkSheet.hidden = false; }
    });
  }
  if (moreBtn) {
    moreBtn.addEventListener('click', function () { closeToFirstView(); });
  }

  /* "Begin in Chofu" opens this opening, on a plain open only.
   * This listener is registered first (this script loads before
   * welcome.js), in the capture phase, so on a plain open it
   * runs before the Welcome wiring and stops that wiring from
   * opening the four-screen sequence instead. On any other open
   * it does nothing and the existing wiring runs as before. */
  var startBtn = doc.getElementById('welcome-play');
  if (startBtn) {
    startBtn.addEventListener('click', function (ev) {
      if (!doc.body || !doc.body.classList.contains('first-view')) { return; }
      if (ev && ev.stopImmediatePropagation) { ev.stopImmediatePropagation(); }
      if (ev && ev.preventDefault) { ev.preventDefault(); }
      /* 2026-12-06 fix: mark Welcome dismissed BEFORE opening,
       * so the async re-opener in welcome.js cannot re-show it. */
      if (typeof window !== 'undefined') { window.RTwelcomeDismissed = true; }
      if (doc.body && doc.body.dataset) { doc.body.dataset.welcomeDismissed = '1'; }
      var sheet = doc.getElementById('welcome-sheet');
      if (sheet) { sheet.hidden = true; }
      open();
    }, true);
  }

  show(0);
  return { show: show, open: open, isRunning: isRunning, closeToFirstView: closeToFirstView };
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('DOMContentLoaded', function () {
    var wired = wireChampionship(document);
    if (typeof window !== 'undefined' && wired) { window.RTchampView = wired; }
  });
}

if (typeof window !== 'undefined') {
  window.RTchamp = {
    CAST: CAST,
    BEATS: BEATS,
    TOTAL_SECONDS: TOTAL_SECONDS,
    totalSeconds: totalSeconds,
    beatCount: beatCount,
    beatAt: beatAt,
    beatIndexAtElapsed: beatIndexAtElapsed,
    nextBeatIndex: nextBeatIndex,
    isLastBeat: isLastBeat,
    beatPositionLabel: beatPositionLabel,
    castNames: castNames,
    castByRole: castByRole,
    playPosition: playPosition,
    figureSvg: figureSvg,
    CHANGE_FRAMES: CHANGE_FRAMES,
    CHANGE_FRAME_MS: CHANGE_FRAME_MS,
    changeFrameIndex: changeFrameIndex,
    wireChampionship: wireChampionship
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CAST: CAST,
    BEATS: BEATS,
    TOTAL_SECONDS: TOTAL_SECONDS,
    totalSeconds: totalSeconds,
    beatCount: beatCount,
    beatAt: beatAt,
    beatIndexAtElapsed: beatIndexAtElapsed,
    nextBeatIndex: nextBeatIndex,
    isLastBeat: isLastBeat,
    beatPositionLabel: beatPositionLabel,
    castNames: castNames,
    castByRole: castByRole,
    playPosition: playPosition,
    figureSvg: figureSvg,
    CHANGE_FRAMES: CHANGE_FRAMES,
    CHANGE_FRAME_MS: CHANGE_FRAME_MS,
    changeFrameIndex: changeFrameIndex,
    wireChampionship: wireChampionship
  };
}
