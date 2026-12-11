import { useState, useCallback, useEffect } from 'react';
import { useAudio } from '../hooks/useAudio';

const REFLECT_QUESTIONS = [
  {
    q: "What is the first step to find the median?",
    audioKey: 'reflect_q1',
    options: [
      { text: "Arrange data in ascending order", correct: true,  emoji: "📊" },
      { text: "Add all values and divide",       correct: false, emoji: "❌" },
      { text: "Find the most repeated value",    correct: false, emoji: "❓" },
    ],
  },
  {
    q: "For an EVEN number of values, the median is...?",
    audioKey: 'reflect_q2',
    options: [
      { text: "Average of the two middle values", correct: true,  emoji: "⚖️" },
      { text: "The largest middle value",         correct: false, emoji: "❌" },
      { text: "The smallest middle value",        correct: false, emoji: "❓" },
    ],
  },
  {
    q: "Why is Median preferred over Mean when data has outliers?",
    audioKey: 'reflect_q3',
    options: [
      { text: "Median is not affected by extreme values", correct: true,  emoji: "🛡️" },
      { text: "Median is easier to calculate",            correct: false, emoji: "❌" },
      { text: "Mean does not exist for such data",        correct: false, emoji: "❓" },
    ],
  },
  {
    q: "What is the median of [5, 2, 8, 1, 9]?",
    audioKey: 'reflect_q4',
    options: [
      { text: "5", correct: true,  emoji: "✅" },
      { text: "8", correct: false, emoji: "❌" },
      { text: "2", correct: false, emoji: "❓" },
    ],
  },
];

const CONFIDENCE_LEVELS = [
  { emoji: '😊', label: "I'm great at Median!",    color: '#4caf50' },
  { emoji: '🙂', label: 'I understand most of it!', color: '#ff9800' },
  { emoji: '😐', label: "I'm still learning",       color: '#42a5f5' },
];

export default function ReflectPhase({ stats, onRestart, onGoHome }) {
  const [step, setStep] = useState(0);
  const [teachIdx, setTeachIdx] = useState(0);
  const [teachAnswered, setTeachAnswered] = useState(false);
  const [teachCorrect, setTeachCorrect] = useState(0);
  const [lastCorrect, setLastCorrect] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiPieces, setConfettiPieces] = useState([]);
  const { play } = useAudio();

  const { score = 0, totalAnswered = 0, xp = 0, maxStreak = 0, worldResults = {} } = stats || {};
  const pct = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0;
  const totalStars = Object.values(worldResults).reduce((a, r) => a + (r.stars || 0), 0);

  // Reflect intro on mount
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => { if (!cancelled) play('reflect_intro'); }, 400);
    return () => { clearTimeout(t); cancelled = true; };
  }, [play]);

  // Play each question
  useEffect(() => {
    if (step === 0 && REFLECT_QUESTIONS[teachIdx]) {
      let cancelled = false;
      const t = setTimeout(() => { if (!cancelled) play(REFLECT_QUESTIONS[teachIdx].audioKey); }, 800);
      return () => { clearTimeout(t); cancelled = true; };
    }
  }, [teachIdx, step, play]);

  // Feedback sound
  useEffect(() => {
    if (lastCorrect === true)  play('feedback_correct');
    if (lastCorrect === false) play('feedback_wrong');
  }, [lastCorrect, play]);

  // Completion audio
  useEffect(() => {
    if (step === 2) {
      let cancelled = false;
      const key = pct >= 80 ? 'reflect_complete_great' : pct >= 50 ? 'reflect_complete_good' : 'reflect_complete_ok';
      const t = setTimeout(() => { if (!cancelled) play(key); }, 600);
      return () => { clearTimeout(t); cancelled = true; };
    }
  }, [step, pct, play]);

  useEffect(() => {
    if (showConfetti) {
      setConfettiPieces(Array.from({ length: 50 }, (_, i) => ({
        id: i, x: Math.random() * 100, delay: Math.random() * 2,
        color: ['#ffc107','#e91e63','#4caf50','#2196f3','#ff5722','#9c27b0','#00bcd4'][i % 7],
        size: 6 + Math.random() * 10, duration: 2 + Math.random() * 3,
      })));
    }
  }, [showConfetti]);

  const handleTeachAnswer = useCallback((option) => {
    if (teachAnswered) return;
    setTeachAnswered(true);
    setLastCorrect(option.correct);
    if (option.correct) setTeachCorrect(c => c + 1);
    setTimeout(() => {
      setLastCorrect(null);
      setTeachAnswered(false);
      if (teachIdx + 1 < REFLECT_QUESTIONS.length) setTeachIdx(i => i + 1);
      else setStep(1);
    }, 1500);
  }, [teachAnswered, teachIdx]);

  const handleConfidenceSelect = useCallback((idx) => {
    setConfidence(idx);
    setShowConfetti(true);
    setTimeout(() => setStep(2), 1000);
  }, []);

  /* ── Step 0: Teach the Mascot ── */
  if (step === 0) {
    const rq = REFLECT_QUESTIONS[teachIdx];
    return (
      <div className="reflect-phase">
        <div className="reflect-header">
          <h3 className="reflect-label">📓 Reflect</h3>
          <p className="reflect-sublabel">Teach the mascot what you learned about Median!</p>
        </div>
        <div className="reflect-card">
          <div className="reflect-mascot-row">
            <div className="mascot thinking" style={{ width: 70, height: 70, fontSize: '2rem' }}>🤖</div>
            <div className="speech-bubble" style={{ maxWidth: 300 }}>Help me! {rq.q}</div>
          </div>
          <div className="reflect-options">
            {rq.options.map((opt, i) => (
              <button
                key={i}
                className={`reflect-option ${teachAnswered ? (opt.correct ? 'correct' : 'wrong') : ''}`}
                onClick={() => handleTeachAnswer(opt)}
                disabled={teachAnswered}
              >
                <span className="reflect-option-emoji">{opt.emoji}</span>
                <span>{opt.text}</span>
              </button>
            ))}
          </div>
          <div className="reflect-progress">
            {REFLECT_QUESTIONS.map((_, i) => (
              <div key={i} className={`reflect-dot ${i === teachIdx ? 'active' : i < teachIdx ? 'done' : ''}`} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ── Step 1: Confidence ── */
  if (step === 1) {
    return (
      <div className="reflect-phase">
        <div className="reflect-card">
          <h3 className="reflect-card-title">How do you feel about Median?</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Be honest — every answer is great!</p>
          <div className="confidence-grid">
            {CONFIDENCE_LEVELS.map((c, i) => (
              <button key={i} className={`confidence-btn ${confidence === i ? 'selected' : ''}`}
                onClick={() => handleConfidenceSelect(i)} style={{ '--conf-color': c.color }}>
                <span className="confidence-emoji">{c.emoji}</span>
                <span className="confidence-label">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ── Step 2: Certificate ── */
  return (
    <div className="reflect-phase">
      {showConfetti && (
        <div className="confetti-container">
          {confettiPieces.map(p => (
            <div key={p.id} className="confetti-piece" style={{
              left: `${p.x}%`, animationDelay: `${p.delay}s`,
              backgroundColor: p.color, width: p.size, height: p.size,
              animationDuration: `${p.duration}s`,
            }} />
          ))}
        </div>
      )}
      <div className="certificate-card">
        <div className="cert-badge">🏆</div>
        <h2 className="cert-title">Journey Complete!</h2>
        <p className="cert-subtitle">You finished the Median — Grade 8 Module!</p>
        <div className="score-circle">
          <span className="score-number">{pct}%</span>
          <span className="score-label">{score}/{totalAnswered}</span>
        </div>
        <div style={{ fontSize: '2rem', display: 'flex', gap: 8, justifyContent: 'center', margin: '16px 0' }}>
          {[1,2,3].map(i => <span key={i} style={{ opacity: i <= Math.ceil(totalStars / 8) ? 1 : 0.2 }}>⭐</span>)}
        </div>
        <div className="cert-stats">
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--gold)' }}>{xp}</div>
            <div className="cert-stat-label">XP Earned</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--coral)' }}>🔥 {maxStreak}</div>
            <div className="cert-stat-label">Max Streak</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--green-light)' }}>{teachCorrect}/{REFLECT_QUESTIONS.length}</div>
            <div className="cert-stat-label">Teaching</div>
          </div>
        </div>
        <div className="mascot-container" style={{ marginTop: 16 }}>
          <div className="mascot happy" style={{ width: 80, height: 80, fontSize: '2rem' }}>🤖</div>
          <div className="speech-bubble">
            {pct >= 80 ? 'Outstanding! You are a Median Master! 🏆' :
             pct >= 50 ? 'Great effort! Keep practicing! 💪' :
             'Good start! Try again to improve! 📚'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', marginTop: 24 }}>
          <button className="btn btn-primary btn-lg" onClick={onRestart}>🔄 Practice Again</button>
          <button className="btn btn-secondary" onClick={onGoHome}>🏠 Home</button>
        </div>
      </div>
    </div>
  );
}
