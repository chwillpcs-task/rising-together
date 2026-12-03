# Rising Together POC-9 — Anime / Modern-Gaming TEST Shell

**TEST build — tools only, internal review only, not publication, not a design example.**
Built 2026-12-03. Storytime, fun time in LINE: unverified stories, spinoffs, fun, exciting, meaningful. Nothing here is sorted as real-life research unless we later have questions. No research claims in this build.

## What it is

The POC-5 clean shell (five generic painted test shapes A–E in a full-viewport LINE shell, poster first, tap to play, Share / Talk back / Return to chat) with **one added layer only**: anime / modern-gaming TEST art, used as poster/background layers. The five generic shapes are unchanged and still tappable — tap hit-testing is coordinate-based, so the art can never block a tap.

## What changed vs POC-5

- `img/` (new): 16 WebP images (see list below).
- `js/engine.js`: poster constants (`POSTER_ALLEY`, `SCENE_POSTER`, `POSTER_SCRIM_ALPHA`, `TEST_FIGURES`), a pure cover-scale helper (`posterScaleFor`), and a TestScene `preload` + background draw: the main-on-street art is drawn behind the shapes under a 0.35 translucent scrim, guarded by `textures.exists` so a failed load still boots the shapes on LINE green. No POC-5 logic changed.
- `index.html`: poster text now says "over anime TEST art"; a test-figures strip (7 figures, unnamed, tone labels only) added inside the How-to sheet. All POC-5 element IDs kept.
- `styles.css`: poster background is the alley art (cover, centred, dark inset overlay for legible text, LINE green fallback); figures-strip styles (horizontal scroll row, full width, no centred column).
- `test/test.js`: all 53 POC-5 tests kept, none weakened; 5 new POC-9 tests added (section 25).
- `TOOLS.md` and `poc-5-go-back-fixes-2026-11-29.md` copied unchanged as records. Flex (`flex-poc5-test.json`) and Rich Menu (`rich-menu-poc5-test.json` + image) copied unchanged from POC-5.
- Everything else (`js/liff.js`, `js/app.js`, `js/feed.js`, `js/webhook-stub.js`, `vendor/`) is byte-identical to POC-5.

## What did NOT change

Live LIFF endpoint files, frozen `v2/app/`, POC-4, the first scene, the POC-5 clean shell folder, and the POC-9 anime-gaming folder were **not touched** — this build only copies from them. No scene content was added: no place, no person, no name, no locker, no tunnel, no field, no job, no mission, no district. No Sega/GTA art, characters, music, or trademarks copied — inspiration only.

## Images (`img/`)

| File | What it is | Use in this build |
|---|---|---|
| `poc9-test-poster-alley.webp` (1920×1280) | POC-9 original: narrow alley at night, signs らーめん / カラオケ / 居酒屋 / あかりマート | HTML poster background |
| `poc9-test-main-on-street.webp` (1920×1280) | POC-9 original: test figure mid-jump wave on the street, same signs | TestScene background, behind the shapes; also in the figures strip |
| `poc9-test-character-streetwear.webp` (1120×2240) | POC-9 original: test figure, streetwear, cap シブヤ | Figures strip |
| `poc9-test-emotion-strip.webp` (2736×912) | POC-9 original: five faces of the same test figure | Figures strip |
| `poc9-test-figure-mst01.webp` (1600×1600) | New 2026-12-03: young Japanese woman, very fair skin, MST-01 | Figures strip |
| `poc9-test-figure-mst02-jp-young-man.webp` (1600×1600) | New 2026-12-03: young Japanese man, very fair skin, MST-02 | Figures strip |
| `poc9-test-figure-mst03.webp` (1600×1600) | New 2026-12-03: young Japanese man, light skin, MST-03 | Figures strip |
| `poc9-test-figure-mst04-jp-young-woman.webp` (1600×1600) | New 2026-12-03: young Japanese woman, light-medium skin, MST-04 | Figures strip |
| `poc9-test-figure-mst05.webp` (1600×1600) | New 2026-12-03: young person of mixed Japanese and other heritage, medium skin, MST-05 | Figures strip |
| `poc9-test-figure-mst06.webp` (1600×1600) | New 2026-12-03: young person of other heritage, medium-deep skin, MST-06 | Figures strip |
| `poc9-test-figure-mst07-mixed.webp` (1600×1600) | New 2026-12-03: young person of mixed Japanese and other heritage, medium-tan skin, MST-07 | Figures strip |
| `poc9-test-figure-mst08.webp` (1600×1600) | New 2026-12-03: young person of mixed Japanese and other heritage, deep skin, MST-08 | Figures strip |
| `poc9-test-figure-mst09.webp` (1600×1600) | New 2026-12-03: young person of African heritage, very deep skin, MST-09 | Figures strip |
| `poc9-test-figure-mst10.webp` (1120×2240) | New 2026-12-03, REGENERATED 2026-12-03: young person of African heritage, deep dark skin, MST-10 | Figures strip |
| `poc9-test-path2-character.webp` (1120×2240) | New 2026-12-03, Phase 2: Path 2 character, young Japanese man, light skin, MST-03 approx., waving in a narrow street at night, signs らーめん / 居酒屋 | Figures strip |
| `poc9-test-path2-emotion-strip.webp` (2480×992) | New 2026-12-03, Phase 2: Path 2 emotion strip, five faces of the same Path 2 figure — happy, curious, determined, welcoming, listening | Figures strip |

All 16 are anime / modern-gaming style: cel-shaded, thick outlines, hard shadows, Shinkai light, Persona 5 energy. No photographs, no likeness, no real people. No figure is a named character.

## MST-10 regeneration (2026-12-03)

The first MST-10 figure was REJECTED before any deploy: it had prominent diagonal golden sun-ray / light beams from the upper-right corner — rising-sun / imperial-flag imagery. Per Carl's standing rule (2026-12-03, his words): "no, you cant do that! its obscene. we still only use TASK. That Japanese imperial flag is dangerous" — TASK logo only, text/logo only, never a rising sun, never imperial-flag rays, never that imagery in any logo, art, or scene. The file was regenerated once (try 1, clean) with an explicit negative prompt: no sun, no sun disc, no sun rays, no light beams, no radial fan, no golden beams, no sunrise, no sunset glow behind the figure, no flag imagery; flat uniform warm orange-brown background, soft rim light on the figure only. The new image was visually inspected by the agent: flat uniform background, no sun, no disc, no rays, no beams, no radial fan, no glow behind the figure. The other 7 images were checked clean and were not regenerated. File replaced in place; sha256 `10f04b731776df3a5b997a962f3cf43ebaa157956508f56dc677029409b3ca95`.

## Visual check (every image, read 2026-12-03)

- Main signs correct in the three street images: らーめん, カラオケ, 居酒屋, あかりマート. Cap reads シブヤ.
- New figures: no text at all in any of the ten tone figures, so no garbled kanji is possible there. No overlapping text anywhere. No POC-4 defect strings rendered.
- Honest defects, stated plainly: small background posters and shop signs in the alley images are blurred or unreadable — not claimed as correct Japanese; do not crop or use those small signs as text. Emotion strip: cap orientation and hair vary slightly between the five portraits; faces are distinct and readable, but the strip is not yet a single rigged character. The ten tone figures are single busts on plain warm backgrounds, not a matched set with the originals.
- Visual check of the six new figures (2026-12-03, read one by one): flat uniform backgrounds, no sun, no disc, no rays, no beams, no radial fan, no glow behind any figure, no text, no kanji. MST-08 background is a flat uniform terracotta orange, not a radial glow. All six are 1600×1600 WebP. (Correction: the MST-10 file is 1120×2240, not 1600×1600 as this file previously said — the size above is now the measured one.)
- Visual check of the two Phase 2 figures (2026-12-03, read one by one): Path 2 character — young Japanese man, light skin, short black hair, dark indigo jacket, cream shirt, waving in a narrow street at night, wet pavement, power lines, signs らーめん and 居酒屋 correct and legible; no sun, no disc, no rays, no beams, no radial fan, no glow behind the figure (one small paper lantern at the left edge, not behind the figure, no rays). Honest defect, stated plainly: small background shop signs in the street are blurred or unreadable — not claimed as correct Japanese; do not crop or use those small signs as text. Emotion strip — five portraits of the same Path 2 figure, happy, curious, determined, welcoming, listening, distinct and readable, flat uniform warm dark-brown background, no text, no kanji, no sun, no disc, no rays, no beams, no radial fan, no glow behind any face. Both accepted on try 1, no regeneration.

## Balance note (Carl's standing rule, 2026-12-03)

Find a balance between Japanese and other people, mixed and otherwise. The four POC-9 originals showed one tone only (warm deep-brown skin, MST-08 approx., not measured). The ten tone figures now cover the full range MST-01 to MST-10, one per tone: Japanese MST-01 to MST-04, mixed Japanese and other heritage MST-05, MST-07, MST-08, other heritage MST-06, MST-09, MST-10. This is a test strip, not a casting claim — no tone is missing in this anime style any more.

## Phase 3 — Two palettes as switchable test options, decision open — 2026-12-03

Phase 3 only. Phases 1 and 2 were NOT redone. Palette decision is Carl's call — no decision is made here, in code, or in this file. Both options are prepared as switchable test options in this build only, and Carl picks on his phone in LINE.

- **Option A — POC-7 neon:** neon-drenched cel-shading, Jet Set Radio / Bomb Rush Cyberfunk style. Source: POC-7 art direction, 2026-11-29. Ground: night ink `#101014`, night asphalt `#1B1E26`, dusk concrete `#2A2E3A`, warm pavement `#3A3230`, muted wall `#6B655C`, paper cream `#E8E0D2`. Neon: pink `#FF2E88`, cyan `#00E5FF`, lime `#A6FF00`, orange `#FF6B1A`, yellow `#FFD400`, purple `#7B2FFF`, sign red `#E5191C`, vending glow `#00FF9D`. Outline ink `#14100E`. Neon never covers more than about one third of any frame (0.33).
- **Option B — Shenmue warmth:** warmth over neon — weathered cedar, muted sage, slate-blue twilight, warm tungsten lantern light, golden-hour light. Source: Spinoff Agenda item 3, 2026-12-03. Ground: cedar `#8A6B4F`, cedar shadow `#5C4630`, muted sage `#8A9A7B`, slate-blue twilight `#3A4A5E`, warm cream `#EFE3CC`, deep warm mahogany `#6B3A2A`. Light: tungsten `#FFB85C`, golden-hour light `#E8A85C`, rich golden cocoa `#A9713F`, warm caramel `#C68A4B`. Outline warm dark brown `#2E2118`. (Spinoff Agenda item 3 also names "golden-hour sun" and item 8 names warm mahogany, golden cocoa, and caramel tones; the build renders no disc, no rays, no beams, no radial fan, no glow behind any figure, in either option.)
- **Conflict, stated plainly:** the two options conflict — one street cannot be neon night and warm twilight at once. One named palette, no mixing by accident. Decision open — Carl picks on his phone in LINE.
- **What the switcher does:** two buttons in the How-to sheet (A — POC-7 neon, B — Shenmue warmth), with swatches, a status line ("Palette: A — POC-7 neon. No decision — Carl picks on his phone in LINE."), and the poster tint + picked-option marking following the pick. Starting view is A, the look this build already has — starting there changes nothing visible and is NOT a decision. The pick is a view for this visit only; it is not saved.
- **What the switcher does NOT do:** no art was re-rendered in either palette. The 15 figures are the same art files in both views. The switcher compares the named palette values; the chosen palette is rendered after Carl picks. Skin tones MST-01 to MST-10 are the same in both options — the palettes change ground, light, and outline, never a tone.
- **Held-out value, stated plainly:** the POC-7 warm pavement hex `#3A3230` is recorded here in README.md only, not in `js/engine.js`, `index.html`, `styles.css`, or `js/app.js` — its hex contains a substring the clean test bans from code and page, and the test suite now asserts both halves (absent from code/page, present here). The engine carries the other five POC-7 ground values.
- `js/engine.js` PALETTES, `index.html` palette section, `styles.css` palette rules, `js/app.js` wirePalette, and `test/test.js` section 31 (3 new tests) carry the options. Tests: **95 passed, 0 failed, 95 total** (92 kept, none weakened — the clean test caught one real defect in the new B palette, a hex ending in the banned substring, fixed in the value, no test weakened — + 3 new section-31 tests). No test weakened. `node --check` passes on all JS. No rising-sun text in the palette code or page (sweep 2026-12-03); TASK logo text-only only, not in this build. Code pass only — no LINE pass claimed; Carl's phone run in LINE is the proof that matters, and he has not been asked to test.

## Phase 2 — POC-8 missing images, actual build — 2026-12-03

Phase 2 only. Phase 3 was NOT done in this task. POC-8 (2026-11-29) made 4 images and left 2 not made — media tool limit 4 calls per response: the Path 2 character (separate image) and the emotion strip (separate image). Both are now made in POC-9 anime style, same rules — mixed Japanese and other people, mixed heritage, balance held (the Path 2 figure is a young Japanese man, light skin, MST-03 approx., a different figure from the Path 1 woman), correct Japanese signs only (らーめん, 居酒屋 in the character image; no text at all in the strip), no garbled kanji, no rising sun, no sun/disc/rays/beams/fan/glow, TASK logo text-only only, no photographs, no likeness of real people, no place/person/scene/story, generic test figures only. The strip now holds 15 figures: the 3 originals, the 2 Path 2 figures, plus the 10 tone figures. `js/engine.js` TEST_FIGURES, `index.html` strip, and `test/test.js` section 25 updated to 15; section 30 (3 new tests) asserts the Phase 2 pair is the POC-8 missing images, one figure, unnamed, in the strip, the two files as real WebP at their measured sizes (1120×2240 and 2480×992), and the no-sun sweep on the Phase 2 code and page.

## Phase 1 — full tone range, actual build — 2026-12-03

Carl, 2026-12-03 12:59 CST, his words: "I also thing we are beyond PoC and doing actual builds" — he is right. From here forward this is actual build work, not a POC. Folder and LIFF names are unchanged, past PASS records are not re-labelled, the TEST label stays in the app until he says to remove it, and the same rules, tests, redeploy, and Drive filing apply. Stages 1–4 passed in LINE, on his phone — platform proof, not a POC any more. Live LIFF and live root Chofu still untouched.

Phase 1 built the full MST-01–MST-10 tone range in this anime style: the six missing tones (MST-01, MST-03, MST-05, MST-06, MST-08, MST-09) generated new, same style, same rules — mixed Japanese and other people, mixed heritage, balance held, correct Japanese signs only (no text at all in the tone figures), no garbled kanji, no rising sun, no sun/disc/rays/beams/fan/glow, TASK logo text-only only, no photographs, no likeness of real people, no place/person/scene/story, generic test figures only. The strip now holds 13 figures: the 3 originals plus the 10 tone figures. `js/engine.js` TEST_FIGURES, `index.html` strip, and `test/test.js` section 25 updated to 13; section 29 (3 new tests) asserts one figure per tone, each exactly once, the six new files as real 1600×1600 WebP, and the no-sun sweep on the tone-range code and page.

## Community review M-09: BLANK

**Stated plainly: community review M-09 is blank. That is the blocking gap for any public use.** Nothing in this build is approved for publication, outreach, or use as a design example until M-09 is filled.

## Tests run (2026-12-03, Node v24.22.1)

- `node --check` on every JS file including both vendors: **pass** (8 files).
- `node test/test.js`: **58 passed, 0 failed, 58 total** (53 POC-5 tests kept + 5 new POC-9 tests: poster constants/figures/cover-scale; WebP RIFF headers; scene poster-behind-shapes + scrim + coordinate taps; HTML poster + strip agreement with the engine list; poster-as-layer-only sweep).
- Re-run after the MST-10 regeneration (2026-12-03): **58 passed, 0 failed, 58 total** — unchanged; the regenerated WebP passes the RIFF-header test.
- Re-run after the 2026-12-03 Stage 2 fixes below: **61 passed, 0 failed, 61 total** (58 kept, none weakened — 2 tests updated to the corrected wording/geometry, + 3 new section-26 tests).
- Full-width 100dvh shell, no centred column, no side bars: asserted by the kept POC-5 tests.

## What is NOT proved

- **No browser, phone, or LINE run.** Proof level is code only, not a LINE pass. Nothing here proves how it looks or behaves on a real phone in LINE's real WebView.
- **chat_message.write scope: TEST app ticked in console, code now says so — FIXED 2026-12-03.** Live read of the LINE Developers console 2026-12-03 00:16–00:19 CST: the separate test LIFF app `2012800911-VpZqOIqB` has scopes openid, profile, chat_message.write ticked; email not ticked. `js/liff.js` SCOPE_STATUS is now 'ticked on — test app only (console-verified 2026-12-03)' and the Talk back sheet shows that, with the console time. The LIVE app's scope remains open, claimed neither way. A tick is not a guarantee a send works — a 403 can still come from elsewhere, and the 403 message now says so plainly.
- **Gate F-0 not passed.** No scene building until it passes; this build adds art layers only, no scenes.
- No claim that the art is final, approved, or publishable — see M-09 above.

## LIFF ID — substituted 2026-12-03

Separate LIFF app created in the LINE Developers console, browser task 2026-12-03 00:16–00:19 CST, verified:

- LIFF ID: `2012800911-VpZqOIqB`
- LIFF URL: https://liff.line.me/2012800911-VpZqOIqB
- Name: Rising Together POC-9 TEST, Size: Full, Module mode: off, Add friend option: Off
- Endpoint URL: https://chwillpcs-task.github.io/rising-together/poc-9-test/
- Scopes ticked: openid, profile, chat_message.write; email NOT ticked
- Live LIFF app `2012800911-7BPP3dHp` viewed only, not edited, not saved, not deleted

Substituted 2026-12-03 in `js/liff.js` (LIFF_ID, LIFF_URL), `test/test.js` (LIFF assertions), `flex-poc5-test.json` (footer URIs), `rich-menu-poc5-test.json` (tile URIs). No old ID `2012800911-7BPP3dHp` remains in code, JSON, or tests. Re-run after substitution: `node test/test.js` **58 passed, 0 failed, 58 total**; `node --check` passes on all JS. Redeployed to the same endpoint above, poc-9-test/ subpath only; live root Chofu untouched.

## Stage 2 fixes — 2026-12-03 (Carl's screenshots 12:26, 12:29, 12:30, LINE real WebView)

Carl: "I don't understand the testing and the shapes." Two defects named plainly in chat, fixed here, in `poc-9-test/` only:

1. **Talk back sheet said the scope was "open — claimed neither way" after the console tick.** Stale text in `js/liff.js`. Fixed: SCOPE_STATUS is now 'ticked on — test app only (console-verified 2026-12-03)', the sheet shows the console time 00:16–00:19 CST and that email was not ticked, and the 403 message now says a 403 is not a missing scope tick. Live app scope still open, claimed neither way, named as such in the note.
2. **Bottom shapes D and E cut off, label on top of the ring (screenshot 12:29).** Root cause: the camera zoomed to fill the width only, so when the game area was ~560 px tall (top bar + Today strip + bottom actions on a 390-wide phone) the camera centred on the top half of the 640-tall world and the bottom was never shown; the label, placed 30 px above the live viewport bottom, landed at world y ~470, inside the shape row. Fixed in `js/engine.js`: new `fitZoomFor(w, h)` fits the WHOLE world, width and height (390×560 → 0.875), `layoutScene` centres on the whole world, and `labelYFor` has a floor below the bottom shape plus 28 px clearance, so the label can never sit on a shape again. Shapes A–E are unchanged — same five generic shapes, same spots, same tap behaviour. Tests updated: the old label expectation at 844×zoom 2 (407, inside the shape row) is now 560, and the old scope test now asserts the tick; + 3 new section-26 tests. Re-run: **61 passed, 0 failed, 61 total**; `node --check` passes on all JS. Redeployed to the same endpoint above, poc-9-test/ subpath only; live root Chofu untouched. Stage 2 re-test is NOT started — the LIFF URL goes to Carl only after this fix is done.

## Stage 3 — Today feed screen — 2026-12-03 (Carl: "your call", after Stage 2 PASSED full in LINE 00:48 and 00:52 CST)

Stage 3, filed steps 17–19, built in `poc-9-test/` only, slowly, one component at a time, tools only, no scenes, no new content. The feed was a strip of three buttons; it is now a "Today" screen inside the shell:

- **Feed list (Step 17):** "Today — TEST" screen, explainer "A feed inside the app, not a tab in LINE", three TEST moment cards (chat-bubble cards, newest first: C, B, A), each labelled TEST, each naming only its generic shape — "Shape A — a circle", "Shape B — a square", "Shape C — a triangle". No place, no person, no scene, no story, no names, no jobs.
- **Follow (Step 18):** Follow button per card; followed moments come first (newest first within each group); the follow survives closing and reopening the feed — device-only, in the one `rising-together:v2` namespace.
- **Open a moment (Step 19):** a moment opens its shape in this shell (GO BACK §10 — never a placeholder). The detail says plainly "No scene is built behind this moment — it opens its shape in this shell, and nothing else." "Back to the feed" returns to the list.
- **Return/resume:** the save now remembers the last moment opened (`lastMoment`, same unified save); reopening the feed shows "Welcome back — last moment opened: TEST …".
- **Share / Talk back from a moment:** the detail has "Share this moment" (shares that moment's deep link) and "Talk back about this moment" (opens the Talk back sheet).
- **Deep link lands on that moment:** a shared moment link carries `&moment=<id>` after the hotspot link; opening it lands on that moment's detail in the Today screen. A plain shape share has no `moment=` param, so Stage 2 landings are unchanged.
- **Stage 2 pass intact:** poster, Tap to play, shapes A–E, Talk back scope text (ticked ON test app only, LIVE app still open), Share, Return to chat, "Welcome back, Carl" — all asserted by a new test, none changed.
- Tests: **70 passed, 0 failed, 70 total** (61 kept, 2 assertions extended with the new `lastMoment` save field, + 9 new section-27 Stage 3 tests). No test weakened. `node --check` passes on all JS.
- No rising sun, no sun/disc/rays/beams/fan/glow in code or page (sweep 2026-12-03); TASK logo text-only only, not in this build. Stage 3 test is NOT started — the LIFF URL goes to Carl only after this build is done.

## Stage 4 — Surfaces screen — 2026-12-03 (Carl: "Continue please", after Stage 3 PASSED 01:32 CST)

Stage 4, filed steps 20–27, built in `poc-9-test/` only, slowly, one component at a time, tools only, no scenes, no new content. A "Surfaces — TEST" screen inside the shell (opened by a "Surfaces" button in the strip), generic test only:

- **Step 20 Flex (preview only):** HTML rendering of `flex-poc5-test.json` — green hero "Platform test", two body lines, footer buttons "Open the test app" and "Talk back" (open in-shell only) and "Send a test ping" with a "NOT sent in this build" label. Labelled "Preview only — this card has NOT been sent. Simulator render NOT run (desktop, held)." No Simulator was run.
- **Step 21 Flex test send:** BLOCKED, NOT SENT. Status line: "Not sent — needs Step 20 to pass first, and Carl's separate go for that send." No send function, no network call.
- **Step 22 Rich Menu (preview only):** the image `rich-menu-poc5-test.png` (2500×1686) with three tiles (Shape A / Shape B / Talk back); tapping a tile opens that deep link in this shell only. Status: "Menu NOT created, NOT set — preview of the image only. Current TASK chat menu unchanged."
- **Step 23 Webhook round trip (local test only):** design + stub only, NOT deployed; the live webhook was not touched. A "Test ping (local only)" button runs `js/webhook-stub.js` in-page with fake functions and one fixed fake event id per visit, showing the exact reply text "POC test received — this was a platform test, nothing was stored about you beyond the test record below." plus the stored record (hashed user id present, raw user id absent). A second tap with the same event id shows no second reply and no second record. No network.
- **Step 24 scope:** settled for the TEST app — console-verified 2026-12-03 00:16–00:19 CST, test LIFF app 2012800911-VpZqOIqB scopes openid, profile, chat_message.write ticked, email not ticked. The LIVE app 2012800911-7BPP3dHp scope is still open, claimed neither way. The same scope line is shown in the Surfaces screen, from `RTtalk.scopeNote()`.
- **Step 25 Talk back:** nothing new built — a "Talk back (Step 25)" button opens the existing Talk back sheet. The send + arrival in the TASK chat is Carl's phone run.
- **Step 26 Keep Memo trap:** no wording changed. The exact shipped pre-send wording is pinned by a test. Recorded plainly: the filed Step 26 sentence is NOT verbatim in the build — the shipped Talk back sheet note carries the same defence in different words. No code can detect Keep Memo — design only, as `js/liff.js` already records.
- **Step 27 Return, come back tomorrow:** save/resume already exists (Stage 2 + Stage 3 lastMoment). The Surfaces screen shows the welcome-back line naming the last moment/shape, or an honest clean start. The day-two run is Carl's.
- New pure-logic file `js/surfaces.js` (Flex/Rich Menu preview data, step status lines, local ping, Step 27 line), following the `js/feed.js` pattern, wired in `js/app.js`, HTML in `index.html`, styles in `styles.css`.
- Tests: **86 passed, 0 failed, 86 total** (70 kept, + 16 new section-28 Stage 4 tests). No test weakened. `node --check` passes on all JS.
- No rising sun, no sun/disc/rays/beams/fan/glow in code or page (sweep 2026-12-03); TASK logo text-only only, not in this build. Stage 4 test is NOT started — the LIFF URL goes to Carl only after this build is done.

## Phase 2 — POC-8 missing images, actual build — 2026-12-03

See the Phase 2 section above. Two new figures (Path 2 character + Path 2 emotion strip, the two images not made in POC-8); strip now 15 figures; section 25 updated to 15; + 3 new section-30 tests. Tests: **92 passed, 0 failed, 92 total** (89 kept, none weakened — 4 assertions updated to the new 15-figure strip, and the tone-range-1 filter now excludes every 'approx.' tone, not just MST-08, so the one-per-tone assertion still holds exactly — + 3 new section-30 tests). No test weakened. `node --check` passes on all JS. No rising sun, no sun/disc/rays/beams/fan/glow in code or page (sweep 2026-12-03); TASK logo text-only only, not in this build. Code pass only — no LINE pass claimed; Carl's phone run in LINE is the proof that matters, and he has not been asked to test.

## Phase 1 — full MST-01–MST-10 tone range, actual build — 2026-12-03

See the Phase 1 section above. Six new tone figures (MST-01, MST-03, MST-05, MST-06, MST-08, MST-09); strip now 13 figures; section 25 updated to 13; + 3 new section-29 tests. Tests: **89 passed, 0 failed, 89 total** (86 kept, none weakened — 2 assertions updated to the new 13-figure strip — + 3 new section-29 tests). No test weakened. `node --check` passes on all JS. No rising sun, no sun/disc/rays/beams/fan/glow in code or page (sweep 2026-12-03); TASK logo text-only only, not in this build. Code pass only — no LINE pass claimed; Carl's phone run in LINE is the proof that matters, and he has not been asked to test.

## Folder

`~/workspace/goals/rising-together/v2/platform/poc-9-test/`
