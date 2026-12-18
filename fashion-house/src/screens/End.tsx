import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ranking } from '../engine/engine';
import { ROLES } from '../engine/data';
import type { GameState } from '../engine/types';
import Backdrop from '../ui/Backdrop';
import Fireflies from '../ui/Fireflies';
import Look from '../ui/Look';
import { sfx } from '../ui/sfx';
import { t, tcol } from '../i18n';

export default function End({ game, me, onLeave }: { game: GameState; me: string; onLeave: () => void }) {
  const r = ranking(game);
  const won = game.winners.includes(me);
  const champ = r[0];
  const best = [...champ.collections].filter((c) => c.shown).sort((a, b) => b.score - a.score)[0];
  useEffect(() => { sfx.fanfare(); }, []);
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-ink" role="dialog" aria-modal="true" aria-label={t('Season over')}>
      <Backdrop keys={['key/game-end', 'key/season-couture', 'key/les-lucioles-awards']} opacity={0.4} />
      <Fireflies count={40} />
      <div className="relative mx-auto flex min-h-full max-w-xl flex-col items-center px-5 py-12 text-center">
        <p className="eyebrow">{t('The lights go out on the season')}</p>
        <motion.h2 className="mt-3 text-5xl" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          {won ? t('Your house takes the season') : t('{who} takes the season', { who: game.winners.map((id) => game.players.find((p) => p.id === id)!.name).join(' & ') })}
        </motion.h2>
        {best && (
          <motion.div className="mt-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <Look silhouette={best.silhouette} fabric={best.fabric} style={best.style} size={220} />
            <p className="mt-2 font-serif italic text-bone/70">{tcol(best.name)}</p>
          </motion.div>
        )}
        <ol className="mt-8 w-full divide-y divide-bone/10 border-y border-bone/10 text-left">
          {r.map((p, i) => (
            <motion.li key={p.id} className="flex items-center gap-3 py-3" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 + i * 0.15 }}>
              <span className="num w-6 font-display text-xl text-moth">{i + 1}</span>
              <span className="h-3 w-3 rounded-full" style={{ background: p.color }} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-lg">{p.name}{p.id === me && <span className="text-moth"> ({t('you')})</span>}</span>
                <span className="block text-xs text-moth">{t(ROLES.find((x) => x.id === p.role)!.title)} · {t('{n} shows', { n: p.collections.filter((c) => c.shown).length })} · {t('{n} boutiques', { n: p.boutiques })}{p.awards.length ? ` · ${t('{n} awards', { n: p.awards.length })}` : ''}</span>
              </span>
              <span className="num font-display text-2xl text-ember">{p.prestige}</span>
            </motion.li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-moth">{t('Ties go to followers, then dollars.')}</p>
        <button className="btn-ember mt-8 w-full max-w-xs" onClick={onLeave}>{t('Back to the house')}</button>
      </div>
    </div>
  );
}
