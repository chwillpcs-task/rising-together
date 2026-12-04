/* Rising Together POC-9 — Stickers / emoji, Spinoff Agenda
 * item 4, 2026-12-03. Tools only, no scene.
 *
 * Take (agenda item 4): on LINE, expression is everything.
 * Spontaneous, slightly off-beat native stickers and emoji make
 * an Official Account feel like a real friend texting, and break
 * the fourth wall with humour and warmth.
 *
 * Spinoff (agenda item 4): play a sticker drop after a test
 * moment in a real LINE chat: it arrives, it reads, it invites
 * a reply, it does not push. Tested here against the five-face
 * emotion strip (POC-6): every sticker names one of five
 * feelings, so the face change can be matched to the sticker.
 * Zero-cost path first — built-in only.
 *
 * POC proof (agenda item 4): one sticker drop, in a real chat,
 * matched to an emotion — or a documented zero-cost-only
 * decision, with cost and review time stated. This build is the
 * second half: a zero-cost-only decision, built. Cost: zero —
 * every sticker below is built-in or a reuse of art already in
 * this test build. Review time: none — no new asset was made,
 * so there is nothing new to review.
 *
 * What this build is, plainly:
 * - A "Stickers — TEST" sheet inside the test shell, opened by
 *   a "Stickers" button in the Today strip, next to Mood.
 * - Eight test stickers, zero-cost only, in three built-in
 *   kinds:
 *   mascot — MASCOT-01 and MASCOT-02, the two original TASK
 *     mascots, reused as sticker expressions. Same images as
 *     the figures strip, no new art. No names, no dialogue.
 *   place — the five places, reused as emoji-like reactions,
 *     each one carrying its neighbour's story and its letter.
 *     No new art.
 *   emoji — one built-in emoji character, no asset at all.
 * - Tap a sticker to preview it, tap Attach to attach it to
 *   the story moment. The attached preview is a preview
 *   only, NOT sent.
 * - Every sticker names one of five feelings — warm, cheerful,
 *   calm, playful, bright — the same five faces as the emotion
 *   strip, so the sticker can be matched to a face.
 * - Return/resume: closing the sheet returns to the shell, and
 *   the last sticker is remembered in the one device save
 *   (RT.setLastSticker), so the next open says what happened
 *   last. A deep link with a pick parameter
 *   (?sticker=1&pick=<sticker id>) lands on the sticker sheet
 *   with that sticker previewed.
 *
 * What this sheet does NOT do: no Flex card is sent. No Rich
 * Menu is created, set, or changed here. No webhook is
 * deployed, no push, no broadcast, no notification, no message.
 * No new asset was made, no existing character was copied, and
 * nothing was bought. The attached preview sends nothing.
 *
 * Node: require('./sticker.js'). Browser: window.RTsticker.
 * Self-initialising on DOMContentLoaded; it does not touch app.js.
 */
'use strict';

/* Nothing is sent from this sheet. Stated in the code, in the
 * sheet, and in the tests — the same sentence in all three places. */
var NO_SEND_NOTE = 'Nothing is sent from this sheet — no push, no broadcast, no notification, no message. The preview above is a preview only, NOT sent.';
var NOT_SENT_LABEL = 'NOT sent in this build — preview only.';

/* The one story moment a sticker attaches to: visit the five
 * places in order. One neighbour per place, from the story
 * catalogue (js/stories.js). */
var MOMENT_TITLE = 'Five places — visit them in order';

/* The five feelings, matching the five faces of the emotion
 * strip (POC-6). Every sticker names exactly one of these. */
var FEELINGS = ['warm', 'cheerful', 'calm', 'playful', 'bright'];

/* The eight test stickers, zero-cost only. Kinds:
 * 'mascot' — an original mascot image already in this build,
 *   reused as a sticker expression. No name, no dialogue.
 * 'place' — one of the five places, reused as an emoji-like
 *   reaction, marked with its letter. No new art.
 * 'emoji' — a built-in emoji character. No asset at all.
 * No sticker here is a copy of any existing character, and no
 * sticker here cost anything: built-in or reuse only. */
var STICKERS = [
  { id: 'sticker-01', label: 'Paper-lantern companion — waving', kind: 'mascot',
    feeling: 'warm', image: 'img/poc9-test-mascot-01.webp', mascot: 'MASCOT-01' },
  { id: 'sticker-02', label: 'Plum companion — waving', kind: 'mascot',
    feeling: 'cheerful', image: 'img/poc9-test-mascot-02.webp', mascot: 'MASCOT-02' },
  { id: 'sticker-03', label: 'The fence trade — reaction', kind: 'place',
    feeling: 'warm', shape: 'A', place: 'shape-a' },
  { id: 'sticker-04', label: "Miki's lost ball — reaction", kind: 'place',
    feeling: 'playful', shape: 'B', place: 'shape-b' },
  { id: 'sticker-05', label: 'The jacket that fits nobody — reaction', kind: 'place',
    feeling: 'calm', shape: 'C', place: 'shape-c' },
  { id: 'sticker-06', label: "Mrs. Umi's wall of promises — reaction", kind: 'place',
    feeling: 'bright', shape: 'D', place: 'shape-d' },
  { id: 'sticker-07', label: 'The ridge that gave its soil — reaction', kind: 'place',
    feeling: 'cheerful', shape: 'E', place: 'shape-e' },
  { id: 'sticker-08', label: 'Built-in emoji — thumbs up', kind: 'emoji',
    feeling: 'cheerful', glyph: '👍' }
];
var DEFAULT_STICKER = 'sticker-01';

function stickerFor(id) {
  for (var i = 0; i < STICKERS.length; i++) {
    if (STICKERS[i].id === id) { return STICKERS[i]; }
  }
  return null;
}
function stickerIds() {
  return STICKERS.map(function (s) { return s.id; });
}
function stickersByKind(kind) {
  return STICKERS.filter(function (s) { return s.kind === kind; });
}
function feelingFor(id) {
  var s = stickerFor(id) || stickerFor(DEFAULT_STICKER);
  return s.feeling;
}

/* The preview line for a sticker: its label, its kind, and its
 * feeling — the feeling is what the emotion strip is matched
 * against. Returns null for an unknown id. Never throws. */
function previewFor(id) {
  var s = stickerFor(id);
  if (!s) { return null; }
  return {
    id: s.id,
    label: s.label,
    kind: s.kind,
    feeling: s.feeling,
    line: s.label + ' — ' + s.kind + ' — feeling: ' + s.feeling + '.'
  };
}
function previewLineFor(id) {
  var p = previewFor(id);
  return p ? p.line : null;
}

/* The attached line: the sticker, attached to the story
 * moment. A preview only, NOT sent. Returns null for an unknown
 * id. Never throws. */
function attachLineFor(id) {
  var s = stickerFor(id);
  if (!s) { return null; }
  return 'Attached to the story moment — ' + s.label + ' (' + s.feeling + '). ' +
    'Preview only, NOT sent.';
}

/* The deep link for a sticker: the test LIFF URL with
 * ?episode=1&sticker=1&pick=<sticker id>. liffUrl is RTtalk.LIFF_URL. */
function stickerLink(liffUrl, stickerId) {
  var base = (typeof liffUrl === 'string' && liffUrl) ? liffUrl : '';
  var s = stickerFor(stickerId) || stickerFor(DEFAULT_STICKER);
  return base + '?episode=1&sticker=1&pick=' + s.id;
}

/* Read a ?sticker= deep link from ONE source only: the page query
 * wins wholly, else liff.state wholly, never a merge — the same
 * single-source rule as parseMoodParam in js/mood.js and
 * parseHalfcardParam in js/halfcard.js. Returns
 * { open: true, pick } when the link names a real sticker, or
 * null. Never throws. */
function parseStickerParam(search, liffState) {
  function readOne(q) {
    if (!q || typeof q !== 'string') { return null; }
    try {
      var s = q.charAt(0) === '?' ? q.slice(1) : q;
      var params = new URLSearchParams(s);
      if (params.get('sticker') !== '1') { return null; }
      var pick = params.get('pick');
      if (!stickerFor(pick)) { return null; }
      return { open: true, pick: pick };
    } catch (e) { return null; }
  }
  var fromSearch = readOne(search);
  if (fromSearch) { return fromSearch; }
  return readOne(liffState);
}

/* The record saved for return/resume: one string
 * 'sticker:<sticker id>:<result>:<date>', result 'previewed',
 * 'attached', or 'left'. A plain string — the engine keeps it
 * as-is in the one device save (RT.setLastSticker) and validates
 * it there. Returns the string, or null when the sticker or date
 * is not real. */
function recordFor(stickerId, result, today) {
  var r = (result === 'previewed' || result === 'attached' || result === 'left') ? result : 'left';
  if (!stickerFor(stickerId)) { return null; }
  if (typeof today !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(today)) { return null; }
  return 'sticker:' + stickerId + ':' + r + ':' + today;
}

/* Read a saved sticker record string back into
 * { sticker, result, at }, or null when it is not a record string.
 * Never throws. */
function parseLastSticker(saved) {
  if (typeof saved !== 'string') { return null; }
  var parts = saved.split(':');
  if (parts.length !== 4 || parts[0] !== 'sticker') { return null; }
  if (!stickerFor(parts[1])) { return null; }
  if (parts[2] !== 'previewed' && parts[2] !== 'attached' && parts[2] !== 'left') { return null; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(parts[3])) { return null; }
  return { sticker: parts[1], result: parts[2], at: parts[3] };
}

/* One honest line for a returning visitor to the sticker sheet,
 * or null when no sticker was previewed, attached, or left yet.
 * lastSticker is the saved record string. */
function resumeStickerLine(lastSticker) {
  var rec = parseLastSticker(lastSticker);
  if (!rec) { return null; }
  var s = stickerFor(rec.sticker);
  if (rec.result === 'attached') {
    return 'Welcome back — last sticker: ' + s.label + ', attached on ' + rec.at + '.';
  }
  if (rec.result === 'previewed') {
    return 'Welcome back — last sticker: ' + s.label + ', previewed on ' + rec.at + '.';
  }
  return 'Welcome back — last sticker: ' + s.label + ', left unfinished on ' + rec.at + '.';
}

/* One action lock across the sheet's Share and Return buttons
 * (share vs return, checked): while either action is in flight
 * the other cannot start. Pure; no DOM, no network. */
function createActionLock() {
  var inFlight = false;
  return {
    canAct: function () { return !inFlight; },
    begin: function () {
      if (inFlight) { return false; }
      inFlight = true;
      return true;
    },
    end: function () { inFlight = false; }
  };
}

/* The three actions after an attach: Share, Respond, Return to
 * chat. Respond and Return are in-app; Share uses the existing
 * RTtalk.share with the sticker deep link carried as the extra
 * query. Nothing here sends by itself. */
var ACTIONS = [
  { id: 'share', label: 'Share' },
  { id: 'talk', label: 'Respond' },
  { id: 'return', label: 'Return to chat' }
];
function shareExtraQuery(stickerId) {
  var s = stickerFor(stickerId) || stickerFor(DEFAULT_STICKER);
  return 'sticker=1&pick=' + s.id;
}

/* Browser wiring only: open/close the sheet, the eight sticker
 * buttons, the preview, the attach to the story moment,
 * and the three actions. No send. No Rich Menu is created here,
 * no webhook, no push. Runs on DOMContentLoaded; in Node (no
 * document) it does nothing. */
function wireSticker(doc) {
  if (!doc) { return false; }
  var openBtn = doc.getElementById('sticker-open');
  var sheet = doc.getElementById('sticker-sheet');
  var closeBtn = doc.getElementById('sticker-close');
  if (!openBtn || !sheet) { return false; }
  var resumeEl = doc.getElementById('sticker-resume');
  var previewBox = doc.getElementById('sticker-preview');
  var previewImg = doc.getElementById('sticker-preview-img');
  var previewMark = doc.getElementById('sticker-preview-mark');
  var previewLabel = doc.getElementById('sticker-preview-label');
  var attachBtn = doc.getElementById('sticker-attach');
  var attachedBox = doc.getElementById('sticker-attached');
  var attachedLine = doc.getElementById('sticker-attached-line');
  var actionStatus = doc.getElementById('sticker-action-status');
  var shareBtn = doc.getElementById('sticker-share');
  var talkBtn = doc.getElementById('sticker-talk');
  var returnBtn = doc.getElementById('sticker-return');

  var picked = null;
  var state = 'idle'; /* 'idle' | 'previewed' | 'attached' */
  var lock = createActionLock();

  function todayISO() {
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return null; }
  }
  function saveRecord(result) {
    try {
      var rec = recordFor(picked || DEFAULT_STICKER, result, todayISO());
      if (window.RT && window.RT.setLastSticker) { window.RT.setLastSticker(rec); }
      return rec;
    } catch (e) { return null; }
  }
  function renderPicked() {
    var btns = sheet.querySelectorAll('[data-sticker-id]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-sticker-id') === picked;
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (attachBtn) { attachBtn.disabled = !picked; }
  }
  function showPreview(id) {
    var s = stickerFor(id);
    if (!s) { return; }
    picked = s.id;
    state = 'previewed';
    if (previewBox) { previewBox.hidden = false; }
    if (previewImg) {
      if (s.kind === 'mascot' && s.image) {
        previewImg.src = s.image;
        previewImg.hidden = false;
      } else {
        previewImg.hidden = true;
      }
    }
    if (previewMark) {
      /* Place stickers show their letter; the emoji sticker shows
       * its built-in character; mascot stickers show the image
       * above, so the mark stays empty for them. */
      previewMark.textContent = s.kind === 'place' ? s.shape : (s.kind === 'emoji' ? s.glyph : '');
    }
    if (previewLabel) { previewLabel.textContent = previewLineFor(s.id); }
    if (attachedBox) { attachedBox.hidden = true; }
    renderPicked();
  }
  function attachPicked() {
    /* Attach needs a preview first: without a picked sticker
     * there is nothing to attach, so the button stays disabled
     * until a sticker is previewed. */
    if (!picked) { return; }
    state = 'attached';
    saveRecord('attached');
    if (attachedBox) { attachedBox.hidden = false; }
    if (attachedLine) { attachedLine.textContent = attachLineFor(picked); }
  }
  function resetSheet() {
    picked = null;
    state = 'idle';
    if (previewBox) { previewBox.hidden = true; }
    if (attachedBox) { attachedBox.hidden = true; }
    if (actionStatus) { actionStatus.textContent = ''; }
    renderPicked();
  }
  function openSheet(withPick) {
    sheet.hidden = false;
    resetSheet();
    if (resumeEl && window.RT && window.RT.getCurrentSave) {
      try {
        var line = resumeStickerLine(window.RT.getCurrentSave().lastSticker);
        resumeEl.textContent = line || '';
      } catch (e) { resumeEl.textContent = ''; }
    }
    if (withPick && stickerFor(withPick)) { showPreview(withPick); }
  }
  function closeSheet() {
    /* Closing remembers honestly what happened: attached, or
     * previewed but not attached, or left without a preview. */
    if (state === 'attached') { saveRecord('attached'); }
    else if (state === 'previewed') { saveRecord('previewed'); }
    else { saveRecord('left'); }
    sheet.hidden = true;
  }

  openBtn.addEventListener('click', function () { openSheet(null); });
  if (closeBtn) {
    closeBtn.addEventListener('click', closeSheet);
  }
  var pickBtns = sheet.querySelectorAll('[data-sticker-id]');
  for (var i = 0; i < pickBtns.length; i++) {
    pickBtns[i].addEventListener('click', function (ev) {
      var id = ev.target ? ev.target.getAttribute('data-sticker-id') : null;
      if (stickerFor(id)) { showPreview(id); }
    });
  }
  if (attachBtn) {
    attachBtn.addEventListener('click', attachPicked);
  }
  function setActionButtons(disabled) {
    [shareBtn, talkBtn, returnBtn].forEach(function (b) {
      if (b) { b.disabled = disabled; }
    });
  }
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      if (!lock.begin()) { return; }
      setActionButtons(true);
      if (actionStatus) { actionStatus.textContent = 'Sharing…'; }
      if (!window.RTtalk) {
        if (actionStatus) { actionStatus.textContent = 'Sharing needs LINE — open this from the chat in LINE. Nothing was shared.'; }
        lock.end();
        setActionButtons(false);
        return;
      }
      var hotspot = (window.RT && window.RT.getCurrentHotspot) ? window.RT.getCurrentHotspot() : '';
      var line = (window.RT && window.RT.shareLineFor) ? window.RT.shareLineFor(hotspot) : '';
      window.RTtalk.share(1, hotspot, line, null, shareExtraQuery(picked || DEFAULT_STICKER)).then(function (result) {
        if (actionStatus) { actionStatus.textContent = result.message; }
        lock.end();
        setActionButtons(false);
      });
    });
  }
  if (talkBtn) {
    talkBtn.addEventListener('click', function () {
      sheet.hidden = true;
      var talkSheet = doc.getElementById('talkback-sheet');
      if (talkSheet) { talkSheet.hidden = false; }
    });
  }
  if (returnBtn) {
    returnBtn.addEventListener('click', function () {
      if (!lock.begin()) { return; }
      setActionButtons(true);
      if (!window.RTtalk) {
        if (actionStatus) { actionStatus.textContent = 'You are not in LINE — close this tab to go back. Nothing was closed.'; }
        lock.end();
        setActionButtons(false);
        return;
      }
      window.RTtalk.close().then(function (result) {
        if (actionStatus) { actionStatus.textContent = result.message; }
        lock.end();
        setActionButtons(false);
      });
    });
  }

  /* Deep-link landing: ?sticker=1&pick=<id> in the page query,
   * else liff.state — one source only, never a merge. */
  try {
    var stateStr = (window.RTtalk && window.RTtalk.getStateString)
      ? window.RTtalk.getStateString() : null;
    var landing = parseStickerParam(window.location.search, stateStr);
    if (landing) { openSheet(landing.pick); }
  } catch (e) { /* a bad deep link opens nothing */ }
  return true;
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('DOMContentLoaded', function () {
    wireSticker(document);
  });
}

var api = {
  STICKERS: STICKERS,
  FEELINGS: FEELINGS,
  DEFAULT_STICKER: DEFAULT_STICKER,
  MOMENT_TITLE: MOMENT_TITLE,
  NO_SEND_NOTE: NO_SEND_NOTE,
  NOT_SENT_LABEL: NOT_SENT_LABEL,
  ACTIONS: ACTIONS,
  stickerFor: stickerFor,
  stickerIds: stickerIds,
  stickersByKind: stickersByKind,
  feelingFor: feelingFor,
  previewFor: previewFor,
  previewLineFor: previewLineFor,
  attachLineFor: attachLineFor,
  stickerLink: stickerLink,
  parseStickerParam: parseStickerParam,
  recordFor: recordFor,
  parseLastSticker: parseLastSticker,
  resumeStickerLine: resumeStickerLine,
  createActionLock: createActionLock,
  shareExtraQuery: shareExtraQuery,
  wireSticker: wireSticker
};
if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
if (typeof window !== 'undefined') { window.RTsticker = api; }
