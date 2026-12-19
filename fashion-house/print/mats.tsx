// Player mats (one per role), the lookbook pad and the atelier reference card.
import type { ReactNode } from 'react';
import { ROLES, SILHOUETTES, FABRICS, STYLES, SYNERGIES, RULES, SEASONS, byId } from '../src/engine/data';
import { SpaceIcon } from '../src/ui/icons';
import { SPEC, EDITION, PHYSICAL } from './physical';
import { C, art, doc } from './lib';
import { SHOW_PARTS, usd, k, SPACE_SHORT } from './text';

const abs = (x: number, y: number, w: number, h: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: 'absolute', left: `${x}mm`, top: `${y}mm`, width: `${w}mm`, height: `${h}mm`, ...extra,
});

function Slot({ x, y, label, sub, w = SPEC.card.w, h = SPEC.card.h }: { x: number; y: number; label: string; sub?: string; w?: number; h?: number }) {
  return (
    <div style={abs(x, y, w, h, { border: `.4mm dashed ${C.brass}`, borderRadius: `${SPEC.card.radius}mm`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '4mm' })}>
      <div className="eyebrow" style={{ fontSize: '6.4pt', color: C.brass }}>{label}</div>
      {sub && <div className="serif" style={{ fontStyle: 'italic', fontSize: '9pt', color: C.moth, marginTop: '1.6mm' }}>{sub}</div>}
    </div>
  );
}
function Ring({ x, y, d, label }: { x: number; y: number; d: number; label: string }) {
  return (
    <div style={abs(x, y, d, d, { borderRadius: '50%', border: `.4mm dashed ${C.brass}`, display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
      <span className="eyebrow" style={{ fontSize: '4.6pt', color: C.brass, textAlign: 'center' }}>{label}</span>
    </div>
  );
}

function Mat({ roleIdx }: { roleIdx: number }) {
  const r = ROLES[roleIdx];
  const pic = art(`roles/${r.id.toLowerCase()}`);
  const W = SPEC.mat.w, H = SPEC.mat.h;
  const left = 80;
  const cardX = (n: number) => left + 8 + n * (SPEC.card.w + 4);
  const d = SPEC.token.d + 2;
  return (
    <div className="page" style={{ background: C.paper }}>
      <div style={abs(0, 0, left, H, { background: C.dusk, color: C.bone })}>
        {pic && <img src={pic} style={abs(0, 0, left, 62, { objectFit: 'cover', objectPosition: '50% 15%' })} />}
        <div style={abs(6, 66, left - 12, 60)}>
          <div className="eyebrow" style={{ fontSize: '6pt', color: C.ember }}>Your house</div>
          <div className="display" style={{ fontSize: '19pt', lineHeight: 1.05, marginTop: '1mm' }}>{r.title}</div>
          <div className="serif" style={{ fontStyle: 'italic', fontSize: '11pt', color: C.emberSoft, marginTop: '1mm' }}>{r.pitch}</div>
          <ul style={{ listStyle: 'none', marginTop: '2.4mm', fontSize: '7.6pt', lineHeight: 1.35 }}>
            {r.perks.map((p) => <li key={p}>✦ {p}</li>)}
          </ul>
          <div style={{ fontSize: '7pt', marginTop: '2.4mm', opacity: 0.85, lineHeight: 1.35 }}>
            Start with <b>{usd(r.startDollars)}</b>{r.startBoutiques ? `, ${r.startBoutiques} boutique` : ''}, {k(1000)} followers, 1 muse and 1 commission.
          </div>
        </div>
        <div className="eyebrow" style={abs(6, 132, left - 12, 4, { fontSize: '5.6pt', color: C.ember })}>Boutiques · up to {RULES.maxBoutiques}</div>
        {[0, 1, 2, 3].map((i) => <Ring key={i} x={6 + i * 17.5} y={138} d={16} label={`${i + 1}`} />)}
        <div className="eyebrow" style={abs(6, 160, left - 12, 4, { fontSize: '5.6pt', color: C.ember })}>Couture techniques · +2 at every show</div>
        {[0, 1].map((i) => <Ring key={i} x={6 + i * (d + 3)} y={166} d={d} label={i ? `${usd(RULES.schoolCost + RULES.schoolStep)}` : usd(RULES.schoolCost)} />)}
        <div style={abs(6, 196, left - 12, 12, { fontSize: '6.2pt', lineHeight: 1.3, opacity: 0.8 })}>Fabric cards stay in your hand. Finished commissions stay face up beside the mat.</div>
      </div>

      <div className="eyebrow" style={abs(left + 8, 5, 200, 4, { fontSize: '6.4pt', color: C.sable })}>Muses · up to {RULES.maxMuses}, a new one replaces the oldest (left). +{RULES.museBonus} at every show in its style</div>
      {[0, 1, 2].map((i) => <Slot key={i} x={cardX(i)} y={10} label={`Muse ${i + 1}`} sub={i === 0 ? 'oldest' : i === 2 ? 'newest' : undefined} />)}
      <div className="eyebrow" style={abs(left + 8, 103, 200, 4, { fontSize: '6.4pt', color: C.sable })}>Commissions · up to {RULES.maxCommissions} · accessories · up to {RULES.maxAccessories}, fanned</div>
      {[0, 1].map((i) => <Slot key={i} x={cardX(i)} y={108} label={`Commission ${i + 1}`} sub={i === 0 ? 'oldest' : 'newest'} />)}
      <Slot x={cardX(2)} y={108} label="Accessories" sub={`+${RULES.accessoryBonus}, or +${RULES.accessoryBonus + RULES.accessoryMatch} in style. Spent at a show.`} />
      <div style={abs(left + 8, H - 9, 200, 5, { fontSize: '5.6pt', color: C.moth })}>{EDITION.title} · player mat · {EDITION.version}</div>
    </div>
  );
}

export function matsDoc(): string {
  return doc({ w: SPEC.mat.w, h: SPEC.mat.h, title: 'Player mats' }, <>{ROLES.map((_, i) => <Mat key={i} roleIdx={i} />)}</>);
}

// ─── Lookbook pad ──────────────────────────────────────────────────────────

const A5 = { w: 148, h: 210 };
const cell = (w: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ width: `${w}mm`, borderRight: `.2mm solid ${C.warmgrey}`, padding: '0 1mm', display: 'flex', alignItems: 'center', ...extra });

function Pad() {
  const cols = [
    { h: 'Silhouette', w: 27 }, { h: 'Fabric', w: 24 }, { h: 'Style', w: 24 }, { h: 'Pairing', w: 11 },
    { h: `Toile +${RULES.sampleBonus}`, w: 11 }, { h: 'Score', w: 11 }, { h: 'Shown', w: 18 },
  ];
  const showCols = 6;
  return (
    <div className="page" style={{ background: '#fff', padding: '8mm' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div className="display" style={{ fontSize: '16pt' }}>Lookbook</div>
        <div style={{ fontSize: '7pt', color: C.sable }}>House: ______________________ &nbsp; Role: ____________</div>
      </div>
      <div style={{ fontSize: '6.6pt', color: C.sable, marginTop: '1mm' }}>
        Write each collection when you cut it at the Design Studio. Score = silhouette + fabric + style + pairing (+{RULES.sampleBonus} if sampled). Hold {RULES.maxCollections} unshown at most.
      </div>
      <div style={{ marginTop: '3mm', border: `.3mm solid ${C.sable}`, fontSize: '6.4pt' }}>
        <div style={{ display: 'flex', height: '6mm', background: C.sand, fontWeight: 700 }}>
          <div style={cell(6)}>#</div>{cols.map((c) => <div key={c.h} style={cell(c.w)}>{c.h}</div>)}
        </div>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} style={{ display: 'flex', height: '8.2mm', borderTop: `.2mm solid ${C.warmgrey}` }}>
            <div style={cell(6, { color: C.moth })}>{i + 1}</div>
            {cols.map((c) => <div key={c.h} style={cell(c.w, { justifyContent: c.w < 12 ? 'center' : 'flex-start', color: C.warmgrey })}>{c.h === 'Shown' ? '☐  ____' : c.w < 12 ? '' : ''}</div>)}
          </div>
        ))}
      </div>
      <div className="display" style={{ fontSize: '11pt', marginTop: '4mm' }}>Shows</div>
      <div style={{ marginTop: '1.4mm', border: `.3mm solid ${C.sable}`, fontSize: '6.4pt' }}>
        <div style={{ display: 'flex', height: '5.6mm', background: C.sand, fontWeight: 700 }}>
          <div style={cell(38)}>Fashion Week</div>
          {Array.from({ length: showCols }, (_, i) => <div key={i} style={cell(15.3, { justifyContent: 'center' })}>Look #</div>)}
        </div>
        {[...SHOW_PARTS.map((p) => p.label), 'Total prestige'].map((l, i, a) => (
          <div key={l} style={{ display: 'flex', height: '5.6mm', borderTop: `.2mm solid ${C.warmgrey}`, fontWeight: i === a.length - 1 ? 700 : 400, background: i === a.length - 1 ? C.paper : 'transparent' }}>
            <div style={cell(38)}>{l}</div>
            {Array.from({ length: showCols }, (_, j) => <div key={j} style={cell(15.3)} />)}
          </div>
        ))}
      </div>
      <div style={{ fontSize: '6pt', color: C.moth, marginTop: '1.6mm' }}>The walk: {PHYSICAL.walkDice} dice, each {PHYSICAL.walkHit}+ scores 1. At a Season Finale the walk is {RULES.finaleWalk}. Every show also pays {usd(RULES.showPay)}.</div>
    </div>
  );
}

export function padDoc(): string {
  return doc({ w: A5.w, h: A5.h, title: 'Lookbook pad' }, <><Pad /><Pad /></>);
}

// ─── Reference card ────────────────────────────────────────────────────────

const th: React.CSSProperties = { textAlign: 'left', fontWeight: 700, borderBottom: `.3mm solid ${C.sable}`, padding: '.6mm 1mm' };
const td: React.CSSProperties = { padding: '.5mm 1mm', borderBottom: `.15mm solid ${C.warmgrey}` };

function Table({ head, rows, widths, left }: { head: string[]; rows: ReactNode[][]; widths?: string[]; left?: boolean }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '6.8pt' }}>
      <thead><tr>{head.map((h, i) => <th key={h} style={{ ...th, width: widths?.[i], textAlign: i && !left ? 'right' : 'left' }}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={{ ...td, textAlign: j && !left ? 'right' : 'left' }} className="num">{c}</td>)}</tr>)}</tbody>
    </table>
  );
}

const H2 = ({ children }: { children: ReactNode }) => <div className="display" style={{ fontSize: '11pt', margin: '3mm 0 1mm' }}>{children}</div>;

function RefFront() {
  return (
    <div className="page" style={{ background: C.paper, padding: '7mm' }}>
      <div className="eyebrow" style={{ fontSize: '6pt', color: C.brass }}>Atelier reference</div>
      <div className="display" style={{ fontSize: '15pt' }}>Cutting a collection</div>
      <div style={{ fontSize: '6.8pt', lineHeight: 1.3, marginTop: '1mm' }}>Pick one of each. Score = silhouette + fabric quality + style, plus any signature pairing.</div>
      <div style={{ display: 'flex', gap: '4mm' }}>
        <div style={{ flex: 1 }}>
          <H2>Silhouettes</H2>
          <Table head={['', 'pts']} rows={SILHOUETTES.map((s) => [s.name, s.points])} />
          <H2>Styles</H2>
          <Table head={['', 'pts']} rows={STYLES.map((s) => [<span key="s"><span style={{ display: 'inline-block', width: '2.4mm', height: '2.4mm', borderRadius: '50%', background: s.tone, marginRight: '1.2mm', verticalAlign: '-.3mm' }} />{s.name}</span>, s.points])} />
        </div>
        <div style={{ flex: 1.15 }}>
          <H2>Fabrics</H2>
          <Table head={['', 'quality', 'bolt', 'rush']} rows={FABRICS.map((f) => [f.name, f.quality, usd(f.price), usd(f.price + RULES.rushFee)])} />
          <H2>Signature pairings</H2>
          <Table head={['', '+']} rows={SYNERGIES.map((x) => [`${byId(SILHOUETTES, x.silhouette).name} + ${x.with.fabric ? byId(FABRICS, x.with.fabric).name : byId(STYLES, x.with.style!).name}`, `+${x.bonus}`])} />
        </div>
      </div>
    </div>
  );
}

function RefBack() {
  return (
    <div className="page" style={{ background: C.paper, padding: '7mm' }}>
      <div className="eyebrow" style={{ fontSize: '6pt', color: C.brass }}>Atelier reference</div>
      <div className="display" style={{ fontSize: '15pt' }}>Your turn</div>
      <div style={{ fontSize: '7pt', lineHeight: 1.35, marginTop: '1mm' }}>Roll two dice, move clockwise by <b>one</b> of them, do what the space says. Passing La Maison is pay day.</div>
      <H2>A show at Fashion Week</H2>
      <Table head={['', '']} rows={SHOW_PARTS.map((p) => [<b key="b">{p.label}</b>, p.rule])} widths={['32%', '68%']} left />
      <div style={{ fontSize: '6.6pt', marginTop: '1mm' }}>Gain the total as prestige, and {usd(RULES.showPay)}.</div>
      <H2>Season Finale</H2>
      <div style={{ fontSize: '6.8pt', lineHeight: 1.35 }}>After the last round of a season every house shows its highest-scoring unshown collection, with its best accessory and a walk of {RULES.finaleWalk}. The best single show of the season wins Collection of the Season: {SEASONS.map((s, i) => `${s} +${RULES.seasonPrize[i]}`).join(', ')}. Then a new trend, and every house holding fewer than {RULES.maxCommissions} commissions draws one.</div>
      <H2>Spaces</H2>
      <div style={{ fontSize: '6.2pt', lineHeight: 1.3, columns: 2, columnGap: '4mm' }}>
        {(Object.keys(SPACE_SHORT) as (keyof typeof SPACE_SHORT)[]).map((kk) => (
          <div key={kk} style={{ breakInside: 'avoid', marginBottom: '.8mm', display: 'flex', gap: '1mm' }}>
            <svg viewBox="0 0 20 20" style={{ width: '3mm', height: '3mm', flex: 'none' }}><SpaceIcon kind={kk} color={C.ink} /></svg>
            <span>{SPACE_SHORT[kk]}</span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: '6.2pt', color: C.moth, marginTop: '1.6mm' }}>Followers always round down to the nearest {PHYSICAL.followerStep}. Nothing drops below zero. Most prestige after the Haute Couture finale wins; ties go to followers, then dollars.</div>
    </div>
  );
}

export function referenceDoc(): string {
  return doc({ w: A5.w, h: A5.h, title: 'Reference' }, <><RefFront /><RefBack /></>);
}
