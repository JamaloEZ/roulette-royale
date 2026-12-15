import { AnimatePresence, motion } from 'framer-motion';
import type { RoundResult } from '../../types/roulette';
import { numberColor } from '../../constants/rouletteData';
import { formatCurrency } from '../../utils/format';

interface ResultBannerProps {
  result: RoundResult | null;
  onDismiss: () => void;
}

const COLOR_BADGE: Record<string, string> = {
  red: 'bg-ruby-500',
  black: 'bg-onyx-500',
  green: 'bg-emerald-700',
};

/** Big vintage announcement of the spun number and the round outcome. */
export function ResultBanner({ result, onDismiss }: ResultBannerProps) {
  return (
    <AnimatePresence>
      {result && (
        <motion.div
          key={result.number}
          initial={{ opacity: 0, scale: 0.7, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -10 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="pointer-events-none absolute inset-x-0 top-[16%] z-20 flex justify-center"
        >
          <button
            type="button"
            onClick={onDismiss}
            className="brass-frame felt-panel pointer-events-auto flex items-center gap-4 rounded-xl px-6 py-3"
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full font-display text-xl font-bold text-cream-100 ${COLOR_BADGE[numberColor(result.number)]}`}
              style={{ boxShadow: '0 4px 10px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.3)' }}
            >
              {result.number}
            </span>
            <span className="text-left">
              {result.net > 0 ? (
                <>
                  <span className="block font-display text-lg font-bold text-gold-300">
                    +{formatCurrency(result.net)}
                  </span>
                  <span className="block text-[10px] uppercase tracking-[0.25em] text-cream-300/80">
                    You win · paid {formatCurrency(result.payout)}
                  </span>
                </>
              ) : result.net === 0 ? (
                <>
                  <span className="block font-display text-lg font-bold text-cream-200">Push</span>
                  <span className="block text-[10px] uppercase tracking-[0.25em] text-cream-300/80">
                    Stake returned
                  </span>
                </>
              ) : (
                <>
                  <span className="block font-display text-lg font-bold text-ruby-400">
                    {formatCurrency(result.net)}
                  </span>
                  <span className="block text-[10px] uppercase tracking-[0.25em] text-cream-300/80">
                    Better luck next spin
                  </span>
                </>
              )}
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
