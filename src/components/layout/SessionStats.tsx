import { useMemo } from 'react';
import type { ReactNode } from 'react';
import type { RouletteNumber } from '../../types/roulette';
import { numberColor } from '../../constants/rouletteData';
import { formatCurrency } from '../../utils/format';

interface SessionStatsProps {
  sessionPeak: number;
  sessionNumbers: RouletteNumber[];
}

const BADGE_STYLE: Record<string, string> = {
  red: 'bg-ruby-500',
  black: 'bg-onyx-500',
  green: 'bg-emerald-700',
};

function StatRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-gold-500/15 py-1.5 last:border-0">
      <span className="text-[9px] uppercase tracking-[0.28em] text-gold-400/80">{label}</span>
      <span className="font-display text-sm font-semibold text-cream-100 tabular-nums">
        {children}
      </span>
    </div>
  );
}

/** Compact session ledger: peak balance, spin count and hottest numbers. */
export function SessionStats({ sessionPeak, sessionNumbers }: SessionStatsProps) {
  const hotNumbers = useMemo(() => {
    const counts = new Map<RouletteNumber, number>();
    for (const n of sessionNumbers) counts.set(n, (counts.get(n) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .slice(0, 3);
  }, [sessionNumbers]);

  return (
    <div className="brass-frame felt-panel shrink-0 rounded-lg px-3 py-2">
      <p className="mb-1 text-center text-[9px] uppercase tracking-[0.4em] text-gold-400/80">
        Session
      </p>
      <StatRow label="Peak Balance">{formatCurrency(sessionPeak)}</StatRow>
      <StatRow label="Total Spins">{sessionNumbers.length}</StatRow>
      <StatRow label="Hot Numbers">
        {hotNumbers.length === 0 ? (
          <span className="text-cream-300/50">—</span>
        ) : (
          <span className="flex items-center gap-1.5">
            {hotNumbers.map(([n, count]) => (
              <span key={n} className="flex items-center gap-1">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-cream-100 ${BADGE_STYLE[numberColor(n)]}`}
                  style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.25)' }}
                >
                  {n}
                </span>
                <span className="text-[9px] text-gold-400/80">×{count}</span>
              </span>
            ))}
          </span>
        )}
      </StatRow>
    </div>
  );
}
