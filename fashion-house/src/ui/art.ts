import { SPACES } from '../engine/data';
import type { GameState } from '../engine/types';

// Painted art lives in src/assets/art/<group>/<id>.webp (stills) or .mp4
// (motion loops). Anything dropped in there with the right name is picked up
// automatically; anything missing falls back to the drawn version.
const files = import.meta.glob('../assets/art/**/*.{webp,jpg,png,mp4}', {
  eager: true, query: '?url', import: 'default',
}) as Record<string, string>;

const stills: Record<string, string> = {};
const loops: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  const key = path.replace('../assets/art/', '').replace(/\.\w+$/, '');
  if (path.endsWith('.mp4')) loops[key] = url; else stills[key] = url;
}

/** e.g. art('key/trophy') or art('muses/m-moth'). */
export const art = (key: string): string | undefined => stills[key];
export const loop = (key: string): string | undefined => loops[key];

export const spaceArt = (g: GameState): string | undefined =>
  g.space == null ? undefined : art(`spaces/${SPACES[g.space].kind}`);

/** Frames of a flip-book sequence: seq/<key>-1, seq/<key>-2, … in order.
 *  A missing frame is skipped, so a set with a gap still plays. */
export const seq = (key: string): string[] => {
  const out: string[] = [];
  for (let i = 1; i <= 8; i++) { const f = stills[`seq/${key}-${i}`]; if (f) out.push(f); }
  return out;
};

export const spaceSeq = (g: GameState): string[] =>
  g.space == null ? [] : seq(SPACES[g.space].kind);
