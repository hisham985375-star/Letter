import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  FEATURED_LETTER_PHOTO,
  LETTER_GREETING,
  LETTER_PARAGRAPHS,
  LETTER_SIGNOFF_LINE,
  LETTER_SIGNATURE
} from '../data/letterContent';

export const FloralLetterSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [zoomed, setZoomed] = useState(false);

  return (
    <section
      id="letter"
      aria-label="Personal letter for Maaji"
      className="relative px-3.5 pt-8 pb-8 sm:px-6 sm:pt-14 sm:pb-12"
    >
      <motion.article
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 26, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto w-full max-w-[680px] overflow-hidden rounded-[6px] bg-white shadow-[0_28px_70px_-14px_rgba(0,0,0,0.65)]"
      >
        {/* Top-left floral decoration (exact proportions from 1000232723.jpg) */}
        <img
          src="/media/floral-top.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-0 h-auto w-[48%] max-w-[290px] select-none sm:w-[42%]"
          draggable={false}
        />

        {/* Bottom-right floral decoration (exact proportions from 1000232723.jpg) */}
        <img
          src="/media/floral-bottom.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 z-0 h-auto w-[50%] max-w-[305px] select-none sm:w-[44%]"
          draggable={false}
        />

        {/* Subtle inner paper border frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[4px] border border-[#e7c7cc]/45 sm:inset-5"
        />

        {/* Central writing space — extends vertically with zero text cutoff */}
        <div className="relative z-10 px-6 pt-28 pb-32 sm:px-14 sm:pt-36 sm:pb-40">
          <h2 className="font-handwritten m-0 mb-6 text-[clamp(2rem,7vw,2.85rem)] font-bold leading-tight text-[#331b17]">
            {LETTER_GREETING}
          </h2>

          <div className="font-serif-body space-y-5 text-[16px] leading-[1.82] text-[#2e1e1b] sm:text-[17.5px] sm:leading-[1.88]">
            {LETTER_PARAGRAPHS.map((para, index) => (
              <p
                key={index}
                className={`m-0 ${para.bold ? 'font-semibold text-[#291311]' : 'font-normal'}`}
              >
                {para.text}
                {para.emojiSuffix ? <span className="font-normal">{para.emojiSuffix}</span> : null}
              </p>
            ))}
          </div>

          <div className="mt-9 pt-2 text-left">
            <p className="font-handwritten m-0 text-[clamp(1.55rem,5.4vw,2rem)] font-semibold text-[#472520]">
              {LETTER_SIGNOFF_LINE}
            </p>
            <p className="font-handwritten mt-1 mb-0 text-[clamp(1.85rem,6.5vw,2.45rem)] font-bold text-[#331b17]">
              {LETTER_SIGNATURE}
            </p>
          </div>
        </div>
      </motion.article>

      {/* Featured Polaroid keepsake placed right near the letter */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 mx-auto mt-8 flex max-w-[680px] justify-center sm:mt-9"
      >
        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label="View featured memory photograph"
          style={{
            transform: prefersReducedMotion ? undefined : `rotate(${FEATURED_LETTER_PHOTO.tilt}deg)`
          }}
          className="polaroid-shadow group relative w-[min(86vw,340px)] rounded-[3px] border-0 bg-[#fcf8f0] p-3 pb-5 text-center transition-transform duration-300 hover:scale-[1.02] hover:rotate-0 active:scale-[0.98] cursor-pointer sm:w-[360px] sm:p-3.5 sm:pb-6"
        >
          {/* Delicate translucent tape accent */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-1.5deg] rounded-[2px] bg-[#f1e1c4]/75 shadow-sm backdrop-blur-[1px]"
          />
          <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#eadfce]">
            <img
              src={FEATURED_LETTER_PHOTO.src}
              alt={FEATURED_LETTER_PHOTO.alt}
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
          <p className="font-handwritten mt-3.5 mb-0 text-[1.45rem] leading-snug text-[#3d2620]">
            {FEATURED_LETTER_PHOTO.caption}
          </p>
        </button>
      </motion.div>

      <AnimatePresence>
        {zoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={FEATURED_LETTER_PHOTO.caption}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-[540px] flex-col items-center rounded-[6px] bg-[#fcf8f0] p-3 pb-5 shadow-2xl sm:p-4 sm:pb-6"
            >
              <button
                type="button"
                onClick={() => setZoomed(false)}
                aria-label="Close photograph"
                className="absolute -top-12 right-0 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white hover:bg-black/80 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={FEATURED_LETTER_PHOTO.src}
                alt={FEATURED_LETTER_PHOTO.alt}
                className="max-h-[70dvh] w-full rounded-[3px] object-contain bg-[#1b0b0d]"
              />
              <p className="font-handwritten mt-3.5 mb-0 text-center text-[1.55rem] text-[#3d2620]">
                {FEATURED_LETTER_PHOTO.caption}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
