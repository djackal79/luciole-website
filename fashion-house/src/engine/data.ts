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
  | 'awards'
  | 'vintage'
  | 'commission'
  | 'gala'
  | 'collab'
  | 'school';

export interface SpaceDef {
  kind: SpaceKind;
  name: string;
  world: World;
  line: string; // one-line flavour
}

// The runway loop: one lap is a day in the life of the house, morning to midnight.
// Maison (daylight craft) -> Atelier (afternoon business) -> Nocturne (after dark).
export const SPACES: SpaceDef[] = [
  { kind: 'maison', name: 'La Maison', world: 'maison', line: 'Home of the house. Pay day.' },
  { kind: 'inspiration', name: 'Inspiration', world: 'maison', line: 'A muse walks in.' },
  { kind: 'fabric', name: 'Fabric Market', world: 'maison', line: 'Bolts, swatches, bargains.' },
  { kind: 'studio', name: 'Design Studio', world: 'maison', line: 'Pin, cut, create.' },
  { kind: 'vintage', name: 'Vintage Fair', world: 'maison', line: 'Old treasures, new life.' },
  { kind: 'sampling', name: 'Sampling Room', world: 'maison', line: 'Perfect the toile.' },
  { kind: 'school', name: 'École de Couture', world: 'maison', line: 'Learn a technique the old masters kept.' },
  { kind: 'fabric', name: 'Fabric Market', world: 'maison', line: 'The silk merchant is in.' },
  { kind: 'studio', name: 'Design Studio', world: 'maison', line: 'Chalk, scissors, morning light.' },
  { kind: 'inspiration', name: 'Inspiration', world: 'maison', line: 'A postcard from Paris.' },
  { kind: 'buyer', name: 'Buyer Meeting', world: 'atelier', line: 'A deal on the table.' },
  { kind: 'celebrity', name: 'Celebrity Client', world: 'atelier', line: 'Someone famous is calling.' },
  { kind: 'commission', name: "Editor's Desk", world: 'atelier', line: 'A commission, sealed in an envelope.' },
  { kind: 'retail', name: 'Retail Launch', world: 'atelier', line: 'Doors, awning, opening night.' },
  { kind: 'event', name: 'Front Row', world: 'atelier', line: 'The press is watching.' },
  { kind: 'collab', name: 'Collaboration', world: 'atelier', line: 'Two houses, one capsule.' },
  { kind: 'buyer', name: 'Buyer Meeting', world: 'atelier', line: 'Department store calling.' },
  { kind: 'celebrity', name: 'Celebrity Client', world: 'atelier', line: 'A red carpet fitting.' },
  { kind: 'studio', name: 'Design Studio', world: 'atelier', line: 'The atelier hums.' },
  { kind: 'shoot', name: 'Fashion Shoot', world: 'nocturne', line: 'Lights. Flash. Cover.' },
  { kind: 'fashionWeek', name: 'Fashion Week', world: 'nocturne', line: 'The runway, after dark.' },
  { kind: 'gala', name: 'Charity Gala', world: 'nocturne', line: 'Candles, a string quartet, a paddle raised.' },
  { kind: 'event', name: 'After Party', world: 'nocturne', line: 'Anything can happen.' },
  { kind: 'fashionWeek', name: 'Fashion Week', world: 'nocturne', line: 'The final show of the night.' },
  { kind: 'shoot', name: 'Fashion Shoot', world: 'nocturne', line: 'Golden hour editorial.' },
  { kind: 'vintage', name: 'Moonlight Flea', world: 'nocturne', line: 'Lanterns over trestle tables.' },
  { kind: 'fashionWeek', name: 'Fashion Week', world: 'nocturne', line: 'The midnight show. Last looks, last chance.' },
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
    perks: ['+1 to every show you walk', 'Silk Satin and Velvet cost $3 less'],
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
  { id: 'trench', name: 'Trench Coat', points: 3 },
  { id: 'jumpsuit', name: 'Jumpsuit', points: 2 },
  { id: 'sari', name: 'Sari Gown', points: 4 },
  { id: 'kaftan', name: 'Kaftan', points: 2 },
];

// swatch: a CSS background used to render the fabric texture.
export const FABRICS: FabricDef[] = [
  { id: 'silk', name: 'Silk Satin', quality: 5, price: 12, swatch: 'linear-gradient(115deg,#d9c6a5 0%,#f6ead2 38%,#c8a777 52%,#efe0c2 70%,#bb9a6c 100%)' },
  { id: 'lace', name: 'Lace', quality: 4, price: 9, swatch: 'radial-gradient(circle at 25% 25%,transparent 3px,#efe9dd 4px,transparent 5px) 0 0/12px 12px,radial-gradient(circle,#efe9dd 1px,transparent 2px) 0 0/6px 6px,#2a2620' },
  { id: 'velvet', name: 'Velvet', quality: 4, price: 9, swatch: 'radial-gradient(ellipse at 30% 30%,#7a2f3a 0%,#4a1820 55%,#2a0d12 100%)' },
  { id: 'organza', name: 'Organza', quality: 3, price: 7, swatch: 'repeating-linear-gradient(60deg,rgba(239,233,221,.55) 0 2px,rgba(239,233,221,.15) 2px 6px),#cfc4d8' },
  { id: 'crepe', name: 'Crepe', quality: 3, price: 6, swatch: 'repeating-linear-gradient(0deg,#3a332c 0 1px,#433b33 1px 3px),#3a332c' },
  { id: 'linen', name: 'Linen', quality: 2, price: 4, swatch: 'repeating-linear-gradient(0deg,rgba(58,51,44,.12) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(58,51,44,.12) 0 1px,transparent 1px 4px),#e7dfd1' },
  { id: 'cashmere', name: 'Cashmere', quality: 5, price: 11, swatch: 'radial-gradient(ellipse at 40% 30%,#efe4d2 0%,#d8c7ad 60%,#c2ad8e 100%)' },
  { id: 'tweed', name: 'Tweed', quality: 3, price: 5, swatch: 'repeating-linear-gradient(45deg,#5b4a3a 0 2px,#8a7358 2px 4px,#3f342a 4px 6px),#5b4a3a' },
  { id: 'brocade', name: 'Brocade', quality: 4, price: 8, swatch: 'radial-gradient(circle at 50% 50%,#c8973f 0 2px,transparent 3px) 0 0/10px 10px,#4a2a3a' },
  { id: 'kanjivaram', name: 'Kanjivaram Silk', quality: 5, price: 12, swatch: 'repeating-linear-gradient(90deg,#c8973f 0 3px,transparent 3px 16px),linear-gradient(115deg,#6a1830,#a8324a 50%,#6a1830)' },
  { id: 'wax', name: 'Wax Print', quality: 3, price: 5, swatch: 'radial-gradient(circle,#e8a33a 0 3px,#1f3f6e 4px 6px,transparent 7px) 0 0/16px 16px,#c8562e' },
  { id: 'shibori', name: 'Indigo Shibori', quality: 3, price: 6, swatch: 'radial-gradient(circle,#dfe4ec 0 2px,transparent 5px) 0 0/14px 14px,radial-gradient(ellipse at 50% 50%,#2c4a7a,#1a2c4e)' },
];

export const STYLES: StyleDef[] = [
  { id: 'paris', name: 'Parisian Chic', points: 3, tone: '#1C1F22' },
  { id: 'coastal', name: 'Coastal Luxe', points: 2, tone: '#6F8A7C' },
  { id: 'quiet', name: 'Quiet Luxury', points: 4, tone: '#B9B2A6' },
  { id: 'romance', name: 'Modern Romance', points: 2, tone: '#B97A56' },
  { id: 'disco', name: 'Studio 54 Glamour', points: 3, tone: '#C8973F' },
  { id: 'nocturne', name: 'Nocturne', points: 3, tone: '#23202B' },
  { id: 'heritage', name: 'Heritage', points: 3, tone: '#5B4A3A' },
  { id: 'avant', name: 'Avant-Garde', points: 4, tone: '#8A8F98' },
  { id: 'creole', name: 'Island Créole', points: 3, tone: '#2E8C8A' },
  { id: 'temple', name: 'Temple Gold', points: 4, tone: '#B8862E' },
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
  { silhouette: 'trench', with: { style: 'paris' }, bonus: 3, note: 'A trench on the Left Bank' },
  { silhouette: 'jumpsuit', with: { style: 'avant' }, bonus: 3, note: 'Sculpted jumpsuit' },
  { silhouette: 'suit', with: { fabric: 'tweed' }, bonus: 2, note: 'Tweed tailoring' },
  { silhouette: 'statement', with: { fabric: 'brocade' }, bonus: 2, note: 'Brocade drama' },
  { silhouette: 'trench', with: { fabric: 'cashmere' }, bonus: 2, note: 'Cashmere trench' },
  { silhouette: 'sari', with: { fabric: 'kanjivaram' }, bonus: 3, note: 'Kanjivaram sari gown' },
  { silhouette: 'sari', with: { style: 'temple' }, bonus: 3, note: 'Temple drape' },
  { silhouette: 'kaftan', with: { style: 'creole' }, bonus: 3, note: 'Kaftan by the lagoon' },
  { silhouette: 'kaftan', with: { fabric: 'shibori' }, bonus: 2, note: 'Indigo kaftan' },
  { silhouette: 'statement', with: { fabric: 'wax' }, bonus: 2, note: 'Wax print drama' },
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
  { id: 'm-country', name: 'Country House', style: 'heritage', line: 'Wellingtons by the door, a fire lit at noon.' },
  { id: 'm-library', name: 'The Library', style: 'heritage', line: 'Leather spines and a ladder on rails.' },
  { id: 'm-sculpt', name: 'Sculpture Garden', style: 'avant', line: 'Bronze curves in wet grass.' },
  { id: 'm-paper', name: 'Paper Moon', style: 'avant', line: 'Folded, pleated, impossible.' },
  { id: 'm-sega', name: 'Séga Night', style: 'creole', line: 'Ravanne drums, and a skirt that spins on the sand.' },
  { id: 'm-market', name: 'Port Louis Market', style: 'creole', line: 'Spice sacks, cotton bolts, every colour at once.' },
  { id: 'm-temple', name: 'Temple Bells', style: 'temple', line: 'Jasmine in a braid, brass lamps at dusk.' },
  { id: 'm-monsoon', name: 'First Monsoon', style: 'temple', line: 'Rain on a Chennai rooftop, silk held high.' },
  { id: 'm-lagos', name: 'Lagos Lights', style: 'avant', line: 'Wax print under the city’s neon.' },
  { id: 'm-kyoto', name: 'Kyoto Morning', style: 'quiet', line: 'Raked gravel, indigo, silence.' },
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
  { id: 't-cashmere', name: 'Cashmere Winter', match: { fabric: 'cashmere' } },
  { id: 't-heritage', name: 'Heritage Revival', match: { style: 'heritage' } },
  { id: 't-avant', name: 'The New Avant-Garde', match: { style: 'avant' } },
  { id: 't-trench', name: 'Trench Season', match: { silhouette: 'trench' } },
  { id: 't-kanji', name: 'Kanjivaram Revival', match: { fabric: 'kanjivaram' } },
  { id: 't-creole', name: 'Créole Summer', match: { style: 'creole' } },
  { id: 't-drape', name: 'Drape Season', match: { silhouette: 'sari' } },
  { id: 't-wax', name: 'Wax Print Moment', match: { fabric: 'wax' } },
  { id: 't-kaftan', name: 'Kaftan Weekend', match: { silhouette: 'kaftan' } },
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
  { id: 'c-novelist', name: 'The Novelist', taste: 'heritage', prestige: 5, followers: 2000 },
  { id: 'c-artist', name: 'The Artist', taste: 'avant', prestige: 6, followers: 2500 },
  { id: 'c-sega', name: 'The Séga Star', taste: 'creole', prestige: 4, followers: 3500 },
  { id: 'c-cinema', name: 'The Film Star', taste: 'temple', prestige: 6, followers: 3000 },
  { id: 'c-model', name: 'The Supermodel', taste: 'avant', prestige: 5, followers: 4000 },
];

export interface BuyerDef {
  id: string;
  name: string;
  base: number;
  perBoutique?: number;
  perThousandFollowers?: number;
  followers?: number;
  needsPrestige?: number; // below this, the offer halves
  perShow?: number; // per collection already shown
}
export const BUYERS: BuyerDef[] = [
  { id: 'b-dept', name: 'Department Store', base: 6, perBoutique: 4 },
  { id: 'b-excl', name: 'Exclusive Boutique', base: 13 },
  { id: 'b-export', name: 'International Export', base: 7, perThousandFollowers: 1 },
  { id: 'b-online', name: 'Online Platform', base: 8, followers: 1000 },
  { id: 'b-conglo', name: 'Luxury Conglomerate', base: 18, needsPrestige: 20 },
  { id: 'b-popup', name: 'Concept Pop-up', base: 9, followers: 1500 },
  { id: 'b-private', name: 'Private Client', base: 6, perShow: 4 },
  { id: 'b-island', name: 'Grand Baie Boutique', base: 10, perBoutique: 2 },
  { id: 'b-bridal', name: 'Wedding Season', base: 7, perShow: 3 },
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
  { id: 'e-viral', name: 'Viral Moment', line: 'A stranger films your look. Millions watch.', followers: 3000 },
  { id: 'e-heir', name: 'An Heiress Calls', line: 'She wants the whole rail. Cash, today.', dollars: 12 },
  { id: 'e-copy', name: 'Copycat', line: 'The high street copies your best look.', prestige: -2, followers: 1000 },
  { id: 'e-patron', name: 'A Patron', line: 'An old admirer funds your next season.', prestige: 2, dollars: 6 },
  { id: 'e-wedding', name: 'The Big Wedding', line: 'Three days, six outfits, every one of them yours.', dollars: 10, followers: 500 },
  { id: 'e-diaspora', name: 'Diaspora Love', line: 'Your look travels from Port Louis to London to Lagos.', prestige: 1, followers: 2000 },
  { id: 'e-cyclone', name: 'Cyclone Warning', line: 'The island shuts for two days. Everyone waits it out.', allDollars: -2 },
];

// Accessories: bought at the Vintage Fair, used once to finish a look at Fashion Week.
export interface AccessoryDef { id: string; name: string; style: string; line: string }
export const ACCESSORIES: AccessoryDef[] = [
  { id: 'a-pearls', name: 'Pearl Choker', style: 'paris', line: 'Three strands, a little yellowed. Perfect.' },
  { id: 'a-scarf', name: 'Silk Carré', style: 'coastal', line: 'Knotted at the throat against the wind.' },
  { id: 'a-watch', name: 'Vintage Watch', style: 'quiet', line: 'Thin gold, a worn leather strap.' },
  { id: 'a-gloves', name: 'Opera Gloves', style: 'romance', line: 'Ivory kid, above the elbow.' },
  { id: 'a-clutch', name: 'Sequin Clutch', style: 'disco', line: 'Catches every light in the room.' },
  { id: 'a-brooch', name: 'Luna Moth Brooch', style: 'nocturne', line: 'Pale green enamel wings.' },
  { id: 'a-boots', name: 'Riding Boots', style: 'heritage', line: 'Polished by three generations.' },
  { id: 'a-cuff', name: 'Sculpted Cuff', style: 'avant', line: 'Brushed silver, bent like a wave.' },
  { id: 'a-jhumka', name: 'Temple Jhumkas', style: 'temple', line: 'Gold bells that sway when she turns.' },
  { id: 'a-madras', name: 'Madras Headwrap', style: 'creole', line: 'Checked cotton, tied high, a little defiant.' },
];

// Commissions: side quests. Hold up to two; finish one and it pays out at once.
export interface CommissionDef { id: string; name: string; task: string; prestige: number }
export const COMMISSIONS: CommissionDef[] = [
  { id: 'q-velvet', name: 'Velvet Hours', task: 'Show a collection in Velvet.', prestige: 5 },
  { id: 'q-silk', name: 'Liquid Gold', task: 'Show an Evening Gown in Silk Satin.', prestige: 7 },
  { id: 'q-trend', name: 'Ahead of the Curve', task: 'Show a collection that is on trend.', prestige: 5 },
  { id: 'q-perfect', name: 'Flawless', task: 'Walk a perfect three-step show.', prestige: 5 },
  { id: 'q-empire', name: 'The Empire', task: 'Own three boutiques.', prestige: 6 },
  { id: 'q-famous', name: 'Household Name', task: 'Reach 12,000 followers.', prestige: 5 },
  { id: 'q-carpet', name: 'Red Carpet Regular', task: 'Dress three celebrities.', prestige: 6 },
  { id: 'q-match', name: 'Perfect Fit', task: 'Dress a celebrity in their favourite style.', prestige: 4 },
  { id: 'q-deals', name: 'Order Book', task: 'Sign three buyer deals.', prestige: 5 },
  { id: 'q-salon', name: 'Salon of Muses', task: 'Hold three muses of three different styles.', prestige: 4 },
  { id: 'q-night', name: 'The Night Shift', task: 'Show a Nocturne collection.', prestige: 5 },
  { id: 'q-riviera', name: 'Riviera', task: 'Show a Resort Dress or a Coastal Luxe look.', prestige: 4 },
  { id: 'q-big', name: 'Showstopper', task: 'Score 26 or more at a single show.', prestige: 7 },
  { id: 'q-finish', name: 'The Finishing Touch', task: 'Show a collection with a matching accessory.', prestige: 5 },
  { id: 'q-patron', name: 'Patron of the Arts', task: 'Give at a Charity Gala.', prestige: 4 },
  { id: 'q-master', name: 'Master Craft', task: 'Learn both techniques at the École.', prestige: 5 },
  { id: 'q-black', name: 'In the Black', task: 'Hold $60 at once.', prestige: 4 },
  { id: 'q-heritage', name: 'Heritage House', task: 'Show a Heritage look in Tweed or Cashmere.', prestige: 6 },
  { id: 'q-avant', name: 'The Avant-Garde', task: 'Show an Avant-Garde collection.', prestige: 5 },
  { id: 'q-collab', name: 'Friends in Fashion', task: 'Collaborate twice.', prestige: 5 },
  { id: 'q-temple', name: 'The Silk Bride', task: 'Show a Sari Gown in Kanjivaram Silk.', prestige: 7 },
  { id: 'q-island', name: 'Island Time', task: 'Show an Island Créole collection.', prestige: 5 },
];

export const SEASONS = ['Spring/Summer', 'Autumn/Winter', 'Haute Couture'] as const;

export const RULES = {
  /** 0 = no early finish: the game is always three full seasons */
  goalPrestige: 0,
  /** rounds per season by number of houses, so every table plays for about an hour or more */
  seasonRoundsFor: { 1: 10, 2: 10, 3: 8, 4: 7 } as Record<number, number>,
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
  secondLookFee: 4,
  sampleCost: 6,
  sampleBonus: 3,
  shootFollowers: 1000,
  followersPerFWPoint: 2000,
  maxBuzz: 6,
  showPay: 5,
  awardHost: 2,
  awardPeoples: 4,
  awardRetail: 3,
  awardRising: 3,
  accessoryCost: 6,
  accessoryBonus: 2,
  accessoryMatch: 2,
  maxAccessories: 3,
  maxCommissions: 2,
  commissionPay: 5,
  schoolCost: 10,
  schoolStep: 4,
  maxSkill: 2,
  galaGifts: [[10, 3], [20, 7]] as [number, number][],
  galaFollowers: 500,
  collabPrestige: 2,
  collabFollowers: 1000,
  seasonPrize: [4, 6, 10] as number[],
  designerEye: 1,
  finaleWalk: 2,
  idleSkipMs: 120_000,
};

export const PLAYER_COLORS = ['#C8973F', '#B97A56', '#8FA79A', '#A99BC0'];

export const byId = <T extends { id: string }>(list: T[], id: string): T => {
  const found = list.find((x) => x.id === id);
  if (!found) throw new Error(`Unknown id ${id}`);
  return found;
};
