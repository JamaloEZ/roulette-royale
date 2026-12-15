import { CHIP_COLORS } from '../../constants/rouletteData';
import type { ChipValue } from '../../types/roulette';
import { formatCurrency } from '../../utils/format';

interface ChipStackProps {
  amount: number;
  compact?: boolean;
}

/**
 * Visual stack of casino chips representing the total wagered on a spot.
 * Shows up to three mini chips plus the aggregated amount.
 */
export function ChipStack({ amount, compact = false }: ChipStackProps) {
  if (amount <= 0) return null;

  // Approximate the chip denominations that make up the stack.
  const denominations: ChipValue[] = [500, 100, 25, 5];
  const chips: ChipValue[] = [];
  let remaining = amount;
  for (const d of denominations) {
    while (remaining >= d && chips.length < 3) {
      chips.push(d);
      remaining -= d;
    }
  }
  while (chips.length < Math.min(3, Math.max(1, Math.ceil(amount / 100)))) {
    chips.push(5);
  }

  const size = compact ? 'h-4 w-4 text-[7px]' : 'h-5 w-5 text-[8px]';

  return (
    <span className="pointer-events-none relative flex items-end" aria-label={`Bet ${formatCurrency(amount)}`}>
      {chips.slice(0, 3).map((value, i) => {
        const c = CHIP_COLORS[value];
        return (
          <span
            key={i}
            className={`chip-shadow -ml-1 flex items-center justify-center rounded-full border font-bold text-white first:ml-0 ${size}`}
            style={{
              background: `radial-gradient(circle at 35% 30%, ${c.base}, ${c.edge})`,
              borderColor: c.edge,
              transform: `translateY(${-i * 2}px)`,
            }}
          >
            {value}
          </span>
        );
      })}
      <span
        className={`ml-1 rounded-sm bg-black/70 px-1 font-vintage font-semibold text-gold-300 ${
          compact ? 'text-[9px] leading-3' : 'text-[10px] leading-4'
        }`}
      >
        {formatCurrency(amount)}
      </span>
    </span>
  );
}
