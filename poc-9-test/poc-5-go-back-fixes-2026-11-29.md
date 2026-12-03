# Rising Together — POC-5/POC-6 GO BACK fixes, all together — 2026-11-29

- Date: 2026-11-29
- Scope: POC-5 clean shell copy ONLY (`v2/platform/poc-5-clean-shell/`) and
  POC-6 culture/tones copy ONLY (`v2/platform/poc-6-culture-tones/`).
  Live LIFF endpoint, live first scene (`v2/first-scene-2026-11-28/`),
  frozen `v2/app/`, and POC-4 were NOT touched.
- Source of the conflicts: `v2/platform/conflicts-all-together-2026-11-29.md`
  (§1–§11). Fixes were weighed all together, not one by one: the
  in-flight lock covers Send/Share/Return jointly; the save-key,
  deep-link, and namespace fixes share one migration path; the scope,
  Keep Memo, and share-claim fixes share one honesty rule (never
  report what LINE did not confirm).
- No publication, outreach, spend, or claim of consent, funding, or
  partnership. Nothing was sent, set, scheduled, or deployed.
- Gate F-0 has not passed. R-2l (device test in LINE's real WebView)
  has not run. Every verdict below is code + Node-test only until R-2l.

## Verdicts per conflict

| # | Conflict (from conflicts-all-together §) | Verdict | Evidence |
|---|---|---|---|
| 1a | Share vs Return: one shared status line | FIXED | Separate `#share-status` / `#return-status`; `#line-action-status` removed from page and wiring. Test §16. |
| 1b | No lock on Share/Return buttons; race | FIXED | One `inFlight` lock in `app.js` disables Share, Return, and Talk Send while any of Send/Share/Return is in flight. Test §16. |
| 1c | `close()` resolves "closed" without confirmation | FIXED | `close()` returns `reason: 'close-requested'`, message says LINE gives no confirmation and what to do if the window is still open. `reason: 'closed'` and "Returning to chat" as fact are gone. Test §16. |
| 1d | `share()` reports "Shared" on picker resolve | FIXED | `share()` returns `reason: 'picker-closed'`: "The share sheet closed. LINE does not say whether a message was sent." Test §16. |
| 1e | "Sharing is not available" only after the check | FIXED | The unavailable message is emitted only when `isApiAvailable('shareTargetPicker')` ran and returned false. When the check function is missing, `reason: 'check-unavailable'` says the check could not run and nothing was shared. Test §16. |
| 1f | `isInClient` reported "in LINE" in the Muse app, not LINE | STILL OPEN (partially fixed) | `getDetection()` now reports `isInClient`, OS, and context type transparently, and `init()` records all three. But NO SDK signal in this build distinguishes a Muse WebView from LINE's WebView, so the misreport cannot be fixed in code — it needs the R-2l run in real LINE. Recorded, not papered over. Test §16 asserts the signals exist. |
| 2a | `chat_message.write` scope dispute | FIXED (as open) | `SCOPE_STATUS = 'open — claimed neither way'`; shown in the Talk back sheet (`#talk-scope`, `scopeNote()`). No code claims enabled or disabled. Resolving it still needs a live read of the LINE Developers console (parent agent, live browser). Test §17. |
| 2b | Shipped "Sent to the team" vs Keep Memo trap | FIXED in code | "Sent to the team" removed everywhere. `send()` success is the Keep Memo defence, in code: "Sent to the chat you opened this from. If you opened this from Keep Memo or a forwarded link, the team did not receive it — please open it from your TASK chat and send it again." State line and sheet note carry the same wording. Test §17 + sweep §24. |
| 2c | Keep Memo entry-path defence | STILL OPEN (design only) | No code can detect Keep Memo. The wording half is in code (2b); the entry-path half (Flex/Rich Menu/QR lead into the TASK chat first) remains design only, as POC-3 §4.2 specified. |
| 2d | Talk back clamped, Share not; textarea 600 vs counter 500 | FIXED | `RT.clampShareText()` clamps share text to 500 keeping the deep-link URL whole; `share()` calls it. Textarea `maxlength="600"` → `"500"`. Test §17. |
| 3a | Save-key race, no migration | FIXED | `setSaveUser()` migrates progress from the old key (`migrateSave()`; newer save kept, never overwritten) and reloads the current save. Boot order in `app.js`: init → profile (sets key) → friendship → loadSave → startGame. Test §18 + §19. |
| 3b | Deep-link merge across two sources | FIXED | `parseDeepLink()` is single-source: page query wins wholly, else `liff.state` wholly, never a merge. Mixed episode 1/shape-a + episode 2/shape-b yields episode 1 + shape-a. Test §12 + §18. |
| 3c | Save only in the district | FIXED in this copy | POC-5 has one scene (TestScene); the save is written on every tap, on poster play, AND on leave (`pagehide` / `visibilitychange` → `RT.saveNow()` in `app.js`). `saveNow()`/`getCurrentSave()` keep the in-memory save current. Test §12/§18. (The live first scene's district-only save is untouched — out of scope.) |
| 3d | No save-on-leave in the live build | FIXED in POC copy | `pagehide` + `visibilitychange` handlers wired in `app.js`; asserted in test §12. |
| 3e | Three localStorage namespaces | FIXED (unified, with migration) | ONE namespace: `rising-together:v2` (+ `:<userId>`), one versioned document `{ version: 1, poc5, follows, poc2 }`. `migrateLegacyStores()` imports the three legacy keys (`rising-together:poc5-test`, `poc1-discovery-voom:follows`, `rising-together:poc2-limits`) and removes them. Follows live in the same document. Test §18. Note: POC-1/POC-2 code itself was not edited (out of scope); their writes are migrated in on read by this build. |
| 4a | `getProfile` / `getFriendship` in parallel, no order | FIXED | Sequential chain: profile → friendship → boot. Asserted by code-order test §19. |
| 4b | Non-friend dead end (no path to TASK chat) | FIXED | Non-friend line offers the real path: tap "Return to chat" to go back to the TASK chat, then add the account there. No fake add-friend button. Test §12. |
| 4c | Profile failure leaves save silently generic | FIXED | On profile failure inside LINE, `markSaveUnkeyed()` marks the save `owner: 'device-shared'` and `#save-owner-note` says so in plain words. Test §12 + §18. |
| 5a | "Talk back" has three landings, no `?talkback=1` | FIXED | `?talkback=1` parsed (`parseQuery`/`parseDeepLink`), opens the Talk back sheet on boot (`app.js`). Flex footer and Rich Menu tile 3 both point at `buildDeepLink(1, null, true)`. Test §13/§14/§18. |
| 5b | Two deep-link sources (Flex vs Rich Menu vs share) | FIXED | `RTtalk.buildDeepLink()` is the one deep-link source; every URI in Flex, Rich Menu, and share equals a `buildDeepLink()` output (asserted in tests §13–14). |
| 5c | Share drops the place (district/interlude → '') | FIXED | `RT.getCurrentHotspot()` returns the last tapped deep-linkable shape, else the arrival hotspot (`setArrivalHotspot`), so a share preserves the place. The shared line is the current piece's line (`shareLineFor`), never a random interlude. Test §19. |
| 5d | Rich Menu image missing (2500×1686) | FIXED (image exists; menu not set) | `rich-menu-poc5-test.png` produced: 2500×1686, three labelled panels, geometry matches the JSON exactly; spec in `rich-menu-poc5-test-image-spec.md`. The menu is still NOT created/uploaded/set/aliased — that needs a device test and Carl's go. Test §14 reads the PNG dimensions. |
| 6a | Reply-first has no broadcast counterpart; replyToken ~60 s single-use | FIXED (stub + design) | `js/webhook-stub.js`: reply-first then store-after, single-use ~60 s token (reuse/expired → no reply), no auto-reply on unrecognised text, broadcast planned separately (no replyToken, cost = recipients × message objects, one/month cap). Node tests §22. STUB ONLY — not deployed, no network. |
| 6b | Narrowcast needs P-17 instrumentation | FIXED (stub) | P-17 stub in `webhook-stub.js`: `recordEvent()` (hashed user id only) + `audienceFor()`; an empty event log builds an empty audience. No real events, no audience, no narrowcast. Test §22. |
| 6c | Deduplication store design | FIXED (design + stub) | In-memory store keyed by event id and replyToken; `X-Line-Retry-Key` on every outbound send; duplicate/redelivery never re-replies or re-stores. A deployed webhook needs a persistent store with the same keys. Test §22. |
| 6d | Live webhook code: read it, verify the signature check | STILL OPEN — UNVERIFIED | No webhook source file exists in this workspace; the live code lives on PythonAnywhere (`https://TASKL3C.pythonanywhere.com/webhook`) and was NOT read in this task. The draft pseudocode in `teams/two-way-communication.md` §3.2 (`verify_signature`, HMAC-SHA256, constant-time compare) is the design the stub matches. Before any deployment the live code must be read and matched, never pasted over blind. The stub's `verifySignature()` is tested (§22) against its own HMAC implementation only. |
| 7a | Live build boots fixed 390×844 FIT+autoCenter | FIXED in POC copy | POC-5 already boots RESIZE from the container; re-asserted (no FIT, no autoCenter, no fixed canvas width). Test §7. Live build untouched. |
| 7b | POC-4 world stays 390 wide, no camera zoom | FIXED | `layoutScene()`: camera `setZoom(zoomFor(viewportWidth))`, bounds `0,0,390,640`, centred; resize re-lays out. `zoomFor(780) = 2`. Test §20. |
| 7c | Double canvas sizing (RESIZE + CSS 100%) | FIXED | `#game canvas { width: 100%; height: 100%; }` removed; CSS keeps `display: block` only. Phaser RESIZE sizes the canvas. Test §7. |
| 7d | `VIEW_H = 844` layout for Locker/Tunnel | FIXED in POC copy | No `VIEW_H` in the engine. Bottom label Y comes from the live viewport height and zoom: `labelYFor(h, z) = (h − 30) / z` (label is scroll-factor 0, screen-fixed). Test §20. |
| 8 | Scope dispute / minimisation consequence | STILL OPEN | Scope named open (2a). The minimisation consequence (enabling the scope disables browser minimisation) is mitigated in this copy by save-on-leave + deep-link restore, but the consequence itself can only be verified in real LINE (test-script step 11, not run). |
| 9a | Muted-autoplay probe has no src, cannot prove its claim | FIXED (probe with real src) | `vendor/silent-1s.mp4`: real 1-second silent MP4 (2,220 bytes, ftyp box), wired as `#probe-video`, probed once on boot by `RT.probeMutedAutoplay()`. A src-less video returns `no-src` (inconclusive), never `pass`. Test §21 asserts the MP4 magic bytes and all four outcomes. |
| 9b | Sound-on-tap vs silent-first | UNCHANGED, by design | Silent until tap; tap tone only inside the tap handler. No music, no sound files. (Standing rule: silent until Carl approves music.) |
| 9c | How-to button 28px vs 44px floor; no reduced-motion rule | FIXED | `#howto-btn` is 44×44 px (min 44). `@media (prefers-reduced-motion: reduce)` disables animation/transition in CSS; `RT.prefersReducedMotion()` exported for code; POC-6 render spec now declares reduced motion. Tests §21 + POC-6 D1. |
| 10a | Feed `openMoment` placeholder | FIXED | `js/feed.js`: `openMoment()` returns a deep link into this shell (`{ episode: 1, hotspot }`), never a placeholder; the Today strip in the shell opens the shape (`RT.jumpToShape`). Test §23. |
| 10b | Daily-feed return gate vs one-broadcast-per-month cap | FIXED (stated + coded) | Daily pull gate (`momentAvailable`, date-gated moments) and monthly push cap (`broadcastAllowed`, one per calendar month) are separate functions with separate tests. Test §23. |
| 10c | Shared interlude may not be the seen interlude | FIXED | Share carries the current piece's line (`shareLineFor(currentHotspot)`), not a random interlude picked at tap time. Test §19. |
| 10d | POC-1/POC-2 load no LIFF SDK; their passes say nothing about LIFF | STILL OPEN (documented) | POC-1/POC-2 code was not edited (out of scope). Their Node passes remain non-LIFF evidence. POC-5 asserts the vendored SDK loads (§4) and the feed/webhook code in this copy is LIFF-adjacent by design. A POC-1/POC-2 re-run with the SDK is still open. |

## Test counts (re-run 2026-11-29, Node, static + pure logic only)

| Suite | Result |
|---|---|
| POC-5 `test/test.js` | **53 passed, 0 failed** (was 27; +26 GO BACK tests) |
| POC-6 `test/test.js` | **42 passed, 0 failed** (unchanged count; D1 extended for reduced motion) |
| POC-1 `test/feed.test.js` | 8 passed, 0 failed (untouched, re-run) |
| POC-2 node harness | all 6 groups passed (untouched, re-run) |
| First scene `test/test.js` | 60 passed, 0 failed (untouched, re-run) |
| `node --check` | all POC-5 JS (engine, liff, app, feed, webhook-stub, test) + both vendors pass |

## Hosted TEST build audit (static only — no browser available to this agent)

- Served POC-5 locally (`python3 -m http.server`): all 11 referenced
  assets return HTTP 200 (index, styles, 2 vendors, silent-1s.mp4,
  5 JS files, Rich Menu PNG). No missing assets, no missing element ids.
- No console-error check, no phone-width overflow check, and no text
  overlap check could run: no headless browser exists on this machine.
  Static review: `overflow: hidden` on the shell; only fixed px widths
  are the 44 px How-to button and a 340 px max-width poster line; two
  absolutely positioned elements (game status, poster) do not overlap
  the action bar or sheets. A live-browser audit in LINE's real WebView
  is STILL OPEN — it is the R-2l run, Carl's alone.

## Files changed (POC-5 copy only)

- `js/engine.js` — one namespace + migration, save-key migration,
  camera zoom, live-height label, share clamp + per-piece lines,
  `saveNow`, `jumpToShape`, autoplay probe, reduced motion.
- `js/liff.js` — scope named open, Keep Memo wording in code, honest
  share/close results, single-source deep links, `?talkback=1`,
  `buildDeepLink`, transparent detection.
- `js/app.js` — separate status lines, in-flight lock, sequential
  identity before boot, save-on-leave, `?talkback=1` sheet, media probe.
- `js/feed.js` (new) — feed in the shell, daily gate, monthly cap.
- `js/webhook-stub.js` (new) — reply-first/store-after, dedup, P-17 stub.
- `index.html` — separate status lines, maxlength 500, Today strip,
  probe video, scope note, save-owner note.
- `styles.css` — 44 px How-to button, no double canvas sizing,
  reduced-motion rule, Today/probe styles.
- `flex-poc5-test.json` — Talk back (`?talkback=1`) footer button added.
- `rich-menu-poc5-test.json` — tile 3 is Talk back (`?talkback=1`).
- `rich-menu-poc5-test.png` (new) + `rich-menu-poc5-test-image-spec.md` (new).
- `vendor/silent-1s.mp4` (new) — real 1 s silent probe video.
- `test/test.js` — 27 → 53 tests.
- `README.md` — updated (files, counts, new modules).
- POC-6: `data/render-spec.json` gains `reducedMotion`;
  `js/culture-tones.js` validates it; D1 test extended.

## What is NOT proved

- No browser run, no phone run, no LINE run. Static + pure-logic
  Node tests only. Nothing here has run in LINE's real WebView.
- `chat_message.write` scope: OPEN, claimed neither way.
- Live webhook signature check: UNVERIFIED (not read).
- `isInClient` Muse-vs-LINE distinction: STILL OPEN, pending R-2l.
- Keep Memo entry-path defence: design only.
- Gate F-0 not passed. No scene work is unblocked by this record.
