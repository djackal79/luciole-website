import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SPACES, TRENDS, SEASONS, byId, type World } from '../engine/data';
import { season } from '../engine/engine';
import type { GameState } from '../engine/types';
import { SpaceIcon } from './icons';
import { art } from './art';
import { t as tr } from '../i18n';
import { spaceRule } from '../screens/HowTo';

const SKY = art('key/board-sky');

// The runway loop. One lap is one season: daylight at La Maison, afternoon in
// the atelier, after dark on the runway. The sky inside the loop moves with it.

const W = 360, H = 470, CX = 180, CY = 235, RX = 148, RY = 196;
export const spacePoint = (i: number) => {
  const a = Math.PI / 2 + (i * 2 * Math.PI) / SPACES.length;
  return { x: CX + RX * Math.cos(a), y: CY + RY * Math.sin(a) };
};

const TILE: Record<World, { fill: string; icon: string; ring: string }> = {
  maison: { fill: '#E7DFD1', icon: '#3A332C', ring: '#B08D57' },
  atelier: { fill: '#B9B2A6', icon: '#1C1F22', ring: '#5E2A2A' },
  nocturne: { fill: '#23202B', icon: '#C8973F', ring: '#C8973F' },
};

export const initial = (name: string) => (name.trim().split(/\s+/).pop() ?? name).charAt(0).toUpperCase();

export default function Board({
  game, positions, targets = [], focus, onFocus,
}: {
  game: GameState;
  positions: Record<string, number>;
  targets?: number[];
  focus: number | null;
  onFocus: (i: number | null) => void;
}) {
  const trend = byId(TRENDS, game.trend);
  const shown = game.space ?? null;
  const lens = focus;
  const hold = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hold.current), []);
  const enter = (i: number) => { window.clearTimeout(hold.current); onFocus(i); };
  const leave = () => { window.clearTimeout(hold.current); hold.current = window.setTimeout(() => onFocus(null), 160); };
  const cur = game.players[game.current];

  return (
    <div className="relative h-full w-full">
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full select-none" role="group" aria-label={tr('The board')}>
      <defs>
        <linearGradient id="sky" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#F5F0E8" />
          <stop offset=".3" stopColor="#E7DFD1" />
          <stop offset=".5" stopColor="#B97A56" />
          <stop offset=".68" stopColor="#23202B" />
          <stop offset="1" stopColor="#14161A" />
        </linearGradient>
        <radialGradient id="sun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FFF8E8" stopOpacity=".9" />
          <stop offset="1" stopColor="#FFF8E8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fly" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#E3C07E" />
          <stop offset=".3" stopColor="#C8973F" stopOpacity=".5" />
          <stop offset="1" stopColor="#C8973F" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hush" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#14161A" stopOpacity=".55" />
          <stop offset=".7" stopColor="#14161A" stopOpacity=".15" />
          <stop offset="1" stopColor="#14161A" stopOpacity="0" />
        </radialGradient>
        <clipPath id="tileClip" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5" /></clipPath>
        <clipPath id="inner"><ellipse cx={CX} cy={CY} rx={RX - 26} ry={RY - 26} /></clipPath>
      </defs>

      <g clipPath="url(#inner)">
        <rect width={W} height={H} fill="url(#sky)" />
        {SKY ? (
          <>
            {/* painted sky: rotated so morning sits by La Maison and night by the runway */}
            <image href={SKY} x={CX - 205} y={CY - 205} width={410} height={410} transform={`rotate(-80 ${CX} ${CY})`} preserveAspectRatio="xMidYMid slice" />
            <ellipse cx={CX} cy={CY} rx={RX - 26} ry={RY - 26} fill="url(#hush)" />
          </>
        ) : (
          <circle cx={70} cy={360} r={70} fill="url(#sun)" />
        )}
        {[[250, 120], [285, 170], [230, 90], [270, 230]].map(([x, y], i) => (
          <motion.circle key={i} cx={x} cy={y} r={9} fill="url(#fly)"
            animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 2.6 + i * 0.7, repeat: Infinity, delay: i * 0.5 }} />
        ))}
      </g>
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="#EFE9DD" strokeOpacity=".12" strokeWidth="38" />
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="#C8973F" strokeOpacity=".35" strokeDasharray="2 6" />


      {SPACES.map((sp, i) => {
        const { x, y } = spacePoint(i);
        const t = TILE[sp.world];
        const big = sp.kind === 'fashionWeek' || sp.kind === 'maison';
        const r = big ? 17 : 14.5;
        const isTarget = targets.includes(i);
        const isHere = game.space === i;
        return (
          <g key={i} transform={`translate(${x} ${y})`} className="cursor-pointer"
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') enter(i); }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') leave(); }}
            onClick={() => { window.clearTimeout(hold.current); onFocus(focus === i ? null : i); }}>
            {isTarget && (
              <motion.circle r={r + 6} fill="none" stroke="#E3C07E" strokeWidth={2}
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1.12, 0.95] }} transition={{ duration: 1.4, repeat: Infinity }} />
            )}
            {isHere && <circle r={r + 5} fill="#C8973F" opacity=".35" />}
            <motion.g initial={false} animate={{ scale: lens === i ? 1.3 : 1 }} transition={{ type: 'spring', stiffness: 380, damping: 24 }}>
              <circle r={r} fill={t.fill} />
              {art(`spaces/${sp.kind}`) ? (
                <image href={art(`spaces/${sp.kind}`)} x={-r} y={-r} width={r * 2} height={r * 2} clipPath="url(#tileClip)" preserveAspectRatio="xMidYMid slice" />
              ) : (
                <g transform="translate(-8 -8) scale(.8)"><SpaceIcon kind={sp.kind} color={t.icon} /></g>
              )}
              <circle r={r} fill="none" stroke={big ? '#C8973F' : t.ring} strokeOpacity={big ? 1 : 0.7} strokeWidth={big ? 1.8 : 1.2} />
            </motion.g>
            <title>{tr(sp.name)}</title>
          </g>
        );
      })}

      {game.players.map((p, k) => {
        const pos = positions[p.id] ?? p.position;
        const { x, y } = spacePoint(pos);
        const off = [[-7, -7], [7, -7], [-7, 7], [7, 7]][k];
        const active = p.id === cur.id && game.status === 'playing';
        return (
          <motion.g key={p.id} pointerEvents="none" initial={false} animate={{ x: x + off[0], y: y + off[1] }} transition={{ type: 'spring', stiffness: 320, damping: 26 }}>
            {active && <motion.circle r={11} fill={p.color} opacity={0.3} animate={{ scale: [0.8, 1.2, 0.8] }} transition={{ duration: 1.6, repeat: Infinity }} />}
            <circle r={6.5} fill={p.color} stroke="#14161A" strokeWidth={2} />
            <text y={3} textAnchor="middle" fontSize="7.5" fontFamily="Playfair Display" fill="#14161A">{initial(p.name)}</text>
          </motion.g>
        );
      })}
    </svg>
<div className="pointer-events-none absolute left-1/2 top-1/2 flex w-[52%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center text-center" style={{ textShadow: '0 1px 8px rgba(20,22,26,.6)' }}>
          {shown != null ? (
            <>
              <p className="text-[9px] uppercase tracking-[0.3em] text-ember-soft">{tr(SPACES[shown].world)}</p>
              <p className="mt-1 font-display text-xl leading-tight text-bone">{tr(SPACES[shown].name)}</p>
              <p className="mt-1 font-serif text-sm italic text-bone/85">{tr(SPACES[shown].line)}</p>
            </>
          ) : (
            <>
              <p className="text-[9px] uppercase tracking-[0.3em] text-ember-soft">{tr('The trend')}</p>
              <p className="mt-1 font-display text-xl leading-tight text-bone">{tr(trend.name)}</p>
              <p className="mt-1 font-serif text-sm italic text-bone/85">{tr(SEASONS[season(game)])} · {tr('round {n}', { n: game.round })}</p>
            </>
          )}
        </div>
      <Lens index={lens} />
    </div>
  );
}

/** A painted card that grows out of the hovered (or tapped) space, so it can be read at a glance.
 *  It glides from space to space rather than jumping, and steers toward the middle of the board. */
function Lens({ index }: { index: number | null }) {
  const at = index == null ? null : spacePoint(index);
  const sp = index == null ? null : SPACES[index];
  // lean a little toward the space but stay inside the sky, so no space is ever covered
  const ax = at ? CX + (at.x - CX) * 0.15 : CX;
  const ay = at ? CY + (at.y - CY) * 0.15 : CY;
  const left = (ax / W) * 100 - 24;
  const top = (ay / H) * 100;
  // grow out of the hovered space: scale from the card's edge nearest to it
  const ox = at ? Math.min(Math.max(50 + ((at.x - ax) / (0.48 * W)) * 100, -20), 120) : 50;
  const oy = at ? Math.min(Math.max(50 + ((at.y - ay) / (0.52 * H)) * 100, -20), 120) : 50;
  const pic = sp ? art(`spaces/${sp.kind}`) : undefined;
  return (
    <AnimatePresence>
      {sp && (
        <motion.div
          key="lens"
          aria-live="polite"
          className="pointer-events-none absolute z-10 w-[48%]" style={{ transformOrigin: `${ox}% ${oy}%` }}
          initial={{ opacity: 0, scale: 0.55, y: '-50%', left: `${left}%`, top: `${top}%` }}
          animate={{ opacity: 1, scale: 1, y: '-50%', left: `${left}%`, top: `${top}%` }}
          exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.18 } }}
          transition={{ type: 'spring', stiffness: 260, damping: 26, mass: 0.8 }}
        >
          <div className="overflow-hidden rounded-md border border-ember/50 bg-ink/95 shadow-[0_24px_50px_-12px_rgba(0,0,0,.75)] backdrop-blur-sm">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={sp.kind + index}
                initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}>
                {pic && <img src={pic} alt="" className="aspect-square w-full object-cover" draggable={false} />}
                <div className="p-2.5 text-left sm:p-3">
                  <p className="text-[9px] uppercase tracking-[0.3em] text-ember-soft">{tr(sp.world)}</p>
                  <p className="font-display text-base leading-tight text-bone sm:text-lg">{tr(sp.name)}</p>
                  <p className="mt-1 text-[11px] leading-snug text-bone/75 sm:text-xs">{spaceRule(sp.kind) ?? tr(sp.line)}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
