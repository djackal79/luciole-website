import { useEffect, useState } from 'react';
import { useGame } from '../store/game';
import Backdrop from '../ui/Backdrop';
import RolePicker, { Back } from '../ui/RolePicker';
import { ROLES, type RoleId } from '../engine/data';
import { t, tmsg } from '../i18n';

export default function Online() {
  const { go, game, room, me, busy, error, createRoom, joinRoom, setRole, startRoom, refresh, leave } = useGame();
  const [name, setName] = useState(() => { try { return localStorage.getItem('fh.name') ?? ''; } catch { return ''; } });
  const [role, setR] = useState<RoleId>('Designer');
  const [code, setCode] = useState(() => new URLSearchParams(location.search).get('room')?.toUpperCase() ?? '');
  const [copied, setCopied] = useState(false);

  // Poll as a fallback to the realtime hint, so the lobby never goes stale.
  useEffect(() => {
    if (!room) return;
    const t = setInterval(() => void refresh(), 5000);
    return () => clearInterval(t);
  }, [room, refresh]);

  const remember = () => { try { localStorage.setItem('fh.name', name); } catch { /* ignore */ } };

  if (game && room && game.status === 'lobby') {
    const link = `${location.origin}${location.pathname}?room=${room}`;
    const host = me === 'p0';
    const mine = game.players.find((p) => p.id === me);
    const share = async () => {
      try {
        if (navigator.share) await navigator.share({ title: 'The Fashion House', text: t('Join my fashion house. Room {room}', { room }), url: link });
        else { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); }
      } catch { /* cancelled */ }
    };
    return (
      <div className="relative isolate mx-auto max-w-2xl px-5 py-6 sm:py-10">
        <Backdrop keys={['key/screen-online', 'key/world-atelier']} />
        <Back onClick={leave} label={t('Leave')} />
        <p className="eyebrow mt-6">{t('Invitation only')}</p>
        <h1 className="mt-2 text-4xl">{t('Room')} <span className="num tracking-[0.2em] text-ember">{room}</span></h1>
        <p className="mt-2 font-serif text-lg italic text-bone/70">{t('Send this to up to three friends. They can join from any phone.')}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-line" onClick={share}>{copied ? t('Link copied') : t('Share invite link')}</button>
        </div>

        <ul className="mt-8 divide-y divide-bone/10 border-y border-bone/10">
          {game.players.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3">
              <span className="h-3 w-3 rounded-full" style={{ background: p.color }} />
              <span className="font-display text-lg">{p.name}</span>
              <span className="text-xs uppercase tracking-widest text-moth">{t(p.role)}</span>
              {p.id === 'p0' && <span className="ml-auto text-[10px] uppercase tracking-widest text-ember">{t('Host')}</span>}
              {p.id === me && p.id !== 'p0' && <span className="ml-auto text-[10px] uppercase tracking-widest text-ember">{t('You')}</span>}
            </li>
          ))}
          {Array.from({ length: 4 - game.players.length }).map((_, i) => (
            <li key={`e${i}`} className="py-3 font-serif italic text-moth">{t('An empty seat…')}</li>
          ))}
        </ul>

        {mine && (
          <div className="mt-8">
            <span className="eyebrow text-moth">{t('Your role')}</span>
            <div className="mt-3"><RolePicker value={mine.role} onChange={(r) => void setRole(r)} /></div>
          </div>
        )}

        {error && <p className="mt-6 text-sm text-clay" role="alert">{tmsg(error)}</p>}
        {host ? (
          <button className="btn-ember mt-8 w-full" disabled={busy || game.players.length < 2} onClick={() => void startRoom()}>
            {game.players.length < 2 ? t('Waiting for a second house') : t('Open the show')}
          </button>
        ) : (
          <p className="mt-8 text-center font-serif text-lg italic text-bone/70">{t('Waiting for the host to open the show…')}</p>
        )}
      </div>
    );
  }

  return (
    <div className="relative isolate mx-auto max-w-2xl px-5 py-6 sm:py-10">
      <Backdrop keys={['key/screen-online', 'key/world-atelier']} />
      <Back onClick={() => go('home')} />
      <p className="eyebrow mt-6">{t('Online, 2–4 houses')}</p>
      <h1 className="mt-2 text-4xl">{t('Play with friends')}</h1>

      <label className="mt-8 block">
        <span className="eyebrow text-moth">{t('House name')}</span>
        <input className="field mt-2 font-display text-xl" maxLength={18} placeholder="Maison Lumière" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="mt-8">
        <span className="eyebrow text-moth">{t('Your role')}</span>
        <p className="mt-1 text-xs text-moth">{t('Two houses can share a role.')}</p>
        <div className="mt-3"><RolePicker value={role} onChange={setR} /></div>
      </div>

      {error && <p className="mt-6 text-sm text-clay" role="alert">{tmsg(error)}</p>}

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="panel p-5">
          <p className="font-display text-xl">{t('Host a room')}</p>
          <p className="mt-1 text-sm text-bone/60">{t('You get a five-letter code to share.')}</p>
          <button className="btn-ember mt-4 w-full" disabled={busy} onClick={() => { remember(); void createRoom(name.trim() || 'Maison Lumière', role); }}>
            {t('Create room')}
          </button>
        </div>
        <div className="panel p-5">
          <p className="font-display text-xl">{t('Join a room')}</p>
          <input
            className="field mt-3 text-center font-display text-2xl uppercase tracking-[0.3em]"
            maxLength={5} placeholder="CODE" value={code} aria-label={t('Room code')}
            onChange={(e) => setCode(e.target.value.replace(/[^a-z]/gi, '').toUpperCase())}
          />
          <button className="btn-line mt-3 w-full" disabled={busy || code.length !== 5} onClick={() => { remember(); void joinRoom(code, name.trim() || 'Maison Lumière', role); }}>
            {t('Join')}
          </button>
        </div>
      </div>
      <p className="mt-6 text-xs text-moth">{t('Roles')}: {ROLES.map((r) => t(r.title)).join(', ')}. {t('Your seat is remembered on this device, so you can refresh or come back later.')}</p>
    </div>
  );
}
