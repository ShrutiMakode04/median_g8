import { useState, useEffect, useCallback } from 'react';
import { useAudio } from '../hooks/useAudio';

const STORY_SLIDES = [
  {
    image: '/images/story_median_mystery.png',
    title: "The Number Mystery",
    text: "One morning, John's math teacher wrote 7 numbers on the board: 3, 7, 5, 9, 11, 7, 2. She asked, 'Find the middle number!' John stared at them, confused. 'But they're all jumbled up!' he said. That's when she smiled and said — 'First, you must put them in ORDER, John. That's the first secret of the Median!'",
    highlight: '"The first step to find the Median is to arrange data in ascending order."',
    mascotText: "Order first, then find the middle!",
    audioKey: 'story_slide1',
  },
  {
    image: '/images/story_sarahs_scores.png',
    title: "Sarah's Basketball Scores",
    text: "Sarah scored 12, 15, 10, 18, and 14 points in 5 basketball games. She wanted to find her 'typical' score. First she arranged them: 10, 12, 14, 15, 18. Then she counted — 5 numbers total. The middle one? The 3rd number — which is 14! 'My median score is 14!' she cheered. The crowd went wild!",
    highlight: '"For an ODD number of values: Median = the middle value after sorting."',
    mascotText: "Middle number for odd count!",
    audioKey: 'story_slide2',
  },
  {
    image: '/images/story_mikes_data.png',
    title: "Mike Sorts the Data",
    text: "In science class, Mike recorded 5 temperatures: 25°C, 20°C, 23°C, 21°C, 22°C. His lab partner said 'Just pick any number!' But Mike shook his head. He sorted them carefully: 20, 21, 22, 23, 25. 'The median is 22!' he announced. 'It's the number right in the CENTER — equal numbers on both sides!'",
    highlight: '"After sorting, the median sits in the center — same count on left and right!"',
    mascotText: "Equal sides — that's the key!",
    audioKey: 'story_slide3',
  },
  {
    image: '/images/story_even_median.png',
    title: "The Even Number Puzzle",
    text: "John, Sarah and Mike faced a tricky dataset: 4, 11, 7, 15, 9, 13. That's 6 numbers — even! Sorted: 4, 7, 9, 11, 13, 15. With an even count, there's no single middle! 'Take the two middle numbers — 9 and 11,' Mike said. 'Then average them: (9+11)÷2 = 10.' The chalkboard glowed golden. The median was 10!",
    highlight: '"For an EVEN count: Median = average of the two middle numbers."',
    mascotText: "Even data? Average the two middles!",
    audioKey: 'story_slide4',
  },
  {
    image: '/images/story_median_everywhere.png',
    title: "Median Everywhere!",
    text: "The next day, John, Sarah and Mike saw median everywhere! House prices in real estate ads, salary reports in newspapers, test scores in class — all using median! 'The median is resistant to extreme values,' Sarah said. If one house costs ₹10 crores, the median home price won't be pulled sky-high the way the mean would!",
    highlight: '"Median is preferred over Mean when data has extreme values (outliers)!"',
    mascotText: "Median beats mean with outliers!",
    audioKey: 'story_slide5',
  },
];

export default function StoryPhase({ onComplete }) {
  const [slide, setSlide] = useState(0);
  const [anim, setAnim] = useState(false);
  const [textVis, setTextVis] = useState(false);
  const [hlVis, setHlVis] = useState(false);
  const s = STORY_SLIDES[slide];
  const isLast = slide === STORY_SLIDES.length - 1;
  const pct = ((slide + 1) / STORY_SLIDES.length) * 100;
  const { play } = useAudio();

  useEffect(() => {
    setTextVis(false);
    setHlVis(false);
    let cancelled = false;
    const t1 = setTimeout(() => setTextVis(true), 200);
    const t2 = setTimeout(() => setHlVis(true), 500);
    const t3 = setTimeout(() => { if (!cancelled) play(s.audioKey); }, 400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); cancelled = true; };
  }, [slide, play, s.audioKey]);

  const goNext = useCallback(() => {
    if (anim) return;
    setAnim(true);
    setTimeout(() => {
      if (isLast) { onComplete(); } else { setSlide(i => i + 1); }
      setAnim(false);
    }, 400);
  }, [anim, isLast, onComplete]);

  const goPrev = useCallback(() => {
    if (anim || slide === 0) return;
    setAnim(true);
    setTimeout(() => { setSlide(i => i - 1); setAnim(false); }, 400);
  }, [anim, slide]);

  return (
    <div className="story-phase">
      <div className="story-progress">
        <div className="story-progress-bar">
          <div className="story-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="story-progress-label">{slide + 1} / {STORY_SLIDES.length}</span>
      </div>

      <div className={`story-card story-card-flex ${anim ? 'flipping' : ''}`}>
        <div className="story-image-section">
          <img src={s.image} alt={s.title} className="story-image" onError={e => { e.target.style.display = 'none'; }} />
        </div>
        <div className="story-text-section">
          <h2 className="story-title">{s.title}</h2>
          <p className={`story-text ${textVis ? 'revealed' : ''}`}>{s.text}</p>
          <div className={`story-highlight ${hlVis ? 'visible' : ''}`}>
            <span>✨</span>
            <span className="story-highlight-text">{s.highlight}</span>
            <span>✨</span>
          </div>
          <div className="story-mascot">
            <div className="mascot" style={{ width: 54, height: 54, fontSize: '1.6rem' }}>🤖</div>
            <div className="speech-bubble" style={{ fontSize: '0.95rem', padding: '10px 14px', maxWidth: 240 }}>
              {s.mascotText}
            </div>
          </div>
        </div>
      </div>

      <div className="story-nav">
        <button className="btn btn-outline btn-sm" onClick={goPrev} disabled={slide === 0} style={{ opacity: slide === 0 ? 0.3 : 1 }}>
          ← Back
        </button>
        <div className="story-dots">
          {STORY_SLIDES.map((_, i) => (
            <div key={i} className={`story-dot ${i === slide ? 'active' : i < slide ? 'completed' : ''}`} />
          ))}
        </div>
        <button className={`btn ${isLast ? 'btn-green' : 'btn-primary'} btn-sm`} onClick={goNext}>
          {isLast ? "🚀 Let's Explore!" : 'Next →'}
        </button>
      </div>
    </div>
  );
}
