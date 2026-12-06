import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { FlowerOfferingScene } from './components/FlowerOfferingScene';
import { EnvelopeScene } from './components/EnvelopeScene';
import { FloralLetterSection } from './components/FloralLetterSection';
import { PolaroidGallery } from './components/PolaroidGallery';
import { VideosSection } from './components/VideosSection';
import { VoiceNoteSection } from './components/VoiceNoteSection';
import { ClosingSection } from './components/ClosingSection';
import { FloatingMusicControl } from './components/FloatingMusicControl';
import { MusicProvider, useMusic } from './context/MusicContext';

type AppStage = 'flower' | 'envelope' | 'letter';

const ExperienceShell: React.FC = () => {
  const [stage, setStage] = useState<AppStage>('flower');
  const [replayNonce, setReplayNonce] = useState(0);
  const { setSceneTone } = useMusic();

  useEffect(() => {
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', stage === 'flower' ? '#FAF5EB' : '#340A10');
    }
    setSceneTone(stage);
  }, [stage, setSceneTone]);

  const handleEnvelopeComplete = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setStage('letter');
  };

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setReplayNonce((n) => n + 1);
    setStage('flower');
  };

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip">
      <AnimatePresence mode="wait">
        {stage === 'flower' && (
          <FlowerOfferingScene
            key={`flower-${replayNonce}`}
            onAdvance={() => setStage('envelope')}
          />
        )}

        {stage === 'envelope' && (
          <EnvelopeScene
            key={`envelope-${replayNonce}`}
            onComplete={handleEnvelopeComplete}
          />
        )}

        {stage === 'letter' && (
          <motion.main
            key={`letter-${replayNonce}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="damask-backdrop min-h-[100dvh] w-full overflow-x-clip"
          >
            {/* SCENE 5: Complete approved letter on white floral stationery */}
            <FloralLetterSection />

            {/* Decorative divider */}
            <div aria-hidden="true" className="mx-auto my-2 flex max-w-[240px] items-center gap-3 px-6">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#e6c9a2]/45" />
              <span className="font-serif-display text-sm text-[#e6c9a2]/75">✦</span>
              <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#e6c9a2]/45" />
            </div>

            {/* Remaining website sections on burgundy damask background */}
            <PolaroidGallery />
            <VideosSection />
            <VoiceNoteSection />
            <ClosingSection onReplay={handleReplay} />
          </motion.main>
        )}
      </AnimatePresence>

      {/* Subtle floating music control — bottom-right, non-intrusive */}
      <FloatingMusicControl theme={stage === 'flower' ? 'ivory' : 'burgundy'} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <MusicProvider>
        <ExperienceShell />
      </MusicProvider>
    </MotionConfig>
  );
};

export default App;
