import { useState, useCallback } from 'react';
import FloatingNumbers from './components/FloatingNumbers';
import IntroScreen from './components/IntroScreen';
import WonderPhase from './components/WonderPhase';
import StoryPhase from './components/StoryPhase';
import SimulatePhase from './components/SimulatePhase';
import PlayPhase from './components/PlayPhase';
import ReflectPhase from './components/ReflectPhase';
import { useAudio } from './hooks/useAudio';

const PHASES = ['intro', 'wonder', 'story', 'simulate', 'play', 'reflect'];
const JOURNEY_ITEMS = [
  { icon: '🔍', label: 'Wonder' },
  { icon: '📖', label: 'Story' },
  { icon: '🧪', label: 'Simulate' },
  { icon: '🎮', label: 'Practice' },
  { icon: '📓', label: 'Reflect' },
];

export default function App() {
  const [phase, setPhase] = useState('intro');
  const [playStats, setPlayStats] = useState(null);
  const { muted, toggleMute, stop } = useAudio();

  // Helper: stop current audio THEN switch phase
  const goPhase = useCallback((p) => {
    stop();
    setPhase(p);
  }, [stop]);

  const goHome = useCallback(() => {
    stop();
    setPhase('intro');
    setPlayStats(null);
  }, [stop]);

  const restart = useCallback(() => {
    stop();
    setPhase('wonder');
    setPlayStats(null);
  }, [stop]);

  const phaseIndex = PHASES.indexOf(phase);
  const showJourney = phase !== 'intro';

  return (
    <>
      <FloatingNumbers />
      <div className="app-container">

        {/* Speaker / Mute Button */}
        <button
          className={`speaker-btn ${muted ? 'muted' : ''}`}
          onClick={toggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title={muted ? 'Click to unmute' : 'Click to mute'}
        >
          {muted ? '🔇' : '🔊'}
        </button>

        {/* Home Button */}
        {showJourney && (
          <button className="home-btn" onClick={goHome}>
            🏠 Home
          </button>
        )}

        {/* Journey Progress Bar */}
        {showJourney && (
          <div className="journey-bar" role="navigation" aria-label="Learning journey progress">
            {JOURNEY_ITEMS.map((item, i) => {
              const stepPhaseIndex = i + 1;
              const isActive = phaseIndex === stepPhaseIndex;
              const isCompleted = phaseIndex > stepPhaseIndex;
              return (
                <div key={i} className="journey-step-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isCompleted ? '✓' : item.icon}</div>
                    <div className="journey-step-label">{item.label}</div>
                  </div>
                  {i < JOURNEY_ITEMS.length - 1 && (
                    <div className={`journey-connector ${phaseIndex > stepPhaseIndex ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Phase Content */}
        {phase === 'intro' && (
          <IntroScreen onStart={() => goPhase('wonder')} />
        )}

        {phase === 'wonder' && (
          <WonderPhase onComplete={() => goPhase('story')} />
        )}

        {phase === 'story' && (
          <StoryPhase onComplete={() => goPhase('simulate')} />
        )}

        {phase === 'simulate' && (
          <SimulatePhase onComplete={() => goPhase('play')} />
        )}

        {phase === 'play' && (
          <PlayPhase onComplete={(stats) => { stop(); setPlayStats(stats); setPhase('reflect'); }} />
        )}

        {phase === 'reflect' && (
          <ReflectPhase stats={playStats} onRestart={restart} onGoHome={goHome} />
        )}
      </div>
    </>
  );
}
