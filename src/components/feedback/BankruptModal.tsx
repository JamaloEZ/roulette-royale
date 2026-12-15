import { AnimatePresence, motion } from 'framer-motion';
import { formatCurrency } from '../../utils/format';

interface BankruptModalProps {
  open: boolean;
  sessionPeak: number;
  onReset: () => void;
}

/** GAME OVER overlay shown when the balance hits zero with no bets left. */
export function BankruptModal({ open, sessionPeak, onReset }: BankruptModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.8, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            className="brass-frame felt-panel mx-4 w-full max-w-sm rounded-2xl p-8 text-center"
          >
            <p className="text-[10px] uppercase tracking-[0.4em] text-ruby-400">Game over</p>
            <h2 className="gold-text mt-1 font-display text-4xl font-bold tracking-wide">
              BANKRUPT
            </h2>
            <p className="mt-3 text-sm text-cream-200/90">
              The house always wins… this time.
            </p>
            <div className="brass-frame mt-5 rounded-lg bg-black/30 px-4 py-3">
              <p className="text-[9px] uppercase tracking-[0.3em] text-gold-400/80">
                Session best balance
              </p>
              <p className="font-display text-2xl font-bold text-gold-300 tabular-nums">
                {formatCurrency(sessionPeak)}
              </p>
            </div>
            <motion.button
              type="button"
              onClick={onReset}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="mt-6 w-full rounded-md border border-gold-400/70 bg-gradient-to-b from-gold-400 via-gold-500 to-gold-700 px-6 py-3 font-vintage text-sm font-bold uppercase tracking-[0.2em] text-felt-950 shadow-[0_6px_18px_rgba(212,175,55,0.35)] hover:brightness-110"
            >
              New Game · $1,000
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
