// A town's crowd for the chat's checks: the soak's walkers (test/townchat.ts), who move between the street, the square and the doors. A crowd
// that stands still runs out of things to say after about 8 minutes, and every measure after that is wrong.
import * as C from '../../src/systems/townchat';
import { townReset } from '../../src/ui/prefs';
const PLACES = ['street', 'street', 'street', 'street', 'square', 'gate', 'door:merchant', 'door:auction', 'door:appraiser', 'door:forge', 'door:treasury', 'door:inn'];
const CTX = { names: { appraiser: 'Appraiser', auction: 'Auction House', merchant: 'Merchant', forge: 'Salvage Forge', inn: 'Inn', treasury: 'Treasury' } };
const mulberry = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** The turns said in `secs` of town: when, and the line (a thread's answers are not turns of their own). */
export function walk(seed: number, secs: number): { t: number; line: string }[] {
  townReset(seed); C.townChatReset(); const R = mulberry(seed), out: { t: number; line: string }[] = [];
  const st = C.townCast(0).members.map(m => ({ m, place: m.gate != null ? 'gate' : m.dance ? 'square' : PLACES[Math.floor(R() * PLACES.length)], x: 150 + R() * 340, y: 90 + R() * 190, until: 40, moveAt: R() * 20 }));
  for (let t = 0; t < secs; t += 0.05) {
    for (const s of st) if (t >= s.moveAt && s.m.gate == null && !s.m.dance) { s.place = PLACES[Math.floor(R() * PLACES.length)]; s.x = 120 + R() * 400; s.y = 90 + R() * 200; s.moveAt = t + 8 + R() * 25; s.until = R() < 0.15 ? 3 : 30; }
    const before = C.state.cur; C.tick(t, st.map(s => ({ p: s.m, x: s.x, y: s.y, vis: R() > 0.02, steps: false, until: s.until, place: s.place })), () => R() > 0.06, false, CTX);
    const cur = C.state.cur; if (cur && cur !== before && !cur.idx) out.push({ t, line: cur.line });
  }
  return out;
}
