# Rising Together POC-9 — Anime / Modern-Gaming TEST Shell

**TEST build — tools only, internal review only, not publication, not a design example.**
Built 2026-12-03. Storytime, fun time in LINE: unverified stories, spinoffs, fun, exciting, meaningful. Nothing here is sorted as real-life research unless we later have questions. No research claims in this build.

## What it is

The POC-5 clean shell (five generic painted test shapes A–E in a full-viewport LINE shell, poster first, tap to play, Share / Respond / Return to chat) with **one added layer only**: anime / modern-gaming TEST art, used as poster/background layers. The five generic shapes are unchanged and still tappable — tap hit-testing is coordinate-based, so the art can never block a tap.

## What changed vs POC-5

- `img/` (new): 18 WebP images (see list below).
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
| `poc9-test-mascot-01.webp` (1600×1600) | New 2026-12-03: original TASK test mascot MASCOT-01, small round paper-lantern companion, warm cedar-brown wooden frame, warm cream paper belly, sage-green leaf sprout on top, waving arm | Figures strip |
| `poc9-test-mascot-02.webp` (1600×1600) | New 2026-12-03: original TASK test mascot MASCOT-02, small round plum companion, deep warm mahogany-plum body, warm cream belly, slate-blue scarf, one arm raised in a happy wave | Figures strip |

All 18 are anime / modern-gaming style: cel-shaded, thick outlines, hard shadows, Shinkai light, Persona 5 energy. No photographs, no likeness, no real people. No figure is a named character.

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

## Palette decision — Shenmue warmth, decided — 2026-12-03

Palette decision, Carl's call, final. Decided by Carl 2026-12-03 13:44 CST. Shenmue warmth is the palette: weathered cedar, muted sage, slate-blue twilight, warm tungsten lantern light, golden-hour light. Source: Spinoff Agenda item 3, 2026-12-03. Ground: cedar `#8A6B4F`, cedar shadow `#5C4630`, muted sage `#8A9A7B`, slate-blue twilight `#3A4A5E`, warm cream `#EFE3CC`, deep warm mahogany `#6B3A2A`. Light: tungsten `#FFB85C`, golden-hour light `#E8A85C`, rich golden cocoa `#A9713F`, warm caramel `#C68A4B`. Outline warm dark brown `#2E2118`. The build renders no disc, no rays, no beams, no radial fan, no glow behind any figure.

- **Carl's reason, 2026-12-03 13:46 CST, his words:** "Neon signals little personality or human efforts. Users stop at the first signs that a machine's voice is leading"
- **Standing rule for this decision:** Shenmue warmth is the human-effort signal — the palette is not just a colour choice, it is the sign that human effort leads, not a machine's voice. No machine-voice signals anywhere in the build: no cut hexes, no cut styling, no generic cyberpunk look, no garbled signs, no generic AI look. Recorded as the standing rule for this decision only, not as a general rule beyond what he said.
- **Cut, stated plainly:** the other test option is cut permanently — not a test option, not a fallback. Its name, style words, hexes, and styling are removed from code, page, README, and tests. No switcher is left: the palette switcher, the switcher buttons and status line, the palette rules for the cut option, and the palette wiring in js/app.js are all gone. `js/engine.js` PALETTES now holds one entry only, the two-option conflict note is removed, and `test/test.js` section 31 (3 tests) now asserts the one decided palette, the absent switcher, and the absent cut option. The cut hex is not recorded in the build at all.
- **What did not change:** no art was re-rendered. The 15 figures are the same art files as before. Skin tones MST-01 to MST-10 are unchanged — the palette changes ground, light, and outline, never a tone.
- **Clean-test constraint, kept:** the substring the clean test bans from code and page is still banned, and the test suite still asserts it — the cut hex is not put back anywhere to satisfy it.
- Tests: **95 passed, 0 failed, 95 total** (92 kept, none weakened — + 3 rewritten section-31 tests). No test weakened. `node --check` passes on all JS. No rising-sun text in the palette code or page (sweep 2026-12-03); TASK logo text-only only, not in this build. Code pass only — no LINE pass claimed; Carl has not been asked to test.

## Gap-fill — Between visits screen — 2026-12-03 (Carl: "Have you thought about filling gaps between engagement with the users? I talked about that too", 14:07 CST)

Cross-referenced from the source itself, read in full: main chat 9f67c94e-2b5a-4dbe-ac11-fb819a2aadac, side chat 56848202-00cf-42a2-9b40-b70cd3347b04 ("Another LINE project", 2026-11-24 onward), Gemini export "Rising Together TASK" (87 pages), ~/MEMORY.md and ~/memory/2026-*.md, Drive Rising Together LINE Research folder. His thoughts on filling gaps, quoted verbatim:

- Main chat directive, 2026-11-24: "A user journey that lets a person return to LINE and continue exploring, subject to documented platform behavior." / "How the experience changes or gives people reasons to return." / "What evidence exists for audience use, retention, revenue, or outcomes." / "What might make them return or share."
- Side chat, 2026-11-26: "we cant forget that we are in LINE. LINE is a major part of what brings users and sponsors here so we must return to LINE legacy format often as a space filer and commercial vehicle"
- Side chat, 2026-11-26: "Chofu isn't an anchor unless you just mean a start and place the user can return if they want but it's not home. Home needs to be more general to the nature of TASK"
- Side chat, 2026-11-26: "don't design for 9 friends or hold any ideas that we cannot broadcast widely or message at scale"
- Gemini export, p.71 — Carl: "Background Generation + Explicit Push keeps the user engaged, persistent and personalized". Gemini, p.72 — Carl: "It was just an idea that needs further thought" — the push half left OPEN, not built.
- Side chat, 2026-12-03 14:05: "We can follow recent trends but have a shot at being the trend setter"
- Side chat, 2026-12-03 13:46: "Neon signals little personality or human efforts. Users stop at the first signs that a machine's voice is leading"
- Side chat, 2026-11-29: "Talk to me about the possibilities from a user perspective, the innovations I see as dynamic and not just pushing my content to the user"
- Gemini export, p.76 — Carl: "The work we did so far is all clearly Ai. LINE should inviting and creative, not Ai generated"
- What already existed (Stages 2–4): return/resume with the last moment/shape named, the welcome-back line, the day-two return line (Step 27: "Come back tomorrow and this line will say what you opened last"), Keep Memo wording, Today feed follow, deep-link landing, respond / share from a moment. What was missing: a screen that shows, on return, what changed since the last visit, what is next, and one gentle next step.

Built, in `poc-9-test/` only, one component, slowly, tools only, no scenes, no new content — a "Between visits — TEST" screen inside the shell (opened by a "Between visits" button in the strip), generic test only:

- **What changed:** TEST moments dated after the last visit date and on or before today, oldest first; first visit says so honestly; same-day return says "Nothing new since your last visit — the same test moments are here."
- **What is next:** the next dated TEST moment, or "No further test moment is dated yet."
- **One gentle next step:** a single button — newest new moment first, then the first followed moment, then the last moment opened, then the last shape's moment, then the newest available moment. It opens that moment's shape in this shell (GO BACK §10 — never a placeholder) and remembers it as the last moment. A "Respond about this" button opens the Respond sheet.
- **No push, no broadcast, no notification, no message sent from this screen.** Stated in the code, in the sheet, and in the tests — the same sentence in all three places. The gap is filled only when the visitor returns and opens it. The background-generation + explicit-push idea stays OPEN, as Carl left it — not built. Broadcast stays as designed only (feed.js: daily pull, one broadcast per calendar month at most, narrowcast needs P-17 instrumentation, stub only). No guilt: no "we missed you", no chase, no countdown — asserted by test.
- **Visit stamp:** the save now keeps `lastVisit` (ISO date) and `visits` (count of visit days), stamped once per calendar date on boot, after the save key is set. Same-day reopening does not count twice. The screen measures the gap from the previous visit date, never from today.
- New pure-logic file `js/gaps.js` (gap days/words, new-since-last-visit, next step, gap summary), following the `js/feed.js` pattern, wired in `js/app.js`, HTML in `index.html`, styles in `styles.css`. Shenmue warmth, never a neon — the one decided palette, no switcher, no new art.
- Tests: **106 passed, 0 failed, 106 total** (95 kept, + 11 new section-32 gap-fill tests; 1 save-shape assertion extended with the new `lastVisit`/`visits` fields, as Stage 3 extended it with `lastMoment` — extension, not a weakening). No test weakened. `node --check` passes on all JS (10 files incl. both vendors).
- No rising sun, no sun/disc/rays/beams/fan/glow in code or page (sweep 2026-12-03); TASK logo text-only only, not in this build. Code pass only — no LINE pass claimed; Carl's phone run in LINE is the proof that matters, and he has not been asked to test.

## Original mascots — TEST (2026-12-03)

Carl, 2026-12-03 15:28 CST, his words: "What about familiar LINE characters or mascots, and ones we create"

### What Carl himself said — and did not say

Stated plainly: **Carl himself NEVER named LINE Friends, Brown, Cony, Sally, Moon, James, Choco, Cat Mayor, or yuru-chara in his own words** — in the main chat (9f67c94e-2b5a-4dbe-ac11-fb819a2aadac) or in this side chat (56848202-00cf-42a2-9b40-b70cd3347b04). Counts are 0 in the verbatim quote files `~/workspace/rising-together-carl-quotes-2026-11-24-to-2026-12-03.md` and `~/workspace/carl-main-chat-extraction/carl-main-chat-user-words-2026-11-24-to-2026-12-03.txt`. **The familiar names are NOT his words.**

Where they DO appear: the Gemini export "Rising Together TASK" (87 pages) — Gemini Response text, not Carl. Carl's own Gemini prompts that touch this:

- p.18: "Traditional LINE materials will occasionally pop up with unrelated stickers or emojis"
- p.38: "Toyota HQ in the DFW area, wooden horse in Hachinohe, Japanese Kimonos, city festivals, town mascots."
- p.50: "Also, if speed and computing power are an issue then we create immediate placeholders while waiting or revert to LINE entertainment until ready."

Gemini invented: Cat Mayor (stray tabby in tiny sukajan jacket, pp. 2, 7, 8, 18, 19, 30, 31, 46, 48; p.19 sticker "Hello!" / "ねえ、一緒に行こう！"); Town Mascot (Yuru-chara) Stage Showdown, Act IV ep. 34, Hope Lion 希望ライオン and Hapiman-ko (pp. 41, 47); "Every Japanese city and town has its own beloved mascot character" (Gemini, p.40, not Carl); pure-chat-story format "2–3 native LINE chat bubbles, off-beat mascot sticker, 1-tap postback" (p.48).

Carl's own words that DO govern this:

- Side chat 2026-11-28: "no GTA or Sega art, characters, music, or trademarks"
- Side chat 2026-11-29, critique of POC-6 figures (his words, pasted critique): "In the highly competitive, visually polished ecosystem of LINE (which thrives on expressive, high-quality character IP and stickers), this flat, unshaded, blocky style will likely read to users as 'unfinished' or 'low-budget'... For a chat-based platform, users need to feel a connection to the avatars. Even without animation, the posture needs to imply personality... On LINE, expression is everything."
- Side chat 2026-11-29: "No stickers or emoji built yet" (in the "what it cannot do, honestly" list)
- Gemini p.76, Carl: "The work we did so far is all clearly Ai. LINE should inviting and creative, not Ai generated"
- 2026-12-03 13:46: "Neon signals little personality or human efforts. Users stop at the first signs that a machine's voice is leading"
- Balance rule 2026-12-03 00:03: "you will find a balance between Japanese and other people, mixed and otherwise"
- 2026-12-03 14:02: "There is so much more that I've just let go to see where it leads. I don't mind you being creative and I want that. Where there are conflicting ideas then take the best approach"
- 2026-12-03 14:05: "We can follow recent trends but have a shot at being the trend setter"

### What we will NOT use — and why

This is the one place in the build where the familiar names appear, in this not-used list only — code, page, and tests must not contain them (asserted by test, section 33). The page note says only "not any existing character", without naming them, for exactly that reason.

- **LINE Friends — Brown, Cony, Sally, Moon, James, Choco — will NOT be used.** They are proprietary LINE characters (trail look-back finding, already filed): they cannot be reused as assets. Only the sticker-expression model is borrowable — expressive faces, posture implying personality, expression first — and even that needs original characters. LINE default stickers are proprietary, not open licence.
- **Cat Mayor will NOT be used.** A Gemini invention (see above), not Carl's, not used.
- **Hope Lion and Hapiman-ko will NOT be used.** Gemini inventions (Town Mascot Stage Showdown, Act IV ep. 34), not Carl's, not used.
- **No yuru-chara will be used.** The town-mascot idea as Gemini framed it ("Every Japanese city and town has its own beloved mascot character", p.40) is Gemini's, not Carl's. Carl's own p.38 words are "town mascots" in a list of festival imagery — a passing mention, not a direction to use one.

### What was built instead — two original TASK mascots

Two original mascots, generated and visually verified 2026-12-03 (not regenerated for this task), wired into the figures strip only. The strip now holds 17 figures: the 15 people figures plus the 2 mascots. The images table above lists both.

- **MASCOT-01** — `img/poc9-test-mascot-01.webp`, 1600×1600 WebP, 314,144 bytes, sha256 `afde78e1ec55746c827945ac2018cac25e02cefb78c195659c28542603407b55`. Working label only: small round paper-lantern companion, warm cedar-brown wooden frame, warm cream paper belly glowing softly with warm tungsten light, single small sage-green leaf sprout on top, big expressive friendly eyes, small waving arm. Plain flat warm cream background, no text, no signs, no sun, no disc, no rays, no beams, no radial fan, no glow behind the figure, no neon. Anime cel-shaded, thick warm dark-brown outlines, hand-painted texture.
- **MASCOT-02** — `img/poc9-test-mascot-02.webp`, 1600×1600 WebP, 252,462 bytes, sha256 `0decddcccbf60f7b6f18b32bae57fb661611d57cf2333136ce2a09e669ddbb96`. Working label only: small round plum companion, deep warm mahogany-plum body, warm cream belly, slate-blue scarf, one arm raised in a happy wave, big expressive friendly eyes, open cheerful smile. Different silhouette from MASCOT-01. Plain flat warm cream background, no text, no signs, no sun, no disc, no rays, no beams, no radial fan, no glow behind the figure, no neon. Same anime style.

### Standing rules

- **Naming is Carl's call.** MASCOT-01 and MASCOT-02 are working labels only. They are given no names, no dialogue, no voices, no stories, and no places. They are test mascots in the figures strip, nothing more.
- **Mascots are not people.** They carry no skin-tone band and no MST tone — tone is 'mascot — no tone', never an MST tone. They are not counted in the MST-01 to MST-10 range, and the one-figure-per-tone assertion still holds exactly.
- **Shenmue warmth, never a neon.** The one decided palette, no switcher, no new art re-rendered.
- **Community review M-09 is BLANK** — blocking gap for public use. **Gate F-0 still NOT passed** (F-0.4 open, F-0.6 not issued). No publication, outreach, spend, or claim. Flex send BLOCKED, NOT SENT.
- **Code pass only, no LINE pass.** Carl has not been asked to test.
- Tests: **111 passed, 0 failed, 111 total** (106 kept, + 5 new section-33 mascot tests). No test weakened — 6 existing assertions updated to the new 17-figure strip (section-25 count and tone list; the strip-count test; tone-range-1 filter now excludes mascot tones too, and its strip count; tone-range-2 strip-note wording; path2-1 strip count; palette-3 strip count, noting the mascots as the only addition since the palette decision). `node --check` passes on all JS. No "sun" in the new code/page; no neon word in the new code/page; no scene words in the mascot list or figures.

## Welcome — fresh, friendly Platform view — 2026-12-03

**Answer: YES, we do want to make the Platform fresh and friendly to potential investors, vendors, merchants, and sales.** Carl's words support it. Limits, also from his words: no outside contract, permission, or partnership claimed; no consent, funding, or partnership claimed; no studied programs named in public copy; no publication, outreach, or spend without his separate go; gates C-5–C-12.

His words, verbatim, with source and date — used in the record, not generalised, not invented:

- Main chat directive, 2026-11-24 (Executive Research Directive): "Japan Centered LINE Experience, Commercial Opportunity, and Public Benefit"; "Potential commercial success and a meaningful contribution to the common good."; "Potential sponsors, commissioners, and other commercial customers."; "Study commercial models with evidence. Consider sponsorship, commissioned experiences, advertising where appropriate, paid content or services, licensing, and other relevant approaches."; "Do not presume sponsor willingness or fabricate income. Develop transparent, reproducible illustrative scenarios, clearly marked as scenarios"; "Check that no partnership, endorsement, sponsor commitment, current production capability, or public outcome has been invented."; "Treat me as the project sponsor and a sophisticated collaborator."
- Same directive: "Investigate possible services relevant to a U.S.-based organization and Japanese recipients or merchants, including: Visitor and merchant use cases. Cross-border funding."
- Side chat, 2026-11-26: "we cant forget that we are in LINE. LINE is a major part of what brings users and sponsors here so we must return to LINE legacy format often as a space filer and commercial vehicle" (spelled "filer" as sent).
- MEMORY.md, 2026-10-03: "We don't write grant proposals; we write the deal" — donations sought as investment, "the return is public good." Maximize L3C status with PRIs, built assets as leverage; two tracks — athlete doors get the moral case, PRIs go to large impact-investing foundations (Gates, Kresge, Packard, Kellogg, Heron). L3C opens the door, never auto-qualifies. First step: diligence package + counsel review. The NBA money was GIVEN, not pledged — "they actually gave." Scrubbed "pledge" everywhere: "gave," "donors," "gifts."
- MEMORY.md, 2026-10-09 (market-identity directive): "We should never introduce workers as trainees but trained Ai auditors." "philanthropy-to-earned-revenue is where workforce programs go to die" — anchor buyers committed before training scales; earned revenue from day one, never phase two. "We don't sell human eyes on a project, it's not the human it's the work" — price the work, not the hour; the young people are the work's authors, never the inventory.
- MEMORY.md, 2026-09-30 (vendor lesson): a B2B supplier's product photos implicate customers and trade info, so it reads partnership-shaped. "Join the map" language + implied permission worsened it. Lesson: vendors need a different, smaller first ask than merchants (or none until relationship exists). The merchant "small no-strings photo ask" boundary does not transfer to vendors.
- Shop rule (standing): shop photo forgiveness, not permission — record source URL + credit, remove promptly if a shop objects. Merchants are personal, permission-based, credited, nothing extracted.
- Side chat, 2026-11-29: "Talk to me about the possibilities from a user perspective, the innovations I see as dynamic and not just pushing my content to the user"
- Side chat, 2026-12-03 13:46: "Neon signals little personality or human efforts. Users stop at the first signs that a machine's voice is leading" — palette Shenmue warmth, never a neon.
- Side chat, 2026-12-03 14:05: "We can follow recent trends but have a shot at being the trend setter"
- Gemini export p.71–72: "Background Generation + Explicit Push keeps the user engaged, persistent and personalized" — "It was just an idea that needs further thought" (push left open, not built). Gemini items are unverified stories/spinoffs, fun, exciting, meaningful, otherwise information and education, unless Carl later asks a question — never research, never cited, never evidence.

Built, in `poc-9-test/` only, one component — a "Welcome — TEST" screen inside the shell (opened by a "Welcome" button in the Today strip, next to Today feed / Surfaces / Between visits). Fresh/friendly means: clear plain adult language, what it is, what it does, who it is for, what the next step is, no jargon, no push, no machine-voice signals. Four short plain-language panels, generic test only, NO real names, NO real shops, NO funding amounts, NO claims:

1. **For a visitor** — what this test is, in one line, and one next step (Tap to play).
2. **For a shop or merchant** — what a shop would do here (a test photo, with credit, with permission, removed promptly if asked), in plain language, no ask made, no shop named. Next step: Open the shell.
3. **For a vendor** — a different, smaller first ask than a merchant's, or none until a relationship exists (per the 2026-09-30 lesson) — stated plainly, no ask made. Next step: Open Today.
4. **For an investor or sponsor** — "We don't write grant proposals; we write the deal" — donations as investment, "the return is public good", L3C opens the door, never auto-qualifies, first step is a diligence package + counsel review — stated plainly, no foundation named, no commitment claimed, no amounts shown. Next step: Respond. Plus the line: "Nothing here is a commitment, a partnership, or an offer — this is a test view only."

Each panel ends with one plain next step, all inside the test app (open the shell / open Today / respond) — nothing sent, nothing outside the test app. **This view is NOT a diligence package and NOT a funding ask — it is a test view only, no real names, no amounts, no claims.** No push, no broadcast, no notification, no message sent — asserted by test, same pattern as gaps-8.

- New self-contained file `js/welcome.js` (self-initialising on DOMContentLoaded, no `app.js` edit — built that way so the parallel mascot work in the same files is untouched), wired in `index.html`, styles appended at the end of `styles.css`. Shenmue warmth, never a neon. No rising sun, no sun/disc/rays/beams/fan/glow, no "neon" word, no "sun" word in the new code/page. TASK logo text-only only, not in this build. No scenes, no place/person/story, no names, no jobs, no Sega/GTA art/characters/music/trademarks.
- Tests: **119 passed, 0 failed, 119 total** (106 kept from the gap-fill baseline, + 5 new section-33 mascot tests landed in parallel, + 8 new section-34 welcome tests; no test weakened). `node --check` passes on all JS including both vendors. Code pass only — no LINE pass claimed; Carl has not been asked to test.

## Welcome first — first card on load — 2026-12-03 (Carl: "How about the first card or window as a welcome instead of going directly into 'play'", 18:17 CST)

The Welcome screen is now the first card on load, not the poster. Built in `poc-9-test/` only, in the existing `js/welcome.js` (self-contained, no `app.js` edit):

- **First card:** on load, after LIFF init, the "Welcome — TEST" screen opens first — a plain link, a shape link, and a clean load all open Welcome first. One clear button, "Start exploring — TEST", closes Welcome and goes into Playing / shapes, through the poster's own tap-to-play button. The two original mascots greet on the Welcome screen (MASCOT-01 and MASCOT-02, working labels only, naming is Carl's call, no names, no dialogue), reusing the existing images, no new art. Respond, Share, and Return to chat sit below the first button and reach the existing in-app actions. The four panels are unchanged.
- **Specific links still go to their destination:** a deep link naming a moment, a half-card, a mood, a sticker, or respond opens that destination, and Welcome stays one tap away on the Welcome button in the Today strip. The decision waits for LIFF init, so a specific link carried in `liff.state` is seen too; the page query wins wholly over `liff.state`, never a merge — the same one-source rule as the other deep links. Bad values (halfcard=0, mood=2, sticker=0, talkback=0) are not specific links, so Welcome opens first.
- **Return/resume unchanged:** `lastVisit` / `lastHalfcard` / `lastMood` / `lastSticker` / `lastMoment` are all still remembered; Welcome remembers nothing it should not. The How-to sheet now says "Welcome first" instead of "Poster first". No new colour — Shenmue warmth, never a neon. No rising sun, no sun/disc/rays/beams/fan/glow, no "neon" word, no "sun" word in the new code/page. TASK logo text-only only, not in this build. No Flex card sent, no Rich Menu created, set, or changed, no webhook deployed, no push, no broadcast, no notification, no message.
- Tests: **160 passed, 0 failed, 160 total** (155 kept, none weakened, + 5 new section-36 welcome-first tests). `node --check` passes on all JS. A fake-document wiring check (7 cases: clean load, shape link, moment link, half-card link, mood via liff.state, respond link, sticker via liff.state) opens Welcome exactly when it should, and not when a specific link names a destination. Code pass only — no LINE pass claimed; Carl has not been asked to test.

## Half-card Tall/Compact LIFF + Flex chat loop — Spinoff Agenda item 1 — 2026-12-03

Spinoff Agenda item 1 (2026-12-03): a Flex card in chat opens a half-height LIFF sheet (Tall about 75%, Compact about 50%), the chat stays visible above it, a 30–60 second job runs inside, then it collapses back to chat with a consequence card. The user never feels they left LINE. This work fills the gap between our own release schedules and users' direct engagements: a user in chat taps, does a short job, returns to chat — they never feel they left LINE, and there is something to return to between releases. Unverified story / spinoff, fun, exciting, meaningful — not real-life research, not verified, not sourced, unless Carl later asks a question. No build material from it beyond tools-only play/test.

Built, in `poc-9-test/` only, one component — a "Half-card — TEST" sheet inside the shell (opened by a "Half-card" button in the Today strip, next to Welcome), tools only, no scene:

- **Two sizes, named on screen:** Tall — about 75% of the screen (`height: 75dvh`), Compact — about 50% (`height: 50dvh`), switchable in the sheet, with the size named on screen. The chat-stays-visible idea is shown honestly: the sheet says plainly it is a preview of the sheet sizes and that in this test shell there is no real LINE chat above the sheet — it does NOT claim chat is visible when it is not.
- **One generic test job only:** tap shapes A to E in order, inside 45 seconds (inside the agenda's 30–60 second span). The 45-second timer starts on the first tap and counts down on screen; wrong-order and repeat taps are refused. No place, no person, no scene, no story, no names, no jobs from real content.
- **Consequence card (preview only, NOT sent):** after the job, a Flex-format preview card — "Test job done" or "Time ran out" — with Share / Respond / Return to chat wired to the existing share / respond / return behaviour. Nothing is sent by the preview itself (same rule as Stage 4 Step 20/21). A time-out shows a try-again button.
- **Return/resume:** closing the sheet returns to the shell, and the last half-card run is remembered in the one device save (`lastHalfcard`, a `shapes:<result>:<date>` string) — done, timed-out, or left unfinished — so the next open says what happened last. A deep link `?halfcard=1&job=shapes` lands on the half-card (page query wholly, else liff.state wholly, never a merge); sharing from the consequence card carries that deep link.
- **Conflicts checked, not just claimed:** share vs return (one action lock across the consequence Share and Return buttons); respond vs share (Respond opens the sheet and sends nothing by itself; Share uses the existing RTtalk.share); deep links vs return/resume (single-source deep link, resume reads the save); Flex vs Rich Menu (one Flex-format preview only — no Rich Menu created, set, or changed here).
- New self-contained file `js/halfcard.js` (self-initialising on DOMContentLoaded, no `app.js` edit), wired in `index.html`, styles appended at the end of `styles.css`. Small additive edits: `js/engine.js` (`lastHalfcard` in the save, `setLastHalfcard`, same pattern as Stage 3's `lastMoment`) and `js/liff.js` (`share()` takes an optional extra query for the half-card deep link; plain shares unchanged). Shenmue warmth, never a neon. No rising sun, no sun/disc/rays/beams/fan/glow, no "neon" word, no "sun" word in the new code/page. TASK logo text-only only, not in this build. No scenes, no place/person/story, no names, no Sega/GTA art/characters/music/trademarks. No Flex card sent, no Rich Menu set, no webhook deployed, no push, no broadcast, no notification, no message.
- Tests: **131 passed, 0 failed, 131 total** (119 kept, none weakened — the save-shape assertion extended with the new `lastHalfcard` field, as Stage 3 extended it with `lastMoment` — + 12 new section-35 half-card tests). `node --check` passes on all JS including both vendors. Code pass only — no LINE pass claimed; Carl has not been asked to test.

## Stickers / emoji — Spinoff Agenda item 4 — 2026-12-03

Spinoff Agenda item 4 (2026-12-03): on LINE, expression is everything. Spontaneous, slightly off-beat native stickers and emoji make an Official Account feel like a real friend texting, and break the fourth wall with humour and warmth. Zero-cost path first — free built-in stickers and inline emoji, no shop, no review. This work fills the gap between our own release schedules and users' direct engagements: a sticker drop after a test moment gives a visitor something small and warm to return to between releases, without a new release. Unverified story / spinoff, fun, exciting, meaningful — not real-life research, not verified, not sourced, unless Carl later asks a question. No build material from it beyond tools-only play/test.

Built, in `poc-9-test/` only, one component — a "Stickers — TEST" sheet inside the shell (opened by a "Stickers" button in the Today strip, next to Mood), tools only, no scene:

- **Eight test stickers, zero-cost only, three built-in kinds:** 2 mascot stickers — MASCOT-01 (paper-lantern companion, waving) and MASCOT-02 (plum companion, waving), the two original TASK mascots reused as sticker expressions, same images as the figures strip, no new art, no names, no dialogue; 5 shape stickers — the generic test shapes A to E reused as emoji-like reactions, no new art; 1 emoji sticker — a built-in thumbs-up character, no asset at all. Cost: zero. Review time: none — no new asset was made, so there is nothing new to review.
- **Tap to preview, tap to attach:** tap a sticker to preview it (mascot image, shape letter, or built-in character, with its plain label and feeling), then tap "Attach to test moment" to attach it to the generic test moment. The attached preview is a preview only, NOT sent. The attach button stays disabled until a sticker is previewed.
- **Matched to an emotion:** every sticker names one of five feelings — warm, cheerful, calm, playful, bright — the same five faces as the POC-6 emotion strip, so the sticker can be matched to a face. All five feelings are used.
- **Return/resume:** closing the sheet returns to the shell, and the last sticker is remembered in the one device save (`lastSticker`, a `sticker:<sticker id>:<result>:<date>` string) — attached, previewed, or left unfinished — so the next open says what happened last. A deep link `?sticker=1&pick=<sticker id>` lands on the sticker sheet with that sticker previewed (page query wholly, else liff.state wholly, never a merge); sharing from the sheet carries that deep link through the existing `RTtalk.share` extra query.
- **Item 3 recorded as decided, not reopened:** Shenmue warmth, never a neon — Carl, 2026-12-03 13:44/13:46 CST, his reason verbatim: "Neon signals little personality or human efforts. Users stop at the first signs that a machine's voice is leading". No new colour here: the preview and attached boxes use cedar `#8A6B4F`, already in the palette.
- New self-contained file `js/sticker.js` (self-initialising on DOMContentLoaded, no `app.js` edit), wired in `index.html`, styles appended at the end of `styles.css`. Small additive edit: `js/engine.js` (`lastSticker` in the save, `setLastSticker`, same pattern as the mood's `lastMood`). `js/liff.js` unchanged — the extra-query parameter it already carries serves the sticker link too. No existing character copied — original mascots only, not any existing character. No scenes, no place/person/story, no names. No Flex card sent, no Rich Menu created, set, or changed, no webhook deployed, no push, no broadcast, no notification, no message.
- Tests: **155 passed, 0 failed, 155 total** (143 kept, none weakened — the save-shape assertion extended with the new `lastSticker` field, as the mood extended it with `lastMood` — + 12 new section-37 sticker tests). `node --check` passes on all JS including both vendors. Code pass only — no LINE pass claimed; Carl has not been asked to test.

## Mood / format engine — Spinoff Agenda item 2 — 2026-12-03

Spinoff Agenda item 2 (2026-12-03): one engine that switches format by the mood of the moment, so episodes do not all feel the same: warm-nostalgic, arcade-excitement, exploratory-diorama, playful-chat, plus two more (steady-handoff, quiet-focus). The 50-episode list is a catalogue of spinoff leads, not a build list. This work fills the gap between our own release schedules and users' direct engagements: the same generic test moment renders differently each visit, so there is something fresh to return to between releases. Unverified story / spinoff, fun, exciting, meaningful — not real-life research, not verified, not sourced, unless Carl later asks a question. No build material from it beyond tools-only play/test.

Built, in `poc-9-test/` only, one component — a "Mood — TEST" sheet inside the shell (opened by a "Mood" button in the Today strip, next to Half-card), tools only, no scene:

- **Six moods, six formatTypes, each demonstrated once:** warm-nostalgic — scroll, 60 seconds; arcade-excitement — timed, 20 seconds; exploratory-diorama — diorama, 45 seconds; playful-chat — chat, 45 seconds; steady-handoff — handoff, 60 seconds; quiet-focus — quiet, no timer. A single-format pass does not count.
- **The mood field actually changes format, timing, and HUD:** each mood re-flows the same five step buttons through its own layout class on the sheet (vertical list, single fast row with a big timer, 3-column grid, chat bubbles, handoff row, centred one-at-a-time), runs on its own countdown (none in the quiet mood), and carries its own HUD line. The six HUD lines are all different. The handoff mood cannot finish solo: Shape E needs a partner tap first.
- **The same generic test moment in every mood:** tap shapes A to E in order — the mood changes how the moment is shown, how long it runs, and what the HUD says, never what the moment is. No place, no person, no scene, no story, no names.
- **No new art, no new colour:** the 15-figure strip, mascots MASCOT-01 / MASCOT-02, and the Shenmue warmth palette only. Every mood accent is a hex already in the palette (cedar `#8A6B4F`, tungsten `#FFB85C`, slate twilight `#3A4A5E`, muted sage `#8A9A7B`, mahogany `#6B3A2A`, golden-hour `#E8A85C`). No neon.
- **Return/resume:** closing the sheet returns to the shell, and the last mood run is remembered in the one device save (`lastMood`, a `mood:<mood id>:<result>:<date>` string) — done, timed-out, or left unfinished — so the next open says what happened last. A deep link `?mood=1&format=<mood id>` lands on the mood sheet in that mood (page query wholly, else liff.state wholly, never a merge); sharing from the sheet carries that deep link through the existing `RTtalk.share` extra query.
- New self-contained file `js/mood.js` (self-initialising on DOMContentLoaded, no `app.js` edit), wired in `index.html`, styles appended at the end of `styles.css`. Small additive edit: `js/engine.js` (`lastMood` in the save, `setLastMood`, same pattern as the half-card's `lastHalfcard`). `js/liff.js` unchanged — the extra-query parameter it already carries serves the mood link too. Shenmue warmth, never a neon. No rising sun, no sun/disc/rays/beams/fan/glow, no "neon" word, no "sun" word in the new code/page. TASK logo text-only only, not in this build. No scenes, no place/person/story, no names. No Flex card sent, no Rich Menu created, set, or changed, no webhook deployed, no push, no broadcast, no notification, no message.
- Tests: **143 passed, 0 failed, 143 total** (131 kept, none weakened — the save-shape assertion extended with the new `lastMood` field, as the half-card extended it with `lastHalfcard` — + 12 new section-36 mood tests). `node --check` passes on all JS including both vendors. Code pass only — no LINE pass claimed; Carl has not been asked to test.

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
- **chat_message.write scope: TEST app ticked in console, code now says so — FIXED 2026-12-03.** Live read of the LINE Developers console 2026-12-03 00:16–00:19 CST: the separate test LIFF app `2012800911-VpZqOIqB` has scopes openid, profile, chat_message.write ticked; email not ticked. `js/liff.js` SCOPE_STATUS is now 'ticked on — test app only (console-verified 2026-12-03)' and the Respond sheet shows that, with the console time. The LIVE app's scope remains open, claimed neither way. A tick is not a guarantee a send works — a 403 can still come from elsewhere, and the 403 message now says so plainly.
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

1. **Respond sheet said the scope was "open — claimed neither way" after the console tick.** Stale text in `js/liff.js`. Fixed: SCOPE_STATUS is now 'ticked on — test app only (console-verified 2026-12-03)', the sheet shows the console time 00:16–00:19 CST and that email was not ticked, and the 403 message now says a 403 is not a missing scope tick. Live app scope still open, claimed neither way, named as such in the note.
2. **Bottom shapes D and E cut off, label on top of the ring (screenshot 12:29).** Root cause: the camera zoomed to fill the width only, so when the game area was ~560 px tall (top bar + Today strip + bottom actions on a 390-wide phone) the camera centred on the top half of the 640-tall world and the bottom was never shown; the label, placed 30 px above the live viewport bottom, landed at world y ~470, inside the shape row. Fixed in `js/engine.js`: new `fitZoomFor(w, h)` fits the WHOLE world, width and height (390×560 → 0.875), `layoutScene` centres on the whole world, and `labelYFor` has a floor below the bottom shape plus 28 px clearance, so the label can never sit on a shape again. Shapes A–E are unchanged — same five generic shapes, same spots, same tap behaviour. Tests updated: the old label expectation at 844×zoom 2 (407, inside the shape row) is now 560, and the old scope test now asserts the tick; + 3 new section-26 tests. Re-run: **61 passed, 0 failed, 61 total**; `node --check` passes on all JS. Redeployed to the same endpoint above, poc-9-test/ subpath only; live root Chofu untouched. Stage 2 re-test is NOT started — the LIFF URL goes to Carl only after this fix is done.

## Stage 3 — Today feed screen — 2026-12-03 (Carl: "your call", after Stage 2 PASSED full in LINE 00:48 and 00:52 CST)

Stage 3, filed steps 17–19, built in `poc-9-test/` only, slowly, one component at a time, tools only, no scenes, no new content. The feed was a strip of three buttons; it is now a "Today" screen inside the shell:

- **Feed list (Step 17):** "Today — TEST" screen, explainer "A feed inside the app, not a tab in LINE", three TEST moment cards (chat-bubble cards, newest first: C, B, A), each labelled TEST, each naming only its generic shape — "Shape A — a circle", "Shape B — a square", "Shape C — a triangle". No place, no person, no scene, no story, no names, no jobs.
- **Follow (Step 18):** Follow button per card; followed moments come first (newest first within each group); the follow survives closing and reopening the feed — device-only, in the one `rising-together:v2` namespace.
- **Open a moment (Step 19):** a moment opens its shape in this shell (GO BACK §10 — never a placeholder). The detail says plainly "No scene is built behind this moment — it opens its shape in this shell, and nothing else." "Back to the feed" returns to the list.
- **Return/resume:** the save now remembers the last moment opened (`lastMoment`, same unified save); reopening the feed shows "Welcome back — last moment opened: TEST …".
- **Share / Respond from a moment:** the detail has "Share this moment" (shares that moment's deep link) and "Respond about this moment" (opens the Respond sheet).
- **Deep link lands on that moment:** a shared moment link carries `&moment=<id>` after the hotspot link; opening it lands on that moment's detail in the Today screen. A plain shape share has no `moment=` param, so Stage 2 landings are unchanged.
- **Stage 2 pass intact:** poster, Tap to play, shapes A–E, Respond scope text (ticked ON test app only, LIVE app still open), Share, Return to chat, "Welcome back, Carl" — all asserted by a new test, none changed.
- Tests: **70 passed, 0 failed, 70 total** (61 kept, 2 assertions extended with the new `lastMoment` save field, + 9 new section-27 Stage 3 tests). No test weakened. `node --check` passes on all JS.
- No rising sun, no sun/disc/rays/beams/fan/glow in code or page (sweep 2026-12-03); TASK logo text-only only, not in this build. Stage 3 test is NOT started — the LIFF URL goes to Carl only after this build is done.

## Stage 4 — Surfaces screen — 2026-12-03 (Carl: "Continue please", after Stage 3 PASSED 01:32 CST)

Stage 4, filed steps 20–27, built in `poc-9-test/` only, slowly, one component at a time, tools only, no scenes, no new content. A "Surfaces — TEST" screen inside the shell (opened by a "Surfaces" button in the strip), generic test only:

- **Step 20 Flex (preview only):** HTML rendering of `flex-poc5-test.json` — green hero "Platform test", two body lines, footer buttons "Open the test app" and "Respond" (open in-shell only) and "Send a test ping" with a "NOT sent in this build" label. Labelled "Preview only — this card has NOT been sent. Simulator render NOT run (desktop, held)." No Simulator was run.
- **Step 21 Flex test send:** BLOCKED, NOT SENT. Status line: "Not sent — needs Step 20 to pass first, and Carl's separate go for that send." No send function, no network call.
- **Step 22 Rich Menu (preview only):** the image `rich-menu-poc5-test.png` (2500×1686) with three tiles (Shape A / Shape B / Respond); tapping a tile opens that deep link in this shell only. Status: "Menu NOT created, NOT set — preview of the image only. Current TASK chat menu unchanged."
- **Step 23 Webhook round trip (local test only):** design + stub only, NOT deployed; the live webhook was not touched. A "Test ping (local only)" button runs `js/webhook-stub.js` in-page with fake functions and one fixed fake event id per visit, showing the exact reply text "Test received — this was a platform test, nothing was stored about you beyond the test record below." plus the stored record (hashed user id present, raw user id absent). A second tap with the same event id shows no second reply and no second record. No network.
- **Step 24 scope:** settled for the TEST app — console-verified 2026-12-03 00:16–00:19 CST, test LIFF app 2012800911-VpZqOIqB scopes openid, profile, chat_message.write ticked, email not ticked. The LIVE app 2012800911-7BPP3dHp scope is still open, claimed neither way. The same scope line is shown in the Surfaces screen, from `RTtalk.scopeNote()`.
- **Step 25 Respond:** nothing new built — a "Respond (Step 25)" button opens the existing Respond sheet. The send + arrival in the TASK chat is Carl's phone run.
- **Step 26 Keep Memo trap:** no wording changed. The exact shipped pre-send wording is pinned by a test. Recorded plainly: the filed Step 26 sentence is NOT verbatim in the build — the shipped Respond sheet note carries the same defence in different words. No code can detect Keep Memo — design only, as `js/liff.js` already records.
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

## Respond choices — Your Tell / Your Question / Your Town / Meet — 2026-12-03

Carl, 2026-12-03 23:25 CST, his words, ideas only, not a final spec: "What does respond open up to? Your Tell, Your Question, Your Town / Meet: New Friends or / Invite- networking, meet up, event"

Built, in `poc-9-test/` only. Respond now opens to five choices, in plain adult language. Each choice opens the same Respond composer — up to 500 characters, tick "I choose to send this message to the team", tap Send. The message goes to the chat the visitor opened this from, only when they tick and tap Send. Nothing is sent silently, and nothing is sent from outside LINE. The sent message is the visitor's own words, prefixed with the choice title so the team knows which choice it came from ("Your Tell: ..."); the prefix counts inside the same 500-character clamp.

- **Your Tell** — "Tell your story here — what you saw, and what it meant to you."
- **Your Question** — "Ask a question here — about the place, the story, or the art."
- **Your Town** — "Tell about your town here — your place, your community, and what makes it yours."
- **Meet — New Friends** — "Meet new friends here — say hello to people who like the same places and stories. This is a test choice only — no real friend is matched, and no message goes to anyone but the team."
- **Meet — Invite** — "Invite someone here — networking, a meet up, or an event. Tell the team what you have in mind. This is a test choice only — no real meet up or event is booked, and no real invite is sent."

No real meet up, event, or networking is booked here, no real friend is matched, and no real invite is sent — these are test choices only, in this test app. No outside step, no outside claim. Every Respond button in the shell (bottom bar, Today, Surfaces, Between visits, Welcome, Half-card, Mood, Stickers) resets the sheet to the choices view first; a `?talkback=1` boot open does the same. A choice shows its full sentence as the composer label; "Back to choices" returns to the list.

- New self-contained file `js/respond.js` (choices data, label/prefix helpers, choices/composer switching, delegated reset on every Respond opener), wired in `index.html`, styles appended at the end of `styles.css`. Small additive edits: `js/app.js` (send prefixes the choice title inside the 500-character clamp; the empty check still runs on the visitor's own words first; `?talkback=1` boot resets to choices). Shenmue warmth, never a neon. No "Talk back", no "Get involved" as a label. Share, Return to chat, and Start exploring — TEST unchanged.
- Tests: **172 passed, 0 failed, 172 total** (161 kept, none weakened, + 11 new section-38 Respond-choices tests). `node --check` passes on all JS. Code pass only — no LINE pass claimed; Carl has not been asked to test.

## Core story heroes — four new, moment view renders them — 2026-12-04

All five core stories now have hero art. The four made 2026-12-04, in `poc-9-test/` only:

| File | Story | sha256 |
|---|---|---|
| `img/poc9-test-fence.webp` | The fence trade — snowy fence trade, Chofu 1971, Japanese baker + American parent + child | `c37529e596d2f830c3ae945f336b952a3460ede2125404faf36fa073c9119432` |
| `img/poc9-test-field.webp` | Miki's lost ball — Miki on the open field, Chofu today | `97bafa59c8743fe2be259a2957e9d4e4b7faa79fbcc498c41dae9ef19ffecb88` |
| `img/poc9-test-cafe-wall.webp` | Mrs. Umi's wall of promises — Mrs. Umi's café, Dobuita Street | `265b7eadde824426a4074d7657c231db36f1eb239811d63172ec396c0fff91c7` |
| `img/poc9-test-ridge.webp` | The ridge that gave its soil — Ishinomaki ridge, steward + two neighbours of different skin tones | `e1a072fb13fcd42abd78a1720ba7912f13d6e311d327c21cb2af238bfa8c1b8e` |

Rin's jacket keeps its existing art, `img/poc9-test-main-on-street.webp` (the shell poster and Flex hero). Extra stories stay hero null — no art made for them, no filename invented.

- **Visual check (four new heroes, read one by one, 2026-12-04):** Japanese anime + modern gaming, Shenmue warmth only, no disc, no rays, no beams, no radial fan, no neon, TASK logo only. Balance held: Japanese and other people, mixed and otherwise, all skin tones. Fence trade: main signs 肉まん and パン屋 correct. Café wall: main signs 喫茶, 営業中, ドブ板, 本日の定食 ¥900 correct. Field and ridge: no text in the image.
- **Honest caveats, stated plainly:** fence trade — small background signs contain some garbled characters, not claimed correct; do not crop or use those small signs as text. Café wall — small handwritten meal slips are small and illegible, not claimed correct. The catalogue header note in `js/stories.js` records both caveats.
- **Wiring:** `js/stories.js` sets the four heroes and adds `heroAltFor(shape)` — the alt names the story title and place. The Today moment view (`#today-detail` in `index.html`, wired in `js/app.js`) shows the story's hero at the top of its moment, before the title, full width; a story with no hero shows nothing — the image stays hidden with no src, so no broken image is ever rendered. Welcome-first, Respond, Share, Return to chat, and every other behaviour unchanged.
- Tests: **178 passed, 0 failed, 178 total** (176 kept, none weakened — the null-hero expectations in stories-1 and stories-2 are replaced with the five real heroes, + 2 new section-40 heroes tests: the four new files as real WebP at their measured sha256, and the moment view rendering the hero — element, wiring, style, null fallback). `node --check` passes on all JS (Node v24.22.1). Code pass only — no LINE pass claimed; Carl has not been asked to test.

## First story: Chofu, a visual transformation from Kanto Mura, in four screens — 2026-12-04

Carl's corrections, 2026-12-04, in his words: "the first story has always been set for Chofu, not a written story but a visual transformation from Kanto Mura" (11:28 CST); "not just one screen to tell that story of Chofu" (11:31 CST); "all the informational text that you want to insert should be behind a Help button" (11:30 CST). His exact Welcome line, 2026-12-04 11:04 CST: "Rising Together, brought to you by TASK. Together, Advocate, Serve & Keep." His verdict on the first glance, 10:57 CST: way too busy and overwhelming — NOT a pass. One story does not have to introduce anyone to everything to come.

- **First view:** Welcome first, one line only — Carl's exact line, no panels, no mascots, no actions on the Welcome sheet. One button, "Begin in Chofu".
- **The Chofu sequence, four screens, one visual, one moment, one thing to do per screen** (new module `js/first.js`): 1. Kanto Mura, Chofu — 1971, wide — the fence image, whole. 2. The fence, close — the same fence image, framed close on the fence. 3. Chofu — today, wide — the field image, whole. 4. The field, close — the same field image, framed close on the chalk lines and the ball. Screens 1–3 have Continue; screen 4 has Respond and a quiet More stories link. No new art was made for the sequence — the two Chofu heroes already in the build, seen wide then close. No pills, no shapes, no test lines in the first view: the Today strip, the game, the bottom action bar, and the probe line are hidden by CSS while the body is in first view. The probe still runs; its line is never shown.
- **Help button:** one visible, calm button, top left, TASK logo + the word Help. All informational text lives behind it, in the Help sheet: what Rising Together is, who it is for (the four panels, the two mascots, Respond / Share / Return), and how it works — only when the visitor asks for it. Nothing informational on the first screens, in Welcome, or in the story view.
- **One status line:** the whole first view says "Chofu — from Kanto Mura, 1971, to today." The shape tap and the feed detail open now use one format, "Opened: <title>.", so no screen can say a different story was opened. A plain open starts on the Chofu sequence; a deep link (a shape, a moment, respond) leaves the first view and shows its destination second, after Welcome, as before.
- **The deeper shell is intact:** all 21 stories, all five shapes, all ten Respond choices, all six moods, all eight stickers, all four Welcome panels — behind More stories. Rin and the other stories stay in the build, hidden until the visitor chooses to go deeper, never on the first screens.
- Tests: **183 passed, 0 failed, 183 total** (178 kept, none weakened — the shell, title, Welcome-5, Welcome-first-2/3, and Respond-10 expectations are replaced with equally strict new ones for the first view, + 5 new section-41 first-chofu tests: the four-screen sequence, the page, Help, the one status line / no probe / no test labels / no send, and the deeper shell intact). `node --check` passes on all JS. Code pass only — no LINE pass claimed; Carl has not been asked to test.

## Chofu championship opening — five beats, 36 seconds — 2026-12-06

Creative Brief v1.0, Corrections 002/003/004/005/007, CODEX 001, Sato sole implementation owner. The championship opening is now the first story: Welcome first, then "Begin in Chofu" opens it. The four-screen sequence is preserved unchanged and is reached from this opening's More stories button.

- **Five beats, 36 seconds working reference, not locked** (new module `js/championship.js`, styles in `championship.css`): 1. Room, 10s — the painted room plate, three players from behind, names on jerseys, CHOFU above their heads. 2. Walk, 6s — the painted street plate, Kanto Mura, toward the field. 3. One play, 4s — one simple play only, John hands to Henry, Tony opens the lane, no score claimed. 4. Change, 11s — the camera rises, the place transforms, one fixed field-centre anchor. 5. Today, 5s and hold — the stadium bowl, title only after the arrival reads. Silent first, no dialogue, music, or sound effects. Nothing is sent from this opening.
- **Plates, copied unchanged from the repo root** (no new art generated): `img/chofu-room.jpg` (locker-room painting, 943,206 bytes, sha256 d357de06…), `img/chofu-bowl.jpg` (field-line painting, 270,203 bytes, sha256 9fb39209…), `img/chofu-street.jpg` (296,320 bytes, sha256 171a2808…). The bowl plate is shown cropped to the stadium, so the invented lineman numbers in the lower part of that painting are not shown. The flat diagram plates and the 12-second diagram clip at the repo root are NOT used here.
- **Depiction, stated plainly:** rear views only, names on backs, helmets, no faces, no likeness, no voice, no dialogue. No jersey number is put into this module — the room painting already carries one number on one jersey, from the pre-existing plate; this module adds none. Known defects in the pre-existing room painting, not hidden: all three players read as light-skinned in the painting, while Tony and Henry are Black students — the painting does not depict that, and this build does not claim it does; a future art pass with competent review must fix it. Japanese captions are NOT shown in the experience — Japanese wording needs competent review first; proposed Japanese is drafted in the build report only.
- **Reduced motion:** prefers-reduced-motion, or the Still frames button, gives the same five still frames, advanced by tap, with a dissolve — no auto-advance, no movement animation.
- **Why the opening lives in new files only:** the old story guard in `test/test.js` bans the very words this opening needs (the room, the cast names, the snap) in `index.html`, `styles.css`, `js/app.js`, `js/first.js`, `js/welcome.js`, and the other shell files. Those files are untouched and still pass their guard tests. The opening's words live only in `js/championship.js`, `championship.css`, and the plate filenames, tested on their own terms in section 36.
- Tests: **198 passed, 0 failed, 198 total** (183 kept, none weakened, + 10 new section-36 championship tests: files and plate hashes, beats and timing, elapsed-time mapping, cast, one play, depiction, no send/network/audio/Japanese, page wiring and preserved baseline, fake-document wiring, reduced motion). `node --check` passes on all JS. Code pass only — no LINE pass claimed; Carl has not been asked to test.
- **2026-12-06 fix, confirmed in a real browser (Chromium 131, 390×844):** "Begin in Chofu" opened the opening but Welcome stayed on screen over it, and the room image rendered as a dark rectangle. Two causes, both at source: (1) `js/welcome.js` re-opened Welcome unconditionally after LIFF init resolved and on every `pageshow` — LIFF init in a real browser can resolve after the tap, so Welcome came back over the playing opening. Begin (and Close) now set a shared dismissed flag (`window.RTwelcomeDismissed` / body flag) and both re-open steps are gated on it; the Welcome button still re-opens Welcome on demand and clears the flag. (2) `championship.css` showed the panel as `display:block`, so `.champ-stage` `flex:1` did nothing and the stage collapsed to zero height — the image existed but rendered 0px tall, leaving only the dark panel background. The panel is now `display:flex` in the championship view, with a 220px stage floor, and the room plate uses `object-fit: contain` so all three names (OKABAYASHI / REED / WILLIAMS) are visible instead of the two outer names being cropped off by cover. Real-browser check: Welcome first on load, closed after one Begin tap and still closed at beats 2/5, 3/5, 4/5, through More stories to the four-screen sequence and the deeper shell; the Welcome button re-opens it on demand. Tests: **198 passed, 0 failed** (+ 5 new: welcome-9 pageshow gate, welcome-10 late-LIFF-init gate, champ-11 flex layout, champ-12 dismissed flag + isRunning, champ-13 re-open gate). Code + real-browser check only — no LINE pass claimed.

## Chofu championship opening, revision v2 — 2026-12-06

Carl's LINE verdict 12:08 CST, 6 Dec 2026 (NOT a pass): the v1 room painting showed all three players light-skinned, the walk plate told no story, the play was a flat diagram, the change beat showed a schoolgirl who adds nothing, and the today bowl was a generic American football field. v2 replaces all five beats with new painted plates (v1.31, v1.36). The v1 plates stay on disk unchanged, so section 36 still passes.

- **Room** — `img/chofu-room-v2-2026-12-06.jpg` (1672×941 JPEG, SHA-256 `3f798f2c807e05fb152ad1aa83cf3ecd73ac310f83b404faa63c1963833453b6`): the picture Carl liked, 13:19 CST — two players visibly Black, one visibly Japanese, green lockers, the field through the open door. Faces are visible in this picture, Carl-approved for this picture only (v1.27). School name: fix LATER, per Carl 13:22 CST — no school name is added here.
- **Walk** — `img/chofu-walk-v2-2026-12-06.png` (1536×1024 PNG, SHA-256 `4a6fb60cb3db307abc8b9cdc9ea30ea908c18852380bf663e70d2e0fc6625c04`): Work, verified 13:52 CST. Three players from behind, walking together down a base-housing street toward the field.
- **One play** — `img/chofu-play-v2-2026-12-06.jpg` (1920×1280 JPEG, SHA-256 `5308c764c0491c90ac4f778c8c527fdb1c8974d224d6b78368c9654fb68f95ab`): a full anime painting of the handoff in motion, low sideline view. Caption kept: "One play. John hands to Henry. Tony opens the lane." No score, no yardage, no outcome.
- **Change** — `img/chofu-change-v2-2026-12-06-1.jpg` to `-4.jpg` (800×800 JPEG each), one frame at a time, 2750ms per frame, full plate visible (`object-fit: contain`), so the transformation reads panel to panel: base housing, houses receding, stadium under construction, present-day grand stadium. No schoolgirl image, no crossfade of stills. In stills mode all four frames show at once, in a grid. This is an artistic transition, explicitly NOT a claim the old field occupied the exact modern pitch.
- **Today** — `img/chofu-today-v2-2026-12-06.jpg` (1920×1280 JPEG, SHA-256 `0cc0f873bb2e9ac77b382cd184fe5fa55a43cc4d99962b23e9027a7bd8fe9eb1`): Ajinomoto Stadium as a grand facility — two-tier bowl under a ring roof, soccer pitch, crowd. No goalposts, no yard lines, no linemen.
- **Copy removed:** the user-facing line "The run does not matter" is gone from `js/championship.js` and `championship.css`. The play note is now "No score is claimed. No outcome is claimed."
- **Defects, stated plainly:** Change frame 4 shows a red athletics track around the pitch — Ajinomoto Stadium has no running track; that detail is invented. Change panel 1 mixes American yard lines / goalposts with a soccer centre circle. Change frames are square (800×800), below the 1280×853 landscape minimum, so they are shown with `object-fit: contain`. The Today roof is an open ring, not a fully closed continuous roof, and the bowl and town are dramatized, not a verified architectural likeness of Ajinomoto Stadium. In the Play painting, individual roles cannot be identified (no numbers or names, by direction), the left player's blocking reads partly as a push on the centre player's back, and the centre player's face is slightly visible in profile at small size. The formation record (`PLAY_FORMATION`, `playPosition`, `figureSvg`) is kept, exported, and tested — it is the formation record, not a rendered diagram; the v1 flat diagram renderer and its CSS are retired. Wide plates are shown whole (`object-fit: contain`) in the portrait stage, so nothing at the edges is cut off — the trade-off is dark bands above and below a landscape plate, and the picture reads smaller than a full-bleed cover plate would; portrait re-renders would be needed to fill the stage.
- **Fix found in the render check, 2026-12-06:** the Change beat first shipped with its frame chain cancelled at once — `show()` armed the chain, then `schedule()` cleared it (`schedule` → `clearTimer` → `clearChangeTimer`), so the beat sat on frame 1 for its whole 11 seconds while the beat itself still advanced to Today on time. Fixed the same day: the chain is now armed after `schedule()` in `show()`, and `startChangeChain()` no longer arms a pointless timer once the last frame is showing. The field-centre anchor mark was also softened and confined to the picture area (top/bottom 17%, 2px, 0.35 opacity) — running the full stage height it read as a scratch across the dark bands. Both are pinned by section-38 tests (champ-v2-9, champ-v2-10).
- **What did NOT change:** Welcome first, "Begin in Chofu", the four-screen Chofu-first baseline preserved unchanged and reachable from More stories, and the Welcome-dismissed fix (LIFF-init / pageshow gates, dismissed flag). `index.html`, `first.js`, `welcome.js`, `app.js`, and `styles.css` are untouched by v2.
- Tests: **208 passed, 0 failed, 208 total** (198 kept, none weakened, + 8 new section-37 v2 tests: v2 plate hashes, beats and Change frame timing, removed line, Change frame rendering, stills grid, Play as a painted plate, red-track / artistic-transition disclosure, full-plate contain; + 2 new section-38 tests: Change chain survives entering the beat and advances frame by frame, anchor confined to the picture area). `node --check` passes on all JS. Code pass only — no LINE pass claimed; Carl's LINE review on his phone is still the open gate.
