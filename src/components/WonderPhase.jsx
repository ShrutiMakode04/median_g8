import { useState, useEffect, useCallback } from 'react';
import { useAudio } from '../hooks/useAudio';

const WONDER_CONTENT = {
  question: "John's class measured everyone's height: 142, 158, 149, 165, 153, 148, 161 cm. The teacher asked — 'What is the MIDDLE height?' Sarah said 'Just average them!' But Mike said 'Wait — maybe we need the MIDDLE number, not the average!'",
  subtext: "Who is right? Can a single number really represent the 'middle' of all the data? Let's become statistics detectives and find out!",
  emoji: "📊",
  bgEmojis: ["M", "5", "7", "→", "📊", "∑", "3", "9", "11", "÷", "2", "🤔", "✨", "📈"],
};

export default function WonderPhase({ onComplete }) {
  const wonder = WONDER_CONTENT;
  const [stage, setStage] = useState(0);
  const [particles, setParticles] = useState([]);
  const { play } = useAudio();

  useEffect(() => {
    const p = Array.from({ length: 22 }, (_, i) => ({
      id: i,
      emoji: wonder.bgEmojis[i % wonder.bgEmojis.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 12,
      size: 1.2 + Math.random() * 1.5,
    }));
    setParticles(p);
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 300);
    const t2 = setTimeout(() => setStage(2), 1200);
    // cancelled flag prevents play() if component unmounts before timeout fires
    let cancelled = false;
    const t3 = setTimeout(() => { if (!cancelled) play('wonder_question'); }, 500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); cancelled = true; };
  }, [play]);

  const handleDiscover = useCallback(() => {
    setTimeout(() => onComplete(), 400);
  }, [onComplete]);

  return (
    <div className="wonder-phase">
      <div className="wonder-particles" aria-hidden="true">
        {particles.map(p => (
          <span key={p.id} className="wonder-particle" style={{
            left: `${p.x}%`, top: `${p.y}%`,
            animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
            fontSize: `${p.size}rem`,
          }}>{p.emoji}</span>
        ))}
      </div>
      <div className="wonder-content">
        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`}>
          <div className="wonder-emoji" style={{ fontSize: '3.5rem' }}>{wonder.emoji}</div>
          <h2 className="wonder-question-text" style={{ fontSize: '1.55rem', lineHeight: '1.5' }}>
            {wonder.question}
          </h2>
          <p className="wonder-subtext">
            {wonder.subtext}
          </p>
        </div>
        <button
          className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`}
          onClick={handleDiscover}
          id="discover-median-btn"
        >
          <span className="wonder-btn-sparkle">✨</span>
          Let's Discover!
          <span className="wonder-btn-sparkle">✨</span>
        </button>
      </div>
    </div>
  );
}
