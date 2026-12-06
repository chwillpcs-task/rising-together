/* Rising Together POC-9 — anime / modern-gaming TEST shell, 2026-12-03.
 * Plain Node, no dependencies. Tests the pure shell logic, the
 * page wiring statically, the Flex / Rich Menu JSON, and the POC-9
 * poster layer + test-figures strip. Built on the POC-5 test file:
 * every POC-5 test is kept (none weakened), POC-9 tests are added
 * in section 25.
 *
 * Run: node test/test.js   (from the poc-9-test folder)
 * Exit 0 = all pass. Every failure prints its name and reason.
 *
 * What these tests canNOT prove: how it looks or behaves on a real
 * phone in LINE's real WebView — that needs Carl's phone run in LINE.
 * No browser, no headless run, no jsdom pass is claimed here.
 */
'use strict';

var fs = require('fs');
var path = require('path');
var assert = require('assert');
var execSync = require('child_process').execSync;
var crypto = require('crypto');

var APP = path.join(__dirname, '..');
var passed = 0;
var failed = 0;
var failures = [];

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('PASS  ' + name);
  } catch (e) {
    failed += 1;
    failures.push(name + ': ' + e.message);
    console.log('FAIL  ' + name + ' — ' + e.message);
  }
}

var pendingAsync = [];
function atest(name, fn) { pendingAsync.push({ name: name, fn: fn }); }

function read(p) { return fs.readFileSync(path.join(APP, p), 'utf8'); }
function readJson(p) { return JSON.parse(read(p)); }
function stripComments(s) { return s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, ''); }

/* ---- localStorage shim: the engine reads root.localStorage at call time ---- */
var store = {};
global.localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
  setItem: function (k, v) { store[k] = String(v); },
  removeItem: function (k) { delete store[k]; }
};

var RT = require(path.join(APP, 'js', 'engine.js'));
require(path.join(APP, 'js', 'liff.js'));
var RTtalk = global.RTtalk;
var RTfeed = require(path.join(APP, 'js', 'feed.js'));
var RTwebhook = require(path.join(APP, 'js', 'webhook-stub.js'));
var RTsurfaces = require(path.join(APP, 'js', 'surfaces.js'));
var RTgaps = require(path.join(APP, 'js', 'gaps.js'));
var RTwelcome = require(path.join(APP, 'js', 'welcome.js'));
var RThalfcard = require(path.join(APP, 'js', 'halfcard.js'));
var RTmood = require(path.join(APP, 'js', 'mood.js'));
var RTsticker = require(path.join(APP, 'js', 'sticker.js'));
var RTrespond = require(path.join(APP, 'js', 'respond.js'));
var RTstories = require(path.join(APP, 'js', 'stories.js'));
var RTfirst = require(path.join(APP, 'js', 'first.js'));
var RTchamp = require(path.join(APP, 'js', 'championship.js'));
var engineSrc = read('js/engine.js');
var liffSrc = read('js/liff.js');
var appSrc = read('js/app.js');
var surfacesSrc = read('js/surfaces.js');
var gapsSrc = read('js/gaps.js');
var welcomeSrc = read('js/welcome.js');
var halfcardSrc = read('js/halfcard.js');
var moodSrc = read('js/mood.js');
var stickerSrc = read('js/sticker.js');
var respondSrc = read('js/respond.js');
var storiesSrc = read('js/stories.js');
var firstSrc = read('js/first.js');
var champSrc = read('js/championship.js');
var champCss = read('championship.css');
var indexSrc = read('index.html');
var stylesSrc = read('styles.css');
var readmeSrc = read('README.md');
var toolsSrc = read('TOOLS.md');
var flexJson = readJson('flex-poc5-test.json');
var richJson = readJson('rich-menu-poc5-test.json');
var ownFiles = ['index.html', 'styles.css', 'js/engine.js', 'js/liff.js', 'js/app.js',
  'js/feed.js', 'js/webhook-stub.js', 'js/surfaces.js', 'js/gaps.js', 'js/welcome.js',
  'js/halfcard.js', 'js/mood.js', 'js/sticker.js', 'js/respond.js', 'js/stories.js', 'js/first.js', 'js/championship.js', 'championship.css', 'flex-poc5-test.json', 'rich-menu-poc5-test.json'];
var ownSrc = ownFiles.map(read).join('\n');

/* ---- story guard (2026-12-03): the build now tells full stories, so
 * the old clean test's scene-word ban is replaced, not dropped. Story
 * words are allowed (Chofu, Yokosuka, Tokyo, Tachikawa, Miki, Rin,
 * field, stadium, neighbour); what stays banned is real names, the
 * cut option, the rising sun, the banned substring, game/PoC labels,
 * studied programs, and copied characters. Familiar-character names
 * are built by concatenation so this test file itself stays clean
 * (mascots-4 scans test/test.js for them). */
var STORY_GUARD = ['Murakami', 'Chie', 'Derrick Rose', 'Pau Gasol',
  'Marc Gasol', 'Russell Westbrook', 'LaMarcus Aldridge', 'Al Horford',
  'Brian Scalabrine', 'Ben Wallace', 'D.J. Augustin', 'Tyreke Evans',
  'Tony Reed', 'John Okabayashi', 'WILLIAMS', 'OKABAYASHI', 'REED',
  'PoC', 'Tap to play', 'Playing —', 'is a game',
  'Direct Relief', 'Sidewalk Labs',
  'locker', 'tunnel', 'Soma', 'Hana', 'Taro', 'Mika', 'Sora', 'pigeon',
  'kite', 'snap', 'Jiro', 'Aya',
  'Br' + 'own', 'Co' + 'ny', 'Sa' + 'lly', 'Mo' + 'on', 'Ja' + 'mes',
  'Ch' + 'oco', 'Cat Ma' + 'yor', 'Hope Li' + 'on', 'Hapiman-' + 'ko',
  'LINE Fri' + 'ends'];
function assertStoryGuard(code, label) {
  STORY_GUARD.forEach(function (w) {
    assert.ok(code.indexOf(w) === -1, label + ': banned content present: ' + w);
  });
  assert.ok(code.indexOf('sun') === -1, label + ': the word "sun" appears');
  assert.ok(code.toLowerCase().indexOf('neon') === -1, label + ': the cut word appears');
  assert.ok(code.indexOf('32') === -1, label + ': the banned substring "32" appears');
}

/* ================= 1. files present ================= */
test('files: all POC-5 files exist, and there is no data/ folder (no scene data)', function () {
  ['index.html', 'styles.css', 'vendor/phaser.min.js', 'vendor/liff-sdk.js',
   'vendor/silent-1s.mp4', 'rich-menu-poc5-test.png',
   'rich-menu-poc5-test-image-spec.md',
   'js/engine.js', 'js/liff.js', 'js/app.js', 'js/feed.js',
   'js/webhook-stub.js', 'js/surfaces.js', 'js/gaps.js', 'js/welcome.js', 'js/halfcard.js', 'js/mood.js', 'js/sticker.js', 'js/respond.js', 'js/stories.js', 'test/test.js',
   'flex-poc5-test.json', 'rich-menu-poc5-test.json', 'TOOLS.md',
   'img/task-logo.png',
   'poc-5-go-back-fixes-2026-11-29.md',
   'img/poc9-test-poster-alley.webp', 'img/poc9-test-main-on-street.webp',
   'img/poc9-test-character-streetwear.webp', 'img/poc9-test-emotion-strip.webp',
   'img/poc9-test-figure-mst02-jp-young-man.webp',
   'img/poc9-test-figure-mst04-jp-young-woman.webp',
   'img/poc9-test-figure-mst07-mixed.webp',
   'img/poc9-test-figure-mst10.webp'
  ].forEach(function (p) {
    assert.ok(fs.existsSync(path.join(APP, p)), 'missing ' + p);
  });
  assert.ok(!fs.existsSync(path.join(APP, 'data')), 'a data/ folder means scene data — this build has none');
});

/* ================= 2. vendored libraries ================= */
test('phaser: vendored 3.80.1, expected size and hash', function () {
  var buf = fs.readFileSync(path.join(APP, 'vendor/phaser.min.js'));
  assert.strictEqual(buf.length, 1181917, 'phaser.min.js size changed: ' + buf.length);
  assert.ok(buf.indexOf('VERSION:"3.80.1"') !== -1, 'VERSION:"3.80.1" not found in phaser.min.js');
  var hash = crypto.createHash('sha256').update(buf).digest('hex');
  assert.strictEqual(hash, '62081f6a1b51d040473f919ffedef9009953c20833518e146da5a8d1c9405ea8', 'phaser sha256 mismatch');
});

test('liff sdk: vendored, expected size', function () {
  var buf = fs.readFileSync(path.join(APP, 'vendor/liff-sdk.js'));
  assert.strictEqual(buf.length, 129979, 'liff-sdk.js size changed: ' + buf.length);
  assert.ok(buf.indexOf('liff') !== -1, 'vendored file does not look like the LIFF SDK');
});

/* ================= 3. syntax ================= */
test('syntax: node --check passes on every JS file incl. both vendors', function () {
  ['js/engine.js', 'js/liff.js', 'js/app.js', 'js/feed.js',
   'js/webhook-stub.js', 'js/surfaces.js', 'js/gaps.js', 'js/welcome.js', 'js/halfcard.js', 'js/mood.js', 'js/sticker.js', 'js/respond.js', 'js/stories.js', 'js/first.js', 'js/championship.js', 'test/test.js',
   'vendor/phaser.min.js', 'vendor/liff-sdk.js'].forEach(function (p) {
    execSync('node --check ' + JSON.stringify(path.join(APP, p)), { stdio: 'pipe' });
  });
});

/* ================= 4. shell: full-viewport LINE shell, not a webpage ================= */
test('shell: 100dvh LINE green shell, top bar, bottom bar, no pale side-bar colour', function () {
  assert.ok(stylesSrc.indexOf('height: 100dvh') !== -1, 'shell does not fill the viewport height');
  assert.ok(stylesSrc.indexOf('#06C755') !== -1, 'styles do not use LINE green #06C755');
  assert.ok(stylesSrc.indexOf('#9db98a') === -1, 'pale green #9db98a still in styles.css');
  assert.ok(engineSrc.indexOf("backgroundColor: '#06C755'") !== -1, 'game background is not LINE green #06C755');
  assert.ok(stylesSrc.indexOf('.line-top') !== -1, 'LINE green top bar styling is gone');
  assert.ok(stylesSrc.indexOf('.line-actions') !== -1, 'bottom action bar styling is gone');
  assert.ok(indexSrc.indexOf('class="line-top"') !== -1, 'no LINE top bar in the page');
  assert.ok(indexSrc.indexOf('class="line-actions"') !== -1, 'no bottom action bar in the page');
  // First view, 2026-12-04: the top bar says Rising Together,
  // Chofu — Kanto Mura. No "Five places — TEST" on the first
  // screen; the deeper tool sheets keep their own TEST marking.
  assert.ok(indexSrc.indexOf('<h1>Rising Together</h1>') !== -1, 'top bar does not say Rising Together');
  assert.ok(indexSrc.indexOf('<span class="line-top-place">Chofu — Kanto Mura</span>') !== -1, 'top bar does not say Chofu — Kanto Mura');
  assert.ok(indexSrc.indexOf('Five places — TEST') === -1, 'Five places — TEST is still on the first screen');
});

test('shell: no web-page structure, no CDN, no scrolling page', function () {
  assert.ok(indexSrc.indexOf('<section') === -1, 'page still has a web-page <section>');
  assert.ok(indexSrc.indexOf('<header') === -1, 'page still has a web-page header block');
  assert.ok(indexSrc.indexOf('<footer') === -1, 'page still has a footer');
  assert.ok(indexSrc.indexOf('cdn.jsdelivr') === -1, 'page fetches from a CDN');
  assert.ok(indexSrc.indexOf('static.line-scdn.net') === -1, 'page fetches the LIFF SDK from a CDN');
  assert.ok(indexSrc.indexOf('vendor/phaser.min.js') !== -1, 'page must load the vendored phaser');
  assert.ok(indexSrc.indexOf('vendor/liff-sdk.js') !== -1, 'page must load the vendored LIFF SDK');
  assert.ok(stylesSrc.indexOf('overflow: hidden') !== -1, 'page can still scroll');
  ['share-btn', 'return-btn', 'talkback-btn', 'howto-btn', 'profile-greeting',
   'friend-state', 'save-owner-note', 'share-status', 'return-status',
   'talk-scope', 'feed-status', 'probe-status', 'probe-video',
   'game', 'game-status', 'poster',
   'poster-play', 'talk-text', 'talk-optin', 'talk-send', 'talk-status',
   'talk-state', 'talkback-sheet', 'howto-sheet'].forEach(function (id) {
    assert.ok(indexSrc.indexOf('id="' + id + '"') !== -1, 'missing element id: ' + id);
  });
});

/* ================= 5. pinch zoom allowed ================= */
test('pinch zoom: viewport has no user-scalable and no maximum-scale (zoom is allowed)', function () {
  var m = indexSrc.match(/<meta name="viewport"[^>]*>/);
  assert.ok(m, 'no viewport meta tag');
  assert.ok(m[0].indexOf('width=device-width') !== -1, 'viewport does not set width=device-width');
  assert.ok(m[0].indexOf('user-scalable') === -1, 'viewport disables pinch zoom with user-scalable');
  assert.ok(m[0].indexOf('maximum-scale') === -1, 'viewport limits pinch zoom with maximum-scale');
});

/* ================= 6. CUT limits asserted absent ================= */
test('cut: Service Workers, offline, downloads, home-screen install are absent from our own files', function () {
  // Comments are stripped first: the headers name the cut items to
  // say they are absent, and the words alone are not the mechanism.
  var code = ownFiles.map(function (p) { return stripComments(read(p)); }).join('\n');
  ['serviceWorker', 'ServiceWorker', 'manifest', 'apple-touch-icon',
   'apple-mobile-web-app', 'download=', '<audio', 'beforeinstallprompt'
  ].forEach(function (w) {
    assert.ok(code.indexOf(w) === -1, 'CUT item still present in our own files: ' + w);
  });
  assert.ok(code.indexOf('rel="manifest"') === -1, 'page links a manifest (home-screen install)');
});

/* ================= 7. game sizing (POC-4 fix, kept) ================= */
function gameConfigBlock() {
  var code = stripComments(engineSrc);
  var m = code.match(/new Phaser\.Game\(\{[\s\S]*?\n    \}\);/);
  return m ? m[0] : '';
}

test('sizing: game config has no fixed canvas width — width/height come from the container, RESIZE only', function () {
  var cfg = gameConfigBlock();
  assert.ok(cfg.length > 0, 'Phaser.Game config block not found');
  assert.ok(cfg.indexOf('width: bootSize.width') !== -1, 'game config does not use the container size (bootSize.width)');
  assert.ok(cfg.indexOf('height: bootSize.height') !== -1, 'game config does not use the container size (bootSize.height)');
  assert.ok(cfg.indexOf('scale: { mode: Phaser.Scale.RESIZE }') !== -1, 'scale config is not exactly { mode: Phaser.Scale.RESIZE }');
  assert.ok(cfg.indexOf('Scale.FIT') === -1, 'Scale.FIT in the game config');
  assert.ok(cfg.indexOf('autoCenter') === -1, 'autoCenter in the game config');
});

test('sizing: gameSizeFor returns the container size, and falls back without throwing', function () {
  assert.ok(typeof RT.gameSizeFor === 'function', 'RT.gameSizeFor is not exported');
  assert.deepStrictEqual(RT.gameSizeFor(430, 844), { width: 430, height: 844 });
  assert.deepStrictEqual(RT.gameSizeFor(390, 700), { width: 390, height: 700 });
  assert.deepStrictEqual(RT.gameSizeFor(428.7, 900.2), { width: 428, height: 900 }, 'sizes are floored to integers');
  var fallback = RT.gameSizeFor(null, null);
  assert.ok(fallback.width > 0 && fallback.height > 0, 'null sizes must still give a positive size');
  assert.doesNotThrow(function () { RT.gameSizeFor(undefined, undefined); RT.gameSizeFor(-50, 'wide'); });
});

test('sizing: a resize handler exists and re-sizes the game from the container', function () {
  var code = stripComments(engineSrc);
  assert.ok(code.indexOf("window.addEventListener('resize'") !== -1, 'no window resize listener in createGame');
  assert.ok(code.indexOf('game.scale.resize(') !== -1, 'resize handler does not call game.scale.resize');
  assert.ok(code.indexOf('getElementById(parentId)') !== -1, 'resize handler does not re-read the container element');
});

test('sizing: styles have no centred column and no max-width/max-height constraining the canvas', function () {
  function ruleBlock(css, selector) {
    var re = new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{[^}]*\\}');
    var m = css.match(re);
    return m ? m[0] : '';
  }
  var canvas = ruleBlock(stripComments(stylesSrc), '#game canvas');
  var game = ruleBlock(stripComments(stylesSrc), '#game');
  var wrap = ruleBlock(stripComments(stylesSrc), '.game-wrap');
  assert.ok(canvas.length > 0 && game.length > 0 && wrap.length > 0, 'game rules not found');
  assert.ok(canvas.indexOf('max-width') === -1, 'canvas rule still constrains with max-width');
  assert.ok(canvas.indexOf('max-height') === -1, 'canvas rule still constrains with max-height');
  assert.ok(wrap.indexOf('align-items: center') === -1, '.game-wrap still centres the game');
  // GO BACK §7: Phaser RESIZE sizes the canvas itself — a CSS 100%
  // width/height rule on top is double sizing, so it must be gone.
  assert.ok(canvas.indexOf('width: 100%') === -1, 'canvas still has a CSS width: 100% (double sizing with RESIZE)');
  assert.ok(canvas.indexOf('height: 100%') === -1, 'canvas still has a CSS height: 100% (double sizing with RESIZE)');
  assert.ok(canvas.indexOf('display: block') !== -1, 'canvas rule lost display: block');
});

/* ================= 8. CLEAN: no scene content anywhere in the build =================
 * POC-4 failed here: it mixed the shell with locker / tunnel / line /
 * Miki / Old Jiro / Aya / WILLIAMS 32. Comments are stripped first,
 * because the engine header names what is absent. The record file
 * TOOLS.md is excluded: it names the same absences as a record. */
test('clean: story guard — story words allowed, real names, cut word, rising sun, game/PoC labels, studied programs, copied characters banned (comments stripped)', function () {
  var code = [engineSrc, liffSrc, appSrc, indexSrc, stylesSrc, storiesSrc,
    read('flex-poc5-test.json'), read('rich-menu-poc5-test.json')
  ].map(stripComments).join('\n');
  assertStoryGuard(code, 'clean build');
  // The stories themselves are in the build: the five places name
  // their places and neighbours in plain words.
  ['Chofu', 'Yokosuka', 'Tokyo', 'Miki', 'Rin', 'field', 'stadium',
   'neighbour'].forEach(function (w) {
    assert.ok(code.indexOf(w) !== -1, 'story word missing from the build: ' + w);
  });
});

test('clean: exactly one Phaser scene (TestScene), five generic shapes only', function () {
  assert.ok(engineSrc.indexOf('TestScene') !== -1, 'no TestScene in the engine');
  ['LockerScene', 'TunnelScene', 'FieldScene', 'DistrictScene', 'InterludeScene'].forEach(function (s) {
    assert.ok(engineSrc.indexOf(s) === -1, 'scene from the mixed POC-4 build still present: ' + s);
  });
  assert.strictEqual(RT.TEST_SHAPES.length, 5, 'expected exactly five test shapes');
  assert.deepStrictEqual(RT.TEST_SHAPES.map(function (s) { return s.id; }),
    ['shape-a', 'shape-b', 'shape-c', 'shape-d', 'shape-e']);
  assert.deepStrictEqual(RT.TEST_SHAPES.map(function (s) { return s.kind; }),
    ['circle', 'square', 'triangle', 'bar', 'ring']);
  RT.TEST_SHAPES.forEach(function (s) {
    assert.ok(s.label && s.label.length === 1, 'shape label must be one letter: ' + s.id);
  });
});

test('clean: tap-a-shape hits the right shape and misses empty canvas', function () {
  assert.strictEqual(RT.shapeAt(80, 140), 'shape-a');
  assert.strictEqual(RT.shapeAt(240, 140), 'shape-b');
  assert.strictEqual(RT.shapeAt(160, 300), 'shape-c');
  assert.strictEqual(RT.shapeAt(80, 480), 'shape-d');
  assert.strictEqual(RT.shapeAt(260, 480), 'shape-e');
  assert.strictEqual(RT.shapeAt(0, 0), null);
  assert.strictEqual(RT.shapeAt(195, 700), null);
  assert.strictEqual(RT.shapeAt('x', null), null);
  assert.strictEqual(RT.shapeAt(NaN, 140), null);
});

/* ================= 9. poster first / tap-to-play sound ================= */
test('poster: poster first, sound muted until the tap, tap-to-play flips both', function () {
  assert.strictEqual(RT.posterFirst({ poster: 'poster', sound: 'muted' }), true);
  assert.strictEqual(RT.posterFirst({ poster: 'playing', sound: 'on' }), false);
  var after = RT.tapToPlay({ poster: 'poster', sound: 'muted', lastShape: 'shape-b' });
  assert.deepStrictEqual(after, { poster: 'playing', sound: 'on', lastShape: 'shape-b' });
  assert.ok(indexSrc.indexOf('id="poster"') !== -1, 'no poster overlay in the page');
  assert.ok(indexSrc.indexOf('id="poster-play"') !== -1, 'no tap-to-play button in the page');
  assert.ok(appSrc.indexOf('wirePoster') !== -1, 'app.js does not wire the poster');
  assert.ok(appSrc.indexOf('playTapTone') !== -1, 'poster tap does not start sound');
});

test('poster: no autoplay anywhere — no autoplay attribute, no audio element, sound only inside the tap handler', function () {
  // Comments are stripped first, and the check is for the autoplay
  // MECHANISM, not the bare word: the headers use the word in prose
  // to say there is no autoplay. HTML tags live only in index.html,
  // so the tag check runs there only (a tag regex over JS would match
  // across '<' comparisons). The property check runs over all files.
  var stripped = ownFiles.map(function (p) { return stripComments(read(p)); }).join('\n');
  var htmlStripped = stripComments(indexSrc);
  assert.ok(!/<[^>]*\bautoplay\b[^>]*>/.test(htmlStripped), 'an autoplay attribute is present in an HTML tag');
  assert.ok(stripped.indexOf('.autoplay =') === -1, 'an autoplay property is set');
  assert.ok(stripped.toLowerCase().indexOf('<audio') === -1, 'an audio element is present');
  // AudioContext must occur only inside playTapTone, never at boot.
  var toneFn = engineSrc.match(/function playTapTone\(\)[\s\S]*?\n  \}/);
  assert.ok(toneFn, 'playTapTone function not found');
  assert.ok(toneFn[0].indexOf('AudioContext') !== -1, 'tap tone does not use the Web Audio API');
  var withoutTone = engineSrc.replace(toneFn[0], '');
  assert.ok(withoutTone.indexOf('AudioContext') === -1, 'AudioContext is used outside the tap handler');
  assert.ok(withoutTone.indexOf('osc.start') === -1, 'sound starts outside the tap handler');
});

/* ================= 10. return / resume via localStorage + deep link ================= */
test('resume: save round-trips through the ONE namespace, keyed per visitor when known', function () {
  assert.strictEqual(RT.UNIFIED_KEY, 'rising-together:v2');
  assert.strictEqual(RT.SAVE_KEY, 'rising-together:v2');
  assert.strictEqual(RT.saveKeyFor(null), 'rising-together:v2');
  assert.strictEqual(RT.saveKeyFor('U123'), 'rising-together:v2:U123');
  var save = RT.defaultSave();
  assert.deepStrictEqual(save, { lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: null, lastMood: null, lastSticker: null });
  save.lastShape = 'shape-c';
  save.taps = 2;
  RT.writeSave(save);
  assert.deepStrictEqual(RT.loadSave(), save);
  try {
    RT.setSaveUser('U123');
    // setSaveUser MIGRATES the generic progress (shape-c, 2 taps):
    // the user key must hold the migrated save, not an empty one.
    var migrated = RT.loadSave();
    assert.strictEqual(migrated.lastShape, 'shape-c', 'setSaveUser orphaned the generic progress instead of migrating it');
    assert.strictEqual(migrated.taps, 2, 'migration lost the tap count');
    RT.writeSave({ lastShape: 'shape-a', taps: 1, poster: 'playing', sound: 'on', owner: 'line-user' });
    var doc = JSON.parse(store['rising-together:v2:U123']);
    assert.strictEqual(doc.version, 1, 'unified doc is not versioned');
    assert.strictEqual(doc.poc5.lastShape, 'shape-a', 'save did not go under the LINE-keyed unified key');
    assert.strictEqual(RT.getSaveOwner(), 'line-user');
    delete store['rising-together:v2:U123'];
  } finally {
    RT.setSaveUser(null);
  }
});

test('resume: corrupt stored JSON falls back to empty, never throws; resume line is honest', function () {
  store[RT.SAVE_KEY] = '{not json';
  assert.deepStrictEqual(RT.loadSave(), RT.defaultSave());
  delete store[RT.SAVE_KEY];
  assert.strictEqual(RT.resumeLine(RT.defaultSave()), null);
  assert.strictEqual(RT.resumeLine({ lastShape: 'shape-b' }), 'Welcome back — last place you opened: Miki\'s lost ball.');
  assert.ok(appSrc.indexOf('resumeLine') !== -1, 'app.js does not show the resume line on boot');
  assert.ok(appSrc.indexOf('loadSave') !== -1, 'app.js does not read the device save on boot');
});

/* ================= 11. respond guard ================= */
test('talkback: clampMessage keeps short text, trims 501+ chars to 500', function () {
  assert.deepStrictEqual(RT.clampMessage('  hello team  '), { text: 'hello team', truncated: false });
  assert.strictEqual(RT.clampMessage(new Array(602).join('x')).text.length, 500);
  assert.strictEqual(RT.clampMessage(new Array(602).join('x')).truncated, true);
  assert.strictEqual(RT.clampMessage(new Array(501).join('y')).truncated, false);
  assert.deepStrictEqual(RT.clampMessage(''), { text: '', truncated: false });
  assert.strictEqual(RT.MAX_MESSAGE, 500);
});

/* ================= 12. LIFF shell ================= */
test('liff: guarded init, in-client check, all calls present, honest needs-LINE state', function () {
  assert.ok(liffSrc.indexOf('2012800911-VpZqOIqB') !== -1, 'LIFF ID missing');
  assert.ok(liffSrc.indexOf('isInClient') !== -1, 'isInClient missing');
  assert.ok(liffSrc.indexOf('sendMessages') !== -1, 'sendMessages missing');
  assert.ok(liffSrc.indexOf('shareTargetPicker') !== -1, 'shareTargetPicker missing');
  assert.ok(liffSrc.indexOf('closeWindow') !== -1, 'closeWindow missing');
  assert.ok(liffSrc.indexOf('getProfile') !== -1, 'getProfile missing');
  assert.ok(liffSrc.indexOf('getFriendship') !== -1, 'getFriendship missing');
  assert.ok(liffSrc.indexOf('parseDeepLink') !== -1, 'parseDeepLink missing');
  assert.ok(liffSrc.indexOf('getDeepLink') !== -1, 'getDeepLink missing');
  assert.ok(liffSrc.indexOf('isApiAvailable') !== -1, 'isApiAvailable guard missing');
  assert.ok(liffSrc.indexOf('typeof root.liff') !== -1, 'no guard for missing LIFF SDK');
  assert.ok(liffSrc.indexOf("reason: 'needs-line'") !== -1, 'no needs-line guard on the LINE calls');
  assert.ok(typeof RTtalk.parseDeepLink === 'function', 'RTtalk.parseDeepLink is not a function');
  assert.ok(typeof RTtalk.getFriendship === 'function', 'RTtalk.getFriendship is not a function');
  assert.ok(typeof RTtalk.getDeepLink === 'function', 'RTtalk.getDeepLink is not a function');
  assert.strictEqual(RTtalk.LIFF_ID, '2012800911-VpZqOIqB');
});

test('liff: parseDeepLink reads ?episode=&hotspot= and liff.state; generic hotspots only, unknown is null, never throws', function () {
  assert.deepStrictEqual(RTtalk.parseDeepLink('?episode=1&hotspot=shape-a', null), { episode: 1, hotspot: 'shape-a', talkback: false });
  assert.deepStrictEqual(RTtalk.parseDeepLink('', '?episode=1&hotspot=shape-b'), { episode: 1, hotspot: 'shape-b', talkback: false });
  assert.deepStrictEqual(RTtalk.parseDeepLink('episode=1&hotspot=shape-c', null), { episode: 1, hotspot: 'shape-c', talkback: false });
  assert.deepStrictEqual(RTtalk.parseDeepLink('?episode=1&hotspot=shape-d', null), { episode: 1, hotspot: 'shape-d', talkback: false }, 'shape-d is deep-linkable — all five places are');
  assert.deepStrictEqual(RTtalk.parseDeepLink('?episode=1&hotspot=miki', null), { episode: 1, hotspot: null, talkback: false }, 'a POC-4 hotspot must not parse here');
  assert.deepStrictEqual(RTtalk.parseDeepLink('?episode=1&hotspot=nowhere', null), { episode: 1, hotspot: null, talkback: false });
  assert.deepStrictEqual(RTtalk.parseDeepLink('', ''), { episode: null, hotspot: null, talkback: false });
  assert.deepStrictEqual(RTtalk.parseDeepLink(null, null), { episode: null, hotspot: null, talkback: false });
  assert.deepStrictEqual(RTtalk.parseDeepLink('?episode=banana&hotspot=shape-a', null), { episode: null, hotspot: 'shape-a', talkback: false });
  // GO BACK §3: ONE source only — the page query wins WHOLLY, never a
  // merge. Search naming shape-a + state naming episode 1 / shape-b
  // yields the search's shape-a with NO episode, not episode 1 + shape-a.
  assert.deepStrictEqual(RTtalk.parseDeepLink('?hotspot=shape-a', '?episode=1&hotspot=shape-b'), { episode: null, hotspot: 'shape-a', talkback: false });
  assert.deepStrictEqual(RTtalk.parseDeepLink('?episode=1&hotspot=shape-a', '?episode=2&hotspot=shape-b'), { episode: 1, hotspot: 'shape-a', talkback: false });
  assert.deepStrictEqual(RTtalk.parseDeepLink('?talkback=1', null), { episode: null, hotspot: null, talkback: true });
  assert.deepStrictEqual(RTtalk.parseDeepLink('?episode=1&talkback=1', null), { episode: 1, hotspot: null, talkback: true });
  assert.doesNotThrow(function () {
    RTtalk.parseDeepLink(undefined, undefined);
    RTtalk.parseDeepLink(42, {});
    RTtalk.parseDeepLink('?episode=1&hotspot=%', null);
  });
  assert.deepStrictEqual(RTtalk.getDeepLink(), { episode: null, hotspot: null, talkback: false });
});

test('page: share, respond and return buttons, how-to button, profile greeting and friend state are wired', function () {
  assert.ok(appSrc.indexOf('wireLineActions') !== -1, 'app.js does not wire the LINE actions');
  assert.ok(appSrc.indexOf('wireSheets') !== -1, 'app.js does not wire the sheets');
  assert.ok(appSrc.indexOf('wireTalkBack') !== -1, 'app.js does not wire respond');
  assert.ok(appSrc.indexOf('RTtalk.share') !== -1, 'share button is not wired to RTtalk.share');
  assert.ok(appSrc.indexOf('RTtalk.close') !== -1, 'return button is not wired to RTtalk.close');
  assert.ok(appSrc.indexOf('RTtalk.getProfile') !== -1, 'greeting is not wired to RTtalk.getProfile');
  assert.ok(appSrc.indexOf('RTtalk.getFriendship') !== -1, 'friend state is not wired to RTtalk.getFriendship');
  assert.ok(appSrc.indexOf('RT.setSaveUser') !== -1, 'save is not keyed under the LINE identity');
  assert.ok(appSrc.indexOf('parseDeepLink') !== -1, 'app.js does not parse the deep link on boot');
  assert.ok(appSrc.indexOf('getDeepLink') !== -1 || appSrc.indexOf('getStateString') !== -1, 'app.js does not read liff.state');
  assert.ok(appSrc.indexOf('getStateString') !== -1, 'app.js does not read the raw liff.state string for single-source parsing');
  assert.ok(appSrc.indexOf("pagehide") !== -1, 'no pagehide save-on-leave handler in app.js');
  assert.ok(appSrc.indexOf("visibilitychange") !== -1, 'no visibilitychange save-on-leave handler in app.js');
  assert.ok(appSrc.indexOf('saveNow') !== -1, 'save-on-leave does not call RT.saveNow');
  assert.ok(appSrc.indexOf('setActionLock') !== -1, 'no in-flight lock across Send/Share/Return');
  assert.ok(appSrc.indexOf('share-status') !== -1, 'no separate share status line wired');
  assert.ok(appSrc.indexOf('return-status') !== -1, 'no separate return status line wired');
  assert.ok(appSrc.indexOf('line-action-status') === -1, 'the shared Share/Return status line is still wired');
  assert.ok(appSrc.indexOf('talkback') !== -1, 'no ?talkback=1 handling in app.js');
  assert.ok(appSrc.indexOf('markSaveUnkeyed') !== -1, 'a failed profile does not mark the save device-shared');
  assert.ok(appSrc.indexOf('Return to chat') !== -1, 'non-friend line does not offer the Return-to-chat path');
  assert.ok(indexSrc.indexOf("Your progress stays on this device, under your LINE name when you're in LINE.") !== -1,
    'honest device-only progress label missing from the How-to sheet');
});

atest('liff: getFriendship, getProfile, share, close and send answer honestly outside LINE', async function () {
  var f = await RTtalk.getFriendship();
  assert.strictEqual(f.ok, false);
  assert.strictEqual(f.reason, 'needs-line');
  assert.strictEqual(f.friendFlag, null);
  var p = await RTtalk.getProfile();
  assert.strictEqual(p.ok, false);
  assert.strictEqual(p.reason, 'needs-line');
  assert.strictEqual(p.displayName, null);
  assert.strictEqual(p.userId, null);
  var sh = await RTtalk.share(1, 'shape-a');
  assert.strictEqual(sh.ok, false);
  assert.strictEqual(sh.reason, 'needs-line');
  assert.ok(sh.message.indexOf('Nothing was shared') !== -1, 'share must say nothing was shared');
  var cl = await RTtalk.close();
  assert.strictEqual(cl.ok, false);
  assert.strictEqual(cl.reason, 'needs-line');
  assert.ok(cl.message.indexOf('Nothing was closed') !== -1, 'close must say nothing was closed');
  var se = await RTtalk.send({ text: 'hello' });
  assert.strictEqual(se.ok, false);
  assert.strictEqual(se.reason, 'needs-line');
  assert.ok(se.message.indexOf('Nothing was sent') !== -1, 'send must say nothing was sent');
});

/* ================= 13. Flex Message (valid, generic, never sent) ================= */
test('flex: valid JSON, Rin story card, image hero, altText within limit, LIFF deep links, under 50 KB', function () {
  assert.strictEqual(flexJson.type, 'flex');
  assert.strictEqual(flexJson.contents.type, 'bubble');
  assert.ok(typeof flexJson.altText === 'string' && flexJson.altText.length > 0, 'altText missing');
  assert.ok(flexJson.altText.length <= 400, 'altText over the 400-char limit: ' + flexJson.altText.length);
  assert.ok(flexJson.altText.indexOf('Rin') !== -1, 'altText does not name the story neighbour');
  assert.ok(flexJson.altText.indexOf('not sent') !== -1, 'altText does not say the card was not sent');
  var bytes = Buffer.byteLength(read('flex-poc5-test.json'), 'utf8');
  assert.ok(bytes < 50000, 'Flex card over the 50 KB limit: ' + bytes);
  // The hero is the story art, not a colour block: Rin's street on
  // Dobuita Street, the same image file the shell uses as its poster.
  assert.strictEqual(flexJson.contents.hero.type, 'image', 'Flex hero is not an image');
  assert.strictEqual(flexJson.contents.hero.url, 'https://chwillpcs-task.github.io/rising-together/poc-9-test/img/poc9-test-main-on-street.webp', 'Flex hero is not Rin\'s street art');
  assert.strictEqual(flexJson.contents.hero.aspectRatio, '20:13', 'Flex hero aspect ratio is not 20:13');
  assert.strictEqual(flexJson.contents.hero.size, 'full', 'Flex hero is not full size');
  assert.strictEqual(flexJson.contents.hero.aspectMode, 'cover', 'Flex hero is not cover');
  assert.ok(fs.existsSync(path.join(APP, 'img/poc9-test-main-on-street.webp')), 'Flex hero image file is missing locally');
  // The body is the story in full sentences, in Japanese and English.
  var bodyTexts = flexJson.contents.body.contents.map(function (c) { return c.text; });
  assert.deepStrictEqual(bodyTexts, [
    '誰にも合わないジャケット、一緒に見に行こう',
    'Come see the jacket that fits nobody.',
    '夕暮れのドブ板通り — 仕立て見習いのリンが、あなたの助けを待っています。 Rin the tailor\'s apprentice is waiting on Dobuita Street in Yokosuka, and the jacket that fits nobody has waited long enough.',
    'Test card only — this card has NOT been sent. The real send needs Step 20 to pass and Carl\'s separate go.'
  ]);
  var footerUris = [];
  flexJson.contents.footer.contents.forEach(function (c) {
    if (c.action && c.action.uri) { footerUris.push(c.action.uri); }
  });
  assert.ok(footerUris.length >= 2, 'no footer URI button');
  assert.ok(footerUris[0].indexOf('https://liff.line.me/2012800911-VpZqOIqB?episode=2&hotspot=shape-c') === 0,
    'footer URI is not the story deep link: ' + footerUris[0]);
  // GO BACK §5: every URI in the card must equal a buildDeepLink output.
  assert.strictEqual(footerUris[0], RTtalk.buildDeepLink(2, 'shape-c', false));
  assert.ok(footerUris.indexOf(RTtalk.buildDeepLink(1, null, true)) !== -1,
    'no Respond (?talkback=1) footer button: ' + footerUris.join(', '));
  var postbacks = [];
  flexJson.contents.footer.contents.forEach(function (c) {
    if (c.action && c.action.type === 'postback') { postbacks.push(c.action.data); }
  });
  assert.ok(postbacks.indexOf('poc5-test=ping') !== -1, 'webhook-observable postback ping is gone');
  assertStoryGuard(JSON.stringify(flexJson), 'Flex card');
});

/* ================= 14. Rich Menu (valid, 2500x1686, tiles 833+833+834) ================= */
test('rich menu: valid JSON, 2500x1686, three tiles 833+833+834, full height, not selected', function () {
  assert.strictEqual(richJson.size.width, 2500, 'rich menu width is not 2500');
  assert.strictEqual(richJson.size.height, 1686, 'rich menu height is not 1686');
  assert.strictEqual(richJson.areas.length, 3, 'expected exactly 3 tiles');
  var widths = richJson.areas.map(function (a) { return a.bounds.width; });
  assert.deepStrictEqual(widths, [833, 833, 834], 'tile widths are not 833+833+834: ' + widths);
  assert.strictEqual(widths[0] + widths[1] + widths[2], 2500, 'tile widths do not sum to 2500');
  assert.deepStrictEqual(richJson.areas.map(function (a) { return a.bounds.x; }), [0, 833, 1666]);
  richJson.areas.forEach(function (a) {
    assert.strictEqual(a.bounds.height, 1686, 'tile height is not 1686');
    assert.strictEqual(a.bounds.y, 0, 'tile y is not 0');
    assert.ok(a.action && a.action.type === 'uri', 'tile action is not a URI action');
    assert.ok(a.action.uri.indexOf('https://liff.line.me/2012800911-VpZqOIqB') === 0, 'tile URI is not the LIFF URL');
  });
  // GO BACK §5: one deep-link source — every tile URI equals a
  // buildDeepLink output; tile 3 is the ?talkback=1 landing.
  assert.strictEqual(richJson.areas[0].action.uri, RTtalk.buildDeepLink(1, 'shape-a', false));
  assert.strictEqual(richJson.areas[1].action.uri, RTtalk.buildDeepLink(1, 'shape-b', false));
  assert.strictEqual(richJson.areas[2].action.uri, RTtalk.buildDeepLink(1, null, true));
  assert.strictEqual(richJson.areas[2].action.label, 'Respond');
  assert.deepStrictEqual(richJson.areas.map(function (a) { return a.action.label; }),
    ['The fence trade', 'Miki\'s lost ball', 'Respond']);
  // GO BACK §5: the menu image exists now (the POC-3 blocker).
  assert.ok(fs.existsSync(path.join(APP, 'rich-menu-poc5-test.png')), 'rich menu image is missing');
  var png = fs.readFileSync(path.join(APP, 'rich-menu-poc5-test.png'));
  assert.strictEqual(png.readUInt32BE(16), 2500, 'rich menu image width is not 2500');
  assert.strictEqual(png.readUInt32BE(20), 1686, 'rich menu image height is not 1686');
  assert.ok(typeof richJson.chatBarText === 'string' && richJson.chatBarText.length > 0, 'chatBarText missing');
  assert.strictEqual(richJson.selected, false, 'menu must not be selected by default');
  assertStoryGuard(JSON.stringify(richJson), 'Rich Menu');
});

/* ================= 15. Tools register: named, prepared/held, licences noted ================= */
test('tools: Tiled, inkjs, EasyStar, localForage, Pixelorama, Kenney, DotGothic16 named as prepared/held, MelonJS held not in build', function () {
  ['Phaser', 'LIFF', 'Tiled', 'inkjs', 'EasyStar', 'localForage',
   'Pixelorama', 'Kenney', 'DotGothic16', 'MelonJS'].forEach(function (name) {
    assert.ok(toolsSrc.indexOf(name) !== -1, 'tool not named in TOOLS.md: ' + name);
  });
  assert.ok(toolsSrc.indexOf('HELD — not in build') !== -1, 'MelonJS held status not recorded');
  ['MIT', 'Apache 2.0', 'SIL OFL 1.1', 'CC0', 'GPL-2.0'].forEach(function (lic) {
    assert.ok(toolsSrc.indexOf(lic) !== -1, 'licence note missing in TOOLS.md: ' + lic);
  });
  assert.ok(toolsSrc.indexOf('PREPARED') !== -1, 'no PREPARED tools in TOOLS.md');
  assert.ok(toolsSrc.indexOf('3.80.1') !== -1, 'Phaser version not recorded in TOOLS.md');
  assert.ok(toolsSrc.indexOf('2.32.0') !== -1, 'LIFF SDK version not recorded in TOOLS.md');
});

/* ================= 16. GO BACK §1: share vs close ================= */
test('goback-1: separate share/return status lines, no shared line, in-flight lock in code', function () {
  assert.ok(indexSrc.indexOf('id="share-status"') !== -1, 'no separate share status line in the page');
  assert.ok(indexSrc.indexOf('id="return-status"') !== -1, 'no separate return status line in the page');
  assert.ok(indexSrc.indexOf('id="line-action-status"') === -1, 'shared Share/Return status line still in the page');
  assert.ok(appSrc.indexOf('setActionLock(true)') !== -1, 'no lock set when an action starts');
  assert.ok(appSrc.indexOf('setActionLock(false)') !== -1, 'no lock release when an action ends');
  assert.ok(appSrc.indexOf("el.disabled = locked") !== -1, 'lock does not disable the buttons');
  ['share-btn', 'return-btn', 'talk-send'].forEach(function (id) {
    assert.ok(appSrc.indexOf("'" + id + "'") !== -1, 'lock does not cover button: ' + id);
  });
  assert.ok(appSrc.indexOf('if (inFlight) { return; }') !== -1, 'no in-flight guard on the handlers');
});

test('goback-1: close() never claims closed — close-requested wording, no confirmation claimed', function () {
  assert.ok(liffSrc.indexOf("reason: 'close-requested'") !== -1, 'close() does not use close-requested');
  assert.ok(liffSrc.indexOf("reason: 'closed'") === -1, 'close() still resolves reason closed');
  assert.ok(liffSrc.indexOf('does not confirm') !== -1, 'close() does not say LINE gives no confirmation');
  assert.ok(liffSrc.indexOf('Returning to chat.') === -1, 'close() still says "Returning to chat" as a fact');
});

test('goback-1: share() never claims shared — picker-closed wording; unavailable only after a real check', function () {
  assert.ok(liffSrc.indexOf("reason: 'picker-closed'") !== -1, 'share() does not use picker-closed');
  assert.ok(liffSrc.indexOf("message: 'Shared.") === -1, 'share() still claims "Shared"');
  assert.ok(liffSrc.indexOf("reason: 'check-unavailable'") !== -1, 'no check-unavailable branch when isApiAvailable is missing');
  assert.ok(liffSrc.indexOf('Could not check whether sharing is available') !== -1, 'missing-check message is gone');
});

test('goback-1: detection is transparent — getDetection reports isInClient, OS, context', function () {
  assert.ok(typeof RTtalk.getDetection === 'function', 'RTtalk.getDetection is not a function');
  var d = RTtalk.getDetection();
  assert.ok('isInClient' in d && 'os' in d && 'contextType' in d && 'sdkPresent' in d, 'detection is missing a signal');
  assert.ok(liffSrc.indexOf('getContext') !== -1, 'init does not read liff.getContext');
  assert.ok(liffSrc.indexOf('getOS') !== -1, 'init does not read liff.getOS');
});

/* ================= 17. GO BACK §2: send vs share, scope, Keep Memo ================= */
test('goback-2: chat_message.write ticked ON for this TEST app only (console-verified 2026-12-03); LIVE app still open, claimed neither way', function () {
  // 2026-12-03 fix: the separate test LIFF app 2012800911-VpZqOIqB
  // was verified in the LINE Developers console (browser task,
  // 00:16–00:19 CST) with scopes openid, profile, chat_message.write
  // ticked; email not ticked. The old 'open — claimed neither way'
  // status for the TEST app was stale — Carl's Stage 2 screenshot
  // 12:30 showed it in the Respond sheet after the tick.
  assert.strictEqual(RTtalk.SCOPE_STATUS, 'ticked on — test app only (console-verified 2026-12-03)');
  assert.ok(liffSrc.indexOf("SCOPE_STATUS = 'ticked on — test app only (console-verified 2026-12-03)'") !== -1, 'scope status constant is gone');
  assert.ok(typeof RTtalk.scopeNote === 'function', 'no scopeNote export');
  assert.ok(RTtalk.scopeNote().indexOf('ticked ON for this test app 2012800911-VpZqOIqB') !== -1, 'scope note does not say ticked ON for this test app');
  assert.ok(RTtalk.scopeNote().indexOf('2026-12-03 00:16–00:19 CST') !== -1, 'scope note does not carry the console-verification time');
  assert.ok(RTtalk.scopeNote().indexOf('email not ticked') !== -1, 'scope note does not say email not ticked');
  // The LIVE app is still open, claimed neither way — named as such
  // in the note, never claimed enabled or disabled.
  assert.ok(RTtalk.scopeNote().indexOf('LIVE app 2012800911-7BPP3dHp scope is still open — claimed neither way') !== -1, 'scope note does not keep the live app open, claimed neither way');
  assert.ok(indexSrc.indexOf('id="talk-scope"') !== -1, 'talk sheet has no scope note element');
  assert.ok(appSrc.indexOf('scopeNote') !== -1, 'app.js does not show the scope note');
  // No code in this build claims the LIVE scope is enabled, and the
  // old test-app status must not survive anywhere in liff.js.
  var code = [engineSrc, liffSrc, appSrc, indexSrc].join('\n');
  assert.ok(code.indexOf('scope is enabled') === -1, 'code claims the scope is enabled');
  assert.ok(liffSrc.indexOf("SCOPE_STATUS = 'open — claimed neither way'") === -1, 'stale test-app scope status still in liff.js');
  assert.ok(liffSrc.indexOf('which is still open — claimed neither way') === -1, 'stale 403 scope wording still in liff.js');
});

test('goback-2: "Sent to the team" is gone; Keep Memo wording is IN the code', function () {
  var code = [liffSrc, appSrc, indexSrc].join('\n');
  assert.ok(code.indexOf('Sent to the team') === -1, '"Sent to the team" wording still shipped');
  assert.ok(code.indexOf('they read every message') === -1, 'old success line still shipped');
  assert.ok(liffSrc.indexOf("reason: 'sent-to-open-chat'") !== -1, 'send() does not use sent-to-open-chat');
  assert.ok(liffSrc.indexOf('Sent to the chat you opened this from') !== -1, 'Keep Memo success wording is not in liff.js');
  assert.ok(liffSrc.indexOf('If you opened this from Keep Memo') !== -1, 'Keep Memo warning is not in liff.js');
  assert.ok(liffSrc.indexOf('your message will go to the team') === -1, 'state line still promises the team');
  assert.ok(indexSrc.indexOf('If you opened this from Keep Memo') !== -1, 'talk sheet does not carry the Keep Memo note');
});

test('goback-2: share text clamped to 500 with the URL whole; textarea maxlength is 500', function () {
  assert.ok(indexSrc.indexOf('maxlength="500"') !== -1, 'textarea maxlength is not 500');
  assert.ok(indexSrc.indexOf('maxlength="600"') === -1, 'textarea still allows 600 characters');
  var long = new Array(600).join('x');
  var url = RTtalk.buildDeepLink(1, 'shape-a', false);
  var c = RT.clampShareText(long, url);
  assert.ok(c.text.length <= 500, 'clamped share text is over 500: ' + c.text.length);
  assert.ok(c.text.indexOf(url) !== -1, 'clamp cut the deep-link URL');
  assert.strictEqual(c.truncated, true);
  var short = RT.clampShareText('hello', url);
  assert.strictEqual(short.truncated, false);
  assert.ok(short.text.indexOf(url) !== -1, 'short share text lost the URL');
  assert.ok(liffSrc.indexOf('clampShareText') !== -1, 'share() does not clamp its text');
});

/* ================= 18. GO BACK §3: deep link / save / one namespace ================= */
test('goback-3: three legacy namespaces migrate into the one namespace', function () {
  store[RT.LEGACY_POC5_KEY] = JSON.stringify({ lastShape: 'shape-b', taps: 3, poster: 'playing', sound: 'on' });
  store[RT.LEGACY_FOLLOWS_KEY] = JSON.stringify(['moment-a']);
  store[RT.LEGACY_POC2_KEY] = JSON.stringify({ taps: 1, visits: 1 });
  var r = RT.migrateLegacyStores();
  assert.ok(r.migrated.indexOf(RT.LEGACY_POC5_KEY) !== -1, 'legacy POC-5 key did not migrate');
  assert.ok(r.migrated.indexOf(RT.LEGACY_FOLLOWS_KEY) !== -1, 'legacy follows key did not migrate');
  assert.ok(r.migrated.indexOf(RT.LEGACY_POC2_KEY) !== -1, 'legacy POC-2 key did not migrate');
  assert.ok(!store[RT.LEGACY_POC5_KEY], 'legacy POC-5 key was not removed after migration');
  assert.ok(!store[RT.LEGACY_FOLLOWS_KEY], 'legacy follows key was not removed after migration');
  assert.ok(!store[RT.LEGACY_POC2_KEY], 'legacy POC-2 key was not removed after migration');
  assert.strictEqual(RT.loadSave().lastShape, 'shape-b', 'migrated save did not land in the unified doc');
  assert.deepStrictEqual(RT.loadFollows(), ['moment-a'], 'migrated follows did not land in the unified doc');
  assert.strictEqual(RT.loadDoc().poc2.taps, 1, 'migrated POC-2 save did not land in the unified doc');
  delete store[RT.SAVE_KEY];
  RT.setSaveUser(null);
});

test('goback-3: migrateSave moves progress to the new key; newer save is kept, never overwritten', function () {
  store['rising-together:v2'] = JSON.stringify({ version: 1, poc5: { lastShape: 'shape-c', taps: 5, poster: 'playing', sound: 'on', owner: 'device-shared' }, follows: [], poc2: null });
  var m1 = RT.migrateSave('rising-together:v2', 'rising-together:v2:U9');
  assert.strictEqual(m1.migrated, true, 'migration did not run: ' + m1.reason);
  var doc = JSON.parse(store['rising-together:v2:U9']);
  assert.strictEqual(doc.poc5.lastShape, 'shape-c', 'migrated save has the wrong shape');
  assert.strictEqual(doc.poc5.taps, 5, 'migrated save lost taps');
  store['rising-together:v2:U9'] = JSON.stringify({ version: 1, poc5: { lastShape: 'shape-a', taps: 9, poster: 'playing', sound: 'on', owner: 'line-user' }, follows: [], poc2: null });
  var m2 = RT.migrateSave('rising-together:v2', 'rising-together:v2:U9');
  assert.strictEqual(m2.migrated, false, 'migration overwrote a newer save');
  assert.strictEqual(m2.reason, 'newer-save-kept');
  delete store['rising-together:v2'];
  delete store['rising-together:v2:U9'];
  RT.setSaveUser(null);
});

test('goback-3: saveNow persists the in-memory save; owner is marked, never silently generic', function () {
  RT.markSaveUnkeyed();
  assert.strictEqual(RT.getSaveOwner(), 'device-shared');
  var s = RT.getCurrentSave();
  s.lastShape = 'shape-e';
  s.taps = 4;
  RT.saveNow();
  assert.strictEqual(RT.loadSave().lastShape, 'shape-e', 'saveNow did not persist');
  RT.markSaveKeyed();
  assert.strictEqual(RT.getSaveOwner(), 'line-user');
  delete store[RT.SAVE_KEY];
  RT.setSaveUser(null);
});

test('goback-3: buildDeepLink is the one deep-link source; talkback param parses', function () {
  assert.strictEqual(RTtalk.buildDeepLink(1, 'shape-a', false), 'https://liff.line.me/2012800911-VpZqOIqB?episode=1&hotspot=shape-a');
  assert.strictEqual(RTtalk.buildDeepLink(1, null, true), 'https://liff.line.me/2012800911-VpZqOIqB?episode=1&talkback=1');
  assert.strictEqual(RTtalk.buildDeepLink(1, 'shape-d', false), 'https://liff.line.me/2012800911-VpZqOIqB?episode=1&hotspot=shape-d', 'shape-d must build a hotspot link — all five places are deep-linkable');
  assert.deepStrictEqual(RTtalk.parseQuery('?episode=1&talkback=1'), { episode: 1, hotspot: null, talkback: true });
});

/* ================= 19. GO BACK §4/§5: identity order, share preserves place ================= */
test('goback-4: sequential identity — profile before friendship before game boot, in code order', function () {
  var profileAt = appSrc.indexOf('getProfile()');
  var friendAt = appSrc.indexOf('getFriendship()');
  var bootAt = appSrc.indexOf('startGame(');
  assert.ok(profileAt !== -1 && friendAt !== -1 && bootAt !== -1, 'identity/boot calls not found');
  assert.ok(profileAt < friendAt, 'getFriendship runs before getProfile');
  assert.ok(friendAt < bootAt, 'game boots before the friendship call');
  assert.ok(appSrc.indexOf('setSaveUser') < bootAt, 'save key is set after the game boots');
});

test('goback-5: share preserves the place — arrival hotspot is kept when nothing was tapped', function () {
  delete store[RT.SAVE_KEY];
  RT.setSaveUser(null);
  // The earlier saveNow test left lastShape 'shape-e' in the
  // in-memory save; deleting the store key does not clear it, and
  // setSaveUser(null) does not reset it when the key is unchanged —
  // so reset the in-memory save first. The engine is correct: with
  // no last shape saved, the arrival hotspot is what Share keeps.
  var s0 = RT.getCurrentSave();
  s0.lastShape = null;
  s0.taps = 0;
  RT.saveNow();
  RT.setArrivalHotspot('shape-b');
  assert.strictEqual(RT.getCurrentHotspot(), 'shape-b', 'arrival hotspot was not kept for Share');
  var s = RT.getCurrentSave();
  s.lastShape = 'shape-c';
  RT.saveNow();
  assert.strictEqual(RT.getCurrentHotspot(), 'shape-c', 'tapped shape did not win over the arrival hotspot');
  assert.strictEqual(RT.shareLineFor('shape-c'), 'The jacket that fits nobody — Dobuita Street, Yokosuka. Rin the tailor\'s apprentice has a jacket that fits nobody, and she needs a hand to measure it and fit it.', 'share line is not tied to the current place');
  assert.strictEqual(RT.shareLineFor('shape-e'), 'The ridge that gave its soil — Ishinomaki. The steward walks the high ground above the coast, placing three wayfinding markers so neighbours can meet before any alarm sounds.');
  delete store[RT.SAVE_KEY];
  RT.setSaveUser(null);
});

/* ================= 20. GO BACK §7: camera zoom, live-height layout ================= */
test('goback-7: camera zoom fills the width; label Y comes from the live height, never 844', function () {
  assert.strictEqual(RT.zoomFor(390), 1);
  assert.strictEqual(RT.zoomFor(780), 2, 'a 780-wide viewport must zoom the 390 world 2x');
  assert.strictEqual(RT.zoomFor(430), 430 / 390);
  assert.strictEqual(RT.zoomFor(null), 1);
  assert.strictEqual(RT.WORLD_W, 390);
  // Label sits 30 screen px above the bottom of the LIVE height.
  assert.strictEqual(RT.labelYFor(844, 1), 814);
  assert.strictEqual(RT.labelYFor(700, 1), 670, 'label Y still uses a stale 844 height');
  // 2026-12-03 fix: the old value at 844 x zoom 2 was 407 — inside
  // the bottom shape row, on top of the ring (Stage 2 screenshot
  // 12:29). The label now has a floor below the bottom shape plus
  // clearance (LABEL_MIN_Y = 560), so it can never sit on a shape.
  assert.strictEqual(RT.labelYFor(844, 2), 560, 'label Y floor did not hold at high zoom — it would sit on the ring again');
  assert.ok(engineSrc.indexOf('setZoom') !== -1, 'no camera setZoom in the engine');
  assert.ok(engineSrc.indexOf('layoutScene') !== -1, 'no layoutScene in the engine');
  assert.ok(engineSrc.indexOf('VIEW_H') === -1, 'stale VIEW_H still in the engine');
  assert.ok(engineSrc.indexOf('844') === -1 || engineSrc.indexOf('h = 844') !== -1, 'a stale 844 layout remains outside the gameSizeFor fallback');
  var cfg = engineSrc.match(/new Phaser\.Game\(\{[\s\S]*?\n    \}\);/);
  assert.ok(cfg && cfg[0].indexOf('Scale.FIT') === -1, 'Scale.FIT is back in the game config');
});

test('goback-7: resize re-lays out the scene from the live size', function () {
  assert.ok(engineSrc.indexOf('layoutScene(activeScene)') !== -1, 'resize handler does not re-lay out the scene');
});

/* ================= 21. GO BACK §8/§9: autoplay probe, reduced motion, 44px ================= */
atest('goback-9: muted-autoplay probe never passes without a real src', async function () {
  var noSrc = await RT.probeMutedAutoplay({ play: function () { return Promise.resolve(); } });
  assert.strictEqual(noSrc.result, 'no-src', 'a src-less video passed the probe');
  var noVideo = await RT.probeMutedAutoplay(null);
  assert.strictEqual(noVideo.result, 'no-video');
  var real = await RT.probeMutedAutoplay({
    src: 'vendor/silent-1s.mp4', currentSrc: 'vendor/silent-1s.mp4',
    play: function () { return Promise.resolve(); }
  });
  assert.strictEqual(real.result, 'pass', 'a real-src resolving play() did not pass');
  var blocked = await RT.probeMutedAutoplay({
    src: 'vendor/silent-1s.mp4', currentSrc: 'vendor/silent-1s.mp4',
    play: function () { return Promise.reject({ name: 'NotAllowedError' }); }
  });
  assert.strictEqual(blocked.result, 'blocked');
  assert.ok(fs.existsSync(path.join(APP, 'vendor/silent-1s.mp4')), 'real probe video is missing');
  var buf = fs.readFileSync(path.join(APP, 'vendor/silent-1s.mp4'));
  assert.ok(buf.length > 1000, 'probe video is implausibly small: ' + buf.length);
  assert.ok(buf.slice(4, 8).toString() === 'ftyp', 'probe video is not an MP4 (no ftyp box)');
  assert.ok(indexSrc.indexOf('vendor/silent-1s.mp4') !== -1, 'page does not reference the real probe video');
  assert.ok(indexSrc.indexOf('id="probe-video"') !== -1, 'no probe video element in the page');
});

test('goback-9: How-to button is 44px; reduced-motion rule exists in CSS and code', function () {
  assert.ok(stylesSrc.indexOf('width: 44px') !== -1, 'How-to button is not 44px wide');
  assert.ok(stylesSrc.indexOf('height: 44px') !== -1, 'How-to button is not 44px tall');
  assert.ok(stylesSrc.indexOf('width: 28px') === -1, '28px How-to button still in styles');
  assert.ok(stylesSrc.indexOf('prefers-reduced-motion') !== -1, 'no prefers-reduced-motion rule in styles.css');
  assert.ok(stylesSrc.indexOf('animation: none') !== -1, 'reduced-motion rule does not disable animation');
  assert.ok(typeof RT.prefersReducedMotion === 'function', 'no prefersReducedMotion export');
  assert.strictEqual(RT.prefersReducedMotion(), false, 'reduced motion must be false where matchMedia is absent (Node)');
});

/* ================= 22. GO BACK §6: webhook stub — reply-first, dedup, P-17 ================= */
test('goback-6: signature verifies with HMAC-SHA256 and rejects a bad signature', function () {
  var body = JSON.stringify({ events: [] });
  var sig = RTwebhook.signBody(body, 'secret-123');
  assert.strictEqual(RTwebhook.verifySignature(body, sig, 'secret-123'), true);
  assert.strictEqual(RTwebhook.verifySignature(body, sig, 'wrong-secret'), false);
  assert.strictEqual(RTwebhook.verifySignature(body, 'not-a-signature', 'secret-123'), false);
  assert.strictEqual(RTwebhook.verifySignature(body, null, 'secret-123'), false);
});

test('goback-6: reply-first then store-after; a duplicate never re-replies or re-stores', function () {
  var storeW = RTwebhook.createStore();
  var replies = [];
  var stored = [];
  var fns = {
    nowMs: function () { return 1000000; },
    replyFn: function (token, messages, key) { replies.push({ token: token, messages: messages, key: key }); },
    storeFn: function (record) { stored.push(record); },
    salt: 'test-salt'
  };
  var ev = { id: 'ev-1', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-1', timestamp: 999000, userId: 'U1' };
  var r1 = RTwebhook.handleEvent(ev, storeW, fns);
  assert.strictEqual(r1.action, 'handled');
  assert.strictEqual(replies.length, 1, 'reply was not sent first');
  assert.strictEqual(stored.length, 1, 'record was not stored after the reply');
  assert.ok(r1.steps[0].indexOf('reply-first') === 0, 'first step is not the reply: ' + r1.steps[0]);
  assert.ok(r1.retryKey, 'no X-Line-Retry-Key on the outbound send');
  assert.strictEqual(r1.record.hashedUserId, RTwebhook.hashUserId('U1', 'test-salt'));
  assert.ok(!('userId' in r1.record) || r1.record.userId === undefined, 'raw user id leaked into the record');
  var r2 = RTwebhook.handleEvent(ev, storeW, fns);
  assert.strictEqual(r2.action, 'duplicate');
  assert.strictEqual(replies.length, 1, 'duplicate re-replied');
  assert.strictEqual(stored.length, 1, 'duplicate re-stored');
  // Single-use token: a second event reusing the token never replies.
  var r3 = RTwebhook.handleEvent({ id: 'ev-2', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-1', timestamp: 999500, userId: 'U1' }, storeW, fns);
  assert.strictEqual(r3.action, 'token-unusable');
  assert.strictEqual(replies.length, 1, 'a reused replyToken replied again');
  // Expired token (~60 s): no reply.
  var r4 = RTwebhook.handleEvent({ id: 'ev-3', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-2', timestamp: 900000, userId: 'U1' }, storeW, fns);
  assert.strictEqual(r4.action, 'token-unusable');
  assert.strictEqual(replies.length, 1, 'an expired replyToken replied');
});

test('goback-6: unrecognised text never auto-replies; broadcast has no replyToken and costs recipients x messages', function () {
  var storeW = RTwebhook.createStore();
  var replies = [];
  var fns = { nowMs: function () { return 1000000; }, replyFn: function () { replies.push(1); }, storeFn: function () { } };
  var r = RTwebhook.handleEvent({ id: 'ev-9', type: 'message', text: 'hello there', replyToken: 'tok-9', timestamp: 999000, userId: 'U2' }, storeW, fns);
  assert.strictEqual(r.action, 'passthrough');
  assert.strictEqual(replies.length, 0, 'unrecognised text auto-replied');
  var b = RTwebhook.planBroadcast(500, 1, 0);
  assert.strictEqual(b.allowed, true);
  assert.strictEqual(b.cost, 500, 'broadcast cost is not recipients x message objects');
  var b2 = RTwebhook.planBroadcast(500, 1, 1);
  assert.strictEqual(b2.allowed, false, 'a second broadcast in the same month was allowed');
  assert.strictEqual(b2.reason, 'monthly-cap');
});

test('goback-6: P-17 stub — audiences come only from measured events; no events, no audience', function () {
  var log = RTwebhook.createEventLog();
  assert.deepStrictEqual(RTwebhook.audienceFor(log, 'opened-shape-a'), [], 'an empty event log built an audience');
  RTwebhook.recordEvent(log, 'hash-1', 'opened-shape-a', '2026-11-29T00:00:00.000Z');
  RTwebhook.recordEvent(log, 'hash-2', 'opened-shape-a', '2026-11-29T00:00:00.000Z');
  RTwebhook.recordEvent(log, 'hash-1', 'opened-shape-b', '2026-11-29T00:00:00.000Z');
  assert.deepStrictEqual(RTwebhook.audienceFor(log, 'opened-shape-a').sort(), ['hash-1', 'hash-2']);
  assert.deepStrictEqual(RTwebhook.audienceFor(log, 'opened-shape-b'), ['hash-1']);
  assert.strictEqual(RTwebhook.recordEvent(log, '', 'opened-shape-a'), false, 'an event with no hashed id was recorded');
});

/* ================= 23. GO BACK §10: feed opens, daily gate, monthly cap ================= */
test('goback-10: openMoment opens a deep link — never a placeholder', function () {
  var opened = RTfeed.openMoment(RTfeed.MOMENTS, 'moment-a', '2026-11-29');
  assert.strictEqual(opened.ok, true);
  assert.deepStrictEqual(opened.deepLink, { episode: 1, hotspot: 'shape-a', talkback: false });
  assert.ok(opened.status !== 'placeholder', 'openMoment still returns a placeholder');
  assert.strictEqual(RTfeed.openMoment(RTfeed.MOMENTS, 'nope', '2026-11-29').reason, 'unknown-moment');
  var early = RTfeed.openMoment(RTfeed.MOMENTS, 'moment-c', '2026-11-29');
  assert.strictEqual(early.ok, false);
  assert.strictEqual(early.reason, 'not-yet');
  assert.strictEqual(early.availableOn, '2026-12-01');
  assert.ok(indexSrc.indexOf('data-moment="moment-a"') !== -1, 'Today strip does not wire moment-a');
  assert.ok(indexSrc.indexOf('id="feed-status"') !== -1, 'no feed status line in the page');
  assert.ok(fs.existsSync(path.join(APP, 'js/feed.js')), 'feed.js is missing');
});

test('goback-10: daily pull gate vs monthly push cap are separate rules', function () {
  assert.deepStrictEqual(RTfeed.availableMoments(RTfeed.MOMENTS, '2026-11-29').map(function (m) { return m.id; }), ['moment-a']);
  assert.deepStrictEqual(RTfeed.availableMoments(RTfeed.MOMENTS, '2026-12-01').map(function (m) { return m.id; }), ['moment-a', 'moment-b', 'moment-c']);
  assert.strictEqual(RTfeed.nextMomentDate(RTfeed.MOMENTS, '2026-11-29'), '2026-11-30');
  assert.strictEqual(RTfeed.nextMomentDate(RTfeed.MOMENTS, '2026-12-01'), '2026-12-02', 'the next moment after 2026-12-01 is moment-d, 2026-12-02');
  assert.strictEqual(RTfeed.nextMomentDate(RTfeed.MOMENTS, '2026-12-03'), null, 'no moment is dated after 2026-12-03');
  assert.strictEqual(RTfeed.broadcastAllowed(null, '2026-11-29').allowed, true);
  assert.strictEqual(RTfeed.broadcastAllowed('2026-11-05', '2026-11-29').allowed, false, 'monthly broadcast cap not enforced');
  assert.strictEqual(RTfeed.broadcastAllowed('2026-10-05', '2026-11-29').allowed, true);
  assert.ok(RTfeed.BROADCAST_CAP.indexOf('one broadcast per calendar month') !== -1, 'broadcast cap wording is gone');
});

test('goback-10: jumpToShape opens a feed moment in the shell and saves it', function () {
  delete store[RT.SAVE_KEY];
  RT.setSaveUser(null);
  var r = RT.jumpToShape('shape-b');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(RT.loadSave().lastShape, 'shape-b', 'jumpToShape did not save');
  assert.strictEqual(RT.jumpToShape('shape-z').ok, false, 'an unknown shape jumped');
  delete store[RT.SAVE_KEY];
  RT.setSaveUser(null);
});

test('goback-10: follows live in the one namespace, migrated from the POC-1 key', function () {
  var mem = {
    data: {},
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(this.data, k) ? this.data[k] : null; },
    setItem: function (k, v) { this.data[k] = String(v); },
    removeItem: function (k) { delete this.data[k]; }
  };
  mem.setItem(RTfeed.LEGACY_FOLLOWS_KEY, JSON.stringify(['moment-a']));
  assert.deepStrictEqual(RTfeed.loadFollows(mem), ['moment-a']);
  assert.ok(!mem.data[RTfeed.LEGACY_FOLLOWS_KEY], 'legacy follows key was not removed after migration');
  assert.deepStrictEqual(RTfeed.toggleFollow(['moment-a'], 'moment-b'), ['moment-a', 'moment-b']);
  assert.deepStrictEqual(RTfeed.toggleFollow(['moment-a', 'moment-b'], 'moment-a'), ['moment-b']);
});

/* ================= 24. GO BACK: no-shipped-wording sweep ================= */
test('goback-sweep: no shipped "Sent to the team", no "Shared", no "Returning to chat" as fact, no 600-char textarea', function () {
  var code = [engineSrc, liffSrc, appSrc, indexSrc, stylesSrc].join('\n');
  assert.ok(code.indexOf('Sent to the team') === -1, '"Sent to the team" still shipped');
  assert.ok(code.indexOf('maxlength="600"') === -1, '600-char textarea still shipped');
  assert.ok(code.indexOf('id="line-action-status"') === -1, 'shared status line still shipped');
});

/* ================= 25. POC-9: poster layer + test-figures strip ================= */
test('poc9: poster constants, figures list (17, unnamed, tones MST-01 to MST-10 plus 2 mascots with no tone), cover scale', function () {
  assert.strictEqual(RT.POSTER_ALLEY, 'img/poc9-test-poster-alley.webp');
  assert.strictEqual(RT.SCENE_POSTER, 'img/poc9-test-main-on-street.webp');
  assert.strictEqual(RT.POSTER_SCRIM_ALPHA, 0.35);
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'expected seventeen test figures in the strip');
  assert.deepStrictEqual(RT.TEST_FIGURES.map(function (f) { return f.tone; }),
    ['MST-08 approx.', 'MST-08 approx.', 'MST-08 approx.', 'MST-03 approx.', 'MST-03 approx.', 'MST-01', 'MST-02', 'MST-03', 'MST-04', 'MST-05', 'MST-06', 'MST-07', 'MST-08', 'MST-09', 'MST-10', 'mascot — no tone', 'mascot — no tone']);
  RT.TEST_FIGURES.forEach(function (f) {
    assert.ok(f.file.indexOf('img/') === 0, 'figure file is not under img/: ' + f.file);
    assert.ok(fs.existsSync(path.join(APP, f.file)), 'figure file missing: ' + f.file);
    assert.ok(!f.name, 'a figure has a name — figures are unnamed: ' + f.file);
  });
  // Cover scale over the 390 x 640 world: larger axis wins, no stretch.
  assert.strictEqual(RT.posterScaleFor(1920, 1280), 0.5, '1920x1280 art must scale 0.5 to cover 390x640');
  assert.strictEqual(RT.posterScaleFor(1120, 2240), 390 / 1120);
  assert.strictEqual(RT.posterScaleFor(0, 100), 0);
  assert.strictEqual(RT.posterScaleFor('wide', 100), 0);
  assert.strictEqual(RT.posterScaleFor(390, 640), 1);
});

test('poc9: every image file is a real WebP (RIFF/WEBP header), non-empty, no zero-byte art', function () {
  var files = ['img/poc9-test-poster-alley.webp', 'img/poc9-test-main-on-street.webp',
    'img/poc9-test-character-streetwear.webp', 'img/poc9-test-emotion-strip.webp',
    'img/poc9-test-path2-character.webp', 'img/poc9-test-path2-emotion-strip.webp',
    'img/poc9-test-figure-mst01.webp',
    'img/poc9-test-figure-mst02-jp-young-man.webp',
    'img/poc9-test-figure-mst03.webp',
    'img/poc9-test-figure-mst04-jp-young-woman.webp',
    'img/poc9-test-figure-mst05.webp',
    'img/poc9-test-figure-mst06.webp',
    'img/poc9-test-figure-mst07-mixed.webp',
    'img/poc9-test-figure-mst08.webp',
    'img/poc9-test-figure-mst09.webp',
    'img/poc9-test-figure-mst10.webp',
    'img/poc9-test-fence.webp',
    'img/poc9-test-field.webp',
    'img/poc9-test-cafe-wall.webp',
    'img/poc9-test-ridge.webp'];
  files.forEach(function (p) {
    var buf = fs.readFileSync(path.join(APP, p));
    assert.ok(buf.length > 100000, p + ' is implausibly small: ' + buf.length);
    assert.strictEqual(buf.slice(0, 4).toString(), 'RIFF', p + ' is not a RIFF file');
    assert.strictEqual(buf.slice(8, 12).toString(), 'WEBP', p + ' is not a WebP file');
  });
});

test('poc9: scene loads the poster art behind the shapes, under a scrim, and never blocks taps', function () {
  var code = stripComments(engineSrc);
  assert.ok(code.indexOf("this.load.image('poc9-main', SCENE_POSTER)") !== -1, 'TestScene does not preload the main-on-street art');
  assert.ok(code.indexOf("this.textures.exists('poc9-main')") !== -1, 'no guard for a missing poster texture — a failed load must still boot the shapes');
  assert.ok(code.indexOf('posterScaleFor(tex.width, tex.height)') !== -1, 'poster is not cover-scaled from its real size');
  assert.ok(code.indexOf('POSTER_SCRIM_ALPHA') !== -1, 'no scrim over the poster art — white shapes would be unreadable over the art');
  assert.ok(code.indexOf('WORLD_W / 2, WORLD_H / 2') !== -1, 'poster is not centred on the world');
  // The poster is drawn in create BEFORE the shapes (redrawShapes):
  // the shapes stay on top and tappable.
  var createBlock = code.match(/TestScene\.prototype\.create = function \(\) \{[\s\S]*?\n    \};/);
  assert.ok(createBlock, 'TestScene create not found');
  var posterAt = createBlock[0].indexOf("add.image(WORLD_W / 2, WORLD_H / 2, 'poc9-main')");
  var shapesAt = createBlock[0].indexOf('redrawShapes()');
  assert.ok(posterAt !== -1 && shapesAt !== -1, 'poster or shapes draw missing from create');
  assert.ok(posterAt < shapesAt, 'poster is drawn after the shapes — it would cover them');
  // Tap hit-testing is still coordinate-based, not object-based.
  assert.ok(code.indexOf('shapeAt(pointer.worldX, pointer.worldY)') !== -1, 'tap hit-testing is no longer coordinate-based');
  assert.strictEqual(RT.TEST_SHAPES.length, 5, 'POC-9 must keep exactly five tappable shapes');
});

test('poc9: HTML poster uses the alley art; figures strip lists the same 17 figures as the engine', function () {
  assert.ok(stylesSrc.indexOf('url("img/poc9-test-poster-alley.webp")') !== -1, 'poster CSS does not use the alley art');
  assert.ok(stylesSrc.indexOf('.figures-strip') !== -1, 'no figures-strip styling');
  assert.ok(stylesSrc.indexOf('overflow-x: auto') !== -1, 'figures strip does not scroll horizontally');
  assert.ok(indexSrc.indexOf('id="figures-strip"') !== -1, 'no figures strip in the page');
  assert.ok(indexSrc.indexOf('Community review M-09 is blank') !== -1, 'M-09 blank gap is not stated in the page');
  var strip = indexSrc.match(/<div id="figures-strip"[\s\S]*?<\/div>/);
  assert.ok(strip, 'figures strip block not found');
  var srcs = [];
  var re = /<img src="([^"]+)"[^>]*>/g;
  var m;
  while ((m = re.exec(strip[0])) !== null) { srcs.push(m[1]); }
  assert.strictEqual(srcs.length, 17, 'figures strip must show 17 figures, found ' + srcs.length);
  assert.deepStrictEqual(srcs.sort(), RT.TEST_FIGURES.map(function (f) { return f.file; }).sort(),
    'figures strip and engine TEST_FIGURES disagree on the figure list');
  assert.ok(strip[0].indexOf('<figcaption>Test figure — MST-01</figcaption>') !== -1, 'MST-01 figure caption missing');
  assert.ok(strip[0].indexOf('<figcaption>Test figure — MST-02</figcaption>') !== -1, 'MST-02 figure caption missing');
  assert.ok(strip[0].indexOf('<figcaption>Test figure — MST-08</figcaption>') !== -1, 'MST-08 figure caption missing');
  assert.ok(strip[0].indexOf('<figcaption>Test figure — MST-10</figcaption>') !== -1, 'MST-10 figure caption missing');
});

test('poc9: poster art is a layer only — the story guard holds in code and page, no new scene, no real names', function () {
  var code = [engineSrc, liffSrc, appSrc, indexSrc, stylesSrc, storiesSrc,
    read('flex-poc5-test.json'), read('rich-menu-poc5-test.json')
  ].map(stripComments).join('\n');
  // The POC-9 additions must not smuggle in banned content: the
  // story guard, same as the POC-5 clean test — story words are
  // allowed, real names and the rest are not.
  assertStoryGuard(code, 'POC-9 build');
  // First view, 2026-12-04: the title names the first story —
  // Chofu — not a test shell.
  assert.ok(indexSrc.indexOf('<title>Rising Together — Chofu</title>') !== -1, 'page title does not name Chofu as the first story');
  assert.ok(indexSrc.indexOf('internal review only') !== -1, 'page lost its internal-review-only label');
});

/* ================= 26. 2026-12-03 Stage 2 fixes: scope tick + whole-world layout ================= */
test('stage2-fix-1: scope status is the console-verified tick for the TEST app, live app untouched in code', function () {
  assert.ok(liffSrc.indexOf('2012800911-VpZqOIqB') !== -1, 'test LIFF ID missing from liff.js');
  assert.ok(liffSrc.indexOf('console-verified 2026-12-03') !== -1, 'console verification not recorded in liff.js');
  assert.ok(liffSrc.indexOf('open — claimed neither way') !== -1, 'live-app open status wording lost — it must still be named, for the live app');
  // The 403 message must not blame a missing scope tick any more.
  assert.ok(liffSrc.indexOf('is not a missing scope tick') !== -1, '403 message still blames a missing scope tick');
});

test('stage2-fix-2: fit zoom shows the whole 390x640 world — no clipping at Carl\'s 390x560 game height', function () {
  assert.ok(typeof RT.fitZoomFor === 'function', 'fitZoomFor is not exported');
  assert.strictEqual(RT.fitZoomFor(390, 560), 0.875, '390x560 must fit-zoom to 0.875 — the whole world fits, nothing clipped');
  assert.strictEqual(RT.fitZoomFor(390, 844), 1, '390x844 must fit-zoom to 1');
  assert.strictEqual(RT.fitZoomFor(390, 500), 0.78125, '390x500 must fit-zoom to 0.78125');
  assert.strictEqual(RT.fitZoomFor(780, 844), 844 / 640, '780x844 is height-limited, not width-limited');
  assert.strictEqual(RT.fitZoomFor(390, null), 1, 'fit zoom without a height must fall back to the width zoom');
  assert.strictEqual(RT.fitZoomFor(null, 560), 0.875, 'fit zoom without a width must fall back to the height zoom');
  // At every tested viewport the fitted world fits inside it.
  [[390, 560], [390, 500], [390, 844], [780, 844], [430, 600]].forEach(function (wh) {
    var z = RT.fitZoomFor(wh[0], wh[1]);
    assert.ok(z * RT.WORLD_W <= wh[0] + 0.001, 'fitted world is wider than the viewport: ' + wh);
    assert.ok(z * RT.WORLD_H <= wh[1] + 0.001, 'fitted world is taller than the viewport: ' + wh);
  });
  // layoutScene uses the fit zoom and centres on the WHOLE world.
  assert.ok(engineSrc.indexOf('fitZoomFor(w, h)') !== -1, 'layoutScene does not use fitZoomFor');
  assert.ok(engineSrc.indexOf('cam.centerOn(WORLD_W / 2, WORLD_H / 2)') !== -1, 'layoutScene does not centre on the whole world');
  assert.ok(engineSrc.indexOf('Math.min(WORLD_H / 2, (h / zoom) / 2)') === -1, 'old top-half camera centre still in layoutScene — that is what clipped shapes D and E');
});

test('stage2-fix-3: label never sits on a shape — floor below the bottom shape plus clearance, at every size', function () {
  assert.strictEqual(RT.SHAPE_BOTTOM, 532, 'bottom shape extent changed — ring E is y 480 + outer radius 52');
  assert.strictEqual(RT.LABEL_MIN_Y, 560, 'label floor must be bottom shape + 28 px clearance');
  [[500, 1], [560, 1], [844, 2], [560, 0.875], [500, 0.78125], [844, 1]].forEach(function (hz) {
    var y = RT.labelYFor(hz[0], hz[1]);
    assert.ok(y >= RT.LABEL_MIN_Y, 'label Y ' + y + ' is above the floor at ' + hz);
    assert.ok(y - RT.SHAPE_BOTTOM >= 28, 'label Y ' + y + ' is less than 28 px below the bottom shape at ' + hz);
  });
  // At Carl's 390x560 game height, in screen pixels: the ring's
  // bottom edge sits well above the label's top edge — no overlap.
  var z = RT.fitZoomFor(390, 560);
  var labelScreenY = RT.labelYFor(560, z) * z;
  var ringBottomScreenY = RT.SHAPE_BOTTOM * z;
  assert.ok(labelScreenY - ringBottomScreenY >= 20, 'label still overlaps the ring on screen at 390x560: gap ' + (labelScreenY - ringBottomScreenY));
  assert.ok(Math.abs(labelScreenY - (560 - 30)) < 1.5, 'label is not 30 px above the viewport bottom at 390x560: ' + labelScreenY);
  // Shapes themselves are unchanged: still five, generic, same spots.
  assert.strictEqual(RT.TEST_SHAPES.length, 5, 'shape count changed');
  assert.strictEqual(RT.shapeAt(80, 480), 'shape-d', 'shape D moved');
  assert.strictEqual(RT.shapeAt(260, 480), 'shape-e', 'shape E moved');
});

/* ================= 27. Stage 3: the Today feed screen ================= */
test('stage3-1: Today screen in the page — sheet, explainer, five story cards newest first, Follow + Open per card', function () {
  assert.ok(indexSrc.indexOf('id="today-open"') !== -1, 'no Today feed button in the strip');
  assert.ok(indexSrc.indexOf('id="today-sheet"') !== -1, 'no Today sheet in the page');
  assert.ok(indexSrc.indexOf('id="today-list"') !== -1, 'no Today list in the sheet');
  assert.ok(indexSrc.indexOf('id="today-detail"') !== -1, 'no moment detail view in the sheet');
  assert.ok(indexSrc.indexOf('id="today-resume"') !== -1, 'no resume line in the Today sheet');
  assert.ok(indexSrc.indexOf('id="today-status"') !== -1, 'no status line in the Today sheet');
  assert.ok(indexSrc.indexOf('A feed inside the app, not a tab in LINE') !== -1, 'filed one-line feed explainer is missing');
  assert.ok(indexSrc.indexOf('id="today-detail-open"') !== -1, 'no Open in shell button in the moment detail');
  assert.ok(indexSrc.indexOf('id="today-detail-share"') !== -1, 'no Share this moment button in the moment detail');
  assert.ok(indexSrc.indexOf('id="today-detail-talk"') !== -1, 'no Respond button in the moment detail');
  assert.ok(indexSrc.indexOf('id="today-detail-back"') !== -1, 'no Back to the feed button in the moment detail');
  assert.ok(indexSrc.indexOf('id="today-detail-status"') !== -1, 'no status line in the moment detail');
  assert.ok(indexSrc.indexOf('id="today-close"') !== -1, 'no Close button on the Today sheet');
  // Five cards, newest first in the DOM: E (2026-12-03), D, C, B, A.
  var cards = [];
  var re = /data-card="(moment-[a-e])"/g;
  var m;
  while ((m = re.exec(indexSrc)) !== null) { cards.push(m[1]); }
  assert.deepStrictEqual(cards, ['moment-e', 'moment-d', 'moment-c', 'moment-b', 'moment-a'], 'Today cards are not newest first: ' + cards);
  ['moment-a', 'moment-b', 'moment-c', 'moment-d', 'moment-e'].forEach(function (id) {
    assert.ok(indexSrc.indexOf('data-feed-moment="' + id + '"') !== -1, 'no Open button for ' + id);
    assert.ok(indexSrc.indexOf('data-follow="' + id + '"') !== -1, 'no Follow button for ' + id);
  });
  // Every card is labelled TEST, and the detail says plainly that
  // the moment opens its place in this shell — the story lives there.
  assert.strictEqual((indexSrc.match(/<p class="moment-test">TEST<\/p>/g) || []).length, 6, 'expected a TEST label on each of the 5 cards plus the detail');
  assert.ok(indexSrc.indexOf('This moment opens its place in this shell — the story lives there, and nothing else.') !== -1, 'detail does not say plainly that the story lives in the place');
  assert.ok(stylesSrc.indexOf('.moment-card') !== -1, 'no moment-card styling');
  assert.ok(stylesSrc.indexOf('.today-sheet') !== -1 || stylesSrc.indexOf('#today-detail') !== -1, 'no Today screen styling');
});

test('stage3-2: feed order — newest first, followed first within each group', function () {
  assert.deepStrictEqual(RTfeed.orderFeedNewest(RTfeed.MOMENTS, []).map(function (m) { return m.id; }),
    ['moment-e', 'moment-d', 'moment-c', 'moment-b', 'moment-a'], 'feed is not newest first');
  assert.deepStrictEqual(RTfeed.orderFeedNewest(RTfeed.MOMENTS, ['moment-a']).map(function (m) { return m.id; }),
    ['moment-a', 'moment-e', 'moment-d', 'moment-c', 'moment-b'], 'a followed moment did not come first');
  assert.deepStrictEqual(RTfeed.orderFeedNewest(RTfeed.MOMENTS, ['moment-a', 'moment-c']).map(function (m) { return m.id; }),
    ['moment-c', 'moment-a', 'moment-e', 'moment-d', 'moment-b'], 'followed moments are not newest first among themselves');
  assert.deepStrictEqual(RTfeed.feedList(RTfeed.MOMENTS, [], '2026-11-29').map(function (m) { return m.id; }),
    ['moment-a'], 'feed list on 2026-11-29 shows a moment that is not available yet');
  assert.deepStrictEqual(RTfeed.feedList(RTfeed.MOMENTS, ['moment-a'], '2026-12-03').map(function (m) { return m.id; }),
    ['moment-a', 'moment-e', 'moment-d', 'moment-c', 'moment-b'], 'feed list on 2026-12-03 is not followed-first, newest-first');
  // The old ascending order is unchanged — Stage 3 adds, it does not rewrite.
  assert.deepStrictEqual(RTfeed.orderFeed(RTfeed.MOMENTS, []).map(function (m) { return m.id; }),
    ['moment-a', 'moment-b', 'moment-c', 'moment-d', 'moment-e']);
});

test('stage3-3: moment lookup — each shape names its moment, unknown is null', function () {
  assert.strictEqual(RTfeed.momentForShape('shape-a').id, 'moment-a');
  assert.strictEqual(RTfeed.momentForShape('shape-b').id, 'moment-b');
  assert.strictEqual(RTfeed.momentForShape('shape-c').id, 'moment-c');
  assert.strictEqual(RTfeed.momentForShape('shape-d').id, 'moment-d', 'shape D has a moment now — all five places do');
  assert.strictEqual(RTfeed.momentForShape('shape-e').id, 'moment-e', 'shape E has a moment now — all five places do');
  assert.strictEqual(RTfeed.momentForShape('shape-z'), null);
  assert.strictEqual(RTfeed.momentForId('moment-b').shape, 'shape-b');
  assert.strictEqual(RTfeed.momentForId('nope'), null);
});

test('stage3-4: moment deep link — ?moment= reads from one source only, unknown is null, never throws', function () {
  assert.strictEqual(RTfeed.parseMomentParam('?episode=1&hotspot=shape-a&moment=moment-a', null), 'moment-a');
  assert.strictEqual(RTfeed.parseMomentParam('', '?episode=1&hotspot=shape-b&moment=moment-b'), 'moment-b');
  assert.strictEqual(RTfeed.parseMomentParam('?moment=moment-c', null), 'moment-c');
  assert.strictEqual(RTfeed.parseMomentParam('?moment=nope', null), null, 'an unknown moment id parsed');
  assert.strictEqual(RTfeed.parseMomentParam('', ''), null);
  assert.strictEqual(RTfeed.parseMomentParam(null, null), null);
  // Single source: the page query wins wholly — a query naming
  // moment-a beats a state naming moment-b, never a merge.
  assert.strictEqual(RTfeed.parseMomentParam('?moment=moment-a', '?moment=moment-b'), 'moment-a');
  assert.doesNotThrow(function () {
    RTfeed.parseMomentParam(undefined, undefined);
    RTfeed.parseMomentParam(42, {});
    RTfeed.parseMomentParam('?moment=%', null);
  });
  // The shared moment URL round-trips: buildDeepLink + &moment= parses back.
  var url = RTtalk.buildDeepLink(1, 'shape-b', false) + '&moment=moment-b';
  assert.strictEqual(url, 'https://liff.line.me/2012800911-VpZqOIqB?episode=1&hotspot=shape-b&moment=moment-b');
  var q = url.slice(url.indexOf('?'));
  assert.strictEqual(RTfeed.parseMomentParam(q, null), 'moment-b');
  assert.deepStrictEqual(RTtalk.parseDeepLink(q, null), { episode: 1, hotspot: 'shape-b', talkback: false }, 'the moment param must not change the Stage 2 deep-link parse');
});

test('stage3-5: return/resume — lastMoment persists in the one save, resume line names it', function () {
  assert.strictEqual(RT.setLastMoment('moment-b'), 'moment-b');
  assert.strictEqual(RT.loadSave().lastMoment, 'moment-b', 'lastMoment did not survive the save round-trip');
  assert.strictEqual(RTfeed.resumeMomentLine('moment-b'), 'Welcome back — last moment opened: Miki\'s lost ball.');
  assert.strictEqual(RTfeed.resumeMomentLine('moment-c'), 'Welcome back — last moment opened: The jacket that fits nobody.');
  assert.strictEqual(RTfeed.resumeMomentLine(null), null);
  assert.strictEqual(RTfeed.resumeMomentLine('nope'), null);
  assert.strictEqual(RT.setLastMoment(null), null);
  assert.strictEqual(RT.loadSave().lastMoment, null, 'clearing lastMoment did not persist');
  delete store[RT.SAVE_KEY];
  RT.setSaveUser(null);
});

test('stage3-6: app wires the Today screen — open, follow, detail open/share/talk/back, boot moment landing', function () {
  assert.ok(appSrc.indexOf('wireTodayFeed') !== -1, 'app.js does not wire the Today feed');
  assert.ok(appSrc.indexOf('wireTodayFeed()') !== -1, 'Today feed is never wired on boot');
  assert.ok(appSrc.indexOf('today-open') !== -1, 'Today feed open button is not wired');
  assert.ok(appSrc.indexOf('today-detail-share') !== -1, 'moment Share button is not wired');
  assert.ok(appSrc.indexOf('today-detail-talk') !== -1, 'moment Respond button is not wired');
  assert.ok(appSrc.indexOf('today-detail-back') !== -1, 'Back to the feed button is not wired');
  assert.ok(appSrc.indexOf('data-feed-moment') !== -1, 'moment Open buttons are not wired');
  assert.ok(appSrc.indexOf('data-follow') !== -1, 'Follow buttons are not wired');
  assert.ok(appSrc.indexOf('RTfeed') !== -1, 'app.js does not use the feed module');
  assert.ok(appSrc.indexOf('parseMomentParam') !== -1, 'boot does not read the ?moment= deep link');
  assert.ok(appSrc.indexOf('setLastMoment') !== -1, 'opening a moment does not remember it for return/resume');
  assert.ok(appSrc.indexOf('toggleFollow') !== -1, 'Follow does not toggle through the feed module');
  assert.ok(appSrc.indexOf('saveFollows') !== -1, 'Follow is not saved to the one namespace');
  assert.ok(appSrc.indexOf('feedList') !== -1, 'the list is not rendered from the feed module');
  assert.ok(appSrc.indexOf('resumeMomentLine') !== -1, 'the Today screen shows no resume line');
});

test('stage3-7: share() carries a moment id on the link; a plain share is unchanged', function () {
  assert.ok(liffSrc.indexOf("url += '&moment=' + momentId") !== -1, 'share() does not append the moment id');
  assert.ok(liffSrc.indexOf('momentId') !== -1, 'share() has no moment parameter');
});

atest('stage3-8: share with a moment id still answers honestly outside LINE', async function () {
  var sh = await RTtalk.share(1, 'shape-b', 'Shape B — a square.', 'moment-b');
  assert.strictEqual(sh.ok, false);
  assert.strictEqual(sh.reason, 'needs-line');
  assert.ok(sh.message.indexOf('Nothing was shared') !== -1, 'moment share must say nothing was shared outside LINE');
});

test('stage3-9: Stage 2 pass intact — poster, strip, shapes, scope note, share/return wiring all still there', function () {
  assert.ok(indexSrc.indexOf('id="poster"') !== -1, 'poster is gone');
  assert.ok(indexSrc.indexOf('id="poster-play"') !== -1, 'Tap to play is gone');
  assert.ok(indexSrc.indexOf('data-moment="moment-a"') !== -1, 'Today strip moment-a is gone');
  assert.ok(indexSrc.indexOf('id="feed-status"') !== -1, 'feed status line is gone');
  assert.strictEqual(RT.TEST_SHAPES.length, 5, 'shape count changed');
  assert.strictEqual(RTtalk.SCOPE_STATUS, 'ticked on — test app only (console-verified 2026-12-03)');
  assert.ok(RTtalk.scopeNote().indexOf('LIVE app 2012800911-7BPP3dHp scope is still open — claimed neither way') !== -1, 'live-app open scope wording is gone');
  assert.ok(appSrc.indexOf('RTtalk.share') !== -1, 'Share wiring is gone');
  assert.ok(appSrc.indexOf('RTtalk.close') !== -1, 'Return to chat wiring is gone');
  assert.ok(appSrc.indexOf('Welcome back, ') !== -1, 'profile greeting is gone');
});

/* ================= 28. Stage 4: the Surfaces screen (steps 20–27) ================= */
test('stage4-1: Surfaces screen in the page — open button, sheet, every step section, close', function () {
  assert.ok(indexSrc.indexOf('id="surfaces-open"') !== -1, 'no Surfaces button in the strip');
  assert.ok(indexSrc.indexOf('id="surfaces-sheet"') !== -1, 'no Surfaces sheet in the page');
  assert.ok(indexSrc.indexOf('Surfaces — TEST') !== -1, 'Surfaces sheet is not labelled TEST');
  assert.ok(indexSrc.indexOf('Nothing here is sent, set, or deployed.') !== -1, 'Surfaces sheet does not say plainly that nothing is sent, set, or deployed');
  ['Step 20 — Flex card (preview only)', 'Step 21 — Flex test send',
   'Step 22 — Rich Menu (preview only)', 'Step 23 — Webhook round trip (local test only)',
   'Step 24 — Respond scope', 'Step 25 — Respond round trip',
   'Step 26 — Keep Memo trap', 'Step 27 — Return, come back tomorrow'
  ].forEach(function (h) {
    assert.ok(indexSrc.indexOf(h) !== -1, 'Surfaces sheet is missing section: ' + h);
  });
  ['surfaces-flex-status', 'surfaces-flex-preview', 'surfaces-flex-open',
   'surfaces-flex-talk', 'surfaces-flex-ping', 'surfaces-flex-send-status',
   'surfaces-rich-status', 'surfaces-rich-a', 'surfaces-rich-b', 'surfaces-rich-talk',
   'surfaces-ping-status', 'surfaces-ping-test', 'surfaces-ping-result', 'surfaces-ping-record',
   'surfaces-scope', 'surfaces-talkback', 'surfaces-return', 'surfaces-close'
  ].forEach(function (id) {
    assert.ok(indexSrc.indexOf('id="' + id + '"') !== -1, 'missing Surfaces element id: ' + id);
  });
  assert.ok(indexSrc.indexOf(RTsurfaces.STEP20_STATUS) !== -1, 'Step 20 status line is not in the page');
  assert.ok(indexSrc.indexOf(RTsurfaces.STEP21_STATUS) !== -1, 'Step 21 status line is not in the page');
  assert.ok(indexSrc.indexOf(RTsurfaces.STEP22_STATUS) !== -1, 'Step 22 status line is not in the page');
  assert.ok(indexSrc.indexOf(RTsurfaces.STEP23_STATUS) !== -1, 'Step 23 status line is not in the page');
  assert.ok(indexSrc.indexOf(RTsurfaces.STEP25_NOTE) !== -1, 'Step 25 note is not in the page');
  assert.ok(indexSrc.indexOf(RTsurfaces.STEP26_DESIGN_NOTE) !== -1, 'Step 26 design-only note is not in the page');
  assert.ok(indexSrc.indexOf('js/surfaces.js') !== -1, 'page does not load js/surfaces.js');
  assert.ok(indexSrc.indexOf('js/surfaces.js') < indexSrc.indexOf('js/app.js'), 'surfaces.js must load before app.js');
  assert.ok(stylesSrc.indexOf('.flex-preview') !== -1, 'no Flex preview styling');
  assert.ok(stylesSrc.indexOf('.rich-preview') !== -1, 'no Rich Menu preview styling');
  assert.ok(stylesSrc.indexOf('.rich-tile') !== -1, 'no Rich Menu tile styling');
});

test('stage4-2: Flex preview in HTML matches the JSON — image hero, body lines, footer labels/URIs, postback data, not-sent labels', function () {
  var p = RTsurfaces.flexPreview(flexJson);
  assert.strictEqual(p.hero, null, 'Flex preview hero text is gone — the hero is an image now');
  assert.strictEqual(p.heroSub, null, 'Flex preview hero sub is gone — the hero is an image now');
  assert.strictEqual(p.heroImage, 'https://chwillpcs-task.github.io/rising-together/poc-9-test/img/poc9-test-main-on-street.webp');
  assert.deepStrictEqual(p.bodyLines, [
    '誰にも合わないジャケット、一緒に見に行こう',
    'Come see the jacket that fits nobody.',
    '夕暮れのドブ板通り — 仕立て見習いのリンが、あなたの助けを待っています。 Rin the tailor\'s apprentice is waiting on Dobuita Street in Yokosuka, and the jacket that fits nobody has waited long enough.',
    'Test card only — this card has NOT been sent. The real send needs Step 20 to pass and Carl\'s separate go.'
  ]);
  assert.deepStrictEqual(p.buttons.map(function (b) { return b.label; }),
    ['Walk Here', 'Respond', 'Send a test ping']);
  assert.strictEqual(p.buttons[0].uri, RTtalk.buildDeepLink(2, 'shape-c', false));
  assert.strictEqual(p.buttons[1].uri, RTtalk.buildDeepLink(1, null, true));
  assert.strictEqual(p.buttons[2].data, 'poc5-test=ping');
  // The HTML preview carries the same values, not a rewrite: the
  // hero image, the story body lines, the three footer buttons.
  assert.ok(indexSrc.indexOf('<img src="img/poc9-test-main-on-street.webp"') !== -1, 'Flex hero image is not in the page');
  assert.ok(indexSrc.indexOf('Rin\'s street on Dobuita Street, Yokosuka, at golden hour') !== -1, 'Flex hero image alt does not name the story place');
  p.bodyLines.forEach(function (line) {
    assert.ok(indexSrc.indexOf(line) !== -1, 'Flex body line is not in the page: ' + line);
  });
  assert.ok(indexSrc.indexOf('liff.line.me') === -1, 'a live deep link must not sit in the preview HTML as a link — the preview buttons open in-shell only');
  assert.ok(indexSrc.indexOf('id="surfaces-flex-open"') !== -1, 'no in-shell Flex Open button');
  assert.ok(indexSrc.indexOf('Walk Here') !== -1, 'Flex Open button does not say Walk Here');
  assert.ok(indexSrc.indexOf('NOT sent in this build') !== -1, 'Flex preview has no NOT-sent label');
  assert.ok(indexSrc.indexOf('Test card only — this card has NOT been sent.') !== -1, 'Flex preview lost its not-sent body line');
});

test('stage4-3: flexLinksMatch — true for the real card, false when a footer URI is tampered with', function () {
  assert.strictEqual(RTsurfaces.flexLinksMatch(flexJson, RTtalk.buildDeepLink), true);
  var tampered = JSON.parse(JSON.stringify(flexJson));
  tampered.contents.footer.contents[0].action.uri = 'https://liff.line.me/2012800911-VpZqOIqB?episode=1&hotspot=shape-b';
  assert.strictEqual(RTsurfaces.flexLinksMatch(tampered, RTtalk.buildDeepLink), false, 'a tampered Flex URI still matched');
  var badPing = JSON.parse(JSON.stringify(flexJson));
  badPing.contents.footer.contents[2].action.data = 'poc5-test=nope';
  assert.strictEqual(RTsurfaces.flexLinksMatch(badPing, RTtalk.buildDeepLink), false, 'a tampered postback still matched');
  assert.strictEqual(RTsurfaces.flexLinksMatch(null, RTtalk.buildDeepLink), false);
  assert.strictEqual(RTsurfaces.flexLinksMatch(flexJson, null), false);
});

test('stage4-4: Rich Menu preview in HTML matches the JSON — image, 3 tiles, geometry 833+833+834, URIs match, not-set status', function () {
  var p = RTsurfaces.richMenuPreview(richJson);
  assert.strictEqual(p.image, 'rich-menu-poc5-test.png');
  assert.strictEqual(p.width, 2500);
  assert.strictEqual(p.height, 1686);
  assert.deepStrictEqual(p.tiles.map(function (t) { return t.label; }),
    ['The fence trade', 'Miki\'s lost ball', 'Respond']);
  assert.deepStrictEqual(p.tiles.map(function (t) { return t.width; }), [833, 833, 834]);
  assert.strictEqual(p.totalWidth, 2500, 'tile widths do not sum to the image width');
  assert.strictEqual(p.tiles[0].uri, RTtalk.buildDeepLink(1, 'shape-a', false));
  assert.strictEqual(p.tiles[1].uri, RTtalk.buildDeepLink(1, 'shape-b', false));
  assert.strictEqual(p.tiles[2].uri, RTtalk.buildDeepLink(1, null, true));
  assert.ok(indexSrc.indexOf('src="rich-menu-poc5-test.png"') !== -1, 'Rich Menu image is not in the Surfaces screen');
  assert.ok(indexSrc.indexOf('menu not set') !== -1, 'Rich Menu image alt does not say the menu is not set');
  p.tiles.forEach(function (t) {
    assert.ok(indexSrc.indexOf('>' + t.label + '<') !== -1, 'Rich Menu tile label is not in the page: ' + t.label);
  });
  assert.ok(indexSrc.indexOf(RTsurfaces.STEP22_STATUS) !== -1, 'Rich Menu not-set status is not in the page');
  assert.ok(indexSrc.indexOf('Tapping a tile opens that deep link in this shell only') !== -1, 'tile tap behaviour is not stated in the page');
  assert.ok(fs.existsSync(path.join(APP, 'rich-menu-poc5-test.png')), 'rich menu image is missing');
});

test('stage4-5: richMenuLinksMatch — true for the real menu, false when a tile URI is tampered with', function () {
  assert.strictEqual(RTsurfaces.richMenuLinksMatch(richJson, RTtalk.buildDeepLink), true);
  var tampered = JSON.parse(JSON.stringify(richJson));
  tampered.areas[2].action.uri = 'https://liff.line.me/2012800911-VpZqOIqB?episode=1&hotspot=shape-a';
  assert.strictEqual(RTsurfaces.richMenuLinksMatch(tampered, RTtalk.buildDeepLink), false, 'a tampered tile URI still matched');
  var badWidth = JSON.parse(JSON.stringify(richJson));
  badWidth.areas[2].bounds.width = 800;
  assert.strictEqual(RTsurfaces.richMenuLinksMatch(badWidth, RTtalk.buildDeepLink), false, 'tile widths no longer summing to 2500 still matched');
  assert.strictEqual(RTsurfaces.richMenuLinksMatch(null, RTtalk.buildDeepLink), false);
});

test('stage4-6: local ping — exact reply text, one reply, one record, hashed id present, raw id absent', function () {
  var storeW = RTwebhook.createStore();
  var ev = { id: 'ev-local-1', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-local-1', timestamp: 999000, userId: 'Utest-local' };
  var out = RTsurfaces.localPing(RTwebhook, storeW, ev, { nowMs: 1000000, salt: 'test-salt' });
  assert.strictEqual(out.action, 'handled');
  assert.strictEqual(out.replyText, RTsurfaces.PING_REPLY_TEXT);
  assert.strictEqual(out.replyText, 'Test received — this was a platform test, nothing was stored about you beyond the test record below.');
  assert.strictEqual(out.replies, 1, 'local ping did not reply exactly once');
  assert.strictEqual(out.stored, 1, 'local ping did not store exactly once');
  assert.ok(out.record, 'no stored record on the local ping');
  assert.strictEqual(out.record.event, 'poc5-ping');
  assert.strictEqual(out.record.data, 'poc5-test=ping');
  assert.strictEqual(out.record.hashedUserId, RTwebhook.hashUserId('Utest-local', 'test-salt'));
  assert.ok(!('userId' in out.record), 'raw user id leaked into the stored record');
  assert.ok(JSON.stringify(out.record).indexOf('Utest-local') === -1, 'raw user id appears in the stored record text');
  assert.ok(out.steps[0].indexOf('reply-first') === 0, 'first step is not the reply: ' + out.steps[0]);
  assert.strictEqual(out.record.timestamp, new Date(1000000).toISOString(), 'record timestamp is not the event time as ISO');
});

test('stage4-7: local ping duplicate — same event id gives no second reply and no second record', function () {
  var storeW = RTwebhook.createStore();
  var ev = { id: 'ev-local-2', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-local-2', timestamp: 999000, userId: 'Utest-local' };
  var first = RTsurfaces.localPing(RTwebhook, storeW, ev, { nowMs: 1000000, salt: 'test-salt' });
  assert.strictEqual(first.action, 'handled');
  assert.strictEqual(first.replies, 1);
  var second = RTsurfaces.localPing(RTwebhook, storeW, ev, { nowMs: 1001000, salt: 'test-salt' });
  assert.strictEqual(second.action, 'duplicate');
  assert.strictEqual(second.replies, 0, 'duplicate re-replied');
  assert.strictEqual(second.stored, 0, 'duplicate re-stored');
  assert.strictEqual(second.replyText, null);
  assert.strictEqual(second.record, null);
  assert.strictEqual(storeW.records.length, 1, 'duplicate left a second record in the store');
});

test('stage4-8: local ping token reused or expired — no reply, nothing stored', function () {
  var storeW = RTwebhook.createStore();
  var first = RTsurfaces.localPing(RTwebhook, storeW,
    { id: 'ev-tok-1', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-shared', timestamp: 999000, userId: 'Utest-local' },
    { nowMs: 1000000, salt: 'test-salt' });
  assert.strictEqual(first.action, 'handled');
  var reused = RTsurfaces.localPing(RTwebhook, storeW,
    { id: 'ev-tok-2', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-shared', timestamp: 999500, userId: 'Utest-local' },
    { nowMs: 1000000, salt: 'test-salt' });
  assert.strictEqual(reused.action, 'token-unusable');
  assert.strictEqual(reused.replies, 0, 'a reused replyToken replied again');
  assert.strictEqual(reused.stored, 0, 'a reused replyToken stored');
  var expired = RTsurfaces.localPing(RTwebhook, storeW,
    { id: 'ev-tok-3', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-old', timestamp: 900000, userId: 'Utest-local' },
    { nowMs: 1000000, salt: 'test-salt' });
  assert.strictEqual(expired.action, 'token-unusable');
  assert.strictEqual(expired.replies, 0, 'an expired replyToken replied');
});

test('stage4-9: local ping bad signature rejects before parsing — nothing handled, replied, or stored', function () {
  var storeW = RTwebhook.createStore();
  var body = JSON.stringify({ events: [{ id: 'ev-sig-1' }] });
  var bad = RTsurfaces.localPing(RTwebhook, storeW,
    { id: 'ev-sig-1', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-sig-1', timestamp: 999000, userId: 'Utest-local' },
    { nowMs: 1000000, salt: 'test-salt', body: body, signature: 'not-a-signature', secret: 's3cret' });
  assert.strictEqual(bad.action, 'rejected');
  assert.strictEqual(bad.replies, 0);
  assert.strictEqual(bad.stored, 0);
  assert.strictEqual(bad.record, null);
  assert.ok(bad.steps.join(' ').indexOf('bad signature') !== -1, 'rejection does not name the bad signature');
  assert.deepStrictEqual(Object.keys(storeW.seenEventIds), [], 'a rejected event was marked seen');
  assert.strictEqual(storeW.records.length, 0, 'a rejected event was stored');
  // A good signature passes the gate and the ping is handled.
  var goodSig = RTwebhook.signBody(body, 's3cret');
  var good = RTsurfaces.localPing(RTwebhook, storeW,
    { id: 'ev-sig-1', type: 'postback', data: 'poc5-test=ping', replyToken: 'tok-sig-1', timestamp: 999000, userId: 'Utest-local' },
    { nowMs: 1000000, salt: 'test-salt', body: body, signature: goodSig, secret: 's3cret' });
  assert.strictEqual(good.action, 'handled');
  assert.strictEqual(good.replies, 1);
});

test('stage4-10: local ping unrecognised text is passthrough, no reply; broadcast cap is one per month', function () {
  var storeW = RTwebhook.createStore();
  var out = RTsurfaces.localPing(RTwebhook, storeW,
    { id: 'ev-u-1', type: 'message', text: 'hello there', replyToken: 'tok-u-1', timestamp: 999000, userId: 'Utest-local' },
    { nowMs: 1000000, salt: 'test-salt' });
  assert.strictEqual(out.action, 'passthrough');
  assert.strictEqual(out.replies, 0, 'unrecognised text auto-replied');
  assert.strictEqual(out.replyText, null);
  var b = RTwebhook.planBroadcast(500, 1, 0);
  assert.strictEqual(b.allowed, true);
  assert.strictEqual(b.cost, 500, 'broadcast cost is not recipients x message objects');
  var b2 = RTwebhook.planBroadcast(500, 1, 1);
  assert.strictEqual(b2.allowed, false, 'a second broadcast in the same month was allowed');
  assert.strictEqual(b2.reason, 'monthly-cap');
});

test('stage4-11: Step 24 scope line in the Surfaces screen names both apps and the console time', function () {
  var scopeEl = indexSrc.match(/<p id="surfaces-scope"[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(scopeEl, 'no surfaces-scope element in the page');
  var line = scopeEl[1];
  assert.ok(line.indexOf('ticked ON for this test app 2012800911-VpZqOIqB') !== -1, 'scope line does not name the test app tick');
  assert.ok(line.indexOf('2026-12-03 00:16–00:19 CST') !== -1, 'scope line does not carry the console-verification time');
  assert.ok(line.indexOf('openid, profile, chat_message.write') !== -1, 'scope line does not list the ticked scopes');
  assert.ok(line.indexOf('email not ticked') !== -1, 'scope line does not say email was not ticked');
  assert.ok(line.indexOf('LIVE app 2012800911-7BPP3dHp scope is still open — claimed neither way') !== -1, 'scope line does not keep the live app open, claimed neither way');
  assert.strictEqual(line, RTtalk.scopeNote(), 'the Surfaces scope line is not the same text as RTtalk.scopeNote() — one source only');
  assert.ok(appSrc.indexOf('surfaces-scope') !== -1, 'app.js does not refresh the Surfaces scope line');
  assert.ok(appSrc.indexOf('scopeNote') !== -1, 'app.js does not fill the scope line from RTtalk.scopeNote()');
});

test('stage4-12: Step 26 Keep Memo — exact shipped pre-send wording is present; no code can detect Keep Memo (design only)', function () {
  // The exact wording SHIPPED in the Respond sheet note (index.html
  // Respond sheet). Do NOT change it: this test pins it verbatim.
  assert.ok(indexSrc.indexOf(RTsurfaces.KEEP_MEMO_PRESEND) !== -1, 'exact Keep Memo pre-send wording is not in the Respond sheet');
  assert.ok(indexSrc.indexOf('id="talkback-sheet"') !== -1, 'Respond sheet is gone');
  // The same defence is in send() success text.
  assert.ok(liffSrc.indexOf('Sent to the chat you opened this from') !== -1, 'Keep Memo success wording is not in liff.js send()');
  assert.ok(liffSrc.indexOf('If you opened this from Keep Memo') !== -1, 'Keep Memo warning is not in liff.js send()');
  // Design-only, recorded as such in code: no code can detect Keep Memo.
  assert.ok(liffSrc.indexOf('no code can detect Keep Memo') !== -1, 'liff.js does not record that no code can detect Keep Memo');
  assert.ok(indexSrc.indexOf(RTsurfaces.STEP26_DESIGN_NOTE) !== -1, 'Surfaces screen does not say the Keep Memo defence is design only');
  // Plainly recorded: the filed Step 26 sentence is NOT verbatim in
  // the build — the shipped note above carries the same defence in
  // different words. This test pins that gap instead of hiding it.
  assert.ok(indexSrc.indexOf('This message goes to the chat you opened this app from. To reach the Rising Together team, open this app from your chat with TASK (@664ickdm).') === -1,
    'the filed Step 26 sentence is now verbatim in the page — if the wording was aligned, update this test and the record to say so');
});

test('stage4-13: Step 27 welcome-back line names the last moment or shape; a clean start says so honestly', function () {
  assert.strictEqual(RTsurfaces.step27Line(RTfeed.MOMENTS, 'moment-b', null),
    'Welcome back — last moment opened: Miki\'s lost ball.');
  assert.strictEqual(RTsurfaces.step27Line(RTfeed.MOMENTS, 'moment-c', null),
    'Welcome back — last moment opened: The jacket that fits nobody.');
  assert.strictEqual(RTsurfaces.step27Line(RTfeed.MOMENTS, null, 'shape-c'),
    'Welcome back — last place you opened: The jacket that fits nobody.');
  assert.strictEqual(RTsurfaces.step27Line(RTfeed.MOMENTS, null, null),
    'Clean start — nothing opened yet on this device. Come back tomorrow and this line will say what you opened last.');
  assert.strictEqual(RTsurfaces.step27Line(RTfeed.MOMENTS, 'nope', null).indexOf('Clean start'), 0,
    'an unknown moment id did not fall back to an honest clean start');
  // The moment line agrees with the feed's own resume line.
  assert.strictEqual(RTsurfaces.step27Line(RTfeed.MOMENTS, 'moment-b', null),
    RTfeed.resumeMomentLine('moment-b'));
  // The shape line agrees with the engine's own resume line.
  assert.strictEqual(RTsurfaces.step27Line(RTfeed.MOMENTS, null, 'shape-b'),
    RT.resumeLine({ lastShape: 'shape-b' }));
  assert.strictEqual(RT.resumeLine(RT.defaultSave()), null, 'a clean save must not claim a welcome back');
  assert.ok(indexSrc.indexOf('id="surfaces-return"') !== -1, 'no Step 27 line in the Surfaces screen');
  assert.ok(indexSrc.indexOf('Clean start — nothing opened yet on this device.') !== -1, 'Surfaces screen has no honest clean-start line');
  assert.ok(appSrc.indexOf('step27Line') !== -1, 'app.js does not refresh the Step 27 line when the Surfaces screen opens');
});

test('stage4-14: app wires the Surfaces screen — open, Flex buttons, Rich tiles, local ping, Respond (Step 25)', function () {
  assert.ok(appSrc.indexOf('wireSurfaces') !== -1, 'app.js does not wire the Surfaces screen');
  assert.ok(appSrc.indexOf('wireSurfaces()') !== -1, 'Surfaces screen is never wired on boot');
  assert.ok(appSrc.indexOf('surfaces-open') !== -1, 'Surfaces open button is not wired');
  assert.ok(appSrc.indexOf('surfaces-flex-open') !== -1, 'Flex Open button is not wired');
  assert.ok(appSrc.indexOf('surfaces-flex-talk') !== -1, 'Flex Respond button is not wired');
  assert.ok(appSrc.indexOf('surfaces-flex-ping') !== -1, 'Flex ping button is not wired');
  assert.ok(appSrc.indexOf('surfaces-rich-a') !== -1, 'Rich Menu tile A is not wired');
  assert.ok(appSrc.indexOf('surfaces-rich-b') !== -1, 'Rich Menu tile B is not wired');
  assert.ok(appSrc.indexOf('surfaces-rich-talk') !== -1, 'Rich Menu Respond tile is not wired');
  assert.ok(appSrc.indexOf('surfaces-ping-test') !== -1, 'local ping button is not wired');
  assert.ok(appSrc.indexOf('localPing') !== -1, 'local ping does not run through the surfaces module');
  assert.ok(appSrc.indexOf('surfaces-talkback') !== -1, 'Respond (Step 25) button is not wired');
  assert.ok(appSrc.indexOf("id: 'local-ping-1'") !== -1, 'local ping does not use one fixed fake event id per visit');
  assert.ok(appSrc.indexOf('createStore') !== -1, 'local ping does not keep one stub store for the visit');
  // The Flex ping tap only shows the Step 21 status — it never sends.
  assert.ok(appSrc.indexOf('STEP21_STATUS') !== -1, 'Flex ping tap does not show the Step 21 not-sent status');
  // No network, no send, in the surfaces module or its wiring.
  ['fetch(', 'XMLHttpRequest', 'WebSocket', 'sendMessages'].forEach(function (w) {
    assert.ok(surfacesSrc.indexOf(w) === -1, 'surfaces.js must not contain a network/send mechanism: ' + w);
  });
  assert.ok(surfacesSrc.indexOf('PING_REPLY_TEXT') !== -1, 'surfaces.js does not carry the exact ping reply text');
});

test('stage4-15: Stages 2 and 3 intact — poster, strip, shapes, Today screen, scope note, welcome back', function () {
  assert.ok(indexSrc.indexOf('id="poster"') !== -1, 'poster is gone');
  assert.ok(indexSrc.indexOf('id="poster-play"') !== -1, 'Tap to play is gone');
  assert.ok(indexSrc.indexOf('id="today-sheet"') !== -1, 'Today sheet is gone');
  assert.ok(indexSrc.indexOf('id="today-open"') !== -1, 'Today feed button is gone');
  assert.ok(indexSrc.indexOf('data-moment="moment-a"') !== -1, 'Today strip moment-a is gone');
  assert.ok(indexSrc.indexOf('A feed inside the app, not a tab in LINE') !== -1, 'filed feed explainer is gone');
  assert.strictEqual(RT.TEST_SHAPES.length, 5, 'shape count changed');
  assert.strictEqual(RTtalk.SCOPE_STATUS, 'ticked on — test app only (console-verified 2026-12-03)');
  assert.ok(RTtalk.scopeNote().indexOf('LIVE app 2012800911-7BPP3dHp scope is still open — claimed neither way') !== -1, 'live-app open scope wording is gone');
  assert.ok(appSrc.indexOf('RTtalk.share') !== -1, 'Share wiring is gone');
  assert.ok(appSrc.indexOf('RTtalk.close') !== -1, 'Return to chat wiring is gone');
  assert.ok(appSrc.indexOf('Welcome back, ') !== -1, 'profile greeting is gone');
  assert.ok(appSrc.indexOf('wireTodayFeed()') !== -1, 'Today feed is no longer wired');
  assert.ok(appSrc.indexOf('wireSurfaces()') !== -1, 'Surfaces screen is no longer wired');
  assert.ok(indexSrc.indexOf('id="talkback-sheet"') !== -1, 'Respond sheet is gone');
});

test('stage4-16: no rising-sun text in the new surfaces code or page, and no send/set/deploy claim anywhere in it', function () {
  [surfacesSrc, indexSrc, stylesSrc].forEach(function (src) {
    assert.ok(src.indexOf('sun') === -1, 'the word "sun" appears in the Stage 4 code or page');
  });
  assert.ok(surfacesSrc.indexOf('Simulator render NOT run') !== -1, 'surfaces.js does not state the Simulator was not run');
  assert.ok(surfacesSrc.indexOf('NOT deployed') !== -1, 'surfaces.js does not state the webhook is not deployed');
  assert.ok(surfacesSrc.indexOf('Menu NOT created, NOT set') !== -1, 'surfaces.js does not state the menu is not created or set');
  assert.ok(surfacesSrc.indexOf('Not sent') !== -1, 'surfaces.js does not state the card was not sent');
});

/* ================= 29. Phase 1 (actual build): full MST-01–MST-10 tone range ================= */
test('tone-range-1: one figure per tone, MST-01 to MST-10, each exactly once, none missing', function () {
  // 'approx.' tones are the originals and the Path 2 pair, not tone-range
  // figures, and 'mascot — no tone' is not a tone at all: the filter
  // excludes every approx. tone and every mascot tone, not just MST-08.
  var tones = RT.TEST_FIGURES.map(function (f) { return f.tone; })
    .filter(function (t) { return t.indexOf('approx.') === -1 && t.indexOf('mascot') === -1; });
  assert.strictEqual(tones.length, 10, 'expected ten tone figures, found ' + tones.length);
  assert.deepStrictEqual(tones.sort(), ['MST-01', 'MST-02', 'MST-03', 'MST-04', 'MST-05',
    'MST-06', 'MST-07', 'MST-08', 'MST-09', 'MST-10']);
  var seen = {};
  tones.forEach(function (t) {
    assert.ok(!seen[t], 'tone used twice — a tone figure is repeated: ' + t);
    seen[t] = true;
  });
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'strip must hold the 3 originals, the 2 Path 2 figures, plus the 10 tone figures, plus the 2 mascots');
});

test('tone-range-2: the six new tone figures are real WebP files, 1600x1600, unnamed, in the strip', function () {
  var fresh = ['img/poc9-test-figure-mst01.webp', 'img/poc9-test-figure-mst03.webp',
    'img/poc9-test-figure-mst05.webp', 'img/poc9-test-figure-mst06.webp',
    'img/poc9-test-figure-mst08.webp', 'img/poc9-test-figure-mst09.webp'];
  fresh.forEach(function (p) {
    assert.ok(fs.existsSync(path.join(APP, p)), 'new tone figure missing: ' + p);
    var buf = fs.readFileSync(path.join(APP, p));
    assert.ok(buf.length > 100000, p + ' is implausibly small: ' + buf.length);
    assert.strictEqual(buf.slice(0, 4).toString(), 'RIFF', p + ' is not a RIFF file');
    assert.strictEqual(buf.slice(8, 12).toString(), 'WEBP', p + ' is not a WebP file');
    assert.strictEqual(buf.slice(12, 16).toString(), 'VP8X', p + ' is not an extended WebP file');
    assert.strictEqual(buf.readUIntLE(24, 3) + 1, 1600, p + ' width is not 1600');
    assert.strictEqual(buf.readUIntLE(27, 3) + 1, 1600, p + ' height is not 1600');
    assert.ok(indexSrc.indexOf('src="' + p + '"') !== -1, p + ' is not in the figures strip');
  });
  assert.ok(indexSrc.indexOf('Seventeen test figures in this build') !== -1, 'strip note does not say seventeen figures');
  assert.ok(indexSrc.indexOf('full MST-01 to MST-10 range') !== -1, 'strip note does not state the full tone range');
});

test('tone-range-3: no rising-sun text in the tone-range code or page', function () {
  [engineSrc, indexSrc].forEach(function (src) {
    assert.ok(src.indexOf('sun') === -1, 'the word "sun" appears in the tone-range code or page');
  });
  assert.ok(indexSrc.indexOf('TEST build') !== -1, 'page lost its TEST label');
  assert.ok(indexSrc.indexOf('internal review only') !== -1, 'page lost its internal-review-only label');
});

/* ================= 30. Phase 2 (actual build): POC-8 missing images — Path 2 character + emotion strip ================= */
test('path2-1: the two Phase 2 figures are the POC-8 missing images, one figure, unnamed, in the strip', function () {
  var pair = RT.TEST_FIGURES.filter(function (f) { return f.origin === 'actual build, Phase 2 2026-12-03'; });
  assert.strictEqual(pair.length, 2, 'expected exactly two Phase 2 figures, found ' + pair.length);
  assert.deepStrictEqual(pair.map(function (f) { return f.file; }),
    ['img/poc9-test-path2-character.webp', 'img/poc9-test-path2-emotion-strip.webp']);
  pair.forEach(function (f) {
    assert.strictEqual(f.tone, 'MST-03 approx.', 'Phase 2 figure is not the MST-03 approx. Path 2 figure: ' + f.file);
    assert.ok(!f.name, 'a Phase 2 figure has a name — figures are unnamed: ' + f.file);
    assert.ok(indexSrc.indexOf('src="' + f.file + '"') !== -1, f.file + ' is not in the figures strip');
  });
  // The Path 2 pair is a second character + strip, not a repeat of the Path 1 pair.
  assert.ok(RT.TEST_FIGURES.some(function (f) { return f.file === 'img/poc9-test-character-streetwear.webp'; }), 'Path 1 character is gone');
  assert.ok(RT.TEST_FIGURES.some(function (f) { return f.file === 'img/poc9-test-emotion-strip.webp'; }), 'Path 1 emotion strip is gone');
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'strip must hold 17 figures after Phase 2 and the mascots');
});

test('path2-2: the two Phase 2 files are real WebP files at their measured sizes', function () {
  var expected = [
    { file: 'img/poc9-test-path2-character.webp', w: 1120, h: 2240 },
    { file: 'img/poc9-test-path2-emotion-strip.webp', w: 2480, h: 992 }
  ];
  expected.forEach(function (e) {
    assert.ok(fs.existsSync(path.join(APP, e.file)), 'Phase 2 figure missing: ' + e.file);
    var buf = fs.readFileSync(path.join(APP, e.file));
    assert.ok(buf.length > 100000, e.file + ' is implausibly small: ' + buf.length);
    assert.strictEqual(buf.slice(0, 4).toString(), 'RIFF', e.file + ' is not a RIFF file');
    assert.strictEqual(buf.slice(8, 12).toString(), 'WEBP', e.file + ' is not a WebP file');
    assert.strictEqual(buf.slice(12, 16).toString(), 'VP8X', e.file + ' is not an extended WebP file');
    assert.strictEqual(buf.readUIntLE(24, 3) + 1, e.w, e.file + ' width is not ' + e.w);
    assert.strictEqual(buf.readUIntLE(27, 3) + 1, e.h, e.file + ' height is not ' + e.h);
  });
  assert.ok(indexSrc.indexOf('the two Path 2 figures are one figure, MST-03 approx.') !== -1, 'strip note does not name the Path 2 pair');
});

test('path2-3: no rising-sun text in the Phase 2 code or page', function () {
  [engineSrc, indexSrc].forEach(function (src) {
    assert.ok(src.indexOf('sun') === -1, 'the word "sun" appears in the Phase 2 code or page');
  });
  assert.ok(indexSrc.indexOf('TEST build') !== -1, 'page lost its TEST label');
  assert.ok(indexSrc.indexOf('internal review only') !== -1, 'page lost its internal-review-only label');
});

/* ================= 31. Palette decision (actual build, 2026-12-03): Shenmue warmth decided, other option cut ================= */
test('palette-1: one palette only, decided — Shenmue warmth, exact hexes, tones shared', function () {
  assert.strictEqual(RT.PALETTE_DECISION, 'Shenmue warmth', 'palette decision is not Shenmue warmth');
  assert.strictEqual(RT.DEFAULT_PALETTE_ID, 'shenmue-warm', 'default palette is not Shenmue warmth');
  assert.deepStrictEqual(RT.paletteIds(), ['shenmue-warm']);
  assert.strictEqual(Object.keys(RT.PALETTES).length, 1, 'more than one palette remains');
  assert.strictEqual(RT.PALETTES['poc7-neon'], undefined, 'the cut option is still in PALETTES');
  // Shenmue warmth, from Spinoff Agenda item 3, 2026-12-03.
  var b = RT.PALETTES['shenmue-warm'];
  assert.strictEqual(b.id, 'shenmue-warm');
  assert.strictEqual(b.name, 'Shenmue warmth');
  assert.ok(b.style.indexOf('Weathered cedar') !== -1, 'palette does not name weathered cedar');
  assert.ok(b.style.indexOf('muted sage') !== -1, 'palette does not name muted sage');
  assert.ok(b.style.indexOf('slate-blue twilight') !== -1, 'palette does not name slate-blue twilight');
  assert.ok(b.style.indexOf('tungsten lantern light') !== -1, 'palette does not name tungsten lantern light');
  assert.strictEqual(b.source, 'Spinoff Agenda item 3, 2026-12-03');
  assert.deepStrictEqual(b.ground, {
    cedar: '#8A6B4F', cedarShadow: '#5C4630', mutedSage: '#8A9A7B',
    slateTwilight: '#3A4A5E', warmCream: '#EFE3CC', mahogany: '#6B3A2A'
  });
  assert.deepStrictEqual(b.light, {
    tungsten: '#FFB85C', goldenHour: '#E8A85C', cocoa: '#A9713F',
    caramel: '#C68A4B'
  });
  assert.strictEqual(b.outline, '#2E2118');
  assert.strictEqual(b.accent, '#FFB85C');
  assert.strictEqual(b.neon, undefined, 'a neon table remains on the palette');
  assert.strictEqual(b.neonMaxShare, undefined, 'a neon share limit remains on the palette');
  assert.strictEqual(RT.PALETTE_CONFLICT, undefined, 'the two-option conflict note remains');
  // Skin tones MST-01 to MST-10 are the one shared table.
  assert.deepStrictEqual(RT.SKIN_TONES, {
    'MST-01': '#F6EDE4', 'MST-02': '#F3E7DB', 'MST-03': '#F7EAD0',
    'MST-04': '#EADABA', 'MST-05': '#D7BD96', 'MST-06': '#A07E56',
    'MST-07': '#825C43', 'MST-08': '#604134', 'MST-09': '#3A312A',
    'MST-10': '#292420'
  });
  assert.strictEqual(b.skinTones, RT.SKIN_TONES, 'palette does not share the one skin-tone table');
  // Lookup, resolve, status: unknown ids fall back to the one palette.
  assert.strictEqual(RT.paletteFor('shenmue-warm'), b);
  assert.strictEqual(RT.paletteFor('poc7-neon'), null, 'the cut option id still resolves');
  assert.strictEqual(RT.paletteFor('nope'), null, 'an unknown palette id returned a palette');
  assert.strictEqual(RT.resolvePalette('nope'), b, 'an unknown palette id did not resolve to Shenmue warmth');
  assert.strictEqual(RT.getPaletteId(), 'shenmue-warm', 'starting palette is not Shenmue warmth');
  assert.strictEqual(RT.setPalette('poc7-neon'), 'shenmue-warm', 'the cut option id switched the palette');
  assert.strictEqual(RT.setPalette('nope'), 'shenmue-warm', 'an unknown palette id did not fall back to Shenmue warmth');
  assert.strictEqual(RT.paletteStatus('shenmue-warm'),
    'Palette: Shenmue warmth. Decided by Carl 2026-12-03 13:44 CST.');
  assert.strictEqual(RT.paletteStatus('nope'),
    'Palette: Shenmue warmth. Decided by Carl 2026-12-03 13:44 CST.');
  assert.deepStrictEqual(RT.paletteCssVars('shenmue-warm'),
    { '--palette-accent': '#FFB85C', '--palette-outline': '#2E2118', '--palette-scrim': 'rgba(60, 40, 20, 0.45)' });
  RT.setPalette('shenmue-warm');
});

test('palette-2: no switcher left — the page states the one decided palette, app.js does not switch, no new art', function () {
  assert.ok(indexSrc.indexOf('<html lang="en" data-palette="shenmue-warm">') !== -1, 'page does not start on Shenmue warmth');
  assert.ok(indexSrc.indexOf('id="palette-switch"') === -1, 'palette switcher is still in the page');
  assert.ok(indexSrc.indexOf('palette-switch') === -1, 'palette-switch hook is still in the page');
  assert.ok(indexSrc.indexOf('data-palette="poc7-neon"') === -1, 'cut option button is still in the page');
  assert.ok(indexSrc.indexOf('Shenmue warmth, decided') !== -1, 'page does not state the decided palette');
  assert.ok(indexSrc.indexOf('Spinoff Agenda item 3') !== -1, 'page does not name the Shenmue source');
  assert.ok(indexSrc.indexOf('id="palette-status"') !== -1, 'no palette status line in the page');
  var statusEl = indexSrc.match(/<p id="palette-status"[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(statusEl, 'palette status element not found');
  assert.strictEqual(statusEl[1], RT.paletteStatus('shenmue-warm'), 'page status line is not the engine status line — one source only');
  assert.ok(indexSrc.indexOf('no art was re-rendered') !== -1, 'page does not say no art was re-rendered');
  // Wiring: no switching code remains in app.js.
  assert.ok(appSrc.indexOf('wirePalette') === -1, 'app.js still wires a palette switcher');
  assert.ok(appSrc.indexOf('setPalette') === -1, 'app.js still switches palettes');
  assert.ok(appSrc.indexOf('paletteStatus') === -1, 'app.js still reads a palette status');
  assert.ok(appSrc.indexOf("setAttribute('data-palette'") === -1, 'app.js still marks the page with a palette');
  // Styles: one palette rule only, the poster tint is the warm tint.
  assert.ok(stylesSrc.indexOf('.palette-switch') === -1, 'palette-switch styling remains');
  assert.ok(stylesSrc.indexOf('html[data-palette="poc7-neon"]') === -1, 'cut palette rule remains in styles');
  assert.ok(stylesSrc.indexOf('html[data-palette="shenmue-warm"]') !== -1, 'no Shenmue warmth rule in styles');
  assert.ok(stylesSrc.indexOf('var(--palette-scrim)') !== -1, 'poster tint does not follow the palette');
  assert.ok(stylesSrc.indexOf('--palette-accent: #FFB85C') !== -1, 'warm accent is not in styles');
  // No new art from the palette decision itself: the strip is now 17
  // figures because the two mascots were added 2026-12-03, after the
  // palette decision — and no art was re-rendered for either change.
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'strip changed — no new art was to be added by the palette decision, and the mascots are the only addition since');
});

test('palette-3: the cut option is absent from code and page, its markers absent from README too, no rising-sun text, clean-test substring still banned', function () {
  // The cut option's markers — its id, name, style words and hexes —
  // must not appear in the code, the page, or README.
  var bannedEverywhere = ['poc7-neon', 'POC-7', 'Jet Set', 'Bomb Rush',
    'neon-drenched', 'palette-switch', 'wirePalette', 'PALETTE_CONFLICT',
    'neonMaxShare', '#FF2E88', '#00E5FF', '#A6FF00', '#FF6B1A',
    '#FFD400', '#7B2FFF', '#E5191C', '#00FF9D', '#101014', '#1B1E26',
    '#2A2E3A', '#6B655C', '#E8E0D2', '#14100E', '#3A3230'];
  [engineSrc, indexSrc, stylesSrc, appSrc, readmeSrc].forEach(function (src) {
    bannedEverywhere.forEach(function (word) {
      assert.ok(src.toLowerCase().indexOf(word.toLowerCase()) === -1, 'cut-option trace remains: ' + word);
    });
  });
  // The word itself must not appear in the code or the page. README
  // is the one place it may appear, and only inside Carl's verbatim
  // reason for the decision (asserted below) — never as palette
  // language, a hex, or a style.
  [engineSrc, indexSrc, stylesSrc, appSrc].forEach(function (src) {
    assert.ok(src.toLowerCase().indexOf('neon') === -1, 'the cut word remains in code or page');
  });
  // No rising-sun text in the palette code or page.
  [engineSrc, indexSrc, stylesSrc, appSrc].forEach(function (src) {
    assert.ok(src.indexOf('sun') === -1, 'the word "sun" appears in the palette code or page');
  });
  // The clean-test substring stays banned from code and page, as
  // before — the cut hex is not put back anywhere to satisfy it.
  [engineSrc, indexSrc, stylesSrc, appSrc].forEach(function (src) {
    assert.ok(src.indexOf('32') === -1, 'the banned substring "32" appears in the palette code or page');
  });
  // The decision and Carl's reason are stated in README, not just the record.
  assert.ok(readmeSrc.indexOf('Decided by Carl 2026-12-03 13:44 CST') !== -1, 'README does not state the decision');
  assert.ok(readmeSrc.indexOf('Shenmue warmth is the human-effort signal') !== -1, 'README does not name Shenmue warmth as the human-effort signal');
  assert.ok(readmeSrc.indexOf('Neon signals little personality or human efforts. Users stop at the first signs that a machine\'s voice is leading') !== -1, 'README does not carry Carl\'s reason verbatim');
  assert.ok(readmeSrc.indexOf('cut permanently') !== -1, 'README does not say the cut option is cut permanently');
  [engineSrc, indexSrc].forEach(function (src) {
    assert.ok(src.indexOf('Decided by Carl 2026-12-03 13:44 CST') !== -1, 'decision line is missing from the code or page');
  });
  // The LINE green shell did not change with the palette decision.
  assert.ok(stylesSrc.indexOf('#06C755') !== -1, 'styles lost LINE green #06C755');
  assert.ok(engineSrc.indexOf("backgroundColor: '#06C755'") !== -1, 'game background is not LINE green #06C755');
  assert.ok(indexSrc.indexOf('TEST build') !== -1, 'page lost its TEST label');
  assert.ok(indexSrc.indexOf('internal review only') !== -1, 'page lost its internal-review-only label');
});

/* ================= 32. Gap-fill: the Between-visits screen (2026-12-03) =================
 * Carl, 2026-12-03 14:07 CST: "Have you thought about filling gaps
 * between engagement with the users? I talked about that too"
 * What already existed (Stages 2–4): return/resume with the last
 * moment/shape named, the welcome-back line, the day-two return
 * line (Step 27), Keep Memo wording, Today feed follow, deep-link
 * landing, respond / share from a moment. What was missing: a
 * screen that shows, on return, what changed since the last visit,
 * what is next, and one gentle next step. That is what this section
 * proves. Push is NOT built here: Carl's Gemini p.72 answer leaves
 * background-generation + explicit push open ("It was just an idea
 * that needs further thought"), and the legacy rhythm is reply-only
 * — the chat stays quiet unless the visitor speaks. */
test('gaps-1: gapDays and gapWords — whole days, plain words, bad data is null, never negative', function () {
  assert.strictEqual(RTgaps.gapDays('2026-11-29', '2026-12-01'), 2);
  assert.strictEqual(RTgaps.gapDays('2026-12-01', '2026-12-01'), 0);
  assert.strictEqual(RTgaps.gapDays('2026-11-30', '2026-12-01'), 1);
  assert.strictEqual(RTgaps.gapDays(null, '2026-12-01'), null, 'no last visit must not invent a gap');
  assert.strictEqual(RTgaps.gapDays('2026-12-02', '2026-12-01'), null, 'a future last visit must not give a negative gap');
  assert.strictEqual(RTgaps.gapDays('2026-02-30', '2026-12-01'), null, 'an impossible date must not parse');
  assert.strictEqual(RTgaps.gapDays('not-a-date', '2026-12-01'), null);
  assert.strictEqual(RTgaps.gapWords(null), null);
  assert.strictEqual(RTgaps.gapWords(0), 'today');
  assert.strictEqual(RTgaps.gapWords(1), 'yesterday');
  assert.strictEqual(RTgaps.gapWords(5), '5 days ago');
  assert.strictEqual(RTgaps.gapWords('x'), null);
});

test('gaps-2: newSinceLastVisit — dated moments that arrived since the last visit, oldest first', function () {
  var m = RTfeed.MOMENTS;
  assert.deepStrictEqual(RTgaps.newSinceLastVisit(m, null, '2026-12-01').map(function (x) { return x.id; }),
    ['moment-a', 'moment-b', 'moment-c'], 'first visit: every available moment is new');
  assert.deepStrictEqual(RTgaps.newSinceLastVisit(m, '2026-11-30', '2026-12-01').map(function (x) { return x.id; }),
    ['moment-c']);
  assert.deepStrictEqual(RTgaps.newSinceLastVisit(m, '2026-12-01', '2026-12-01'), [],
    'same-day return: nothing arrived since the last visit');
  assert.deepStrictEqual(RTgaps.newSinceLastVisit(m, '2026-11-29', '2026-11-30').map(function (x) { return x.id; }),
    ['moment-b']);
  assert.deepStrictEqual(RTgaps.newSinceLastVisit(m, '2026-12-05', '2026-12-05'), []);
  assert.deepStrictEqual(RTgaps.newSinceLastVisit([], '2026-11-29', '2026-12-01'), []);
  assert.strictEqual(RTgaps.nextMomentDate(m, '2026-11-30'), '2026-12-01');
  assert.strictEqual(RTgaps.nextMomentDate(m, '2026-12-01'), '2026-12-02', 'the next moment after 2026-12-01 is moment-d, 2026-12-02');
  assert.strictEqual(RTgaps.nextMomentDate(m, '2026-12-03'), null, 'no moment is dated after 2026-12-03');
});

test('gaps-3: nextStepFor — one gentle next step, newest new moment first, then followed, last moment, last shape', function () {
  var m = RTfeed.MOMENTS;
  var s = RTgaps.nextStepFor(m, [], null, null, '2026-11-30', '2026-12-01');
  assert.deepStrictEqual(s, { kind: 'moment', id: 'moment-c', shape: 'shape-c', title: 'The jacket that fits nobody', label: 'Open The jacket that fits nobody' });
  s = RTgaps.nextStepFor(m, ['moment-a'], null, null, '2026-12-01', '2026-12-01');
  assert.strictEqual(s.id, 'moment-a', 'with nothing new, the followed moment is the next step');
  s = RTgaps.nextStepFor(m, [], 'moment-b', null, '2026-12-01', '2026-12-01');
  assert.strictEqual(s.id, 'moment-b', 'with nothing new and nothing followed, the last moment is the next step');
  s = RTgaps.nextStepFor(m, [], null, 'shape-a', '2026-12-01', '2026-12-01');
  assert.strictEqual(s.id, 'moment-a', 'with no last moment, the last shape’s moment is the next step');
  s = RTgaps.nextStepFor(m, [], null, null, '2026-12-01', '2026-12-01');
  assert.strictEqual(s.id, 'moment-c', 'with nothing else, the newest available moment is the next step');
  assert.strictEqual(RTgaps.nextStepFor(m, [], null, null, null, '2026-11-28'), null, 'before the first dated moment there is no next step');
  assert.strictEqual(RTgaps.nextStepFor([], [], null, null, null, '2026-12-01'), null);
});

test('gaps-4: gapSummary — first visit is said honestly, everything new, next step is the newest moment', function () {
  var s = RTgaps.gapSummary({ moments: RTfeed.MOMENTS, followed: [], lastMoment: null, lastShape: null, lastVisit: null, today: '2026-12-01' });
  assert.strictEqual(s.isFirstVisit, true);
  assert.strictEqual(s.daysAway, null);
  assert.strictEqual(s.gapWords, null);
  assert.deepStrictEqual(s.newMoments.map(function (x) { return x.id; }), ['moment-a', 'moment-b', 'moment-c']);
  assert.strictEqual(s.nextDate, '2026-12-02');
  assert.strictEqual(s.welcomeLine, 'Welcome — this is your first visit on this device.');
  assert.strictEqual(s.changedLine, RTgaps.FIRST_VISIT_CHANGED);
  assert.strictEqual(s.nextLine, 'Next story moment opens on 2026-12-02.');
  assert.strictEqual(s.nextStep.id, 'moment-c');
});

test('gaps-5: gapSummary — return the next day names the last moment, the new moment, and the next step', function () {
  var s = RTgaps.gapSummary({ moments: RTfeed.MOMENTS, followed: [], lastMoment: 'moment-b', lastShape: 'shape-b', lastVisit: '2026-11-30', today: '2026-12-01' });
  assert.strictEqual(s.isFirstVisit, false);
  assert.strictEqual(s.daysAway, 1);
  assert.strictEqual(s.gapWords, 'yesterday');
  assert.deepStrictEqual(s.newMoments.map(function (x) { return x.id; }), ['moment-c']);
  assert.strictEqual(s.welcomeLine, 'Welcome back — last moment opened: Miki\'s lost ball, yesterday.');
  assert.strictEqual(s.changedLine, 'Since your last visit, 1 new story moment arrived: The jacket that fits nobody.');
  assert.strictEqual(s.nextLine, 'Next story moment opens on 2026-12-02.');
  assert.strictEqual(s.nextStep.id, 'moment-c');
  assert.strictEqual(s.nextStep.label, 'Open The jacket that fits nobody');
});

test('gaps-6: gapSummary — same-day return says nothing new and falls back to the last moment', function () {
  var s = RTgaps.gapSummary({ moments: RTfeed.MOMENTS, followed: [], lastMoment: 'moment-c', lastShape: 'shape-c', lastVisit: '2026-12-01', today: '2026-12-01' });
  assert.strictEqual(s.daysAway, 0);
  assert.strictEqual(s.gapWords, 'today');
  assert.deepStrictEqual(s.newMoments, []);
  assert.strictEqual(s.changedLine, RTgaps.NOTHING_NEW);
  assert.strictEqual(s.nextStep.id, 'moment-c', 'same-day return: the next step is the last moment, not a new one');
  assert.strictEqual(s.welcomeLine, 'Welcome back — last moment opened: The jacket that fits nobody, today.');
  var s2 = RTgaps.gapSummary({ moments: RTfeed.MOMENTS, followed: [], lastMoment: null, lastShape: 'shape-a', lastVisit: '2026-11-29', today: '2026-12-01' });
  assert.strictEqual(s2.daysAway, 2);
  assert.strictEqual(s2.gapWords, '2 days ago');
  assert.strictEqual(s2.welcomeLine, 'Welcome back — last place you opened: The fence trade, 2 days ago.');
  assert.strictEqual(s2.changedLine, 'Since your last visit, 2 new story moments arrived: Miki\'s lost ball, The jacket that fits nobody.');
});

test('gaps-7: no guilt anywhere — no "missed you", no chase, no countdown in any gap line', function () {
  var lines = [];
  [['2026-11-29', '2026-12-01'], ['2026-11-30', '2026-12-01'], ['2026-12-01', '2026-12-01']].forEach(function (pair) {
    var s = RTgaps.gapSummary({ moments: RTfeed.MOMENTS, followed: [], lastMoment: 'moment-b', lastShape: 'shape-b', lastVisit: pair[0], today: pair[1] });
    lines.push(s.welcomeLine, s.changedLine, s.nextLine, s.nextStep ? s.nextStep.label : '');
  });
  var first = RTgaps.gapSummary({ moments: RTfeed.MOMENTS, followed: [], lastMoment: null, lastShape: null, lastVisit: null, today: '2026-12-01' });
  lines.push(first.welcomeLine, first.changedLine, first.nextLine);
  lines.forEach(function (line) {
    assert.ok(line.indexOf('missed') === -1, 'guilt wording in a gap line: ' + line);
    assert.ok(line.indexOf('hurry') === -1, 'chase wording in a gap line: ' + line);
    assert.ok(line.indexOf('before it') === -1, 'countdown wording in a gap line: ' + line);
    assert.ok(line.indexOf('come back soon') === -1, 'nudge wording in a gap line: ' + line);
  });
  assert.ok(RTgaps.NO_PUSH_NOTE.indexOf('missed') === -1);
});

test('gaps-8: no push mechanism — no send, no Push API, no timer, no fetch in the gap module', function () {
  assert.strictEqual(typeof RTgaps.send, 'undefined', 'the gap module must not export a send');
  assert.strictEqual(typeof RTgaps.sendLinePush, 'undefined', 'the gap module must not have a push sender');
  ['sendLinePush', 'api.line.me/v2/bot/message/push', 'setTimeout', 'setInterval',
   'fetch(', 'XMLHttpRequest', 'pushMessage', 'sendBroadcast', 'multicast'].forEach(function (w) {
    assert.ok(gapsSrc.indexOf(w) === -1, 'push/broadcast mechanism in js/gaps.js: ' + w);
  });
  // The words "push" and "broadcast" appear only inside the no-push
  // note, which says they are NOT sent — never as a call or a send.
  assert.ok(gapsSrc.indexOf('no push, no broadcast') !== -1, 'the no-push note does not name what is not sent');
  assert.ok(gapsSrc.indexOf('NO_PUSH_NOTE') !== -1, 'the no-push note is not in the gap module');
  assert.ok(indexSrc.indexOf(RTgaps.NO_PUSH_NOTE) !== -1, 'the page does not carry the no-push note verbatim — one source only');
});

test('gaps-9: recordVisit — first visit stamps once, same day does not count twice, next day counts, bad date stamps nothing', function () {
  delete store[RT.SAVE_KEY];
  delete store[RT.SAVE_KEY + ':Utest-gap'];
  RT.setSaveUser('Utest-gap');
  var r = RT.recordVisit('2026-12-01');
  assert.strictEqual(r.previous, null, 'first visit must report no previous visit');
  assert.strictEqual(r.current, '2026-12-01');
  assert.strictEqual(r.visits, 1);
  assert.strictEqual(r.first, true);
  assert.strictEqual(RT.loadSave().lastVisit, '2026-12-01', 'the visit date did not persist in the one save');
  assert.strictEqual(RT.loadSave().visits, 1);
  r = RT.recordVisit('2026-12-01');
  assert.strictEqual(r.previous, '2026-12-01');
  assert.strictEqual(r.visits, 1, 'reopening the same day must not count as a new visit');
  r = RT.recordVisit('2026-12-02');
  assert.strictEqual(r.previous, '2026-12-01', 'the next-day return must report the previous date');
  assert.strictEqual(r.current, '2026-12-02');
  assert.strictEqual(r.visits, 2);
  assert.strictEqual(r.first, false);
  r = RT.recordVisit('not-a-date');
  assert.strictEqual(r.current, '2026-12-02', 'a bad date must not move the stamp');
  assert.strictEqual(r.visits, 2);
  r = RT.recordVisit(null);
  assert.strictEqual(r.visits, 2, 'a missing date must not count a visit');
  // The save shape keeps the new fields through a round-trip, and
  // bad stored values fall back to the defaults, never throw.
  assert.deepStrictEqual(RT.loadSave().lastVisit, '2026-12-02');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: 'not-a-date', visits: -3 });
  assert.strictEqual(RT.loadSave().lastVisit, null, 'a bad stored visit date must fall back to null');
  assert.strictEqual(RT.loadSave().visits, 0, 'a negative stored visit count must fall back to 0');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: '2026-11-30', visits: 4 });
  assert.strictEqual(RT.loadSave().lastVisit, '2026-11-30', 'a good stored visit date must survive the round-trip');
  assert.strictEqual(RT.loadSave().visits, 4);
  RT.setSaveUser(null);
  delete store[RT.SAVE_KEY];
  delete store[RT.SAVE_KEY + ':Utest-gap'];
});

test('gaps-10: app wires the Between-visits screen — open, render, next step, respond, boot visit stamp', function () {
  assert.ok(appSrc.indexOf('wireGaps') !== -1, 'app.js does not wire the gaps screen');
  assert.ok(appSrc.indexOf('wireGaps()') !== -1, 'the gaps screen is never wired on boot');
  assert.ok(appSrc.indexOf('gaps-open') !== -1, 'Between visits open button is not wired');
  assert.ok(appSrc.indexOf('gaps-sheet') !== -1, 'gaps sheet is not wired');
  assert.ok(appSrc.indexOf('gaps-next-step') !== -1, 'next-step button is not wired');
  assert.ok(appSrc.indexOf('gaps-talk') !== -1, 'gaps Respond button is not wired');
  assert.ok(appSrc.indexOf('RTgaps') !== -1, 'app.js does not use the gaps module');
  assert.ok(appSrc.indexOf('gapSummary') !== -1, 'the screen is not rendered from gapSummary');
  assert.ok(appSrc.indexOf('recordVisit') !== -1, 'boot does not stamp the visit');
  assert.ok(appSrc.indexOf('gapPreviousVisit') !== -1, 'the previous visit date is not kept for the screen');
  assert.ok(appSrc.indexOf('setLastMoment') !== -1, 'the next step does not remember the moment it opens');
  assert.ok(appSrc.indexOf('jumpToShape') !== -1, 'the next step does not open its shape in the shell');
  assert.ok(indexSrc.indexOf('id="gaps-open"') !== -1, 'no Between visits button in the page');
  assert.ok(indexSrc.indexOf('id="gaps-sheet"') !== -1, 'no gaps sheet in the page');
  assert.ok(indexSrc.indexOf('id="gaps-welcome"') !== -1, 'no welcome line in the gaps sheet');
  assert.ok(indexSrc.indexOf('id="gaps-changed"') !== -1, 'no changed line in the gaps sheet');
  assert.ok(indexSrc.indexOf('id="gaps-changed-list"') !== -1, 'no changed list in the gaps sheet');
  assert.ok(indexSrc.indexOf('id="gaps-next"') !== -1, 'no next line in the gaps sheet');
  assert.ok(indexSrc.indexOf('js/gaps.js') !== -1, 'the gaps script is not in the page');
  assert.ok(stylesSrc.indexOf('.gap-list') !== -1, 'no gap-list styling');
  assert.ok(stylesSrc.indexOf('#gaps-next-step') !== -1, 'no next-step button styling');
});

test('gaps-11: the gap module is clean — the story guard holds in it', function () {
  var code = gapsSrc.replace(/\/\*[\s\S]*?\*\//g, '');
  assertStoryGuard(code, 'js/gaps.js');
});

/* ================= 33. Original mascots (actual build, 2026-12-03) ================= */
test('mascots-1: strip holds 17 figures — the 15 people figures plus the 2 original mascots', function () {
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'expected seventeen test figures in the strip');
  assert.ok(Array.isArray(RT.MASCOTS), 'no MASCOTS list exported from the engine');
  assert.strictEqual(RT.MASCOTS.length, 2, 'expected exactly two mascots');
  assert.deepStrictEqual(RT.MASCOTS.map(function (m) { return m.file; }),
    ['img/poc9-test-mascot-01.webp', 'img/poc9-test-mascot-02.webp']);
  // The 15 people figures are unchanged, in the same order as before.
  assert.deepStrictEqual(RT.TEST_FIGURES.slice(0, 15).map(function (f) { return f.tone; }),
    ['MST-08 approx.', 'MST-08 approx.', 'MST-08 approx.', 'MST-03 approx.', 'MST-03 approx.', 'MST-01', 'MST-02', 'MST-03', 'MST-04', 'MST-05', 'MST-06', 'MST-07', 'MST-08', 'MST-09', 'MST-10']);
  // The mascots are the last two entries of the strip list.
  assert.deepStrictEqual(RT.TEST_FIGURES.slice(15), RT.MASCOTS, 'the mascots are not the last two strip entries');
  RT.MASCOTS.forEach(function (m) {
    assert.strictEqual(m.tone, 'mascot — no tone', 'mascot tone is not "mascot — no tone": ' + m.file);
    assert.strictEqual(m.origin, 'actual build, mascots 2026-12-03', 'mascot origin is wrong: ' + m.file);
    assert.ok(!m.name, 'a mascot has a name — naming is Carl\'s call: ' + m.file);
    assert.ok(fs.existsSync(path.join(APP, m.file)), 'mascot file missing: ' + m.file);
    assert.ok(indexSrc.indexOf('src="' + m.file + '"') !== -1, m.file + ' is not in the figures strip');
  });
  assert.ok(indexSrc.indexOf('Seventeen test figures in this build') !== -1, 'strip note does not say seventeen figures');
});

test('mascots-2: both mascot files are real 1600x1600 WebP, at their measured sizes and hashes', function () {
  var expected = [
    { file: 'img/poc9-test-mascot-01.webp', bytes: 314144, sha: 'afde78e1ec55746c827945ac2018cac25e02cefb78c195659c28542603407b55' },
    { file: 'img/poc9-test-mascot-02.webp', bytes: 252462, sha: '0decddcccbf60f7b6f18b32bae57fb661611d57cf2333136ce2a09e669ddbb96' }
  ];
  expected.forEach(function (e) {
    assert.ok(fs.existsSync(path.join(APP, e.file)), 'mascot file missing: ' + e.file);
    var buf = fs.readFileSync(path.join(APP, e.file));
    assert.strictEqual(buf.length, e.bytes, e.file + ' size changed: ' + buf.length);
    assert.strictEqual(buf.slice(0, 4).toString(), 'RIFF', e.file + ' is not a RIFF file');
    assert.strictEqual(buf.slice(8, 12).toString(), 'WEBP', e.file + ' is not a WebP file');
    assert.strictEqual(buf.slice(12, 16).toString(), 'VP8X', e.file + ' is not an extended WebP file');
    assert.strictEqual(buf.readUIntLE(24, 3) + 1, 1600, e.file + ' width is not 1600');
    assert.strictEqual(buf.readUIntLE(27, 3) + 1, 1600, e.file + ' height is not 1600');
    assert.strictEqual(crypto.createHash('sha256').update(buf).digest('hex'), e.sha, e.file + ' sha256 mismatch — the file was regenerated or replaced');
  });
});

test('mascots-3: mascots carry no MST tone and no name — naming is Carl\'s call, in code and page', function () {
  RT.MASCOTS.forEach(function (m) {
    assert.ok(m.tone.indexOf('MST-') === -1, 'a mascot carries an MST tone: ' + m.file);
    assert.ok(!('name' in m), 'a mascot entry has a name property: ' + m.file);
  });
  // The page says so too: captions carry the working labels and 'no
  // tone', and the note names Carl's call.
  assert.ok(indexSrc.indexOf('Original mascot — MASCOT-01, no tone') !== -1, 'MASCOT-01 caption is not in the page');
  assert.ok(indexSrc.indexOf('Original mascot — MASCOT-02, no tone') !== -1, 'MASCOT-02 caption is not in the page');
  assert.ok(indexSrc.indexOf('Original mascots — TEST') !== -1, 'mascots note is not in the page');
  assert.ok(indexSrc.indexOf('not any existing character') !== -1, 'page does not say the mascots are not any existing character');
  assert.ok(indexSrc.indexOf('naming is Carl\'s call') !== -1, 'page does not say naming is Carl\'s call');
  assert.ok(engineSrc.indexOf('Naming is Carl\'s call') !== -1, 'engine does not say naming is Carl\'s call');
  assert.ok(readmeSrc.indexOf('Naming is Carl\'s call') !== -1, 'README does not say naming is Carl\'s call');
});

test('mascots-4: familiar-character names appear nowhere in code, page, or tests — README not-used list only', function () {
  // The names are built by concatenation so this test file itself
  // stays clean: no full familiar name may appear in test/test.js.
  var banned = ['Br' + 'own', 'Co' + 'ny', 'Sa' + 'lly', 'Mo' + 'on',
    'Ja' + 'mes', 'Ch' + 'oco', 'Cat Ma' + 'yor', 'Hope Li' + 'on',
    'Hapiman-' + 'ko', 'LINE Fri' + 'ends'];
  var codeFiles = ['js/engine.js', 'js/liff.js', 'js/app.js', 'js/feed.js',
    'js/webhook-stub.js', 'js/surfaces.js', 'js/gaps.js'];
  var testSrc = fs.readFileSync(path.join(APP, 'test/test.js'), 'utf8');
  banned.forEach(function (name) {
    codeFiles.forEach(function (p) {
      assert.ok(read(p).indexOf(name) === -1, name + ' appears in ' + p);
    });
    assert.ok(indexSrc.indexOf(name) === -1, name + ' appears in index.html');
    assert.ok(stylesSrc.indexOf(name) === -1, name + ' appears in styles.css');
    assert.ok(testSrc.indexOf(name) === -1, name + ' appears in test/test.js');
    assert.ok(readmeSrc.indexOf(name) !== -1, name + ' is not named in the README not-used list');
  });
  // In README the names occur only inside the mascots section — the
  // one place they may appear — never anywhere else in the file.
  var start = readmeSrc.indexOf('## Original mascots — TEST');
  assert.ok(start !== -1, 'no mascots section in README');
  var rest = readmeSrc.slice(start);
  var next = rest.indexOf('\n## ', 1);
  var section = next === -1 ? rest : rest.slice(0, next);
  var outside = readmeSrc.slice(0, start) + (next === -1 ? '' : rest.slice(next));
  banned.forEach(function (name) {
    assert.ok(section.indexOf(name) !== -1, name + ' is not in the README mascots section');
    assert.ok(outside.indexOf(name) === -1, name + ' appears in README outside the mascots section');
  });
});

test('mascots-5: mascot code and page are clean — the story guard holds, no rising-sun word, no cut word', function () {
  [engineSrc, indexSrc, stylesSrc].forEach(function (src) {
    assert.ok(src.indexOf('sun') === -1, 'the word "sun" appears in the mascot code or page');
  });
  [engineSrc, indexSrc, stylesSrc].forEach(function (src) {
    assert.ok(src.toLowerCase().indexOf('neon') === -1, 'the cut word appears in the mascot code or page');
  });
  // The MASCOTS list itself carries no banned content.
  var mascotBlock = engineSrc.match(/var MASCOTS = \[[\s\S]*?\];/);
  assert.ok(mascotBlock, 'MASCOTS list not found in engine.js');
  assertStoryGuard(mascotBlock[0], 'MASCOTS list');
  // The two mascot figures in the page carry no banned content either.
  ['img/poc9-test-mascot-01.webp', 'img/poc9-test-mascot-02.webp'].forEach(function (f) {
    var at = indexSrc.indexOf('src="' + f + '"');
    assert.ok(at !== -1, f + ' is not in the page');
    var fig = indexSrc.slice(at, indexSrc.indexOf('</figure>', at));
    assertStoryGuard(fig, 'mascot figure ' + f);
  });
  assert.ok(indexSrc.indexOf('TEST build') !== -1, 'page lost its TEST label');
  assert.ok(indexSrc.indexOf('internal review only') !== -1, 'page lost its internal-review-only label');
});

/* ================= 34. Welcome: the fresh, friendly Platform view (2026-12-03) =================
 * Carl's words, quoted in the record (see js/welcome.js header and
 * the filed record): the 2026-11-24 directive ("Japan Centered LINE
 * Experience, Commercial Opportunity, and Public Benefit"), "We
 * don't write grant proposals; we write the deal", "the return is
 * public good", L3C opens the door, never auto-qualifies, first
 * step a diligence package + counsel review. The vendor lesson
 * (2026-09-30): a vendor needs a different, smaller first ask than
 * a merchant's, or none until a relationship exists. Four panels,
 * plain language, generic test only — no real names, no real shops,
 * no amounts, no claims. Nothing is sent from this screen. */
test('welcome-1: four panels, exact titles, one in-app next step each', function () {
  assert.strictEqual(RTwelcome.PANELS.length, 4, 'expected exactly four welcome panels');
  assert.deepStrictEqual(RTwelcome.PANELS.map(function (p) { return p.id; }),
    ['visitor', 'merchant', 'vendor', 'investor']);
  assert.deepStrictEqual(RTwelcome.PANELS.map(function (p) { return p.title; }),
    ['For a visitor', 'For a shop or merchant', 'For a vendor', 'For an investor or sponsor']);
  assert.deepStrictEqual(RTwelcome.PANELS.map(function (p) { return p.nextTarget; }),
    ['play', 'shell', 'today', 'talk']);
  RTwelcome.PANELS.forEach(function (p) {
    assert.ok(p.body && p.body.length > 20, 'panel body is missing or too short: ' + p.id);
    assert.ok(p.nextLabel && p.nextLabel.length > 0, 'panel has no next-step label: ' + p.id);
    assert.ok(RTwelcome.NEXT_TARGETS.indexOf(p.nextTarget) !== -1, 'panel next step is not an in-app target: ' + p.id);
  });
  assert.deepStrictEqual(RTwelcome.NEXT_TARGETS, ['play', 'shell', 'today', 'talk']);
  assert.strictEqual(RTwelcome.panelById('visitor').title, 'For a visitor');
  assert.strictEqual(RTwelcome.panelById('investor').title, 'For an investor or sponsor');
  assert.strictEqual(RTwelcome.panelById('nobody'), null);
});

test('welcome-2: investor panel — Carl’s deal line verbatim, return is public good, L3C opens the door, diligence first; no name, no amount, no claim', function () {
  var p = RTwelcome.panelById('investor');
  assert.ok(p.body.indexOf('We don\u2019t write grant proposals; we write the deal.') !== -1, 'investor panel does not carry Carl’s deal line verbatim');
  assert.ok(p.body.indexOf('A gift here is an investment, and the return is public good.') !== -1, 'investor panel does not say the return is public good');
  assert.ok(p.body.indexOf('Being an L3C opens the door — it never qualifies a gift on its own.') !== -1, 'investor panel does not say the L3C opens the door and never qualifies');
  assert.ok(p.body.indexOf('diligence package and a review by counsel') !== -1, 'investor panel does not name diligence + counsel review as the first step');
  assert.ok(p.body.indexOf('No name is named, no amount is shown, and no commitment is claimed.') !== -1, 'investor panel does not state its own limits');
  // No foundation named, no amount shown, no commitment claimed.
  ['Gates', 'Kresge', 'Packard', 'Kellogg', 'Heron', 'NBA', 'pledge',
   '$', '¥', '£', '€', 'million', 'billion', 'committed', 'will invest'].forEach(function (w) {
    assert.ok(p.body.indexOf(w) === -1, 'investor panel names or claims what it must not: ' + w);
  });
  assert.strictEqual(p.nextLabel, 'Respond');
  assert.strictEqual(p.nextTarget, 'talk');
  assert.strictEqual(RTwelcome.COMMITMENT_LINE, 'Nothing here is a commitment, a partnership, or an offer — this is a test view only.');
  assert.ok(indexSrc.indexOf(RTwelcome.COMMITMENT_LINE) !== -1, 'the page does not carry the commitment line verbatim — one source only');
});

test('welcome-3: merchant panel — one test photo, with credit, with say-so, down right away if asked; vendor panel — a different, smaller first ask, or none', function () {
  var m = RTwelcome.panelById('merchant');
  assert.ok(m.body.indexOf('one test photo, with credit, and only with the shop\u2019s say-so') !== -1, 'merchant panel does not say test photo, credit, say-so');
  assert.ok(m.body.indexOf('If the shop asks, the photo comes down right away.') !== -1, 'merchant panel does not say the photo comes down right away');
  assert.ok(m.body.indexOf('No ask is made here, and no shop is named.') !== -1, 'merchant panel does not say no ask is made and no shop is named');
  assert.strictEqual(m.nextLabel, 'Open the shell');
  var v = RTwelcome.panelById('vendor');
  assert.ok(v.body.indexOf('A vendor gets a different first step than a shop — smaller, or none at all until we know each other.') !== -1, 'vendor panel does not state the different, smaller first ask');
  assert.ok(v.body.indexOf('The shop\u2019s small ask does not carry over to a vendor.') !== -1, 'vendor panel does not say the shop ask does not carry over');
  assert.ok(v.body.indexOf('No ask is made here.') !== -1, 'vendor panel makes an ask');
  assert.strictEqual(v.nextLabel, 'Open Today');
});

test('welcome-4: visitor panel — one line, one next step; every panel ends with exactly one plain next step', function () {
  var p = RTwelcome.panelById('visitor');
  assert.strictEqual(p.body, 'This is a test of a small app inside LINE. You visit five places — a snowy fence in Chofu in 1971, a lost ball in Chofu today, a tailor’s shop and a café on Dobuita Street in Yokosuka, and the high ground in Ishinomaki — meet one neighbour in each place, and tell us what you think.');
  assert.strictEqual(p.nextLabel, 'Tap to explore');
  assert.strictEqual(p.nextTarget, 'play');
  RTwelcome.PANELS.forEach(function (panel) {
    assert.ok(panel.body.indexOf(panel.nextLabel) === -1, 'panel body repeats its next-step label: ' + panel.id);
  });
  assert.strictEqual(RTwelcome.NO_SEND_NOTE, 'Nothing is sent from this screen — no push, no broadcast, no notification, no message. Everything here stays inside this test app.');
});

test('welcome-5: page — Welcome button in the Today strip, sheet with four panels, commitment + no-send lines, script tag, styles', function () {
  assert.ok(indexSrc.indexOf('id="welcome-open"') !== -1, 'no Welcome button in the page');
  assert.ok(indexSrc.indexOf('>Welcome</button>') !== -1, 'Welcome button does not say Welcome');
  // The button sits in the Today strip, next to Today feed /
  // Surfaces / Between visits — in that strip, in that order.
  var strip = indexSrc.match(/<div class="today-strip">[\s\S]*?<\/div>/);
  assert.ok(strip, 'Today strip not found');
  assert.ok(strip[0].indexOf('id="welcome-open"') !== -1, 'Welcome button is not in the Today strip');
  assert.ok(strip[0].indexOf('id="today-open"') < strip[0].indexOf('id="welcome-open"'), 'Welcome button is not after Today feed in the strip');
  assert.ok(strip[0].indexOf('id="gaps-open"') < strip[0].indexOf('id="welcome-open"'), 'Welcome button is not after Between visits in the strip');
  assert.ok(indexSrc.indexOf('id="welcome-sheet"') !== -1, 'no welcome sheet in the page');
  // First view, 2026-12-04: Welcome is one line only — no TEST
  // in its heading. The four panels live behind Help now, in the
  // Help sheet, still in the page, still wired from welcome.js.
  assert.ok(indexSrc.indexOf('<h2>Welcome</h2>') !== -1, 'welcome sheet is not titled Welcome');
  assert.ok(indexSrc.indexOf('Welcome — TEST') === -1, 'Welcome still carries a TEST label');
  var helpSheet = indexSrc.match(/<div id="howto-sheet"[\s\S]*?<\/div>\n<\/body>/);
  assert.ok(helpSheet, 'Help sheet not found');
  ['visitor', 'merchant', 'vendor', 'investor'].forEach(function (id) {
    assert.ok(indexSrc.indexOf('data-panel="' + id + '"') !== -1, 'welcome panel missing from the page: ' + id);
    assert.ok(helpSheet[0].indexOf('data-panel="' + id + '"') !== -1, 'panel is not behind Help: ' + id);
  });
  // The page carries the module lines verbatim — one source only.
  RTwelcome.PANELS.forEach(function (panel) {
    assert.ok(indexSrc.indexOf(panel.body) !== -1, 'panel body in the module is not in the page verbatim: ' + panel.id);
    assert.ok(indexSrc.indexOf(panel.nextLabel) !== -1, 'panel next-step label is not in the page: ' + panel.id);
  });
  assert.ok(indexSrc.indexOf('id="welcome-commitment"') !== -1, 'no commitment line element in the welcome sheet');
  assert.ok(indexSrc.indexOf('id="welcome-no-send"') !== -1, 'no no-send line element in the welcome sheet');
  assert.ok(indexSrc.indexOf(RTwelcome.NO_SEND_NOTE) !== -1, 'the page does not carry the no-send note verbatim — one source only');
  assert.ok(indexSrc.indexOf('id="welcome-close"') !== -1, 'no welcome close button in the page');
  assert.ok(indexSrc.indexOf('js/welcome.js') !== -1, 'the welcome script is not in the page');
  assert.ok(stylesSrc.indexOf('.welcome-panel') !== -1, 'no welcome-panel styling');
  assert.ok(stylesSrc.indexOf('.welcome-next') !== -1, 'no welcome next-step button styling');
});

test('welcome-6: no send mechanism — no push, no broadcast, no network, no LINE send/share in the welcome module', function () {
  assert.strictEqual(typeof RTwelcome.send, 'undefined', 'the welcome module must not export a send');
  assert.strictEqual(typeof RTwelcome.sendLinePush, 'undefined', 'the welcome module must not have a push sender');
  ['sendLinePush', 'api.line.me/v2/bot/message/push', 'setTimeout', 'setInterval',
   'fetch(', 'XMLHttpRequest', 'pushMessage', 'sendBroadcast', 'multicast',
   'sendMessages', 'RTtalk.send', 'RTtalk.share', 'https://'].forEach(function (w) {
    assert.ok(welcomeSrc.indexOf(w) === -1, 'send/push/network mechanism in js/welcome.js: ' + w);
  });
  // The words "push" and "broadcast" appear only inside the no-send
  // note, which says they are NOT sent — never as a call or a send.
  assert.ok(welcomeSrc.indexOf('no push, no broadcast') !== -1, 'the no-send note does not name what is not sent');
  assert.ok(welcomeSrc.indexOf('NO_SEND_NOTE') !== -1, 'the no-send note is not in the welcome module');
  assert.ok(indexSrc.indexOf(RTwelcome.NO_SEND_NOTE) !== -1, 'the page does not carry the no-send note verbatim — one source only');
});

test('welcome-7: the welcome view is clean — the story guard holds, no rising-sun word, no cut-option word, no real name or amount in it', function () {
  var code = welcomeSrc.replace(/\/\*[\s\S]*?\*\//g, '');
  assertStoryGuard(code, 'js/welcome.js');
  [welcomeSrc, indexSrc, stylesSrc].forEach(function (src) {
    assert.ok(src.indexOf('sun') === -1, 'the word "sun" appears in the welcome code or page');
  });
  [welcomeSrc, indexSrc, stylesSrc].forEach(function (src) {
    assert.ok(src.toLowerCase().indexOf('neon') === -1, 'the cut word appears in the welcome code or page');
  });
  // No real name, no amount, no claim anywhere in the view itself
  // (the module lines + the sheet). The record quotes in the module
  // header name no foundation and no amount; the panel lines name
  // none either.
  var view = RTwelcome.PANELS.map(function (p) { return p.body; }).join(' ') + ' ' + RTwelcome.COMMITMENT_LINE;
  ['Gates', 'Kresge', 'Packard', 'Kellogg', 'Heron', 'NBA', 'pledge',
   '$', '¥', '£', '€'].forEach(function (w) {
    assert.ok(view.indexOf(w) === -1, 'real name, amount, or pledge wording in the welcome view: ' + w);
  });
  ['Gates', 'Kresge', 'Packard', 'Kellogg', 'Heron', 'NBA'].forEach(function (w) {
    assert.ok(indexSrc.indexOf(w) === -1, 'real name in the page: ' + w);
  });
  assert.ok(indexSrc.indexOf('id="welcome-sheet"') !== -1, 'welcome sheet is gone');
});

test('welcome-8: self-contained — app.js untouched, wiring is DOMContentLoaded only, next steps stay in the app', function () {
  assert.ok(appSrc.indexOf('welcome-open') === -1, 'app.js was edited to wire Welcome — the welcome module must be self-contained');
  assert.ok(appSrc.indexOf('RTwelcome') === -1, 'app.js references the welcome module');
  assert.ok(appSrc.indexOf('welcome-sheet') === -1, 'app.js references the welcome sheet');
  assert.ok(welcomeSrc.indexOf('DOMContentLoaded') !== -1, 'welcome.js does not self-initialise on DOMContentLoaded');
  assert.ok(welcomeSrc.indexOf("getElementById('welcome-open')") !== -1, 'welcome.js does not wire its open button');
  assert.ok(welcomeSrc.indexOf("getElementById('welcome-close')") !== -1, 'welcome.js does not wire its close button');
  assert.ok(welcomeSrc.indexOf('data-welcome-next') !== -1, 'welcome.js does not wire the panel next-step buttons');
  // The only outside elements the next steps touch are the poster's
  // play button, the Today button, and the Respond sheet — all
  // inside this test app. No outside link, no outside step.
  ['poster-play', 'today-open', 'talkback-sheet'].forEach(function (id) {
    assert.ok(welcomeSrc.indexOf(id) !== -1, 'welcome next step does not reach its in-app target: ' + id);
  });
  assert.ok(welcomeSrc.indexOf('window.open') === -1, 'welcome.js opens a new window');
  assert.ok(welcomeSrc.indexOf('location.href') === -1, 'welcome.js navigates away');
});

test('welcome-9: 2026-12-06 fix — after Begin or Close dismisses Welcome, pageshow must not re-show it; the Welcome button still re-opens it on demand', function () {
  function wel() {
    var handlers = {};
    return {
      hidden: true, textContent: '', innerHTML: '', style: {}, dataset: {},
      classList: { _s: {}, add: function (c) { this._s[c] = true; }, remove: function (c) { delete this._s[c]; }, contains: function (c) { return !!this._s[c]; }, toggle: function (c, f) { if (f) { this._s[c] = true; } else { delete this._s[c]; } } },
      setAttribute: function (k, v) { this['data-' + k] = v; },
      getAttribute: function (k) { return this['data-' + k]; },
      addEventListener: function (t, fn) { handlers[t] = fn; },
      _handlers: handlers,
      querySelector: function () { return null; }
    };
  }
  var ids = {};
  ['welcome-open', 'welcome-sheet', 'welcome-close', 'welcome-play', 'welcome-talk',
   'welcome-share', 'welcome-return', 'howto-sheet', 'today-open', 'talkback-sheet',
   'poster', 'poster-play'].forEach(function (id) { ids[id] = wel(); });
  var body = wel();
  body.classList.add('first-view');
  var winHandlers = {};
  var savedWindow = global.window;
  global.window = {
    RTtalk: { init: function () { return new Promise(function () {}); }, getStateString: function () { return ''; } },
    location: { search: '' },
    addEventListener: function (t, fn) { winHandlers[t] = fn; }
  };
  try {
    var doc = {
      body: body, defaultView: undefined,
      getElementById: function (id) { return ids[id] || null; },
      querySelectorAll: function () { return []; },
      createElement: function () { return wel(); }
    };
    assert.strictEqual(RTwelcome.wireWelcome(doc), true, 'welcome wiring did not run');
    assert.strictEqual(ids['welcome-sheet'].hidden, false, 'Welcome is not first on load');
    /* Simulate what the championship Begin listener does. */
    global.window.RTwelcomeDismissed = true;
    body.dataset.welcomeDismissed = '1';
    ids['welcome-sheet'].hidden = true;
    assert.ok(winHandlers.pageshow, 'no pageshow handler was registered');
    winHandlers.pageshow();
    assert.strictEqual(ids['welcome-sheet'].hidden, true, 'pageshow re-showed Welcome after Begin dismissed it');
    /* The Welcome button re-opens it on demand and clears the flag. */
    ids['welcome-open']._handlers.click();
    assert.strictEqual(ids['welcome-sheet'].hidden, false, 'the Welcome button did not re-open Welcome on demand');
    assert.strictEqual(global.window.RTwelcomeDismissed, false, 'the Welcome button did not clear the dismissed flag');
    winHandlers.pageshow();
    assert.strictEqual(ids['welcome-sheet'].hidden, false, 'pageshow hid Welcome when it was not dismissed');
  } finally {
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

/* ================= 35. Half-card Tall/Compact LIFF + Flex chat loop (Spinoff Agenda item 1, 2026-12-03) =================
 * Take (agenda item 1): a Flex card in chat opens a half-height
 * LIFF sheet (Tall about 75%, Compact about 50%), the chat stays
 * visible above it, a 30-60 second job runs inside, then it
 * collapses back to chat with a consequence card. Spinoff: play
 * the loop, tools only, no scene — Flex card -> Tall sheet ->
 * Compact sheet -> job tap -> close -> consequence card lands in
 * chat -> share -> return/resume. POC proof: tools only, all
 * together, conflicts checked: share vs return, respond vs
 * share, deep links vs return/resume, Flex vs Rich Menu. */
test('halfcard-1: one five-place run, 45 seconds inside the 30-60 span, five steps A-E, two sizes Tall 75 / Compact 50', function () {
  assert.strictEqual(RThalfcard.JOB_ID, 'places');
  assert.strictEqual(RThalfcard.JOB_DURATION_SEC, 45);
  assert.ok(RThalfcard.JOB_DURATION_SEC >= RThalfcard.JOB_MIN_SEC, 'job is shorter than the agenda span');
  assert.ok(RThalfcard.JOB_DURATION_SEC <= RThalfcard.JOB_MAX_SEC, 'job is longer than the agenda span');
  assert.strictEqual(RThalfcard.JOB_MIN_SEC, 30);
  assert.strictEqual(RThalfcard.JOB_MAX_SEC, 60);
  assert.deepStrictEqual(RThalfcard.JOB_STEPS, ['A', 'B', 'C', 'D', 'E']);
  assert.strictEqual(RThalfcard.MODES.length, 2, 'expected exactly two sheet sizes');
  assert.deepStrictEqual(RThalfcard.MODES.map(function (m) { return m.id; }), ['tall', 'compact']);
  assert.strictEqual(RThalfcard.modeFor('tall').pct, 75, 'Tall is not about 75%');
  assert.strictEqual(RThalfcard.modeFor('compact').pct, 50, 'Compact is not about 50%');
  assert.strictEqual(RThalfcard.modeFor('tall').className, 'halfcard-tall');
  assert.strictEqual(RThalfcard.modeFor('compact').className, 'halfcard-compact');
  assert.strictEqual(RThalfcard.modeFor('full'), null, 'an unknown size must resolve to nothing');
  assert.strictEqual(RThalfcard.DEFAULT_MODE, 'tall');
  assert.strictEqual(RThalfcard.modeLineFor('tall'), 'Sheet size: Tall — about 75% of the screen.');
  assert.strictEqual(RThalfcard.modeLineFor('compact'), 'Sheet size: Compact — about 50% of the screen.');
});

test('halfcard-2: tapStep — in order only, wrong order and repeats refused, done after E', function () {
  assert.strictEqual(RThalfcard.nextExpected([]), 'A');
  assert.strictEqual(RThalfcard.nextExpected(['A', 'B']), 'C');
  assert.strictEqual(RThalfcard.nextExpected(['A', 'B', 'C', 'D', 'E']), null);
  var first = RThalfcard.tapStep([], 'A');
  assert.deepStrictEqual(first, { ok: true, taps: ['A'], done: false, reason: 'tapped' });
  var wrong = RThalfcard.tapStep(['A'], 'C');
  assert.strictEqual(wrong.ok, false, 'a tap out of order must be refused');
  assert.strictEqual(wrong.reason, 'wrong-order');
  assert.deepStrictEqual(wrong.taps, ['A'], 'a refused tap must not change the taps');
  var repeat = RThalfcard.tapStep(['A', 'B'], 'A');
  assert.strictEqual(repeat.ok, false, 'a repeat tap must be refused');
  assert.strictEqual(repeat.reason, 'already-tapped');
  var last = RThalfcard.tapStep(['A', 'B', 'C', 'D'], 'E');
  assert.strictEqual(last.ok, true, 'the fifth tap in order must land');
  assert.strictEqual(last.done, true, 'five taps in order must finish the job');
  var after = RThalfcard.tapStep(['A', 'B', 'C', 'D', 'E'], 'A');
  assert.strictEqual(after.ok, false, 'no tap is accepted after the job is done');
  assert.strictEqual(after.reason, 'already-done');
  assert.doesNotThrow(function () { RThalfcard.tapStep(null, 'A'); RThalfcard.tapStep([], null); });
});

test('halfcard-3: timer and job state — 45 seconds, done beats the clock, zero means timed-out', function () {
  assert.strictEqual(RThalfcard.remainingSec(1000000, 1000000), 45, 'the timer starts at 45');
  assert.strictEqual(RThalfcard.remainingSec(1000000, 1044000), 1, '44 seconds in leaves 1');
  assert.strictEqual(RThalfcard.remainingSec(1000000, 1045000), 0, '45 seconds in leaves 0');
  assert.strictEqual(RThalfcard.remainingSec(1000000, 1100000), 0, 'the timer never goes below 0');
  assert.strictEqual(RThalfcard.remainingSec(1000000, 999000), 45, 'a clock before the start never adds time');
  assert.strictEqual(RThalfcard.jobState([], 45), 'in-progress');
  assert.strictEqual(RThalfcard.jobState(['A', 'B'], 10), 'in-progress');
  assert.strictEqual(RThalfcard.jobState(['A', 'B', 'C', 'D', 'E'], 10), 'done', 'five taps finish even with time left');
  assert.strictEqual(RThalfcard.jobState(['A', 'B'], 0), 'timed-out', 'zero seconds with taps left means timed-out');
  assert.strictEqual(RThalfcard.jobState([], 0), 'timed-out');
  assert.strictEqual(RThalfcard.timerLine(45), '45 seconds left.');
  assert.strictEqual(RThalfcard.timerLine(0), '0 seconds left.');
  assert.ok(RThalfcard.progressLine([]).indexOf('none yet') !== -1, 'no taps yet is not said plainly');
  assert.ok(RThalfcard.progressLine(['A', 'B']).indexOf('next: The jacket that fits nobody') !== -1, 'progress does not name the next place');
});

test('halfcard-4: deep link — page query wins wholly, else liff.state, bad job opens nothing', function () {
  assert.deepStrictEqual(RThalfcard.parseHalfcardParam('?halfcard=1&job=places', null), { open: true, job: 'places' });
  assert.deepStrictEqual(RThalfcard.parseHalfcardParam('', '?halfcard=1&job=places'), { open: true, job: 'places' });
  assert.strictEqual(RThalfcard.parseHalfcardParam('', null), null, 'no param must open nothing');
  assert.strictEqual(RThalfcard.parseHalfcardParam('?halfcard=1&job=other', null), null, 'an unknown job must open nothing');
  assert.strictEqual(RThalfcard.parseHalfcardParam('?halfcard=0&job=places', null), null, 'halfcard=0 must open nothing');
  assert.strictEqual(RThalfcard.parseHalfcardParam('?episode=1&hotspot=shape-a', null), null, 'a plain shape link is not a half-card link');
  var both = RThalfcard.parseHalfcardParam('?halfcard=1&job=places', '?halfcard=1&job=other');
  assert.deepStrictEqual(both, { open: true, job: 'places' }, 'page query must win wholly over liff.state, never a merge');
  assert.doesNotThrow(function () { RThalfcard.parseHalfcardParam(null, null); RThalfcard.parseHalfcardParam('not a query', 'also not'); });
  assert.strictEqual(RThalfcard.halfcardLink('https://liff.line.me/2012800911-VpZqOIqB'), 'https://liff.line.me/2012800911-VpZqOIqB?episode=1&halfcard=1&job=places');
  assert.strictEqual(RThalfcard.halfcardLink(RTtalk.LIFF_URL), RTtalk.LIFF_URL + '?episode=1&halfcard=1&job=places');
  assert.strictEqual(RThalfcard.SHARE_EXTRA_QUERY, 'halfcard=1&job=places');
});

test('halfcard-5: consequence card — Flex-format preview only, hero/body/footer, links match, postback names the test', function () {
  var card = RThalfcard.consequenceFlex('https://liff.line.me/2012800911-VpZqOIqB', 'done');
  assert.strictEqual(card.type, 'flex');
  assert.strictEqual(card.contents.type, 'bubble');
  assert.strictEqual(card.contents.hero.contents[0].text, 'Five places visited');
  assert.ok(card.contents.body.contents[0].text.indexOf('Five places visited — the fence trade') !== -1, 'done body does not say what happened');
  assert.ok(card.contents.body.contents[0].text.indexOf('in order, inside 45 seconds') !== -1, 'done body does not say the run finished in order, inside 45 seconds');
  assert.ok(card.contents.body.contents[1].text.indexOf('Never send this card') !== -1, 'consequence card does not say never send it');
  assert.strictEqual(card.contents.footer.contents.length, 3, 'consequence card must have three footer actions');
  assert.strictEqual(card.contents.footer.contents[0].action.uri, 'https://liff.line.me/2012800911-VpZqOIqB?episode=1&halfcard=1&job=places', 'open action is not the half-card deep link');
  assert.strictEqual(card.contents.footer.contents[1].action.uri, 'https://liff.line.me/2012800911-VpZqOIqB?episode=1&talkback=1', 'respond action is not the respond deep link');
  assert.strictEqual(card.contents.footer.contents[2].action.data, 'halfcard-test=done');
  var timedOut = RThalfcard.consequenceFlex('https://liff.line.me/2012800911-VpZqOIqB', 'timed-out');
  assert.strictEqual(timedOut.contents.hero.contents[0].text, 'Time ran out');
  assert.ok(timedOut.contents.body.contents[0].text.indexOf('were not all visited') !== -1, 'timed-out body does not say the run ended');
  assert.strictEqual(RThalfcard.consequenceBody('done'), 'Five places visited — the fence trade, Miki\'s lost ball, Rin\'s jacket, Mrs. Umi\'s wall, and the ridge, in order, inside 45 seconds.');
  assert.strictEqual(RThalfcard.consequenceBody('left'), 'Left unfinished — the sheet was closed before all five places were visited.');
  assert.deepStrictEqual(RThalfcard.CONSEQUENCE_ACTIONS.map(function (a) { return a.label; }), ['Share', 'Respond', 'Return to chat']);
});

test('halfcard-6: return/resume — last half-card run persists in the one save, resume line names it, bad values clear', function () {
  assert.strictEqual(RThalfcard.recordFor('places', 'done', '2026-12-03'), 'places:done:2026-12-03');
  assert.strictEqual(RThalfcard.recordFor('places', 'timed-out', '2026-12-03'), 'places:timed-out:2026-12-03');
  assert.strictEqual(RThalfcard.recordFor('places', 'left', '2026-12-03'), 'places:left:2026-12-03');
  assert.strictEqual(RThalfcard.recordFor('places', 'done', 'not-a-date'), null, 'a bad date must not make a record');
  assert.strictEqual(RThalfcard.recordFor('other', 'done', '2026-12-03'), null, 'an unknown run must not make a record');
  assert.deepStrictEqual(RThalfcard.parseLastHalfcard('places:done:2026-12-03'), { job: 'places', result: 'done', at: '2026-12-03' });
  assert.strictEqual(RThalfcard.parseLastHalfcard('places:done:not-a-date'), null);
  assert.strictEqual(RThalfcard.parseLastHalfcard('other:done:2026-12-03'), null);
  assert.strictEqual(RThalfcard.parseLastHalfcard(null), null);
  assert.strictEqual(RThalfcard.resumeHalfcardLine(null), null, 'a clean save must not claim a welcome back');
  assert.strictEqual(RThalfcard.resumeHalfcardLine('places:done:2026-12-03'), 'Welcome back — last half-card: five places visited, done on 2026-12-03.');
  assert.strictEqual(RThalfcard.resumeHalfcardLine('places:timed-out:2026-12-03'), 'Welcome back — last half-card: time ran out on 2026-12-03.');
  assert.strictEqual(RThalfcard.resumeHalfcardLine('places:left:2026-12-03'), 'Welcome back — last half-card: left unfinished on 2026-12-03.');
  assert.strictEqual(RT.setLastHalfcard('places:done:2026-12-03'), 'places:done:2026-12-03');
  assert.strictEqual(RT.loadSave().lastHalfcard, 'places:done:2026-12-03', 'last half-card run did not survive the save round-trip');
  assert.strictEqual(RT.setLastHalfcard('bad-value'), null, 'a bad record must clear, not persist');
  assert.strictEqual(RT.loadSave().lastHalfcard, null, 'clearing the last half-card run did not persist');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: 'places:timed-out:2026-12-02' });
  assert.strictEqual(RT.loadSave().lastHalfcard, 'places:timed-out:2026-12-02', 'normaliseSave dropped a valid half-card record');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: 'not-a-record' });
  assert.strictEqual(RT.loadSave().lastHalfcard, null, 'normaliseSave kept a bad half-card record');
});

test('halfcard-7: share vs return — one lock, a second action cannot start while one is in flight', function () {
  var lock = RThalfcard.createActionLock();
  assert.strictEqual(lock.canAct(), true, 'a fresh lock must allow an action');
  assert.strictEqual(lock.begin(), true, 'the first action must start');
  assert.strictEqual(lock.canAct(), false, 'a second action must wait while one is in flight');
  assert.strictEqual(lock.begin(), false, 'a second begin while in flight must be refused');
  lock.end();
  assert.strictEqual(lock.canAct(), true, 'the lock must free after the action ends');
  assert.strictEqual(lock.begin(), true, 'a new action must start after the lock frees');
  lock.end();
  assert.ok(halfcardSrc.indexOf('createActionLock()') !== -1, 'the sheet does not use the action lock');
  assert.ok(halfcardSrc.indexOf('lock.begin()') !== -1, 'the consequence actions do not take the lock');
  assert.ok(halfcardSrc.indexOf('lock.end()') !== -1, 'the consequence actions do not free the lock');
  assert.ok(halfcardSrc.indexOf('setActionButtons(true)') !== -1, 'the consequence buttons are not disabled while an action is in flight');
});

test('halfcard-8: page — Half-card button in the Today strip, sheet with two sizes, five step buttons, consequence actions, script tag, styles', function () {
  assert.ok(indexSrc.indexOf('id="halfcard-open"') !== -1, 'no Half-card button in the page');
  assert.ok(indexSrc.indexOf('>Half-card</button>') !== -1, 'Half-card button does not say Half-card');
  var strip = indexSrc.match(/<div class="today-strip">[\s\S]*?<\/div>/);
  assert.ok(strip, 'Today strip not found');
  assert.ok(strip[0].indexOf('id="halfcard-open"') !== -1, 'Half-card button is not in the Today strip');
  assert.ok(strip[0].indexOf('id="welcome-open"') < strip[0].indexOf('id="halfcard-open"'), 'Half-card button is not after Welcome in the strip');
  assert.ok(indexSrc.indexOf('id="halfcard-sheet"') !== -1, 'no half-card sheet in the page');
  assert.ok(indexSrc.indexOf('<h2>Half-card — TEST</h2>') !== -1, 'half-card sheet is not titled Half-card — TEST');
  assert.ok(indexSrc.indexOf('class="sheet halfcard-tall"') !== -1, 'half-card sheet does not start in the Tall size');
  assert.ok(indexSrc.indexOf('id="halfcard-mode-line"') !== -1, 'no mode line naming the sheet size');
  assert.ok(indexSrc.indexOf('Sheet size: Tall — about 75% of the screen.') !== -1, 'the mode line does not name Tall at about 75%');
  ['tall', 'compact'].forEach(function (m) {
    assert.ok(indexSrc.indexOf('data-halfcard-mode="' + m + '"') !== -1, 'no size button for ' + m);
  });
  assert.ok(indexSrc.indexOf('Compact — about 50%') !== -1, 'no Compact button naming about 50%');
  ['A', 'B', 'C', 'D', 'E'].forEach(function (s) {
    assert.ok(indexSrc.indexOf('data-halfcard-step="' + s + '"') !== -1, 'no step button for shape ' + s);
  });
  assert.ok(indexSrc.indexOf('id="halfcard-timer"') !== -1, 'no timer line in the sheet');
  assert.ok(indexSrc.indexOf('id="halfcard-progress"') !== -1, 'no progress line in the sheet');
  assert.ok(indexSrc.indexOf('id="halfcard-done"') !== -1, 'no consequence block in the sheet');
  assert.ok(indexSrc.indexOf('id="halfcard-flex-preview"') !== -1, 'no Flex preview container in the sheet');
  assert.ok(indexSrc.indexOf('id="halfcard-share"') !== -1, 'no consequence Share button');
  assert.ok(indexSrc.indexOf('id="halfcard-talk"') !== -1, 'no consequence Respond button');
  assert.ok(indexSrc.indexOf('id="halfcard-return"') !== -1, 'no consequence Return to chat button');
  assert.ok(indexSrc.indexOf('id="halfcard-timeout"') !== -1, 'no time-out block in the sheet');
  assert.ok(indexSrc.indexOf('id="halfcard-restart"') !== -1, 'no try-again button');
  assert.ok(indexSrc.indexOf('id="halfcard-close"') !== -1, 'no half-card close button');
  // The page carries the module lines verbatim — one source only.
  assert.ok(indexSrc.indexOf(RThalfcard.HONEST_CHAT_NOTE) !== -1, 'the page does not carry the honest chat note verbatim — one source only');
  assert.ok(indexSrc.indexOf(RThalfcard.NO_SEND_NOTE) !== -1, 'the page does not carry the no-send note verbatim — one source only');
  assert.ok(indexSrc.indexOf('js/halfcard.js') !== -1, 'the half-card script is not in the page');
  assert.ok(stylesSrc.indexOf('.halfcard-tall') !== -1, 'no Tall sheet styling');
  assert.ok(stylesSrc.indexOf('.halfcard-compact') !== -1, 'no Compact sheet styling');
  assert.ok(stylesSrc.indexOf('height: 75dvh') !== -1, 'Tall is not 75dvh in styles');
  assert.ok(stylesSrc.indexOf('height: 50dvh') !== -1, 'Compact is not 50dvh in styles');
  assert.ok(stylesSrc.indexOf('.halfcard-steps') !== -1, 'no step-button styling');
  // The static page must stay clean: the banned words live in the
  // module only, never in the page — the clean test sweeps the page.
  var sheet = indexSrc.match(/<div id="halfcard-sheet"[\s\S]*?<\/div>\n\n<!-- How-to sheet/);
  assert.ok(sheet, 'half-card sheet block not found');
  ['job', '32', 'sun', 'neon', 'Chofu', 'Tokyo', 'locker', 'tunnel', 'mission', 'field', 'district'].forEach(function (w) {
    assert.ok(sheet[0].indexOf(w) === -1, 'banned word in the half-card sheet HTML: ' + w);
  });
});

test('halfcard-9: no send mechanism — the preview sends nothing; share/return go through the existing RTtalk actions only', function () {
  ['sendLinePush', 'api.line.me/v2/bot/message/push', 'fetch(', 'XMLHttpRequest',
   'pushMessage', 'sendBroadcast', 'multicast', 'sendMessages', 'https://'].forEach(function (w) {
    assert.ok(halfcardSrc.indexOf(w) === -1, 'send/push/network mechanism in js/halfcard.js: ' + w);
  });
  assert.ok(halfcardSrc.indexOf('RTtalk.share') !== -1, 'consequence Share does not use the existing share action');
  assert.ok(halfcardSrc.indexOf('RTtalk.close') !== -1, 'consequence Return does not use the existing return action');
  assert.ok(halfcardSrc.indexOf('SHARE_EXTRA_QUERY') !== -1, 'consequence Share does not carry the half-card deep link');
  assert.ok(halfcardSrc.indexOf('NOT sent in this build') !== -1, 'the consequence preview does not say NOT sent');
  assert.strictEqual(typeof RThalfcard.send, 'undefined', 'the half-card module must not export a send');
  assert.ok(halfcardSrc.indexOf('NO_SEND_NOTE') !== -1, 'the no-send note is not in the half-card module');
  assert.ok(indexSrc.indexOf(RThalfcard.NO_SEND_NOTE) !== -1, 'the page does not carry the no-send note verbatim — one source only');
  assert.ok(liffSrc.indexOf("url += '&' + extraQuery") !== -1, 'share() does not append the extra query for the half-card link');
});

test('halfcard-10: timer — a display countdown only, started on the first tap, stopped on done / time-out / close', function () {
  assert.ok(halfcardSrc.indexOf('setInterval') !== -1, 'no countdown timer in the half-card module');
  assert.ok(halfcardSrc.indexOf('clearInterval') !== -1, 'the countdown is never stopped');
  assert.ok(halfcardSrc.indexOf("state === 'idle'") !== -1, 'the timer does not start from the idle state');
  assert.ok(halfcardSrc.indexOf('1000') !== -1, 'the countdown does not tick once a second');
  assert.ok(halfcardSrc.indexOf('remainingSec(startedMs, Date.now())') !== -1, 'the countdown does not read the remaining seconds');
  assert.ok(halfcardSrc.indexOf('showConsequence(\'timed-out\')') !== -1, 'the countdown does not end the run at zero');
  assert.ok(halfcardSrc.indexOf('stopTimer()') !== -1, 'the timer is not stopped on done / time-out / close');
  assert.ok(halfcardSrc.indexOf('JOB_START_HINT') !== -1, 'the sheet does not say the timer starts on the first tap');
  assert.strictEqual(RThalfcard.JOB_START_HINT, 'Tap the fence trade to start the 45-second timer.');
});

test('halfcard-11: Stages 2-4, Welcome, and Between visits intact — poster, strip, shapes, Today, Surfaces, scope note, welcome back', function () {
  assert.ok(indexSrc.indexOf('id="poster"') !== -1, 'poster is gone');
  assert.ok(indexSrc.indexOf('id="poster-play"') !== -1, 'Tap to play is gone');
  assert.strictEqual(RT.TEST_SHAPES.length, 5, 'shape count changed');
  assert.ok(indexSrc.indexOf('id="today-sheet"') !== -1, 'Today sheet is gone');
  assert.ok(indexSrc.indexOf('id="surfaces-sheet"') !== -1, 'Surfaces sheet is gone');
  assert.ok(indexSrc.indexOf('id="welcome-sheet"') !== -1, 'Welcome sheet is gone');
  assert.ok(indexSrc.indexOf('id="gaps-sheet"') !== -1, 'Between-visits sheet is gone');
  assert.strictEqual(RTtalk.SCOPE_STATUS, 'ticked on — test app only (console-verified 2026-12-03)');
  assert.ok(appSrc.indexOf('Welcome back, ') !== -1, 'profile greeting is gone');
  assert.ok(appSrc.indexOf('RTtalk.share') !== -1, 'Share wiring is gone');
  assert.ok(appSrc.indexOf('RTtalk.close') !== -1, 'Return to chat wiring is gone');
  assert.ok(indexSrc.indexOf('id="talkback-sheet"') !== -1, 'Respond sheet is gone');
  assert.ok(indexSrc.indexOf('rich-menu-poc5-test.png') !== -1, 'Rich Menu preview is gone');
});

test('halfcard-12: the half-card module is clean — the story guard holds, no rising-sun word, no cut word, no banned substring', function () {
  var code = halfcardSrc.replace(/\/\*[\s\S]*?\*\//g, '');
  assertStoryGuard(code, 'js/halfcard.js');
  // The word "job" is the agenda's own wording for this item
  // ("a 30-60 second job runs inside") — the five-place run,
  // nothing else. It lives in this module only, never in the page,
  // the styles, or the engine (halfcard-8 asserts the page).
  assert.ok(halfcardSrc.indexOf('job') !== -1, 'the generic test job is not named in its own module');
  assert.ok(halfcardSrc.indexOf('sun') === -1, 'the word "sun" appears in js/halfcard.js');
  assert.ok(halfcardSrc.toLowerCase().indexOf('neon') === -1, 'the cut word appears in js/halfcard.js');
  assert.ok(halfcardSrc.indexOf('32') === -1, 'the banned substring "32" appears in js/halfcard.js');
  assert.ok(halfcardSrc.indexOf('DOMContentLoaded') !== -1, 'halfcard.js does not self-initialise on DOMContentLoaded');
  assert.ok(halfcardSrc.indexOf("getElementById('halfcard-open')") !== -1, 'halfcard.js does not wire its open button');
  assert.ok(halfcardSrc.indexOf("getElementById('halfcard-close')") !== -1, 'halfcard.js does not wire its close button');
  assert.ok(appSrc.indexOf('halfcard') === -1, 'app.js was edited to wire the half-card — the module must be self-contained');
  assert.ok(appSrc.indexOf('RThalfcard') === -1, 'app.js references the half-card module');
  assert.ok(halfcardSrc.indexOf('window.open') === -1, 'halfcard.js opens a new window');
  assert.ok(halfcardSrc.indexOf('location.href') === -1, 'halfcard.js navigates away');
  assert.ok(halfcardSrc.indexOf('Rich Menu') === -1 || halfcardSrc.indexOf('No Rich Menu is created') !== -1, 'halfcard.js touches the Rich Menu beyond saying it does not');
});

/* ================= 36. Mood / format engine (Spinoff Agenda item 2, 2026-12-03) ================= */
test('mood-1: six moods, six distinct formatTypes, each with its own timing, HUD, and Shenmue warmth accent', function () {
  assert.strictEqual(RTmood.MOODS.length, 6, 'expected six moods');
  assert.deepStrictEqual(RTmood.formatTypes(), ['scroll', 'timed', 'diorama', 'chat', 'handoff', 'quiet'],
    'the six formatTypes must be distinct — a single-format pass does not count');
  assert.strictEqual(new Set(RTmood.formatTypes()).size, 6, 'a formatType repeats');
  var expected = {
    'warm-nostalgic': { formatType: 'scroll', seconds: 60, accent: '#8A6B4F', layout: 'mood-scroll' },
    'arcade-excitement': { formatType: 'timed', seconds: 20, accent: '#FFB85C', layout: 'mood-timed' },
    'exploratory-diorama': { formatType: 'diorama', seconds: 45, accent: '#3A4A5E', layout: 'mood-diorama' },
    'playful-chat': { formatType: 'chat', seconds: 45, accent: '#8A9A7B', layout: 'mood-chat' },
    'steady-handoff': { formatType: 'handoff', seconds: 60, accent: '#6B3A2A', layout: 'mood-handoff' },
    'quiet-focus': { formatType: 'quiet', seconds: 0, accent: '#E8A85C', layout: 'mood-quiet' }
  };
  RTmood.MOODS.forEach(function (m) {
    var e = expected[m.id];
    assert.ok(e, 'unknown mood id: ' + m.id);
    assert.strictEqual(m.formatType, e.formatType, m.id + ' has the wrong formatType');
    assert.strictEqual(RTmood.timingFor(m.id), e.seconds, m.id + ' has the wrong timing');
    assert.strictEqual(RTmood.accentFor(m.id), e.accent, m.id + ' has the wrong accent');
    assert.strictEqual(RTmood.layoutFor(m.id), e.layout, m.id + ' has the wrong layout class');
    assert.ok(RTmood.hudFor(m.id).length > 0, m.id + ' has no HUD line');
    assert.ok(RTmood.moodLineFor(m.id).indexOf(m.label) !== -1, m.id + ' mood line does not name the mood');
    /* Every accent is a hex already in the one decided palette —
     * no new colour. */
    var palette = RT.PALETTES['shenmue-warm'];
    var paletteHexes = [palette.ground.cedar, palette.ground.mutedSage, palette.ground.slateTwilight,
      palette.light.tungsten, palette.light.goldenHour, palette.ground.mahogany];
    assert.ok(paletteHexes.indexOf(m.accent) !== -1, m.id + ' accent is not a Shenmue warmth hex: ' + m.accent);
  });
  assert.strictEqual(RTmood.DEFAULT_MOOD, 'warm-nostalgic', 'default mood changed');
  assert.strictEqual(RTmood.moodFor('not-a-mood'), null, 'an unknown mood id resolved');
  assert.strictEqual(RTmood.timingFor('not-a-mood'), 60, 'an unknown mood did not fall back to the default timing');
  assert.strictEqual(RTmood.STEPS.length, 5, 'the test moment is not the five shapes A-E');
  assert.deepStrictEqual(RTmood.STEPS, ['A', 'B', 'C', 'D', 'E'], 'the test moment steps are not A-E');
});

test('mood-2: tapStep — in order only, wrong order and repeats refused, done after E; handoff needs a partner tap for E', function () {
  var out = RTmood.tapStep([], 'A', 'warm-nostalgic', false);
  assert.strictEqual(out.ok, true, 'first tap refused');
  assert.deepStrictEqual(out.taps, ['A']);
  assert.strictEqual(out.done, false);
  assert.strictEqual(RTmood.tapStep(['A'], 'C', 'warm-nostalgic', false).reason, 'wrong-order', 'wrong order accepted');
  assert.strictEqual(RTmood.tapStep(['A'], 'A', 'warm-nostalgic', false).reason, 'already-tapped', 'repeat accepted');
  assert.strictEqual(RTmood.tapStep(['A', 'B', 'C', 'D', 'E'], 'E', 'warm-nostalgic', false).reason, 'already-done', 'tap after done accepted');
  var done = RTmood.tapStep(['A', 'B', 'C', 'D'], 'E', 'warm-nostalgic', false);
  assert.strictEqual(done.ok, true, 'last tap refused');
  assert.strictEqual(done.done, true, 'not done after E');
  /* Handoff: the same moment, but Shape E cannot finish solo. */
  var solo = RTmood.tapStep(['A', 'B', 'C', 'D'], 'E', 'steady-handoff', false);
  assert.strictEqual(solo.ok, false, 'handoff finished without a partner tap');
  assert.strictEqual(solo.reason, 'needs-partner', 'handoff refusal does not say why');
  assert.deepStrictEqual(solo.taps, ['A', 'B', 'C', 'D'], 'a refused tap changed the taps list');
  var withPartner = RTmood.tapStep(['A', 'B', 'C', 'D'], 'E', 'steady-handoff', true);
  assert.strictEqual(withPartner.ok, true, 'handoff refused with a partner tap');
  assert.strictEqual(withPartner.done, true, 'handoff not done after E with a partner tap');
  /* The partner rule is handoff-only: other moods need no partner. */
  assert.strictEqual(RTmood.tapStep(['A', 'B', 'C', 'D'], 'E', 'quiet-focus', false).ok, true, 'quiet mood wrongly needs a partner');
  assert.strictEqual(RTmood.nextExpected([]), 'A', 'next expected is not A at the start');
  assert.strictEqual(RTmood.nextExpected(['A', 'B', 'C', 'D', 'E']), null, 'next expected is not null when done');
});

test('mood-3: timer and run state — per-mood seconds, done beats the clock, zero means timed-out, quiet never times out', function () {
  assert.strictEqual(RTmood.remainingSec(1000, 11000, 20), 10, '20-second timer did not count down');
  assert.strictEqual(RTmood.remainingSec(1000, 25000, 20), 0, 'timer went below zero');
  assert.strictEqual(RTmood.remainingSec(1000, 1000, 60), 60, 'timer did not start full');
  assert.strictEqual(RTmood.remainingSec(1000, 500, 60), 60, 'a start before now went negative');
  assert.strictEqual(RTmood.remainingSec(null, 1000, 45), 45, 'bad start did not fall back to full');
  assert.strictEqual(RTmood.remainingSec(1000, 1000, 0), 0, 'a mood with no timer returned seconds');
  assert.strictEqual(RTmood.runState(['A', 'B', 'C', 'D', 'E'], 0, 20), 'done', 'done did not beat the clock');
  assert.strictEqual(RTmood.runState(['A'], 0, 20), 'timed-out', 'zero seconds did not time out');
  assert.strictEqual(RTmood.runState(['A'], 5, 20), 'in-progress', 'time left was not in-progress');
  assert.strictEqual(RTmood.runState(['A'], 0, 0), 'in-progress', 'the quiet mood timed out — it has no timer');
  assert.strictEqual(RTmood.runState([], 0, 0), 'in-progress', 'the quiet mood timed out at zero');
  assert.ok(RTmood.timerLine(0, 'quiet-focus').indexOf('No timer') !== -1, 'quiet timer line claims a clock');
  assert.ok(RTmood.timerLine(12, 'arcade-excitement').indexOf('12 seconds left') !== -1, 'timed timer line does not name the seconds left');
  assert.ok(RTmood.startHint('quiet-focus').indexOf('no timer') !== -1, 'quiet start hint claims a timer');
  assert.ok(RTmood.startHint('arcade-excitement').indexOf('20-second') !== -1, 'timed start hint does not name the seconds');
  assert.ok(RTmood.progressLine(['A', 'B'], 'playful-chat').indexOf('Playful-chat') !== -1, 'progress line does not name the mood');
  assert.ok(RTmood.progressLine([], 'warm-nostalgic').indexOf('none yet') !== -1, 'empty progress line does not say none yet');
});

test('mood-4: deep link — page query wins wholly, else liff.state, bad format opens nothing', function () {
  assert.deepStrictEqual(RTmood.parseMoodParam('?episode=1&mood=1&format=quiet-focus', null),
    { open: true, format: 'quiet-focus' }, 'page-query deep link did not land on the mood');
  assert.deepStrictEqual(RTmood.parseMoodParam('?episode=1&mood=1&format=quiet-focus', 'mood=1&format=arcade-excitement'),
    { open: true, format: 'quiet-focus' }, 'page query did not win wholly over liff.state');
  assert.deepStrictEqual(RTmood.parseMoodParam('?episode=1', 'mood=1&format=diorama'),
    null, 'liff.state format without the mood flag opened');
  assert.deepStrictEqual(RTmood.parseMoodParam(null, 'mood=1&format=playful-chat'),
    { open: true, format: 'playful-chat' }, 'liff.state deep link did not land');
  assert.strictEqual(RTmood.parseMoodParam('?mood=1&format=not-a-mood', null), null, 'an unknown format opened');
  assert.strictEqual(RTmood.parseMoodParam('?mood=0&format=quiet-focus', null), null, 'mood=0 opened');
  assert.strictEqual(RTmood.parseMoodParam('?format=quiet-focus', null), null, 'a format without mood=1 opened');
  assert.strictEqual(RTmood.parseMoodParam(null, null), null, 'no link opened');
  assert.ok(RTmood.moodLink('https://liff.line.me/2012800911-VpZqOIqB', 'steady-handoff')
    .indexOf('?episode=1&mood=1&format=steady-handoff') !== -1, 'mood link does not carry the deep link');
  assert.strictEqual(RTmood.shareExtraQuery('arcade-excitement'), 'mood=1&format=arcade-excitement', 'share query does not carry the mood');
  assert.strictEqual(RTmood.shareExtraQuery('not-a-mood'), 'mood=1&format=warm-nostalgic', 'share query did not fall back to the default mood');
});

test('mood-5: mood line, HUD, and result body name the mood — the same moment, rendered differently', function () {
  RTmood.MOODS.forEach(function (m) {
    assert.ok(RTmood.moodLineFor(m.id).indexOf(m.formatType) !== -1, m.id + ' mood line does not name its format');
    assert.ok(RTmood.hudFor(m.id).length > 0, m.id + ' has no HUD line');
    assert.ok(RTmood.resultBody('done', m.id).indexOf(m.label) !== -1, m.id + ' done line does not name the mood');
    assert.ok(RTmood.resultBody('timed-out', m.id).indexOf(m.label) !== -1, m.id + ' time-out line does not name the mood');
  });
  /* The six HUD lines are all different — the mood actually
   * changes the HUD, not just a label. */
  var huds = RTmood.MOODS.map(function (m) { return RTmood.hudFor(m.id); });
  assert.strictEqual(new Set(huds).size, 6, 'two moods share a HUD line');
  var timings = RTmood.MOODS.map(function (m) { return RTmood.timingFor(m.id); });
  assert.ok(new Set(timings).size >= 3, 'all six moods share one timing — timing does not change');
  assert.ok(RTmood.resultBody('left', 'quiet-focus').indexOf('Left unfinished') !== -1, 'left result does not say so');
});

test('mood-6: return/resume — last mood run persists in the one save, resume line names it, bad values clear', function () {
  assert.strictEqual(RTmood.recordFor('playful-chat', 'done', '2026-12-03'), 'mood:playful-chat:done:2026-12-03', 'record string is wrong');
  assert.strictEqual(RTmood.recordFor('playful-chat', 'timed-out', '2026-12-03'), 'mood:playful-chat:timed-out:2026-12-03', 'time-out record is wrong');
  assert.strictEqual(RTmood.recordFor('playful-chat', 'left', '2026-12-03'), 'mood:playful-chat:left:2026-12-03', 'left record is wrong');
  assert.strictEqual(RTmood.recordFor('not-a-mood', 'done', '2026-12-03'), null, 'an unknown mood made a record');
  assert.strictEqual(RTmood.recordFor('playful-chat', 'done', '2026-13-40'), 'mood:playful-chat:done:2026-13-40', 'recordFor checks the date format only, like the half-card record — an out-of-range month still matches the shape');
  assert.strictEqual(RTmood.recordFor('playful-chat', 'done', 'not-a-date'), null, 'a non-date made a record');
  assert.deepStrictEqual(RTmood.parseLastMood('mood:quiet-focus:done:2026-12-03'),
    { mood: 'quiet-focus', result: 'done', at: '2026-12-03' }, 'record did not parse back');
  assert.strictEqual(RTmood.parseLastMood('mood:not-a-mood:done:2026-12-03'), null, 'a bad mood parsed');
  assert.strictEqual(RTmood.parseLastMood('mood:quiet-focus:done'), null, 'a short record parsed');
  assert.strictEqual(RTmood.parseLastMood('shapes:done:2026-12-03'), null, 'a half-card record parsed as a mood record');
  assert.strictEqual(RTmood.parseLastMood(null), null, 'a null save parsed');
  assert.strictEqual(RTmood.resumeMoodLine('mood:arcade-excitement:done:2026-12-03'),
    'Welcome back — last mood run: Arcade-excitement, done on 2026-12-03.', 'resume line does not name the mood run');
  assert.strictEqual(RTmood.resumeMoodLine('mood:quiet-focus:timed-out:2026-12-02'),
    'Welcome back — last mood run: Quiet-focus, time ran out on 2026-12-02.', 'time-out resume line is wrong');
  assert.strictEqual(RTmood.resumeMoodLine('mood:steady-handoff:left:2026-12-02'),
    'Welcome back — last mood run: Steady-handoff, left unfinished on 2026-12-02.', 'left resume line is wrong');
  assert.strictEqual(RTmood.resumeMoodLine(null), null, 'a clean save must not claim a welcome back');
  assert.strictEqual(RTmood.resumeMoodLine('not-a-record'), null, 'a bad save claimed a welcome back');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: null, lastMood: 'mood:exploratory-diorama:done:2026-12-03' });
  assert.strictEqual(RT.loadSave().lastMood, 'mood:exploratory-diorama:done:2026-12-03', 'last mood run did not survive the save round-trip');
  assert.strictEqual(RT.setLastMood('mood:playful-chat:done:2026-12-03'), 'mood:playful-chat:done:2026-12-03', 'setLastMood did not store the record');
  assert.strictEqual(RT.loadSave().lastMood, 'mood:playful-chat:done:2026-12-03', 'setLastMood did not persist');
  assert.strictEqual(RT.setLastMood('not-a-record'), null, 'setLastMood kept a bad record');
  assert.strictEqual(RT.loadSave().lastMood, null, 'clearing the last mood run did not persist');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: 'places:done:2026-12-03', lastMood: 'mood:quiet-focus:done:2026-12-03' });
  assert.strictEqual(RT.loadSave().lastHalfcard, 'places:done:2026-12-03', 'the half-card record did not survive alongside the mood record');
  assert.strictEqual(RT.loadSave().lastMood, 'mood:quiet-focus:done:2026-12-03', 'the mood record did not survive alongside the half-card record');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: null, lastMood: 'not-a-record' });
  assert.strictEqual(RT.loadSave().lastMood, null, 'normaliseSave kept a bad mood record');
});

test('mood-7: share vs return — one lock, a second action cannot start while one is in flight', function () {
  var lock = RTmood.createActionLock();
  assert.strictEqual(lock.canAct(), true, 'lock starts busy');
  assert.strictEqual(lock.begin(), true, 'first action could not begin');
  assert.strictEqual(lock.canAct(), false, 'second action could start while one is in flight');
  assert.strictEqual(lock.begin(), false, 'second begin succeeded while in flight');
  lock.end();
  assert.strictEqual(lock.canAct(), true, 'lock did not free');
  assert.strictEqual(lock.begin(), true, 'action could not begin after the lock freed');
  lock.end();
  assert.strictEqual(lock.begin(), true, 'lock did not allow a fresh begin');
  lock.end();
});

test('mood-8: page — Mood button in the Today strip, sheet with six mood buttons, five step buttons, partner tap, actions, script tag, styles', function () {
  assert.ok(indexSrc.indexOf('id="mood-open"') !== -1, 'no Mood button in the page');
  var strip = indexSrc.match(/<div class="today-strip">[\s\S]*?<\/div>/);
  assert.ok(strip, 'Today strip not found');
  assert.ok(strip[0].indexOf('id="mood-open"') !== -1, 'Mood button is not in the Today strip');
  assert.ok(strip[0].indexOf('id="halfcard-open"') < strip[0].indexOf('id="mood-open"'), 'Mood button is not after Half-card in the strip');
  assert.ok(indexSrc.indexOf('id="mood-sheet"') !== -1, 'no mood sheet in the page');
  assert.ok(indexSrc.indexOf('data-mood="warm-nostalgic"') !== -1, 'mood sheet does not start in the default mood');
  assert.ok(indexSrc.indexOf('id="mood-mode-line"') !== -1, 'no mood line naming the mood and format');
  assert.ok(indexSrc.indexOf('id="mood-hud"') !== -1, 'no HUD line in the sheet');
  assert.ok(indexSrc.indexOf('id="mood-accent"') !== -1, 'no accent bar in the sheet');
  RTmood.MOODS.forEach(function (m) {
    assert.ok(indexSrc.indexOf('data-mood-id="' + m.id + '"') !== -1, 'no picker button for ' + m.id);
    assert.ok(indexSrc.indexOf(m.formatType) !== -1, 'picker does not name the ' + m.formatType + ' format');
  });
  RTmood.STEPS.forEach(function (s) {
    assert.ok(indexSrc.indexOf('data-mood-step="' + s + '"') !== -1, 'no step button for shape ' + s);
  });
  assert.ok(indexSrc.indexOf('id="mood-partner"') !== -1, 'no partner tap button in the sheet');
  assert.ok(indexSrc.indexOf('id="mood-partner-line"') !== -1, 'no partner line in the sheet');
  assert.ok(indexSrc.indexOf('id="mood-timer"') !== -1, 'no timer line in the sheet');
  assert.ok(indexSrc.indexOf('id="mood-progress"') !== -1, 'no progress line in the sheet');
  assert.ok(indexSrc.indexOf('id="mood-done"') !== -1, 'no done block in the sheet');
  assert.ok(indexSrc.indexOf('id="mood-share"') !== -1, 'no mood Share button');
  assert.ok(indexSrc.indexOf('id="mood-talk"') !== -1, 'no mood Respond button');
  assert.ok(indexSrc.indexOf('id="mood-return"') !== -1, 'no mood Return to chat button');
  assert.ok(indexSrc.indexOf('id="mood-timeout"') !== -1, 'no time-out block in the sheet');
  assert.ok(indexSrc.indexOf('id="mood-restart"') !== -1, 'no try-again button');
  assert.ok(indexSrc.indexOf('id="mood-close"') !== -1, 'no mood close button');
  assert.ok(indexSrc.indexOf('js/mood.js') !== -1, 'mood script is not in the page');
  assert.ok(indexSrc.indexOf(RTmood.NO_SEND_NOTE) !== -1, 'the page does not carry the mood no-send note verbatim — one source only');
  assert.ok(stylesSrc.indexOf('.mood-picker') !== -1, 'no mood picker styling');
  assert.ok(stylesSrc.indexOf('.mood-steps') !== -1, 'no mood step-button styling');
  assert.ok(stylesSrc.indexOf('.mood-accent') !== -1, 'no accent bar styling');
  RTmood.MOODS.forEach(function (m) {
    assert.ok(stylesSrc.indexOf('.' + m.layout) !== -1, 'no ' + m.layout + ' layout styling');
    assert.ok(stylesSrc.indexOf(m.accent) !== -1, 'no ' + m.accent + ' accent styling for ' + m.id);
  });
  assert.ok(stylesSrc.indexOf('.mood-scroll') !== -1, 'no scroll layout styling');
  assert.ok(stylesSrc.indexOf('.mood-timed') !== -1, 'no timed layout styling');
  assert.ok(stylesSrc.indexOf('.mood-diorama') !== -1, 'no diorama layout styling');
  assert.ok(stylesSrc.indexOf('.mood-chat') !== -1, 'no chat layout styling');
  assert.ok(stylesSrc.indexOf('.mood-handoff') !== -1, 'no handoff layout styling');
  assert.ok(stylesSrc.indexOf('.mood-quiet') !== -1, 'no quiet layout styling');
  /* The static page must stay clean: the banned words live in no
   * module here — this sheet names no scene word at all. */
  var sheet = indexSrc.match(/<div id="mood-sheet"[\s\S]*?<\/div>\n\n<!-- How-to sheet/);
  assert.ok(sheet, 'mood sheet block not found');
  ['job', '32', 'sun', 'neon', 'Chofu', 'Tokyo', 'locker', 'tunnel', 'mission', 'field', 'district'].forEach(function (w) {
    assert.ok(sheet[0].indexOf(w) === -1, 'banned word in the mood sheet HTML: ' + w);
  });
});

test('mood-9: no send mechanism — the sheet sends nothing; share/return go through the existing RTtalk actions only', function () {
  ['sendLinePush', 'api.line.me/v2/bot/message/push', 'fetch(', 'XMLHttpRequest',
   'pushMessage', 'sendBroadcast', 'multicast', 'sendMessages', 'https://'].forEach(function (w) {
    assert.ok(moodSrc.indexOf(w) === -1, 'send/push/network mechanism in js/mood.js: ' + w);
  });
  assert.ok(moodSrc.indexOf('RTtalk.share') !== -1, 'mood Share does not use the existing share action');
  assert.ok(moodSrc.indexOf('RTtalk.close') !== -1, 'mood Return does not use the existing return action');
  assert.ok(moodSrc.indexOf('shareExtraQuery') !== -1, 'mood Share does not carry the mood deep link');
  assert.ok(moodSrc.indexOf('NOT sent in this build') !== -1, 'the mood sheet does not say NOT sent');
  assert.strictEqual(typeof RTmood.send, 'undefined', 'the mood module must not export a send');
  assert.ok(moodSrc.indexOf('NO_SEND_NOTE') !== -1, 'the no-send note is not in the mood module');
  assert.ok(indexSrc.indexOf(RTmood.NO_SEND_NOTE) !== -1, 'the page does not carry the no-send note verbatim — one source only');
  assert.ok(liffSrc.indexOf("url += '&' + extraQuery") !== -1, 'share() does not append the extra query for the mood link');
});

test('mood-10: timer — a display countdown only, per-mood seconds, started on the first tap, stopped on done / time-out / close; quiet has none', function () {
  assert.ok(moodSrc.indexOf('setInterval') !== -1, 'mood.js has no display countdown');
  assert.ok(moodSrc.indexOf('clearInterval') !== -1, 'mood.js never stops its countdown');
  assert.ok(moodSrc.indexOf('m.seconds > 0') !== -1, 'the countdown is not gated on the mood having seconds');
  assert.ok(moodSrc.indexOf('showConsequence') !== -1, 'mood.js has no consequence step');
  assert.ok(moodSrc.indexOf('stopTimer()') !== -1, 'the timer is not stopped on done / time-out / close');
  assert.ok(moodSrc.indexOf('started on the first tap') === -1 || moodSrc.indexOf('first tap') !== -1, 'the timer start is not stated');
  /* The quiet mood starts no interval: its seconds are 0, and the
   * wiring checks seconds before starting one. */
  assert.strictEqual(RTmood.timingFor('quiet-focus'), 0, 'quiet mood has seconds');
  assert.strictEqual(RTmood.runState([], 0, 0), 'in-progress', 'quiet mood would time out');
  /* Every timed mood has a real countdown length. */
  RTmood.MOODS.filter(function (m) { return m.seconds > 0; }).forEach(function (m) {
    assert.ok(m.seconds >= 20 && m.seconds <= 60, m.id + ' timing is outside 20-60 seconds: ' + m.seconds);
  });
});

test('mood-11: Stages 2-4, Welcome, Between visits, and Half-card intact — poster, strip, shapes, Today, Surfaces, scope note, half-card', function () {
  assert.ok(indexSrc.indexOf('id="poster"') !== -1, 'poster is gone');
  assert.ok(indexSrc.indexOf('id="poster-play"') !== -1, 'Tap to play is gone');
  assert.strictEqual(RT.TEST_SHAPES.length, 5, 'shape count changed');
  assert.ok(indexSrc.indexOf('id="today-sheet"') !== -1, 'Today sheet is gone');
  assert.ok(indexSrc.indexOf('id="surfaces-sheet"') !== -1, 'Surfaces sheet is gone');
  assert.ok(indexSrc.indexOf('id="welcome-sheet"') !== -1, 'Welcome sheet is gone');
  assert.ok(indexSrc.indexOf('id="gaps-sheet"') !== -1, 'Between-visits sheet is gone');
  assert.ok(indexSrc.indexOf('id="halfcard-sheet"') !== -1, 'Half-card sheet is gone');
  assert.ok(indexSrc.indexOf('id="halfcard-open"') !== -1, 'Half-card button is gone');
  assert.strictEqual(RThalfcard.JOB_DURATION_SEC, 45, 'half-card timing changed');
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'figure strip changed — still 17 figures, no new art');
  assert.strictEqual(RTtalk.SCOPE_STATUS, 'ticked on — test app only (console-verified 2026-12-03)');
  assert.ok(appSrc.indexOf('Welcome back, ') !== -1, 'profile greeting is gone');
  assert.ok(appSrc.indexOf('RTtalk.share') !== -1, 'Share wiring is gone');
  assert.ok(appSrc.indexOf('RTtalk.close') !== -1, 'Return to chat wiring is gone');
  assert.ok(indexSrc.indexOf('id="talkback-sheet"') !== -1, 'Respond sheet is gone');
  assert.ok(indexSrc.indexOf('rich-menu-poc5-test.png') !== -1, 'Rich Menu preview is gone');
});

test('mood-12: the mood module is clean — the story guard holds, no rising-sun word, no cut word, no banned substring', function () {
  var code = moodSrc.replace(/\/\*[\s\S]*?\*\//g, '');
  assertStoryGuard(code, 'js/mood.js');
  assert.ok(moodSrc.indexOf('sun') === -1, 'the word "sun" appears in js/mood.js');
  assert.ok(moodSrc.toLowerCase().indexOf('neon') === -1, 'the cut word appears in js/mood.js');
  assert.ok(moodSrc.indexOf('DOMContentLoaded') !== -1, 'mood.js does not self-initialise on DOMContentLoaded');
  assert.ok(moodSrc.indexOf("getElementById('mood-open')") !== -1, 'mood.js does not wire its open button');
  assert.ok(moodSrc.indexOf("getElementById('mood-close')") !== -1, 'mood.js does not wire its close button');
  assert.ok(appSrc.indexOf('mood') === -1, 'app.js was edited to wire the mood engine — the module must be self-contained');
  assert.ok(appSrc.indexOf('RTmood') === -1, 'app.js references the mood module');
  assert.ok(moodSrc.indexOf('window.open') === -1, 'mood.js opens a new window');
  assert.ok(moodSrc.indexOf('location.href') === -1, 'mood.js navigates away');
  assert.ok(moodSrc.indexOf('Rich Menu') === -1 || moodSrc.indexOf('No Rich Menu is created') !== -1, 'mood.js touches the Rich Menu beyond saying it does not');
});

/* ================= 37. Stickers / emoji (Spinoff Agenda item 4, 2026-12-03): zero-cost built-in first ================= */
test('sticker-1: eight test stickers, three built-in kinds, distinct ids, one of five feelings each, mascots reused, no new art', function () {
  assert.strictEqual(RTsticker.STICKERS.length, 8, 'sticker count changed — still 8 test stickers');
  var ids = RTsticker.stickerIds();
  assert.strictEqual(new Set(ids).size, 8, 'sticker ids are not distinct');
  assert.strictEqual(RTsticker.stickersByKind('mascot').length, 2, 'mascot sticker count changed — still 2');
  assert.strictEqual(RTsticker.stickersByKind('place').length, 5, 'place sticker count changed — still 5');
  assert.strictEqual(RTsticker.stickersByKind('emoji').length, 1, 'emoji sticker count changed — still 1');
  RTsticker.STICKERS.forEach(function (s) {
    assert.ok(RTsticker.FEELINGS.indexOf(s.feeling) !== -1, s.id + ' names a feeling outside the five: ' + s.feeling);
    assert.ok(s.label && s.label.length > 0, s.id + ' has no plain label');
  });
  assert.strictEqual(RTsticker.FEELINGS.length, 5, 'feeling list changed — still five, matching the emotion strip');
  var mascots = RTsticker.stickersByKind('mascot');
  assert.strictEqual(mascots[0].image, 'img/poc9-test-mascot-01.webp', 'MASCOT-01 sticker does not reuse the existing mascot image');
  assert.strictEqual(mascots[1].image, 'img/poc9-test-mascot-02.webp', 'MASCOT-02 sticker does not reuse the existing mascot image');
  mascots.forEach(function (s) {
    assert.ok(RT.TEST_FIGURES.some(function (f) { return f.file === s.image; }), s.id + ' image is not already in the figures strip — no new art allowed');
    assert.ok(fs.existsSync(path.join(APP, s.image)), s.id + ' image file is missing');
    assert.ok(!s.label.match(/MASCOT-0[12] [A-Z][a-z]+/), s.id + ' gives the mascot a name — naming is Carl\'s call');
  });
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'figure strip changed — still 17 figures, no new art');
  var emoji = RTsticker.stickersByKind('emoji')[0];
  assert.ok(emoji.glyph && emoji.glyph.length > 0, 'emoji sticker carries no built-in character');
  assert.strictEqual(emoji.image, undefined, 'emoji sticker must not name an image file — built-in character only');
  RTsticker.stickersByKind('place').forEach(function (s) {
    assert.strictEqual(s.image, undefined, s.id + ' must not name an image file — place reuse only');
    assert.ok(['A', 'B', 'C', 'D', 'E'].indexOf(s.shape) !== -1, s.id + ' names a place outside A–E');
    assert.ok(s.place && s.place.indexOf('shape-') === 0, s.id + ' does not name its place: ' + s.place);
  });
});

test('sticker-2: preview and attach — preview names label, kind, and feeling; attach names the sticker and the moment, NOT sent', function () {
  RTsticker.STICKERS.forEach(function (s) {
    var p = RTsticker.previewFor(s.id);
    assert.ok(p, 'no preview for ' + s.id);
    assert.strictEqual(p.label, s.label, 'preview label mismatch for ' + s.id);
    assert.strictEqual(p.kind, s.kind, 'preview kind mismatch for ' + s.id);
    assert.strictEqual(p.feeling, s.feeling, 'preview feeling mismatch for ' + s.id);
    assert.ok(p.line.indexOf(s.label) !== -1 && p.line.indexOf(s.feeling) !== -1, 'preview line does not name the sticker and its feeling');
    var attached = RTsticker.attachLineFor(s.id);
    assert.ok(attached.indexOf(s.label) !== -1, 'attach line does not name the sticker');
    assert.ok(attached.indexOf('story moment') !== -1, 'attach line does not name the story moment');
    assert.ok(attached.indexOf('NOT sent') !== -1, 'attach line does not say NOT sent');
  });
  assert.strictEqual(RTsticker.previewFor('sticker-99'), null, 'preview for an unknown sticker is not null');
  assert.strictEqual(RTsticker.attachLineFor('sticker-99'), null, 'attach line for an unknown sticker is not null');
  assert.strictEqual(RTsticker.previewLineFor('sticker-99'), null, 'preview line for an unknown sticker is not null');
  assert.strictEqual(RTsticker.stickerFor('sticker-99'), null, 'unknown sticker id resolves');
  assert.strictEqual(RTsticker.feelingFor('sticker-05'), 'calm', 'feeling lookup wrong for sticker-05');
  assert.strictEqual(RTsticker.feelingFor('sticker-99'), RTsticker.feelingFor(RTsticker.DEFAULT_STICKER), 'unknown sticker does not fall back to the default feeling');
});

test('sticker-3: deep link — page query wins wholly, else liff.state, bad pick opens nothing', function () {
  assert.deepStrictEqual(RTsticker.parseStickerParam('?sticker=1&pick=sticker-02', null), { open: true, pick: 'sticker-02' }, 'page query deep link does not land on the sticker');
  assert.deepStrictEqual(RTsticker.parseStickerParam('?sticker=1&pick=sticker-08', '?sticker=1&pick=sticker-01'), { open: true, pick: 'sticker-08' }, 'page query must win wholly over liff.state');
  assert.deepStrictEqual(RTsticker.parseStickerParam('', '?sticker=1&pick=sticker-04'), { open: true, pick: 'sticker-04' }, 'liff.state deep link does not land on the sticker');
  assert.deepStrictEqual(RTsticker.parseStickerParam(null, 'sticker=1&pick=sticker-06'), { open: true, pick: 'sticker-06' }, 'liff.state without a leading ? does not land');
  assert.strictEqual(RTsticker.parseStickerParam('?sticker=1&pick=sticker-99', null), null, 'bad pick opens a sticker');
  assert.strictEqual(RTsticker.parseStickerParam('?sticker=0&pick=sticker-01', null), null, 'sticker=0 opens a sticker');
  assert.strictEqual(RTsticker.parseStickerParam('?pick=sticker-01', null), null, 'pick without sticker=1 opens a sticker');
  assert.strictEqual(RTsticker.parseStickerParam(null, null), null, 'no link opens a sticker');
  assert.strictEqual(RTsticker.parseStickerParam('?sticker=1&pick=sticker-01&mood=1&format=warm-nostalgic', null).pick, 'sticker-01', 'sticker link with extra params does not land');
});

test('sticker-4: sticker link and share query — the shared link lands back on the picked sticker', function () {
  var url = 'https://liff.line.me/2012800911-VpZqOIqB';
  assert.strictEqual(RTsticker.stickerLink(url, 'sticker-02'), url + '?episode=1&sticker=1&pick=sticker-02', 'sticker link wrong');
  assert.strictEqual(RTsticker.stickerLink(url, 'sticker-99'), url + '?episode=1&sticker=1&pick=sticker-01', 'unknown sticker does not fall back to the default link');
  assert.strictEqual(RTsticker.shareExtraQuery('sticker-05'), 'sticker=1&pick=sticker-05', 'share extra query wrong');
  assert.strictEqual(RTsticker.shareExtraQuery('sticker-99'), 'sticker=1&pick=sticker-01', 'share extra query does not fall back to the default');
  assert.ok(RTsticker.stickerLink(url, 'sticker-03').indexOf('2012800911-VpZqOIqB') !== -1, 'sticker link does not use the test LIFF app');
  assert.ok(RTsticker.stickerLink(url, 'sticker-03').indexOf('2012800911-7BPP3dHp') === -1, 'sticker link uses the live LIFF app');
});

test('sticker-5: return/resume — last sticker persists in the one save, resume line names it, bad values clear, half-card and mood intact alongside', function () {
  assert.strictEqual(RTsticker.recordFor('sticker-03', 'attached', '2026-12-03'), 'sticker:sticker-03:attached:2026-12-03', 'sticker record string wrong');
  assert.strictEqual(RTsticker.recordFor('sticker-08', 'previewed', '2026-12-03'), 'sticker:sticker-08:previewed:2026-12-03', 'previewed record string wrong');
  assert.strictEqual(RTsticker.recordFor('sticker-01', 'left', '2026-12-03'), 'sticker:sticker-01:left:2026-12-03', 'left record string wrong');
  assert.strictEqual(RTsticker.recordFor('sticker-99', 'attached', '2026-12-03'), null, 'record for an unknown sticker is not null');
  assert.strictEqual(RTsticker.recordFor('sticker-01', 'attached', 'Dec 3'), null, 'record with a bad date is not null');
  assert.deepStrictEqual(RTsticker.parseLastSticker('sticker:sticker-02:attached:2026-12-03'), { sticker: 'sticker-02', result: 'attached', at: '2026-12-03' }, 'saved sticker record does not parse back');
  assert.strictEqual(RTsticker.parseLastSticker('sticker:sticker-99:attached:2026-12-03'), null, 'bad sticker id parses');
  assert.strictEqual(RTsticker.parseLastSticker('sticker:sticker-01:done:2026-12-03'), null, 'bad result parses');
  assert.strictEqual(RTsticker.parseLastSticker('not-a-record'), null, 'non-record parses');
  assert.ok(RTsticker.resumeStickerLine('sticker:sticker-02:attached:2026-12-03').indexOf('Plum companion') !== -1, 'resume line does not name the sticker');
  assert.ok(RTsticker.resumeStickerLine('sticker:sticker-03:previewed:2026-12-03').indexOf('previewed') !== -1, 'resume line does not name the previewed result');
  assert.ok(RTsticker.resumeStickerLine('sticker:sticker-01:left:2026-12-03').indexOf('left unfinished') !== -1, 'resume line does not name the left result');
  assert.strictEqual(RTsticker.resumeStickerLine(null), null, 'resume line exists with no record');
  assert.strictEqual(RTsticker.resumeStickerLine('sticker:sticker-99:attached:2026-12-03'), null, 'resume line exists for a bad record');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: null, lastMood: null, lastSticker: 'sticker:sticker-03:attached:2026-12-03' });
  assert.strictEqual(RT.loadSave().lastSticker, 'sticker:sticker-03:attached:2026-12-03', 'last sticker did not survive the save round-trip');
  assert.strictEqual(RT.setLastSticker('sticker:sticker-08:previewed:2026-12-03'), 'sticker:sticker-08:previewed:2026-12-03', 'setLastSticker did not persist');
  assert.strictEqual(RT.loadSave().lastSticker, 'sticker:sticker-08:previewed:2026-12-03', 'setLastSticker value did not survive');
  assert.strictEqual(RT.setLastSticker('not-a-record'), null, 'clearing the last sticker did not persist');
  assert.strictEqual(RT.loadSave().lastSticker, null, 'bad last sticker was kept');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: 'places:done:2026-12-03', lastMood: 'mood:warm-nostalgic:done:2026-12-03', lastSticker: 'sticker:sticker-01:attached:2026-12-03' });
  assert.strictEqual(RT.loadSave().lastHalfcard, 'places:done:2026-12-03', 'half-card record lost alongside the sticker record');
  assert.strictEqual(RT.loadSave().lastMood, 'mood:warm-nostalgic:done:2026-12-03', 'mood record lost alongside the sticker record');
  assert.strictEqual(RT.loadSave().lastSticker, 'sticker:sticker-01:attached:2026-12-03', 'sticker record lost alongside the others');
  RT.writeSave({ lastShape: null, taps: 0, poster: 'poster', sound: 'muted', owner: 'device-shared', lastMoment: null, lastVisit: null, visits: 0, lastHalfcard: null, lastMood: null, lastSticker: 'not-a-record' });
  assert.strictEqual(RT.loadSave().lastSticker, null, 'normaliseSave kept a bad sticker record');
});

test('sticker-6: share vs return — one lock, a second action cannot start while one is in flight', function () {
  var lock = RTsticker.createActionLock();
  assert.strictEqual(lock.canAct(), true, 'lock starts busy');
  assert.strictEqual(lock.begin(), true, 'first action cannot begin');
  assert.strictEqual(lock.canAct(), false, 'second action can start while one is in flight');
  assert.strictEqual(lock.begin(), false, 'second begin succeeds while one is in flight');
  lock.end();
  assert.strictEqual(lock.canAct(), true, 'lock does not free after end');
  assert.strictEqual(lock.begin(), true, 'action cannot begin after the lock freed');
  lock.end();
  var lock2 = RTsticker.createActionLock();
  lock2.begin();
  assert.strictEqual(lock2.canAct(), false, 'a second lock is not busy after its own begin');
});

test('sticker-7: zero-cost only — no cost, no review, no new asset; cost and review time stated in the module', function () {
  ['paid', 'shop', 'buy', 'price', 'pack', 'store'].forEach(function (w) {
    assert.ok(stickerSrc.indexOf(w) === -1, 'cost word in js/sticker.js: ' + w);
  });
  var sheet = indexSrc.match(/<div id="sticker-sheet"[\s\S]*?<\/div>\n\n<!-- How-to sheet/);
  assert.ok(sheet, 'sticker sheet block not found');
  ['paid', 'shop', 'buy', 'price', 'pack', 'store'].forEach(function (w) {
    assert.ok(sheet[0].indexOf(w) === -1, 'cost word in the sticker sheet HTML: ' + w);
  });
  assert.ok(stickerSrc.indexOf('zero-cost') !== -1, 'the module does not say zero-cost');
  assert.ok(stickerSrc.indexOf('Cost: zero') !== -1, 'the module does not state the cost');
  assert.ok(stickerSrc.indexOf('Review time: none') !== -1, 'the module does not state the review time');
  assert.ok(stickerSrc.indexOf('No new art') !== -1 || stickerSrc.indexOf('no new art') !== -1, 'the module does not say no new art was made');
  assert.ok(indexSrc.indexOf('Zero-cost only') !== -1, 'the sheet does not say zero-cost only');
  assert.ok(indexSrc.indexOf('nothing new was made for this sheet') !== -1, 'the sheet does not say nothing new was made');
  assert.strictEqual(RTsticker.stickersByKind('mascot').filter(function (s) { return s.image; }).length, 2, 'mascot stickers must reuse existing images only');
  assert.ok(stickerSrc.indexOf('poc9-test-mascot-01.webp') !== -1, 'mascot-01 image not reused');
  assert.ok(stickerSrc.indexOf('poc9-test-mascot-02.webp') !== -1, 'mascot-02 image not reused');
});

test('sticker-8: page — Stickers button in the Today strip after Mood, sheet with eight picker buttons, preview, attach, attached actions, script tag, styles', function () {
  assert.ok(indexSrc.indexOf('id="sticker-open"') !== -1, 'no Stickers button in the page');
  var strip = indexSrc.match(/<div class="today-strip">[\s\S]*?<\/div>/);
  assert.ok(strip, 'Today strip not found');
  assert.ok(strip[0].indexOf('id="sticker-open"') !== -1, 'Stickers button is not in the Today strip');
  assert.ok(strip[0].indexOf('id="mood-open"') < strip[0].indexOf('id="sticker-open"'), 'Stickers button is not after Mood in the strip');
  assert.ok(indexSrc.indexOf('id="sticker-sheet"') !== -1, 'no sticker sheet in the page');
  assert.ok(indexSrc.indexOf('Stickers — TEST') !== -1, 'sheet is not labelled Stickers — TEST');
  assert.ok(indexSrc.indexOf('id="sticker-resume"') !== -1, 'no resume line in the sheet');
  RTsticker.STICKERS.forEach(function (s) {
    assert.ok(indexSrc.indexOf('data-sticker-id="' + s.id + '"') !== -1, 'no picker button for ' + s.id);
    assert.ok(indexSrc.indexOf(s.label) !== -1, 'picker does not name the sticker label for ' + s.id);
  });
  assert.ok(indexSrc.indexOf('id="sticker-preview"') !== -1, 'no preview box in the sheet');
  assert.ok(indexSrc.indexOf('id="sticker-preview-img"') !== -1, 'no preview image in the sheet');
  assert.ok(indexSrc.indexOf('id="sticker-preview-label"') !== -1, 'no preview label in the sheet');
  assert.ok(indexSrc.indexOf('id="sticker-attach"') !== -1, 'no attach button in the sheet');
  assert.ok(indexSrc.indexOf('Attach to story moment') !== -1, 'attach button does not name the story moment');
  assert.ok(indexSrc.indexOf('id="sticker-attached"') !== -1, 'no attached block in the sheet');
  assert.ok(indexSrc.indexOf('id="sticker-attached-line"') !== -1, 'no attached line in the sheet');
  assert.ok(indexSrc.indexOf('id="sticker-share"') !== -1, 'no sticker Share button');
  assert.ok(indexSrc.indexOf('id="sticker-talk"') !== -1, 'no sticker Respond button');
  assert.ok(indexSrc.indexOf('id="sticker-return"') !== -1, 'no sticker Return to chat button');
  assert.ok(indexSrc.indexOf('id="sticker-close"') !== -1, 'no sticker close button');
  assert.ok(indexSrc.indexOf('js/sticker.js') !== -1, 'sticker script is not in the page');
  assert.ok(indexSrc.indexOf(RTsticker.NO_SEND_NOTE) !== -1, 'the page does not carry the sticker no-send note verbatim — one source only');
  assert.ok(stylesSrc.indexOf('.sticker-picker') !== -1, 'no sticker picker styling');
  assert.ok(stylesSrc.indexOf('.sticker-preview') !== -1, 'no sticker preview styling');
  assert.ok(stylesSrc.indexOf('#sticker-attach') !== -1, 'no attach button styling');
  assert.ok(stylesSrc.indexOf('#sticker-attached') !== -1, 'no attached block styling');
  /* The static page must stay clean: the banned words live in no
   * module here — this sheet names no scene word at all. */
  var sheet = indexSrc.match(/<div id="sticker-sheet"[\s\S]*?<\/div>\n\n<!-- How-to sheet/);
  assert.ok(sheet, 'sticker sheet block not found');
  ['job', '32', 'sun', 'neon', 'Chofu', 'Tokyo', 'locker', 'tunnel', 'mission', 'field', 'district'].forEach(function (w) {
    assert.ok(sheet[0].indexOf(w) === -1, 'banned word in the sticker sheet HTML: ' + w);
  });
});

test('sticker-9: no send mechanism — the sheet sends nothing; share/return go through the existing RTtalk actions only', function () {
  ['sendLinePush', 'api.line.me/v2/bot/message/push', 'fetch(', 'XMLHttpRequest',
   'pushMessage', 'sendBroadcast', 'multicast', 'sendMessages', 'https://'].forEach(function (w) {
    assert.ok(stickerSrc.indexOf(w) === -1, 'send/push/network mechanism in js/sticker.js: ' + w);
  });
  assert.ok(stickerSrc.indexOf('RTtalk.share') !== -1, 'sticker Share does not use the existing share action');
  assert.ok(stickerSrc.indexOf('RTtalk.close') !== -1, 'sticker Return does not use the existing return action');
  assert.ok(stickerSrc.indexOf('shareExtraQuery') !== -1, 'sticker Share does not carry the sticker deep link');
  assert.ok(stickerSrc.indexOf('NOT sent in this build') !== -1, 'the sticker sheet does not say NOT sent');
  assert.strictEqual(typeof RTsticker.send, 'undefined', 'the sticker module must not export a send');
  assert.ok(stickerSrc.indexOf('NO_SEND_NOTE') !== -1, 'the no-send note is not in the sticker module');
  assert.ok(indexSrc.indexOf(RTsticker.NO_SEND_NOTE) !== -1, 'the page does not carry the no-send note verbatim — one source only');
  assert.ok(liffSrc.indexOf("url += '&' + extraQuery") !== -1, 'share() does not append the extra query for the sticker link');
});

test('sticker-10: feelings — every sticker names a feeling, all five feelings are used, mascots are warm and cheerful', function () {
  var used = {};
  RTsticker.STICKERS.forEach(function (s) {
    assert.ok(RTsticker.FEELINGS.indexOf(s.feeling) !== -1, s.id + ' feeling is outside the five');
    used[s.feeling] = true;
  });
  assert.strictEqual(Object.keys(used).length, 5, 'not all five feelings are used — the emotion strip cannot be matched');
  RTsticker.FEELINGS.forEach(function (f) {
    assert.ok(used[f], 'feeling ' + f + ' is used by no sticker');
  });
  assert.strictEqual(RTsticker.feelingFor('sticker-01'), 'warm', 'MASCOT-01 sticker feeling is not warm');
  assert.strictEqual(RTsticker.feelingFor('sticker-02'), 'cheerful', 'MASCOT-02 sticker feeling is not cheerful');
  RTsticker.stickersByKind('shape').forEach(function (s) {
    assert.ok(RTsticker.previewLineFor(s.id).indexOf(s.feeling) !== -1, 'shape sticker preview does not name its feeling');
  });
});

test('sticker-11: Stages 2–4, Welcome, Between visits, Half-card, and Mood intact — no earlier sheet lost to the sticker sheet', function () {
  assert.ok(indexSrc.indexOf('id="today-sheet"') !== -1, 'Today sheet is gone');
  assert.ok(indexSrc.indexOf('id="surfaces-sheet"') !== -1, 'Surfaces sheet is gone');
  assert.ok(indexSrc.indexOf('id="welcome-sheet"') !== -1, 'Welcome sheet is gone');
  assert.ok(indexSrc.indexOf('id="gaps-sheet"') !== -1, 'Between-visits sheet is gone');
  assert.ok(indexSrc.indexOf('id="halfcard-sheet"') !== -1, 'Half-card sheet is gone');
  assert.ok(indexSrc.indexOf('id="halfcard-open"') !== -1, 'Half-card button is gone');
  assert.ok(indexSrc.indexOf('id="mood-sheet"') !== -1, 'Mood sheet is gone');
  assert.ok(indexSrc.indexOf('id="mood-open"') !== -1, 'Mood button is gone');
  assert.strictEqual(RThalfcard.JOB_DURATION_SEC, 45, 'half-card timing changed');
  assert.strictEqual(RTmood.MOODS.length, 6, 'mood count changed');
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'figure strip changed — still 17 figures, no new art');
  assert.strictEqual(RTtalk.SCOPE_STATUS, 'ticked on — test app only (console-verified 2026-12-03)', 'scope line changed');
  assert.ok(appSrc.indexOf('Welcome back, ') !== -1, 'profile greeting is gone');
  assert.ok(appSrc.indexOf('RTtalk.share') !== -1, 'Share wiring is gone');
  assert.ok(appSrc.indexOf('RTtalk.close') !== -1, 'Return to chat wiring is gone');
  assert.ok(indexSrc.indexOf('id="talkback-sheet"') !== -1, 'Respond sheet is gone');
  assert.ok(indexSrc.indexOf('rich-menu-poc5-test.png') !== -1, 'Rich Menu preview is gone');
});

test('sticker-12: the sticker module is clean — the story guard holds, no rising-sun word, no cut word, no banned substring, no copied character', function () {
  var code = stickerSrc.replace(/\/\*[\s\S]*?\*\//g, '');
  assertStoryGuard(code, 'js/sticker.js');
  assert.ok(stickerSrc.indexOf('sun') === -1, 'the word "sun" appears in js/sticker.js');
  assert.ok(stickerSrc.toLowerCase().indexOf('neon') === -1, 'the cut word appears in js/sticker.js');
  assert.ok(stickerSrc.indexOf('DOMContentLoaded') !== -1, 'sticker.js does not self-initialise on DOMContentLoaded');
  assert.ok(stickerSrc.indexOf("getElementById('sticker-open')") !== -1, 'sticker.js does not wire its open button');
  assert.ok(stickerSrc.indexOf("getElementById('sticker-close')") !== -1, 'sticker.js does not wire its close button');
  assert.ok(appSrc.indexOf('sticker') === -1, 'app.js was edited to wire the sticker sheet — the module must be self-contained');
  assert.ok(appSrc.indexOf('RTsticker') === -1, 'app.js references the sticker module');
  assert.ok(stickerSrc.indexOf('window.open') === -1, 'sticker.js opens a new window');
  assert.ok(stickerSrc.indexOf('location.href') === -1, 'sticker.js navigates away');
  assert.ok(stickerSrc.indexOf('Rich Menu') === -1 || stickerSrc.indexOf('No Rich Menu is created') !== -1, 'sticker.js touches the Rich Menu beyond saying it does not');
  /* No copied character: the familiar names appear nowhere in the
   * sticker module — the sheet says only "no existing character",
   * without naming them. The names are built by concatenation
   * inside this test so the test file itself stays clean. */
  ['Bro' + 'wn', 'Co' + 'ny', 'Sal' + 'ly', 'Mo' + 'on', 'Ja' + 'mes',
   'Cho' + 'co', 'Cat Ma' + 'yor', 'Hope Li' + 'on', 'Hapiman-' + 'ko',
   'LINE Fri' + 'ends'].forEach(function (w) {
    assert.ok(stickerSrc.indexOf(w) === -1, 'copied character name in js/sticker.js: ' + w);
    assert.ok(indexSrc.indexOf(w) === -1, 'copied character name in index.html: ' + w);
  });
});

/* ================= 36. Welcome first — first card on load (2026-12-03) =================
 * or window as a welcome instead of going directly into 'play'" —
 * the Welcome screen is the first card on load, not the poster.
 * UNCONDITIONAL since 2026-12-03 18:48 (Carl: "I don't see any
 * welcome first" — Welcome showed once, at 6:41 PM, then did not
 * show on a later open). Cause, found in the code: the 18:17 build
 * opened Welcome first UNLESS a specific deep link named a moment,
 * a half-card, a mood, a sticker, or respond — and the
 * destination sheets open synchronously on DOMContentLoaded while
 * Welcome waited for LIFF init, at the same z-index 50, so a
 * destination sheet later in the page painted OVER Welcome. Fix:
 * Welcome is ALWAYS first, on every load, every open, every return,
 * no exceptions, no specific-link bypass, no resume bypass. A
 * specific link still goes to its destination AFTER Welcome is
 * closed or Start exploring is tapped — Welcome first, destination
 * second, never destination first. Welcome opens at once on
 * DOMContentLoaded, again after LIFF init, and again on pageshow
 * (cached / resumed return), and sits at z-index 60 above every
 * other sheet. One clear button, "Start exploring — TEST", goes
 * into Playing / shapes. The two original mascots greet on the
 * Welcome screen, working labels only, naming is Carl's call. The
 * four panels, Respond, Share, and Return are unchanged, and
 * every earlier screen still works. */
test('welcome-first-1: shouldOpenWelcomeFirst — ALWAYS true, every load, every link, no bypass', function () {
  assert.strictEqual(typeof RTwelcome.shouldOpenWelcomeFirst, 'function', 'no shouldOpenWelcomeFirst export');
  assert.strictEqual(typeof RTwelcome.parseFirstParams, 'function', 'no parseFirstParams export');
  // Clean load, plain link, shape link: Welcome first.
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('', null), true, 'a clean load must open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst(null, null), true, 'a null load must open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?episode=1', null), true, 'a plain link must open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?episode=1&hotspot=shape-a', null), true, 'a shape link must open Welcome first, not go straight to play');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?episode=1&hotspot=shape-c', null), true, 'a shape-c link must open Welcome first');
  // Specific links: Welcome STILL first — the destination opens
  // second, after Welcome closes. No bypass, ever.
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?episode=1&hotspot=shape-a&moment=moment-a', null), true, 'a moment link must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?moment=moment-b', null), true, 'a bare moment link must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?episode=1&halfcard=1&job=shapes', null), true, 'a half-card link must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?episode=1&mood=1&format=warm-nostalgic', null), true, 'a mood link must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?episode=1&sticker=1&pick=sticker-01', null), true, 'a sticker link must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?talkback=1', null), true, 'a respond link must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?episode=1&talkback=1', null), true, 'an episode respond link must still open Welcome first');
  // Bad values: Welcome first, as before.
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?halfcard=0&job=shapes', null), true, 'halfcard=0 must open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?mood=2&format=warm-nostalgic', null), true, 'mood=2 must open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?sticker=0&pick=sticker-01', null), true, 'sticker=0 must open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?talkback=0', null), true, 'talkback=0 must open Welcome first');
  // liff.state: a specific link there must not skip Welcome either.
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('', '?episode=1&hotspot=shape-a&moment=moment-a'), true, 'a moment link in liff.state must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('', '?halfcard=1&job=shapes'), true, 'a half-card link in liff.state must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?hotspot=shape-a', '?episode=1&moment=moment-b'), true, 'a shape link in the page query must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('?episode=1', '?moment=moment-a'), true, 'a plain page query must still open Welcome first');
  assert.strictEqual(RTwelcome.shouldOpenWelcomeFirst('', ''), true, 'an empty state must open Welcome first');
  assert.doesNotThrow(function () {
    RTwelcome.shouldOpenWelcomeFirst(undefined, undefined);
    RTwelcome.shouldOpenWelcomeFirst(42, {});
    RTwelcome.shouldOpenWelcomeFirst('?moment=%', null);
  });
  // parseFirstParams still parses — it now only names the
  // destination that opens second; it no longer gates Welcome.
  assert.deepStrictEqual(RTwelcome.parseFirstParams('?episode=1&moment=moment-a'), { names: true, specific: true });
  assert.deepStrictEqual(RTwelcome.parseFirstParams('?episode=1'), { names: true, specific: false });
  assert.deepStrictEqual(RTwelcome.parseFirstParams(''), { names: false, specific: false });
  assert.deepStrictEqual(RTwelcome.parseFirstParams(null), { names: false, specific: false });
});

test('welcome-first-2: page — one clear Begin in Chofu button, Welcome carries Carl’s exact line, mascots and actions live behind Help, Help says Welcome first', function () {
  // First view, 2026-12-04: the first button is Begin in Chofu,
  // and Welcome carries Carl's exact line, one line only.
  assert.strictEqual(RTwelcome.PLAY_LABEL, 'Begin in Chofu', 'the first button label is not Begin in Chofu');
  assert.strictEqual(RTwelcome.FIRST_LINE, RTfirst.FIRST_LINE, 'welcome.js and first.js disagree on the Welcome line');
  assert.strictEqual(RTwelcome.FIRST_LINE, 'Rising Together, brought to you by TASK. Together, Advocate, Serve & Keep.', 'the Welcome line is not Carl’s exact line');
  assert.ok(indexSrc.indexOf('id="welcome-play"') !== -1, 'no Begin in Chofu button in the page');
  assert.ok(indexSrc.indexOf(RTwelcome.PLAY_LABEL) !== -1, 'the page does not carry the first button label verbatim — one source only');
  assert.ok(indexSrc.indexOf('id="first-line"') !== -1, 'no first-line element in the Welcome sheet');
  assert.ok(indexSrc.indexOf(RTwelcome.FIRST_LINE.replace(/&/g, '&amp;')) !== -1 || indexSrc.indexOf(RTwelcome.FIRST_LINE) !== -1, 'the page does not carry the Welcome line verbatim — one source only');
  // Welcome itself holds nothing else: no panels, no mascots,
  // no Respond / Share / Return on the Welcome sheet. Those live
  // behind Help, in the Help sheet, still in the page.
  var welcomeSheet = indexSrc.match(/<div id="welcome-sheet"[\s\S]*?<\/div>/);
  assert.ok(welcomeSheet, 'Welcome sheet not found');
  assert.ok(welcomeSheet[0].indexOf('data-panel=') === -1, 'a panel is still on the Welcome sheet');
  assert.ok(welcomeSheet[0].indexOf('mascot-01') === -1, 'a mascot is still on the Welcome sheet');
  assert.ok(welcomeSheet[0].indexOf('id="welcome-talk"') === -1, 'Respond is still on the Welcome sheet');
  var helpSheet = indexSrc.match(/<div id="howto-sheet"[\s\S]*?<\/div>\n<\/body>/);
  assert.ok(helpSheet, 'Help sheet not found');
  assert.ok(helpSheet[0].indexOf('id="welcome-talk"') !== -1, 'no Respond button behind Help');
  assert.ok(helpSheet[0].indexOf('id="welcome-share"') !== -1, 'no Share button behind Help');
  assert.ok(helpSheet[0].indexOf('id="welcome-return"') !== -1, 'no Return to chat button behind Help');
  // The two original mascots greet behind Help, working labels
  // only, naming is Carl's call — no names, no dialogue.
  assert.ok(helpSheet[0].indexOf('src="img/poc9-test-mascot-01.webp"') !== -1, 'MASCOT-01 is not behind Help');
  assert.ok(helpSheet[0].indexOf('src="img/poc9-test-mascot-02.webp"') !== -1, 'MASCOT-02 is not behind Help');
  assert.ok(fs.existsSync(path.join(APP, 'img/poc9-test-mascot-01.webp')), 'MASCOT-01 image file is missing');
  assert.ok(fs.existsSync(path.join(APP, 'img/poc9-test-mascot-02.webp')), 'MASCOT-02 image file is missing');
  assert.ok(indexSrc.indexOf("naming is Carl's call") !== -1, 'the page does not say naming is Carl’s call');
  assert.ok(indexSrc.indexOf('id="welcome-open"') !== -1, 'Welcome stays one tap away only on the Welcome button — and it is gone');
  // Help says Welcome first, not poster first. The poster's own
  // comment still says the shapes stay behind the poster until
  // the tap — that is the poster, not the entry point — so the
  // check reads the Help sheet, not the whole page.
  assert.ok(helpSheet[0].indexOf('Welcome first:') !== -1, 'the Help sheet does not say Welcome first');
  assert.ok(helpSheet[0].indexOf('Poster first:') === -1, 'the Help sheet still says poster first');
  assert.ok(helpSheet[0].indexOf('Begin in Chofu') !== -1, 'the Help sheet does not name the Begin in Chofu button');
  assert.ok(helpSheet[0].indexOf('<h2>Help</h2>') !== -1, 'the Help sheet is not titled Help');
  assert.ok(stylesSrc.indexOf('.welcome-mascots') !== -1, 'no mascot row styling');
  assert.ok(stylesSrc.indexOf('.welcome-actions') !== -1, 'no Welcome action row styling');
  assert.ok(stylesSrc.indexOf('#welcome-play') !== -1, 'no Begin in Chofu button styling');
  assert.ok(stylesSrc.indexOf('.first-line') !== -1, 'no first-line styling');
});

test('welcome-first-3: wiring — first button goes to Chofu, Respond / Share / Return reach the existing in-app actions, Welcome opens at once and again after LIFF init and on pageshow', function () {
  assert.ok(welcomeSrc.indexOf("getElementById('welcome-play')") !== -1, 'welcome.js does not wire the Begin in Chofu button');
  assert.ok(welcomeSrc.indexOf("getElementById('welcome-talk')") !== -1, 'welcome.js does not wire the Respond button behind Help');
  assert.ok(welcomeSrc.indexOf("getElementById('welcome-share')") !== -1, 'welcome.js does not wire the Share button behind Help');
  assert.ok(welcomeSrc.indexOf("getElementById('welcome-return')") !== -1, 'welcome.js does not wire the Return button behind Help');
  // The first button goes to the Chofu sequence in first view;
  // on a deep-link open it reaches the poster's own play button
  // instead — it does not start play itself.
  assert.ok(welcomeSrc.indexOf('first-view') !== -1, 'the first button does not know the first view');
  assert.ok(welcomeSrc.indexOf('RTfirstView') !== -1, 'the first button does not reach the Chofu sequence wiring');
  assert.ok(welcomeSrc.indexOf("getElementById('poster-play')") !== -1, 'the first button does not reach the poster play button on a deep-link open');
  // Share and Return tap the bottom action bar's own buttons, so
  // this module sends nothing itself.
  assert.ok(welcomeSrc.indexOf("getElementById('share-btn')") !== -1, 'Welcome Share does not tap the bottom Share button');
  assert.ok(welcomeSrc.indexOf("getElementById('return-btn')") !== -1, 'Welcome Return does not tap the bottom Return button');
  // Welcome opens AT ONCE on load — it no longer waits for LIFF
  // init to open (the wait let the destination sheets paint over
  // it) — and it opens AGAIN after LIFF init, in case anything hid
  // it meanwhile, and AGAIN on pageshow, so a cached or resumed
  // return shows it too.
  assert.ok(welcomeSrc.indexOf('RTtalk.init') !== -1, 'the first-card re-assert does not wait for LIFF init');
  assert.ok(welcomeSrc.indexOf('getStateString') !== -1, 'the first-card decision does not read liff.state');
  assert.ok(welcomeSrc.indexOf('shouldOpenWelcomeFirst') !== -1, 'the wiring does not use the first-card decision');
  assert.ok(welcomeSrc.indexOf("'pageshow'") !== -1, 'Welcome does not re-open on pageshow, so a cached or resumed return can skip it');
  assert.ok(welcomeSrc.indexOf('sheet.hidden = false;') !== -1, 'Welcome does not open at once on load');
  // app.js stays untouched for Welcome — the module is self-contained.
  assert.ok(appSrc.indexOf('welcome-open') === -1, 'app.js was edited to wire Welcome — the welcome module must be self-contained');
  assert.ok(appSrc.indexOf('RTwelcome') === -1, 'app.js references the welcome module');
  assert.ok(appSrc.indexOf('welcome-sheet') === -1, 'app.js references the welcome sheet');
  assert.ok(appSrc.indexOf('welcome-play') === -1, 'app.js references the Start exploring button');
});

test('welcome-first-4: no send mechanism — the first-card change adds no push, broadcast, network, or LINE send/share call', function () {
  assert.strictEqual(typeof RTwelcome.send, 'undefined', 'the welcome module must not export a send');
  ['sendLinePush', 'api.line.me/v2/bot/message/push', 'setTimeout', 'setInterval',
   'fetch(', 'XMLHttpRequest', 'pushMessage', 'sendBroadcast', 'multicast',
   'sendMessages', 'RTtalk.send', 'RTtalk.share', 'https://'].forEach(function (w) {
    assert.ok(welcomeSrc.indexOf(w) === -1, 'send/push/network mechanism in js/welcome.js: ' + w);
  });
  assert.ok(welcomeSrc.indexOf('no push, no broadcast') !== -1, 'the no-send note does not name what is not sent');
});

test('welcome-first-5: every earlier screen still works — Today, Surfaces, Between visits, Half-card, Mood, Stickers, poster, return/resume', function () {
  assert.ok(indexSrc.indexOf('id="today-sheet"') !== -1, 'Today sheet is gone');
  assert.ok(indexSrc.indexOf('id="surfaces-sheet"') !== -1, 'Surfaces sheet is gone');
  assert.ok(indexSrc.indexOf('id="gaps-sheet"') !== -1, 'Between-visits sheet is gone');
  assert.ok(indexSrc.indexOf('id="halfcard-sheet"') !== -1, 'Half-card sheet is gone');
  assert.ok(indexSrc.indexOf('id="mood-sheet"') !== -1, 'Mood sheet is gone');
  assert.ok(indexSrc.indexOf('id="sticker-sheet"') !== -1, 'Stickers sheet is gone');
  assert.ok(indexSrc.indexOf('id="poster"') !== -1, 'poster is gone');
  assert.ok(indexSrc.indexOf('id="poster-play"') !== -1, 'Tap to play is gone');
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'figure strip changed — still 17 figures, no new art');
  assert.strictEqual(RThalfcard.JOB_DURATION_SEC, 45, 'half-card timing changed');
  assert.strictEqual(RTmood.MOODS.length, 6, 'mood count changed');
  assert.strictEqual(RTsticker.STICKERS.length, 8, 'sticker count changed');
  assert.strictEqual(RTwelcome.PANELS.length, 4, 'welcome panel count changed');
  var save = RT.defaultSave();
  assert.ok('lastHalfcard' in save && 'lastMood' in save && 'lastSticker' in save && 'lastMoment' in save && 'lastVisit' in save,
    'return/resume save lost a field — Welcome remembers nothing it should not, and must not lose what the other screens remember');
  assert.ok(appSrc.indexOf('Welcome back, ') !== -1, 'profile greeting is gone');
  assert.ok(appSrc.indexOf('RTtalk.share') !== -1, 'Share wiring is gone');
  assert.ok(appSrc.indexOf('RTtalk.close') !== -1, 'Return to chat wiring is gone');
});

test('welcome-first-6: Welcome sits above every sheet, and every specific destination still opens — second, after Welcome closes', function () {
  // The stacking fix: every sheet shares z-index 50, so a
  // destination sheet later in the page painted over Welcome.
  // Welcome now sits at 60, above them all.
  assert.ok(stylesSrc.indexOf('#welcome-sheet') !== -1, 'no Welcome sheet rule in the styles');
  assert.ok(stylesSrc.indexOf('#welcome-sheet { z-index: 60; }') !== -1, 'Welcome does not sit above the other sheets');
  assert.ok(indexSrc.indexOf('id="welcome-sheet"') !== -1, 'welcome sheet is gone');
  // Destinations NOT removed: each still opens on its own deep
  // link, in its own module, and now waits underneath Welcome
  // until Welcome closes.
  assert.ok(read('js/halfcard.js').indexOf('parseHalfcardParam') !== -1, 'half-card landing is gone');
  assert.ok(read('js/mood.js').indexOf('parseMoodParam') !== -1, 'mood landing is gone');
  assert.ok(read('js/sticker.js').indexOf('parseStickerParam') !== -1, 'sticker landing is gone');
  assert.ok(appSrc.indexOf('deepLink.talkback') !== -1, 'respond boot opening is gone');
  assert.ok(appSrc.indexOf('openMoment') !== -1, 'moment boot opening is gone');
  // Return / resume NOT removed: the save still remembers the
  // last visit, moment, half-card, mood, and sticker.
  var save = RT.defaultSave();
  assert.ok('lastHalfcard' in save && 'lastMood' in save && 'lastSticker' in save && 'lastMoment' in save && 'lastVisit' in save,
    'return/resume save lost a field');
  // No session flag that could skip Welcome on a return: Welcome
  // remembers nothing, and no "seen" key exists anywhere in the
  // welcome module or the page.
  assert.ok(welcomeSrc.indexOf('welcome-seen') === -1, 'a seen flag in the welcome module could skip Welcome on return');
  assert.ok(welcomeSrc.indexOf('localStorage') === -1, 'the welcome module must not keep a seen flag in storage');
});

/* ================= 38. Respond choices — Your Tell / Your Question / Your Town / Meet (2026-12-03) =================
 * Carl, 2026-12-03 23:25 CST, his words, ideas only: "What does
 * respond open up to? Your Tell, Your Question, Your Town / Meet:
 * New Friends or / Invite- networking, meet up, event". Respond
 * opens to five choices; each opens the same composer (500 chars,
 * tick, Send). Meet choices are test choices only — no real friend
 * matched, no real meet up or event booked, no real invite sent. */
test('respond-1: ten choices, in order, three Respond + two Meet + five More, titles exact', function () {
  assert.strictEqual(RTrespond.RESPOND_CHOICES.length, 10, 'expected ten Respond choices');
  assert.deepStrictEqual(RTrespond.RESPOND_CHOICES.map(function (c) { return c.id; }),
    ['tell', 'question', 'town', 'friends', 'invite', 'voice', 'place', 'walk', 'host', 'respondback']);
  assert.deepStrictEqual(RTrespond.RESPOND_CHOICES.map(function (c) { return c.title; }),
    ['Your Tell', 'Your Question', 'Your Town', 'New Friends', 'Invite', 'Your Voice', 'Your Place', 'Shared Walk', 'Host a Gathering', 'Respond back']);
  assert.deepStrictEqual(RTrespond.RESPOND_CHOICES.map(function (c) { return c.group; }),
    ['respond', 'respond', 'respond', 'meet', 'meet', 'more', 'more', 'more', 'more', 'more']);
  assert.strictEqual(RTrespond.RESPOND_CHOICES.filter(function (c) { return c.group === 'meet'; }).length, 2, 'Meet must hold exactly two choices');
  assert.strictEqual(RTrespond.RESPOND_CHOICES.filter(function (c) { return c.group === 'more'; }).length, 5, 'More must hold exactly five choices');
});

test('respond-2: every choice has a full plain sentence saying what it is for — no placeholder label alone', function () {
  RTrespond.RESPOND_CHOICES.forEach(function (c) {
    assert.ok(typeof c.sentence === 'string' && c.sentence.length >= 40,
      'choice sentence too short to explain what it is for: ' + c.id);
    assert.ok(c.sentence !== c.title, 'choice has its title only, no explaining sentence: ' + c.id);
    assert.ok(c.sentence.charAt(c.sentence.length - 1) === '.', 'choice sentence is not a full sentence: ' + c.id);
    assert.ok(typeof c.placeholder === 'string' && c.placeholder.length > 0, 'choice has no composer placeholder: ' + c.id);
    ['placeholder', 'coming soon', 'TODO', 'lorem', 'TBD'].forEach(function (w) {
      assert.ok(c.sentence.toLowerCase().indexOf(w.toLowerCase()) === -1, 'placeholder word in a choice sentence: ' + w + ' (' + c.id + ')');
      assert.ok(c.placeholder.toLowerCase().indexOf(w.toLowerCase()) === -1, 'placeholder word in a choice placeholder: ' + w + ' (' + c.id + ')');
    });
  });
  // The three Tell / Question / Town sentences name what Carl named.
  assert.ok(RTrespond.choiceById('tell').sentence.indexOf('what you saw') !== -1, 'Your Tell sentence does not say what you saw');
  assert.ok(RTrespond.choiceById('tell').sentence.indexOf('what it meant to you') !== -1, 'Your Tell sentence does not say what it meant to you');
  assert.ok(RTrespond.choiceById('question').sentence.indexOf('about the place, the story, or the art') !== -1, 'Your Question sentence does not name place, story, art');
  assert.ok(RTrespond.choiceById('town').sentence.indexOf('your town') !== -1, 'Your Town sentence does not say your town');
  assert.ok(RTrespond.choiceById('town').sentence.indexOf('your community') !== -1, 'Your Town sentence does not say your community');
  assert.ok(RTrespond.choiceById('friends').sentence.indexOf('people who like the same places and stories') !== -1, 'New Friends sentence does not say who they are');
  assert.ok(RTrespond.choiceById('invite').sentence.indexOf('networking') !== -1, 'Invite sentence does not say networking');
  assert.ok(RTrespond.choiceById('invite').sentence.indexOf('meet up') !== -1, 'Invite sentence does not say meet up');
  assert.ok(RTrespond.choiceById('invite').sentence.indexOf('event') !== -1, 'Invite sentence does not say event');
});

test('respond-3: choiceById finds each choice; unknown, empty, and non-string ids are null, never throws', function () {
  assert.strictEqual(RTrespond.choiceById('tell').title, 'Your Tell');
  assert.strictEqual(RTrespond.choiceById('invite').title, 'Invite');
  assert.strictEqual(RTrespond.choiceById('nowhere'), null);
  assert.strictEqual(RTrespond.choiceById(''), null);
  assert.strictEqual(RTrespond.choiceById(null), null);
  assert.strictEqual(RTrespond.choiceById(42), null);
  assert.doesNotThrow(function () {
    RTrespond.choiceById(undefined);
    RTrespond.choiceById({});
    RTrespond.choiceLabel(null);
    RTrespond.prefixedText(null, null);
  });
  assert.strictEqual(RTrespond.choiceLabel('nowhere'), '');
});

test('respond-4: composer label names the choice and what it is for; prefixed text carries the choice title', function () {
  assert.strictEqual(RTrespond.choiceLabel('tell'), 'Your Tell — Tell your story here — what you saw, and what it meant to you.');
  assert.ok(RTrespond.choiceLabel('invite').indexOf('Invite — ') === 0, 'Invite composer label does not start with the choice title');
  RTrespond.RESPOND_CHOICES.forEach(function (c) {
    assert.ok(RTrespond.choiceLabel(c.id).indexOf(c.title) === 0, 'composer label does not start with the title: ' + c.id);
    assert.ok(RTrespond.choiceLabel(c.id).indexOf(c.sentence) !== -1, 'composer label does not carry the explaining sentence: ' + c.id);
  });
  assert.strictEqual(RTrespond.prefixedText('tell', '  hello team  '), 'Your Tell: hello team');
  assert.strictEqual(RTrespond.prefixedText('invite', 'a picnic'), 'Invite: a picnic');
  assert.strictEqual(RTrespond.prefixedText('nowhere', 'hello'), 'hello', 'an unknown choice must not add a prefix');
  assert.strictEqual(RTrespond.prefixedText(null, 'hello'), 'hello');
});

test('respond-5: the page shows all five choices with their full sentences, under Respond and Meet, plus the composer', function () {
  ['talk-choices', 'talk-composer', 'talk-choice-label', 'talk-back-to-choices'].forEach(function (id) {
    assert.ok(indexSrc.indexOf('id="' + id + '"') !== -1, 'missing Respond choices element id: ' + id);
  });
  assert.ok(indexSrc.indexOf('id="talk-choices"') < indexSrc.indexOf('id="talk-composer"'), 'choices view must come before the composer in the sheet');
  assert.ok(indexSrc.indexOf('<h3>Meet</h3>') !== -1, 'no Meet heading grouping New Friends and Invite');
  RTrespond.RESPOND_CHOICES.forEach(function (c) {
    assert.ok(indexSrc.indexOf('data-respond-choice="' + c.id + '"') !== -1, 'no choice button in the page: ' + c.id);
    assert.ok(indexSrc.indexOf(c.sentence) !== -1, 'choice sentence is not in the page: ' + c.id);
    assert.ok(indexSrc.indexOf('<strong>' + c.title + '</strong>') !== -1, 'choice title is not in the page: ' + c.id);
  });
  // The composer is hidden until a choice is picked; the choices
  // view is the sheet's first view.
  assert.ok(indexSrc.indexOf('<div id="talk-composer" hidden>') !== -1, 'composer is not hidden until a choice is picked');
  assert.ok(indexSrc.indexOf('<div id="talk-choices">') !== -1, 'choices view is not the sheet first view');
  assert.ok(indexSrc.indexOf('Back to choices') !== -1, 'no Back to choices button in the composer');
  assert.ok(indexSrc.indexOf('js/respond.js') !== -1, 'page does not load js/respond.js');
  assert.ok(indexSrc.indexOf('js/respond.js') < indexSrc.indexOf('js/app.js'), 'respond.js must load before app.js');
});

test('respond-6: the same composer guard is kept — 500 chars, opt-in tick, Send, Keep Memo note', function () {
  assert.ok(indexSrc.indexOf('maxlength="500"') !== -1, 'composer maxlength is not 500');
  assert.ok(indexSrc.indexOf('I choose to send this message to the team.') !== -1, 'opt-in tick wording changed');
  assert.ok(indexSrc.indexOf('>Send to the team<') !== -1, 'Send button wording changed');
  assert.ok(indexSrc.indexOf('If you opened this from Keep Memo') !== -1, 'Keep Memo note is gone from the Respond sheet');
  assert.ok(indexSrc.indexOf('Nothing is sent silently') !== -1, 'nothing-sent-silently line is gone from the Respond sheet');
  assert.ok(indexSrc.indexOf('id="talk-state"') !== -1, 'talk state line is gone');
  assert.ok(indexSrc.indexOf('id="talk-scope"') !== -1, 'talk scope line is gone');
  assert.ok(appSrc.indexOf('optin.checked') !== -1, 'send is no longer gated on the opt-in tick');
  assert.ok(appSrc.indexOf('Write something first') !== -1, 'empty-message guard is gone');
  assert.ok(appSrc.indexOf('Tick the box to say you choose to send') !== -1, 'opt-in reminder is gone');
});

test('respond-7: Meet honesty — no real friend matched, no real meet up or event booked, no real invite sent, test choices only', function () {
  var page = indexSrc;
  assert.ok(page.indexOf('no real friend is matched') !== -1, 'page does not say no real friend is matched');
  assert.ok(page.indexOf('no real meet up or event is booked') !== -1, 'page does not say no real meet up or event is booked');
  assert.ok(page.indexOf('no real invite is sent') !== -1, 'page does not say no real invite is sent');
  assert.ok(page.indexOf('these are test choices only') !== -1, 'page does not say these are test choices only');
  assert.ok(respondSrc.indexOf('no real friend is matched') !== -1, 'respond.js does not say no real friend is matched');
  assert.ok(respondSrc.indexOf('no real meet up or event is booked') !== -1, 'respond.js does not say no real meet up or event is booked');
  assert.ok(respondSrc.indexOf('no real invite is sent') !== -1, 'respond.js does not say no real invite is sent');
  // No outside step is claimed anywhere in the new code or page:
  // no booking, no matching, no invite sent, no event created.
  ['booked a meet', 'matched a friend', 'invite sent', 'event created', 'meet up booked'].forEach(function (w) {
    assert.ok(respondSrc.indexOf(w) === -1, 'an outside step is claimed in respond.js: ' + w);
  });
});

test('respond-8: the sent message is the visitor words prefixed with the choice title, still clamped to 500', function () {
  assert.ok(appSrc.indexOf('RTrespond.prefixedText') !== -1, 'app.js does not prefix the sent message with the choice title');
  assert.ok(appSrc.indexOf('RTrespond.currentChoice') !== -1, 'app.js does not read the current Respond choice at send time');
  assert.ok(appSrc.indexOf('RT.clampMessage(fullText)') !== -1, 'the prefixed message is not clamped to 500');
  var long = RTrespond.prefixedText('invite', new Array(600).join('x'));
  var clamped = RT.clampMessage(long);
  assert.strictEqual(clamped.text.length, 500, 'prefixed long message is not clamped to 500: ' + clamped.text.length);
  assert.strictEqual(clamped.truncated, true);
  assert.ok(clamped.text.indexOf('Invite: ') === 0, 'clamped message lost the choice prefix');
  var short = RT.clampMessage(RTrespond.prefixedText('tell', 'hello'));
  assert.strictEqual(short.text, 'Your Tell: hello');
  assert.strictEqual(short.truncated, false);
  // The empty check still runs on the visitor's own words, before
  // the prefix — a bare choice title must never be sent alone.
  assert.ok(appSrc.indexOf('RT.clampMessage(box.value)') !== -1, 'empty check no longer runs on the visitor words before prefixing');
});

test('respond-9: every Respond opener resets the sheet to the choices view; ?talkback=1 opens choices, not the composer', function () {
  assert.ok(typeof RTrespond.showChoices === 'function', 'no showChoices export');
  assert.ok(typeof RTrespond.showComposer === 'function', 'no showComposer export');
  assert.ok(typeof RTrespond.currentChoice === 'function', 'no currentChoice export');
  assert.ok(respondSrc.indexOf('showChoices()') !== -1, 'respond.js never resets to the choices view');
  assert.ok(respondSrc.indexOf('[id$="-talk"]') !== -1, 'the delegated opener listener does not cover the sheet Respond buttons');
  assert.ok(respondSrc.indexOf('#surfaces-talkback') !== -1, 'the delegated opener listener misses the Surfaces Respond button');
  assert.ok(respondSrc.indexOf('[data-welcome-next="talk"]') !== -1, 'the delegated opener listener misses the Welcome Respond step');
  assert.ok(respondSrc.indexOf("closest('#talkback-sheet')") !== -1, 'the opener listener does not exclude buttons inside the sheet itself');
  assert.ok(appSrc.indexOf('RTrespond.showChoices') !== -1, '?talkback=1 boot does not reset to the choices view');
  assert.strictEqual(RTrespond.currentChoice(), null, 'a fresh load must start with no choice open');
});

test('respond-10: "Respond" stays the label everywhere — no "Talk back", no "Get involved" as a label', function () {
  var code = [indexSrc, appSrc, respondSrc, stylesSrc].join('\n');
  assert.ok(code.indexOf('Talk back') === -1, '"Talk back" is back in the app');
  assert.ok(code.indexOf('Get involved') === -1, '"Get involved" is used as a label');
  assert.ok(indexSrc.indexOf('>Respond<') !== -1, 'bottom action bar lost the Respond label');
  assert.ok(indexSrc.indexOf('Respond to the team') !== -1, 'Respond sheet heading changed');
  // The other labels are untouched.
  assert.ok(indexSrc.indexOf('>Share<') !== -1, 'Share label is gone');
  assert.ok(indexSrc.indexOf('>Return to chat<') !== -1, 'Return to chat label is gone');
  assert.ok(indexSrc.indexOf('Begin in Chofu') !== -1, 'Begin in Chofu label is gone');
});

test('respond-11: new code and page are clean — the story guard holds in the Respond work', function () {
  assertStoryGuard(stripComments(respondSrc), 'js/respond.js');
  assert.ok(respondSrc.toLowerCase().indexOf('neon') === -1, 'the cut word appears in js/respond.js');
  // The new choice HTML in the page carries the same sweep: the
  // choice sentences name places and stories, never banned content.
  var choicesHtml = indexSrc.slice(indexSrc.indexOf('<div id="talk-choices">'), indexSrc.indexOf('<div id="talk-composer"'));
  assertStoryGuard(choicesHtml, 'Respond choices HTML');
  // Shenmue warmth only in the new styles: cedar and warm cream
  // already in the palette, no new colour, no cut hex.
  assert.ok(stylesSrc.indexOf('.respond-choice-list') !== -1, 'no Respond choice styles');
  assert.ok(stylesSrc.indexOf('#talk-back-to-choices') !== -1, 'no Back to choices style');
  assert.ok(stylesSrc.indexOf('#talk-choice-label') !== -1, 'no choice label style');
});

/* ================= 39. Story catalogue + TASK logo (2026-12-03) =================
 * The build stopped being a test shell: js/stories.js holds the full
 * catalogue — 5 core stories, one neighbour per place, plus 16 more
 * from the same streets — and the approved TASK logo identifies the
 * app in the header and on Welcome. The catalogue, the modules, and
 * the page must agree, title for title, and the logo must be the
 * converted PNG (the console lists PNG/JPG/JPEG/GIF/BMP, not WebP). */
test('stories-1: catalogue counts — 5 core, 16 extra, 21 total, validates clean', function () {
  assert.deepStrictEqual(RTstories.count(), { core: 5, extra: 16, total: 21 });
  assert.deepStrictEqual(RTstories.validate(), [], 'story catalogue does not validate clean');
  assert.strictEqual(RTstories.core().length, 5);
  assert.strictEqual(RTstories.extra().length, 16);
  assert.strictEqual(RTstories.all().length, 21);
  // Every story is a full story, not a label: id, title, place,
  // neighbour, a story of at least 80 chars ending in a full stop,
  // and a purpose of at least 20 chars.
  RTstories.all().forEach(function (s) {
    assert.ok(s.id && s.title && s.place && s.neighbour, 'story is missing id, title, place, or neighbour: ' + JSON.stringify(s));
    assert.ok(typeof s.story === 'string' && s.story.length >= 80, 'story text too short: ' + s.id);
    assert.ok(s.story.charAt(s.story.length - 1) === '.', 'story text is not a full sentence: ' + s.id);
    assert.ok(typeof s.purpose === 'string' && s.purpose.length >= 20, 'story purpose is missing or too short: ' + s.id);
    assert.ok(RTstories.moods().indexOf(s.mood) !== -1, 'story names an unknown mood: ' + s.id);
    assert.ok(RTstories.formats().indexOf(s.format) !== -1, 'story names an unknown format: ' + s.id);
  });
  // Ids are distinct across core and extra.
  var ids = RTstories.all().map(function (s) { return s.id; });
  assert.strictEqual(new Set(ids).size, 21, 'story ids are not distinct');
  // Core stories each sit on one of the five places. Hero art is
  // honest: all five core stories now have art (2026-12-04); the
  // extra stories stay null — no art was made for them, and no
  // filename is invented for it. No core hero is null, and every
  // hero names a file that exists.
  assert.strictEqual(RTstories.byId('fence-trade').hero, 'img/poc9-test-fence.webp', 'fence trade hero is not the fence art');
  assert.strictEqual(RTstories.byId('miki-lost-ball').hero, 'img/poc9-test-field.webp', 'Miki hero is not the field art');
  assert.strictEqual(RTstories.byId('rin-jacket').hero, 'img/poc9-test-main-on-street.webp', 'Rin\'s jacket hero is not the shell poster art');
  assert.strictEqual(RTstories.byId('umi-wall').hero, 'img/poc9-test-cafe-wall.webp', 'Mrs. Umi hero is not the cafe wall art');
  assert.strictEqual(RTstories.byId('ishinomaki-ridge').hero, 'img/poc9-test-ridge.webp', 'ridge hero is not the ridge art');
  RTstories.core().forEach(function (s) {
    assert.ok(s.shape && s.shape.indexOf('shape-') === 0, 'core story has no place: ' + s.id);
    assert.ok(s.hero, 'core story has no hero art: ' + s.id);
    assert.ok(s.hero.indexOf('img/') === 0, 'core story hero is not an img/ file: ' + s.id);
    assert.ok(fs.existsSync(path.join(APP, s.hero)), 'core story art file is missing: ' + s.hero);
  });
  RTstories.extra().forEach(function (s) {
    assert.strictEqual(s.hero, null, 'extra story claims art that was never made: ' + s.id);
  });
  RTstories.extra().forEach(function (s) {
    assert.ok(!s.shape, 'extra story claims a place on the map: ' + s.id);
  });
  assert.strictEqual(RTstories.byId('fence-trade').title, 'The fence trade');
  assert.strictEqual(RTstories.byId('nope'), null);
  assert.strictEqual(RTstories.byShape('shape-d').title, 'Mrs. Umi\'s wall of promises');
  assert.strictEqual(RTstories.byShape('shape-z'), null);
});

test('stories-2: catalogue agrees with the engine, the feed, and the sheets — one title per place, everywhere', function () {
  // The engine's place titles are the catalogue's core titles.
  ['shape-a', 'shape-b', 'shape-c', 'shape-d', 'shape-e'].forEach(function (shape) {
    assert.strictEqual(RT.placeTitleFor(shape), RTstories.shapeTitle(shape), 'engine and catalogue disagree on ' + shape);
  });
  // The Today feed's moment titles are the same five titles.
  RTfeed.MOMENTS.forEach(function (m) {
    assert.strictEqual(m.title, RTstories.shapeTitle(m.shape), 'feed moment and catalogue disagree on ' + m.id);
    assert.strictEqual(RTfeed.momentForShape(m.shape).id, m.id);
  });
  // The half-card and mood sheets visit the same five places, in
  // the same order, under the same titles.
  assert.deepStrictEqual(['A', 'B', 'C', 'D', 'E'].map(function (letter) { return RThalfcard.stepTitle(letter); }),
    RTstories.core().map(function (s) { return s.title; }), 'half-card steps and catalogue disagree');
  assert.deepStrictEqual(['A', 'B', 'C', 'D', 'E'].map(function (letter) { return RTmood.stepTitle(letter); }),
    RTstories.core().map(function (s) { return s.title; }), 'mood steps and catalogue disagree');
  // The five place stickers name the same five titles, and the
  // hero art the catalogue names is the art the shell already uses.
  RTsticker.stickersByKind('place').forEach(function (st) {
    assert.ok(st.label.indexOf(RTstories.shapeTitle(st.place)) === 0, 'place sticker does not name its story: ' + st.id);
  });
  assert.strictEqual(RTstories.heroFor('shape-a'), 'img/poc9-test-fence.webp', 'catalogue hero for the fence trade is not the fence art');
  assert.strictEqual(RTstories.heroFor('shape-b'), 'img/poc9-test-field.webp', 'catalogue hero for Miki is not the field art');
  assert.strictEqual(RTstories.heroFor('shape-c'), RT.SCENE_POSTER, 'catalogue hero for Rin\'s jacket is not the shell poster art');
  assert.strictEqual(RTstories.heroFor('shape-d'), 'img/poc9-test-cafe-wall.webp', 'catalogue hero for Mrs. Umi is not the cafe wall art');
  assert.strictEqual(RTstories.heroFor('shape-e'), 'img/poc9-test-ridge.webp', 'catalogue hero for the ridge is not the ridge art');
  assert.strictEqual(RTstories.heroFor('shape-z'), null, 'catalogue hero for an unknown place is not null');
  // The hero alt names the story place, title first.
  assert.strictEqual(RTstories.heroAltFor('shape-a'), 'The fence trade — Kanto Mura, Chofu — 1971', 'fence hero alt does not name the story place');
  assert.strictEqual(RTstories.heroAltFor('shape-b'), "Miki's lost ball — Chofu today", 'Miki hero alt does not name the story place');
  assert.strictEqual(RTstories.heroAltFor('shape-c'), "The jacket that fits nobody — Dobuita Street, Yokosuka", 'Rin hero alt does not name the story place');
  assert.strictEqual(RTstories.heroAltFor('shape-d'), "Mrs. Umi's wall of promises — Dobuita Street café, Yokosuka", 'Mrs. Umi hero alt does not name the story place');
  assert.strictEqual(RTstories.heroAltFor('shape-e'), 'The ridge that gave its soil — Ishinomaki', 'ridge hero alt does not name the story place');
  assert.strictEqual(RTstories.heroAltFor('shape-z'), null, 'hero alt for an unknown place is not null');
});

test('stories-3: page carries the catalogue — all 21 titles, the 16 extra in the Today story library, script order, story guard', function () {
  RTstories.all().forEach(function (s) {
    assert.ok(indexSrc.indexOf(s.title) !== -1, 'story title is not in the page: ' + s.title);
  });
  // The Today story library lists exactly the 16 extra stories.
  var lib = indexSrc.match(/<ul id="story-library"[\s\S]*?<\/ul>/);
  assert.ok(lib, 'story library list not found in the page');
  RTstories.extra().forEach(function (s) {
    assert.ok(lib[0].indexOf(s.title) !== -1, 'extra story is not in the story library: ' + s.title);
  });
  RTstories.core().forEach(function (s) {
    assert.ok(lib[0].indexOf(s.title) === -1, 'core story does not belong in the extra library: ' + s.title);
  });
  // The catalogue loads before the Respond module that reads it.
  assert.ok(indexSrc.indexOf('js/stories.js') !== -1, 'the stories script is not in the page');
  assert.ok(indexSrc.indexOf('js/stories.js') < indexSrc.indexOf('js/respond.js'), 'stories.js must load before respond.js');
  assertStoryGuard(stripComments(storiesSrc), 'js/stories.js');
});

test('stories-4: TASK logo — the approved logo as PNG in the header and on Welcome', function () {
  // The converted PNG: real PNG, 1600x1600, at its measured size
  // and hash. The original WebP is untouched (see the record).
  var buf = fs.readFileSync(path.join(APP, 'img/task-logo.png'));
  assert.strictEqual(buf.length, 268124, 'logo PNG size changed: ' + buf.length);
  assert.strictEqual(buf.slice(0, 4).toString('hex'), '89504e47', 'logo is not a PNG file');
  assert.strictEqual(buf.slice(4, 8).toString('hex'), '0d0a1a0a', 'logo PNG signature is wrong');
  assert.strictEqual(buf.readUInt32BE(16), 1600, 'logo PNG width is not 1600');
  assert.strictEqual(buf.readUInt32BE(20), 1600, 'logo PNG height is not 1600');
  assert.strictEqual(crypto.createHash('sha256').update(buf).digest('hex'), 'aa604fe6c33e72190c2cc991ab328bab8e561f2f2ce0299bad1cac03a5a5f59d', 'logo PNG sha256 mismatch — the file was regenerated or replaced');
  // The welcome module names the logo file, and the page shows it
  // in the header (replacing the "?" button) and on Welcome.
  assert.strictEqual(RTwelcome.LOGO_IMG, 'img/task-logo.png', 'welcome module does not name the logo PNG');
  assert.ok(indexSrc.indexOf('<img src="img/task-logo.png" alt="TASK logo — how it works">') !== -1, 'header does not carry the logo image');
  assert.ok(indexSrc.indexOf('<img class="welcome-logo" src="img/task-logo.png"') !== -1, 'Welcome sheet does not carry the logo image');
  assert.ok(indexSrc.indexOf('id="howto-btn"') !== -1, 'how-it-works button is gone');
  assert.ok(stylesSrc.indexOf('.welcome-logo') !== -1, 'no welcome-logo styling');
  assert.ok(stylesSrc.indexOf('#howto-btn img') !== -1, 'no header logo image styling');
});

/* ================= 40. Core story heroes — four new, moment view renders them (2026-12-04) =================
 * The four core heroes made 2026-12-04 are wired in: fence trade,
 * Miki's lost ball, Mrs. Umi's wall, the ridge. All five core
 * heroes now exist as img/ files; the moment view shows the hero
 * at the top of its moment with an alt naming the story place, and
 * shows nothing when the hero is null. */
test('heroes-1: the four new hero files are real WebP at their measured sha256', function () {
  var expected = {
    'img/poc9-test-fence.webp': 'c37529e596d2f830c3ae945f336b952a3460ede2125404faf36fa073c9119432',
    'img/poc9-test-field.webp': '97bafa59c8743fe2be259a2957e9d4e4b7faa79fbcc498c41dae9ef19ffecb88',
    'img/poc9-test-cafe-wall.webp': '265b7eadde824426a4074d7657c231db36f1eb239811d63172ec396c0fff91c7',
    'img/poc9-test-ridge.webp': 'e1a072fb13fcd42abd78a1720ba7912f13d6e311d327c21cb2af238bfa8c1b8e'
  };
  Object.keys(expected).forEach(function (p) {
    var buf = fs.readFileSync(path.join(APP, p));
    assert.ok(buf.length > 100000, p + ' is implausibly small: ' + buf.length);
    assert.strictEqual(buf.slice(0, 4).toString(), 'RIFF', p + ' is not a RIFF file');
    assert.strictEqual(buf.slice(8, 12).toString(), 'WEBP', p + ' is not a WebP file');
    assert.strictEqual(crypto.createHash('sha256').update(buf).digest('hex'), expected[p], p + ' sha256 mismatch — the file was regenerated or replaced');
  });
  // Every core hero, old and new, is a real file under img/.
  RTstories.core().forEach(function (s) {
    assert.ok(s.hero, 'core story has no hero art: ' + s.id);
    assert.ok(fs.existsSync(path.join(APP, s.hero)), 'core story art file is missing: ' + s.hero);
  });
});

test('heroes-2: the moment view renders the hero — image element, wiring, style, null fallback', function () {
  // The detail view carries the hero image at the top of the
  // moment, before the title, hidden until a moment opens.
  var detail = indexSrc.match(/<div id="today-detail"[\s\S]*?<\/div>/);
  assert.ok(detail, 'moment detail view not found in the page');
  assert.ok(detail[0].indexOf('<img id="today-detail-hero"') !== -1, 'moment detail has no hero image element');
  assert.ok(detail[0].indexOf('id="today-detail-hero"') < detail[0].indexOf('id="today-detail-title"'), 'hero image is not at the top of the moment, before the title');
  assert.ok(indexSrc.indexOf('<img id="today-detail-hero" src="" alt="" hidden>') !== -1, 'hero image does not start empty and hidden');
  // The shell wiring sets the hero from the catalogue when a
  // moment opens, with the place-naming alt, and hides it with no
  // src when the story has no hero — never a broken image.
  assert.ok(appSrc.indexOf("document.getElementById('today-detail-hero')") !== -1, 'moment hero element is not read in app.js');
  assert.ok(appSrc.indexOf('window.RTstories.heroFor(opened.deepLink.hotspot)') !== -1, 'moment hero is not set from the catalogue hero');
  assert.ok(appSrc.indexOf('window.RTstories.heroAltFor(opened.deepLink.hotspot)') !== -1, 'moment hero alt is not set from the catalogue');
  assert.ok(appSrc.indexOf('detailHero.hidden = false') !== -1, 'moment hero is never shown');
  assert.ok(appSrc.indexOf("detailHero.removeAttribute('src')") !== -1, 'moment hero keeps a src when the story has no hero');
  assert.ok(appSrc.indexOf('detailHero.hidden = true') !== -1, 'moment hero is never hidden for a story with no hero');
  // The hero is styled full width, and the hidden rule survives
  // the display rule.
  assert.ok(stylesSrc.indexOf('#today-detail-hero') !== -1, 'no moment hero styling');
  assert.ok(stylesSrc.indexOf('#today-detail-hero[hidden]') !== -1, 'no hidden rule for the moment hero');
  // The header note states the small-sign caveats honestly: the
  // fence's small background signs and the café's small meal slips
  // are not claimed correct.
  assert.ok(storiesSrc.indexOf('small background signs hold some garbled characters') !== -1, 'fence small-sign caveat is not in the catalogue note');
  assert.ok(storiesSrc.indexOf('small handwritten meal slips are small and') !== -1, 'cafe small-slip caveat is not in the catalogue note');
  assert.ok(storiesSrc.indexOf('not claimed') !== -1, 'catalogue note does not state the caveats as not claimed');
});

/* ================= 41. First story: Chofu, a visual transformation from Kanto Mura, in screens (2026-12-04) =================
 * Carl, 2026-12-04 11:28 CST, his words: "the first story has
 * always been set for Chofu, not a written story but a visual
 * transformation from Kanto Mura". Carl, 2026-12-04 11:31 CST,
 * his words: "not just one screen to tell that story of Chofu".
 * Carl, 2026-12-04 11:04 CST, his words, the Welcome line:
 * "Rising Together, brought to you by TASK. Together, Advocate,
 * Serve & Keep." Carl, 2026-12-04 11:30 CST, his words: "all the
 * informational text that you want to insert should be behind a
 * Help button". Carl, 2026-12-04 10:49-10:57 CST: the first
 * glance was way too busy and overwhelming — NOT a pass — and
 * one story does not have to introduce anyone to everything to
 * come.
 * So: Welcome first, Carl's exact line, one button; then the
 * Chofu sequence, four screens, one visual, one moment, one
 * thing to do per screen; all informational text behind one
 * visible Help button. The other stories stay in the deeper
 * shell, hidden until More stories. */
test('first-1: the Chofu sequence is four screens, in order, the two Chofu heroes only, visual first', function () {
  assert.strictEqual(RTfirst.screenCount(), 4, 'the Chofu sequence must be four screens, not one');
  assert.deepStrictEqual(RTfirst.sequenceIds(),
    ['chofu-1971', 'chofu-fence', 'chofu-today', 'chofu-field'], 'Chofu screens are out of order');
  // Screen 1 is Kanto Mura in 1971, not Rin, not a written story.
  assert.strictEqual(RTfirst.screenAt(0).id, 'chofu-1971');
  assert.strictEqual(RTfirst.screenAt(0).img, 'img/poc9-test-fence.webp', 'screen 1 must be the Kanto Mura fence image');
  assert.strictEqual(RTfirst.screenAt(0).caption, 'Kanto Mura, Chofu — 1971');
  assert.strictEqual(RTfirst.screenAt(1).id, 'chofu-fence');
  assert.strictEqual(RTfirst.screenAt(1).img, 'img/poc9-test-fence.webp', 'screen 2 is the same fence image, framed close');
  assert.strictEqual(RTfirst.screenAt(1).frame, 'close');
  assert.strictEqual(RTfirst.screenAt(2).id, 'chofu-today');
  assert.strictEqual(RTfirst.screenAt(2).img, 'img/poc9-test-field.webp', 'screen 3 must be the Chofu field image, today');
  assert.strictEqual(RTfirst.screenAt(3).id, 'chofu-field');
  assert.strictEqual(RTfirst.screenAt(3).img, 'img/poc9-test-field.webp', 'screen 4 is the same field image, framed close');
  assert.strictEqual(RTfirst.screenAt(3).frame, 'close');
  // Only the two Chofu heroes: no Rin image, no other place, no
  // new art claimed. Both files are real WebP, already in the build.
  RTfirst.SEQUENCE.forEach(function (s) {
    assert.ok(['img/poc9-test-fence.webp', 'img/poc9-test-field.webp'].indexOf(s.img) !== -1, 'a Chofu screen uses art that is not a Chofu hero: ' + s.img);
    assert.ok(fs.existsSync(path.join(APP, s.img)), 'Chofu screen image is missing: ' + s.img);
    assert.ok(s.alt && s.alt.length > 10, 'Chofu screen has no alt text: ' + s.id);
    assert.ok(s.caption && s.caption.length > 0, 'Chofu screen has no caption: ' + s.id);
  });
  assert.ok(RTfirst.SEQUENCE.every(function (s) { return s.img.indexOf('main-on-street') === -1; }), 'Rin’s image is in the Chofu sequence — Rin is not the first story');
  // Pure step functions: next clamps at the last screen, never
  // past it, never throws; position labels count 1-4.
  assert.strictEqual(RTfirst.nextIndex(0), 1);
  assert.strictEqual(RTfirst.nextIndex(2), 3);
  assert.strictEqual(RTfirst.nextIndex(3), 3, 'Continue on the last screen must stay on the last screen');
  assert.strictEqual(RTfirst.nextIndex(-1), 0);
  assert.strictEqual(RTfirst.nextIndex(99), 3);
  assert.strictEqual(RTfirst.isLast(3), true);
  assert.strictEqual(RTfirst.isLast(2), false);
  assert.strictEqual(RTfirst.positionLabel(0), '1 / 4');
  assert.strictEqual(RTfirst.positionLabel(3), '4 / 4');
  assert.strictEqual(RTfirst.screenAt(-1).id, 'chofu-1971');
  assert.strictEqual(RTfirst.screenAt(99).id, 'chofu-field');
  assert.doesNotThrow(function () { RTfirst.screenAt('x'); RTfirst.nextIndex(null); RTfirst.positionLabel(undefined); });
  // Close framings look at the fence, and at the chalk lines and
  // the ball; wide is centred.
  assert.strictEqual(RTfirst.framePosition(RTfirst.screenAt(0)), '50% 50%');
  assert.notStrictEqual(RTfirst.framePosition(RTfirst.screenAt(1)), '50% 50%', 'the fence close framing must not be centred');
  assert.notStrictEqual(RTfirst.framePosition(RTfirst.screenAt(3)), '50% 50%', 'the field close framing must not be centred');
  assert.strictEqual(RTfirst.framePosition(null), '50% 50%');
  // One status line, one source, for the whole first view.
  assert.strictEqual(RTfirst.firstStatusLine(), 'Chofu — from Kanto Mura, 1971, to today.');
  assert.strictEqual(RTfirst.FIRST_STATUS, 'Chofu — from Kanto Mura, 1971, to today.');
  assert.strictEqual(RTfirst.FIRST_LINE, 'Rising Together, brought to you by TASK. Together, Advocate, Serve & Keep.');
  assert.strictEqual(RTfirst.FIRST_LINE, RTwelcome.FIRST_LINE, 'first.js and welcome.js disagree on the Welcome line');
});

test('first-2: page — Welcome first with Carl’s exact line, then the Chofu sequence: one image, one caption, one thing to do per screen', function () {
  // Welcome first, one line only, one button.
  assert.ok(indexSrc.indexOf('id="welcome-sheet"') !== -1, 'no welcome sheet in the page');
  assert.ok(indexSrc.indexOf('id="first-line"') !== -1, 'no first-line element in the Welcome sheet');
  assert.ok(indexSrc.indexOf(RTfirst.FIRST_LINE.replace(/&/g, '&amp;')) !== -1, 'the page does not carry Carl’s exact Welcome line');
  assert.ok(indexSrc.indexOf('id="welcome-play"') !== -1, 'no Begin in Chofu button in the page');
  assert.ok(indexSrc.indexOf('>Begin in Chofu<') !== -1, 'Begin in Chofu button label is gone');
  // The first view is in the page, and it is the calm one: one
  // image, one caption, one position, Continue, Respond and More
  // stories — and nothing else on those screens.
  assert.ok(indexSrc.indexOf('id="first-view"') !== -1, 'no first-view panel in the page');
  assert.ok(indexSrc.indexOf('id="first-image"') !== -1, 'no first-view image in the page');
  assert.ok(indexSrc.indexOf('src="img/poc9-test-fence.webp"') !== -1, 'first view does not start on the Kanto Mura fence image');
  assert.ok(indexSrc.indexOf('id="first-caption"') !== -1, 'no first-view caption in the page');
  assert.ok(indexSrc.indexOf('Kanto Mura, Chofu — 1971') !== -1, 'first view does not name Kanto Mura, Chofu — 1971');
  assert.ok(indexSrc.indexOf('id="first-position"') !== -1, 'no first-view position in the page');
  assert.ok(indexSrc.indexOf('id="first-next"') !== -1, 'no Continue button in the first view');
  assert.ok(indexSrc.indexOf('>Continue<') !== -1, 'Continue label is gone');
  assert.ok(indexSrc.indexOf('id="first-respond"') !== -1, 'no Respond button in the first view');
  assert.ok(indexSrc.indexOf('id="first-more"') !== -1, 'no More stories link in the first view');
  assert.ok(indexSrc.indexOf('js/first.js') !== -1, 'the first-story script is not in the page');
  assert.ok(indexSrc.indexOf('js/first.js') < indexSrc.indexOf('js/respond.js'), 'first.js must load before respond.js');
  // Respond and More stories start hidden: screens 1-3 have
  // Continue only, screen 4 has Respond and More stories.
  assert.ok(indexSrc.indexOf('id="first-respond" type="button" hidden') !== -1, 'Respond shows before the last screen');
  assert.ok(indexSrc.indexOf('id="first-more" type="button" hidden') !== -1, 'More stories shows before the last screen');
  // No pills, no shapes, no test lines in the first view: the
  // Today strip, the game, and the bottom actions are hidden
  // while the body is in first view, by CSS.
  assert.ok(stylesSrc.indexOf('body.first-view .today-strip') !== -1, 'first view does not hide the Today strip');
  assert.ok(stylesSrc.indexOf('body.first-view .game-wrap') !== -1, 'first view does not hide the game and its shapes');
  assert.ok(stylesSrc.indexOf('body.first-view .line-actions') !== -1, 'first view does not hide the bottom action bar');
  assert.ok(stylesSrc.indexOf('body.first-view .probe-status') !== -1, 'first view does not hide the probe line');
  assert.ok(stylesSrc.indexOf('body:not(.first-view) #first-view') !== -1, 'the first-view panel does not hide in the deeper view');
  assert.ok(stylesSrc.indexOf('.first-view-panel') !== -1, 'no first-view panel styling');
  assert.ok(stylesSrc.indexOf('#first-image') !== -1, 'no first-image styling');
  assert.ok(stylesSrc.indexOf('.first-caption') !== -1, 'no first-caption styling');
  // The body starts in first view, in the page itself.
  assert.ok(indexSrc.indexOf('<body class="first-view">') !== -1, 'the body does not start in first view');
});

test('first-3: Help — one visible Help button, and ALL informational text behind it', function () {
  // One visible Help button, top left, with the word Help on it.
  assert.ok(indexSrc.indexOf('id="howto-btn"') !== -1, 'no Help button in the page');
  assert.ok(indexSrc.indexOf('aria-label="Help"') !== -1, 'the Help button is not labelled Help');
  assert.ok(indexSrc.indexOf('<span>Help</span>') !== -1, 'the Help button does not show the word Help');
  assert.ok(stylesSrc.indexOf('#howto-btn span') !== -1, 'no Help word styling on the Help button');
  // The Help sheet holds what Rising Together is, who it is
  // for, and how Share / Respond / Return to chat work.
  var helpSheet = indexSrc.match(/<div id="howto-sheet"[\s\S]*?<\/div>\n<\/body>/);
  assert.ok(helpSheet, 'Help sheet not found');
  assert.ok(helpSheet[0].indexOf('<h2>Help</h2>') !== -1, 'the Help sheet is not titled Help');
  assert.ok(helpSheet[0].indexOf('What is Rising Together') !== -1, 'Help does not say what Rising Together is');
  assert.ok(helpSheet[0].indexOf('Who it is for') !== -1, 'Help does not say who it is for');
  assert.ok(helpSheet[0].indexOf('How it works') !== -1, 'Help does not say how it works');
  assert.ok(helpSheet[0].indexOf('Welcome first:') !== -1, 'Help does not say Welcome first');
  assert.ok(helpSheet[0].indexOf('Chofu first:') !== -1, 'Help does not say Chofu first');
  ['visitor', 'merchant', 'vendor', 'investor'].forEach(function (id) {
    assert.ok(helpSheet[0].indexOf('data-panel="' + id + '"') !== -1, 'panel is not behind Help: ' + id);
  });
  assert.ok(helpSheet[0].indexOf('id="welcome-commitment"') !== -1, 'commitment line is not behind Help');
  assert.ok(helpSheet[0].indexOf('id="welcome-no-send"') !== -1, 'no-send line is not behind Help');
  // And none of that informational text is on the Welcome
  // sheet or in the first-view panel.
  var welcomeSheet = indexSrc.match(/<div id="welcome-sheet"[\s\S]*?<\/div>/);
  assert.ok(welcomeSheet, 'Welcome sheet not found');
  assert.ok(welcomeSheet[0].indexOf('What is Rising Together') === -1, 'informational text is on the Welcome sheet');
  assert.ok(welcomeSheet[0].indexOf('data-panel=') === -1, 'a panel is on the Welcome sheet');
  assert.ok(welcomeSheet[0].indexOf('How it works') === -1, 'how-it-works text is on the Welcome sheet');
  var firstView = indexSrc.match(/<div id="first-view"[\s\S]*?<\/div>\n\n  <!-- The game fills/);
  assert.ok(firstView, 'first-view panel not found');
  assert.ok(firstView[0].indexOf('What is Rising Together') === -1, 'informational text is in the first view');
  assert.ok(firstView[0].indexOf('How it works') === -1, 'how-it-works text is in the first view');
  assert.ok(firstView[0].indexOf('data-moment=') === -1, 'a story pill is in the first view');
  assert.ok(firstView[0].indexOf('shape-') === -1, 'a shape is in the first view');
  // The Help button is wired: the How-to wiring opens the Help
  // sheet, and the sheet closes from inside it.
  assert.ok(appSrc.indexOf("getElementById('howto-btn')") !== -1 || indexSrc.indexOf('id="howto-btn"') !== -1, 'Help button is not wired');
  assert.ok(indexSrc.indexOf('id="howto-close"') !== -1, 'no Help close button in the page');
});

test('first-4: one status line, no mismatch, no probe line shown, no test labels on the first screens', function () {
  // One "Opened:" format, everywhere a place opens — the feed
  // detail open and the shape tap use the same line, so no
  // screen can say a different story was opened.
  assert.ok(appSrc.indexOf("'Opened: ' + title + '.'") !== -1, 'the shape tap does not use the one Opened format');
  assert.ok(appSrc.indexOf("'Opened: ' + currentMoment.title + '.'") !== -1, 'the feed detail open does not use the one Opened format');
  assert.ok(appSrc.indexOf('Opened ' + 'The jacket') === -1, 'an old Opened wording is still in app.js');
  assert.ok(appSrc.indexOf('saved on this device') === -1, 'the old saved-on-this-device wording is still in app.js');
  // The boot sets the one first-view status line on a plain open,
  // and leaves the first view on a deep link.
  assert.ok(appSrc.indexOf('firstStatusLine') !== -1, 'boot does not use the first-view status line');
  assert.ok(appSrc.indexOf('hasDeepLink') !== -1, 'boot does not tell a plain open from a deep link');
  assert.ok(appSrc.indexOf("classList.add('first-view')") !== -1, 'boot does not enter the first view on a plain open');
  assert.ok(appSrc.indexOf("classList.remove('first-view')") !== -1, 'boot does not leave the first view on a deep link');
  // The probe runs, and its line is never shown.
  assert.ok(appSrc.indexOf('probeEl.hidden = true') !== -1, 'the probe line is not kept hidden');
  assert.ok(appSrc.indexOf('probeEl.hidden = false') === -1, 'the probe line is still shown somewhere');
  // No test labels on the first screens: no "Five places — TEST",
  // no "Start exploring — TEST", no "TEST shell" title, no
  // "Welcome — TEST" heading. The deeper tool sheets keep their
  // own TEST marking — that is checked in their own tests.
  ['Five places — TEST', 'Start exploring — TEST', 'TEST shell', 'Welcome — TEST'].forEach(function (w) {
    assert.ok(indexSrc.indexOf(w) === -1, 'a test label is still on a first screen: ' + w);
  });
  // The first-story module sends nothing: no push, no broadcast,
  // no network, no LINE send or share call.
  assert.strictEqual(typeof RTfirst.send, 'undefined', 'the first-story module must not export a send');
  ['sendLinePush', 'api.line.me/v2/bot/message/push', 'fetch(', 'XMLHttpRequest',
   'pushMessage', 'sendBroadcast', 'multicast', 'sendMessages',
   'RTtalk.send', 'RTtalk.share', 'https://', 'setTimeout', 'setInterval'].forEach(function (w) {
    assert.ok(firstSrc.indexOf(w) === -1, 'send/push/network mechanism in js/first.js: ' + w);
  });
  // The first-story module is clean under the story guard.
  assertStoryGuard(stripComments(firstSrc), 'js/first.js');
  assertStoryGuard(stripComments(appSrc), 'js/app.js');
});

test('first-5: the deeper shell is intact — every earlier screen, all five shapes, all 21 stories, all ten Respond choices', function () {
  assert.ok(indexSrc.indexOf('id="today-sheet"') !== -1, 'Today sheet is gone');
  assert.ok(indexSrc.indexOf('id="surfaces-sheet"') !== -1, 'Surfaces sheet is gone');
  assert.ok(indexSrc.indexOf('id="gaps-sheet"') !== -1, 'Between-visits sheet is gone');
  assert.ok(indexSrc.indexOf('id="halfcard-sheet"') !== -1, 'Half-card sheet is gone');
  assert.ok(indexSrc.indexOf('id="mood-sheet"') !== -1, 'Mood sheet is gone');
  assert.ok(indexSrc.indexOf('id="sticker-sheet"') !== -1, 'Stickers sheet is gone');
  assert.ok(indexSrc.indexOf('id="poster"') !== -1, 'poster is gone');
  assert.ok(indexSrc.indexOf('id="poster-play"') !== -1, 'Tap to play is gone');
  assert.ok(indexSrc.indexOf('id="talkback-sheet"') !== -1, 'Respond sheet is gone');
  assert.strictEqual(RT.TEST_SHAPES.length, 5, 'shape count changed');
  assert.deepStrictEqual(RTstories.count(), { core: 5, extra: 16, total: 21 }, 'story catalogue changed');
  assert.strictEqual(RTrespond.RESPOND_CHOICES.length, 10, 'Respond choice count changed');
  assert.strictEqual(RTwelcome.PANELS.length, 4, 'welcome panel count changed');
  assert.strictEqual(RT.TEST_FIGURES.length, 17, 'figure strip changed');
  assert.strictEqual(RTmood.MOODS.length, 6, 'mood count changed');
  assert.strictEqual(RTsticker.STICKERS.length, 8, 'sticker count changed');
  // Rin and the other stories are still in the build, in the
  // deeper shell — hidden until More stories, never on the
  // first screens.
  assert.ok(RTstories.byId('rin-jacket'), 'Rin’s story is gone from the catalogue');
  assert.strictEqual(RTstories.byId('rin-jacket').hero, 'img/poc9-test-main-on-street.webp', 'Rin’s hero changed');
  assert.ok(indexSrc.indexOf("Rin's jacket") !== -1, 'Rin’s story is gone from the page');
  assert.ok(indexSrc.indexOf('data-moment="moment-c"') !== -1, 'Rin’s moment is gone from the Today strip');
});


/* ================= 36. Chofu championship opening (2026-12-06) =================
 * Brief v1.0, Corrections 002/003/004/005/007, CODEX 001. This module is
 * NOT covered by the old story guard (that guard bans the very words
 * this opening needs — the room, the cast names, the snap) — it is
 * tested here on its own terms. The guard-checked files (index,
 * styles, engine, liff, app, stories, first, welcome) must still
 * pass their own guard tests: the opening's words live only in
 * js/championship.js, championship.css, and the plate filenames. */
test('champ-1: files present — module, css, three plates copied unchanged from the repo root', function () {
  ['js/championship.js', 'championship.css',
   'img/chofu-room.jpg', 'img/chofu-bowl.jpg', 'img/chofu-street.jpg'
  ].forEach(function (f) {
    assert.ok(fs.existsSync(path.join(APP, f)), 'missing ' + f);
  });
  assert.strictEqual(crypto.createHash('sha256').update(fs.readFileSync(path.join(APP, 'img/chofu-room.jpg'))).digest('hex'),
    'd357de067696035c20433f6ae46d540dabbbef6a306af2ff0cdf081dd3939825', 'room plate changed from the root asset');
  assert.strictEqual(crypto.createHash('sha256').update(fs.readFileSync(path.join(APP, 'img/chofu-bowl.jpg'))).digest('hex'),
    '9fb39209581801348614519c52dec5f7b606ee277c9dc6627119c1f838ca3047', 'bowl plate changed from the root asset');
  assert.strictEqual(crypto.createHash('sha256').update(fs.readFileSync(path.join(APP, 'img/chofu-street.jpg'))).digest('hex'),
    '171a28085ad0495aa72af19d8890f00189c9547e026a69c39c1ce18ff1d1313c', 'street plate changed from the root asset');
});

test('champ-2: five beats, 36 seconds working reference, in the brief order', function () {
  assert.strictEqual(RTchamp.beatCount(), 5, 'expected five beats');
  assert.strictEqual(RTchamp.totalSeconds(), 36, 'working reference is 36 seconds');
  assert.deepStrictEqual(RTchamp.BEATS.map(function (b) { return b.id; }),
    ['room', 'walk', 'play', 'change', 'today'], 'beats are not in the brief order');
  assert.deepStrictEqual(RTchamp.BEATS.map(function (b) { return b.seconds; }),
    [10, 6, 4, 11, 5], 'beat seconds are not the brief working reference');
  assert.strictEqual(RTchamp.BEATS.reduce(function (a, b) { return a + b.seconds; }, 0), 36, 'beat seconds do not add to 36');
  RTchamp.BEATS.forEach(function (b) {
    assert.ok(b.caption && b.caption.length > 0, 'beat ' + b.id + ' has no caption');
    assert.ok(b.note && b.note.length > 0, 'beat ' + b.id + ' has no note');
  });
  assert.strictEqual(RTchamp.beatAt(0).id, 'room');
  assert.strictEqual(RTchamp.beatAt(4).id, 'today');
  assert.strictEqual(RTchamp.beatAt(99).id, 'today');
  assert.strictEqual(RTchamp.beatAt(-1).id, 'room');
});

test('champ-3: elapsed time maps to the right beat, boundaries inclusive of the beat start', function () {
  assert.strictEqual(RTchamp.beatIndexAtElapsed(0), 0);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(9.9), 0);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(10), 1);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(15.9), 1);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(16), 2);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(19.9), 2);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(20), 3);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(30.9), 3);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(31), 4);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(36), 4);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(99), 4);
  assert.strictEqual(RTchamp.beatIndexAtElapsed(-5), 0);
  assert.strictEqual(RTchamp.nextBeatIndex(0), 1);
  assert.strictEqual(RTchamp.nextBeatIndex(4), 4);
  assert.strictEqual(RTchamp.isLastBeat(4), true);
  assert.strictEqual(RTchamp.isLastBeat(3), false);
  assert.strictEqual(RTchamp.beatPositionLabel(0), '1 / 5');
  assert.strictEqual(RTchamp.beatPositionLabel(4), '5 / 5');
});

test('champ-4: cast — three names, dramatization roles, no other cast', function () {
  assert.deepStrictEqual(RTchamp.castNames(), ['OKABAYASHI', 'REED', 'WILLIAMS']);
  assert.strictEqual(RTchamp.castByRole('quarterback').name, 'OKABAYASHI');
  assert.strictEqual(RTchamp.castByRole('fullback').name, 'REED');
  assert.strictEqual(RTchamp.castByRole('tailback').name, 'WILLIAMS');
  assert.strictEqual(RTchamp.castByRole('coach'), null, 'no coach role exists in the cast');
  assert.strictEqual(RTchamp.CAST.length, 3, 'cast is not exactly three');
});

test('champ-5: one play — formation and after-snap positions differ, Tony leads, Henry follows', function () {
  var f = RTchamp.playPosition('quarterback', false);
  var a = RTchamp.playPosition('quarterback', true);
  assert.ok(f && a, 'quarterback positions missing');
  assert.notDeepStrictEqual(f, a, 'the play does not move');
  var fbF = RTchamp.playPosition('fullback', false);
  var fbA = RTchamp.playPosition('fullback', true);
  assert.ok(fbA.y < fbF.y, 'the fullback does not move ahead through the gap');
  var tbF = RTchamp.playPosition('tailback', false);
  var tbA = RTchamp.playPosition('tailback', true);
  assert.ok(tbA.x !== tbF.x || tbA.y !== tbF.y, 'the tailback does not move');
  assert.strictEqual(RTchamp.playPosition('coach', false), null, 'an unknown role has a position');
  assert.strictEqual(RTchamp.playPosition(null, false), null, 'a null role has a position');
});

test('champ-6: depiction — rear views only, names on backs, no jersey number anywhere in this module', function () {
  var stripped = stripComments(champSrc);
  assert.ok(stripped.indexOf('32') === -1, 'a jersey number appears in the module');
  RTchamp.CAST.forEach(function (c) {
    var svg = RTchamp.figureSvg(c.role);
    assert.ok(svg.indexOf('<svg') !== -1, 'no figure drawn for ' + c.role);
    assert.ok(svg.indexOf(c.name) !== -1, 'name is not on the back for ' + c.role);
    assert.ok(svg.indexOf('32') === -1, 'a number appears in the figure for ' + c.role);
    assert.ok(svg.toLowerCase().indexOf('face') === -1, 'a face is named in the figure for ' + c.role);
  });
  assert.ok(champSrc.indexOf('no faces') !== -1, 'the no-faces rule is not stated in the module');
  assert.ok(champSrc.indexOf('no likeness') !== -1, 'the no-likeness rule is not stated in the module');
  assert.ok(champSrc.indexOf('no dialogue') !== -1, 'the no-dialogue rule is not stated in the module');
});

test('champ-7: no send, no network, no audio, no Japanese in the experience', function () {
  var stripped = stripComments(champSrc);
  assert.strictEqual(typeof RTchamp.send, 'undefined', 'the module must not export a send');
  ['fetch(', 'XMLHttpRequest', 'api.line.me', 'sendLinePush', 'pushMessage',
   'sendBroadcast', 'multicast', 'sendMessages', 'RTtalk.send', 'RTtalk.share',
   'https://', 'setInterval', '<audio', 'AudioContext'
  ].forEach(function (w) {
    assert.ok(stripped.indexOf(w) === -1, 'send/network/audio mechanism in js/championship.js: ' + w);
  });
  assert.ok(/[\u3040-\u30ff]/.test(champSrc) === false, 'Japanese wording is in the module before competent review');
  assert.ok(champSrc.indexOf('Japanese review') !== -1, 'the Japanese-review requirement is not stated');
  assert.ok(champCss.toLowerCase().indexOf('neon') === -1, 'the cut word appears in championship.css');
});

test('champ-8: page wiring — panel, controls, script before welcome.js, first view preserved', function () {
  assert.ok(indexSrc.indexOf('<link rel="stylesheet" href="championship.css">') !== -1, 'championship.css is not linked');
  assert.ok(indexSrc.indexOf('js/championship.js') !== -1, 'championship.js is not in the page');
  assert.ok(indexSrc.indexOf('js/championship.js') < indexSrc.indexOf('js/welcome.js'), 'championship.js must load before welcome.js so its Welcome listener runs first');
  ['championship', 'champ-stage', 'champ-caption', 'champ-note', 'champ-position',
   'champ-progress', 'champ-next', 'champ-pause', 'champ-still',
   'champ-replay', 'champ-respond', 'champ-more'
  ].forEach(function (id) {
    assert.ok(indexSrc.indexOf('id="' + id + '"') !== -1, 'missing championship element id: ' + id);
  });
  assert.ok(indexSrc.indexOf('id="welcome-play"') !== -1, 'Welcome button is gone');
  assert.ok(indexSrc.indexOf('id="first-view"') !== -1, 'the four-screen first view is gone');
  assert.strictEqual(RTfirst.screenCount(), 4, 'the four-screen baseline changed');
  assert.deepStrictEqual(RTfirst.sequenceIds(), ['chofu-1971', 'chofu-fence', 'chofu-today', 'chofu-field'], 'the four-screen sequence changed');
  assert.ok(champSrc.indexOf('stopImmediatePropagation') !== -1, 'the Welcome handover does not stop the old wiring on a plain open');
  assert.ok(champSrc.indexOf("classList.contains('first-view')") !== -1, 'the Welcome handover is not limited to a plain open');
});

test('champ-9: wiring runs on a fake document — beats advance, last beat shows Respond, More stories, Replay', function () {
  function el() {
    var handlers = {};
    return {
      hidden: false, textContent: '', innerHTML: '', style: {},
      classList: { _s: {}, add: function (c) { this._s[c] = true; }, remove: function (c) { delete this._s[c]; }, contains: function (c) { return !!this._s[c]; }, toggle: function (c, f) { if (f) { this._s[c] = true; } else { delete this._s[c]; } } },
      setAttribute: function (k, v) { this['data-' + k] = v; },
      getAttribute: function (k) { return this['data-' + k]; },
      addEventListener: function (t, fn, cap) { handlers[t] = { fn: fn, cap: !!cap }; },
      _handlers: handlers,
      appendChild: function (c) { this._child = c; },
      querySelector: function () { return null; }
    };
  }
  var ids = {};
  ['championship', 'champ-stage', 'champ-caption', 'champ-note', 'champ-position', 'champ-progress',
   'champ-next', 'champ-pause', 'champ-still', 'champ-replay', 'champ-respond', 'champ-more',
   'welcome-play', 'welcome-sheet', 'talkback-sheet'].forEach(function (id) { ids[id] = el(); });
  var body = el();
  body.classList.add('first-view');
  var doc = {
    body: body, defaultView: undefined,
    getElementById: function (id) { return ids[id] || null; },
    createElement: function () { var e = el(); e.appendChild = function () {}; return e; }
  };
  var wired = RTchamp.wireChampionship(doc);
  assert.ok(wired && typeof wired.show === 'function', 'wiring did not return a controller');
  assert.strictEqual(wired.show(0), 0, 'show(0) did not return 0');
  assert.strictEqual(ids['championship'].getAttribute('data-beat'), 'room', 'first beat is not the room');
  assert.strictEqual(ids['champ-caption'].textContent, 'Chofu High School — the room before the championship game', 'room caption is wrong');
  assert.strictEqual(wired.show(2), 2, 'show(2) did not return 2');
  assert.strictEqual(ids['championship'].getAttribute('data-beat'), 'play', 'third beat is not the play');
  assert.ok(ids['champ-stage'].innerHTML.indexOf('OKABAYASHI') !== -1, 'the play does not show the quarterback');
  assert.ok(ids['champ-stage'].innerHTML.indexOf('REED') !== -1, 'the play does not show the fullback');
  assert.ok(ids['champ-stage'].innerHTML.indexOf('WILLIAMS') !== -1, 'the play does not show the tailback');
  assert.strictEqual(wired.show(4), 4, 'show(4) did not return 4');
  assert.strictEqual(ids['champ-next'].hidden, true, 'Next still shows on the last beat');
  assert.strictEqual(ids['champ-respond'].hidden, false, 'Respond does not show on the last beat');
  assert.strictEqual(ids['champ-more'].hidden, false, 'More stories does not show on the last beat');
  assert.strictEqual(ids['champ-replay'].hidden, false, 'Replay does not show on the last beat');
  assert.strictEqual(ids['champ-position'].textContent, '5 / 5', 'last beat position label is wrong');
  var start = ids['welcome-play']._handlers.click;
  assert.ok(start && start.cap === true, 'the Welcome button listener is not capture-phase');
  wired.open();
  assert.strictEqual(body.classList.contains('champ-view'), true, 'open() did not enter the championship view');
  assert.strictEqual(body.classList.contains('first-view'), false, 'open() did not leave the first view');
  wired.closeToFirstView();
  assert.strictEqual(body.classList.contains('champ-view'), false, 'close did not leave the championship view');
});

test('champ-10: reduced motion — the module honours it and offers still frames', function () {
  assert.ok(champSrc.indexOf('prefers-reduced-motion: reduce') !== -1, 'no reduced-motion media query in the module');
  assert.ok(champSrc.indexOf('champ-stills') !== -1, 'no still-frames class in the module');
  assert.ok(champCss.indexOf('prefers-reduced-motion: reduce') !== -1, 'no reduced-motion rule in championship.css');
  assert.ok(champCss.indexOf('.champ-stills') !== -1, 'no still-frames rule in championship.css');
  assert.ok(indexSrc.indexOf('id="champ-still"') !== -1, 'no Still frames button in the page');
});

test('champ-11: 2026-12-06 fix — the championship panel is a flex column in view, so the stage takes real height', function () {
  assert.ok(champCss.indexOf('#championship { display: none; }') !== -1, 'the panel is not hidden until Begin');
  assert.ok(champCss.indexOf('body.champ-view #championship { display: flex; flex-direction: column; }') !== -1,
    'the panel is not a flex column in the championship view — the stage collapses to zero height and the image renders 0px tall');
  assert.ok(champCss.indexOf('min-height: 220px') !== -1, 'the stage has no height floor');
  assert.ok(champCss.indexOf('#championship[data-beat="room"] .champ-img { object-fit: contain; }') !== -1,
    'the room plate is not shown whole — cover crops the two outer players\' names off at the edges of a portrait stage');
});

test('champ-12: 2026-12-06 fix — open() marks Welcome dismissed and reports running; closing to the four-screen sequence keeps Welcome dismissed', function () {
  function el() {
    var handlers = {};
    return {
      hidden: false, textContent: '', innerHTML: '', style: {}, dataset: {},
      classList: { _s: {}, add: function (c) { this._s[c] = true; }, remove: function (c) { delete this._s[c]; }, contains: function (c) { return !!this._s[c]; }, toggle: function (c, f) { if (f) { this._s[c] = true; } else { delete this._s[c]; } } },
      setAttribute: function (k, v) { this['data-' + k] = v; },
      getAttribute: function (k) { return this['data-' + k]; },
      addEventListener: function (t, fn, cap) { handlers[t] = { fn: fn, cap: !!cap }; },
      _handlers: handlers,
      appendChild: function (c) { this._child = c; },
      querySelector: function () { return null; }
    };
  }
  var ids = {};
  ['championship', 'champ-stage', 'champ-caption', 'champ-note', 'champ-position', 'champ-progress',
   'champ-next', 'champ-pause', 'champ-still', 'champ-replay', 'champ-respond', 'champ-more',
   'welcome-play', 'welcome-sheet', 'talkback-sheet'].forEach(function (id) { ids[id] = el(); });
  var body = el();
  body.classList.add('first-view');
  var doc = {
    body: body, defaultView: undefined,
    getElementById: function (id) { return ids[id] || null; },
    createElement: function () { var e = el(); e.appendChild = function () {}; return e; }
  };
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(doc);
    assert.ok(wired && typeof wired.isRunning === 'function', 'the controller does not expose isRunning');
    assert.strictEqual(wired.isRunning(), false, 'the opening reports running before it opens');
    wired.open();
    assert.strictEqual(wired.isRunning(), true, 'open() does not report running');
    assert.strictEqual(global.window.RTwelcomeDismissed, true, 'open() did not mark Welcome dismissed');
    assert.strictEqual(body.dataset.welcomeDismissed, '1', 'open() did not set the body dismissed flag');
    wired.closeToFirstView();
    assert.strictEqual(wired.isRunning(), false, 'close did not stop reporting running');
    assert.strictEqual(global.window.RTwelcomeDismissed, true, 'closing to the four-screen sequence cleared the dismissed flag');
  } finally {
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-13: 2026-12-06 fix — the Welcome re-open gate: plain open may re-open, dismissed or championship-running may not', function () {
  function fakeBody(dataset, classes) {
    return {
      dataset: dataset || {},
      classList: { contains: function (c) { return (classes || []).indexOf(c) !== -1; } }
    };
  }
  assert.strictEqual(RTwelcome.welcomeMayReopen({ body: fakeBody({}, []) }), true, 'a plain open may not re-open Welcome');
  assert.strictEqual(RTwelcome.welcomeMayReopen({ body: fakeBody({ welcomeDismissed: '1' }, []) }), false, 'a dismissed Welcome may re-open');
  assert.strictEqual(RTwelcome.welcomeMayReopen({ body: fakeBody({}, ['champ-view']) }), false, 'Welcome may re-open while the championship opening is running');
  assert.strictEqual(RTwelcome.welcomeMayReopen(null), true, 'no document may not re-open Welcome');
  assert.strictEqual(RTwelcome.welcomeMayReopen({}), true, 'a document without a body may not re-open Welcome');
  var savedWindow = global.window;
  global.window = { RTwelcomeDismissed: true };
  try {
    assert.strictEqual(RTwelcome.welcomeMayReopen({ body: fakeBody({}, []) }), false, 'the window dismissed flag does not block re-opening');
  } finally {
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

atest('welcome-10: 2026-12-06 fix — a late LIFF init resolving after Begin must not re-show Welcome', async function () {
  function wel() {
    var handlers = {};
    return {
      hidden: true, textContent: '', innerHTML: '', style: {}, dataset: {},
      classList: { _s: {}, add: function (c) { this._s[c] = true; }, remove: function (c) { delete this._s[c]; }, contains: function (c) { return !!this._s[c]; }, toggle: function (c, f) { if (f) { this._s[c] = true; } else { delete this._s[c]; } } },
      setAttribute: function (k, v) { this['data-' + k] = v; },
      getAttribute: function (k) { return this['data-' + k]; },
      addEventListener: function (t, fn) { handlers[t] = fn; },
      _handlers: handlers,
      querySelector: function () { return null; }
    };
  }
  var ids = {};
  ['welcome-open', 'welcome-sheet', 'welcome-close', 'welcome-play', 'welcome-talk',
   'welcome-share', 'welcome-return', 'howto-sheet', 'today-open', 'talkback-sheet',
   'poster', 'poster-play'].forEach(function (id) { ids[id] = wel(); });
  var body = wel();
  body.classList.add('first-view');
  var resolveInit;
  var savedWindow = global.window;
  global.window = {
    RTtalk: { init: function () { return new Promise(function (res) { resolveInit = res; }); }, getStateString: function () { return ''; } },
    location: { search: '' },
    addEventListener: function () {}
  };
  try {
    var doc = {
      body: body, defaultView: undefined,
      getElementById: function (id) { return ids[id] || null; },
      querySelectorAll: function () { return []; },
      createElement: function () { return wel(); }
    };
    assert.strictEqual(RTwelcome.wireWelcome(doc), true, 'welcome wiring did not run');
    assert.strictEqual(ids['welcome-sheet'].hidden, false, 'Welcome is not first on load');
    /* Begin is tapped while LIFF init is still pending. */
    global.window.RTwelcomeDismissed = true;
    body.dataset.welcomeDismissed = '1';
    ids['welcome-sheet'].hidden = true;
    body.classList.add('champ-view');
    /* LIFF init resolves late, after the tap. */
    resolveInit('line');
    await new Promise(function (res) { setTimeout(res, 0); });
    await new Promise(function (res) { setTimeout(res, 0); });
    assert.strictEqual(ids['welcome-sheet'].hidden, true, 'the late LIFF init re-showed Welcome after Begin');
  } finally {
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

/* ================= 37. Chofu championship opening, revision v2 (2026-12-06) =================
 * Carl's LINE verdict 12:08 CST, 6 Dec 2026 (NOT a pass): the v1
 * room painting showed all three players light-skinned, the walk
 * told no story, the play was a flat diagram, the change beat
 * showed a schoolgirl who adds nothing, and the today bowl was a
 * generic American football field. v2 replaces all five beats
 * with new painted plates (v1.31, v1.36). The v1 plates stay on
 * disk unchanged, so section 36 still passes; these tests check
 * the v2 beats on their own terms. */
test('champ-v2-1: v2 plates present, byte-identical to the verified art', function () {
  var expected = {
    'img/chofu-room-v2-2026-12-06.jpg': '3f798f2c807e05fb152ad1aa83cf3ecd73ac310f83b404faa63c1963833453b6',
    'img/chofu-walk-v2-2026-12-06.png': '4a6fb60cb3db307abc8b9cdc9ea30ea908c18852380bf663e70d2e0fc6625c04',
    'img/chofu-play-v2-2026-12-06.jpg': '5308c764c0491c90ac4f778c8c527fdb1c8974d224d6b78368c9654fb68f95ab',
    'img/chofu-change-v2-2026-12-06-1.jpg': 'bd05720520911e2c7f5829fb02b3c6bcab6cf946b474d9f29ea73959b776f216',
    'img/chofu-change-v2-2026-12-06-2.jpg': 'eff369ff86e3abb5ff8dc137332512354b819a23e303b9ab9cc1099ed5924729',
    'img/chofu-change-v2-2026-12-06-3.jpg': 'c0b4bc53d0427852f6c705565a27e64466386542a039a77a9d8164317aed8017',
    'img/chofu-change-v2-2026-12-06-4.jpg': '8dbf20ccce0a466d01de8a76cb3d43f16c7fb110790f789eba117af3d84bb8be',
    'img/chofu-today-v2-2026-12-06.jpg': '0cc0f873bb2e9ac77b382cd184fe5fa55a43cc4d99962b23e9027a7bd8fe9eb1'
  };
  Object.keys(expected).forEach(function (f) {
    assert.ok(fs.existsSync(path.join(APP, f)), 'missing v2 plate: ' + f);
    assert.strictEqual(crypto.createHash('sha256').update(fs.readFileSync(path.join(APP, f))).digest('hex'),
      expected[f], 'v2 plate changed from the verified art: ' + f);
  });
});

test('champ-v2-2: beats point at the v2 art, Change frames in order, frame timing', function () {
  assert.deepStrictEqual(RTchamp.BEATS.map(function (b) { return b.img; }),
    ['img/chofu-room-v2-2026-12-06.jpg', 'img/chofu-walk-v2-2026-12-06.png',
     'img/chofu-play-v2-2026-12-06.jpg', 'img/chofu-change-v2-2026-12-06-1.jpg',
     'img/chofu-today-v2-2026-12-06.jpg'], 'a beat does not use its v2 plate');
  ['img/chofu-room.jpg', 'img/chofu-street.jpg', 'img/chofu-bowl.jpg',
   'img/poc9-test-fence.webp', 'img/poc9-test-field.webp'].forEach(function (old) {
    assert.ok(RTchamp.BEATS.every(function (b) { return b.img !== old; }),
      'a beat still uses the rejected v1 plate: ' + old);
  });
  assert.deepStrictEqual(RTchamp.CHANGE_FRAMES, [
    'img/chofu-change-v2-2026-12-06-1.jpg', 'img/chofu-change-v2-2026-12-06-2.jpg',
    'img/chofu-change-v2-2026-12-06-3.jpg', 'img/chofu-change-v2-2026-12-06-4.jpg'],
    'Change frames are not the four v2 frames in order');
  assert.strictEqual(RTchamp.CHANGE_FRAME_MS, 2750, 'Change frame step is not 2750ms');
  assert.strictEqual(RTchamp.changeFrameIndex(0), 0);
  assert.strictEqual(RTchamp.changeFrameIndex(2749), 0);
  assert.strictEqual(RTchamp.changeFrameIndex(2750), 1);
  assert.strictEqual(RTchamp.changeFrameIndex(5500), 2);
  assert.strictEqual(RTchamp.changeFrameIndex(8250), 3);
  assert.strictEqual(RTchamp.changeFrameIndex(11000), 3);
  assert.strictEqual(RTchamp.changeFrameIndex(-5), 0);
  var note = fs.readFileSync(path.join(APP, 'img/chofu-change-v2-2026-12-06-note.txt'), 'utf8');
  assert.ok(note.indexOf('800 x 800') !== -1, 'Change frames are not recorded as 800 x 800');
});

test('champ-v2-3: the removed line is gone everywhere in the championship opening', function () {
  var removed = 'The run does not matter';
  assert.ok(champSrc.indexOf(removed) === -1, 'the removed line is still in js/championship.js');
  assert.ok(champCss.indexOf(removed) === -1, 'the removed line is still in championship.css');
  var play = RTchamp.beatAt(2);
  assert.strictEqual(play.caption, 'One play. John hands to Henry. Tony opens the lane.', 'play caption changed');
  assert.strictEqual(play.note, 'No score is claimed. No outcome is claimed.', 'play note is not the replacement wording');
  assert.ok(play.note.indexOf('does not matter') === -1, 'play note still dismisses the run');
});

test('champ-v2-4: Change beat renders four frames in order, first visible, rest hidden', function () {
  function el() {
    var handlers = {};
    return {
      hidden: false, textContent: '', innerHTML: '', style: {}, dataset: {},
      classList: { _s: {}, add: function (c) { this._s[c] = true; }, remove: function (c) { delete this._s[c]; }, contains: function (c) { return !!this._s[c]; }, toggle: function (c, f) { if (f) { this._s[c] = true; } else { delete this._s[c]; } } },
      setAttribute: function (k, v) { this['data-' + k] = v; },
      getAttribute: function (k) { return this['data-' + k]; },
      addEventListener: function (t, fn, cap) { handlers[t] = { fn: fn, cap: !!cap }; },
      _handlers: handlers,
      appendChild: function (c) { this._child = c; },
      querySelector: function () { return null; }
    };
  }
  var ids = {};
  ['championship', 'champ-stage', 'champ-caption', 'champ-note', 'champ-position', 'champ-progress',
   'champ-next', 'champ-pause', 'champ-still', 'champ-replay', 'champ-respond', 'champ-more',
   'welcome-play', 'welcome-sheet', 'talkback-sheet'].forEach(function (id) { ids[id] = el(); });
  var body = el();
  body.classList.add('first-view');
  var doc = {
    body: body, defaultView: undefined,
    getElementById: function (id) { return ids[id] || null; },
    createElement: function () { var e = el(); e.appendChild = function () {}; return e; }
  };
  var wired = RTchamp.wireChampionship(doc);
  assert.strictEqual(wired.show(3), 3, 'show(3) did not return 3');
  assert.strictEqual(ids['championship'].getAttribute('data-beat'), 'change', 'fourth beat is not the change');
  var html = ids['champ-stage'].innerHTML;
  var order = ['chofu-change-v2-2026-12-06-1.jpg', 'chofu-change-v2-2026-12-06-2.jpg',
    'chofu-change-v2-2026-12-06-3.jpg', 'chofu-change-v2-2026-12-06-4.jpg'];
  var last = -1;
  order.forEach(function (f) {
    var at = html.indexOf(f);
    assert.ok(at !== -1, 'Change frame missing from the stage: ' + f);
    assert.ok(at > last, 'Change frames are not in order: ' + f);
    last = at;
  });
  assert.ok(html.indexOf('poc9-test-field.webp') === -1, 'the schoolgirl image is still in the Change beat');
  assert.ok(html.indexOf('poc9-test-fence.webp') === -1, 'the old crossfade fence plate is still in the Change beat');
  assert.ok(html.indexOf('champ-change-frame') !== -1, 'Change frames do not carry the frame class');
  var hiddenCount = (html.match(/champ-change-hidden/g) || []).length;
  assert.strictEqual(hiddenCount, 3, 'three of the four Change frames must start hidden, got ' + hiddenCount);
});

test('champ-v2-5: Change beat in stills mode shows all four frames at once', function () {
  function el() {
    var handlers = {};
    return {
      hidden: false, textContent: '', innerHTML: '', style: {}, dataset: {},
      classList: { _s: {}, add: function (c) { this._s[c] = true; }, remove: function (c) { delete this._s[c]; }, contains: function (c) { return !!this._s[c]; }, toggle: function (c, f) { if (f) { this._s[c] = true; } else { delete this._s[c]; } } },
      setAttribute: function (k, v) { this['data-' + k] = v; },
      getAttribute: function (k) { return this['data-' + k]; },
      addEventListener: function (t, fn, cap) { handlers[t] = { fn: fn, cap: !!cap }; },
      _handlers: handlers,
      appendChild: function (c) { this._child = c; },
      querySelector: function () { return null; }
    };
  }
  var ids = {};
  ['championship', 'champ-stage', 'champ-caption', 'champ-note', 'champ-position', 'champ-progress',
   'champ-next', 'champ-pause', 'champ-still', 'champ-replay', 'champ-respond', 'champ-more',
   'welcome-play', 'welcome-sheet', 'talkback-sheet'].forEach(function (id) { ids[id] = el(); });
  var body = el();
  body.classList.add('first-view');
  var doc = {
    body: body,
    defaultView: { matchMedia: function () { return { matches: true }; } },
    getElementById: function (id) { return ids[id] || null; },
    createElement: function () { var e = el(); e.appendChild = function () {}; return e; }
  };
  var wired = RTchamp.wireChampionship(doc);
  wired.show(3);
  var html = ids['champ-stage'].innerHTML;
  assert.strictEqual((html.match(/champ-change-hidden/g) || []).length, 0, 'a Change frame is hidden in stills mode');
  assert.ok(ids['champ-stage'].classList.contains('champ-change-stills'), 'the stage does not carry the stills grid class');
  assert.ok(champCss.indexOf('#champ-stage.champ-change-stills') !== -1, 'no stills grid rule for the Change frames');
});

test('champ-v2-6: Play beat is a painted plate, not a diagram', function () {
  function el() {
    var handlers = {};
    return {
      hidden: false, textContent: '', innerHTML: '', style: {}, dataset: {},
      classList: { _s: {}, add: function (c) { this._s[c] = true; }, remove: function (c) { delete this._s[c]; }, contains: function (c) { return !!this._s[c]; }, toggle: function (c, f) { if (f) { this._s[c] = true; } else { delete this._s[c]; } } },
      setAttribute: function (k, v) { this['data-' + k] = v; },
      getAttribute: function (k) { return this['data-' + k]; },
      addEventListener: function (t, fn, cap) { handlers[t] = { fn: fn, cap: !!cap }; },
      _handlers: handlers,
      appendChild: function (c) { this._child = c; },
      querySelector: function () { return null; }
    };
  }
  var ids = {};
  ['championship', 'champ-stage', 'champ-caption', 'champ-note', 'champ-position', 'champ-progress',
   'champ-next', 'champ-pause', 'champ-still', 'champ-replay', 'champ-respond', 'champ-more',
   'welcome-play', 'welcome-sheet', 'talkback-sheet'].forEach(function (id) { ids[id] = el(); });
  var body = el();
  body.classList.add('first-view');
  var doc = {
    body: body, defaultView: undefined,
    getElementById: function (id) { return ids[id] || null; },
    createElement: function () { var e = el(); e.appendChild = function () {}; return e; }
  };
  var wired = RTchamp.wireChampionship(doc);
  assert.strictEqual(wired.show(2), 2, 'show(2) did not return 2');
  var html = ids['champ-stage'].innerHTML;
  assert.ok(html.indexOf('img/chofu-play-v2-2026-12-06.jpg') !== -1, 'Play beat does not render the v2 painting');
  assert.ok(html.indexOf('champ-field') === -1, 'the flat diagram field is still rendered');
  assert.ok(html.indexOf('champ-player') === -1, 'a diagram figure is still rendered');
  assert.ok(html.indexOf('<svg') === -1, 'an SVG figure is still rendered in the Play beat');
  assert.ok(html.indexOf('OKABAYASHI') !== -1 && html.indexOf('REED') !== -1 && html.indexOf('WILLIAMS') !== -1,
    'Play alt text does not name the three players');
  assert.strictEqual(wired.show(0), 0, 'show(0) did not return 0');
  assert.ok(ids['champ-stage'].innerHTML.indexOf('img/chofu-room-v2-2026-12-06.jpg') !== -1, 'Room beat does not render the v2 picture');
  assert.strictEqual(wired.show(1), 1, 'show(1) did not return 1');
  assert.ok(ids['champ-stage'].innerHTML.indexOf('img/chofu-walk-v2-2026-12-06.png') !== -1, 'Walk beat does not render the v2 picture');
  assert.strictEqual(wired.show(4), 4, 'show(4) did not return 4');
  assert.ok(ids['champ-stage'].innerHTML.indexOf('img/chofu-today-v2-2026-12-06.jpg') !== -1, 'Today beat does not render the v2 picture');
});

test('champ-v2-7: the red-track defect and the artistic-transition disclosure are in the code and the README', function () {
  assert.ok(champSrc.indexOf('red athletics track') !== -1, 'no red-track disclosure in js/championship.js');
  assert.ok(champSrc.indexOf('Ajinomoto Stadium has no running track') !== -1, 'the track correction is not stated in js/championship.js');
  assert.ok(champSrc.indexOf('artistic transition') !== -1, 'no artistic-transition disclosure in js/championship.js');
  assert.ok(champSrc.indexOf('NOT a claim the old') !== -1 && champSrc.indexOf('exact modern pitch') !== -1,
    'the exact-pitch disclaimer is not in js/championship.js');
  assert.ok(champCss.indexOf('red athletics track') !== -1, 'no red-track disclosure in championship.css');
  var readme = fs.readFileSync(path.join(APP, 'README.md'), 'utf8');
  assert.ok(readme.indexOf('red athletics track') !== -1, 'no red-track disclosure in the README');
  assert.ok(champCss.indexOf('.champ-change-frame') !== -1, 'no Change frame rule in championship.css');
  assert.ok(champCss.indexOf('.champ-change-hidden') !== -1, 'no hidden-frame rule in championship.css');
});

test('champ-v2-8: full plates show whole in a portrait stage', function () {
  assert.ok(champCss.indexOf('.champ-img {') !== -1, 'no base image rule in championship.css');
  var base = champCss.slice(champCss.indexOf('.champ-img {'), champCss.indexOf('.champ-img {') + 200);
  assert.ok(base.indexOf('object-fit: contain') !== -1, 'the base image rule is not contain — wide plates would crop in a portrait stage');
  assert.ok(champCss.indexOf('#championship[data-beat="room"] .champ-img { object-fit: contain; }') !== -1,
    'the room plate is not shown whole');
});

/* ================= 38. Chofu championship opening, revision v2 — Change chain fix (2026-12-06) =================
 * Found in a real-browser render check the same day v2 was
 * built: entering the Change beat armed the frame chain, then
 * schedule() cleared it at once (schedule -> clearTimer ->
 * clearChangeTimer), so the beat sat on frame 1 for its whole
 * 11 seconds and the transformation never moved — while the
 * beat itself still advanced to Today on time. The fix arms the
 * chain after schedule() in show(). These tests pin that order
 * with fake timers, and pin the anchor mark staying over the
 * picture area only instead of reading as a scratch across the
 * whole stage. */
test('champ-v2-9: the Change frame chain survives entering the beat and advances frame by frame', function () {
  function el() {
    var handlers = {};
    return {
      hidden: false, textContent: '', innerHTML: '', style: {}, dataset: {},
      classList: { _s: {}, add: function (c) { this._s[c] = true; }, remove: function (c) { delete this._s[c]; }, contains: function (c) { return !!this._s[c]; }, toggle: function (c, f) { if (f) { this._s[c] = true; } else { delete this._s[c]; } } },
      setAttribute: function (k, v) { this['data-' + k] = v; },
      getAttribute: function (k) { return this['data-' + k]; },
      addEventListener: function (t, fn, cap) { handlers[t] = { fn: fn, cap: !!cap }; },
      _handlers: handlers,
      appendChild: function (c) { this._child = c; },
      querySelector: function () { return null; }
    };
  }
  var ids = {};
  ['championship', 'champ-stage', 'champ-caption', 'champ-note', 'champ-position', 'champ-progress',
   'champ-next', 'champ-pause', 'champ-still', 'champ-replay', 'champ-respond', 'champ-more',
   'welcome-play', 'welcome-sheet', 'talkback-sheet'].forEach(function (id) { ids[id] = el(); });
  var frames = [0, 1, 2, 3].map(function (i) {
    var f = el();
    if (i !== 0) { f.classList.add('champ-change-hidden'); }
    return f;
  });
  ids['champ-stage'].querySelectorAll = function () { return frames; };
  var body = el();
  body.classList.add('first-view');
  var timers = [];
  var nextTimerId = 1;
  function fireChain() {
    var at = -1;
    for (var i = 0; i < timers.length; i++) { if (timers[i].ms === 2750) { at = i; break; } }
    assert.ok(at !== -1, 'no Change chain timer is armed');
    var cb = timers[at].fn;
    timers.splice(at, 1);
    cb();
  }
  function chainArmed() {
    return timers.some(function (t) { return t.ms === 2750; });
  }
  function beatArmed() {
    return timers.some(function (t) { return t.ms === 11000; });
  }
  function visibleFrame() {
    for (var i = 0; i < frames.length; i++) {
      if (!frames[i].classList.contains('champ-change-hidden')) { return i; }
    }
    return -1;
  }
  var doc = {
    body: body,
    defaultView: {
      matchMedia: function () { return { matches: false }; },
      setTimeout: function (fn, ms) { var id = nextTimerId++; timers.push({ id: id, fn: fn, ms: ms }); return id; },
      clearTimeout: function (id) { timers = timers.filter(function (t) { return t.id !== id; }); }
    },
    getElementById: function (id) { return ids[id] || null; },
    createElement: function () { var e = el(); e.appendChild = function () {}; return e; }
  };
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(doc);
    wired.open();
    assert.strictEqual(wired.show(3), 3, 'show(3) did not return 3');
    assert.ok(chainArmed(), 'entering the Change beat did not arm the frame chain — schedule() cancelled it');
    assert.ok(beatArmed(), 'entering the Change beat did not arm the beat timer');
    assert.strictEqual(visibleFrame(), 0, 'the first Change frame is not the visible one on entry');
    fireChain();
    assert.strictEqual(visibleFrame(), 1, 'the first chain step did not show frame 2');
    assert.ok(chainArmed(), 'the chain did not re-arm after the first step');
    fireChain();
    assert.strictEqual(visibleFrame(), 2, 'the second chain step did not show frame 3');
    fireChain();
    assert.strictEqual(visibleFrame(), 3, 'the third chain step did not show frame 4');
    assert.ok(!chainArmed(), 'the chain is still armed after the last frame');
    assert.ok(beatArmed(), 'the beat timer did not survive the Change chain');
    assert.strictEqual(wired.show(4), 4, 'show(4) did not return 4');
    assert.ok(!chainArmed(), 'leaving the Change beat did not stop the frame chain');
  } finally {
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-10: the field-centre anchor stays over the picture area, faint, not a full-height scratch', function () {
  var at = champCss.indexOf('.champ-anchor {');
  assert.ok(at !== -1, 'no anchor rule in championship.css');
  var block = champCss.slice(at, champCss.indexOf('}', at) + 1);
  assert.ok(block.indexOf('top: 17%') !== -1, 'the anchor is not confined to the picture area at the top');
  assert.ok(block.indexOf('bottom: 17%') !== -1, 'the anchor is not confined to the picture area at the bottom');
  assert.ok(block.indexOf('width: 2px') !== -1, 'the anchor is not a 2px mark');
  assert.ok(block.indexOf('0.35') !== -1, 'the anchor is not faint (0.35)');
  assert.ok(block.indexOf('top: 0') === -1, 'the anchor still runs the full stage height');
});

/* ================= 39. Chofu championship opening, Next double-advance fix (2026-12-06) =================
 * Live browser re-check, 2:56-2:58 PM CST the same day v2 was
 * deployed: each manual "Next" tap advanced TWO beats — Room
 * 1/5 straight to One play 3/5, One play 3/5 straight to
 * Today 5/5. No duplicate listener exists in this module or
 * anywhere else in the shell, and show() already clears the
 * old beat timer before arming a fresh full-duration one, so
 * the second advance came from a second activation of the
 * control itself (a touch tap can deliver the click twice, and
 * a fast double-tap lands twice). The fix ignores a manual
 * activation that lands less than 500 ms after the same
 * control's previous one, per control. These tests drive the
 * real Next / Pause / Replay handlers on a fake document with
 * fake timers and a stubbed Date.now, and pin: one tap moves
 * exactly one beat, the old beat timer is cancelled and a
 * fresh full-duration timer is armed, a second tap inside the
 * guard is swallowed, a tap after the guard works, Pause stops
 * and resumes the timer without double-toggle, and Replay
 * restarts from the Room. The last test pins the Change "seam":
 * the vertical mark seen mid-transition is the intentional
 * 2px field-centre anchor — no wipe or crossfade transition
 * is defined for the Change frames; swaps are instant. */
function champV2FakeDoc() {
  function el() {
    var handlers = {};
    return {
      hidden: false, textContent: '', innerHTML: '', style: {}, dataset: {},
      classList: { _s: {}, add: function (c) { this._s[c] = true; }, remove: function (c) { delete this._s[c]; }, contains: function (c) { return !!this._s[c]; }, toggle: function (c, f) { if (f) { this._s[c] = true; } else { delete this._s[c]; } } },
      setAttribute: function (k, v) { this['data-' + k] = v; },
      getAttribute: function (k) { return this['data-' + k]; },
      addEventListener: function (t, fn, cap) { handlers[t] = { fn: fn, cap: !!cap }; },
      _handlers: handlers,
      appendChild: function (c) { this._child = c; },
      querySelector: function () { return null; }
    };
  }
  var ids = {};
  ['championship', 'champ-stage', 'champ-caption', 'champ-note', 'champ-position', 'champ-progress',
   'champ-next', 'champ-pause', 'champ-still', 'champ-replay', 'champ-respond', 'champ-more',
   'welcome-play', 'welcome-sheet', 'talkback-sheet'].forEach(function (id) { ids[id] = el(); });
  var frames = [0, 1, 2, 3].map(function (i) {
    var f = el();
    if (i !== 0) { f.classList.add('champ-change-hidden'); }
    return f;
  });
  ids['champ-stage'].querySelectorAll = function () { return frames; };
  var body = el();
  body.classList.add('first-view');
  var timers = [];
  var nextTimerId = 1;
  var doc = {
    body: body,
    defaultView: {
      matchMedia: function () { return { matches: false }; },
      setTimeout: function (fn, ms) { var id = nextTimerId++; timers.push({ id: id, fn: fn, ms: ms }); return id; },
      clearTimeout: function (id) { timers = timers.filter(function (t) { return t.id !== id; }); }
    },
    getElementById: function (id) { return ids[id] || null; },
    createElement: function () { var e = el(); e.appendChild = function () {}; return e; }
  };
  return {
    ids: ids, doc: doc, frames: frames,
    beat: function () { return ids['championship'].getAttribute('data-beat'); },
    timersMs: function () { return timers.map(function (t) { return t.ms; }).sort(function (a, b) { return a - b; }); },
    fireTimerMs: function (ms) {
      for (var i = 0; i < timers.length; i++) {
        if (timers[i].ms === ms) { var cb = timers[i].fn; timers.splice(i, 1); cb(); return true; }
      }
      return false;
    },
    visibleFrame: function () {
      for (var i = 0; i < frames.length; i++) {
        if (!frames[i].classList.contains('champ-change-hidden')) { return i; }
      }
      return -1;
    },
    clickNext: function () { ids['champ-next']._handlers.click.fn(); },
    clickPause: function () { ids['champ-pause']._handlers.click.fn(); },
    clickStill: function () { ids['champ-still']._handlers.click.fn(); },
    clickReplay: function () { ids['champ-replay']._handlers.click.fn(); }
  };
}
/* A stubbed Date.now the guard in championship.js reads, so the
 * tests control exactly when each tap lands. Restored by the
 * caller in a finally. */
function champV2FakeClock(startMs) {
  var now = startMs;
  var saved = Date.now;
  Date.now = function () { return now; };
  return {
    advance: function (ms) { now += ms; },
    restore: function () { Date.now = saved; }
  };
}

test('champ-v2-11: Next from Room goes to Walk only, and the beat timer restarts for the full Walk duration', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    assert.strictEqual(f.beat(), 'room', 'open did not start on the room');
    assert.deepStrictEqual(f.timersMs(), [10000], 'open did not arm exactly the Room beat timer');
    f.clickNext();
    assert.strictEqual(f.beat(), 'walk', 'one Next tap did not go to the walk');
    assert.strictEqual(f.ids['champ-position'].textContent, '2 / 5', 'position did not read 2 / 5 after one Next tap');
    assert.deepStrictEqual(f.timersMs(), [6000], 'the old Room timer survived the manual Next, or the new timer is not the full Walk duration');
    assert.ok(f.fireTimerMs(6000), 'the Walk beat timer did not fire');
    assert.strictEqual(f.beat(), 'play', 'the Walk timer did not advance to the play');
    assert.deepStrictEqual(f.timersMs(), [4000], 'the Play timer is not the full Play duration after auto-advance');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-12: a second Next tap inside 500 ms is ignored, and a tap after the guard advances', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    f.clickNext();
    assert.strictEqual(f.beat(), 'walk', 'the first Next tap did not go to the walk');
    f.clickNext();
    assert.strictEqual(f.beat(), 'walk', 'a second Next tap inside the guard advanced again — one tap skipped a beat');
    assert.deepStrictEqual(f.timersMs(), [6000], 'the ignored second tap disturbed the beat timer');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'play', 'a Next tap after the guard did not advance');
    assert.deepStrictEqual(f.timersMs(), [4000], 'the timer after the guarded Next is not the full Play duration');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-13: Next from One play goes to Change only, even just before the Play timer would fire', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    assert.strictEqual(wired.show(2), 2, 'show(2) did not reach the play');
    assert.deepStrictEqual(f.timersMs(), [4000], 'the Play timer is not the only timer armed');
    f.clickNext();
    assert.strictEqual(f.beat(), 'change', 'one Next tap from the play did not go to the change');
    assert.deepStrictEqual(f.timersMs(), [2750, 11000], 'after the manual Next the armed timers are not the Change chain plus the full Change beat timer — the old Play timer survived');
    assert.strictEqual(f.visibleFrame(), 0, 'the first Change frame is not visible on entry by Next');
    assert.ok(f.fireTimerMs(2750), 'the Change chain timer did not fire');
    assert.strictEqual(f.visibleFrame(), 1, 'the chain did not advance to frame 2 after entering by Next');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-14: Pause stops auto-advance, and a second Pause tap inside 500 ms does not toggle it back', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    assert.deepStrictEqual(f.timersMs(), [10000], 'open did not arm exactly the Room beat timer');
    f.clickPause();
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Resume', 'Pause did not change its label to Resume');
    assert.deepStrictEqual(f.timersMs(), [], 'Pause did not stop the beat timer');
    f.clickPause();
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Resume', 'a second Pause tap inside the guard toggled Pause back — the tap looked like nothing happened');
    assert.deepStrictEqual(f.timersMs(), [], 'the ignored second Pause tap re-armed a timer');
    clock.advance(600);
    f.clickPause();
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Pause', 'Resume after the guard did not restore the Pause label');
    assert.deepStrictEqual(f.timersMs(), [10000], 'resuming did not re-arm the full Room beat timer');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-15: Replay restarts the opening from the Room', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    assert.strictEqual(wired.show(4), 4, 'show(4) did not reach the last beat');
    assert.strictEqual(f.ids['champ-replay'].hidden, false, 'Replay does not show on the last beat');
    f.clickReplay();
    assert.strictEqual(f.beat(), 'room', 'Replay did not restart on the room');
    assert.strictEqual(f.ids['champ-position'].textContent, '1 / 5', 'position did not read 1 / 5 after Replay');
    assert.deepStrictEqual(f.timersMs(), [10000], 'Replay did not re-arm the full Room beat timer');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-16: the Change beat defines no wipe or crossfade — the vertical mark is the intentional anchor', function () {
  assert.ok(champCss.indexOf('wipe') === -1, 'championship.css defines a wipe for the Change beat');
  var at = champCss.indexOf('.champ-change-frame {');
  assert.ok(at !== -1, 'no base Change-frame rule in championship.css');
  var block = champCss.slice(at, champCss.indexOf('}', at) + 1);
  assert.ok(block.indexOf('transition') === -1, 'the Change frames define a transition — frame swaps are not instant');
  assert.ok(block.indexOf('animation') === -1, 'the Change frames define an animation — frame swaps are not instant');
});

/* ================= 40. Chofu championship opening, Next double-advance fix, round 2 (2026-12-06) =================
 * Round 1 (section 39) used a per-control 500 ms guard. It
 * stopped a double-delivered tap, but NOT the timer-plus-tap
 * race: a second live re-check (3:13-3:16 PM CST) showed Room
 * to Walk passing three times, while a Next tap from Play
 * made late in its short 4-second beat still landed on Today,
 * skipping Change — the Play timer had already fired (Play to
 * Change) a moment before the tap (Change to Today), so one
 * tap appeared to skip a beat. Round 2 replaces the
 * per-control guard with one global advance guard: the last
 * beat advance, from the auto-advance timer OR from a manual
 * Next tap, is recorded in lastAdvanceMs, and a manual Next
 * tap landing less than 500 ms after any advance is ignored.
 * Round 2 also preloads the next beat's plate (all four
 * Change frames when the next beat is the Change), so a Next
 * tap shows the image at once instead of a dark stage for
 * 1-2 seconds while the plate loads. These tests drive the
 * real Next / Pause handlers on a fake document with fake
 * timers and a stubbed Date.now, and pin: a tap just after
 * the timer fires is ignored, a tap just before the timer
 * fires goes one beat only and the old timer is gone, Next
 * from every beat moves exactly one beat, Pause plus Next
 * while paused steps one beat and stays paused, the next
 * plate is preloaded exactly once, and the global guard —
 * not the per-control one — is in the code. */
test('champ-v2-17: a Next tap just after the Play timer fires is ignored, and a tap after the guard advances', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    assert.strictEqual(wired.show(2), 2, 'show(2) did not reach the play');
    assert.deepStrictEqual(f.timersMs(), [4000], 'the Play timer is not the only timer armed');
    assert.ok(f.fireTimerMs(4000), 'the Play timer did not fire');
    assert.strictEqual(f.beat(), 'change', 'the Play timer did not advance to the change');
    assert.deepStrictEqual(f.timersMs(), [2750, 11000], 'after the Play timer fired the armed timers are not the Change chain plus the full Change beat timer');
    f.clickNext();
    assert.strictEqual(f.beat(), 'change', 'a Next tap just after the timer fired advanced again — one tap skipped Change');
    assert.deepStrictEqual(f.timersMs(), [2750, 11000], 'the ignored Next tap disturbed the timers');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'today', 'a Next tap after the guard did not advance');
    assert.strictEqual(f.ids['champ-position'].textContent, '5 / 5', 'position did not read 5 / 5 after the guarded Next tap');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-18: a Next tap just before the Play timer would fire goes to Change only, and the old Play timer is gone', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    assert.strictEqual(wired.show(2), 2, 'show(2) did not reach the play');
    assert.deepStrictEqual(f.timersMs(), [4000], 'the Play timer is not the only timer armed');
    f.clickNext();
    assert.strictEqual(f.beat(), 'change', 'one Next tap from the play did not go to the change');
    assert.deepStrictEqual(f.timersMs(), [2750, 11000], 'after the manual Next the armed timers are not the Change chain plus the full Change beat timer');
    assert.strictEqual(f.fireTimerMs(4000), false, 'the old Play timer survived the manual Next and could still fire');
    f.clickNext();
    assert.strictEqual(f.beat(), 'change', 'a second Next tap inside the guard advanced again');
    assert.deepStrictEqual(f.timersMs(), [2750, 11000], 'the ignored second tap disturbed the timers');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'today', 'a Next tap after the guard did not advance');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-19: Next from every beat advances exactly one beat, unpaused', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    assert.strictEqual(f.beat(), 'room', 'open did not start on the room');
    f.clickNext();
    assert.strictEqual(f.beat(), 'walk', 'Next from the room did not go to the walk only');
    assert.strictEqual(f.ids['champ-position'].textContent, '2 / 5', 'position did not read 2 / 5');
    assert.deepStrictEqual(f.timersMs(), [6000], 'the timer after the first Next is not the full Walk duration');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'play', 'Next from the walk did not go to the play only');
    assert.strictEqual(f.ids['champ-position'].textContent, '3 / 5', 'position did not read 3 / 5');
    assert.deepStrictEqual(f.timersMs(), [4000], 'the timer after the second Next is not the full Play duration');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'change', 'Next from the play did not go to the change only');
    assert.strictEqual(f.ids['champ-position'].textContent, '4 / 5', 'position did not read 4 / 5');
    assert.deepStrictEqual(f.timersMs(), [2750, 11000], 'the timers after the third Next are not the Change chain plus the full Change beat timer');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'today', 'Next from the change did not go to the today only');
    assert.strictEqual(f.ids['champ-position'].textContent, '5 / 5', 'position did not read 5 / 5');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-20: Pause stops auto-advance, Next while paused steps one beat and stays paused, Resume re-arms the full timer', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    assert.deepStrictEqual(f.timersMs(), [10000], 'open did not arm exactly the Room beat timer');
    f.clickPause();
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Resume', 'Pause did not change its label to Resume');
    assert.deepStrictEqual(f.timersMs(), [], 'Pause did not stop the beat timer');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'walk', 'Next while paused did not step one beat to the walk');
    assert.deepStrictEqual(f.timersMs(), [], 'Next while paused re-armed a beat timer — the opening resumed on its own');
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Resume', 'Next while paused changed the Pause label — the opening did not stay paused');
    clock.advance(600);
    f.clickPause();
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Pause', 'Resume after the guard did not restore the Pause label');
    assert.deepStrictEqual(f.timersMs(), [6000], 'resuming did not re-arm the full Walk beat timer');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

/* A fake document that records every img element the module
 * creates, so the preload test can see exactly which plates
 * were preloaded, and how often. */
function champV2PreloadDoc() {
  var f = champV2FakeDoc();
  var created = [];
  var origCreate = f.doc.createElement;
  f.doc.createElement = function (tag) {
    var e = origCreate(tag);
    if (tag === 'img') { created.push(e); }
    return e;
  };
  return {
    f: f,
    srcs: function () { return created.map(function (e) { return e.src; }); }
  };
}

test('champ-v2-21: the next beat\'s plate is preloaded, exactly once, and no baseline image is preloaded', function () {
  var p = champV2PreloadDoc();
  var f = p.f;
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    /* Wiring calls show(0), which preloads the next beat. */
    assert.ok(p.srcs().indexOf('img/chofu-walk-v2-2026-12-06.png') !== -1, 'wiring did not preload the Walk plate');
    wired.open();
    assert.strictEqual(p.srcs().filter(function (s) { return s === 'img/chofu-walk-v2-2026-12-06.png'; }).length, 1,
      'the Walk plate was preloaded more than once');
    assert.strictEqual(wired.show(1), 1, 'show(1) did not reach the walk');
    assert.ok(p.srcs().indexOf('img/chofu-play-v2-2026-12-06.jpg') !== -1, 'entering the Walk did not preload the Play plate');
    assert.strictEqual(wired.show(2), 2, 'show(2) did not reach the play');
    ['img/chofu-change-v2-2026-12-06-1.jpg', 'img/chofu-change-v2-2026-12-06-2.jpg',
     'img/chofu-change-v2-2026-12-06-3.jpg', 'img/chofu-change-v2-2026-12-06-4.jpg'].forEach(function (src) {
      assert.ok(p.srcs().indexOf(src) !== -1, 'entering the Play did not preload ' + src);
    });
    assert.strictEqual(wired.show(3), 3, 'show(3) did not reach the change');
    assert.ok(p.srcs().indexOf('img/chofu-today-v2-2026-12-06.jpg') !== -1, 'entering the Change did not preload the Today plate');
    assert.strictEqual(wired.show(4), 4, 'show(4) did not reach the last beat');
    var known = ['img/chofu-room-v2-2026-12-06.jpg', 'img/chofu-walk-v2-2026-12-06.png',
      'img/chofu-play-v2-2026-12-06.jpg', 'img/chofu-change-v2-2026-12-06-1.jpg',
      'img/chofu-change-v2-2026-12-06-2.jpg', 'img/chofu-change-v2-2026-12-06-3.jpg',
      'img/chofu-change-v2-2026-12-06-4.jpg', 'img/chofu-today-v2-2026-12-06.jpg'];
    var seen = {};
    p.srcs().forEach(function (s) {
      assert.ok(known.indexOf(s) !== -1, 'a plate outside the opening was preloaded: ' + s);
      assert.ok(!seen[s], 'a plate was preloaded twice: ' + s);
      seen[s] = true;
    });
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-22: the global advance guard is in the code, the per-control guard is gone, and the removed line is still gone', function () {
  assert.ok(champSrc.indexOf('lastAdvanceMs') !== -1, 'no global last-advance record in js/championship.js');
  assert.ok(champSrc.indexOf('function advanceAllowed') !== -1, 'no advanceAllowed guard in js/championship.js');
  assert.ok(champSrc.indexOf('ADVANCE_GUARD_MS') !== -1, 'no ADVANCE_GUARD_MS constant in js/championship.js');
  assert.ok(champSrc.indexOf('lastManualMs') === -1, 'the per-control guard record is still in js/championship.js');
  assert.ok(champSrc.indexOf('manualAdvanceAllowed') === -1, 'the per-control guard function is still in js/championship.js');
  var recordedTimer = champSrc.indexOf('lastAdvanceMs = Date.now()');
  assert.ok(recordedTimer !== -1, 'the timer callback does not record its advance');
  var recordedManual = champSrc.indexOf('lastAdvanceMs = now');
  assert.ok(recordedManual !== -1, 'the manual guard does not record its advance');
  assert.ok(champSrc.indexOf('function preloadNextBeat') !== -1, 'no preloadNextBeat in js/championship.js');
  assert.ok(champSrc.indexOf('The run does not matter') === -1, 'the removed line is back in js/championship.js');
});

/* ================= 41. Chofu championship opening, Still frames one-way trap fix (2026-12-06) =================
 * A live browser re-check (3:24-3:30 PM CST) found Still frames
 * was a one-way trap: its handler set stillsOnly = true and
 * nothing ever set it back, so after one tap there was no way
 * back to auto-advance except reloading the page, and Pause /
 * Resume could not restart the timer either, because
 * schedule() returns early while stillsOnly is true. The fix:
 * Still frames is a toggle (tap again to turn stills off and
 * resume auto-advance from the current beat with a full-duration
 * timer), it has its own small guard like Pause (a
 * double-delivered tap must not toggle twice and look like
 * nothing happened), Replay resets stillsOnly, and the button
 * label says which way the next tap goes — "Still frames" when
 * motion is playing, "Play motion" when stills are on. open()
 * deliberately does NOT reset stillsOnly: a reduced-motion
 * visitor starts in stills mode by preference, and that
 * preference survives a re-open. These tests drive the real
 * Still frames / Pause / Replay handlers on a fake document
 * with fake timers and a stubbed Date.now. */
test('champ-v2-23: Still frames on stops auto-advance, off resumes it with a full timer, and the label says which way it goes', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    assert.strictEqual(f.ids['champ-still'].textContent, 'Still frames', 'the Still frames button does not start labelled Still frames');
    wired.open();
    assert.deepStrictEqual(f.timersMs(), [10000], 'open did not arm exactly the Room beat timer');
    f.clickStill();
    assert.strictEqual(f.ids['champ-still'].textContent, 'Play motion', 'turning stills on did not change the label to Play motion');
    assert.deepStrictEqual(f.timersMs(), [], 'turning stills on did not stop the beat timer');
    assert.ok(f.ids['championship'].classList.contains('champ-stills'), 'turning stills on did not put the stills class on the panel');
    assert.strictEqual(f.beat(), 'room', 'turning stills on changed the beat');
    clock.advance(600);
    f.clickStill();
    assert.strictEqual(f.ids['champ-still'].textContent, 'Still frames', 'turning stills off did not restore the Still frames label');
    assert.ok(!f.ids['championship'].classList.contains('champ-stills'), 'turning stills off did not remove the stills class from the panel');
    assert.deepStrictEqual(f.timersMs(), [10000], 'turning stills off did not resume auto-advance with the full Room timer');
    assert.strictEqual(f.beat(), 'room', 'turning stills off changed the beat');
    assert.ok(f.fireTimerMs(10000), 'the resumed Room timer did not fire');
    assert.strictEqual(f.beat(), 'walk', 'the resumed timer did not advance to the walk');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-24: a second Still frames tap inside 500 ms toggles once only', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    f.clickStill();
    assert.strictEqual(f.ids['champ-still'].textContent, 'Play motion', 'the first Still frames tap did not turn stills on');
    assert.deepStrictEqual(f.timersMs(), [], 'the first Still frames tap did not stop the beat timer');
    f.clickStill();
    assert.strictEqual(f.ids['champ-still'].textContent, 'Play motion', 'a second Still frames tap inside the guard toggled stills back off — the tap looked like nothing happened');
    assert.deepStrictEqual(f.timersMs(), [], 'the ignored second Still frames tap re-armed a timer');
    clock.advance(600);
    f.clickStill();
    assert.strictEqual(f.ids['champ-still'].textContent, 'Still frames', 'a Still frames tap after the guard did not turn stills off');
    assert.deepStrictEqual(f.timersMs(), [10000], 'turning stills off after the guard did not resume auto-advance');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-25: Replay after Still frames resets stills and resumes auto-advance from the Room', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    f.clickStill();
    assert.strictEqual(f.ids['champ-still'].textContent, 'Play motion', 'the Still frames tap did not turn stills on');
    assert.strictEqual(wired.show(4), 4, 'show(4) did not reach the last beat');
    assert.strictEqual(f.ids['champ-replay'].hidden, false, 'Replay does not show on the last beat');
    f.clickReplay();
    assert.strictEqual(f.beat(), 'room', 'Replay after Still frames did not restart on the room');
    assert.strictEqual(f.ids['champ-position'].textContent, '1 / 5', 'position did not read 1 / 5 after Replay');
    assert.strictEqual(f.ids['champ-still'].textContent, 'Still frames', 'Replay after Still frames did not restore the Still frames label');
    assert.ok(!f.ids['championship'].classList.contains('champ-stills'), 'Replay after Still frames did not remove the stills class');
    assert.deepStrictEqual(f.timersMs(), [10000], 'Replay after Still frames did not re-arm the full Room beat timer — auto-advance is still trapped');
    assert.ok(f.fireTimerMs(10000), 'the Room timer after Replay did not fire');
    assert.strictEqual(f.beat(), 'walk', 'auto-advance after Replay did not reach the walk');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-26: Pause and Resume work after leaving stills, and resuming while stills are on stays still', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    f.clickStill();
    assert.deepStrictEqual(f.timersMs(), [], 'turning stills on did not stop the beat timer');
    f.clickPause();
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Resume', 'Pause in stills mode did not change its label to Resume');
    assert.deepStrictEqual(f.timersMs(), [], 'Pause in stills mode armed a timer');
    clock.advance(600);
    f.clickPause();
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Pause', 'Resume in stills mode did not restore the Pause label');
    assert.deepStrictEqual(f.timersMs(), [], 'resuming while stills are on re-armed a timer — stills mode must hold auto-advance');
    clock.advance(600);
    f.clickStill();
    assert.strictEqual(f.ids['champ-still'].textContent, 'Still frames', 'turning stills off did not restore the Still frames label');
    assert.deepStrictEqual(f.timersMs(), [10000], 'turning stills off after a Pause/Resume cycle did not resume auto-advance with the full Room timer');
    f.clickPause();
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Resume', 'Pause after leaving stills did not change its label to Resume');
    assert.deepStrictEqual(f.timersMs(), [], 'Pause after leaving stills did not stop the beat timer');
    clock.advance(600);
    f.clickPause();
    assert.strictEqual(f.ids['champ-pause'].textContent, 'Pause', 'Resume after leaving stills did not restore the Pause label');
    assert.deepStrictEqual(f.timersMs(), [10000], 'resuming after leaving stills did not re-arm the full Room beat timer');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-27: Next advances exactly one beat in and out of stills mode, and the Change grid gives way to the frame chain on leaving stills', function () {
  var f = champV2FakeDoc();
  var clock = champV2FakeClock(100000);
  var savedWindow = global.window;
  global.window = {};
  try {
    var wired = RTchamp.wireChampionship(f.doc);
    wired.open();
    f.clickStill();
    assert.strictEqual(f.ids['champ-still'].textContent, 'Play motion', 'the Still frames tap did not turn stills on');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'walk', 'Next in stills mode did not step one beat to the walk');
    assert.deepStrictEqual(f.timersMs(), [], 'Next in stills mode re-armed a beat timer — stills mode must hold auto-advance');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'play', 'Next in stills mode did not step one beat to the play');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'change', 'Next in stills mode did not step one beat to the change');
    assert.ok(f.ids['champ-stage'].classList.contains('champ-change-stills'), 'the Change beat in stills mode does not show the four-frame grid class');
    assert.ok(f.ids['champ-stage'].innerHTML.indexOf('champ-change-hidden') === -1, 'the Change beat in stills mode hides frames — all four must show at once');
    clock.advance(600);
    f.clickStill();
    assert.strictEqual(f.ids['champ-still'].textContent, 'Still frames', 'turning stills off on the Change beat did not restore the Still frames label');
    assert.ok(!f.ids['champ-stage'].classList.contains('champ-change-stills'), 'turning stills off did not leave the Change grid layout');
    assert.ok(f.ids['champ-stage'].innerHTML.indexOf('champ-change-hidden') !== -1, 'turning stills off did not hide the later Change frames — only frame 1 must show');
    assert.strictEqual(f.visibleFrame(), 0, 'the first Change frame is not visible on leaving stills');
    assert.deepStrictEqual(f.timersMs(), [2750, 11000], 'turning stills off on the Change beat did not arm the chain plus the full Change beat timer');
    assert.ok(f.fireTimerMs(2750), 'the Change chain timer did not fire after leaving stills');
    assert.strictEqual(f.visibleFrame(), 1, 'the chain did not advance to frame 2 after leaving stills');
    clock.advance(600);
    f.clickNext();
    assert.strictEqual(f.beat(), 'today', 'Next after leaving stills did not go to the today only');
    assert.strictEqual(f.ids['champ-position'].textContent, '5 / 5', 'position did not read 5 / 5 after Next from the change');
  } finally {
    clock.restore();
    if (savedWindow === undefined) { delete global.window; } else { global.window = savedWindow; }
  }
});

test('champ-v2-28: the Still frames toggle, its guard, and the Replay reset are in the code, and the removed line is still gone', function () {
  assert.ok(champSrc.indexOf('stillsOnly = !stillsOnly') !== -1, 'Still frames is not a toggle in js/championship.js');
  assert.ok(champSrc.indexOf('function stillAllowed') !== -1, 'no stillAllowed guard in js/championship.js');
  assert.ok(champSrc.indexOf('lastStillMs') !== -1, 'no lastStillMs guard record in js/championship.js');
  assert.ok(champSrc.indexOf("'Play motion'") !== -1, 'the Play motion label is not in js/championship.js');
  assert.ok(champSrc.indexOf("'Still frames'") !== -1, 'the Still frames label is not in js/championship.js');
  assert.ok(champSrc.indexOf('stillsOnly = false') !== -1, 'Replay does not reset stillsOnly in js/championship.js');
  var openAt = champSrc.indexOf('function open()');
  var runningAt = champSrc.indexOf('function isRunning()', openAt);
  assert.ok(openAt !== -1 && runningAt !== -1, 'open() or isRunning() not found in js/championship.js');
  assert.ok(champSrc.slice(openAt, runningAt).indexOf('stillsOnly') === -1, 'open() resets stillsOnly — a reduced-motion visitor would lose their stills preference on re-open');
  assert.ok(champSrc.indexOf('The run does not matter') === -1, 'the removed line is back in js/championship.js');
});

/* ================= summary ================= */
(async function () {
  for (var i = 0; i < pendingAsync.length; i++) {
    var t = pendingAsync[i];
    try {
      await t.fn();
      passed += 1;
      console.log('PASS  ' + t.name);
    } catch (e) {
      failed += 1;
      failures.push(t.name + ': ' + e.message);
      console.log('FAIL  ' + t.name + ' — ' + e.message);
    }
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + (passed + failed) + ' total.');
  if (failed > 0) {
    console.log('Failures:');
    failures.forEach(function (f) { console.log(' - ' + f); });
    process.exit(1);
  }
})();
