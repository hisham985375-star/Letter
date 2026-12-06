import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react';

export type MediaKind = 'video' | 'voice';

interface MusicContextValue {
  hasStarted: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  isDuckedForMedia: boolean;
  startFromInteraction: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setSceneTone: (tone: 'flower' | 'envelope' | 'letter') => void;
  notifyMediaPlay: (kind: MediaKind, id: string, pauseOthersFn?: () => void) => void;
  notifyMediaEnded: (kind: MediaKind, id: string) => void;
  registerStopMediaListener: (id: string, stopFn: () => void) => () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

const BASE_VOLUME = 0.18; // ~18% subtle background level
const ENVELOPE_VOLUME = 0.14; // slightly softer during envelope opening

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const rafRef = useRef<number | null>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isDuckedForMedia, setIsDuckedForMedia] = useState(false);

  const hasStartedRef = useRef(false);
  const userPausedRef = useRef(false);
  const userMutedRef = useRef(false);
  const targetVolumeRef = useRef(BASE_VOLUME);
  const currentGainRef = useRef(0);
  const activeMediaRef = useRef<{ kind: MediaKind; id: string } | null>(null);
  const mediaStopListenersRef = useRef<Map<string, () => void>>(new Map());

  const ensureAudioGraph = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          const ctx = new AudioCtx();
          const source = ctx.createMediaElementSource(audio);
          const gain = ctx.createGain();
          gain.gain.value = 0;
          source.connect(gain);
          gain.connect(ctx.destination);
          audioCtxRef.current = ctx;
          gainNodeRef.current = gain;
        } catch {
          // Fall back gracefully to HTMLAudioElement.volume
        }
      }
    }

    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  const applyGain = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    currentGainRef.current = clamped;

    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(clamped, audioCtxRef.current.currentTime);
    }
    if (audioRef.current) {
      // Setting audio.volume serves as fallback on platforms without Web Audio GainNode
      audioRef.current.volume = gainNodeRef.current ? 1 : clamped;
    }
  }, []);

  const rampVolume = useCallback(
    (to: number, durationMs: number, onDone?: () => void) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const from = currentGainRef.current;
      if (durationMs <= 0 || Math.abs(to - from) < 0.002) {
        applyGain(to);
        onDone?.();
        return;
      }

      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        // Smooth ease-in-out curve
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        applyGain(from + (to - from) * eased);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          onDone?.();
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [applyGain]
  );

  const playWithFadeIn = useCallback(
    async (fadeMs = 2200) => {
      const audio = audioRef.current;
      if (!audio || userPausedRef.current || activeMediaRef.current) return;

      ensureAudioGraph();
      audio.muted = userMutedRef.current;

      try {
        if (audio.paused) {
          applyGain(0);
          await audio.play();
        }
        hasStartedRef.current = true;
        setHasStarted(true);
        setIsPlaying(true);
        rampVolume(userMutedRef.current ? 0 : targetVolumeRef.current, fadeMs);
      } catch {
        // Autoplay restriction if triggered from non-click scroll; will unlock on next tap
        setIsPlaying(false);
      }
    },
    [applyGain, ensureAudioGraph, rampVolume]
  );

  const pauseAllRegisteredMedia = useCallback((exceptKey?: string) => {
    mediaStopListenersRef.current.forEach((stopFn, key) => {
      if (key !== exceptKey) {
        stopFn();
      }
    });
  }, []);

  const startFromInteraction = useCallback(() => {
    if (hasStartedRef.current) {
      if (!userPausedRef.current && !activeMediaRef.current && audioRef.current?.paused) {
        void playWithFadeIn(1400);
      }
      return;
    }
    userPausedRef.current = false;
    void playWithFadeIn(2400);
  }, [playWithFadeIn]);

  // Unlock fallback: if visitor advanced via wheel/swipe without a click gesture,
  // start gently on the very next pointerdown/keydown anywhere (if not manually paused)
  useEffect(() => {
    const handleUnlock = () => {
      if (!hasStartedRef.current && !userPausedRef.current && !activeMediaRef.current) {
        void playWithFadeIn(2200);
      }
    };
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    return () => window.removeEventListener('pointerdown', handleUnlock);
  }, [playWithFadeIn]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      userPausedRef.current = true;
      rampVolume(0, 450, () => {
        audio.pause();
        setIsPlaying(false);
      });
    } else {
      userPausedRef.current = false;
      activeMediaRef.current = null;
      setIsDuckedForMedia(false);
      pauseAllRegisteredMedia();
      void playWithFadeIn(1400);
    }
  }, [isPlaying, pauseAllRegisteredMedia, playWithFadeIn, rampVolume]);

  const toggleMute = useCallback(() => {
    const nextMuted = !userMutedRef.current;
    userMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }

    if (isPlaying) {
      rampVolume(nextMuted ? 0 : targetVolumeRef.current, 280);
    }
  }, [isPlaying, rampVolume]);

  const setSceneTone = useCallback(
    (tone: 'flower' | 'envelope' | 'letter') => {
      const nextVol = tone === 'envelope' ? ENVELOPE_VOLUME : BASE_VOLUME;
      targetVolumeRef.current = nextVol;
      if (isPlaying && !userMutedRef.current && !activeMediaRef.current) {
        rampVolume(nextVol, 800);
      }
    },
    [isPlaying, rampVolume]
  );

  const notifyMediaPlay = useCallback(
    (kind: MediaKind, id: string) => {
      const key = `${kind}:${id}`;
      activeMediaRef.current = { kind, id };
      setIsDuckedForMedia(true);

      // Pause every other video or voice note so only one track plays at a time
      pauseAllRegisteredMedia(key);

      const audio = audioRef.current;
      if (audio && !audio.paused) {
        // Voice note must never mix with background music: immediate clean fade & pause
        const fadeOutMs = kind === 'voice' ? 90 : 260;
        rampVolume(0, fadeOutMs, () => {
          audio.pause();
          setIsPlaying(false);
        });
      }
    },
    [pauseAllRegisteredMedia, rampVolume]
  );

  const notifyMediaEnded = useCallback(
    (kind: MediaKind, id: string) => {
      if (activeMediaRef.current?.kind !== kind || activeMediaRef.current?.id !== id) {
        return;
      }
      activeMediaRef.current = null;
      setIsDuckedForMedia(false);

      if (hasStartedRef.current && !userPausedRef.current && !userMutedRef.current) {
        void playWithFadeIn(1800);
      }
    },
    [playWithFadeIn]
  );

  const registerStopMediaListener = useCallback((key: string, stopFn: () => void) => {
    mediaStopListenersRef.current.set(key, stopFn);
    return () => {
      mediaStopListenersRef.current.delete(key);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <MusicContext.Provider
      value={{
        hasStarted,
        isPlaying,
        isMuted,
        isDuckedForMedia,
        startFromInteraction,
        togglePlay,
        toggleMute,
        setSceneTone,
        notifyMediaPlay,
        notifyMediaEnded,
        registerStopMediaListener
      }}
    >
      <audio
        ref={audioRef}
        src="/media/ambient-oud.mp3"
        loop
        preload="auto"
        playsInline
        aria-hidden="true"
      />
      {children}
    </MusicContext.Provider>
  );
};

export const useMusic = (): MusicContextValue => {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used inside a MusicProvider');
  }
  return ctx;
};
