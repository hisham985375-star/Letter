import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface EnvelopeSceneProps {
  onComplete: () => void;
}

type EnvelopePhase =
  | 'enter'      // Scene 3: Envelope zooms/fades in with "To Maaji, With Love – Hisham"
  | 'sealLift'   // Step 1: Wax seal lifts off the paper
  | 'flapOpen'   // Steps 2-3: Flap opens upward, inside of envelope visible
  | 'cardSlide'  // Steps 4-5: Cream card appears inside pocket and slides upward
  | 'cardEmerge' // Steps 6-7: Card clears envelope, envelope recedes, card unfolds naturally
  | 'handoff';   // Step 8: Seamless crossfade into Scene 5 white floral stationery

export const EnvelopeScene: React.FC<EnvelopeSceneProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<EnvelopePhase>('enter');
  const [flapBehindCard, setFlapBehindCard] = useState(false);
  const [cardInFront, setCardInFront] = useState(false);
  const sequenceStartedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const startOpeningSequence = () => {
    if (sequenceStartedRef.current) return;
    sequenceStartedRef.current = true;
    clearTimers();

    if (prefersReducedMotion) {
      setPhase('cardEmerge');
      setFlapBehindCard(true);
      setCardInFront(true);
      timersRef.current.push(
        window.setTimeout(() => setPhase('handoff'), 500),
        window.setTimeout(() => onComplete(), 850)
      );
      return;
    }

    // 1. Wax seal lifts
    setPhase('sealLift');

    // 2-3. Envelope flap opens upwards & inside becomes visible
    timersRef.current.push(
      window.setTimeout(() => setPhase('flapOpen'), 580),
      // Once flap passes ~90deg, push flap behind the inner card layer
      window.setTimeout(() => setFlapBehindCard(true), 1040),
      // 4-5. Cream letter card slides upward from inside the pocket
      window.setTimeout(() => setPhase('cardSlide'), 1620),
      // 6-7. Card clears pocket, moves to front, unfolds naturally
      window.setTimeout(() => {
        setCardInFront(true);
        setPhase('cardEmerge');
      }, 2820),
      // 8. Transition into Scene 5 white floral stationery
      window.setTimeout(() => setPhase('handoff'), 3980),
      window.setTimeout(() => onComplete(), 4560)
    );
  };

  useEffect(() => {
    const autoStart = window.setTimeout(
      () => startOpeningSequence(),
      prefersReducedMotion ? 700 : 1950
    );
    timersRef.current.push(autoStart);

    return () => clearTimers();
  }, [prefersReducedMotion]);

  const isOpened = phase !== 'enter';
  const isFlapOpen =
    phase === 'flapOpen' ||
    phase === 'cardSlide' ||
    phase === 'cardEmerge' ||
    phase === 'handoff';
  const isCardSliding =
    phase === 'cardSlide' || phase === 'cardEmerge' || phase === 'handoff';
  const isEmerging = phase === 'cardEmerge' || phase === 'handoff';

  return (
    <motion.section
      key="envelope-scene"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeInOut' } }}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-6 select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 44%, #4f111a 0%, #340910 58%, #210408 100%)'
      }}
      aria-label="Opening the letter from Hisham"
    >
      {/* SCENE 3: Title above envelope */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
        animate={{
          opacity: isEmerging ? 0 : 1,
          y: isCardSliding ? -18 : 0
        }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none relative z-30 mb-5 text-center sm:mb-7"
      >
        <p className="font-handwritten m-0 text-[clamp(1.6rem,5.8vw,2.5rem)] font-semibold tracking-wide text-[#f6e6cd] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
          To Maaji, With Love – Hisham
        </p>
      </motion.div>

      {/* SCENE 3 & 4: Envelope + 3D Flap + Wax Seal + Emerging Card */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.86 }}
        animate={{
          opacity: phase === 'handoff' ? 0 : 1,
          scale: 1,
          y: isCardSliding && !isEmerging ? 48 : isFlapOpen && !isEmerging ? 36 : 0
        }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex items-center justify-center"
      >
        {/* Envelope geometry wrapper matching 1080x1420 slice of 1000232721.jpg */}
        <div className="envelope-perspective relative w-[min(64vw,42dvh,295px)] aspect-[108/142]">
          {/* Envelope outer shadow & body container (fades away once card emerges completely) */}
          <motion.div
            animate={{
              opacity: isEmerging ? 0 : 1,
              y: isEmerging ? 72 : 0,
              scale: isEmerging ? 0.92 : 1
            }}
            transition={{ duration: 0.75, ease: [0.4, 0, 0.2, 1] }}
            className="envelope-perspective preserve-3d relative h-full w-full"
          >
            {/* LAYER 1: Inside of envelope (visible when top flap opens) */}
            <div
              className="absolute inset-0 overflow-hidden rounded-[6px]"
              style={{
                zIndex: 1,
                background:
                  'linear-gradient(180deg, #27070c 0%, #3a0c13 38%, #2e080e 100%)',
                boxShadow:
                  '0 28px 60px -12px rgba(0, 0, 0, 0.75), inset 0 10px 26px rgba(0, 0, 0, 0.6)'
              }}
            >
              {/* Subtle inner envelope V-lining */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[40%]"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 0%, rgba(112, 28, 40, 0.38) 0%, rgba(30, 5, 9, 0.9) 85%)'
                }}
              />
            </div>

            {/* LAYER 2: Cream Letter Card — strictly clipped above bottom (bottom: 4%) so it NEVER pokes out the bottom */}
            <div
              className="pointer-events-none absolute inset-x-[6%] bottom-[4%]"
              style={{
                top: '-120%',
                zIndex: cardInFront ? 20 : 2,
                overflow: cardInFront ? 'visible' : 'hidden'
              }}
            >
              <motion.div
                initial={false}
                animate={
                  phase === 'enter' || phase === 'sealLift'
                    ? { y: '4%', scaleX: 0.98, scaleY: 0.98, opacity: 0 }
                    : phase === 'flapOpen'
                      ? { y: '2%', scaleX: 0.98, scaleY: 0.98, opacity: 1 }
                      : phase === 'cardSlide'
                        ? { y: '-112%', scaleX: 1, scaleY: 1, opacity: 1 }
                        : phase === 'cardEmerge'
                          ? { y: '-82%', scaleX: 1.15, scaleY: 1.32, opacity: 1 }
                          : { y: '-82%', scaleX: 1.2, scaleY: 1.38, opacity: 0.98 }
                }
                transition={{
                  duration:
                    phase === 'flapOpen'
                      ? 0.45
                      : phase === 'cardSlide'
                        ? 1.15
                        : 0.85,
                  delay: phase === 'flapOpen' ? 0.38 : 0,
                  ease: [0.22, 1, 0.36, 1]
                }}
                style={{
                  transformOrigin: 'center bottom'
                }}
                className="preserve-3d absolute inset-x-0 bottom-0 h-[27%]"
              >
                {/* Unfolding card wrapper (Step 7: Card unfolds naturally) */}
                <motion.div
                  initial={false}
                  animate={
                    isEmerging
                      ? { rotateX: 0, scaleY: 1, backgroundColor: '#ffffff' }
                      : { rotateX: -6, scaleY: 0.96, backgroundColor: '#fbf3e2' }
                  }
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[6px] border border-[#e6d6bc]/70 p-4 sm:p-5"
                  style={{
                    boxShadow: isEmerging
                      ? '0 26px 60px rgba(0, 0, 0, 0.55)'
                      : '0 8px 20px rgba(0, 0, 0, 0.35)'
                  }}
                >
                  {/* Delicate floral hints matching Scene 5 stationery */}
                  <img
                    src="/media/floral-top.png"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 w-[44%] opacity-85"
                  />
                  <img
                    src="/media/floral-bottom.png"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 right-0 w-[46%] opacity-85"
                  />

                  {/* Fold crease shadow that disappears as card unfolds */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: isEmerging ? 0 : 0.16 }}
                    transition={{ duration: 0.6 }}
                    className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#8a6d52] to-transparent"
                  />

                  <div className="relative z-10 mt-8 text-center sm:mt-10">
                    <p className="font-handwritten m-0 text-[clamp(1.2rem,4.5vw,1.65rem)] font-semibold text-[#3c231c]">
                      Dear Maaji,
                    </p>
                    <p className="font-serif-body mt-2 text-[11px] leading-relaxed text-[#5c433b] sm:text-xs">
                      I&apos;m so thankful to you🤍. And I&apos;m genuinely happy that you noticed such a small gesture of mine...
                    </p>
                  </div>

                  <div className="relative z-10 mb-3 text-center">
                    <span className="font-serif-display text-[11px] italic tracking-wider text-[#8d6b5e]">
                      Unfolding your letter...
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* LAYER 3: Clean burgundy front pocket (no duplicate wax seal!) */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-[6px]"
              style={{
                zIndex: 3,
                clipPath: 'polygon(0% 32.4%, 50% 69.2%, 100% 32.4%, 100% 100%, 0% 100%)'
              }}
            >
              <img
                src="/media/envelope-clean.jpg"
                alt=""
                aria-hidden="true"
                className="absolute left-0 w-full max-w-none h-auto"
                style={{ top: '-1.4%' }}
                draggable={false}
              />
              {/* Subtle top lip shadow along the V-opening */}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(20,2,5,0.22) 30%, rgba(20,2,5,0) 58%)'
                }}
              />
            </div>

            {/* LAYER 4: 3D Top Flap hinged at top edge */}
            <motion.div
              initial={false}
              animate={{
                rotateX: isFlapOpen ? 176 : 0
              }}
              transition={{ duration: 0.95, ease: [0.32, 0.08, 0.24, 1] }}
              style={{
                zIndex: flapBehindCard ? 1 : 4,
                transformOrigin: '50% 0%'
              }}
              className="preserve-3d pointer-events-none absolute inset-0"
            >
              {/* Front of top flap (clean burgundy texture) */}
              <div
                className="backface-hidden absolute inset-0 overflow-hidden rounded-t-[6px]"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 100% 32.4%, 50% 69.2%, 0% 32.4%)'
                }}
              >
                <img
                  src="/media/envelope-clean.jpg"
                  alt="Burgundy textured envelope"
                  className="absolute left-0 w-full max-w-none h-auto"
                  style={{ top: '-1.4%' }}
                  draggable={false}
                />
              </div>

              {/* Inner lining of top flap — rotateY(180deg) keeps hinge pinned at top 0% */}
              <div
                className="backface-hidden absolute inset-0 overflow-hidden rounded-t-[6px]"
                style={{
                  transform: 'rotateY(180deg)',
                  clipPath: 'polygon(0% 0%, 100% 0%, 100% 32.4%, 50% 69.2%, 0% 32.4%)',
                  background:
                    'linear-gradient(180deg, #3c0e15 0%, #52151e 72%, #3a0c13 100%)',
                  boxShadow: 'inset 0 -8px 20px rgba(0,0,0,0.45)'
                }}
              />
            </motion.div>

            {/* LAYER 5: Red Wax Seal hinged on the exact same 3D arc as the flap */}
            <motion.div
              initial={false}
              animate={{
                rotateX: isFlapOpen ? 176 : 0
              }}
              transition={{ duration: 0.95, ease: [0.32, 0.08, 0.24, 1] }}
              style={{
                zIndex: flapBehindCard ? 1 : 6,
                transformOrigin: '50% 0%'
              }}
              className="preserve-3d pointer-events-none absolute inset-0"
            >
              <div
                style={{
                  left: '50%',
                  top: '69.6%',
                  width: '33%'
                }}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
              >
                <motion.button
                  type="button"
                  onClick={startOpeningSequence}
                  disabled={isOpened}
                  aria-label="Open burgundy envelope wax seal"
                  initial={false}
                  animate={
                    phase === 'enter'
                      ? { y: 0, scale: 1, opacity: 1 }
                      : phase === 'sealLift'
                        ? { y: -10, scale: 1.09, opacity: 1 }
                        : { y: -4, scale: 0.96, opacity: 0.9 }
                  }
                  transition={{
                    duration: phase === 'sealLift' ? 0.52 : 0.6,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  className="block w-full border-0 bg-transparent p-0 cursor-pointer disabled:cursor-default touch-manipulation"
                >
                  <img
                    src="/media/wax-seal.png"
                    alt="Red wax seal with HM monogram"
                    className="block h-auto w-full"
                    style={{
                      filter:
                        phase === 'sealLift'
                          ? 'drop-shadow(0 16px 18px rgba(0, 0, 0, 0.65))'
                          : 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.45))'
                    }}
                    draggable={false}
                  />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Subtle tap hint during Scene 3 */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'enter' ? 0.8 : 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="font-ui pointer-events-none relative z-30 mt-6 text-center text-xs tracking-[0.14em] uppercase text-[#e6cbb1]/80"
      >
        Tap the wax seal to open
      </motion.p>
    </motion.section>
  );
};
