import { useRouletteGame } from '../../hooks/useRouletteGame';
import { isBankrupt, totalStake } from '../../utils/rouletteMath';
import { Header } from './Header';
import { RouletteWheel } from '../wheel/RouletteWheel';
import { BettingTable } from '../table/BettingTable';
import { ChipSelector } from '../controls/ChipSelector';
import { ActionBar } from '../controls/ActionBar';
import { HistoryStrip } from '../feedback/HistoryStrip';
import { SessionStats } from './SessionStats';
import { ResultBanner } from '../feedback/ResultBanner';
import { BankruptModal } from '../feedback/BankruptModal';
import { formatCurrency } from '../../utils/format';

/**
 * Single-screen casino layout: header marquee on top, wheel + history on
 * the left, full European betting table on the right, controls underneath.
 */
export function GameLayout() {
  const game = useRouletteGame();
  const { state } = game;
  const bankrupt = isBankrupt(state) && state.phase !== 'spinning';

  return (
    <div className="flex h-full flex-col gap-2 p-2 sm:p-3">
      <Header
        balance={state.balance}
        totalBet={game.totalBet}
        muted={game.muted}
        onToggleMute={game.toggleMute}
        onReset={game.resetGame}
      />

      <div className="flex min-h-0 flex-1 gap-3">
        {/* Left column: wheel + history */}
        <div className="flex w-[300px] shrink-0 flex-col gap-2 sm:w-[360px] lg:w-[400px]">
          <div className="felt-panel brass-frame relative min-h-0 flex-1 rounded-xl p-2">
            <ResultBanner result={state.phase === 'result' ? state.lastResult : null} onDismiss={game.dismissResult} />
            <RouletteWheel
              wheelRotation={game.wheelRotation}
              ballRotation={game.ballRotation}
              ballProgress={game.ballProgress}
              isSpinning={game.spinning}
              highlightNumber={state.phase === 'result' ? state.lastResult?.number ?? null : null}
            />
          </div>
          <HistoryStrip history={state.history} />
          <SessionStats sessionPeak={state.sessionPeak} sessionNumbers={state.sessionNumbers} />
        </div>

        {/* Right column: betting table + controls */}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="min-h-0 flex-1 overflow-auto rounded-xl p-1">
            <BettingTable
              bets={state.bets}
              lastRoundBets={state.lastRoundBets}
              result={state.phase === 'result' ? state.lastResult : null}
              disabled={game.spinning}
              onPlace={game.placeBet}
              onRemove={game.removeBet}
            />
          </div>

          <div className="brass-frame felt-panel flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2.5">
            <div className="flex items-center gap-3">
              <span className="text-[9px] uppercase tracking-[0.3em] text-gold-400/80">Chip</span>
              <ChipSelector
                selected={game.selectedChip}
                disabled={game.spinning}
                onSelect={game.selectChip}
              />
            </div>
            <ActionBar
              canSpin={game.canSpin}
              canUndo={state.betStack.length > 0 && !game.spinning}
              canClear={game.totalBet > 0 && !game.spinning}
              canRepeat={Object.keys(state.lastRoundBets).length > 0 && !game.spinning}
              spinning={game.spinning}
              onSpin={game.spin}
              onUndo={game.undo}
              onClear={game.clearBets}
              onRepeat={game.repeatBet}
            />
            <div className="text-right">
              <span className="block text-[9px] uppercase tracking-[0.3em] text-gold-400/80">
                Total stake
              </span>
              <span className="font-display text-base font-bold text-gold-300 tabular-nums">
                {formatCurrency(totalStake(state.bets))}
              </span>
            </div>
          </div>
        </div>
      </div>

      <BankruptModal
        open={bankrupt}
        sessionPeak={state.sessionPeak}
        onReset={game.resetGame}
      />
    </div>
  );
}
