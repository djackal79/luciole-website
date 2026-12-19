// Tokens (punchboard) and banknotes (mini cards).
import type { ReactNode } from 'react';
import { RULES } from '../src/engine/data';
import { SpaceIcon } from '../src/ui/icons';
import type { SpaceKind } from '../src/engine/data';
import { HOUSE_COLOURS, PHYSICAL, SPEC, EDITION } from './physical';
import { C, art, doc, GridMarks } from './lib';

// ─── Tokens ────────────────────────────────────────────────────────────────

export interface TokenDef { id: string; label: string; d: number; count: number; face: ReactNode }

function Disc({ d, bg, ring, children }: { d: number; bg: string; ring: string; children: ReactNode }) {
  return (
    <div style={{ width: `${d}mm`, height: `${d}mm`, borderRadius: '50%', background: bg, boxShadow: `inset 0 0 0 ${d * 0.05}mm ${ring}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
      {children}
    </div>
  );
}
const ico = (kind: SpaceKind, color: string, size: number) => (
  <svg viewBox="0 0 20 20" style={{ width: `${size}mm`, height: `${size}mm` }}><SpaceIcon kind={kind} color={color} /></svg>
);
const lbl = (t: string, color: string, size = 4.6) => <div className="eyebrow" style={{ fontSize: `${size}pt`, color, letterSpacing: '.12em', marginTop: '.4mm' }}>{t}</div>;

export function tokens(): TokenDef[] {
  const T = SPEC.token;
  const out: TokenDef[] = [];
  HOUSE_COLOURS.forEach((h, i) => {
    out.push({ id: `boutique-${i}`, label: `Boutique (${h.name})`, d: T.d, count: RULES.maxBoutiques,
      face: <Disc d={T.d} bg={h.hex} ring={C.ink}>{ico('retail', C.ink, 10)}{lbl('Boutique', C.ink)}</Disc> });
    out.push({ id: `prestige-${i}`, label: `Prestige marker (${h.name})`, d: T.small, count: 1,
      face: <Disc d={T.small} bg={h.hex} ring={C.ink}><div className="display" style={{ fontSize: '13pt', color: C.ink }}>P</div></Disc> });
    out.push({ id: `followers-${i}`, label: `Follower marker (${h.name})`, d: T.small, count: 1,
      face: <Disc d={T.small} bg={h.hex} ring={C.bone}>{ico('shoot', C.ink, 9)}</Disc> });
    out.push({ id: `hundred-${i}`, label: `+100 prestige (${h.name})`, d: T.small, count: 3,
      face: <Disc d={T.small} bg={C.ink} ring={h.hex}><div className="display num" style={{ fontSize: '11pt', color: h.hex }}>+100</div></Disc> });
    out.push({ id: `twentyk-${i}`, label: `+20k followers (${h.name})`, d: T.small, count: 1,
      face: <Disc d={T.small} bg={C.ink} ring={h.hex}><div className="display num" style={{ fontSize: '10pt', color: h.hex }}>+{PHYSICAL.followerTrackMax / 1000}k</div></Disc> });
    out.push({ id: `seal-${i}`, label: `House seal (${h.name})`, d: T.small, count: 1,
      face: <Disc d={T.small} bg={h.hex} ring={C.ember}><div className="display" style={{ fontSize: '12pt', color: C.ink }}>✦</div>{lbl('Best', C.ink, 4)}</Disc> });
  });
  const tech = art('techniques/bias');
  out.push({ id: 'technique', label: 'Couture technique', d: T.d, count: RULES.maxSkill * 4,
    face: <Disc d={T.d} bg={C.parchment} ring={C.ember}>{tech ? <img src={tech} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: .35 }} /> : null}{ico('school', C.ink, 10)}{lbl('+2 at shows', C.ink, 4.4)}</Disc> });
  out.push({ id: 'round', label: 'Round marker', d: T.small, count: 1, face: <Disc d={T.small} bg={C.ember} ring={C.ink}>{lbl('Round', C.ink, 5)}</Disc> });
  out.push({ id: 'season', label: 'Season marker', d: T.small, count: 1, face: <Disc d={T.small} bg={C.dusk} ring={C.ember}>{lbl('Season', C.emberSoft, 5)}</Disc> });
  out.push({ id: 'best', label: 'Best show marker', d: T.small, count: 1, face: <Disc d={T.small} bg={C.bone} ring={C.ember}>{ico('fashionWeek', C.ink, 8)}</Disc> });
  out.push({ id: 'first', label: 'First house', d: T.d, count: 1, face: <Disc d={T.d} bg={C.dusk} ring={C.ember}>{ico('maison', C.emberSoft, 10)}{lbl('First house', C.emberSoft, 4.4)}</Disc> });
  return out;
}

export function tokensDoc(mode: 'pnp' | 'press'): string {
  const all = tokens().flatMap((t) => Array.from({ length: t.count }, (_, i) => ({ ...t, key: `${t.id}-${i}` })));
  const page = mode === 'press' ? { w: 290, h: 290 } : { w: 210, h: 297 };
  const pad = 2.5, margin = mode === 'press' ? 12 : 12;
  // shelf-pack: big discs first, then small
  const sorted = [...all].sort((a, b) => b.d - a.d);
  const pages: { x: number; y: number; t: (typeof all)[0] }[][] = [[]];
  let x = margin, y = margin, rowH = 0;
  for (const t of sorted) {
    if (x + t.d > page.w - margin) { x = margin; y += rowH + pad; rowH = 0; }
    if (y + t.d > page.h - margin - 8) { pages.push([]); x = margin; y = margin; rowH = 0; }
    pages[pages.length - 1].push({ x, y, t });
    x += t.d + pad; rowH = Math.max(rowH, t.d);
  }
  const cut = mode === 'press' ? '#EC008C' : '#999';
  return doc({ w: page.w, h: page.h, title: 'Tokens' }, <>
    {pages.map((pg, i) => (
      <div className="page" key={i}>
        {pg.map(({ x, y, t }) => (
          <div key={t.key} style={{ position: 'absolute', left: `${x}mm`, top: `${y}mm` }}>
            {/* 1.5 mm bleed ring behind the face */}
            <div style={{ position: 'absolute', left: '-1.2mm', top: '-1.2mm', width: `${t.d + 2.4}mm`, height: `${t.d + 2.4}mm`, borderRadius: '50%', background: mode === 'press' ? C.ink : 'transparent' }} />
            <div style={{ position: 'relative' }}>{t.face}</div>
            <div style={{ position: 'absolute', left: 0, top: 0, width: `${t.d}mm`, height: `${t.d}mm`, borderRadius: '50%', border: `.2mm ${mode === 'press' ? 'solid' : 'dashed'} ${cut}` }} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: `${margin}mm`, bottom: '5mm', fontSize: '6pt', color: '#777' }}>
          {EDITION.title} · tokens {i + 1}/{pages.length} · {mode === 'press' ? 'magenta = die line; face is the same on both sides' : 'print on card, glue to 2 mm board, cut on the dashed circles'} · {EDITION.version}
        </div>
      </div>
    ))}
  </>);
}

// ─── Money ─────────────────────────────────────────────────────────────────

const MB = SPEC.bleed, MW = SPEC.mini.w + 2 * MB, MH = SPEC.mini.h + 2 * MB;
const NOTE_TONE: Record<number, string> = { 1: C.sand, 5: '#DCCFB8', 10: '#C9D3C8', 20: '#E3CBA0' };

export const MONEY_CSS = `.note{position:relative;width:${MW}mm;height:${MH}mm;overflow:hidden}`;

function Note({ v }: { v: number }) {
  return (
    <div className="note" style={{ background: NOTE_TONE[v] ?? C.sand }}>
      <div style={{ position: 'absolute', left: `${MB + 2.5}mm`, top: `${MB + 2.5}mm`, right: `${MB + 2.5}mm`, bottom: `${MB + 2.5}mm`, border: `.35mm solid ${C.sable}`, boxShadow: `inset 0 0 0 1.2mm ${NOTE_TONE[v] ?? C.sand}, inset 0 0 0 1.45mm ${C.brass}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div className="eyebrow" style={{ fontSize: '5pt', color: C.sable }}>Maison</div>
        <div className="display num" style={{ fontSize: '30pt', color: C.ink, lineHeight: 1.1 }}>${v}</div>
        <svg viewBox="0 0 20 20" style={{ width: '7mm', height: '7mm' }}><SpaceIcon kind="awards" color={C.brass} /></svg>
        <div className="serif" style={{ fontStyle: 'italic', fontSize: '8pt', color: C.sable, marginTop: '1mm' }}>Fashion House</div>
      </div>
      <div className="display num" style={{ position: 'absolute', left: `${MB + 5}mm`, top: `${MB + 4.4}mm`, fontSize: '9pt' }}>{v}</div>
      <div className="display num" style={{ position: 'absolute', right: `${MB + 5}mm`, bottom: `${MB + 4.4}mm`, fontSize: '9pt', transform: 'rotate(180deg)' }}>{v}</div>
    </div>
  );
}

export function moneyFaces() {
  return PHYSICAL.money.map((m) => ({ id: `note-${m.value}`, copies: m.count, w: MW, h: MH, face: <Note v={m.value} /> }));
}

export function moneyDoc(): string {
  const A4 = { w: 210, h: 297 }, cw = SPEC.mini.w, ch = SPEC.mini.h, cols = 4, rows = 4;
  const x0 = (A4.w - cols * cw) / 2, y0 = (A4.h - rows * ch) / 2;
  const notes = PHYSICAL.money.flatMap((m) => Array.from({ length: m.count }, () => m.value));
  const pages: ReactNode[] = [];
  for (let i = 0; i < notes.length; i += cols * rows) {
    const chunk = notes.slice(i, i + cols * rows);
    pages.push(
      <div className="page" key={i}>
        {chunk.map((v, j) => (
          <div key={j} style={{ position: 'absolute', left: `${x0 + (j % cols) * cw}mm`, top: `${y0 + Math.floor(j / cols) * ch}mm`, width: `${cw}mm`, height: `${ch}mm`, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: `-${MB}mm`, top: `-${MB}mm` }}><Note v={v} /></div>
          </div>
        ))}
        <GridMarks x0={x0} y0={y0} cw={cw} ch={ch} cols={cols} rows={Math.ceil(chunk.length / cols)} />
        <div style={{ position: 'absolute', left: '10mm', bottom: '5mm', fontSize: '6pt', color: '#777' }}>{EDITION.title} · banknotes · {EDITION.version}</div>
      </div>,
    );
  }
  return doc({ w: A4.w, h: A4.h, css: MONEY_CSS, title: 'Money' }, <>{pages}</>);
}
