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
 * shell, open Today, tap to play, or talk back. Nothing is sent
 * from this screen, and nothing leaves this test app.
 *
 * Node: require('./welcome.js'). Browser: window.RTwelcome.
 * Self-initialising on DOMContentLoaded; it does not touch app.js.
 */
'use strict';

/* Nothing is sent from this screen. Stated in the code, in the
 * sheet, and in the tests — the same sentence in all three places. */
var NO_SEND_NOTE = 'Nothing is sent from this screen — no push, no broadcast, no notification, no message. Everything here stays inside this test app.';
var COMMITMENT_LINE = 'Nothing here is a commitment, a partnership, or an offer — this is a test view only.';

/* The four panels. Each has one body in plain language and one
 * next step, inside this test app only. The page carries the same
 * lines verbatim — one source only, this list. */
var PANELS = [
  {
    id: 'visitor',
    title: 'For a visitor',
    body: 'This is a test of a small app inside LINE. You tap shapes, look at test moments, and tell us what you think.',
    nextLabel: 'Tap to play',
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
    nextLabel: 'Talk back',
    nextTarget: 'talk'
  }
];

var NEXT_TARGETS = ['play', 'shell', 'today', 'talk'];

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
  openBtn.addEventListener('click', function () { sheet.hidden = false; });
  if (closeBtn) {
    closeBtn.addEventListener('click', function () { sheet.hidden = true; });
  }
  var nextBtns = sheet.querySelectorAll('[data-welcome-next]');
  for (var i = 0; i < nextBtns.length; i++) {
    nextBtns[i].addEventListener('click', function (ev) {
      var target = ev.target ? ev.target.getAttribute('data-welcome-next') : null;
      sheet.hidden = true;
      if (target === 'play') {
        var poster = doc.getElementById('poster');
        var playBtn = doc.getElementById('poster-play');
        if (poster && playBtn && !poster.hidden) { playBtn.click(); }
      } else if (target === 'today') {
        var todayBtn = doc.getElementById('today-open');
        if (todayBtn) { todayBtn.click(); }
      } else if (target === 'talk') {
        var talkSheet = doc.getElementById('talkback-sheet');
        if (talkSheet) { talkSheet.hidden = false; }
      }
      /* 'shell' needs nothing more: closing the sheet leaves the
       * visitor in the shell itself. */
    });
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
    NO_SEND_NOTE: NO_SEND_NOTE,
    COMMITMENT_LINE: COMMITMENT_LINE,
    NEXT_TARGETS: NEXT_TARGETS,
    panelById: panelById,
    wireWelcome: wireWelcome
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PANELS: PANELS,
    NO_SEND_NOTE: NO_SEND_NOTE,
    COMMITMENT_LINE: COMMITMENT_LINE,
    NEXT_TARGETS: NEXT_TARGETS,
    panelById: panelById,
    wireWelcome: wireWelcome
  };
}
