/* Rising Together POC-5 — respond to the team, through LINE.
 * Clean shell test build, 2026-11-29. Tools themselves only.
 * Guarded at every step. The test plays fully standalone without LIFF;
 * respond simply reports, honestly, that it needs LINE.
 *
 * Rules kept here:
 * - Opt-in only: the page never sends unless the visitor ticks the box
 *   and taps Send.
 * - At most 500 characters (RT.clampMessage trims and reports it).
 *   Share text is clamped to 500 too, keeping the deep-link URL whole.
 * - Never silent: every send attempt ends with a visible status line,
 *   success or failure, in plain words.
 * - liff.sendMessages is called only inside the LINE client, inside
 *   try/catch. No message is ever sent from outside LINE.
 * - The LIFF SDK is vendored locally (vendor/liff-sdk.js). Nothing is
 *   loaded from a CDN at runtime.
 * - LINE is for the whole audience, not one group: people who have
 *   used LINE for years, and people outside Japan who have never
 *   opened it before. Nothing here frames LINE as for one side only.
 *
 * GO BACK fixes 2026-11-29 (see poc-5-go-back-fixes-2026-11-29.md):
 * - chat_message.write scope: TICKED ON for this TEST app only.
 *   Live read of the LINE Developers console 2026-12-03 00:16–00:19
 *   CST verified the separate test LIFF app 2012800911-VpZqOIqB has
 *   scopes openid, profile, chat_message.write ticked; email not
 *   ticked. SCOPE_STATUS names that, test-app only. The LIVE app
 *   2012800911-7BPP3dHp scope is still OPEN, claimed neither way —
 *   never claimed enabled, never claimed disabled here.
 * - Keep Memo wording defence is IN the code now: send() success says
 *   where the message went (the chat it was opened from), and the
 *   state line no longer promises the team received it. The entry-path
 *   half of the defence (open from the TASK chat first) is design
 *   only — no code can detect Keep Memo — and is recorded as such.
 * - The old success line promising the team received the message is
 *   REMOVED everywhere in this build.
 * - share() no longer claims "Shared": the picker resolving does not
 *   prove a message was sent, so it says the sheet closed and LINE
 *   does not confirm delivery. "Sharing is not available in this
 *   version of LINE" is said only after isApiAvailable actually ran
 *   and returned false; a missing check says the check could not run.
 * - close() no longer claims "closed": closeWindow gives no
 *   confirmation, so it says the return was requested and what to do
 *   if the window is still open.
 * - Deep links come from ONE source: the page query wins wholly, else
 *   liff.state wholly, never a merge of the two. ?talkback=1 opens the
 *   Respond sheet on boot. buildDeepLink() is the one place deep
 *   links are built (Flex, Rich Menu, share all match it).
 * - Detection is transparent: getDetection() reports isInClient, OS,
 *   and context type. Stage 1 ran in the Muse app, not LINE, while
 *   isInClient reported in-client — no SDK signal in this build can
 *   tell a Muse WebView from LINE's WebView, so that is recorded as
 *   still open pending the R-2l run in real LINE, not papered over.
 */

(function (root) {
  'use strict';

  // Rising Together LIFF app (LINE Login channel 2012800911).
  var LIFF_ID = '2012800911-VpZqOIqB';
  var LIFF_URL = 'https://liff.line.me/2012800911-VpZqOIqB';

  // chat_message.write scope: TICKED ON for this TEST app only.
  // Live read of the LINE Developers console 2026-12-03 00:16–00:19
  // CST (browser task, signed in as Carl) verified the separate test
  // LIFF app 2012800911-VpZqOIqB has scopes openid, profile,
  // chat_message.write ticked; email not ticked. A tick is not a
  // guarantee a send works — a 403 can still come from elsewhere —
  // but the scope itself is no longer open for this test app.
  // The LIVE app 2012800911-7BPP3dHp scope is still open — claimed
  // neither way; nothing here claims anything about the live app.
  var SCOPE_STATUS = 'ticked on — test app only (console-verified 2026-12-03)';
  var SCOPE_NOTE = 'Respond scope (chat_message.write): ticked ON for this test app 2012800911-VpZqOIqB — verified in the LINE Developers console 2026-12-03 00:16–00:19 CST (scopes openid, profile, chat_message.write; email not ticked). The LIVE app 2012800911-7BPP3dHp scope is still open — claimed neither way.';

  // Places a shared deep link may name — all five. Anything else
  // is not a place.
  var HOTSPOTS = ['shape-a', 'shape-b', 'shape-c', 'shape-d', 'shape-e'];

  var state = 'unknown'; // 'unknown' | 'standalone' | 'line' | 'line-error'
  var initPromise = null;
  var detection = { isInClient: null, os: null, contextType: null, sdkPresent: false };

  // Initialise LIFF if the SDK loaded. Never throws; resolves to the state.
  // Records the detection basis transparently (see getDetection).
  function init() {
    if (initPromise) { return initPromise; }
    initPromise = new Promise(function (resolve) {
      detection.sdkPresent = (typeof root.liff !== 'undefined');
      if (!detection.sdkPresent) {
        state = 'standalone';
        resolve(state);
        return;
      }
      try {
        root.liff.init({ liffId: LIFF_ID }).then(function () {
          try {
            detection.isInClient = root.liff.isInClient();
          } catch (e) {
            detection.isInClient = null;
          }
          try {
            detection.os = (typeof root.liff.getOS === 'function') ? root.liff.getOS() : null;
          } catch (e) { detection.os = null; }
          try {
            var ctx = (typeof root.liff.getContext === 'function') ? root.liff.getContext() : null;
            detection.contextType = (ctx && ctx.type) || null;
          } catch (e) { detection.contextType = null; }
          state = detection.isInClient ? 'line' : 'standalone';
          resolve(state);
        }).catch(function () {
          state = 'standalone';
          resolve(state);
        });
      } catch (e) {
        state = 'standalone';
        resolve(state);
      }
    });
    return initPromise;
  }

  function getState() { return state; }

  // How the client was detected: isInClient, OS, and context type, as
  // the SDK reported them. Stage 1 showed isInClient reporting
  // in-client outside LINE (Muse app); these signals are reported, not
  // trusted blindly, and no signal here distinguishes a Muse WebView
  // from LINE's WebView — that is still open, pending R-2l.
  function getDetection() {
    return {
      state: state,
      isInClient: detection.isInClient,
      os: detection.os,
      contextType: detection.contextType,
      sdkPresent: detection.sdkPresent
    };
  }

  function scopeNote() { return SCOPE_NOTE; }

  // Human-readable state line for the page. Always shown; never silent.
  // Never promises the team received a message: sendMessages sends to
  // the chat the app was opened from, and from Keep Memo the team
  // never sees it.
  function stateLine() {
    if (state === 'line') { return 'You are in LINE (in-client check) — your message goes to the chat you opened this from, not necessarily to the team.'; }
    if (state === 'standalone') { return 'Respond needs LINE: open this page inside LINE to send a message. You can still try the whole test here.'; }
    return 'Checking whether LINE is available…';
  }

  // Parse one query string ("?episode=1&hotspot=shape-a&talkback=1" or
  // the same without the "?"). Never throws; unknown values become null.
  function parseQuery(q) {
    var out = { episode: null, hotspot: null, talkback: false };
    if (!q || typeof q !== 'string') { return out; }
    try {
      var s = q.charAt(0) === '?' ? q.slice(1) : q;
      var params = new URLSearchParams(s);
      var ep = params.get('episode');
      if (ep !== null) {
        var n = parseInt(ep, 10);
        if (!isNaN(n) && n > 0) { out.episode = n; }
      }
      var hs = params.get('hotspot');
      if (hs) {
        var lower = hs.toLowerCase();
        if (HOTSPOTS.indexOf(lower) !== -1) { out.hotspot = lower; }
      }
      var tb = params.get('talkback');
      if (tb === '1' || tb === 'true') { out.talkback = true; }
    } catch (e) {
      return { episode: null, hotspot: null, talkback: false };
    }
    return out;
  }

  // Build a deep link from ONE place. Every deep link in this build —
  // Flex card, Rich Menu tiles, share text — must equal an output of
  // this function. Pure; never throws.
  function buildDeepLink(episode, hotspot, talkback) {
    var ep = (typeof episode === 'number' && episode > 0) ? episode : 1;
    var parts = ['episode=' + ep];
    if (hotspot && HOTSPOTS.indexOf(String(hotspot).toLowerCase()) !== -1) {
      parts.push('hotspot=' + String(hotspot).toLowerCase());
    }
    if (talkback) { parts.push('talkback=1'); }
    return LIFF_URL + '?' + parts.join('&');
  }

  // Parse a deep link from ONE source only: the page query wins
  // wholly; else liff.state wins wholly; never a merge of the two.
  // A search naming episode 1 / hotspot shape-a and a state naming
  // episode 2 / hotspot shape-b yields episode 1 + shape-a, not a
  // combination neither link named. Pure: no LIFF calls, no DOM.
  function parseDeepLink(search, liffState) {
    var fromSearch = parseQuery(search);
    var searchNames = fromSearch.episode !== null || fromSearch.hotspot !== null || fromSearch.talkback;
    if (searchNames) { return fromSearch; }
    return parseQuery(liffState);
  }

  // Read the deep link LIFF carried in liff.state, after init.
  // Returns the parsed { episode, hotspot, talkback } (nulls when there
  // is none or when liff.state cannot be read). Never throws.
  function getDeepLink() {
    try {
      var st = (root.liff && typeof root.liff.getState === 'function')
        ? root.liff.getState()
        : null;
      return parseQuery(st);
    } catch (e) {
      return { episode: null, hotspot: null, talkback: false };
    }
  }

  // The raw liff.state string, for single-source parsing in app.js.
  function getStateString() {
    try {
      return (root.liff && typeof root.liff.getState === 'function')
        ? root.liff.getState() : null;
    } catch (e) {
      return null;
    }
  }

  // Is the visitor a friend of this account? Guarded at every step.
  // Returns { ok, friendFlag } in LINE, or { ok: false, reason }
  // outside it. The page shows the friend path or the stranger path
  // from this — it never fakes an add-friend button that does nothing.
  function getFriendship() {
    if (state !== 'line') {
      return Promise.resolve({ ok: false, reason: 'needs-line', friendFlag: null });
    }
    try {
      if (!root.liff || typeof root.liff.getFriendship !== 'function') {
        return Promise.resolve({ ok: false, reason: 'unavailable', friendFlag: null });
      }
      return root.liff.getFriendship().then(function (f) {
        return { ok: true, reason: 'friendship', friendFlag: !!(f && f.friendFlag) };
      }).catch(function () {
        return { ok: false, reason: 'unavailable', friendFlag: null };
      });
    } catch (err) {
      return Promise.resolve({ ok: false, reason: 'unavailable', friendFlag: null });
    }
  }

  // Send an opt-in message. Caller must already have the visitor's
  // opt-in and a clamped (<=500 char) message. Always resolves to a
  // result object the page can display — never throws, never silent.
  // Success wording is the Keep Memo defence: the message went to the
  // chat this was opened from, and the visitor is told plainly that
  // from Keep Memo or a forwarded link the team did not receive it.
  function send(clamped) {
    var text = (clamped && clamped.text) || '';
    if (!text) {
      return Promise.resolve({ ok: false, reason: 'empty', message: 'Write something first — the message was empty, so nothing was sent.' });
    }
    if (state !== 'line') {
      return Promise.resolve({ ok: false, reason: 'needs-line', message: 'Not sent — respond needs LINE. Open this page inside LINE and try again. Nothing was sent.' });
    }
    try {
      return root.liff.sendMessages([{ type: 'text', text: text }]).then(function () {
        return { ok: true, reason: 'sent-to-open-chat', message: 'Sent to the chat you opened this from. If you opened this from Keep Memo or a forwarded link, the team did not receive it — please open it from your TASK chat and send it again.' };
      }).catch(function (err) {
        var msg = 'LINE could not send that just now. Nothing was sent — please try again.';
        if (err && (err.code === 403 || (err.message && String(err.message).indexOf('403') !== -1))) {
          msg = 'LINE refused to send that (403). The chat_message.write scope is ticked on for this test app, so a 403 here is not a missing scope tick — something else blocked the send. Nothing was sent. Please open this from your TASK chat and try again.';
        }
        return { ok: false, reason: 'send-failed', message: msg };
      });
    } catch (err) {
      return Promise.resolve({ ok: false, reason: 'send-failed', message: 'LINE could not send that just now. Nothing was sent — please try again.' });
    }
  }

  // Share this test with a friend or a group, on an explicit tap.
  // Only in LINE, only on a tap, never automatic. The share text
  // names the test, carries the CURRENT piece's line (not a random
  // interlude), and carries its deep link. Clamped to 500 characters
  // with the URL kept whole. It invites anyone, anywhere — never one
  // group only. Picker resolve is NOT proof of a sent share: LINE
  // does not say whether the visitor sent or dismissed it.
  // momentId (optional, Stage 3): when sharing from a Today moment,
  // the link carries &moment=<id> after the hotspot link, so the
  // receiver lands on that moment, not at the start.
  // extraQuery (optional, half-card, Spinoff Agenda item 1): when
  // sharing from the half-card consequence card, the link also
  // carries the half-card query, so the receiver lands on the
  // half-card, not at the start. A plain share passes neither.
  function share(episode, hotspot, line, momentId, extraQuery) {
    var ep = episode || 1;
    var hs = hotspot || '';
    var url = buildDeepLink(ep, hs, false);
    if (momentId && typeof momentId === 'string') { url += '&moment=' + momentId; }
    if (extraQuery && typeof extraQuery === 'string') { url += '&' + extraQuery; }
    var prose = 'Rising Together — TEST. Five neighbours in five places — Chofu in 1971, Chofu today, Dobuita Street in Yokosuka, and the high ground in Ishinomaki. Welcome first, then explore. Tools only, internal test. Anyone, anywhere is welcome to try it.';
    if (line) { prose += ' ' + line; }
    var clamped = { text: prose + ' ' + url, truncated: false };
    try {
      if (typeof root.RT !== 'undefined' && root.RT.clampShareText) {
        clamped = root.RT.clampShareText(prose, url);
      } else if (clamped.text.length > 500) {
        clamped = { text: clamped.text.slice(0, 500), truncated: true };
      }
    } catch (e) { /* fall back to the unclamped text below */ }
    var text = clamped.text;
    if (state !== 'line') {
      return Promise.resolve({ ok: false, reason: 'needs-line', message: 'Sharing needs LINE — open this from the chat in LINE. Nothing was shared.' });
    }
    try {
      if (root.liff && typeof root.liff.isApiAvailable === 'function') {
        if (!root.liff.isApiAvailable('shareTargetPicker')) {
          return Promise.resolve({ ok: false, reason: 'unavailable', message: 'Sharing is not available in this version of LINE. Nothing was shared.' });
        }
      } else {
        return Promise.resolve({ ok: false, reason: 'check-unavailable', message: 'Could not check whether sharing is available in this version of LINE, so nothing was shared. Please try again in LINE.' });
      }
      return root.liff.shareTargetPicker([{ type: 'text', text: text }]).then(function () {
        return { ok: true, reason: 'picker-closed', message: 'The share sheet closed. LINE does not say whether a message was sent — if you picked a chat, check there.' };
      }).catch(function () {
        return { ok: false, reason: 'share-failed', message: 'Sharing did not go through — nothing was shared. You can try again, or copy the link instead.' };
      });
    } catch (err) {
      return Promise.resolve({ ok: false, reason: 'share-failed', message: 'Sharing did not go through — nothing was shared.' });
    }
  }

  // Return to chat: ask LINE to close the LIFF window, when in LINE.
  // closeWindow gives NO confirmation that the window closed, so this
  // never reports "closed" or "Returning to chat" as a fact — it
  // reports the request and what to do if the window is still open.
  function close() {
    if (state !== 'line') {
      return Promise.resolve({ ok: false, reason: 'needs-line', message: 'You are not in LINE — close this tab to go back. Nothing was closed.' });
    }
    try {
      root.liff.closeWindow();
      return Promise.resolve({ ok: true, reason: 'close-requested', message: 'Asked LINE to return to chat. LINE does not confirm the window closed — if this is still open, close it yourself to go back to chat.' });
    } catch (err) {
      return Promise.resolve({ ok: false, reason: 'close-failed', message: 'LINE could not close this just now. Close the window yourself to go back to chat.' });
    }
  }

  // Greet the visitor by name. Display only — never stored, never sent
  // to any server. The userId is returned as well, so the test can
  // key the visitor's device save under their LINE identity
  // (RT.setSaveUser); it is never sent anywhere. If it fails, no
  // greeting appears and the test continues; the test never depends
  // on it. The greeting names no group and assumes nothing about
  // who the visitor is.
  function getProfile() {
    if (state !== 'line') {
      return Promise.resolve({ ok: false, reason: 'needs-line', displayName: null, userId: null });
    }
    try {
      return root.liff.getProfile().then(function (p) {
        return { ok: true, reason: 'profile', displayName: (p && p.displayName) || null, userId: (p && p.userId) || null };
      }).catch(function () {
        return { ok: false, reason: 'profile-failed', displayName: null, userId: null };
      });
    } catch (err) {
      return Promise.resolve({ ok: false, reason: 'profile-failed', displayName: null, userId: null });
    }
  }

  root.RTtalk = {
    LIFF_ID: LIFF_ID,
    LIFF_URL: LIFF_URL,
    SCOPE_STATUS: SCOPE_STATUS,
    init: init,
    getState: getState,
    getDetection: getDetection,
    scopeNote: scopeNote,
    stateLine: stateLine,
    parseQuery: parseQuery,
    parseDeepLink: parseDeepLink,
    buildDeepLink: buildDeepLink,
    getDeepLink: getDeepLink,
    getStateString: getStateString,
    getFriendship: getFriendship,
    send: send,
    share: share,
    close: close,
    getProfile: getProfile
  };
})(typeof window !== 'undefined' ? window : globalThis);
