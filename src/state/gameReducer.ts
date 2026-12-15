import { HISTORY_LIMIT } from '../constants/rouletteData';
import type {
  BetKey,
  Bets,
  ChipValue,
  GameAction,
  GameState,
} from '../types/roulette';
import {
  applyPlaceBet,
  applyRemoveBet,
  canRepeatBets,
  initialGameState,
  settleRound,
  totalStake,
} from '../utils/rouletteMath';

const CHIP_DENOMINATIONS = [500, 100, 25, 5] as const;

/** Decomposes an aggregate bet amount into chip-sized stack entries (largest first). */
function betsToStack(bets: Bets): Array<{ key: BetKey; value: ChipValue }> {
  const stack: Array<{ key: BetKey; value: ChipValue }> = [];
  for (const [key, amount] of Object.entries(bets)) {
    let remaining = amount ?? 0;
    for (const value of CHIP_DENOMINATIONS) {
      while (remaining >= value) {
        stack.push({ key: key as BetKey, value });
        remaining -= value;
      }
    }
  }
  return stack;
}

/**
 * Removes up to `amount` worth of the most recently placed chips for `key`
 * from the LIFO stack, so UNDO stays consistent after manual chip removal.
 */
function removeStackEntries(
  stack: GameState['betStack'],
  key: BetKey,
  amount: number,
): GameState['betStack'] {
  const next = [...stack];
  let remaining = amount;
  for (let i = next.length - 1; i >= 0 && remaining > 0; i--) {
    const entry = next[i];
    if (entry.key !== key) continue;
    if (entry.value <= remaining) {
      remaining -= entry.value;
      next.splice(i, 1);
    } else {
      next[i] = { key: entry.key, value: (entry.value - remaining) as ChipValue };
      remaining = 0;
    }
  }
  return next;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SELECT_CHIP':
      if (state.phase === 'spinning') return state;
      return { ...state, selectedChip: action.value };

    case 'PLACE_BET': {
      if (state.phase === 'spinning') return state;
      const result = applyPlaceBet(state.bets, state.balance, action.key, state.selectedChip);
      if (!result) return state;
      return {
        ...state,
        bets: result.bets,
        balance: result.balance,
        betStack: [...state.betStack, result.stackEntry],
        sessionPeak: Math.max(state.sessionPeak, result.balance),
      };
    }

    case 'REMOVE_BET': {
      if (state.phase === 'spinning') return state;
      const result = applyRemoveBet(state.bets, state.balance, action.key, state.selectedChip);
      if (!result) return state;
      return {
        ...state,
        bets: result.bets,
        balance: result.balance,
        betStack: removeStackEntries(state.betStack, action.key, result.removed),
        sessionPeak: Math.max(state.sessionPeak, result.balance),
      };
    }

    case 'UNDO_BET': {
      if (state.phase === 'spinning' || state.betStack.length === 0) return state;
      const entry = state.betStack[state.betStack.length - 1];
      const result = applyRemoveBet(state.bets, state.balance, entry.key, entry.value);
      if (!result) return state;
      return {
        ...state,
        bets: result.bets,
        balance: result.balance,
        betStack: state.betStack.slice(0, -1),
        sessionPeak: Math.max(state.sessionPeak, result.balance),
      };
    }

    case 'CLEAR_BETS': {
      if (state.phase === 'spinning') return state;
      const refund = totalStake(state.bets);
      if (refund === 0) return state;
      const balance = state.balance + refund;
      return {
        ...state,
        bets: {},
        betStack: [],
        balance,
        sessionPeak: Math.max(state.sessionPeak, balance),
      };
    }

    case 'REPEAT_BETS': {
      if (state.phase === 'spinning' || !canRepeatBets(action.bets, state.balance)) {
        return state;
      }
      const stake = totalStake(action.bets);
      const balance = state.balance - stake;
      return {
        ...state,
        bets: { ...action.bets },
        balance,
        betStack: [...state.betStack, ...betsToStack(action.bets)],
        sessionPeak: Math.max(state.sessionPeak, state.balance),
      };
    }

    case 'START_SPIN': {
      if (state.phase !== 'betting' || totalStake(state.bets) === 0) return state;
      return {
        ...state,
        phase: 'spinning',
        pendingNumber: action.number,
        lastRoundBets: { ...state.bets },
        bets: {},
        betStack: [],
        lastResult: null,
      };
    }

    case 'RESOLVE_ROUND': {
      if (state.phase !== 'spinning' || state.pendingNumber === null) return state;
      const settlement = settleRound(state.lastRoundBets, state.pendingNumber);
      const balance = state.balance + settlement.payout;
      return {
        ...state,
        phase: 'result',
        balance,
        pendingNumber: null,
        lastResult: {
          number: state.pendingNumber,
          payout: settlement.payout,
          totalStake: settlement.totalStake,
          net: settlement.payout - settlement.totalStake,
          winningKeys: settlement.winningKeys,
        },
        history: [...state.history, state.pendingNumber].slice(-HISTORY_LIMIT),
        sessionNumbers: [...state.sessionNumbers, state.pendingNumber],
        sessionPeak: Math.max(state.sessionPeak, balance),
      };
    }

    case 'DISMISS_RESULT':
      if (state.phase !== 'result') return state;
      return { ...state, phase: 'betting', lastResult: null };

    case 'RESET_GAME':
      return initialGameState();

    default:
      return state;
  }
}
