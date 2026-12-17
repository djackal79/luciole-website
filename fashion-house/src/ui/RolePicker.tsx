import { ROLES, type RoleId } from '../engine/data';
import { art } from './art';
import { t } from '../i18n';

export default function RolePicker({ value, onChange, taken = [] }: { value: RoleId; onChange: (r: RoleId) => void; taken?: RoleId[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t('Your role')}>
      {ROLES.map((r) => {
        const on = r.id === value;
        return (
          <button
            key={r.id}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(r.id)}
            className={`flex gap-4 border p-4 text-left transition-colors ${on ? 'border-ember bg-ember/10' : 'border-bone/15 hover:border-bone/40'}`}
          >
            {art(`roles/${r.id.toLowerCase()}`) ? (
              <img src={art(`roles/${r.id.toLowerCase()}`)} alt="" draggable={false}
                className={`h-24 w-20 shrink-0 border object-cover object-top transition ${on ? 'border-ember' : 'border-bone/20 opacity-80 grayscale-[35%]'}`} />
            ) : (
              <span className={`grid h-12 w-12 shrink-0 place-items-center border font-display text-2xl ${on ? 'border-ember text-ember' : 'border-bone/30 text-bone/70'}`}>
                {r.monogram}
              </span>
            )}
            <span className="min-w-0">
              <span className="flex items-baseline gap-2">
                <span className="font-display text-lg">{t(r.title)}</span>
                {taken.includes(r.id) && <span className="text-[10px] uppercase tracking-widest text-moth">{t('also taken')}</span>}
              </span>
              <span className="block font-serif italic text-bone/70">{t(r.pitch)}</span>
              <span className="mt-2 block text-xs leading-relaxed text-bone/60">
                {t('${n} to start', { n: r.startDollars })} · {r.perks.map((x) => t(x)).join(' · ')}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Back({ onClick, label = t('Back') }: { onClick: () => void; label?: string }) {
  return <button className="btn-quiet -ml-3" onClick={onClick}>← {label}</button>;
}
