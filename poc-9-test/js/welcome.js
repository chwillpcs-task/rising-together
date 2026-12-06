/* Rising Together POC-9 — Welcome screen: the fresh, friendly
 * Platform view, 2026-12-03. A "Welcome — TEST" screen inside the
 * shell, opened by a "Welcome" button in the Today strip. Four
 * short panels in plain adult language — for a visitor, for a shop
 * or merchant, for a vendor, for an investor or sponsor. Generic
 * test only: no real names, no real shops, no amounts, no claims.
 * Nothing here is a commitment, a partnership, or an offer — this
 * is a test view only.
 *
 * Where this comes from, in Carl's words (quoted, not generalised):
 * - Main chat directive, 2026-11-24: "Japan Centered LINE
 *   Experience, Commercial Opportunity, and Public Benefit" /
 *   "Potential commercial success and a meaningful contribution to
 *   the common good." / "Potential sponsors, commissioners, and
 *   other commercial customers." / "Study commercial models with
 *   evidence. Consider sponsorship, commissioned experiences,
 *   advertising where appropriate, paid content or services,
 *   licensing, and other relevant approaches." / "Do not presume
 *   sponsor willingness or fabricate income. Develop transparent,
 *   reproducible illustrative scenarios, clearly marked as
 *   scenarios" / "Check that no partnership, endorsement, sponsor
 *   commitment, current production capability, or public outcome
 *   has been invented." / "Treat me as the project sponsor and a
 *   sophisticated collaborator."
 * - Same directive: "Investigate possible services relevant to a
 *   U.S.-based organization and Japanese recipients or merchants,
 *   including: Visitor and merchant use cases. Cross-border
 *   funding."
 * - Side chat, 2026-11-26: "we cant forget that we are in LINE.
 *   LINE is a major part of what brings users and sponsors here so
 *   we must return to LINE legacy format often as a space filer
 *   and commercial vehicle"
 * - MEMORY.md, 2026-10-03: "We don't write grant proposals; we
 *   write the deal" — donations sought as investment, "the return
 *   is public good." L3C opens the door, never auto-qualifies.
 *   First step: diligence package + counsel review. The NBA money
 *   was GIVEN, not pledged — "they actually gave."
 * - MEMORY.md, 2026-10-09: "We should never introduce workers as
 *   trainees but trained Ai auditors." / "philanthropy-to-earned-
 *   revenue is where workforce programs go to die" — anchor buyers
 *   committed before training scales; earned revenue from day one,
 *   never phase two. / "We don't sell human eyes on a project,
 *   it's not the human it's the work" — price the work, not the
 *   hour; the young people are the work's authors, never the
 *   inventory.
 * - Side chat, 2026-11-29: "Talk to me about the possibilities
 *   from a user perspective, the innovations I see as dynamic and
 *   not just pushing my content to the user"
 * - Side chat, 2026-12-03 14:05: "We can follow recent trends but
 *   have a shot at being the trend setter"
 * - Vendor lesson, 2026-09-30: a vendor needs a different, smaller
 *   first ask than a merchant's, or none until a relationship
 *   exists. The merchant's small no-strings photo ask does not
 *   carry over to a vendor.
 * - Shop rule, standing: shop photo forgiveness, not permission —
 *   record source URL + credit, remove promptly if a shop objects.
 *   Merchants are personal, permission-based, credited, nothing
 *   extracted.
 *
 * What this screen does NOT do: no ask is made to any shop, vendor,
 * investor, or sponsor; no name is named; no amount is shown; no
 * commitment, partnership, or offer is claimed. Every panel ends
 * with one plain next step, all inside this test app — open the
 * shell, open Today, tap to explore, or respond. Nothing is sent
 * from this screen, and nothing leaves this test app.
 *
 * The TASK logo identifies this test: it sits at the top of the
 * Welcome screen and in the app header, replacing the old "?"
 * button. The logo file is img/task-logo.png (see LOGO_IMG).
 *
 * First card (Carl, 2026-12-03 18:17 CST, his words): "How about
 * the first card or window as a welcome instead of going directly
 * into 'play'" — the Welcome screen is the first card on load, not
 * the poster. One clear button, "Begin in Chofu", goes into the
 * Chofu sequence — four screens, visual first.
 *
 * First story, 2026-12-04 (Carl, his words): the first story has
 * always been set for Chofu, not a written story but a visual
 * transformation from Kanto Mura, not just one screen. Welcome
 * carries one line only, Carl's exact line, 2026-12-04 11:04 CST:
 * "Rising Together, brought to you by TASK. Together, Advocate,
 * Serve & Keep." All informational text lives behind the Help
 * button, in the Help sheet — not in Welcome, not on the first
 * screens. The four panels, the mascots, and the Respond / Share /
 * Return actions moved there, 2026-12-04; they are still in the
 * page and still wired from this module, behind Help.
 *
 * First card, unconditional (Carl, 2026-12-03 18:48 CST, his words:
 * "I don't see any welcome first" — Welcome showed once, at 6:41 PM,
 * then did not show on a later open). The cause, found in the code:
 * the 18:17 build opened Welcome first UNLESS a specific deep link
 * named a moment, a half-card, a mood, a sticker, or respond —
 * then that destination opened and Welcome stayed one tap away.
 * Worse, the destination sheets (half-card, mood, sticker) open
 * synchronously on DOMContentLoaded while Welcome waited for LIFF
 * init, and every sheet shares z-index 50, so a destination sheet
 * later in the page painted OVER Welcome: on a specific-link open
 * the visitor saw the destination first and never saw Welcome at
 * all. A plain open showed Welcome; a specific-link open did not.
 * The fix, agent-selected, Carl's words as the spec: Welcome is
 * ALWAYS first, on every load, every open, every return, no
 * exceptions, no specific-link bypass, no resume bypass. A specific
 * link still goes to its destination AFTER Welcome is closed or
 * Start exploring is tapped — Welcome first, destination second,
 * never destination first. The destinations are NOT removed and
 * return/resume is NOT removed; Welcome is put in front of them.
 * How: Welcome opens at once on DOMContentLoaded (it no longer
 * waits for LIFF init), opens again after LIFF init in case
 * anything hid it, opens again on pageshow so a cached or resumed
 * return shows it too, and sits above every other sheet
 * (z-index 60 in styles.css) so a destination sheet that opens at
 * boot waits underneath it and is revealed when Welcome closes.
 * parseFirstParams still parses a specific link — it now only names
 * the destination that opens second; it no longer gates Welcome.
 * shouldOpenWelcomeFirst always returns true. The two original
 * mascots greet on the Welcome screen, working labels only, naming
 * is Carl's call, no names, no dialogue.
 *
 * Node: require('./welcome.js'). Browser: window.RTwelcome.
 * Self-initialising on DOMContentLoaded; it does not touch app.js.
 */
'use strict';

/* Nothing is sent from this screen. Stated in the code, in the
 * sheet, and in the tests — the same sentence in all three places. */
var NO_SEND_NOTE = 'Nothing is sent from this screen — no push, no broadcast, no notification, no message. Everything here stays inside this test app.';
var COMMITMENT_LINE = 'Nothing here is a commitment, a partnership, or an offer — this is a test view only.';

/* The TASK logo file, identifying this test. The page shows it at
 * the top of the Welcome screen and in the app header. */
var LOGO_IMG = 'img/task-logo.png';

/* The four panels. Each has one body in plain language and one
 * next step, inside this test app only. The page carries the same
 * lines verbatim — one source only, this list. */
var PANELS = [
  {
    id: 'visitor',
    title: 'For a visitor',
    body: 'This is a test of a small app inside LINE. You visit five places — a snowy fence in Chofu in 1971, a lost ball in Chofu today, a tailor\u2019s shop and a caf\u00e9 on Dobuita Street in Yokosuka, and the high ground in Ishinomaki — meet one neighbour in each place, and tell us what you think.',
    nextLabel: 'Tap to explore',
    nextTarget: 'play'
  },
  {
    id: 'merchant',
    title: 'For a shop or merchant',
    body: 'A shop here would share one test photo, with credit, and only with the shop\u2019s say-so. If the shop asks, the photo comes down right away. No ask is made here, and no shop is named.',
    nextLabel: 'Open the shell',
    nextTarget: 'shell'
  },
  {
    id: 'vendor',
    title: 'For a vendor',
    body: 'A vendor gets a different first step than a shop — smaller, or none at all until we know each other. The shop\u2019s small ask does not carry over to a vendor. No ask is made here.',
    nextLabel: 'Open Today',
    nextTarget: 'today'
  },
  {
    id: 'investor',
    title: 'For an investor or sponsor',
    body: 'We don\u2019t write grant proposals; we write the deal. A gift here is an investment, and the return is public good. Being an L3C opens the door — it never qualifies a gift on its own. The first step, if there ever is one, is a diligence package and a review by counsel. No name is named, no amount is shown, and no commitment is claimed.',
    nextLabel: 'Respond',
    nextTarget: 'talk'
  }
];

var NEXT_TARGETS = ['play', 'shell', 'today', 'talk'];

/* The Welcome line, Carl's exact words, 2026-12-04 11:04 CST.
 * One source only, with js/first.js: this constant, and the page
 * carries it verbatim in the Welcome sheet. */
var FIRST_LINE = 'Rising Together, brought to you by TASK. Together, Advocate, Serve & Keep.';

/* The one clear first button on the Welcome screen: it closes
 * the Welcome screen and goes into the Chofu sequence — four
 * screens, visual first. On a deep-link open the shell is in
 * deeper mode, and the button reaches the poster's own
 * tap-to-explore button instead, as before. The page carries
 * this label verbatim — one source only, this constant. */
var PLAY_LABEL = 'Begin in Chofu';

/* First-card decision (pure, Node-testable). UNCONDITIONAL since
 * 2026-12-03 18:48 (Carl: "I don't see any welcome first"): Welcome
 * is ALWAYS first, on every load, every open, every return — a clean
 * load, a plain link, a shape link, AND a specific link naming a
 * moment, a half-card, a mood, a sticker, or respond, in the page
 * query or in liff.state. The specific destination still opens —
 * AFTER Welcome is closed or Start exploring is tapped — never
 * instead of Welcome. parseFirstParams still parses the link, so
 * the destination that opens second stays named; it no longer gates
 * Welcome. Never throws. */
function parseFirstParams(q) {
  var out = { names: false, specific: false };
  if (!q || typeof q !== 'string') { return out; }
  try {
    var s = q.charAt(0) === '?' ? q.slice(1) : q;
    var params = new URLSearchParams(s);
    var keys = ['episode', 'hotspot', 'talkback', 'moment', 'halfcard', 'mood', 'sticker'];
    for (var i = 0; i < keys.length; i++) {
      if (params.get(keys[i]) !== null) { out.names = true; }
    }
    if (params.get('moment')) { out.specific = true; }
    if (params.get('halfcard') === '1') { out.specific = true; }
    if (params.get('mood') === '1') { out.specific = true; }
    if (params.get('sticker') === '1') { out.specific = true; }
    var tb = params.get('talkback');
    if (tb === '1' || tb === 'true') { out.specific = true; }
  } catch (e) {
    return { names: false, specific: false };
  }
  return out;
}

function shouldOpenWelcomeFirst(search, liffState) {
  /* Unconditional: the arguments are kept so every earlier caller
   * still works, but no link — specific or not, page query or
   * liff.state — ever skips Welcome. Welcome first, destination
   * second, every time. */
  void search;
  void liffState;
  return true;
}

/* Pure, Node-testable gate, 2026-12-06 fix: Welcome may re-open
 * only when it has not been dismissed for this visit and the
 * championship opening is not running. The dismissed flag is
 * set by "Begin in Chofu" and by Close, on window and on the
 * body, so either module can set it and this one can read it.
 * doc may be a fake document; window may be absent (Node). */
function welcomeMayReopen(doc) {
  if (typeof window !== 'undefined' && window.RTwelcomeDismissed) { return false; }
  if (!doc || !doc.body) { return true; }
  if (doc.body.dataset && doc.body.dataset.welcomeDismissed === '1') { return false; }
  if (doc.body.classList && doc.body.classList.contains &&
    doc.body.classList.contains('champ-view')) { return false; }
  return true;
}

function panelById(id) {
  for (var i = 0; i < PANELS.length; i++) {
    if (PANELS[i].id === id) { return PANELS[i]; }
  }
  return null;
}

/* Browser wiring only: open/close the sheet, and the four next
 * steps, each inside this test app. No send, no outside link, no
 * outside step. Runs on DOMContentLoaded; in Node (no document)
 * it does nothing. */
function wireWelcome(doc) {
  if (!doc) { return false; }
  var openBtn = doc.getElementById('welcome-open');
  var sheet = doc.getElementById('welcome-sheet');
  var closeBtn = doc.getElementById('welcome-close');
  if (!openBtn || !sheet) { return false; }
  /* Dismissed flag, 2026-12-06 fix: once the visitor taps
   * "Begin in Chofu" or Close, Welcome stays closed for this
   * visit. The flag lives on window and on the body, so the
   * championship module can set it and this module can read it. */
  function markWelcomeDismissed() {
    if (typeof window !== 'undefined') { window.RTwelcomeDismissed = true; }
    if (doc.body && doc.body.dataset) { doc.body.dataset.welcomeDismissed = '1'; }
  }
  function clearWelcomeDismissed() {
    if (typeof window !== 'undefined') { window.RTwelcomeDismissed = false; }
    if (doc.body && doc.body.dataset) { doc.body.dataset.welcomeDismissed = ''; }
  }
  /* The championship opening is running when its controller
   * says so, or when the body is in the championship view. */
  function champRunning() {
    if (typeof window !== 'undefined' && window.RTchampView && window.RTchampView.isRunning) {
      try { if (window.RTchampView.isRunning()) { return true; } } catch (e) { /* fall through to the body class */ }
    }
    return !!(doc.body && doc.body.classList && doc.body.classList.contains('champ-view'));
  }
  /* Welcome may re-open only when it has not been dismissed
   * and the championship opening is not running. */
  function mayReopenWelcome() {
    if (!welcomeMayReopen(doc)) { return false; }
    return !champRunning();
  }
  /* An explicit tap on the Welcome button re-opens Welcome on
   * demand: that clears the dismissed flag set by Begin or
   * Close, so Welcome stays one tap away. */
  openBtn.addEventListener('click', function () { clearWelcomeDismissed(); sheet.hidden = false; });
  if (closeBtn) {
    closeBtn.addEventListener('click', function () { markWelcomeDismissed(); sheet.hidden = true; });
  }
  /* The four panels live behind Help now, in the Help sheet —
   * so the panel buttons are wired from the whole document,
   * not from the Welcome sheet. */
  function enterFirstView() {
    var firstView = (typeof window !== 'undefined') ? window.RTfirstView : null;
    if (firstView && firstView.enterFirstView) { firstView.enterFirstView(); return; }
    if (doc.body) { doc.body.classList.add('first-view'); }
  }
  function closeHelp() {
    var help = doc.getElementById('howto-sheet');
    if (help) { help.hidden = true; }
  }
  function goPlay() {
    /* First view (a plain open): Begin in Chofu enters the
     * Chofu sequence, screen 1. Deeper mode (a deep-link open):
     * the shell is not in first view, so reach the poster's own
     * tap-to-explore button instead, as before. */
    if (doc.body && doc.body.classList.contains('first-view')) {
      enterFirstView();
      return;
    }
    var poster = doc.getElementById('poster');
    var playBtn = doc.getElementById('poster-play');
    if (poster && playBtn && !poster.hidden) { playBtn.click(); }
  }
  var nextBtns = doc.querySelectorAll('[data-welcome-next]');
  for (var i = 0; i < nextBtns.length; i++) {
    nextBtns[i].addEventListener('click', function (ev) {
      var target = ev.target ? ev.target.getAttribute('data-welcome-next') : null;
      markWelcomeDismissed();
      sheet.hidden = true;
      closeHelp();
      if (target === 'play') {
        goPlay();
      } else if (target === 'today') {
        var todayBtn = doc.getElementById('today-open');
        if (todayBtn) { todayBtn.click(); }
      } else if (target === 'talk') {
        var talkSheet = doc.getElementById('talkback-sheet');
        if (talkSheet) { talkSheet.hidden = false; }
      }
      /* 'shell' needs nothing more: closing the sheets leaves the
       * visitor in the shell itself. */
    });
  }
  /* The one clear first button: "Begin in Chofu" closes Welcome
   * and goes into the Chofu sequence. Respond, Share, and Return to chat
   * reach the existing in-app actions: Respond opens the Talk
   * back sheet, Share and Return tap the bottom action bar's own
   * buttons, so this module sends nothing itself. */
  var startBtn = doc.getElementById('welcome-play');
  if (startBtn) {
    startBtn.addEventListener('click', function () {
      /* Begin dismisses Welcome for this visit. If the
       * championship module already opened — its listener runs
       * first — do not re-enter the four-screen sequence here:
       * that would put the old sequence back under the opening. */
      markWelcomeDismissed();
      sheet.hidden = true;
      if (champRunning()) { return; }
      goPlay();
    });
  }
  var welcomeTalk = doc.getElementById('welcome-talk');
  if (welcomeTalk) {
    welcomeTalk.addEventListener('click', function () {
      markWelcomeDismissed();
      sheet.hidden = true;
      closeHelp();
      var talkSheet = doc.getElementById('talkback-sheet');
      if (talkSheet) { talkSheet.hidden = false; }
    });
  }
  var welcomeShare = doc.getElementById('welcome-share');
  if (welcomeShare) {
    welcomeShare.addEventListener('click', function () {
      closeHelp();
      var barShare = doc.getElementById('share-btn');
      if (barShare) { barShare.click(); }
    });
  }
  var welcomeReturn = doc.getElementById('welcome-return');
  if (welcomeReturn) {
    welcomeReturn.addEventListener('click', function () {
      closeHelp();
      var barReturn = doc.getElementById('return-btn');
      if (barReturn) { barReturn.click(); }
    });
  }
  /* First card, unconditional: Welcome opens first on load, on
   * every open, on every return — no link, no resume, no LIFF
   * timing ever skips it. It opens AT ONCE here, on
   * DOMContentLoaded, instead of waiting for LIFF init (the wait
   * let the destination sheets, which open synchronously, paint
   * over it); it opens AGAIN after LIFF init, in case anything hid
   * it meanwhile; and it opens AGAIN on pageshow, so a cached or
   * resumed return shows it too. A specific destination that
   * opened at boot waits underneath Welcome (z-index 60) and is
   * revealed when Welcome closes — Welcome first, destination
   * second, never destination first. A failure here still leaves
   * Welcome one tap away on the Welcome button.
   *
   * 2026-12-06 fix, confirmed in a real browser: the "opens
   * AGAIN after LIFF init" and "opens AGAIN on pageshow" steps
   * were unconditional, so they re-showed Welcome AFTER the
   * visitor had tapped "Begin in Chofu" — LIFF init in a real
   * browser can resolve after the tap, and a pageshow can fire
   * on a return while the opening is playing. Both re-open
   * steps are now gated on mayReopenWelcome(): once Begin or
   * Close has dismissed Welcome, or the championship opening
   * is running, neither step re-shows it. Welcome first on load
   * is unchanged: the flag starts clear, so the first open
   * still shows Welcome, every time. */
  function openFirst() {
    try {
      var stateStr = (typeof window !== 'undefined' && window.RTtalk && window.RTtalk.getStateString)
        ? window.RTtalk.getStateString() : null;
      var search = (typeof window !== 'undefined' && window.location) ? window.location.search : '';
      if (shouldOpenWelcomeFirst(search, stateStr) && mayReopenWelcome()) { sheet.hidden = false; }
    } catch (e) { /* Welcome stays one tap away on the Welcome button. */ }
  }
  if (mayReopenWelcome()) { sheet.hidden = false; }
  if (typeof window !== 'undefined' && window.RTtalk && window.RTtalk.init) {
    try { window.RTtalk.init().then(openFirst); } catch (e) { openFirst(); }
  } else {
    openFirst();
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('pageshow', function () { if (mayReopenWelcome()) { sheet.hidden = false; } });
  }
  return true;
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('DOMContentLoaded', function () {
    wireWelcome(document);
  });
}

if (typeof window !== 'undefined') {
  window.RTwelcome = {
    PANELS: PANELS,
    LOGO_IMG: LOGO_IMG,
    NO_SEND_NOTE: NO_SEND_NOTE,
    COMMITMENT_LINE: COMMITMENT_LINE,
    NEXT_TARGETS: NEXT_TARGETS,
    PLAY_LABEL: PLAY_LABEL,
    FIRST_LINE: FIRST_LINE,
    parseFirstParams: parseFirstParams,
    shouldOpenWelcomeFirst: shouldOpenWelcomeFirst,
    welcomeMayReopen: welcomeMayReopen,
    panelById: panelById,
    wireWelcome: wireWelcome
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PANELS: PANELS,
    LOGO_IMG: LOGO_IMG,
    NO_SEND_NOTE: NO_SEND_NOTE,
    COMMITMENT_LINE: COMMITMENT_LINE,
    NEXT_TARGETS: NEXT_TARGETS,
    PLAY_LABEL: PLAY_LABEL,
    FIRST_LINE: FIRST_LINE,
    parseFirstParams: parseFirstParams,
    shouldOpenWelcomeFirst: shouldOpenWelcomeFirst,
    welcomeMayReopen: welcomeMayReopen,
    panelById: panelById,
    wireWelcome: wireWelcome
  };
}
