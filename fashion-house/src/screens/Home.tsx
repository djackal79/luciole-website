import { motion } from 'framer-motion';
import { useGame, hasSoloSave } from '../store/game';
import Fireflies from '../ui/Fireflies';
import Look from '../ui/Look';
import { art } from '../ui/art';
import { t, fr, setLang } from '../i18n';

const EMBLEM = art('key/fh-monogram');
const NIGHT = art('key/home-hero') ?? art('key/world-nocturne');

const PARADE = [
  { silhouette: 'gown', fabric: 'silk', style: 'paris' },
  { silhouette: 'cape', fabric: 'velvet', style: 'nocturne' },
  { silhouette: 'suit', fabric: 'linen', style: 'quiet' },
  { silhouette: 'statement', fabric: 'organza', style: 'disco' },
  { silhouette: 'tee', fabric: 'crepe', style: 'nocturne' },
];

export default function Home() {
  const go = useGame((s) => s.go);
  const resumeSolo = useGame((s) => s.resumeSolo);
  const canResume = hasSoloSave();

  return (
    <div className="relative isolate flex min-h-[100dvh] flex-col overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_110%,#2A2620_0%,#14161A_60%)]" />
      {NIGHT && (
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[85vh] opacity-30"
          style={{ backgroundImage: `url(${NIGHT})`, backgroundSize: 'cover', backgroundPosition: '62% 30%', WebkitMaskImage: 'linear-gradient(to bottom,#000 30%,transparent)', maskImage: 'linear-gradient(to bottom,#000 30%,transparent)' }} />
      )}
      <Fireflies />

      <header className="flex items-center justify-between px-5 pt-5 sm:px-10">
        <span className="font-serif text-lg italic text-bone/70">Luciole</span>
        <div className="flex items-center gap-1">
          <button className="btn-quiet" aria-label={fr ? 'Switch to English' : 'Passer en français'} onClick={() => setLang(fr ? 'en' : 'fr')}>{fr ? 'EN' : 'FR'}</button>
          <button className="btn-quiet" onClick={() => go('lookbook')}>{t('Lookbook')}</button>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-10 text-center">
        {EMBLEM && (
          <motion.img src={EMBLEM} alt="" aria-hidden="true" draggable={false}
            className="mb-6 w-24 rounded-lg sm:w-28"
            style={{ boxShadow: '0 0 60px -10px rgba(200,151,63,.5)' }}
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9 }} />
        )}
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          {t('A season from morning to midnight')}
        </motion.p>
        <motion.h1
          className="mt-5 text-5xl leading-[0.95] sm:text-7xl"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8 }}
        >
          The Fashion <em className="font-serif font-normal text-ember">House</em>
        </motion.h1>
        <motion.p
          className="mt-5 max-w-md font-serif text-xl text-bone/75"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
        >
          {t('Find a muse, buy the silk, cut the look, and walk it at Fashion Week before the lights go out.')}
        </motion.p>

        {/* the runway parade */}
        <div className="relative mt-10 flex h-44 items-end justify-center gap-2 sm:gap-5">
          <div className="absolute bottom-0 left-1/2 h-px w-[120%] -translate-x-1/2 bg-gradient-to-r from-transparent via-ember/60 to-transparent" />
          {PARADE.map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.15, duration: 0.7 }}
              className={i === 2 ? 'scale-110' : 'opacity-80'}
            >
              {art(`parade/${i + 1}`) ? (
                <img src={art(`parade/${i + 1}`)} alt="" draggable={false} style={{ height: i === 2 ? 170 : 140 }}
                  className="w-auto drop-shadow-[0_10px_18px_rgba(0,0,0,.55)]" />
              ) : (
                <Look {...l} size={i === 2 ? 170 : 140} />
              )}
            </motion.div>
          ))}
        </div>

        <motion.div
          className="mt-10 flex w-full max-w-sm flex-col gap-3"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
        >
          {canResume && <button className="btn-ember" onClick={() => resumeSolo()}>{t('Resume your season')}</button>}
          <button className={canResume ? 'btn-line' : 'btn-ember'} onClick={() => go('solo')}>{t('Play against rival houses')}</button>
          <button className="btn-line" onClick={() => go('online')}>{t('Play online with friends')}</button>
          <button className="btn-quiet" onClick={() => go('howto')}>{t('How to play')}</button>
        </motion.div>
      </section>

      <footer className="px-5 pb-6 text-center text-[11px] tracking-widest text-moth">
        {t('FREE TO PLAY · 1–4 HOUSES · ABOUT 90 MINUTES')}
      </footer>
    </div>
  );
}
