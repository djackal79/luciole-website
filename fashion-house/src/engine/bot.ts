// Rival houses for solo play, and the players in the balance simulator.
// Bots only ever choose legal actions through the same reducer as people.

import { SPACES, SILHOUETTES, FABRICS, STYLES, MUSES, CELEBRITIES, RULES, byId } from './data';
import { buildCost, collectionScore, currentPlayer, fabricPrice, trendMatches } from './engine';
import type { Action, Collection, GameState, Player } from './types';

type Rand = () => number;

function bestBuild(s: GameState, p: Player) {
  let best: { silhouette: string; fabric: string; style: string; value: number } | null = null;
  for (const sil of SILHOUETTES) for (const fab of FABRICS) for (const sty of STYLES) {
    const cost = buildCost(p, fab.id);
    if (cost > p.dollars) continue;
    const c = { silhouette: sil.id, fabric: fab.id, style: sty.id };
    let value = collectionScore(sil.id, fab.id, sty.id).total;
    value += p.muses.filter((m) => byId(MUSES, m).style === sty.id).length * RULES.museBonus;
    if (trendMatches(s.trend, c)) value += 2; // trends move, so half weight
    value -= cost * 0.35;
    if (!best || value > best.value) best = { ...c, value };
  }
  return best;
}

function bestShow(p: Player, s: GameState): Collection | undefined {
  const unshown = p.collections.filter((c) => !c.shown);
  const val = (c: Collection) => c.score + (trendMatches(s.trend, c) ? 4 : 0) + p.muses.filter((m) => byId(MUSES, m).style === c.style).length * 2;
  return unshown.sort((a, b) => val(b) - val(a))[0];
}

function spaceValue(s: GameState, p: Player, index: number): number {
  const k = SPACES[index].kind;
  const unshown = p.collections.filter((c) => !c.shown).length;
  switch (k) {
    case 'studio': return unshown < RULES.maxCollections && p.dollars >= 7 ? 8 : 1;
    case 'fashionWeek': return unshown ? 10 : 0;
    case 'buyer': return 5;
    case 'maison': return 5;
    case 'celebrity': return p.collections.length ? 6 : 2;
    case 'retail': return p.boutiques < RULES.maxBoutiques && p.dollars >= 20 ? 5 : 0;
    case 'sampling': return unshown && p.dollars >= RULES.sampleCost ? 4 : 0;
    case 'fabric': return p.dollars >= 8 ? 3 : 0;
    case 'shoot': return 4;
    case 'awards': return 4;
    case 'inspiration': return 3;
    case 'event': return 2;
  }
}

export function botAction(s: GameState, rand: Rand = Math.random): Action {
  const p = currentPlayer(s);
  if (s.resolved) return { type: 'continue' };
  const pend = s.pending;
  if (!pend) return { type: 'roll' };
  switch (pend.kind) {
    case 'move': {
      const value = (d: number) => {
        const to = (p.position + d) % SPACES.length;
        return spaceValue(s, p, to) + (to < p.position && to !== 0 ? 4 : 0) + rand() * 0.5;
      };
      return { type: 'move', die: value(pend.dice[0]) >= value(pend.dice[1]) ? 0 : 1 };
    }
    case 'inspiration': {
      const score = (id: string) => p.collections.filter((c) => !c.shown && c.style === byId(MUSES, id).style).length + rand();
      return { type: 'pick', index: score(pend.options[0]) >= score(pend.options[1]) ? 0 : 1 };
    }
    case 'fabric': {
      const affordable = pend.options
        .filter((f) => p.dollars - fabricPrice(p.role, f) >= 6)
        .sort((a, b) => byId(FABRICS, b).quality - byId(FABRICS, a).quality);
      return affordable.length && p.fabrics.length < 2 ? { type: 'buyFabric', fabric: affordable[0] } : { type: 'pass' };
    }
    case 'studio': {
      if (p.collections.filter((c) => !c.shown).length >= RULES.maxCollections) return { type: 'pass' };
      const b = bestBuild(s, p);
      return b ? { type: 'build', silhouette: b.silhouette, fabric: b.fabric, style: b.style } : { type: 'pass' };
    }
    case 'sampling': {
      const c = p.collections.filter((x) => !x.shown && !x.sampled).sort((a, b) => b.score - a.score)[0];
      return c && p.dollars >= RULES.sampleCost + 4 ? { type: 'sample', collection: c.id } : { type: 'pass' };
    }
    case 'buyer':
      return p.dollars > 15 && rand() < 0.5 ? { type: 'negotiate' } : { type: 'accept' };
    case 'celebrity': {
      if (!p.collections.length) return { type: 'dress', collection: null };
      const taste = (pend.card && p.collections.find((c) => c.style === tasteOf(pend.card))) || [...p.collections].sort((a, b) => b.score - a.score)[0];
      return { type: 'dress', collection: taste.id };
    }
    case 'retail':
      return p.dollars - pend.cost >= 4 && p.boutiques < RULES.maxBoutiques ? { type: 'openBoutique' } : { type: 'pass' };
    case 'shoot': {
      if (pend.step === 'feature') {
        const c = [...p.collections].sort((a, b) => b.score - a.score)[0];
        return { type: 'feature', collection: c?.id ?? null };
      }
      const mine = bestShow(p, s);
      const fits = (t: string) => (mine && trendMatches(t, mine) ? 1 : 0) + rand() * 0.1;
      return { type: 'pick', index: fits(pend.trendOptions[0]) >= fits(pend.trendOptions[1]) ? 0 : 1 };
    }
    case 'fashionWeek': {
      const c = bestShow(p, s);
      return c ? { type: 'present', collection: c.id, walk: 1 + Math.floor(rand() * 3) } : { type: 'pass' };
    }
    default:
      return { type: 'continue' };
  }
}

function tasteOf(card: string) {
  return byId(CELEBRITIES, card).taste;
}

export const BOT_NAMES = ['Maison Ombre', 'Atelier Vale', 'House of Nuit'];
