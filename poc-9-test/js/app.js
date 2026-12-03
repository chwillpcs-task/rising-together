/* Rising Together POC-5 — clean shell test boot, 2026-11-29.
 * Tools themselves only. Boots the five generic test shapes at the
 * shape a shared deep link names (or shape A by default), wires
 * talk-back (opt-in, <=500 chars, never silent), the Share / Talk
 * back / Return to chat action bar, the How-to and Talk-back sheets,
 * the poster-first tap-to-play, and the friend state in the top bar.
 * Return / resume: the device save is read on boot, so a returning
 * visitor sees the shape they tapped last.
 *
 * LINE is for the whole audience here: people who have used LINE for
 * years, and people outside Japan who have never opened it before.
 * Nothing in this file frames LINE as for one group only.
 *
 * GO BACK fixes 2026-11-29 (see poc-5-go-back-fixes-2026-11-29.md):
 * - Share and Return have SEPARATE status lines (#share-status,
 *   #return-status); no shared line for one handler to overwrite.
 * - One in-flight lock: while a Send, Share, or Return is in flight,
 *   all three action buttons are disabled, so Share-then-Return and
 *   double-taps cannot race.
 * - Identity calls run SEQUENTIALLY — getProfile first, then
 *   getFriendship — and setSaveUser runs BEFORE the game loads its
 *   save, so progress is never written under the generic key and then
 *   orphaned. A failed profile does not leave the save silently
 *   generic: the save is marked device-shared and the page says so.
 * - Deep link from ONE source (page query wholly, else liff.state
 *   wholly). ?talkback=1 opens the Talk back sheet on boot.
 * - Save-on-leave: pagehide and visibilitychange write the current
 *   save (RT.saveNow), in every scene — here the one TestScene.
 * - Share preserves the place: the shared hotspot is the current
 *   shape, else the arrival hotspot, and the shared line is the
 *   current piece's line.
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

  // One in-flight lock across Send, Share, and Return (GO BACK §1):
  // while any of them is in flight, all three buttons are disabled.
  var inFlight = false;
  function setActionLock(locked) {
    inFlight = !!locked;
    ['share-btn', 'return-btn', 'talk-send', 'today-detail-share'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.disabled = locked; }
    });
  }

  // The share button shares the CURRENT shape: the engine tracks the
  // last tapped shape, else the deep-link hotspot the visitor arrived
  // on (so a share preserves the place). Shapes D and E share as the
  // plain test (they are not deep-linkable).
  function currentHotspot() {
    if (window.RT && window.RT.getCurrentHotspot) {
      var hs = window.RT.getCurrentHotspot();
      if (hs) { return hs; }
    }
    return '';
  }

  function wireLineActions() {
    var shareBtn = document.getElementById('share-btn');
    var returnBtn = document.getElementById('return-btn');
    var greeting = document.getElementById('profile-greeting');
    var friendState = document.getElementById('friend-state');
    var saveNote = document.getElementById('save-owner-note');
    var shareStatus = document.getElementById('share-status');
    var returnStatus = document.getElementById('return-status');
    if (!window.RTtalk) { return; }
    // SEQUENTIAL identity (GO BACK §4): profile first — the save key
    // is set from the profile BEFORE the game loads — then friendship.
    // The game boot (below) waits on this same chain, so the save
    // can never be loaded under the generic key first.
    window.RTtalk.init().then(function () {
      return window.RTtalk.getProfile();
    }).then(function (p) {
      if (p.ok && p.displayName && greeting) {
        greeting.textContent = 'Welcome back, ' + p.displayName + '.';
      }
      // Key the device save under the LINE identity when known.
      // setSaveUser migrates progress already written under the
      // generic key; nothing is orphaned.
      if (p.ok && p.userId && window.RT && window.RT.setSaveUser) {
        window.RT.setSaveUser(p.userId);
      } else if (window.RTtalk.getState() === 'line') {
        // Profile failed inside LINE: the save stays device-shared,
        // and the page says so instead of leaving it silently generic.
        if (window.RT && window.RT.markSaveUnkeyed) { window.RT.markSaveUnkeyed(); }
        if (saveNote) {
          saveNote.textContent = 'Your LINE profile could not be read, so progress on this device is shared with anyone on this device. Open it from LINE again to keep it yours.';
        }
      }
      return window.RTtalk.getFriendship();
    }).then(function (f) {
      if (!friendState) { return; }
      if (f.ok && f.friendFlag) {
        friendState.textContent = 'You\u2019re a friend of this account';
      } else if (f.ok && !f.friendFlag) {
        // No fake add-friend button: the path offered is the real one —
        // Return to chat, then add the account from the TASK chat.
        friendState.textContent = 'You\u2019re not a friend of this account yet. Tap “Return to chat” below to go back to the TASK chat, then add this account as a friend there. This test has no add-friend button.';
      } else if (f.reason === 'needs-line') {
        friendState.textContent = 'Open this in LINE to see your friendship here.';
      } else {
        friendState.textContent = '';
      }
    });
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (inFlight) { return; }
        setActionLock(true);
        if (shareStatus) { shareStatus.textContent = 'Sharing…'; }
        var line = (window.RT && window.RT.shareLineFor)
          ? window.RT.shareLineFor(currentHotspot()) : '';
        window.RTtalk.share(1, currentHotspot(), line).then(function (result) {
          if (shareStatus) { shareStatus.textContent = result.message; }
          setActionLock(false);
        });
      });
    }
    if (returnBtn) {
      returnBtn.addEventListener('click', function () {
        if (inFlight) { return; }
        setActionLock(true);
        window.RTtalk.close().then(function (result) {
          if (returnStatus) { returnStatus.textContent = result.message; }
          setActionLock(false);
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
    var scopeNote = document.getElementById('talk-scope');
    if (!box || !sendBtn) { return; }

    function showState() {
      if (stateNote) { stateNote.textContent = window.RTtalk.stateLine(); }
      if (scopeNote && window.RTtalk.scopeNote) { scopeNote.textContent = window.RTtalk.scopeNote(); }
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
      if (inFlight) { return; }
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
      setActionLock(true);
      window.RTtalk.send(clamped).then(function (result) {
        status.textContent = result.message;
        if (result.ok) { box.value = ''; optin.checked = false; updateCount(); }
        setActionLock(false);
      });
    });
  }

  /* The Today screen (Stage 3, filed steps 17–19): the feed as a
   * screen inside the shell. List newest first with followed first
   * (Step 18: a follow survives closing and reopening, device-only);
   * a moment opens its shape in this shell (Step 19, GO BACK §10 —
   * never a placeholder); from a moment the visitor can share that
   * moment's deep link or talk back about it; a shared moment link
   * (?moment=<id>) lands on that moment. Returns { openMoment,
   * showList } for the boot deep-link check. */
  function wireTodayFeed() {
    var openBtn = document.getElementById('today-open');
    var sheet = document.getElementById('today-sheet');
    var list = document.getElementById('today-list');
    var detail = document.getElementById('today-detail');
    var resumeEl = document.getElementById('today-resume');
    var statusEl = document.getElementById('today-status');
    var detailTitle = document.getElementById('today-detail-title');
    var detailText = document.getElementById('today-detail-text');
    var detailStatus = document.getElementById('today-detail-status');
    var detailOpen = document.getElementById('today-detail-open');
    var detailShare = document.getElementById('today-detail-share');
    var detailTalk = document.getElementById('today-detail-talk');
    var detailBack = document.getElementById('today-detail-back');
    var closeBtn = document.getElementById('today-close');
    if (!openBtn || !sheet || !list || !detail) { return null; }
    var feed = window.RTfeed || null;
    var currentMoment = null;

    function followed() {
      return (window.RT && window.RT.loadFollows) ? window.RT.loadFollows() : [];
    }
    // List order + Follow labels + resume line, re-rendered on every
    // open and every follow tap.
    function renderList() {
      if (!feed) { return; }
      var ordered = feed.feedList(feed.MOMENTS, followed(), feed.todayISO());
      ordered.forEach(function (m) {
        var card = list.querySelector('[data-card="' + m.id + '"]');
        if (card) { list.appendChild(card); }
      });
      var f = followed();
      var btns = list.querySelectorAll('[data-follow]');
      for (var i = 0; i < btns.length; i++) {
        var on = f.indexOf(btns[i].getAttribute('data-follow')) !== -1;
        btns[i].textContent = on ? 'Following' : 'Follow';
        btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      if (resumeEl && window.RT) {
        var line = feed.resumeMomentLine(window.RT.getCurrentSave().lastMoment);
        resumeEl.textContent = line || '';
      }
    }
    function showList() {
      detail.hidden = true;
      list.hidden = false;
      renderList();
    }
    function openMomentDetail(id) {
      if (!feed) { return; }
      var opened = feed.openMoment(feed.MOMENTS, id, feed.todayISO());
      if (!opened.ok) {
        if (statusEl) {
          statusEl.textContent = opened.reason === 'not-yet'
            ? 'That moment opens on ' + opened.availableOn + ' — come back then.'
            : 'That moment is not in today’s feed.';
        }
        sheet.hidden = false;
        showList();
        return;
      }
      currentMoment = opened;
      if (detailTitle) { detailTitle.textContent = 'TEST ' + opened.title; }
      if (detailText) { detailText.textContent = opened.note; }
      if (detailStatus) { detailStatus.textContent = ''; }
      if (window.RT && window.RT.setLastMoment) { window.RT.setLastMoment(opened.id); }
      list.hidden = true;
      detail.hidden = false;
      sheet.hidden = false;
      renderList();
    }

    openBtn.addEventListener('click', function () {
      sheet.hidden = false;
      showList();
    });
    if (closeBtn) {
      closeBtn.addEventListener('click', function () { sheet.hidden = true; });
    }
    list.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.getAttribute) { return; }
      var momentId = t.getAttribute('data-feed-moment');
      if (momentId) { openMomentDetail(momentId); return; }
      var followId = t.getAttribute('data-follow');
      if (followId && feed && window.RT && window.RT.saveFollows) {
        window.RT.saveFollows(feed.toggleFollow(followed(), followId));
        renderList();
      }
    });
    if (detailOpen) {
      detailOpen.addEventListener('click', function () {
        if (!currentMoment) { return; }
        if (window.RT && window.RT.jumpToShape) {
          window.RT.jumpToShape(currentMoment.deepLink.hotspot);
        }
        sheet.hidden = true;
        if (statusEl) { statusEl.textContent = ''; }
        var gameStatus = document.getElementById('game-status');
        if (gameStatus) { gameStatus.textContent = 'Opened: ' + currentMoment.title + '.'; }
      });
    }
    if (detailShare) {
      detailShare.addEventListener('click', function () {
        if (inFlight || !currentMoment || !window.RTtalk) { return; }
        setActionLock(true);
        if (detailStatus) { detailStatus.textContent = 'Sharing…'; }
        var line = (window.RT && window.RT.shareLineFor)
          ? window.RT.shareLineFor(currentMoment.deepLink.hotspot) : '';
        window.RTtalk.share(1, currentMoment.deepLink.hotspot, line, currentMoment.id).then(function (result) {
          if (detailStatus) { detailStatus.textContent = result.message; }
          setActionLock(false);
        });
      });
    }
    if (detailTalk) {
      detailTalk.addEventListener('click', function () {
        sheet.hidden = true;
        var talkSheet = document.getElementById('talkback-sheet');
        if (talkSheet) { talkSheet.hidden = false; }
      });
    }
    if (detailBack) {
      detailBack.addEventListener('click', function () { showList(); });
    }
    return { openMoment: openMomentDetail, showList: showList };
  }

  // Poster first, tap to play. The poster hides only on the tap, and
  // sound starts only inside that same tap (RT.playTapTone). Muted
  // until then; nothing sounds on load or on boot.
  function wirePoster() {
    var poster = document.getElementById('poster');
    var playBtn = document.getElementById('poster-play');
    if (!poster || !playBtn) { return; }
    playBtn.addEventListener('click', function () {
      var save = window.RT.loadSave();
      var next = window.RT.tapToPlay(save);
      next.lastShape = save.lastShape;
      window.RT.writeSave(next);
      window.RT.playTapTone();
      poster.hidden = true;
      if (statusEl) { statusEl.textContent = 'Playing — tap a shape (A–E).'; }
    });
  }

  // Save-on-leave (GO BACK §3, §9): the current save is written when
  // the visitor leaves, in every scene — not only the first one.
  function wireSaveOnLeave() {
    function save() {
      if (window.RT && window.RT.saveNow) { window.RT.saveNow(); }
    }
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('pagehide', save);
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') { save(); }
      });
    }
  }

  // Muted-autoplay probe with a REAL src (GO BACK §9): the vendored
  // silent 1-second video. Runs once, muted, on boot; the result is
  // shown in #probe-status and never claimed from a src-less video.
  function wireMediaProbe() {
    var probeEl = document.getElementById('probe-status');
    if (!probeEl || !window.RT || !window.RT.probeMutedAutoplay) { return; }
    var vid = document.getElementById('probe-video');
    if (!vid) { return; }
    window.RT.probeMutedAutoplay(vid).then(function (r) {
      probeEl.textContent = 'Muted video probe (' + r.result + '): ' + r.detail;
      probeEl.hidden = false;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireSheets();
    wireTalkBack();
    wireLineActions();
    var todayFeed = wireTodayFeed();
    wirePoster();
    wireSaveOnLeave();
    wireMediaProbe();

    // LIFF init runs first; identity (profile, then friendship) runs
    // next and sets the save key; ONLY THEN does the game load its
    // save and boot. The deep link is read from ONE source (page
    // query wholly, else liff.state wholly) after init, because
    // liff.state is set by LIFF itself.
    var lineReady = window.RTtalk ? window.RTtalk.init() : Promise.resolve('standalone');

    lineReady.then(function () {
      // Sequential identity: profile (sets the save key) before boot.
      var identity = window.RTtalk
        ? window.RTtalk.getProfile().then(function (p) {
          if (p.ok && p.userId && window.RT && window.RT.setSaveUser) {
            window.RT.setSaveUser(p.userId);
          }
          return window.RTtalk.getFriendship();
        })
        : Promise.resolve(null);
      return identity;
    }).then(function () {
      var deepLink = { episode: null, hotspot: null, talkback: false };
      if (window.RTtalk) {
        deepLink = window.RTtalk.parseDeepLink(
          window.location.search, window.RTtalk.getStateString());
      }

      // Return / resume: the device save is read before boot, so a
      // returning visitor is told what the test kept.
      var saved = window.RT.loadSave();
      var resumed = window.RT.resumeLine(saved);
      try {
        window.RT.startGame({
          parent: 'game',
          deepLink: deepLink,
          onShape: function (hit) {
            if (statusEl) { statusEl.textContent = 'Tapped shape ' + hit.replace('shape-', '').toUpperCase() + ' — saved on this device.'; }
          }
        });
        if (statusEl) {
          statusEl.textContent = resumed || 'Test shell open. Tap “Tap to play”, then tap a shape (A–E).';
        }
        // ?talkback=1: open the Talk back sheet on boot (GO BACK §5).
        if (deepLink.talkback) {
          var talkSheet = document.getElementById('talkback-sheet');
          if (talkSheet) { talkSheet.hidden = false; }
        }
        // Stage 3: a shared moment link (?moment=<id>, in the page
        // query or liff.state) lands on that moment's detail in the
        // Today screen. A plain shape share has no moment param, so
        // Stage 2 landings are unchanged.
        if (todayFeed && window.RTfeed && window.RTfeed.parseMomentParam) {
          var momentId = window.RTfeed.parseMomentParam(
            window.location.search,
            window.RTtalk ? window.RTtalk.getStateString() : null);
          if (momentId) { todayFeed.openMoment(momentId); }
        }
      } catch (e) {
        fail('The test could not start: ' + e.message);
      }
    }).catch(function (e) {
      fail('Could not start the test: ' + e.message);
    });
  });
})();
