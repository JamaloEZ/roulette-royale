import { motion } from 'framer-motion';
import { CHIP_COLORS, CHIP_VALUES } from '../../constants/rouletteData';
import type { ChipValue } from '../../types/roulette';
import { formatChipValue } from '../../utils/format';

interface ChipSelectorProps {
  selected: ChipValue;
  disabled: boolean;
  onSelect: (value: ChipValue) => void;
}

/** Retro casino chip picker — denominations 5 / 25 / 100 / 500. */
export function ChipSelector({ selected, disabled, onSelect }: ChipSelectorProps) {
  return (
    <div className="flex items-end justify-center gap-4">
      {CHIP_VALUES.map((value) => {
        const colors = CHIP_COLORS[value];
        const isSelected = value === selected;
        const size = value >= 100 ? 'h-14 w-14' : value === 25 ? 'h-12 w-12' : 'h-11 w-11';
        return (
          <motion.button
            key={value}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(value)}
            whileHover={disabled ? undefined : { y: -6 }}
            whileTap={disabled ? undefined : { scale: 0.9 }}
            className={`relative flex ${size} items-center justify-center rounded-full font-display text-sm font-bold ${
              disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
            }`}
            style={{
              background: `radial-gradient(circle at 35% 30%, ${colors.base}, ${colors.edge})`,
              boxShadow: isSelected
                ? `0 0 0 3px #f0d789, 0 0 18px rgba(230,194,90,0.7), 0 6px 14px rgba(0,0,0,0.55)`
                : '0 4px 10px rgba(0,0,0,0.55), inset 0 2px 3px rgba(255,255,255,0.3)',
            }}
            aria-label={`Select chip ${formatChipValue(value)}`}
            aria-pressed={isSelected}
          >
            {/* Edge spots, like a real casino chip */}
            <span
              className="absolute inset-1.5 rounded-full border-2 border-dashed opacity-80"
              style={{ borderColor: 'rgba(255,255,255,0.35)' }}
            />
            <span className="relative text-cream-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
              {value}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
