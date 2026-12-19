// The rulebook, A5. Every number comes from RULES (src/engine/data.ts) or PHYSICAL.
import type { ReactNode } from 'react';
import { SPACES, ROLES, RULES, SEASONS, TREND_BONUS, type SpaceKind, type World } from '../src/engine/data';
import { SpaceIcon } from '../src/ui/icons';
import { EDITION, PHYSICAL, SPEC, HOUSE_COLOURS } from './physical';
import { C, art, BASE_CSS } from './lib';
import { renderToStaticMarkup } from 'react-dom/server';
import { SPACE_FULL, SHOW_PARTS, usd, k, walkLine } from './text';
import { components } from './manifest';

/** Components for the rulebook: colour variants of a token counted together. */
function inBox(): [string, number][] {
  const m = new Map<string, number>();
  for (const r of components()) {
    if (r.part === 'Box') continue;
    const part = r.part.replace(new RegExp(` \\((${HOUSE_COLOURS.map((h) => h.name).join('|')})\\)$`), ' (one set per house)');
    m.set(part, (m.get(part) ?? 0) + r.qty);
  }
  return [...m];
}

const H = ({ children }: { children: ReactNode }) => <h2 className="display">{children}</h2>;

const WORLD_ORDER: World[] = ['maison', 'atelier', 'nocturne'];
const WORLD_NAME: Record<World, string> = { maison: 'La Maison: morning', atelier: "L'Atelier: afternoon", nocturne: 'Nocturne: after dark' };

function Spaces() {
  const seen = new Set<SpaceKind>();
  return <>{WORLD_ORDER.map((w) => {
    const kinds = SPACES.filter((s) => s.world === w).filter((s) => !seen.has(s.kind) && seen.add(s.kind));
    return (
      <div key={w}>
        <h3 className="eyebrow">{WORLD_NAME[w]}</h3>
        {kinds.map((s) => (
          <div className="space" key={s.kind}>
            {art(`spaces/${s.kind}`) ? <img src={art(`spaces/${s.kind}`)} /> : <svg viewBox="0 0 20 20"><SpaceIcon kind={s.kind} color={C.ink} /></svg>}
            <div><b className="display">{s.name}</b> <span>{SPACE_FULL[s.kind]}</span></div>
          </div>
        ))}
      </div>
    );
  })}</>;
}

function Book() {
  const hero = art('key/home-hero');
  const rounds = RULES.seasonRoundsFor;
  return <>
    <section className="cover">
      {hero && <img src={hero} />}
      <div className="veil" />
      <div className="t">
        <div className="eyebrow" style={{ color: C.ember, fontSize: '7pt' }}>Rules</div>
        <h1 className="display">{EDITION.title}</h1>
        <p className="serif">{EDITION.subtitle}</p>
        <p className="meta eyebrow">{EDITION.players} houses · {EDITION.minutes} minutes · {EDITION.age}</p>
      </div>
    </section>

    <H>The idea</H>
    <p>You run a young fashion house. Over three seasons, {SEASONS.join(', ')}, you find muses, buy fabric, cut collections, sign buyers, dress the famous and walk the runway. Every lap of the board is a day in the life of the house: craft in the morning, business in the afternoon, the runway after dark.</p>
    <p>The house with the most <b>prestige</b> after the Haute Couture finale wins. Ties go to followers, then dollars.</p>

    <H>In the box</H>
    <table className="parts"><tbody>
      {inBox().map(([part, qty]) => <tr key={part}><td className="num">{qty}</td><td>{part}</td></tr>)}
    </tbody></table>

    <H>Setting up</H>
    <ol>
      <li>Open the board. Shuffle each deck separately and place them beside it: muses, fabrics, accessories, commissions, buyers, celebrities, headlines and trends. Turn the top trend face up on the trend space in the middle.</li>
      <li>Each player chooses a house (a player mat) and a colour. Take your pawn, your markers and your boutique tokens. Put your pawn on La Maison, your prestige marker on 0 and your follower marker on {k(1000)}.</li>
      <li>Take the money on your mat ({ROLES.map((r) => `${r.title.replace('The ', '')} ${usd(r.startDollars)}`).join(', ')}). The Buyer also starts with a boutique.</li>
      <li>Each player draws one muse and one commission and places them on their mat. Take a lookbook sheet, a pencil and a reference card.</li>
      <li>Put the season marker on {SEASONS[0]} and the round marker on 1. A season lasts {rounds[4]} rounds with four houses, {rounds[3]} with three and {rounds[2]} with two. The youngest player takes the first-house token.</li>
    </ol>

    <H>A turn</H>
    <p>Roll two dice and move your pawn clockwise by <b>one</b> of them, your choice. Several pawns can share a space. If you pass or land on La Maison, it is pay day. Then do what your space says (below). Most spaces let you pass if you would rather not.</p>
    <p>When every house has had a turn, move the round marker on. After the round marked for your number of houses comes the Season Finale.</p>

    <H>Collections</H>
    <p>At a Design Studio you <b>cut</b> a collection: choose any silhouette, any fabric and any style from the reference card and write them on your lookbook. Its score is the silhouette's points + the fabric's quality + the style's points, plus any signature pairing. Pay with a matching fabric card from your hand, or pay the fabric's rush price. You gain +{RULES.buildPrestige} prestige at once.</p>
    <p>You can hold {RULES.maxCollections} unshown collections. A collection is shown once, then it stays in your lookbook: you can still lend it to a celebrity or feature it at a shoot.</p>

    <H>Fashion Week</H>
    <p>Show one unshown collection. Add up:</p>
    <table className="parts"><tbody>{SHOW_PARTS.map((p) => <tr key={p.label}><td><b>{p.label}</b></td><td>{p.rule}</td></tr>)}</tbody></table>
    <p>Gain the total as prestige, and {usd(RULES.showPay)}. Move the best-show marker if you beat the best show this season.</p>

    <H>The spaces</H>
    <Spaces />

    <H>Trends</H>
    <p>There is always one trend. A look that matches it (its style, its fabric or its silhouette) scores +{TREND_BONUS} at its show, +{TREND_BONUS * 2} for the Stylist. The trend changes at every Fashion Shoot and at the start of every season.</p>

    <H>Commissions</H>
    <p>A commission is a task. The moment any house meets the task on its card, even on someone else's turn, it takes the prestige shown and {usd(RULES.commissionPay)}. Keep finished commissions face up: you cannot take the same one twice.</p>

    <H>The Season Finale</H>
    <p>After the last round of a season, every house with an unshown collection sends its highest-scoring one down the runway, with its best accessory and a walk of {RULES.finaleWalk}. Score each as a normal show.</p>
    <p>Then the best single show of the season, Fashion Week or finale, wins <b>Collection of the Season</b>: {SEASONS.map((s, i) => `+${RULES.seasonPrize[i]} in ${s}`).join(', ')}. If two shows tie, the earlier one wins. Reset the best-show marker, turn up a new trend, and every house holding fewer than {RULES.maxCommissions} commissions draws one. After {SEASONS[SEASONS.length - 1]}, the game ends.</p>

    <H>The houses</H>
    {ROLES.map((r) => <p key={r.id}><b className="display">{r.title}.</b> {r.pitch} {r.perks.join('. ')}. Starts with {usd(r.startDollars)}{r.startBoutiques ? ' and a boutique' : ''}.</p>)}

    <H>Small print</H>
    <ul>
      <li>Followers move in steps of {k(PHYSICAL.followerStep)}: anything that would give an odd amount rounds down. Past {k(PHYSICAL.followerTrackMax)}, take a +{PHYSICAL.followerTrackMax / 1000}k marker and carry on from 0.</li>
      <li>Prestige past 99: take a +100 marker and carry on from 0.</li>
      <li>Nothing drops below zero. Money is unlimited; use paper if the bank runs dry.</li>
      <li>If a deck runs out, shuffle its discards to make a new one.</li>
      <li>When a card says "draw 2", redraw any card you already hold.</li>
    </ul>

    <H>The table edition and the app</H>
    <p className="small">This edition plays by the same rules as the Fashion House app, with four changes so it works without a computer. The walk is dice: {walkLine} Followers round down to {k(PHYSICAL.followerStep)}. A Fashion Shoot gives {k(PHYSICAL.followerStep)} followers per {PHYSICAL.shootPointsPer500} points of the featured look rather than 150 per point. The fabric market draws from a deck of {PHYSICAL.fabricCopies} copies of each fabric. Solo play against the app's house bots is not in this edition.</p>
    <p className="small" style={{ marginTop: '6mm', color: C.moth }}>{EDITION.title} · {EDITION.version} · built from the game data</p>
  </>;
}

export function rulebookDoc(): string {
  const css = `
@page{size:${SPEC.rulebook.w}mm ${SPEC.rulebook.h}mm;margin:13mm 12mm 15mm}
@page:first{margin:0}
${BASE_CSS}
body{font-size:8.6pt;line-height:1.42;color:${C.ink}}
.cover{position:relative;width:${SPEC.rulebook.w}mm;height:${SPEC.rulebook.h}mm;overflow:hidden;background:${C.ink};break-after:page;color:${C.bone}}
.cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover .veil{position:absolute;inset:0;background:linear-gradient(to top,rgba(20,22,26,.92),rgba(20,22,26,.1) 60%)}
.cover .t{position:absolute;left:12mm;right:12mm;bottom:16mm}
.cover h1{font-size:34pt;font-weight:400;line-height:1}
.cover .serif{font-style:italic;font-size:15pt;color:${C.emberSoft};margin-top:2mm}
.cover .meta{font-size:6.4pt;margin-top:5mm}
h2{font-size:15pt;font-weight:400;margin:6mm 0 2mm;break-after:avoid;border-bottom:.3mm solid ${C.ember};padding-bottom:1mm}
h3{font-size:6.6pt;color:${C.brass};margin:4mm 0 1.6mm}
p{margin:0 0 2mm}
ol,ul{padding-left:5mm;margin:0 0 2mm}
li{margin-bottom:1.4mm}
.parts{border-collapse:collapse;width:100%;margin:1mm 0 2.4mm;font-size:8pt}
.parts td{padding:.8mm 1.4mm;border-bottom:.15mm solid ${C.warmgrey};vertical-align:top}
.parts td:first-child{white-space:nowrap}
.space{display:flex;gap:2.6mm;margin-bottom:2.4mm;break-inside:avoid}
.space img,.space svg{width:13mm;height:13mm;object-fit:cover;flex:none;border-radius:1mm}
.space b{font-size:9.6pt;font-weight:400}
.small{font-size:7.6pt}
`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>Rulebook</title><style>${css}</style></head><body>${renderToStaticMarkup(<Book />)}</body></html>`;
}
