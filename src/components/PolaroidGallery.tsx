import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MEMORY_PHOTOS } from '../data/letterContent';

export const PolaroidGallery: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % MEMORY_PHOTOS.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex]);

  const activePhoto = activeIndex !== null ? MEMORY_PHOTOS[activeIndex] : null;

  return (
    <section
      id="memories"
      aria-label="Captured memories"
      className="relative px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-[960px]">
        <div className="mb-8 text-center sm:mb-10">
          <p className="font-ui m-0 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#e6c9a2]/80">
            Captured Moments
          </p>
          <h2 className="font-handwritten mt-2 mb-0 text-[clamp(2rem,7vw,3rem)] font-semibold text-[#faf1e3]">
            Little Moments Together
          </h2>
          <p className="font-serif-body mt-2 mb-0 text-sm text-[#e6d5c3]/80 sm:text-base">
            Tap any photograph to view it closer
          </p>
        </div>

        {/* Responsive Polaroid grid: 1 col mobile -> balanced 2x2 grid sm/lg */}
        <div className="mx-auto grid max-w-[340px] grid-cols-1 gap-7 sm:max-w-[700px] sm:grid-cols-2 sm:gap-8">
          {MEMORY_PHOTOS.map((photo, idx) => (
            <motion.div
              key={photo.id}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: prefersReducedMotion ? 0 : idx * 0.06 }}
              className="flex justify-center"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                style={{
                  transform: prefersReducedMotion ? undefined : `rotate(${photo.tilt}deg)`
                }}
                className="polaroid-shadow group w-full max-w-[310px] rounded-[3px] border-0 bg-[#fcf8f0] p-3 pb-5 text-left transition-transform duration-300 hover:scale-[1.02] hover:rotate-0 active:scale-[0.98] cursor-pointer sm:p-3.5 sm:pb-6"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#eadfce]">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="font-handwritten mt-3.5 mb-0 text-center text-[1.35rem] leading-snug text-[#3d2620]">
                  {photo.caption}
                </p>
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox modal */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-[540px] flex-col items-center rounded-[6px] bg-[#fcf8f0] p-3 pb-5 shadow-2xl sm:p-4 sm:pb-6"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close photograph"
                className="absolute -top-12 right-0 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white hover:bg-black/80 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[68dvh] w-full rounded-[3px] object-contain bg-[#1b0b0d]"
              />

              <p className="font-handwritten mt-3.5 mb-0 text-center text-[1.55rem] text-[#3d2620]">
                {activePhoto.caption}
              </p>

              <div className="mt-3 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((activeIndex - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length)
                  }
                  aria-label="Previous photograph"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#5e3830]/25 bg-white text-[#3d2620] hover:bg-[#f2e7d7] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="font-ui text-xs font-medium text-[#6f5149]">
                  {activeIndex + 1} / {MEMORY_PHOTOS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % MEMORY_PHOTOS.length)}
                  aria-label="Next photograph"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#5e3830]/25 bg-white text-[#3d2620] hover:bg-[#f2e7d7] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
