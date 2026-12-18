import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from '../store/game';
import { SPACES, TRENDS, RULES, ROLES, MUSES, STYLES, SEASONS, ACCESSORIES, COMMISSIONS, byId } from '../engine/data';
import { season, maxRounds } from '../engine/engine';
import type { GameState, Player } from '../engine/types';
import Board from '../ui/Board';
import Look, { Swatch } from '../ui/Look';
import Moment from '../moments/Moment';
import End from './End';
import { sfx, isMuted, setMuted } from '../ui/sfx';
import { Die } from '../moments/parts';
import SeasonFinale from './Finale';
import { t, tmsg, tcol, usd } from '../i18n';

export const k = (n: number) => (n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : `${n}`);

/** Walks tokens space by space when someone moves, then reports it has settled. */
function useWalk(game: GameState) {
  const [pos, setPos] = useState<Record<string, number>>(() => Object.fromEntries(game.players.map((p) => [p.id, p.position])));
  const [walking, setWalking] = useState(false);
  const seen = useRef(JSON.stringify(game.lastMove) + game.round);
  useEffect(() => {
    const key = JSON.stringify(game.lastMove) + game.round;
    const m = game.lastMove;
    if (key === seen.current || !m) {
      setPos(Object.fromEntries(game.players.map((p) => [p.id, p.position])));
      return;
    }
    seen.current = key;
    const steps = (m.to - m.from + SPACES.length) % SPACES.length;
    let i = 0;
    setWalking(true);
    setPos((p) => ({ ...p, [m.playerId]: m.from }));
    const t = setInterval(() => {
      i += 1;
      sfx.step();
      setPos((p) => ({ ...p, [m.playerId]: (m.from + i) % SPACES.length }));
      if (i >= steps) { clearInterval(t); setTimeout(() => setWalking(false), 250); }
    }, 190);
    return () => clearInterval(t);
  }, [game]);
  return { pos, walking };
}

export default function Table() {
  const { game, me, mode, room, busy, error, act, botStep, refresh, leave, clearError } = useGame();
  const [focus, setFocus] = useState<number | null>(null);
  const [muted, setM] = useState(isMuted());
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (mode !== 'online') return;
    const t = setInterval(() => void refresh(), 8000);
    return () => clearInterval(t);
  }, [mode, refresh]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 5000); return () => clearInterval(t); }, []);
  useEffect(() => { if (error) { const t = setTimeout(clearError, 4000); return () => clearTimeout(t); } }, [error, clearError]);

  const { pos, walking } = useWalk(game!);

  // The Season Finale plays for everyone when a season closes; rivals wait for it.
  const finaleSeen = useRef(game?.finale?.n ?? 0);
  const [finale, setFinale] = useState<GameState['finale']>(null);
  useEffect(() => {
    if (game?.finale && game.finale.n > finaleSeen.current) { finaleSeen.current = game.finale.n; setFinale(game.finale); }
  }, [game?.finale]);
  const noticeSeen = useRef(game?.notice?.n ?? 0);
  const [notice, setNotice] = useState<GameState['notice']>(null);
  useEffect(() => {
    if (game?.notice && game.notice.n > noticeSeen.current) {
      noticeSeen.current = game.notice.n; setNotice(game.notice); sfx.chime();
      const t = setTimeout(() => setNotice(null), 5200);
      return () => clearTimeout(t);
    }
  }, [game?.notice]);

  // Rival houses take their turns at a watchable pace.
  useEffect(() => {
    if (!game || mode !== 'solo' || game.status !== 'playing' || walking || finale) return;
    const p = game.players[game.current];
    if (!p.isBot) return;
    const pend = game.pending;
    const delay = !pend ? 800 : pend.kind === 'move' ? 900 : game.resolved ? 2200 : 1700;
    const t = setTimeout(botStep, delay);
    return () => clearTimeout(t);
  }, [game, mode, walking, botStep, finale]);

  if (!game || !me) return null;
  const cur = game.players[game.current];
  const mine = cur.id === me;
  const myself = game.players.find((p) => p.id === me)!;
  const pend = game.pending;
  const targets = pend?.kind === 'move' && game.status === 'playing'
    ? pend.dice.map((d) => (cur.position + d) % SPACES.length) : [];
  const showMoment = !!pend && pend.kind !== 'move' && !walking && game.status === 'playing';
  const idle = mode === 'online' && !mine && now - game.turnStartedAt > RULES.idleSkipMs;

  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      {/* top bar */}
      <header className="flex items-center gap-3 border-b border-bone/10 px-4 py-2.5">
        <button className="btn-quiet -ml-3" onClick={() => { if (game.status === 'ended' || confirm(t('Leave the table? Your seat is kept on this device.'))) leave(); }}>
          ← {t('Leave')}
        </button>
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-[10px] uppercase tracking-[0.25em] text-moth">
            {t(SEASONS[season(game)])} · {t('round {n} of {m}', { n: game.round, m: maxRounds(game) })}{game.finalRound && <span className="text-ember"> · {t('final round')}</span>}
            {room && <span> · {t('room')} {room}</span>}
          </p>
          <p className="truncate font-serif italic text-bone/80">{t('Trend')} : {t(byId(TRENDS, game.trend).name)}</p>
        </div>
        <button className="btn-quiet -mr-3" aria-pressed={!muted} onClick={() => { setMuted(!muted); setM(!muted); }}>
          {muted ? t('Sound off') : t('Sound on')}
        </button>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-4 p-3 lg:grid-cols-[minmax(0,1fr)_380px] lg:p-6">
        <section className="flex min-w-0 flex-col gap-3">
          <Houses game={game} me={me} />
          <div className="relative mx-auto aspect-[360/470] w-full max-w-[520px]">
            <Board game={game} positions={pos} targets={targets} focus={focus} onFocus={setFocus} />
          </div>
          <Dock game={game} mine={mine} busy={busy || walking} onRoll={() => { sfx.roll(); void act({ type: 'roll' }); }}
            onMove={(d) => { sfx.tap(); void act({ type: 'move', die: d }); }} />
          {idle && (
            <button className="btn-line mx-auto" onClick={() => void act({ type: 'skipIdle' })}>
              {t('{name} has gone quiet. Skip their turn', { name: cur.name })}
            </button>
          )}
        </section>

        <aside className="flex min-w-0 flex-col gap-4">
          <MyHouse p={myself} game={game} />
          <Log game={game} />
        </aside>
      </div>

      <AnimatePresence>
        {showMoment && <Moment key={`${game.round}-${game.current}-${game.space}`} game={game} mine={mine} act={act} busy={busy} />}
      </AnimatePresence>
      <AnimatePresence>
        {finale && <SeasonFinale finale={finale} game={game} onClose={() => setFinale(null)} />}
      </AnimatePresence>
      {game.status === 'ended' && !finale && <End game={game} me={me} onLeave={leave} />}
      <AnimatePresence>
        {notice && !finale && (
          <motion.div role="status" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }}
            className="fixed inset-x-4 top-3 z-[70] mx-auto max-w-md border border-ember/60 bg-ink/95 px-4 py-3 text-center shadow-2xl">
            <p className="eyebrow text-ember">{tmsg(notice.title)}</p>
            <p className="mt-1 font-serif italic text-bone/90">{tmsg(notice.text)}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.p role="alert" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-md border border-clay bg-ink px-4 py-3 text-center text-sm text-bone">
            {tmsg(error)}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function Houses({ game, me }: { game: GameState; me: string }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {game.players.map((p, i) => {
        const on = i === game.current;
        return (
          <div key={p.id} className={`flex min-w-[132px] flex-1 items-center gap-2 border px-3 py-2 ${on ? 'border-ember bg-ember/10' : 'border-bone/10'}`}>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: p.color }} />
            <div className="min-w-0">
              <p className="truncate text-sm">{p.name}{p.id === me && <span className="text-moth"> ({t('you')})</span>}</p>
              <p className="num text-[11px] text-moth">
                <span className="text-ember">{p.prestige}</span> {t('prestige')} · {usd(p.dollars)} · {k(p.followers)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Dock({ game, mine, busy, onRoll, onMove }: { game: GameState; mine: boolean; busy: boolean; onRoll: () => void; onMove: (d: 0 | 1) => void }) {
  const cur = game.players[game.current];
  const pend = game.pending;
  if (game.status !== 'playing') return null;
  if (!pend) {
    return mine ? (
      <div className="flex flex-col items-center gap-2">
        <button className="btn-ember w-full max-w-xs py-4 text-sm" disabled={busy} onClick={onRoll}>{t('Roll the dice')}</button>
        <p className="text-xs text-moth">{t('You roll two dice and choose which one to move by.')}</p>
      </div>
    ) : (
      <p className="text-center font-serif text-lg italic text-bone/70">{t('{name} is about to roll…', { name: cur.name })}</p>
    );
  }
  if (pend.kind !== 'move') return <div className="h-14" />;
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="eyebrow">{mine ? t('Choose your die') : t('{name} is choosing', { name: cur.name })}</p>
      <div className="flex gap-4">
        {([0, 1] as const).map((d) => {
          const to = (cur.position + pend.dice[d]) % SPACES.length;
          return (
            <button key={d} disabled={!mine || busy} onClick={() => onMove(d)}
              className="group flex w-36 flex-col items-center gap-2 border border-bone/15 p-3 transition-colors enabled:hover:border-ember disabled:cursor-default">
              <Die value={pend.dice[d]} tumble />
              <span className="font-display text-sm leading-tight">{t(SPACES[to].name)}</span>
              <span className="text-[10px] uppercase tracking-widest text-moth">{t(SPACES[to].world)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MyHouse({ p, game }: { p: Player; game: GameState }) {
  const role = ROLES.find((r) => r.id === p.role)!;
  const pct = Math.min(100, ((game.round - 1) % game.seasonRounds) / game.seasonRounds * 100);
  const unshown = p.collections.filter((c) => !c.shown);
  const shown = p.collections.filter((c) => c.shown);
  const left = game.seasonRounds - ((game.round - 1) % game.seasonRounds);
  return (
    <div className="panel p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-display text-xl">{p.name}</p>
        <p className="text-[10px] uppercase tracking-widest text-moth">{t(role.title)}</p>
      </div>
      <div className="mt-3">
        <div className="flex items-baseline justify-between text-xs"><span className="text-moth">{t('Prestige')}</span><span className="num font-display text-2xl text-ember">{p.prestige}</span></div>
        <div className="mt-1 h-1 bg-bone/10"><motion.div className="h-full bg-ember" animate={{ width: `${pct}%` }} /></div>
        <p className="mt-1 text-[11px] text-moth">{t(left > 1 ? '{season} finale in {n} rounds. Keep a look on the rail.' : '{season} finale in {n} round. Keep a look on the rail.', { season: t(SEASONS[season(game)]), n: left })}</p>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        <Stat label={t('Dollars')} value={usd(p.dollars)} />
        <Stat label={t('Followers')} value={k(p.followers)} />
        <Stat label={t('Boutiques')} value={`${p.boutiques}`} />
      </dl>

      <p className="eyebrow mt-4 text-moth">{t('Collections')}</p>
      {p.collections.length === 0 ? (
        <p className="mt-1 font-serif italic text-bone/60">{t('Nothing cut yet. Land on a Design Studio.')}</p>
      ) : (
        <div className="mt-2 flex gap-3 overflow-x-auto pb-1">
          {[...unshown, ...shown].map((c) => (
            <div key={c.id} className="flex w-20 shrink-0 flex-col items-center text-center">
              <Look silhouette={c.silhouette} fabric={c.fabric} style={c.style} size={96} faded={c.shown} label={tcol(c.name)} />
              <p className="mt-1 line-clamp-2 text-[10px] leading-tight text-bone/70">{tcol(c.name)}</p>
              <p className="num text-[11px] text-ember">{c.shown ? t('shown') : `${c.score}${c.sampled ? ` · ${t('sampled')}` : ''}`}</p>
            </div>
          ))}
        </div>
      )}

      <p className="eyebrow mt-4 text-moth">{t('Muses')}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {p.muses.map((m) => {
          const mu = byId(MUSES, m);
          return <span key={m} className="chip"><span className="h-2 w-2 rounded-full" style={{ background: byId(STYLES, mu.style).tone, outline: '1px solid #EFE9DD55' }} />{t(mu.name)}</span>;
        })}
      </div>
      {p.fabrics.length > 0 && (
        <>
          <p className="eyebrow mt-4 text-moth">{t('Swatches in hand')}</p>
          <div className="mt-2 flex gap-1.5">{p.fabrics.map((f, i) => <Swatch key={i} fabric={f} size={26} />)}</div>
        </>
      )}
      {p.commissions.length > 0 && (
        <>
          <p className="eyebrow mt-4 text-moth">{t('Commissions')}</p>
          <ul className="mt-2 space-y-1.5">
            {p.commissions.map((id) => {
              const q = byId(COMMISSIONS, id);
              return <li key={id} className="border border-ember/25 px-2.5 py-1.5 text-sm"><span className="font-display">{t(q.name)}</span> <span className="num text-ember">+{q.prestige}</span><span className="block text-xs text-bone/70">{t(q.task)}</span></li>;
            })}
          </ul>
        </>
      )}
      {(p.accessories.length > 0 || p.skill > 0) && (
        <>
          <p className="eyebrow mt-4 text-moth">{t('Finishing touches')}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {p.accessories.map((a, i) => <span key={a + i} className="chip">{t(byId(ACCESSORIES, a).name)}</span>)}
            {p.skill > 0 && <span className="chip text-ember">{t('Technique ×{n} · +{m} a show', { n: p.skill, m: p.skill * 2 })}</span>}
          </div>
        </>
      )}
      {p.completed.length > 0 && <p className="mt-3 text-xs text-bone/60">{t('Commissions done')}: {p.completed.map((id) => t(byId(COMMISSIONS, id).name)).join(', ')}</p>}
      {p.awards.length > 0 && <p className="mt-4 font-serif text-sm italic text-ember-soft">{p.awards.map(tmsg).join(' · ')}</p>}
      {game.trend && <p className="mt-4 text-xs text-moth">{t('Looks that match the trend score +4 at Fashion Week.')}</p>}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-bone/10 py-2">
      <dd className="num font-display text-lg">{value}</dd>
      <dt className="text-[10px] uppercase tracking-widest text-moth">{label}</dt>
    </div>
  );
}

function Log({ game }: { game: GameState }) {
  const items = game.log.slice(-6).reverse();
  return (
    <div className="panel p-4">
      <p className="eyebrow text-moth">{t('The press')}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((l) => {
          const p = game.players.find((x) => x.id === l.playerId);
          return (
            <li key={l.n} className="flex gap-2 text-sm leading-snug text-bone/80">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: p?.color ?? '#8B8B85' }} />
              {tmsg(l.text)}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
