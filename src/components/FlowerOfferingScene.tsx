import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useMusic } from '../context/MusicContext';

interface FlowerOfferingSceneProps {
  onAdvance: () => void;
}

export const FlowerOfferingScene: React.FC<FlowerOfferingSceneProps> = ({ onAdvance }) => {
  const prefersReducedMotion = useReducedMotion();
  const { startFromInteraction } = useMusic();
  const [settled, setSettled] = useState(false);
  const [interactiveReady, setInteractiveReady] = useState(false);
  const hasAdvancedRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  const triggerAdvance = () => {
    if (hasAdvancedRef.current) return;
    hasAdvancedRef.current = true;
    startFromInteraction();
    onAdvance();
  };

  useEffect(() => {
    const settleDelay = prefersReducedMotion ? 150 : 1650;
    const promptDelay = prefersReducedMotion ? 300 : 2850;

    const t1 = window.setTimeout(() => setSettled(true), settleDelay);
    const t2 = window.setTimeout(() => setInteractiveReady(true), promptDelay);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [prefersReducedMotion]);

  // Listen for downward scroll intent (wheel or touch swipe up) once bouquet settles
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!settled) return;
      if (e.deltaY > 14) {
        triggerAdvance();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!settled || touchStartYRef.current === null || e.touches.length !== 1) return;
      const deltaY = touchStartYRef.current - e.touches[0].clientY;
      // Swiping upward scrolls down to the next scene
      if (deltaY > 28) {
        triggerAdvance();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!settled) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        triggerAdvance();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [settled]);

  return (
    <motion.section
      key="flower-scene"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: prefersReducedMotion ? 1 : 0.98,
        transition: { duration: 0.75, ease: [0.4, 0, 0.2, 1] }
      }}
      className="ivory-surface relative flex min-h-[100dvh] w-full flex-col items-center justify-between overflow-hidden px-5 py-6 sm:py-10 select-none"
      aria-label="A flower offering for Maaji"
    >
      {/* Soft warm radial lighting behind the bouquet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 54%, rgba(255, 248, 232, 0.9) 0%, rgba(250, 245, 235, 0) 62%)'
        }}
      />

      {/* SCENE 1: Handwritten message above bouquet */}
      <header className="relative z-10 flex flex-col items-center pt-2 text-center sm:pt-4">
        <motion.h1
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={settled ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-handwritten m-0 text-[clamp(1.95rem,7vw,3.15rem)] font-semibold leading-tight text-[#3a2119]"
        >
          You deserve this, Maaji. 🤍
        </motion.h1>

        <motion.p
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={settled ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.85, delay: prefersReducedMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="font-handwritten mt-1.5 mb-0 text-[clamp(1.3rem,4.8vw,1.95rem)] font-medium text-[#6f4c3e]"
        >
          A little flower, just for you.
        </motion.p>
      </header>

      {/* SCENE 1 & 2: Hand offering the bouquet rising from bottom centre */}
      <div className="relative z-10 my-2 flex flex-1 w-full max-w-[390px] items-center justify-center">
        {/* Subtle warm ambient pulse behind flower once interactive */}
        {interactiveReady && !prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: [0.22, 0.45, 0.22], scale: [0.95, 1.05, 0.95] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute h-[48%] w-[62%] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(226, 178, 128, 0.45) 0%, rgba(250, 245, 235, 0) 72%)',
              transform: 'translateY(-10%)'
            }}
          />
        )}

        <motion.button
          type="button"
          onClick={triggerAdvance}
          aria-label="Touch the flower to continue to your letter"
          initial={
            prefersReducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: '38vh', scale: 0.93, rotate: 1.5 }
          }
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 1.85, ease: [0.19, 1, 0.22, 1] }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
          className="group relative flex items-center justify-center border-0 bg-transparent p-2 cursor-pointer touch-manipulation"
        >
          <motion.div
            animate={
              settled && !prefersReducedMotion
                ? { y: [0, -6, 0] }
                : undefined
            }
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
            className="relative flex items-center justify-center"
          >
            <img
              src="/media/bouquet-hand.png"
              alt="A hand offering a colorful flower bouquet wrapped in brown paper with a dark ribbon"
              className="h-[43dvh] max-h-[440px] min-h-[140px] w-auto max-w-[88vw] object-contain"
              style={{
                filter:
                  'drop-shadow(0 20px 26px rgba(68, 38, 22, 0.22)) drop-shadow(0 6px 10px rgba(68, 38, 22, 0.12))'
              }}
              draggable={false}
            />
          </motion.div>
        </motion.button>
      </div>

      {/* SCENE 2: Interactive transition prompt */}
      <footer className="relative z-10 flex flex-col items-center pb-2 text-center sm:pb-4">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={interactiveReady ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          <p className="font-serif-display m-0 text-[clamp(1.1rem,4.1vw,1.45rem)] italic font-medium text-[#573930]">
            A little something more awaits you...
          </p>

          <button
            type="button"
            onClick={triggerAdvance}
            className="font-ui mt-2.5 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#8b5e4b]/25 bg-white/65 px-5 py-2 text-xs font-medium tracking-[0.08em] uppercase text-[#6e4234] shadow-sm backdrop-blur-sm transition-colors hover:bg-white/90 active:scale-[0.98] cursor-pointer sm:text-[13px]"
          >
            <span>Touch the flower or scroll down</span>
            <motion.span
              aria-hidden="true"
              animate={prefersReducedMotion ? undefined : { y: [0, 3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              ↓
            </motion.span>
          </button>
        </motion.div>
      </footer>
    </motion.section>
  );
};
