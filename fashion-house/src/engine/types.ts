import type { RoleId, SpaceKind } from './data';

export interface Collection {
  id: string;
  name: string;
  silhouette: string;
  fabric: string;
  style: string;
  score: number; // base score incl. synergy and sampling
  sampled: boolean;
  shown: boolean;
  /** filled in when the collection is shown */
  show?: { total: number; onTrend: boolean; walk: number; accessory: string | null; matched: boolean };
}

export interface Stats { celebs: number; matched: number; deals: number; gala: number; collab: number }

export interface Player {
  id: string; // seat id, e.g. "p0"
  name: string;
  role: RoleId;
  color: string;
  isBot: boolean;
  position: number;
  prestige: number;
  dollars: number;
  followers: number;
  boutiques: number;
  fabrics: string[]; // owned swatches
  muses: string[];
  collections: Collection[];
  awards: string[];
  laps: number;
  accessories: string[];
  commissions: string[]; // open side quests
  completed: string[]; // finished side quests
  skill: number; // techniques learned at the École
  stats: Stats;
}

export type Pending =
  | { kind: 'move'; dice: [number, number] }
  | { kind: 'maison'; pay: number }
  | { kind: 'inspiration'; options: string[]; chosen?: string; replaced?: string }
  | { kind: 'fabric'; options: string[]; bought?: string | null }
  | { kind: 'studio'; built?: string | null; second?: string | null }
  | { kind: 'sampling'; sampled?: string | null }
  | { kind: 'buyer'; card: string; offer: number; outcome?: { roll: number | null; paid: number; deal: 'accepted' | 'won' | 'held' | 'lost' } }
  | { kind: 'celebrity'; card: string; outcome?: { collection: string | null; matched: boolean; prestige: number; followers: number } }
  | { kind: 'retail'; opened?: boolean | null; cost: number }
  | { kind: 'event'; card: string; deltas: Delta[] }
  | { kind: 'shoot'; step: 'feature' | 'trend' | 'done'; trendOptions: string[]; featured?: string | null; followers?: number; trend?: string }
  | { kind: 'fashionWeek'; result?: ShowResult | null }
  | { kind: 'awards'; winners: { award: string; playerIds: string[]; prestige: number }[] }
  | { kind: 'vintage'; options: string[]; bought?: string | null }
  | { kind: 'commission'; options: string[]; chosen?: string | null; dropped?: string | null }
  | { kind: 'gala'; gift?: number | null; prestige?: number }
  | { kind: 'collab'; partner?: string | null }
  | { kind: 'school'; cost: number; learned?: boolean | null };

export interface Finale {
  n: number;
  season: number;
  looks: { playerId: string; name: string; silhouette: string; fabric: string; style: string; accessory: string | null; total: number; parts: { label: string; points: number }[] }[];
  winner: string | null;
}

export interface ShowResult {
  collection: string;
  parts: { label: string; points: number }[];
  total: number;
}

export interface Delta { playerId: string; prestige?: number; followers?: number; dollars?: number; fabric?: string }

export interface LogEntry { n: number; text: string; playerId?: string }

export interface GameState {
  v: 3;
  status: 'lobby' | 'playing' | 'ended';
  rng: number;
  players: Player[];
  current: number;
  round: number;
  seasonRounds: number;
  /** a pending moment means the current player owes a decision. `resolved` means it has played out and waits for "continue". */
  pending: Pending | null;
  resolved: boolean;
  space: number | null; // the space the current moment is for
  lastMove: { playerId: string; from: number; to: number; passedHome: boolean; pay: number } | null;
  trend: string;
  decks: { muse: string[]; celebrity: string[]; buyer: string[]; event: string[]; trend: string[]; accessory: string[]; commission: string[] };
  /** best single show of the current season, for the season prize */
  seasonBest: { playerId: string; total: number; collection: string } | null;
  /** a headline for everyone at the table: a finished commission, a season prize */
  notice: { n: number; playerId: string | null; title: string; text: string } | null;
  /** the runway show every house walks at the end of a season */
  finale: Finale | null;
  log: LogEntry[];
  logN: number;
  finalRound: boolean; // someone hit the goal; finish the round
  winners: string[];
  turnStartedAt: number;
  nextId: number;
}

export type Action =
  | { type: 'roll' }
  | { type: 'move'; die: 0 | 1 }
  | { type: 'pick'; index: number } // inspiration muse, shoot trend
  | { type: 'buyFabric'; fabric: string | null }
  | { type: 'build'; silhouette: string; fabric: string; style: string }
  | { type: 'sample'; collection: string }
  | { type: 'accept' }
  | { type: 'negotiate' }
  | { type: 'dress'; collection: string | null }
  | { type: 'openBoutique' }
  | { type: 'feature'; collection: string | null }
  | { type: 'present'; collection: string; walk: number; accessory?: string | null }
  | { type: 'buyAccessory'; accessory: string | null }
  | { type: 'gift'; amount: number }
  | { type: 'collab'; partner: string | null }
  | { type: 'learn' }
  | { type: 'pass' }
  | { type: 'continue' }
  | { type: 'skipIdle' };

export class RuleError extends Error {}

export type { SpaceKind };
