/* Rising Together POC-5 — feed (Today) inside the shell, 2026-11-29.
 * GO BACK fix §10: POC-1's openMoment() returned a placeholder and
 * never a scene. Here a moment OPENS: it returns a deep link into
 * this shell (episode 1 + a deep-linkable shape), and the shell jumps
 * to that shape. Generic moments only — no place, no person, no scene.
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

/* Generic moments: three test shapes, one per day-gate date. Dates
 * are ISO dates; a moment is available on or after its date. */
var MOMENTS = [
  { id: 'moment-a', shape: 'shape-a', title: 'Shape A — a circle', date: '2026-11-29' },
  { id: 'moment-b', shape: 'shape-b', title: 'Shape B — a square', date: '2026-11-30' },
  { id: 'moment-c', shape: 'shape-c', title: 'Shape C — a triangle', date: '2026-12-01' }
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
    note: 'Opens shape ' + found.shape.replace('shape-', '').toUpperCase() + ' in this shell.'
  };
}

function sortMoments(moments) {
  return (moments || []).slice().sort(function (a, b) {
    return (a.date || '') < (b.date || '') ? -1 : 1;
  });
}

// Followed moments first, then the rest, each group by date.
function orderFeed(moments, followed) {
  var sorted = sortMoments(moments);
  var isFollowed = function (m) { return (followed || []).indexOf(m.id) !== -1; };
  return sorted.filter(isFollowed).concat(sorted.filter(function (m) { return !isFollowed(m); }));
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
    orderFeed: orderFeed,
    toggleFollow: toggleFollow,
    loadFollows: loadFollows,
    saveFollows: saveFollows
  };
}

/* Browser wiring: runs only inside a page. The Today strip buttons
 * carry data-moment; a tap opens the moment's shape in this shell. */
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
          if (status) { status.textContent = 'Opened: ' + opened.title + '.'; }
        });
      }
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', wire);
    } else { wire(); }
  })();
}
