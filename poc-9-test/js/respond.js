/* Rising Together POC-9 — Respond choices, 2026-12-03.
 * Carl, 2026-12-03 23:25 CST, his words, ideas only, not a final
 * spec: "What does respond open up to? Your Tell, Your Question,
 * Your Town / Meet: New Friends or / Invite- networking, meet up,
 * event"
 *
 * Respond now opens to ten choices, in plain adult language, in
 * poc-9-test/ only. Each choice opens the SAME Respond composer
 * (up to 500 characters, tick "I choose to send this message to
 * the team", tap Send). The message goes to the chat the visitor
 * opened this from, only when they tick and tap Send. Nothing is
 * sent silently, and nothing is sent from outside LINE.
 *
 * The first five are Carl's own list. The second five are the
 * elevated adds, already told to Carl: Your Voice, Your Place,
 * Shared Walk, Host a Gathering, Respond back.
 *
 * No real meet up, event, or networking is booked here, no real
 * friend is matched, and no real invite is sent — these are test
 * choices only, in this test app. No outside step, no outside
 * claim. The sent message is the visitor's own words, prefixed
 * with the choice title so the team knows which choice it came
 * from ("Your Tell: ..."); the prefix counts inside the same
 * 500-character clamp (RT.clampMessage in app.js).
 *
 * "Respond" is the label everywhere — the old label and the
 * involvement label are both gone, not used anywhere. Share, Return to chat, and Start
 * exploring — TEST are unchanged. Shenmue warmth only — the one
 * decided palette. No photographs, no likeness, no real names, no real
 * shops, no amounts, no claims, no push, no send from this
 * screen itself.
 *
 * Self-contained, following the js/welcome.js pattern: no app.js
 * edit is needed for the choices view itself — this file wires
 * the choice buttons, the back button, and resets the sheet to
 * the choices view whenever any Respond button is tapped
 * (delegated click listener). app.js only reads the current
 * choice at send time (RTrespond.currentChoice / prefixedText)
 * and resets to the choices view on the ?talkback=1 boot open.
 */
(function (root) {
  'use strict';

  // The ten choices, in the order they appear on screen. Each one
  // carries a full plain sentence saying what it is for — never a
  // placeholder label alone. Group "respond" is the three Tell /
  // Question / Town choices; group "meet" is the two Meet choices;
  // group "more" is the five elevated adds.
  var RESPOND_CHOICES = [
    {
      id: 'tell',
      group: 'respond',
      title: 'Your Tell',
      sentence: 'Tell your story here — what you saw, and what it meant to you.',
      placeholder: 'What did you see, and what did it mean to you?'
    },
    {
      id: 'question',
      group: 'respond',
      title: 'Your Question',
      sentence: 'Ask a question here — about the place, the story, or the art.',
      placeholder: 'What would you like to ask — about the place, the story, or the art?'
    },
    {
      id: 'town',
      group: 'respond',
      title: 'Your Town',
      sentence: 'Tell about your town here — your place, your community, and what makes it yours.',
      placeholder: 'Tell about your town — your place, your community, and what makes it yours.'
    },
    {
      id: 'friends',
      group: 'meet',
      title: 'New Friends',
      sentence: 'Meet new friends here — say hello to people who like the same places and stories. This is a test choice only — no real friend is matched, and no message goes to anyone but the team.',
      placeholder: 'Say hello — what places and stories do you like?'
    },
    {
      id: 'invite',
      group: 'meet',
      title: 'Invite',
      sentence: 'Invite someone here — networking, a meet up, or an event. Tell the team what you have in mind. This is a test choice only — no real meet up or event is booked, and no real invite is sent.',
      placeholder: 'What meet up or event do you have in mind?'
    },
    {
      id: 'voice',
      group: 'more',
      title: 'Your Voice',
      sentence: 'Say it in your own words here — the team answers back, and your Tell becomes a conversation.',
      placeholder: 'Say it in your own words — the team answers back.'
    },
    {
      id: 'place',
      group: 'more',
      title: 'Your Place',
      sentence: 'Pin a place in your town here — that place becomes a story other people can visit, in LINE. This is a test choice only — no real place is pinned outside this test app.',
      placeholder: 'What place in your town should become a story?'
    },
    {
      id: 'walk',
      group: 'more',
      title: 'Shared Walk',
      sentence: 'Meet to walk a place together here — in real life, with the story as your guide. This is a test choice only — no real walk is arranged, and no one is matched.',
      placeholder: 'What place would you walk together, and when?'
    },
    {
      id: 'host',
      group: 'more',
      title: 'Host a Gathering',
      sentence: 'Host a gathering here — in your town, in your place. The app helps you invite, helps people find it, and helps them respond. This is a test choice only — no real gathering is booked, and no real invite is sent.',
      placeholder: 'What gathering would you host, and where?'
    },
    {
      id: 'respondback',
      group: 'more',
      title: 'Respond back',
      sentence: 'Ask the team to respond back here — when you Tell, Ask, or Show Your Town, the team responds back to you, in LINE, so you know you were heard, and the story continues.',
      placeholder: 'What would you like the team to respond back about?'
    }
  ];

  // The plain label shown above the composer for one choice: the
  // title, then the full sentence saying what it is for.
  function choiceLabel(id) {
    var c = choiceById(id);
    if (!c) { return ''; }
    return c.title + ' — ' + c.sentence;
  }

  // The choice for one id, or null for anything else. Never throws.
  function choiceById(id) {
    if (!id || typeof id !== 'string') { return null; }
    for (var i = 0; i < RESPOND_CHOICES.length; i++) {
      if (RESPOND_CHOICES[i].id === id) { return RESPOND_CHOICES[i]; }
    }
    return null;
  }

  // The message as sent: the visitor's own words, prefixed with the
  // choice title so the team knows which choice it came from. The
  // caller clamps the result to 500 characters (RT.clampMessage);
  // this function only composes, never sends. Never throws.
  function prefixedText(id, text) {
    var c = choiceById(id);
    var body = (text && typeof text === 'string') ? text.trim() : '';
    if (!c) { return body; }
    return c.title + ': ' + body;
  }

  // The choice currently open in the composer, or null when the
  // choices view is showing. The send handler in app.js reads this.
  var currentId = null;
  function currentChoice() { return currentId; }

  function showChoices() {
    currentId = null;
    var choices = document.getElementById('talk-choices');
    var composer = document.getElementById('talk-composer');
    if (choices) { choices.hidden = false; }
    if (composer) { composer.hidden = true; }
  }

  function showComposer(id) {
    var c = choiceById(id);
    if (!c) { return; }
    currentId = c.id;
    var choices = document.getElementById('talk-choices');
    var composer = document.getElementById('talk-composer');
    var label = document.getElementById('talk-choice-label');
    var box = document.getElementById('talk-text');
    if (choices) { choices.hidden = true; }
    if (composer) { composer.hidden = false; }
    if (label) { label.textContent = choiceLabel(c.id); }
    if (box) { box.placeholder = c.placeholder; }
  }

  // Any tap that opens the Respond sheet resets it to the choices
  // view first: the bottom action bar, every sheet's Respond
  // button, and the Welcome panel's Respond step. The sheet's own
  // buttons (choice, back, close) are wired directly below and
  // are not matched by this selector, so they are not reset.
  function isRespondOpener(el) {
    if (!el || !el.closest) { return false; }
    var hit = el.closest('#talkback-btn, #surfaces-talkback, [id$="-talk"], [data-welcome-next="talk"]');
    if (!hit) { return false; }
    // Buttons inside the Respond sheet itself open nothing.
    if (hit.closest && hit.closest('#talkback-sheet')) { return false; }
    return true;
  }

  function wire() {
    var sheet = document.getElementById('talkback-sheet');
    if (!sheet) { return; }
    var choiceBtns = sheet.querySelectorAll('[data-respond-choice]');
    for (var i = 0; i < choiceBtns.length; i++) {
      choiceBtns[i].addEventListener('click', function (ev) {
        var t = ev.currentTarget || ev.target;
        var id = t.getAttribute ? t.getAttribute('data-respond-choice') : null;
        showComposer(id);
      });
    }
    var backBtn = document.getElementById('talk-back-to-choices');
    if (backBtn) {
      backBtn.addEventListener('click', function () { showChoices(); });
    }
    document.addEventListener('click', function (ev) {
      if (isRespondOpener(ev.target)) { showChoices(); }
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', wire);
    } else {
      wire();
    }
  }

  var api = {
    RESPOND_CHOICES: RESPOND_CHOICES,
    choiceById: choiceById,
    choiceLabel: choiceLabel,
    prefixedText: prefixedText,
    currentChoice: currentChoice,
    showChoices: showChoices,
    showComposer: showComposer
  };
  root.RTrespond = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
