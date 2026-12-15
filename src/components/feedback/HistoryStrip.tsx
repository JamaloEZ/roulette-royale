import { AnimatePresence, motion } from 'framer-motion';
import type { RouletteNumber } from '../../types/roulette';
import { numberColor } from '../../constants/rouletteData';

interface HistoryStripProps {
  history: RouletteNumber[];
}

const CHIP_STYLE: Record<string, string> = {
  red: 'bg-ruby-500 text-cream-100',
  black: 'bg-onyx-500 text-cream-100',
  green: 'bg-emerald-700 text-cream-100',
};

/** Marquee strip of the last 10 spun numbers, newest first. */
export function HistoryStrip({ history }: HistoryStripProps) {
  const recent = [...history].reverse().slice(0, 10);
  return (
    <div className="brass-frame felt-panel flex items-center gap-2 overflow-hidden rounded-md px-3 py-1.5">
      <span className="shrink-0 text-[9px] uppercase tracking-[0.3em] text-gold-400/80">
        Recent
      </span>
      <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
        <AnimatePresence initial={false}>
          {recent.length === 0 && (
            <span className="text-[10px] italic text-cream-300/50">no spins yet</span>
          )}
          {recent.map((n, i) => (
            <motion.span
              key={`${n}-${history.length - i}`}
              layout
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${CHIP_STYLE[numberColor(n)]}`}
              style={{ boxShadow: '0 2px 5px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.25)' }}
              title={`Spin ${history.length - i}`}
            >
              {n}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
