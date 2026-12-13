# The bag dims what the selected hero can't wear (#435)

Copied from the design chat's spec `claude/loot-night-class-dim.md` (its handoff block is on #435); the As built section is the build's.
Mock: https://claude.ai/artifact/HEDpHuFjMNZKBUdaopHNLN (A, B, C; A is the one). Where this disagrees with the decisions log, the log wins.

## 0. Why

A player who never read a class description opens the bag and cannot tell what Dutch can wear. Before this the answer showed only on
hover or pickup: the red outline (0.91.0), the slot ring (0.91.1), the portrait glow (0.92.3). Those stay. This adds an answer that needs
no hover.

**Paweł decided (2026-12-13 16:41):** go with dim. The resolution is too small for the other solutions, and dimming works well enough.

**Parked, not rejected on merit:** the owner crest (options B and C: the hero's head on a 7 x 7 plate on every class item). It crowds a
21 x 21 cell that already has a frame, a power number, a ▲ and a lock, and its class colours collide with rarity colours (ember =
legendary copper, violet = epic arcane). Revisit only if the playtests show testers still asking whose an item is.

## 1. The rule (the design chat's calls, for Paweł's review)

- With hero H selected, a bag item is a **misfit** if H can't wear it. The same test the red outline uses (0.91.0): one test, two looks.
- Class gear (weapons, helms, armor) of another class is a misfit. Boots, rings, trinkets, maps and feathers never are.
- A misfit cell is dimmed: the town's void checker over the cell's floor, icon and power number.
- **Stays at full strength on a dimmed cell:** the rarity frame, the green ▲, the lock, the fresh item's yellow outline, a tutorial blink
  or ring. A dimmed legendary with a ▲ then reads "good, but for someone else". The ▲ keeps its meaning (an upgrade for some hero).
- **Where:** the bag in the dungeon and the Inventory tab in town. Not worn gear, not the item in your hand, not the Treasury row, and not
  the town's service pages (they already dim what "doesn't apply"; the two dims never stack).
- **Changing hero** changes the dim at once. No animation.
- **Input is unchanged:** click, right-click, drag, T, L, the tooltip and the red outline on hover all work on a dimmed cell; the red
  outline draws over the dim.
- Unidentified (?) items follow their slot kind like any other. A downed selected hero follows the same rule.

## 2. What this is not

No owner crest, no new mark, no new colour, no text, no tooltip change, no new callout, no sorting, no hiding, no "Equip best". Not a
gameplay change: the seeded sims stay byte for byte the same.

## As built (0.311.0, #435)

**Step 0** (on #435): the red outline's test was `!canWear(h, it)` inline in `cellOf()` (`render/rpgView.ts`); the services' checker is
an inline loop in `liveServicePanel()` (`render/page/live.js`) over everything inside the frame ring, the frame's inner corners, ▲ and
lock included, on the frame's parity; the cell's order: well, rarity light, frame and corners, icon, power, lock, fresh outline
(`itemCell`, `hud.js`), then the run's ring, ▲, selection, red ring, crumble (`liveCell`, `live.js`); the tutorial on its own canvas.

**Built:** `misfit(h, it)` beside `canWear` (`systems/gear.ts`); `classLooks(ring, hero, item, hovered)` (`render/classDim.ts`) gives a
bag cell both looks, the dim always and the red ring on hover, and `cellOf` takes both from it. The dim is drawn in `itemCell` after
the power number and before the lock: `CLASS_DIM_PATTERN` (`tuning.ts`, `['#.', '.#']`, '#' = void) tiled from the cell's top left over
the inside of the frame ring, skipping the frame's four inner corner pixels. Undimmed cells keep every pixel they had.

**My calls, for Paweł's review:**
- **The Treasury row:** its locked slots hold nothing and are untouched; items in its open slots dim like the rest of the bag (otherwise
  the same staff would dim in slot 29 and not in slot 31).
- **The Town tab's bag never dims:** it shows no hero; the spec names the Inventory tab.
- **The unbanked run's dashed ring stays full,** like the lock (it draws after the dim).
- **The pattern lives in `tuning.ts`** as rows of '#' and '.', read by the view; a sparser one to try: `['#.', '..']`.

**Flags:**
- **Readability at x2 (Chrome stills, `docs/review/classdim/`):** a dimmed epic or legendary reads by its frame (violet, copper) at once.
  The icon reads as a silhouette for filled shapes (robes, plate, helms); thin diagonal lines go all or nothing (a 1 px diagonal at one
  parity keeps every pixel, at the other loses every one), so one blade of the crossed swords stays and the other vanishes. The power
  number does not read. Not lifted.
- **Gear's ghost hand** copies the cell's own pixels at 50%; on a dimmed cell (the hint's item not the selected hero's) the copy is the
  dimmed cell, thinned again.
- **Assumption, verify on a real monitor:** how the 50% checker reads at x2 (the checks are Chrome screenshots). Firefox not verified.
