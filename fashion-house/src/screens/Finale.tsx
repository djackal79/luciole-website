import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SEASONS, RULES } from '../engine/data';
import type { Finale, GameState } from '../engine/types';
import Look from '../ui/Look';
import { art } from '../ui/art';
import { sfx } from '../ui/sfx';
import { Flashes } from '../moments/parts';
import { t, tcol } from '../i18n';

// The Season Finale: every house walks one look, in turn, then the season's best is named.
export default function SeasonFinale({ finale, game, onClose }: { finale: Finale; game: GameState; onClose: () => void }) {
  const [n, setN] = useState(0);
  const looks = finale.looks;
  const done = n >= looks.length;
  useEffect(() => {
    if (done) { sfx.fanfare(); return; }
    const t = setTimeout(() => { sfx.applause(); setN(n + 1); }, n === 0 ? 1400 : 2300);
    return () => clearTimeout(t);
  }, [n, done]);
  const name = (id: string | null) => game.players.find((p) => p.id === id)?.name ?? '';
  const winner = finale.winner ? game.players.find((p) => p.id === finale.winner) : null;
  const bg = art(`key/season-${['ss', 'aw', 'couture'][finale.season]}`) ?? art('key/season-finale') ?? art('key/fashion-week-runway');
  return (
    <motion.div role="dialog" aria-modal="true" aria-label={t('{season} finale', { season: t(SEASONS[finale.season]) })}
      className="fixed inset-0 z-[65] flex flex-col overflow-y-auto bg-ink text-bone"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {bg && <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40" style={{ background: `url(${bg}) center top/cover`, maskImage: 'linear-gradient(#000 30%, transparent)' }} />}
      {!done && n > 0 && <Flashes key={n} count={4} />}
      <div className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col px-5 pb-8 pt-10">
        <p className="eyebrow text-center text-ember">{t('The Season Finale')}</p>
        <h2 className="mt-2 text-center text-4xl sm:text-5xl">{t(SEASONS[finale.season])}</h2>
        <p className="mt-2 text-center font-serif text-lg italic text-bone/80">{t('Every house sends its strongest unshown look down the runway.')}</p>
        {looks.length === 0 && <p className="mt-10 text-center font-serif text-xl italic opacity-70">{t('Nobody had a look ready. The runway stays dark.')}</p>}
        <div className="mt-8 grid flex-1 grid-cols-2 items-end gap-4 sm:grid-cols-4">
          {looks.map((l, i) => {
            const p = game.players.find((x) => x.id === l.playerId)!;
            return (
              <motion.div key={l.playerId} className="flex flex-col items-center text-center"
                initial={{ opacity: 0, y: -60, scale: 0.7 }} animate={i < n ? { opacity: 1, y: 0, scale: 1 } : {}} transition={{ duration: 1.2, ease: 'easeOut' }}>
                <div className="relative" style={{ filter: finale.winner === l.playerId && done ? 'drop-shadow(0 0 24px rgba(200,151,63,.8))' : undefined }}>
                  <Look silhouette={l.silhouette} fabric={l.fabric} style={l.style} size={150} />
                </div>
                <p className="mt-2 text-xs uppercase tracking-widest" style={{ color: p.color }}>{p.name}</p>
                <p className="font-display text-sm leading-tight">{tcol(l.name)}</p>
                <p className="num font-display text-3xl text-ember">{l.total}</p>
              </motion.div>
            );
          })}
        </div>
        {done && winner && (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto mt-8 max-w-md border border-ember/60 bg-ink/80 px-6 py-4 text-center">
            <p className="eyebrow text-ember">{t('Collection of the Season')}</p>
            <p className="mt-1 font-display text-2xl">{name(finale.winner)}</p>
            <p className="num text-ember">{t('+{n} prestige', { n: RULES.seasonPrize[finale.season] })}</p>
          </motion.div>
        )}
        <div className="mt-8 flex justify-center">
          <button className="btn-ember w-full max-w-xs" onClick={onClose}>{done ? (game.status === 'ended' ? t('See the results') : t('On to the next season')) : t('Skip')}</button>
        </div>
      </div>
    </motion.div>
  );
}
