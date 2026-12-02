# Text atlases (#247)

The game draws no browser text. `bake.py` cuts every face from its font file with FreeType in mono mode (no
anti-aliasing, no hinting) at the size the game uses, and writes:

- `src/assets/glyphs/<face>.png` and `<face>.json`: a 1-bit atlas and its table (advance, offsets, kerning). Committed.
- `src/text/glyphs.gen.ts`: the same bits as a base64 string, what the game draws from. Generated; do not edit.

    pip install --break-system-packages freetype-py uharfbuzz fonttools brotli pillow
    python3 tools/fonts/bake.py            # bake all faces
    python3 tools/fonts/bake.py --report   # which characters each pixel face lacks (versus the non-ASCII in src/)
    python3 tools/fonts/compare.py         # every pixel face's glyphs against Chrome's own render (Chrome at /usr/bin/google-chrome)

Faces and sizes are listed at the top of `bake.py` (`PIXEL`, `DISPLAY`). To add a face or a size: add it there, bake, commit
the three outputs. The woff2 files in `src/assets/fonts/` are the baker's input only; nothing loads them at runtime.

## Checking another browser (Firefox, Opera, Safari, Edge)

    npx tsx test/atlas.ts                       # the bits and the layout rules (no browser)
    python3 test/fonts.py now /path/to/chromium # Chromium-family: any scale, prints "text hash"

For a browser Playwright cannot drive: open `dist/index.html`, press F1 (the last line says `text: atlas`), and at browser zoom
100 %, 125 %, 150 %, 200 % compare the taskbar's tooltips (hover Age of Judgment, Excel, Sleep): the letters must be
identical at every zoom, only scaled by whole pixels. `test/fonts.py` prints a `text hash` for Chrome at ratio 1; the same
page in another browser must give the same crops.
