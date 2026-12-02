# Q4's stills (#182 to #185): the build draws each of the package's 24 game-screen stills (design/q4/stills/x1) from the
# same clip, the same actions at the same times and the same clip time, through the game's own rules (systems/q4.ts)
# and its port of the drawing (render/page/q4.js); then counts the pixels that differ and writes the pairs side by
# side, x3: test/shots/q4/NAME.png (left the package, right the build) and a sheet test/shots/q4/sheet.png.
# The clips are the reference's (design/q4/page/q4r.js, Q4R_DEMO, Q4R_CLIPS, Q4R_STAMPCLIP), with its scripted pointer.
# Run after npm run build: python3 test/q4stills.py [names...]
import asyncio, base64, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageChops, ImageDraw
REF = 'design/q4/stills/x1'
if not os.path.isdir(REF): sys.exit(REF + ': archived in the git tag design-archive-0.158 (git worktree add /tmp/arch design-archive-0.158, then run from there)')
OUT = 'test/shots/q4'
STILLS = [  # name, clip, T (clip time, s): design/q4/tools/export_q4r.py
  ('01_open', 'open', 0.3), ('02_typing_coin', 'typing', 1.3), ('03_month_full', 'full', 2.25), ('04_sum_stamp_lands', 'sum', 2.9),
  ('05_sum_bills_fly', 'sum', 3.05), ('06_report_done', 'save', 7.75), ('07_save_paper', 'save', 8.3), ('08_first_hire', 'macros', 9.55),
  ('09_intern_typing', 'macros', 11.55), ('10_golden_cell', 'golden', 0.9), ('11_crunch_time', 'golden', 2.75),
  ('12_promotion_mail_opens', 'promo', 2.33), ('13_promotion_mail', 'promo', 2.8), ('14_promotion_approved', 'promo', 4.3),
  ('15_mail_crumples', 'promo', 6.5), ('16_mail_into_the_bin', 'promo', 6.68), ('17_new_toys', 'promo', 8.6),
  ('18_later_fill_down', 'later', 1.6), ('19_later_sort_flap', 'later', 3.2), ('20_later_pivot_golden', 'later', 4.4),
  ('21_stamp_CHECKED', 'CHECKED', 1.15), ('22_stamp_TIDY', 'TIDY', 1.15), ('23_stamp_BALANCED', 'BALANCED', 1.15), ('24_stamp_AUDIT-PROOF', 'AUDIT-PROOF', 1.22),
]
# the reference's clips, as it has them
CLIPS = r'''
const hash = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const q4rVal = (sheet, i) => 180 + Math.floor(hash(i + 1, sheet + 3, 77) * 2300);
const DEMO = (() => {
  const E = [], at = (t, a, o = {}) => E.push({ t, a, ...o });
  for (const t of [0.7, 0.98, 1.26, 1.54, 1.82]) at(t, 'type', { x: 96, y: 104 });
  at(2.4, 'sum', { x: 86, y: 142 });
  [3.6, 3.82, 4.04, 4.26, 4.48].forEach((t, k) => at(t, 'type', { k: 'JKLJK'[k] }));
  at(5.0, 'sum', { k: 'Space', stamp: 'none' });
  [5.5, 5.72, 5.94, 6.16, 6.38].forEach((t, k) => at(t, 'type', { k: 'LKJLK'[k] }));
  at(6.9, 'sum', { k: 'Space', stamp: 'TIDY' });
  at(7.85, 'save', { k: 'Ctrl+S' });
  at(8.6, 'type', { k: 'J' }); at(8.85, 'type', { k: 'K' });
  at(9.4, 'buy', { id: 'intern', x: 438, y: 142 });
  [10.0, 10.22, 10.44].forEach((t, k) => at(t, 'type', { k: 'LJK'[k] }));
  return E;
})();
const FULL = (cols) => { const a = Array(15).fill(0); for (let i = 0; i < cols * 5; i++) a[i] = q4rVal(0, i); return a; };
const CL = {
  open: { ev: () => DEMO, from: 0, to: 0.6, hold: 0.6 }, typing: { ev: () => DEMO, from: 0.55, to: 2.0, hold: 0.5 }, full: { ev: () => DEMO, from: 1.95, to: 2.3, hold: 1.4 }, sum: { ev: () => DEMO, from: 2.2, to: 3.4, hold: 0.8 },
  save: { ev: () => DEMO, from: 6.7, to: 8.9, hold: 0.8 }, macros: { ev: () => DEMO, from: 8.4, to: 12.4, hold: 0.8 },
  golden: { ev: () => { const E = [{ t: 1.6, a: 'gold', x: 138, y: 82 }]; [2.3, 2.5, 2.7, 2.9, 3.1, 3.3, 3.5].forEach((t, k) => E.push({ t, a: 'type', k: 'JKLJKLJ'[k] })); return E; },
    sc: { init: { cells: [1204, 980, 1415, 760, 2210, 1532, 0, 0, 0, 0, 0, 0, 0, 0, 0], sums: ['CHECKED'], wallet: 14.2, life: 14.2, lastIn: -1, own: { intern: 0 } }, gold: [{ t: 0.2, i: 5, out: 'crunch' }], tin: -4 }, from: 0, to: 4.8, hold: 0.8 },
  promo: { ev: () => [{ t: 0.6, a: 'sum', stamp: 'TIDY', x: 190, y: 142 }, { t: 6.4, a: 'closePromo', x: 270, y: 79 }, { t: 7.3, a: 'save', k: 'Ctrl+S' }, { t: 8.1, a: 'type', k: 'J' }, { t: 8.35, a: 'type', k: 'K' }],
    sc: { init: { cells: FULL(3), sums: ['CHECKED', 'none'], wallet: 41.6, life: 70.4, lastIn: -1, own: { intern: 1 }, saves: 1, sheet: 1 }, tin: -3, firstSum: false }, from: 0, to: 9.6, hold: 1 },
  later: { ev: () => [{ t: 0.5, a: 'type', k: 'J' }, { t: 0.75, a: 'type', k: 'K' }, { t: 1.4, a: 'fill', k: 'Ctrl+D' }, { t: 2.0, a: 'sum', k: 'Space', stamp: 'none' }, { t: 2.9, a: 'sort', x: 165, y: 31 }, { t: 3.5, a: 'pivot', x: 258, y: 31 }, { t: 3.8, a: 'pivot', x: 258, y: 31 }],
    sc: { init: { title: 2, own: { intern: 3, vlookup: 1 }, internNext: 3.2, cells: [1204, 980, 1415, 760, 2210, 610, 0, 0, 0, 0, 0, 0, 0, 0, 0], sums: ['TIDY'], wallet: 212.4, life: 688, lastIn: -1, saves: 14, sheet: 14, sortCharge: 0.8 }, tin: -2, noPromo: true, gold: [{ t: 4.2, i: 3, out: 'bonus' }], firstSum: false }, from: 0, to: 5.6, hold: 1 },
};
const STAMP = (st) => ({ ev: () => [{ t: 0.6, a: 'sum', stamp: st, x: 190, y: 142 }], sc: { init: { cells: FULL(3), sums: ['CHECKED', 'none'], wallet: 26, life: 31, own: { intern: 1 }, internNext: 99, lastIn: -1 }, tin: -6, noPromo: true, firstSum: false }, from: 0, to: st === 'AUDIT-PROOF' ? 3.4 : 2.9, hold: 0.6 });
const clip = (id) => CL[id] || STAMP(id);
const ptrAt = (evs, T) => {   // the reference's q4rPtr: the scripted pointer glides to each click 0.35 s ahead of it
  const ms = evs.filter((e) => e.x != null).sort((a, b) => a.t - b.t); if (!ms.length) return null;
  let p = [300, 150];
  for (const e of ms) { if (e.t <= T) { p = [e.x, e.y]; continue; } if (T >= e.t - 0.35) { const k = Math.min(1, Math.max(0, (T - (e.t - 0.35)) / 0.3)), s = k * k * (3 - 2 * k); p = [p[0] + (e.x - p[0]) * s, p[1] + (e.y - p[1]) * s]; } break; }
  return { x: p[0], y: p[1], down: ms.some((e) => T >= e.t - 0.02 && T < e.t + 0.08) };
};
'''
DRAW = '''([id, T]) => {''' + CLIPS + '''
  const L = window.__lootnight, h = L.q4(), c = clip(id), sc = c.sc || {}, I = sc.init || {};
  L.S.g.night.clock = 20 * 60 + 6;   // the reference's mail says Sent: Mon 20:06
  h.scene({ ...I, tin: sc.tin ?? 0, gold: sc.gold || [], firstSum: sc.firstSum, noPromo: sc.noPromo });
  const tc = T - c.from, span = c.to - c.from + c.hold, k = ((tc % span) + span) % span, Tc = Math.min(c.from + k, c.to);   // the reference's clock, float for float
  h.play(c.ev().map((e) => ({ ...e })), Tc);
  return h.draw(tc, ptrAt(c.ev(), Tc));
}'''
async def main():
    want = sys.argv[1:]
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
        GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(300); await pg.evaluate(GO, ['howtoClose', None])
        await pg.evaluate("() => { const g = window.__lootnight.S.g; g.paused = true; }")
        await pg.wait_for_timeout(1500)   # the fonts
        rows, total = [], 0
        for name, clip, T in STILLS:
            if want and not any(w in name for w in want): continue
            d = await pg.evaluate(DRAW, [clip, T])
            mine = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
            ref = Image.open(f'{REF}/{name}.png').convert('RGB')
            diff = ImageChops.difference(ref, mine).convert('L').point(lambda v: 255 if v else 0)
            n = sum(1 for v in diff.getdata() if v)
            total += n
            pair = Image.new('RGB', (474 * 2 + 6, 232), (40, 40, 40)); pair.paste(ref, (0, 0)); pair.paste(mine, (480, 0))
            pair.resize((pair.width * 3, pair.height * 3), Image.NEAREST).save(f'{OUT}/{name}.png')
            mine.save(f'{OUT}/{name}_build_x1.png')
            if n: Image.composite(Image.new('RGB', ref.size, (255, 0, 255)), ref, diff).resize((474 * 2, 232 * 2), Image.NEAREST).save(f'{OUT}/{name}_diff.png')
            rows.append((name, pair, n))
            print(f'{name:28s} {n:6d} px differ')
        if rows:
            sheet = Image.new('RGB', (954, len(rows) * 250), (20, 20, 20)); dr = ImageDraw.Draw(sheet)
            for k, (name, pair, n) in enumerate(rows): sheet.paste(pair, (0, k * 250 + 16)); dr.text((4, k * 250 + 2), f'{name}: package left, build right; {n} px differ', fill=(230, 230, 230))
            sheet.save(f'{OUT}/sheet.png')
        print('total', total, 'px;', 'errors', errs)
        await b.close()
asyncio.run(main())
