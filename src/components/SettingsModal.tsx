import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Difficulty, GameMode, PlayerSymbol } from '../utils/gameLogic';
import type { ThemeMode } from '../types/game';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  initialValues: {
    player1Name: string;
    player2Name: string;
    mode: GameMode;
    difficulty: Difficulty;
    humanSymbol: PlayerSymbol;
    soundEnabled: boolean;
    theme: ThemeMode;
  };
  onSave: (values: {
    player1Name: string;
    player2Name: string;
    mode: GameMode;
    difficulty: Difficulty;
    humanSymbol: PlayerSymbol;
    soundEnabled: boolean;
    theme: ThemeMode;
  }) => void;
}

export function SettingsModal({ open, onClose, initialValues, onSave }: SettingsModalProps) {
  const [player1Name, setPlayer1Name] = useState(initialValues.player1Name);
  const [player2Name, setPlayer2Name] = useState(initialValues.player2Name);
  const [mode, setMode] = useState<GameMode>(initialValues.mode);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialValues.difficulty);
  const [humanSymbol, setHumanSymbol] = useState<PlayerSymbol>(initialValues.humanSymbol);
  const [soundEnabled, setSoundEnabled] = useState(initialValues.soundEnabled);
  const [theme, setTheme] = useState<ThemeMode>(initialValues.theme);

  useEffect(() => {
    if (open) {
      setPlayer1Name(initialValues.player1Name);
      setPlayer2Name(initialValues.player2Name);
      setMode(initialValues.mode);
      setDifficulty(initialValues.difficulty);
      setHumanSymbol(initialValues.humanSymbol);
      setSoundEnabled(initialValues.soundEnabled);
      setTheme(initialValues.theme);
    }
  }, [open, initialValues]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      player1Name: player1Name.trim() || 'Player 1',
      player2Name: player2Name.trim() || 'Player 2',
      mode,
      difficulty,
      humanSymbol,
      soundEnabled,
      theme,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0E1624]/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-2xl dark:border-[#34476A] dark:bg-[#172B4D]">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="settings-modal-title" className="font-display text-xl font-bold text-[#263244] dark:text-[#F8F6F0]">
            Game Settings &amp; Player Profiles
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2EFE7] text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className={`grid gap-3 ${mode === 'pvp' ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
            <div>
              <label
                htmlFor="p1-name-input"
                className="mb-1.5 block text-xs font-semibold text-[#5A687C] dark:text-[#B4C7F1]"
              >
                Player 1 Name
              </label>
              <input
                id="p1-name-input"
                type="text"
                maxLength={16}
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                placeholder="Player 1"
                className="w-full rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] px-3.5 py-2.5 text-sm font-medium text-[#263244] outline-none focus:border-[#172B4D] dark:border-[#34476A] dark:bg-[#0E1624] dark:text-[#F8F6F0] dark:focus:border-[#E9C178]"
              />
            </div>

            {mode === 'pvp' && (
              <div>
                <label
                  htmlFor="p2-name-input"
                  className="mb-1.5 block text-xs font-semibold text-[#5A687C] dark:text-[#B4C7F1]"
                >
                  Player 2 Name
                </label>
                <input
                  id="p2-name-input"
                  type="text"
                  maxLength={16}
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  placeholder="Player 2"
                  className="w-full rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] px-3.5 py-2.5 text-sm font-medium text-[#263244] outline-none focus:border-[#172B4D] dark:border-[#34476A] dark:bg-[#0E1624] dark:text-[#F8F6F0] dark:focus:border-[#E9C178]"
                />
              </div>
            )}
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#5A687C] dark:text-[#B4C7F1]">
              Game Mode
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F2EFE7] p-1.5 dark:bg-[#0E1624]">
              <button
                type="button"
                onClick={() => setMode('ai')}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'ai'
                    ? 'bg-white text-[#172B4D] shadow-xs dark:bg-[#1D3052] dark:text-[#F8F6F0]'
                    : 'text-[#5A687C] hover:text-[#263244] dark:text-[#98ABD4] dark:hover:text-white'
                }`}
              >
                Single Player (AI)
              </button>
              <button
                type="button"
                onClick={() => setMode('pvp')}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'pvp'
                    ? 'bg-white text-[#172B4D] shadow-xs dark:bg-[#1D3052] dark:text-[#F8F6F0]'
                    : 'text-[#5A687C] hover:text-[#263244] dark:text-[#98ABD4] dark:hover:text-white'
                }`}
              >
                Two Player
              </button>
            </div>
          </div>

          {mode === 'ai' && (
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#5A687C] dark:text-[#B4C7F1]">
                Computer Difficulty
              </span>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F2EFE7] p-1.5 dark:bg-[#0E1624]">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      difficulty === level
                        ? 'bg-white text-[#172B4D] shadow-xs dark:bg-[#1D3052] dark:text-[#E9C178]'
                        : 'text-[#5A687C] hover:text-[#263244] dark:text-[#98ABD4] dark:hover:text-white'
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#5A687C] dark:text-[#B4C7F1]">
              {mode === 'ai' ? 'Choose Your Mark' : 'Player 1 Mark'}
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F2EFE7] p-1.5 dark:bg-[#0E1624]">
              <button
                type="button"
                onClick={() => setHumanSymbol('X')}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  humanSymbol === 'X'
                    ? 'bg-white text-[#172B4D] shadow-xs dark:bg-[#1D3052] dark:text-[#B4C7F1]'
                    : 'text-[#5A687C] hover:text-[#263244] dark:text-[#98ABD4] dark:hover:text-white'
                }`}
              >
                X (Navy) · Goes First
              </button>
              <button
                type="button"
                onClick={() => setHumanSymbol('O')}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  humanSymbol === 'O'
                    ? 'bg-white text-[#937231] shadow-xs dark:bg-[#3A2D15] dark:text-[#E9C178]'
                    : 'text-[#5A687C] hover:text-[#263244] dark:text-[#98ABD4] dark:hover:text-white'
                }`}
              >
                O (Gold) · Goes Second
              </button>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] px-4 py-3 dark:border-[#34476A] dark:bg-[#0E1624]">
              <span className="text-sm font-semibold text-[#263244] dark:text-[#F8F6F0]">
                Sound Effects
              </span>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#172B4D] dark:accent-[#C6A15B]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E8E5DE] bg-[#F8F6F0] px-4 py-3 dark:border-[#34476A] dark:bg-[#0E1624]">
              <span className="text-sm font-semibold text-[#263244] dark:text-[#F8F6F0]">
                Dark Mode Theme
              </span>
              <input
                type="checkbox"
                checked={theme === 'dark'}
                onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')}
                className="h-4 w-4 accent-[#172B4D] dark:accent-[#C6A15B]"
              />
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-[#F2EFE7] px-4 py-2.5 text-sm font-semibold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="whitespace-nowrap rounded-xl bg-[#172B4D] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1D3052] dark:bg-[#C6A15B] dark:text-[#172B4D] dark:hover:bg-[#E9C178]"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
