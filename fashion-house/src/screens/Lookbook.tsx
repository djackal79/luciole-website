import { useState } from 'react';
import { useGame } from '../store/game';
import Look from '../ui/Look';
import { Back } from '../ui/RolePicker';
import { FABRICS, STYLES, byId } from '../engine/data';

export interface SavedLook { name: string; silhouette: string; fabric: string; style: string; total: number; house: string; at: number }
const KEY = 'fh.lookbook';

export function loadLooks(): SavedLook[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as SavedLook[]; } catch { return []; }
}
export function saveLook(l: SavedLook) {
  try { localStorage.setItem(KEY, JSON.stringify([l, ...loadLooks()].slice(0, 60))); } catch { /* storage off */ }
}

export default function Lookbook() {
  const go = useGame((s) => s.go);
  const [looks, setLooks] = useState(loadLooks);
  return (
    <div className="mx-auto max-w-5xl px-5 py-6 sm:py-10">
      <Back onClick={() => go('home')} />
      <p className="eyebrow mt-6">Every look you have walked</p>
      <h1 className="mt-2 text-4xl">The Lookbook</h1>
      {looks.length === 0 ? (
        <p className="mt-6 font-serif text-xl italic text-bone/70">Empty for now. Show a collection at Fashion Week and it lands here, on this device.</p>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {looks.map((l, i) => (
              <figure key={i} className="flex flex-col items-center border border-bone/10 p-4 text-center">
                <Look {...l} size={200} label={l.name} />
                <figcaption className="mt-3">
                  <p className="font-display text-lg leading-tight">{l.name}</p>
                  <p className="font-serif italic text-bone/60">{byId(FABRICS, l.fabric).name} · {byId(STYLES, l.style).name}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-widest text-moth">{l.house} · <span className="num text-ember">{l.total}</span> · {new Date(l.at).toLocaleDateString('en-AU')}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <button className="btn-quiet mt-8" onClick={() => { if (confirm('Clear the lookbook on this device?')) { try { localStorage.removeItem(KEY); } catch { /* */ } setLooks([]); } }}>
            Clear the lookbook
          </button>
        </>
      )}
    </div>
  );
}
