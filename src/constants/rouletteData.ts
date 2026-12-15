import type { BetKey, ChipValue, NumberColor, RouletteNumber } from '../types/roulette';

/** Pocket order on a European (single-zero) wheel, clockwise from 0. */
export const EUROPEAN_WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16,
  33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
] as const;

export const WHEEL_NUMBER_COUNT = EUROPEAN_WHEEL_ORDER.length;

export const RED_NUMBERS: ReadonlySet<RouletteNumber> = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

export function numberColor(n: RouletteNumber): NumberColor {
  if (n === 0) return 'green';
  return RED_NUMBERS.has(n) ? 'red' : 'black';
}

/** Gross payout multiplier per bet kind (returned amount = stake * (mult + 1)). */
export const PAYOUT_MULTIPLIERS = {
  straight: 35,
  dozen: 2,
  column: 2,
  evenMoney: 1,
} as const;

export const CHIP_VALUES = [5, 25, 100, 500] as const satisfies readonly ChipValue[];

export const CHIP_COLORS: Record<ChipValue, { base: string; edge: string; text: string }> = {
  5: { base: '#e5484d', edge: '#8f1d22', text: '#fdf6e3' },
  25: { base: '#2f6fd0', edge: '#1c4587', text: '#fdf6e3' },
  100: { base: '#23262e', edge: '#0d0f14', text: '#f0d789' },
  500: { base: '#7a4fc9', edge: '#4a2b85', text: '#fdf6e3' },
};

export const STARTING_BALANCE = 1000;
export const HISTORY_LIMIT = 10;

export const NUMBER_BET_KEYS: BetKey[] = Array.from(
  { length: 37 },
  (_, n) => `num:${n}` as BetKey,
);

/** Dozen bet keys in table order. */
export const DOZEN_BET_KEYS = ['dozen:1', 'dozen:2', 'dozen:3'] as const satisfies readonly BetKey[];

/** Column bet keys (2:1) in table order. */
export const COLUMN_BET_KEYS = ['column:1', 'column:2', 'column:3'] as const satisfies readonly BetKey[];

export const EVEN_MONEY_BET_KEYS = [
  'low',
  'even',
  'red',
  'black',
  'odd',
  'high',
] as const satisfies readonly BetKey[];
