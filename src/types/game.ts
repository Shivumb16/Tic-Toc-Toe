import type { Difficulty, GameMode, PlayerSymbol } from '../utils/gameLogic';

export type ThemeMode = 'light' | 'dark';
export type ActiveScreen = 'home' | 'game';

export interface ScoreRecord {
  X: number;
  O: number;
  draw: number;
}

export interface MatchHistoryItem {
  id: number;
  summary: string;
  modeLabel: string;
  moves: number;
  winner: PlayerSymbol | 'draw';
  outcomeLabel: string;
  time: string;
}

export interface PersistedAppState {
  theme: ThemeMode;
  soundEnabled: boolean;
  mode: GameMode;
  difficulty: Difficulty;
  player1Name: string;
  player2Name: string;
  humanSymbol: PlayerSymbol;
  scores: ScoreRecord;
  history: MatchHistoryItem[];
}
