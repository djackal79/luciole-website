// The card decks. Every card is built from src/engine/data.ts: add a muse there
// and a muse card appears here on the next build.
import type { ReactNode } from 'react';
import {
  MUSES, FABRICS, ACCESSORIES, COMMISSIONS, BUYERS, CELEBRITIES, EVENTS, TRENDS, RULES, TREND_BONUS,
} from '../src/engine/data';
import { SpaceIcon } from '../src/ui/icons';
import type { SpaceKind } from '../src/engine/data';
import { DECK, PHYSICAL, SPEC, type DeckId } from './physical';
import { C, art } from './lib';
import { buyerOffer, eventLines, k, styleName, styleTone, trendTarget, usd } from './text';

const B = SPEC.bleed;
const W = SPEC.card.w + 2 * B;
const H = SPEC.card.h + 2 * B;
const ART_H = 46; // from the top of the bleed

const ICON: Record<DeckId, SpaceKind> = {
  muse: 'inspiration', fabric: 'fabric', accessory: 'vintage', commission: 'commission', buyer: 'buyer',
  celebrity: 'celebrity', event: 'event', trend: 'shoot', role: 'maison',
};

export const CARD_CSS = `
.card{position:relative;width:${W}mm;height:${H}mm;overflow:hidden;background:${C.paper}}
.card .art{position:absolute;left:0;top:0;width:${W}mm;height:${ART_H}mm;object-fit:cover;object-position:50% 22%}
.card .artfill{position:absolute;left:0;top:0;width:${W}mm;height:${ART_H}mm}
.card .shade{position:absolute;left:0;top:${ART_H - .6}mm;width:${W}mm;height:.6mm;background:${C.ember}}
.card .tag{position:absolute;left:${B + 3}mm;top:${B + 3}mm;padding:.9mm 2mm .8mm;font-size:5.6pt;color:${C.bone}}
.card .corner{position:absolute;right:${B + 3}mm;top:${B + 2.6}mm;min-width:8mm;height:8mm;border-radius:4mm;padding:0 1.6mm;display:flex;align-items:center;justify-content:center;font-family:'Playfair Display';font-size:10pt;font-weight:600;background:${C.paper};color:${C.ink};box-shadow:0 0 0 .35mm ${C.ember}}
.card .title{position:absolute;left:${B + 3.5}mm;right:${B + 3.5}mm;top:${ART_H + 2}mm;color:${C.ink};font-family:'Playfair Display';font-size:12pt;line-height:1.05}
.card .body{position:absolute;left:${B + 3.5}mm;right:${B + 3.5}mm;top:${ART_H + 8.6}mm;bottom:${B + 7}mm;display:flex;flex-direction:column;gap:1.6mm}
.card .rule{font-size:7.4pt;line-height:1.28;color:${C.ink}}
.card .rule b{font-weight:900}
.card .flavour{font-family:'Cormorant Garamond';font-style:italic;font-size:9pt;line-height:1.12;color:${C.sable};margin-top:auto}
.card .stats{display:flex;gap:1.6mm;flex-wrap:wrap}
.card .stat{border:.3mm solid ${C.sable};padding:.6mm 1.6mm .5mm;font-size:6.6pt;font-weight:700;letter-spacing:.04em;white-space:nowrap}
.card .chip{display:inline-flex;align-items:center;gap:1.2mm;font-size:6.8pt;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.card .dot{width:3mm;height:3mm;border-radius:50%;box-shadow:0 0 0 .25mm rgba(0,0,0,.25)}
.card .foot{position:absolute;left:0;right:0;bottom:0;height:${B + 5.5}mm;display:flex;align-items:flex-start;justify-content:space-between;padding:1.5mm ${B + 3.5}mm 0;font-size:5.4pt;color:${C.bone}}
.card .foot svg{width:4mm;height:4mm}
.back{position:relative;width:${W}mm;height:${H}mm;overflow:hidden;background:${C.dusk}}
.back img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.9}
.back .frame{position:absolute;left:${B + 3.5}mm;top:${B + 3.5}mm;right:${B + 3.5}mm;bottom:${B + 3.5}mm;border:.35mm solid ${C.ember};}
.back .ribbon{position:absolute;left:0;right:0;top:${H / 2 - 7}mm;height:14mm;display:flex;flex-direction:column;align-items:center;justify-content:center;color:${C.bone}}
.back .ribbon .n{font-family:'Playfair Display';font-size:15pt;letter-spacing:.04em}
.back .ribbon .s{font-size:5.6pt;margin-top:.8mm;color:${C.emberSoft}}
`;

function Icon({ kind, color, size = 4 }: { kind: SpaceKind; color: string; size?: number }) {
  return <svg viewBox="0 0 20 20" style={{ width: `${size}mm`, height: `${size}mm` }}><SpaceIcon kind={kind} color={color} /></svg>;
}

function Style({ id }: { id: string }) {
  return <span className="chip"><span className="dot" style={{ background: styleTone(id) }} />{styleName(id)}</span>;
}

/** Art, or a drawn stand-in when no painting exists yet. */
function Art({ k: key, fill, deck }: { k: string; fill?: string; deck: DeckId }) {
  const src = art(key);
  if (src) return <img className="art" src={src} alt="" />;
  return (
    <div className="artfill" style={{ background: fill ?? `radial-gradient(ellipse at 40% 35%, ${DECK[deck].band}, ${C.ink})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {!fill && <Icon kind={ICON[deck]} color={C.emberSoft} size={16} />}
    </div>
  );
}

function Face({ deck, artKey, fill, title, corner, children, flavour }: {
  deck: DeckId; artKey: string; fill?: string; title: string; corner?: ReactNode; children: ReactNode; flavour?: string;
}) {
  const d = DECK[deck];
  return (
    <div className="card">
      <Art k={artKey} fill={fill} deck={deck} />
      <div className="shade" />
      <div className="tag eyebrow" style={{ background: d.band }}>{d.name}</div>
      {corner != null && <div className="corner num">{corner}</div>}
      <div className="title">{title}</div>
      <div className="body">
        {children}
        {flavour && <div className="flavour">{flavour}</div>}
      </div>
      <div className="foot eyebrow" style={{ background: d.band }}>
        <span>Fashion House</span>
        <Icon kind={ICON[deck]} color={C.emberSoft} size={3.6} />
      </div>
    </div>
  );
}

export function CardBack({ deck }: { deck: DeckId }) {
  const src = art('key/card-back');
  return (
    <div className="back">
      {src && <img src={src} alt="" />}
      <div className="frame" />
      <div className="ribbon" style={{ background: DECK[deck].band, boxShadow: `0 .4mm 0 ${C.ember}, 0 -.4mm 0 ${C.ember}` }}>
        <div className="n">{DECK[deck].plural}</div>
        <div className="s eyebrow">Fashion House</div>
      </div>
    </div>
  );
}

export interface CardItem { id: string; copies: number; face: ReactNode }
export interface Deck { deck: DeckId; items: CardItem[] }

export function decks(): Deck[] {
  return [
    {
      deck: 'trend',
      items: TRENDS.map((t) => {
        const tg = trendTarget(t.id);
        return {
          id: t.id, copies: 1,
          face: (
            <Face deck="trend" artKey={`trends/${t.id}`} title={t.name} corner={`+${TREND_BONUS}`}>
              <div><div className="eyebrow" style={{ fontSize: '5.6pt', color: C.moth }}>{tg.kind}</div><div className="display" style={{ fontSize: '13pt', lineHeight: 1.1 }}>{tg.name}</div></div>
              <div className="rule" style={{ marginTop: 'auto' }}>Every look that matches is <b>on trend: +{TREND_BONUS}</b> at its show. The Stylist doubles it.</div>
            </Face>
          ),
        };
      }),
    },
    {
      deck: 'muse',
      items: MUSES.map((m) => ({
        id: m.id, copies: 1,
        face: (
          <Face deck="muse" artKey={`muses/${m.id}`} title={m.name} corner={`+${RULES.museBonus}`} flavour={m.line}>
            <Style id={m.style} />
            <div className="rule">While you hold this muse, every show in <b>{styleName(m.style)}</b> scores <b>+{RULES.museBonus}</b>.</div>
          </Face>
        ),
      })),
    },
    {
      deck: 'fabric',
      items: FABRICS.map((f) => {
        const cut = f.id === 'silk' || f.id === 'velvet';
        return {
          id: f.id, copies: PHYSICAL.fabricCopies,
          face: (
            <Face deck="fabric" artKey={`fabrics/${f.id}`} fill={f.swatch} title={f.name} corner={f.quality}>
              <div className="stats"><span className="stat">QUALITY {f.quality}</span><span className="stat">BOLT {usd(f.price)}</span><span className="stat">RUSH {usd(f.price + RULES.rushFee)}</span></div>
              <div className="rule">Discard this card to cut a collection in {f.name} <b>for free</b>. Without it, the studio charges the rush price.</div>
              {cut && <div className="rule">The Designer pays {usd(f.price - 3)} for this bolt.</div>}
            </Face>
          ),
        };
      }),
    },
    {
      deck: 'accessory',
      items: ACCESSORIES.map((a) => ({
        id: a.id, copies: 1,
        face: (
          <Face deck="accessory" artKey={`accessories/${a.id}`} title={a.name} corner={usd(RULES.accessoryCost)} flavour={a.line}>
            <Style id={a.style} />
            <div className="rule">Spend at your next show: <b>+{RULES.accessoryBonus}</b>, or <b>+{RULES.accessoryBonus + RULES.accessoryMatch}</b> if the look is {styleName(a.style)}.</div>
          </Face>
        ),
      })),
    },
    {
      deck: 'commission',
      items: COMMISSIONS.map((q) => ({
        id: q.id, copies: 1,
        face: (
          <Face deck="commission" artKey={`commissions/${q.id}`} title={q.name} corner={`+${q.prestige}`}>
            <div className="rule" style={{ fontSize: '8.4pt' }}><b>{q.task}</b></div>
            <div className="rule">The moment it is done, on anyone's turn: <b>+{q.prestige} prestige</b> and <b>{usd(RULES.commissionPay)}</b>. Keep this card face up.</div>
            <div className="flavour">Sealed in an envelope, left on the editor's desk.</div>
          </Face>
        ),
      })),
    },
    {
      deck: 'buyer',
      items: BUYERS.map((b) => ({
        id: b.id, copies: 1,
        face: (
          <Face deck="buyer" artKey={`buyers/${b.id}`} title={b.name} corner={usd(b.base)}>
            <div className="rule"><b>Offer:</b> {buyerOffer(b.id)}</div>
            <div className="rule">The Buyer adds +$6. Negotiate? Roll: <b>1</b> they walk · <b>2–3</b> it holds · <b>4–6</b> ×1.5.</div>
          </Face>
        ),
      })),
    },
    {
      deck: 'celebrity',
      items: CELEBRITIES.map((c) => ({
        id: c.id, copies: 1,
        face: (
          <Face deck="celebrity" artKey={`celebrities/${c.id}`} title={c.name} corner={`+${c.prestige}`}>
            <div className="chip" style={{ gap: '1.6mm' }}>Loves <Style id={c.taste} /></div>
            <div className="stats"><span className="stat">+{c.prestige} PRESTIGE</span><span className="stat">+{k(c.followers)} FOLLOWERS</span></div>
            <div className="rule">Lend a look in their style for the full reward; any other look earns half, rounded down. The Entrepreneur adds +2 prestige.</div>
          </Face>
        ),
      })),
    },
    {
      deck: 'event',
      items: EVENTS.map((e) => ({
        id: e.id, copies: 1,
        face: (
          <Face deck="event" artKey={`events/${e.id}`} title={e.name} flavour={e.line}>
            <div className="rule" style={{ fontSize: '8.6pt', lineHeight: 1.35 }}>
              {eventLines(e.id).map((l) => <div key={l}><b>{l}</b></div>)}
            </div>
          </Face>
        ),
      })),
    },
  ];
}

export const CARD = { W, H };
