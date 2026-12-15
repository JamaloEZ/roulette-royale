import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import type { Bets, BetKey, ChipValue, GameState } from '../types/roulette';
import { gameReducer } from '../state/gameReducer';
import { useSound } from './useSound';
import { useWheelAnimation } from './useWheelAnimation';
import { createRng, initialGameState, randomRouletteNumber, settleRound } from '../utils/rouletteMath';
import { clearSave, loadSave, saveGame } from '../utils/storage';

export interface RouletteGame {
  state: GameState;
  selectedChip: ChipValue;
  totalBet: number;
  spinning: boolean;
  canSpin: boolean;
  muted: boolean;
  placeBet: (key: BetKey) => void;
  removeBet: (key: BetKey) => void;
  undo: () => void;
  clearBets: () => void;
  repeatBet: () => void;
  selectChip: (value: ChipValue) => void;
  spin: () => void;
  dismissResult: () => void;
  resetGame: () => void;
  toggleMute: () => void;
  wheelRotation: number;
  ballRotation: number;
  ballProgress: number;
}

const RESULT_DISPLAY_MS = 3200;

function totalBetOf(bets: Bets): number {
  let sum = 0;
  for (const v of Object.values(bets)) sum += v ?? 0;
  return sum;
}

/**
 * Binds the pure game reducer to the UI: chip selection, bet placement,
 * the spin lifecycle (number drawn at SPIN time, settled after the wheel
 * animation completes) and all player-facing actions.
 */
export function useRouletteGame(): RouletteGame {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => {
    const base = initialGameState();
    const saved = loadSave();
    if (!saved) return base;
    return {
      ...base,
      balance: saved.balance,
      sessionPeak: Math.max(saved.sessionPeak, saved.balance),
      sessionNumbers: saved.sessionNumbers,
      history: saved.history,
    };
  });
  const { muted, toggleMute, play } = useSound();
  const wheel = useWheelAnimation();
  const rngRef = useRef(createRng());
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const totalBet = useMemo(() => totalBetOf(state.bets), [state.bets]);

  const placeBet = useCallback(
    (key: BetKey) => {
      play('chip');
      dispatch({ type: 'PLACE_BET', key });
    },
    [play],
  );

  const removeBet = useCallback(
    (key: BetKey) => {
      play('remove');
      dispatch({ type: 'REMOVE_BET', key });
    },
    [play],
  );

  const undo = useCallback(() => {
    play('remove');
    dispatch({ type: 'UNDO_BET' });
  }, [play]);

  const clearBets = useCallback(() => {
    play('click');
    dispatch({ type: 'CLEAR_BETS' });
  }, [play]);

  const repeatBet = useCallback(() => {
    const bets: Bets = stateRef.current.lastRoundBets;
    if (Object.keys(bets).length === 0) return;
    play('chip');
    dispatch({ type: 'REPEAT_BETS', bets });
  }, [play]);

  const selectChip = useCallback(
    (value: ChipValue) => {
      play('click');
      dispatch({ type: 'SELECT_CHIP', value });
    },
    [play],
  );

  const spin = useCallback(() => {
    const current = stateRef.current;
    if (current.phase !== 'betting' || totalBetOf(current.bets) === 0) return;
    const number = randomRouletteNumber(rngRef.current);
    play('spin');
    dispatch({ type: 'START_SPIN', number });
    wheel.startSpin(number, () => {
      const settled = stateRef.current;
      const result = settleRound(settled.lastRoundBets, number);
      if (result.payout > result.totalStake) play('win');
      else play('lose');
      dispatch({ type: 'RESOLVE_ROUND' });
    });
  }, [play, wheel]);

  const dismissResult = useCallback(() => {
    dispatch({ type: 'DISMISS_RESULT' });
  }, []);

  const resetGame = useCallback(() => {
    play('click');
    wheel.cancel();
    clearSave();
    dispatch({ type: 'RESET_GAME' });
  }, [play, wheel]);

  // Persist progress between sessions (skipped mid-spin to avoid
  // saving a half-resolved round).
  useEffect(() => {
    if (state.phase === 'spinning') return;
    saveGame({
      balance: state.balance,
      sessionPeak: state.sessionPeak,
      sessionNumbers: state.sessionNumbers,
      history: state.history,
      muted,
    });
  }, [state, muted]);

  // Auto-dismiss the result banner back to betting.
  useEffect(() => {
    if (state.phase !== 'result') return;
    const timer = setTimeout(() => dispatch({ type: 'DISMISS_RESULT' }), RESULT_DISPLAY_MS);
    return () => clearTimeout(timer);
  }, [state.phase, state.lastResult]);

  return {
    state,
    selectedChip: state.selectedChip,
    totalBet,
    spinning: wheel.isSpinning || state.phase === 'spinning',
    canSpin: state.phase === 'betting' && totalBet > 0 && !wheel.isSpinning,
    muted,
    placeBet,
    removeBet,
    undo,
    clearBets,
    repeatBet,
    selectChip,
    spin,
    dismissResult,
    resetGame,
    toggleMute,
    wheelRotation: wheel.wheelRotation,
    ballRotation: wheel.ballRotation,
    ballProgress: wheel.ballProgress,
  };
}
