import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Film } from 'lucide-react';
import { MEMORY_VIDEOS } from '../data/letterContent';
import { useMusic } from '../context/MusicContext';

export const VideosSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { notifyMediaPlay, notifyMediaEnded, registerStopMediaListener } = useMusic();
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const unsubscribers = MEMORY_VIDEOS.map((vid, idx) =>
      registerStopMediaListener(`video:${vid.id}`, () => {
        const el = videoRefs.current[idx];
        if (el && !el.paused) {
          el.pause();
        }
      })
    );
    return () => unsubscribers.forEach((unsub) => unsub());
  }, [registerStopMediaListener]);

  const handlePlay = (activeIdx: number, id: string) => {
    videoRefs.current.forEach((vid, idx) => {
      if (idx !== activeIdx && vid && !vid.paused) {
        vid.pause();
      }
    });
    notifyMediaPlay('video', id);
  };

  return (
    <section
      id="videos"
      aria-label="Memory videos"
      className="relative px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-[820px]">
        <div className="mb-8 text-center sm:mb-10">
          <p className="font-ui m-0 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#e6c9a2]/80">
            Moving Memories
          </p>
          <h2 className="font-handwritten mt-2 mb-0 text-[clamp(2rem,7vw,3rem)] font-semibold text-[#faf1e3]">
            Moments in Motion
          </h2>
          <p className="font-serif-body mt-2 mb-0 text-sm text-[#e6d5c3]/80 sm:text-base">
            Press play whenever you want to watch
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-8">
          {MEMORY_VIDEOS.map((vid, idx) => (
            <motion.div
              key={vid.id}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: prefersReducedMotion ? 0 : idx * 0.08 }}
              className="overflow-hidden rounded-[12px] border border-[#e6c9a2]/25 bg-[#23060a]/85 p-3 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.65)] backdrop-blur-sm sm:p-4"
            >
              <div className="mb-2.5 flex items-center gap-2.5 px-1">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e6c9a2]/15 text-[#e6c9a2]">
                  <Film className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-serif-display m-0 truncate text-lg font-semibold text-[#faf1e3]">
                    {vid.title}
                  </h3>
                  <p className="font-ui m-0 truncate text-xs text-[#d6bfa9]/75">{vid.subtitle}</p>
                </div>
              </div>

              <div className="relative w-full overflow-hidden rounded-[8px] bg-black">
                <video
                  ref={(el) => {
                    videoRefs.current[idx] = el;
                  }}
                  src={vid.src}
                  controls
                  playsInline
                  preload="metadata"
                  onPlay={() => handlePlay(idx, vid.id)}
                  onEnded={() => notifyMediaEnded('video', vid.id)}
                  className="block max-h-[65dvh] w-full object-contain"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
