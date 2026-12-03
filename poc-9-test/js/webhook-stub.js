/* Rising Together POC-5 — webhook / broadcast / P-17 STUB, 2026-11-29.
 * GO BACK fix §6. DESIGN + STUB ONLY — NOT DEPLOYED. No network, no
 * server, no channel secret, no channel access token anywhere in this
 * file. Nothing here sends, stores, or receives anything real.
 *
 * What this stub proves in Node tests (pure logic only):
 * - Reply-first, store-after: the reply is built before any store
 *   write is attempted, and a store failure never blocks the reply.
 * - replyToken is single-use with a ~60 s window: a second handling
 *   of the same event, or a token older than 60 s, never re-replies.
 * - Signature check: HMAC-SHA256 over the raw body with the channel
 *   secret (supplied by the caller, never stored here), compared in
 *   constant time. A bad signature rejects before any parsing.
 * - Deduplication store design: in-memory Map keyed by event id and
 *   by replyToken; X-Line-Retry-Key generated for every outbound
 *   send; redelivery after a successful reply stores nothing twice
 *   and replies nothing twice.
 * - No auto-reply on unrecognised text: the handler returns
 *   'passthrough' and the live bot's existing behaviour is left alone.
 * - Broadcast is a different leg from reply: no replyToken, cost is
 *   recipients x message objects, capped at one per calendar month.
 * - P-17 instrumentation (stub): recordEvent() appends measured
 *   events (hashed user id only, never a raw user id); audiences are
 *   built from those events. Until P-17 runs on real events there is
 *   no audience to narrowcast to — the only push is broadcast.
 *
 * LIVE WEBHOOK STATUS: the live webhook code at
 * https://TASKL3C.pythonanywhere.com/webhook was NOT read in this
 * task — no webhook source file exists in this workspace, and the
 * live PythonAnywhere code is not reachable from this build. The
 * signature check in the live bot is therefore UNVERIFIED. The draft
 * in teams/two-way-communication.md §3.2 (verify_signature, HMAC
 * SHA-256, constant-time compare) is the design this stub matches;
 * before any deployment the live code must be read and matched, never
 * pasted over blind.
 *
 * Node: require('./webhook-stub.js'). Browser: window.RTwebhook (stub
 * only, no network calls are made from this file).
 */
'use strict';

var crypto = null;
try { crypto = require('crypto'); } catch (e) { crypto = null; }

var REPLY_TOKEN_TTL_MS = 60000; // ~60 s, single-use
var BROADCAST_CAP_PER_MONTH = 1;

/* ---- signature: HMAC-SHA256, constant-time compare ----
 * body: raw request body (string or Buffer). secret: channel secret,
 * supplied by the caller. Returns false on any failure, never throws. */
function verifySignature(body, signature, secret) {
  if (!crypto || !body || !secret || !signature) { return false; }
  try {
    var mac = crypto.createHmac('sha256', secret).update(body).digest();
    var expected = Buffer.from(mac).toString('base64');
    var sigBuf = Buffer.from(String(signature));
    var expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length) { return false; }
    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch (e) { return false; }
}

function signBody(body, secret) {
  if (!crypto) { return null; }
  return crypto.createHmac('sha256', secret).update(body).digest('base64');
}

/* ---- deduplication store (design: in-memory Map; a deployed
 * webhook needs a persistent store with the same keys) ---- */
function createStore() {
  return {
    seenEventIds: {},   // event id -> handled record
    usedReplyTokens: {}, // replyToken -> { at }
    records: [],        // stored-after-reply records, in order
    retryKeys: []       // X-Line-Retry-Key values issued
  };
}

function newRetryKey(store) {
  var key;
  if (crypto && crypto.randomUUID) { key = crypto.randomUUID(); }
  else { key = 'retry-' + Date.now() + '-' + store.retryKeys.length; }
  store.retryKeys.push(key);
  return key;
}

// A replyToken is usable once, within ~60 s of the event time.
function tokenUsable(store, replyToken, eventTimeMs, nowMs) {
  if (!replyToken) { return { usable: false, reason: 'no-token' }; }
  if (store.usedReplyTokens[replyToken]) { return { usable: false, reason: 'token-reused' }; }
  if (typeof eventTimeMs === 'number' && typeof nowMs === 'number' &&
      (nowMs - eventTimeMs) > REPLY_TOKEN_TTL_MS) {
    return { usable: false, reason: 'token-expired' };
  }
  return { usable: true, reason: 'ok' };
}

/* ---- one event, reply-first then store-after ----
 * event: { id, type: 'message'|'postback', replyToken, timestamp,
 *   text, data }. replyFn(messages, retryKey) and storeFn(record) are
 * injected by the caller (tests inject fakes; a deployment injects
 * the LINE reply API and the real store). Returns a result object
 * describing exactly what happened, in order. Never throws. */
function handleEvent(event, store, fns) {
  var result = { eventId: (event && event.id) || null, steps: [] };
  if (!event || !event.id) { result.action = 'ignored'; result.steps.push('no-event-id'); return result; }
  if (store.seenEventIds[event.id]) {
    result.action = 'duplicate';
    result.steps.push('duplicate-event-id: no second reply, no second store');
    return result;
  }
  var isPing = (event.type === 'postback' && event.data === 'poc5-test=ping');
  var isTalk = (event.type === 'message' && typeof event.text === 'string' &&
    event.text.indexOf('Rising Together') === 0);
  if (!isPing && !isTalk) {
    // Unrecognised text: NO auto-reply. The live bot's existing
    // behaviour is left alone; the event is only marked seen.
    store.seenEventIds[event.id] = { at: Date.now(), action: 'passthrough' };
    result.action = 'passthrough';
    result.steps.push('unrecognised: no auto-reply, existing bot behaviour left alone');
    return result;
  }
  var nowMs = (fns && typeof fns.nowMs === 'function') ? fns.nowMs() : Date.now();
  var tokenCheck = tokenUsable(store, event.replyToken, event.timestamp, nowMs);
  if (!tokenCheck.usable) {
    store.seenEventIds[event.id] = { at: nowMs, action: 'token-unusable' };
    result.action = 'token-unusable';
    result.steps.push('replyToken ' + tokenCheck.reason + ': no reply sent, nothing stored');
    return result;
  }
  // 1) REPLY FIRST — nothing slow before this: no store write, no
  // review, no external call. The reply is free (outside quota).
  var retryKey = newRetryKey(store);
  var messages = isPing
    ? [{ type: 'text', text: 'POC test received — this was a platform test, nothing was stored about you beyond the test record below.' }]
    : [{ type: 'text', text: 'Thank you — a person at TASK has read your words and will answer here in chat. Nothing you wrote is published or shared.' }];
  var replyOk = false;
  try {
    if (fns && typeof fns.replyFn === 'function') {
      fns.replyFn(event.replyToken, messages, retryKey);
      replyOk = true;
    }
  } catch (e) { replyOk = false; }
  result.steps.push(replyOk ? 'reply-first: sent with X-Line-Retry-Key' : 'reply-first: replyFn unavailable (stub)');
  if (replyOk) { store.usedReplyTokens[event.replyToken] = { at: nowMs }; }
  // 2) STORE AFTER — only after the reply. A store failure never
  // blocks or retracts the reply.
  var record = {
    event: isPing ? 'poc5-ping' : 'poc5-talkback',
    data: isPing ? event.data : (event.text || '').slice(0, 500),
    hashedUserId: hashUserId(event.userId || '', (fns && fns.salt) || ''),
    timestamp: new Date(nowMs).toISOString()
  };
  var stored = false;
  try {
    if (fns && typeof fns.storeFn === 'function') { fns.storeFn(record); stored = true; }
    store.records.push(record);
    stored = true;
  } catch (e) { stored = false; }
  result.steps.push(stored ? 'store-after: one record appended' : 'store-after: store failed, reply already sent');
  store.seenEventIds[event.id] = { at: nowMs, action: 'handled', replyOk: replyOk, stored: stored };
  result.action = 'handled';
  result.record = record;
  result.retryKey = retryKey;
  return result;
}

// Hash a user id for storage; the raw id is never stored in a record
// that leaves the server. Salt is server-side, supplied by the caller.
function hashUserId(userId, salt) {
  if (!crypto || !userId) { return null; }
  try {
    return crypto.createHash('sha256').update(String(salt || '') + String(userId)).digest('hex');
  } catch (e) { return null; }
}

/* ---- broadcast: a different leg from reply ----
 * No replyToken, no personal answer, cost = recipients x message
 * objects, at most one per calendar month. Returns { allowed, cost }. */
function planBroadcast(recipientCount, messageObjects, broadcastsThisMonth) {
  if (typeof recipientCount !== 'number' || recipientCount < 0) { recipientCount = 0; }
  if (typeof messageObjects !== 'number' || messageObjects < 1) { messageObjects = 1; }
  if ((broadcastsThisMonth || 0) >= BROADCAST_CAP_PER_MONTH) {
    return { allowed: false, reason: 'monthly-cap', cost: 0, detail: 'At most one broadcast per calendar month.' };
  }
  return {
    allowed: true,
    reason: 'ok',
    cost: recipientCount * messageObjects,
    detail: 'Broadcast cost is recipients x message objects; a broadcast never promises a personal answer.'
  };
}

/* ---- P-17 instrumentation (stub): measured events -> audiences ----
 * recordEvent() appends one measured event (hashed user id only).
 * audienceFor() builds an audience from events matching a predicate.
 * Until P-17 runs on real events there is no audience: an empty
 * event log builds an empty audience, and narrowcast stays unbuilt. */
function createEventLog() { return []; }
function recordEvent(log, hashedUserId, eventName, atISO) {
  if (!Array.isArray(log) || !hashedUserId || !eventName) { return false; }
  log.push({ hashedUserId: hashedUserId, event: eventName, at: atISO || new Date().toISOString() });
  return true;
}
function audienceFor(log, eventName) {
  var users = {};
  (log || []).forEach(function (e) {
    if (e.event === eventName) { users[e.hashedUserId] = true; }
  });
  return Object.keys(users);
}

var api = {
  REPLY_TOKEN_TTL_MS: REPLY_TOKEN_TTL_MS,
  BROADCAST_CAP_PER_MONTH: BROADCAST_CAP_PER_MONTH,
  verifySignature: verifySignature,
  signBody: signBody,
  createStore: createStore,
  newRetryKey: newRetryKey,
  tokenUsable: tokenUsable,
  handleEvent: handleEvent,
  hashUserId: hashUserId,
  planBroadcast: planBroadcast,
  createEventLog: createEventLog,
  recordEvent: recordEvent,
  audienceFor: audienceFor
};
if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
if (typeof window !== 'undefined') { window.RTwebhook = api; }
