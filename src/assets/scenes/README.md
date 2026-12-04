# Scenes

Full-picture stills, drawn 1:1 on the battle area (334 x 232 on the grid), already in the Moonwell 32 palette.

- `own/<id>.png` is the final, hand-made art. It wins over the placeholder with no code change.
- `placeholder/<id>.png` is a stand-in made by `tools/art/fakepass.py` from a test image in `tools/art/src/`. It is listed in
  `src/config/placeholders.ts` (`PLACEHOLDER_ART`). **Placeholders never ship publicly:** `npm run build:release` refuses to build
  while a listed asset has no `own/` file, and playtest builds say "placeholder art" on the title's version line.
- The fake pass is not run on final art.
