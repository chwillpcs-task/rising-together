/* Rising Together v2 — LINE shell boot.
 * Loads data/chofu.json, validates it, starts the game at the place a
 * shared deep link names (or the locker room by default). Loads the
 * three stub districts and validates them honestly as "not built yet"
 * — never as playable. Wires talk-back (opt-in, <=500 chars, never
 * silent), the Share / Talk back / Return to chat action bar, the
 * How-to and Talk-back sheets, and the friend state in the top bar.
 *
 * LINE is for the whole audience here: people who have used LINE for
 * years, and people outside Japan who have never opened it before.
 * Nothing in this file frames LINE as for one group only.
 */

(function () {
  'use strict';

  var gameEl = document.getElementById('game');
  var statusEl = document.getElementById('game-status');

  function fail(message) {
    if (statusEl) { statusEl.textContent = message; }
    if (gameEl) {
      gameEl.innerHTML = '<p class="game-error">' + message + '</p>';
    }
  }

  function loadJson(path) {
    return fetch(path).then(function (r) {
      if (!r.ok) { throw new Error(path + ' — HTTP ' + r.status); }
      return r.json();
    });
  }

  /* The share button shares the CURRENT place: the engine tracks it
   * in RT.currentPlace (locker / tunnel / field / district, or a
   * contact id once the visitor is talking to someone). */
  function currentHotspot() {
    var place = (window.RT && window.RT.currentPlace) || 'locker';
    if (place === 'miki' || place === 'jiro' || place === 'aya') { return place; }
    if (place === 'field') { return 'field'; }
    if (place === 'tunnel') { return 'locker'; }
    if (place === 'locker') { return 'locker'; }
    return '';
  }

  /* LINE mechanisms restored 2026-11-26 (audit R-28/29/30): share into
   * chat, return to chat, profile greeting — plus getFriendship
   * (2026-11-28): friend and stranger see different honest lines.
   * All guarded in liff.js; this wiring only displays what liff.js
   * returns, never sends silently and never depends on LINE to play
   * the game. */
  function wireLineActions() {
    var shareBtn = document.getElementById('share-btn');
    var returnBtn = document.getElementById('return-btn');
    var greeting = document.getElementById('profile-greeting');
    var friendState = document.getElementById('friend-state');
    var status = document.getElementById('line-action-status');
    if (!window.RTtalk) { return; }
    window.RTtalk.init().then(function () {
      window.RTtalk.getProfile().then(function (p) {
        if (p.ok && p.displayName && greeting) {
          greeting.textContent = 'Welcome back, ' + p.displayName + '.';
        }
        // Key the device save under the LINE identity when known.
        if (p.ok && p.userId && window.RT && window.RT.setSaveUser) {
          window.RT.setSaveUser(p.userId);
        }
      });
      window.RTtalk.getFriendship().then(function (f) {
        if (!friendState) { return; }
        if (f.ok && f.friendFlag) {
          friendState.textContent = 'You\u2019re a friend of TASK';
        } else if (f.ok && !f.friendFlag) {
          friendState.textContent = 'You\u2019re not a friend of TASK yet. To keep coming back, add TASK as a friend in LINE — this scene has no add-friend button yet, so add it from the TASK chat.';
        } else if (f.reason === 'needs-line') {
          friendState.textContent = 'Open this in LINE to see your TASK friendship here.';
        } else {
          friendState.textContent = '';
        }
      });
    });
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (status) { status.textContent = 'Sharing…'; }
        var interlude = (window.RT && window.RT.pickInterlude) ? window.RT.pickInterlude() : null;
        window.RTtalk.share(1, currentHotspot(), interlude).then(function (result) {
          if (status) { status.textContent = result.message; }
        });
      });
    }
    if (returnBtn) {
      returnBtn.addEventListener('click', function () {
        window.RTtalk.close().then(function (result) {
          if (status) { status.textContent = result.message; }
        });
      });
    }
  }

  /* The two bottom sheets: Talk back (chat-bubble composer) and
   * How-to (first-tap guidance). Opened from the action bar and the
   * "?" button; closed from inside the sheet. */
  function wireSheets() {
    var talkBtn = document.getElementById('talkback-btn');
    var talkSheet = document.getElementById('talkback-sheet');
    var talkClose = document.getElementById('talkback-close');
    var howtoBtn = document.getElementById('howto-btn');
    var howtoSheet = document.getElementById('howto-sheet');
    var howtoClose = document.getElementById('howto-close');
    if (talkBtn && talkSheet) {
      talkBtn.addEventListener('click', function () { talkSheet.hidden = false; });
    }
    if (talkClose && talkSheet) {
      talkClose.addEventListener('click', function () { talkSheet.hidden = true; });
    }
    if (howtoBtn && howtoSheet) {
      howtoBtn.addEventListener('click', function () { howtoSheet.hidden = false; });
    }
    if (howtoClose && howtoSheet) {
      howtoClose.addEventListener('click', function () { howtoSheet.hidden = true; });
    }
  }

  function wireTalkBack() {
    var box = document.getElementById('talk-text');
    var count = document.getElementById('talk-count');
    var optin = document.getElementById('talk-optin');
    var sendBtn = document.getElementById('talk-send');
    var status = document.getElementById('talk-status');
    var stateNote = document.getElementById('talk-state');
    if (!box || !sendBtn) { return; }

    function showState() {
      if (stateNote) { stateNote.textContent = window.RTtalk.stateLine(); }
    }
    window.RTtalk.init().then(showState);
    showState();

    function updateCount() {
      var n = box.value.length;
      if (count) { count.textContent = n + ' / ' + window.RT.MAX_MESSAGE + ' characters'; }
    }
    box.addEventListener('input', updateCount);
    updateCount();

    sendBtn.addEventListener('click', function () {
      var clamped = window.RT.clampMessage(box.value);
      if (!clamped.text) {
        status.textContent = 'Write something first — the message was empty, so nothing was sent.';
        return;
      }
      if (!optin.checked) {
        status.textContent = 'Tick the box to say you choose to send this to the team, then tap Send. Nothing was sent.';
        return;
      }
      if (clamped.truncated) {
        status.textContent = 'Your message was longer than 500 characters, so it was trimmed to the first 500. Sending the trimmed message…';
      } else {
        status.textContent = 'Sending…';
      }
      sendBtn.disabled = true;
      window.RTtalk.send(clamped).then(function (result) {
        status.textContent = result.message;
        if (result.ok) { box.value = ''; optin.checked = false; updateCount(); }
        sendBtn.disabled = false;
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireSheets();
    wireTalkBack();
    wireLineActions();

    // LIFF init runs in parallel with the data load; the deep link is
    // read only after init, because liff.state is set by LIFF itself.
    var lineReady = window.RTtalk ? window.RTtalk.init() : Promise.resolve('standalone');

    Promise.all([
      loadJson('data/chofu.json'),
      loadJson('data/yokosuka.json'),
      loadJson('data/tachikawa.json'),
      loadJson('data/tama.json'),
      lineReady
    ]).then(function (results) {
      var chofu = results[0];
      var stubs = results.slice(1, 4);

      var stubErrs = [];
      stubs.forEach(function (s) {
        window.RT.validateStub(s).forEach(function (e) { stubErrs.push(s.id + ': ' + e); });
      });
      if (stubErrs.length && statusEl) {
        statusEl.textContent = 'Stub warning (shown, not hidden): ' + stubErrs.join('; ');
      }

      var errs = window.RT.validateDistrict(chofu);
      if (errs.length) {
        fail('Chofu data did not validate: ' + errs.join('; '));
        return;
      }

      // Deep link: the page query first, liff.state second. A shared
      // link opens the shared place, not the start of the scene.
      var deepLink = { episode: null, hotspot: null };
      if (window.RTtalk) {
        deepLink = window.RTtalk.parseDeepLink(window.location.search, null);
        var fromState = window.RTtalk.getDeepLink();
        if (deepLink.episode === null) { deepLink.episode = fromState.episode; }
        if (!deepLink.hotspot) { deepLink.hotspot = fromState.hotspot; }
      }

      try {
        window.RT.startGame(chofu, {
          parent: 'game',
          deepLink: deepLink,
          onMissionDone: function (contact) {
            if (statusEl) { statusEl.textContent = 'Job done: ' + contact.mission.title + ' — trust ♥ with ' + contact.name + '.'; }
          },
          onSnap: function () {
            if (statusEl) { statusEl.textContent = 'Snap! The crowd rose and cheered on the Chofu field.'; }
          },
          onEvent: function (event, detail) {
            if (statusEl && event !== 'snap_cheers' && event !== 'mission_done') {
              statusEl.textContent = event + ' — ' + detail;
            }
          }
        });
        if (statusEl) { statusEl.textContent = 'Chofu is open. Locker room first — then the tunnel, the snap, and the district. Miki, Old Jiro, and Aya each have one job for you.'; }
      } catch (e) {
        fail('The game could not start: ' + e.message);
      }
    }).catch(function (e) {
      fail('Could not load the district data: ' + e.message);
    });
  });
})();
