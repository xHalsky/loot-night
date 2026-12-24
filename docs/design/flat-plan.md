# The flat's plan, the lean's minimap, the hallway

The design chat's spec `claude/loot-night-flat-plan.md` (2026-12-24), built in 0.430.0 (#611). The plan and the minimap in detail: [her.md](her.md), The plan.

**Paweł decided (2026-12-24, 01:37):** the map and the minimap are approved. The corridor behind her and the caught pictures' background are his: a flamingo poster on the wall, the bedroom without a door leaf, only the dark
room with the bed.

## The plan (the design chat's calls, for his review)

- Out of his door, left to right, as the lean scrolls: living room, kitchen, a piece of wall (where every lean starts), bedroom, bathroom. His door stays right behind his chair.
- Who hears him doesn't change. No front door on the sheet (#64). The sight lines 1 2 3 and the hall mirror are gone: the lean has neither.
- His eyes in the webcam flick left for the kitchen. Look only.

## The minimap (the design chat's calls, for his review)

- A darker scrap of the same plan, 108 x 118, in the lean's lower right corner; it replaces the strip of four cells. The beige cone is what the slit really shows, stopped by the walls; the room he looks into is lit and named;
  the arrows show which way he pushes; he is the gold dot.
- **It never shows her, or hints where she is.** The same picture wherever she is (`test/leanflat.py`). No new colours.
- **Case against (given):** a second place to look while the slit is what matters. If testers watch the map instead of the slit, cut it down to the room's name.

## The hallway

- Behind her at the door: `corridor.png`. Behind the caught pictures: his doorway with the bedroom opened from his own corridor picture, so a catch doesn't shut the bedroom from one picture to the next (the design chat's call).
- **The poster is painted out behind the caught pictures** (the build chat's call): her head hides all of it but a corner of the black frame, which looked like a dark square in her hair.
- Her cutouts, their size, their place and their colours are the same pixels as before. They are in `tools/art/caught_cut/`; `caught_pass.py doorway <picture>` puts a new doorway behind them.
- The narrow crack while she walks over and a release's code-drawn doorway still draw the old long hallway (#612, not to build yet).
