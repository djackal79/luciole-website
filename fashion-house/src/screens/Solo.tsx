import { useState } from 'react';
import { useGame } from '../store/game';
import Backdrop from '../ui/Backdrop';
import RolePicker, { Back } from '../ui/RolePicker';
import type { RoleId } from '../engine/data';
import { BOT_NAMES } from '../engine/bot';
import { t } from '../i18n';

export default function Solo() {
  const go = useGame((s) => s.go);
  const startSolo = useGame((s) => s.startSolo);
  const [name, setName] = useState(() => { try { return localStorage.getItem('fh.name') ?? ''; } catch { return ''; } });
  const [role, setRole] = useState<RoleId>('Designer');
  const [rivals, setRivals] = useState(2);

  const begin = () => {
    try { localStorage.setItem('fh.name', name); } catch { /* ignore */ }
    startSolo(name.trim() || 'Maison Lumière', role, rivals);
  };

  return (
    <div className="relative isolate mx-auto max-w-2xl px-5 py-6 sm:py-10">
      <Backdrop keys={['key/screen-solo', 'key/world-maison']} />
      <Back onClick={() => go('home')} />
      <p className="eyebrow mt-6">{t('A season against rival houses')}</p>
      <h1 className="mt-2 text-4xl">{t('Open your house')}</h1>

      <label className="mt-8 block">
        <span className="eyebrow text-moth">{t('House name')}</span>
        <input className="field mt-2 font-display text-xl" maxLength={18} placeholder="Maison Lumière" value={name} onChange={(e) => setName(e.target.value)} />
      </label>

      <div className="mt-8">
        <span className="eyebrow text-moth">{t('Your role')}</span>
        <div className="mt-3"><RolePicker value={role} onChange={setRole} /></div>
      </div>

      <div className="mt-8">
        <span className="eyebrow text-moth">{t('Rival houses')}</span>
        <div className="mt-3 flex gap-2">
          {[1, 2, 3].map((n) => (
            <button key={n} className={`chip px-4 py-2 ${rivals === n ? 'chip-on' : ''}`} onClick={() => setRivals(n)}>{n}</button>
          ))}
        </div>
        <p className="mt-2 font-serif italic text-bone/60">{BOT_NAMES.slice(0, rivals).join(', ')}</p>
      </div>

      <button className="btn-ember mt-10 w-full" onClick={begin}>{t('Open the season')}</button>
    </div>
  );
}
