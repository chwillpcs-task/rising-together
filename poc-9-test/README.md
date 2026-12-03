# Rising Together POC-9 — Anime / Modern-Gaming TEST Shell

**TEST build — tools only, internal review only, not publication, not a design example.**
Built 2026-12-03. Storytime, fun time in LINE: unverified stories, spinoffs, fun, exciting, meaningful. Nothing here is sorted as real-life research unless we later have questions. No research claims in this build.

## What it is

The POC-5 clean shell (five generic painted test shapes A–E in a full-viewport LINE shell, poster first, tap to play, Share / Talk back / Return to chat) with **one added layer only**: anime / modern-gaming TEST art, used as poster/background layers. The five generic shapes are unchanged and still tappable — tap hit-testing is coordinate-based, so the art can never block a tap.

## What changed vs POC-5

- `img/` (new): 8 WebP images (see list below).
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
| `poc9-test-figure-mst02-jp-young-man.webp` (1600×1600) | New 2026-12-03: young Japanese man, very fair skin, MST-02 | Figures strip |
| `poc9-test-figure-mst04-jp-young-woman.webp` (1600×1600) | New 2026-12-03: young Japanese woman, light-medium skin, MST-04 | Figures strip |
| `poc9-test-figure-mst07-mixed.webp` (1600×1600) | New 2026-12-03: young person of mixed Japanese and other heritage, medium-tan skin, MST-07 | Figures strip |
| `poc9-test-figure-mst10.webp` (1600×1600) | New 2026-12-03, REGENERATED 2026-12-03: young person of African heritage, deep dark skin, MST-10 | Figures strip |

All 8 are anime / modern-gaming style: cel-shaded, thick outlines, hard shadows, Shinkai light, Persona 5 energy. No photographs, no likeness, no real people. No figure is a named character.

## MST-10 regeneration (2026-12-03)

The first MST-10 figure was REJECTED before any deploy: it had prominent diagonal golden sun-ray / light beams from the upper-right corner — rising-sun / imperial-flag imagery. Per Carl's standing rule (2026-12-03, his words): "no, you cant do that! its obscene. we still only use TASK. That Japanese imperial flag is dangerous" — TASK logo only, text/logo only, never a rising sun, never imperial-flag rays, never that imagery in any logo, art, or scene. The file was regenerated once (try 1, clean) with an explicit negative prompt: no sun, no sun disc, no sun rays, no light beams, no radial fan, no golden beams, no sunrise, no sunset glow behind the figure, no flag imagery; flat uniform warm orange-brown background, soft rim light on the figure only. The new image was visually inspected by the agent: flat uniform background, no sun, no disc, no rays, no beams, no radial fan, no glow behind the figure. The other 7 images were checked clean and were not regenerated. File replaced in place; sha256 `10f04b731776df3a5b997a962f3cf43ebaa157956508f56dc677029409b3ca95`.

## Visual check (every image, read 2026-12-03)

- Main signs correct in the three street images: らーめん, カラオケ, 居酒屋, あかりマート. Cap reads シブヤ.
- New figures: no text at all in any of the four, so no garbled kanji is possible there. No overlapping text anywhere. No POC-4 defect strings rendered.
- Honest defects, stated plainly: small background posters and shop signs in the alley images are blurred or unreadable — not claimed as correct Japanese; do not crop or use those small signs as text. Emotion strip: cap orientation and hair vary slightly between the five portraits; faces are distinct and readable, but the strip is not yet a single rigged character. The four new portraits are single busts on plain warm backgrounds, not a matched set with the originals.

## Balance note (Carl's standing rule, 2026-12-03)

Find a balance between Japanese and other people, mixed and otherwise. The four POC-9 originals showed one tone only (warm deep-brown skin, MST-08 approx., not measured). The four new figures widen the strip to MST-02, MST-04, MST-07 and MST-10: mixed Japanese and other people, mixed heritage, same anime style. This is a test strip, not a casting claim — tones MST-01, MST-03, MST-05, MST-06, MST-08 (measured) and MST-09 are still not shown in this anime style.

## Community review M-09: BLANK

**Stated plainly: community review M-09 is blank. That is the blocking gap for any public use.** Nothing in this build is approved for publication, outreach, or use as a design example until M-09 is filled.

## Tests run (2026-12-03, Node v24.22.1)

- `node --check` on every JS file including both vendors: **pass** (8 files).
- `node test/test.js`: **58 passed, 0 failed, 58 total** (53 POC-5 tests kept + 5 new POC-9 tests: poster constants/figures/cover-scale; WebP RIFF headers; scene poster-behind-shapes + scrim + coordinate taps; HTML poster + strip agreement with the engine list; poster-as-layer-only sweep).
- Re-run after the MST-10 regeneration (2026-12-03): **58 passed, 0 failed, 58 total** — unchanged; the regenerated WebP passes the RIFF-header test.
- Full-width 100dvh shell, no centred column, no side bars: asserted by the kept POC-5 tests.

## What is NOT proved

- **No browser, phone, or LINE run.** Proof level is code only, not a LINE pass. Nothing here proves how it looks or behaves on a real phone in LINE's real WebView.
- **chat_message.write scope: TEST app ticked in console, code still says open.** Live read of the LINE Developers console 2026-12-03 00:16–00:19 CST: the separate test LIFF app `2012800911-VpZqOIqB` has scopes openid, profile, chat_message.write ticked; email not ticked. `js/liff.js` SCOPE_STATUS is unchanged ('open — claimed neither way') because the tests assert it and this step changed only the LIFF ID/URL — a follow-up is needed to update the scope status in code and tests before relying on Talk back in LINE. The LIVE app's scope remains open, claimed neither way.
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

## Folder

`~/workspace/goals/rising-together/v2/platform/poc-9-test/`
