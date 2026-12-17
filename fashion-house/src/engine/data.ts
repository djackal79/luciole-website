// Static game data. Pure data, shared by the browser and the server function.
// Every rule a card or space states is implemented in engine.ts; if you change a
// number here, the text is built from the same number so they cannot drift.

export type RoleId = 'Designer' | 'Stylist' | 'Buyer' | 'Entrepreneur';
export type World = 'maison' | 'atelier' | 'nocturne';
export type SpaceKind =
  | 'maison'
  | 'inspiration'
  | 'fabric'
  | 'studio'
  | 'sampling'
  | 'buyer'
  | 'celebrity'
  | 'retail'
  | 'event'
  | 'shoot'
  | 'fashionWeek'
  | 'awards';

export interface SpaceDef {
  kind: SpaceKind;
  name: string;
  world: World;
  line: string; // one-line flavour
}

// The runway loop: one lap is one season, morning to midnight.
// Maison (daylight craft) -> Atelier (afternoon business) -> Nocturne (after dark).
export const SPACES: SpaceDef[] = [
  { kind: 'maison', name: 'La Maison', world: 'maison', line: 'Home of the house. Pay day.' },
  { kind: 'inspiration', name: 'Inspiration', world: 'maison', line: 'A muse walks in.' },
  { kind: 'fabric', name: 'Fabric Market', world: 'maison', line: 'Bolts, swatches, bargains.' },
  { kind: 'studio', name: 'Design Studio', world: 'maison', line: 'Pin, cut, create.' },
  { kind: 'sampling', name: 'Sampling Room', world: 'maison', line: 'Perfect the toile.' },
  { kind: 'inspiration', name: 'Inspiration', world: 'maison', line: 'A postcard from Paris.' },
  { kind: 'fabric', name: 'Fabric Market', world: 'maison', line: 'The silk merchant is in.' },
  { kind: 'buyer', name: 'Buyer Meeting', world: 'atelier', line: 'A deal on the table.' },
  { kind: 'celebrity', name: 'Celebrity Client', world: 'atelier', line: 'Someone famous is calling.' },
  { kind: 'studio', name: 'Design Studio', world: 'atelier', line: 'The atelier hums.' },
  { kind: 'retail', name: 'Retail Launch', world: 'atelier', line: 'Doors, awning, opening night.' },
  { kind: 'event', name: 'Front Row', world: 'atelier', line: 'The press is watching.' },
  { kind: 'buyer', name: 'Buyer Meeting', world: 'atelier', line: 'Department store calling.' },
  { kind: 'celebrity', name: 'Celebrity Client', world: 'atelier', line: 'A red carpet fitting.' },
  { kind: 'shoot', name: 'Fashion Shoot', world: 'nocturne', line: 'Lights. Flash. Cover.' },
  { kind: 'fashionWeek', name: 'Fashion Week', world: 'nocturne', line: 'The runway, after dark.' },
  { kind: 'event', name: 'After Party', world: 'nocturne', line: 'Anything can happen.' },
  { kind: 'shoot', name: 'Fashion Shoot', world: 'nocturne', line: 'Golden hour editorial.' },
  { kind: 'fashionWeek', name: 'Fashion Week', world: 'nocturne', line: 'The final show of the night.' },
  { kind: 'awards', name: 'Les Lucioles', world: 'nocturne', line: 'The firefly awards.' },
];

export interface RoleDef {
  id: RoleId;
  title: string;
  pitch: string;
  perks: string[];
  startDollars: number;
  startBoutiques: number;
  monogram: string;
}

export const ROLES: RoleDef[] = [
  {
    id: 'Designer',
    title: 'The Designer',
    pitch: 'Lives in the studio. Every show is personal.',
    perks: ['+2 to every Fashion Week score', 'Silk Satin and Velvet cost $3 less'],
    startDollars: 30,
    startBoutiques: 0,
    monogram: 'D',
  },
  {
    id: 'Stylist',
    title: 'The Stylist',
    pitch: 'Reads the room before the room knows.',
    perks: ['Trend bonus doubled on your looks', '+1,000 extra followers at every shoot'],
    startDollars: 30,
    startBoutiques: 0,
    monogram: 'S',
  },
  {
    id: 'Buyer',
    title: 'The Buyer',
    pitch: 'Knows what sells, and to whom.',
    perks: ['+$6 on every buyer deal', 'Boutiques pay $4 more each pay day', 'Starts with a boutique'],
    startDollars: 22,
    startBoutiques: 1,
    monogram: 'B',
  },
  {
    id: 'Entrepreneur',
    title: 'The Entrepreneur',
    pitch: 'Builds the empire around the dress.',
    perks: ['Boutiques cost $6 less', '+2 prestige from every celebrity'],
    startDollars: 34,
    startBoutiques: 0,
    monogram: 'E',
  },
];

export interface SilhouetteDef { id: string; name: string; points: number }
export interface FabricDef { id: string; name: string; quality: number; price: number; swatch: string }
export interface StyleDef { id: string; name: string; points: number; tone: string }

export const SILHOUETTES: SilhouetteDef[] = [
  { id: 'slip', name: 'Slip Dress', points: 2 },
  { id: 'gown', name: 'Evening Gown', points: 5 },
  { id: 'suit', name: 'Tailored Suit', points: 3 },
  { id: 'resort', name: 'Resort Dress', points: 2 },
  { id: 'statement', name: 'Statement Piece', points: 4 },
  { id: 'cape', name: 'Luna Cape', points: 4 },
  { id: 'tee', name: 'Nocturnal Tee', points: 1 },
];

// swatch: a CSS background used to render the fabric texture.
export const FABRICS: FabricDef[] = [
  { id: 'silk', name: 'Silk Satin', quality: 5, price: 12, swatch: 'linear-gradient(115deg,#d9c6a5 0%,#f6ead2 38%,#c8a777 52%,#efe0c2 70%,#bb9a6c 100%)' },
  { id: 'lace', name: 'Lace', quality: 4, price: 9, swatch: 'radial-gradient(circle at 25% 25%,transparent 3px,#efe9dd 4px,transparent 5px) 0 0/12px 12px,radial-gradient(circle,#efe9dd 1px,transparent 2px) 0 0/6px 6px,#2a2620' },
  { id: 'velvet', name: 'Velvet', quality: 4, price: 9, swatch: 'radial-gradient(ellipse at 30% 30%,#7a2f3a 0%,#4a1820 55%,#2a0d12 100%)' },
  { id: 'organza', name: 'Organza', quality: 3, price: 7, swatch: 'repeating-linear-gradient(60deg,rgba(239,233,221,.55) 0 2px,rgba(239,233,221,.15) 2px 6px),#cfc4d8' },
  { id: 'crepe', name: 'Crepe', quality: 3, price: 6, swatch: 'repeating-linear-gradient(0deg,#3a332c 0 1px,#433b33 1px 3px),#3a332c' },
  { id: 'linen', name: 'Linen', quality: 2, price: 4, swatch: 'repeating-linear-gradient(0deg,rgba(58,51,44,.12) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(58,51,44,.12) 0 1px,transparent 1px 4px),#e7dfd1' },
];

export const STYLES: StyleDef[] = [
  { id: 'paris', name: 'Parisian Chic', points: 3, tone: '#1C1F22' },
  { id: 'coastal', name: 'Coastal Luxe', points: 2, tone: '#6F8A7C' },
  { id: 'quiet', name: 'Quiet Luxury', points: 4, tone: '#B9B2A6' },
  { id: 'romance', name: 'Modern Romance', points: 2, tone: '#B97A56' },
  { id: 'disco', name: 'Studio 54 Glamour', points: 3, tone: '#C8973F' },
  { id: 'nocturne', name: 'Nocturne', points: 3, tone: '#23202B' },
];

export interface Synergy { silhouette: string; with: { fabric?: string; style?: string }; bonus: number; note: string }

export const SYNERGIES: Synergy[] = [
  { silhouette: 'gown', with: { fabric: 'silk' }, bonus: 3, note: 'Gown in silk' },
  { silhouette: 'resort', with: { style: 'coastal' }, bonus: 3, note: 'Resort, coastal' },
  { silhouette: 'suit', with: { style: 'quiet' }, bonus: 3, note: 'Suit, quietly' },
  { silhouette: 'statement', with: { style: 'disco' }, bonus: 3, note: 'Statement at Studio 54' },
  { silhouette: 'slip', with: { style: 'romance' }, bonus: 3, note: 'Slip, romantic' },
  { silhouette: 'cape', with: { fabric: 'velvet' }, bonus: 3, note: 'Velvet cape' },
  { silhouette: 'tee', with: { style: 'nocturne' }, bonus: 5, note: 'The Nocturnal Series' },
];

// Inspiration deck: muses. Each muse favours a style.
export interface MuseDef { id: string; name: string; style: string; line: string }
export const MUSES: MuseDef[] = [
  { id: 'm-cafe', name: 'Café Society', style: 'paris', line: 'Espresso, a striped knit, a bicycle.' },
  { id: 'm-mono', name: 'Monochrome', style: 'paris', line: 'Black, white, nothing else.' },
  { id: 'm-sea', name: 'Seaside Escape', style: 'coastal', line: 'Salt in the hair, linen in the wind.' },
  { id: 'm-ocean', name: 'Ocean Air', style: 'coastal', line: 'A horizon you can wear.' },
  { id: 'm-tailor', name: 'Effortless Tailoring', style: 'quiet', line: 'The cut does the talking.' },
  { id: 'm-old', name: 'Old Money', style: 'quiet', line: 'No logo. Everyone knows.' },
  { id: 'm-golden', name: 'Golden Hour', style: 'romance', line: 'Warm light on bare shoulders.' },
  { id: 'm-garden', name: 'Garden Party', style: 'romance', line: 'Roses, lawn, a long lunch.' },
  { id: 'm-velvet', name: 'Velvet Dreams', style: 'disco', line: 'Three in the morning, still dancing.' },
  { id: 'm-disco', name: 'Disco Revival', style: 'disco', line: 'Mirrorball on sequins.' },
  { id: 'm-moth', name: 'Luna Moth', style: 'nocturne', line: 'Pale wings drawn to one warm light.' },
  { id: 'm-firefly', name: 'Firefly Hour', style: 'nocturne', line: 'The garden lights itself.' },
];

// Trends: the whole table plays to the current trend.
export interface TrendDef { id: string; name: string; match: { style?: string; fabric?: string; silhouette?: string } }
export const TRENDS: TrendDef[] = [
  { id: 't-quiet', name: 'Quiet Luxury', match: { style: 'quiet' } },
  { id: 't-linen', name: 'Sustainable Style', match: { fabric: 'linen' } },
  { id: 't-tailor', name: 'Modern Tailoring', match: { silhouette: 'suit' } },
  { id: 't-max', name: 'Maximalism', match: { silhouette: 'statement' } },
  { id: 't-silk', name: 'Liquid Silk', match: { fabric: 'silk' } },
  { id: 't-resort', name: 'Resort Wear Boom', match: { silhouette: 'resort' } },
  { id: 't-couture', name: 'Couture Revival', match: { silhouette: 'gown' } },
  { id: 't-dark', name: 'After Dark', match: { style: 'nocturne' } },
  { id: 't-romance', name: 'New Romantics', match: { style: 'romance' } },
  { id: 't-disco', name: 'Disco Is Back', match: { style: 'disco' } },
  { id: 't-lace', name: 'Lace Moment', match: { fabric: 'lace' } },
  { id: 't-velvet', name: 'Velvet Season', match: { fabric: 'velvet' } },
  { id: 't-paris', name: 'Left Bank', match: { style: 'paris' } },
  { id: 't-coastal', name: 'Coastal Summer', match: { style: 'coastal' } },
];
export const TREND_BONUS = 4;

export interface CelebrityDef { id: string; name: string; taste: string; prestige: number; followers: number }
export const CELEBRITIES: CelebrityDef[] = [
  { id: 'c-icon', name: 'The Style Icon', taste: 'quiet', prestige: 6, followers: 3000 },
  { id: 'c-pop', name: 'The Pop Star', taste: 'disco', prestige: 4, followers: 4000 },
  { id: 'c-actress', name: 'The Leading Lady', taste: 'romance', prestige: 5, followers: 2500 },
  { id: 'c-royal', name: 'The Royal', taste: 'paris', prestige: 7, followers: 1500 },
  { id: 'c-influencer', name: 'The Influencer', taste: 'coastal', prestige: 3, followers: 5000 },
  { id: 'c-dj', name: 'The Headline DJ', taste: 'nocturne', prestige: 5, followers: 3500 },
];

export interface BuyerDef {
  id: string;
  name: string;
  base: number;
  perBoutique?: number;
  perThousandFollowers?: number;
  followers?: number;
  needsPrestige?: number; // below this, the offer halves
}
export const BUYERS: BuyerDef[] = [
  { id: 'b-dept', name: 'Department Store', base: 6, perBoutique: 4 },
  { id: 'b-excl', name: 'Exclusive Boutique', base: 13 },
  { id: 'b-export', name: 'International Export', base: 7, perThousandFollowers: 1 },
  { id: 'b-online', name: 'Online Platform', base: 8, followers: 1000 },
  { id: 'b-conglo', name: 'Luxury Conglomerate', base: 18, needsPrestige: 20 },
];

export interface EventDef {
  id: string;
  name: string;
  line: string;
  prestige?: number;
  followers?: number;
  dollars?: number;
  othersFollowers?: number;
  allDollars?: number;
  fabric?: boolean;
}
export const EVENTS: EventDef[] = [
  { id: 'e-cover', name: 'Magazine Cover', line: 'Your look on every newsstand.', prestige: 4, followers: 1500 },
  { id: 'e-first', name: 'She Wore It First', line: 'Photographed leaving dinner in your piece.', prestige: 3, followers: 1000 },
  { id: 'e-delay', name: 'Fabric Delay', line: 'The shipment is stuck in customs.', dollars: -5 },
  { id: 'e-scandal', name: 'Front Row Scandal', line: 'Any publicity…', prestige: -2, followers: 1500 },
  { id: 'e-collab', name: 'Influencer Collab', line: 'A sold-out capsule.', followers: 2500, dollars: 5 },
  { id: 'e-blackout', name: 'Press Blackout', line: 'Silence feels exclusive. Sales say otherwise.', followers: -1000, dollars: 5 },
  { id: 'e-nominee', name: 'Award Nomination', line: 'Your name in the envelope.', prestige: 3 },
  { id: 'e-disaster', name: 'Runway Disaster', line: 'A heel breaks. The clip goes viral for everyone.', prestige: -3, othersFollowers: 500 },
  { id: 'e-windfall', name: 'Mill Ends', line: 'A mill clears its end-of-roll stock to you.', fabric: true },
  { id: 'e-dip', name: 'Market Dip', line: 'Everyone tightens their belts.', allDollars: -3 },
];

export const RULES = {
  goalPrestige: 45,
  maxRounds: 12,
  payBase: 8,
  payPerBoutique: 5,
  buyerBoutiqueBonus: 4,
  boutiqueCost: 20,
  maxBoutiques: 4,
  maxMuses: 3,
  maxCollections: 4,
  museBonus: 2,
  buildPrestige: 2,
  rushFee: 3,
  sampleCost: 6,
  sampleBonus: 3,
  shootFollowers: 1000,
  followersPerFWPoint: 2000,
  awardHost: 2,
  awardPeoples: 4,
  awardRetail: 3,
  awardRising: 3,
  idleSkipMs: 120_000,
};

export const PLAYER_COLORS = ['#C8973F', '#B97A56', '#8FA79A', '#A99BC0'];

export const byId = <T extends { id: string }>(list: T[], id: string): T => {
  const found = list.find((x) => x.id === id);
  if (!found) throw new Error(`Unknown id ${id}`);
  return found;
};
