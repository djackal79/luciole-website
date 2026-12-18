import Sequence from '../ui/Sequence';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { art as artOf } from '../ui/art';
import { motion } from 'framer-motion';
import type { World } from '../engine/data';
import { sfx } from '../ui/sfx';
import { t, usd } from '../i18n';

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
};

export function Die({ value, tumble = false, size = 52 }: { value: number; tumble?: boolean; size?: number }) {
  return (
    <motion.svg viewBox="0 0 100 100" width={size} height={size} aria-label={`Die showing ${value}`}
      initial={tumble ? { rotate: -200, scale: 0.4, opacity: 0 } : false}
      animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 14 }}>
      <rect x="4" y="4" width="92" height="92" rx="16" fill="#EFE9DD" stroke="#C8973F" strokeWidth="3" />
      {PIPS[value]?.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8.5" fill="#14161A" />)}
    </motion.svg>
  );
}

// Each world lights the moment differently: daylight, afternoon, after dark.
export const WORLD_LOOK: Record<World, { bg: string; fg: string; sub: string; line: string; base: string }> = {
  maison: { base: '#ECE5D9', bg: 'radial-gradient(ellipse at 30% 0%, #FFFDF8 0%, #F5F0E8 45%, #E7DFD1 100%)', fg: '#3A332C', sub: '#6F8A7C', line: 'rgba(58,51,44,.18)' },
  atelier: { base: '#26231f', bg: 'radial-gradient(ellipse at 50% 0%, #4a443d 0%, #33302C 50%, #1f1c19 100%)', fg: '#F2EDE4', sub: '#B9B2A6', line: 'rgba(242,237,228,.16)' },
  nocturne: { base: '#16171c', bg: 'radial-gradient(ellipse at 50% 20%, rgba(200,151,63,.22) 0%, #23202B 40%, #14161A 100%)', fg: '#EFE9DD', sub: '#8B8B85', line: 'rgba(239,233,221,.14)' },
};

export function Shell({ world, eyebrow, title, line, children, footer, art, big = false, portrait = false, wide = false, backdrop, seq }: {
  world: World; eyebrow: string; title: string; line?: string; children: ReactNode; footer: ReactNode;
  art?: string; big?: boolean; portrait?: boolean; wide?: boolean; backdrop?: string; seq?: string[];
}) {
  const w = WORLD_LOOK[world];
  const bd = backdrop ?? artOf(`key/world-${world}`);
  return (
    <motion.div
      role="dialog" aria-modal="true" aria-label={title}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto"
      style={{ backgroundColor: w.base, backgroundImage: w.bg, color: w.fg }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}
    >
      {bd && (
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[78vh]"
          style={{
            backgroundImage: `url(${bd})`, backgroundSize: 'cover', backgroundPosition: 'center top',
            opacity: world === 'maison' ? 0.42 : 0.5,
            WebkitMaskImage: 'linear-gradient(to bottom, #000 25%, transparent 100%)', maskImage: 'linear-gradient(to bottom, #000 25%, transparent 100%)',
          }}
          initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 6, ease: 'easeOut' }} />
      )}
      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-6 pt-8 sm:pt-12">
        <motion.p className="eyebrow text-center" style={{ color: world === 'maison' ? '#B08D57' : '#C8973F' }}
          initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>{eyebrow}</motion.p>
        <motion.h2 className="mt-2 text-center text-4xl sm:text-5xl"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>{title}</motion.h2>
        {line && <p className="mt-2 text-center font-serif text-lg italic" style={{ color: w.sub }}>{line}</p>}
        {seq && seq.length > 1 ? <Sequence frames={seq} /> : art && (
          <motion.img src={art} alt="" aria-hidden="true" draggable={false}
            className={`mx-auto mt-5 rounded-xl object-cover ${portrait ? 'aspect-[4/5] w-[min(44vw,200px)] object-top' : wide ? 'aspect-[3/2] w-[min(80vw,340px)]' : `aspect-square ${big ? 'w-[min(68vw,300px)]' : 'w-28 sm:w-36'}`}`}
            style={{ boxShadow: world === 'maison' ? '0 12px 30px -12px rgba(58,51,44,.45)' : '0 0 50px -8px rgba(200,151,63,.45)', border: `1px solid ${w.line}` }}
            initial={{ opacity: 0, scale: 0.92, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7 }} />
        )}
        <div className="mt-8 flex flex-1 flex-col">{children}</div>
        <div className="sticky bottom-0 -mx-5 mt-6 flex flex-col items-center gap-2 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-6" style={{ background: `linear-gradient(to top, ${w.base} 72%, transparent)` }}>{footer}</div>
      </div>
    </motion.div>
  );
}

export function Points({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <motion.div className="text-center" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
      <p className="num font-display text-5xl text-ember">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.25em] opacity-70">{label}</p>
      {sub && <p className="mt-1 font-serif italic opacity-70">{sub}</p>}
    </motion.div>
  );
}

/** Camera flashes across the screen. */
export function Flashes({ count = 5, start = 0 }: { count?: number; start?: number }) {
  const [shots, setShots] = useState<{ id: number; x: number; y: number }[]>([]);
  useEffect(() => {
    const ts: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < count; i++) {
      ts.push(setTimeout(() => {
        sfx.flash();
        setShots((s) => [...s.slice(-4), { id: i, x: 10 + Math.random() * 80, y: 10 + Math.random() * 60 }]);
      }, start + i * (220 + Math.random() * 260)));
    }
    return () => ts.forEach(clearTimeout);
  }, [count, start]);
  return (
    <div className="pointer-events-none fixed inset-0 z-[55]" aria-hidden>
      {shots.map((s) => (
        <span key={s.id} className="flash absolute h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${s.x}%`, top: `${s.y}%`, background: 'radial-gradient(circle, rgba(255,250,240,.95) 0%, rgba(255,250,240,0) 45%)' }} />
      ))}
    </div>
  );
}

/** Count up to a number, for pay days and scores. */
export function CountUp({ to, prefix = '', ms = 900, money = false }: { to: number; prefix?: string; ms?: number; money?: boolean }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t0 = performance.now(); let raf = 0;
    const tick = (t: number) => {
      const f = Math.min(1, (t - t0) / ms);
      setV(Math.round(to * (1 - (1 - f) ** 3)));
      if (f < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <span className="num">{money ? usd(v) : <>{prefix}{v}</>}</span>;
}

/**
 * The walk: a light sweeps the runway three times. Tap while it is in the gold.
 * Each clean step is +1 at Fashion Week (0–3).
 */
export function WalkGame({ onDone }: { onDone: (hits: number) => void }) {
  const [step, setStep] = useState(0);
  const [hits, setHits] = useState<boolean[]>([]);
  const [x, setX] = useState(0);
  const t0 = useRef(performance.now());
  const done = useRef(false);
  const speed = [1.6, 2.1, 2.7][Math.min(step, 2)];
  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      setX((Math.sin(((t - t0.current) / 1000) * speed) + 1) / 2);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed]);
  const tap = () => {
    if (done.current) return;
    const hit = Math.abs(x - 0.5) < 0.11;
    hit ? sfx.chime() : sfx.miss();
    const next = [...hits, hit];
    setHits(next);
    setStep(next.length);
    if (next.length >= 3) {
      done.current = true;
      setTimeout(() => onDone(next.filter(Boolean).length), 600);
    }
  };
  return (
    <div className="flex flex-col items-center gap-5">
      <p className="font-serif text-lg italic opacity-80">{t('Tap as the light crosses the gold. Three steps.')}</p>
      <button onClick={tap} className="relative h-20 w-full max-w-md overflow-hidden border border-ember/40" aria-label={t('Step')}>
        <span className="absolute inset-y-0 left-[39%] w-[22%] bg-ember/25" />
        <span className="absolute inset-y-0 left-1/2 w-px bg-ember" />
        <span className="absolute top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${x * 100}%`, background: 'radial-gradient(circle, #FFF6E0 0%, #E3C07E 35%, rgba(200,151,63,0) 70%)' }} />
      </button>
      <div className="flex gap-3">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-3 w-10 border border-ember ${hits[i] === true ? 'bg-ember' : hits[i] === false ? 'bg-oxblood' : ''}`} />
        ))}
      </div>
    </div>
  );
}

/** A card that is dealt face down (the Luciole card back) and turns over. */
export function FlipCard({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const back = artOf('key/card-back');
  return (
    <div className={className} style={{ perspective: 1000 }}>
      <motion.div className="relative h-full" style={{ transformStyle: 'preserve-3d' }}
        initial={{ rotateY: 180 }} animate={{ rotateY: 0 }} transition={{ delay: delay + 0.35, duration: 0.85, ease: [0.3, 0.7, 0.2, 1] }}>
        <div className="h-full" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>{children}</div>
        <div className="absolute inset-0 overflow-hidden border border-ember/40"
          style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
            background: back ? `#14161A url(${back}) center/cover` : 'linear-gradient(160deg,#23202B,#14161A)' }} />
      </motion.div>
    </div>
  );
}
