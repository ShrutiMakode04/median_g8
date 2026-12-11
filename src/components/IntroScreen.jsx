import { useState } from 'react';
import { useAudio } from '../hooks/useAudio';

const JOURNEY_PHASES = [
  { icon: '🔍', label: 'Wonder',   desc: 'A median mystery!' },
  { icon: '📖', label: 'Story',    desc: 'See median in real life' },
  { icon: '🧪', label: 'Simulate', desc: 'Explore step by step' },
  { icon: '🎮', label: 'Practice', desc: 'Gamified challenges' },
  { icon: '📓', label: 'Reflect',  desc: 'What did you learn?' },
];

// step: 'initial' → user clicks Start Learning
//       'playing' → 4-sec intro audio is playing, show spinner/button disabled
//       'ready'   → intro done, show "Begin Your Journey" button
export default function IntroScreen({ onStart }) {
  const [step, setStep] = useState('initial');
  const { play } = useAudio();

  const handleStartLearning = () => {
    if (step !== 'initial') return;
    setStep('playing');
    // Play 4-sec welcome intro, then reveal Begin Your Journey
    play('intro_welcome').then(() => {
      setStep('ready');
    });
  };

  const handleBeginJourney = () => {
    onStart(); // navigates to Wonder phase
  };

  return (
    <div className="intro-screen">
      {/* Curriculum badge */}
      <div className="intro-badge">
        📊 · Grade 8 Statistics
      </div>

      {/* Title */}
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Median</span>{' '}—{' '}
        <span style={{ color: 'var(--teal)' }}>The Middle Value</span>
      </h1>

      {/* Mascot */}
      <div className="mascot-container">
        <div className="mascot" style={{ animation: 'wobble 2s infinite' }}>🤖</div>
        <div className="speech-bubble">
          {step === 'playing' ? 'Listen carefully... 🎧' :
           step === 'ready'   ? 'Ready to begin! 🚀' :
                                "Let's find the middle! 📊"}
        </div>
      </div>

      {/* Description */}
      <p className="intro-desc">
        Learn to find the <strong style={{ color: 'var(--gold)' }}>Median</strong> — the middle value in a dataset — and discover why it matters in real life!
      </p>

      {/* Journey map */}
      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {JOURNEY_PHASES.map((p, i) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < JOURNEY_PHASES.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* CTA — changes based on step */}
      {step === 'initial' && (
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          onClick={handleStartLearning}
          id="start-learning-btn"
        >
          🚀 Start Learning
        </button>
      )}

      {step === 'playing' && (
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          disabled
          style={{ opacity: 0.7, cursor: 'not-allowed' }}
          id="start-learning-btn"
        >
          🎧 Playing intro...
        </button>
      )}

      {step === 'ready' && (
        <button
          className="btn btn-green btn-lg intro-start-btn"
          onClick={handleBeginJourney}
          id="begin-journey-btn"
          style={{ animation: 'pulse 1.5s infinite' }}
        >
          ✨ Begin Your Journey!
        </button>
      )}

      {/* Feature cards */}
      <div className="feature-cards">
        <div className="feature-card">
          <div className="feature-card-icon">🎯</div>
          <div className="feature-card-label">80 Challenges</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">📊</div>
          <div className="feature-card-label">Median</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">⭐</div>
          <div className="feature-card-label">Badges & XP</div>
        </div>
      </div>
    </div>
  );
}
