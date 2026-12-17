import { useGame } from '../store/game';
import { Back } from '../ui/RolePicker';
import { RULES, SPACES, ROLES, SYNERGIES, SILHOUETTES, FABRICS, STYLES, SEASONS, byId } from '../engine/data';
import { SpaceIcon } from '../ui/icons';

const KINDS = [...new Map(SPACES.map((s) => [s.kind, s])).values()];
const WHAT: Record<string, string> = {
  maison: `Pay day: $${RULES.payBase}, plus $${RULES.payPerBoutique} per boutique. Passing it pays too.`,
  inspiration: 'Choose one of two muses (+1 prestige). Up to three; muses add +2 to looks in their style.',
  fabric: 'Buy one of three bolts. A swatch in hand cuts for free later.',
  studio: `Cut a collection: silhouette + fabric + style. +${RULES.buildPrestige} prestige. Fabric not in hand costs its price plus $${RULES.rushFee}. You may cut a second look for $${RULES.secondLookFee} more.`,
  sampling: `Pay $${RULES.sampleCost} to add +${RULES.sampleBonus} to an unshown collection.`,
  buyer: 'Sign the offer, or negotiate: 1 they walk, 2–3 it holds, 4–6 you get ×1.5.',
  celebrity: 'Lend a look. Their style is worth full prestige and followers; anything else, half.',
  retail: `Open a boutique (+1 prestige, bigger pay days). Up to ${RULES.maxBoutiques}.`,
  event: 'A headline, for better or worse. Sometimes for everyone.',
  shoot: 'Followers for the cover, then you choose the next trend from two.',
  fashionWeek: 'Show one collection: its score, accessory, muses, trend, technique, role, follower buzz and your walk become prestige.',
  vintage: `Buy one of two vintage accessories for $${RULES.accessoryCost}. At your next show it adds +${RULES.accessoryBonus}, or +${RULES.accessoryBonus + RULES.accessoryMatch} if it matches the look's style. Keep up to ${RULES.maxAccessories}.`,
  commission: `Take one of two commissions (keep up to ${RULES.maxCommissions}). Finish the task and it pays prestige and $${RULES.commissionPay} at once.`,
  gala: `Give $${RULES.galaGifts[0][0]} for +${RULES.galaGifts[0][1]} prestige or $${RULES.galaGifts[1][0]} for +${RULES.galaGifts[1][1]}. Everyone who goes gains ${RULES.galaFollowers} followers.`,
  collab: `Launch a capsule with another house: +${RULES.collabPrestige} prestige for you, +${RULES.collabFollowers.toLocaleString('en-AU')} followers each.`,
  school: `Learn a couture technique: +2 at every show you walk from now on. $${RULES.schoolCost}, then $${RULES.schoolCost + RULES.schoolStep}.`,
  awards: "Les Lucioles: People's Choice, Retailer of the Year, Rising Star and Host each earn prestige.",
};

export default function HowTo() {
  const go = useGame((s) => s.go);
  return (
    <div className="mx-auto max-w-3xl px-5 py-6 sm:py-10">
      <Back onClick={() => go('home')} />
      <p className="eyebrow mt-6">How to play</p>
      <h1 className="mt-2 text-4xl">A season, morning to midnight</h1>
      <div className="mt-6 space-y-4 font-serif text-xl leading-relaxed text-bone/85">
        <p>Each turn, roll two dice and move by the one you like. Where you land is your moment: find a muse, buy silk, cut a collection, sign a buyer, dress a star, open a boutique, or walk the runway.</p>
        <p>The game is three seasons: {SEASONS.join(', ')}. Each lasts {RULES.seasonRoundsFor[4]} rounds with four houses ({RULES.seasonRoundsFor[3]} with three, {RULES.seasonRoundsFor[2]} with two), about an hour and a half in all.</p>
        <p>At the end of every season comes the <strong className="text-ember">Season Finale</strong>: every house sends its strongest unshown look down the runway together. The best single show of the season wins Collection of the Season (+{RULES.seasonPrize.join(', +')} prestige), and a new trend and new commissions arrive.</p>
        <p>Prestige wins after the Haute Couture finale. Ties go to followers, then dollars. The surest prestige is the runway, so keep a strong look on the rail for every finale.</p>
      </div>

      <h2 className="mt-10 text-2xl">The spaces</h2>
      <ul className="mt-4 divide-y divide-bone/10 border-y border-bone/10">
        {KINDS.map((s) => (
          <li key={s.kind} className="flex gap-4 py-3">
            <svg viewBox="0 0 20 20" className="mt-1 h-6 w-6 shrink-0"><SpaceIcon kind={s.kind} color="#C8973F" /></svg>
            <div><p className="font-display text-lg">{s.name}</p><p className="text-sm text-bone/70">{WHAT[s.kind]}</p></div>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl">Signature pairings</h2>
      <p className="mt-2 text-sm text-bone/70">These combinations add a bonus to the collection score.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {SYNERGIES.map((x) => (
          <li key={x.note} className="flex justify-between border border-bone/10 px-3 py-2 text-sm">
            <span>{byId(SILHOUETTES, x.silhouette).name} + {x.with.fabric ? byId(FABRICS, x.with.fabric).name : byId(STYLES, x.with.style!).name}</span>
            <span className="num text-ember">+{x.bonus}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl">The roles</h2>
      <ul className="mt-3 space-y-3">
        {ROLES.map((r) => <li key={r.id}><span className="font-display text-lg">{r.title}</span> <span className="text-sm text-bone/70">${r.startDollars} to start. {r.perks.join('. ')}.</span></li>)}
      </ul>
      <button className="btn-ember mt-10" onClick={() => go('solo')}>Play a season</button>
    </div>
  );
}
