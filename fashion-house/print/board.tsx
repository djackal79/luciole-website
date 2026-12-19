// The board: the 28-space runway loop, with the prestige track round the edge,
// the follower track inside the loop and the season, round, trend and best-show
// tracks in the middle. Spaces come from SPACES in src/engine/data.ts, in order.
import type { ReactNode } from 'react';
import { SPACES, SEASONS, RULES, type World } from '../src/engine/data';
import { SpaceIcon } from '../src/ui/icons';
import { SPEC, PHYSICAL, EDITION } from './physical';
import { C, art, doc } from './lib';
import { SPACE_SHORT, k } from './text';

const B = SPEC.bleed;
const S = SPEC.board.w; // trimmed side
const FULL = S + 2 * B;
const RING = 14; // prestige ring depth
const GAP = 3;
const CORNER = 64, DEPTH = 64;

const WORLD: Record<World, { bg: string; fg: string; ring: string; name: string }> = {
  maison: { bg: C.sand, fg: C.ink, ring: C.brass, name: 'La Maison · morning' },
  atelier: { bg: C.warmgrey, fg: C.ink, ring: C.oxblood, name: "L'Atelier · afternoon" },
  nocturne: { bg: C.dusk, fg: C.bone, ring: C.ember, name: 'Nocturne · after dark' },
};

const abs = (x: number, y: number, w: number, h: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: 'absolute', left: `${x}mm`, top: `${y}mm`, width: `${w}mm`, height: `${h}mm`, ...extra,
});

// ─── The loop ──────────────────────────────────────────────────────────────
// Index 0 (La Maison) sits in the bottom-right corner; play runs clockwise:
// along the bottom to the left, up the left side, across the top, down the right.

const N = SPACES.length;
if (N % 4 !== 0) throw new Error(`The square board needs a multiple of 4 spaces; SPACES has ${N}.`);
const PER = N / 4; // positions per side, counting one corner
const LOOP0 = B + RING + GAP; // outer edge of the loop
const LOOP = S - 2 * (RING + GAP); // loop square side
const EDGE = (LOOP - 2 * CORNER) / (PER - 1);

interface Slot { x: number; y: number; w: number; h: number; rot: number; corner: boolean }
function slot(i: number): Slot {
  const side = Math.floor(i / PER), j = i % PER; // j = 0 is the corner
  const L = LOOP0, R = LOOP0 + LOOP;
  if (j === 0) {
    const pos = [[R - CORNER, R - CORNER], [L, R - CORNER], [L, L], [R - CORNER, L]][side];
    return { x: pos[0], y: pos[1], w: CORNER, h: CORNER, rot: [0, 90, 180, 270][side], corner: true };
  }
  const o = CORNER + (j - 1) * EDGE; // distance from the side's starting corner
  switch (side) {
    case 0: return { x: R - o - EDGE, y: R - DEPTH, w: EDGE, h: DEPTH, rot: 0, corner: false }; // bottom, right to left
    case 1: return { x: L, y: R - o - EDGE, w: DEPTH, h: EDGE, rot: 90, corner: false }; // left, bottom to top
    case 2: return { x: L + o, y: L, w: EDGE, h: DEPTH, rot: 180, corner: false }; // top, left to right
    default: return { x: R - DEPTH, y: L + o, w: DEPTH, h: EDGE, rot: 270, corner: false }; // right, top to bottom
  }
}

function Icon({ kind, color, size }: { kind: (typeof SPACES)[number]['kind']; color: string; size: number }) {
  return <svg viewBox="0 0 20 20" style={{ width: `${size}mm`, height: `${size}mm` }}><SpaceIcon kind={kind} color={color} /></svg>;
}

function Space({ i }: { i: number }) {
  const sp = SPACES[i];
  const s = slot(i);
  const w = WORLD[sp.world];
  // draw upright in a box of (tile width × depth), then rotate into place
  const tw = s.corner ? CORNER : EDGE, th = s.corner ? CORNER : DEPTH;
  const big = sp.kind === 'fashionWeek' || sp.kind === 'maison' || sp.kind === 'awards';
  const pic = art(`spaces/${sp.kind}`);
  const artH = s.corner ? 30 : 24;
  return (
    <div style={abs(s.x, s.y, s.w, s.h)}>
      <div style={{
        position: 'absolute', left: '50%', top: '50%', width: `${tw}mm`, height: `${th}mm`,
        transform: `translate(-50%,-50%) rotate(${s.rot}deg)`, background: w.bg, color: w.fg,
        boxShadow: `inset 0 0 0 ${big ? 0.9 : 0.4}mm ${big ? C.ember : w.ring}`, overflow: 'hidden',
      }}>
        {pic ? <img src={pic} style={{ position: 'absolute', left: '1.2mm', top: '1.2mm', width: `${tw - 2.4}mm`, height: `${artH}mm`, objectFit: 'cover' }} />
          : <div style={{ position: 'absolute', left: 0, top: '4mm', width: '100%', display: 'flex', justifyContent: 'center' }}><Icon kind={sp.kind} color={w.fg} size={16} /></div>}
        <div style={{ position: 'absolute', left: `${tw / 2 - 4}mm`, top: `${artH - 3.5}mm`, width: '8mm', height: '8mm', borderRadius: '50%', background: w.bg, boxShadow: `0 0 0 .35mm ${w.ring}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon kind={sp.kind} color={w.fg === C.bone ? C.ember : C.ink} size={5.5} />
        </div>
        <div className="display" style={{ position: 'absolute', left: '2mm', right: '2mm', top: `${artH + 5}mm`, textAlign: 'center', fontSize: s.corner ? '13pt' : '9.5pt', lineHeight: 1.05 }}>{sp.name}</div>
        <div style={{ position: 'absolute', left: '2.2mm', right: '2.2mm', top: `${artH + (s.corner ? 11.5 : 10)}mm`, textAlign: 'center', fontSize: s.corner ? '7.4pt' : '6.6pt', lineHeight: 1.22 }}>{SPACE_SHORT[sp.kind]}</div>
        <div className="serif" style={{ position: 'absolute', left: '2mm', right: '2mm', bottom: '2mm', textAlign: 'center', fontStyle: 'italic', fontSize: '7.6pt', opacity: 0.8 }}>{sp.line}</div>
        <div className="num" style={{ position: 'absolute', right: '2mm', top: `${artH + 1.6}mm`, fontSize: '5pt', opacity: 0.5 }}>{i}</div>
      </div>
    </div>
  );
}

// ─── Prestige ring: 0–99 round the edge ────────────────────────────────────

function ringCells(count: number, x0: number, y0: number, side: number, depth: number) {
  // clockwise from the top-left corner; corners are depth × depth
  const per = count / 4; // cells per side counting one corner
  const edge = (side - 2 * depth) / (per - 1);
  const cells: { n: number; x: number; y: number; w: number; h: number }[] = [];
  for (let n = 0; n < count; n++) {
    const sd = Math.floor(n / per), j = n % per;
    const o = j === 0 ? 0 : depth + (j - 1) * edge;
    const len = j === 0 ? depth : edge;
    const R = x0 + side, Bt = y0 + side;
    if (sd === 0) cells.push({ n, x: x0 + o, y: y0, w: len, h: depth });
    else if (sd === 1) cells.push({ n, x: R - depth, y: y0 + o, w: depth, h: len });
    else if (sd === 2) cells.push({ n, x: R - o - len, y: Bt - depth, w: len, h: depth });
    else cells.push({ n, x: x0, y: Bt - o - len, w: depth, h: len });
  }
  return cells;
}

function PrestigeRing() {
  const cells = ringCells(PHYSICAL.prestigeTrack, B, B, S, RING);
  return <>
    <div style={abs(0, 0, FULL, FULL, { background: C.ink })} />
    {cells.map((c) => {
      const ten = c.n % 10 === 0, five = c.n % 5 === 0;
      return (
        <div key={c.n} style={abs(c.x, c.y, c.w, c.h, { boxShadow: `inset 0 0 0 .15mm ${C.sable}`, background: ten ? C.dusk : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
          <span className="num display" style={{ fontSize: ten ? '9pt' : five ? '7.5pt' : '6pt', color: ten ? C.ember : five ? C.bone : C.moth }}>{c.n}</span>
        </div>
      );
    })}
    <div className="eyebrow" style={abs(B + RING + GAP, B + RING + 0.4, 120, 2.4, { fontSize: '4.6pt', color: C.emberSoft, whiteSpace: 'nowrap' })}>Prestige · past 99, take a +100 marker and go round again</div>
  </>;
}

// ─── Follower ring: inside the loop ───────────────────────────────────────

const FR0 = LOOP0 + DEPTH + GAP, FRS = LOOP - 2 * (DEPTH + GAP), FRD = 15;
function FollowerRing() {
  const steps = PHYSICAL.followerTrackMax / PHYSICAL.followerStep; // 40
  const cells = ringCells(steps, FR0, FR0, FRS, FRD);
  return <>
    <div style={abs(FR0, FR0, FRS, FRS, { background: C.char })} />
    {cells.map((c) => {
      const v = c.n * PHYSICAL.followerStep;
      const thousand = v % 1000 === 0;
      const buzz = v % RULES.followersPerFWPoint === 0 && v > 0 ? Math.min(RULES.maxBuzz, v / RULES.followersPerFWPoint) : 0;
      return (
        <div key={c.n} style={abs(c.x, c.y, c.w, c.h, { boxShadow: `inset 0 0 0 .15mm ${C.sable}`, background: buzz ? C.sable : C.char, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: C.bone })}>
          <span className="num" style={{ fontSize: thousand ? '7pt' : '5.4pt', fontWeight: thousand ? 700 : 400, opacity: thousand ? 1 : 0.6 }}>{v === 0 ? '0' : `${v / 1000}k`}</span>
          {buzz ? <span className="eyebrow" style={{ fontSize: '4.2pt', color: C.emberSoft, letterSpacing: '.08em' }}>buzz +{buzz}</span> : null}
        </div>
      );
    })}
  </>;
}

// ─── Centre ────────────────────────────────────────────────────────────────

const CX0 = FR0 + FRD + GAP, CS = FRS - 2 * (FRD + GAP);
function Centre() {
  const sky = art('key/board-sky');
  const mono = art('key/fh-monogram');
  const rounds = Math.max(...Object.values(RULES.seasonRoundsFor));
  const ends: Record<number, string[]> = {};
  for (const [n, r] of Object.entries(RULES.seasonRoundsFor)) if (Number(n) >= 2) (ends[r] ??= []).push(n);
  const cardW = SPEC.card.w + 3, cardH = SPEC.card.h + 3;
  const best = Array.from({ length: PHYSICAL.bestShowTo - PHYSICAL.bestShowFrom + 1 }, (_, i) => PHYSICAL.bestShowFrom + i);
  const bestCols = Math.ceil(best.length / 2);
  const bw = (CS - 16) / bestCols;
  return (
    <div style={abs(CX0, CX0, CS, CS, { overflow: 'hidden', color: C.bone })}>
      <div style={abs(0, 0, CS, CS, { background: `linear-gradient(135deg, ${C.dusk}, ${C.ink})` })} />
      {sky && <img src={sky} style={abs(0, 0, CS, CS, { objectFit: 'cover', opacity: 0.55 })} />}
      <div style={abs(0, 0, CS, CS, { background: 'radial-gradient(ellipse at 50% 45%, rgba(20,22,26,.15), rgba(20,22,26,.7))' })} />

      <div style={abs(0, 7, CS, 30, { textAlign: 'center' })}>
        {mono && <img src={mono} style={{ width: '14mm', height: '14mm', margin: '0 auto', borderRadius: '50%', objectFit: 'cover' }} />}
        <div className="display" style={{ fontSize: '30pt', lineHeight: 1.05, marginTop: '2mm' }}>{EDITION.title}</div>
        <div className="serif" style={{ fontStyle: 'italic', fontSize: '13pt', color: C.emberSoft }}>{EDITION.subtitle}</div>
      </div>

      {/* trend slot */}
      <div style={abs(10, 58, cardW, cardH, { border: `.5mm solid ${C.ember}`, background: 'rgba(20,22,26,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' })}>
        <div><div className="eyebrow" style={{ fontSize: '7pt', color: C.ember }}>The trend</div><div className="serif" style={{ fontStyle: 'italic', fontSize: '10pt', marginTop: '2mm', padding: '0 6mm' }}>Looks that match score +4 at Fashion Week</div></div>
      </div>
      <div style={abs(10 + cardW + 6, 58, cardW, cardH, { border: `.3mm dashed ${C.moth}`, display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
        <div className="eyebrow" style={{ fontSize: '6pt', color: C.moth }}>Trend deck</div>
      </div>

      {/* seasons */}
      <div style={abs(10 + 2 * cardW + 14, 58, CS - (10 + 2 * cardW + 14) - 10, 46)}>
        <div className="eyebrow" style={{ fontSize: '6.4pt', color: C.ember, marginBottom: '2mm' }}>Seasons</div>
        {SEASONS.map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '3mm', height: '12mm', borderBottom: `.2mm solid rgba(239,233,221,.2)` }}>
            <div style={{ width: '10mm', height: '10mm', borderRadius: '50%', boxShadow: `inset 0 0 0 .4mm ${C.ember}`, flex: 'none' }} />
            <div><div className="display" style={{ fontSize: '11pt' }}>{s}</div><div style={{ fontSize: '6.4pt', opacity: 0.8 }}>Collection of the Season +{RULES.seasonPrize[i]}</div></div>
          </div>
        ))}
      </div>
      {/* rounds */}
      <div style={abs(10 + 2 * cardW + 14, 108, CS - (10 + 2 * cardW + 14) - 10, 40)}>
        <div className="eyebrow" style={{ fontSize: '6.4pt', color: C.ember, marginBottom: '2mm' }}>Round of the season</div>
        <div style={{ display: 'flex', gap: '1mm' }}>
          {Array.from({ length: rounds }, (_, r) => r + 1).map((r) => (
            <div key={r} style={{ flex: 1, height: '11mm', boxShadow: `inset 0 0 0 .3mm ${ends[r] ? C.ember : C.moth}`, background: ends[r] ? 'rgba(200,151,63,.22)' : 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span className="num display" style={{ fontSize: '10pt' }}>{r}</span>
              {ends[r] && <span style={{ fontSize: '4.6pt', color: C.emberSoft, whiteSpace: 'nowrap' }}>{ends[r].join(' & ')} houses</span>}
            </div>
          ))}
        </div>
        <div style={{ fontSize: '6.2pt', marginTop: '1.6mm', opacity: 0.85, lineHeight: 1.3 }}>The season ends after the round marked for your number of houses: the Season Finale, then the next season.</div>
      </div>

      {/* best show */}
      <div style={abs(8, CS - 46, CS - 16, 38)}>
        <div className="eyebrow" style={{ fontSize: '6.4pt', color: C.ember, marginBottom: '1.6mm' }}>Best show this season · beat it to take the lead, ties keep the earlier show</div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${bestCols}, ${bw}mm)`, rowGap: '1mm' }}>
          {best.map((v) => (
            <div key={v} style={{ height: '11mm', boxShadow: `inset 0 0 0 .2mm ${C.moth}`, background: v % 5 === 0 ? 'rgba(200,151,63,.18)' : 'rgba(20,22,26,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="num" style={{ fontSize: '7pt' }}>{v}{v === PHYSICAL.bestShowTo ? '+' : ''}</span>
            </div>
          ))}
        </div>
      </div>

      {/* worlds key */}
      <div style={abs(10, 58 + cardH + 6, CS - 20, 14, { display: 'flex', gap: '6mm', alignItems: 'center', justifyContent: 'center' })}>
        {(Object.keys(WORLD) as World[]).map((wk) => (
          <div key={wk} style={{ display: 'flex', alignItems: 'center', gap: '2mm' }}>
            <div style={{ width: '6mm', height: '6mm', background: WORLD[wk].bg, boxShadow: `0 0 0 .3mm ${WORLD[wk].ring}` }} />
            <span className="eyebrow" style={{ fontSize: '5.6pt' }}>{WORLD[wk].name}</span>
          </div>
        ))}
      </div>
      <div className="serif" style={abs(10, 58 + cardH + 20, CS - 20, 12, { textAlign: 'center', fontStyle: 'italic', fontSize: '10pt', opacity: 0.9 })}>
        Roll two dice and move by the one you like. Clockwise from La Maison. One lap is a day in the life of the house.
      </div>
    </div>
  );
}

function BoardArt() {
  return (
    <div style={{ position: 'relative', width: `${FULL}mm`, height: `${FULL}mm`, background: C.ink }}>
      <PrestigeRing />
      <div style={abs(LOOP0 - GAP, LOOP0 - GAP, LOOP + 2 * GAP, LOOP + 2 * GAP, { background: C.char })} />
      {SPACES.map((_, i) => <Space key={i} i={i} />)}
      <FollowerRing />
      <Centre />
    </div>
  );
}

/** Full size, with bleed, for the manufacturer. */
export function boardDoc(): string {
  return doc({ w: FULL, h: FULL, title: 'Board 457 mm' }, <div className="page"><BoardArt /></div>);
}

/** Print-and-play: the board split over A4 pages with overlap and alignment marks. */
export function boardTiles(): string {
  const A4 = { w: 210, h: 297 }, m = 10, ov = 10;
  const tw = A4.w - 2 * m, th = A4.h - 2 * m; // printable window
  const cols = Math.ceil((FULL - ov) / (tw - ov)), rows = Math.ceil((FULL - ov) / (th - ov));
  const pages: ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const ox = c * (tw - ov), oy = r * (th - ov);
    pages.push(
      <div className="page" key={`${r}${c}`}>
        <div style={{ position: 'absolute', left: `${m}mm`, top: `${m}mm`, width: `${tw}mm`, height: `${th}mm`, overflow: 'hidden', outline: '.2mm dashed #999' }}>
          <div style={{ position: 'absolute', left: `${-ox}mm`, top: `${-oy}mm` }}><BoardArt /></div>
        </div>
        <div style={{ position: 'absolute', left: `${m}mm`, bottom: '3mm', fontSize: '6.5pt', color: '#555' }}>
          Board tile row {r + 1}, column {c + 1} of {rows} × {cols}. Overlap {ov} mm: trim the right and bottom edges of each tile on the dashed line where they meet the next one.
        </div>
      </div>,
    );
  }
  return doc({ w: A4.w, h: A4.h, title: 'Board tiles' }, <>{pages}</>);
}

export const BOARD_INFO = { full: FULL, edge: EDGE, corner: CORNER, k };
