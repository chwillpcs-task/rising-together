/* Rising Together v2 — talk back to the team, through LINE.
 * Guarded at every step. The app works fully standalone without LIFF;
 * talk-back simply reports, honestly, that it needs LINE.
 *
 * Rules kept here:
 * - Opt-in only: the page never sends unless the visitor ticks the box
 *   and taps Send.
 * - At most 500 characters (RT.clampMessage trims and reports it).
 * - Never silent: every send attempt ends with a visible status line,
 *   success or failure, in plain words.
 * - liff.sendMessages is called only inside the LINE client, inside
 *   try/catch. No message is ever sent from outside LINE.
 * - The LIFF SDK is vendored locally (vendor/liff-sdk.js). Nothing is
 *   loaded from a CDN at runtime.
 * - LINE is for the whole audience, not one group: people who have
 *   used LINE for years, and people outside Japan who have never
 *   opened it before. Nothing here frames LINE as for one side only.
 */

(function (root) {
  'use strict';

  // Rising Together LIFF app (LINE Login channel 2012800911).
  var LIFF_ID = '2012800911-7BPP3dHp';
  var LIFF_URL = 'https://liff.line.me/2012800911-7BPP3dHp';

  // Hotspots a shared deep link may name. Anything else is not a place.
  var HOTSPOTS = ['miki', 'jiro', 'aya', 'pigeon', 'field', 'locker'];

  var state = 'unknown'; // 'unknown' | 'standalone' | 'line' | 'line-error'
  var initPromise = null;

  // Initialise LIFF if the SDK loaded. Never throws; resolves to the state.
  function init() {
    if (initPromise) { return initPromise; }
    initPromise = new Promise(function (resolve) {
      if (typeof root.liff === 'undefined') {
        state = 'standalone';
        resolve(state);
        return;
      }
      try {
        root.liff.init({ liffId: LIFF_ID }).then(function () {
          try {
            state = root.liff.isInClient() ? 'line' : 'standalone';
          } catch (e) {
            state = 'standalone';
          }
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

  // Human-readable state line for the page. Always shown; never silent.
  function stateLine() {
    if (state === 'line') { return 'You are in LINE — your message will go to the Rising Together team.'; }
    if (state === 'standalone') { return 'Talk back needs LINE: open this page inside LINE to send a message. You can still play the whole game here.'; }
    return 'Checking whether LINE is available…';
  }

  // Parse one query string ("?episode=1&hotspot=miki" or the same
  // without the "?"). Never throws; unknown values become null.
  function parseQuery(q) {
    var out = { episode: null, hotspot: null };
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
    } catch (e) {
      return { episode: null, hotspot: null };
    }
    return out;
  }

  // Parse a deep link: the page query (location.search) first, then
  // liff.state, which is where LIFF carries the same query. Pure:
  // no LIFF calls, no DOM, never throws. Exported for tests.
  function parseDeepLink(search, liffState) {
    var fromSearch = parseQuery(search);
    var fromState = parseQuery(liffState);
    return {
      episode: fromSearch.episode !== null ? fromSearch.episode : fromState.episode,
      hotspot: fromSearch.hotspot || fromState.hotspot
    };
  }

  // Read the deep link LIFF carried in liff.state, after init.
  // Returns the parsed { episode, hotspot } (nulls when there is none
  // or when liff.state cannot be read). Never throws.
  function getDeepLink() {
    try {
      var st = (root.liff && typeof root.liff.getState === 'function')
        ? root.liff.getState()
        : null;
      return parseQuery(st);
    } catch (e) {
      return { episode: null, hotspot: null };
    }
  }

  // Is the visitor a friend of TASK? Guarded at every step. Returns
  // { ok, friendFlag } in LINE, or { ok: false, reason } outside it.
  // The page shows the friend path or the stranger path from this —
  // it never fakes an add-friend button that does nothing.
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
  function send(clamped) {
    var text = (clamped && clamped.text) || '';
    if (!text) {
      return Promise.resolve({ ok: false, reason: 'empty', message: 'Write something first — the message was empty, so nothing was sent.' });
    }
    if (state !== 'line') {
      return Promise.resolve({ ok: false, reason: 'needs-line', message: 'Not sent — talk back needs LINE. Open this page inside LINE and try again. Nothing was sent.' });
    }
    try {
      return root.liff.sendMessages([{ type: 'text', text: text }]).then(function () {
        return { ok: true, reason: 'sent', message: 'Sent to the team. Thank you — they read every message.' };
      }).catch(function (err) {
        return { ok: false, reason: 'send-failed', message: 'LINE could not send that just now. Nothing was sent — please try again.' };
      });
    } catch (err) {
      return Promise.resolve({ ok: false, reason: 'send-failed', message: 'LINE could not send that just now. Nothing was sent — please try again.' });
    }
  }

  // Share this place with a friend or a group, on an explicit tap.
  // Audit restoration R-28 (2026-11-26): shareTargetPicker was in the
  // v1 shell and was dropped when v2 was built. It is the way LINE
  // spreads — person to person, in a chat — and without it the app
  // has no mouth. Only in LINE, only on a tap, never automatic.
  // The share text names the episode and carries its deep link, and
  // invites anyone, anywhere — never one group only. `interlude` is
  // one of our painted images (RT.pickInterlude): the share carries
  // that image in words, not a bare link.
  function share(episode, hotspot, interlude) {
    var ep = episode || 1;
    var hs = hotspot || '';
    var text = 'Rising Together — Chofu. Walk the locker room, the tunnel, the snap, and the district, and meet Miki, Old Jiro and Aya. Imagined, to be witnessed and experienced by everyone. Anyone, anywhere is welcome — come and walk Chofu.';
    if (interlude && interlude.line) {
      text += ' ' + interlude.line;
    }
    text += ' ' + LIFF_URL + '?episode=' + ep + (hs ? '&hotspot=' + hs : '');
    if (state !== 'line') {
      return Promise.resolve({ ok: false, reason: 'needs-line', message: 'Sharing needs LINE — open this from the TASK chat in LINE. Nothing was shared.' });
    }
    try {
      if (root.liff && typeof root.liff.isApiAvailable === 'function' && !root.liff.isApiAvailable('shareTargetPicker')) {
        return Promise.resolve({ ok: false, reason: 'unavailable', message: 'Sharing is not available in this version of LINE. Nothing was shared.' });
      }
      return root.liff.shareTargetPicker([{ type: 'text', text: text }]).then(function () {
        return { ok: true, reason: 'shared', message: 'Shared. Thank you — that is how a new visitor finds this place.' };
      }).catch(function () {
        return { ok: false, reason: 'share-failed', message: 'Sharing did not go through — nothing was shared. You can try again, or copy the link instead.' };
      });
    } catch (err) {
      return Promise.resolve({ ok: false, reason: 'share-failed', message: 'Sharing did not go through — nothing was shared.' });
    }
  }

  // Return to chat. Audit restoration R-29 (2026-11-26): closeWindow
  // was in the v1 shell and was dropped when v2 was built. Without it
  // the visitor is stranded in a web page with no way back to the
  // conversation the app came from.
  function close() {
    if (state !== 'line') {
      return Promise.resolve({ ok: false, reason: 'needs-line', message: 'You are not in LINE — close this tab to go back. Nothing was closed.' });
    }
    try {
      root.liff.closeWindow();
      return Promise.resolve({ ok: true, reason: 'closed', message: 'Returning to chat.' });
    } catch (err) {
      return Promise.resolve({ ok: false, reason: 'close-failed', message: 'LINE could not close this just now. Close the window yourself to go back to chat.' });
    }
  }

  // Greet the visitor by name. Audit restoration R-30 (2026-11-26):
  // getProfile was never called; LINE knew who the visitor was and
  // the app never asked. Display only — never stored, never sent
  // to any server. The userId is returned as well, so the game can
  // key the visitor's device save under their LINE identity
  // (RT.setSaveUser); it is never sent anywhere. If it fails, no
  // greeting appears and the game continues; the game never depends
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
    init: init,
    getState: getState,
    stateLine: stateLine,
    parseDeepLink: parseDeepLink,
    getDeepLink: getDeepLink,
    getFriendship: getFriendship,
    send: send,
    share: share,
    close: close,
    getProfile: getProfile
  };
})(typeof window !== 'undefined' ? window : globalThis);
