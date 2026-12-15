import { numberColor } from '../../constants/rouletteData';
import type { RouletteNumber } from '../../types/roulette';
import { ChipStack } from './ChipStack';

interface NumberCellProps {
  number: RouletteNumber;
  amount: number;
  highlight?: 'win' | 'lose' | null;
  disabled: boolean;
  onPlace: (key: `num:${number}`) => void;
  onRemove: (key: `num:${number}`) => void;
}

const colorClasses: Record<string, string> = {
  red: 'bg-ruby-500/90 text-cream-100',
  black: 'bg-onyx-500/90 text-cream-100',
  green: 'bg-emerald-700/95 text-cream-100',
};

export function NumberCell({ number, amount, highlight, disabled, onPlace, onRemove }: NumberCellProps) {
  const key = `num:${number}` as const;
  const color = numberColor(number);

  const highlightRing =
    highlight === 'win'
      ? 'ring-2 ring-gold-300 shadow-[0_0_18px_rgba(230,194,90,0.8)]'
      : highlight === 'lose'
        ? 'opacity-40 saturate-50'
        : '';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPlace(key)}
      onContextMenu={(e) => {
        e.preventDefault();
        onRemove(key);
      }}
      className={`relative flex h-full min-h-9 w-full items-center justify-center font-vintage text-sm font-semibold tracking-wide transition-all duration-150 ${colorClasses[color]} ${highlightRing} ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:brightness-125 active:scale-95'
      }`}
      aria-label={`Bet on number ${number}`}
    >
      <span className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">{number}</span>
      {amount > 0 && (
        <span className="absolute inset-x-0 bottom-0.5 flex justify-center">
          <ChipStack amount={amount} compact />
        </span>
      )}
    </button>
  );
}
