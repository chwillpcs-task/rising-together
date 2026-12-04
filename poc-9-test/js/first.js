/* Rising Together — first story: Chofu, a visual transformation
 * from Kanto Mura, in screens, 2026-12-04.
 *
 * Carl, 2026-12-04 11:28 CST, his words: "the first story has
 * always been set for Chofu, not a written story but a visual
 * transformation from Kanto Mura". Carl, 2026-12-04 11:31 CST,
 * his words: "not just one screen to tell that story of Chofu".
 *
 * So the first story is a sequence, not one screen and not a
 * written story: four screens, step by step, visual first, calm,
 * one visual, one moment, one thing to do per screen. The first
 * screen is Welcome, with Carl's exact line for the first user,
 * 2026-12-04 11:04 CST: "Rising Together, brought to you by
 * TASK. Together, Advocate, Serve & Keep." Then the Chofu
 * sequence begins. All informational text lives behind the Help
 * button — not on the first screen, not in Welcome, not in the
 * story view.
 *
 * The four screens, in order, use the two Chofu heroes already
 * in the build — no new art was made for this sequence:
 *   1. Kanto Mura, Chofu — 1971, wide — the fence image, whole.
 *   2. The fence, close — the same fence image, framed close on
 *      the fence where the trade happens.
 *   3. Chofu — today, wide — the field image, whole.
 *   4. The field, close — the same field image, framed close on
 *      the chalk lines and the ball.
 * A close framing is the same image seen closer, never a new
 * image claimed as new art, and never a missing file.
 *
 * Each screen has one thing to do: screens 1-3 have Continue,
 * screen 4 has Respond, and a quiet More stories link. No pills,
 * no shapes, no test lines, no "Opened:" mismatch: the one status
 * line for the whole first view is firstStatusLine(), "Chofu —
 * from Kanto Mura, 1971, to today." Nothing here is sent: no
 * push, no broadcast, no network, no LINE send or share call.
 * Respond only opens the Respond sheet; More stories only leaves
 * the first view for the deeper shell, where the other stories
 * live. Rin and the other stories stay in the build, hidden
 * until the visitor chooses to go deeper — never on the first
 * screens.
 *
 * Node: require('./first.js'). Browser: window.RTfirst.
 * Self-initialising on DOMContentLoaded; it does not touch
 * app.js, and app.js does not touch it.
 */
'use strict';

/* The Welcome line, Carl's exact words, 2026-12-04 11:04 CST.
 * One source only: this constant, and the page carries it
 * verbatim in the Welcome sheet. */
var FIRST_LINE = 'Rising Together, brought to you by TASK. Together, Advocate, Serve & Keep.';

/* The one status line for the first view — one source, one
 * format, so no screen can say a different story was opened. */
var FIRST_STATUS = 'Chofu — from Kanto Mura, 1971, to today.';

/* The Chofu sequence. Four screens, in order. Each screen: one
 * image, one caption, one framing. The two images are the Chofu
 * heroes already in the build: the fence image is Kanto Mura in
 * 1971, the field image is Chofu today. */
var SEQUENCE = [
  {
    id: 'chofu-1971',
    img: 'img/poc9-test-fence.webp',
    alt: 'Kanto Mura, Chofu — 1971, snow on the fence',
    caption: 'Kanto Mura, Chofu — 1971',
    frame: 'wide'
  },
  {
    id: 'chofu-fence',
    img: 'img/poc9-test-fence.webp',
    alt: 'The fence in Kanto Mura, Chofu — 1971, close',
    caption: 'The fence',
    frame: 'close'
  },
  {
    id: 'chofu-today',
    img: 'img/poc9-test-field.webp',
    alt: 'Chofu — today, the open field',
    caption: 'Chofu — today',
    frame: 'wide'
  },
  {
    id: 'chofu-field',
    img: 'img/poc9-test-field.webp',
    alt: 'The field in Chofu today, close — the chalk lines and the ball',
    caption: 'The field',
    frame: 'close'
  }
];

/* Pure, Node-testable. Never throws. */
function firstStatusLine() { return FIRST_STATUS; }
function sequenceIds() { return SEQUENCE.map(function (s) { return s.id; }); }
function screenCount() { return SEQUENCE.length; }
function screenAt(i) {
  var n = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
  if (n < 0) { n = 0; }
  if (n >= SEQUENCE.length) { n = SEQUENCE.length - 1; }
  return SEQUENCE[n];
}
function nextIndex(i) {
  var n = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
  if (n < 0) { return 0; }
  if (n >= SEQUENCE.length - 1) { return SEQUENCE.length - 1; }
  return n + 1;
}
function isLast(i) {
  var n = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
  return n >= SEQUENCE.length - 1;
}
function positionLabel(i) {
  var n = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
  if (n < 0) { n = 0; }
  if (n >= SEQUENCE.length) { n = SEQUENCE.length - 1; }
  return (n + 1) + ' / ' + SEQUENCE.length;
}
/* Close framings, per screen: where the one image is seen from,
 * as a CSS object-position, so the close screen looks at the
 * fence, or at the chalk lines and the ball. Wide is centred. */
function framePosition(screen) {
  if (!screen) { return '50% 50%'; }
  if (screen.id === 'chofu-fence') { return '68% 62%'; }
  if (screen.id === 'chofu-field') { return '72% 62%'; }
  return '50% 50%';
}

/* Browser wiring only: show one screen at a time, Continue to
 * the next, Respond on the last, More stories to leave the first
 * view for the deeper shell. Runs on DOMContentLoaded; in Node
 * (no document) it does nothing. */
function wireFirst(doc) {
  if (!doc) { return false; }
  var panel = doc.getElementById('first-view');
  var img = doc.getElementById('first-image');
  var caption = doc.getElementById('first-caption');
  var position = doc.getElementById('first-position');
  var nextBtn = doc.getElementById('first-next');
  var respondBtn = doc.getElementById('first-respond');
  var moreBtn = doc.getElementById('first-more');
  if (!panel || !img || !caption || !nextBtn) { return false; }
  var current = 0;

  function show(i) {
    current = (typeof i === 'number' && isFinite(i)) ? Math.floor(i) : 0;
    if (current < 0) { current = 0; }
    if (current >= SEQUENCE.length) { current = SEQUENCE.length - 1; }
    var s = SEQUENCE[current];
    img.src = s.img;
    img.alt = s.alt;
    img.setAttribute('data-frame', s.frame);
    img.style.objectPosition = framePosition(s);
    caption.textContent = s.caption;
    if (position) { position.textContent = positionLabel(current); }
    var last = isLast(current);
    nextBtn.hidden = last;
    if (respondBtn) { respondBtn.hidden = !last; }
    if (moreBtn) { moreBtn.hidden = !last; }
    return current;
  }

  function enterFirstView() {
    if (doc.body) { doc.body.classList.add('first-view'); }
    show(0);
    return true;
  }
  function leaveFirstView() {
    if (doc.body) { doc.body.classList.remove('first-view'); }
    return true;
  }

  nextBtn.addEventListener('click', function () { show(nextIndex(current)); });
  img.addEventListener('click', function () { show(nextIndex(current)); });
  if (respondBtn) {
    respondBtn.addEventListener('click', function () {
      var talkSheet = doc.getElementById('talkback-sheet');
      if (talkSheet) { talkSheet.hidden = false; }
    });
  }
  if (moreBtn) {
    moreBtn.addEventListener('click', function () { leaveFirstView(); });
  }
  show(0);
  return { show: show, enterFirstView: enterFirstView, leaveFirstView: leaveFirstView };
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('DOMContentLoaded', function () {
    var wired = wireFirst(document);
    if (typeof window !== 'undefined' && wired) { window.RTfirstView = wired; }
  });
}

if (typeof window !== 'undefined') {
  window.RTfirst = {
    FIRST_LINE: FIRST_LINE,
    FIRST_STATUS: FIRST_STATUS,
    SEQUENCE: SEQUENCE,
    firstStatusLine: firstStatusLine,
    sequenceIds: sequenceIds,
    screenCount: screenCount,
    screenAt: screenAt,
    nextIndex: nextIndex,
    isLast: isLast,
    positionLabel: positionLabel,
    framePosition: framePosition,
    wireFirst: wireFirst
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    FIRST_LINE: FIRST_LINE,
    FIRST_STATUS: FIRST_STATUS,
    SEQUENCE: SEQUENCE,
    firstStatusLine: firstStatusLine,
    sequenceIds: sequenceIds,
    screenCount: screenCount,
    screenAt: screenAt,
    nextIndex: nextIndex,
    isLast: isLast,
    positionLabel: positionLabel,
    framePosition: framePosition,
    wireFirst: wireFirst
  };
}
