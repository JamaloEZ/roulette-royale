import { formatCurrency } from '../../utils/format';
import { MuteButton } from '../controls/MuteButton';
import { ResetButton } from './ResetButton';

interface HeaderProps {
  balance: number;
  totalBet: number;
  muted: boolean;
  onToggleMute: () => void;
  onReset: () => void;
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex flex-col items-center leading-tight">
      <span className="text-[9px] uppercase tracking-[0.3em] text-gold-400/80">{label}</span>
      <span
        className={`font-display text-lg font-bold tabular-nums ${
          accent ? 'text-gold-300' : 'text-cream-100'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

/** Vintage marquee header: title, balance, table stake, mute + reset. */
export function Header({ balance, totalBet, muted, onToggleMute, onReset }: HeaderProps) {
  return (
    <header className="brass-frame felt-panel flex items-center justify-between gap-4 rounded-lg px-5 py-2.5">
      <div className="flex min-w-0 items-baseline gap-3">
        <h1 className="gold-text truncate font-display text-xl font-bold tracking-[0.12em] sm:text-2xl">
          ROULETTE ROYALE
        </h1>
        <span className="hidden text-[10px] uppercase tracking-[0.35em] text-gold-400/70 md:inline">
          European · Single Zero
        </span>
      </div>

      <div className="flex items-center gap-6">
        <Stat label="Balance" value={formatCurrency(balance)} accent />
        <Stat label="On the table" value={formatCurrency(totalBet)} />
      </div>

      <div className="flex items-center gap-2">
        <MuteButton muted={muted} onToggle={onToggleMute} />
        <ResetButton onReset={onReset} />
      </div>
    </header>
  );
}

