import { Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import type { CellValue, GameResult, PlayerSymbol } from '../utils/gameLogic';

interface GameBoardProps {
  board: CellValue[];
  gameResult: GameResult;
  isAiThinking: boolean;
  onCellClick: (index: number) => void;
  onShowResultPopup: () => void;
  playerNames: Record<PlayerSymbol, string>;
}

function MarkIcon({ symbol }: { symbol: PlayerSymbol }) {
  if (symbol === 'X') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="h-[56%] w-[56%] text-[#172B4D] dark:text-[#B4C7F1]"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <line x1="16" y1="16" x2="48" y2="48" />
        <line x1="48" y1="16" x2="16" y2="48" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-[56%] w-[56%] text-[#937231] dark:text-[#E9C178]"
      fill="none"
      stroke="currentColor"
      strokeWidth="8"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="17" />
    </svg>
  );
}

export function GameBoard({
  board,
  gameResult,
  isAiThinking,
  onCellClick,
  onShowResultPopup,
  playerNames,
}: GameBoardProps) {
  const isLocked = gameResult.status !== 'ongoing' || isAiThinking;

  return (
    <div className="rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-xl dark:border-[#34476A] dark:bg-[#172B4D]">
      {gameResult.status !== 'ongoing' && (
        <div
          aria-live="polite"
          className="mx-auto mb-5 flex max-w-[440px] items-center justify-between gap-4 rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] px-4 py-3 dark:border-[#34476A] dark:bg-[#1D3052]"
        >
          <div className="flex items-center gap-2.5">
            <Trophy
              className={`h-5 w-5 ${
                gameResult.winner === 'X'
                  ? 'text-[#172B4D] dark:text-[#B4C7F1]'
                  : gameResult.winner === 'O'
                    ? 'text-[#937231] dark:text-[#E9C178]'
                    : 'text-[#5A687C] dark:text-[#B4C7F1]'
              }`}
            />
            <span className="font-display text-sm font-bold text-[#263244] dark:text-[#F8F6F0]">
              {gameResult.status === 'win' && gameResult.winner
                ? `${playerNames[gameResult.winner]} Wins!`
                : "It's a Draw!"}
            </span>
          </div>
          <button
            type="button"
            onClick={onShowResultPopup}
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#172B4D] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#1D3052] dark:bg-[#C6A15B] dark:text-[#172B4D] dark:hover:bg-[#E9C178]"
          >
            View Summary
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="3 by 3 Tic-Tac-Toe Board"
        className="mx-auto grid w-full max-w-[440px] grid-cols-3 gap-3 rounded-xl border border-[#E8E5DE]/80 bg-[#F8F6F0] p-3.5 dark:border-[#34476A] dark:bg-[#0E1624]"
      >
        {board.map((cell, idx) => {
          const row = Math.floor(idx / 3) + 1;
          const col = (idx % 3) + 1;
          const isWinningCell =
            gameResult.status === 'win' &&
            Array.isArray(gameResult.line) &&
            gameResult.line.includes(idx);

          const winStyle = isWinningCell
            ? gameResult.winner === 'X'
              ? 'border-2 border-[#172B4D] bg-[#EDF0FF] shadow-md dark:border-[#B4C7F1] dark:bg-[#1D3052] animate-win-cell'
              : 'border-2 border-[#937231] bg-[#FFEFD7] shadow-md dark:border-[#E9C178] dark:bg-[#3A2D15] animate-win-cell'
            : 'border border-[#E8E5DE] bg-white dark:border-[#34476A] dark:bg-[#172B4D]';

          const interactiveStyle =
            !cell && !isLocked
              ? 'cursor-pointer hover:-translate-y-0.5 hover:border-[#C6A15B] hover:bg-[#EDF0FF]/50 hover:shadow-md dark:hover:border-[#E9C178] dark:hover:bg-[#1D3052]'
              : 'cursor-default';

          return (
            <button
              key={idx}
              type="button"
              disabled={cell !== null || isLocked}
              onClick={() => onCellClick(idx)}
              aria-label={`Row ${row}, Column ${col}${cell ? `, marked ${cell}` : ', empty'}`}
              className={`aspect-square min-h-[48px] flex items-center justify-center rounded-xl shadow-xs transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#172B4D] dark:focus-visible:ring-[#E9C178] ${winStyle} ${interactiveStyle}`}
            >
              {cell && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.55 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                  className="flex h-full w-full items-center justify-center"
                >
                  <MarkIcon symbol={cell} />
                </motion.div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
