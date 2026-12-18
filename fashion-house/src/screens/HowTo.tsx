import { useGame } from '../store/game';
import { Back } from '../ui/RolePicker';
import { RULES, SPACES, ROLES, SYNERGIES, SILHOUETTES, FABRICS, STYLES, SEASONS, byId } from '../engine/data';
import { SpaceIcon } from '../ui/icons';
import { art } from '../ui/art';
import Backdrop from '../ui/Backdrop';
import { t, fr, num } from '../i18n';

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
const WHAT_FR: Record<string, string> = {
  maison: `Jour de paie : ${RULES.payBase} $, plus ${RULES.payPerBoutique} $ par boutique. Passer par la case paie aussi.`,
  inspiration: 'Choisissez une muse parmi deux (+1 de prestige). Jusqu’à trois ; chaque muse ajoute +2 aux silhouettes de son style.',
  fabric: 'Achetez un rouleau parmi trois. Un tissu en main se coupe gratuitement plus tard.',
  studio: `Coupez une collection : coupe + tissu + style. +${RULES.buildPrestige} de prestige. Un tissu que vous n’avez pas coûte son prix plus ${RULES.rushFee} $. Vous pouvez couper une seconde silhouette pour ${RULES.secondLookFee} $ de plus.`,
  sampling: `Payez ${RULES.sampleCost} $ pour ajouter +${RULES.sampleBonus} à une collection inédite.`,
  buyer: 'Signez l’offre, ou négociez : sur 1 l’acheteur s’en va, sur 2–3 l’offre tient, sur 4–6 vous obtenez ×1,5.',
  celebrity: 'Prêtez une silhouette. Dans son style préféré, prestige et abonnés sont entiers ; sinon, la moitié.',
  retail: `Ouvrez une boutique (+1 de prestige, des paies plus grosses). Jusqu’à ${RULES.maxBoutiques}.`,
  event: 'Un gros titre, pour le meilleur ou pour le pire. Parfois pour tout le monde.',
  shoot: 'Des abonnés pour la couverture, puis vous choisissez la prochaine tendance parmi deux.',
  fashionWeek: 'Présentez une collection : son score, l’accessoire, les muses, la tendance, la technique, le rôle, le buzz des abonnés et votre défilé deviennent du prestige.',
  vintage: `Achetez un accessoire vintage parmi deux pour ${RULES.accessoryCost} $. À votre prochain défilé il ajoute +${RULES.accessoryBonus}, ou +${RULES.accessoryBonus + RULES.accessoryMatch} s’il est assorti au style. Jusqu’à ${RULES.maxAccessories}.`,
  commission: `Prenez une commande parmi deux (jusqu’à ${RULES.maxCommissions}). Réussissez-la et elle rapporte aussitôt du prestige et ${RULES.commissionPay} $.`,
  gala: `Donnez ${RULES.galaGifts[0][0]} $ pour +${RULES.galaGifts[0][1]} de prestige ou ${RULES.galaGifts[1][0]} $ pour +${RULES.galaGifts[1][1]}. Chaque invité gagne ${RULES.galaFollowers} abonnés.`,
  collab: `Lancez une capsule avec une autre maison : +${RULES.collabPrestige} de prestige pour vous, +${num(RULES.collabFollowers)} abonnés chacun.`,
  school: `Apprenez une technique de couture : +2 à chacun de vos défilés désormais. ${RULES.schoolCost} $, puis ${RULES.schoolCost + RULES.schoolStep} $.`,
  awards: 'Les Lucioles : Prix du public, Commerçant de l’année, Révélation et Hôte de la soirée rapportent du prestige.',
};

/** What a space does, in the player's language. */
export const spaceRule = (kind: string) => (fr ? WHAT_FR : WHAT)[kind];

export default function HowTo() {
  const go = useGame((s) => s.go);
  return (
    <div className="relative isolate mx-auto max-w-3xl px-5 py-6 sm:py-10">
      <Backdrop keys={['key/world-maison']} opacity={0.2} />
      <Back onClick={() => go('home')} />
      <p className="eyebrow mt-6">{t('How to play')}</p>
      <h1 className="mt-2 text-4xl">{t('A season, morning to midnight')}</h1>
      {fr ? (
      <div className="mt-6 space-y-4 font-serif text-xl leading-relaxed text-bone/85">
        <p>À chaque tour, lancez deux dés et avancez du nombre de votre choix. La case où vous tombez est votre moment : trouver une muse, acheter de la soie, couper une collection, signer avec un acheteur, habiller une star, ouvrir une boutique, ou défiler.</p>
        <p>La partie dure trois saisons : {SEASONS.map((x) => t(x)).join(', ')}. Chacune dure {RULES.seasonRoundsFor[4]} tours à quatre maisons ({RULES.seasonRoundsFor[3]} à trois, {RULES.seasonRoundsFor[2]} à deux), environ une heure et demie en tout.</p>
        <p>Chaque saison se termine par le <strong className="text-ember">grand final</strong> : chaque maison envoie sur le podium sa meilleure silhouette inédite. Le meilleur défilé de la saison remporte la collection de la saison (+{RULES.seasonPrize.join(', +')} de prestige), puis une nouvelle tendance et de nouvelles commandes arrivent.</p>
        <p>Le prestige l’emporte après le final haute couture. En cas d’égalité, on regarde les abonnés, puis les dollars. Le prestige le plus sûr se gagne sur le podium : gardez une silhouette forte pour chaque final.</p>
      </div>
      ) : (
      <div className="mt-6 space-y-4 font-serif text-xl leading-relaxed text-bone/85">
        <p>Each turn, roll two dice and move by the one you like. Where you land is your moment: find a muse, buy silk, cut a collection, sign a buyer, dress a star, open a boutique, or walk the runway.</p>
        <p>The game is three seasons: {SEASONS.join(', ')}. Each lasts {RULES.seasonRoundsFor[4]} rounds with four houses ({RULES.seasonRoundsFor[3]} with three, {RULES.seasonRoundsFor[2]} with two), about an hour and a half in all.</p>
        <p>At the end of every season comes the <strong className="text-ember">Season Finale</strong>: every house sends its strongest unshown look down the runway together. The best single show of the season wins Collection of the Season (+{RULES.seasonPrize.join(', +')} prestige), and a new trend and new commissions arrive.</p>
        <p>Prestige wins after the Haute Couture finale. Ties go to followers, then dollars. The surest prestige is the runway, so keep a strong look on the rail for every finale.</p>
      </div>
      )}

      <h2 className="mt-10 text-2xl">{t('The spaces')}</h2>
      <ul className="mt-4 divide-y divide-bone/10 border-y border-bone/10">
        {KINDS.map((s) => (
          <li key={s.kind} className="flex gap-4 py-3">
            {art(`spaces/${s.kind}`) ? <img src={art(`spaces/${s.kind}`)} alt="" className="h-16 w-16 shrink-0 rounded-sm border border-bone/15 object-cover" draggable={false} />
              : <svg viewBox="0 0 20 20" className="mt-1 h-6 w-6 shrink-0"><SpaceIcon kind={s.kind} color="#C8973F" /></svg>}
            <div><p className="font-display text-lg">{t(s.name)}</p><p className="text-sm text-bone/70">{(fr ? WHAT_FR : WHAT)[s.kind]}</p></div>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl">{t('Signature pairings')}</h2>
      <p className="mt-2 text-sm text-bone/70">{t('These combinations add a bonus to the collection score.')}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {SYNERGIES.map((x) => (
          <li key={x.note} className="flex justify-between border border-bone/10 px-3 py-2 text-sm">
            <span>{t(byId(SILHOUETTES, x.silhouette).name)} + {t(x.with.fabric ? byId(FABRICS, x.with.fabric).name : byId(STYLES, x.with.style!).name)}</span>
            <span className="num text-ember">+{x.bonus}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl">{t('The roles')}</h2>
      <ul className="mt-3 space-y-3">
        {ROLES.map((r) => <li key={r.id} className="flex gap-4">{art(`roles/${r.id.toLowerCase()}`) && <img src={art(`roles/${r.id.toLowerCase()}`)} alt="" className="h-20 w-16 shrink-0 rounded-sm border border-bone/15 object-cover object-top" draggable={false} />}<p><span className="font-display text-lg">{t(r.title)}</span> <span className="text-sm text-bone/70">{t('${n} to start', { n: r.startDollars })}. {r.perks.map((x) => t(x)).join('. ')}.</span></p></li>)}
      </ul>
      <button className="btn-ember mt-10" onClick={() => go('solo')}>{t('Play a season')}</button>
    </div>
  );
}
