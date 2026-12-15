import type { BetKey, ChipValue } from '../types/roulette';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatChipValue(value: ChipValue): string {
  return `$${value}`;
}

const BET_LABELS: Record<string, string> = {
  red: 'Red',
  black: 'Black',
  even: 'Even',
  odd: 'Odd',
  low: '1–18',
  high: '19–36',
  'dozen:1': '1st 12',
  'dozen:2': '2nd 12',
  'dozen:3': '3rd 12',
  'column:1': '2:1',
  'column:2': '2:1',
  'column:3': '2:1',
};

/** Human-readable label for a bet key, e.g. `num:17` -> "Straight 17". */
export function formatBetLabel(key: BetKey): string {
  if (key.startsWith('num:')) return `Straight ${key.slice(4)}`;
  return BET_LABELS[key] ?? key;
}
