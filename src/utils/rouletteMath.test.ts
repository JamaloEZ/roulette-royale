import { describe, expect, it } from 'vitest';
import {
  applyPlaceBet,
  applyRemoveBet,
  betAmount,
  canRepeatBets,
  createRng,
  initialGameState,
  isBankrupt,
  numberBetKey,
  payoutMultiplier,
  randomRouletteNumber,
  settleRound,
  totalStake,
  winningBetKeys,
} from './rouletteMath';
import { gameReducer } from '../state/gameReducer';
import { EUROPEAN_WHEEL_ORDER, numberColor, PAYOUT_MULTIPLIERS } from '../constants/rouletteData';
import type { Bets } from '../types/roulette';

describe('wheel data', () => {
  it('has 37 unique pockets in European order', () => {
    expect(EUROPEAN_WHEEL_ORDER).toHaveLength(37);
    expect(new Set(EUROPEAN_WHEEL_ORDER).size).toBe(37);
    expect(EUROPEAN_WHEEL_ORDER[0]).toBe(0);
  });

  it('colors zero green and splits the rest 18/18', () => {
    expect(numberColor(0)).toBe('green');
    const reds = EUROPEAN_WHEEL_ORDER.filter((n) => numberColor(n) === 'red');
    const blacks = EUROPEAN_WHEEL_ORDER.filter((n) => numberColor(n) === 'black');
    expect(reds).toHaveLength(18);
    expect(blacks).toHaveLength(18);
  });
});

describe('randomRouletteNumber', () => {
  it('always returns a wheel number', () => {
    const rng = createRng();
    for (let i = 0; i < 200; i++) {
      expect(EUROPEAN_WHEEL_ORDER).toContain(randomRouletteNumber(rng));
    }
  });

  it('is deterministic with an injected rng', () => {
    const seq = [0, 0.5, 0.999];
    let i = 0;
    const fixed = () => seq[i++ % seq.length];
    expect(randomRouletteNumber(fixed)).toBe(0);
    expect(randomRouletteNumber(fixed)).toBe(10);
    expect(randomRouletteNumber(fixed)).toBe(26);
  });
});

describe('winningBetKeys', () => {
  it('straight number 17 wins num, odd, low, black, dozen:2, column:2', () => {
    const keys = winningBetKeys(17);
    expect(keys).toEqual(
      expect.arrayContaining(['num:17', 'black', 'odd', 'low', 'dozen:2', 'column:2']),
    );
    expect(keys).toHaveLength(6);
  });

  it('zero only wins its straight bet', () => {
    expect(winningBetKeys(0)).toEqual(['num:0']);
  });

  it('black even low number 2 wins black/even/low/dozen:1/column:2', () => {
    const keys = winningBetKeys(2);
    expect(keys).toEqual(expect.arrayContaining(['num:2', 'black', 'even', 'low', 'dozen:1', 'column:2']));
    expect(keys).toHaveLength(6);
  });
});

describe('settleRound', () => {
  it('pays straight bets at 35:1 plus stake', () => {
    const bets: Bets = { 'num:8': 10 };
    const s = settleRound(bets, 8);
    expect(s.payout).toBe(10 * (PAYOUT_MULTIPLIERS.straight + 1));
    expect(s.totalStake).toBe(10);
    expect(s.winningKeys).toEqual(['num:8']);
  });

  it('pays a straight bet on zero at 35:1 plus stake', () => {
    const bets: Bets = { 'num:0': 25 };
    const s = settleRound(bets, 0);
    expect(s.payout).toBe(25 * (PAYOUT_MULTIPLIERS.straight + 1));
    expect(s.totalStake).toBe(25);
    expect(s.winningKeys).toEqual(['num:0']);
  });

  it('returns zero payout when nothing wins', () => {
    const bets: Bets = { red: 25, 'num:7': 5 };
    const s = settleRound(bets, 8); // 8 is black
    expect(s.payout).toBe(0);
    expect(s.totalStake).toBe(30);
    expect(s.winningKeys).toEqual([]);
  });

  it('settles mixed winning and losing bets', () => {
    const bets: Bets = { red: 20, black: 20, 'num:26': 10 }; // 26 is black, even, high, dozen:3, column:2
    const s = settleRound(bets, 26);
    // black wins: 20*(1+1)=40 ; num:26 wins: 10*36=360 ; red loses
    expect(s.payout).toBe(400);
    expect(s.totalStake).toBe(50);
    expect(s.winningKeys).toEqual(['black', 'num:26']);
  });
});

describe('chip placement helpers', () => {
  it('places and refunds chips', () => {
    let r = applyPlaceBet({}, 1000, 'red', 25);
    expect(r).not.toBeNull();
    expect(r!.balance).toBe(975);
    expect(betAmount(r!.bets, 'red')).toBe(25);

    const removed = applyRemoveBet(r!.bets, r!.balance, 'red', 25);
    expect(removed!.balance).toBe(1000);
    expect(betAmount(removed!.bets, 'red')).toBe(0);
  });

  it('refuses unaffordable bets', () => {
    expect(applyPlaceBet({}, 10, 'red', 25)).toBeNull();
  });

  it('partial removal refunds only what was removed', () => {
    const placed = applyPlaceBet({}, 1000, 'red', 25)!;
    const twice = applyPlaceBet(placed.bets, placed.balance, 'red', 25)!;
    expect(betAmount(twice.bets, 'red')).toBe(50);
    const partial = applyRemoveBet(twice.bets, twice.balance, 'red', 25)!;
    expect(partial.balance).toBe(975);
    expect(betAmount(partial.bets, 'red')).toBe(25);
  });
});

describe('gameReducer', () => {
  it('starts with $1000 and betting phase', () => {
    const s = initialGameState();
    expect(s.balance).toBe(1000);
    expect(s.phase).toBe('betting');
    expect(s.selectedChip).toBe(25);
  });

  it('deducts stake on placement and refunds on clear', () => {
    let s = gameReducer(initialGameState(), { type: 'PLACE_BET', key: 'red' });
    s = gameReducer(s, { type: 'PLACE_BET', key: 'num:17' });
    expect(s.balance).toBe(950);
    s = gameReducer(s, { type: 'CLEAR_BETS' });
    expect(s.balance).toBe(1000);
    expect(s.bets).toEqual({});
  });

  it('undo removes the last placed chip', () => {
    let s = gameReducer(initialGameState(), { type: 'PLACE_BET', key: 'red' });
    s = gameReducer(s, { type: 'PLACE_BET', key: 'black' });
    expect(s.balance).toBe(950);
    s = gameReducer(s, { type: 'UNDO_BET' });
    expect(s.balance).toBe(975);
    expect(s.bets.black).toBeUndefined();
    expect(s.bets.red).toBe(25);
  });

  it('full round: spin deducts nothing extra, resolve pays winnings', () => {
    let s = gameReducer(initialGameState(), { type: 'PLACE_BET', key: 'red' });
    s = gameReducer(s, { type: 'START_SPIN', number: 1 }); // 1 is red
    expect(s.phase).toBe('spinning');
    expect(s.balance).toBe(975); // stake already taken at placement
    s = gameReducer(s, { type: 'RESOLVE_ROUND' });
    expect(s.phase).toBe('result');
    expect(s.balance).toBe(975 + 50); // 25 * (1+1)
    expect(s.lastResult?.number).toBe(1);
    expect(s.history).toEqual([1]);
    s = gameReducer(s, { type: 'DISMISS_RESULT' });
    expect(s.phase).toBe('betting');
  });

  it('cannot spin without bets', () => {
    const s = gameReducer(initialGameState(), { type: 'START_SPIN', number: 5 });
    expect(s.phase).toBe('betting');
  });

  it('repeat bets restores last round stakes', () => {
    let s = gameReducer(initialGameState(), { type: 'PLACE_BET', key: 'red' });
    s = gameReducer(s, { type: 'START_SPIN', number: 2 });
    s = gameReducer(s, { type: 'RESOLVE_ROUND' });
    s = gameReducer(s, { type: 'DISMISS_RESULT' });
    s = gameReducer(s, { type: 'REPEAT_BETS', bets: { red: 25 } });
    expect(s.bets.red).toBe(25);
    expect(s.balance).toBe(950);
  });

  it('detects bankruptcy', () => {
    const s = { balance: 0, bets: {} };
    expect(isBankrupt(s)).toBe(true);
    expect(isBankrupt({ balance: 0, bets: { red: 5 } })).toBe(false);
    expect(isBankrupt({ balance: 5, bets: {} })).toBe(false);
  });
});

describe('misc', () => {
  it('bet keys and labels round-trip', () => {
    expect(numberBetKey(0)).toBe('num:0');
    expect(payoutMultiplier('num:0')).toBe(35);
    expect(payoutMultiplier('red')).toBe(1);
    expect(payoutMultiplier('dozen:2')).toBe(2);
    expect(payoutMultiplier('column:3')).toBe(2);
    expect(totalStake({ red: 10, 'num:5': 5 })).toBe(15);
    expect(canRepeatBets({ red: 10 }, 10)).toBe(true);
    expect(canRepeatBets({ red: 10 }, 9)).toBe(false);
  });
});
