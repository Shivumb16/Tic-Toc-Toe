import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import {
  Cpu,
  Gamepad2,
  HelpCircle,
  Info,
  Moon,
  Play,
  RotateCcw,
  Settings,
  Sun,
  Trash2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { ConfirmModal } from './components/ConfirmModal';
import { GameBoard } from './components/GameBoard';
import { GameLogo } from './components/GameLogo';
import { ResultModal } from './components/ResultModal';
import { Scoreboard } from './components/Scoreboard';
import { SettingsModal } from './components/SettingsModal';
import { SplashIntro } from './components/SplashIntro';
import type {
  ActiveScreen,
  MatchHistoryItem,
  PersistedAppState,
} from './types/game';
import {
  checkGameResult,
  getComputerMove,
  type CellValue,
  type Difficulty,
  type GameMode,
  type GameResult,
  type PlayerSymbol,
} from './utils/gameLogic';
import { soundFx } from './utils/soundFx';

const STORAGE_KEY = 'ttt_ultimate_web_v1';

const DEFAULT_PERSISTED: PersistedAppState = {
  theme: 'light',
  soundEnabled: true,
  mode: 'ai',
  difficulty: 'medium',
  player1Name: 'Player 1',
  player2Name: 'Player 2',
  humanSymbol: 'X',
  scores: { X: 0, O: 0, draw: 0 },
  history: [],
};

function loadPersistedState(): PersistedAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      scores: { ...DEFAULT_PERSISTED.scores, ...(parsed.scores ?? {}) },
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [persisted, setPersisted] = useState<PersistedAppState>(loadPersistedState);
  const [screen, setScreen] = useState<ActiveScreen>('home');
  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<PlayerSymbol>('X');
  const [gameResult, setGameResult] = useState<GameResult>({
    status: 'ongoing',
    winner: null,
    line: null,
  });
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [historyTab, setHistoryTab] = useState<'session' | 'global'>('session');
  const [globalLeaderboard, setGlobalLeaderboard] = useState<{
    totals: { X: number; O: number; draw: number; totalGames: number };
    matches: MatchHistoryItem[];
  }>({
    totals: { X: 0, O: 0, draw: 0, totalGames: 0 },
    matches: [],
  });
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    onConfirm: () => {},
  });

  const aiTimerRef = useRef<number | null>(null);
  const resultTimerRef = useRef<number | null>(null);
  const instructionsRef = useRef<HTMLElement | null>(null);
  const historyRef = useRef<HTMLElement | null>(null);

  const persistedRef = useRef(persisted);
  persistedRef.current = persisted;

  useEffect(() => {
    const root = document.documentElement;
    if (persisted.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [persisted.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted]);

  useEffect(() => {
    let active = true;
    fetch('/api/leaderboard')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !data.totals || !Array.isArray(data.matches)) return;
        setGlobalLeaderboard({
          totals: data.totals,
          matches: data.matches,
        });
      })
      .catch(() => {
        // Offline or static-only mode fallback
      });
    return () => {
      active = false;
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
      if (resultTimerRef.current) window.clearTimeout(resultTimerRef.current);
    };
  }, []);

  const playerNames = useMemo<Record<PlayerSymbol, string>>(() => {
    if (persisted.mode === 'ai') {
      const human = persisted.player1Name.trim() || 'Player 1';
      const ai = 'RoboMind AI';
      return persisted.humanSymbol === 'X' ? { X: human, O: ai } : { X: ai, O: human };
    }
    return {
      X: persisted.player1Name.trim() || 'Player 1',
      O: persisted.player2Name.trim() || 'Player 2',
    };
  }, [persisted.mode, persisted.player1Name, persisted.player2Name, persisted.humanSymbol]);

  const finalizeRound = useCallback(
    (finalBoard: CellValue[], result: GameResult, activeConfig: PersistedAppState) => {
      const names: Record<PlayerSymbol, string> =
        activeConfig.mode === 'ai'
          ? activeConfig.humanSymbol === 'X'
            ? { X: activeConfig.player1Name.trim() || 'Player 1', O: 'RoboMind AI' }
            : { X: 'RoboMind AI', O: activeConfig.player1Name.trim() || 'Player 1' }
          : {
              X: activeConfig.player1Name.trim() || 'Player 1',
              O: activeConfig.player2Name.trim() || 'Player 2',
            };

      const movesCount = finalBoard.filter((c) => c !== null).length;

      if (result.status === 'win') {
        soundFx.playWin(activeConfig.soundEnabled);
        setConfettiKey((k) => k + 1);
      } else {
        soundFx.playDraw(activeConfig.soundEnabled);
      }

      const modeLabel =
        activeConfig.mode === 'ai' ? `vs AI (${activeConfig.difficulty})` : 'Two Player';
      const summary =
        result.status === 'win' && result.winner
          ? `${names[result.winner]} defeated ${names[result.winner === 'X' ? 'O' : 'X']}`
          : `${names.X} tied with ${names.O}`;
      const outcomeLabel =
        result.status === 'win' && result.winner ? `${result.winner} Won` : 'Draw';

      const newEntry: MatchHistoryItem = {
        id: Date.now(),
        summary,
        modeLabel,
        moves: movesCount,
        winner: result.winner ?? 'draw',
        outcomeLabel,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setPersisted((prev) => ({
        ...prev,
        scores: {
          X: prev.scores.X + (result.winner === 'X' ? 1 : 0),
          O: prev.scores.O + (result.winner === 'O' ? 1 : 0),
          draw: prev.scores.draw + (result.status === 'draw' ? 1 : 0),
        },
        history: [newEntry, ...prev.history].slice(0, 25),
      }));

      fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: activeConfig.mode,
          difficulty: activeConfig.difficulty,
          winner: result.winner ?? 'draw',
          playerXName: names.X,
          playerOName: names.O,
          moves: movesCount,
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data || !data.totals || !Array.isArray(data.matches)) return;
          setGlobalLeaderboard({
            totals: data.totals,
            matches: data.matches,
          });
        })
        .catch(() => {
          // Graceful offline fallback
        });

      if (resultTimerRef.current) window.clearTimeout(resultTimerRef.current);
      resultTimerRef.current = window.setTimeout(() => {
        setResultModalOpen(true);
      }, 520);
    },
    []
  );

  const scheduleAiMove = useCallback(
    (nextBoard: CellValue[], nextTurn: PlayerSymbol, activeConfig: PersistedAppState) => {
      if (activeConfig.mode !== 'ai') return;
      const aiSymbol: PlayerSymbol = activeConfig.humanSymbol === 'X' ? 'O' : 'X';
      if (nextTurn !== aiSymbol) return;

      setIsAiThinking(true);
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);

      aiTimerRef.current = window.setTimeout(() => {
        setIsAiThinking(false);
        const moveIdx = getComputerMove(nextBoard, aiSymbol, activeConfig.difficulty);
        if (moveIdx === null) return;

        const updatedBoard = nextBoard.slice();
        updatedBoard[moveIdx] = aiSymbol;

        if (aiSymbol === 'X') soundFx.playMoveX(activeConfig.soundEnabled);
        else soundFx.playMoveO(activeConfig.soundEnabled);

        const res = checkGameResult(updatedBoard);
        setBoard(updatedBoard);
        setGameResult(res);

        if (res.status !== 'ongoing') {
          finalizeRound(updatedBoard, res, activeConfig);
        } else {
          setCurrentPlayer(aiSymbol === 'X' ? 'O' : 'X');
        }
      }, 460);
    },
    [finalizeRound]
  );

  const startRound = useCallback(
    (overrideMode?: GameMode, overrideDifficulty?: Difficulty, overrideHumanSymbol?: PlayerSymbol) => {
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
      if (resultTimerRef.current) window.clearTimeout(resultTimerRef.current);

      const nextConfig: PersistedAppState = {
        ...persistedRef.current,
        ...(overrideMode ? { mode: overrideMode } : {}),
        ...(overrideDifficulty ? { difficulty: overrideDifficulty } : {}),
        ...(overrideHumanSymbol ? { humanSymbol: overrideHumanSymbol } : {}),
      };

      if (overrideMode || overrideDifficulty || overrideHumanSymbol) {
        setPersisted(nextConfig);
      }

      const freshBoard: CellValue[] = Array(9).fill(null);
      setBoard(freshBoard);
      setCurrentPlayer('X');
      setGameResult({ status: 'ongoing', winner: null, line: null });
      setIsAiThinking(false);
      setResultModalOpen(false);

      scheduleAiMove(freshBoard, 'X', nextConfig);
    },
    [scheduleAiMove]
  );

  const handleCellClick = (index: number) => {
    if (isAiThinking || gameResult.status !== 'ongoing' || board[index] !== null) return;

    const updatedBoard = board.slice();
    updatedBoard[index] = currentPlayer;

    if (currentPlayer === 'X') soundFx.playMoveX(persisted.soundEnabled);
    else soundFx.playMoveO(persisted.soundEnabled);

    const res = checkGameResult(updatedBoard);
    setBoard(updatedBoard);
    setGameResult(res);

    if (res.status !== 'ongoing') {
      finalizeRound(updatedBoard, res, persisted);
    } else {
      const nextTurn: PlayerSymbol = currentPlayer === 'X' ? 'O' : 'X';
      setCurrentPlayer(nextTurn);
      scheduleAiMove(updatedBoard, nextTurn, persisted);
    }
  };

  const handleLaunchMode = (mode: GameMode) => {
    soundFx.playClick(persisted.soundEnabled);
    setScreen('game');
    startRound(mode);
  };

  const handleToggleSound = () => {
    const nextSound = !persisted.soundEnabled;
    if (nextSound) soundFx.playClick(true);
    setPersisted((prev) => ({ ...prev, soundEnabled: nextSound }));
  };

  const handleToggleTheme = () => {
    soundFx.playClick(persisted.soundEnabled);
    setPersisted((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  const openConfirm = (
    title: string,
    message: string,
    confirmLabel: string,
    onConfirm: () => void
  ) => {
    setConfirmDialog({ open: true, title, message, confirmLabel, onConfirm });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-hidden bg-[#F8F6F0] text-[#263244] transition-colors dark:bg-[#0E1624] dark:text-[#F8F6F0]">
        <AnimatePresence>
          {showSplash && (
            <SplashIntro
              durationMs={8000}
              onComplete={() => setShowSplash(false)}
            />
          )}
        </AnimatePresence>
        <ConfettiCanvas triggerKey={confettiKey} />

      {/* Subtle Classic Geometric Background Rings & Marks */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-28 -left-28 h-80 w-80 rounded-full border-4 border-[#C6A15B]/25 dark:border-[#C6A15B]/15" />
        <div className="absolute -right-24 -bottom-28 h-88 w-88 rounded-full border-4 border-[#172B4D]/10 dark:border-[#B4C7F1]/10" />
        <div className="hidden md:flex absolute top-20 right-16 h-20 w-20 rotate-12 items-center justify-center rounded-2xl bg-[#172B4D]/5 dark:bg-[#B4C7F1]/5">
          <svg viewBox="0 0 64 64" className="h-10 w-10 text-[#172B4D]/15 dark:text-[#B4C7F1]/15" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round">
            <line x1="16" y1="16" x2="48" y2="48" />
            <line x1="48" y1="16" x2="16" y2="48" />
          </svg>
        </div>
        <div className="hidden md:flex absolute bottom-16 left-16 h-20 w-20 items-center justify-center rounded-full bg-[#C6A15B]/10 dark:bg-[#E9C178]/10">
          <svg viewBox="0 0 64 64" className="h-10 w-10 text-[#C6A15B]/35 dark:text-[#E9C178]/25" fill="none" stroke="currentColor" strokeWidth="8">
            <circle cx="32" cy="32" r="17" />
          </svg>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1140px] flex-col gap-6 px-4 py-6 sm:px-6">
        {/* Classic Oxford Navy Header Bar (Strict 3-Zone Top Bar Contract) */}
        <header className="flex items-center justify-between gap-8 rounded-2xl border border-[#C6A15B]/35 bg-[#172B4D] px-5 py-3.5 text-white shadow-xl dark:border-[#34476A] dark:bg-[#172B4D]">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              soundFx.playClick(persisted.soundEnabled);
              setScreen('home');
            }}
            className="flex shrink-0 items-center gap-3.5 text-left whitespace-nowrap rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
          >
            <GameLogo size={40} />
            <span className="font-display text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
              TIC TAC TOE
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Text Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#D7E2FF]"
          >
            <button
              type="button"
              onClick={() => {
                soundFx.playClick(persisted.soundEnabled);
                setScreen('home');
              }}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                screen === 'home'
                  ? 'border-[#C6A15B] text-white'
                  : 'border-transparent hover:text-[#C6A15B]'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playClick(persisted.soundEnabled);
                setScreen('game');
              }}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                screen === 'game'
                  ? 'border-[#C6A15B] text-white'
                  : 'border-transparent hover:text-[#C6A15B]'
              }`}
            >
              Play Arena
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playClick(persisted.soundEnabled);
                setScreen('home');
                window.setTimeout(() => {
                  instructionsRef.current?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              className="whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 transition-colors hover:text-[#C6A15B]"
            >
              Instructions
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playClick(persisted.soundEnabled);
                setSettingsOpen(true);
              }}
              className="whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 transition-colors hover:text-[#C6A15B]"
            >
              Settings
            </button>
          </nav>

          {/* Zone 3: Single Primary Action (Champagne Gold Accent) */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => {
                soundFx.playClick(persisted.soundEnabled);
                setScreen('game');
                startRound();
              }}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#C6A15B] px-4 py-2 text-sm font-bold text-[#172B4D] shadow-md transition-colors hover:bg-[#E9C178] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{screen === 'home' ? 'Start Game' : 'New Game'}</span>
            </button>
          </div>
        </header>

        {/* Refined Workspace Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E5DE] bg-white px-4 py-2.5 shadow-xs dark:border-[#34476A] dark:bg-[#172B4D]">
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                screen === 'home'
                  ? 'bg-[#172B4D] text-white dark:bg-[#C6A15B] dark:text-[#172B4D]'
                  : 'text-[#5A687C] hover:bg-[#F2EFE7] dark:text-[#B4C7F1] dark:hover:bg-[#1D3052]'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setScreen('game')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                screen === 'game'
                  ? 'bg-[#172B4D] text-white dark:bg-[#C6A15B] dark:text-[#172B4D]'
                  : 'text-[#5A687C] hover:bg-[#F2EFE7] dark:text-[#B4C7F1] dark:hover:bg-[#1D3052]'
              }`}
            >
              Play Arena
            </button>
          </div>

          <p className="hidden text-xs font-semibold text-[#5A687C] dark:text-[#B4C7F1] md:block">
            TIC TAC TOE – Ultimate Gaming App ·{' '}
            {persisted.mode === 'ai'
              ? `Single Player (${persisted.difficulty.charAt(0).toUpperCase() + persisted.difficulty.slice(1)})`
              : 'Two-Player Mode'}{' '}
            · <span className="font-score">{persisted.history.length}</span> matches recorded
          </p>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={persisted.soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E8E5DE] bg-[#F8F6F0] px-3 py-1.5 text-xs font-semibold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#0E1624] dark:text-[#F8F6F0] dark:hover:bg-[#1D3052]"
            >
              {persisted.soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-[#172B4D] dark:text-[#E9C178]" />
                  <span>Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-[#5A687C] dark:text-[#98ABD4]" />
                  <span>Muted</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="Toggle light and dark theme"
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E8E5DE] bg-[#F8F6F0] px-3 py-1.5 text-xs font-semibold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#0E1624] dark:text-[#F8F6F0] dark:hover:bg-[#1D3052]"
            >
              {persisted.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[#E9C178]" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#172B4D]" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundFx.playClick(persisted.soundEnabled);
                setSettingsOpen(true);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E8E5DE] bg-[#F8F6F0] px-3 py-1.5 text-xs font-semibold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#0E1624] dark:text-[#F8F6F0] dark:hover:bg-[#1D3052] md:hidden"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>

        {/* HOME DASHBOARD VIEW */}
        {screen === 'home' && (
          <main className="space-y-6">
            {/* Hero Welcome Card */}
            <section className="grid items-center gap-8 rounded-2xl border border-[#E8E5DE] bg-white p-7 shadow-xl dark:border-[#34476A] dark:bg-[#172B4D] lg:grid-cols-[1.35fr_0.65fr] lg:p-9">
              <div>
                <p className="mb-2 text-xs font-bold tracking-wide text-[#937231] dark:text-[#E9C178]">
                  Classic Strategy Arena · Web &amp; Mobile Edition
                </p>
                <h1 className="font-display text-3xl font-extrabold leading-tight text-balance text-[#172B4D] dark:text-white sm:text-4xl">
                  TIC TAC TOE{' '}
                  <span className="text-[#937231] dark:text-[#E9C178]">Challenge Your Friends</span>
                </h1>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-[#5A687C] dark:text-[#B4C7F1]">
                  Test your tactics against an adaptive Computer AI across Easy, Medium, and unbeatable Hard modes, or enjoy classic head-to-head play with custom player profiles and live scoreboards.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick(persisted.soundEnabled);
                      setScreen('game');
                      startRound();
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-[#172B4D] px-6 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#1D3052] dark:bg-[#C6A15B] dark:text-[#172B4D] dark:hover:bg-[#E9C178]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Start Game</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick(persisted.soundEnabled);
                      setSettingsOpen(true);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] px-5 py-3 text-sm font-bold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Player Profiles &amp; Settings</span>
                  </button>
                </div>
              </div>

              {/* Classic Navy & Gold Mini Board Preview */}
              <div className="hidden justify-center lg:flex" aria-hidden="true">
                <div className="grid w-56 grid-cols-3 gap-2.5 rounded-2xl border border-[#E8E5DE] bg-[#F8F6F0] p-3.5 shadow-sm dark:border-[#34476A] dark:bg-[#0E1624]">
                  {['X', 'O', 'X', 'O', 'X', null, null, 'O', 'X'].map((mark, i) => {
                    const isWin = i === 0 || i === 4 || i === 8;
                    return (
                      <div
                        key={i}
                        className={`flex aspect-square items-center justify-center rounded-xl font-display text-2xl font-extrabold ${
                          isWin
                            ? 'border-2 border-[#172B4D] bg-[#EDF0FF] text-[#172B4D] dark:border-[#B4C7F1] dark:bg-[#1D3052] dark:text-[#B4C7F1]'
                            : 'border border-[#E8E5DE] bg-white dark:border-[#34476A] dark:bg-[#172B4D]'
                        } ${
                          mark === 'X'
                            ? 'text-[#172B4D] dark:text-[#B4C7F1]'
                            : 'text-[#937231] dark:text-[#E9C178]'
                        }`}
                      >
                        {mark ?? ''}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Game Modes Row */}
            <section className="grid gap-6 md:grid-cols-2">
              {/* Single Player */}
              <article className="flex flex-col justify-between rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-xl dark:border-[#34476A] dark:bg-[#172B4D]">
                <div>
                  <div className="mb-4 flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#172B4D] text-white dark:bg-[#B4C7F1] dark:text-[#041B3C]">
                      <Cpu className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#263244] dark:text-[#F8F6F0]">
                        Single Player
                      </h2>
                      <p className="text-sm text-[#5A687C] dark:text-[#B4C7F1]">
                        Player vs Computer AI
                      </p>
                    </div>
                  </div>
                  <p className="mb-5 text-sm leading-relaxed text-[#5A687C] dark:text-[#B4C7F1]">
                    Challenge RoboMind AI. Choose Easy for casual rounds, Medium for balanced strategy, or Hard for unbeatable Minimax tactics.
                  </p>

                  <div
                    role="group"
                    aria-label="Select AI Difficulty"
                    className="mb-5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#F2EFE7] p-1.5 dark:bg-[#0E1624]"
                  >
                    {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => {
                          soundFx.playClick(persisted.soundEnabled);
                          setPersisted((prev) => ({ ...prev, difficulty: level }));
                        }}
                        className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                          persisted.difficulty === level
                            ? 'bg-white text-[#172B4D] shadow-xs dark:bg-[#1D3052] dark:text-[#E9C178]'
                            : 'text-[#5A687C] hover:text-[#263244] dark:text-[#98ABD4] dark:hover:text-white'
                        }`}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLaunchMode('ai')}
                  className="min-h-[44px] w-full whitespace-nowrap rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#1D3052] dark:bg-[#B4C7F1] dark:text-[#041B3C] dark:hover:bg-[#D7E2FF]"
                >
                  Play vs Computer
                </button>
              </article>

              {/* Two Player */}
              <article className="flex flex-col justify-between rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-xl dark:border-[#34476A] dark:bg-[#172B4D]">
                <div>
                  <div className="mb-4 flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C6A15B] text-[#172B4D] dark:bg-[#E9C178] dark:text-[#271900]">
                      <Users className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#263244] dark:text-[#F8F6F0]">
                        Two Player
                      </h2>
                      <p className="text-sm text-[#5A687C] dark:text-[#B4C7F1]">
                        Local Pass &amp; Play
                      </p>
                    </div>
                  </div>
                  <p className="mb-5 text-sm leading-relaxed text-[#5A687C] dark:text-[#B4C7F1]">
                    Play head-to-head with a friend on the same device. Customize both player names, track session wins, and review match history.
                  </p>

                  <div className="mb-5 flex items-center justify-center gap-3 rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] px-4 py-3 text-sm font-bold dark:border-[#34476A] dark:bg-[#0E1624]">
                    <span className="truncate text-[#172B4D] dark:text-[#B4C7F1]">
                      X: {persisted.player1Name}
                    </span>
                    <span className="text-xs font-medium text-[#5A687C] dark:text-[#98ABD4]">vs</span>
                    <span className="truncate text-[#937231] dark:text-[#E9C178]">
                      O: {persisted.player2Name}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLaunchMode('pvp')}
                  className="min-h-[44px] w-full whitespace-nowrap rounded-xl bg-[#C6A15B] px-5 py-3 text-sm font-bold text-[#172B4D] shadow-md transition-colors hover:bg-[#E9C178]"
                >
                  Play Two Player
                </button>
              </article>
            </section>

            {/* Instructions & About */}
            <section ref={instructionsRef} className="grid gap-6 md:grid-cols-2">
              <article className="rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-xl dark:border-[#34476A] dark:bg-[#172B4D]">
                <div className="mb-3 flex items-center gap-2.5">
                  <HelpCircle className="h-5 w-5 text-[#172B4D] dark:text-[#E9C178]" />
                  <h2 className="font-display text-lg font-bold text-[#263244] dark:text-[#F8F6F0]">
                    Game Instructions
                  </h2>
                </div>
                <ul className="list-disc space-y-2 pl-5 text-sm text-[#5A687C] dark:text-[#B4C7F1]">
                  <li>
                    Players alternate placing{' '}
                    <strong className="text-[#172B4D] dark:text-[#B4C7F1]">X (Navy)</strong> and{' '}
                    <strong className="text-[#937231] dark:text-[#E9C178]">O (Champagne Gold)</strong> inside the 3×3 grid.
                  </li>
                  <li>
                    <strong>Player X</strong> always makes the opening move of each round.
                  </li>
                  <li>
                    Align <strong>3 matching marks</strong> horizontally, vertically, or diagonally to win.
                  </li>
                  <li>
                    If all 9 squares fill with no three-in-a-row, the round ends in a <strong>Draw</strong>.
                  </li>
                </ul>
              </article>

              <article className="flex flex-col justify-between rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-xl dark:border-[#34476A] dark:bg-[#172B4D]">
                <div>
                  <div className="mb-3 flex items-center gap-2.5">
                    <Info className="h-5 w-5 text-[#937231] dark:text-[#E9C178]" />
                    <h2 className="font-display text-lg font-bold text-[#263244] dark:text-[#F8F6F0]">
                      About the Game
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-[#5A687C] dark:text-[#B4C7F1]">
                    <strong>TIC TAC TOE – Ultimate Gaming App</strong> blends timeless tabletop elegance with modern cross-platform gameplay across desktop, mobile browsers, and Android (React Native + Expo).
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick(persisted.soundEnabled);
                      setSettingsOpen(true);
                    }}
                    className="whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-[#F2EFE7] px-4 py-2 text-xs font-bold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
                  >
                    Open Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick(persisted.soundEnabled);
                      setScreen('game');
                      window.setTimeout(() => {
                        historyRef.current?.scrollIntoView({ behavior: 'smooth' });
                      }, 80);
                    }}
                    className="whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-[#F2EFE7] px-4 py-2 text-xs font-bold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
                  >
                    Match History ({persisted.history.length})
                  </button>
                </div>
              </article>
            </section>
          </main>
        )}

        {/* GAME ARENA VIEW */}
        {screen === 'game' && (
          <main className="grid items-start gap-6 lg:grid-cols-[380px_1fr]">
            {/* Left Sidebar: Scoreboard & Controls */}
            <aside className="space-y-5">
              <Scoreboard
                mode={persisted.mode}
                difficulty={persisted.difficulty}
                playerNames={playerNames}
                scores={persisted.scores}
                currentPlayer={currentPlayer}
                gameResult={gameResult}
                isAiThinking={isAiThinking}
              />

              <div className="rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-xl dark:border-[#34476A] dark:bg-[#172B4D]">
                <div className="mb-1.5 flex items-center gap-2">
                  <Gamepad2 className="h-4 w-4 text-[#C6A15B]" />
                  <h2 className="font-display text-lg font-bold text-[#263244] dark:text-[#F8F6F0]">
                    Game Controls
                  </h2>
                </div>
                <p className="mb-4 text-xs text-[#5A687C] dark:text-[#B4C7F1]">
                  Take turns placing X and O. Three in a row wins the round.
                </p>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick(persisted.soundEnabled);
                      startRound();
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#172B4D] px-4 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#1D3052] dark:bg-[#B4C7F1] dark:text-[#041B3C] dark:hover:bg-[#D7E2FF]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>New Game</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick(persisted.soundEnabled);
                      openConfirm(
                        'Restart Current Round?',
                        'This clears all moves on the current 3×3 board without changing your scoreboard.',
                        'Restart',
                        () => startRound()
                      );
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#C6A15B] px-4 py-2.5 text-sm font-bold text-[#172B4D] shadow-md transition-colors hover:bg-[#E9C178]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Restart Game</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick(persisted.soundEnabled);
                        openConfirm(
                          'Reset All Scores?',
                          'Player X wins, Player O wins, and Draw counters will return to 0.',
                          'Reset Scores',
                          () => {
                            setPersisted((prev) => ({
                              ...prev,
                              scores: { X: 0, O: 0, draw: 0 },
                            }));
                            startRound();
                          }
                        );
                      }}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-[#F2EFE7] px-3 py-2 text-xs font-bold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Reset Scores</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick(persisted.soundEnabled);
                        setSettingsOpen(true);
                      }}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-[#F2EFE7] px-3 py-2 text-xs font-bold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      <span>Settings</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick(persisted.soundEnabled);
                      setScreen('home');
                    }}
                    className="min-h-[40px] w-full whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-white px-3 py-2 text-xs font-bold text-[#5A687C] transition-colors hover:bg-[#F8F6F0] dark:border-[#34476A] dark:bg-[#0E1624] dark:text-[#B4C7F1] dark:hover:bg-[#1D3052]"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Main Column: 3x3 Board & Match History */}
            <section className="space-y-5">
              <GameBoard
                board={board}
                gameResult={gameResult}
                isAiThinking={isAiThinking}
                onCellClick={handleCellClick}
                onShowResultPopup={() => setResultModalOpen(true)}
                playerNames={playerNames}
              />

              <article
                ref={historyRef}
                className="rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-xl dark:border-[#34476A] dark:bg-[#172B4D]"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h2 className="font-display text-base font-bold text-[#263244] dark:text-[#F8F6F0]">
                      Match History
                    </h2>
                    <div
                      role="tablist"
                      aria-label="Match History Scope"
                      className="flex rounded-lg bg-[#F2EFE7] p-1 dark:bg-[#0E1624]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={historyTab === 'session'}
                        onClick={() => setHistoryTab('session')}
                        className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                          historyTab === 'session'
                            ? 'bg-white text-[#172B4D] shadow-xs dark:bg-[#1D3052] dark:text-[#E9C178]'
                            : 'text-[#5A687C] hover:text-[#263244] dark:text-[#98ABD4] dark:hover:text-white'
                        }`}
                      >
                        Your Session ({persisted.history.length})
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={historyTab === 'global'}
                        onClick={() => setHistoryTab('global')}
                        className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                          historyTab === 'global'
                            ? 'bg-white text-[#172B4D] shadow-xs dark:bg-[#1D3052] dark:text-[#E9C178]'
                            : 'text-[#5A687C] hover:text-[#263244] dark:text-[#98ABD4] dark:hover:text-white'
                        }`}
                      >
                        Global Arena ({globalLeaderboard.totals.totalGames})
                      </button>
                    </div>
                  </div>

                  {historyTab === 'session' && persisted.history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick(persisted.soundEnabled);
                        openConfirm(
                          'Clear Match History?',
                          'Remove all saved match records from this browser?',
                          'Clear History',
                          () => setPersisted((prev) => ({ ...prev, history: [] }))
                        );
                      }}
                      className="whitespace-nowrap rounded-lg border border-[#E8E5DE] bg-[#F2EFE7] px-3 py-1.5 text-xs font-bold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
                    >
                      Clear History
                    </button>
                  )}
                </div>

                {historyTab === 'global' && globalLeaderboard.totals.totalGames > 0 && (
                  <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-[#EDF0FF] px-2 py-2 font-bold text-[#172B4D] dark:bg-[#1D3052] dark:text-[#B4C7F1]">
                      X Wins: <span className="font-score">{globalLeaderboard.totals.X}</span>
                    </div>
                    <div className="rounded-lg bg-[#F2EFE7] px-2 py-2 font-bold text-[#5A687C] dark:bg-[#0E1624] dark:text-[#98ABD4]">
                      Draws: <span className="font-score">{globalLeaderboard.totals.draw}</span>
                    </div>
                    <div className="rounded-lg bg-[#FFEFD7] px-2 py-2 font-bold text-[#937231] dark:bg-[#3A2D15] dark:text-[#E9C178]">
                      O Wins: <span className="font-score">{globalLeaderboard.totals.O}</span>
                    </div>
                  </div>
                )}

                {(() => {
                  const items =
                    historyTab === 'session' ? persisted.history : globalLeaderboard.matches;
                  if (items.length === 0) {
                    return (
                      <p className="py-4 text-center text-sm text-[#5A687C] dark:text-[#B4C7F1]">
                        {historyTab === 'session'
                          ? 'No matches played yet. Complete a round to record history.'
                          : 'No global matches recorded yet. Finish a round to set the first score.'}
                      </p>
                    );
                  }
                  return (
                    <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                      {items.map((item) => (
                        <div
                          key={`${historyTab}-${item.id}`}
                          className="flex items-center justify-between gap-4 rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] px-4 py-3 dark:border-[#34476A] dark:bg-[#0E1624]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#263244] dark:text-[#F8F6F0]">
                              {item.summary}
                            </p>
                            <p className="text-xs text-[#5A687C] dark:text-[#98ABD4]">
                              {item.modeLabel} · {item.moves} moves · {item.time}
                            </p>
                          </div>
                          <span
                            className={`whitespace-nowrap shrink-0 text-xs font-bold ${
                              item.winner === 'X'
                                ? 'text-[#172B4D] dark:text-[#B4C7F1]'
                                : item.winner === 'O'
                                  ? 'text-[#937231] dark:text-[#E9C178]'
                                  : 'text-[#5A687C] dark:text-[#98ABD4]'
                            }`}
                          >
                            {item.outcomeLabel}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </article>
            </section>
          </main>
        )}
      </div>

      {/* Modals */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        initialValues={{
          player1Name: persisted.player1Name,
          player2Name: persisted.player2Name,
          mode: persisted.mode,
          difficulty: persisted.difficulty,
          humanSymbol: persisted.humanSymbol,
          soundEnabled: persisted.soundEnabled,
          theme: persisted.theme,
        }}
        onSave={(values) => {
          soundFx.playClick(values.soundEnabled);
          setPersisted((prev) => ({
            ...prev,
            ...values,
          }));
          setSettingsOpen(false);
          startRound(values.mode, values.difficulty, values.humanSymbol);
        }}
      />

      <ResultModal
        open={resultModalOpen}
        gameResult={gameResult}
        playerNames={playerNames}
        scores={persisted.scores}
        onPlayAgain={() => {
          soundFx.playClick(persisted.soundEnabled);
          startRound();
        }}
        onViewBoard={() => {
          soundFx.playClick(persisted.soundEnabled);
          setResultModalOpen(false);
        }}
        onBackHome={() => {
          soundFx.playClick(persisted.soundEnabled);
          setResultModalOpen(false);
          setScreen('home');
        }}
      />

      <ConfirmModal
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
        onConfirm={() => {
          const fn = confirmDialog.onConfirm;
          setConfirmDialog((prev) => ({ ...prev, open: false }));
          fn();
        }}
      />
      </div>
    </MotionConfig>
  );
}
