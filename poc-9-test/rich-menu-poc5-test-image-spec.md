# Rich Menu image spec — POC-5 TEST (placeholder, never set)

- File: `rich-menu-poc5-test.png`
- Size: 2500 × 1686 px (large Rich Menu size), PNG, 62,961 bytes
- Generated: 2026-11-29, Python PIL (DejaVu Sans Bold 110 / regular 54). Panel 3 relabelled 2026-12-03 ("Talk back" / "Tap to talk back" → "Respond" / "Tap to respond", same fonts, sizes, colours, positions); panels 1–2 untouched.
- Content: generic placeholder only — no place, no person, no
  photograph, no scene. Three plain labelled panels:
  - Panel 1: x 0–833, background #06C755, "Shape A" / "Tap to open shape A"
  - Panel 2: x 833–1666, background #05A546, "Shape B" / "Tap to open shape B"
  - Panel 3: x 1666–2500, background #038A3E, "Respond" / "Tap to respond"
- Geometry matches `rich-menu-poc5-test.json` exactly: tile widths
  833 + 833 + 834 = 2500, full height 1686, y 0.
- Panel 3 is the `?talkback=1` deep link (GO BACK §5): the Rich Menu
  "Respond" tile opens the LIFF app with the Respond sheet open
  on boot, instead of landing on the locker room / start of the test.
- Status: image EXISTS now (the POC-3 blocker is fixed in this copy).
  The menu itself is still NOT created, NOT uploaded, NOT set, NOT
  aliased in the LINE console — that needs a device test and Carl's go
  for that specific menu. No console action was taken in this task.
- All three URIs equal `RTtalk.buildDeepLink(...)` outputs (see
  test/test.js §13–14): the deep links have one source in code.
