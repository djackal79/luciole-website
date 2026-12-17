import { describe, it, expect } from 'vitest';
import { createLobby, addPlayer, startGame, applyAction, collectionScore, payDay, ranking, currentPlayer } from './engine';
import { botAction } from './bot';
import { SPACES, RULES } from './data';
import type { GameState, Action } from './types';
import { RuleError } from './types';

const T = 1_000_000;

function game(roles: Array<'Designer' | 'Stylist' | 'Buyer' | 'Entrepreneur'> = ['Designer', 'Buyer'], seed = 7) {
  let s = createLobby(seed);
  roles.forEach((role, i) => (s = addPlayer(s, { name: `P${i}`, role })));
  return startGame(s, T);
}

// Put the current player on a given space with a decision pending.
function landOn(s: GameState, index: number, patch: Partial<GameState['players'][0]> = {}): GameState {
  const me = currentPlayer(s);
  Object.assign(me, patch);
  const from = (index - 3 + SPACES.length) % SPACES.length;
  me.position = from;
  s.pending = { kind: 'move', dice: [3, 3] };
  return applyAction(s, me.id, { type: 'move', die: 0 }, T);
}

const act = (s: GameState, a: Action, who = currentPlayer(s).id) => applyAction(s, who, a, T);
const idx = (kind: string) => SPACES.findIndex((x) => x.kind === kind);

describe('turn order and permissions', () => {
  it('rejects actions from a player whose turn it is not', () => {
    const s = game();
    expect(() => applyAction(s, 'p1', { type: 'roll' }, T)).toThrow(RuleError);
  });

  it('requires roll, then a die choice, then the moment, then continue', () => {
    let s = game();
    expect(() => act(s, { type: 'continue' })).toThrow(/Finish|moment|Roll/);
    s = act(s, { type: 'roll' });
    expect(s.pending?.kind).toBe('move');
    expect(() => act(s, { type: 'roll' })).toThrow(RuleError);
    s = act(s, { type: 'move', die: 1 });
    expect(s.space).toBe(currentPlayer(s).position);
    // whatever we landed on, a bot can always finish the turn legally
    while (s.current === 0) s = act(s, botAction(s, () => 0.3));
    expect(s.current).toBe(1);
  });

  it('only the active player earns pay day when passing La Maison', () => {
    let s = game();
    const before = s.players.map((p) => p.dollars);
    currentPlayer(s).position = SPACES.length - 2;
    s.pending = { kind: 'move', dice: [4, 4] };
    s = act(s, { type: 'move', die: 0 });
    expect(s.lastMove?.passedHome).toBe(true);
    expect(s.players[0].dollars).toBeGreaterThanOrEqual(before[0] + payDay(s.players[0]) - 6);
    expect(s.players[1].dollars).toBe(before[1]);
  });
});

describe('spaces do what they say', () => {
  it('design studio charges fabric + rush fee, or uses an owned swatch for free', () => {
    let s = landOn(game(), idx('studio'), { dollars: 40, fabrics: ['silk'] });
    s = act(s, { type: 'build', silhouette: 'gown', fabric: 'silk', style: 'paris' });
    const p = s.players[0];
    expect(p.dollars).toBe(40);
    expect(p.fabrics).toEqual([]);
    expect(p.collections[0].score).toBe(collectionScore('gown', 'silk', 'paris').total);
    expect(p.collections[0].score).toBe(5 + 5 + 3 + 3);
    expect(p.prestige).toBe(RULES.buildPrestige);

    let t = landOn(game(['Stylist', 'Buyer']), idx('studio'), { dollars: 40 });
    t = act(t, { type: 'build', silhouette: 'suit', fabric: 'linen', style: 'quiet' });
    expect(t.players[0].dollars).toBe(40 - 4 - RULES.rushFee);
  });

  it('cannot build what you cannot afford', () => {
    const s = landOn(game(), idx('studio'), { dollars: 2 });
    expect(() => act(s, { type: 'build', silhouette: 'gown', fabric: 'silk', style: 'paris' })).toThrow(/need/);
  });

  it('fashion week scores the collection once, with muses, trend and walk', () => {
    let s = landOn(game(['Stylist', 'Buyer']), idx('studio'), { dollars: 50, muses: ['m-tailor'] });
    s = act(s, { type: 'build', silhouette: 'suit', fabric: 'linen', style: 'quiet' });
    s.trend = 't-quiet';
    s.current = 0; s.resolved = false; s.pending = null;
    s = landOn(s, idx('fashionWeek'));
    const c = s.players[0].collections[0];
    const before = s.players[0].prestige;
    s = act(s, { type: 'present', collection: c.id, walk: 9 });
    const r = s.pending?.kind === 'fashionWeek' ? s.pending.result! : null;
    // score 3+2+4+3 synergy =12, muse +2, trend 4x2 (stylist) = 8, buzz 0, walk clamps to 3
    expect(r?.total).toBe(12 + 2 + 8 + 3);
    expect(s.players[0].prestige).toBe(before + r!.total);
    expect(s.players[0].collections[0].shown).toBe(true);
    s.current = 0; s.resolved = false; s.pending = null;
    s = landOn(s, idx('fashionWeek'));
    expect(() => act(s, { type: 'present', collection: c.id, walk: 3 })).toThrow(/unshown/);
  });

  it('celebrity pays full only for a matching style', () => {
    let s = landOn(game(['Designer', 'Buyer']), idx('celebrity'));
    if (s.pending?.kind !== 'celebrity') throw new Error();
    s.pending.card = 'c-icon'; // taste quiet, 6 prestige
    s.players[0].collections.push({ id: 'cx', name: 'x', silhouette: 'suit', fabric: 'linen', style: 'quiet', score: 10, sampled: false, shown: false });
    s = act(s, { type: 'dress', collection: 'cx' });
    expect(s.players[0].prestige).toBe(6);
  });

  it('negotiating rolls a die and can lose the deal', () => {
    let s = landOn(game(['Designer', 'Buyer']), idx('buyer'));
    s = act(s, { type: 'negotiate' });
    const o = s.pending?.kind === 'buyer' ? s.pending.outcome! : null;
    expect(o?.roll).toBeGreaterThanOrEqual(1);
    if (o!.roll === 1) expect(o!.paid).toBe(0);
  });

  it('buyer role gets $6 more per deal and more per boutique on pay day', () => {
    const s = game(['Buyer', 'Designer']);
    expect(payDay(s.players[0])).toBe(RULES.payBase + RULES.payPerBoutique + RULES.buyerBoutiqueBonus);
  });

  it('events never push a stat below zero', () => {
    let s = landOn(game(), idx('event'), { dollars: 1, prestige: 0 });
    if (s.pending?.kind !== 'event') throw new Error();
    for (const p of s.players) expect(p.dollars).toBeGreaterThanOrEqual(0);
  });
});

describe('les lucioles', () => {
  it('gives no award when every house is tied for it', () => {
    let s = landOn(game(['Designer', 'Stylist']), idx('awards'));
    if (s.pending?.kind !== 'awards') throw new Error();
    const names = s.pending.winners.map((w) => w.award);
    expect(names).not.toContain("People's Choice"); // both on 1,000 followers
    expect(names).toContain('Host of the Night');
  });
});

function play(roles: Array<'Designer' | 'Stylist' | 'Buyer' | 'Entrepreneur'>, seed: number) {
  let s = game(roles, seed);
  let r = seed;
  const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  let guard = 0;
  while (s.status === 'playing' && guard++ < 5000) s = act(s, botAction(s, rnd));
  return s;
}

describe('whole games', () => {

  it('always ends within the round cap', () => {
    for (let seed = 1; seed < 60; seed++) {
      const s = play(['Designer', 'Stylist', 'Buyer', 'Entrepreneur'], seed);
      expect(s.status).toBe('ended');
      expect(s.round).toBeLessThanOrEqual(s.seasonRounds * 3);
      expect(s.winners.length).toBeGreaterThan(0);
    }
  });

  it('balance report (no role wins far more than its share)', () => {
    const roles = ['Designer', 'Stylist', 'Buyer', 'Entrepreneur'] as const;
    const wins: Record<string, number> = { Designer: 0, Stylist: 0, Buyer: 0, Entrepreneur: 0 };
    let rounds = 0, top = 0, goalHit = 0;
    const N = 600;
    for (let seed = 1; seed <= N; seed++) {
      // rotate seats so first-player advantage does not hide in a role
      const order = [...roles.slice(seed % 4), ...roles.slice(0, seed % 4)];
      const s = play(order, seed * 31);
      const w = ranking(s)[0];
      wins[w.role]++;
      rounds += s.round;
      top += w.prestige;
      if (w.prestige >= RULES.goalPrestige) goalHit++;
    }
    // eslint-disable-next-line no-console
    console.log('balance', { wins, avgRounds: +(rounds / N).toFixed(1), avgWinner: +(top / N).toFixed(1), goalHit: `${Math.round((goalHit / N) * 100)}%` });
    for (const k of roles) expect(wins[k] / N).toBeLessThan(0.4);
    for (const k of roles) expect(wins[k] / N).toBeGreaterThan(0.12);
  });
});

describe('the house rules added for three seasons', () => {
  it('lets the studio cut a second look for a fee, then ends the visit', () => {
    let s = game();
    s = landOn(s, idx('studio'), { dollars: 60 });
    const before = currentPlayer(s).dollars;
    s = act(s, { type: 'build', silhouette: 'gown', fabric: 'silk', style: 'paris' });
    expect(s.resolved).toBe(false);
    const mid = currentPlayer(s).dollars;
    s = act(s, { type: 'build', silhouette: 'suit', fabric: 'linen', style: 'quiet' });
    expect(s.resolved).toBe(true);
    expect(currentPlayer(s).collections).toHaveLength(2);
    expect(mid - currentPlayer(s).dollars).toBe(4 + RULES.rushFee + RULES.secondLookFee);
    expect(before).toBeGreaterThan(mid);
  });

  it('uses an accessory once at Fashion Week and adds its bonus', () => {
    let s = game();
    const me = currentPlayer(s);
    me.collections.push({ id: 'cx', name: 'Test', silhouette: 'slip', fabric: 'linen', style: 'paris', score: 7, sampled: false, shown: false });
    me.accessories = ['a-pearls'];
    s = landOn(s, idx('fashionWeek'));
    s = act(s, { type: 'present', collection: 'cx', walk: 0 });
    const r = (s.pending as { result: { parts: { label: string; points: number }[] } }).result;
    expect(r.parts.find((x) => x.label === 'Pearl Choker')?.points).toBe(RULES.accessoryBonus + RULES.accessoryMatch);
    expect(currentPlayer(s).accessories).toHaveLength(0);
  });

  it('pays out a commission the moment it is finished', () => {
    let s = game();
    const me = currentPlayer(s);
    me.commissions = ['q-patron'];
    const p0 = me.prestige;
    s = landOn(s, idx('gala'), { dollars: 30 });
    s = act(s, { type: 'gift', amount: 10 });
    const after = currentPlayer(s);
    expect(after.completed).toContain('q-patron');
    expect(after.prestige).toBe(p0 + RULES.galaGifts[0][1] + 4);
    expect(s.notice?.title).toMatch(/Patron/);
  });

  it('collaboration rewards both houses', () => {
    let s = game();
    const other = s.players[1].followers;
    s = landOn(s, idx('collab'));
    s = act(s, { type: 'collab', partner: 'p1' });
    expect(s.players[1].followers).toBe(other + RULES.collabFollowers);
    expect(() => act(game(), { type: 'collab', partner: 'p0' })).toThrow();
  });

  it('runs a Season Finale for every house at the end of each season', () => {
    const s = play(['Designer', 'Stylist', 'Buyer', 'Entrepreneur'], 99);
    expect(s.finale?.season).toBe(2);
    expect(s.players.some((p) => p.awards.some((a) => a.startsWith('Collection of the Season')))).toBe(true);
  });
});
