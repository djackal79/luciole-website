import { useId } from 'react';
import { FABRICS, STYLES, byId } from '../engine/data';
import { art } from './art';

/** The painted fabric texture when there is one, else the drawn swatch. */
export const fabricFill = (id: string): string => {
  const tex = art(`fabrics/${id}`);
  return tex ? `url(${tex}) center/cover` : byId(FABRICS, id).swatch;
};

// A fashion croquis: the silhouette cut from the actual fabric swatch, with
// the style's tone as the sash. Every collection in the game is drawn this way.

const GARMENT: Record<string, string> = {
  gown: 'M42 30 C44 27 56 27 58 30 L60 48 C61 58 58 64 58 70 C66 110 80 150 88 194 L12 194 C20 150 34 110 42 70 C42 64 39 58 40 48 Z',
  slip: 'M41 32 L45 30 L55 30 L59 32 L62 72 L68 138 L32 138 L38 72 Z',
  suit: 'M33 31 L67 31 L71 104 L64 104 L62 192 L54 192 L50 118 L46 192 L38 192 L36 104 L29 104 Z',
  resort: 'M39 31 L61 31 L64 62 C72 90 80 130 82 158 L18 158 C20 130 28 90 36 62 Z',
  statement: 'M20 36 C28 22 72 22 80 36 L68 54 L62 74 L78 156 L22 156 L38 74 L32 54 Z',
  cape: 'M40 29 L60 29 C78 44 88 120 92 194 L8 194 C12 120 22 44 40 29 Z',
  tee: 'M30 32 L70 32 L82 50 L71 57 L68 94 L32 94 L29 57 L18 50 Z',
  // the pallu sweeps from the right hip over the left shoulder
  sari: 'M40 30 L58 30 L61 50 C62 62 60 70 60 76 C68 112 76 152 80 194 L20 194 C24 152 32 112 40 76 C40 70 38 60 39 50 Z M56 31 L64 30 C70 60 74 100 70 132 L62 126 C64 96 62 60 56 31 Z',
  kaftan: 'M38 30 L62 30 L90 58 L84 66 L66 52 C70 100 74 150 76 194 L24 194 C26 150 30 100 34 52 L16 66 L10 58 Z',
  trench: 'M34 30 L66 30 L72 60 L68 62 C70 100 74 140 76 170 L24 170 C26 140 30 100 32 62 L28 60 Z',
  jumpsuit: 'M36 31 L64 31 L66 92 L64 194 L55 194 L50 118 L45 194 L36 194 L34 92 Z',
};
const SASH: Record<string, string> = {
  gown: 'M40 66 L60 66 L60 72 L40 72 Z',
  slip: 'M39 70 L61 70 L61 74 L39 74 Z',
  suit: 'M30 66 L70 66 L70 70 L30 70 Z',
  resort: 'M36 60 L64 60 L64 65 L36 65 Z',
  statement: 'M33 52 L67 52 L67 57 L33 57 Z',
  cape: 'M38 31 L62 31 L58 37 L42 37 Z',
  tee: 'M30 88 L70 88 L70 94 L30 94 Z',
  sari: 'M40 70 L62 62 L62 67 L40 75 Z',
  kaftan: 'M34 58 L66 58 L66 62 L34 62 Z',
  trench: 'M31 74 L69 74 L69 79 L31 79 Z',
  jumpsuit: 'M35 70 L65 70 L65 75 L35 75 Z',
};
const LEGS: Record<string, string | undefined> = {
  slip: 'M42 138 L46 194 L49 194 L48 138 Z M52 138 L51 194 L54 194 L58 138 Z',
  resort: 'M42 158 L45 194 L48 194 L48 158 Z M52 158 L52 194 L55 194 L58 158 Z',
  statement: 'M42 156 L45 194 L48 194 L48 156 Z M52 156 L52 194 L55 194 L58 156 Z',
  tee: 'M32 94 L68 94 L64 194 L55 194 L50 112 L45 194 L36 194 Z',
  trench: 'M42 170 L45 194 L48 194 L48 170 Z M52 170 L52 194 L55 194 L58 170 Z',
};

export default function Look({
  silhouette, fabric, style, size = 120, faded = false, label,
}: { silhouette: string; fabric: string; style: string; size?: number; faded?: boolean; label?: string }) {
  const id = useId().replace(/:/g, '');
  const swatch = fabricFill(fabric);
  const tone = byId(STYLES, style).tone;
  const d = GARMENT[silhouette] ?? GARMENT.slip;
  const legs = LEGS[silhouette];
  return (
    <svg viewBox="0 0 100 200" width={size * 0.5} height={size} role="img" aria-label={label} style={{ opacity: faded ? 0.45 : 1 }}>
      <defs>
        <clipPath id={`g${id}`}><path d={d} /></clipPath>
        <linearGradient id={`s${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".38" />
          <stop offset=".45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
      </defs>
      {/* head, neck, arms: a pale croquis under the garment */}
      <g fill="#EFE9DD" opacity=".85">
        <ellipse cx="50" cy="15" rx="7.5" ry="9" />
        <rect x="47.5" y="22" width="5" height="10" />
        <path d="M33 34 L27 100 L30 101 L38 40 Z M67 34 L73 100 L70 101 L62 40 Z" opacity=".75" />
      </g>
      {legs && <path d={legs} fill={silhouette === 'tee' ? '#3A332C' : '#EFE9DD'} opacity={silhouette === 'tee' ? 1 : 0.75} />}
      <foreignObject x="0" y="0" width="100" height="200" clipPath={`url(#g${id})`}>
        <div style={{ width: '100%', height: '100%', background: swatch }} />
      </foreignObject>
      <path d={d} fill={`url(#s${id})`} />
      <path d={d} fill="none" stroke="#EFE9DD" strokeOpacity=".28" strokeWidth=".8" />
      <path d={SASH[silhouette] ?? SASH.slip} fill={tone} stroke="#C8973F" strokeOpacity=".5" strokeWidth=".5" />
    </svg>
  );
}

export function Swatch({ fabric, size = 40, className = '' }: { fabric: string; size?: number; className?: string }) {
  return (
    <span
      className={`inline-block border border-bone/20 shrink-0 ${className}`}
      style={{ width: size, height: size, background: fabricFill(fabric) }}
      aria-hidden
    />
  );
}
