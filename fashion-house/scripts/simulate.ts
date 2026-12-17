// Balance simulator: plays many 4-bot games through the real reducer and reports
// game length, role balance and how often each space matters.
// Run: npx vite-node scripts/simulate.ts [games]
import { createLobby, addPlayer, startGame, applyAction, currentPlayer, ranking } from '../src/engine/engine';
import { botAction } from '../src/engine/bot';
import { ROLES, SPACES, RULES } from '../src/engine/data';
import type { GameState } from '../src/engine/types';

const N = Number(process.argv[2] ?? 2000);
// Seconds a real person spends per turn, by the scene they land on (roll + choose + scene + continue).
const SECS: Record<string, number> = {
  maison: 25, inspiration: 45, fabric: 45, studio: 90, sampling: 45, buyer: 50, celebrity: 60,
  retail: 40, event: 30, shoot: 70, fashionWeek: 100, awards: 45,
  market: 50, archive: 45, gala: 60, collab: 60, atelier: 50, press: 45, vintage: 45, // new kinds
};
const roles = ROLES.map((r) => r.id);
let rounds = 0, minutes = 0, endedByGoal = 0, turns = 0;
const wins: Record<string, number> = {}; const seats = [0, 0, 0, 0];
const land: Record<string, number> = {}; const shows: number[] = []; const fin: number[] = [];
const minsList: number[] = []; const srcs: Record<string, number> = {}; const diag: Record<string, number> = {}; let leaderHeld = 0, closeGames = 0; let built = 0, done = 0, deadline = 0;
let rng = 12345; const r = () => ((rng = (rng * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

for (let g = 0; g < N; g++) {
  let s: GameState = createLobby(1000 + g);
  const order = [...roles].sort(() => r() - 0.5).slice(0, Number(process.argv[3] ?? 4));
  order.forEach((role, i) => (s = addPlayer(s, { name: `B${i}`, role, isBot: true })));
  s = startGame(s, 0);
  let secs = 0, safety = 0; let lead2: string | null = null;
  while (s.status === 'playing' && safety++ < 20000) {
    const before = s.pending;
    const pre = s.players.map((p) => p.prestige); const nb = s.notice?.n ?? 0;
    const a = botAction(s, r);
    if (before && (before.kind === 'fashionWeek' || before.kind === 'studio')) { const key = before.kind + ':' + a.type; diag[key] = (diag[key] ?? 0) + 1; if (a.type==='pass' && before.kind==='studio') diag['studioPassMoney<'+ (currentPlayer(s).dollars<8?'8':'ok')] = (diag['studioPassMoney<'+(currentPlayer(s).dollars<8?'8':'ok')]??0)+1; }
    s = applyAction(s, currentPlayer(s).id, a, 0);
    if (!lead2 && s.round === s.seasonRounds * 2 + 1) lead2 = ranking(s)[0].id;
    const src = (s.notice?.n ?? 0) !== nb ? (s.notice!.title.startsWith('Commission') ? 'commission✓' : 'season') : (before?.kind ?? 'roll');
    s.players.forEach((p, i) => { const d = p.prestige - pre[i]; if (d) srcs[src] = (srcs[src] ?? 0) + d; });
    if (before?.kind === 'move' && s.space != null) {
      const k = SPACES[s.space].kind; land[k] = (land[k] ?? 0) + 1; secs += SECS[k] ?? 50; turns++;
    }
  }
  rounds += s.round; if (s.finalRound) endedByGoal++;
  minutes += secs / 60; minsList.push(secs / 60);
  const w = ranking(s)[0]; if (lead2 === w.id) leaderHeld++;
  const fr = ranking(s); closeGames += fr[0].prestige - fr[1].prestige <= 10 ? 1 : 0; wins[w.role] = (wins[w.role] ?? 0) + 1; seats[s.players.indexOf(w)]++;
  built += s.players.reduce((a, p) => a + p.collections.length, 0) / 4; done += s.players.reduce((a, p) => a + p.completed.length, 0) / 4;
  const sc = ranking(s); deadline += sc[0].prestige - sc[1].prestige;
  shows.push(s.players.reduce((a, p) => a + p.collections.filter((c) => c.shown).length, 0) / 4);
  fin.push(...s.players.map((p) => p.prestige));
}
const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
minsList.sort((a, b) => a - b);
console.log(JSON.stringify({
  games: N, players: Number(process.argv[3] ?? 4),
  avgRounds: +(rounds / N).toFixed(1), endedByGoalPct: Math.round((endedByGoal / N) * 100),
  minutes: { avg: Math.round(minutes / N), p10: Math.round(minsList[Math.floor(N * 0.1)]), p90: Math.round(minsList[Math.floor(N * 0.9)]) },
  winsByRolePct: Object.fromEntries(Object.entries(wins).map(([k, v]) => [k, Math.round((v / N) * 100)])),
  winsBySeatPct: seats.map((v) => Math.round((v / N) * 100)),
  leaderAfterSeason2WinsPct: Math.round(leaderHeld / N * 100), closeGamesPct: Math.round(closeGames / N * 100), showsPerPlayer: +avg(shows).toFixed(1), builtPerPlayer: +(built / N).toFixed(1), commissionsDone: +(done / N).toFixed(1), winMargin: +(deadline / N).toFixed(1),
  prestigeSourcesPct: (() => { const t = Object.values(srcs).reduce((a, b) => a + b, 0); return Object.fromEntries(Object.entries(srcs).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round((v / t) * 100)])); })(), avgFinalPrestige: Math.round(avg(fin)),
  landingsPct: Object.fromEntries(Object.entries(land).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round((v / turns) * 100)])),
}, null, 1));
