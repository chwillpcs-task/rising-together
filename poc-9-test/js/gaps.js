/* Rising Together POC-9 — gap-fill: the "Between visits" screen, 2026-12-03.
 * Pure logic for the screen that fills the gap between one visit and
 * the next. It runs only when the visitor returns and opens it: on a
 * return it shows what changed since the last visit, what is next,
 * and one gentle next step. Nothing is sent from this screen.
 *
 * Where this comes from, in Carl's words (quoted, not generalised):
 * - Main chat directive, 2026-11-24: "A user journey that lets a
 *   person return to LINE and continue exploring, subject to
 *   documented platform behavior." / "How the experience changes or
 *   gives people reasons to return." / "What evidence exists for
 *   audience use, retention, revenue, or outcomes." / "What might
 *   make them return or share."
 * - Side chat, 2026-11-26: "we cant forget that we are in LINE.
 *   LINE is a major part of what brings users and sponsors here so
 *   we must return to LINE legacy format often as a space filer and
 *   commercial vehicle"
 * - Side chat, 2026-11-26: "Chofu isn't an anchor unless you just
 *   mean a start and place the user can return if they want but it's
 *   not home. Home needs to be more general to the nature of TASK"
 * - Gemini export, p.71: "Background Generation + Explicit Push
 *   keeps the user engaged, persistent and personalized" — Carl's
 *   prompt naming the idea. Gemini, p.72: "It was just an idea that
 *   needs further thought" — Carl's answer, leaving that idea OPEN,
 *   not built. So this screen builds the pull half only (what a
 *   returning visitor sees), never the push half. No background
 *   generation, no explicit push, no broadcast, no notification,
 *   no message sent from here. The chat stays quiet unless the
 *   visitor speaks (see the space-filler rhythm in the legacy pack:
 *   filler arrives as a reply to something the visitor did, never
 *   as a push). The daily pull already exists in js/feed.js (a new
 *   moment becomes available by date); this screen only shows, on
 *   return, which of those dated moments arrived since the last
 *   visit, and what is next.
 * - Side chat, 2026-12-03 14:05: "We can follow recent trends but
 *   have a shot at being the trend setter" — the trend-setting shot
 *   here is a return that remembers, in plain words, without
 *   chasing the visitor: no "we missed you", no guilt, no nudge,
 *   no countdown. The door, open, at the right place.
 * - Side chat, 2026-12-03 13:46 — his reason for the palette
 *   decision, quoted in the record and README only, never in this
 *   file's strings: this screen is plain words in Shenmue warmth,
 *   the one decided palette.
 *
 * Story moments only: the five moments in js/feed.js (five
 * places, one neighbour each, from the story catalogue).
 * Dates are ISO dates (YYYY-MM-DD); a moment is "new since the last
 * visit" when its date is after the last visit date and on or before
 * today. All state is the device save (lastVisit, visits) plus the
 * feed moments; nothing leaves this device.
 *
 * Node: require('./gaps.js'). Browser: window.RTgaps.
 * Pure logic except for the browser export at the bottom.
 */
'use strict';

/* Nothing is sent from this screen. Stated in the code, in the
 * sheet, and in the tests — the same sentence in all three places. */
var NO_PUSH_NOTE = 'Nothing is sent from this screen — no push, no broadcast, no notification, no message. The gap is filled only when the visitor returns and opens it.';
var FIRST_VISIT_CHANGED = 'First visit — everything here is new to this device.';
var NOTHING_NEW = 'Nothing new since your last visit — the same story moments are here.';

/* Today's ISO date, same rule as js/feed.js todayISO. */
function todayISO(d) {
  var t = d ? new Date(d) : new Date();
  return t.toISOString().slice(0, 10);
}

/* An ISO date as UTC-midnight milliseconds, or null when it is not
 * a real YYYY-MM-DD date. Never throws. */
function parseDateISO(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) { return null; }
  var ms = Date.parse(s + 'T00:00:00Z');
  if (isNaN(ms)) { return null; }
  var back = new Date(ms).toISOString().slice(0, 10);
  return (back === s) ? ms : null;
}

/* Whole days between the last visit date and today, or null when
 * either date is missing or bad, or the last visit is in the future
 * (bad data, said honestly by returning null, never a negative). */
function gapDays(lastVisitISO, today) {
  var a = parseDateISO(lastVisitISO);
  var b = parseDateISO(today || todayISO());
  if (a === null || b === null) { return null; }
  var days = Math.round((b - a) / 86400000);
  return (days < 0) ? null : days;
}

/* The gap in plain words: null, 'today', 'yesterday', 'N days ago'. */
function gapWords(days) {
  if (typeof days !== 'number') { return null; }
  if (days === 0) { return 'today'; }
  if (days === 1) { return 'yesterday'; }
  return days + ' days ago';
}

/* Moments available today whose date is after the last visit date.
 * First visit (no last visit): every moment available today.
 * Oldest first, so the list reads as a catch-up, not a feed.
 * moments is the feed MOMENTS list. Never throws. */
function newSinceLastVisit(moments, lastVisitISO, today) {
  var t = today || todayISO();
  var out = [];
  (moments || []).forEach(function (m) {
    if (!m || !m.date || m.date > t) { return; }
    if (lastVisitISO && m.date <= lastVisitISO) { return; }
    out.push(m);
  });
  out.sort(function (a, b) { return (a.date < b.date) ? -1 : 1; });
  return out;
}

/* The next moment date after today, or null when none is dated
 * ahead. Same rule as js/feed.js nextMomentDate. */
function nextMomentDate(moments, today) {
  var t = today || todayISO();
  var future = (moments || []).map(function (m) { return m.date; })
    .filter(function (d) { return d > t; }).sort();
  return future.length ? future[0] : null;
}

/* The one gentle next step, in preference order — never more than
 * one, never a list of chores:
 * 1. the newest moment that arrived since the last visit;
 * 2. the first followed moment available today (newest first);
 * 3. the last moment opened, when it is still available;
 * 4. the moment for the last place opened, when it has one;
 * 5. the newest moment available today;
 * 6. null when no moment is available today.
 * Returns { kind: 'moment', id, shape, title, label } or null. */
function nextStepFor(moments, followed, lastMoment, lastShape, lastVisitISO, today) {
  var t = today || todayISO();
  var available = (moments || []).filter(function (m) { return m && m.date && m.date <= t; });
  if (!available.length) { return null; }
  function newest(list) {
    var s = list.slice().sort(function (a, b) { return (a.date > b.date) ? -1 : 1; });
    return s.length ? s[0] : null;
  }
  function asStep(m) {
    if (!m) { return null; }
    return { kind: 'moment', id: m.id, shape: m.shape, title: m.title, label: 'Open ' + m.title };
  }
  var fresh = newSinceLastVisit(moments, lastVisitISO, t);
  if (fresh.length) { return asStep(newest(fresh)); }
  var f = followed || [];
  var followedAvailable = available.filter(function (m) { return f.indexOf(m.id) !== -1; });
  if (followedAvailable.length) { return asStep(newest(followedAvailable)); }
  var last = null;
  available.forEach(function (m) { if (m.id === lastMoment) { last = m; } });
  if (last) { return asStep(last); }
  var byShape = null;
  available.forEach(function (m) { if (m.shape === lastShape) { byShape = m; } });
  if (byShape) { return asStep(byShape); }
  return asStep(newest(available));
}

/* The whole screen in one object. opts: { moments, followed,
 * lastMoment, lastShape, lastVisit, today }. lastVisit is the
 * PREVIOUS visit date (the date before today), as stamped by
 * RT.recordVisit on boot — not today's date. Lines are plain
 * words; no guilt, no "we missed you", no countdown, no chase. */
function gapSummary(opts) {
  var o = opts || {};
  var moments = o.moments || [];
  var followed = o.followed || [];
  var today = o.today || todayISO();
  var lastVisit = o.lastVisit || null;
  var days = lastVisit ? gapDays(lastVisit, today) : null;
  var words = gapWords(days);
  var isFirstVisit = !lastVisit;
  var fresh = newSinceLastVisit(moments, lastVisit, today);
  var nextDate = nextMomentDate(moments, today);
  var step = nextStepFor(moments, followed, o.lastMoment || null, o.lastShape || null, lastVisit, today);

  var welcomeLine;
  var lastTitle = null;
  moments.forEach(function (m) { if (m.id === o.lastMoment) { lastTitle = m.title; } });
  var PLACE_TITLES = {
    'shape-a': 'The fence trade',
    'shape-b': "Miki's lost ball",
    'shape-c': 'The jacket that fits nobody',
    'shape-d': "Mrs. Umi's wall of promises",
    'shape-e': 'The ridge that gave its soil'
  };
  if (isFirstVisit) {
    welcomeLine = 'Welcome — this is your first visit on this device.';
  } else if (lastTitle) {
    welcomeLine = 'Welcome back — last moment opened: ' + lastTitle + (words ? ', ' + words + '.' : '.');
  } else if (typeof o.lastShape === 'string' && PLACE_TITLES[o.lastShape]) {
    welcomeLine = 'Welcome back — last place you opened: ' + PLACE_TITLES[o.lastShape] + (words ? ', ' + words + '.' : '.');
  } else {
    welcomeLine = 'Welcome back' + (words ? ' — last visit ' + words + '.' : '.');
  }

  var changedLine;
  if (isFirstVisit) {
    changedLine = FIRST_VISIT_CHANGED;
  } else if (fresh.length === 1) {
    changedLine = 'Since your last visit, 1 new story moment arrived: ' + fresh[0].title + '.';
  } else if (fresh.length > 1) {
    changedLine = 'Since your last visit, ' + fresh.length + ' new story moments arrived: ' +
      fresh.map(function (m) { return m.title; }).join(', ') + '.';
  } else {
    changedLine = NOTHING_NEW;
  }

  var nextLine = nextDate
    ? 'Next story moment opens on ' + nextDate + '.'
    : 'No further story moment is dated yet.';

  return {
    isFirstVisit: isFirstVisit,
    daysAway: days,
    gapWords: words,
    newMoments: fresh,
    nextDate: nextDate,
    nextStep: step,
    welcomeLine: welcomeLine,
    changedLine: changedLine,
    nextLine: nextLine
  };
}

var api = {
  NO_PUSH_NOTE: NO_PUSH_NOTE,
  FIRST_VISIT_CHANGED: FIRST_VISIT_CHANGED,
  NOTHING_NEW: NOTHING_NEW,
  todayISO: todayISO,
  parseDateISO: parseDateISO,
  gapDays: gapDays,
  gapWords: gapWords,
  newSinceLastVisit: newSinceLastVisit,
  nextMomentDate: nextMomentDate,
  nextStepFor: nextStepFor,
  gapSummary: gapSummary
};
if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
if (typeof window !== 'undefined') { window.RTgaps = api; }
