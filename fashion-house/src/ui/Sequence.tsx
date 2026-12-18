import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { t } from '../i18n';

// A flip-book made of stills: each frame drops onto the pile like a fresh
// print, slightly off-centre, every ~0.75s. Tap to deal it again.
const TILT = [-6, 5, -3, 2, -4, 3, -2, 1];
const NUDGE = [[-10, -4], [9, 3], [-5, -1], [3, 2], [-7, 1], [6, -2], [-2, 3], [0, 0]];

export default function Sequence({ frames, every = 750, line }: { frames: string[]; every?: number; line?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? frames.length : 1);
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (reduce || shown >= frames.length) return;
    const id = setTimeout(() => setShown((n) => n + 1), every);
    return () => clearTimeout(id);
  }, [shown, frames.length, every, reduce]);
  return (
    <button type="button" aria-label={t('Replay')} onClick={() => { setShown(1); setRound((r) => r + 1); }}
      className="relative mx-auto mt-5 block aspect-[4/5] w-[min(62vw,260px)]">
      {frames.slice(0, shown).map((src, i) => {
        const top = i === shown - 1;
        return (
          <motion.img key={`${round}-${i}`} src={src} alt="" draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ border: '6px solid #EFE9DD', borderBottomWidth: 18, boxShadow: '0 18px 30px -14px rgba(0,0,0,.55)' }}
            initial={reduce ? false : { opacity: 0, scale: 1.18, y: -18, rotate: TILT[i % 8] * 2 }}
            animate={{ opacity: top ? 1 : 0.92, scale: 1, y: 0, rotate: TILT[i % 8], x: `${NUDGE[i % 8][0]}%`, translateY: `${NUDGE[i % 8][1]}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }} />
        );
      })}
      {line && <span className="sr-only">{line}</span>}
    </button>
  );
}
