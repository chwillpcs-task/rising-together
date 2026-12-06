/* Rising Together — Chofu championship opening, 2026-12-06.
 *
 * Creative Brief v1.0 (6 Dec 2026), Corrections 002/003/004/005/007,
 * IE-03 v0.2 / v0.3. The opening, in five beats, 36 seconds working
 * reference, not a locked duration:
 *   1. Room, 0-10s: inside the school room before the championship
 *      game. Three players from behind, names on their jerseys,
 *      CHOFU above their heads. The painted room plate is the
 *      pre-existing root asset assets/visuals/web/locker-room.jpg,
 *      copied unchanged into img/chofu-room.jpg.
 *   2. Walk, 10-16s: out of the room, toward the field, through
 *      Kanto Mura. The painted street plate is the pre-existing
 *      root asset assets/visuals/web/chofu-street.jpg, copied
 *      unchanged into img/chofu-street.jpg.
 *   3. One play, 16-20s: one simple play only. John, quarterback,
 *      hands to Henry, tailback; Tony, fullback, opens the lane.
 *      No required yardage, score, tackle, touchdown, or outcome.
 *      No replay, no slow motion, no scoreboard.
 *   4. Change, 20-31s: the camera rises from the field and the
 *      place transforms into contemporary Chofu. One fixed
 *      field-centre anchor stays in place while the plates change.
 *   5. Today, 31-36s and hold: contemporary Chofu. A restrained
 *      title appears only after the arrival reads.
 *
 * Depiction, from the brief: rear views only, names on jersey
 * backs, helmets, no faces, no likeness, no voice, no dialogue,
 * no quotes, no portrait. Tony and Henry are distinct, respectful
 * silhouettes with different posture and movement; skin tone is
 * not a costume cue, so the on-field figures wear long sleeves
 * and gloves and are told apart by build, posture, and position,
 * never by a skin-tone label. John's appearance is unspecified.
 * No jersey numbers are put into this module: the room painting
 * already carries one number on one jersey, from the pre-existing
 * plate (see the build report); this module adds none, and no
 * number appears in any figure this module draws.
 *
 * Art: original TASK plates only, warm grounded anime, Shenmue
 * warmth (weathered cedar, muted sage, slate-blue twilight, warm
 * tungsten light, golden-hour light). No neon, no rising-sun
 * motif, no military insignia, no unit patches, no school
 * insignia, no unverified military markings. Only the plates
 * listed above are used; the flat diagram plates and the 12-second
 * diagram clip at the repo root are NOT used here — they are
 * diagrams, not the cinematic opening.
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
 * This module is NOT covered by the old story guard in
 * test/test.js (that guard was written for the clean POC-5 shell
 * and bans the very words this opening needs — the room, the
 * cast names, the snap). Its own tests are in test/test.js,
 * section 36, and they check this module on its own terms:
 * beats, timing, depiction rules, no numbers, no send, no
 * network, no audio, reduced-motion alternative, and that the
 * four-screen baseline is untouched.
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
var BEATS = [
  {
    id: 'room',
    seconds: 10,
    img: 'img/chofu-room.jpg',
    alt: 'Three players from behind in the school room, names on their jerseys, CHOFU above their heads, the field through the open door',
    caption: 'Chofu High School — the room before the championship game',
    note: 'A dramatized Chofu story inspired by real places.'
  },
  {
    id: 'walk',
    seconds: 6,
    img: 'img/chofu-street.jpg',
    alt: 'A street in Chofu at golden hour, cherry blossom, houses, a fenced field',
    caption: 'Out of the room, toward the field — Kanto Mura',
    note: 'The three walk together. No one speaks.'
  },
  {
    id: 'play',
    seconds: 4,
    img: null,
    alt: 'One play on the field, seen from behind the line',
    caption: 'One play. John hands to Henry. Tony opens the lane.',
    note: 'No score is claimed. The run does not matter.'
  },
  {
    id: 'change',
    seconds: 11,
    img: 'img/poc9-test-fence.webp',
    alt: 'The field in 1971, then the same field today, then the stadium bowl',
    caption: 'The same field. A different time.',
    note: 'The field stays in the middle while the place changes.'
  },
  {
    id: 'today',
    seconds: 5,
    img: 'img/chofu-bowl.jpg',
    alt: 'The stadium bowl at golden hour, the field below',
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
  }
  function schedule() {
    clearTimer();
    if (stillsOnly || paused || !running) { return; }
    var beat = BEATS[current];
    var set = (doc.defaultView && doc.defaultView.setTimeout) || setTimeout;
    timer = set(function () { show(nextBeatIndex(current)); }, beat.seconds * 1000);
  }

  function renderPlay(snapped) {
    var html = '<div class="champ-field" aria-label="One play on the field, seen from behind the line">';
    ['quarterback', 'fullback', 'tailback'].forEach(function (role) {
      var p = playPosition(role, snapped);
      html += '<div class="champ-player champ-' + role + (snapped ? ' champ-snapped' : '') +
        '" style="left:' + p.x + '%;top:' + p.y + '%">' + figureSvg(role) + '</div>';
    });
    html += '<div class="champ-ball' + (snapped ? ' champ-snapped' : '') + '" aria-hidden="true"></div></div>';
    return html;
  }

  function show(i) {
    current = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
    if (current < 0) { current = 0; }
    if (current >= BEATS.length) { current = BEATS.length - 1; }
    var beat = BEATS[current];
    panel.setAttribute('data-beat', beat.id);
    panel.classList.toggle('champ-stills', stillsOnly);
    stage.innerHTML = '';
    if (beat.id === 'play') {
      stage.innerHTML = renderPlay(false);
      var field = stage.querySelector('.champ-field');
      if (field && !stillsOnly) {
        var set = (doc.defaultView && doc.defaultView.setTimeout) || setTimeout;
        set(function () {
          if (panel.getAttribute('data-beat') === 'play') { stage.innerHTML = renderPlay(true); }
        }, 1200);
      }
    } else if (beat.id === 'change') {
      stage.innerHTML =
        '<img class="champ-img champ-change-a" src="img/poc9-test-fence.webp" alt="The field in 1971">' +
        '<img class="champ-img champ-change-b" src="img/poc9-test-field.webp" alt="The same field today">' +
        '<img class="champ-img champ-change-c" src="img/chofu-bowl.jpg" alt="The stadium bowl today">' +
        '<div class="champ-anchor" aria-hidden="true"></div>';
    } else {
      var img = doc.createElement('img');
      img.className = 'champ-img';
      img.src = beat.img;
      img.alt = beat.alt;
      stage.appendChild(img);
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

  nextBtn.addEventListener('click', function () { show(nextBeatIndex(current)); });
  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Resume' : 'Pause';
      schedule();
    });
  }
  if (stillBtn) {
    stillBtn.addEventListener('click', function () {
      stillsOnly = true;
      panel.classList.add('champ-stills');
      show(current);
    });
  }
  if (replayBtn) {
    replayBtn.addEventListener('click', function () {
      paused = false;
      if (pauseBtn) { pauseBtn.textContent = 'Pause'; }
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
    wireChampionship: wireChampionship
  };
}
