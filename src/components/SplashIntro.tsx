import { useEffect } from 'react';
import { motion } from 'motion/react';
import { GameLogo } from './GameLogo';

interface SplashIntroProps {
  onComplete: () => void;
  durationMs?: number;
}

export function SplashIntro({ onComplete, durationMs = 8000 }: SplashIntroProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [durationMs, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#172B4D] px-6 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="NAMM GAME startup introduction"
    >
      {/* Classic Oxford Navy & Gold geometric rings */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1.05, opacity: 0.28 }}
          transition={{ duration: 7.5, ease: 'easeOut' }}
          className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#C6A15B] sm:h-[460px] sm:w-[460px]"
        />
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.14 }}
          transition={{ duration: 7.8, ease: 'easeOut' }}
          className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E9C178] sm:h-[620px] sm:w-[620px]"
        />
      </div>

      {/* Centered Logo & Tagline */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0.72, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex items-center justify-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, ease: 'linear' }}
            aria-hidden="true"
            className="absolute -inset-3 rounded-3xl border border-dashed border-[#C6A15B]/65"
          />
          <GameLogo size={172} className="rounded-2xl border-[3px] shadow-2xl" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18, letterSpacing: '0.32em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.2em' }}
          transition={{ delay: 0.45, duration: 0.9, ease: 'easeOut' }}
          className="mt-7 font-display text-3xl font-extrabold text-[#E9C178] sm:text-4xl"
        >
          NAMM GAME
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.7, ease: 'easeOut' }}
          className="mt-2 font-display text-base font-bold tracking-wide text-[#F8F6F0]/90 sm:text-lg"
        >
          TIC TAC TOE · Classic Strategy Arena
        </motion.p>

        {/* 5-Second Progress Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mt-7 w-60 overflow-hidden rounded-full bg-white/15 p-0.5 sm:w-72"
          aria-hidden="true"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: durationMs / 1000, ease: 'linear' }}
            style={{ transformOrigin: 'left' }}
            className="h-1.5 w-full rounded-full bg-[#C6A15B]"
          />
        </motion.div>

        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.85 }}
          transition={{ delay: 1.4, duration: 0.4 }}
          onClick={onComplete}
          className="mt-6 rounded-lg border border-[#C6A15B]/45 bg-white/5 px-4 py-1.5 text-xs font-semibold text-[#F8F6F0] transition-colors hover:bg-[#C6A15B] hover:text-[#172B4D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9C178]"
        >
          Skip Intro
        </motion.button>
      </div>
    </motion.div>
  );
}
