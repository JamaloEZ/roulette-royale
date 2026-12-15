import type { BetKey } from '../../types/roulette';
import { ChipStack } from './ChipStack';

interface OutsideBetCellProps {
  betKey: BetKey;
  label: string;
  sublabel?: string;
  /** Classic casino diamond mark shown before the label. */
  mark?: 'red' | 'black';
  amount: number;
  highlight?: 'win' | 'lose' | null;
  disabled: boolean;
  onPlace: (key: BetKey) => void;
  onRemove: (key: BetKey) => void;
}

export function OutsideBetCell({
  betKey,
  label,
  sublabel,
  mark,
  amount,
  highlight,
  disabled,
  onPlace,
  onRemove,
}: OutsideBetCellProps) {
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
      onClick={() => onPlace(betKey)}
      onContextMenu={(e) => {
        e.preventDefault();
        onRemove(betKey);
      }}
      className={`felt-panel brass-frame relative flex h-11 w-full flex-col items-center justify-center gap-0.5 px-1 transition-all duration-150 ${highlightRing} ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-felt-600/60 active:scale-[0.98]'
      }`}
      aria-label={`Bet on ${label}`}
    >
      <span className="flex items-center gap-1.5 font-vintage text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-200">
        {mark && (
          <span
            className={`h-2.5 w-2.5 rotate-45 ${
              mark === 'red'
                ? 'bg-ruby-500 shadow-[0_0_4px_rgba(229,72,77,0.7)]'
                : 'border border-gold-400/90 bg-onyx-600 shadow-[0_0_4px_rgba(212,175,55,0.4)]'
            }`}
            aria-hidden="true"
          />
        )}
        {label}
      </span>
      {sublabel && (
        <span className="text-[9px] uppercase tracking-widest text-gold-400/80">{sublabel}</span>
      )}
      {amount > 0 && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2">
          <ChipStack amount={amount} compact />
        </span>
      )}
    </button>
  );
}
