import { useState, useCallback, useEffect } from 'react';
import { useAudio } from '../hooks/useAudio';

/* ══════════════════ SHARED COMPONENTS ══════════════════ */

function RoundTracker({ round, total = 3 }) {
  return (
    <div className="round-tracker">
      <div className="round-steps">
        {Array.from({ length: total }, (_, i) => (
          <div key={i} className={`round-step ${i < round ? 'done' : i === round ? 'active' : ''}`}>
            {i < round ? '\u2713' : i + 1}
          </div>
        ))}
      </div>
      <div className="round-label">Round {round + 1} of {total}</div>
    </div>
  );
}

function AnswerInput({ value, onChange, onCheck, state, label = 'Answer', step = 1, placeholder = '' }) {
  return (
    <div className="answer-row">
      <span className="answer-label">{label} =</span>
      <input
        className={`answer-input ${state}`}
        type="number"
        step={step}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onCheck()}
      />
      <button className="btn btn-primary btn-sm" onClick={onCheck}>Check</button>
    </div>
  );
}

function FeedbackBanner({ state, correctMsg, wrongMsg }) {
  if (state === 'idle') return null;
  return (
    <div className={`feedback-banner ${state}`}>
      {state === 'correct' ? correctMsg : wrongMsg}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 1 — Median Detective Lab
   R1: Tap the median bubble (sorted data + formula)
   R2: Unsorted sort + even median
   R3: Algebra — find missing value x
══════════════════════════════════════════════════════════ */
function Station1({ onComplete }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);

  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1);
    setRoundDone(false);
  };

  /* Round 0: Tap the median bubble */
  const R0 = () => {
    const sorted = [5, 8, 12, 17, 23];
    const [tapped, setTapped] = useState(null);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const [phase, setPhase] = useState('tap');

    const handleTap = (i) => {
      if (phase !== 'tap') return;
      setTapped(i);
      if (i === 2) setTimeout(() => setPhase('type'), 500);
      else setTimeout(() => setTapped(null), 400);
    };

    const checkAns = () => {
      if (parseInt(ansVal) === 12) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong');
        setTimeout(() => setAnsState('idle'), 800);
      }
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Position Formula</div>
          <div className="sim-formula">
            n = {sorted.length} (odd)&nbsp;&rarr;&nbsp;Median position = <span className="formula-hl">(n+1) &divide; 2 = 3rd value</span>
          </div>
        </div>
        <div className="sim-label" style={{ textAlign: 'center', margin: '16px 0 8px' }}>
          Already sorted. Tap the <strong style={{ color: 'var(--gold)' }}>3rd value</strong> (the median):
        </div>
        <div className="bubble-row">
          {sorted.map((v, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div className="pos-label">pos {i + 1}</div>
              <div
                className={`det-bubble ${tapped === i ? (i === 2 ? 'det-correct' : 'det-wrong') : ''} ${phase !== 'tap' && i === 2 ? 'det-correct' : ''}`}
                onClick={() => handleTap(i)}
              >
                {v}
              </div>
              {i === 2 && phase !== 'tap' && (
                <div style={{ fontSize: '0.7rem', color: 'var(--gold)', fontWeight: 700 }}>MEDIAN</div>
              )}
            </div>
          ))}
        </div>
        {phase === 'type' && (
          <>
            <div style={{ textAlign: 'center', color: 'var(--gold)', marginTop: 12, fontWeight: 600 }}>
              Correct! Now type the median value:
            </div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Median" />
          </>
        )}
        <FeedbackBanner state={ansState}
          correctMsg="Median = 12. It is the 3rd of 5 values!"
          wrongMsg="Try again — it is the 3rd value in the sorted list" />
      </div>
    );
  };

  /* Round 1: Unsorted sort + even median */
  const R1 = () => {
    const SOURCE = [31, 12, 45, 28, 19, 36];
    const SORTED = [12, 19, 28, 31, 36, 45];
    const [pool, setPool] = useState(SOURCE.map((v, i) => ({ id: i, val: v })));
    const [lane, setLane] = useState([]);
    const [phase, setPhase] = useState('sort');
    const [wrongIdxs, setWrong] = useState([]);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');

    const addToLane = (item) => {
      if (phase !== 'sort') return;
      setPool(p => p.filter(x => x.id !== item.id));
      setLane(l => [...l, item]);
    };
    const removeFromLane = (item) => {
      if (phase !== 'sort') return;
      setLane(l => l.filter(x => x.id !== item.id));
      setPool(p => [...p, item]);
    };
    const checkSort = () => {
      const vals = lane.map(x => x.val);
      const wrong = vals.map((v, i) => v !== SORTED[i] ? i : -1).filter(i => i !== -1);
      if (lane.length !== SOURCE.length) return;
      if (wrong.length === 0) setPhase('formula');
      else { setWrong(wrong); setTimeout(() => setWrong([]), 800); }
    };
    const checkAns = () => {
      if (parseFloat(ansVal) === 29.5) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-label">Unsorted: <strong style={{ color: 'var(--gold)' }}>{SOURCE.join(', ')}</strong> &mdash; 6 values (even)</div>
        <div className="sim-label" style={{ marginTop: 12 }}>Tap numbers to place in sorted order:</div>
        <div className="sim-pool">
          {pool.map(item => <div key={item.id} className="sim-card pool-card" onClick={() => addToLane(item)}>{item.val}</div>)}
        </div>
        <div className="sim-label" style={{ marginTop: 10 }}>Sorted order (smallest to largest):</div>
        <div className="sim-lane">
          {lane.map((item, i) => (
            <div key={item.id} className={`sim-card lane-card ${wrongIdxs.includes(i) ? 'lane-wrong' : ''} ${phase !== 'sort' && (i === 2 || i === 3) ? 'lane-leftmid' : ''}`}
              onClick={() => removeFromLane(item)}>
              {item.val}
            </div>
          ))}
          {lane.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Tap numbers above to sort</span>}
        </div>
        {phase === 'sort' && lane.length === SOURCE.length && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button className="btn btn-primary btn-sm" onClick={checkSort}>Check Sort</button>
          </div>
        )}
        {phase === 'formula' && (
          <>
            <div className="sim-explain-box" style={{ marginTop: 16 }}>
              <div className="sim-formula">
                n = 6 (even) &rarr; Median = <span className="formula-hl">average of positions 3 &amp; 4 = ({SORTED[2]} + {SORTED[3]}) &divide; 2</span>
              </div>
            </div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Median" step={0.5} placeholder="e.g. 29.5" />
            <FeedbackBanner state={ansState}
              correctMsg={`(${SORTED[2]}+${SORTED[3]}) / 2 = 29.5. Correct!`}
              wrongMsg={`Hint: average of ${SORTED[2]} and ${SORTED[3]}`} />
          </>
        )}
      </div>
    );
  };

  /* Round 2: Find Missing Value x */
  const R2 = () => {
    const correctX = 13;
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const [hint, setHint] = useState(0);

    const HINTS = [
      'The sorted list is [4, 9, x, 17, 23]. Since 4 and 9 are less, and 17 and 23 are greater, x sits in the middle.',
      'n = 5, median at position (5+1)/2 = 3rd. The 3rd value = x. So x = median = 13',
    ];

    const checkAns = () => {
      if (parseInt(ansVal) === correctX) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Algebra + Median</div>
          <div style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', textAlign: 'center', margin: '12px 0' }}>
            Median of&nbsp;
            <span style={{ color: 'var(--teal-light)' }}>[4, 9, <span style={{ color: 'var(--gold)', fontSize: '1.4rem' }}>x</span>, 17, 23]</span>
            &nbsp;is&nbsp;<span style={{ color: 'var(--gold)', fontSize: '1.4rem' }}>13</span>.
            <br />
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Find the value of x.</span>
          </div>
        </div>
        <div className="bubble-row" style={{ margin: '16px 0' }}>
          {[4, 9, '?', 17, 23].map((v, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div className="pos-label">pos {i + 1}</div>
              <div className={`det-bubble ${i === 2 ? 'det-gold' : ''}`} style={{ fontSize: v === '?' ? '1.5rem' : '1.2rem' }}>
                {v === '?' ? 'x' : v}
              </div>
              {i === 2 && <div style={{ fontSize: '0.7rem', color: 'var(--gold)' }}>Median</div>}
            </div>
          ))}
        </div>
        {hint < HINTS.length && (
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setHint(h => h + 1)}>
              Hint {hint + 1}
            </button>
          </div>
        )}
        {hint > 0 && HINTS.slice(0, hint).map((h, i) => (
          <div key={i} className="tip-box" style={{ marginBottom: 8 }}>Hint: {h}</div>
        ))}
        <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="x" />
        <FeedbackBanner state={ansState}
          correctMsg="x = 13. The 3rd position is the median, so x = 13. Correct!"
          wrongMsg="Think: which position is the median in a 5-value sorted list?" />
      </div>
    );
  };

  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];
  const ROUND_TITLES = ['Tap the Median', 'Sort and Find Even Median', 'Algebra: Find x'];

  return (
    <div className="station-card">
      <div className="station-title">Station 1 — Median Detective Lab</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Round {round + 1} complete!</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>
            {round + 1 >= 3 ? 'Next Station' : `Round ${round + 2}`}
          </button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 2 — Balance Scale
   R1: Odd set balance
   R2: Even set pair average
   R3: Word problem - find missing cricket score
══════════════════════════════════════════════════════════ */
function Station2({ onComplete }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1); setRoundDone(false);
  };

  const R0 = () => {
    const sorted = [7, 14, 20, 28, 35];
    const [revealed, setRevealed] = useState(false);
    const [tilt, setTilt] = useState(-10);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');

    const reveal = () => {
      setRevealed(true);
      setTilt(-10);
      setTimeout(() => setTilt(0), 300);
    };
    const checkAns = () => {
      if (parseInt(ansVal) === 20) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center' }}>
          Sorted dataset: <strong style={{ color: 'var(--gold)' }}>{sorted.join(', ')}</strong> (5 values, odd)
        </div>
        <div className="scale-container">
          <div className="scale-beam" style={{ transform: `rotate(${tilt}deg)`, transition: 'transform 0.8s cubic-bezier(0.34,1.56,0.64,1)', maxWidth: 520 }}>
            <div className="scale-pan left-pan">
              <div className="sim-label" style={{ fontSize: '0.75rem' }}>Left (smaller)</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                {sorted.slice(0, 2).map((v, i) => <div key={i} className="scale-chip">{v}</div>)}
              </div>
            </div>
            <div className="scale-fulcrum">
              <div style={{ fontSize: '0.65rem', color: 'var(--gold)', fontWeight: 700 }}>BALANCE</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: revealed ? 'var(--gold)' : 'var(--text-muted)', fontWeight: 700 }}>
                {revealed ? sorted[2] : '?'}
              </div>
            </div>
            <div className="scale-pan right-pan">
              <div className="sim-label" style={{ fontSize: '0.75rem' }}>Right (larger)</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                {sorted.slice(3).map((v, i) => <div key={i} className="scale-chip">{v}</div>)}
              </div>
            </div>
          </div>
          <div className="scale-stand">&#9650;</div>
        </div>
        <div className="tip-box">
          n = 5 (odd) &rarr; Median at position (5+1)/2 = 3rd value. 2 values on each side = perfect balance!
        </div>
        {!revealed && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button className="btn btn-teal btn-sm" onClick={reveal}>Balance the Scale!</button>
          </div>
        )}
        {revealed && (
          <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Median" />
        )}
        <FeedbackBanner state={ansState} correctMsg="Median = 20. The 3rd value with 2 values on each side!" wrongMsg="Hint: the balance point is the 3rd value" />
      </div>
    );
  };

  const R1 = () => {
    const sorted = [8, 15, 22, 29, 37, 44];
    const [step, setStep] = useState(0);
    const [tilt, setTilt] = useState(8);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');

    const fixBalance = () => {
      setTilt(8);
      setTimeout(() => { setTilt(0); setStep(1); }, 700);
    };
    const checkAns = () => {
      if (parseFloat(ansVal) === 25.5) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center' }}>
          Dataset: <strong style={{ color: 'var(--gold)' }}>{sorted.join(', ')}</strong> (6 values, even)
        </div>
        <div className="scale-container">
          <div className="scale-beam" style={{ transform: `rotate(${tilt}deg)`, transition: 'transform 0.8s cubic-bezier(0.34,1.56,0.64,1)', maxWidth: 520 }}>
            <div className="scale-pan left-pan">
              <div className="sim-label" style={{ fontSize: '0.75rem' }}>Left side</div>
              {sorted.slice(0, 3).map((v, i) => (
                <div key={i} className={`scale-chip ${step >= 1 && i === 2 ? 'scale-chip-selected' : ''}`}>{v}</div>
              ))}
            </div>
            <div className="scale-fulcrum" style={{ minWidth: 70, padding: '8px 12px' }}>
              <div style={{ fontSize: '0.6rem', color: 'var(--gold)', fontWeight: 700 }}>MID POINT</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: step >= 1 ? 'var(--gold)' : 'var(--text-muted)', fontWeight: 700 }}>
                {step >= 1 ? '?' : '/2'}
              </div>
            </div>
            <div className="scale-pan right-pan">
              <div className="sim-label" style={{ fontSize: '0.75rem' }}>Right side</div>
              {sorted.slice(3).map((v, i) => (
                <div key={i} className={`scale-chip ${step >= 1 && i === 0 ? 'scale-chip-selected' : ''}`}>{v}</div>
              ))}
            </div>
          </div>
          <div className="scale-stand">&#9650;</div>
        </div>
        {step === 0 && (
          <>
            <div className="tip-box">Even count — no single middle! We need to average positions 3 and 4.</div>
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <button className="btn btn-primary btn-sm" onClick={fixBalance}>Find Balance Point!</button>
            </div>
          </>
        )}
        {step >= 1 && (
          <>
            <div className="sim-explain-box">
              <div className="sim-formula">
                Positions 3 &amp; 4 = <span className="formula-hl">{sorted[2]}</span> and <span className="formula-hl">{sorted[3]}</span>
                &nbsp;&rarr;&nbsp;Median = ({sorted[2]} + {sorted[3]}) &divide; 2
              </div>
            </div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Median" step={0.5} />
          </>
        )}
        <FeedbackBanner state={ansState} correctMsg={`(${sorted[2]}+${sorted[3]})/2 = 25.5. Correct!`} wrongMsg={`Hint: average of ${sorted[2]} and ${sorted[3]}`} />
      </div>
    );
  };

  const R2 = () => {
    const known = [34, 67, 51, 89, 42, 58];
    const correctX = 54;
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const [showSorted, setShowSorted] = useState(false);

    const checkAns = () => {
      if (parseInt(ansVal) === correctX) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Real-World Problem</div>
          <div style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', textAlign: 'center', lineHeight: 1.6, margin: '8px 0' }}>
            John scored in 7 cricket matches:<br />
            <span style={{ color: 'var(--teal-light)' }}>{known.join(', ')},</span>{' '}
            <span style={{ color: 'var(--gold)', fontSize: '1.3rem' }}>x</span>
            <br />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>The median score is <strong style={{ color: 'var(--gold)' }}>54</strong>. Find x.</span>
          </div>
        </div>
        <div className="tip-box">
          Strategy: Sort the known values, find which position x occupies. Median position for n=7 is 4th.
        </div>
        {!showSorted && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setShowSorted(true)}>Sort without x</button>
          </div>
        )}
        {showSorted && (
          <div className="bubble-row" style={{ margin: '12px 0' }}>
            {[34, 42, 51, '?', 58, 67, 89].map((v, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <div className="pos-label">pos {i + 1}</div>
                <div className={`det-bubble ${i === 3 ? 'det-gold' : ''}`}>{v === '?' ? 'x' : v}</div>
                {i === 3 && <div style={{ fontSize: '0.65rem', color: 'var(--gold)' }}>4th (median)</div>}
              </div>
            ))}
          </div>
        )}
        <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="x" />
        <FeedbackBanner state={ansState}
          correctMsg="x = 54. In 7 values, 4th position = median. x sits at 4th, so x = 54. Correct!"
          wrongMsg="Sort known values: [34,42,51,?,58,67,89] — x fills the 4th (median) slot = 54" />
      </div>
    );
  };

  const ROUND_TITLES = ['Odd Set — Balance and Solve', 'Even Set — Pair Average', 'Find the Missing Score'];
  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];

  return (
    <div className="station-card">
      <div className="station-title">Station 2 — Balance Scale</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Round {round + 1} complete!</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>{round + 1 >= 3 ? 'Next Station' : `Round ${round + 2}`}</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 3 — Bar Race
   R1: Animate bars and find median
   R2: Compare 2 datasets
   R3: Match dataset to median
══════════════════════════════════════════════════════════ */
function Station3({ onComplete }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1); setRoundDone(false);
  };

  const R0 = () => {
    const names = ['John', 'Sarah', 'Mike', 'Emma', 'Raj', 'Lena', 'Tom'];
    const heights = [158, 142, 165, 149, 153, 170, 161];
    const sorted = [...heights].sort((a, b) => a - b);
    const medianVal = sorted[3];
    const maxH = Math.max(...heights);
    const [sortState, setSortState] = useState('unsorted');
    const [displayOrder, setDisplayOrder] = useState(heights.map((h, i) => ({ name: names[i], h })));
    const [showArrow, setShowArrow] = useState(false);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');

    const doSort = () => {
      setSortState('sorting');
      setTimeout(() => {
        setDisplayOrder(sorted.map(h => ({ name: names[heights.indexOf(h)], h })));
        setSortState('sorted');
        setTimeout(() => setShowArrow(true), 500);
      }, 600);
    };
    const checkAns = () => {
      if (parseInt(ansVal) === medianVal) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center' }}>Heights: <strong style={{ color: 'var(--gold)' }}>{heights.join(', ')} cm</strong> (7 students)</div>
        <div className="bar-chart-container">
          {displayOrder.map((d, i) => {
            const pct = (d.h / maxH) * 100;
            const isMed = sortState === 'sorted' && i === 3;
            return (
              <div key={i} className="bar-col">
                {isMed && showArrow && <div className="median-label-top" style={{ animation: 'bounceIn 0.4s ease' }}>MED</div>}
                <div className="bar-wrapper">
                  <div className="bar-fill" style={{
                    height: `${pct}%`,
                    background: isMed ? 'linear-gradient(180deg,var(--gold),#e65100)' : sortState === 'sorted' ? 'linear-gradient(180deg,var(--teal),#0097a7)' : 'linear-gradient(180deg,var(--purple-light),var(--purple-mid))',
                    transition: 'height 0.7s cubic-bezier(0.4,0,0.2,1), background 0.4s',
                    boxShadow: isMed ? '0 0 24px rgba(255,193,7,0.5)' : 'none',
                  }} />
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, color: isMed ? 'var(--gold)' : 'var(--text-secondary)', marginTop: 4 }}>{d.h}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{d.name}</div>
              </div>
            );
          })}
          {showArrow && (
            <div className="median-h-line" style={{ bottom: `${(medianVal / maxH) * 100}%`, animation: 'fadeIn 0.5s ease' }}>
              <span className="median-h-label">Median</span>
            </div>
          )}
        </div>
        {sortState === 'unsorted' && (
          <div style={{ textAlign: 'center', marginTop: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={doSort}>Animate Sort!</button>
          </div>
        )}
        {sortState === 'sorted' && (
          <>
            <div className="sim-explain-box">
              <div className="sim-formula">n = 7 (odd) &rarr; Median at position <span className="formula-hl">(7+1)/2 = 4th</span> &rarr; value = {medianVal}</div>
            </div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Median height (cm)" />
          </>
        )}
        <FeedbackBanner state={ansState} correctMsg={`Median = ${medianVal} cm. The 4th value in sorted order!`} wrongMsg="Count to the 4th value in the sorted bars" />
      </div>
    );
  };

  const R1 = () => {
    const setA = [12, 18, 25, 31, 44];
    const setB = [9, 17, 28, 35, 42];
    const [revealed, setRevealed] = useState(false);
    const [chosen, setChosen] = useState(null);
    const [ansState, setAnsState] = useState('idle');

    const check = (choice) => {
      setChosen(choice);
      if (choice === 'B') {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };

    return (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, margin: '12px 0' }}>
          {[{ label: 'Set A', data: setA, med: 25, color: 'var(--teal)' }, { label: 'Set B', data: setB, med: 28, color: '#9c27b0' }].map(({ label, data, med, color }) => (
            <div key={label} style={{ background: 'rgba(255,255,255,0.04)', border: `2px solid ${revealed ? color : 'rgba(255,255,255,0.1)'}`, borderRadius: 'var(--radius-lg)', padding: 16, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, color, marginBottom: 8 }}>{label}</div>
              <div className="bubble-row" style={{ justifyContent: 'center', gap: 6 }}>
                {data.map((v, i) => {
                  const isMed = i === Math.floor(data.length / 2);
                  return <div key={i} className={`det-bubble ${isMed && revealed ? 'det-gold' : ''}`} style={{ width: 36, height: 36, fontSize: '0.9rem' }}>{v}</div>;
                })}
              </div>
              {revealed && (
                <div style={{ marginTop: 8, fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--gold)' }}>Median = {med}</div>
              )}
            </div>
          ))}
        </div>
        {!revealed && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button className="btn btn-teal btn-sm" onClick={() => setRevealed(true)}>Reveal Medians</button>
          </div>
        )}
        {revealed && !chosen && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <div style={{ color: 'var(--text-secondary)', marginBottom: 12, fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
              Which dataset has the <strong style={{ color: 'var(--gold)' }}>higher median</strong>?
            </div>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
              <button className="btn btn-outline btn-sm" style={{ color: 'var(--teal)', borderColor: 'var(--teal)' }} onClick={() => check('A')}>Set A (median 25)</button>
              <button className="btn btn-outline btn-sm" style={{ color: '#9c27b0', borderColor: '#9c27b0' }} onClick={() => check('B')}>Set B (median 28)</button>
            </div>
          </div>
        )}
        <FeedbackBanner state={ansState}
          correctMsg="Set B has higher median (28 > 25). Even though both have same count, Set B's middle value is larger!"
          wrongMsg="Check again: Set A median = 25, Set B median = 28. Which is bigger?" />
      </div>
    );
  };

  const R2 = () => {
    const datasets = [
      { label: 'Dataset 1', data: [3, 7, 11, 15, 19], median: 11 },
      { label: 'Dataset 2', data: [4, 8, 12, 16], median: 10 },
      { label: 'Dataset 3', data: [5, 9, 13, 17, 21, 25], median: 15 },
    ];
    const medians = [15, 10, 11];
    const [matches, setMatches] = useState({ 0: null, 1: null, 2: null });
    const [checked, setChecked] = useState(false);
    const [result, setResult] = useState(null);

    const assign = (dataIdx, med) => {
      if (checked) return;
      const newMatches = { ...matches };
      Object.keys(newMatches).forEach(k => { if (newMatches[k] === med) newMatches[k] = null; });
      newMatches[dataIdx] = newMatches[dataIdx] === med ? null : med;
      setMatches(newMatches);
    };
    const checkMatches = () => {
      const correct = datasets.every((d, i) => matches[i] === d.median);
      setChecked(true);
      setResult(correct);
      if (correct) setTimeout(() => setRoundDone(true), 1000);
      else setTimeout(() => { setChecked(false); setResult(null); setMatches({ 0: null, 1: null, 2: null }); }, 1500);
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center', marginBottom: 12 }}>
          Tap a dataset row, then tap its correct median to match!
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          {datasets.map((d, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
              background: 'rgba(255,255,255,0.04)', border: `2px solid ${checked ? (matches[i] === d.median ? 'var(--green)' : 'var(--red)') : 'rgba(255,255,255,0.1)'}`,
              borderRadius: 'var(--radius-md)', padding: '12px 14px',
            }}>
              <div style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--gold)', fontWeight: 700, marginBottom: 4 }}>{d.label}</div>
                <div className="bubble-row" style={{ gap: 4, flexWrap: 'nowrap' }}>
                  {d.data.map((v, j) => <div key={j} className="det-bubble" style={{ width: 30, height: 30, fontSize: '0.8rem' }}>{v}</div>)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {medians.map((m, j) => {
                  const assigned = matches[i] === m;
                  const usedElsewhere = Object.entries(matches).some(([k, v]) => k !== String(i) && v === m);
                  return (
                    <div key={j}
                      className={`det-bubble ${assigned ? 'det-gold' : ''} ${usedElsewhere ? 'det-muted' : ''}`}
                      style={{ cursor: 'pointer', width: 38, height: 38, fontSize: '0.9rem', opacity: usedElsewhere ? 0.4 : 1 }}
                      onClick={() => assign(i, m)}>
                      {m}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 12 }}>
          Available medians: <strong style={{ color: 'var(--gold)' }}>10, 11, 15</strong>
        </div>
        {Object.values(matches).every(v => v !== null) && !checked && (
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary btn-sm" onClick={checkMatches}>Check Matches</button>
          </div>
        )}
        {checked && (
          <div className={`feedback-banner ${result ? 'correct' : 'wrong'}`} style={{ marginTop: 12 }}>
            {result ? 'Perfect! All 3 matched correctly!' : 'Some are wrong — try again! Use the (n+1)/2 formula'}
          </div>
        )}
      </div>
    );
  };

  const ROUND_TITLES = ['Animate and Find Median', 'Compare 2 Datasets', 'Match Dataset to Median'];
  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];

  return (
    <div className="station-card">
      <div className="station-title">Station 3 — Bar Race Challenge</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Round {round + 1} complete!</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>{round + 1 >= 3 ? 'Next Station' : `Round ${round + 2}`}</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 4 — Outlier Lab
   R1: Drag slider observe Mean vs Median
   R2: Predict MCQ
   R3: Real-world salary solve
══════════════════════════════════════════════════════════ */
function Station4({ onComplete }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1); setRoundDone(false);
  };

  const R0 = () => {
    const base = [45, 48, 50, 47, 52, 49, 51];
    const [outlier, setOutlier] = useState(60);
    const [showOutlier, setShowOutlier] = useState(false);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const [obsPhase, setObsPhase] = useState('explore');

    const data = showOutlier ? [...base, outlier] : base;
    const sorted = [...data].sort((a, b) => a - b);
    const n = sorted.length;
    const mean = +(data.reduce((a, b) => a + b, 0) / n).toFixed(1);
    const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];
    const minV = Math.min(...data, 40); const maxV = Math.max(...data, 65);
    const toPos = v => ((v - minV) / (maxV - minV)) * 100;

    const checkAns = () => {
      if (ansVal.toLowerCase() === 'mean') {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center' }}>Base data: <strong style={{ color: 'var(--gold)' }}>{base.join(', ')}</strong></div>
        <div className="bubble-track">
          {base.map((v, i) => <div key={i} className="data-bubble base-bubble" style={{ left: `${toPos(v)}%`, bottom: 44 }}>{v}</div>)}
          {showOutlier && <div className="data-bubble outlier-bubble" style={{ left: `${Math.min(toPos(outlier), 92)}%`, bottom: 40, animation: 'popIn 0.5s ease' }}>{outlier}</div>}
          <div className="stat-marker mean-marker" style={{ left: `${toPos(mean)}%`, transition: 'left 0.5s ease', bottom: 32 }}>
            <div className="stat-marker-line" style={{ background: 'var(--red)', height: 60 }} />
            <div className="stat-marker-label" style={{ color: 'var(--red)', top: -24 }}>Mean<br />{mean}</div>
          </div>
          <div className="stat-marker" style={{ left: `${toPos(median)}%`, transition: 'left 0.4s ease', bottom: 32 }}>
            <div className="stat-marker-line" style={{ background: 'var(--gold)', height: 60 }} />
            <div className="stat-marker-label" style={{ color: 'var(--gold)', bottom: -24 }}>Med<br />{median}</div>
          </div>
          <div className="bubble-axis" />
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 14, margin: '8px 0 12px' }}>
          <label className="toggle-label">
            <input type="checkbox" className="toggle-input" checked={showOutlier} onChange={e => setShowOutlier(e.target.checked)} />
            <span className="toggle-track"><span className="toggle-thumb" /></span>
            <span style={{ fontWeight: 600 }}>{showOutlier ? 'Outlier ON' : 'Add Outlier'}</span>
          </label>
          {showOutlier && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <span style={{ color: 'var(--red)', fontWeight: 700, minWidth: 60 }}>= {outlier}</span>
              <input type="range" min={60} max={300} value={outlier} onChange={e => setOutlier(Number(e.target.value))} className="slider-input" style={{ flex: 1 }} />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>300</span>
            </div>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, margin: '8px 0 16px' }}>
          <div className="stat-card" style={{ borderColor: 'rgba(239,83,80,0.4)', background: 'rgba(239,83,80,0.07)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Mean</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, color: 'var(--red)', transition: 'all 0.4s' }}>{mean}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{showOutlier ? 'Pulled!' : 'Normal'}</div>
          </div>
          <div className="stat-card" style={{ borderColor: 'rgba(255,193,7,0.4)', background: 'rgba(255,193,7,0.07)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Median</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, color: 'var(--gold)', transition: 'all 0.4s' }}>{median}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{showOutlier ? 'Barely changed' : 'Normal'}</div>
          </div>
        </div>
        {showOutlier && obsPhase === 'explore' && (
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-teal btn-sm" onClick={() => setObsPhase('answer')}>I see a pattern — Answer Question</button>
          </div>
        )}
        {obsPhase === 'answer' && (
          <>
            <div className="sim-explain-box">
              <div style={{ fontSize: '1rem', textAlign: 'center', fontFamily: 'var(--font-display)' }}>
                Which measure was <strong style={{ color: 'var(--red)' }}>more affected</strong> by the outlier?<br />
                Type: <span style={{ color: 'var(--gold)' }}>mean</span> or <span style={{ color: 'var(--gold)' }}>median</span>
              </div>
            </div>
            <div className="answer-row">
              <input className={`answer-input ${ansState}`} type="text" value={ansVal} placeholder="mean or median" onChange={e => setAnsVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && checkAns()} style={{ width: 160, fontSize: '1.1rem' }} />
              <button className="btn btn-primary btn-sm" onClick={checkAns}>Check</button>
            </div>
          </>
        )}
        <FeedbackBanner state={ansState}
          correctMsg="Mean is more affected! Outliers drag the mean far away while median stays robust."
          wrongMsg="Type mean — it got pulled by the outlier, while median barely moved!" />
      </div>
    );
  };

  const R1 = () => {
    const scenarios = [
      {
        q: "Sarah's monthly income data: [25000, 27000, 26000, 28000, 500000]. Will the mean or median better represent a typical income?",
        correct: 'Median',
        opts: ['Mean', 'Median', 'Both equally', 'Neither'],
        explain: 'Mean = Rs.121,200 (dragged by 5,00,000). Median = Rs.26,000. Median truly represents typical income!',
      },
      {
        q: 'Class test scores: [45, 50, 48, 52, 47, 49, 51]. No outliers. Which measure is easier to interpret here?',
        correct: 'Both equally',
        opts: ['Mean', 'Median', 'Both equally', 'Neither'],
        explain: 'With no outliers, Mean and Median are very close. Both give a good typical picture!',
      },
      {
        q: 'A company adds a CEO salary of Rs.5 Crore to employee data [30K-80K]. The mean salary jumps to Rs.2.5L. Is this a fair representation?',
        correct: 'No, use Median',
        opts: ['Yes, mean is always best', 'No, use Median', 'Remove the CEO data', 'No, use Mode'],
        explain: 'The CEO is an outlier. Median ignores extremes and shows the actual typical employee salary.',
      },
    ];
    const [sIdx, setSIdx] = useState(0);
    const [chosen, setChosen] = useState(null);
    const [revealed, setRevealed] = useState(false);

    const sc = scenarios[sIdx];
    const handleChoice = (opt) => {
      if (revealed) return;
      setChosen(opt);
      setRevealed(true);
      if (opt === sc.correct && sIdx + 1 >= scenarios.length) {
        setTimeout(() => setRoundDone(true), 1200);
      } else if (opt === sc.correct) {
        setTimeout(() => { setSIdx(i => i + 1); setChosen(null); setRevealed(false); }, 1300);
      }
    };

    return (
      <div>
        <div className="sim-explain-box" style={{ marginBottom: 16 }}>
          <div className="sim-explain-title">Scenario {sIdx + 1} of {scenarios.length} — Predict First!</div>
          <div style={{ fontSize: '1.05rem', fontFamily: 'var(--font-display)', lineHeight: 1.6 }}>{sc.q}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sc.opts.map((opt, i) => {
            const isCorrect = opt === sc.correct;
            const isChosen = opt === chosen;
            let cls = 'reflect-option';
            if (revealed) cls += isChosen && isCorrect ? ' correct' : isChosen ? ' wrong' : isCorrect ? ' correct' : '';
            return (
              <button key={i} className={cls} onClick={() => handleChoice(opt)} disabled={revealed}>
                <span className="reflect-option-emoji">{revealed ? (isCorrect ? '\u2705' : isChosen ? '\u274C' : '\u25CB') : '\u25CB'}</span>
                {opt}
              </button>
            );
          })}
        </div>
        {revealed && (
          <div className={`feedback-banner ${chosen === sc.correct ? 'correct' : 'wrong'}`} style={{ marginTop: 12 }}>
            {sc.explain}
          </div>
        )}
      </div>
    );
  };

  const R2 = () => {
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const [step, setStep] = useState(0);

    const salaries = [28000, 32000, 35000, 29000, 31000, 36000, 850000];
    const sorted = [...salaries].sort((a, b) => a - b);
    const mean = Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length);
    const median = sorted[3];

    const checkMean = () => {
      if (parseInt(ansVal) === mean) {
        setAnsState('correct');
        setTimeout(() => { setStep(1); setAnsVal(''); setAnsState('idle'); }, 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };
    const checkMedian = () => {
      if (parseInt(ansVal) === median) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Company Salary Problem</div>
          <div style={{ fontSize: '1rem', fontFamily: 'var(--font-display)', lineHeight: 1.7 }}>
            7 employees earn (Rs.): <span style={{ color: 'var(--teal-light)' }}>28000, 32000, 35000, 29000, 31000, 36000</span> and the CEO earns <span style={{ color: 'var(--red)', fontWeight: 700 }}>Rs.8,50,000</span>
          </div>
        </div>
        {step === 0 && (
          <>
            <div className="tip-box">Step 1: Calculate the Mean salary. Sum = {salaries.reduce((a, b) => a + b, 0).toLocaleString()}, n = 7</div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkMean} state={ansState} label="Mean (Rs.)" placeholder={mean} />
            <FeedbackBanner state={ansState} correctMsg={`Mean = Rs.${mean.toLocaleString()}. The CEO drags it way up!`} wrongMsg={`Hint: total / 7 = ${mean}`} />
          </>
        )}
        {step >= 1 && (
          <>
            <div className="tip-box" style={{ background: 'rgba(255,193,7,0.08)', borderColor: 'rgba(255,193,7,0.3)' }}>
              Step 2: Sorted: [{sorted.map(v => v.toLocaleString()).join(', ')}]<br />
              n=7 (odd) — 4th value = Median. Find it!
            </div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkMedian} state={ansState} label="Median (Rs.)" placeholder={median} />
            <FeedbackBanner state={ansState}
              correctMsg={`Median = Rs.${median.toLocaleString()}. Much more representative! Mean (Rs.${mean.toLocaleString()}) is misleading because of the CEO salary.`}
              wrongMsg="Hint: 4th value in sorted list" />
          </>
        )}
      </div>
    );
  };

  const ROUND_TITLES = ['Drag and Observe', 'Predict the Answer', 'Real-World Solve'];
  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];

  return (
    <div className="station-card">
      <div className="station-title">Station 4 — Outlier Lab</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Round {round + 1} complete!</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>{round + 1 >= 3 ? 'Next Station' : `Round ${round + 2}`}</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 5 — Dataset Builder
   R1: Build odd median = 9
   R2: Build even median = 11.5
   R3: Build dataset where median > mean
══════════════════════════════════════════════════════════ */
function Station5({ onComplete }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1); setRoundDone(false);
  };

  const R0 = () => {
    const TARGET = 9;
    const POOL = [2, 4, 6, 7, 8, 9, 10, 11, 13, 15, 17, 3, 5, 12, 14];
    const [chosen, setChosen] = useState([]);
    const [checked, setChecked] = useState(false);
    const [result, setResult] = useState(null);

    const sorted = [...chosen].sort((a, b) => a - b);
    const n = sorted.length;
    const median = n > 0 && n % 2 === 1 ? sorted[Math.floor(n / 2)] : null;

    const toggle = (num) => {
      if (checked) return;
      if (chosen.includes(num)) setChosen(c => c.filter(x => x !== num));
      else if (chosen.length < 7) setChosen(c => [...c, num]);
    };
    const check = () => {
      if (n < 3 || n % 2 === 0) return;
      setChecked(true);
      const ok = median === TARGET;
      setResult(ok);
      if (ok) setTimeout(() => setRoundDone(true), 1000);
      else setTimeout(() => { setChecked(false); setResult(null); }, 1200);
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Target: Median = {TARGET}</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            Pick an ODD number of values (3 to 7) so that the middle value = {TARGET}
          </div>
        </div>
        <div className="sim-label" style={{ marginTop: 12 }}>Tap to pick numbers:</div>
        <div className="num-picker-grid" style={{ maxWidth: 360, gridTemplateColumns: 'repeat(5, 1fr)' }}>
          {POOL.map((num, i) => (
            <div key={i} className={`num-picker-btn ${chosen.includes(num) ? 'num-picked' : ''} ${chosen.length >= 7 && !chosen.includes(num) ? 'num-disabled' : ''}`}
              onClick={() => toggle(num)}>
              {num}{chosen.includes(num) && <span className="num-check">+</span>}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, margin: '16px 0', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Count</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, color: n % 2 === 1 ? 'var(--green)' : 'var(--red)' }}>{n} {n % 2 === 1 ? '(odd)' : n > 0 ? '(even)' : ''}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Live Median</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: median === TARGET ? 'var(--green)' : 'var(--gold)' }} key={median}>
              {median ?? '--'}
            </div>
          </div>
        </div>
        <div className="sim-lane" style={{ minHeight: 50, marginBottom: 12 }}>
          {sorted.map((v, i) => {
            const isMed = i === Math.floor(n / 2) && n % 2 === 1;
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                {isMed && <div style={{ fontSize: '0.65rem', color: 'var(--gold)' }}>MED</div>}
                <div className={`sim-card lane-card ${isMed ? 'lane-median' : ''}`} style={{ width: 40, height: 40, fontSize: '1rem' }}>{v}</div>
              </div>
            );
          })}
          {n === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Pick numbers above</span>}
        </div>
        {n >= 3 && n % 2 === 1 && (
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary btn-sm" onClick={check}>Check My Dataset</button>
          </div>
        )}
        {checked && <div className={`feedback-banner ${result ? 'correct' : 'wrong'}`}>{result ? `Median = ${TARGET}! Perfect dataset!` : `Median = ${median}, not ${TARGET}. Try different numbers!`}</div>}
      </div>
    );
  };

  const R1 = () => {
    const TARGET = 11.5;
    const POOL = [5, 8, 10, 11, 12, 14, 16, 18, 7, 9, 13, 15, 3, 6, 20];
    const [chosen, setChosen] = useState([]);
    const [checked, setChecked] = useState(false);
    const [result, setResult] = useState(null);

    const sorted = [...chosen].sort((a, b) => a - b);
    const n = sorted.length;
    const median = n > 0 && n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : null;

    const toggle = (num) => {
      if (checked) return;
      if (chosen.includes(num)) setChosen(c => c.filter(x => x !== num));
      else if (chosen.length < 8) setChosen(c => [...c, num]);
    };
    const check = () => {
      if (n < 4 || n % 2 === 1) return;
      setChecked(true);
      const ok = median === TARGET;
      setResult(ok);
      if (ok) setTimeout(() => setRoundDone(true), 1000);
      else setTimeout(() => { setChecked(false); setResult(null); }, 1200);
    };

    const midL = n > 0 && n % 2 === 0 ? sorted[n / 2 - 1] : null;
    const midR = n > 0 && n % 2 === 0 ? sorted[n / 2] : null;

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Target: Even dataset, Median = {TARGET}</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            Pick an EVEN number of values (4 to 8). Middle pair must average to {TARGET}<br />
            Hint: two middle values that average to 11.5, e.g. 11 and 12
          </div>
        </div>
        <div className="num-picker-grid" style={{ maxWidth: 360, gridTemplateColumns: 'repeat(5, 1fr)' }}>
          {POOL.map((num, i) => (
            <div key={i} className={`num-picker-btn ${chosen.includes(num) ? 'num-picked' : ''} ${chosen.length >= 8 && !chosen.includes(num) ? 'num-disabled' : ''}`}
              onClick={() => toggle(num)}>
              {num}{chosen.includes(num) && <span className="num-check">+</span>}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 16, margin: '14px 0', justifyContent: 'center', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Count</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: n % 2 === 0 && n >= 4 ? 'var(--green)' : 'var(--red)' }}>{n} {n >= 4 && n % 2 === 0 ? '(even)' : ''}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Middle Pair</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, color: '#9c27b0' }}>{midL !== null ? `${midL} & ${midR}` : '--'}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Live Median</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, color: median === TARGET ? 'var(--green)' : 'var(--gold)' }} key={median}>{median ?? '--'}</div>
          </div>
        </div>
        <div className="sim-lane" style={{ minHeight: 50, marginBottom: 12 }}>
          {sorted.map((v, i) => {
            const isLeft = i === n / 2 - 1;
            const isRight = i === n / 2;
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                {(isLeft || isRight) && <div style={{ fontSize: '0.6rem', color: '#9c27b0' }}>{isLeft ? 'MID1' : 'MID2'}</div>}
                <div className={`sim-card lane-card ${(isLeft || isRight) ? 'lane-leftmid' : ''}`} style={{ width: 40, height: 40, fontSize: '1rem' }}>{v}</div>
              </div>
            );
          })}
          {n === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Pick numbers</span>}
        </div>
        {n >= 4 && n % 2 === 0 && (
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary btn-sm" onClick={check}>Check Dataset</button>
          </div>
        )}
        {checked && <div className={`feedback-banner ${result ? 'correct' : 'wrong'}`}>{result ? `Median = ${TARGET}! Middle pair averages perfectly!` : `Median = ${median}, not ${TARGET}. Need two middle values averaging to 11.5!`}</div>}
      </div>
    );
  };

  const R2 = () => {
    const POOL = [1, 2, 60, 70, 80, 90, 100, 3, 50, 65, 75, 85, 4, 55, 95];
    const [chosen, setChosen] = useState([]);
    const [checked, setChecked] = useState(false);
    const [result, setResult] = useState(null);

    const sorted = [...chosen].sort((a, b) => a - b);
    const n = sorted.length;
    const mean = n > 0 ? +(chosen.reduce((a, b) => a + b, 0) / n).toFixed(1) : null;
    const median = n > 0 ? (n % 2 === 1 ? sorted[Math.floor(n / 2)] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2) : null;
    const medGtMean = median !== null && mean !== null && median > mean;

    const toggle = (num) => {
      if (checked) return;
      if (chosen.includes(num)) setChosen(c => c.filter(x => x !== num));
      else if (chosen.length < 7) setChosen(c => [...c, num]);
    };
    const check = () => {
      if (n < 3) return;
      setChecked(true);
      setResult(medGtMean);
      if (medGtMean) setTimeout(() => setRoundDone(true), 1000);
      else setTimeout(() => { setChecked(false); setResult(null); }, 1200);
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Challenge: Make Median greater than Mean</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.6 }}>
            Build a dataset (3 to 7 values) where Median &gt; Mean.<br />
            Hint: Add a very <strong style={{ color: 'var(--red)' }}>low outlier</strong> — it pulls the mean DOWN while median stays up!
          </div>
        </div>
        <div className="num-picker-grid" style={{ maxWidth: 400, gridTemplateColumns: 'repeat(5, 1fr)' }}>
          {POOL.map((num, i) => (
            <div key={i} className={`num-picker-btn ${chosen.includes(num) ? 'num-picked' : ''} ${chosen.length >= 7 && !chosen.includes(num) ? 'num-disabled' : ''} ${[1, 2, 3, 4].includes(num) ? 'outlier-btn' : ''}`}
              onClick={() => toggle(num)}>
              {num}
              {chosen.includes(num) && <span className="num-check">+</span>}
            </div>
          ))}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--red)', textAlign: 'center', marginBottom: 8 }}>Red border numbers = potential low outliers</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, margin: '12px 0' }}>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: '10px 8px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Count</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--teal)' }}>{n}</div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(239,83,80,0.07)', borderRadius: 12, padding: '10px 8px', border: '1px solid rgba(239,83,80,0.2)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mean</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--red)' }} key={mean}>{mean ?? '--'}</div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(255,193,7,0.07)', borderRadius: 12, padding: '10px 8px', border: '1px solid rgba(255,193,7,0.2)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Median</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--gold)' }} key={median}>{median ?? '--'}</div>
          </div>
        </div>
        {n >= 3 && median !== null && (
          <div className={`feedback-banner ${medGtMean ? 'correct' : 'wrong'}`} style={{ marginBottom: 8 }}>
            {medGtMean ? `Median (${median}) > Mean (${mean}) — Great!` : `Median (${median}) is not > Mean (${mean}) yet — try adding a low outlier!`}
          </div>
        )}
        {n >= 3 && (
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary btn-sm" onClick={check}>Check!</button>
          </div>
        )}
        {checked && !result && (
          <div className="tip-box">Add one of the low outliers (1, 2, 3, or 4) to pull the Mean down while Median stays high!</div>
        )}
        {checked && result && <div className="feedback-banner correct">Perfect! You engineered a dataset where the low outlier drags the mean below the median!</div>}
      </div>
    );
  };

  const ROUND_TITLES = ['Build: Odd Median = 9', 'Build: Even Median = 11.5', 'Challenge: Median > Mean'];
  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];

  return (
    <div className="station-card">
      <div className="station-title">Station 5 — Dataset Builder</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Round {round + 1} complete!</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>{round + 1 >= 3 ? 'Go to Practice!' : `Round ${round + 2}`}</button>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════
   MAIN SimulatePhase
═══════════════════════════════════════ */
const STATIONS = [
  { id: 0, label: 'Detective Lab', icon: 'S1' },
  { id: 1, label: 'Balance Scale', icon: 'S2' },
  { id: 2, label: 'Bar Race', icon: 'S3' },
  { id: 3, label: 'Outlier Lab', icon: 'S4' },
  { id: 4, label: 'Dataset Builder', icon: 'S5' },
];

export default function SimulatePhase({ onComplete }) {
  const [station, setStation] = useState(0);
  const [completed, setCompleted] = useState([]);
  const { play } = useAudio();

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => { if (!cancelled) play('simulate_intro'); }, 500);
    return () => { clearTimeout(t); cancelled = true; };
  }, [play]);

  const handleComplete = useCallback(() => {
    setCompleted(prev => [...new Set([...prev, station])]);
    if (station + 1 < STATIONS.length) setStation(s => s + 1);
    else onComplete();
  }, [station, onComplete]);

  return (
    <div className="simulate-phase">
      <div className="simulate-header">
        <div className="simulate-label">Simulate Phase</div>
        <div className="simulate-sublabel">5 stations — 3 rounds each</div>
      </div>
      <div className="simulate-nav">
        {STATIONS.map(s => (
          <button key={s.id} className={`simulate-nav-btn ${station === s.id ? 'active' : ''}`}
            onClick={() => setStation(s.id)}
            style={completed.includes(s.id) ? { borderColor: 'var(--green)', color: 'var(--green-light)' } : {}}>
            {completed.includes(s.id) ? 'Done' : s.icon} {s.label}
          </button>
        ))}
      </div>
      {station === 0 && <Station1 key="s1" onComplete={handleComplete} />}
      {station === 1 && <Station2 key="s2" onComplete={handleComplete} />}
      {station === 2 && <Station3 key="s3" onComplete={handleComplete} />}
      {station === 3 && <Station4 key="s4" onComplete={handleComplete} />}
      {station === 4 && <Station5 key="s5" onComplete={handleComplete} />}
      {completed.length === STATIONS.length && (
        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <button className="btn btn-green btn-lg" onClick={onComplete}>Go to Practice!</button>
        </div>
      )}
    </div>
  );
}
