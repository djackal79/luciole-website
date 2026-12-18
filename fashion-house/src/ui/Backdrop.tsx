import { art } from './art';

/** A quiet painted backdrop behind a menu screen. Uses the first key that has art,
 *  fades to ink so text stays readable, and draws nothing if no art exists yet. */
export default function Backdrop({ keys, opacity = 0.28 }: { keys: string[]; opacity?: number }) {
  const src = keys.map((k) => art(k)).find(Boolean);
  if (!src) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <img src={src} alt="" className="h-full w-full object-cover" style={{ opacity }} draggable={false} />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/75 to-ink" />
    </div>
  );
}
