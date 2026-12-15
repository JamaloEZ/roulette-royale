interface ResetButtonProps {
  onReset: () => void;
}

export function ResetButton({ onReset }: ResetButtonProps) {
  return (
    <button
      type="button"
      onClick={onReset}
      className="brass-frame flex h-9 items-center gap-1.5 rounded-full bg-felt-800/80 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream-200 transition-colors hover:bg-ruby-600/80 hover:text-cream-100"
      title="Reset game to $1,000"
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <polyline points="3 4 3 9 8 9" />
      </svg>
      Reset
    </button>
  );
}
