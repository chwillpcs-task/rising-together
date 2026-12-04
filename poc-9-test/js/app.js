/* Rising Together POC-5 — clean shell test boot, 2026-11-29.
 * Tools themselves only. Boots the five places at the place a
 * shared deep link names (or the fence trade by default), wires
 * respond (opt-in, <=500 chars, never silent), the Share / Talk
 * back / Return to chat action bar, the How-to and Respond sheets,
 * the poster-first tap-to-explore, and the friend state in the top bar.
 * Return / resume: the device save is read on boot, so a returning
 * visitor sees the place they opened last.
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
 *   wholly). ?talkback=1 opens the Respond sheet on boot.
 * - Save-on-leave: pagehide and visibilitychange write the current
 *   save (RT.saveNow), in every scene — here the one TestScene.
 * - Share preserves the place: the shared hotspot is the current
 *   place, else the arrival hotspot, and the shared line is the
 *   current story's line.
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

  // The previous visit date (the date before today), stamped by
  // recordVisit in the boot chain below. The gaps screen reads this,
  // never the save's stamped-today date: the gap is measured from
  // the last visit, not from today.
  var gapPreviousVisit = null;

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

  // The share button shares the CURRENT place: the engine tracks the
  // last opened place, else the deep-link hotspot the visitor arrived
  // on (so a share preserves the place). All five places are
  // deep-linkable.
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

  /* The two bottom sheets: Respond (chat-bubble composer) and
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
      var raw = window.RT.clampMessage(box.value);
      if (!raw.text) {
        status.textContent = 'Write something first — the message was empty, so nothing was sent.';
        return;
      }
      if (!optin.checked) {
        status.textContent = 'Tick the box to say you choose to send this to the team, then tap Send. Nothing was sent.';
        return;
      }
      // Respond choices (2026-12-03): the sent message is the
      // visitor's own words, prefixed with the choice title so the
      // team knows which choice it came from ("Your Tell: ...").
      // The prefix counts inside the same 500-character clamp.
      var choiceId = (window.RTrespond && window.RTrespond.currentChoice)
        ? window.RTrespond.currentChoice() : null;
      var fullText = (choiceId && window.RTrespond.prefixedText)
        ? window.RTrespond.prefixedText(choiceId, box.value) : box.value;
      var clamped = window.RT.clampMessage(fullText);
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
   * a moment opens its place in this shell (Step 19, GO BACK §10 —
   * never a placeholder); from a moment the visitor can share that
   * moment's deep link or respond about it; a shared moment link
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
    var detailHero = document.getElementById('today-detail-hero');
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
      if (detailTitle) { detailTitle.textContent = opened.title; }
      // The story's hero at the top of its moment, from the
      // catalogue (js/stories.js): the image, with an alt naming
      // the story place. A story with no hero shows nothing here —
      // the image stays hidden and carries no src, so no broken
      // image is ever rendered.
      if (detailHero && window.RTstories) {
        var hero = window.RTstories.heroFor(opened.deepLink.hotspot);
        var heroAlt = window.RTstories.heroAltFor(opened.deepLink.hotspot);
        if (hero) {
          detailHero.src = hero;
          detailHero.alt = heroAlt || opened.title;
          detailHero.hidden = false;
        } else {
          detailHero.removeAttribute('src');
          detailHero.alt = '';
          detailHero.hidden = true;
        }
      }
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

  /* The Surfaces screen (Stage 4, filed steps 20–27): Flex and Rich
   * Menu PREVIEWS plus a local webhook test, inside the shell.
   * Nothing here is sent, set, or deployed. Flex and Rich Menu taps
   * open their deep link in this shell only (a shape, or the Talk
   * back sheet). The ping button runs the webhook stub locally with
   * fake functions and one fixed fake event id per visit — the
   * second tap proves dedup (no second reply, no second record).
   * No network, no send function, no menu created or set. */
  function wireSurfaces() {
    var openBtn = document.getElementById('surfaces-open');
    var sheet = document.getElementById('surfaces-sheet');
    var closeBtn = document.getElementById('surfaces-close');
    if (!openBtn || !sheet) { return; }
    var surfaces = window.RTsurfaces || null;
    var flexOpen = document.getElementById('surfaces-flex-open');
    var flexTalk = document.getElementById('surfaces-flex-talk');
    var flexPing = document.getElementById('surfaces-flex-ping');
    var flexSendStatus = document.getElementById('surfaces-flex-send-status');
    var richA = document.getElementById('surfaces-rich-a');
    var richB = document.getElementById('surfaces-rich-b');
    var richTalk = document.getElementById('surfaces-rich-talk');
    var pingBtn = document.getElementById('surfaces-ping-test');
    var pingResult = document.getElementById('surfaces-ping-result');
    var pingRecord = document.getElementById('surfaces-ping-record');
    var talkBtn = document.getElementById('surfaces-talkback');
    var returnEl = document.getElementById('surfaces-return');
    var scopeEl = document.getElementById('surfaces-scope');
    // One stub store for this visit, so the second local ping with
    // the same event id is a true duplicate, not a fresh store.
    var pingStore = (window.RTwebhook && window.RTwebhook.createStore)
      ? window.RTwebhook.createStore() : null;

    function openTalkBack() {
      sheet.hidden = true;
      var talkSheet = document.getElementById('talkback-sheet');
      if (talkSheet) { talkSheet.hidden = false; }
    }
    function openShape(shapeId) {
      if (window.RT && window.RT.jumpToShape) { window.RT.jumpToShape(shapeId); }
      sheet.hidden = true;
      var gameStatus = document.getElementById('game-status');
      if (gameStatus && window.RT && window.RT.placeTitleFor) {
        gameStatus.textContent = 'Opened: ' + window.RT.placeTitleFor(shapeId) + '.';
      }
    }
    function openSheet() {
      sheet.hidden = false;
      // Step 27 line, refreshed on every open: last moment, else last
      // shape, else a clean start said honestly.
      if (returnEl && surfaces && window.RTfeed && window.RT) {
        var save = window.RT.getCurrentSave();
        returnEl.textContent = surfaces.step27Line(
          window.RTfeed.MOMENTS, save ? save.lastMoment : null, save ? save.lastShape : null);
      }
      // Step 24 scope line, from the one source (RTtalk.scopeNote).
      if (scopeEl && window.RTtalk && window.RTtalk.scopeNote) {
        scopeEl.textContent = window.RTtalk.scopeNote();
      }
    }

    openBtn.addEventListener('click', openSheet);
    if (closeBtn) {
      closeBtn.addEventListener('click', function () { sheet.hidden = true; });
    }
    if (flexOpen) {
      flexOpen.addEventListener('click', function () { openShape('shape-c'); });
    }
    if (flexTalk) {
      flexTalk.addEventListener('click', openTalkBack);
    }
    if (flexPing) {
      // Preview only: the ping is NOT sent. The tap only shows the
      // Step 21 status line — no send function, no network call.
      flexPing.addEventListener('click', function () {
        if (flexSendStatus && surfaces) { flexSendStatus.textContent = surfaces.STEP21_STATUS; }
      });
    }
    if (richA) {
      richA.addEventListener('click', function () { openShape('shape-a'); });
    }
    if (richB) {
      richB.addEventListener('click', function () { openShape('shape-b'); });
    }
    if (richTalk) {
      richTalk.addEventListener('click', openTalkBack);
    }
    if (talkBtn) {
      talkBtn.addEventListener('click', openTalkBack);
    }
    if (pingBtn) {
      pingBtn.addEventListener('click', function () {
        if (!surfaces || !window.RTwebhook || !pingStore) {
          if (pingResult) { pingResult.textContent = 'Local ping is not available in this build.'; }
          return;
        }
        var nowMs = Date.now();
        var ev = {
          id: 'local-ping-1', type: 'postback', data: 'poc5-test=ping',
          replyToken: 'local-tok-1', timestamp: nowMs - 1000, userId: 'Utest-local'
        };
        var out = surfaces.localPing(window.RTwebhook, pingStore, ev, { nowMs: nowMs, salt: 'local-test' });
        if (out.action === 'handled' && pingResult) {
          pingResult.textContent = 'Local reply: ' + out.replyText;
          if (pingRecord && out.record) {
            pingRecord.textContent = 'Stored record: ' + JSON.stringify(out.record) +
              ' — hashed user id present, raw user id absent.';
          }
        } else if (out.action === 'duplicate' && pingResult) {
          pingResult.textContent = 'No second reply — duplicate event id. No second record stored.';
        } else if (pingResult) {
          pingResult.textContent = 'Local ping did not reply: ' + out.action + '. Nothing was sent.';
        }
      });
    }
  }

  /* The Between-visits screen (gap-fill, 2026-12-03): what changed
   * since the last visit, what is next, and one gentle next step.
   * Pull only — it renders on every open, from the device save and
   * the story moments, and sends nothing. The next-step button opens
   * that moment's place in this shell (GO BACK §10 — never a
   * placeholder) and remembers it as the last moment; the Respond
   * button opens the Respond sheet. */
  function wireGaps() {
    var openBtn = document.getElementById('gaps-open');
    var sheet = document.getElementById('gaps-sheet');
    var closeBtn = document.getElementById('gaps-close');
    if (!openBtn || !sheet) { return; }
    var gaps = window.RTgaps || null;
    var welcomeEl = document.getElementById('gaps-welcome');
    var changedEl = document.getElementById('gaps-changed');
    var changedList = document.getElementById('gaps-changed-list');
    var nextEl = document.getElementById('gaps-next');
    var nextBtn = document.getElementById('gaps-next-step');
    var talkBtn = document.getElementById('gaps-talk');
    var currentStep = null;

    function followed() {
      return (window.RT && window.RT.loadFollows) ? window.RT.loadFollows() : [];
    }
    function render() {
      if (!gaps || !window.RTfeed || !window.RT) { return; }
      var save = window.RT.getCurrentSave();
      var summary = gaps.gapSummary({
        moments: window.RTfeed.MOMENTS,
        followed: followed(),
        lastMoment: save ? save.lastMoment : null,
        lastShape: save ? save.lastShape : null,
        lastVisit: gapPreviousVisit,
        today: window.RTfeed.todayISO()
      });
      if (welcomeEl) { welcomeEl.textContent = summary.welcomeLine; }
      if (changedEl) { changedEl.textContent = summary.changedLine; }
      if (changedList) {
        changedList.innerHTML = '';
        summary.newMoments.forEach(function (m) {
          var li = document.createElement('li');
          li.textContent = m.title + ' — ' + m.date;
          changedList.appendChild(li);
        });
      }
      if (nextEl) { nextEl.textContent = summary.nextLine; }
      currentStep = summary.nextStep;
      if (nextBtn) {
        if (currentStep) {
          nextBtn.textContent = currentStep.label;
          nextBtn.hidden = false;
        } else {
          nextBtn.hidden = true;
        }
      }
    }
    function openSheet() {
      sheet.hidden = false;
      render();
    }
    openBtn.addEventListener('click', openSheet);
    if (closeBtn) {
      closeBtn.addEventListener('click', function () { sheet.hidden = true; });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (!currentStep || !window.RT || !window.RT.jumpToShape) { return; }
        if (window.RT.setLastMoment) { window.RT.setLastMoment(currentStep.id); }
        window.RT.jumpToShape(currentStep.shape);
        sheet.hidden = true;
      });
    }
    if (talkBtn) {
      talkBtn.addEventListener('click', function () {
        sheet.hidden = true;
        var talkSheet = document.getElementById('talkback-sheet');
        if (talkSheet) { talkSheet.hidden = false; }
      });
    }
  }

  // Poster first, tap to explore. The poster hides only on the tap, and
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
      if (statusEl) { statusEl.textContent = 'Exploring — tap a place.'; }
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
  // kept, never shown — 2026-12-04: a probe line is a test line,
  // and no test line shows in the visitor view. The element stays
  // hidden, always.
  function wireMediaProbe() {
    var probeEl = document.getElementById('probe-status');
    if (!probeEl || !window.RT || !window.RT.probeMutedAutoplay) { return; }
    var vid = document.getElementById('probe-video');
    if (!vid) { return; }
    window.RT.probeMutedAutoplay(vid).then(function (r) {
      probeEl.textContent = 'Muted video probe (' + r.result + '): ' + r.detail;
      probeEl.hidden = true;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireSheets();
    wireTalkBack();
    wireLineActions();
    var todayFeed = wireTodayFeed();
    wireSurfaces();
    wireGaps();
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

      // Gap-fill (Between visits): stamp today's visit AFTER the
      // save key is set, and keep the previous visit date for the
      // gaps screen. The same calendar date stamps once.
      if (window.RT && window.RT.recordVisit && window.RTfeed && window.RTfeed.todayISO) {
        var visit = window.RT.recordVisit(window.RTfeed.todayISO());
        gapPreviousVisit = visit.previous;
      }

      // Return / resume: the device save is read before boot, so a
      // returning visitor is told what the test kept.
      var saved = window.RT.loadSave();
      var resumed = window.RT.resumeLine(saved);
      // First view, 2026-12-04: a plain open starts on the Chofu
      // sequence, screen 1, with the one first-view status line —
      // never the resumed place, never a different story than the
      // one on screen. A deep link (a shape, a moment, respond)
      // leaves the first view, so its destination shows second,
      // after Welcome, as before.
      var hasDeepLink = !!(deepLink.hotspot || deepLink.talkback);
      var momentIdBoot = (window.RTfeed && window.RTfeed.parseMomentParam)
        ? window.RTfeed.parseMomentParam(
          window.location.search,
          window.RTtalk ? window.RTtalk.getStateString() : null) : null;
      if (momentIdBoot) { hasDeepLink = true; }
      var firstView = !hasDeepLink;
      if (typeof document !== 'undefined' && document.body) {
        if (firstView) { document.body.classList.add('first-view'); }
        else { document.body.classList.remove('first-view'); }
      }
      var firstStatus = (window.RTfirst && window.RTfirst.firstStatusLine)
        ? window.RTfirst.firstStatusLine() : 'Chofu — from Kanto Mura, 1971, to today.';
      try {
        window.RT.startGame({
          parent: 'game',
          deepLink: deepLink,
          onShape: function (hit) {
            // One format only, everywhere a place opens:
            // "Opened: <title>." — the same line the feed detail
            // open uses, so no screen can say a different story
            // was opened. Not set in the first view: the game is
            // hidden there, and the first view has its own line.
            if (statusEl && !firstView) {
              var title = (window.RT.placeTitleFor) ? window.RT.placeTitleFor(hit) : null;
              statusEl.textContent = title
                ? 'Opened: ' + title + '.'
                : 'Opened: a place.';
            }
          }
        });
        if (statusEl) {
          statusEl.textContent = firstView ? firstStatus
            : (resumed || 'Test open. Tap “Tap to explore”, then tap a place.');
        }
        // ?talkback=1: open the Respond sheet on boot (GO BACK §5),
        // on the choices view, not straight into the composer.
        if (deepLink.talkback) {
          var talkSheet = document.getElementById('talkback-sheet');
          if (talkSheet) {
            talkSheet.hidden = false;
            if (window.RTrespond && window.RTrespond.showChoices) { window.RTrespond.showChoices(); }
          }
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
