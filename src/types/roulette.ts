/** All numbers present on a European wheel: 0–36. */
export type RouletteNumber =
  | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16
  | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32
  | 33 | 34 | 35 | 36;

export type NumberColor = 'red' | 'black' | 'green';

/** Denominations of physical casino chips available at the table. */
export type ChipValue = 5 | 25 | 100 | 500;

/** Canonical bet identifiers, e.g. `num:17`, `red`, `dozen:2`, `column:3`. */
export type BetKey =
  | `num:${number}`
  | 'red'
  | 'black'
  | 'even'
  | 'odd'
  | 'low'
  | 'high'
  | 'dozen:1'
  | 'dozen:2'
  | 'dozen:3'
  | 'column:1'
  | 'column:2'
  | 'column:3';

/** Map of bet key -> total amount wagered on that key. */
export type Bets = Partial<Record<BetKey, number>>;

export type GamePhase = 'betting' | 'spinning' | 'result';

export interface RoundResult {
  number: RouletteNumber;
  payout: number;
  totalStake: number;
  net: number;
  winningKeys: BetKey[];
}

export interface GameState {
  balance: number;
  bets: Bets;
  /** LIFO stack of placed chips, used by UNDO. */
  betStack: Array<{ key: BetKey; value: ChipValue }>;
  phase: GamePhase;
  selectedChip: ChipValue;
  /** Bets snapshot taken at SPIN time (used for settlement + REPEAT). */
  lastRoundBets: Bets;
  pendingNumber: RouletteNumber | null;
  lastResult: RoundResult | null;
  history: RouletteNumber[];
  /** Every number spun this session, used for session statistics. */
  sessionNumbers: RouletteNumber[];
  /** Highest balance reached during the session (for the bankrupt screen). */
  sessionPeak: number;
}

export type GameAction =
  | { type: 'SELECT_CHIP'; value: ChipValue }
  | { type: 'PLACE_BET'; key: BetKey }
  | { type: 'REMOVE_BET'; key: BetKey }
  | { type: 'UNDO_BET' }
  | { type: 'CLEAR_BETS' }
  | { type: 'REPEAT_BETS'; bets: Bets }
  | { type: 'START_SPIN'; number: RouletteNumber }
  | { type: 'RESOLVE_ROUND' }
  | { type: 'DISMISS_RESULT' }
  | { type: 'RESET_GAME' };
