import { Handshake, BarChart3 } from 'lucide-react';
import type { Difficulty, GameMode, GameResult, PlayerSymbol } from '../utils/gameLogic';
import type { ScoreRecord } from '../types/game';

interface ScoreboardProps {
  mode: GameMode;
  difficulty: Difficulty;
  playerNames: Record<PlayerSymbol, string>;
  scores: ScoreRecord;
  currentPlayer: PlayerSymbol;
  gameResult: GameResult;
  isAiThinking: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || 'P';
}

export function Scoreboard({
  mode,
  difficulty,
  playerNames,
  scores,
  currentPlayer,
  gameResult,
  isAiThinking,
}: ScoreboardProps) {
  const totalGames = scores.X + scores.O + scores.draw;
  const modeLabel =
    mode === 'ai'
      ? `Single Player · ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}`
      : 'Two-Player Mode';

  const xActive =
    (gameResult.status === 'ongoing' && currentPlayer === 'X') ||
    (gameResult.status === 'win' && gameResult.winner === 'X');
  const oActive =
    (gameResult.status === 'ongoing' && currentPlayer === 'O') ||
    (gameResult.status === 'win' && gameResult.winner === 'O');

  const isOTurnTone =
    (gameResult.status === 'ongoing' && currentPlayer === 'O') ||
    (gameResult.status === 'win' && gameResult.winner === 'O');

  let turnMessage = `${playerNames[currentPlayer]}'s Turn (${currentPlayer})`;
  if (isAiThinking) {
    turnMessage = `${playerNames[currentPlayer]} is thinking...`;
  } else if (gameResult.status === 'win' && gameResult.winner) {
    turnMessage = `${playerNames[gameResult.winner]} Wins!`;
  } else if (gameResult.status === 'draw') {
    turnMessage = 'Round Ended in a Draw';
  }

  return (
    <div className="rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-xl dark:border-[#34476A] dark:bg-[#172B4D]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#172B4D] dark:text-[#E9C178]" />
          <h2 className="font-display text-lg font-bold text-[#263244] dark:text-[#F8F6F0]">
            Scoreboard
          </h2>
        </div>
        <span className="text-xs font-semibold text-[#5A687C] dark:text-[#B4C7F1]">
          {modeLabel} · <span className="font-score">{totalGames}</span> games
        </span>
      </div>

      <div
        aria-live="polite"
        className={`mb-4 flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
          gameResult.status === 'draw'
            ? 'border-[#E8E5DE] bg-[#F2EFE7] text-[#263244] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0]'
            : isOTurnTone
              ? 'border-[#937231]/30 bg-[#FFEFD7] text-[#937231] dark:border-[#E9C178]/40 dark:bg-[#3A2D15] dark:text-[#E9C178]'
              : 'border-[#172B4D]/25 bg-[#EDF0FF] text-[#172B4D] dark:border-[#B4C7F1]/40 dark:bg-[#1D3052] dark:text-[#B4C7F1]'
        }`}
      >
        <span>{turnMessage}</span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 items-stretch">
        <div
          className={`flex flex-col items-center justify-between gap-1 rounded-xl p-3 transition-all ${
            xActive
              ? 'border-2 border-[#172B4D] bg-[#EDF0FF] shadow-xs dark:border-[#B4C7F1] dark:bg-[#1D3052]'
              : 'border-2 border-transparent bg-[#EDF0FF]/60 dark:bg-[#1D3052]/50'
          }`}
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#172B4D] text-[11px] font-bold text-white dark:bg-[#B4C7F1] dark:text-[#041B3C]">
            {getInitials(playerNames.X)}
          </div>
          <span className="font-display text-lg font-extrabold text-[#172B4D] dark:text-[#B4C7F1]">
            X
          </span>
          <span className="max-w-full truncate text-xs font-semibold text-[#263244] dark:text-[#F8F6F0]">
            {playerNames.X}
          </span>
          <span className="font-score text-2xl font-bold text-[#172B4D] dark:text-[#B4C7F1]">
            {scores.X}
          </span>
        </div>

        <div className="flex flex-col items-center justify-between gap-1 rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] p-3 dark:border-[#34476A] dark:bg-[#0E1624]">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ECE8DF] text-[#5A687C] dark:bg-[#283D61] dark:text-[#B4C7F1]">
            <Handshake className="h-4 w-4" />
          </div>
          <span className="font-display text-lg font-bold text-[#5A687C] dark:text-[#98ABD4]">
            —
          </span>
          <span className="text-xs font-semibold text-[#5A687C] dark:text-[#B4C7F1]">Draws</span>
          <span className="font-score text-2xl font-bold text-[#263244] dark:text-[#F8F6F0]">
            {scores.draw}
          </span>
        </div>

        <div
          className={`flex flex-col items-center justify-between gap-1 rounded-xl p-3 transition-all ${
            oActive
              ? 'border-2 border-[#937231] bg-[#FFEFD7] shadow-xs dark:border-[#E9C178] dark:bg-[#3A2D15]'
              : 'border-2 border-transparent bg-[#FFEFD7]/60 dark:bg-[#3A2D15]/40'
          }`}
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#937231] text-[11px] font-bold text-white dark:bg-[#E9C178] dark:text-[#271900]">
            {getInitials(playerNames.O)}
          </div>
          <span className="font-display text-lg font-extrabold text-[#937231] dark:text-[#E9C178]">
            O
          </span>
          <span className="max-w-full truncate text-xs font-semibold text-[#263244] dark:text-[#F8F6F0]">
            {playerNames.O}
          </span>
          <span className="font-score text-2xl font-bold text-[#937231] dark:text-[#E9C178]">
            {scores.O}
          </span>
        </div>
      </div>
    </div>
  );
}
