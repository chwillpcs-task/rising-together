/* Rising Together v2 — data-driven district / mission / calendar engine.
 * Fresh rewrite (2026-11-26). First-scene build (2026-11-28, on Carl's go
 * of 2026-11-28): the design cast governs — Miki, Old Jiro, Aya — in
 * data/chofu.json; this engine file is unchanged except for one new
 * painted tap target ('step', for Old Jiro's dusty step) and this note.
 * The frozen record in v2/app/ was not edited. Phaser 3.80.1 vendored
 * locally (vendor/phaser.min.js — no CDN at runtime). LIFF-safe: no
 * Service Worker, no server, no WASM, no audio, silent by design.
 *
 * A district is DATA (data/*.json), not code. This file renders any
 * district that passes validateDistrict(). Districts that are not built
 * yet are honest stubs (status "not-built") and never render as if real.
 *
 * Constraints kept in everything this engine renders:
 * - Imagined, to be witnessed and experienced by everyone. (Register
 *   mark lives in the How-to and Talk-back sheets; the game never claims
 *   to be real.)
 * - Painted / reconstructed only. No photographs. No likeness, voice or
 *   dialogue for any real person — every contact and NPC is fictional.
 * - Locker-room names are the only real names used, and only as
 *   jersey names seen from behind: OKABAYASHI, REED, WILLIAMS 32.
 *   No other numbers appear anywhere. Ajinomoto Stadium, actual name.
 * - No music, no audio. No GTA/Sega art, characters, music or
 *   trademarks. No 2029 immersive scene: 2029 is text only, shown
 *   after the episode (mission) is done.
 * - Progress is kept on this device only (localStorage, versioned key
 *   rising-together:v2, try/catch, merged with defaults). When LINE
 *   knows who the visitor is, the key is rising-together:v2:<userId> —
 *   still this device only, never a server, never cross-device.
 *
 * Pure logic is exported for Node testing: in Node,
 * require('./engine.js') gives { validateDistrict, dayJobFor,
 * advanceMission, clampMessage, ... }. In the browser it attaches as
 * window.RT and createGame() boots Phaser.
 */

(function (root) {
  'use strict';

  var SAVE_KEY = 'rising-together:v2';
  var saveKey = SAVE_KEY; // switched by setSaveUser when LINE knows the visitor

  // Save key tied to LINE identity when known: device-only either way
  // (no server), but a LINE visitor's progress is keyed under their
  // LINE userId, so it is theirs, not any visitor's on this device.
  // Pure: no storage touched, safe to test.
  function saveKeyFor(userId) {
    return userId ? 'rising-together:v2:' + userId : 'rising-together:v2';
  }
  function setSaveUser(userId) {
    saveKey = saveKeyFor(userId || null);
    api.SAVE_KEY = saveKey;
  }
  var WORLD_W = 390;
  var WORLD_H = 1100;   // taller than the 844 viewport: camera follows
  var VIEW_H = 844;
  var PLAYER_SPEED = 150;
  var STEP_KINDS = ['talk', 'tap', 'go'];
  var MAX_MESSAGE = 500;

  /* ---------- small pure helpers ---------- */

  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function isNonEmptyStr(v) { return typeof v === 'string' && v.trim().length > 0; }
  function inWorld(x, y) {
    return typeof x === 'number' && typeof y === 'number' &&
      x >= 0 && x <= WORLD_W && y >= 0 && y <= WORLD_H;
  }

  /* ---------- validation: built districts ---------- */

  // Returns an array of error strings; empty array = valid.
  function validateDistrict(d) {
    var errs = [];
    if (!isObj(d)) { return ['district must be an object']; }
    if (d.status !== 'built') { errs.push('status: must be "built" for a playable district'); }
    if (!isNonEmptyStr(d.id)) { errs.push('id: required, non-empty string'); }
    if (!isNonEmptyStr(d.name)) { errs.push('name: required, non-empty string'); }
    if (!isNonEmptyStr(d.subtitle)) { errs.push('subtitle: required, non-empty string'); }
    if (!isObj(d.paint)) { errs.push('paint: required object'); }
    else {
      ['sky', 'ground', 'street'].forEach(function (k) {
        if (!isNonEmptyStr(d.paint[k])) { errs.push('paint.' + k + ': required colour string'); }
      });
      if (d.paint.landmark !== 'stadium') { errs.push('paint.landmark: v2 builds stadium districts only ("stadium")'); }
      if (!isNonEmptyStr(d.paint.landmarkLabel)) { errs.push('paint.landmarkLabel: required string'); }
      if (!Array.isArray(d.paint.buildings)) { errs.push('paint.buildings: required array'); }
      else d.paint.buildings.forEach(function (b, i) {
        if (!isObj(b) || !inWorld(b.x, b.y) || typeof b.w !== 'number' || typeof b.h !== 'number') {
          errs.push('paint.buildings[' + i + ']: needs x,y inside the world and numeric w,h');
        }
      });
      if (d.paint.signs !== undefined) {
        if (!Array.isArray(d.paint.signs)) { errs.push('paint.signs: must be an array when present'); }
        else d.paint.signs.forEach(function (s, i) {
          if (!isObj(s) || !inWorld(s.x, 400) || !isNonEmptyStr(s.text)) {
            errs.push('paint.signs[' + i + ']: needs x inside the world and a text string');
          }
        });
      }
    }
    if (!Array.isArray(d.dayJobs) || d.dayJobs.length !== 7) {
      errs.push('dayJobs: required array of exactly 7 strings (Sunday first)');
    } else d.dayJobs.forEach(function (j, i) {
      if (!isNonEmptyStr(j)) { errs.push('dayJobs[' + i + ']: required string'); }
    });
    if (!Array.isArray(d.places) || d.places.length === 0) { errs.push('places: required non-empty array'); }
    else d.places.forEach(function (p, i) {
      if (!isNonEmptyStr(p.id) || !isNonEmptyStr(p.label) || !inWorld(p.x, 400)) {
        errs.push('places[' + i + ']: needs id, label, x inside the world');
      }
    });
    if (!Array.isArray(d.contacts) || d.contacts.length === 0) { errs.push('contacts: required non-empty array'); }
    else d.contacts.forEach(function (c, i) {
      var pre = 'contacts[' + i + '] (' + (c.name || '?') + ')';
      if (!isNonEmptyStr(c.id)) { errs.push(pre + ': id required'); }
      if (!isNonEmptyStr(c.name)) { errs.push(pre + ': name required'); }
      if (!isNonEmptyStr(c.job)) { errs.push(pre + ': job required'); }
      if (!inWorld(c.x, c.y)) { errs.push(pre + ': x,y must be inside the world'); }
      if (!isObj(c.palette) || typeof c.palette.coat !== 'number') { errs.push(pre + ': palette.coat required (hex number)'); }
      if (!isObj(c.mission)) { errs.push(pre + ': mission required'); return; }
      if (!isNonEmptyStr(c.mission.title)) { errs.push(pre + ': mission.title required'); }
      if (!Array.isArray(c.mission.introLines) || c.mission.introLines.length === 0) {
        errs.push(pre + ': mission.introLines required (array of {who,text})');
      } else c.mission.introLines.forEach(function (l, j) {
        if (!isObj(l) || !isNonEmptyStr(l.who) || !isNonEmptyStr(l.text)) {
          errs.push(pre + ': introLines[' + j + '] needs who and text');
        }
      });
      if (!isNonEmptyStr(c.mission.done)) { errs.push(pre + ': mission.done required'); }
      if (!Array.isArray(c.mission.steps) || c.mission.steps.length < 2 || c.mission.steps.length > 4) {
        errs.push(pre + ': mission.steps must be 2-4 steps');
      } else {
        if (c.mission.steps[0].kind !== 'talk') { errs.push(pre + ': steps[0] must be kind "talk"'); }
        c.mission.steps.forEach(function (s, j) {
          if (STEP_KINDS.indexOf(s.kind) === -1) { errs.push(pre + ': steps[' + j + '] unknown kind "' + s.kind + '"'); }
          if (!isNonEmptyStr(s.label) || !isNonEmptyStr(s.hint)) { errs.push(pre + ': steps[' + j + '] needs label and hint'); }
          if (!inWorld(s.x, s.y === undefined ? 400 : s.y)) { errs.push(pre + ': steps[' + j + '] x,y must be inside the world'); }
          if (s.kind === 'tap' && !isNonEmptyStr(s.target)) { errs.push(pre + ': steps[' + j + '] tap step needs a target id'); }
        });
      }
      if (c.idleLines && !Array.isArray(c.idleLines)) { errs.push(pre + ': idleLines must be an array'); }
    });
    if (!Array.isArray(d.finds)) { errs.push('finds: required array (may be empty)'); }
    else d.finds.forEach(function (f, i) {
      if (!isNonEmptyStr(f.id) || !isNonEmptyStr(f.label) || !isNonEmptyStr(f.effect) || !inWorld(f.x, f.y)) {
        errs.push('finds[' + i + ']: needs id, label, effect, x,y inside the world');
      }
    });
    if (!isObj(d.side)) { errs.push('side: required object (side-street play moment)'); }
    else {
      if (!isNonEmptyStr(d.side.title) || !isNonEmptyStr(d.side.intro) || !isNonEmptyStr(d.side.result)) {
        errs.push('side: needs title, intro and result strings');
      }
      if (!Array.isArray(d.side.choices) || d.side.choices.length === 0) {
        errs.push('side.choices: required non-empty array of strings');
      }
    }
    if (d.future2029 !== undefined && !isNonEmptyStr(d.future2029)) {
      errs.push('future2029: must be a non-empty string when present (text only, never a scene)');
    }
    if (d.npcs !== undefined) {
      if (!Array.isArray(d.npcs)) { errs.push('npcs: must be an array when present'); }
      else d.npcs.forEach(function (n, i) {
        var pre = 'npcs[' + i + '] (' + (n.name || '?') + ')';
        if (!isNonEmptyStr(n.id)) { errs.push(pre + ': id required'); }
        if (!isNonEmptyStr(n.name)) { errs.push(pre + ': name required (fictional only)'); }
        if (!isNonEmptyStr(n.job)) { errs.push(pre + ': job required'); }
        if (!isNonEmptyStr(n.line)) { errs.push(pre + ': line required (one line of dialogue)'); }
        if (!isObj(n.palette) || typeof n.palette.coat !== 'number') { errs.push(pre + ': palette.coat required (hex number)'); }
        if (!Array.isArray(n.route) || n.route.length < 2) { errs.push(pre + ': route needs at least 2 waypoints'); }
        else n.route.forEach(function (w, j) {
          if (!inWorld(w.x, w.y)) { errs.push(pre + ': route[' + j + '] x,y must be inside the world'); }
          if (w.pause !== undefined && typeof w.pause !== 'number') { errs.push(pre + ': route[' + j + '] pause must be seconds (number)'); }
          if (w.act !== undefined && ['wave', 'sit', 'shutter', 'stand'].indexOf(w.act) === -1) {
            errs.push(pre + ': route[' + j + '] unknown act "' + w.act + '"');
          }
        });
      });
    }
    if (d.crowd !== undefined) {
      if (!isObj(d.crowd) || !inWorld(d.crowd.x, d.crowd.y) ||
          typeof d.crowd.rows !== 'number' || typeof d.crowd.cols !== 'number' ||
          d.crowd.rows < 1 || d.crowd.rows > 4 || d.crowd.cols < 1 || d.crowd.cols > 8) {
        errs.push('crowd: needs x,y inside the world and rows 1-4, cols 1-8');
      }
    }
    return errs;
  }

  /* ---------- validation: not-built stubs (honest, no fake content) ---------- */

  // A stub must say so plainly and carry no places, contacts or missions.
  function validateStub(d) {
    var errs = [];
    if (!isObj(d)) { return ['stub must be an object']; }
    if (d.status !== 'not-built') { errs.push('status: must be "not-built"'); }
    if (!isNonEmptyStr(d.id)) { errs.push('id: required, non-empty string'); }
    if (!isNonEmptyStr(d.name)) { errs.push('name: required, non-empty string'); }
    if (!isNonEmptyStr(d.note)) { errs.push('note: required — say plainly it is not built yet'); }
    if (d.places !== undefined && d.places.length) { errs.push('stub must not carry places'); }
    if (d.contacts !== undefined && d.contacts.length) { errs.push('stub must not carry contacts'); }
    if (d.dayJobs !== undefined) { errs.push('stub must not carry dayJobs'); }
    return errs;
  }

  /* ---------- calendar ---------- */

  function dayJobFor(district, date) {
    return district.dayJobs[date.getDay()];
  }

  function dayOfYear(date) {
    var start = new Date(date.getFullYear(), 0, 0);
    return Math.floor((date - start) / 86400000);
  }

  // One featured contact a day, rotating through the district's contacts.
  function dailyContactFor(district, date) {
    return district.contacts[dayOfYear(date) % district.contacts.length];
  }

  function todayKey(date) {
    return date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate();
  }

  /* ---------- fog as a feeling (E-10) ----------
   * The district starts in a warm faded past and washes into
   * full-colour present as the visitor walks. fogAlphaFor takes the
   * distance the visitor has walked (pixels) and returns the overlay
   * alpha: 0.55 at arrival, 0 once they have walked 1200 px. Pure, so
   * the rule is testable without a browser. */
  function fogAlphaFor(distanceWalked) {
    var d = Math.max(0, distanceWalked || 0);
    return Math.max(0, 0.55 * (1 - d / 1200));
  }

  /* ---------- the snap is a choice (E1-C2) ----------
   * The visitor picks the run — left, middle, or right — and the
   * outcome depends on the pick: the runner crosses a different way
   * and the line says so. One tap never plays an automatic sequence.
   * Unknown input falls back to the middle run. */
  function snapOutcome(direction) {
    if (direction === 'left') {
      return { runnerX: 120, ballX: 130, line: 'The runner slips left — the crowd rises.' };
    }
    if (direction === 'right') {
      return { runnerX: 270, ballX: 260, line: 'The runner cuts right — the crowd rises.' };
    }
    return { runnerX: 195, ballX: 195, line: 'Straight up the middle — the crowd rises.' };
  }

  /* ---------- the first return (E-8) ----------
   * A return is only real if the visitor can see it. returnLine reads
   * the saved days and, when an earlier day is on record, says so in
   * plain words with how much work the place kept. First visit, or
   * only today on record, returns null — no welcome-back is faked. */
  function returnLine(save, district, today) {
    var earlier = (save.daysPlayed || []).filter(function (d) { return d !== today; });
    if (!earlier.length) { return null; }
    var done = district.contacts.filter(function (c) {
      return save.missions && save.missions[c.id] && save.missions[c.id].done;
    }).length;
    return 'Welcome back — you were here before. ' + done + ' of ' +
      district.contacts.length + ' jobs are still done.';
  }

  /* ---------- visible change that stays changed (E-5) ----------
   * Which completed jobs have a mark to show in the district: the
   * ball back with Miki, the step clean, the kite up in the sky.
   * Returns contact ids whose mission is done. */
  function doneContactIds(save) {
    var ids = [];
    var missions = (save && save.missions) || {};
    Object.keys(missions).forEach(function (id) {
      if (missions[id] && missions[id].done) { ids.push(id); }
    });
    return ids;
  }

  /* ---------- mission machine ---------- */

  // state = { step: number, done: boolean }.
  // Returns { state, done, event } — event: 'advanced' | 'completed' | 'already-done'.
  function advanceMission(mission, state) {
    if (state.done) { return { state: state, done: true, event: 'already-done' }; }
    var next = { step: state.step + 1, done: false };
    if (next.step >= mission.steps.length) {
      next.done = true;
      next.step = mission.steps.length;
      return { state: next, done: true, event: 'completed' };
    }
    return { state: next, done: false, event: 'advanced' };
  }

  /* ---------- save (this device only) ---------- */

  function defaultDistrictSave() {
    return { visited: {}, missions: {}, finds: {}, trust: {}, sideDone: false, daysPlayed: [] };
  }

  function loadSave() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(saveKey);
      if (!raw) { return {}; }
      var parsed = JSON.parse(raw);
      return isObj(parsed) ? parsed : {};
    } catch (e) { return {}; }
  }

  function writeSave(all) {
    try {
      if (root.localStorage) { root.localStorage.setItem(saveKey, JSON.stringify(all)); }
    } catch (e) { /* storage unavailable — game still plays */ }
  }

  function districtSave(all, districtId) {
    if (!isObj(all[districtId])) { all[districtId] = defaultDistrictSave(); }
    var s = all[districtId];
    s.visited = isObj(s.visited) ? s.visited : {};
    s.missions = isObj(s.missions) ? s.missions : {};
    s.finds = isObj(s.finds) ? s.finds : {};
    s.trust = isObj(s.trust) ? s.trust : {};
    s.daysPlayed = Array.isArray(s.daysPlayed) ? s.daysPlayed : [];
    return s;
  }

  function missionStateFor(save, contactId) {
    if (!isObj(save.missions[contactId])) { save.missions[contactId] = { step: 0, done: false }; }
    return save.missions[contactId];
  }

  /* ---------- current place (for Share) ---------- */

  // Which place the visitor is in right now: 'locker' | 'tunnel' |
  // 'field' | 'district' | 'interlude', or a contact id (miki/jiro/
  // aya) once they are talking to someone. app.js reads it when the
  // visitor taps Share, so a shared link opens the shared place.
  function setCurrentPlace(place) {
    if (api) { api.currentPlace = place; }
  }

  /* ---------- deep-link boot (which scene a shared link opens) ---------- */

  // Pure: a deep link { episode, hotspot } names the scene to boot.
  // A contact (miki/jiro/aya) or the pigeon boots the district, with
  // the hotspot carried through for the district to walk to on entry.
  // 'field' boots the field. 'locker' or anything unknown boots the
  // locker room, the default start.
  function deepLinkScene(deepLink) {
    var h = deepLink && deepLink.hotspot;
    if (h === 'miki' || h === 'jiro' || h === 'aya' || h === 'pigeon') {
      return { scene: 'DistrictScene', hotspot: h };
    }
    if (h === 'field') { return { scene: 'FieldScene', hotspot: 'field' }; }
    return { scene: 'LockerScene', hotspot: null };
  }

  /* ---------- interludes: LINE images between the pieces ---------- */

  // The scene is pieces — locker room, tunnel, line, snap, district,
  // each neighbour job, each return — spaced, at random, with LINE
  // images of our choice. These are ours: painted in code, in our
  // words, in our register. No photographs, no likeness, no yearbook
  // photos. Each interlude is one painted image card with one line of
  // text, shown for a tap between two pieces. The in-LIFF card is
  // built (InterludeScene); the same images are the prepared Flex
  // card and Rich Menu image designs (README §spacing) — prepared,
  // not sent, not set.
  var INTERLUDES = [
    { id: 'locker-door', label: 'The locker-room door', line: 'The locker-room door — three players, backs to us, ready to run out.' },
    { id: 'tunnel-light', label: 'The light at the end of the tunnel', line: 'The light at the end of the tunnel — the field, green and bright.' },
    { id: 'field-line', label: 'The line of scrimmage', line: 'The line of scrimmage — the ball on the line, the crowd rising.' },
    { id: 'district-street', label: 'The shopping street', line: 'The shopping street — noodles, books, the bakery, Miki\u2019s drink stand.' },
    { id: 'drink-stand', label: 'Miki\u2019s drink stand', line: 'Miki\u2019s drink stand — one drink and a small coin for the work.' },
    { id: 'kite', label: 'The kite', line: 'The kite — up in the sky, and it stays up.' },
    { id: 'pigeon', label: 'The pigeon', line: 'The pigeon — it always wins. Come back tomorrow and try again.' }
  ];

  // Pick one interlude at random. A numeric seed picks deterministically
  // (same seed, same image — for tests); no seed uses Math.random.
  // Never throws; never returns nothing.
  function pickInterlude(seed) {
    var n = INTERLUDES.length;
    var idx;
    if (typeof seed === 'number' && isFinite(seed)) {
      var s = (seed >>> 0);
      s = (s * 1664525 + 1013904223) >>> 0;
      idx = s % n;
    } else {
      idx = Math.floor(Math.random() * n);
    }
    return INTERLUDES[idx];
  }

  /* ---------- talk-back guard (shared by the page and the tests) ---------- */

  // Opt-in message to the team: trimmed, never more than 500 characters.
  // Returns { text, truncated } — the page always shows the result.
  function clampMessage(text) {
    var t = (text || '').replace(/\s+/g, ' ').trim();
    if (t.length > MAX_MESSAGE) { return { text: t.slice(0, MAX_MESSAGE), truncated: true }; }
    return { text: t, truncated: false };
  }

  /* ---------- painted figures (from behind, no faces) ---------- */

  function makeFigure(scene, palette) {
    var c = scene.add.container(0, 0);
    var g = scene.add.graphics();
    g.fillStyle(0x37474f, 1);
    g.fillRoundedRect(-8, 2, 6, 16, 2);
    g.fillRoundedRect(2, 2, 6, 16, 2);
    g.fillStyle(palette.coat, 1);
    g.fillRoundedRect(-11, -18, 22, 22, 6);
    if (palette.scarf) {
      g.fillStyle(palette.scarf, 1);
      g.fillRoundedRect(-9, -18, 18, 5, 2);
    }
    g.fillStyle(palette.coat, 1);
    g.fillRoundedRect(-15, -16, 5, 18, 2);
    g.fillRoundedRect(10, -16, 5, 18, 2);
    g.fillStyle(palette.hair || 0x2d1f16, 1);
    g.fillCircle(0, -26, 9);
    if (palette.bun) { g.fillCircle(0, -36, 4); }
    if (palette.cap) {
      g.fillStyle(palette.cap, 1);
      g.fillRoundedRect(-9, -33, 18, 5, 2);
    }
    c.add(g);
    return c;
  }

  // A player seen from behind: helmet with a stripe, jersey with the
  // name on the back. Only WILLIAMS carries a number (32) — the only
  // number that exists anywhere in v2.
  function makePlayerFigure(scene, name, number) {
    var c = scene.add.container(0, 0);
    var g = scene.add.graphics();
    // Legs (dark trousers) and cleats.
    g.fillStyle(0x1f2937, 1);
    g.fillRoundedRect(-9, 4, 7, 18, 2);
    g.fillRoundedRect(2, 4, 7, 18, 2);
    g.fillStyle(0x111827, 1);
    g.fillRoundedRect(-10, 20, 9, 4, 2);
    g.fillRoundedRect(1, 20, 9, 4, 2);
    // Jersey (navy) with shoulder pads, seen from behind.
    g.fillStyle(0x22304a, 1);
    g.fillRoundedRect(-13, -20, 26, 26, 7);
    g.fillStyle(0x2e4066, 1);
    g.fillRoundedRect(-15, -20, 7, 10, 3);
    g.fillRoundedRect(8, -20, 7, 10, 3);
    // Arms.
    g.fillStyle(0x22304a, 1);
    g.fillRoundedRect(-18, -18, 6, 20, 3);
    g.fillRoundedRect(12, -18, 6, 20, 3);
    // Helmet: shell, stripe, facemask hint — head present, face never shown.
    g.fillStyle(0xd94f3d, 1);
    g.fillCircle(0, -30, 11);
    g.fillStyle(0xffffff, 1);
    g.fillRect(-2, -41, 4, 22);
    g.fillStyle(0x9ca3af, 1);
    g.fillRect(-11, -30, 5, 3);
    c.add(g);
    // Name on the back, number only for WILLIAMS 32.
    var label = scene.add.text(0, -52, name, {
      fontSize: '11px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.55)', padding: { x: 4, y: 1 }
    }).setOrigin(0.5, 0.5);
    c.add(label);
    if (number) {
      var num = scene.add.text(0, -8, String(number), {
        fontSize: '13px', fontStyle: 'bold', color: '#ffffff'
      }).setOrigin(0.5, 0.5);
      c.add(num);
    }
    return c;
  }

  // Small painted target shapes, one per target id; unknown ids get a
  // glowing diamond with a label so new districts never break the scene.
  function drawTarget(scene, targetId, x, y) {
    var c = scene.add.container(x, y);
    var g = scene.add.graphics();
    if (targetId === 'ball') {
      g.fillStyle(0xffffff, 1); g.fillCircle(0, 0, 11);
      g.fillStyle(0x7c2d12, 1); g.fillCircle(0, 0, 4);
    } else if (targetId === 'shutter') {
      g.fillStyle(0x9ca3af, 1);
      g.fillRoundedRect(-14, -16, 28, 32, 2);
      g.lineStyle(1, 0x6b7280, 1);
      for (var i = 0; i < 4; i++) { g.lineBetween(-14, -8 + i * 8, 14, -8 + i * 8); }
      g.fillStyle(0xfbbf24, 1);
      g.fillCircle(0, 12, 3);
    } else if (targetId === 'cat1') {
      g.fillStyle(0x3f3f46, 1);
      g.fillTriangle(-8, -6, -4, -14, 0, -6);
      g.fillTriangle(0, -6, 4, -14, 8, -6);
      g.fillCircle(0, 0, 9);
      g.fillStyle(0xfbbf24, 1); g.fillCircle(-3, -1, 1.5); g.fillCircle(3, -1, 1.5);
    } else if (targetId === 'kite') {
      g.fillStyle(0xef4444, 1); g.fillTriangle(0, -16, -12, 0, 12, 0);
      g.fillStyle(0x3b82f6, 1); g.fillTriangle(-12, 0, 0, 14, 12, 0);
    } else if (targetId === 'pigeon') {
      // The side-street pigeon: grey body, head, beak — a bird, not a label.
      g.fillStyle(0x6b7280, 1); g.fillCircle(0, 0, 9);
      g.fillStyle(0x4b5563, 1); g.fillCircle(6, -8, 5);
      g.fillStyle(0xf59e0b, 1); g.fillTriangle(10, -9, 15, -7, 10, -6);
      g.fillStyle(0x9ca3af, 1); g.fillCircle(-2, 2, 3);
    } else if (targetId === 'step') {
      // Old Jiro's dusty step: a pale stone step with dust on it.
      g.fillStyle(0xd6cfc0, 1); g.fillRoundedRect(-16, -6, 32, 12, 2);
      g.fillStyle(0x8a7f6a, 1); g.fillCircle(-6, 0, 2); g.fillCircle(2, -2, 2); g.fillCircle(8, 2, 2);
    } else {
      g.fillStyle(0xfbbf24, 1);
      g.fillPoints([{ x: 0, y: -14 }, { x: 10, y: 0 }, { x: 0, y: 14 }, { x: -10, y: 0 }], true);
    }
    c.add(g);
    return c;
  }

  /* ================= Phaser scenes (only when Phaser is present) ================= */

  var LockerScene = null, TunnelScene = null, FieldScene = null, DistrictScene = null, InterludeScene = null;

  if (typeof Phaser !== 'undefined') {

  /* ---------- Scene 1: the locker room ---------- */
  // Players from behind, WITH heads/helmets. Names on the backs:
  // OKABAYASHI, REED, WILLIAMS 32 — the only names and the only number
  // in the whole app. CHOFU above them.
  LockerScene = function () { Phaser.Scene.call(this, { key: 'LockerScene' }); };
  LockerScene.prototype = Object.create(Phaser.Scene.prototype);
  LockerScene.prototype.constructor = LockerScene;
  LockerScene.prototype.init = function (data) { data = data || {}; this.district = data.district || bootData.district; this.opts = data.opts || bootData.opts; this.startHotspot = (data && ('startHotspot' in data)) ? data.startHotspot : bootData.startHotspot; };
  LockerScene.prototype.create = function () {
    var self = this;
    setCurrentPlace('locker');
    // Locker room: warm wood floor, lockers along the back wall, bench.
    this.add.rectangle(0, 0, WORLD_W, VIEW_H, 0x8a6a4a).setOrigin(0, 0);
    this.add.rectangle(0, 0, WORLD_W, 300, 0x5d4030).setOrigin(0, 0);
    for (var i = 0; i < 6; i++) {
      this.add.rectangle(18 + i * 62, 40, 52, 220, i % 2 ? 0x7a5a3a : 0x6e4f33).setOrigin(0, 0)
        .setStrokeStyle(2, 0x4a3423);
      this.add.rectangle(18 + i * 62 + 20, 60, 12, 4, 0xd9c9a8).setOrigin(0, 0);
    }
    this.add.rectangle(0, 560, WORLD_W, 26, 0x4a3423).setOrigin(0, 0);
    this.add.rectangle(0, 586, WORLD_W, VIEW_H - 586, 0x9c7b57).setOrigin(0, 0);
    // CHOFU above the players.
    this.add.text(195, 300, 'CHOFU', {
      fontSize: '44px', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5, 0.5);
    this.add.text(195, 340, 'the locker room — imagined, to be witnessed', {
      fontSize: '12px', color: '#f3e3c2'
    }).setOrigin(0.5, 0.5);
    // Three players from behind, heads/helmets on, names on the backs.
    var players = [
      { name: 'OKABAYASHI', x: 105, number: null },
      { name: 'REED', x: 195, number: null },
      { name: 'WILLIAMS', x: 285, number: 32 }
    ];
    players.forEach(function (p) {
      var fig = makePlayerFigure(self, p.name, p.number);
      fig.setPosition(p.x, 480);
      fig.setScale(1.6);
    });
    this.add.text(195, 640, 'Three players, backs to us, ready to run out.', {
      fontSize: '13px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.4)', padding: { x: 8, y: 4 }
    }).setOrigin(0.5, 0.5);
    var btn = this.add.text(195, 720, 'To the tunnel ▸', {
      fontSize: '18px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: '#06C755', padding: { x: 18, y: 10 }
    }).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerdown', function () {
      self.scene.start('InterludeScene', { district: self.district, opts: self.opts, next: 'TunnelScene', interlude: pickInterlude(), startHotspot: null });
    });
  };

  /* ---------- Scene 2: the tunnel ---------- */
  TunnelScene = function () { Phaser.Scene.call(this, { key: 'TunnelScene' }); };
  TunnelScene.prototype = Object.create(Phaser.Scene.prototype);
  TunnelScene.prototype.constructor = TunnelScene;
  TunnelScene.prototype.init = function (data) { data = data || {}; this.district = data.district || bootData.district; this.opts = data.opts || bootData.opts; this.startHotspot = (data && ('startHotspot' in data)) ? data.startHotspot : bootData.startHotspot; };
  TunnelScene.prototype.create = function () {
    var self = this;
    setCurrentPlace('tunnel');
    this.add.rectangle(0, 0, WORLD_W, VIEW_H, 0x1f2937).setOrigin(0, 0);
    // Tunnel walls converging on the light at the end.
    var g = this.add.graphics();
    g.fillStyle(0x374151, 1);
    g.fillTriangle(0, 0, 0, VIEW_H, 120, 300);
    g.fillTriangle(WORLD_W, 0, WORLD_W, VIEW_H, WORLD_W - 120, 300);
    g.fillStyle(0x111827, 1);
    g.fillTriangle(0, 0, 120, 300, 195, 260);
    g.fillStyle(0x111827, 1);
    g.fillTriangle(WORLD_W, 0, WORLD_W - 120, 300, 195, 260);
    // The light at the end: the field, green and bright.
    this.add.circle(195, 330, 90, 0xfff7cc, 0.9);
    this.add.circle(195, 330, 60, 0x86efac, 0.9);
    this.add.text(195, 330, 'the field', { fontSize: '14px', fontStyle: 'bold', color: '#14532d' }).setOrigin(0.5, 0.5);
    this.add.text(195, 180, 'the tunnel', { fontSize: '28px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5, 0.5);
    this.add.text(195, 560, 'The field waits at the end of it.', {
      fontSize: '13px', color: '#e5e7eb'
    }).setOrigin(0.5, 0.5);
    var btn = this.add.text(195, 660, 'Run out ▸', {
      fontSize: '18px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: '#06C755', padding: { x: 18, y: 10 }
    }).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerdown', function () {
      self.scene.start('InterludeScene', { district: self.district, opts: self.opts, next: 'FieldScene', interlude: pickInterlude(), startHotspot: null });
    });
  };

  /* ---------- Scene 3: the line of scrimmage + the snap ---------- */
  FieldScene = function () { Phaser.Scene.call(this, { key: 'FieldScene' }); };
  FieldScene.prototype = Object.create(Phaser.Scene.prototype);
  FieldScene.prototype.constructor = FieldScene;
  FieldScene.prototype.init = function (data) { data = data || {}; this.district = data.district || bootData.district; this.opts = data.opts || bootData.opts; this.startHotspot = (data && ('startHotspot' in data)) ? data.startHotspot : bootData.startHotspot; };
  FieldScene.prototype.create = function () {
    var self = this;
    setCurrentPlace('field');
    var d = this.district;
    this.snapBusy = false;
    // The field: green, yard lines, the line of scrimmage in white.
    this.add.rectangle(0, 0, WORLD_W, VIEW_H, 0x4a7c3a).setOrigin(0, 0);
    for (var i = 0; i < 9; i++) {
      this.add.rectangle(0, 90 + i * 80, WORLD_W, 2, 0xffffff, 0.5).setOrigin(0, 0);
    }
    this.add.rectangle(0, 420, WORLD_W, 6, 0xffffff).setOrigin(0, 0);
    this.add.text(195, 60, 'the Chofu field', { fontSize: '16px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5, 0.5);
    this.add.text(195, 84, 'the line of scrimmage', { fontSize: '12px', color: '#e8f3e2' }).setOrigin(0.5, 0.5);
    // Two lines of plain figures, backs to us, no numbers, no names.
    for (var k = 0; k < 5; k++) {
      var off = makeFigure(this, { coat: 0x22304a, hair: 0x1c1a17 });
      off.setPosition(95 + k * 50, 400);
      var def = makeFigure(this, { coat: 0x7c2d12, hair: 0x1c1a17 });
      def.setPosition(95 + k * 50, 452);
    }
    // The ball on the line.
    this.ball = drawTarget(this, 'ball', 195, 426);
    // The crowd stand, plain figures, no numbers, no names.
    var c = d.crowd || { x: 45, y: 150, rows: 2, cols: 8 };
    var stand = this.add.graphics();
    stand.fillStyle(0x64748b, 1);
    stand.fillRoundedRect(c.x - 12, c.y - 14, c.cols * 15 + 24, c.rows * 17 + 20, 4);
    this.crowdFigs = [];
    var coats = [0xdc2626, 0x2563eb, 0x16a34a, 0xca8a04, 0x7c3aed, 0xdb2777];
    for (var r = 0; r < c.rows; r++) {
      for (var j = 0; j < c.cols; j++) {
        var fig = makeFigure(this, { coat: coats[(r * c.cols + j) % coats.length], hair: 0x1c1a17 });
        fig.setPosition(c.x + j * 15, c.y + r * 17);
        fig.setScale(0.7);
        this.crowdFigs.push(fig);
      }
    }
    this.crowdBaseY = this.crowdFigs.map(function (f) { return f.y; });
    this.add.text(195, 640, 'Snap the ball — pick the run. The outcome depends on your pick.', {
      fontSize: '12px', color: '#ffffff', wordWrap: { width: 340 },
      backgroundColor: 'rgba(0,0,0,0.4)', padding: { x: 8, y: 4 }
    }).setOrigin(0.5, 0.5);
    // Three run choices, not one button that plays a sequence.
    this.snapBtns = [];
    [['Run left', 'left'], ['Run middle', 'middle'], ['Run right', 'right']].forEach(function (pair, i) {
      var b = self.add.text(75 + i * 120, 720, pair[0], {
        fontSize: '15px', fontStyle: 'bold', color: '#ffffff',
        backgroundColor: '#b42626', padding: { x: 10, y: 10 }
      }).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      b.on('pointerdown', function () { self.doSnap(pair[1]); });
      self.snapBtns.push(b);
    });
    this.snapResult = this.add.text(195, 680, '', {
      fontSize: '12px', color: '#ffffff', wordWrap: { width: 340 },
      backgroundColor: 'rgba(0,0,0,0.4)', padding: { x: 8, y: 4 }
    }).setOrigin(0.5, 0.5);
    this.walkBtn = this.add.text(195, 720, 'Walk Chofu ▸', {
      fontSize: '18px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: '#06C755', padding: { x: 18, y: 10 }
    }).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true }).setVisible(false);
    this.walkBtn.on('pointerdown', function () {
      self.scene.start('InterludeScene', { district: self.district, opts: self.opts, next: 'DistrictScene', interlude: pickInterlude(), startHotspot: null });
    });
  };
  // The snap: the visitor picks the run, the ball moves that way, a
  // plain runner crosses that way, the crowd rises and CHEERS —
  // visual only, no audio, no numbers. The outcome depends on the pick.
  FieldScene.prototype.doSnap = function (direction) {
    var self = this;
    if (this.snapBusy) { return; }
    this.snapBusy = true;
    var outcome = snapOutcome(direction);
    this.snapBtns.forEach(function (b) { b.setVisible(false); });
    this.snapResult.setText(outcome.line);
    var runner = makeFigure(this, { coat: 0x7c2d12, hair: 0x1c1a17 });
    runner.setPosition(195, 446);
    this.tweens.add({ targets: this.ball, x: outcome.ballX, duration: 500 });
    this.tweens.add({ targets: runner, x: outcome.runnerX, duration: 600 });
    this.crowdFigs.forEach(function (fig, i) {
      self.tweens.add({ targets: fig, y: self.crowdBaseY[i] - 9, duration: 220, yoyo: true, repeat: 3, delay: i * 30 });
    });
    var cheers = this.add.text(195, 300, 'CHEERS!', {
      fontSize: '40px', fontStyle: 'bold', color: '#fbbf24'
    }).setOrigin(0.5, 0.5).setScale(0.5).setDepth(15);
    this.tweens.add({ targets: cheers, scale: 1.15, duration: 350 });
    this.tweens.add({ targets: cheers, alpha: 0, delay: 1400, duration: 500 });
    var colours = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xec4899];
    for (var k = 0; k < 24; k++) {
      var dot = this.add.circle(30 + Math.random() * 330, 200, 3, colours[k % colours.length]);
      this.tweens.add({ targets: dot, y: 380 + Math.random() * 80, alpha: 0, duration: 900 + Math.random() * 700, delay: k * 40 });
    }
    this.time.delayedCall(2200, function () {
      runner.destroy();
      cheers.destroy();
      self.snapBusy = false;
      self.walkBtn.setVisible(true);
    });
    if (this.opts.onSnap) { try { this.opts.onSnap(this.district); } catch (e) {} }
    if (this.opts.onEvent) { try { this.opts.onEvent('snap_cheers', this.district.id); } catch (e) {} }
  };

  /* ---------- Interlude: a LINE image between two pieces ---------- */
  // Between pieces, a painted image card — one of our images, picked
  // at random — with one line of text. Tap it to go on to the next
  // piece. Painted in code, same register as the scenes: no photograph,
  // no likeness. The card belongs to the in-LIFF surface; the same
  // images are the prepared Flex card and Rich Menu designs.
  InterludeScene = function () { Phaser.Scene.call(this, { key: 'InterludeScene' }); };
  InterludeScene.prototype = Object.create(Phaser.Scene.prototype);
  InterludeScene.prototype.constructor = InterludeScene;
  InterludeScene.prototype.init = function (data) { data = data || {}; this.district = data.district || bootData.district; this.opts = data.opts || bootData.opts; this.nextScene = data.next || 'TunnelScene'; this.interlude = data.interlude || pickInterlude(); this.startHotspot = null; };
  InterludeScene.prototype.create = function () {
    var self = this;
    setCurrentPlace('interlude');
    var inter = this.interlude;
    this.add.rectangle(0, 0, WORLD_W, VIEW_H, 0x06C755).setOrigin(0, 0);
    // The painted image card: white, rounded, chat-bubble radius.
    var card = this.add.graphics();
    card.fillStyle(0xffffff, 1);
    card.fillRoundedRect(25, 130, WORLD_W - 50, 420, 18);
    this.paintInterludeImage(inter.id, 195, 300);
    this.add.text(195, 500, inter.label, {
      fontSize: '16px', fontStyle: 'bold', color: '#111111', wordWrap: { width: 300 }
    }).setOrigin(0.5, 0.5);
    this.add.text(195, 480, inter.line, {
      fontSize: '13px', color: '#374151', wordWrap: { width: 300 }, align: 'center'
    }).setOrigin(0.5, 0);
    var btn = this.add.text(195, 640, 'Tap to go on ▸', {
      fontSize: '18px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: '#06C755', padding: { x: 18, y: 10 }
    }).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerdown', function () { self.goOn(); });
    this.input.on('pointerdown', function () { self.goOn(); });
  };
  InterludeScene.prototype.goOn = function () {
    if (this._gone) { return; }
    this._gone = true;
    this.scene.start(this.nextScene, { district: this.district, opts: this.opts, startHotspot: null });
  };
  // One small painted picture per interlude id, drawn in code.
  InterludeScene.prototype.paintInterludeImage = function (id, cx, cy) {
    var g = this.add.graphics();
    if (id === 'locker-door') {
      g.fillStyle(0x7a5a3a, 1); g.fillRoundedRect(cx - 45, cy - 90, 90, 180, 4);
      g.fillStyle(0x5d4030, 1); g.fillRect(cx - 45, cy - 90, 90, 10);
      g.fillStyle(0xd9c9a8, 1); g.fillCircle(cx + 32, cy, 6);
      g.fillStyle(0xffffff, 1); g.fillRoundedRect(cx - 30, cy - 70, 60, 22, 3);
      g.fillStyle(0x22304a, 1); g.fillRect(cx - 30, cy - 70, 60, 4);
    } else if (id === 'tunnel-light') {
      g.fillStyle(0x1f2937, 1); g.fillTriangle(cx - 140, cy - 90, cx - 140, cy + 90, cx - 40, cy - 30);
      g.fillTriangle(cx + 140, cy - 90, cx + 140, cy + 90, cx + 40, cy - 30);
      g.fillStyle(0xfff7cc, 1); g.fillCircle(cx, cy, 55);
      g.fillStyle(0x86efac, 1); g.fillCircle(cx, cy, 34);
    } else if (id === 'field-line') {
      g.fillStyle(0x4a7c3a, 1); g.fillRoundedRect(cx - 140, cy - 90, 280, 180, 4);
      g.fillStyle(0xffffff, 1); g.fillRect(cx - 140, cy - 2, 280, 4);
      for (var i = 0; i < 4; i++) { g.fillRect(cx - 140, cy - 80 + i * 50, 280, 2); }
      g.fillStyle(0xffffff, 1); g.fillCircle(cx, cy, 10);
      g.fillStyle(0x7c2d12, 1); g.fillCircle(cx, cy, 4);
    } else if (id === 'district-street') {
      g.fillStyle(0xbfd9e8, 1); g.fillRoundedRect(cx - 140, cy - 90, 280, 180, 4);
      g.fillStyle(0xf3e3c2, 1); g.fillRoundedRect(cx - 130, cy - 20, 70, 70, 3);
      g.fillStyle(0xb8543f, 1); g.fillTriangle(cx - 136, cy - 16, cx - 95, cy - 44, cx - 54, cy - 16);
      g.fillStyle(0xe8dcc0, 1); g.fillRoundedRect(cx - 30, cy - 20, 70, 70, 3);
      g.fillStyle(0x2a6cb6, 1); g.fillTriangle(cx - 36, cy - 16, cx + 5, cy - 44, cx + 46, cy - 16);
      g.fillStyle(0x5b6470, 1); g.fillRect(cx - 140, cy + 54, 280, 36);
      g.fillStyle(0xffe08a, 1); g.fillRect(cx - 60, cy + 70, 26, 4); g.fillRect(cx + 34, cy + 70, 26, 4);
    } else if (id === 'drink-stand') {
      g.fillStyle(0xe8dcc0, 1); g.fillRoundedRect(cx - 80, cy - 40, 160, 110, 4);
      g.fillStyle(0x2a6cb6, 1); g.fillTriangle(cx - 88, cy - 36, cx, cy - 80, cx + 88, cy - 36);
      g.fillStyle(0xdc2626, 1); g.fillRoundedRect(cx - 50, cy - 10, 26, 40, 3);
      g.fillStyle(0xbfdbfe, 1); g.fillRoundedRect(cx - 46, cy - 4, 18, 16, 2);
      g.fillStyle(0xfbbf24, 1); g.fillCircle(cx + 40, cy + 10, 12);
      g.fillStyle(0xffffff, 1); g.fillCircle(cx + 40, cy + 10, 5);
    } else if (id === 'kite') {
      drawTarget(this, 'kite', cx, cy);
    } else if (id === 'pigeon') {
      drawTarget(this, 'pigeon', cx, cy);
    } else {
      g.fillStyle(0xfbbf24, 1);
      g.fillPoints([{ x: cx, y: cy - 40 }, { x: cx + 28, y: cy }, { x: cx, y: cy + 40 }, { x: cx - 28, y: cy }], true);
    }
  };

  /* ---------- Scene 4: the walkable district ---------- */
  DistrictScene = function () { Phaser.Scene.call(this, { key: 'DistrictScene' }); };
  DistrictScene.prototype = Object.create(Phaser.Scene.prototype);
  DistrictScene.prototype.constructor = DistrictScene;
  DistrictScene.prototype.init = function (data) { data = data || {}; this.district = data.district || bootData.district; this.opts = data.opts || bootData.opts; this.startHotspot = (data && ('startHotspot' in data)) ? data.startHotspot : bootData.startHotspot; };

  DistrictScene.prototype.create = function () {
    var self = this;
    setCurrentPlace('district');
    var d = this.district;
    this.allSave = loadSave();
    this.save = districtSave(this.allSave, d.id);
    this.activeMission = null;
    this.walkTarget = null;
    this.pendingTalk = null;
    this.dialogueOpen = false;
    this.stepStartX = null;
    this.sideOpen = false;
    this.snapBusy = false;

    var tk = todayKey(new Date());
    if (this.save.daysPlayed.indexOf(tk) === -1) { this.save.daysPlayed.push(tk); }
    this.persist();

    this.paintDistrict(d);

    // Fog as a feeling (E-10): the district starts in a warm faded
    // past and washes into full-colour present as the visitor walks.
    // World-space, above the painted place, below the people — the
    // place fades in, the neighbours were always there.
    this.walked = 0;
    this.lastWalkX = 195;
    this.lastWalkY = 1040;
    this.fogOverlay = this.add.rectangle(0, 0, WORLD_W, WORLD_H, 0xe8dcc0)
      .setOrigin(0, 0).setAlpha(fogAlphaFor(0));
    this.renderCompletedMarks();

    // Contacts (fictional people only).
    this.contactObjs = {};
    d.contacts.forEach(function (c) {
      var fig = makeFigure(self, c.palette);
      fig.setPosition(c.x, c.y);
      self.add.text(c.x, c.y + 28, c.name, {
        fontSize: '12px', fontStyle: 'bold', color: '#123f3a',
        backgroundColor: 'rgba(255,255,255,0.75)', padding: { x: 4, y: 1 }
      }).setOrigin(0.5, 0.5);
      var ms = missionStateFor(self.save, c.id);
      var bubble = self.add.text(c.x, c.y - 42, ms.done ? '♥' : '!', {
        fontSize: '18px', fontStyle: 'bold', color: ms.done ? '#b91c1c' : '#b45309',
        backgroundColor: '#fef3c7', padding: { x: 6, y: 1 }
      }).setOrigin(0.5, 0.5);
      fig.setInteractive(new Phaser.Geom.Rectangle(-20, -42, 40, 64), Phaser.Geom.Rectangle.Contains);
      fig.on('pointerdown', function () { self.tryTalk(c); });
      self.contactObjs[c.id] = { data: c, fig: fig, bubble: bubble };
    });

    // The player, silhouette from behind.
    this.player = makeFigure(this, { coat: 0x22304a, hair: 0x1c1a17, cap: 0xd94f3d });
    this.player.setPosition(195, 1040);
    this.playerName = this.add.text(195, 1068, 'you', {
      fontSize: '11px', color: '#22304a',
      backgroundColor: 'rgba(255,255,255,0.7)', padding: { x: 4, y: 1 }
    }).setOrigin(0.5, 0.5);

    // Look-closely finds ("?" markers).
    this.findObjs = {};
    d.finds.forEach(function (f) {
      if (self.save.finds[f.id]) { return; }
      var mark = self.add.text(f.x, f.y, '?', {
        fontSize: '16px', fontStyle: 'bold', color: '#1e3a5f',
        backgroundColor: 'rgba(255,255,255,0.85)', padding: { x: 7, y: 2 }
      }).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      mark.on('pointerdown', function () {
        self.save.finds[f.id] = true;
        self.persist();
        mark.destroy();
        self.showDialogue([{ who: f.label, text: f.effect }]);
      });
      self.findObjs[f.id] = mark;
    });

    // Camera follows the player through the taller world.
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    this.buildHud(d);
    this.buildDialogue();
    this.renderTargets();

    // People popping in and out: roster NPCs, walkers, a cat.
    this.npcs = [];
    this.walkers = [];
    this.cat = null;
    this.npcIndex = 0;
    this.npcNextAt = 3500;
    // The first walker crosses at once (E-3): the street is already
    // alive when the visitor arrives, not empty until 8 seconds in.
    this.walkerNextAt = 0;
    this.catNextAt = 15000;
    this.pigeonQuip = 0;
    this.spawnPigeon();

    // Deep-link arrival: a shared contact walks the player to that
    // contact and opens their talk on arrival (pendingTalk, handled
    // in update); a shared pigeon greets the visitor where it lives.
    if (this.startHotspot === 'miki' || this.startHotspot === 'jiro' || this.startHotspot === 'aya') {
      var dc = this.contactById(this.startHotspot);
      if (dc) {
        this.pendingTalk = dc.id;
        this.walkTarget = { x: dc.x + 30, y: dc.y + 46 };
      }
    } else if (this.startHotspot === 'pigeon') {
      this.showDialogue([{ who: 'The pigeon', text: 'The pigeon wins again. It always wins. Come back tomorrow and try again.' }]);
    }

    // Tap-to-walk anywhere on the ground (world coords via camera).
    // Screen-space UI bands are never walk targets: the top HUD strip
    // and the bottom strip (day line, objective, hint, buttons) are
    // fixed to the camera, so a tap there must never send the player
    // walking — without this, tapping "Side street" also queued a walk.
    this.input.on('pointerdown', function (pointer) {
      if (self.dialogueOpen || self.sideOpen) { return; }
      if (pointer.y < 80 || pointer.y > VIEW_H - 180) { return; }
      var wp = self.cameras.main.getWorldPoint(pointer.x, pointer.y);
      self.walkTarget = { x: wp.x, y: wp.y };
    });
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,SPACE');
    this.refreshHud();
  };

  DistrictScene.prototype.persist = function () { writeSave(this.allSave); };

  DistrictScene.prototype.paintDistrict = function (d) {
    var self = this;
    var p = d.paint;
    // Sky + sun.
    this.add.rectangle(0, 0, WORLD_W, 160, parseInt(p.sky.replace('#', '0x'), 16)).setOrigin(0, 0);
    this.add.circle(330, 42, 20, 0xffe08a);
    this.add.circle(330, 42, 13, 0xffeeb0);
    // Landmark: Ajinomoto Stadium at the north end.
    this.paintLandmark(p.landmarkLabel);
    // Ground.
    this.add.rectangle(0, 160, WORLD_W, WORLD_H - 160, parseInt(p.ground.replace('#', '0x'), 16)).setOrigin(0, 0);
    // Buildings — collision rects, fading toward the landmark.
    this.buildingRects = p.buildings.map(function (b) { return { x: b.x, y: b.y, w: b.w, h: b.h }; });
    this.buildingGroup = this.add.container(0, 0);
    p.buildings.forEach(function (b) {
      var g = self.add.graphics();
      g.fillStyle(parseInt((b.wall || '#f3e3c2').replace('#', '0x'), 16), 1);
      g.fillRoundedRect(b.x, b.y + 22, b.w, b.h - 22, 3);
      g.fillStyle(parseInt((b.roof || '#b8543f').replace('#', '0x'), 16), 1);
      g.fillTriangle(b.x - 6, b.y + 26, b.x + b.w / 2, b.y, b.x + b.w + 6, b.y + 26);
      g.fillStyle(0xffd27a, 1);
      g.fillRoundedRect(b.x + 12, b.y + 38, 18, 16, 2);
      g.fillStyle(0x7fa8c9, 1);
      g.fillRoundedRect(b.x + b.w - 30, b.y + 38, 18, 16, 2);
      g.fillStyle(0x6b4a2f, 1);
      g.fillRoundedRect(b.x + b.w / 2 - 9, b.y + 40, 18, 34, 2);
      if (b.label) {
        self.add.text(b.x + b.w / 2, b.y + b.h + 12, b.label, {
          fontSize: '10px', color: '#4c6440'
        }).setOrigin(0.5, 0.5);
      }
      self.buildingGroup.add(g);
    });
    // Street.
    var streetY = p.streetY || 300;
    this.add.rectangle(0, streetY, WORLD_W, 62, parseInt(p.street.replace('#', '0x'), 16)).setOrigin(0, 0);
    this.add.rectangle(0, streetY, WORLD_W, 4, 0xffffff).setOrigin(0, 0);
    this.add.rectangle(0, streetY + 58, WORLD_W, 4, 0xffffff).setOrigin(0, 0);
    for (var i = 0; i < 7; i++) {
      this.add.rectangle(30 + i * 55, streetY + 31, 26, 4, 0xffe08a).setOrigin(0.5, 0.5);
    }
    // The open ground / field at the middle of the district.
    var f = this.add.graphics();
    f.fillStyle(parseInt((p.plaza || '#5da24a').replace('#', '0x'), 16), 1);
    f.fillRoundedRect(20, 390, 350, 300, 8);
    f.lineStyle(3, 0xffffff, 0.85);
    f.strokeRect(20, 390, 350, 300);
    f.strokeCircle(195, 540, 42);
    f.lineBetween(20, 540, 370, 540);
    this.add.text(195, 668, p.plazaLabel || 'the open ground', {
      fontSize: '11px', color: '#e8f3e2'
    }).setOrigin(0.5, 0.5);
    // Park strip near the south end.
    var pk = this.add.graphics();
    pk.fillStyle(0x65a30d, 1);
    pk.fillRoundedRect(20, 880, 350, 150, 8);
    pk.fillStyle(0x166534, 1);
    pk.fillCircle(80, 930, 16); pk.fillCircle(160, 915, 20); pk.fillCircle(260, 930, 16); pk.fillCircle(320, 918, 14);
    this.add.text(195, 1000, 'the park strip', { fontSize: '11px', color: '#e8f3e2' }).setOrigin(0.5, 0.5);
    // Footpath at the south edge.
    this.add.rectangle(0, 1050, WORLD_W, WORLD_H - 1050, 0xcbb89a).setOrigin(0, 0);
    this.add.text(195, 1072, d.name + ' — a district to walk', {
      fontSize: '11px', color: '#6b5a3e'
    }).setOrigin(0.5, 0.5);

    this.paintStreetLife(d);
  };

  // Dense-street life: neon shop signs in our own words (generic words
  // only, no trademarks), striped awnings, street lamps, a vending
  // machine, and floodlights breathing over the stadium. All drawn in
  // code; no copied art.
  DistrictScene.prototype.paintStreetLife = function (d) {
    var self = this;
    var p = d.paint;
    var streetY = p.streetY || 300;
    (p.signs || []).forEach(function (s) {
      var col = s.color || '#ff5a5a';
      var halo = self.add.rectangle(s.x, 226, 76, 20, 0xffffff, 0.12).setOrigin(0.5, 0.5);
      self.tweens.add({ targets: halo, alpha: 0.05, duration: 1400, yoyo: true, repeat: -1 });
      self.add.text(s.x, 226, s.text, {
        fontSize: '11px', fontStyle: 'bold', color: col,
        backgroundColor: 'rgba(20,20,30,0.85)', padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 0.5);
      var aw = self.add.graphics();
      for (var i = 0; i < 5; i++) {
        aw.fillStyle(i % 2 ? 0xffffff : 0x334155, 1);
        aw.fillRect(s.x - 30 + i * 12, 242, 12, 8);
      }
    });
    [48, 195, 342].forEach(function (lx) {
      self.add.rectangle(lx, streetY + 12, 3, 22, 0x374151).setOrigin(0.5, 0);
      self.add.circle(lx, streetY + 10, 10, 0xffe08a, 0.25);
      var bulb = self.add.circle(lx, streetY + 10, 4, 0xffe08a);
      self.tweens.add({ targets: bulb, alpha: 0.7, duration: 900 + lx, yoyo: true, repeat: -1 });
    });
    var vm = self.add.graphics();
    vm.fillStyle(0xdc2626, 1);
    vm.fillRoundedRect(356, streetY - 34, 26, 40, 3);
    vm.fillStyle(0xbfdbfe, 1);
    vm.fillRoundedRect(360, streetY - 28, 18, 16, 2);
    vm.fillStyle(0xffffff, 1);
    vm.fillRoundedRect(360, streetY - 8, 18, 4, 1);
    self.add.text(369, streetY + 12, 'DRINK', {
      fontSize: '7px', fontStyle: 'bold', color: '#7f1d1d'
    }).setOrigin(0.5, 0.5);
    var glow = self.add.circle(195, 100, 60, 0xfff7cc, 0.10);
    self.tweens.add({ targets: glow, alpha: 0.18, duration: 2000, yoyo: true, repeat: -1 });
  };

  DistrictScene.prototype.paintLandmark = function (label) {
    var g = this.add.graphics();
    g.fillStyle(0x8fa3b8, 1);
    g.fillRoundedRect(45, 62, 300, 78, 10);
    g.fillStyle(0x6b7f95, 1);
    g.fillRoundedRect(45, 62, 300, 16, { tl: 10, tr: 10, bl: 0, br: 0 });
    g.fillStyle(0xe8eef2, 1);
    for (var i = 0; i < 9; i++) { g.fillRoundedRect(62 + i * 31, 92, 18, 22, 3); }
    g.fillStyle(0x3f6d4e, 1);
    g.fillRoundedRect(95, 118, 200, 22, 4);
    g.lineStyle(2, 0xffffff, 0.9);
    g.strokeCircle(195, 129, 8);
    this.add.text(195, 46, label, {
      fontSize: '13px', fontStyle: 'bold', color: '#33506b'
    }).setOrigin(0.5, 0.5);
    this.add.text(195, 152, 'present day', {
      fontSize: '10px', color: '#5b7186'
    }).setOrigin(0.5, 0.5);
  };

  /* ---------- HUD (fixed to the camera, not the world) ---------- */

  DistrictScene.prototype.buildHud = function (d) {
    var self = this;
    var today = new Date();
    var top = this.add.rectangle(0, 0, WORLD_W, 30, 0x000000, 0.25).setOrigin(0, 0).setScrollFactor(0);
    this.add.text(10, 8, d.name, { fontSize: '12px', fontStyle: 'bold', color: '#ffffff' }).setScrollFactor(0);
    // Mini-map (lights up as places are visited and jobs are done).
    this.mapPanel = this.add.rectangle(WORLD_W - 96, 4, 88, 58, 0x000000, 0.45).setOrigin(0, 0).setScrollFactor(0);
    this.mapTitle = this.add.text(WORLD_W - 92, 7, 'DISTRICT MAP', { fontSize: '8px', fontStyle: 'bold', color: '#ffffff' }).setScrollFactor(0);
    this.mapGfx = this.add.graphics().setScrollFactor(0);
    this.mapPlayerDot = this.add.circle(0, 0, 3, 0xffffff).setScrollFactor(0);
    this.trustText = this.add.text(10, 34, '', { fontSize: '12px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.35)', padding: { x: 5, y: 2 } }).setScrollFactor(0);
    this.jobsText = this.add.text(10, 56, '', { fontSize: '12px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.35)', padding: { x: 5, y: 2 } }).setScrollFactor(0);
    // Calendar: today's job + featured contact. A returning visitor
    // is told so in plain words (E-8): the place kept their work.
    var daily = dailyContactFor(d, today);
    var back = returnLine(this.save, d, todayKey(today));
    this.dayText = this.add.text(10, VIEW_H - 140, (back ? back + ' ' : '') + 'Today: ' + dayJobFor(d, today) + ' — ' + daily.name + ' has today\u2019s job.', {
      fontSize: '11px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.45)', padding: { x: 6, y: 3 }, wordWrap: { width: WORLD_W - 20 }
    }).setScrollFactor(0);
    this.objective = this.add.text(10, VIEW_H - 118, '', {
      fontSize: '12px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.45)', padding: { x: 6, y: 3 }
    }).setScrollFactor(0);
    this.hint = this.add.text(195, VIEW_H - 96, 'Tap to walk  •  Tap a person to talk', {
      fontSize: '10px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.4)', padding: { x: 6, y: 3 }
    }).setOrigin(0.5, 0.5).setScrollFactor(0);
    this.sideBtn = this.add.text(WORLD_W - 10, VIEW_H - 140, 'Side street ▸', {
      fontSize: '11px', color: '#ffffff',
      backgroundColor: 'rgba(6,199,85,0.9)', padding: { x: 6, y: 3 }
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0);
    this.sideBtn.on('pointerdown', function () { self.openSide(); });
    // 2029 — text only, never a scene; shown only after the episode is done.
    this.futureBtn = this.add.text(WORLD_W - 10, VIEW_H - 168, '2029?', {
      fontSize: '11px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 6, y: 3 }
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0).setVisible(false);
    this.futureBtn.on('pointerdown', function () {
      self.showDialogue([{ who: '2029 — a question, in words only', text: d.future2029 }]);
    });
    this.resetBtn = this.add.text(WORLD_W - 10, VIEW_H - 96, '↺ reset', {
      fontSize: '10px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 6, y: 3 }
    }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0);
    this.resetBtn.on('pointerdown', function () {
      self.save.missions = {}; self.save.finds = {}; self.save.trust = {};
      self.save.visited = {}; self.save.sideDone = false;
      self.activeMission = null;
      self.persist();
      self.scene.restart();
    });
  };

  DistrictScene.prototype.drawMap = function () {
    var d = this.district;
    var doneCount = d.contacts.filter(function (c) { return missionStateFor(this.save, c.id).done; }, this).length;
    var lit = doneCount >= d.contacts.length;
    var g = this.mapGfx;
    g.clear();
    this.mapPanel.setFillStyle(lit ? 0x7c5a10 : 0x000000, lit ? 0.75 : 0.45);
    this.mapTitle.setText(lit ? 'DISTRICT MAP  ✦ lit' : 'DISTRICT MAP');
    var i, p;
    for (i = 0; i < d.places.length; i++) {
      p = d.places[i];
      var visited = !!this.save.visited[p.id];
      g.fillStyle((lit || visited) ? 0xfbbf24 : 0x9aa0a6, 1);
      g.fillCircle(312 + i * 18, 40, visited ? 5 : 3);
    }
    g.fillStyle(lit ? 0xfbbf24 : 0x8fa3b8, 1);
    g.fillRect(306, 10, 68, 8);
    g.fillStyle(lit ? 0x4ade80 : 0x5da24a, 1);
    g.fillRect(306, 48, 68, 10);
  };

  DistrictScene.prototype.refreshHud = function () {
    var d = this.district;
    var hearts = d.contacts.map(function (c) {
      return c.name + ' ' + (missionStateFor(this.save, c.id).done ? '♥' : '♡');
    }, this).join('  ');
    this.trustText.setText('Trust: ' + hearts);
    var done = d.contacts.filter(function (c) { return missionStateFor(this.save, c.id).done; }, this).length;
    this.jobsText.setText('Jobs done: ' + done + ' of ' + d.contacts.length +
      (this.save.sideDone ? '  •  Side street played' : ''));
    if (!this.activeMission) {
      this.objective.setText('No job yet — walk to someone and tap them.');
    } else {
      var c = this.contactById(this.activeMission);
      var ms = missionStateFor(this.save, c.id);
      if (ms.done) {
        this.objective.setText(c.mission.title + ' — done. ' + c.mission.done);
      } else {
        var step = c.mission.steps[ms.step];
        this.objective.setText('Job: ' + c.mission.title + ' — step ' + (ms.step + 1) + ' of ' +
          c.mission.steps.length + ': ' + step.label);
      }
    }
    // 2029 unlocks only after the episode (mission) is done.
    var allDone = done >= d.contacts.length;
    this.futureBtn.setVisible(allDone);
    var self = this;
    d.contacts.forEach(function (c) {
      var ms = missionStateFor(self.save, c.id);
      var o = self.contactObjs[c.id];
      o.bubble.setText(ms.done ? '♥' : '!');
      o.bubble.setColor(ms.done ? '#b91c1c' : '#b45309');
    });
    this.drawMap();
  };

  DistrictScene.prototype.contactById = function (id) {
    var found = null;
    this.district.contacts.forEach(function (c) { if (c.id === id) { found = c; } });
    return found;
  };

  DistrictScene.prototype.currentStep = function () {
    if (!this.activeMission) { return null; }
    var c = this.contactById(this.activeMission);
    if (!c) { return null; }
    var ms = missionStateFor(this.save, c.id);
    return ms.done ? null : c.mission.steps[ms.step];
  };

  DistrictScene.prototype.renderTargets = function () {
    if (this.targetObj) { this.targetObj.destroy(); this.targetObj = null; }
    if (this.targetLabel) { this.targetLabel.destroy(); this.targetLabel = null; }
    var step = this.currentStep();
    if (!step || step.kind !== 'tap') { return; }
    var self = this;
    var ty = step.y === undefined ? 566 : step.y;
    this.targetObj = drawTarget(this, step.target, step.x, ty);
    this.targetObj.setInteractive(new Phaser.Geom.Circle(0, 0, 24), Phaser.Geom.Circle.Contains);
    this.targetObj.on('pointerdown', function () {
      self.walkTarget = { x: step.x, y: ty };
    });
    this.tweens.add({ targets: this.targetObj, scale: 1.15, duration: 500, yoyo: true, repeat: -1 });
    this.targetLabel = this.add.text(step.x, ty + 30, step.label, {
      fontSize: '11px', color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.45)', padding: { x: 4, y: 1 }
    }).setOrigin(0.5, 0.5);
  };

  /* ---------- dialogue (fixed to the camera) ---------- */

  DistrictScene.prototype.buildDialogue = function () {
    var self = this;
    this.dialogueBox = this.add.container(10, VIEW_H - 106).setDepth(10).setVisible(false).setScrollFactor(0);
    var panel = this.add.rectangle(0, 0, WORLD_W - 20, 96, 0xffffff, 0.97)
      .setOrigin(0, 0).setStrokeStyle(2, 0x22304a);
    this.dialogueName = this.add.text(14, 10, '', { fontSize: '12px', fontStyle: 'bold', color: '#06C755' });
    this.dialogueBody = this.add.text(14, 30, '', {
      fontSize: '14px', color: '#1f2937', wordWrap: { width: WORLD_W - 48 }
    });
    var next = this.add.text(WORLD_W - 34, 74, 'tap ▸', { fontSize: '11px', color: '#6b7280' });
    this.dialogueBox.add([panel, this.dialogueName, this.dialogueBody, next]);
    this.dialogueBox.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, WORLD_W - 20, 96), Phaser.Geom.Rectangle.Contains
    );
    this.dialogueBox.on('pointerdown', function () { self.advanceDialogue(); });
  };

  DistrictScene.prototype.showDialogue = function (lines, after) {
    this.dialogueLines = lines;
    this.dialogueIndex = 0;
    this.dialogueAfter = after || null;
    this.dialogueOpen = true;
    this.walkTarget = null;
    this.dialogueBox.setVisible(true);
    this.renderDialogueLine();
  };

  DistrictScene.prototype.renderDialogueLine = function () {
    var line = this.dialogueLines[this.dialogueIndex];
    this.dialogueName.setText(line.who);
    this.dialogueBody.setText(line.text);
  };

  DistrictScene.prototype.advanceDialogue = function () {
    this.dialogueIndex += 1;
    if (this.dialogueIndex < this.dialogueLines.length) { this.renderDialogueLine(); return; }
    this.dialogueBox.setVisible(false);
    this.dialogueOpen = false;
    var after = this.dialogueAfter;
    this.dialogueAfter = null;
    if (after) { after(); }
  };

  /* ---------- talking & missions ---------- */

  DistrictScene.prototype.near = function (x, y, range) {
    return Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y) < range;
  };

  DistrictScene.prototype.tryTalk = function (c) {
    if (this.dialogueOpen || this.sideOpen) { return; }
    if (!this.near(c.x, c.y, 80)) {
      this.walkTarget = { x: c.x + 30, y: c.y + 46 };
      this.pendingTalk = c.id;
      return;
    }
    this.talkTo(c);
  };

  DistrictScene.prototype.talkTo = function (c) {
    var self = this;
    setCurrentPlace(c.id);
    var ms = missionStateFor(this.save, c.id);
    if (ms.done) {
      this.showDialogue([{ who: c.name, text: c.mission.done }].concat(
        (c.idleLines || []).map(function (t) { return { who: c.name, text: t }; })
      ));
      return;
    }
    if (this.activeMission && this.activeMission !== c.id) {
      this.showDialogue([{ who: c.name, text: 'Finish the job you are on first — tap that person again to hear it once more.' }]);
      return;
    }
    this.activeMission = c.id;
    if (ms.step === 0) {
      // Tapping the person IS the talk step: it completes when they speak.
      this.showDialogue(c.mission.introLines, function () {
        var r = advanceMission(c.mission, ms);
        self.save.missions[c.id] = r.state;
        self.persist();
        self.stepStartX = null;
        self.refreshHud();
        self.renderTargets();
        var next = c.mission.steps[r.state.step];
        if (next) { self.showDialogue([{ who: 'Job', text: next.label + ' — ' + next.hint }]); }
      });
    } else {
      var step = c.mission.steps[ms.step];
      this.showDialogue([{ who: c.name, text: step.label + ' — ' + step.hint }]);
    }
    this.refreshHud();
    this.renderTargets();
  };

  DistrictScene.prototype.advanceStep = function () {
    var c = this.contactById(this.activeMission);
    if (!c) { return; }
    var ms = missionStateFor(this.save, c.id);
    var r = advanceMission(c.mission, ms);
    this.save.missions[c.id] = r.state;
    this.stepStartX = null;
    if (r.event === 'completed') {
      this.save.trust[c.id] = 1;
      this.persist();
      this.refreshHud();
      this.renderTargets();
      this.renderCompletedMarks();
      this.showDialogue([{ who: c.name, text: c.mission.done }]);
      if (this.opts.onMissionDone) { try { this.opts.onMissionDone(c, this.district); } catch (e) {} }
      if (this.opts.onEvent) { try { this.opts.onEvent('mission_done', c.id); } catch (e) {} }
    } else {
      this.persist();
      this.refreshHud();
      this.renderTargets();
      var next = c.mission.steps[r.state.step];
      if (next) { this.showDialogue([{ who: 'Job', text: next.label + ' — ' + next.hint }]); }
    }
  };

  /* ---------- people popping in and out ---------- */

  // One roster NPC pops in: walks the route, pauses to wave / sit /
  // open a shutter / stand, then walks off the edge and disappears.
  DistrictScene.prototype.spawnNpc = function (def) {
    var self = this;
    var fig = makeFigure(this, def.palette);
    var start = def.route[0];
    fig.setPosition(start.x, start.y);
    var label = this.add.text(start.x, start.y + 28, def.name, {
      fontSize: '11px', fontStyle: 'bold', color: '#123f3a',
      backgroundColor: 'rgba(255,255,255,0.8)', padding: { x: 4, y: 1 }
    }).setOrigin(0.5, 0.5);
    var bubble = this.add.text(start.x, start.y - 42, '', {
      fontSize: '16px', fontStyle: 'bold', color: '#b45309',
      backgroundColor: '#fef3c7', padding: { x: 6, y: 1 }
    }).setOrigin(0.5, 0.5).setVisible(false);
    fig.setInteractive(new Phaser.Geom.Rectangle(-20, -42, 40, 64), Phaser.Geom.Rectangle.Contains);
    var npc = {
      def: def, fig: fig, label: label, bubble: bubble,
      wp: 1, waitUntil: 0, actDone: false, shutter: null, speed: 55
    };
    fig.on('pointerdown', function () {
      if (self.dialogueOpen || self.sideOpen) { return; }
      self.showDialogue([{ who: def.name, text: def.line }]);
    });
    this.npcs.push(npc);
    return npc;
  };

  DistrictScene.prototype.spawnNpcById = function (id) {
    var found = null;
    (this.district.npcs || []).forEach(function (n) { if (n.id === id) { found = n; } });
    if (!found) { return null; }
    return this.spawnNpc(found);
  };

  // An unnamed walker crosses the street and disappears off the edge.
  // The first walker carries a shopping basket (design §2): the street
  // is already alive when the visitor arrives.
  DistrictScene.prototype.spawnWalker = function () {
    var coats = [0x475569, 0x7c3aed, 0x06C755, 0xb45309, 0xbe185d, 0x1d4ed8];
    var dir = Math.random() < 0.5 ? 1 : -1;
    var streetY = (this.district.paint.streetY || 300) + 31;
    var startX = dir === 1 ? -20 : WORLD_W + 20;
    var fig = makeFigure(this, { coat: coats[Math.floor(Math.random() * coats.length)], hair: 0x1c1a17 });
    fig.setPosition(startX, streetY);
    var basket = this.add.graphics();
    basket.fillStyle(0x8a5a2b, 1);
    basket.fillRoundedRect(8, -8, 12, 9, 2);
    basket.fillStyle(0x5d4030, 1);
    basket.fillRect(10, -12, 8, 3);
    fig.add(basket);
    this.walkers.push({ fig: fig, dir: dir, speed: 70 });
    return fig;
  };

  // A cat trots across the street and is gone.
  DistrictScene.prototype.spawnCat = function () {
    var streetY = (this.district.paint.streetY || 300) + 31;
    var dir = Math.random() < 0.5 ? 1 : -1;
    var startX = dir === 1 ? -20 : WORLD_W + 20;
    var cat = drawTarget(this, 'cat1', startX, streetY);
    this.cat = { fig: cat, dir: dir, speed: 115 };
    return cat;
  };

  // The side-street pigeon, in the district itself (E-7): a small
  // playable oddity, not a text card. Tap it and it hops away with a
  // quip — the pigeon always wins. It stays where it is, on the street.
  DistrictScene.prototype.spawnPigeon = function () {
    var self = this;
    var quips = [
      'The pigeon wins again. It always wins. Come back tomorrow and try again.',
      'The pigeon struts past, unimpressed, and wins again.',
      'Crumbs? The pigeon takes them — and wins anyway.'
    ];
    var pigeon = drawTarget(this, 'pigeon', 340, 331);
    pigeon.setInteractive(new Phaser.Geom.Circle(0, 0, 24), Phaser.Geom.Circle.Contains);
    pigeon.on('pointerdown', function () {
      if (self.dialogueOpen || self.sideOpen) { return; }
      self.tweens.add({ targets: pigeon, y: 331 - 14, duration: 180, yoyo: true });
      var line = quips[self.pigeonQuip % quips.length];
      self.pigeonQuip += 1;
      self.showDialogue([{ who: 'The pigeon', text: line }]);
    });
    this.pigeon = pigeon;
    return pigeon;
  };

  // Visible change that stays changed (E-5): rebuild the marks for
  // finished jobs from the save — the ball back with Miki, the step
  // clean, the kite up in the sky. Called on entry and on completion,
  // so a returning visitor sees what they did still standing.
  DistrictScene.prototype.renderCompletedMarks = function () {
    if (this.doneMarks) { this.doneMarks.destroy(); this.doneMarks = null; }
    var self = this;
    var done = doneContactIds(this.save);
    if (!done.length) { return; }
    this.doneMarks = this.add.container(0, 0);
    done.forEach(function (id) {
      if (id === 'miki') {
        self.doneMarks.add(drawTarget(self, 'ball', 88, 380));
      } else if (id === 'jiro') {
        // The step, clean: a pale stone step with no dust on it.
        var g = self.add.graphics();
        g.fillStyle(0xe8e2d2, 1);
        g.fillRoundedRect(90 - 16, 810 - 6, 32, 12, 2);
        self.doneMarks.add(g);
      } else if (id === 'aya') {
        self.doneMarks.add(drawTarget(self, 'kite', 300, 90));
      }
    });
  };

  DistrictScene.prototype.npcCount = function () { return this.npcs.length; };

  DistrictScene.prototype.updateNpcs = function (time, dt) {
    var self = this;
    if (this.dialogueOpen || this.sideOpen) { return; }

    // Scheduler: a roster NPC pops in every 9–16 s (max 2 at once),
    // a walker crosses every 12–20 s, a cat every 20–35 s.
    if ((this.district.npcs || []).length && time > this.npcNextAt && this.npcs.length < 2) {
      var def = this.district.npcs[this.npcIndex % this.district.npcs.length];
      this.npcIndex += 1;
      this.spawnNpc(def);
      this.npcNextAt = time + 9000 + Math.random() * 7000;
    }
    if (time > this.walkerNextAt) {
      this.spawnWalker();
      this.walkerNextAt = time + 12000 + Math.random() * 8000;
    }
    if (time > this.catNextAt) {
      this.spawnCat();
      this.catNextAt = time + 20000 + Math.random() * 15000;
    }

    this.walkers = this.walkers.filter(function (w) {
      w.fig.x += w.dir * w.speed * dt;
      if (w.fig.x < -30 || w.fig.x > WORLD_W + 30) { w.fig.destroy(); return false; }
      return true;
    });

    if (this.cat) {
      this.cat.fig.x += this.cat.dir * this.cat.speed * dt;
      if (this.cat.fig.x < -30 || this.cat.fig.x > WORLD_W + 30) {
        this.cat.fig.destroy();
        this.cat = null;
      }
    }

    this.npcs = this.npcs.filter(function (npc) {
      var route = npc.def.route;
      var target = route[npc.wp];
      if (!target) {
        // Route done: walk off the nearest edge and disappear.
        npc.fig.setScale(1, 1);
        var edgeX = npc.fig.x < WORLD_W / 2 ? -30 : WORLD_W + 30;
        var dx = edgeX - npc.fig.x;
        var step = 55 * dt * (dx > 0 ? 1 : -1);
        npc.fig.x += Math.abs(step) > Math.abs(dx) ? dx : step;
        npc.label.setPosition(npc.fig.x, npc.fig.y + 28);
        npc.bubble.setPosition(npc.fig.x, npc.fig.y - 42);
        if (Math.abs(npc.fig.x - edgeX) < 2) {
          npc.fig.destroy(); npc.label.destroy(); npc.bubble.destroy();
          if (npc.shutter) { npc.shutter.destroy(); }
          return false;
        }
        return true;
      }
      if (npc.waitUntil && time < npc.waitUntil) { return true; }
      if (npc.waitUntil && time >= npc.waitUntil) {
        npc.waitUntil = 0;
        npc.fig.setScale(1, 1);
        if (npc.shutter) {
          var sh = npc.shutter; npc.shutter = null;
          self.tweens.add({ targets: sh, y: 0, duration: 600, onComplete: function () { sh.destroy(); } });
        }
        npc.wp += 1;
        npc.actDone = false;
        return true;
      }
      var ddx = target.x - npc.fig.x;
      var ddy = target.y - npc.fig.y;
      var dist = Math.hypot(ddx, ddy);
      if (dist < 4) {
        if (!npc.actDone) {
          npc.actDone = true;
          if (target.act === 'wave') {
            npc.bubble.setText('!').setVisible(true);
            self.tweens.add({ targets: npc.fig, y: npc.fig.y - 6, duration: 220, yoyo: true, repeat: 3 });
            self.time.delayedCall(1500, function () { npc.bubble.setVisible(false); });
          } else if (target.act === 'sit') {
            npc.fig.setScale(1, 0.85);
          } else if (target.act === 'shutter') {
            var sh2 = self.add.graphics();
            sh2.fillStyle(0x9ca3af, 1);
            sh2.fillRect(npc.fig.x - 22, target.y - 52, 44, 34);
            sh2.lineStyle(1, 0x6b7280, 1);
            for (var i = 0; i < 4; i++) { sh2.lineBetween(npc.fig.x - 22, target.y - 44 + i * 8, npc.fig.x + 22, target.y - 44 + i * 8); }
            npc.shutter = sh2;
            self.tweens.add({ targets: sh2, y: -26, duration: 800 });
          }
        }
        if (target.pause) { npc.waitUntil = time + target.pause * 1000; }
        else { npc.wp += 1; npc.actDone = false; }
        return true;
      }
      var vx = ddx / dist * npc.speed * dt;
      var vy = ddy / dist * npc.speed * dt;
      npc.fig.x += vx;
      npc.fig.y += vy;
      npc.label.setPosition(npc.fig.x, npc.fig.y + 28);
      npc.bubble.setPosition(npc.fig.x, npc.fig.y - 42);
      return true;
    });
  };

  /* ---------- side street ---------- */

  DistrictScene.prototype.openSide = function () {
    var self = this;
    if (this.dialogueOpen) { return; }
    this.sideOpen = true;
    this.walkTarget = null;
    var d = this.district;
    var s = d.side;
    this.sidePanel = this.add.container(0, 0).setDepth(20).setScrollFactor(0);
    var panel = this.add.rectangle(0, 0, WORLD_W - 20, 300, 0xffffff, 0.98)
      .setOrigin(0, 0).setStrokeStyle(2, 0x06C755);
    var title = this.add.text(14, 12, s.title + ' — Imagined, play', {
      fontSize: '14px', fontStyle: 'bold', color: '#06C755', wordWrap: { width: WORLD_W - 48 }
    });
    var intro = this.add.text(14, 40, s.intro, {
      fontSize: '13px', color: '#1f2937', wordWrap: { width: WORLD_W - 48 }
    });
    this.sidePanel.add([panel, title, intro]);
    this.sidePanel.setPosition(10, 220);
    this.sideChoices = [];
    s.choices.forEach(function (choice, i) {
      var b = self.add.text(14, 110 + i * 36, '▸ ' + choice, {
        fontSize: '13px', color: '#ffffff',
        backgroundColor: '#06C755', padding: { x: 8, y: 6 }, wordWrap: { width: WORLD_W - 48 }
      }).setInteractive({ useHandCursor: true });
      b.on('pointerdown', function () {
        self.sideChoices.forEach(function (x) { x.disableInteractive(); x.setAlpha(0.5); });
        var r = self.add.text(14, 110 + s.choices.length * 36 + 8, s.result, {
          fontSize: '13px', fontStyle: 'bold', color: '#1f2937', wordWrap: { width: WORLD_W - 48 }
        });
        self.sidePanel.add(r);
        self.save.sideDone = true;
        self.persist();
        self.refreshHud();
      });
      self.sidePanel.add(b);
      self.sideChoices.push(b);
    });
    var exit = this.add.text(WORLD_W - 34, 268, 'Leave the side street ✕', {
      fontSize: '12px', fontStyle: 'bold', color: '#06C755',
      backgroundColor: '#e6f4f1', padding: { x: 8, y: 6 }
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true });
    exit.on('pointerdown', function () { self.closeSide(); });
    this.sidePanel.add(exit);
  };

  DistrictScene.prototype.closeSide = function () {
    if (this.sidePanel) { this.sidePanel.destroy(); this.sidePanel = null; }
    this.sideOpen = false;
  };

  /* ---------- update loop ---------- */

  DistrictScene.prototype.update = function (time, delta) {
    var dt = Math.min(delta / 1000, 0.05);
    var px = this.player.x;
    var py = this.player.y;
    var vx = 0, vy = 0;

    if (!this.dialogueOpen && !this.sideOpen) {
      var left = this.cursors.left.isDown || this.keys.A.isDown;
      var right = this.cursors.right.isDown || this.keys.D.isDown;
      var up = this.cursors.up.isDown || this.keys.W.isDown;
      var down = this.cursors.down.isDown || this.keys.S.isDown;
      if (left || right || up || down) {
        this.walkTarget = null;
        vx = (right ? 1 : 0) - (left ? 1 : 0);
        vy = (down ? 1 : 0) - (up ? 1 : 0);
        var len = Math.hypot(vx, vy) || 1;
        vx = vx / len * PLAYER_SPEED;
        vy = vy / len * PLAYER_SPEED;
      } else if (this.walkTarget) {
        var dx = this.walkTarget.x - px;
        var dy = this.walkTarget.y - py;
        var dist = Math.hypot(dx, dy);
        if (dist < 6) { this.walkTarget = null; }
        else { vx = dx / dist * PLAYER_SPEED; vy = dy / dist * PLAYER_SPEED; }
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.E) ||
          Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
        var self = this;
        this.district.contacts.forEach(function (c) {
          if (self.near(c.x, c.y, 80)) { self.talkTo(c); }
        });
      }
    }

    var nx = Phaser.Math.Clamp(px + vx * dt, 12, WORLD_W - 12);
    var ny = Phaser.Math.Clamp(py + vy * dt, 168, WORLD_H - 18);
    if (!this.hitsBuilding(nx, py)) { px = nx; }
    if (!this.hitsBuilding(px, ny)) { py = ny; }
    this.player.setPosition(px, py);
    this.playerName.setPosition(px, py + 28);

    // Fog clears as the visitor walks (E-10): the faded past washes
    // into full-colour present with distance covered, not with time.
    this.walked += Math.hypot(px - this.lastWalkX, py - this.lastWalkY);
    this.lastWalkX = px;
    this.lastWalkY = py;
    if (this.fogOverlay) { this.fogOverlay.setAlpha(fogAlphaFor(this.walked)); }

    // Buildings fade as you walk toward the landmark (north).
    var t = Phaser.Math.Clamp((py - 170) / (790 - 170), 0, 1);
    if (this.buildingGroup) { this.buildingGroup.setAlpha(0.25 + 0.75 * t); }

    // Arrived at a contact after tapping them from afar.
    if (this.pendingTalk && !this.dialogueOpen && !this.sideOpen) {
      var c = this.contactById(this.pendingTalk);
      if (c && this.near(c.x, c.y, 80)) {
        this.pendingTalk = null;
        this.walkTarget = null;
        this.talkTo(c);
      }
    }

    // Mission step checks: tap steps complete by arriving at the target;
    // go steps complete by arriving at the step's x.
    var step = this.currentStep();
    if (step && !this.dialogueOpen && !this.sideOpen) {
      var ty = step.y === undefined ? 566 : step.y;
      if (step.kind === 'tap') {
        if (Phaser.Math.Distance.Between(px, py, step.x, ty) < 42) {
          this.advanceStep();
        }
      } else if (step.kind === 'go') {
        if (this.stepStartX === null) { this.stepStartX = px; }
        var d = Math.abs(px - step.x);
        var travelled = Math.abs(px - this.stepStartX);
        var farStart = Math.abs(step.x - this.stepStartX) > 200;
        if (d < 120 && (travelled > 150 || !farStart)) { this.advanceStep(); }
      }
    }

    // Mini-map player dot + visited places.
    var self2 = this;
    this.mapPlayerDot.setPosition(
      WORLD_W - 96 + 6 + (px / WORLD_W) * 76,
      4 + 4 + (py / WORLD_H) * 50
    );
    var changed = false;
    this.district.places.forEach(function (p) {
      if (Math.abs(px - p.x) < 150 && !self2.save.visited[p.id]) {
        self2.save.visited[p.id] = true; changed = true;
      }
    });
    if (changed) { this.persist(); this.drawMap(); }

    // Target glow when near.
    if (this.targetObj && step && step.kind === 'tap') {
      this.targetObj.setAlpha(Math.abs(px - step.x) < 160 ? 1 : 0.55);
    }

    this.updateNpcs(time, dt);
  };

  DistrictScene.prototype.hitsBuilding = function (x, y) {
    for (var i = 0; i < this.buildingRects.length; i++) {
      var r = this.buildingRects[i];
      if (x > r.x - 8 && x < r.x + r.w + 8 && y > r.y - 6 && y < r.y + r.h + 6) { return true; }
    }
    return false;
  };

  } // end Phaser guard

  /* ---------- boot ---------- */

  // Boot data: Phaser auto-starts the first scene the moment the Game
  // is constructed, before any caller can pass data. createGame() sets
  // this first, so every scene's init() can fall back to it. No restart
  // race, no scene ever boots without its district. startHotspot is
  // the deep-link hotspot for the first scene only; later transitions
  // pass startHotspot: null explicitly so it never leaks forward.
  var bootData = { district: null, opts: {}, startHotspot: null };

  function createGame(district, opts) {
    opts = opts || {};
    // opts.parent: the container element id (default 'game').
    // opts.deepLink: { episode, hotspot } from a shared link; the
    // shared place's scene boots first (deepLinkScene).
    // opts.onMissionDone(contact, district): a mission finished.
    // opts.onSnap(district): the crowd cheered at the snap.
    // opts.onEvent(event, detail): any game event, for the page log.
    var parentId = opts.parent || 'game';
    var errs = validateDistrict(district);
    if (errs.length) {
      var el = document.getElementById(parentId);
      if (el) {
        el.innerHTML = '<p style="color:#fff;padding:24px;font-family:sans-serif">District data did not validate:<br>' +
          errs.map(function (e) { return '• ' + e; }).join('<br>') + '</p>';
      }
      throw new Error('District data invalid: ' + errs.join('; '));
    }
    if (typeof Phaser === 'undefined') {
      var el2 = document.getElementById(parentId);
      if (el2) {
        el2.innerHTML = '<p style="color:#fff;padding:24px;font-family:sans-serif">' +
          'Phaser failed to load. Check that vendor/phaser.min.js is in place.</p>';
      }
      throw new Error('Phaser not loaded');
    }
    // Set boot data BEFORE constructing the Game: Phaser auto-starts the
    // first scene (LockerScene) during construction.
    bootData.district = district;
    bootData.opts = opts;
    // Deep-link boot: the shared place's scene goes first in the scene
    // list, so Phaser auto-starts it instead of the locker room. A
    // shared contact also carries its hotspot for the district to
    // walk to on entry. No redirect, no flash of the locker room.
    var firstScene = deepLinkScene(opts.deepLink).scene;
    bootData.startHotspot = deepLinkScene(opts.deepLink).hotspot;
    var sceneOrder = ['LockerScene', 'TunnelScene', 'FieldScene', 'DistrictScene', 'InterludeScene'];
    sceneOrder.splice(sceneOrder.indexOf(firstScene), 1);
    sceneOrder.unshift(firstScene);
    var sceneClasses = {
      LockerScene: LockerScene, TunnelScene: TunnelScene,
      FieldScene: FieldScene, DistrictScene: DistrictScene,
      InterludeScene: InterludeScene
    };
    return new Phaser.Game({
      type: Phaser.AUTO,
      parent: parentId,
      width: WORLD_W,
      height: VIEW_H,
      backgroundColor: '#9db98a',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: sceneOrder.map(function (name) { return sceneClasses[name]; })
    });
  }

  // Boots straight into the locker room. The district and opts are
  // already in bootData before the Game constructs, so the first scene
  // never starts without them — no restart, no race.
  function startGame(district, opts) {
    return createGame(district, opts);
  }

  var api = {
    SAVE_KEY: SAVE_KEY,
    WORLD_W: WORLD_W,
    WORLD_H: WORLD_H,
    VIEW_H: VIEW_H,
    MAX_MESSAGE: MAX_MESSAGE,
    currentPlace: 'locker',
    INTERLUDES: INTERLUDES,
    saveKeyFor: saveKeyFor,
    setSaveUser: setSaveUser,
    setCurrentPlace: setCurrentPlace,
    deepLinkScene: deepLinkScene,
    pickInterlude: pickInterlude,
    validateDistrict: validateDistrict,
    validateStub: validateStub,
    dayJobFor: dayJobFor,
    dailyContactFor: dailyContactFor,
    dayOfYear: dayOfYear,
    todayKey: todayKey,
    fogAlphaFor: fogAlphaFor,
    snapOutcome: snapOutcome,
    returnLine: returnLine,
    doneContactIds: doneContactIds,
    advanceMission: advanceMission,
    defaultDistrictSave: defaultDistrictSave,
    loadSave: loadSave,
    writeSave: writeSave,
    districtSave: districtSave,
    missionStateFor: missionStateFor,
    clampMessage: clampMessage,
    createGame: createGame,
    startGame: startGame
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  root.RT = api;
})(typeof window !== 'undefined' ? window : globalThis);
