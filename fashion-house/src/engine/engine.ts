// The Fashion House rules engine. Pure functions, no I/O.
// The same code runs in the browser (solo games) and in the Supabase function
// (online games), so an online player cannot bend a rule from their own device.

import {
  SPACES, ROLES, SILHOUETTES, FABRICS, STYLES, SYNERGIES, MUSES, TRENDS, TREND_BONUS,
  CELEBRITIES, BUYERS, EVENTS, RULES, PLAYER_COLORS, ACCESSORIES, COMMISSIONS, SEASONS, byId,
} from './data';
import type { RoleId } from './data';
import type { Action, Collection, Delta, Finale, GameState, Pending, Player, ShowResult } from './types';
import { RuleError } from './types';

// ─── Randomness (seeded, stored in state so the server is the only source) ──

function rand(s: GameState): number {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const die = (s: GameState) => 1 + Math.floor(rand(s) * 6);
function shuffle<T>(s: GameState, list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function draw(s: GameState, deck: keyof GameState['decks'], exclude: string[] = []): string {
  const source: Record<keyof GameState['decks'], string[]> = {
    muse: MUSES.map((m) => m.id),
    celebrity: CELEBRITIES.map((c) => c.id),
    buyer: BUYERS.map((b) => b.id),
    event: EVENTS.map((e) => e.id),
    trend: TRENDS.map((t) => t.id),
    accessory: ACCESSORIES.map((a) => a.id),
    commission: COMMISSIONS.map((q) => q.id),
  };
  for (let tries = 0; tries < 3; tries++) {
    if (s.decks[deck].length === 0) s.decks[deck] = shuffle(s, source[deck]);
    const idx = s.decks[deck].findIndex((id) => !exclude.includes(id));
    if (idx >= 0) return s.decks[deck].splice(idx, 1)[0];
    s.decks[deck] = [];
  }
  throw new Error(`deck ${deck} exhausted`);
}

// ─── Setup ─────────────────────────────────────────────────────────────────

export function createLobby(seed: number): GameState {
  return {
    v: 3,
    status: 'lobby',
    rng: seed | 0,
    players: [],
    current: 0,
    round: 1,
    seasonRounds: 7,
    pending: null,
    resolved: false,
    space: null,
    lastMove: null,
    trend: TRENDS[0].id,
    decks: { muse: [], celebrity: [], buyer: [], event: [], trend: [], accessory: [], commission: [] },
    seasonBest: null,
    notice: null,
    finale: null,
    log: [],
    logN: 0,
    finalRound: false,
    winners: [],
    turnStartedAt: 0,
    nextId: 1,
  };
}

export function addPlayer(prev: GameState, p: { name: string; role: RoleId; isBot?: boolean }): GameState {
  const s = clone(prev);
  if (s.status !== 'lobby') throw new RuleError('This game has already started.');
  if (s.players.length >= 4) throw new RuleError('The house is full (4 players).');
  const name = cleanName(p.name) || `Guest ${s.players.length + 1}`;
  const seat = s.players.length;
  s.players.push(newPlayer(`p${seat}`, name, p.role, seat, !!p.isBot));
  return s;
}

export function setRole(prev: GameState, playerId: string, role: RoleId): GameState {
  const s = clone(prev);
  if (s.status !== 'lobby') throw new RuleError('Roles are fixed once the show starts.');
  const p = s.players.find((x) => x.id === playerId);
  if (!p) throw new RuleError('Unknown player.');
  const fresh = newPlayer(p.id, p.name, role, s.players.indexOf(p), p.isBot);
  Object.assign(p, fresh);
  return s;
}

function newPlayer(id: string, name: string, role: RoleId, seat: number, isBot: boolean): Player {
  const r = ROLES.find((x) => x.id === role);
  if (!r) throw new RuleError('Unknown role.');
  return {
    id, name, role, isBot,
    color: PLAYER_COLORS[seat % PLAYER_COLORS.length],
    position: 0, prestige: 0, dollars: r.startDollars, followers: 1000,
    boutiques: r.startBoutiques, fabrics: [], muses: [], collections: [], awards: [], laps: 0,
    accessories: [], commissions: [], completed: [], skill: 0,
    stats: { celebs: 0, matched: 0, deals: 0, gala: 0, collab: 0 },
  };
}

export function startGame(prev: GameState, now: number): GameState {
  const s = clone(prev);
  if (s.status !== 'lobby') throw new RuleError('Already started.');
  if (s.players.length < 1) throw new RuleError('Nobody is here yet.');
  s.status = 'playing';
  s.decks = {
    muse: shuffle(s, MUSES.map((m) => m.id)),
    celebrity: shuffle(s, CELEBRITIES.map((c) => c.id)),
    buyer: shuffle(s, BUYERS.map((b) => b.id)),
    event: shuffle(s, EVENTS.map((e) => e.id)),
    trend: shuffle(s, TRENDS.map((t) => t.id)),
    accessory: shuffle(s, ACCESSORIES.map((a) => a.id)),
    commission: shuffle(s, COMMISSIONS.map((q) => q.id)),
  };
  s.trend = draw(s, 'trend');
  // Everyone starts with one muse so the first collection has direction,
  // and one commission so there is a story to chase from the first turn.
  for (const p of s.players) {
    p.muses.push(draw(s, 'muse'));
    p.commissions.push(draw(s, 'commission'));
  }
  s.current = 0;
  s.round = 1;
  s.seasonRounds = RULES.seasonRoundsFor[s.players.length] ?? 7;
  s.turnStartedAt = now;
  log(s, `${SEASONS[0]} opens. Trend: ${byId(TRENDS, s.trend).name}.`);
  return s;
}

// ─── Scoring helpers (exported for the UI so previews match the rules) ─────

export function collectionScore(silhouette: string, fabric: string, style: string) {
  const sil = byId(SILHOUETTES, silhouette);
  const fab = byId(FABRICS, fabric);
  const sty = byId(STYLES, style);
  const syns = SYNERGIES.filter(
    (x) => x.silhouette === silhouette && (x.with.fabric ? x.with.fabric === fabric : x.with.style === style),
  );
  return {
    parts: [
      { label: sil.name, points: sil.points },
      { label: fab.name, points: fab.quality },
      { label: sty.name, points: sty.points },
      ...syns.map((x) => ({ label: x.note, points: x.bonus })),
    ],
    total: sil.points + fab.quality + sty.points + syns.reduce((a, x) => a + x.bonus, 0),
  };
}

export function fabricPrice(role: RoleId, fabric: string): number {
  const f = byId(FABRICS, fabric);
  return Math.max(0, f.price - (role === 'Designer' && (fabric === 'silk' || fabric === 'velvet') ? 3 : 0));
}

export function buildCost(player: Player, fabric: string): number {
  return player.fabrics.includes(fabric) ? 0 : fabricPrice(player.role, fabric) + RULES.rushFee;
}

export function boutiqueCost(role: RoleId): number {
  return RULES.boutiqueCost - (role === 'Entrepreneur' ? 6 : 0);
}

export function payDay(p: Player): number {
  return RULES.payBase + p.boutiques * (RULES.payPerBoutique + (p.role === 'Buyer' ? RULES.buyerBoutiqueBonus : 0));
}

export function trendMatches(trend: string, c: { silhouette: string; fabric: string; style: string }): boolean {
  const m = byId(TRENDS, trend).match;
  return (!!m.style && m.style === c.style) || (!!m.fabric && m.fabric === c.fabric) || (!!m.silhouette && m.silhouette === c.silhouette);
}

export function accessoryValue(c: { style: string }, accessory: string): number {
  return RULES.accessoryBonus + (byId(ACCESSORIES, accessory).style === c.style ? RULES.accessoryMatch : 0);
}

/** The accessory that adds most to this look, if the house owns one. */
export function bestAccessory(p: Player, c: { style: string }): string | null {
  return [...p.accessories].sort((a, b) => accessoryValue(c, b) - accessoryValue(c, a))[0] ?? null;
}

export function season(s: Pick<GameState, 'round' | 'seasonRounds'>): number {
  return Math.min(SEASONS.length - 1, Math.floor((s.round - 1) / s.seasonRounds));
}

export const maxRounds = (s: Pick<GameState, 'seasonRounds'>) => s.seasonRounds * SEASONS.length;

export function showScore(s: GameState, p: Player, c: Collection, walk: number, accessory: string | null = null): ShowResult {
  const parts: ShowResult['parts'] = [{ label: 'The collection', points: c.score }];
  if (accessory) parts.push({ label: byId(ACCESSORIES, accessory).name, points: accessoryValue(c, accessory) });
  if (p.skill) parts.push({ label: 'Couture technique', points: p.skill * 2 });
  const muses = p.muses.filter((m) => byId(MUSES, m).style === c.style).length;
  if (muses) parts.push({ label: `Muse${muses > 1 ? 's' : ''}`, points: muses * RULES.museBonus });
  if (trendMatches(s.trend, c)) parts.push({ label: `On trend: ${byId(TRENDS, s.trend).name}`, points: TREND_BONUS * (p.role === 'Stylist' ? 2 : 1) });
  if (p.role === 'Designer') parts.push({ label: "Designer's eye", points: RULES.designerEye });
  const buzz = Math.min(RULES.maxBuzz, Math.floor(p.followers / RULES.followersPerFWPoint));
  if (buzz) parts.push({ label: 'Front-row buzz', points: buzz });
  const w = Math.max(0, Math.min(3, Math.round(Number(walk) || 0)));
  parts.push({ label: 'The walk', points: w });
  return { collection: c.id, parts, total: parts.reduce((a, b) => a + b.points, 0) };
}

export function buyerOffer(p: Player, card: string): number {
  const b = byId(BUYERS, card);
  let offer = b.base + (b.perBoutique ?? 0) * p.boutiques + Math.min(10, (b.perThousandFollowers ?? 0) * Math.floor(p.followers / 1000))
    + Math.min(16, (b.perShow ?? 0) * p.collections.filter((c) => c.shown).length);
  if (b.needsPrestige && p.prestige < b.needsPrestige) offer = Math.floor(offer / 2);
  if (p.role === 'Buyer') offer += 6;
  return offer;
}

// ─── The reducer ───────────────────────────────────────────────────────────

export function currentPlayer(s: GameState): Player {
  return s.players[s.current];
}

export function applyAction(prev: GameState, actorId: string, action: Action, now: number): GameState {
  const s = reduce(prev, actorId, action, now);
  if (s.status === 'playing') checkCommissions(s);
  return s;
}

function reduce(prev: GameState, actorId: string, action: Action, now: number): GameState {
  if (prev.status !== 'playing') throw new RuleError('The game is not in play.');
  const s = clone(prev);
  const me = currentPlayer(s);

  if (action.type === 'skipIdle') {
    if (!s.players.some((p) => p.id === actorId)) throw new RuleError('Not at this table.');
    if (now - s.turnStartedAt < RULES.idleSkipMs) throw new RuleError(`${me.name} still has time.`);
    log(s, `${me.name} was skipped after going quiet.`, me.id);
    endTurn(s, now);
    return s;
  }

  if (actorId !== me.id) throw new RuleError(`It is ${me.name}'s turn.`);
  const pend = s.pending;

  if (action.type === 'continue') {
    if (!s.resolved) throw new RuleError('Finish the moment first.');
    endTurn(s, now);
    return s;
  }
  if (s.resolved) throw new RuleError('Tap continue to end your turn.');

  if (!pend) {
    if (action.type !== 'roll') throw new RuleError('Roll first.');
    const dice: [number, number] = [die(s), die(s)];
    s.pending = { kind: 'move', dice };
    log(s, `${me.name} rolls ${dice[0]} and ${dice[1]}.`, me.id);
    return s;
  }

  switch (pend.kind) {
    case 'move': {
      if (action.type !== 'move' || (action.die !== 0 && action.die !== 1)) throw new RuleError('Choose a die.');
      const steps = pend.dice[action.die];
      const from = me.position;
      const to = (from + steps) % SPACES.length;
      const passedHome = to < from && to !== 0;
      let pay = 0;
      if (passedHome) {
        pay = payDay(me);
        me.dollars += pay;
        me.laps += 1;
        log(s, `${me.name} passes La Maison and collects $${pay}.`, me.id);
      }
      me.position = to;
      s.lastMove = { playerId: me.id, from, to, passedHome, pay };
      land(s, me, to);
      return s;
    }

    case 'inspiration': {
      if (action.type !== 'pick' || !pend.options[action.index]) throw new RuleError('Pick one muse.');
      const chosen = pend.options[action.index];
      let replaced: string | undefined;
      if (me.muses.length >= RULES.maxMuses) replaced = me.muses.shift();
      me.muses.push(chosen);
      me.prestige += 1;
      s.pending = { ...pend, chosen, replaced };
      s.resolved = true;
      log(s, `${me.name} takes ${byId(MUSES, chosen).name} as a muse.`, me.id);
      return s;
    }

    case 'fabric': {
      if (action.type === 'pass') {
        s.pending = { ...pend, bought: null };
      } else if (action.type === 'buyFabric' && action.fabric && pend.options.includes(action.fabric)) {
        const price = fabricPrice(me.role, action.fabric);
        if (me.dollars < price) throw new RuleError(`That bolt costs $${price}.`);
        me.dollars -= price;
        me.fabrics.push(action.fabric);
        s.pending = { ...pend, bought: action.fabric };
        log(s, `${me.name} buys ${byId(FABRICS, action.fabric).name}.`, me.id);
      } else throw new RuleError('Buy one of the bolts on offer, or pass.');
      s.resolved = true;
      return s;
    }

    case 'studio': {
      if (action.type === 'pass') {
        s.pending = { ...pend, built: pend.built ?? null };
        s.resolved = true;
        return s;
      }
      if (action.type !== 'build') throw new RuleError('Build a collection or pass.');
      byId(SILHOUETTES, action.silhouette); byId(FABRICS, action.fabric); byId(STYLES, action.style);
      if (me.collections.filter((c) => !c.shown).length >= RULES.maxCollections)
        throw new RuleError(`You can hold ${RULES.maxCollections} unshown collections. Show one first.`);
      const second = !!pend.built;
      const cost = buildCost(me, action.fabric) + (second ? RULES.secondLookFee : 0);
      if (me.dollars < cost) throw new RuleError(`You need $${cost} for that${second ? ' second look' : ' fabric'}.`);
      me.dollars -= cost;
      if (me.fabrics.includes(action.fabric) && buildCost(me, action.fabric) === 0) me.fabrics.splice(me.fabrics.indexOf(action.fabric), 1);
      const sc = collectionScore(action.silhouette, action.fabric, action.style);
      const col: Collection = {
        id: `c${s.nextId++}`,
        name: `${byId(STYLES, action.style).name} ${byId(SILHOUETTES, action.silhouette).name}`,
        silhouette: action.silhouette, fabric: action.fabric, style: action.style,
        score: sc.total, sampled: false, shown: false,
      };
      me.collections.push(col);
      me.prestige += RULES.buildPrestige;
      s.pending = second ? { ...pend, second: col.id } : { ...pend, built: col.id };
      // one more look is allowed while the rail has room; otherwise the visit ends
      s.resolved = second || me.collections.filter((c) => !c.shown).length >= RULES.maxCollections;
      log(s, `${me.name} designs "${col.name}" in ${byId(FABRICS, action.fabric).name} (${col.score}).`, me.id);
      return s;
    }

    case 'sampling': {
      if (action.type === 'pass') {
        s.pending = { ...pend, sampled: null };
      } else if (action.type === 'sample') {
        const c = me.collections.find((x) => x.id === action.collection && !x.shown && !x.sampled);
        if (!c) throw new RuleError('Choose an unshown collection that has not been sampled.');
        if (me.dollars < RULES.sampleCost) throw new RuleError(`Sampling costs $${RULES.sampleCost}.`);
        me.dollars -= RULES.sampleCost;
        c.sampled = true;
        c.score += RULES.sampleBonus;
        s.pending = { ...pend, sampled: c.id };
        log(s, `${me.name} perfects the sample of "${c.name}" (+${RULES.sampleBonus}).`, me.id);
      } else throw new RuleError('Sample a collection or pass.');
      s.resolved = true;
      return s;
    }

    case 'buyer': {
      let paid = pend.offer;
      let roll: number | null = null;
      let deal: 'accepted' | 'won' | 'held' | 'lost' = 'accepted';
      if (action.type === 'negotiate') {
        roll = die(s);
        if (roll === 1) { paid = 0; deal = 'lost'; }
        else if (roll <= 3) deal = 'held';
        else { paid = Math.round(pend.offer * 1.5); deal = 'won'; }
      } else if (action.type !== 'accept') throw new RuleError('Accept the deal or negotiate.');
      me.dollars += paid;
      const card = byId(BUYERS, pend.card);
      if (card.followers && paid > 0) me.followers += card.followers;
      if (paid > 0) me.stats.deals += 1;
      s.pending = { ...pend, outcome: { roll, paid, deal } };
      s.resolved = true;
      log(s, deal === 'lost' ? `${me.name} pushed too hard. ${card.name} walks.` : `${me.name} signs ${card.name} for $${paid}.`, me.id);
      return s;
    }

    case 'celebrity': {
      if (action.type !== 'dress') throw new RuleError('Dress the client or send a sample.');
      const celeb = byId(CELEBRITIES, pend.card);
      let prestige = 0, followers = 500, matched = false;
      if (action.collection) {
        const c = me.collections.find((x) => x.id === action.collection);
        if (!c) throw new RuleError('That is not your collection.');
        matched = c.style === celeb.taste;
        prestige = matched ? celeb.prestige : Math.floor(celeb.prestige / 2);
        followers = matched ? celeb.followers : Math.floor(celeb.followers / 2);
        if (me.role === 'Entrepreneur') prestige += 2;
        me.stats.celebs += 1;
        if (matched) me.stats.matched += 1;
      }
      me.prestige += prestige;
      me.followers += followers;
      s.pending = { ...pend, outcome: { collection: action.collection ?? null, matched, prestige, followers } };
      s.resolved = true;
      log(s, action.collection ? `${celeb.name} wears ${me.name}${matched ? ' — a perfect match' : ''}.` : `${me.name} sends ${celeb.name} a sample.`, me.id);
      return s;
    }

    case 'retail': {
      if (action.type === 'pass') {
        s.pending = { ...pend, opened: false };
      } else if (action.type === 'openBoutique') {
        if (me.boutiques >= RULES.maxBoutiques) throw new RuleError(`${RULES.maxBoutiques} boutiques is the limit.`);
        if (me.dollars < pend.cost) throw new RuleError(`A boutique costs $${pend.cost}.`);
        me.dollars -= pend.cost;
        me.boutiques += 1;
        me.prestige += 1;
        s.pending = { ...pend, opened: true };
        log(s, `${me.name} opens boutique number ${me.boutiques}.`, me.id);
      } else throw new RuleError('Open a boutique or pass.');
      s.resolved = true;
      return s;
    }

    case 'shoot': {
      if (pend.step === 'feature') {
        if (action.type !== 'feature') throw new RuleError('Choose what to feature.');
        const c = action.collection ? me.collections.find((x) => x.id === action.collection) : null;
        if (action.collection && !c) throw new RuleError('That is not your collection.');
        const followers = RULES.shootFollowers + (c ? c.score * 150 : 0) + (me.role === 'Stylist' ? 1000 : 0);
        me.followers += followers;
        s.pending = { ...pend, step: 'trend', featured: c?.id ?? null, followers };
        log(s, `${me.name}'s shoot brings ${followers.toLocaleString('en-AU')} new followers.`, me.id);
        return s;
      }
      if (pend.step === 'trend') {
        if (action.type !== 'pick' || !pend.trendOptions[action.index]) throw new RuleError('Set the next trend.');
        s.trend = pend.trendOptions[action.index];
        s.pending = { ...pend, step: 'done', trend: s.trend };
        s.resolved = true;
        log(s, `${me.name} sets the trend: ${byId(TRENDS, s.trend).name}.`, me.id);
        return s;
      }
      throw new RuleError('This shoot is wrapped.');
    }

    case 'fashionWeek': {
      if (action.type === 'pass') {
        me.followers += 500;
        s.pending = { ...pend, result: null };
        s.resolved = true;
        log(s, `${me.name} watches from the front row.`, me.id);
        return s;
      }
      if (action.type !== 'present') throw new RuleError('Present a collection or watch from the front row.');
      const c = me.collections.find((x) => x.id === action.collection && !x.shown);
      if (!c) throw new RuleError('Present one of your unshown collections.');
      const acc = action.accessory === undefined ? bestAccessory(me, c) : action.accessory;
      if (acc && !me.accessories.includes(acc)) throw new RuleError('You do not own that accessory.');
      const result = present(s, me, c, action.walk, acc ?? null);
      s.pending = { ...pend, result };
      s.resolved = true;
      log(s, `${me.name} shows "${c.name}" for ${result.total} prestige.`, me.id);
      checkGoal(s);
      return s;
    }

    case 'vintage': {
      if (action.type === 'pass' || (action.type === 'buyAccessory' && !action.accessory)) {
        s.pending = { ...pend, bought: null };
      } else if (action.type === 'buyAccessory' && action.accessory && pend.options.includes(action.accessory)) {
        if (me.accessories.length >= RULES.maxAccessories) throw new RuleError(`You can keep ${RULES.maxAccessories} accessories. Use one at Fashion Week first.`);
        if (me.dollars < RULES.accessoryCost) throw new RuleError(`It costs $${RULES.accessoryCost}.`);
        me.dollars -= RULES.accessoryCost;
        me.accessories.push(action.accessory);
        s.pending = { ...pend, bought: action.accessory };
        log(s, `${me.name} finds a ${byId(ACCESSORIES, action.accessory).name}.`, me.id);
      } else throw new RuleError('Buy one of the pieces, or pass.');
      s.resolved = true;
      return s;
    }

    case 'commission': {
      if (action.type === 'pass') {
        s.pending = { ...pend, chosen: null };
      } else if (action.type === 'pick' && pend.options[action.index]) {
        const chosen = pend.options[action.index];
        let dropped: string | null = null;
        if (me.commissions.length >= RULES.maxCommissions) dropped = me.commissions.shift() ?? null;
        me.commissions.push(chosen);
        s.pending = { ...pend, chosen, dropped };
        log(s, `${me.name} accepts a commission: ${byId(COMMISSIONS, chosen).name}.`, me.id);
      } else throw new RuleError('Take one of the commissions, or pass.');
      s.resolved = true;
      return s;
    }

    case 'gala': {
      if (action.type !== 'gift' && action.type !== 'pass') throw new RuleError('Raise a paddle or simply enjoy the evening.');
      const amount = action.type === 'gift' ? action.amount : 0;
      const tier = RULES.galaGifts.find(([cost]) => cost === amount);
      if (amount && !tier) throw new RuleError('Choose one of the gifts.');
      if (tier && me.dollars < tier[0]) throw new RuleError(`You need $${tier[0]}.`);
      const prestige = tier ? tier[1] : 0;
      if (tier) { me.dollars -= tier[0]; me.prestige += prestige; me.stats.gala += 1; }
      me.followers += RULES.galaFollowers;
      s.pending = { ...pend, gift: amount || null, prestige };
      s.resolved = true;
      log(s, tier ? `${me.name} gives $${tier[0]} at the gala (+${prestige} prestige).` : `${me.name} dances all night at the gala.`, me.id);
      checkGoal(s);
      return s;
    }

    case 'collab': {
      if (action.type === 'pass' || (action.type === 'collab' && !action.partner)) {
        s.pending = { ...pend, partner: null };
      } else if (action.type === 'collab' && action.partner) {
        const partner = s.players.find((x) => x.id === action.partner && x.id !== me.id);
        if (!partner) throw new RuleError('Choose another house.');
        me.prestige += RULES.collabPrestige;
        me.followers += RULES.collabFollowers;
        partner.followers += RULES.collabFollowers;
        me.stats.collab += 1;
        s.pending = { ...pend, partner: partner.id };
        log(s, `${me.name} and ${partner.name} launch a capsule together.`, me.id);
      } else throw new RuleError('Choose a house to work with, or pass.');
      s.resolved = true;
      checkGoal(s);
      return s;
    }

    case 'school': {
      if (action.type === 'pass') {
        s.pending = { ...pend, learned: null };
      } else if (action.type === 'learn') {
        if (me.skill >= RULES.maxSkill) throw new RuleError('You have learned every technique.');
        if (me.dollars < pend.cost) throw new RuleError(`The class costs $${pend.cost}.`);
        me.dollars -= pend.cost;
        me.skill += 1;
        me.prestige += 1;
        s.pending = { ...pend, learned: true };
        log(s, `${me.name} masters a new couture technique.`, me.id);
      } else throw new RuleError('Take the class, or pass.');
      s.resolved = true;
      return s;
    }

    default:
      throw new RuleError('Nothing to decide here. Tap continue.');
  }
}

// ─── Landing ───────────────────────────────────────────────────────────────

function land(s: GameState, me: Player, index: number) {
  const space = SPACES[index];
  s.space = index;
  s.resolved = false;
  let p: Pending;
  switch (space.kind) {
    case 'maison': {
      const pay = payDay(me);
      me.dollars += pay;
      me.laps += 1;
      p = { kind: 'maison', pay };
      s.resolved = true;
      log(s, `${me.name} is home at La Maison: $${pay}.`, me.id);
      break;
    }
    case 'inspiration': {
      const a = draw(s, 'muse', me.muses);
      const b = draw(s, 'muse', [...me.muses, a]);
      p = { kind: 'inspiration', options: [a, b] };
      break;
    }
    case 'fabric': {
      const opts = shuffle(s, FABRICS.map((f) => f.id)).slice(0, 3);
      p = { kind: 'fabric', options: opts };
      break;
    }
    case 'studio':
      p = { kind: 'studio' };
      break;
    case 'sampling':
      p = { kind: 'sampling' };
      break;
    case 'buyer': {
      const card = draw(s, 'buyer');
      p = { kind: 'buyer', card, offer: buyerOffer(me, card) };
      break;
    }
    case 'celebrity':
      p = { kind: 'celebrity', card: draw(s, 'celebrity') };
      break;
    case 'retail':
      p = { kind: 'retail', cost: boutiqueCost(me.role) };
      break;
    case 'event': {
      const card = draw(s, 'event');
      p = { kind: 'event', card, deltas: applyEvent(s, me, card) };
      s.resolved = true;
      break;
    }
    case 'shoot': {
      const a = draw(s, 'trend', [s.trend]);
      const b = draw(s, 'trend', [s.trend, a]);
      p = { kind: 'shoot', step: 'feature', trendOptions: [a, b] };
      break;
    }
    case 'fashionWeek':
      p = { kind: 'fashionWeek' };
      break;
    case 'awards':
      p = { kind: 'awards', winners: runAwards(s, me) };
      s.resolved = true;
      break;
    case 'vintage': {
      const a = draw(s, 'accessory', me.accessories);
      const b = draw(s, 'accessory', [...me.accessories, a]);
      p = { kind: 'vintage', options: [a, b] };
      break;
    }
    case 'commission': {
      const held = [...me.commissions, ...me.completed];
      const a = draw(s, 'commission', held);
      const b = draw(s, 'commission', [...held, a]);
      p = { kind: 'commission', options: [a, b] };
      break;
    }
    case 'gala':
      p = { kind: 'gala' };
      break;
    case 'collab':
      p = { kind: 'collab' };
      break;
    case 'school':
      p = { kind: 'school', cost: schoolCost(me) };
      break;
  }
  s.pending = p;
  checkGoal(s);
}

function applyEvent(s: GameState, me: Player, card: string): Delta[] {
  const e = byId(EVENTS, card);
  const deltas: Delta[] = [];
  const mine: Delta = { playerId: me.id };
  if (e.prestige) mine.prestige = bump(me, 'prestige', e.prestige);
  if (e.followers) mine.followers = bump(me, 'followers', e.followers);
  if (e.dollars) mine.dollars = bump(me, 'dollars', e.dollars);
  if (e.fabric) {
    const f = FABRICS[Math.floor(rand(s) * FABRICS.length)].id;
    me.fabrics.push(f);
    mine.fabric = f;
  }
  deltas.push(mine);
  for (const o of s.players) {
    if (e.othersFollowers && o.id !== me.id) deltas.push({ playerId: o.id, followers: bump(o, 'followers', e.othersFollowers) });
    if (e.allDollars) {
      const d = bump(o, 'dollars', e.allDollars);
      const existing = deltas.find((x) => x.playerId === o.id);
      if (existing) existing.dollars = (existing.dollars ?? 0) + d; else deltas.push({ playerId: o.id, dollars: d });
    }
  }
  log(s, `${e.name}: ${e.line}`, me.id);
  return deltas;
}

function bump(p: Player, key: 'prestige' | 'followers' | 'dollars', by: number): number {
  const before = p[key];
  p[key] = Math.max(0, before + by);
  return p[key] - before;
}

function runAwards(s: GameState, host: Player) {
  const winners: { award: string; playerIds: string[]; prestige: number }[] = [];
  const give = (award: string, ids: string[], prestige: number) => {
    if (!ids.length) return;
    for (const id of ids) {
      const p = s.players.find((x) => x.id === id)!;
      p.prestige += prestige;
      p.awards.push(award);
    }
    winners.push({ award, playerIds: ids, prestige });
  };
  const top = (f: (p: Player) => number, min = 1) => {
    const best = Math.max(...s.players.map(f));
    const ids = best < min ? [] : s.players.filter((p) => f(p) === best).map((p) => p.id);
    // An award nobody stands out for is not an award.
    return s.players.length > 1 && ids.length === s.players.length ? [] : ids;
  };
  give("People's Choice", top((p) => p.followers), RULES.awardPeoples);
  give('Retailer of the Year', top((p) => p.boutiques), RULES.awardRetail);
  if (s.players.length > 1) {
    const low = Math.min(...s.players.map((p) => p.prestige));
    const rising = s.players.filter((p) => p.prestige === low);
    if (rising.length < s.players.length) give('Rising Star', rising.map((p) => p.id), RULES.awardRising);
  }
  give('Host of the Night', [host.id], RULES.awardHost);
  log(s, `Les Lucioles: ${winners.map((w) => w.award).join(', ')} awarded.`, host.id);
  return winners;
}

function present(s: GameState, me: Player, c: Collection, walkIn: number, acc: string | null): ShowResult {
  const walk = Math.max(0, Math.min(3, Math.round(Number(walkIn) || 0)));
  const result = showScore(s, me, c, walk, acc);
  if (acc) me.accessories.splice(me.accessories.indexOf(acc), 1);
  c.shown = true;
  c.show = { total: result.total, onTrend: trendMatches(s.trend, c), walk, accessory: acc, matched: !!acc && byId(ACCESSORIES, acc).style === c.style };
  me.prestige += result.total;
  me.dollars += RULES.showPay;
  if (!s.seasonBest || result.total > s.seasonBest.total) s.seasonBest = { playerId: me.id, total: result.total, collection: c.name };
  return result;
}

export function schoolCost(p: Player): number {
  return RULES.schoolCost + p.skill * RULES.schoolStep;
}

// ─── Commissions ───────────────────────────────────────────────────────────

const shownLooks = (p: Player) => p.collections.filter((c) => c.shown && c.show);

export const COMMISSION_DONE: Record<string, (p: Player) => boolean> = {
  'q-velvet': (p) => shownLooks(p).some((c) => c.fabric === 'velvet'),
  'q-silk': (p) => shownLooks(p).some((c) => c.silhouette === 'gown' && c.fabric === 'silk'),
  'q-trend': (p) => shownLooks(p).some((c) => c.show!.onTrend),
  'q-perfect': (p) => shownLooks(p).some((c) => c.show!.walk >= 3),
  'q-empire': (p) => p.boutiques >= 3,
  'q-famous': (p) => p.followers >= 12000,
  'q-carpet': (p) => p.stats.celebs >= 3,
  'q-match': (p) => p.stats.matched >= 1,
  'q-deals': (p) => p.stats.deals >= 3,
  'q-salon': (p) => new Set(p.muses.map((m) => byId(MUSES, m).style)).size >= 3,
  'q-night': (p) => shownLooks(p).some((c) => c.style === 'nocturne'),
  'q-riviera': (p) => shownLooks(p).some((c) => c.silhouette === 'resort' || c.style === 'coastal'),
  'q-big': (p) => shownLooks(p).some((c) => c.show!.total >= 26),
  'q-finish': (p) => shownLooks(p).some((c) => c.show!.matched),
  'q-patron': (p) => p.stats.gala >= 1,
  'q-master': (p) => p.skill >= 2,
  'q-black': (p) => p.dollars >= 60,
  'q-heritage': (p) => shownLooks(p).some((c) => c.style === 'heritage' && (c.fabric === 'tweed' || c.fabric === 'cashmere')),
  'q-avant': (p) => shownLooks(p).some((c) => c.style === 'avant'),
  'q-temple': (p) => shownLooks(p).some((c) => c.silhouette === 'sari' && c.fabric === 'kanjivaram'),
  'q-island': (p) => shownLooks(p).some((c) => c.style === 'creole'),
  'q-collab': (p) => p.stats.collab >= 2,
};

function checkCommissions(s: GameState) {
  for (const p of s.players) {
    for (const id of [...p.commissions]) {
      if (!COMMISSION_DONE[id]?.(p)) continue;
      const q = byId(COMMISSIONS, id);
      p.commissions.splice(p.commissions.indexOf(id), 1);
      p.completed.push(id);
      p.prestige += q.prestige;
      p.dollars += RULES.commissionPay;
      notify(s, p.id, `Commission complete: ${q.name}`, `${p.name} earns +${q.prestige} prestige and $${RULES.commissionPay}.`);
      log(s, `${p.name} completes ${q.name} (+${q.prestige}).`, p.id);
    }
  }
  checkGoal(s);
}

function notify(s: GameState, playerId: string | null, title: string, text: string) {
  s.notice = { n: (s.notice?.n ?? 0) + 1, playerId, title, text };
}

// ─── Turn end and game end ─────────────────────────────────────────────────

function checkGoal(s: GameState) {
  if (!RULES.goalPrestige) return;
  if (!s.finalRound && s.players.some((p) => p.prestige >= RULES.goalPrestige)) {
    s.finalRound = true;
    const leader = [...s.players].sort((a, b) => b.prestige - a.prestige)[0];
    log(s, `${leader.name} reaches ${RULES.goalPrestige} prestige. Final round!`, leader.id);
  }
}

function endTurn(s: GameState, now: number) {
  s.pending = null;
  s.resolved = false;
  s.space = null;
  s.current = (s.current + 1) % s.players.length;
  if (s.current === 0) {
    if (s.round % s.seasonRounds === 0) endSeason(s);
    if (s.finalRound || s.round >= maxRounds(s)) return finish(s);
    s.round += 1;
  }
  s.turnStartedAt = now;
}

// At the end of each season the single best show wins Collection of the Season,
// and the fashion world moves on to a new trend.
function endSeason(s: GameState) {
  const done = season(s);
  // The Season Finale: every house sends its strongest unshown look down the runway.
  const looks: Finale['looks'] = [];
  for (const p of s.players) {
    const unshown = p.collections.filter((c) => !c.shown);
    if (!unshown.length) continue;
    const pick = unshown
      .map((c) => ({ c, acc: bestAccessory(p, c) }))
      .sort((a, b) => showScore(s, p, b.c, RULES.finaleWalk, b.acc).total - showScore(s, p, a.c, RULES.finaleWalk, a.acc).total)[0];
    const r = present(s, p, pick.c, RULES.finaleWalk, pick.acc);
    looks.push({ playerId: p.id, name: pick.c.name, silhouette: pick.c.silhouette, fabric: pick.c.fabric, style: pick.c.style, accessory: pick.acc, total: r.total, parts: r.parts });
  }
  const best = s.seasonBest;
  s.finale = { n: (s.finale?.n ?? 0) + 1, season: done, looks, winner: best?.playerId ?? null };
  if (best) {
    const p = s.players.find((x) => x.id === best.playerId)!;
    p.prestige += RULES.seasonPrize[done];
    p.awards.push(`Collection of the Season: ${SEASONS[done]}`);
    notify(s, p.id, `${SEASONS[done]}: Collection of the Season`, `"${best.collection}" by ${p.name} (${best.total}) wins +${RULES.seasonPrize[done]} prestige.`);
    log(s, `${SEASONS[done]} closes. Collection of the Season: ${p.name}.`, p.id);
  }
  s.seasonBest = null;
  if (done + 1 < SEASONS.length && s.round < maxRounds(s)) {
    s.trend = draw(s, 'trend', [s.trend]);
    // a new season brief: every house below the limit receives a commission
    for (const p of s.players) {
      if (p.commissions.length < RULES.maxCommissions) p.commissions.push(draw(s, 'commission', [...p.commissions, ...p.completed]));
    }
    log(s, `${SEASONS[done + 1]} opens. Trend: ${byId(TRENDS, s.trend).name}. New commissions are in.`);
  }
  checkGoal(s);
}

export function ranking(s: GameState): Player[] {
  return [...s.players].sort((a, b) => b.prestige - a.prestige || b.followers - a.followers || b.dollars - a.dollars);
}

function finish(s: GameState) {
  s.status = 'ended';
  const r = ranking(s);
  const best = r[0];
  s.winners = r.filter((p) => p.prestige === best.prestige && p.followers === best.followers && p.dollars === best.dollars).map((p) => p.id);
  log(s, `${s.winners.map((id) => s.players.find((p) => p.id === id)!.name).join(' & ')} takes the house.`);
}

// ─── Utilities ─────────────────────────────────────────────────────────────

function log(s: GameState, text: string, playerId?: string) {
  s.log.push({ n: ++s.logN, text, playerId });
  if (s.log.length > 40) s.log.splice(0, s.log.length - 40);
}

function clone<T>(x: T): T {
  return JSON.parse(JSON.stringify(x));
}

function cleanName(name: string): string {
  return String(name ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 18);
}

export { RuleError };
