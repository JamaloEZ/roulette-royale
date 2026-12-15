import { motion } from 'framer-motion';

interface ActionBarProps {
  canSpin: boolean;
  canUndo: boolean;
  canClear: boolean;
  canRepeat: boolean;
  spinning: boolean;
  onSpin: () => void;
  onUndo: () => void;
  onClear: () => void;
  onRepeat: () => void;
}

const btnBase =
  'rounded-md border px-4 py-2 font-vintage text-xs font-semibold uppercase tracking-[0.18em] transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-40';

export function ActionBar({
  canSpin,
  canUndo,
  canClear,
  canRepeat,
  spinning,
  onSpin,
  onUndo,
  onClear,
  onRepeat,
}: ActionBarProps) {
  return (
    <div className="flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo || spinning}
        className={`${btnBase} brass-frame bg-felt-800/80 text-cream-200 hover:bg-felt-700`}
      >
        Undo
      </button>
      <button
        type="button"
        onClick={onClear}
        disabled={!canClear || spinning}
        className={`${btnBase} brass-frame bg-felt-800/80 text-cream-200 hover:bg-felt-700`}
      >
        Clear
      </button>
      <button
        type="button"
        onClick={onRepeat}
        disabled={!canRepeat || spinning}
        className={`${btnBase} brass-frame bg-felt-800/80 text-cream-200 hover:bg-felt-700`}
      >
        Repeat Bet
      </button>
      <motion.button
        type="button"
        onClick={onSpin}
        disabled={!canSpin}
        whileHover={canSpin ? { scale: 1.04 } : undefined}
        whileTap={canSpin ? { scale: 0.96 } : undefined}
        className={`${btnBase} border-gold-400/70 bg-gradient-to-b from-gold-400 via-gold-500 to-gold-700 px-8 py-2.5 text-sm text-felt-950 shadow-[0_6px_18px_rgba(212,175,55,0.35),inset_0_1px_0_rgba(255,255,255,0.5)] hover:brightness-110`}
      >
        {spinning ? 'Spinning…' : 'Spin'}
      </motion.button>
    </div>
  );
}
