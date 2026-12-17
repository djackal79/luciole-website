// Plays a full two-house online game against the live `fashion-house` function,
// with both seats driven by the rival-house bot. Also checks that the server
// refuses out-of-turn moves and forged seat tokens. Run: npm run smoke:online
import { botAction } from '../src/engine/bot';
import type { GameState } from '../src/engine/types';

const URL = 'https://arlwezgblzgktpqrorpj.supabase.co/functions/v1/fashion-house';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybHdlemdibHpna3RwcXJvcnBqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxMjU4ODMsImV4cCI6MjEwMTcwMTg4M30.A3QY8RKI8TpRmBPo_hKXX4B8wXgE0OevG7M_bh5O5-s';

async function call(body: Record<string, unknown>) {
  const r = await fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${ANON}` }, body: JSON.stringify(body) });
  return { status: r.status, data: await r.json() };
}
const must = (cond: unknown, msg: string) => { if (!cond) { console.error('FAIL:', msg); process.exit(1); } else console.log('ok  ', msg); };

const a = await call({ op: 'create', name: 'Smoke Test A', role: 'Designer' });
must(a.status === 200 && a.data.token, `create room ${a.data.room}`);
const room = a.data.room as string;
const b = await call({ op: 'join', room, name: 'Smoke Test B', role: 'Buyer' });
must(b.status === 200 && b.data.seat === 'p1', 'second house joins as p1');
const early = await call({ op: 'start', room, token: b.data.token });
must(early.status === 403, 'only the host can start');
const st = await call({ op: 'start', room, token: a.data.token });
must(st.status === 200 && st.data.state.status === 'playing', 'host starts the show');
const wrong = await call({ op: 'act', room, token: b.data.token, action: { type: 'roll' } });
must(wrong.status === 422, `out-of-turn roll refused: "${wrong.data.error}"`);
const forged = await call({ op: 'act', room, token: 'x'.repeat(32), action: { type: 'roll' } });
must(forged.status === 403, 'forged seat token refused');
const resumed = await call({ op: 'resume', room, token: b.data.token });
must(resumed.status === 200 && resumed.data.seat === 'p1', 'seat resumes after a refresh');

const tokens: Record<string, string> = { p0: a.data.token, p1: b.data.token };
let s: GameState = st.data.state;
let n = 0;
const t0 = Date.now();
while (s.status === 'playing' && n < 2000) {
  const seat = s.players[s.current].id;
  const r = await call({ op: 'act', room, token: tokens[seat], action: botAction(s) });
  if (r.status !== 200) { console.error('FAIL: action refused', r.data); process.exit(1); }
  s = r.data.state; n++;
}
must(s.status === 'ended', `game finished after ${n} server actions in ${Math.round((Date.now() - t0) / 1000)}s, round ${s.round}`);
console.log('result', s.players.map((p) => `${p.name}: ${p.prestige}`).join(' · '), '→ winner', s.winners.join(','));
