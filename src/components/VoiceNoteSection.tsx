import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Mic, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { VOICE_NOTES, VoiceNoteItem } from '../data/letterContent';
import { useMusic } from '../context/MusicContext';

const formatTime = (sec: number): string => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

interface VoicePlayerCardProps {
  note: VoiceNoteItem;
  isPlaying: boolean;
  onRegisterRef: (id: string, el: HTMLAudioElement | null) => void;
  onTogglePlay: (id: string) => void;
  onEnded: (id: string) => void;
}

const VoicePlayerCard: React.FC<VoicePlayerCardProps> = ({
  note,
  isPlaying,
  onRegisterRef,
  onTogglePlay,
  onEnded
}) => {
  const localAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const toggleMute = () => {
    const el = localAudioRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = localAudioRef.current;
    if (!el) return;
    const next = Number(e.target.value);
    el.currentTime = next;
    setCurrentTime(next);
  };

  return (
    <div className="rounded-[12px] border border-[#e6c9a2]/22 bg-[#3a0d15]/80 p-4 text-left">
      <audio
        ref={(el) => {
          localAudioRef.current = el;
          onRegisterRef(note.id, el);
        }}
        src={note.src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => onEnded(note.id)}
      />

      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-serif-display m-0 text-lg font-semibold text-[#faf1e3]">
          {note.title}
        </h3>
        <span className="font-ui text-xs text-[#d6bfa9]/80">{note.subtitle}</span>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onTogglePlay(note.id)}
          aria-label={isPlaying ? `Pause ${note.title}` : `Play ${note.title}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e6c9a2] text-[#2c080d] shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-[1px]" />}
        </button>

        <div className="min-w-0 flex-1">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            aria-label={`${note.title} timeline`}
            className="h-2 w-full cursor-pointer accent-[#e6c9a2]"
          />
          <div className="font-ui mt-1 flex justify-between text-[11px] text-[#e6d5c3]/80">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? `Unmute ${note.title}` : `Mute ${note.title}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#e6c9a2]/25 bg-transparent text-[#f4dec0] hover:bg-white/10 cursor-pointer"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};

export const VoiceNoteSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { notifyMediaPlay, notifyMediaEnded, registerStopMediaListener } = useMusic();
  const audioMapRef = useRef<Record<string, HTMLAudioElement | null>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribers = VOICE_NOTES.map((note) =>
      registerStopMediaListener(`voice:${note.id}`, () => {
        const el = audioMapRef.current[note.id];
        if (el && !el.paused) {
          el.pause();
        }
        setPlayingId((prev) => (prev === note.id ? null : prev));
      })
    );
    return () => unsubscribers.forEach((unsub) => unsub());
  }, [registerStopMediaListener]);

  const registerRef = (id: string, el: HTMLAudioElement | null) => {
    audioMapRef.current[id] = el;
  };

  const handleTogglePlay = async (id: string) => {
    const target = audioMapRef.current[id];
    if (!target) return;

    // Pause any other active voice note
    Object.entries(audioMapRef.current).forEach(([otherId, el]) => {
      if (otherId !== id && el && !el.paused) {
        el.pause();
      }
    });

    if (target.paused) {
      // Completely pause background music before starting voice recording
      notifyMediaPlay('voice', id);
      try {
        await target.play();
        setPlayingId(id);
      } catch {
        setPlayingId(null);
      }
    } else {
      target.pause();
      setPlayingId(null);
    }
  };

  const handleEnded = (id: string) => {
    setPlayingId((prev) => (prev === id ? null : prev));
    notifyMediaEnded('voice', id);
  };

  return (
    <section
      id="voice-note"
      aria-label="Personal voice notes"
      className="relative px-4 py-10 sm:px-6 sm:py-14"
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7 }}
        className="mx-auto max-w-[600px] rounded-[16px] border border-[#e6c9a2]/30 bg-[#26070c]/88 p-5 text-center shadow-[0_24px_55px_-14px_rgba(0,0,0,0.7)] backdrop-blur-md sm:p-8"
      >
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#e6c9a2]/35 bg-[#e6c9a2]/12 text-[#f4dec0]">
          <Mic className="h-5 w-5" />
        </div>

        <p className="font-ui m-0 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#e6c9a2]/80">
          Personal Voice Notes
        </p>
        <h2 className="font-handwritten mt-1.5 mb-2 text-[clamp(1.85rem,6.5vw,2.6rem)] font-semibold text-[#faf1e3]">
          Voice Notes For You
        </h2>
        <p className="font-serif-body mt-0 mb-6 text-sm text-[#e6d5c3]/80">
          From Hisham — press play whenever you&apos;d like to listen
        </p>

        <div className="space-y-4">
          {VOICE_NOTES.map((note) => (
            <VoicePlayerCard
              key={note.id}
              note={note}
              isPlaying={playingId === note.id}
              onRegisterRef={registerRef}
              onTogglePlay={handleTogglePlay}
              onEnded={handleEnded}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
};
