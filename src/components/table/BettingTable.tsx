import type { BetKey, Bets, RouletteNumber, RoundResult } from '../../types/roulette';
import { COLUMN_BET_KEYS, DOZEN_BET_KEYS, EVEN_MONEY_BET_KEYS } from '../../constants/rouletteData';
import { NumberCell } from './NumberCell';
import { ChipStack } from './ChipStack';
import { OutsideBetCell } from './OutsideBetCell';

/** Printed rows of the European layout, top to bottom. */
const NUMBER_ROWS: number[][] = [
  [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36],
  [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],
  [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34],
];

const DOZEN_LABELS: Record<string, string> = {
  'dozen:1': '1st 12',
  'dozen:2': '2nd 12',
  'dozen:3': '3rd 12',
};

const EVEN_MONEY_LABELS: Record<string, string> = {
  low: '1–18',
  even: 'Even',
  red: 'Red',
  black: 'Black',
  odd: 'Odd',
  high: '19–36',
};

interface BettingTableProps {
  bets: Bets;
  lastRoundBets: Bets;
  result: RoundResult | null;
  disabled: boolean;
  onPlace: (key: BetKey) => void;
  onRemove: (key: BetKey) => void;
}

function highlightFor(
  key: BetKey,
  lastRoundBets: Bets,
  result: RoundResult | null,
): 'win' | 'lose' | null {
  if (!result) return null;
  const hadBet = (lastRoundBets[key] ?? 0) > 0;
  if (!hadBet) return null;
  return result.winningKeys.includes(key) ? 'win' : 'lose';
}

export function BettingTable({
  bets,
  lastRoundBets,
  result,
  disabled,
  onPlace,
  onRemove,
}: BettingTableProps) {
  const zeroHighlight = highlightFor('num:0', lastRoundBets, result);

  return (
    <div className="brass-frame grid w-full grid-cols-[3rem_repeat(12,minmax(0,1fr))_3.5rem] gap-px overflow-hidden rounded-md bg-gradient-to-br from-brass-400/80 via-brass-600/80 to-brass-700/80 p-px shadow-[inset_0_2px_12px_rgba(0,0,0,0.5)]">
      {/* Zero — spans the whole table height */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => onPlace('num:0')}
        onContextMenu={(e) => {
          e.preventDefault();
          onRemove('num:0');
        }}
        className={`relative row-span-5 flex items-center justify-center bg-emerald-700 font-display text-2xl font-bold text-cream-100 ${
          zeroHighlight === 'win'
            ? 'ring-2 ring-gold-300 shadow-[0_0_18px_rgba(230,194,90,0.8)]'
            : zeroHighlight === 'lose'
              ? 'opacity-40 saturate-50'
              : ''
        } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:brightness-125 active:scale-95'}`}
        aria-label="Bet on number 0"
      >
        0
        {(bets['num:0'] ?? 0) > 0 && (
          <span className="absolute bottom-1 flex justify-center">
            <ChipStack amount={bets['num:0'] ?? 0} compact />
          </span>
        )}
      </button>

      {/* Number grid + column (2:1) cells */}
      {NUMBER_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="contents">
          {row.map((n) => {
            const key = `num:${n}` as BetKey;
            return (
              <NumberCell
                key={n}
                number={n as RouletteNumber}
                amount={bets[key] ?? 0}
                highlight={highlightFor(key, lastRoundBets, result)}
                disabled={disabled}
                onPlace={onPlace}
                onRemove={onRemove}
              />
            );
          })}
          <OutsideBetCell
            betKey={COLUMN_BET_KEYS[rowIndex]}
            label="2:1"
            sublabel="column"
            amount={bets[COLUMN_BET_KEYS[rowIndex]] ?? 0}
            highlight={highlightFor(COLUMN_BET_KEYS[rowIndex], lastRoundBets, result)}
            disabled={disabled}
            onPlace={onPlace}
            onRemove={onRemove}
          />
        </div>
      ))}

      {/* Dozens row */}
      {DOZEN_BET_KEYS.map((key) => (
        <div key={key} className="col-span-4">
          <OutsideBetCell
            betKey={key}
            label={DOZEN_LABELS[key]}
            amount={bets[key] ?? 0}
            highlight={highlightFor(key, lastRoundBets, result)}
            disabled={disabled}
            onPlace={onPlace}
            onRemove={onRemove}
          />
        </div>
      ))}

      {/* Even-money row */}
      {EVEN_MONEY_BET_KEYS.map((key) => (
        <div key={key} className="col-span-2">
          <OutsideBetCell
            betKey={key}
            label={EVEN_MONEY_LABELS[key]}
            mark={key === 'red' ? 'red' : key === 'black' ? 'black' : undefined}
            amount={bets[key] ?? 0}
            highlight={highlightFor(key, lastRoundBets, result)}
            disabled={disabled}
            onPlace={onPlace}
            onRemove={onRemove}
          />
        </div>
      ))}

      {/* Decorative brass plaque filling the bottom-right corner */}
      <div className="col-start-14 row-start-4 row-span-2 flex items-center justify-center border border-gold-500/40 bg-gradient-to-b from-brass-500/30 to-brass-700/30">
        <span className="font-display text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-300/80 [writing-mode:vertical-rl]">
          Roulette Royale
        </span>
      </div>
    </div>
  );
}
