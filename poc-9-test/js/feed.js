/* Rising Together POC-5 — feed (Today) inside the shell, 2026-11-29.
 * GO BACK fix §10: POC-1's openMoment() returned a placeholder and
 * never a scene. Here a moment OPENS: it returns a deep link into
 * this shell (episode 1 + a deep-linkable place), and the shell jumps
 * to that place. Five story moments — one neighbour per place, from
 * the story catalogue (js/stories.js), cross-checked by the tests.
 *
 * Return engine, stated plainly: the feed is a DAILY pull (a new
 * moment becomes available by date), while a broadcast push is capped
 * at ONE per calendar month, never two in the same week. The two are
 * different legs: the feed brings a visitor back tomorrow; a
 * broadcast may remind them at most monthly. Narrowcast (the scale
 * return tool) needs P-17 instrumentation, which is a stub only
 * (see js/webhook-stub.js) — until then there is no audience to
 * narrowcast to, and the only push is broadcast to all friends.
 *
 * Follows live in the ONE localStorage namespace
 * ('rising-together:v2', doc.follows), migrated in from the legacy
 * POC-1 key 'poc1-discovery-voom:follows'. Pure logic except for the
 * storage helpers; Node-testable via require('./feed.js').
 */
'use strict';

var UNIFIED_KEY = 'rising-together:v2';
var LEGACY_FOLLOWS_KEY = 'poc1-discovery-voom:follows';
var BROADCAST_CAP = 'one broadcast per calendar month, never two in the same week';

/* Story moments: five places, one per day-gate date. Dates are
 * ISO dates; a moment is available on or after its date. Titles
 * and places match js/stories.js — the test suite cross-checks
 * every title against the catalogue. */
var MOMENTS = [
  { id: 'moment-a', shape: 'shape-a', story: 'fence-trade', title: 'The fence trade', place: 'Kanto Mura, Chofu — 1971', date: '2026-11-29' },
  { id: 'moment-b', shape: 'shape-b', story: 'miki-lost-ball', title: "Miki's lost ball", place: 'Chofu today', date: '2026-11-30' },
  { id: 'moment-c', shape: 'shape-c', story: 'rin-jacket', title: 'The jacket that fits nobody', place: 'Dobuita Street, Yokosuka', date: '2026-12-01' },
  { id: 'moment-d', shape: 'shape-d', story: 'umi-wall', title: "Mrs. Umi's wall of promises", place: 'Dobuita Street café, Yokosuka', date: '2026-12-02' },
  { id: 'moment-e', shape: 'shape-e', story: 'ishinomaki-ridge', title: 'The ridge that gave its soil', place: 'Ishinomaki', date: '2026-12-03' }
];

function todayISO(d) {
  var t = d ? new Date(d) : new Date();
  return t.toISOString().slice(0, 10);
}

// A moment is available on or after its date (daily pull gate).
function momentAvailable(moment, today) {
  if (!moment || !moment.date) { return false; }
  var t = today || todayISO();
  return moment.date <= t;
}

function availableMoments(moments, today) {
  var t = today || todayISO();
  return (moments || []).filter(function (m) { return momentAvailable(m, t); });
}

// The next moment date after today, or null when none is gated ahead.
function nextMomentDate(moments, today) {
  var t = today || todayISO();
  var future = (moments || []).map(function (m) { return m.date; })
    .filter(function (d) { return d > t; }).sort();
  return future.length ? future[0] : null;
}

// Broadcast cap: at most one broadcast per calendar month. Returns
// { allowed, reason }. lastBroadcastISO is 'YYYY-MM-DD' or null.
function broadcastAllowed(lastBroadcastISO, today) {
  var t = today || todayISO();
  if (!lastBroadcastISO) { return { allowed: true, reason: 'no-broadcast-yet' }; }
  if (lastBroadcastISO.slice(0, 7) === t.slice(0, 7)) {
    return { allowed: false, reason: 'monthly-cap', detail: 'A broadcast already went out in ' + t.slice(0, 7) + ' — at most one per calendar month.' };
  }
  return { allowed: true, reason: 'new-month' };
}

// Open a moment: returns a deep link into this shell — never a
// placeholder. Unknown moment or not-yet-available moment returns
// ok:false with the reason, and opens nothing.
function openMoment(moments, id, today) {
  var found = null;
  (moments || []).forEach(function (m) { if (m.id === id) { found = m; } });
  if (!found) { return { ok: false, reason: 'unknown-moment' }; }
  if (!momentAvailable(found, today)) {
    return { ok: false, reason: 'not-yet', availableOn: found.date };
  }
  return {
    ok: true,
    id: found.id,
    title: found.title,
    deepLink: { episode: 1, hotspot: found.shape, talkback: false },
    note: 'Opens ' + found.title + ' in this shell.'
  };
}

function sortMoments(moments) {
  return (moments || []).slice().sort(function (a, b) {
    return (a.date || '') < (b.date || '') ? -1 : 1;
  });
}

// Newest first: the feed list order (filed Step 17). Pure.
function sortMomentsNewest(moments) {
  return (moments || []).slice().sort(function (a, b) {
    return (a.date || '') > (b.date || '') ? -1 : 1;
  });
}

// Followed moments first, then the rest, each group by date.
function orderFeed(moments, followed) {
  var sorted = sortMoments(moments);
  var isFollowed = function (m) { return (followed || []).indexOf(m.id) !== -1; };
  return sorted.filter(isFollowed).concat(sorted.filter(function (m) { return !isFollowed(m); }));
}

// The Today screen order (filed Steps 17–18): followed moments
// first, then the rest, each group newest first.
function orderFeedNewest(moments, followed) {
  var sorted = sortMomentsNewest(moments);
  var isFollowed = function (m) { return (followed || []).indexOf(m.id) !== -1; };
  return sorted.filter(isFollowed).concat(sorted.filter(function (m) { return !isFollowed(m); }));
}

// The feed list: available moments only, in Today-screen order.
function feedList(moments, followed, today) {
  return orderFeedNewest(availableMoments(moments, today), followed);
}

// The moment for a shape id, or null. A moment names its shape.
function momentForShape(shapeId) {
  var found = null;
  MOMENTS.forEach(function (m) { if (m.shape === shapeId) { found = m; } });
  return found;
}

// The moment for a moment id, or null.
function momentForId(id) {
  var found = null;
  MOMENTS.forEach(function (m) { if (m.id === id) { found = m; } });
  return found;
}

// One honest line for a returning visitor to the feed, or null when
// no moment was opened yet on this device.
function resumeMomentLine(momentId) {
  var m = momentForId(momentId);
  if (!m) { return null; }
  return 'Welcome back — last moment opened: ' + m.title + '.';
}

// Read a ?moment= deep link from ONE source only: the page query
// wins wholly, else liff.state wholly, never a merge — the same
// single-source rule as parseDeepLink in js/liff.js. Returns the
// moment id, or null when there is none or it names no moment.
// A shared moment link carries &moment=<id> after the hotspot link,
// so a receiver lands on that moment, not at the start. Never throws.
function parseMomentParam(search, liffState) {
  function readOne(q) {
    if (!q || typeof q !== 'string') { return null; }
    try {
      var s = q.charAt(0) === '?' ? q.slice(1) : q;
      var params = new URLSearchParams(s);
      var id = params.get('moment');
      if (id && momentForId(id)) { return id; }
    } catch (e) { return null; }
    return null;
  }
  var fromSearch = readOne(search);
  if (fromSearch) { return fromSearch; }
  return readOne(liffState);
}

function toggleFollow(followed, id) {
  var list = (followed || []).slice();
  var i = list.indexOf(id);
  if (i === -1) { list.push(id); } else { list.splice(i, 1); }
  return list;
}

/* Follows in the ONE namespace: read/write doc.follows inside the
 * unified document, migrating the legacy POC-1 key in when present.
 * `storage` is a localStorage-like { getItem, setItem, removeItem }. */
function loadFollows(storage) {
  try {
    var legacy = storage.getItem(LEGACY_FOLLOWS_KEY);
    if (legacy) {
      var parsedLegacy = JSON.parse(legacy);
      if (Array.isArray(parsedLegacy)) {
        try { storage.removeItem(LEGACY_FOLLOWS_KEY); } catch (e) { /* ignore */ }
        saveFollows(storage, parsedLegacy);
        return parsedLegacy;
      }
    }
    var raw = storage.getItem(UNIFIED_KEY);
    if (!raw) { return []; }
    var doc = JSON.parse(raw);
    return (doc && Array.isArray(doc.follows)) ? doc.follows : [];
  } catch (e) { return []; }
}
function saveFollows(storage, followed) {
  try {
    var doc = { version: 1, poc5: null, follows: [], poc2: null };
    try {
      var raw = storage.getItem(UNIFIED_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') { doc = parsed; }
      }
    } catch (e) { /* keep the fresh doc */ }
    doc.version = 1;
    doc.follows = Array.isArray(followed) ? followed.slice() : [];
    storage.setItem(UNIFIED_KEY, JSON.stringify(doc));
    return true;
  } catch (e) { return false; }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    UNIFIED_KEY: UNIFIED_KEY,
    LEGACY_FOLLOWS_KEY: LEGACY_FOLLOWS_KEY,
    BROADCAST_CAP: BROADCAST_CAP,
    MOMENTS: MOMENTS,
    todayISO: todayISO,
    momentAvailable: momentAvailable,
    availableMoments: availableMoments,
    nextMomentDate: nextMomentDate,
    broadcastAllowed: broadcastAllowed,
    openMoment: openMoment,
    sortMoments: sortMoments,
    sortMomentsNewest: sortMomentsNewest,
    orderFeed: orderFeed,
    orderFeedNewest: orderFeedNewest,
    feedList: feedList,
    momentForShape: momentForShape,
    momentForId: momentForId,
    resumeMomentLine: resumeMomentLine,
    parseMomentParam: parseMomentParam,
    toggleFollow: toggleFollow,
    loadFollows: loadFollows,
    saveFollows: saveFollows
  };
}

/* Browser wiring: runs only inside a page. The Today strip buttons
 * carry data-moment; a tap opens the moment's shape in this shell. */
if (typeof window !== 'undefined') {
  window.RTfeed = {
    MOMENTS: MOMENTS,
    momentAvailable: momentAvailable,
    availableMoments: availableMoments,
    openMoment: openMoment,
    orderFeedNewest: orderFeedNewest,
    feedList: feedList,
    momentForShape: momentForShape,
    momentForId: momentForId,
    resumeMomentLine: resumeMomentLine,
    parseMomentParam: parseMomentParam,
    toggleFollow: toggleFollow,
    todayISO: todayISO
  };
}
if (typeof document !== 'undefined') {
  (function () {
    function wire() {
      var buttons = document.querySelectorAll('[data-moment]');
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener('click', function (ev) {
          var id = ev.currentTarget.getAttribute('data-moment');
          var opened = openMoment(MOMENTS, id, todayISO());
          var status = document.getElementById('feed-status');
          if (!opened.ok) {
            if (status) {
              status.textContent = opened.reason === 'not-yet'
                ? 'That moment opens on ' + opened.availableOn + ' — come back then.'
                : 'That moment is not in today’s feed.';
            }
            return;
          }
          if (window.RT && window.RT.jumpToShape) { window.RT.jumpToShape(opened.deepLink.hotspot); }
          // Remember the moment on this device, so the Today screen
          // can welcome the visitor back to it (Stage 3 return/resume).
          if (window.RT && window.RT.setLastMoment) { window.RT.setLastMoment(opened.id); }
          if (status) { status.textContent = 'Opened: ' + opened.title + '.'; }
        });
      }
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', wire);
    } else { wire(); }
  })();
}
