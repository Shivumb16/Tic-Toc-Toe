import { Handshake, Play, Trophy, X } from 'lucide-react';
import type { GameResult, PlayerSymbol } from '../utils/gameLogic';
import type { ScoreRecord } from '../types/game';

interface ResultModalProps {
  open: boolean;
  gameResult: GameResult;
  playerNames: Record<PlayerSymbol, string>;
  scores: ScoreRecord;
  onPlayAgain: () => void;
  onViewBoard: () => void;
  onBackHome: () => void;
}

export function ResultModal({
  open,
  gameResult,
  playerNames,
  scores,
  onPlayAgain,
  onViewBoard,
  onBackHome,
}: ResultModalProps) {
  if (!open || gameResult.status === 'ongoing') return null;

  const isWin = gameResult.status === 'win' && gameResult.winner !== null;
  const winner = gameResult.winner;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0E1624]/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-2xl dark:border-[#34476A] dark:bg-[#172B4D]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                isWin
                  ? winner === 'X'
                    ? 'bg-[#EDF0FF] text-[#172B4D] dark:bg-[#1D3052] dark:text-[#B4C7F1]'
                    : 'bg-[#FFEFD7] text-[#937231] dark:bg-[#3A2D15] dark:text-[#E9C178]'
                  : 'bg-[#F2EFE7] text-[#5A687C] dark:bg-[#1D3052] dark:text-[#B4C7F1]'
              }`}
            >
              {isWin ? <Trophy className="h-6 w-6" /> : <Handshake className="h-6 w-6" />}
            </div>
            <div>
              <h2 id="result-modal-title" className="font-display text-xl font-bold text-[#263244] dark:text-[#F8F6F0]">
                {isWin && winner ? `${playerNames[winner]} Wins!` : "It's a Draw!"}
              </h2>
              <p className="mt-0.5 text-sm text-[#5A687C] dark:text-[#B4C7F1]">
                {isWin && winner
                  ? `Three in a row as ${winner}. Great match!`
                  : 'Well played by both sides!'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onViewBoard}
            aria-label="Close dialog"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2EFE7] text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="my-5 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-[#EDF0FF] px-2 py-3 dark:bg-[#1D3052]">
            <span className="block truncate text-xs font-semibold text-[#263244] dark:text-[#B4C7F1]">
              {playerNames.X}
            </span>
            <strong className="font-score text-xl font-bold text-[#172B4D] dark:text-[#B4C7F1]">
              {scores.X}
            </strong>
          </div>
          <div className="rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] px-2 py-3 dark:border-[#34476A] dark:bg-[#0E1624]">
            <span className="block text-xs font-semibold text-[#5A687C] dark:text-[#98ABD4]">
              Draws
            </span>
            <strong className="font-score text-xl font-bold text-[#263244] dark:text-[#F8F6F0]">
              {scores.draw}
            </strong>
          </div>
          <div className="rounded-xl bg-[#FFEFD7] px-2 py-3 dark:bg-[#3A2D15]">
            <span className="block truncate text-xs font-semibold text-[#263244] dark:text-[#E9C178]">
              {playerNames.O}
            </span>
            <strong className="font-score text-xl font-bold text-[#937231] dark:text-[#E9C178]">
              {scores.O}
            </strong>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#1D3052] dark:bg-[#C6A15B] dark:text-[#172B4D] dark:hover:bg-[#E9C178]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Play Again</span>
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onViewBoard}
              className="whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-[#F2EFE7] px-4 py-2.5 text-sm font-semibold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
            >
              View Board
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-[#F2EFE7] px-4 py-2.5 text-sm font-semibold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
            >
              Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
