/* Rising Together POC-9 — Stage 4 surfaces (POC-3), 2026-12-03.
 * PREVIEW + LOCAL TEST ONLY. Nothing here is sent, set, or deployed.
 *
 * What this file is: pure logic for the "Surfaces — TEST" screen
 * inside the shell (filed steps 20–27). It reads the Flex JSON and
 * the Rich Menu JSON and turns them into preview data; it runs the
 * webhook stub locally with fake functions; and it carries the exact
 * step status lines the screen shows. No network call is made from
 * this file. No send function lives here. No menu is created or set.
 * No webhook is deployed. The live webhook was not read or touched.
 *
 * Step status, as filed — respect every blocker:
 * - Step 20 Flex Simulator: BLOCKED, held under the PC rule, not
 *   chased. The screen shows a Flex PREVIEW only (HTML rendering of
 *   flex-poc5-test.json). The Simulator render was NOT run.
 * - Step 21 Flex test send: BLOCKED — needs Step 20 to pass first
 *   AND Carl's separate go for that send. NOT SENT. No send here.
 * - Step 22 Rich Menu: the image EXISTS (2500x1686, verified), the
 *   menu is NOT created, NOT set, NOT uploaded. Preview only.
 * - Step 23 Webhook round trip: DESIGN + STUB ONLY, NOT deployed.
 *   localPing() runs the stub in-page with fake functions and a
 *   fake event id. No network. A second ping with the same event id
 *   proves dedup: no second reply, no second record.
 * - Step 24 chat_message.write: ALREADY SETTLED for the TEST app —
 *   console-verified 2026-12-03 00:16–00:19 CST, test LIFF app
 *   2012800911-VpZqOIqB scopes openid, profile, chat_message.write
 *   ticked, email not ticked. The LIVE app 2012800911-7BPP3dHp scope
 *   is still OPEN, claimed neither way. The scope line is read from
 *   RTtalk.scopeNote() in app.js; this file does not restate it.
 * - Step 25 Respond round trip: build nothing new — the Respond
 *   sheet already exists. The screen only opens it.
 * - Step 26 Keep Memo trap: the pre-send wording is already in the
 *   Respond sheet note and in send() success text. KEEP_MEMO_
 *   PRESEND below is that exact shipped wording, copied, not
 *   rewritten. No code can detect Keep Memo — design only.
 * - Step 27 Return, come back tomorrow: save/resume already exists
 *   (Stage 2 + Stage 3 lastMoment). step27Line() names the last
 *   moment or place, or says clean start honestly.
 *
 * Node: require('./surfaces.js'). Browser: window.RTsurfaces.
 * Pure logic except for the browser export at the bottom.
 */
'use strict';

/* ---- step status lines (exact text shown in the Surfaces screen) ---- */
var STEP20_STATUS = 'Preview only — this card has NOT been sent. Simulator render NOT run (desktop, held).';
var STEP21_STATUS = 'Not sent — needs Step 20 to pass first, and Carl\u2019s separate go for that send.';
var STEP22_STATUS = 'Menu NOT created, NOT set — preview of the image only. Current TASK chat menu unchanged.';
var STEP23_STATUS = 'Design + stub only — NOT deployed. No network. The live webhook was not touched.';
var STEP25_NOTE = 'The send and the arrival in the TASK chat are the phone run, not this build\u2019s.';
var STEP26_DESIGN_NOTE = 'No code can detect Keep Memo — design only.';
var STEP27_NOTE = 'The day-two run is the phone run, not this build\u2019s.';

/* The exact reply text the webhook stub sends for a test ping
 * (Step 23). localPing() returns this as replyText on a handled ping. */
var PING_REPLY_TEXT = 'Test received — this was a platform test, nothing was stored about you beyond the test record below.';

/* The exact pre-send Keep Memo wording shipped in the Respond
 * sheet note (index.html, Respond sheet) — copied verbatim, not
 * rewritten. The filed Step 26 sentence differs in words from this
 * shipped note; this constant asserts what the build actually says.
 * send() success text in js/liff.js carries the same defence. */
var KEEP_MEMO_PRESEND = 'Your message goes to the chat you opened this from — only when you tick the box and tap Send. If you opened this from Keep Memo or a forwarded link, the team did not receive it: open it from your TASK chat and send it again. Nothing is sent silently, and nothing is sent from outside LINE.';

/* ---- Flex preview (Step 20): HTML rendering of the JSON, nothing sent ---- */
// Turn the parsed Flex JSON into preview data: hero image or hero
// text, body lines, footer buttons with their label, kind, URI or
// postback data. Returns null when the JSON is not a Flex bubble.
// Never throws.
function flexPreview(flex) {
  if (!flex || !flex.contents) { return null; }
  var c = flex.contents;
  var heroImage = null;
  var hero = null;
  var heroSub = null;
  if (c.hero && c.hero.type === 'image') {
    heroImage = c.hero.originalContentUrl || c.hero.url || null;
  } else if (c.hero && Array.isArray(c.hero.contents)) {
    var heroParts = c.hero.contents;
    hero = (heroParts[0] && heroParts[0].text) || null;
    heroSub = (heroParts[1] && heroParts[1].text) || null;
  }
  var body = (c.body && Array.isArray(c.body.contents)) ? c.body.contents : [];
  var footer = (c.footer && Array.isArray(c.footer.contents)) ? c.footer.contents : [];
  return {
    hero: hero,
    heroSub: heroSub,
    heroImage: heroImage,
    bodyLines: body.map(function (b) { return (b && b.text) || ''; }),
    buttons: footer.map(function (b) {
      var a = (b && b.action) || {};
      return { label: a.label || '', kind: a.type || '', uri: a.uri || null, data: a.data || null };
    })
  };
}

// Every footer link in the card must equal a buildDeepLink output
// (the one deep-link source), and the postback must be poc5-test=ping.
// The Walk Here button opens Rin's place (episode 2, shape-c); the
// Respond button opens the Respond sheet (talkback).
function flexLinksMatch(flex, buildDeepLink) {
  if (typeof buildDeepLink !== 'function') { return false; }
  var p = flexPreview(flex);
  if (!p || p.buttons.length < 3) { return false; }
  return p.buttons[0].uri === buildDeepLink(2, 'shape-c', false) &&
    p.buttons[1].uri === buildDeepLink(1, null, true) &&
    p.buttons[2].data === 'poc5-test=ping';
}

/* ---- Rich Menu preview (Step 22): the image only, menu NOT set ---- */
// Turn the parsed Rich Menu JSON into preview data: image file, size,
// tiles with label, URI and bounds, and the summed tile width.
function richMenuPreview(rich) {
  if (!rich || !rich.size || !Array.isArray(rich.areas)) { return null; }
  var total = 0;
  var tiles = rich.areas.map(function (a) {
    var b = (a && a.bounds) || {};
    var act = (a && a.action) || {};
    total += (typeof b.width === 'number') ? b.width : 0;
    return {
      label: act.label || '',
      uri: act.uri || null,
      x: b.x || 0, y: b.y || 0, width: b.width || 0, height: b.height || 0
    };
  });
  return {
    image: 'rich-menu-poc5-test.png',
    width: rich.size.width,
    height: rich.size.height,
    chatBarText: rich.chatBarText || '',
    tiles: tiles,
    totalWidth: total
  };
}

// Every tile URI must equal a buildDeepLink output, and the tile
// widths must sum to the image width (833 + 833 + 834 = 2500).
function richMenuLinksMatch(rich, buildDeepLink) {
  if (typeof buildDeepLink !== 'function') { return false; }
  var p = richMenuPreview(rich);
  if (!p || p.tiles.length !== 3) { return false; }
  return p.tiles[0].uri === buildDeepLink(1, 'shape-a', false) &&
    p.tiles[1].uri === buildDeepLink(1, 'shape-b', false) &&
    p.tiles[2].uri === buildDeepLink(1, null, true) &&
    p.totalWidth === p.width;
}

/* ---- Local webhook test ping (Step 23): stub only, no network ---- */
// Run the webhook stub (js/webhook-stub.js) in-page with fake
// functions and a fake event. webhook is the RTwebhook api, store is
// a createStore() store that the caller keeps across taps, event is
// the fake event, opts is { nowMs, salt, secret, signature, body }.
// When opts.body is given, the signature is verified FIRST with
// verifySignature; a bad signature rejects before any parsing and
// nothing is handled, replied, or stored. Returns { action,
// replyText, record, replies, stored, steps }. replyText is the
// exact PING_REPLY_TEXT on a handled ping, else null. record is the
// stored record (hashed user id present, raw user id absent) or null.
// A second call with the same event id returns action 'duplicate'
// with no second reply and no second record. Never throws.
function localPing(webhook, store, event, opts) {
  opts = opts || {};
  var out = { action: 'unavailable', replyText: null, record: null, replies: 0, stored: 0, steps: [] };
  if (!webhook || typeof webhook.handleEvent !== 'function' || !store || !event) {
    out.steps.push('local ping unavailable: stub or store missing');
    return out;
  }
  if (typeof opts.body !== 'undefined') {
    var sigOk = false;
    try { sigOk = webhook.verifySignature(opts.body, opts.signature, opts.secret); } catch (e) { sigOk = false; }
    if (!sigOk) {
      out.action = 'rejected';
      out.steps.push('bad signature: rejected before parsing, nothing handled');
      return out;
    }
    out.steps.push('signature verified');
  }
  var replies = [];
  var stored = [];
  var nowMs = (typeof opts.nowMs === 'number') ? opts.nowMs : Date.now();
  var fns = {
    nowMs: function () { return nowMs; },
    replyFn: function (token, messages, key) { replies.push({ token: token, messages: messages, key: key }); },
    storeFn: function (record) { stored.push(record); },
    salt: opts.salt || ''
  };
  var result = webhook.handleEvent(event, store, fns);
  out.action = result.action;
  out.steps = out.steps.concat(result.steps || []);
  out.replies = replies.length;
  out.stored = stored.length;
  if (replies.length && replies[0].messages && replies[0].messages[0]) {
    out.replyText = replies[0].messages[0].text || null;
  }
  out.record = result.record || null;
  return out;
}

/* ---- Return, come back tomorrow (Step 27) ---- */
// One honest line for the Surfaces screen: the last moment opened
// (named), else the last place opened (named), else a clean start
// said honestly. moments is the feed MOMENTS list. Never throws.
var STEP27_TITLES = {
  'shape-a': 'The fence trade',
  'shape-b': "Miki's lost ball",
  'shape-c': 'The jacket that fits nobody',
  'shape-d': "Mrs. Umi's wall of promises",
  'shape-e': 'The ridge that gave its soil'
};
function step27Line(moments, lastMoment, lastShape) {
  var found = null;
  (moments || []).forEach(function (m) { if (m.id === lastMoment) { found = m; } });
  if (found) {
    return 'Welcome back — last moment opened: ' + found.title + '.';
  }
  if (typeof lastShape === 'string' && STEP27_TITLES[lastShape]) {
    return 'Welcome back — last place you opened: ' + STEP27_TITLES[lastShape] + '.';
  }
  return 'Clean start — nothing opened yet on this device. Come back tomorrow and this line will say what you opened last.';
}

var api = {
  STEP20_STATUS: STEP20_STATUS,
  STEP21_STATUS: STEP21_STATUS,
  STEP22_STATUS: STEP22_STATUS,
  STEP23_STATUS: STEP23_STATUS,
  STEP25_NOTE: STEP25_NOTE,
  STEP26_DESIGN_NOTE: STEP26_DESIGN_NOTE,
  STEP27_NOTE: STEP27_NOTE,
  PING_REPLY_TEXT: PING_REPLY_TEXT,
  KEEP_MEMO_PRESEND: KEEP_MEMO_PRESEND,
  flexPreview: flexPreview,
  flexLinksMatch: flexLinksMatch,
  richMenuPreview: richMenuPreview,
  richMenuLinksMatch: richMenuLinksMatch,
  localPing: localPing,
  step27Line: step27Line
};
if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
if (typeof window !== 'undefined') { window.RTsurfaces = api; }
