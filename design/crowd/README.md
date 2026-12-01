# Ravenhold's crowd: the design package (2026-12-01)

Spec: `claude/loot-night-town-crowd.md` in the project (commit a copy as `docs/design/town-crowd.md`).
Canvas: https://claude.ai/artifact/UfHyLhu6ZBmcZbwRGiYvRw (Now, A, B, C, and A to C close up).

- `crowd.js`: the reference code, written on top of the v2 samples page's renderer (`aoj.js` era: `townLife`,
  `townRain`, `outline`, `put`, `putI`, `text`, `routePos`, `mulEllipse`, `shadowU`). Port it into the page engine
  after `aoj.js`; do not ship it as is. What to take from it, by direction:
  - all: `MMO_LINES`, `RAR`, `PLAYERS`, `P_ROUTES`, `PORTAL_RUNNER`, `playerPos`, the chat scheduler (rewrite
    `chatSchedule` / `chatAt` as a runtime scheduler on `Math.random`, rules in the spec), `chatBubble`, the frame
    order in `townCrowd` (people after the rain, sorted by their feet, contact shadows, the actor pass, then the UI).
  - A: `npcA`, `playerFig(..., 'small')`, `glowOutline`, bubble style `A`.
  - B: `npcB`, `playerFig(..., 'big')`, `nameTag` with the declutter in `townCrowd`, bubble style `B`.
  - C: `npcA` for the townsfolk, `playerFig(..., 'big')`, `aura`, `reflect`, `playerLight` (k 1.1), bubble style `C`.
- `stills/`: the town at t 7 and t 17 for Now, A, B and C (x3), and each direction's court and plaza close up (x6).
- `loops/`: the same as 24 s animated WebP loops at x1 (scale them x3 / x6 with nearest-neighbour to compare).
