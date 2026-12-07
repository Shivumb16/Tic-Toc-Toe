export type PlayerSymbol = 'X' | 'O';
export type CellValue = PlayerSymbol | null;
export type GameMode = 'ai' | 'pvp';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameResult {
  status: 'ongoing' | 'win' | 'draw';
  winner: PlayerSymbol | null;
  line: number[] | null;
}

export const WINNING_COMBOS: readonly [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function getEmptyCells(board: CellValue[]): number[] {
  const empty: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) empty.push(i);
  }
  return empty;
}

export function checkGameResult(board: CellValue[]): GameResult {
  for (let i = 0; i < WINNING_COMBOS.length; i++) {
    const [a, b, c] = WINNING_COMBOS[i];
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { status: 'win', winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { status: 'draw', winner: null, line: null };
  }
  return { status: 'ongoing', winner: null, line: null };
}

function findWinningMove(board: CellValue[], symbol: PlayerSymbol): number | null {
  const empty = getEmptyCells(board);
  for (let i = 0; i < empty.length; i++) {
    const idx = empty[i];
    board[idx] = symbol;
    const res = checkGameResult(board);
    board[idx] = null;
    if (res.status === 'win' && res.winner === symbol) {
      return idx;
    }
  }
  return null;
}

function minimax(
  board: CellValue[],
  depth: number,
  isMaximizing: boolean,
  aiSymbol: PlayerSymbol,
  humanSymbol: PlayerSymbol
): number {
  const res = checkGameResult(board);
  if (res.status === 'win') {
    return res.winner === aiSymbol ? 10 - depth : depth - 10;
  }
  if (res.status === 'draw') {
    return 0;
  }

  const empty = getEmptyCells(board);
  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < empty.length; i++) {
      const idx = empty[i];
      board[idx] = aiSymbol;
      const score = minimax(board, depth + 1, false, aiSymbol, humanSymbol);
      board[idx] = null;
      if (score > bestScore) bestScore = score;
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (let i = 0; i < empty.length; i++) {
    const idx = empty[i];
    board[idx] = humanSymbol;
    const score = minimax(board, depth + 1, true, aiSymbol, humanSymbol);
    board[idx] = null;
    if (score < bestScore) bestScore = score;
  }
  return bestScore;
}

export function getBestMove(board: CellValue[], aiSymbol: PlayerSymbol): number {
  const empty = getEmptyCells(board);
  if (empty.length === 9) {
    const openings = [0, 2, 4, 6, 8];
    return openings[Math.floor(Math.random() * openings.length)];
  }

  const humanSymbol: PlayerSymbol = aiSymbol === 'X' ? 'O' : 'X';
  let bestScore = -Infinity;
  let bestMoves: number[] = [];

  for (let i = 0; i < empty.length; i++) {
    const idx = empty[i];
    board[idx] = aiSymbol;
    const score = minimax(board, 0, false, aiSymbol, humanSymbol);
    board[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export function getComputerMove(
  board: CellValue[],
  aiSymbol: PlayerSymbol,
  difficulty: Difficulty
): number | null {
  const empty = getEmptyCells(board);
  if (empty.length === 0) return null;

  const humanSymbol: PlayerSymbol = aiSymbol === 'X' ? 'O' : 'X';
  const copy = board.slice();

  if (difficulty === 'easy') {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  if (difficulty === 'medium') {
    const winMove = findWinningMove(copy, aiSymbol);
    if (winMove !== null) return winMove;

    if (Math.random() < 0.72) {
      const blockMove = findWinningMove(copy, humanSymbol);
      if (blockMove !== null) return blockMove;
    }

    if (copy[4] === null && Math.random() < 0.6) return 4;
    return empty[Math.floor(Math.random() * empty.length)];
  }

  return getBestMove(copy, aiSymbol);
}
