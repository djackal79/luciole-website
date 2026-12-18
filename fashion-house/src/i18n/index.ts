// English / French. The language is read once at load (?lang=fr in the URL, a
// saved choice, or the browser's language) and switching reloads the page, so
// nothing has to re-render on change. The rules engine stays in English: names
// go through DATA_FR, and the engine's sentences are matched against patterns
// in MSG below. Anything without a translation shows in English.
import { DATA_FR } from './data-fr';
import { UI_FR } from './ui-fr';
import { STYLES, SILHOUETTES } from '../engine/data';

export type Lang = 'en' | 'fr';
const KEY = 'fh.lang';

function detect(): Lang {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'fr' || q === 'en') { localStorage.setItem(KEY, q); return q; }
    const saved = localStorage.getItem(KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch { /* storage blocked */ }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export const lang: Lang = typeof window === 'undefined' ? 'en' : detect();
export const fr = lang === 'fr';
if (typeof document !== 'undefined') document.documentElement.lang = lang;

export function setLang(l: Lang) {
  try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  const u = new URL(location.href); u.searchParams.delete('lang');
  location.replace(u.toString());
}

/** Translate a fixed string; {name} placeholders are filled from vars. */
export function t(s: string, vars?: Record<string, string | number>): string {
  let out = fr ? (UI_FR[s] ?? DATA_FR[s] ?? s) : s;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v));
  return out;
}

/** Numbers the way each language writes them (1,000 / 1 000). */
export const num = (n: number) => n.toLocaleString(fr ? 'fr-FR' : 'en-AU');

/** Money the way each language writes it ($30 / 30 $). */
export const usd = (n: number) => (fr ? `${num(n)}\u00a0$` : `$${num(n)}`);

/** A collection's name is "<Style> <Silhouette>"; in French the garment comes first. */
export function tcol(name: string): string {
  if (!fr) return name;
  for (const st of STYLES) {
    if (!name.startsWith(st.name + ' ')) continue;
    const rest = name.slice(st.name.length + 1);
    const sil = SILHOUETTES.find((x) => x.name === rest);
    if (sil) return `${t(sil.name)} ${t(st.name)}`;
  }
  return t(name);
}

// Engine sentences. Each entry is [pattern, French]; $1… are the captures,
// and $c1… run a capture through tcol/t (for card and collection names).
const n = (x: string) => t(x);
type Rule = [RegExp, (m: RegExpMatchArray) => string];
const MSG: Rule[] = [
  [/^(.+) opens\. Trend: (.+?)\. New commissions are in\.$/, (m) => `${n(m[1])} s’ouvre. Tendance : ${n(m[2])}. De nouvelles commandes arrivent.`],
  [/^(.+) opens\. Trend: (.+)\.$/, (m) => `${n(m[1])} s’ouvre. Tendance : ${n(m[2])}.`],
  [/^(.+) closes\. Collection of the Season: (.+)\.$/, (m) => `${n(m[1])} se termine. Collection de la saison : ${m[2]}.`],
  [/^(.+) was skipped after going quiet\.$/, (m) => `${m[1]} a été passé·e après un long silence.`],
  [/^(.+) rolls (\d) and (\d)\.$/, (m) => `${m[1]} fait ${m[2]} et ${m[3]}.`],
  [/^(.+) passes La Maison and collects \$(\d+)\.$/, (m) => `${m[1]} passe par La Maison et touche ${m[2]} $.`],
  [/^(.+) is home at La Maison: \$(\d+)\.$/, (m) => `${m[1]} rentre à La Maison : ${m[2]} $.`],
  [/^(.+) takes (.+) as a muse\.$/, (m) => `${m[1]} choisit ${n(m[2])} pour muse.`],
  [/^(.+) buys (.+)\.$/, (m) => `${m[1]} achète : ${n(m[2])}.`],
  [/^(.+) designs "(.+)" in (.+) \((\d+)\)\.$/, (m) => `${m[1]} dessine « ${tcol(m[2])} » en ${n(m[3]).toLowerCase()} (${m[4]}).`],
  [/^(.+) perfects the sample of "(.+)" \(\+(\d+)\)\.$/, (m) => `${m[1]} parfait le prototype de « ${tcol(m[2])} » (+${m[3]}).`],
  [/^(.+) pushed too hard\. (.+) walks\.$/, (m) => `${m[1]} a trop insisté. ${n(m[2])} s’en va.`],
  [/^(.+) signs (.+) for \$(\d+)\.$/, (m) => `${m[1]} signe avec ${n(m[2])} pour ${m[3]} $.`],
  [/^(.+) wears (.+?) — a perfect match\.$/, (m) => `${n(m[1])} porte ${m[2]} : l’accord parfait.`],
  [/^(.+) wears (.+)\.$/, (m) => `${n(m[1])} porte ${m[2]}.`],
  [/^(.+) sends (.+) a sample\.$/, (m) => `${m[1]} envoie un prototype à ${n(m[2])}.`],
  [/^(.+) opens boutique number (\d+)\.$/, (m) => `${m[1]} ouvre sa boutique n° ${m[2]}.`],
  [/^(.+)'s shoot brings ([\d,]+) new followers\.$/, (m) => `La séance photo de ${m[1]} apporte ${num(Number(m[2].replace(/,/g, '')))} nouveaux abonnés.`],
  [/^(.+) sets the trend: (.+)\.$/, (m) => `${m[1]} lance la tendance : ${n(m[2])}.`],
  [/^(.+) watches from the front row\.$/, (m) => `${m[1]} regarde depuis le premier rang.`],
  [/^(.+) shows "(.+)" for (\d+) prestige\.$/, (m) => `${m[1]} présente « ${tcol(m[2])} » pour ${m[3]} de prestige.`],
  [/^(.+) finds a (.+)\.$/, (m) => `${m[1]} déniche : ${n(m[2])}.`],
  [/^(.+) accepts a commission: (.+)\.$/, (m) => `${m[1]} accepte une commande : ${n(m[2])}.`],
  [/^(.+) gives \$(\d+) at the gala \(\+(\d+) prestige\)\.$/, (m) => `${m[1]} donne ${m[2]} $ au gala (+${m[3]} de prestige).`],
  [/^(.+) dances all night at the gala\.$/, (m) => `${m[1]} danse toute la nuit au gala.`],
  [/^(.+) and (.+) launch a capsule together\.$/, (m) => `${m[1]} et ${m[2]} lancent une capsule ensemble.`],
  [/^(.+) masters a new couture technique\.$/, (m) => `${m[1]} maîtrise une nouvelle technique de couture.`],
  [/^Les Lucioles: (.+) awarded\.$/, (m) => `Les Lucioles : ${m[1].split(', ').map(n).join(', ')} décernés.`],
  [/^(.+) completes (.+) \(\+(\d+)\)\.$/, (m) => `${m[1]} réussit ${n(m[2])} (+${m[3]}).`],
  [/^Commission complete: (.+)$/, (m) => `Commande réussie : ${n(m[1])}`],
  [/^(.+) earns \+(\d+) prestige and \$(\d+)\.$/, (m) => `${m[1]} gagne +${m[2]} de prestige et ${m[3]} $.`],
  [/^(.+): Collection of the Season$/, (m) => `${n(m[1])} : collection de la saison`],
  [/^"(.+)" by (.+) \((\d+)\) wins \+(\d+) prestige\.$/, (m) => `« ${tcol(m[1])} » de ${m[2]} (${m[3]}) remporte +${m[4]} de prestige.`],
  [/^(.+) reaches (\d+) prestige\. Final round!$/, (m) => `${m[1]} atteint ${m[2]} de prestige. Dernier tour !`],
  [/^Collection of the Season: (.+)$/, (m) => `Collection de la saison : ${n(m[1])}`],
  [/^(.+) takes the house\.$/, (m) => `${m[1]} remporte la maison.`],
  [/^(.+): (.+)$/, (m) => (DATA_FR[m[1]] ? `${n(m[1])} : ${n(m[2])}` : m[0])], // event card: "Name: line"
  // Rule errors
  [/^(.+) still has time\.$/, (m) => `${m[1]} a encore le temps.`],
  [/^It is (.+)'s turn\.$/, (m) => `C’est au tour de ${m[1]}.`],
  [/^That bolt costs \$(\d+)\.$/, (m) => `Ce rouleau coûte ${m[1]} $.`],
  [/^You can hold (\d+) unshown collections\. Show one first\.$/, (m) => `Vous pouvez garder ${m[1]} collections inédites. Présentez-en une d’abord.`],
  [/^You need \$(\d+) for that second look\.$/, (m) => `Il vous faut ${m[1]} $ pour cette seconde silhouette.`],
  [/^You need \$(\d+) for that fabric\.$/, (m) => `Il vous faut ${m[1]} $ pour ce tissu.`],
  [/^You need \$(\d+)\.$/, (m) => `Il vous faut ${m[1]} $.`],
  [/^Sampling costs \$(\d+)\.$/, (m) => `Le prototype coûte ${m[1]} $.`],
  [/^(\d+) boutiques is the limit\.$/, (m) => `${m[1]} boutiques au maximum.`],
  [/^A boutique costs \$(\d+)\.$/, (m) => `Une boutique coûte ${m[1]} $.`],
  [/^You can keep (\d+) accessories\. Use one at Fashion Week first\.$/, (m) => `Vous pouvez garder ${m[1]} accessoires. Utilisez-en un à la Fashion Week d’abord.`],
  [/^It costs \$(\d+)\.$/, (m) => `Cela coûte ${m[1]} $.`],
  [/^The class costs \$(\d+)\.$/, (m) => `Le cours coûte ${m[1]} $.`],
];

/** Translate a sentence written by the rules engine (log, notice or rule error). */
export function tmsg(s: string): string {
  if (!fr) return s;
  if (UI_FR[s]) return UI_FR[s];
  if (DATA_FR[s]) return DATA_FR[s];
  for (const [re, f] of MSG) { const m = s.match(re); if (m) return f(m); }
  return s;
}
