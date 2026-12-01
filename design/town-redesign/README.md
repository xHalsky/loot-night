# Ravenhold as an isometric diorama: the design package (2026-12-01)

Spec: `claude/loot-night-town-iso.md` in the project (commit a copy as `docs/design/town-iso.md`). Approved by Paweł
(v4, 2026-12-01, "all approved").

## What is here

- `mockC.js`: the approved town's layout and the shared iso kit: the projection (`IS`, `isoP`, `isoInv`), the face
  rasteriser with depth (`polyM`, `faceI`, `faceJ`, `faceTop`, `isoBox`, `roofPyr`, `roofGable`, `withHoles` with the
  `fire` kind), the zones (`cZone`), the sky, the angel's ribs, the cut with the crypt passage (`cCut`), the ground,
  the Defiled Cathedral with its frontal great door (`cCathedral`), the homes (`cPlanHomes`, `cHome`), the plan sheet
  for an unbuilt plot (`cPlanSheet`), the saint, `buildC` (back-to-front order, depth map, hover tags).
- `mockCb.js`: the eight buildings in each row's local frame (`LF`, `lbox`, `lroof`, `lslope`, the props `pCrate`,
  `pBarrel`, `pSack`, `pTable`, `pDummy`, `pRack`, `pAnvil`, `pLamp`, `pBanner`), `cbMerchant` ... `cbTreasury`, the
  frame (`frameC`): sparks and smoke, rain, the crowd placed on this town, the hover halo, the floating trade signs,
  names, one chat bubble, the docked tooltip (`C_TIPS`).
- `common.js`: the mock runner (cached static layer, frame, compose), `tagged`, `planify`, `halo`, `plaque`, `tipBox`,
  `rainFx`, small helpers.
- `crowd_ref.js`: a copy of the crowd chat's reference code (`design/crowd/crowd.js`), only so the mockup can show
  the crowd on this town. The crowd is its own task (see the spec); don't port it from here.
- `mockA.js`, `mockB.js`: the two rejected directions, kept for the record.
- `build.py` bundles the game's page renderer (`src/render/page/ORDER`) with these files into `harness.html`;
  `shoot.py [C Cbuilt Cforge] ` renders stills into `out/` (Playwright, Chrome at `/usr/bin/google-chrome`).
- `out/`: `town_C.png` (the game's state: Library and Treasury unbuilt, Training Grounds hovered),
  `town_Cforge.png` (all built, Salvage Forge hovered), `town_Cbuilt.png` (all built), `close_left_row.png`,
  `close_right_row.png` (x6), `town_C_v1.png` (the first iso pass), `town_A.png`, `town_B.png` (rejected); `_1x` are
  native 334 × 232.

The code is mockup code on the page engine: port it into `src/render/page/` (it already uses the engine's `put`,
`rect`, `poly`, materials, lights, `compose`); its hover, levels and positions come from the page's own fixtures, so
wire them to the game's view model as the build's `liveTown` does today.
