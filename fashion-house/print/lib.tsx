// Shared bits for the printed parts: fonts, colours, art lookup, page shells.
import { existsSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SPEC } from './physical';

export const ROOT = resolve(__dirname, '..');
const ART = join(ROOT, 'src/assets/art');
/** Drop higher-resolution art here under the same name (e.g. muses/m-moth.jpg) and it wins. */
export const HIRES = join(ROOT, 'print/art-hires');

const url = (p: string) => pathToFileURL(p).href;

/** Same keys as the app: art('muses/m-moth'). Hi-res override first, then the app's art. */
export function art(key: string): string | undefined {
  for (const base of [HIRES, ART]) {
    for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
      const p = join(base, `${key}.${ext}`);
      if (existsSync(p)) return url(p);
    }
  }
  return undefined;
}

/** Which art keys exist only at web resolution (for the build report). */
export function lowResKeys(): string[] {
  const out: string[] = [];
  for (const group of readdirSync(ART)) {
    for (const f of readdirSync(join(ART, group))) {
      const key = `${group}/${f.replace(/\.\w+$/, '')}`;
      const hi = ['png', 'jpg', 'jpeg', 'webp'].some((e) => existsSync(join(HIRES, `${key}.${e}`)));
      if (!hi) out.push(key);
    }
  }
  return out;
}

export const C = {
  ink: '#14161A', dusk: '#23202B', char: '#2A2620', bone: '#EFE9DD', ember: '#C8973F', emberSoft: '#E3C07E',
  moth: '#8B8B85', oxblood: '#5E2A2A', sand: '#E7DFD1', sable: '#3A332C', brass: '#B08D57', clay: '#B97A56',
  verdigris: '#6F8A7C', parchment: '#E9E1D2', warmgrey: '#B9B2A6', paper: '#F3EEE4',
};

const font = (family: string, file: string, weight: number, style = 'normal') =>
  `@font-face{font-family:'${family}';src:url('${url(join(ROOT, 'node_modules/@fontsource', file))}') format('woff2');font-weight:${weight};font-style:${style};}`;

export const FONTS = [
  font('Playfair Display', 'playfair-display/files/playfair-display-latin-400-normal.woff2', 400),
  font('Playfair Display', 'playfair-display/files/playfair-display-latin-600-normal.woff2', 600),
  font('Playfair Display', 'playfair-display/files/playfair-display-latin-400-italic.woff2', 400, 'italic'),
  font('Cormorant Garamond', 'cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2', 500),
  font('Cormorant Garamond', 'cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2', 500, 'italic'),
  font('Lato', 'lato/files/lato-latin-400-normal.woff2', 400),
  font('Lato', 'lato/files/lato-latin-700-normal.woff2', 700),
  font('Lato', 'lato/files/lato-latin-900-normal.woff2', 900),
].join('\n');

export const BASE_CSS = `
${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Lato,sans-serif;color:${C.ink};}
.display{font-family:'Playfair Display',serif}
.serif{font-family:'Cormorant Garamond',serif}
.eyebrow{font-family:Lato,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.22em}
.num{font-variant-numeric:tabular-nums lining-nums}
img{display:block}
`;

/** A page of fixed size. */
export function doc(opts: { w: number; h: number; css?: string; title: string }, body: ReactNode): string {
  const html = renderToStaticMarkup(<>{body}</>);
  return `<!doctype html><html><head><meta charset="utf-8"><title>${opts.title}</title><style>
@page{size:${opts.w}mm ${opts.h}mm;margin:0}
${BASE_CSS}
.page{width:${opts.w}mm;height:${opts.h}mm;position:relative;overflow:hidden;page-break-after:always;break-after:page}
${opts.css ?? ''}
</style></head><body>${html}</body></html>`;
}

/** Crop marks around a trimmed rectangle, drawn in the margin of a PnP sheet. */
export function CropMarks({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const L = 4, G = 1.2;
  const s = { position: 'absolute' as const, background: '#000' };
  const lines: ReactNode[] = [];
  for (const cx of [x, x + w]) {
    lines.push(<div key={`t${cx}`} style={{ ...s, left: `${cx - 0.1}mm`, top: `${y - G - L}mm`, width: '0.2mm', height: `${L}mm` }} />);
    lines.push(<div key={`b${cx}`} style={{ ...s, left: `${cx - 0.1}mm`, top: `${y + h + G}mm`, width: '0.2mm', height: `${L}mm` }} />);
  }
  for (const cy of [y, y + h]) {
    lines.push(<div key={`l${cy}`} style={{ ...s, top: `${cy - 0.1}mm`, left: `${x - G - L}mm`, height: '0.2mm', width: `${L}mm` }} />);
    lines.push(<div key={`r${cy}`} style={{ ...s, top: `${cy - 0.1}mm`, left: `${x + w + G}mm`, height: '0.2mm', width: `${L}mm` }} />);
  }
  return <>{lines}</>;
}

export const mm = (n: number) => `${n}mm`;
export const bleed = SPEC.bleed;

/** Cut lines for a grid of abutting pieces: marks in the sheet margin only, so they never print on a piece. */
export function GridMarks({ x0, y0, cw, ch, cols, rows }: { x0: number; y0: number; cw: number; ch: number; cols: number; rows: number }) {
  const s = { position: 'absolute' as const, background: '#000' };
  const L = Math.min(6, x0 - 1.5, y0 - 1.5), G = 1;
  const out: ReactNode[] = [];
  for (let c = 0; c <= cols; c++) {
    const x = x0 + c * cw;
    out.push(<div key={`t${c}`} style={{ ...s, left: `${x - 0.1}mm`, top: `${y0 - G - L}mm`, width: '0.2mm', height: `${L}mm` }} />);
    out.push(<div key={`b${c}`} style={{ ...s, left: `${x - 0.1}mm`, top: `${y0 + rows * ch + G}mm`, width: '0.2mm', height: `${L}mm` }} />);
  }
  for (let r = 0; r <= rows; r++) {
    const y = y0 + r * ch;
    out.push(<div key={`l${r}`} style={{ ...s, top: `${y - 0.1}mm`, left: `${x0 - G - L}mm`, height: '0.2mm', width: `${L}mm` }} />);
    out.push(<div key={`r${r}`} style={{ ...s, top: `${y - 0.1}mm`, left: `${x0 + cols * cw + G}mm`, height: '0.2mm', width: `${L}mm` }} />);
  }
  return <>{out}</>;
}
