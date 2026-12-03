# POC-5 — Tools present as named prepared / held tools, 2026-11-29

**Build:** `poc-5-clean-shell/` — clean shell test, tools themselves only.
**Status:** TEST, internal review only, not publication. No scene content
is built from any tool below: the tools are named here, with their
licence notes, so the team knows what is prepared or held. Nothing in
this build is a place, a person, a name, a neighbour, a locker, a
tunnel, a field, or a job.

Status words: **IN USE** = in code in this test build (code only, never
proved in LINE). **PREPARED** = designed in detail, not built.
**HELD** = evaluated and available but not chosen / not in this build.

## In this build

| Tool | Version | Licence | Status | Note |
|---|---|---|---|---|
| Phaser 3 | 3.80.1 vendored, 1,181,917 bytes | MIT, open source (as recorded; licence file not re-read in this pass) | **IN USE** | `vendor/phaser.min.js`. Walkable-canvas engine used here only to draw five generic test shapes. No CDN, no WASM, no Service Worker. |
| LIFF SDK v2 | 2.32.0 vendored, 129,979 bytes | LINE SDK terms — NOT VERIFIED in any source read | **IN USE** | `vendor/liff-sdk.js`. Guarded `liff.init`, `isInClient`, `shareTargetPicker`, `closeWindow`, `sendMessages`, `getProfile`, `getFriendship`, deep links via `liff.state`. |

## Prepared — designed, not built in this test

| Tool | Version | Licence | Status | Note |
|---|---|---|---|---|
| Tiled (tile-map editor) | Not pinned | Editor GPL-2.0-or-later; TMX/TSX format and libraries BSD — using exported maps does not GPL the game (as recorded) | **PREPARED** | Method only: author in Tiled, export JSON, load with Phaser `tilemapTiledJSON`. No Tiled map exists in this build; the test shapes are hand-drawn, not a map. Authoring-only (desktop). |
| ink + inkjs (branching narrative) | Not pinned | MIT (ink, Inky, inkjs) | **PREPARED** | Method only: Inky exports compiled JSON, inkjs runs it client-side. No ink JSON and no inkjs in this build; there is no dialogue to branch. |
| EasyStar.js (A* pathfinding) | Not pinned, about 7 KB minified | MIT, commercial use OK | **PREPARED** | Method only: async A* on a 2D grid fed from a collision layer. No pathfinding in this build; the test shapes do not move. Pure JS, vendored if ever used. |
| localForage (async storage) | Not pinned | Apache 2.0 | **PREPARED** | Method only: IndexedDB first, falls back to WebSQL/localStorage; versioned key, export/import backup. This test uses plain `localStorage` directly (`rising-together:poc5-test`); localForage is the upgrade path, not yet in code. |
| DotGothic16 (Fontworks) | Not pinned | SIL OFL 1.1 | **PREPARED** | The Japanese text face for the app: hiragana, katakana, about 6,700 kanji in a pixel face. Not embedded in this test; system fonts only. Font vendored locally with its licence file when used. |

## Held — evaluated, not in this build

| Tool | Version | Licence | Status | Note |
|---|---|---|---|---|
| MelonJS | Not pinned | MIT, open source | **HELD — not in build** | Alternative engine, not chosen: WebGPU → WebGL2 → Canvas2D fallback, first-class Tiled, polygon physics. Pick over Phaser only if isometric Tiled maps + Canvas fallback matter more than community/examples. No MelonJS code in this build. |
| Pixelorama (pixel-art editor) | Not pinned; free, optional $9.99 Steam (as recorded) | MIT, free | **HELD** | Authoring-only pixel-art editor. No pixel-art pipeline in this test; the shapes are drawn in code. Aseprite-vs-Pixelorama choice still open. |
| Kenney asset packs | Not pinned | CC0; commercial OK; do NOT use the Kenney logo (as recorded) | **HELD** | Safest default art stack (tiles, characters, UI, audio, fonts). No Kenney asset is used in this build; no packs downloaded. Verify the licence on the exact pack page before any download. |

## Cut — correctly absent

- **Service Workers / offline PWA caching / push:** REJECTED outright — unsupported in the LIFF browser. Asserted absent in `test/test.js`.
- **Downloads / Add to Home Screen:** CUT. No download attribute, no manifest, no home-screen icon in this build. Asserted absent in `test/test.js`.
- **MelonJS:** HELD, not in build (see above) — named here, no code.
