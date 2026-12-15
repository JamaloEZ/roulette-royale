import {
  EUROPEAN_WHEEL_ORDER,
  HISTORY_LIMIT,
  PAYOUT_MULTIPLIERS,
  RED_NUMBERS,
  STARTING_BALANCE,
  numberColor,
} from '../constants/rouletteData';
import type {
  BetKey,
  Bets,
  ChipValue,
  GameState,
  RouletteNumber,
} from '../types/roulette';

export type Rng = () => number;

/** Default random source; injectable for tests and future provably-fair play. */
export function createRng(): Rng {
  return () => Math.random();
}

export function randomRouletteNumber(rng: Rng = Math.random): RouletteNumber {
  const index = Math.floor(rng() * EUROPEAN_WHEEL_ORDER.length);
  return EUROPEAN_WHEEL_ORDER[index] as RouletteNumber;
}

export function numberBetKey(n: RouletteNumber): BetKey {
  return `num:${n}` as BetKey;
}

export function betAmount(bets: Bets, key: BetKey): number {
  return bets[key] ?? 0;
}

export function totalStake(bets: Bets): number {
  return Object.values(bets).reduce<number>((sum, v) => sum + (v ?? 0), 0);
}

function dozenFor(n: RouletteNumber): 1 | 2 | 3 {
  if (n >= 1 && n <= 12) return 1;
  if (n >= 13 && n <= 24) return 2;
  return 3;
}

function columnFor(n: RouletteNumber): 1 | 2 | 3 | null {
  if (n === 0) return null;
  const mod = n % 3;
  return mod === 1 ? 1 : mod === 2 ? 2 : 3;
}

/** All bet keys that win when `number` lands. */
export function winningBetKeys(number: RouletteNumber): BetKey[] {
  const keys: BetKey[] = [numberBetKey(number)];
  const color = numberColor(number);
  if (color === 'red') keys.push('red');
  else if (color === 'black') keys.push('black');

  if (number !== 0) {
    if (number % 2 === 0) keys.push('even');
    else keys.push('odd');
    if (number <= 18) keys.push('low');
    else keys.push('high');
    keys.push(`dozen:${dozenFor(number)}` as BetKey);
    const col = columnFor(number);
    if (col !== null) keys.push(`column:${col}` as BetKey);
  }
  return keys;
}

/** Payout multiplier (net winnings multiple) for a bet key. */
export function payoutMultiplier(key: BetKey): number {
  if (key.startsWith('num:')) return PAYOUT_MULTIPLIERS.straight;
  if (key.startsWith('dozen:') || key.startsWith('column:')) return PAYOUT_MULTIPLIERS.dozen;
  return PAYOUT_MULTIPLIERS.evenMoney;
}

export interface Settlement {
  payout: number;
  totalStake: number;
  winningKeys: BetKey[];
}

/**
 * Settles a round. Because stakes are collected when chips are placed,
 * `payout` is the gross amount returned to the player (stake + winnings
 * on winning bets = amount * (multiplier + 1)).
 */
export function settleRound(bets: Bets, number: RouletteNumber): Settlement {
  const winners = new Set<BetKey>(winningBetKeys(number));
  const winningKeys: BetKey[] = [];
  let payout = 0;
  let stake = 0;

  for (const [key, amount] of Object.entries(bets)) {
    if (!amount) continue;
    const betKey = key as BetKey;
    stake += amount;
    if (winners.has(betKey)) {
      winningKeys.push(betKey);
      payout += amount * (payoutMultiplier(betKey) + 1);
    }
  }
  return { payout, totalStake: stake, winningKeys };
}

export function isBankrupt(state: Pick<GameState, 'balance' | 'bets'>): boolean {
  return state.balance <= 0 && totalStake(state.bets) <= 0;
}

export function canAfford(balance: number, amount: number): boolean {
  return balance >= amount && amount > 0;
}

/** Adds a chip of `value` to `bets`, deducting it from `balance`. Null if unaffordable. */
export function applyPlaceBet(
  bets: Bets,
  balance: number,
  key: BetKey,
  value: ChipValue,
): { bets: Bets; balance: number; stackEntry: { key: BetKey; value: ChipValue } } | null {
  if (!canAfford(balance, value)) return null;
  const next = { ...bets, [key]: betAmount(bets, key) + value };
  return { bets: next, balance: balance - value, stackEntry: { key, value } };
}

/**
 * Removes up to `value` from the bet on `key` and refunds it.
 * Removes the whole bet if its amount is smaller than `value`.
 */
export function applyRemoveBet(
  bets: Bets,
  balance: number,
  key: BetKey,
  value: ChipValue,
): { bets: Bets; balance: number; removed: number } | null {
  const current = betAmount(bets, key);
  if (current <= 0) return null;
  const removed = Math.min(current, value);
  const next = { ...bets };
  const remaining = current - removed;
  if (remaining > 0) next[key] = remaining;
  else delete next[key];
  return { bets: next, balance: balance + removed, removed };
}

/** Validates that a full set of bets can be repeated with the current balance. */
export function canRepeatBets(bets: Bets, balance: number): boolean {
  return totalStake(bets) > 0 && totalStake(bets) <= balance;
}

export function initialGameState(): GameState {
  return {
    balance: STARTING_BALANCE,
    bets: {},
    betStack: [],
    phase: 'betting',
    selectedChip: 25,
    lastRoundBets: {},
    pendingNumber: null,
    lastResult: null,
    history: [],
    sessionNumbers: [],
    sessionPeak: STARTING_BALANCE,
  };
}

export { HISTORY_LIMIT, RED_NUMBERS };
