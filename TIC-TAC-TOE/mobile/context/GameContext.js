import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkGameResult, getComputerMove } from '../utils/gameLogic';
import { playSound, releaseAllSounds, triggerHaptic } from '../utils/soundManager';
import { THEMES } from '../utils/theme';

const STORAGE_KEY = 'ttt_ultimate_mobile_v1';

const INITIAL_SETTINGS = {
  themeMode: 'light',
  soundEnabled: true,
  hapticsEnabled: true,
  mode: 'ai',
  difficulty: 'medium',
  player1Name: 'Player 1',
  player2Name: 'Player 2',
  humanSymbol: 'X',
  scores: { X: 0, O: 0, draw: 0 },
  history: []
};

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [gameResult, setGameResult] = useState({ status: 'ongoing', winner: null, line: null });
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [roundId, setRoundId] = useState(1);

  const aiTimerRef = useRef(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setSettings({
            ...INITIAL_SETTINGS,
            ...parsed,
            scores: { ...INITIAL_SETTINGS.scores, ...(parsed.scores || {}) },
            history: Array.isArray(parsed.history) ? parsed.history : []
          });
        }
      } catch {
        // Fallback to defaults
      } finally {
        setIsLoaded(true);
      }
    })();

    return () => {
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
      releaseAllSounds();
    };
  }, []);

  const persist = async (nextSettings) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
    } catch {
      // Ignore storage write failure
    }
  };

  const updateSettings = (partial) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      persist(next);
      return next;
    });
  };

  const toggleTheme = () => {
    playSound('click', settingsRef.current.soundEnabled);
    updateSettings({ themeMode: settings.themeMode === 'light' ? 'dark' : 'light' });
  };

  const toggleSound = () => {
    const nextSound = !settings.soundEnabled;
    if (nextSound) playSound('click', true);
    updateSettings({ soundEnabled: nextSound });
  };

  const getPlayerNames = (overrideSettings = settingsRef.current) => {
    if (overrideSettings.mode === 'ai') {
      const human = (overrideSettings.player1Name || 'Player 1').trim() || 'Player 1';
      return overrideSettings.humanSymbol === 'X' ? { X: human, O: 'RoboMind AI' } : { X: 'RoboMind AI', O: human };
    }
    return {
      X: (overrideSettings.player1Name || 'Player 1').trim() || 'Player 1',
      O: (overrideSettings.player2Name || 'Player 2').trim() || 'Player 2'
    };
  };

  const finalizeRound = (finalBoard, result) => {
    const active = settingsRef.current;
    const names = getPlayerNames(active);
    const movesCount = finalBoard.filter((c) => c !== null).length;

    const nextScores = { ...active.scores };
    if (result.status === 'win') {
      nextScores[result.winner] += 1;
      playSound('win', active.soundEnabled);
      triggerHaptic('success', active.hapticsEnabled);
    } else {
      nextScores.draw += 1;
      playSound('draw', active.soundEnabled);
      triggerHaptic('warning', active.hapticsEnabled);
    }

    const modeLabel = active.mode === 'ai' ? `vs AI (${active.difficulty})` : 'Two Player';
    const summary =
      result.status === 'win'
        ? `${names[result.winner]} defeated ${names[result.winner === 'X' ? 'O' : 'X']}`
        : `${names.X} tied with ${names.O}`;
    const badge = result.status === 'win' ? `${result.winner} Won` : 'Draw';

    const entry = {
      id: String(Date.now()),
      summary,
      modeLabel,
      moves: movesCount,
      winner: result.winner || 'draw',
      badge,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const nextHistory = [entry, ...active.history].slice(0, 25);
    updateSettings({ scores: nextScores, history: nextHistory });
  };

  const scheduleAiMoveIfNeeded = (nextBoard, nextTurn, activeSettings = settingsRef.current) => {
    if (activeSettings.mode !== 'ai') return;
    const aiSymbol = activeSettings.humanSymbol === 'X' ? 'O' : 'X';
    if (nextTurn !== aiSymbol) return;

    setIsAiThinking(true);
    if (aiTimerRef.current) clearTimeout(aiTimerRef.current);

    aiTimerRef.current = setTimeout(() => {
      setIsAiThinking(false);
      const moveIdx = getComputerMove(nextBoard, aiSymbol, activeSettings.difficulty);
      if (moveIdx === null) return;

      const updatedBoard = nextBoard.slice();
      updatedBoard[moveIdx] = aiSymbol;

      playSound(aiSymbol === 'X' ? 'moveX' : 'moveO', activeSettings.soundEnabled);
      triggerHaptic('light', activeSettings.hapticsEnabled);

      const res = checkGameResult(updatedBoard);
      setBoard(updatedBoard);
      setGameResult(res);

      if (res.status !== 'ongoing') {
        finalizeRound(updatedBoard, res);
      } else {
        setCurrentPlayer(aiSymbol === 'X' ? 'O' : 'X');
      }
    }, 430);
  };

  const makeMove = (index) => {
    if (isAiThinking || gameResult.status !== 'ongoing' || board[index] !== null) return;

    const active = settingsRef.current;
    const updatedBoard = board.slice();
    updatedBoard[index] = currentPlayer;

    playSound(currentPlayer === 'X' ? 'moveX' : 'moveO', active.soundEnabled);
    triggerHaptic('medium', active.hapticsEnabled);

    const res = checkGameResult(updatedBoard);
    setBoard(updatedBoard);
    setGameResult(res);

    if (res.status !== 'ongoing') {
      finalizeRound(updatedBoard, res);
    } else {
      const nextTurn = currentPlayer === 'X' ? 'O' : 'X';
      setCurrentPlayer(nextTurn);
      scheduleAiMoveIfNeeded(updatedBoard, nextTurn, active);
    }
  };

  const startNewRound = (overrideMode = null, overrideDifficulty = null) => {
    if (aiTimerRef.current) clearTimeout(aiTimerRef.current);

    const nextSettings = {
      ...settingsRef.current,
      ...(overrideMode ? { mode: overrideMode } : {}),
      ...(overrideDifficulty ? { difficulty: overrideDifficulty } : {})
    };

    if (overrideMode || overrideDifficulty) {
      updateSettings({
        ...(overrideMode ? { mode: overrideMode } : {}),
        ...(overrideDifficulty ? { difficulty: overrideDifficulty } : {})
      });
    }

    const freshBoard = Array(9).fill(null);
    setBoard(freshBoard);
    setCurrentPlayer('X');
    setGameResult({ status: 'ongoing', winner: null, line: null });
    setIsAiThinking(false);
    setRoundId((prev) => prev + 1);

    scheduleAiMoveIfNeeded(freshBoard, 'X', nextSettings);
  };

  const resetScores = () => {
    updateSettings({ scores: { X: 0, O: 0, draw: 0 } });
    startNewRound();
  };

  const clearHistory = () => {
    updateSettings({ history: [] });
  };

  const theme = THEMES[settings.themeMode] || THEMES.light;
  const playerNames = getPlayerNames(settings);

  return (
    <GameContext.Provider
      value={{
        isLoaded,
        theme,
        settings,
        playerNames,
        board,
        currentPlayer,
        gameResult,
        isAiThinking,
        roundId,
        makeMove,
        startNewRound,
        resetScores,
        clearHistory,
        updateSettings,
        toggleTheme,
        toggleSound
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
