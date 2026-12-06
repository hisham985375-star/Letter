import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useMusic } from '../context/MusicContext';

interface FloatingMusicControlProps {
  theme: 'ivory' | 'burgundy';
}

export const FloatingMusicControl: React.FC<FloatingMusicControlProps> = ({ theme }) => {
  const prefersReducedMotion = useReducedMotion();
  const { hasStarted, isPlaying, isMuted, isDuckedForMedia, togglePlay, toggleMute } = useMusic();

  // Only reveal the floating music widget after the visitor begins the experience
  if (!hasStarted && !isPlaying) {
    return null;
  }

  const isIvory = theme === 'ivory';

  return (
    <motion.aside
      initial={{ opacity: 0, y: 16, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Background music controls"
      className="fixed right-3.5 bottom-[max(0.875rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-1.5 rounded-full border p-1 shadow-[0_10px_28px_rgba(0,0,0,0.32)] backdrop-blur-md sm:right-6 sm:bottom-6"
      style={{
        backgroundColor: isIvory ? 'rgba(255, 252, 246, 0.88)' : 'rgba(34, 6, 11, 0.86)',
        borderColor: isIvory ? 'rgba(110, 66, 52, 0.22)' : 'rgba(230, 201, 162, 0.3)',
        color: isIvory ? '#4a2920' : '#f7e7cf'
      }}
    >
      {/* Mute / Unmute button */}
      <motion.button
        type="button"
        onClick={toggleMute}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
        aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
        title={isMuted ? 'Unmute music' : 'Mute music'}
        className="flex h-10 w-10 items-center justify-center rounded-full border-0 bg-transparent transition-colors hover:bg-black/5 cursor-pointer touch-manipulation"
        style={{ color: 'inherit' }}
      >
        {isMuted ? <VolumeX className="h-4 w-4 opacity-75" /> : <Volume2 className="h-4 w-4" />}
      </motion.button>

      {/* Main Play / Pause circular button with subtle animated sound-wave */}
      <motion.button
        type="button"
        onClick={togglePlay}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        title="Oud Instrumental — Andy R. Jordan (CC BY-SA 3.0)"
        className="relative flex h-11 w-11 items-center justify-center rounded-full border-0 shadow-sm cursor-pointer touch-manipulation"
        style={{
          backgroundColor: isIvory ? '#6a1b26' : '#e6c9a2',
          color: isIvory ? '#fcf7ee' : '#2d080d'
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isPlaying && !isMuted ? (
            <motion.span
              key="playing"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-end gap-[3px] h-4"
              aria-hidden="true"
            >
              {[0, 1, 2].map((bar) => (
                <motion.span
                  key={bar}
                  className="w-[2.5px] rounded-full bg-current"
                  animate={
                    prefersReducedMotion
                      ? { height: 10 }
                      : { height: [5, 15, 7, 13, 5] }
                  }
                  transition={{
                    duration: 1.15,
                    repeat: Infinity,
                    delay: bar * 0.22,
                    ease: 'easeInOut'
                  }}
                />
              ))}
            </motion.span>
          ) : isDuckedForMedia ? (
            <motion.span
              key="ducked"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center"
            >
              <Music className="h-4 w-4" />
            </motion.span>
          ) : (
            <motion.span
              key="paused"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center justify-center"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </motion.aside>
  );
};
