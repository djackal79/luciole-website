// Plays 1,000 random games through the engine and checks that no card or token is ever lost and every game ends.
// Run from the game folder: node tests/random-games.mjs
import * as E from "../engine.js";
import { cardPower, cardVenue } from "../data/game-data.js";
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const stats = { games: 0, turns: 0, steps: {}, wins: {} , stuck:0};
for (let g = 0; g < 1000; g++) {
  const n = 3 + (g % 6);
  const s = E.newGame(Array.from({ length: n }, (_, i) => "P" + i), rnd);
  let guard = 0;
  while (s.winner === null && guard++ < 5000) {
    const st = s.step; stats.steps[st.kind] = (stats.steps[st.kind] || 0) + 1;
    switch (st.kind) {
      case "power": { const ok = E.playableNow(s); if (ok.length && rnd() < 0.6) E.playMine(s, pick(ok), rnd); else E.skipPower(s); break; }
      case "token": E.takeToken(s, st.any ? pick(s.pool) : st.animal); break;
      case "target": { const vs = s.players.map((p, i) => i).filter((i) => i !== s.cur && s.players[i].hand.length); const v = pick(vs); E.chooseTarget(s, v, pick(s.players[v].hand).n); break; }
      case "react": E.react(s, pick(["allow", st.canOvation && "ovation", st.canClap && "clap_back"].filter(Boolean))); break;
      case "clap_pick": E.clapPick(s, pick(s.players[st.a.to].hand).n); break;
      case "cash": { const pr = E.cashPairs(s); if (pr.length) E.cash(s, ...pick(pr)); else E.doneCashing(s); break; }
      case "before_draw": if (rnd() < 0.5) E.playIntermission(s, pick(E.intermissionHolders(s))); else E.noIntermission(s); break;
      case "draw": if (E.canWarmUp(s) && rnd() < 0.5) E.warmUp(s, rnd); else E.draw(s, rnd); break;
      case "second_crack": E.secondCrack(s, rnd() < 0.5, rnd); break;
      case "warm_up": E.warmUpPick(s, pick(st.cards)); break;
      case "after_draw": { const o = E.afterDrawOptions(s); if (rnd() < 0.5) { const x = pick(o); E.playAfterDraw(s, x.by, x.power); } else E.noAfterDraw(s); break; }
      case "stare_off": E.stareOff(s, pick(["performer", "giggler"])); break;
      case "perform": { const r = rnd(); if (r < 0.05) E.passPrompt(s, rnd); else if (r < 0.08) E.refused(s);
        else if (s.turn.prompt.venue === "TR" && s.turn.mime === null) E.performed(s, { right: E.bonusCandidates(s).filter(() => rnd() < 0.5) }, rnd);
        else { const c = E.bonusCandidates(s); E.performed(s, { winner: rnd() < 0.6 ? pick(c) : null }, rnd); } break; }
      case "stage_left": E.stageLeftPick(s, pick(s.players[st.order[st.at]].hand).n); break;
      default: throw new Error("unknown step " + st.kind);
    }
    if (!E.cardsAccounted(s)) throw new Error("cards lost at step " + st.kind + " game " + g);
    const toks = s.pool.length + s.players.reduce((a, p) => a + p.tokens.length, 0);
    if (toks !== 13) throw new Error("tokens lost");
    JSON.parse(JSON.stringify(s));
  }
  if (s.winner === null) stats.stuck++;
  stats.games++; stats.turns += s.turnNo; stats.wins[n] = (stats.wins[n] || 0) + s.turnNo;
}
if (stats.stuck) throw new Error(`${stats.stuck} games never ended`);
console.log(`${stats.games} games, ${(stats.turns / stats.games).toFixed(1)} turns on average, no cards or tokens lost.`);
