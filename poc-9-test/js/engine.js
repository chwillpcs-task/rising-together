/* Rising Together — anime / modern-gaming TEST build, 2026-12-03.
 * Built on the POC-5 clean shell (tools only, GO BACK fixes kept).
 * This build adds the full story first: five places, one neighbour
 * each (see js/stories.js) — the fence trade in Chofu 1971, Miki's
 * lost ball in Chofu today, Rin's jacket and Mrs. Umi's wall on
 * Dobuita Street in Yokosuka, and the ridge steward in Ishinomaki.
 * The poster layer stays: the alley art as the HTML poster
 * background (see index.html), the main-on-street art as a
 * background image inside TestScene, behind the five places, under
 * a translucent scrim so the places stay legible and tappable; and
 * a test-figures strip (HTML, in the How-to sheet) listing the
 * seventeen test figures, unnamed, with skin-tone labels only
 * (the two mascots carry no tone — mascots are not people).
 * The five places are still tappable; tap hit-testing is
 * coordinate-based (shapeAt), so the poster images cannot block a
 * tap. Proof level: code only, not a LINE pass.
 *
 * What this file tests, in code:
 * - Phaser 3.80.1 vendored locally boots inside the full-viewport
 *   shell under Phaser.Scale.RESIZE (no FIT, no autoCenter, no fixed
 *   canvas width) and re-sizes on window resize. The camera
 *   fit-zooms so the WHOLE 390 x 640 world fits inside the live
 *   viewport, width and height (see layoutScene, 2026-12-03 fix);
 *   there is no double canvas sizing in CSS.
 * - Poster first: the shapes sit behind a poster until the visitor
 *   taps. Muted autoplay: no sound starts until that tap. Tap-to-play
 *   sound: one short tone, created only inside the tap handler.
 * - Tap a place: it highlights, and the shell remembers which place
 *   was opened last on this device (localStorage, versioned key).
 * - Return / resume: reopening the test reads the device save and
 *   the deep link, and shows the last shape again. The save is
 *   written on every tap, on poster play, and on leave (pagehide /
 *   visibilitychange — see app.js, which calls RT.saveNow()).
 * - GO BACK fixes 2026-11-29 (see poc-5-go-back-fixes-2026-11-29.md):
 *   one localStorage namespace ('rising-together:v2', with per-user
 *   suffix), migration from the three legacy namespaces, save-key
 *   migration when the LINE identity arrives, save in every scene
 *   (here: the one TestScene, plus save-on-leave), camera fit-zoom
 *   so the whole world fits (2026-12-03 fix), layout from the live
 *   viewport height (no stale 844), reduced-motion honouring, and a
 *   muted-autoplay probe that only passes with a real src (never on
 *   a src-less video).
 *
 * Pure logic is exported for Node testing: in Node,
 * require('./engine.js') gives the helpers below. In the browser it
 * attaches as window.RT and createGame() boots Phaser.
 * LIFF-safe: no Service Worker, no server, no WASM, no CDN, no
 * download, no home-screen install. Silent until the visitor taps.
 */

(function (root) {
  'use strict';

  /* ---- One localStorage namespace (GO BACK §3) ----
   * UNIFIED_KEY is the only key this build writes. Legacy keys are
   * read once and migrated in, then removed:
   *   'rising-together:poc5-test'        (POC-5 game save, incl. :userId)
   *   'poc1-discovery-voom:follows'     (POC-1 follows)
   *   'rising-together:poc2-limits'     (POC-2 limits-test save)
   * The unified document is { version: 1, poc5: {...}, follows: [],
   * poc2: {...}|null }. Per-visitor saves are separate documents
   * under UNIFIED_KEY + ':' + userId. */
  var UNIFIED_KEY = 'rising-together:v2';
  var LEGACY_POC5_KEY = 'rising-together:poc5-test';
  var LEGACY_FOLLOWS_KEY = 'poc1-discovery-voom:follows';
  var LEGACY_POC2_KEY = 'rising-together:poc2-limits';
  var SAVE_KEY = UNIFIED_KEY; // kept name: the key loadSave/writeSave use
  var saveKey = SAVE_KEY; // switched by setSaveUser when LINE knows the visitor
  var MAX_MESSAGE = 500;

  // The five places. Letters are tap targets only — each place has
  // a neighbour and a story (see js/stories.js): A the fence trade,
  // B Miki's lost ball, C Rin's jacket, D Mrs. Umi's wall,
  // E the ridge in Ishinomaki.
  var WORLD_W = 390;
  var WORLD_H = 640;
  // 2026-12-03 fix, Stage 2 screenshots 12:29 (Carl's phone, LINE):
  // the bottom places D (bar, y 480) and E (ring, y 480, outer
  // radius 52) were cut off at the bottom of the screen, and the
  // green "Tap a place" label sat on top of the ring.
  // Root cause: the camera zoomed to fill the WIDTH only, so when
  // the game area was shorter than the 640-tall world (top bar +
  // Today strip + bottom actions leave ~560 px on a 390-wide phone)
  // the camera centred on the top half and the bottom of the world
  // was never shown; the label, placed 30 px above the live
  // viewport bottom, landed at world y ~470 — inside the shape row.
  // Fix: fit the WHOLE world (fitZoomFor), centre on the whole
  // world, and never let the label sit above the bottom shape plus
  // clearance (LABEL_MIN_Y). Shapes, poster and label are all fully
  // visible at 390x560 and at every taller viewport.
  var SHAPE_BOTTOM = 480 + 44 + 8; // ring E: centre y 480, radius 44, outer ring + 8
  var LABEL_MIN_Y = 560; // SHAPE_BOTTOM + 28 px clearance (label half-height + gap)
  var TEST_SHAPES = [
    { id: 'shape-a', kind: 'circle', label: 'A', x: 80, y: 140, r: 44, color: 0xffffff, story: 'fence-trade' },
    { id: 'shape-b', kind: 'square', label: 'B', x: 240, y: 140, r: 44, color: 0xffffff, story: 'miki-lost-ball' },
    { id: 'shape-c', kind: 'triangle', label: 'C', x: 160, y: 300, r: 48, color: 0xffffff, story: 'rin-jacket' },
    { id: 'shape-d', kind: 'bar', label: 'D', x: 80, y: 480, r: 40, color: 0xffffff, story: 'umi-wall' },
    { id: 'shape-e', kind: 'ring', label: 'E', x: 260, y: 480, r: 44, color: 0xffffff, story: 'ishinomaki-ridge' }
  ];

  // Poster layer (2026-12-03). Two art files only, both from the
  // POC-9 anime set, used as background/poster layers and nothing
  // else. The alley is the HTML poster background (index.html); the
  // main-on-street art is the TestScene background image, drawn
  // behind the five places under a scrim. The art carries the
  // stories: the street is Rin's street, the field is Miki's field.
  // No text is drawn from the art. POSTER_SCRIM_ALPHA keeps the
  // white shapes legible over the art.
  var POSTER_ALLEY = 'img/poc9-test-poster-alley.webp';
  var SCENE_POSTER = 'img/poc9-test-main-on-street.webp';
  var POSTER_SCRIM_ALPHA = 0.35;

  // Test figures strip: the seventeen anime test figures in this build.
  // Unnamed; the only label on a people figure is the skin-tone band
  // (Monk scale). The mascots (MASCOTS, above) carry no tone band:
  // their tone is 'mascot — no tone', never an MST tone, because
  // mascots are not people. Naming is Carl's call — no figure and no
  // mascot is given a name here, and none is given on the page.
  // The three POC-9 originals show one tone, warm deep-brown skin
  // (MST-08 approx., not measured). The two Phase 2 Path 2 figures
  // (actual build, 2026-12-03) show the same Path 2 test figure, a
  // young Japanese man, light skin (MST-03 approx., not measured):
  // the separate Path 2 character image and its five-face emotion
  // strip, the two images not made in POC-8. The ten tone figures
  // cover the full range MST-01 to MST-10, one per tone, in this
  // anime style:
  // Japanese (MST-01 to MST-04), mixed Japanese and other heritage
  // (MST-05, MST-07, MST-08), other heritage (MST-06, MST-09,
  // MST-10), per Carl's balance rule (2026-12-03). No figure is a
  // named character, and none is a real person. Community review
  // M-09 is BLANK — blocking gap for public use, stated in
  // README.md, not claimed here.
  // Original mascots (actual build, 2026-12-03): two original TASK
  // test mascots, working labels MASCOT-01 and MASCOT-02 only.
  // Naming is Carl's call — no name is given here, and none is
  // given on the page. Mascots are not people: they carry no
  // skin-tone band, so their tone is 'mascot — no tone', never an
  // MST tone. They are test mascots in the figures strip, nothing
  // more: no dialogue, no voice, no story, no place. They are
  // original TASK mascots, not any existing character. Community
  // review M-09 is BLANK — blocking gap for public use, stated in
  // README.md, not claimed here.
  // MASCOT-01: small round paper-lantern companion, warm cedar-brown
  // wooden frame, warm cream paper belly glowing softly with warm
  // tungsten light, single small sage-green leaf sprout on top, big
  // expressive friendly eyes, small waving arm. Plain flat warm cream
  // background, no text, no signs, no disc, no rays, no beams, no
  // radial fan, no glow behind the figure.
  // MASCOT-02: small round plum companion, deep warm mahogany-plum
  // body, warm cream belly, slate-blue scarf, one arm raised in a
  // happy wave, big expressive friendly eyes, open cheerful smile.
  // Different silhouette from MASCOT-01. Plain flat warm cream
  // background, no text, no signs, no disc, no rays, no beams, no
  // radial fan, no glow behind the figure.
  // Declared before TEST_FIGURES: the strip list concats this list,
  // so it must hold its values first.
  var MASCOTS = [
    { file: 'img/poc9-test-mascot-01.webp', tone: 'mascot — no tone', origin: 'actual build, mascots 2026-12-03' },
    { file: 'img/poc9-test-mascot-02.webp', tone: 'mascot — no tone', origin: 'actual build, mascots 2026-12-03' }
  ];

  var TEST_FIGURES = [
    { file: 'img/poc9-test-character-streetwear.webp', tone: 'MST-08 approx.', origin: 'poc-9 original' },
    { file: 'img/poc9-test-emotion-strip.webp', tone: 'MST-08 approx.', origin: 'poc-9 original' },
    { file: 'img/poc9-test-main-on-street.webp', tone: 'MST-08 approx.', origin: 'poc-9 original' },
    { file: 'img/poc9-test-path2-character.webp', tone: 'MST-03 approx.', origin: 'actual build, Phase 2 2026-12-03' },
    { file: 'img/poc9-test-path2-emotion-strip.webp', tone: 'MST-03 approx.', origin: 'actual build, Phase 2 2026-12-03' },
    { file: 'img/poc9-test-figure-mst01.webp', tone: 'MST-01', origin: 'actual build, new 2026-12-03' },
    { file: 'img/poc9-test-figure-mst02-jp-young-man.webp', tone: 'MST-02', origin: 'poc-9 test, new' },
    { file: 'img/poc9-test-figure-mst03.webp', tone: 'MST-03', origin: 'actual build, new 2026-12-03' },
    { file: 'img/poc9-test-figure-mst04-jp-young-woman.webp', tone: 'MST-04', origin: 'poc-9 test, new' },
    { file: 'img/poc9-test-figure-mst05.webp', tone: 'MST-05', origin: 'actual build, new 2026-12-03' },
    { file: 'img/poc9-test-figure-mst06.webp', tone: 'MST-06', origin: 'actual build, new 2026-12-03' },
    { file: 'img/poc9-test-figure-mst07-mixed.webp', tone: 'MST-07', origin: 'poc-9 test, new' },
    { file: 'img/poc9-test-figure-mst08.webp', tone: 'MST-08', origin: 'actual build, new 2026-12-03' },
    { file: 'img/poc9-test-figure-mst09.webp', tone: 'MST-09', origin: 'actual build, new 2026-12-03' },
    { file: 'img/poc9-test-figure-mst10.webp', tone: 'MST-10', origin: 'poc-9 test, new' }
  ].concat(MASCOTS);

  // Palette, decided (actual build, 2026-12-03): ONE palette only —
  // Shenmue warmth. Decided by Carl 2026-12-03 13:44 CST. The other
  // test option is CUT, permanently: not a test option, not a
  // fallback, and no switcher is left in the build. Skin tones
  // MST-01 to MST-10 are unchanged — the palette changes ground,
  // light and outline, never a tone. No art was re-rendered: the 15
  // figures are the same art files as before. Full hex table is in
  // README.md. No disc, no rays, no beams, no radial fan, no glow
  // behind any figure.
  var SKIN_TONES = {
    'MST-01': '#F6EDE4', 'MST-02': '#F3E7DB', 'MST-03': '#F7EAD0',
    'MST-04': '#EADABA', 'MST-05': '#D7BD96', 'MST-06': '#A07E56',
    'MST-07': '#825C43', 'MST-08': '#604134', 'MST-09': '#3A312A',
    'MST-10': '#292420'
  };
  var PALETTE_DECISION = 'Shenmue warmth';
  var DEFAULT_PALETTE_ID = 'shenmue-warm';
  var PALETTES = {
    'shenmue-warm': {
      id: 'shenmue-warm', name: 'Shenmue warmth',
      style: 'Weathered cedar, muted sage, slate-blue twilight, warm tungsten lantern light, golden-hour light',
      source: 'Spinoff Agenda item 3, 2026-12-03',
      ground: {
        cedar: '#8A6B4F', cedarShadow: '#5C4630', mutedSage: '#8A9A7B',
        slateTwilight: '#3A4A5E', warmCream: '#EFE3CC', mahogany: '#6B3A2A'
      },
      light: {
        tungsten: '#FFB85C', goldenHour: '#E8A85C', cocoa: '#A9713F',
        caramel: '#C68A4B'
      },
      outline: '#2E2118', accent: '#FFB85C',
      scrim: 'rgba(60, 40, 20, 0.45)', skinTones: SKIN_TONES
    }
  };
  function paletteIds() { return ['shenmue-warm']; }
  function paletteFor(id) {
    return (typeof id === 'string' && PALETTES[id]) ? PALETTES[id] : null;
  }
  function resolvePalette(id) { return paletteFor(id) || PALETTES[DEFAULT_PALETTE_ID]; }
  // One palette only. The id is fixed: there is no pick, no switch,
  // and nothing to save.
  var currentPaletteId = DEFAULT_PALETTE_ID;
  function getPaletteId() { return currentPaletteId; }
  function setPalette(id) {
    currentPaletteId = resolvePalette(id).id;
    return currentPaletteId;
  }
  function paletteStatus(id) {
    var p = resolvePalette(id);
    return 'Palette: ' + p.name + '. Decided by Carl 2026-12-03 13:44 CST.';
  }
  function paletteCssVars(id) {
    var p = resolvePalette(id);
    return { '--palette-accent': p.accent, '--palette-outline': p.outline, '--palette-scrim': p.scrim };
  }

  // Cover-scale for a poster image over the 390 x 640 world: the
  // larger of the two axis scales, so the art fills the world with
  // no stretch and no gap (sides crop). Pure; 0 for bad input.
  function posterScaleFor(imageW, imageH) {
    if (typeof imageW !== 'number' || typeof imageH !== 'number' ||
        !isFinite(imageW) || !isFinite(imageH) || imageW <= 0 || imageH <= 0) {
      return 0;
    }
    return Math.max(WORLD_W / imageW, WORLD_H / imageH);
  }

  // One share line per place, tied to the story the visitor is on
  // (GO BACK §10: the shared line is the seen piece's line, never a
  // random interlude picked at tap time). Each line is a full plain
  // sentence from the story catalogue (js/stories.js).
  var SHARE_LINES = {
    'shape-a': 'The fence trade — Chofu, 1971. Snow falls on the fence between the base houses and the shopping street, and a baker trades warm nikuman for winter oranges before the last train leaves.',
    'shape-b': "Miki's lost ball — Chofu today. Miki's ball has rolled away across the open field, and together you trace the faint chalk line of the old field under the new stadium.",
    'shape-c': "The jacket that fits nobody — Dobuita Street, Yokosuka. Rin the tailor's apprentice has a jacket that fits nobody, and she needs a hand to measure it and fit it.",
    'shape-d': "Mrs. Umi's wall of promises — Dobuita Street, Yokosuka. Mrs. Umi's café wall holds lunch tabs neither side can read alone, and three matched slips make the café livelier.",
    'shape-e': 'The ridge that gave its soil — Ishinomaki. The steward walks the high ground above the coast, placing three wayfinding markers so neighbours can meet before any alarm sounds.'
  };
  function shareLineFor(shapeId) {
    return SHARE_LINES[shapeId] || 'Five neighbours, five places — walk them in LINE.';
  }
  // One title per place, cross-checked against js/stories.js by the
  // test suite. Used for the resume line and the place status line.
  var STORY_TITLES = {
    'shape-a': 'The fence trade',
    'shape-b': "Miki's lost ball",
    'shape-c': 'The jacket that fits nobody',
    'shape-d': "Mrs. Umi's wall of promises",
    'shape-e': 'The ridge that gave its soil'
  };
  function placeTitleFor(shapeId) {
    return STORY_TITLES[shapeId] || null;
  }

  // Size the game from the #game container. Falls back to the window,
  // then to the design size, only as a last resort. Never throws;
  // always returns positive integers.
  function gameSizeFor(parentW, parentH) {
    var w = (typeof parentW === 'number' && isFinite(parentW) && parentW > 0)
      ? Math.floor(parentW) : 0;
    var h = (typeof parentH === 'number' && isFinite(parentH) && parentH > 0)
      ? Math.floor(parentH) : 0;
    if (!w && typeof window !== 'undefined' && window.innerWidth > 0) {
      w = Math.floor(window.innerWidth);
    }
    if (!h && typeof window !== 'undefined' && window.innerHeight > 0) {
      h = Math.floor(window.innerHeight);
    }
    if (!w) { w = 390; }
    if (!h) { h = 844; }
    return { width: w, height: h };
  }

  // Camera zoom so the 390-wide painted world fills the viewport
  // width (GO BACK §7). Pure: zoom = viewport width / WORLD_W.
  // Height is NOT stretched: the world is WORLD_H tall and the extra
  // viewport height is LINE-green shell, laid out from the live
  // height, never from a stale 844.
  function zoomFor(viewportWidth) {
    if (typeof viewportWidth !== 'number' || !isFinite(viewportWidth) || viewportWidth <= 0) {
      return 1;
    }
    return viewportWidth / WORLD_W;
  }
  // Fit-zoom: the largest zoom that shows the WHOLE 390 x 640 world
  // inside the live viewport, width AND height. With height given
  // this is min(width zoom, height zoom); without a usable height it
  // falls back to the width-only zoomFor, so old callers keep their
  // behaviour. At 390 x 560 this is 0.875 — the whole world, all five
  // shapes and the label, fits with nothing clipped.
  function fitZoomFor(viewportWidth, viewportHeight) {
    var wz = zoomFor(viewportWidth);
    if (typeof viewportHeight !== 'number' || !isFinite(viewportHeight) || viewportHeight <= 0) {
      return wz;
    }
    return Math.min(wz, viewportHeight / WORLD_H);
  }
  // Y for the bottom label, in world coords, from the LIVE viewport
  // height and the current zoom (GO BACK §7: no fixed-844 layout).
  // The label is scroll-factor 0 (screen-fixed), so its screen Y is
  // y * zoom: y = (viewportHeight - 30) / zoom puts it 30 px above the
  // bottom of the live viewport. Floor: never above LABEL_MIN_Y —
  // the old value at a short viewport / high zoom (e.g. 407 at
  // 844 x zoom 2) sat inside the bottom shape row and on top of the
  // ring. The label is always below the bottom shape plus clearance.
  function labelYFor(viewportHeight, zoom) {
    var z = (typeof zoom === 'number' && isFinite(zoom) && zoom > 0) ? zoom : 1;
    var h = (typeof viewportHeight === 'number' && isFinite(viewportHeight) && viewportHeight > 0)
      ? viewportHeight : 844;
    return Math.max(Math.round((h - 30) / z), LABEL_MIN_Y);
  }

  // Respond guard: text only, at most 500 characters.
  function clampMessage(text) {
    var t = (typeof text === 'string') ? text.trim() : '';
    if (t.length <= MAX_MESSAGE) { return { text: t, truncated: false }; }
    return { text: t.slice(0, MAX_MESSAGE), truncated: true };
  }

  // Share-text guard (GO BACK §2): clamp to 500 characters while
  // keeping the deep-link URL whole. The prose before the URL is
  // trimmed; the URL itself is never cut, so a shared link always
  // opens. Returns { text, truncated }.
  function clampShareText(text, url) {
    var u = (typeof url === 'string') ? url : '';
    var t = (typeof text === 'string') ? text.trim() : '';
    var full = u ? (t ? t + ' ' + u : u) : t;
    if (full.length <= MAX_MESSAGE) { return { text: full, truncated: false }; }
    if (u.length >= MAX_MESSAGE) { return { text: u.slice(0, MAX_MESSAGE), truncated: true }; }
    var room = MAX_MESSAGE - u.length - 1;
    var prose = t.slice(0, room);
    return { text: prose + ' ' + u, truncated: true };
  }

  // Which test shape, if any, is at a tap point (world coords).
  // Returns the shape id, or null when the tap hit empty canvas.
  // Never throws.
  function shapeAt(x, y) {
    if (typeof x !== 'number' || typeof y !== 'number' || !isFinite(x) || !isFinite(y)) {
      return null;
    }
    var best = null;
    var bestD = Infinity;
    TEST_SHAPES.forEach(function (s) {
      var dx = x - s.x;
      var dy = y - s.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d <= s.r + 12 && d < bestD) { best = s.id; bestD = d; }
    });
    return best;
  }

  // ---- Poster first / tap-to-play sound (pure state machine) ----
  // poster: 'poster' (shapes hidden behind the poster) or 'playing'.
  // sound: 'muted' until the visitor taps, then 'on'. No autoplay:
  // sound can only become 'on' through tapToPlay().
  function posterFirst(state) {
    return (state && state.poster) === 'poster';
  }
  function tapToPlay(state) {
    var s = state || { poster: 'poster', sound: 'muted' };
    return { poster: 'playing', sound: 'on', lastShape: s.lastShape || null };
  }

  // ---- Reduced motion (GO BACK §9) ----
  // True when the visitor asked for reduced motion. Phaser tweens
  // and CSS animation must be skipped when this is true. Pure except
  // for the matchMedia read; returns false where matchMedia is absent.
  function prefersReducedMotion() {
    try {
      if (typeof window !== 'undefined' && window.matchMedia) {
        return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
    } catch (e) { /* fall through */ }
    return false;
  }

  // ---- Muted-autoplay probe (GO BACK §9) ----
  // Probes a REAL video element with a REAL src (vendor/silent-1s.mp4).
  // A src-less video can never pass: it returns 'no-src'
  // (inconclusive), never 'pass'. Returns a Promise of
  // { result: 'pass'|'blocked'|'no-src'|'no-video'|'unsupported', detail }.
  // 'pass' means play() resolved on a video that actually has media.
  function probeMutedAutoplay(video) {
    if (!video || typeof video.play !== 'function') {
      return Promise.resolve({ result: 'no-video', detail: 'No video element was supplied.' });
    }
    var src = '';
    try { src = video.currentSrc || video.src || ''; } catch (e) { src = ''; }
    if (!src) {
      return Promise.resolve({ result: 'no-src', detail: 'Video has no src — a src-less play() proves nothing about the gesture gate.' });
    }
    var p;
    try { p = video.play(); } catch (e) {
      return Promise.resolve({ result: 'blocked', detail: 'play() threw: ' + (e && e.name ? e.name : 'error') });
    }
    if (!p || typeof p.then !== 'function') {
      return Promise.resolve({ result: 'unsupported', detail: 'play() returned no promise on this device.' });
    }
    return p.then(function () {
      return { result: 'pass', detail: 'Muted play() resolved with a real src.' };
    }).catch(function (err) {
      return { result: 'blocked', detail: 'play() rejected: ' + (err && err.name ? err.name : 'rejected') };
    });
  }

  // ---- Device save: return / resume, ONE namespace (GO BACK §3) ----
  function saveKeyFor(userId) {
    if (userId) { return UNIFIED_KEY + ':' + userId; }
    return UNIFIED_KEY;
  }
  function defaultSave() {
    return { lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: null, lastMood: null, lastSticker: null };
  }
  function defaultDoc() {
    return { version: 1, poc5: defaultSave(), follows: [], poc2: null };
  }
  function storage() {
    try {
      return (typeof localStorage !== 'undefined') ? localStorage : null;
    } catch (e) { return null; }
  }
  function readRaw(store, key) {
    try { return store ? store.getItem(key) : null; } catch (e) { return null; }
  }
  function writeRaw(store, key, value) {
    try { if (store) { store.setItem(key, value); return true; } } catch (e) { /* storage unavailable */ }
    return false;
  }
  function removeRaw(store, key) {
    try { if (store) { store.removeItem(key); } } catch (e) { /* ignore */ }
  }
  // Migrate the three legacy namespaces into the unified document
  // stored under `key`. Legacy POC-5 save (generic or per-user),
  // POC-1 follows, POC-2 limits save. Migrated legacy keys are
  // removed after a successful import. Returns { migrated: [...] }.
  // Never throws. Exported for tests.
  function migrateLegacyStores(key) {
    var store = storage();
    var done = [];
    if (!store) { return { migrated: done }; }
    var target = key || saveKey;
    var doc = null;
    try {
      var rawDoc = readRaw(store, target);
      if (rawDoc) { doc = JSON.parse(rawDoc); }
    } catch (e) { doc = null; }
    if (!doc || typeof doc !== 'object' || doc.version !== 1) { doc = defaultDoc(); }
    // Legacy POC-5 save: same key family, old name.
    var legacyKey = (target === UNIFIED_KEY) ? LEGACY_POC5_KEY : LEGACY_POC5_KEY + target.slice(UNIFIED_KEY.length);
    try {
      var legacyRaw = readRaw(store, legacyKey);
      if (legacyRaw) {
        var legacy = JSON.parse(legacyRaw);
        if (legacy && typeof legacy === 'object' && !doc.poc5.lastShape && legacy.lastShape) {
          doc.poc5 = normaliseSave(legacy);
          done.push(legacyKey);
        } else if (legacy && typeof legacy === 'object') {
          done.push(legacyKey + ' (already covered)');
        }
        removeRaw(store, legacyKey);
      }
    } catch (e) { /* corrupt legacy value: leave the unified doc alone */ }
    // POC-1 follows.
    try {
      var followsRaw = readRaw(store, LEGACY_FOLLOWS_KEY);
      if (followsRaw) {
        var follows = JSON.parse(followsRaw);
        if (Array.isArray(follows) && (!doc.follows || doc.follows.length === 0)) {
          doc.follows = follows;
        }
        done.push(LEGACY_FOLLOWS_KEY);
        removeRaw(store, LEGACY_FOLLOWS_KEY);
      }
    } catch (e) { /* ignore */ }
    // POC-2 limits-test save.
    try {
      var poc2Raw = readRaw(store, LEGACY_POC2_KEY);
      if (poc2Raw) {
        var poc2 = JSON.parse(poc2Raw);
        if (poc2 && typeof poc2 === 'object' && !doc.poc2) { doc.poc2 = poc2; }
        done.push(LEGACY_POC2_KEY);
        removeRaw(store, LEGACY_POC2_KEY);
      }
    } catch (e) { /* ignore */ }
    writeRaw(store, target, JSON.stringify(doc));
    return { migrated: done };
  }
  function normaliseSave(parsed) {
    var out = defaultSave();
    if (typeof parsed.lastShape === 'string') { out.lastShape = parsed.lastShape; }
    if (typeof parsed.taps === 'number') { out.taps = parsed.taps; }
    if (parsed.poster === 'playing') { out.poster = 'playing'; }
    if (parsed.sound === 'on') { out.sound = 'on'; }
    if (parsed.owner === 'line-user' || parsed.owner === 'device-shared') { out.owner = parsed.owner; }
    if (typeof parsed.lastMoment === 'string') { out.lastMoment = parsed.lastMoment; }
    /* Last half-card run, as one string 'places:<result>:<date>'
     * (Spinoff Agenda item 1, return/resume). A plain string keeps
     * this file free of the record's field names; the half-card
     * module builds and reads the string. Bad values become null. */
    if (typeof parsed.lastHalfcard === 'string' &&
        /^places:(done|timed-out|left):\d{4}-\d{2}-\d{2}$/.test(parsed.lastHalfcard)) {
      out.lastHalfcard = parsed.lastHalfcard;
    }
    /* Last mood run, as one string 'mood:<mood id>:<result>:<date>'
     * (Spinoff Agenda item 2, return/resume). A plain string keeps
     * this file free of the record's field names; the mood module
     * builds and reads the string. Bad values become null. */
    if (typeof parsed.lastMood === 'string' &&
        /^mood:[a-z-]+:(done|timed-out|left):\d{4}-\d{2}-\d{2}$/.test(parsed.lastMood)) {
      out.lastMood = parsed.lastMood;
    }
    /* Last sticker, as one string
     * 'sticker:<sticker id>:<result>:<date>' (Spinoff Agenda
     * item 4, return/resume). A plain string keeps this file free
     * of the record's field names; the sticker module builds and
     * reads the string. Bad values become null. */
    if (typeof parsed.lastSticker === 'string' &&
        /^sticker:[a-z0-9-]+:(previewed|attached|left):\d{4}-\d{2}-\d{2}$/.test(parsed.lastSticker)) {
      out.lastSticker = parsed.lastSticker;
    }
    if (typeof parsed.lastVisit === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastVisit)) { out.lastVisit = parsed.lastVisit; }
    if (typeof parsed.visits === 'number' && parsed.visits >= 0) { out.visits = Math.floor(parsed.visits); }
    return out;
  }
  function loadDoc(key) {
    var store = storage();
    var target = key || saveKey;
    migrateLegacyStores(target);
    try {
      var raw = readRaw(store, target);
      if (!raw) { return defaultDoc(); }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) { return defaultDoc(); }
      var doc = defaultDoc();
      if (parsed.poc5 && typeof parsed.poc5 === 'object') { doc.poc5 = normaliseSave(parsed.poc5); }
      if (Array.isArray(parsed.follows)) { doc.follows = parsed.follows; }
      if (parsed.poc2 && typeof parsed.poc2 === 'object') { doc.poc2 = parsed.poc2; }
      return doc;
    } catch (e) {
      return defaultDoc();
    }
  }
  function writeDoc(doc, key) {
    var store = storage();
    writeRaw(store, key || saveKey, JSON.stringify(doc || defaultDoc()));
  }
  function loadSave() { return loadDoc().poc5; }
  function writeSave(save) {
    var doc = loadDoc();
    doc.poc5 = normaliseSave(save || {});
    writeDoc(doc);
  }
  // In-memory current save: every scene write goes through this, so
  // save-on-leave (pagehide / visibilitychange) always has the latest
  // state even if the visitor never taps again. Written on every tap,
  // on poster play, and on leave (app.js calls saveNow()).
  var current = null;
  function getCurrentSave() {
    if (!current) { current = loadSave(); }
    return current;
  }
  function saveNow() {
    if (current) { writeSave(current); }
    return current || loadSave();
  }
  function markSaveUnkeyed() {
    var s = getCurrentSave();
    s.owner = 'device-shared';
    writeSave(s);
    return s;
  }
  function markSaveKeyed() {
    var s = getCurrentSave();
    s.owner = 'line-user';
    writeSave(s);
    return s;
  }
  // Remember the last Today moment opened on this device (Stage 3
  // return/resume): the feed welcomes the visitor back to it. The
  // id is stored in the same unified save, so it survives the
  // engine's own writes; null clears it. Never throws.
  function setLastMoment(momentId) {
    var s = getCurrentSave();
    s.lastMoment = (typeof momentId === 'string' && momentId) ? momentId : null;
    current = s;
    writeSave(s);
    return s.lastMoment;
  }
  // Remember the last half-card run on this device (Spinoff Agenda
  // item 1, return/resume): one string 'places:<result>:<date>',
  // result 'done', 'timed-out', or 'left'. The string is stored in
  // the same unified save, so it survives the engine's own writes;
  // a bad value clears it to null. Never throws.
  function setLastHalfcard(record) {
    var s = getCurrentSave();
    if (typeof record === 'string' &&
        /^places:(done|timed-out|left):\d{4}-\d{2}-\d{2}$/.test(record)) {
      s.lastHalfcard = record;
    } else {
      s.lastHalfcard = null;
    }
    current = s;
    writeSave(s);
    return s.lastHalfcard;
  }
  // Remember the last mood run on this device (Spinoff Agenda
  // item 2, return/resume): one string
  // 'mood:<mood id>:<result>:<date>', result 'done', 'timed-out',
  // or 'left'. The string is stored in the same unified save, so
  // it survives the engine's own writes; a bad value clears it
  // to null. Never throws.
  function setLastMood(record) {
    var s = getCurrentSave();
    if (typeof record === 'string' &&
        /^mood:[a-z-]+:(done|timed-out|left):\d{4}-\d{2}-\d{2}$/.test(record)) {
      s.lastMood = record;
    } else {
      s.lastMood = null;
    }
    current = s;
    writeSave(s);
    return s.lastMood;
  }
  // Remember the last sticker on this device (Spinoff Agenda
  // item 4, return/resume): one string
  // 'sticker:<sticker id>:<result>:<date>', result 'previewed',
  // 'attached', or 'left'. The string is stored in the same
  // unified save, so it survives the engine's own writes; a bad
  // value clears it to null. Never throws.
  function setLastSticker(record) {
    var s = getCurrentSave();
    if (typeof record === 'string' &&
        /^sticker:[a-z0-9-]+:(previewed|attached|left):\d{4}-\d{2}-\d{2}$/.test(record)) {
      s.lastSticker = record;
    } else {
      s.lastSticker = null;
    }
    current = s;
    writeSave(s);
    return s.lastSticker;
  }
  function getSaveOwner() { return getCurrentSave().owner || 'device-shared'; }
  // Stamp a visit for the gap-fill screen (Between visits): the
  // save keeps the last visit date (ISO) and a count of visit days.
  // Called once on boot, AFTER the save key is set from the LINE
  // identity, so the stamp lands under the right key. Returns the
  // previous visit date (null on a first visit), the current date,
  // the visit count, and whether this is a first visit. The same
  // calendar date stamps once — reopening later the same day does
  // not count as a new visit. A missing or bad date stamps nothing
  // and returns the save as it stands. Never throws.
  function recordVisit(today) {
    var s = getCurrentSave();
    var previous = s.lastVisit || null;
    var out = { previous: previous, current: s.lastVisit, visits: s.visits, first: !previous };
    if (typeof today !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(today)) { return out; }
    if (previous !== today) {
      s.lastVisit = today;
      s.visits = (s.visits || 0) + 1;
      current = s;
      writeSave(s);
      out.current = s.lastVisit;
      out.visits = s.visits;
    }
    return out;
  }
  // Switch the save key to the LINE identity, MIGRATING any progress
  // already written under the previous key (GO BACK §3). If the new
  // key already has a save, the old progress is not overwritten; the
  // newer (more taps) of the two wins and is kept under the new key.
  function migrateSave(oldKey, newKey) {
    if (!oldKey || !newKey || oldKey === newKey) { return { migrated: false, reason: 'same-key' }; }
    var store = storage();
    if (!store) { return { migrated: false, reason: 'no-storage' }; }
    var oldDoc = null;
    var newDoc = null;
    try { var r = readRaw(store, oldKey); oldDoc = r ? JSON.parse(r) : null; } catch (e) { oldDoc = null; }
    try { var r2 = readRaw(store, newKey); newDoc = r2 ? JSON.parse(r2) : null; } catch (e) { newDoc = null; }
    if (!oldDoc || !oldDoc.poc5) { return { migrated: false, reason: 'nothing-to-migrate' }; }
    if (newDoc && newDoc.poc5 && (newDoc.poc5.taps || 0) >= (oldDoc.poc5.taps || 0) && newDoc.poc5.lastShape) {
      return { migrated: false, reason: 'newer-save-kept' };
    }
    var merged = newDoc && typeof newDoc === 'object' ? newDoc : defaultDoc();
    merged.version = 1;
    merged.poc5 = normaliseSave(oldDoc.poc5);
    if ((!merged.follows || merged.follows.length === 0) && Array.isArray(oldDoc.follows)) {
      merged.follows = oldDoc.follows;
    }
    if (!merged.poc2 && oldDoc.poc2) { merged.poc2 = oldDoc.poc2; }
    writeRaw(store, newKey, JSON.stringify(merged));
    return { migrated: true, reason: 'migrated' };
  }
  function setSaveUser(userId) {
    var oldKey = saveKey;
    var newKey = saveKeyFor(userId || null);
    if (oldKey !== newKey) {
      migrateSave(oldKey, newKey);
      saveKey = newKey;
      current = loadSave();
      if (userId) { markSaveKeyed(); } else { markSaveUnkeyed(); }
    } else if (userId) {
      markSaveKeyed();
    }
    return saveKey;
  }
  function getSaveKey() { return saveKey; }
  // Follows live in the same unified document (GO BACK §3: one
  // namespace). Legacy POC-1 follows are migrated in by loadDoc().
  function loadFollows() { return loadDoc().follows || []; }
  function saveFollows(followed) {
    var doc = loadDoc();
    doc.follows = Array.isArray(followed) ? followed.slice() : [];
    writeDoc(doc);
    return doc.follows;
  }
  // One honest line for a returning visitor, or null on a first visit.
  function resumeLine(save) {
    if (!save || !save.lastShape) { return null; }
    var title = placeTitleFor(save.lastShape);
    if (!title) { return null; }
    return 'Welcome back — last place you opened: ' + title + '.';
  }
  // Current hotspot for Share (GO BACK §5): the last opened place
  // when it is deep-linkable, else the deep-link hotspot the visitor
  // arrived on, else ''. A share from the start of the test in the
  // old build returned '' and landed on the start of the test; here the
  // arrival hotspot is kept, so a share preserves the place.
  var arrivalHotspot = '';
  function setArrivalHotspot(hs) { arrivalHotspot = hs || ''; }
  function getCurrentHotspot() {
    var s = getCurrentSave();
    if (s.lastShape === 'shape-a' || s.lastShape === 'shape-b' || s.lastShape === 'shape-c' ||
        s.lastShape === 'shape-d' || s.lastShape === 'shape-e') {
      return s.lastShape;
    }
    return arrivalHotspot;
  }

  // ---- Phaser boot (browser only) ----
  var currentShape = null;
  var activeScene = null;
  var activeGraphics = null;
  var activeLabel = null;

  function drawShape(graphics, shape, highlighted) {
    var c = shape.color;
    var line = highlighted ? 0x111111 : 0x06c755;
    var lw = highlighted ? 6 : 3;
    graphics.fillStyle(c, 1);
    graphics.lineStyle(lw, line, 1);
    if (shape.kind === 'circle') {
      graphics.fillCircle(shape.x, shape.y, shape.r);
      graphics.strokeCircle(shape.x, shape.y, shape.r);
    } else if (shape.kind === 'square') {
      graphics.fillRect(shape.x - shape.r, shape.y - shape.r, shape.r * 2, shape.r * 2);
      graphics.strokeRect(shape.x - shape.r, shape.y - shape.r, shape.r * 2, shape.r * 2);
    } else if (shape.kind === 'triangle') {
      graphics.fillTriangle(shape.x, shape.y - shape.r, shape.x - shape.r, shape.y + shape.r, shape.x + shape.r, shape.y + shape.r);
      graphics.strokeTriangle(shape.x, shape.y - shape.r, shape.x - shape.r, shape.y + shape.r, shape.x + shape.r, shape.y + shape.r);
    } else if (shape.kind === 'bar') {
      graphics.fillRect(shape.x - shape.r, shape.y - 15, shape.r * 2, 30);
      graphics.strokeRect(shape.x - shape.r, shape.y - 15, shape.r * 2, 30);
    } else if (shape.kind === 'ring') {
      graphics.lineStyle(10, c, 1);
      graphics.strokeCircle(shape.x, shape.y, shape.r);
      graphics.lineStyle(lw, line, 1);
      graphics.strokeCircle(shape.x, shape.y, shape.r + 8);
    }
  }

  function redrawShapes() {
    if (!activeGraphics) { return; }
    activeGraphics.clear();
    TEST_SHAPES.forEach(function (s) {
      drawShape(activeGraphics, s, s.id === currentShape);
    });
  }

  // Layout the scene from the LIVE viewport size: camera fit-zoom
  // shows the WHOLE world (width and height), camera bounds cover
  // the 390 x 640 world, the camera centres on the whole world, and
  // the bottom label sits from the live height with its floor (see
  // labelYFor). No 844 anywhere. The old centreOn clamped the
  // centre to the top half when the viewport was shorter than the
  // world — that is what cut off shapes D and E on Carl's phone.
  function layoutScene(scene) {
    if (!scene || !scene.cameras || !scene.scale) { return null; }
    var w = scene.scale.width;
    var h = scene.scale.height;
    var zoom = fitZoomFor(w, h);
    var cam = scene.cameras.main;
    cam.setZoom(zoom);
    cam.setBounds(0, 0, WORLD_W, WORLD_H);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2);
    if (activeLabel) { activeLabel.setY(labelYFor(h, zoom)); }
    return { zoom: zoom, labelY: activeLabel ? activeLabel.y : null };
  }

  // Jump to a shape (feed openMoment target, GO BACK §10): highlight
  // it and save it, whether the game is already running or not.
  function jumpToShape(shapeId) {
    var ok = TEST_SHAPES.some(function (s) { return s.id === shapeId; });
    if (!ok) { return { ok: false, reason: 'unknown-shape' }; }
    currentShape = shapeId;
    var s = getCurrentSave();
    s.lastShape = shapeId;
    s.taps += 1;
    current = s;
    writeSave(s);
    redrawShapes();
    return { ok: true, shape: shapeId };
  }

  function createGame(opts) {
    opts = opts || {};
    var parentId = opts.parent || 'game';
    var save = getCurrentSave();
    if (opts.deepLink && opts.deepLink.hotspot) {
      var hs = opts.deepLink.hotspot;
      if (TEST_SHAPES.some(function (s) { return s.id === hs; })) {
        save.lastShape = hs;
        current = save;
        writeSave(save);
      }
      setArrivalHotspot(hs);
    }
    currentShape = save.lastShape;
    if (typeof Phaser === 'undefined') { return null; }

    function TestScene() { Phaser.Scene.call(this, { key: 'TestScene' }); }
    TestScene.prototype = Object.create(Phaser.Scene.prototype);
    TestScene.prototype.constructor = TestScene;
    // Poster layer: load the main-on-street art, then draw it
    // as the scene background (cover scale, centre of the world),
    // with a translucent scrim over it so the five white shapes stay
    // legible. The shapes are drawn AFTER the poster, and taps are
    // hit-tested by coordinates (shapeAt), so the poster can never
    // block a tap. If the art fails to load, the scene still boots
    // on LINE green with the shapes alone.
    TestScene.prototype.preload = function () {
      this.load.image('poc9-main', SCENE_POSTER);
    };
    TestScene.prototype.create = function () {
      var scene = this;
      if (this.textures && this.textures.exists('poc9-main')) {
        var tex = this.textures.get('poc9-main').getSourceImage();
        var poster = this.add.image(WORLD_W / 2, WORLD_H / 2, 'poc9-main');
        poster.setScale(posterScaleFor(tex.width, tex.height));
        this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W, WORLD_H, 0x000000, POSTER_SCRIM_ALPHA);
      }
      activeScene = scene;
      var g = this.add.graphics();
      activeGraphics = g;
      redrawShapes();
      var label = this.add.text(195, labelYFor(this.scale.height, zoomFor(this.scale.width)),
        'Tap a place — five neighbours are waiting.', {
          fontSize: '16px', color: '#ffffff', backgroundColor: '#06C755'
        }).setOrigin(0.5, 0.5);
      label.setScrollFactor(0);
      activeLabel = label;
      layoutScene(scene);
      this.input.on('pointerdown', function (pointer) {
        var hit = shapeAt(pointer.worldX, pointer.worldY);
        if (!hit) { return; }
        currentShape = hit;
        var s = getCurrentSave();
        s.lastShape = hit;
        s.taps += 1;
        current = s;
        writeSave(s);
        redrawShapes();
        if (opts.onShape) { opts.onShape(hit, s); }
      });
    };

    var parentEl = (typeof document !== 'undefined')
      ? document.getElementById(parentId) : null;
    var bootSize = gameSizeFor(
      parentEl ? parentEl.clientWidth : null,
      parentEl ? parentEl.clientHeight : null);
    var game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: parentId,
      width: bootSize.width,
      height: bootSize.height,
      backgroundColor: '#06C755',
      scale: { mode: Phaser.Scale.RESIZE },
      scene: [TestScene]
    });
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('resize', function () {
        var el = document.getElementById(parentId);
        var s = gameSizeFor(el ? el.clientWidth : null, el ? el.clientHeight : null);
        game.scale.resize(s.width, s.height);
        if (activeScene) { layoutScene(activeScene); }
      });
    }
    return game;
  }

  // Sound starts only inside this tap handler. It creates one short
  // tone through the Web Audio API and stops it. Never called on load,
  // never called on boot, never autoplayed.
  function playTapTone() {
    try {
      var Ctx = (typeof window !== 'undefined')
        ? (window.AudioContext || window.webkitAudioContext) : null;
      if (!Ctx) { return false; }
      var ctx = new Ctx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.frequency.value = 660;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
      return true;
    } catch (e) {
      return false;
    }
  }

  function startGame(opts) {
    return createGame(opts || {});
  }

  var api = {
    SAVE_KEY: SAVE_KEY,
    UNIFIED_KEY: UNIFIED_KEY,
    LEGACY_POC5_KEY: LEGACY_POC5_KEY,
    LEGACY_FOLLOWS_KEY: LEGACY_FOLLOWS_KEY,
    LEGACY_POC2_KEY: LEGACY_POC2_KEY,
    MAX_MESSAGE: MAX_MESSAGE,
    WORLD_W: WORLD_W,
    WORLD_H: WORLD_H,
    SHAPE_BOTTOM: SHAPE_BOTTOM,
    LABEL_MIN_Y: LABEL_MIN_Y,
    TEST_SHAPES: TEST_SHAPES,
    POSTER_ALLEY: POSTER_ALLEY,
    SCENE_POSTER: SCENE_POSTER,
    POSTER_SCRIM_ALPHA: POSTER_SCRIM_ALPHA,
    TEST_FIGURES: TEST_FIGURES,
    MASCOTS: MASCOTS,
    SKIN_TONES: SKIN_TONES,
    PALETTE_DECISION: PALETTE_DECISION,
    DEFAULT_PALETTE_ID: DEFAULT_PALETTE_ID,
    PALETTES: PALETTES,
    paletteIds: paletteIds,
    paletteFor: paletteFor,
    resolvePalette: resolvePalette,
    getPaletteId: getPaletteId,
    setPalette: setPalette,
    paletteStatus: paletteStatus,
    paletteCssVars: paletteCssVars,
    posterScaleFor: posterScaleFor,
    currentShape: null,
    gameSizeFor: gameSizeFor,
    zoomFor: zoomFor,
    fitZoomFor: fitZoomFor,
    labelYFor: labelYFor,
    layoutScene: layoutScene,
    clampMessage: clampMessage,
    clampShareText: clampShareText,
    shareLineFor: shareLineFor,
    placeTitleFor: placeTitleFor,
    shapeAt: shapeAt,
    posterFirst: posterFirst,
    tapToPlay: tapToPlay,
    playTapTone: playTapTone,
    probeMutedAutoplay: probeMutedAutoplay,
    prefersReducedMotion: prefersReducedMotion,
    saveKeyFor: saveKeyFor,
    getSaveKey: getSaveKey,
    setSaveUser: setSaveUser,
    migrateSave: migrateSave,
    migrateLegacyStores: migrateLegacyStores,
    defaultSave: defaultSave,
    defaultDoc: defaultDoc,
    loadDoc: loadDoc,
    writeDoc: writeDoc,
    loadSave: loadSave,
    writeSave: writeSave,
    getCurrentSave: getCurrentSave,
    saveNow: saveNow,
    markSaveUnkeyed: markSaveUnkeyed,
    markSaveKeyed: markSaveKeyed,
    getSaveOwner: getSaveOwner,
    loadFollows: loadFollows,
    saveFollows: saveFollows,
    setLastMoment: setLastMoment,
    setLastHalfcard: setLastHalfcard,
    setLastMood: setLastMood,
    setLastSticker: setLastSticker,
    recordVisit: recordVisit,
    resumeLine: resumeLine,
    setArrivalHotspot: setArrivalHotspot,
    getCurrentHotspot: getCurrentHotspot,
    jumpToShape: jumpToShape,
    createGame: createGame,
    startGame: startGame
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  root.RT = api;
})(typeof window !== 'undefined' ? window : globalThis);
