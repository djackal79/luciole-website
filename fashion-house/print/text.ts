// Every printed rule, built from the same numbers the app plays by.
// Change RULES in src/engine/data.ts (or PHYSICAL in ./physical.ts) and the
// board, mats, cards and rulebook all say the new thing on the next build.

import {
  RULES, ROLES, STYLES, FABRICS, SILHOUETTES, TRENDS, TREND_BONUS, BUYERS, EVENTS, CELEBRITIES,
  ACCESSORIES, SEASONS, byId, type SpaceKind,
} from '../src/engine/data';
import { PHYSICAL } from './physical';

export const k = (n: number) => n.toLocaleString('en-AU');
export const usd = (n: number) => `$${n}`;
const designerFabrics = ['silk', 'velvet'].map((f) => byId(FABRICS, f).name).join(' and ');

export const walkLine = `Roll ${PHYSICAL.walkDice} dice: each ${PHYSICAL.walkHit}+ is 1 point (0–${PHYSICAL.walkDice}).`;
export const shootLine = `+${k(RULES.shootFollowers)} followers, plus ${k(PHYSICAL.followerStep)} for every ${PHYSICAL.shootPointsPer500} points of the collection you feature.`;
export const buzzLine = `+1 for every ${k(RULES.followersPerFWPoint)} followers (max +${RULES.maxBuzz}).`;

/** Short text printed on the board spaces. Keep each under ~110 characters. */
export const SPACE_SHORT: Record<SpaceKind, string> = {
  maison: `Pay day: ${usd(RULES.payBase)} + ${usd(RULES.payPerBoutique)} per boutique. Passing pays too.`,
  inspiration: `Draw 2 muses, keep 1. +1 prestige.`,
  fabric: `Reveal ${PHYSICAL.fabricReveal} fabrics. Buy one, or pass.`,
  studio: `Cut a collection. +${RULES.buildPrestige} prestige. A second look costs ${usd(RULES.secondLookFee)} more.`,
  sampling: `Pay ${usd(RULES.sampleCost)}: +${RULES.sampleBonus} to an unshown collection.`,
  buyer: `Draw a buyer. Sign, or roll to negotiate.`,
  celebrity: `Draw a client. Lend a look, or send a sample.`,
  retail: `Open a boutique: ${usd(RULES.boutiqueCost)}. +1 prestige.`,
  event: `Draw a headline. It happens now.`,
  shoot: `Feature a look for followers, then set the next trend.`,
  fashionWeek: `Show one collection, or watch from the front row.`,
  vintage: `Draw 2 accessories. Buy one for ${usd(RULES.accessoryCost)}, or pass.`,
  commission: `Draw 2 commissions, keep 1, or pass.`,
  gala: `Give ${usd(RULES.galaGifts[0][0])} (+${RULES.galaGifts[0][1]}) or ${usd(RULES.galaGifts[1][0])} (+${RULES.galaGifts[1][1]}). +${k(RULES.galaFollowers)} followers.`,
  collab: `Capsule with another house: +${RULES.collabPrestige} prestige, +${k(RULES.collabFollowers)} followers each.`,
  school: `Learn a technique: ${usd(RULES.schoolCost)}, then ${usd(RULES.schoolCost + RULES.schoolStep)}. +1 prestige.`,
  awards: `Les Lucioles: the awards are given now.`,
};

/** Full text, for the rulebook. */
export const SPACE_FULL: Record<SpaceKind, string> = {
  maison: `Pay day. Take ${usd(RULES.payBase)}, plus ${usd(RULES.payPerBoutique)} for each boutique you own (the Buyer takes ${usd(RULES.payPerBoutique + RULES.buyerBoutiqueBonus)} per boutique). You are paid whether you land on La Maison or pass it.`,
  inspiration: `Draw 2 muse cards (redraw any you already hold). Keep one and gain +1 prestige; put the other at the bottom of the deck. You hold up to ${RULES.maxMuses} muses; a new one replaces your oldest. A muse adds +${RULES.museBonus} to every show in its style.`,
  fabric: `Reveal fabric cards until ${PHYSICAL.fabricReveal} different fabrics show. Buy one at the price on the card, or pass. Discard the rest. A fabric card in hand lets you cut that fabric for free at the Design Studio.`,
  studio: `Cut a collection: choose any silhouette, any fabric and any style from your reference card and write it on your lookbook. Its score is silhouette + fabric + style + any signature pairing. Discard a matching fabric card, or pay the fabric's price + ${usd(RULES.rushFee)} rush fee. Gain +${RULES.buildPrestige} prestige. You may cut a second look on the same visit for ${usd(RULES.secondLookFee)} more. You can hold ${RULES.maxCollections} unshown collections.`,
  sampling: `Pay ${usd(RULES.sampleCost)} to perfect the toile of one unshown collection that has not been sampled: +${RULES.sampleBonus} to its score. Or pass.`,
  buyer: `Draw a buyer card and work out the offer it shows. Sign it and take the money, or negotiate: roll a die. 1: they walk, you get nothing. 2–3: the offer holds. 4–6: you get ×1.5, rounded up.`,
  celebrity: `Draw a celebrity. Lend them any collection you have cut, shown or not (you keep it). In their favourite style they give the full prestige and followers on the card; any other style gives half, rounded down. Or send a sample instead: +${k(500)} followers.`,
  retail: `Open a boutique for ${usd(RULES.boutiqueCost)}: take a boutique token and +1 prestige. Boutiques raise every pay day. Up to ${RULES.maxBoutiques}.`,
  event: `Draw a headline and do what it says at once. Nothing drops below zero.`,
  shoot: `Feature one collection, shown or not: ${shootLine} Or feature nothing for +${k(RULES.shootFollowers)}. Then draw 2 trend cards and choose the next trend. Put the old trend and the other card at the bottom of the trend deck.`,
  fashionWeek: `Show one unshown collection, or watch from the front row for +${k(500)} followers. A show scores the points below; gain that much prestige and ${usd(RULES.showPay)}. Tick the collection as shown.`,
  vintage: `Draw 2 accessory cards. Buy one for ${usd(RULES.accessoryCost)} or pass; put the rest at the bottom. You keep up to ${RULES.maxAccessories}. Each is used once, at your next show: +${RULES.accessoryBonus}, or +${RULES.accessoryBonus + RULES.accessoryMatch} if it matches the look's style.`,
  commission: `Draw 2 commissions. Keep one or pass; put the rest at the bottom. You hold up to ${RULES.maxCommissions}; a new one replaces your oldest. The moment you meet a commission's task, on anyone's turn, take its prestige and ${usd(RULES.commissionPay)}, and keep the card face up.`,
  gala: `Raise a paddle: give ${usd(RULES.galaGifts[0][0])} for +${RULES.galaGifts[0][1]} prestige, or ${usd(RULES.galaGifts[1][0])} for +${RULES.galaGifts[1][1]}. Or simply enjoy the evening. Either way, +${k(RULES.galaFollowers)} followers.`,
  collab: `Launch a capsule with another house of your choice: you gain +${RULES.collabPrestige} prestige, and you both gain +${k(RULES.collabFollowers)} followers. Or pass.`,
  school: `Learn a couture technique: take a technique token, +1 prestige now and +2 at every show you walk from now on. The first costs ${usd(RULES.schoolCost)}, the second ${usd(RULES.schoolCost + RULES.schoolStep)}. Up to ${RULES.maxSkill}.`,
  awards: `Les Lucioles, the firefly awards, for every house: People's Choice (most followers) +${RULES.awardPeoples}; Retailer of the Year (most boutiques, at least one) +${RULES.awardRetail}; Rising Star (lowest prestige) +${RULES.awardRising}; and the house that landed here is Host of the Night, +${RULES.awardHost}. Ties share an award; if every house ties, nobody wins it.`,
};

/** The show score, in order. */
export const SHOW_PARTS: { label: string; rule: string }[] = [
  { label: 'The collection', rule: 'Its lookbook score (with sampling).' },
  { label: 'Accessory', rule: `Spend one: +${RULES.accessoryBonus}, or +${RULES.accessoryBonus + RULES.accessoryMatch} if its style matches.` },
  { label: 'Techniques', rule: '+2 per technique token.' },
  { label: 'Muses', rule: `+${RULES.museBonus} per muse in the look's style.` },
  { label: 'On trend', rule: `+${TREND_BONUS} if the look matches the trend.` },
  { label: "Designer's eye", rule: `The Designer: +${RULES.designerEye}.` },
  { label: 'Front-row buzz', rule: buzzLine },
  { label: 'The walk', rule: walkLine },
];

export const roleOf = (id: string) => ROLES.find((r) => r.id === id)!;

export function buyerOffer(id: string): string {
  const b = byId(BUYERS, id);
  const bits = [usd(b.base)];
  if (b.perBoutique) bits.push(`${usd(b.perBoutique)} per boutique you own`);
  if (b.perThousandFollowers) bits.push(`${usd(b.perThousandFollowers)} per ${k(1000)} followers (max +$10)`);
  if (b.perShow) bits.push(`${usd(b.perShow)} per collection you have shown (max +$16)`);
  let s = bits.join(' + ');
  if (b.needsPrestige) s += `. Halved (round down) if you have under ${b.needsPrestige} prestige`;
  if (b.followers) s += `. Signing also brings +${k(b.followers)} followers`;
  return s + '.';
}

export function eventLines(id: string): string[] {
  const e = byId(EVENTS, id);
  const sign = (n: number) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);
  const out: string[] = [];
  if (e.prestige) out.push(`${sign(e.prestige)} prestige`);
  if (e.followers) out.push(`${e.followers > 0 ? '+' : '−'}${k(Math.abs(e.followers))} followers`);
  if (e.dollars) out.push(`${e.dollars > 0 ? '+' : '−'}$${Math.abs(e.dollars)}`);
  if (e.fabric) out.push('Take the top fabric card');
  if (e.othersFollowers) out.push(`Every other house +${k(e.othersFollowers)} followers`);
  if (e.allDollars) out.push(`Every house, you too, −$${Math.abs(e.allDollars)}`);
  return out;
}

export function trendTarget(id: string): { kind: string; name: string } {
  const m = byId(TRENDS, id).match;
  if (m.style) return { kind: 'Style', name: byId(STYLES, m.style).name };
  if (m.fabric) return { kind: 'Fabric', name: byId(FABRICS, m.fabric).name };
  return { kind: 'Silhouette', name: byId(SILHOUETTES, m.silhouette!).name };
}

export const styleName = (id: string) => byId(STYLES, id).name;
export const styleTone = (id: string) => byId(STYLES, id).tone;

export const ROLE_PERKS_NOTE = `The Designer pays $3 less for ${designerFabrics}.`;

export const SEASON_LINE = SEASONS.map((s, i) => `${s} (+${RULES.seasonPrize[i]})`).join(' · ');

export { RULES, ROLES, STYLES, FABRICS, SILHOUETTES, TRENDS, TREND_BONUS, BUYERS, EVENTS, CELEBRITIES, ACCESSORIES, SEASONS, byId };
