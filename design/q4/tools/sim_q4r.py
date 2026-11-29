import os
import asyncio
from playwright.async_api import async_playwright
JS = r'''(rate) => {
  const out = [];
  for (let seed = 0; seed < 6; seed++) {
    let rs = seed * 9301 + 49297; const rnd = () => (rs = (rs * 9301 + 49297) % 233280) / 233280;
    const roll = () => { let r = rnd(); for (const n of Q4R_ORDER) { r -= Q4R_ST[n].p; if (r < 0) return n; } return 'none'; };
    const gold = []; { let t = 9 + rnd() * 4; while (t < 400) { gold.push({ t, i: Math.floor(rnd() * 15), out: rnd() < 0.6 ? 'bonus' : rnd() < 0.75 ? 'crunch' : 'copy' }); t += 15 + rnd() * 10; } }
    const sc = { gold }, ev = []; const res = { seed, hire: null, jr: null, an: null };
    for (let t = 0.3; t < 400; t += 1 / rate) {
      const S = q4rRun(ev, t, sc);
      if (S.promoOn) { ev.push({ t, a: 'closePromo' }); continue; }
      if (res.hire == null && S.ownOf('intern')) res.hire = +t.toFixed(1);
      if (res.jr == null && S.title >= 1) res.jr = +t.toFixed(1);
      if (res.an == null && S.title >= 2) { res.an = +t.toFixed(1); res.life = S.life.toFixed(0); break; }
      let e = q4rGold(S);
      if (!e && S.fillOk && !S.ready && S.full < 0) e = { a: 'fill' };
      if (!e) { const m = Q4R_MAC.find((m) => S.tShown >= m.at && ['intern', 'vlookup'].includes(m.id) && S.wallet >= S.costOf(m) && (m.id !== 'intern' || S.ownOf('intern') < 4)); if (m) e = { a: 'buy', id: m.id }; }
      if (!e) e = S.cells.includes(null) ? { a: 'type' } : S.ready ? { a: 'save' } : { a: 'type' };
      e.t = t; if (e.a === 'sum') e.stamp = roll(); ev.push(e);
    }
    out.push(res);
  }
  return out;
}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        pg = await b.new_page()
        await pg.goto('file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'page', 'index.html'))); await pg.wait_for_timeout(2500)
        for rate in (3, 4, 6):
            r = await pg.evaluate(JS, rate)
            print('rate', rate, r)
        await b.close()
asyncio.run(main())
