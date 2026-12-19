// Fashion House, the boxed edition: everything that exists only on the table.
//
// The game itself (spaces, cards, numbers) is read straight from
// src/engine/data.ts, so a change there flows into every printed part on the
// next `npm run print`. This file holds the few things the app does for you
// that a printed game has to do with dice, cards and tokens instead, plus the
// production specs. Change a value here and rebuild.

export const EDITION = {
  title: 'Fashion House',
  subtitle: 'A season, morning to midnight',
  version: '0.1 prototype',
  players: '2–4',
  age: '12+',
  minutes: '75–100',
};

export const PHYSICAL = {
  /** The walk at Fashion Week. The app has a timing game (three sweeps, 0–3).
   *  At the table: roll this many dice; each die at or above `walkHit` is one point. */
  walkDice: 3,
  walkHit: 4,

  /** Copies of each fabric in the fabric deck. Fabric Market reveals three different fabrics. */
  fabricCopies: 3,
  fabricReveal: 3,

  /** Followers move in steps of 500 on the board. Anything that would give an odd amount rounds down. */
  followerStep: 500,
  /** The follower track runs to this; past it, take a "+20k" marker and go round again. */
  followerTrackMax: 20_000,

  /** Fashion Shoot: the app gives 150 followers per point of the featured collection.
   *  At the table: +500 followers for every full `shootPointsPer500` points. */
  shootPointsPer500: 3,

  /** Prestige track length; past it, take a "+100" marker. */
  prestigeTrack: 100,

  /** Banknotes in the box. */
  money: [
    { value: 1, count: 30 },
    { value: 5, count: 40 },
    { value: 10, count: 30 },
    { value: 20, count: 15 },
  ],

  /** Best show this season: a track on the board from this score up. */
  bestShowFrom: 10,
  bestShowTo: 50,

  dice: 5, // two to move, three to walk (the movement pair can be reused)
};

/** Production specs. Millimetres. */
export const SPEC = {
  bleed: 3,
  safe: 3.5,
  dpi: 300,
  card: { w: 63, h: 88, radius: 3.5, name: 'Poker 63 × 88 mm' },
  mini: { w: 44, h: 63, radius: 3, name: 'Mini 44 × 63 mm' },
  board: { w: 457.2, h: 457.2, name: '18 × 18 in quad-fold (457 × 457 mm)' },
  mat: { w: 297, h: 210, name: 'A4 landscape' },
  token: { d: 25, small: 19 },
  box: { w: 240, d: 240, h: 64, name: '240 × 240 × 64 mm two-piece' },
  rulebook: { w: 148, h: 210, name: 'A5' },
};

/** Player colours: the same four the app uses, with a name a printer can match. */
export const HOUSE_COLOURS = [
  { hex: '#C8973F', name: 'Gold' },
  { hex: '#B97A56', name: 'Clay' },
  { hex: '#8FA79A', name: 'Sage' },
  { hex: '#A99BC0', name: 'Lilac' },
];

/** Deck colours, used on card bands and backs. */
export const DECK = {
  muse: { name: 'Muse', plural: 'Muses', band: '#B97A56' },
  fabric: { name: 'Fabric', plural: 'Fabrics', band: '#B08D57' },
  accessory: { name: 'Accessory', plural: 'Accessories', band: '#6F8A7C' },
  commission: { name: 'Commission', plural: 'Commissions', band: '#5E2A2A' },
  buyer: { name: 'Buyer', plural: 'Buyers', band: '#3A332C' },
  celebrity: { name: 'Celebrity', plural: 'Celebrities', band: '#C8973F' },
  event: { name: 'Headline', plural: 'Headlines', band: '#6B6660' },
  trend: { name: 'Trend', plural: 'Trends', band: '#23202B' },
  role: { name: 'House', plural: 'Houses', band: '#14161A' },
} as const;
export type DeckId = keyof typeof DECK;
