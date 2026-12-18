import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  SPACES, MUSES, STYLES, FABRICS, SILHOUETTES, TRENDS, CELEBRITIES, BUYERS, EVENTS, RULES, ACCESSORIES, COMMISSIONS, byId,
} from '../engine/data';
import { accessoryValue, bestAccessory, buildCost, collectionScore, fabricPrice, showScore, trendMatches } from '../engine/engine';
import type { Action, Collection, GameState, Player } from '../engine/types';
import Look, { Swatch, fabricFill } from '../ui/Look';
import { sfx } from '../ui/sfx';
import { art, seq, spaceArt, spaceSeq } from '../ui/art';
import { saveLook } from '../screens/Lookbook';
import { CountUp, Die, FlipCard, Flashes, Points, Shell, WalkGame, WORLD_LOOK } from './parts';
import { t, tmsg, tcol, num, usd } from '../i18n';

interface P { game: GameState; p: Player; mine: boolean; act: (a: Action) => Promise<void>; busy: boolean }

const k = num;

export default function Moment({ game, mine, act, busy }: { game: GameState; mine: boolean; act: (a: Action) => Promise<void>; busy: boolean }) {
  const p = game.players[game.current];
  const props: P = { game, p, mine, act, busy };
  switch (game.pending?.kind) {
    case 'maison': return <Maison {...props} />;
    case 'inspiration': return <Inspiration {...props} />;
    case 'fabric': return <Fabric {...props} />;
    case 'studio': return <Studio {...props} />;
    case 'sampling': return <Sampling {...props} />;
    case 'buyer': return <Buyer {...props} />;
    case 'celebrity': return <Celebrity {...props} />;
    case 'retail': return <Retail {...props} />;
    case 'event': return <Event {...props} />;
    case 'shoot': return <Shoot {...props} />;
    case 'fashionWeek': return <FashionWeek {...props} />;
    case 'awards': return <Awards {...props} />;
    case 'vintage': return <Vintage {...props} />;
    case 'commission': return <Commission {...props} />;
    case 'gala': return <Gala {...props} />;
    case 'collab': return <Collab {...props} />;
    case 'school': return <School {...props} />;
    default: return null;
  }
}

const space = (g: GameState) => SPACES[g.space ?? 0];
const who = (g: GameState, p: Player, mine: boolean) => (mine ? t('Your house') : p.name);

function Foot({ game, p, mine, act, busy, children }: P & { children?: ReactNode }) {
  if (game.resolved) {
    return mine
      ? <button className="btn-ember w-full max-w-xs" disabled={busy} onClick={() => { sfx.tap(); void act({ type: 'continue' }); }}>{t('Continue')}</button>
      : <p className="font-serif italic opacity-70">{t('{name} is taking it in…', { name: p.name })}</p>;
  }
  if (!mine) return <p className="font-serif italic opacity-70">{t('{name} is deciding…', { name: p.name })}</p>;
  return <>{children}</>;
}

// ── La Maison ─────────────────────────────────────────────────────────────
function Maison(props: P) {
  const { game, p, mine } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'maison' }>;
  useEffect(() => { sfx.cash(); }, []);
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} big world="maison" eyebrow={mine ? t('Your house is home') : t('{name} is home', { name: p.name })} title="La Maison" line={t('The lights come on in the atelier. Pay day.')}
      footer={<Foot {...props} />}>
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <p className="font-display text-7xl text-brass"><CountUp to={pend.pay} money /></p>
        <p className="text-sm opacity-70">{t('${n} base', { n: RULES.payBase })}{p.boutiques ? ` + ${t(p.boutiques > 1 ? '{n} boutiques' : '{n} boutique', { n: p.boutiques })}` : ''}. {t('Passing home pays the same.')}</p>
      </div>
    </Shell>
  );
}

// ── Inspiration: choose a muse ────────────────────────────────────────────
function Inspiration(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'inspiration' }>;
  const full = p.muses.length >= RULES.maxMuses;
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world="maison" eyebrow={`${who(game, p, mine)} · ${t(space(game).name)}`} title={t('A muse walks in')}
      line={t("Keep one. At Fashion Week, every muse that shares your look's style adds +2.")} footer={<Foot {...props} />}>
      <div className="grid grid-cols-2 items-start gap-3 sm:gap-6">
        {pend.options.map((id, i) => {
          const m = byId(MUSES, id);
          const st = byId(STYLES, m.style);
          const chosen = pend.chosen === id;
          const other = !!pend.chosen && !chosen;
          return (
            <motion.button key={id} disabled={!mine || busy || game.resolved}
              onClick={() => { sfx.chime(); void act({ type: 'pick', index: i }); }}
              initial={false} animate={{ opacity: other ? 0.3 : 1, scale: chosen ? 1.04 : 1 }}
              className="group h-full text-left">
             <FlipCard delay={i * 0.25} className="h-full">
             <div className="flex h-full flex-col overflow-hidden border border-sable/20 bg-white/60 shadow-[0_20px_40px_-20px_rgba(58,51,44,.5)] group-enabled:group-hover:border-brass">
              <div className="relative aspect-[4/5] max-h-56 w-full overflow-hidden" style={{ background: `linear-gradient(160deg, ${st.tone}, ${st.tone}cc 50%, #E7DFD1)` }}>
                {art(`muses/${id}`)
                  ? <img src={art(`muses/${id}`)} alt="" className="h-full w-full object-cover" draggable={false} />
                  : <span className="absolute -bottom-6 right-2 font-serif text-[7rem] italic leading-none text-white/35 sm:text-[9rem]">{m.name.charAt(0)}</span>}
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-5">
                <p className="text-[10px] uppercase tracking-[0.25em] text-verdigris">{t(st.name)}</p>
                <p className="mt-1 font-display text-xl sm:text-2xl">{t(m.name)}</p>
                <p className="mt-2 font-serif text-base italic opacity-75">{t(m.line)}</p>
                {chosen && <p className="mt-auto pt-3 text-xs font-bold uppercase tracking-widest text-brass">{t('Kept · +1 prestige')}</p>}
              </div>
             </div>
             </FlipCard>
            </motion.button>
          );
        })}
      </div>
      {!game.resolved && full && mine && <p className="mt-4 text-center text-sm opacity-70">{t('You hold three muses. {name} will leave.', { name: t(byId(MUSES, p.muses[0]).name) })}</p>}
      {pend.replaced && <p className="mt-4 text-center text-sm opacity-70">{t('{name} moves on.', { name: t(byId(MUSES, pend.replaced).name) })}</p>}
    </Shell>
  );
}

// ── Fabric Market ─────────────────────────────────────────────────────────
function Fabric(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'fabric' }>;
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world="maison" eyebrow={`${who(game, p, mine)} · ${t(space(game).name)}`} title={t('The bolts are out')}
      line={t('A swatch in hand means no rush fee when you cut it later.')} footer={
        <Foot {...props}><button className="btn-cur" disabled={busy} onClick={() => void act({ type: 'pass' })}>{t('Walk on by')}</button></Foot>
      }>
      <div className="my-auto grid grid-cols-3 items-end gap-3 sm:gap-6">
        {pend.options.map((id, i) => {
          const f = byId(FABRICS, id);
          const price = fabricPrice(p.role, id);
          const can = p.dollars >= price;
          const bought = pend.bought === id;
          return (
            <motion.div key={id} className="flex flex-col items-center gap-3 text-center"
              initial={{ y: 40, opacity: 0 }} animate={{ y: bought ? -10 : 0, opacity: pend.bought !== undefined && !bought ? 0.35 : 1 }}
              transition={{ delay: 0.2 + i * 0.12 }}>
              <div className="relative h-40 w-full max-w-[140px] sm:h-56" style={{ background: fabricFill(f.id), borderRadius: '6px 6px 2px 2px', boxShadow: '0 24px 30px -18px rgba(58,51,44,.6), inset -12px 0 18px rgba(0,0,0,.18)' }}>
                <span className="absolute inset-x-0 top-0 h-3 bg-black/10" />
              </div>
              <div>
                <p className="font-display text-lg leading-tight">{t(f.name)}</p>
                <p className="text-xs opacity-70">{t('Quality')} {f.quality} · <span className="num">${price}</span>{price !== f.price && <s className="ml-1 opacity-60">${f.price}</s>}</p>
              </div>
              {mine && !game.resolved && (
                <button className="btn-ember w-full px-2" disabled={busy || !can} onClick={() => { sfx.cash(); void act({ type: 'buyFabric', fabric: id }); }}>
                  {can ? t('Buy') : t('Short')}
                </button>
              )}
              {bought && <p className="text-xs font-bold uppercase tracking-widest text-brass">{t('In the studio')}</p>}
            </motion.div>
          );
        })}
      </div>
    </Shell>
  );
}

// ── Design Studio ─────────────────────────────────────────────────────────
function Studio(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'studio' }>;
  const world = space(game).world;
  const museStyle = p.muses.length ? byId(MUSES, p.muses[p.muses.length - 1]).style : 'paris';
  const [sil, setSil] = useState('gown');
  const [fab, setFab] = useState(p.fabrics[0] ?? 'linen');
  const [sty, setSty] = useState(museStyle);
  const sc = collectionScore(sil, fab, sty);
  const second = !!pend.built;
  const cost = buildCost(p, fab) + (second ? RULES.secondLookFee : 0);
  const muses = p.muses.filter((m) => byId(MUSES, m).style === sty).length;
  const onTrend = trendMatches(game.trend, { silhouette: sil, fabric: fab, style: sty });
  const full = p.collections.filter((c) => !c.shown).length >= RULES.maxCollections;
  const built = pend.built ? p.collections.find((c) => c.id === pend.built) : null;
  const built2 = pend.second ? p.collections.find((c) => c.id === pend.second) : null;

  if (game.resolved || !mine) {
    return (
      <Shell art={spaceArt(game)} seq={spaceSeq(game)} world={world} eyebrow={`${who(game, p, mine)} · ${t('Design Studio')}`} title={built ? tcol(built.name) : game.resolved ? t('The studio stays quiet') : t('Sketching…')}
        footer={<Foot {...props} />}>
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          {built ? (
            <>
              <div className="flex items-end justify-center gap-4">
                {[built, built2].filter(Boolean).map((b, i) => (
                  <motion.div key={b!.id} initial={{ opacity: 0, scale: 0.8, filter: 'blur(8px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1, delay: i * 0.3 }}>
                    <Look silhouette={b!.silhouette} fabric={b!.fabric} style={b!.style} size={built2 ? 190 : 280} />
                  </motion.div>
                ))}
              </div>
              <Points value={built2 ? `${built.score} · ${built2.score}` : `${built.score}`} label={built2 ? t('Two new lines') : t('Collection score')} sub={t('+{n} prestige for the new work', { n: RULES.buildPrestige * (built2 ? 2 : 1) })} />
            </>
          ) : (
            <motion.p className="font-serif text-2xl italic opacity-70" animate={{ opacity: [0.4, 0.9, 0.4] }} transition={{ repeat: Infinity, duration: 2 }}>
              {game.resolved ? t('Nothing cut today.') : t('Pins, chalk, a long pause…')}
            </motion.p>
          )}
        </div>
      </Shell>
    );
  }

  const Row = ({ label, children }: { label: string; children: ReactNode }) => (
    <div>
      <p className="eyebrow mb-2" style={{ color: 'inherit', opacity: 0.6 }}>{label}</p>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">{children}</div>
    </div>
  );
  const chip = (on: boolean) => `shrink-0 border px-3 py-2 text-left text-sm transition-colors ${on ? 'border-ember bg-ember/15' : 'border-ember/25 opacity-80 hover:opacity-100'}`;
  return (
    <Shell art={second ? undefined : spaceArt(game)} world={world} eyebrow={`${t('Your house')} · ${t('Design Studio')}`} title={second ? t('One more for the rail?') : t('Cut a collection')}
      line={second && built ? t('"{name}" is pinned up. A second look costs ${n} more than its fabric.', { name: tcol(built.name), n: RULES.secondLookFee }) : undefined} footer={
      <>
        <div className="flex w-full max-w-md gap-2">
          <button className="btn-cur flex-1" disabled={busy} onClick={() => void act({ type: 'pass' })}>{second ? t("That's enough") : t('Not today')}</button>
          <button className="btn-ember flex-[2]" disabled={busy || full || p.dollars < cost}
            onClick={() => { sfx.stitch(); void act({ type: 'build', silhouette: sil, fabric: fab, style: sty }); }}>
            {full ? t('Studio full') : p.dollars < cost ? t('Need ${n}', { n: cost }) : `${second ? t('Cut a second') : t('Cut it')} · ${cost ? `$${cost}` : t('free')}`}
          </button>
        </div>
      </>
    }>
      <div className="grid flex-1 gap-6 sm:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.div key={`${sil}${fab}${sty}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <Look silhouette={sil} fabric={fab} style={sty} size={240} />
            </motion.div>
          </AnimatePresence>
          <div className="mt-3 w-full max-w-[220px] space-y-1 text-sm">
            {sc.parts.map((x) => <div key={x.label} className="flex justify-between gap-3"><span className="opacity-70">{tmsg(x.label)}</span><span className="num">+{x.points}</span></div>)}
            <div className="flex justify-between border-t border-ember/40 pt-1 font-bold"><span>{t('Collection')}</span><span className="num text-ember">{sc.total}</span></div>
            {muses > 0 && <p className="text-xs text-ember">{t(muses > 1 ? '+{n} from your muses at Fashion Week' : '+{n} from your muse at Fashion Week', { n: muses * RULES.museBonus })}</p>}
            {onTrend && <p className="text-xs text-ember">{t('On trend right now (+{n} if it holds)', { n: p.role === 'Stylist' ? 8 : 4 })}</p>}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Row label={t('Silhouette')}>
            {SILHOUETTES.map((s) => {
              const sketch = art(`garments/${s.id}`);
              return sketch ? (
                <button key={s.id} aria-pressed={sil === s.id} onClick={() => { sfx.tap(); setSil(s.id); }}
                  className={`w-[84px] shrink-0 overflow-hidden border text-left transition ${sil === s.id ? 'border-ember ring-1 ring-ember' : 'border-ember/25 opacity-75 hover:opacity-100'}`}
                  style={{ background: '#EFE9DD', color: '#2A2620' }}>
                  <img src={sketch} alt="" className="aspect-[2/3] w-full object-cover" />
                  <span className="block px-2 pb-1.5 pt-1 text-[11px] leading-tight">{t(s.name)}<span className="ml-1 opacity-60">{s.points}</span></span>
                </button>
              ) : (
                <button key={s.id} className={chip(sil === s.id)} onClick={() => { sfx.tap(); setSil(s.id); }}>
                  {t(s.name)}<span className="ml-2 opacity-60">{s.points}</span>
                </button>
              );
            })}
          </Row>
          <Row label={t('Fabric')}>
            {FABRICS.map((f) => {
              const owned = p.fabrics.includes(f.id);
              return (
                <button key={f.id} className={`${chip(fab === f.id)} flex items-center gap-2`} onClick={() => { sfx.tap(); setFab(f.id); }}>
                  <Swatch fabric={f.id} size={22} />
                  <span>{t(f.name)}<span className="block text-[11px] opacity-60">{owned ? t('in hand · free') : t('${n} rush', { n: fabricPrice(p.role, f.id) + RULES.rushFee })}</span></span>
                </button>
              );
            })}
          </Row>
          <Row label={t('Style')}>
            {STYLES.map((s) => {
              const hasMuse = p.muses.some((m) => byId(MUSES, m).style === s.id);
              return (
                <button key={s.id} className={`${chip(sty === s.id)} flex items-center gap-2`} onClick={() => { sfx.tap(); setSty(s.id); }}>
                  {art(`styles/${s.id}`)
                    ? <img src={art(`styles/${s.id}`)} alt="" className="h-8 w-8 shrink-0 object-cover" />
                    : <span className="h-3 w-3 rounded-full ring-1 ring-black/20" style={{ background: s.tone }} />}
                  {t(s.name)}{hasMuse && <span className="text-ember">✦</span>}
                </button>
              );
            })}
          </Row>
          <p className="text-xs opacity-60">{t("You have ${a}. Fabric you don't hold costs its price plus a ${b} rush fee. ✦ marks a style one of your muses loves.", { a: p.dollars, b: RULES.rushFee })}</p>
        </div>
      </div>
    </Shell>
  );
}

// ── Sampling Room ─────────────────────────────────────────────────────────
function Sampling(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'sampling' }>;
  const options = p.collections.filter((c) => !c.shown && (!c.sampled || c.id === pend.sampled));
  const done = pend.sampled ? p.collections.find((c) => c.id === pend.sampled) : null;
  useEffect(() => { if (done) sfx.stitch(); }, [done]);
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world="maison" eyebrow={`${who(game, p, mine)} · ${t('Sampling Room')}`} title={done ? t('The toile is perfect') : t('Perfect a sample')}
      line={t('${a} to add +{b} to one unshown collection.', { a: RULES.sampleCost, b: RULES.sampleBonus })}
      footer={<Foot {...props}><button className="btn-cur" disabled={busy} onClick={() => void act({ type: 'pass' })}>{t('Leave it as is')}</button></Foot>}>
      <div className="flex flex-1 flex-wrap items-center justify-center gap-6">
        {done ? (
          <div className="relative flex flex-col items-center">
            <Look silhouette={done.silhouette} fabric={done.fabric} style={done.style} size={260} />
            <svg viewBox="0 0 100 200" className="absolute inset-0 m-auto h-[260px] w-[130px]" aria-hidden>
              <path d="M30 60 C40 80 60 80 70 60 M28 110 C45 125 55 125 72 110" fill="none" stroke="#B08D57" strokeWidth="1.5"
                strokeDasharray="3 3" style={{ strokeDashoffset: 0 }}>
                <animate attributeName="stroke-dasharray" from="0 200" to="3 3" dur="1.2s" fill="freeze" />
              </path>
            </svg>
            <Points value={`+${RULES.sampleBonus}`} label={`${tcol(done.name)} · ${t('now {n}', { n: done.score })}`} />
          </div>
        ) : options.length === 0 ? (
          <p className="font-serif text-xl italic opacity-70">{mine ? t('Nothing on the stand to sample yet.') : t('The stand is empty.')}</p>
        ) : options.map((c) => (
          <button key={c.id} disabled={!mine || busy || game.resolved || p.dollars < RULES.sampleCost}
            onClick={() => void act({ type: 'sample', collection: c.id })}
            className="flex flex-col items-center border border-sable/20 p-3 enabled:hover:border-brass">
            <Look silhouette={c.silhouette} fabric={c.fabric} style={c.style} size={160} />
            <p className="mt-2 text-sm">{tcol(c.name)}</p>
            <p className="num text-xs text-brass">{c.score} → {c.score + RULES.sampleBonus}</p>
          </button>
        ))}
      </div>
    </Shell>
  );
}

// ── Buyer Meeting ─────────────────────────────────────────────────────────
function Buyer(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'buyer' }>;
  const b = byId(BUYERS, pend.card);
  const o = pend.outcome;
  useEffect(() => { if (o) (o.paid > 0 ? sfx.cash : sfx.miss)(); }, [o]);
  const terms = [
    b.perBoutique ? t('${a} + ${b} per boutique', { a: b.base, b: b.perBoutique }) : null,
    b.perThousandFollowers ? t('${n} + $1 per 1,000 followers (up to $10)', { n: b.base }) : null,
    b.followers ? t('+{n} followers on signing', { n: k(b.followers) }) : null,
    b.needsPrestige ? t('Halved below {n} prestige', { n: b.needsPrestige }) : null,
    p.role === 'Buyer' ? t('Buyer role: +$6') : null,
  ].filter(Boolean);
  const venue = art(`buyers/${b.id}`);
  return (
    <Shell art={venue ?? spaceArt(game)} wide={!!venue} world="atelier" eyebrow={`${who(game, p, mine)} · ${t('Buyer Meeting')}`} title={t(b.name)} line={t('A contract slides across the table.')}
      footer={
        <Foot {...props}>
          <div className="flex w-full max-w-md gap-2">
            <button className="btn-cur flex-1" disabled={busy} onClick={() => { sfx.roll(); void act({ type: 'negotiate' }); }}>{t('Negotiate')}</button>
            <button className="btn-ember flex-1" disabled={busy} onClick={() => void act({ type: 'accept' })}>{t('Sign')} · ${pend.offer}</button>
          </div>
          <p className="text-xs opacity-60">{t('Negotiating rolls a die: 1 they walk, 2–3 the offer holds, 4–6 you get ×1.5.')}</p>
        </Foot>
      }>
      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <motion.div initial={{ y: 30, rotate: -3, opacity: 0 }} animate={{ y: 0, rotate: -1, opacity: 1 }}
          className="w-full max-w-sm bg-parchment p-6 text-sable shadow-2xl">
          <p className="text-[10px] uppercase tracking-[0.3em] text-brass">{t('Purchase order')}</p>
          <p className="mt-2 font-display text-2xl">{t(b.name)}</p>
          <ul className="mt-3 space-y-1 font-serif text-base italic">{terms.map((x) => <li key={x}>{x}</li>)}</ul>
          <div className="mt-5 flex items-end justify-between border-t border-sable/20 pt-3">
            <span className="text-xs uppercase tracking-widest">{t('Offer')}</span>
            <span className="num font-display text-4xl">{usd(pend.offer)}</span>
          </div>
          {o && (
            <motion.p initial={{ scale: 2, opacity: 0, rotate: -12 }} animate={{ scale: 1, opacity: 1, rotate: -8 }}
              className={`mt-4 inline-block border-2 px-3 py-1 font-bold uppercase tracking-widest ${o.deal === 'lost' ? 'border-oxblood text-oxblood' : 'border-verdigris text-verdigris'}`}>
              {o.deal === 'lost' ? t('Walked away') : `${t('Signed')} · $${o.paid}`}
            </motion.p>
          )}
        </motion.div>
        {o?.roll != null && (
          <div className="flex items-center gap-4">
            <Die value={o.roll} tumble size={64} />
            <p className="font-serif text-xl italic">{o.deal === 'won' ? t('They blinked first.') : o.deal === 'held' ? t('The offer holds.') : t('Too far. They leave.')}</p>
          </div>
        )}
      </div>
    </Shell>
  );
}

// ── Celebrity Client ──────────────────────────────────────────────────────
function Celebrity(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'celebrity' }>;
  const c = byId(CELEBRITIES, pend.card);
  const taste = byId(STYLES, c.taste);
  const o = pend.outcome;
  const worn = o?.collection ? p.collections.find((x) => x.id === o.collection) : null;
  const face = art(`celebrities/${c.id}`);
  return (
    <Shell art={o ? spaceArt(game) : (face ?? spaceArt(game))} seq={o ? spaceSeq(game) : undefined} portrait={!o && !!face} world="atelier" eyebrow={`${who(game, p, mine)} · ${t('Celebrity Client')}`} title={t(c.name)}
      line={t('Loves {style}. A perfect match earns {p} prestige and {f} followers; anything else, half.', { style: t(taste.name), p: c.prestige, f: k(c.followers) })}
      footer={<Foot {...props}><button className="btn-cur" disabled={busy} onClick={() => void act({ type: 'dress', collection: null })}>{t('Send a sample (+500 followers)')}</button></Foot>}>
      {o && worn && <Flashes count={o.matched ? 7 : 3} />}
      <div className="relative flex flex-1 flex-col items-center justify-center">
        {/* the red carpet */}
        <div className="absolute bottom-0 left-1/2 h-1/2 w-40 -translate-x-1/2 bg-gradient-to-t from-oxblood to-transparent opacity-70" style={{ clipPath: 'polygon(30% 0, 70% 0, 100% 100%, 0 100%)' }} />
        {o ? (
          <div className="relative flex flex-col items-center gap-4">
            {worn && <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9 }}>
              <Look silhouette={worn.silhouette} fabric={worn.fabric} style={worn.style} size={250} />
            </motion.div>}
            <Points value={`+${o.prestige}`} label={t('Prestige')} sub={`${o.matched ? t('A perfect match.') + ' ' : ''}${t('+{n} followers', { n: k(o.followers) })}`} />
          </div>
        ) : p.collections.length === 0 ? (
          <p className="relative font-serif text-xl italic opacity-75">{mine ? t('No collection to lend yet. Send a sample.') : t('{name} has nothing to lend.', { name: p.name })}</p>
        ) : (
          <div className="relative flex flex-wrap justify-center gap-4">
            {p.collections.map((col) => {
              const match = col.style === c.taste;
              return (
                <button key={col.id} disabled={!mine || busy} onClick={() => { sfx.tap(); void act({ type: 'dress', collection: col.id }); }}
                  className={`flex flex-col items-center border p-3 ${match ? 'border-ember' : 'border-white/15'} enabled:hover:border-ember-soft`}>
                  <Look silhouette={col.silhouette} fabric={col.fabric} style={col.style} size={150} faded={col.shown} />
                  <p className="mt-2 text-sm">{tcol(col.name)}</p>
                  <p className="text-xs" style={{ color: match ? '#C8973F' : undefined, opacity: match ? 1 : 0.6 }}>
                    {match ? `${t('Perfect')} · +${c.prestige + (p.role === 'Entrepreneur' ? 2 : 0)}` : `+${Math.floor(c.prestige / 2) + (p.role === 'Entrepreneur' ? 2 : 0)}`}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Shell>
  );
}

// ── Retail Launch ─────────────────────────────────────────────────────────
function Retail(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'retail' }>;
  const maxed = p.boutiques >= RULES.maxBoutiques;
  const extra = RULES.payPerBoutique + (p.role === 'Buyer' ? RULES.buyerBoutiqueBonus : 0);
  useEffect(() => { if (pend.opened) sfx.fanfare(); }, [pend.opened]);
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world="atelier" eyebrow={`${who(game, p, mine)} · ${t('Retail Launch')}`} title={pend.opened ? t('Boutique {n} is open', { n: p.boutiques }) : t('An empty shopfront')}
      line={t('Each boutique pays ${n} more every pay day. Opening one is +1 prestige.', { n: extra })}
      footer={
        <Foot {...props}>
          <div className="flex w-full max-w-md gap-2">
            <button className="btn-cur flex-1" disabled={busy} onClick={() => void act({ type: 'pass' })}>{t('Not yet')}</button>
            <button className="btn-ember flex-[2]" disabled={busy || maxed || p.dollars < pend.cost} onClick={() => void act({ type: 'openBoutique' })}>
              {maxed ? t('Four is the limit') : p.dollars < pend.cost ? t('Need ${n}', { n: pend.cost }) : `${t('Open it')} · $${pend.cost}`}
            </button>
          </div>
        </Foot>
      }>
      <div className="flex flex-1 items-center justify-center">
        <svg viewBox="0 0 240 200" className="w-full max-w-sm" aria-hidden>
          <rect x="30" y="60" width="180" height="130" fill="#2A2620" stroke="#B9B2A6" strokeOpacity=".4" />
          <rect x="50" y="100" width="70" height="90" fill={pend.opened ? '#E3C07E' : '#14161A'} opacity={pend.opened ? 0.85 : 1} />
          <rect x="135" y="100" width="55" height="60" fill={pend.opened ? '#E3C07E' : '#14161A'} opacity={pend.opened ? 0.6 : 1} />
          <text x="120" y="88" textAnchor="middle" fontFamily="Playfair Display" fontSize="14" fill="#EFE9DD" letterSpacing="3">{p.name.toUpperCase().slice(0, 16)}</text>
          <motion.g initial={false} animate={{ scaleY: pend.opened ? 1 : 0.15 }} style={{ originY: 0, transformBox: 'fill-box' }} transition={{ type: 'spring', stiffness: 120, damping: 10 }}>
            <path d="M20 40 H220 L230 62 H10 Z" fill={p.color} />
            {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${10 + i * 20} 62 q10 10 20 0`} fill={i % 2 ? p.color : '#EFE9DD'} />)}
          </motion.g>
          {pend.opened && <text x="85" y="150" textAnchor="middle" fontFamily="Lato" fontSize="10" fill="#14161A" letterSpacing="2">{t('OPEN')}</text>}
        </svg>
      </div>
    </Shell>
  );
}

// ── Events ────────────────────────────────────────────────────────────────
function Event(props: P) {
  const { game, p, mine } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'event' }>;
  const e = byId(EVENTS, pend.card);
  const world = space(game).world;
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world={world} eyebrow={`${who(game, p, mine)} · ${t(space(game).name)}`} title={t('The press has a story')} footer={<Foot {...props} />}>
      <div className="flex flex-1 flex-col items-center justify-center gap-6" style={{ perspective: 900 }}>
        <FlipCard className="w-full max-w-sm">
          <div className="border border-ember/50 text-center" style={{ background: WORLD_LOOK[world].bg }}>
            {art(`events/${e.id}`) && <img src={art(`events/${e.id}`)} alt="" className="aspect-[3/2] w-full object-cover" draggable={false} />}
            <div className="p-6">
              <p className="eyebrow">{t('Headline')}</p>
              <p className="mt-2 font-display text-3xl">{t(e.name)}</p>
              <p className="mt-2 font-serif text-lg italic opacity-80">{t(e.line)}</p>
            </div>
          </div>
        </FlipCard>
        <ul className="space-y-1 text-center">
          {pend.deltas.map((d) => {
            const who = game.players.find((x) => x.id === d.playerId)!;
            const parts = [
              d.prestige ? `${d.prestige > 0 ? '+' : ''}${d.prestige} ${t('prestige')}` : '',
              d.followers ? `${d.followers > 0 ? '+' : ''}${k(d.followers)} ${t('followers')}` : '',
              d.dollars ? `${d.dollars > 0 ? '+' : '−'}${usd(Math.abs(d.dollars))}` : '',
              d.fabric ? t('a bolt of {f}', { f: t(byId(FABRICS, d.fabric).name) }) : '',
            ].filter(Boolean);
            if (!parts.length) return null;
            return <li key={d.playerId} className="text-sm"><span style={{ color: who.color }}>{who.name}</span>: {parts.join(', ')}</li>;
          })}
        </ul>
      </div>
    </Shell>
  );
}

// ── Fashion Shoot: a magazine cover, then you set the trend ───────────────
function Shoot(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'shoot' }>;
  const featured = pend.featured ? p.collections.find((c) => c.id === pend.featured) : null;
  if (pend.step === 'feature') {
    return (
      <Shell art={spaceArt(game)} seq={spaceSeq(game)} world="nocturne" eyebrow={`${who(game, p, mine)} · ${t('Fashion Shoot')}`} title={t("Who's on the cover?")}
        line={t(p.role === 'Stylist' ? 'Every shoot brings {n} followers, plus more for a strong look, plus 1,000 for a Stylist. Then you choose the next trend.' : 'Every shoot brings {n} followers, plus more for a strong look. Then you choose the next trend.', { n: k(RULES.shootFollowers) })}
        footer={<Foot {...props}><button className="btn-line" disabled={busy} onClick={() => void act({ type: 'feature', collection: null })}>{t('Shoot the house, no look')}</button></Foot>}>
        <div className="flex flex-1 flex-wrap items-center justify-center gap-4">
          {p.collections.length === 0 && <p className="font-serif text-xl italic opacity-70">{t('No looks yet. The house poses alone.')}</p>}
          {p.collections.map((c) => (
            <button key={c.id} disabled={!mine || busy} onClick={() => { sfx.flash(); void act({ type: 'feature', collection: c.id }); }}
              className="flex flex-col items-center border border-bone/15 p-3 enabled:hover:border-ember">
              <Look silhouette={c.silhouette} fabric={c.fabric} style={c.style} size={150} faded={c.shown} />
              <p className="mt-2 text-sm">{tcol(c.name)}</p>
              <p className="num text-xs text-ember">+{k(RULES.shootFollowers + c.score * 150 + (p.role === 'Stylist' ? 1000 : 0))}</p>
            </button>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world="nocturne" eyebrow={`${who(game, p, mine)} · ${t('Fashion Shoot')}`} title={pend.step === 'done' ? t('The trend is set') : t('Set the next trend')}
      footer={<Foot {...props} />}>
      {pend.step === 'trend' && <Flashes count={6} />}
      <div className="grid flex-1 items-center gap-8 sm:grid-cols-2">
        <motion.div initial={{ rotate: -4, y: 30, opacity: 0 }} animate={{ rotate: -2, y: 0, opacity: 1 }} transition={{ duration: 0.8 }}
          className="relative mx-auto aspect-[3/4] w-full max-w-[260px] overflow-hidden bg-[linear-gradient(160deg,#2A2620,#14161A)] shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)]">
          <p className="absolute inset-x-0 top-2 text-center font-display text-5xl tracking-[0.12em] text-bone">LUCIOLE</p>
          <div className="absolute inset-x-0 bottom-0 flex justify-center">
            {featured ? <Look silhouette={featured.silhouette} fabric={featured.fabric} style={featured.style} size={230} />
              : <p className="mb-16 font-display text-6xl text-ember">{p.name.charAt(0)}</p>}
          </div>
          <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-ink via-ink/70 to-transparent p-3 pt-10 text-left">
            <p className="font-serif text-lg italic leading-tight text-bone">{p.name}{featured ? ` : ${tcol(featured.name)}` : ` ${t('at home')}`}</p>
            <p className="text-[10px] uppercase tracking-widest text-ember">{t('+{n} followers', { n: k(pend.followers ?? 0) })}</p>
          </div>
        </motion.div>
        <div className="flex flex-col gap-3">
          <p className="text-sm opacity-70">{t('Now: {name}. Looks on trend score +4 at Fashion Week.', { name: t(byId(TRENDS, game.trend).name) })}</p>
          {pend.trendOptions.map((tid, i) => {
            const tr = byId(TRENDS, tid);
            const fits = p.collections.filter((c) => !c.shown && trendMatches(tid, c)).length;
            const chosen = pend.trend === tid;
            return (
              <button key={tid} disabled={!mine || busy || pend.step === 'done'} onClick={() => { sfx.chime(); void act({ type: 'pick', index: i }); }}
                className={`flex items-center gap-4 border p-4 text-left transition-colors ${chosen ? 'border-ember bg-ember/10' : 'border-bone/15'} enabled:hover:border-ember ${pend.step === 'done' && !chosen ? 'opacity-30' : ''}`}>
                {art(`trends/${tid}`) && <img src={art(`trends/${tid}`)} alt="" aria-hidden="true" className="aspect-[4/5] w-16 shrink-0 object-cover object-top" />}
                <span>
                <p className="font-display text-xl">{t(tr.name)}</p>
                <p className="text-xs opacity-70">
                  {t(tr.match.style ? byId(STYLES, tr.match.style).name : tr.match.fabric ? byId(FABRICS, tr.match.fabric).name : byId(SILHOUETTES, tr.match.silhouette!).name)}
                  {mine && ` · ${t('fits {n} of your unshown looks', { n: fits })}`}
                </p>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}

// ── Fashion Week: choose, walk, judges ────────────────────────────────────
function FashionWeek(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'fashionWeek' }>;
  const unshown = p.collections.filter((c) => !c.shown);
  const [pick, setPick] = useState<Collection | null>(null);
  const [acc, setAcc] = useState<string | null>(null);
  const result = pend.result;
  const shown = result ? p.collections.find((c) => c.id === result.collection) : null;
  const saved = useRef(false);

  useEffect(() => {
    if (result && shown && mine && !saved.current) {
      saved.current = true;
      saveLook({ name: shown.name, silhouette: shown.silhouette, fabric: shown.fabric, style: shown.style, total: result.total, house: p.name, at: Date.now() });
    }
  }, [result, shown, mine, p.name]);

  if (result && shown) {
    return (
      <Shell art={spaceArt(game)} seq={spaceSeq(game)} backdrop={art('key/fashion-week-runway')} world="nocturne" eyebrow={`${who(game, p, mine)} · Fashion Week`} title={tcol(shown.name)} footer={<Foot {...props} />}>
        <Flashes count={8} start={900} />
        <Judging parts={result.parts} total={result.total} look={shown} />
      </Shell>
    );
  }
  if (game.resolved) {
    return (
      <Shell art={spaceArt(game)} seq={spaceSeq(game)} backdrop={art('key/fashion-week-runway')} world="nocturne" eyebrow={`${who(game, p, mine)} · Fashion Week`} title={t('Front row tonight')} line={t('+500 followers for being seen.')} footer={<Foot {...props} />}>
        <div className="flex-1" />
      </Shell>
    );
  }
  if (!mine) {
    return (
      <Shell art={spaceArt(game)} seq={spaceSeq(game)} backdrop={art('key/fashion-week-runway')} world="nocturne" eyebrow={`${p.name} · Fashion Week`} title={t('Backstage')} footer={<Foot {...props} />}>
        <div className="flex flex-1 items-center justify-center">
          <motion.p className="font-serif text-2xl italic" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2 }}>
            {t('Steaming, pinning, one last look in the mirror…')}
          </motion.p>
        </div>
      </Shell>
    );
  }
  if (pick) {
    return (
      <Shell backdrop={art('key/fashion-week-runway')} world="nocturne" eyebrow={`${t('Your house')} · Fashion Week`} title={t('Walk it')} line={t('The model, the lights, three steps to the end of the runway.')}
        footer={<button className="btn-quiet" onClick={() => setPick(null)}>{t('Choose a different look')}</button>}>
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          <Look silhouette={pick.silhouette} fabric={pick.fabric} style={pick.style} size={200} />
          {p.accessories.length > 0 && (
            <div className="w-full max-w-md">
              <p className="eyebrow mb-2 text-center">{t('Finish the look')}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {[null, ...p.accessories].map((a) => (
                  <button key={a ?? 'none'} aria-pressed={acc === a} onClick={() => { sfx.tap(); setAcc(a); }}
                    className={`flex items-center gap-2 border px-2 py-1.5 text-sm ${acc === a ? 'border-ember bg-ember/15' : 'border-bone/20 opacity-80'}`}>
                    {a && art(`accessories/${a}`) && <img src={art(`accessories/${a}`)} alt="" className="h-8 w-8 object-cover" />}
                    {a ? <>{t(byId(ACCESSORIES, a).name)} <span className="num text-ember">+{accessoryValue(pick, a)}</span></> : t('Nothing')}
                  </button>
                ))}
              </div>
            </div>
          )}
          <WalkGame onDone={(walk) => { sfx.applause(); void act({ type: 'present', collection: pick.id, walk, accessory: acc }); }} />
        </div>
      </Shell>
    );
  }
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} backdrop={art('key/fashion-week-runway')} world="nocturne" eyebrow={`${t('Your house')} · Fashion Week`} title={t('Which look closes the show?')}
      line={t('Shown collections score once. Muses, the trend, your role and your followers all add to it.')}
      footer={<button className="btn-line" disabled={busy} onClick={() => void act({ type: 'pass' })}>{t('Watch from the front row (+500 followers)')}</button>}>
      <div className="flex flex-1 flex-wrap items-center justify-center gap-4">
        {unshown.length === 0 && <p className="font-serif text-xl italic opacity-70">{t('Nothing ready to show. Next season.')}</p>}
        {unshown.map((c) => {
          const est = showScore(game, p, c, 0, bestAccessory(p, c)).total;
          return (
            <button key={c.id} disabled={busy} onClick={() => { sfx.tap(); setPick(c); setAcc(bestAccessory(p, c)); }}
              className="flex flex-col items-center border border-bone/15 p-3 hover:border-ember">
              <Look silhouette={c.silhouette} fabric={c.fabric} style={c.style} size={170} />
              <p className="mt-2 text-sm">{tcol(c.name)}</p>
              <p className="num text-xs text-ember">{est} {t('+ the walk (0–3)')}</p>
            </button>
          );
        })}
      </div>
    </Shell>
  );
}

function Judging({ parts, total, look }: { parts: { label: string; points: number }[]; total: number; look: Collection }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= parts.length) { sfx.applause(); return; }
    const t = setTimeout(() => { sfx.tap(); setN(n + 1); }, n === 0 ? 1600 : 520);
    return () => clearTimeout(t);
  }, [n, parts.length]);
  const running = useMemo(() => parts.slice(0, n).reduce((a, b) => a + b.points, 0), [parts, n]);
  return (
    <div className="grid flex-1 items-center gap-6 sm:grid-cols-2">
      <div className="relative flex h-[260px] items-end justify-center overflow-hidden sm:h-[340px]">
        <div className="absolute bottom-0 left-1/2 h-full w-44 -translate-x-1/2 bg-gradient-to-t from-bone/15 to-transparent" style={{ clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)' }} />
        <motion.div initial={{ y: -120, scale: 0.55, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ duration: 1.6, ease: 'easeOut' }}>
          <Look silhouette={look.silhouette} fabric={look.fabric} style={look.style} size={250} />
        </motion.div>
      </div>
      <div>
        <ul className="space-y-2">
          {parts.map((x, i) => (
            <motion.li key={x.label} className="flex items-baseline justify-between gap-3 border-b border-bone/10 pb-1"
              initial={{ opacity: 0, x: 20 }} animate={i < n ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}>
              <span className="font-serif text-lg italic">{tmsg(x.label)}</span>
              <span className="num font-display text-xl text-ember">+{x.points}</span>
            </motion.li>
          ))}
        </ul>
        <div className="mt-5 text-center sm:text-left">
          <p className="num font-display text-6xl text-ember">{running}</p>
          <p className="text-xs uppercase tracking-[0.25em] opacity-70">{n >= parts.length ? t('Prestige · and $5 from the show') : t('The judges confer…')}</p>
          {n >= parts.length && running !== total && <p className="text-xs">{total}</p>}
        </div>
      </div>
    </div>
  );
}

// ── Les Lucioles: the firefly awards ──────────────────────────────────────
function Awards(props: P) {
  const { game, p, mine } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'awards' }>;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= pend.winners.length) return;
    const t = setTimeout(() => { sfx.chime(); setN(n + 1); }, 900);
    return () => clearTimeout(t);
  }, [n, pend.winners.length]);
  return (
    <Shell art={art('spaces/awards') ?? art('key/trophy')} seq={seq('awards')} big backdrop={art('key/les-lucioles-awards')} world="nocturne" eyebrow={mine ? t('Hosted by your house') : t('Hosted by {name}', { name: p.name })} title="Les Lucioles" line={t('The firefly awards. One warm light, four envelopes.')}
      footer={<Foot {...props} />}>
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        {pend.winners.map((w, i) => (
          <motion.div key={w.award} initial={{ rotateX: 90, opacity: 0 }} animate={i < n ? { rotateX: 0, opacity: 1 } : {}}
            className="w-full max-w-md border border-ember/40 bg-ink/60 px-5 py-3 text-center">
            <p className="eyebrow">{tmsg(w.award)}</p>
            <p className="mt-1 font-display text-xl">
              {w.playerIds.map((id) => game.players.find((x) => x.id === id)!.name).join(' & ')}
              <span className="ml-2 num text-ember">+{w.prestige}</span>
            </p>
          </motion.div>
        ))}
        <p className="mt-2 text-xs opacity-60">{t("People's Choice: most followers. Retailer: most boutiques. Rising Star: lowest prestige. Host: whoever lands here.")}</p>
      </div>
    </Shell>
  );
}


// ── Vintage Fair: one of two accessories ──────────────────────────────────
function Vintage(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'vintage' }>;
  const world = space(game).world;
  const full = p.accessories.length >= RULES.maxAccessories;
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world={world} eyebrow={`${who(game, p, mine)} · ${t(space(game).name)}`} title={t('Something with a story')}
      line={t('${a} each. At your next show: +{b}, or +{c} on a look in its style.', { a: RULES.accessoryCost, b: RULES.accessoryBonus, c: RULES.accessoryBonus + RULES.accessoryMatch })}
      footer={<Foot {...props}><button className="btn-cur" disabled={busy} onClick={() => void act({ type: 'pass' })}>{t('Just browsing')}</button></Foot>}>
      <div className="my-auto grid grid-cols-2 gap-3 sm:gap-6">
        {pend.options.map((id, i) => {
          const a = byId(ACCESSORIES, id);
          const st = byId(STYLES, a.style);
          const bought = pend.bought === id;
          const pic = art(`accessories/${id}`);
          return (
            <motion.div key={id} initial={{ y: 30, opacity: 0, rotate: i ? 2 : -2 }}
              animate={{ y: bought ? -8 : 0, opacity: pend.bought !== undefined && !bought ? 0.35 : 1, rotate: i ? 1.5 : -1.5 }}
              transition={{ delay: 0.15 + i * 0.15 }}
              className="flex flex-col overflow-hidden border border-ember/30 shadow-xl" style={{ background: world === 'maison' ? '#FBF7EF' : '#1f1c19' }}>
              <div className="relative aspect-square w-full overflow-hidden" style={{ background: `radial-gradient(circle at 50% 40%, ${st.tone}55, transparent 70%)` }}>
                {pic ? <img src={pic} alt="" className="h-full w-full object-cover" draggable={false} />
                  : <span className="absolute inset-0 flex items-center justify-center font-serif text-6xl italic opacity-30">{a.name.charAt(0)}</span>}
                <span className="absolute left-2 top-2 rotate-[-4deg] bg-parchment px-2 py-0.5 text-xs text-sable shadow">{usd(RULES.accessoryCost)}</span>
              </div>
              <div className="flex flex-1 flex-col p-3">
                <p className="text-[10px] uppercase tracking-[0.25em] text-brass">{t(st.name)}</p>
                <p className="font-display text-lg leading-tight">{t(a.name)}</p>
                <p className="mt-1 font-serif text-sm italic opacity-75">{t(a.line)}</p>
                {mine && !game.resolved && (
                  <button className="btn-ember mt-3 px-2" disabled={busy || full || p.dollars < RULES.accessoryCost}
                    onClick={() => { sfx.cash(); void act({ type: 'buyAccessory', accessory: id }); }}>
                    {full ? t('Hands full') : p.dollars < RULES.accessoryCost ? t('Short') : t('Take it')}
                  </button>
                )}
                {bought && <p className="mt-3 text-xs font-bold uppercase tracking-widest text-brass">{t('Wrapped in tissue')}</p>}
              </div>
            </motion.div>
          );
        })}
      </div>
    </Shell>
  );
}

// ── Editor's Desk: commissions (side quests) ──────────────────────────────
function Commission(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'commission' }>;
  const world = space(game).world;
  const full = p.commissions.length >= RULES.maxCommissions;
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world={world} eyebrow={`${who(game, p, mine)} · ${t(space(game).name)}`} title={t('Two envelopes on the desk')}
      line={t('Take one. Finish the task and it pays its prestige and ${n} the moment you do.', { n: RULES.commissionPay })}
      footer={<Foot {...props}><button className="btn-cur" disabled={busy} onClick={() => void act({ type: 'pass' })}>{t('Leave them sealed')}</button></Foot>}>
      <div className="my-auto grid grid-cols-2 items-stretch gap-3 sm:gap-6">
        {pend.options.map((id, i) => {
          const q = byId(COMMISSIONS, id);
          const chosen = pend.chosen === id;
          const pic = art(`commissions/${id}`);
          return (
            <motion.button key={id} disabled={!mine || busy || game.resolved} onClick={() => { sfx.chime(); void act({ type: 'pick', index: i }); }}
              initial={false} animate={{ opacity: pend.chosen && !chosen ? 0.3 : 1, scale: chosen ? 1.04 : 1 }} className="group h-full text-left">
              <FlipCard delay={i * 0.25} className="h-full">
                <div className="flex h-full flex-col overflow-hidden border border-sable/25 bg-parchment text-sable shadow-[0_20px_40px_-20px_rgba(0,0,0,.6)] group-enabled:group-hover:border-brass">
                  {pic ? <img src={pic} alt="" className="aspect-[4/3] w-full object-cover" draggable={false} />
                    : <div className="flex aspect-[4/3] items-center justify-center bg-[#efe6d4]"><span className="h-14 w-14 rounded-full bg-oxblood/80 shadow-inner" /></div>}
                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-brass">{t('Commission')}</p>
                    <p className="mt-1 font-display text-xl leading-tight">{t(q.name)}</p>
                    <p className="mt-2 font-serif text-base italic">{t(q.task)}</p>
                    <p className="num mt-auto pt-3 text-sm font-bold text-brass">{t('+{n} prestige', { n: q.prestige })} · ${RULES.commissionPay}</p>
                  </div>
                </div>
              </FlipCard>
            </motion.button>
          );
        })}
      </div>
      {!game.resolved && full && mine && <p className="mt-4 text-center text-sm opacity-70">{t('You hold two. Taking one returns "{name}".', { name: t(byId(COMMISSIONS, p.commissions[0]).name) })}</p>}
      {pend.dropped && <p className="mt-4 text-center text-sm opacity-70">{t('"{name}" goes back in the drawer.', { name: t(byId(COMMISSIONS, pend.dropped).name) })}</p>}
    </Shell>
  );
}

// ── Charity Gala: turn dollars into prestige ──────────────────────────────
function Gala(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'gala' }>;
  useEffect(() => { if (pend.gift) sfx.fanfare(); }, [pend.gift]);
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world="nocturne" eyebrow={`${who(game, p, mine)} · ${t('Charity Gala')}`} title={game.resolved ? (pend.gift ? t('A paddle in the air') : t('Dancing till dawn')) : t('The auctioneer raises a hand')}
      line={t('Everyone here gains {n} followers. A gift turns dollars into prestige.', { n: RULES.galaFollowers })}
      footer={
        <Foot {...props}>
          <div className="flex w-full max-w-md flex-col gap-2">
            {RULES.galaGifts.map(([cost, prestige]) => (
              <button key={cost} className="btn-ember" disabled={busy || p.dollars < cost} onClick={() => void act({ type: 'gift', amount: cost })}>
                {p.dollars < cost ? t('Need ${n}', { n: cost }) : t('Give ${a} · +{b} prestige', { a: cost, b: prestige })}
              </button>
            ))}
            <button className="btn-cur" disabled={busy} onClick={() => void act({ type: 'pass' })}>{t('Simply enjoy the evening')}</button>
          </div>
        </Foot>
      }>
      <div className="flex flex-1 items-center justify-center">
        {game.resolved ? (
          pend.gift ? (
            <motion.div initial={{ y: 60, rotate: -20, opacity: 0 }} animate={{ y: 0, rotate: -6, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 10 }}
              className="flex h-40 w-32 flex-col items-center justify-center rounded-t-full border-4 border-ember bg-bone text-ink shadow-2xl">
              <span className="text-[10px] uppercase tracking-[0.3em]">{t('Lot')}</span>
              <span className="num font-display text-4xl">{usd(pend.gift)}</span>
              <span className="num text-sm text-oxblood">{t('+{n} prestige', { n: pend.prestige ?? 0 })}</span>
            </motion.div>
          ) : <p className="font-serif text-2xl italic opacity-75">{t('The quartet plays on.')}</p>
        ) : (
          <motion.p className="font-serif text-2xl italic opacity-75" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 2.4 }}>
            {mine ? t('You have ${n}.', { n: p.dollars }) : t('{name} considers the paddle…', { name: p.name })}
          </motion.p>
        )}
      </div>
    </Shell>
  );
}

// ── Collaboration: two houses, one capsule ────────────────────────────────
function Collab(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'collab' }>;
  const others = game.players.filter((x) => x.id !== p.id);
  const partner = pend.partner ? game.players.find((x) => x.id === pend.partner) : null;
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world="atelier" eyebrow={`${who(game, p, mine)} · ${t('Collaboration')}`} title={partner ? `${p.name} × ${partner.name}` : t('Who would you work with?')}
      line={t('A capsule together: +{a} prestige for you, +{b} followers for you both.', { a: RULES.collabPrestige, b: num(RULES.collabFollowers) })}
      footer={<Foot {...props}><button className="btn-cur" disabled={busy} onClick={() => void act({ type: 'pass' })}>{t('Go it alone')}</button></Foot>}>
      <div className="my-auto flex flex-wrap justify-center gap-4">
        {(partner ? [partner] : others).map((o) => (
          <motion.button key={o.id} disabled={!mine || busy || game.resolved} onClick={() => { sfx.chime(); void act({ type: 'collab', partner: o.id }); }}
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1, scale: partner ? 1.08 : 1 }}
            className="flex w-[30%] max-w-36 flex-col items-center gap-2 border border-ember/30 p-2 enabled:hover:border-ember sm:p-3">
            {art(`roles/${o.role.toLowerCase()}`)
              ? <img src={art(`roles/${o.role.toLowerCase()}`)} alt="" className="aspect-[4/5] w-full object-cover" style={{ outline: `2px solid ${o.color}` }} />
              : <span className="flex aspect-[4/5] w-full items-center justify-center font-display text-5xl" style={{ background: o.color }}>{o.name.charAt(0)}</span>}
            <span className="font-display text-base leading-tight sm:text-lg">{o.name}</span>
            <span className="text-[10px] uppercase tracking-widest opacity-70">{t(o.role)} · {o.prestige} {t('prestige')}</span>
          </motion.button>
        ))}
      </div>
    </Shell>
  );
}

// ── École de Couture: techniques that lift every show ─────────────────────
const TECHNIQUES = ['Hand-rolled hems', 'Bias draping'];
const TECH_ART = ['techniques/hems', 'techniques/bias'];
function School(props: P) {
  const { game, p, mine, act, busy } = props;
  const pend = game.pending as Extract<GameState['pending'], { kind: 'school' }>;
  const maxed = p.skill >= RULES.maxSkill && !pend.learned;
  const next = TECHNIQUES[Math.min(p.skill - (pend.learned ? 1 : 0), TECHNIQUES.length - 1)];
  return (
    <Shell art={spaceArt(game)} seq={spaceSeq(game)} world="maison" eyebrow={`${who(game, p, mine)} · École de Couture`}
      title={pend.learned ? t('{name}, mastered', { name: t(next) }) : maxed ? t('Nothing left to teach') : t("Today's class: {name}", { name: t(next) })}
      line={t('Each technique adds +2 to every show you walk from now on.')}
      footer={
        <Foot {...props}>
          <div className="flex w-full max-w-md gap-2">
            <button className="btn-cur flex-1" disabled={busy} onClick={() => void act({ type: 'pass' })}>{maxed ? t('Wave hello') : t('Skip class')}</button>
            {!maxed && <button className="btn-ember flex-[2]" disabled={busy || p.dollars < pend.cost} onClick={() => { sfx.stitch(); void act({ type: 'learn' }); }}>
              {p.dollars < pend.cost ? t('Need ${n}', { n: pend.cost }) : `${t('Enrol')} · $${pend.cost}`}
            </button>}
          </div>
        </Foot>
      }>
      <div className="my-auto flex justify-center gap-4">
        {TECHNIQUES.map((tech, i) => {
          const have = i < p.skill;
          return (
            <motion.div key={tech} initial={{ opacity: 0, y: 10 }} animate={{ opacity: have ? 1 : 0.45, y: 0, scale: pend.learned && i === p.skill - 1 ? 1.08 : 1 }}
              className={`w-36 border p-4 text-center ${have ? 'border-brass bg-white/50' : 'border-sable/20'}`}>
              {art(TECH_ART[i]) && <img src={art(TECH_ART[i])} alt="" className="-mx-4 -mt-4 mb-3 aspect-square w-[calc(100%+2rem)] max-w-none object-cover" draggable={false} />}
              <p className="text-[10px] uppercase tracking-[0.25em] text-brass">{t('Technique')} {i + 1}</p>
              <p className="mt-1 font-display text-lg leading-tight">{t(tech)}</p>
              <p className="mt-2 text-xs">{have ? t('Learned · +2 a show') : t('Not yet')}</p>
            </motion.div>
          );
        })}
      </div>
    </Shell>
  );
}
