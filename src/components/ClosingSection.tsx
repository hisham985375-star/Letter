import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

interface ClosingSectionProps {
  onReplay: () => void;
}

export const ClosingSection: React.FC<ClosingSectionProps> = ({ onReplay }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <footer className="relative px-4 pt-8 pb-24 text-center sm:px-6 sm:pt-12 sm:pb-24">
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.75 }}
        className="mx-auto max-w-[540px] rounded-[16px] border border-[#e6c9a2]/25 bg-[#23060a]/80 px-6 py-9 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.65)] backdrop-blur-sm sm:px-10"
      >
        <p className="font-handwritten m-0 text-[clamp(1.9rem,6.8vw,2.75rem)] font-semibold text-[#faf1e3]">
          Always in my duas, Maaji. 🤍
        </p>
        <p className="font-serif-body mt-3 mb-7 text-sm leading-relaxed text-[#e6d5c3]/85 sm:text-base">
          May this little corner always remind you how deeply valued you are.
        </p>

        <button
          type="button"
          onClick={onReplay}
          className="font-ui inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#e6c9a2]/35 bg-[#e6c9a2]/12 px-6 py-2.5 text-xs font-medium tracking-[0.1em] uppercase text-[#f6e4c8] transition-colors hover:bg-[#e6c9a2]/22 active:scale-[0.98] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Replay Opening</span>
        </button>
      </motion.div>
    </footer>
  );
};
