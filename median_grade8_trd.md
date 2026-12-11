# Technical Requirements Document (TRD)

## Median Quest: Find the Middle | Grade 8 Math, Statistics

**Intellia SG | React 18 + Vite**
Document version 1.0 | November 2026
Companion to: `median_grade8_prd.md`
Reference UI: https://equal-tau.vercel.app/ | Reference repo: https://github.com/dsamyak/equal

---

## 1. Technical Overview

Median Quest is a client-side React 18 single-page application (Vite + JSX) that mirrors the architecture of the reference repository: `src/` with `components/phases`, `components/simulations`, `components/quiz`, `components/gamification`, `components/shared`, `hooks`, `utils`, `data`; plus `scripts/` for offline audio generation and `api/` for a server-side ElevenLabs proxy.

### Differences from the reference architecture

| Area | Reference (Equal Groups) | Median Quest |
|---|---|---|
| Questions | Static `questionBank.js` (100 objects) | **Procedural generation engine** (`src/engine/`), 15 templates, seeded RNG, independent solver validation |
| Simulations | 3 stations (drag, tap, number pad) | **6 labs** with data-driven engines (sort rail, number line, dot plot, rosetta views, constraint solver) |
| Audio | Pre-generated + dynamic via client key | Pre-generated + dynamic via **server proxy** (API key never shipped to the browser), prefetch queue, per-session budget |
| Gate | None | **Learn-first gate**: labs complete + Learn Check pass |
| Misconceptions | Not modelled | Every distractor tagged with a misconception ID; hints and remediation use it |
| Embedding | WordPress embed | Iframe embed with `postMessage` progress and auto-resize |

### Step 0 (before any feature work): freeze the reference UI
1. Clone `dsamyak/equal`. Copy `src/App.css`, `index.html`, font imports and the keyframes into `src/theme/` unchanged.
2. Extract colour, radius, shadow and spacing values into `src/theme/tokens.css` (CSS variables) and `tokens.js`.
3. Re-use the reference's `ProgressMap`, `Mascot`, `XPTracker`, `StarRating`, `BadgePanel`, `StreakCounter`, `WorldMap`, `FeedbackOverlay`, `NumberPad` (extended with decimal/negative keys) as the base; do not redesign them.
4. Only add new components where the PRD lists them (PRD §12.4).

---

## 2. Technology Stack

| Layer | Choice | Rationale |
|---|---|---|
| UI | React 18, JSX | Parity with reference |
| Build | Vite | Parity (`vite.config.js`) |
| State | `useReducer` + context (global), `useState` (local lab state) | Parity; sufficient |
| Styling | CSS Modules + Tailwind (as in reference) + shared `tokens.css` | Parity |
| Drag and drop | `@dnd-kit/core` + `@dnd-kit/sortable` | Touch, pointer and **keyboard** sensors built in; accessibility announcements |
| Charts | Hand-written inline SVG components (`DotPlot`, `NumberLine`, `StemLeaf`) | Full control of interaction; tiny bundle |
| Animation | CSS keyframes + a small FLIP hook (`useFlip`) for sort animation | No heavy animation library |
| Icons | Lucide React | Parity |
| Persistence | `localStorage` (24 h resume) | No backend |
| Audio | HTML5 `Audio` + ElevenLabs (Alice) | Parity |
| Audio proxy | Vercel serverless function `api/tts.js` | Hide API key; cache; rate-limit |
| Testing | Vitest (unit, property/fuzz), React Testing Library, Playwright (e2e), axe-core (a11y) | See §16 |
| Language | JavaScript (JSDoc types) with `// @ts-check` on `src/engine/*` | Parity with reference; type safety where it matters |
| Hosting | Vercel (as in the reference) embedded on intelliasg.com | Parity |

**Math:** vanilla JS using integer-scaled arithmetic (see §6.1); no math library.

---

## 3. Project Structure

```
median-quest/
├── public/
│   └── assets/
│       ├── audio/                     # Pre-generated ElevenLabs .mp3 (≈120–150 files)
│       └── images/
│           ├── mascot-{idle,happy,thinking,celebrate,encourage}.svg
│           ├── avatars/               # diverse avatar set (sprite sheet + individual SVG)
│           ├── cities/                # 10 world-map skyline tiles
│           └── globe.svg
├── src/
│   ├── main.jsx
│   ├── App.jsx                        # Root, global reducer, phase router
│   ├── App.css                        # Copied from reference, then extended
│   ├── theme/
│   │   ├── tokens.css                 # Extracted from reference
│   │   └── tokens.js
│   ├── engine/                        # ★ Pure logic, no React. 100% unit-tested.
│   │   ├── rng.js                     # Seeded PRNG + helpers
│   │   ├── util.js                    # rejectUntil, genValues, round2, hash6 (see §6.5)
│   │   ├── stats.js                   # median, mean, modes, range, freq-table median, positions
│   │   ├── names.js                   # Global name pool + selection rules
│   │   ├── contexts.js                # Context catalogue (units, plausible ranges, labels)
│   │   ├── misconceptions.js          # M1–M12 definitions, hints, remediation map
│   │   ├── distractors.js             # Misconception-tagged distractor builder
│   │   ├── mcq.js                     # Option assembly + correct-position balancing
│   │   ├── explain.js                 # Explanation-step builder (replay script)
│   │   ├── templates/
│   │   │   ├── index.js               # Template registry
│   │   │   ├── t01_oddSorted.js
│   │   │   ├── t02_oddUnsorted.js
│   │   │   ├── t03_evenAverage.js
│   │   │   ├── t04_dotPlot.js
│   │   │   ├── t05_freqTable.js
│   │   │   ├── t06_stemLeaf.js
│   │   │   ├── t07_position.js
│   │   │   ├── t08_effect.js
│   │   │   ├── t09_chooseMeasure.js
│   │   │   ├── t10_missingValue.js
│   │   │   ├── t11_spotError.js
│   │   │   ├── t12_buildSet.js
│   │   │   ├── t13_compareGroups.js
│   │   │   ├── t14_trueFalse.js
│   │   │   └── t15_multiStep.js
│   │   ├── blueprint.js               # World → template mix → tier params
│   │   ├── sessionBuilder.js          # Builds 100 questions + bonus sets, dedupe, balancing
│   │   ├── labs/                      # Lab round generators (A–F)
│   │   │   ├── labA.js … labF.js
│   │   ├── validate.js                # assertQuestion() independent verification
│   │   └── solver.js                  # Independent solver used by validate + tests
│   ├── components/
│   │   ├── IntroScreen.jsx
│   │   ├── ProgressMap.jsx            # 5-phase dot tracker (top bar)
│   │   ├── Sidebar.jsx                # Vertical phase map + mini globe (tablet+)
│   │   ├── BottomBar.jsx              # XP | Stars | Streak | nav | audio | settings
│   │   ├── PulseCheck.jsx             # Optional pre-check (3 Qs)
│   │   ├── phases/
│   │   │   ├── WonderPhase.jsx
│   │   │   ├── StoryPhase.jsx         # 8 panels + LearnCard + QuickCheck
│   │   │   ├── SimulatePhase.jsx      # Lab wrapper + lab-progress rail
│   │   │   ├── LearnCheck.jsx         # Gate (5 Qs, ≥4 to pass)
│   │   │   ├── PlayPhase.jsx          # IntelliPlay™ engine
│   │   │   └── ReflectPhase.jsx
│   │   ├── labs/
│   │   │   ├── LabShell.jsx           # Common chrome: instructions, hints, discovery question, sandbox toggle
│   │   │   ├── LineupLab.jsx          # Lab A
│   │   │   ├── EvenCrowdLab.jsx       # Lab B
│   │   │   ├── HalfAndHalfLab.jsx     # Lab C
│   │   │   ├── OutlierStormLab.jsx    # Lab D
│   │   │   ├── TableDetectiveLab.jsx  # Lab E
│   │   │   ├── MedianMixerLab.jsx     # Lab F
│   │   │   └── Sandbox.jsx            # "Try your own data"
│   │   ├── quiz/
│   │   │   ├── QuestionRenderer.jsx   # Polymorphic dispatcher on question.input.kind
│   │   │   ├── inputs/
│   │   │   │   ├── NumericInput.jsx   # Decimal/negative/locale aware
│   │   │   │   ├── ChoiceInput.jsx
│   │   │   │   ├── TapNumberLine.jsx
│   │   │   │   ├── StepPicker.jsx     # T11
│   │   │   │   ├── BuildSetInput.jsx  # T12
│   │   │   │   └── TrueFalseInput.jsx
│   │   │   ├── DataView.jsx           # Renders list / dotplot / table / stem-leaf from question.data
│   │   │   ├── ExplainPlayer.jsx      # Animated worked replay (explain steps)
│   │   │   ├── HintOverlay.jsx
│   │   │   └── WhyStrip.jsx
│   │   ├── gamification/
│   │   │   ├── XPTracker.jsx
│   │   │   ├── StarRating.jsx
│   │   │   ├── BadgePanel.jsx
│   │   │   ├── StreakCounter.jsx
│   │   │   ├── RankBadge.jsx
│   │   │   ├── WorldMap.jsx
│   │   │   └── GrowthMeter.jsx
│   │   └── shared/
│   │       ├── Mascot.jsx
│   │       ├── CharacterCard.jsx
│   │       ├── OrderRail.jsx
│   │       ├── NumberLine.jsx
│   │       ├── DotPlot.jsx
│   │       ├── StemLeaf.jsx
│   │       ├── FreqTable.jsx
│   │       ├── FreqStrip.jsx
│   │       ├── HalfMeter.jsx
│   │       ├── GhostCard.jsx
│   │       ├── ConstraintList.jsx
│   │       ├── NumberPad.jsx
│   │       ├── FeedbackOverlay.jsx
│   │       ├── Glossary.jsx
│   │       └── LiveRegion.jsx         # aria-live announcer
│   ├── data/
│   │   ├── storyContent.js            # 8 panels: text, visuals, learn cards, quick checks
│   │   ├── labContent.js              # Lab instructions, discovery questions
│   │   ├── narration.js               # Fixed phrases (key → {text, style}); single source of truth
│   │   └── glossary.js
│   ├── hooks/
│   │   ├── useAudio.js                # Narration queue, prefetch, budget
│   │   ├── useGameState.js
│   │   ├── useLocalStorage.js         # 24 h resume
│   │   ├── useFlip.js                 # FLIP animation helper
│   │   ├── useEmbedBridge.js          # postMessage to parent page
│   │   └── usePrefersReducedMotion.js
│   └── utils/
│       ├── audioMap.js                # AUTO-GENERATED: text → mp3 path
│       ├── format.js                  # Number formatting + spoken-number conversion
│       ├── scoring.js                 # XP, stars, ranks
│       └── badgeEngine.js
├── api/
│   └── tts.js                         # ElevenLabs proxy (cache + rate limit + budget)
├── scripts/
│   ├── generate_audio.js              # Pre-generate fixed phrases from narration.js
│   ├── clean_audio.js
│   └── fuzz_questions.js              # CLI fuzz runner for the generator
├── tests/
│   ├── engine/*.test.js
│   ├── components/*.test.jsx
│   └── e2e/*.spec.js
├── index.html
├── package.json
├── vite.config.js
└── .gitignore
```

---

## 4. Application State Architecture

### 4.1 Global state (`App.jsx`, `useReducer`)

```js
const initialState = {
  // Navigation
  phase: 'intro',            // 'intro'|'wonder'|'story'|'simulate'|'learncheck'|'play'|'reflect'|'results'
  storyPanel: 0,             // 0–7
  storyChecks: Array(8).fill(false),

  // Labs
  currentLab: 0,             // 0=A … 5=F
  labsComplete: Array(6).fill(false),
  labRound: 0,
  labPerfect: { D: true, B_noWrong: true },   // flags for badges

  // Learn check
  learnCheck: { attempts: 0, passed: false, lastScore: null, remediationLab: null },

  // Pulse (optional pre-check)
  pulse: { taken: false, score: null, total: 3 },

  // Play
  seed: null,                // string; derived from sessionId
  questions: [],             // 100 generated Question objects (lazy per world; see §7.9)
  currentQuestion: 0,        // 0–99
  currentWorld: 0,           // 0–9
  worldScores: Array(10).fill(null),
  worldAttempt: Array(10).fill(0), // retry count → used in seed so retries are new
  bonusUnlocked: Array(10).fill(false),
  attemptCount: 0,
  hintsUsed: 0,
  typeStats: {},             // { T01: {seen, firstTry}, ... } for badges + Reflect report
  misconceptionHits: {},     // { M1: 3, M4: 1, ... } for remediation + Reflect report

  // Gamification
  xp: 0, totalStars: 0, streak: 0, maxStreak: 0, badges: [], rank: 'rookie',

  // Phase completion
  phaseComplete: { wonder:false, story:false, simulate:false, play:false, reflect:false },

  // Session
  sessionId: crypto.randomUUID(),
  startedAt: Date.now(),

  // Settings
  audioEnabled: true, captions: true, audioSpeed: 1, reduceMotion: false, musicEnabled: false,
};
```

### 4.2 Actions

```js
export const ACTIONS = {
  SET_PHASE, NEXT_STORY_PANEL, STORY_CHECK_DONE,
  COMPLETE_LAB, NEXT_LAB_ROUND, SET_LAB_FLAG,
  PULSE_DONE, LEARN_CHECK_RESULT,
  START_SESSION, LOAD_WORLD_QUESTIONS, RETRY_WORLD,
  ANSWER_CORRECT, ANSWER_INCORRECT, USE_HINT, NEXT_QUESTION, FINISH_WORLD,
  UNLOCK_BADGE, COMPLETE_PHASE,
  SET_SETTING, RESTORE_SESSION, RESET_SESSION,
};
```

### 4.3 Key reducer logic

```js
case ACTIONS.ANSWER_CORRECT: {
  const { questionType } = action.payload;
  const attempt = state.attemptCount + 1;
  const xpEarned = calcXP(attempt, state.hintsUsed, state.streak);
  const streak = state.streak + 1;
  const w = Math.floor(state.currentQuestion / 10);
  const worldScores = [...state.worldScores];
  worldScores[w] = (worldScores[w] ?? 0) + 1;

  const ts = { ...state.typeStats };
  const cur = ts[questionType] ?? { seen: 0, firstTry: 0, correct: 0 };
  ts[questionType] = {
    seen: cur.seen + 1,
    correct: cur.correct + 1,
    firstTry: cur.firstTry + (attempt === 1 && state.hintsUsed === 0 ? 1 : 0),
  };

  const next = {
    ...state,
    xp: state.xp + xpEarned,
    streak, maxStreak: Math.max(state.maxStreak, streak),
    worldScores, totalStars: calcTotalStars(worldScores),
    typeStats: ts, attemptCount: 0, hintsUsed: 0,
  };
  next.rank = rankForXP(next.xp);
  return next;
}

case ACTIONS.ANSWER_INCORRECT: {
  const { misconceptionId } = action.payload;       // may be undefined
  const mh = { ...state.misconceptionHits };
  if (misconceptionId) mh[misconceptionId] = (mh[misconceptionId] ?? 0) + 1;
  return { ...state, streak: 0, attemptCount: state.attemptCount + 1, misconceptionHits: mh };
}
```

When a question is *abandoned after the third failed attempt* (explanation shown), the question is counted as seen but not correct, and `NEXT_QUESTION` advances.

### 4.4 Phase gate rules (enforced in the router)

```js
export function canEnter(phase, s) {
  switch (phase) {
    case 'play':       return s.labsComplete.every(Boolean) && s.learnCheck.passed;
    case 'learncheck': return s.labsComplete.every(Boolean);
    case 'simulate':   return s.phaseComplete.story;
    case 'story':      return s.phaseComplete.wonder;
    case 'reflect':    return s.phaseComplete.play || s.worldScores.filter(v => v != null).length >= 3;
    default:           return true;
  }
}
```

A `?review=1` URL parameter (teacher/QA mode) bypasses the gates.

---

## 5. Data Models

### 5.1 Question schema

```js
/**
 * @typedef {Object} Question
 * @property {string}  id             // `${templateId}_${world}_${index}_${hash6}`
 * @property {string}  templateId     // 'T01'…'T15'
 * @property {number}  world          // 0–9 (or 'check' / 'pulse' / 'bonus')
 * @property {1|2|3}   tier
 * @property {string}  seed           // exact seed that reproduces this question
 * @property {string}  signature      // dedupe key: templateId + normalised data + names
 * @property {string[]} objectives    // ['LO2'] …
 *
 * @property {Stem}    stem           // narrated + displayed text (single source)
 * @property {Data}    data           // structured data for DataView
 * @property {Input}   input          // how the student answers
 * @property {Answer}  answer         // canonical correct answer
 * @property {Option[]=} options      // for choice inputs
 * @property {Hint[]}  hints          // length 3 (see §5.3)
 * @property {ExplainStep[]} explain  // scripted worked replay
 * @property {string}  why            // one-line "Why?" strip text
 * @property {Object=} meta           // template-specific (e.g., injected error type)
 */

/** @typedef {{ text: string, segments: {text:string, style:string}[] }} Stem */

/** @typedef {
 *   {kind:'list', values:number[], unit?:string, labels?:string[]} |
 *   {kind:'dotplot', values:number[], axis:{min:number,max:number,step:number}, unit?:string} |
 *   {kind:'freq', rows:{value:number,freq:number}[], unit?:string, label?:string} |
 *   {kind:'stem', leaves:Record<string,number[]>, key:{stem:number,leaf:number,meaning:string}} |
 *   {kind:'two-lists', a:{label:string,values:number[]}, b:{label:string,values:number[]}} |
 *   {kind:'steps', steps:string[]} |      // T11 worked solution
 *   {kind:'none'}
 * } Data */

/** @typedef {
 *   {kind:'number', decimals?:number, allowNegative?:boolean, tolerance?:number} |
 *   {kind:'choice'} | {kind:'tf'} | {kind:'tap-number-line', axis:Object, tolerance:number} |
 *   {kind:'step-pick'} | {kind:'build', constraints:Constraint[], n:number}
 * } Input */

/** @typedef {{kind:'number',value:number}|{kind:'choice',id:string}|{kind:'tf',value:boolean}|
 *            {kind:'step',index:number}|{kind:'build'}} Answer */

/** @typedef {{ id:string, label:string, value?:number, misconception?:string }} Option */
```

### 5.2 Constraint schema (T12 and Lab F)

```js
// Each constraint is a pure predicate over the student's array `xs`.
{ id:'n',        label:'Exactly 6 numbers',          test: xs => xs.length === 6 }
{ id:'median',   label:'Median is 14.5',             test: xs => median(xs) === 14.5 }
{ id:'min',      label:'Smallest number is at least 8', test: xs => Math.min(...xs) >= 8 }
{ id:'max',      label:'Largest number is at most 25',  test: xs => Math.max(...xs) <= 25 }
{ id:'distinct', label:'All numbers different',       test: xs => new Set(xs).size === xs.length }
{ id:'int',      label:'Whole numbers only',          test: xs => xs.every(Number.isInteger) }
```
Constraint sets are generated **together with a witness solution** (a known valid set); the generator refuses a constraint set unless the witness satisfies all constraints (guarantees solvability).

### 5.3 Hint model

```js
hints: [
  { level: 1, text: "…misconception-targeted…", misconception: 'M1' },   // shown after wrong #1
  { level: 2, text: "…visual scaffold description…", scaffold: 'autosort+highlight' }, // wrong #2
  { level: 3, text: "…full explanation…",  scaffold: 'replay' }              // wrong #3
]
```
Level 1 is chosen by the **misconception of the last wrong answer** if known; otherwise a template-generic hint.

### 5.4 Explain steps (shared by Play, Learn Check and Labs' "Show me")

```js
/** @typedef {
 *  {op:'show',   say:string} |
 *  {op:'sort',   say:string} |
 *  {op:'highlight', idx:number[], say:string} |
 *  {op:'eliminatePair', say:string} |
 *  {op:'average', a:number, b:number, say:string} |
 *  {op:'cumulate', say:string} |
 *  {op:'mark', value:number, say:string} |
 *  {op:'conclude', say:string}
 * } ExplainStep */
```
`ExplainPlayer` interprets these with the same visual primitives used in the labs, so the explanation looks like the lab the student already used.

---

## 6. Generation Engine (core of the product)

### 6.1 Seeded RNG (`engine/rng.js`)

```js
// Seed → function() uint32 (xmur3), then mulberry32 for floats.
function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seedString) {
  const next = mulberry32(xmur3(seedString)());
  const rng = {
    float: () => next(),
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),          // inclusive
    chance: (p) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    pickOdd: (lo, hi) => { let v; do { v = rng.int(lo, hi); } while (v % 2 === 0); return v; },
    pickEven: (lo, hi) => { let v; do { v = rng.int(lo, hi); } while (v % 2 !== 0); return v; },
    shuffle: (arr) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    sample: (arr, k) => rng.shuffle(arr).slice(0, k),
  };
  return rng;
}

// Seed derivation: reproducible per student, unique across students and retries
export const questionSeed = (sessionId, world, attempt, index) =>
  `${sessionId}:${world}:${attempt}:${index}`;
```

> Production randomness: `sessionId` comes from `crypto.randomUUID()`, so seeds are unpredictable across students. Seeds are stored with each question so any reported bug can be replayed exactly.

### 6.2 Statistics core (`engine/stats.js`)

All numeric work uses **integer-scaled arithmetic** (scale 100) to avoid floating-point artefacts such as `14.499999`.

```js
const SCALE = 100;
const toI = (v) => Math.round(v * SCALE);
const fromI = (i) => i / SCALE;

export function sortedCopy(values) {
  return values.map(toI).sort((a, b) => a - b).map(fromI);
}

export function median(values) {
  if (!values.length) throw new Error('median of empty set');
  const s = values.map(toI).sort((a, b) => a - b);
  const n = s.length;
  const m = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
  return fromI(m);
}

export function mean(values) {
  const sum = values.map(toI).reduce((a, b) => a + b, 0);
  return fromI(sum / values.length);
}

export function modes(values) {
  const c = new Map();
  values.forEach((v) => c.set(v, (c.get(v) ?? 0) + 1));
  const top = Math.max(...c.values());
  if (top === 1) return [];                       // no mode
  return [...c].filter(([, k]) => k === top).map(([v]) => v).sort((a, b) => a - b);
}

export const range = (values) => fromI(Math.max(...values.map(toI)) - Math.min(...values.map(toI)));

/** 1-based median position(s): odd → [(n+1)/2]; even → [n/2, n/2+1] */
export function medianPositions(n) {
  return n % 2 ? [(n + 1) / 2] : [n / 2, n / 2 + 1];
}

/** rows: [{value, freq}] */
export function medianFromFreq(rows) {
  const sorted = [...rows].sort((a, b) => a.value - b.value);
  const N = sorted.reduce((a, r) => a + r.freq, 0);
  const at = (pos) => {
    let c = 0;
    for (const r of sorted) { c += r.freq; if (pos <= c) return r.value; }
    throw new Error('position out of range');
  };
  const [p1, p2] = medianPositions(N);
  return p2 === undefined ? at(p1) : fromI((toI(at(p1)) + toI(at(p2))) / 2);
}

export const expandFreq = (rows) => rows.flatMap((r) => Array(r.freq).fill(r.value));

export const isInData = (values, x) => values.some((v) => toI(v) === toI(x));
```

### 6.3 Independent solver (`engine/solver.js`)

`validate.js` **never trusts the template's own answer**. It re-derives the answer using a deliberately different implementation (sorts with `localeCompare`-free numeric comparator on a fresh array, uses `Decimal`-style string arithmetic for the average) and compares. Mismatch → the question is discarded and regenerated with seed suffix `#r1`, `#r2`…

```js
// Different algorithm on purpose: selection of the k-th smallest by repeated minimum removal.
export function solveMedianIndependent(values) {
  const pool = values.map((v) => Math.round(v * 1000));
  const kth = (k) => {
    const p = [...pool];
    for (let i = 0; i < k; i++) p.splice(p.indexOf(Math.min(...p)), 1);
    return Math.min(...p);
  };
  const n = pool.length;
  return n % 2 ? kth((n - 1) / 2) / 1000 : (kth(n / 2 - 1) + kth(n / 2)) / 2000;
}
```

### 6.4 Names and contexts

```js
// engine/names.js
export const NAMES = [
  { name:'Sarah', region:'CA', flag:'🇨🇦', gender:'f', protagonist:true },
  { name:'Mike',  region:'AU', flag:'🇦🇺', gender:'m', protagonist:true },
  { name:'John',  region:'GB', flag:'🇬🇧', gender:'m', protagonist:true },
  { name:'Aisha', region:'NG', flag:'🇳🇬', gender:'f', protagonist:true },
  { name:'Carlos',region:'MX', flag:'🇲🇽', gender:'m', protagonist:true },
  { name:'Priya', region:'IN', flag:'🇮🇳', gender:'f', protagonist:true },
  { name:'Wei',   region:'SG', flag:'🇸🇬', gender:'m', protagonist:true },
  { name:'Yuki',  region:'JP', flag:'🇯🇵', gender:'f', protagonist:true },
  // … full pool in PRD Appendix A (36 names), with optional `tts` phonetic field
];

/** Pick k names: all distinct, ≥ min(3, k) distinct regions, mixed genders where k ≥ 4. */
export function pickNames(rng, k, { preferProtagonists = false } = {}) {
  for (let tries = 0; tries < 50; tries++) {
    const pool = preferProtagonists && rng.chance(0.6)
      ? NAMES.filter((n) => n.protagonist) : NAMES;
    const chosen = rng.sample(pool, k);
    const regions = new Set(chosen.map((c) => c.region)).size;
    const genders = new Set(chosen.map((c) => c.gender)).size;
    if (regions >= Math.min(3, k) && (k < 4 || genders > 1)) return chosen;
  }
  return rng.sample(NAMES, k);   // fallback
}
```

```js
// engine/contexts.js: every context defines plausible ranges so data is realistic
export const CONTEXTS = {
  height:   { noun:'height',     unit:'cm',        lo:150, hi:190, dec:0, verb:'is' },
  quiz:     { noun:'quiz score', unit:'points',    lo:5,   hi:50,  dec:0 },
  steps:    { noun:'daily steps', unit:'thousand steps', lo:3, hi:18, dec:0 },
  delay:    { noun:'delay',      unit:'minutes',   lo:0,   hi:25,  dec:0 },
  rain:     { noun:'rainfall',   unit:'mm',        lo:2,   hi:90,  dec:1 },
  temp:     { noun:'temperature',unit:'°C',        lo:-15, hi:12,  dec:0, negatives:true },
  race:     { noun:'race time',  unit:'minutes',   lo:25,  hi:60,  dec:1 },
  screen:   { noun:'screen time',unit:'minutes',   lo:30,  hi:300, dec:0 },
  battery:  { noun:'battery life', unit:'hours',   lo:4,   hi:20,  dec:1 },
  savings:  { noun:'savings',    unit:'credits',   lo:10,  hi:200, dec:0 },
  // … plant growth, reading minutes, throw distance, game points
};
```

### 6.5 Generic helpers used by templates

```js
/** Retry a generator until validate(x) passes; throws after maxTries so bugs are loud. */
export function rejectUntil(gen, valid, maxTries = 300) {
  for (let i = 0; i < maxTries; i++) { const x = gen(i); if (valid(x)) return x; }
  throw new Error('rejectUntil: exhausted');
}

/** n values in [lo, hi] with at most `maxDupes` repeated values. dec = decimal places. */
export function genValues(rng, n, lo, hi, { dec = 0, maxDupes = 1 } = {}) {
  const f = 10 ** dec;
  const out = [];
  const counts = new Map();
  while (out.length < n) {
    const v = rng.int(Math.ceil(lo * f), Math.floor(hi * f)) / f;
    const c = counts.get(v) ?? 0;
    const dupesUsed = [...counts.values()].filter((x) => x > 1).length;
    if (c === 0 || (c === 1 && dupesUsed < maxDupes)) { counts.set(v, c + 1); out.push(v); }
  }
  return out;
}
```

---

## 7. Question Templates (T01 to T15)

Every template exports `generate({ rng, tier, world, names, ctx }) → Question` and, for tests, `params(tier)`.

### 7.0 Common pipeline

```
 rng(seed) → pick context + names → generate data (constraints) → compute answer (stats.js)
        → build distractors (tagged) → assemble stem (display = narration) → hints + explain steps
        → assertQuestion() (independent solver, option checks, parity check) → return
```
`assertQuestion` failure → regenerate with `seed#rN` (max 5 tries) → then fall back to the same template at tier−1; the failure is logged (console in dev, silent counter in prod).

### 7.1 Parameter table

| Template | Tier 1 | Tier 2 | Tier 3 | Distinct-answer requirement |
|---|---|---|---|---|
| T01 odd sorted | n ∈ {5,7}, values 5–40 | n ∈ {7,9}, 10–99 | n ∈ {9,11}, up to 150 or decimals | median ≠ mean (rounded), ≠ mode |
| T02 odd unsorted | n ∈ {5,7}, 5–40 | n ∈ {7,9} | n ∈ {9,11,13}, with duplicates and negatives | unsorted-middle ≠ median; ≥ 1 dupe in tier 3 |
| T03 even avg | n=6, mean-of-middles integer | n ∈ {6,8,10}, .5 allowed | n ∈ {8,10,12,14}, decimals, negatives, equal middles occasionally | middles differ (except flagged "equal-middle" variant, ≤ 10%) |
| T04 dot plot | n 9–13, axis 0–10 | n 11–17, axis 0–15 | n 15–21, axis with gap/outlier | answer on axis grid |
| T05 freq table | N odd ≤ 21, 4–5 rows | N even ≤ 30, 5–6 rows | N ≤ 40, 6–8 rows, decimals | middle *row* ≠ median row (M8 trap) in ≥ 60% |
| T06 stem-leaf | 1-digit leaves, n ≤ 13 | n ≤ 19 | decimal key (e.g., 2\|4 = 2.4), negatives via key | key shown; answer uses key |
| T07 position | n ∈ 5–25 (odd) | even n: "positions of the two middles" | N from table, or position after adding values | answer integer |
| T08 effect | add one value | remove max / change max | replace by outlier; compare effect on mean | outcome computed by recomputation |
| T09 choose measure | clear outlier or clear symmetry | skewed income-type contexts | multi-context with mode (categorical-like) | rule-engine verdict (§7.9) |
| T10 missing value | x is the median (odd n) | even n, x in middle pair | x elsewhere + solve with constraint | **unique** x by brute-force scan |
| T11 spot error | single error type | two plausible errors, one real | error in even/freq/stem solution | injected error is ground truth |
| T12 build set | n 5, median given | n 6, median x.5 + range limits | n 7, median + mean constraint | witness solution exists |
| T13 compare | medians differ clearly | medians close; ranges differ | tie in median → use range; outlier in one group | verdict computed |
| T14 true/false | M1–M6 statements | + M7, M10–M12 | + counter-example statements | truth computed on generated data |
| T15 multi-step | combine two groups | before/after + units | frequency + added values + compare | computed by composition of stats.js |

### 7.2 T02 reference implementation (unsorted odd list)

```js
// engine/templates/t02_oddUnsorted.js
import { median, mean, modes, medianPositions } from '../stats.js';
import { rejectUntil, genValues } from '../util.js';
import { pickNames } from '../names.js';
import { CONTEXTS } from '../contexts.js';
import { buildOptions } from '../mcq.js';
import { listDistractors } from '../distractors.js';
import { explainOddList } from '../explain.js';
import { fmt } from '../../utils/format.js';

const P = {
  1: { n: [5, 7], lo: 5,   hi: 40,  dupes: 0 },
  2: { n: [7, 9], lo: 10,  hi: 99,  dupes: 1 },
  3: { n: [9, 13], lo: -20, hi: 150, dupes: 2 },
};

export function generate({ rng, tier, world }) {
  const p = P[tier];
  const ctxKey = rng.pick(['quiz', 'height', 'steps', 'delay', 'screen', 'savings']);
  const ctx = CONTEXTS[ctxKey];
  const n = rng.pickOdd(p.n[0], p.n[1]);

  const data = rejectUntil(
    () => genValues(rng, n, Math.max(p.lo, ctx.lo), Math.min(p.hi, ctx.hi), { dec: ctx.dec, maxDupes: p.dupes }),
    (v) => {
      const med = median(v);
      const unsortedMiddle = v[(n - 1) / 2];
      return unsortedMiddle !== med                    // makes the M1 distractor distinct
          && Math.round(mean(v) * 10) / 10 !== med     // mean distractor distinct
          && (tier < 3 || new Set(v).size < v.length); // tier 3 contains a duplicate
    }
  );

  const people = pickNames(rng, n, { preferProtagonists: true });
  const labels = people.map((p) => `${p.name} ${p.flag}`);
  const answer = median(data);

  const stemText =
    `${n} students recorded their ${ctx.noun} (${ctx.unit}): ` +
    data.map((v, i) => `${people[i].name} ${fmt(v)}`).join(', ') +
    `. What is the median ${ctx.noun}?`;

  const tagged = listDistractors(data, answer);          // [{value, misconception}]
  const { options, correctId } = buildOptions(rng, answer, tagged, { count: 4 });

  return {
    templateId: 'T02', world, tier, objectives: ['LO2'],
    stem: { text: stemText, segments: [{ text: stemText, style: 'question' }] },
    data: { kind: 'list', values: data, labels, unit: ctx.unit },
    input: rng.chance(0.5) ? { kind: 'choice' } : { kind: 'number', allowNegative: tier === 3, decimals: ctx.dec },
    options, answer: { kind: 'number', value: answer }, correctOptionId: correctId,
    hints: [
      { level: 1, text: 'Is the list in order? The median is the middle of the *ordered* list.', misconception: 'M1' },
      { level: 2, text: `Sort the values. With ${n} values, the median is the ${medianPositions(n)[0]}th.`, scaffold: 'autosort+highlight' },
      { level: 3, text: 'Watch the worked replay.', scaffold: 'replay' },
    ],
    explain: explainOddList(data, answer),
    why: `Ordered, the middle (${medianPositions(n)[0]}th of ${n}) value is ${fmt(answer)}.`,
  };
}
```

### 7.3 T03 even average: constraints

- Tier 1: middles `a < b` with `(a + b)` even → integer median.
- Tier 2: allow `(a + b)` odd → `.5` answers.
- Tier 3: one-decimal data; ≤ 10% of questions use **equal middles** (answer is in the data) to contrast with M6.
- Distractors: `a` (ONE_MIDDLE_ONLY, M4), `b` (M4), mean (M2), average of the 3rd and 4th items of the *unsorted* list (M1), `range` or midrange (M12).

### 7.4 T04 dot plot

Data rendered by `DotPlot`; input `number` or `tap-number-line`. For tapping: the student taps the axis; accepted if the snapped tap equals the answer (or lies in the middle gap for even n when the two middles differ: tolerance = half the gap, and the answer is the exact midpoint).

### 7.5 T05 frequency table

```js
// Row generation guarantees the M8 trap in tier ≥ 2
function buildRows(rng, tier) {
  const rowsN = rng.int(...[[4,5],[5,6],[6,8]][tier - 1]);
  const start = rng.int(0, 10);
  const values = Array.from({ length: rowsN }, (_, i) => start + i * rng.pick([1, 2, 5]));
  // frequencies chosen so the median row is NOT the middle row
  let rows;
  do {
    rows = values.map((v) => ({ value: v, freq: rng.int(1, tier === 3 ? 9 : 6) }));
    const N = rows.reduce((a, r) => a + r.freq, 0);
    var okN = tier === 1 ? N % 2 === 1 : true;
    var trap = rows[Math.floor(rowsN / 2)].value !== medianFromFreq(rows);
  } while (!(okN && (trap || tier === 1)) );
  return rows;
}
```
Distractors: middle row value (M8), mean of values column (M2), highest frequency value (M3), `N` (M5), `(N+1)/2` (M5).
Explanation steps: `cumulate` (build cumulative column) → `mark` position(s) → `highlight` row.

### 7.6 T06 stem-and-leaf

`stemLeafFromValues(values, {decimal})` builds `{stem: [leaves]}` with leaves sorted; the **key** is mandatory in the data model (`key.meaning`, e.g. "2 | 4 means 2.4 °C"). A unit test asserts that parsing the rendered structure back yields the original multiset (guarantees no rendering/data mismatch). Negative data are expressed by stem sign with the key stating the rule.

### 7.7 T08 effect (computed, never hand-written)

```js
const OPS = {
  add:        (xs, v)  => [...xs, v],
  removeMax:  (xs)     => { const i = xs.indexOf(Math.max(...xs)); return xs.filter((_, j) => j !== i); },
  replaceMax: (xs, v)  => { const i = xs.indexOf(Math.max(...xs)); return xs.map((x, j) => (j === i ? v : x)); },
};

function classify(before, after) {
  const d = after - before;
  return d === 0 ? 'same' : d > 0 ? 'increase' : 'decrease';
}
// Answer options (fixed order of semantics, shuffled in display):
//   "Median stays the same, mean increases a lot" etc. Built from classify(median) × classify(mean).
```
Tagged distractors: "median increases a lot" (M7), "both unchanged" (M2 confusion), etc.

### 7.8 T10 missing value: uniqueness by brute force

```js
export function solveMissing(known, targetMedian, { lo, hi, step = 1 }) {
  const sols = [];
  for (let x = lo; x <= hi; x = Math.round((x + step) * 100) / 100) {
    if (median([...known, x]) === targetMedian) sols.push(x);
  }
  return sols;
}
// Accept the question only if sols.length === 1 (tier 1–2) – or if sols is a *contiguous interval* and the stem asks
// "what is the smallest / largest possible value of x?" (tier 3 variant).
```
Generation strategy: choose a witness full set, remove one element to be `x`, compute target = median(witness), then run `solveMissing`; reject unless unique.

### 7.9 T09 choose the measure: rule engine

```js
export function recommendMeasure(values) {
  const s = sortedCopy(values);
  const q = (p) => { const i = (s.length - 1) * p; const lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
  const q1 = q(0.25), q3 = q(0.75), iqr = q3 - q1;
  const hasOutlier = s[s.length - 1] > q3 + 3 * iqr || s[0] < q1 - 3 * iqr;   // "extreme" threshold: 3×IQR
  const skew = Math.abs(mean(values) - median(values)) / (iqr || 1);
  if (hasOutlier || skew > 0.6) return 'median';
  if (skew < 0.1) return 'mean-or-median';           // symmetric; avoid for single-answer questions
  return 'ambiguous';                                  // generator rejects these
}
```
Only data that returns `'median'` (outlier or heavy skew) or a templated **symmetric** case where the stem explicitly says "values are evenly spread and there are no extreme values" are used. Contexts with a "most common" request (e.g., shoe size to stock) use `modes()`. The 3×IQR margin is deliberately conservative so the verdict is never debatable.

> IQR is used **internally** only to guarantee unambiguous questions. It is never shown to the student (out of scope).

### 7.10 T11 spot the error

```js
const ERRORS = {
  NOT_SORTED:   (xs) => ({ steps: ['Middle item of the list as given', `Median = ${xs[(xs.length-1)/2]}`], bad: 0, m: 'M1' }),
  ONE_MIDDLE:   (xs) => /* even: picked a lower middle */ …,
  NO_AVERAGE:   (xs) => /* even: added instead of dividing */ …,
  USED_MEAN:    (xs) => /* "add and divide" */ …,
  POSITION:     (xs) => /* reported the position */ …,
  BAD_CUM:      (t)  => /* frequency table: used middle row */ …,
};
```
A worked solution of 3 to 4 steps is generated from the *correct* method with exactly one injected fault; `answer.index` = index of the faulty step. Tests assert that applying each step programmatically reproduces the displayed result (so the correct steps are really correct).

### 7.11 T12 build set (interactive)

Input `{kind:'build', constraints, n}` rendered by `BuildSetInput` (same component family as Lab F). Validation = `constraints.every(c => c.test(xs))`. Witness solution stored in `meta.witness` for the "show me an example" replay.

### 7.12 T14 true/false

Statements are templated **over the generated data**, so truth is computed:
- "The median of this set is one of the numbers in the list." → `isInData`.
- "Increasing the largest value always changes the median." → false (computed with a concrete example from the data).
- "For an even number of values, the median is the lower middle value." → false.
- "If I double every value, the median doubles." → true; (M-class: transformation insight, tier 3).
After answering, a one-tap **reason chooser** (3 options) is shown; the chosen reason does not affect XP but feeds `misconceptionHits`.

### 7.13 T15 multi-step

Compositions only of already-tested primitives:
- *Combine:* two groups (medians and sizes) → "Median of everyone?" (re-derived from combined lists).
- *Before/after:* "A new student scored x. What is the new median?"
- *Frequency + extras:* table + extra values.
- *Compare then explain:* verdict plus justification choice.

### 7.14 Option assembly (`engine/mcq.js`)

```js
export function buildOptions(rng, correct, tagged, { count = 4, state = {} } = {}) {
  const uniq = new Map();
  tagged.forEach((t) => { if (t.value !== correct && !uniq.has(t.value)) uniq.set(t.value, t); });
  // fill with plausible neighbours if short
  let k = 1;
  while (uniq.size < count - 1) {
    const v = round2(correct + (rng.chance(0.5) ? k : -k));
    if (v !== correct && !uniq.has(v)) uniq.set(v, { value: v, misconception: null });
    k++;
  }
  const chosen = rng.sample([...uniq.values()], count - 1);         // keep misconception diversity
  const all = rng.shuffle([{ value: correct, misconception: null, correct: true }, ...chosen]);

  // balance correct-option position across the session (no letter > 40% overall; no 3 in a row)
  const idx = all.findIndex((o) => o.correct);
  const forbidden = state.recentPositions ?? [];
  if (forbidden.length >= 2 && forbidden.at(-1) === idx && forbidden.at(-2) === idx) {
    const swapWith = (idx + 1) % count;
    [all[idx], all[swapWith]] = [all[swapWith], all[idx]];
  }
  const options = all.map((o, i) => ({ id: 'ABCD'[i], label: fmt(o.value), value: o.value, misconception: o.misconception }));
  return { options, correctId: options.find((o) => o.value === correct).id };
}
```
Guarantees: exactly one correct option, all labels distinct, no duplicate values after formatting.

### 7.15 Distractor builder (`engine/distractors.js`)

```js
export function listDistractors(data, med) {
  const n = data.length;
  const s = sortedCopy(data);
  const out = [];
  out.push({ value: n % 2 ? data[(n - 1) / 2] : (data[n / 2 - 1] + data[n / 2]) / 2, misconception: 'M1' });
  out.push({ value: round2(mean(data)), misconception: 'M2' });
  const m = modes(data); if (m.length === 1) out.push({ value: m[0], misconception: 'M3' });
  if (n % 2 === 0) {
    out.push({ value: s[n / 2 - 1], misconception: 'M4' });
    out.push({ value: s[n / 2],     misconception: 'M4' });
  } else {
    out.push({ value: s[(n - 1) / 2 - 1], misconception: 'M4off' });   // neighbour (off-by-one)
    out.push({ value: s[(n - 1) / 2 + 1], misconception: 'M4off' });
  }
  out.push({ value: medianPositions(n)[0], misconception: 'M5' });
  out.push({ value: round2((s[0] + s[n - 1]) / 2), misconception: 'M12' });
  return out.filter((d) => Number.isFinite(d.value) && d.value !== med);
}
```
`M4off` maps to the generic "check your position" hint in `misconceptions.js`.

---

## 8. Session Builder (100 questions, dedupe, balance)

### 8.1 Blueprint (`engine/blueprint.js`)

```js
export const BLUEPRINT = [
  /* W1 */ { tier: [1,1,1,1,1,1,1,1,1,1], mix: { T01:4, T02:3, T07:1, T14:2 } },
  /* W2 */ { tier: [1,1,1,1,1,2,2,2,2,2], mix: { T02:4, T04:2, T07:2, T01:1, T14:1 } },
  /* W3 */ { tier: [2,…],                  mix: { T03:5, T02:2, T04:1, T07:1, T14:1 } },
  /* W4 */ { tier: [2,…],                  mix: { T03:3, T04:3, T02:2, T13:1, T14:1 } },
  /* W5 */ { tier: [2,…],                  mix: { T05:6, T03:1, T07:1, T13:1, T14:1 } },
  /* W6 */ { tier: [2,2,2,2,2,3,3,3,3,3],  mix: { T06:4, T03:3, T02:1, T05:1, T14:1 } },
  /* W7 */ { tier: [3,…],                  mix: { T08:5, T09:2, T03:1, T13:1, T14:1 } },
  /* W8 */ { tier: [3,…],                  mix: { T09:5, T13:2, T08:1, T11:1, T14:1 } },
  /* W9 */ { tier: [3,…],                  mix: { T10:4, T11:3, T12:2, T08:1 } },
  /* W10*/ { tier: [3,…],                  mix: { T15:3, T13:2, T05:1, T09:1, T10:1, T11:1, T12:1 } },
];
```
A unit test asserts every world's mix sums to 10 and uses only registered templates.

### 8.2 Building a world

```js
export function buildWorld({ sessionId, world, attempt = 0, state }) {
  const bp = BLUEPRINT[world];
  const slots = Object.entries(bp.mix).flatMap(([t, c]) => Array(c).fill(t));
  const order = makeRng(`${sessionId}:${world}:${attempt}:order`).shuffle(slots);   // random order within the world
  const seen = state.signatures;                                                      // Set across the session
  const questions = [];

  order.forEach((templateId, i) => {
    const tier = bp.tier[i];
    for (let r = 0; r < 6; r++) {
      const seed = `${questionSeed(sessionId, world, attempt, i)}${r ? '#r' + r : ''}`;
      const rng = makeRng(seed);
      let q;
      try { q = TEMPLATES[templateId].generate({ rng, tier, world }); } catch { continue; }
      q.seed = seed; q.id = `${templateId}_${world}_${i}_${hash6(seed)}`;
      q.signature = makeSignature(q);
      if (seen.has(q.signature)) continue;
      if (!assertQuestion(q)) continue;                                               // independent verification
      if (recentAnswerRepeats(questions, q) > 2) continue;                            // variety
      seen.add(q.signature); questions.push(q); return;
    }
    // last resort: same template at tier−1, then T01 — logged
    questions.push(fallbackQuestion(templateId, tier, world, i, sessionId));
  });
  return questions;
}
```
Worlds are generated **lazily** when first entered (fast first paint; ~10 questions take < 20 ms). The signature set persists in state so retries and later worlds never repeat earlier data.

### 8.3 Learn Check and Pulse Check
- **Pulse Check (3):** T02 tier 1, T03 tier 1, T08 tier 1, from seed `${sessionId}:pulse`.
- **Learn Check (5):** one each of T02, T03, T04 or T05, T08, T09, from `${sessionId}:check:${attempt}`; a failed attempt increments `attempt` so the next set is new.
- Remediation map (`misconceptions.js`): dominant misconception → lab (M1 → A, M4/M6 → B, M7 → C/D, M2/M3/M12 → D, M8/M9 → E, M5 → A, M10 → F).

### 8.4 `assertQuestion` checklist

```js
export function assertQuestion(q) {
  // 1. Structure
  if (!q.stem?.text || !q.explain?.length || q.hints?.length !== 3) return false;
  // 2. Independent answer check by template family
  if (q.answer.kind === 'number' && !approx(solveIndependently(q), q.answer.value)) return false;
  // 3. Options
  if (q.options) {
    const labels = q.options.map((o) => o.label);
    if (new Set(labels).size !== labels.length) return false;
    if (q.options.filter((o) => o.id === q.correctOptionId).length !== 1) return false;
    if (q.options.some((o) => o.value === q.answer.value && o.id !== q.correctOptionId)) return false;
  }
  // 4. Realism: values inside the context's plausible range
  // 5. Parity: stem.text === stem.segments.map(s => s.text).join(' ')
  // 6. Narration length ≤ 280 characters per segment (TTS cost + clarity)
  return true;
}
```

---

## 9. Lab Engines and Components

All labs receive `round = generateLabRound(lab, seed, roundIndex)` and report `onRoundComplete({ perfect })`. A `LabShell` supplies: instruction + replay audio, hint ladder, round indicator, discovery question, and "Try your own data" sandbox.

### 9.1 Lab A: LineupLab

**Round model**
```js
{ n, items: [{id, name, flag, value}], ctx, twist: 'dupe'|'trap'|null, correctOrder: [ids], medianId, position }
```
**Mechanics**
- `@dnd-kit/sortable` list: `SortableContext` over the shuffled items; sensors: `PointerSensor`, `TouchSensor` (`delay: 120ms, tolerance: 5`), `KeyboardSensor` (sortable coordinates).
- Sorted check: `items.every((it, i, a) => i === 0 || a[i-1].value <= it.value)`; ties accepted in any order.
- **Remove ends:** enabled after sorted; each press removes first and last (FLIP animation `puffAway`); `remaining` array; when `remaining.length === 1` → median glow.
- **Early click on unsorted centre:** shows Mike shrug and hint; increments `labPerfect` false for badge purposes (but never blocks).
- **Formula chip:** reveals `(n + 1) ÷ 2` after the student types the position correctly.
- Announcements: `LiveRegion` text such as `"Mike, 172 centimetres, moved to position 3 of 7"`.

### 9.2 Lab B: EvenCrowdLab

- `NumberLine` (SVG): ticks at each datum; two middle values marked; draggable `MidpointPin` (pointer events with `setPointerCapture`; keyboard: ←/→ moves by 0.5 or 0.1 in decimal rounds).
- **Gap mirror:** two arrows from the pin to each middle value; labels show distances; "equal" badge when `|d1 − d2| < ε` (ε = 0.001 after scaled arithmetic).
- Snap: `snap = round === 1 ? 1 : 0.5` for rounds 1–2, free for rounds 3–4.
- **Ghost card:** `GhostCard` rendered in the rail between the two middles when `!isInData(values, pinValue)`.
- Equal-middle round: pin snaps *onto* a real card; copy changes to "The median is in the data this time."

### 9.3 Lab C: HalfAndHalfLab

- `DotPlot` with a draggable `Divider`; `counts = { left, on, right }` recomputed on each move.
- **Valid median test:** `left <= N/2 && right <= N/2` (dots exactly on the line count as "on"). For even N with different middles, any divider strictly between the two middles is valid → the UI explains the interval and invites the Lab B answer ("the median is the midpoint of that interval").
- **Wiggle test:** dots are draggable horizontally; after a drag, if the divider still valid → message "The median didn't move. Distances don't matter, order does."
- **Cross-over test:** a dragged dot that crosses the divider triggers `HalfMeter` imbalance; the lab prompts to re-centre and records `medianShift`.
- Constraints: dots keep integer positions in rounds 1–2, decimals in round 3.

### 9.4 Lab D: OutlierStormLab

- Live computations: `mean(values)`, `median(values)` on every drag frame (cheap: n ≤ 12), displayed as ▲ and ◆ markers with distinct shapes and text labels.
- **Axis extension:** dragging Oz past the current max extends the axis with an axis-break glyph; extension factor up to 100×.
- **Robustness meter:** `|Δmean| / baseRange` vs `|Δmedian| / baseRange` as two bars.
- Missions are a small state machine `chase → nudge → lie → witness`, each with a computed success predicate:
  - chase: `Δmean ≥ 0.5·baseRange && Δmedian === 0`
  - nudge: student moves exactly one dot across the median and `Δmedian > 0`
  - lie: `mean > secondLargest`
  - witness: multiple-choice with computed `recommendMeasure(values)`.
- Includes one **symmetric** round where `|mean − median|` is tiny, with copy "Either measure is fine here."

### 9.5 Lab E: TableDetectiveLab

- One dataset, `RosettaView` with four synchronised representations; selection state is a shared `Set<index>`.
- `FreqStrip` renders `expandFreq(rows)` as cards; **Unroll** animates rows into the strip with a stagger; a pointer slides to the position(s) from `medianPositions(N)`.
- `StemLeaf` shows the key with a "tap to confirm key" step before enabling the answer input.
- Round table in PRD §8 maps to generator constraints (`sameRow`, `straddle`, `trap`).

### 9.6 Lab F: MedianMixerLab

- Editable `Slot[]` with `NumberPad` or inline inputs (decimal and negative supported).
- `ConstraintList` evaluates predicates after every change (debounced 80 ms), showing ✓/✗ with the reason (e.g., "Median is 13, needs 14.5").
- Stability puzzles: given `xs`, student adds a value `v`; success tests `median([...xs, v]) === target` where `target` is `median(xs)` (stay) or a threshold (rise to X). The lab shows the *range of valid v* afterwards (computed by scanning) as a green segment on the number line (a "wow" moment).
- Repair round uses `solveMissing`.

### 9.7 Sandbox ("Try your own data")

`Sandbox.jsx` accepts up to 15 numbers (paste or type), runs the same stats functions and displays list, dot plot and frequency table with the median highlighted. No XP. Great for teacher demos and exploration.

### 9.8 Lab round generators (`engine/labs/*.js`)
Each exports `generateRound(rng, roundIndex)`. Examples of invariants:
- Lab A, round 3 ("trap"): `unsortedMiddle !== median` and the unsorted middle card sits visually central.
- Lab B, round 4: middles equal.
- Lab C, round 3: skewed (mean − median ≥ 0.15·range).
- Lab E, round 1: the middle row ≠ median row.
These invariants are unit-tested with 10,000 seeds each.

---

## 10. Audio Pipeline (ElevenLabs, matching the reference; server-side key)

### 10.1 Voice configuration

| Setting | Value |
|---|---|
| Provider | ElevenLabs only (no Web Speech fallback, as in the reference) |
| Voice | Alice |
| Voice ID | `Xb7hH8MSUJpSbSDYk0k2` |
| Model | `eleven_multilingual_v2` |
| Key | `ELEVENLABS_API_KEY` (server env, **not** `VITE_`-prefixed) |

> **Deviation from the reference, deliberately:** the reference reads `VITE_ELEVENLABS_API_KEY` in the browser, which exposes the key in the bundle. Because every Median Quest question is new, dynamic generation is frequent and the key must stay on the server. `api/tts.js` is the only component that holds it. Offline pre-generation (`scripts/generate_audio.js`) runs locally with the key in `.env`.

### 10.2 Style presets (identical to the reference)

| Style | stability | similarity_boost | style |
|---|---|---|---|
| statement | 0.75 | 0.75 | 0.0 |
| instruction | 0.80 | 0.75 | 0.0 |
| question | 0.60 | 0.80 | 0.3 |
| encouragement | 0.55 | 0.85 | 0.6 |
| emphasis | 0.85 | 0.70 | 0.1 |
| thinking | 0.65 | 0.80 | 0.2 |
| celebration | 0.45 | 0.90 | 0.8 |

### 10.3 Single source of truth for fixed phrases

```js
// src/data/narration.js
export const NARRATION = {
  wonder_1:   { text: 'Nine delegates. One vault. And only the person standing exactly in the middle can open it.', style: 'thinking' },
  wonder_2:   { text: 'Who do you think it is? Tap a delegate.', style: 'question' },
  // … ≈ 120–150 entries (PRD Appendix B)
};
```
- UI components render `NARRATION[key].text` for any narrated on-screen string. **They never re-type the string**, so the 1:1 parity rule is structural, not a convention.
- `scripts/generate_audio.js` iterates `NARRATION`, hashes `text + style`, generates `public/assets/audio/audio_<key>_<hash8>.mp3` only if missing, and writes `src/utils/audioMap.js` (`{ [text]: path }`).
- `scripts/clean_audio.js` removes files not referenced by `audioMap`.

### 10.4 Dynamic narration for generated questions (`api/tts.js`)

```js
// Vercel serverless function (Node runtime)
import crypto from 'node:crypto';

const VOICE = 'Xb7hH8MSUJpSbSDYk0k2';
const STYLES = { /* §10.2 */ };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { text, style = 'statement' } = req.body ?? {};
  if (!text || text.length > 300) return res.status(400).json({ error: 'bad text' });

  const key = crypto.createHash('sha256').update(`${VOICE}|${style}|${text}`).digest('hex');

  // 1. Edge cache (CDN) → identical text is only synthesised once, across all users
  res.setHeader('Cache-Control', 'public, s-maxage=31536000, immutable');

  // 2. Optional KV/Blob lookup by `key` here (see §10.6)

  // 3. Basic abuse control: origin allow-list + per-IP rate limit (e.g., 60 req / 10 min)

  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: STYLES[style] ?? STYLES.statement }),
  });
  if (!r.ok) return res.status(502).json({ error: 'tts failed' });
  res.setHeader('Content-Type', 'audio/mpeg');
  res.send(Buffer.from(await r.arrayBuffer()));
}
```

### 10.5 Client engine (`hooks/useAudio.js`)

```js
const memo = new Map();          // key → objectURL (page lifetime)
let dynamicCalls = 0;
export const MAX_DYNAMIC_PER_SESSION = 140;

export async function getAudioUrl(text, style) {
  if (audioMap[text]) return audioMap[text];                       // 1. pre-generated
  const k = `${style}::${text}`;
  if (memo.has(k)) return memo.get(k);                              // 2. memory
  if (dynamicCalls >= MAX_DYNAMIC_PER_SESSION) return null;         // 3. budget guard → silent skip
  dynamicCalls++;
  try {
    const r = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ text, style }) });
    if (!r.ok) return null;
    const url = URL.createObjectURL(await r.blob());
    memo.set(k, url); return url;
  } catch { return null; }                                          // never block the UX
}

export async function narrate(segments, { speed = 1, onSegmentStart, signal } = {}) {
  for (let i = 0; i < segments.length; i++) {
    if (signal?.aborted) return;
    const url = await getAudioUrl(segments[i].text, segments[i].style);
    if (i + 1 < segments.length) getAudioUrl(segments[i + 1].text, segments[i + 1].style); // eager preload
    if (!url) continue;
    onSegmentStart?.(i);
    await playAudio(url, speed, signal);
  }
}
```
- **Prefetch queue:** when question *k* is displayed, audio for *k+1* and *k+2* is requested in the background (`requestIdleCallback`), so playback begins instantly.
- **Interrupts:** navigating away or answering aborts the current narration through `AbortController`.
- **Replay:** every narrated card has a replay button that calls `narrate()` again with the cached URL.
- **Silent failure:** if no audio is available, captions remain; there is no browser TTS fallback (parity with the reference).

### 10.6 Cost and latency controls
- **Cache:** the CDN `s-maxage` cache plus an optional Vercel Blob/KV store keyed by hash avoid repeat synthesis. Low-number first worlds will repeat many identical sentences across students and benefit most.
- **Narrate the stem only,** not the explanation, by default; explanations are narrated on demand (replay button) or when a third failed attempt triggers the worked replay.
- **Long lists:** > 12 values are summarised in audio (see §10.7) to reduce characters.
- **Budget guard:** `MAX_DYNAMIC_PER_SESSION` (140 ≈ 100 stems + replay slack).
- **Estimated volume:** ~100 stems × ~150 characters ≈ 15,000 characters per full session before caching. Confirm the plan's character quota and per-character price at the time of build and set the cap accordingly.
- **Latency target:** < 2 s for uncached, ~0 ms for prefetched and cached.

### 10.7 Spoken-number conversion (`utils/format.js`)

```js
const ONES = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];

export function spokenInt(n) {
  if (n < 0) return `negative ${spokenInt(-n)}`;
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ' ' + spokenInt(n % 100) : ''}`;
  if (n < 1e6) return `${spokenInt(Math.floor(n / 1000))} thousand${n % 1000 ? ' ' + spokenInt(n % 1000) : ''}`;
  return String(n);
}
export function spokenNumber(x) {
  const neg = x < 0, a = Math.abs(x);
  const [i, d] = String(a).split('.');
  const base = spokenInt(Number(i)) + (d ? ` point ${[...d].map((c) => ONES[Number(c)]).join(' ')}` : '');
  return neg ? `negative ${base}` : base;
}
```
- **Display text vs. TTS text:** a stem has `text` (display) and an optional derived `ttsText` where digits are replaced by `spokenNumber`, lists are joined with commas and units pluralised. Parity is enforced by generating **both from the same token array** (`[{t:'value',v:12.5},{t:'text',s:' minutes'}]`), never by two hand-written strings.
- Lists > 12 numbers → `"A list of ${n} numbers is shown on screen."`
- Optional phonetic overrides for names (`NAMES[i].tts`).

### 10.8 Audio scenarios

| Scenario | Behaviour |
|---|---|
| Phase entry | Auto-play pre-generated lines (if audio on) |
| Lab round start | Instruction line (pre-generated) |
| Lab discovery | Pre-generated aha line |
| Question displayed | Dynamic stem (prefetched) |
| Correct / incorrect | Pre-generated lines (rotated randomly from 3 to 4 variants so it never feels repetitive) |
| Worked replay | Dynamic and cached, optional |
| Badge unlock / world complete | Pre-generated |
| Audio off | Captions only; layout unchanged |

---

## 11. Gamification Implementation

### 11.1 XP, stars, ranks (`utils/scoring.js`)

```js
export function calcXP(attempt, hintsUsed, streak) {
  const base = attempt === 1 ? (hintsUsed > 0 ? 5 : 10) : hintsUsed > 0 ? 5 : 7;
  return base + (streak >= 5 ? 5 : 0);
}
export function calcStars(correct) { return correct >= 9 ? 3 : correct >= 8 ? 2 : correct >= 6 ? 1 : 0; }
export const canUnlockWorld = (score) => score != null && score >= 6;
export const calcTotalStars = (ws) => ws.reduce((s, v) => s + (v == null ? 0 : calcStars(v)), 0);

export const RANKS = [
  { id: 'rookie',   min: 0,    label: 'Rookie' },
  { id: 'analyst',  min: 300,  label: 'Analyst' },
  { id: 'detective',min: 700,  label: 'Detective' },
  { id: 'master',   min: 1200, label: 'Data Master' },
];
export const rankForXP = (xp) => [...RANKS].reverse().find((r) => xp >= r.min).id;
```

> The reference documents conflict on the unlock threshold (PRD says ≥ 6/10, TRD says ≥ 5). This document follows the **PRD (≥ 6/10)** and the star thresholds above. A single constant (`UNLOCK_MIN = 6`) controls both.

### 11.2 Badge engine

```js
export const BADGES = [
  { id:'explorer',   label:'🧭 Median Explorer', test: s => s.phaseComplete.wonder && s.phaseComplete.story },
  { id:'lab_rat',    label:'🧪 Lab Rat',         test: s => s.labsComplete.every(Boolean) },
  { id:'gate_keeper',label:'🎓 Gate Keeper',     test: s => s.learnCheck.passed && s.learnCheck.attempts === 1 },
  { id:'order_master',label:'🔀 Order Master',   test: s => (s.typeStats.T01?.firstTry ?? 0) + (s.typeStats.T02?.firstTry ?? 0) >= 10 },
  { id:'two_middle', label:'✌️ Two-Middle Tamer', test: s => s.consecutiveCorrect?.T03 >= 5 },
  { id:'outlier_slayer', label:'🌪️ Outlier Slayer', test: s => s.labPerfect.D && (s.typeStats.T08?.correct ?? 0) >= 5 },
  { id:'table_detective', label:'🕵️ Table Detective', test: s => ((s.typeStats.T05?.correct ?? 0) + (s.typeStats.T06?.correct ?? 0)) >= 5 },
  { id:'fair_judge', label:'⚖️ Fair Judge',      test: s => (s.typeStats.T09?.correct ?? 0) >= 5 },
  { id:'sharp_eye',  label:'🎯 Sharp Eye',       test: s => (s.typeStats.T11?.correct ?? 0) >= 5 },
  { id:'perfect_world', label:'💎 Perfect World',test: s => s.worldScores.some(v => v === 10) },
  { id:'streak_star',label:'🔥 Streak Star',     test: s => s.maxStreak >= 10 },
  { id:'golden_middle', label:'🏆 Golden Middle',test: s => s.worldScores.reduce((a, v) => a + (v ?? 0), 0) >= 80 },
  { id:'full_journey', label:'🌟 Full Journey',  test: s => Object.values(s.phaseComplete).every(Boolean) },
];
export const checkBadges = (s) => BADGES.filter(b => !s.badges.includes(b.id) && b.test(s)).map(b => b.id);
```
`consecutiveCorrect` is maintained in the reducer per template type and reset on a wrong answer of that type.

### 11.3 Remediation and report
`ReflectPhase` builds a **report** from `typeStats` and `misconceptionHits`: top 2 strengths, top 2 misconceptions (human-readable text from `misconceptions.js`), and a suggested lab to revisit. Shown on-screen and in the export image.

### 11.4 Animations
Reuse the reference keyframes (`bounceIn`, `shake`, `floatUp`, `pulseGlow`, `celebrate`, `slideInUp`, `groupCirclePop`). New keyframes:

```css
@keyframes puffAway { 0%{transform:scale(1);opacity:1} 100%{transform:scale(.2) rotate(12deg);opacity:0} }
@keyframes pinSnap  { 0%{transform:scale(1.25)} 60%{transform:scale(.92)} 100%{transform:scale(1)} }
@keyframes ghostPulse { 0%,100%{opacity:.55} 50%{opacity:1} }
@keyframes meterSweep { from{transform:scaleX(0)} to{transform:scaleX(1)} }
@media (prefers-reduced-motion: reduce) { * { animation-duration:.01ms !important; transition-duration:.01ms !important; } }
```

---

## 12. Persistence, Embedding and Telemetry

### 12.1 Session persistence (24 h resume)

```js
const KEY = 'intellia_median_g8_v1';
// Persist: phase, storyPanel, storyChecks, labsComplete, learnCheck, pulse,
//          seed/sessionId, currentWorld, currentQuestion, worldScores, worldAttempt, signatures (array),
//          xp, streak, maxStreak, badges, typeStats, misconceptionHits, settings, timestamp.
// Do NOT persist generated question objects; regenerate deterministically from (sessionId, world, attempt).
```
Because questions are reproducible from the seed, a resume rebuilds the identical world and jumps to `currentQuestion`.

Version the key; on schema change, discard safely. All `localStorage` access is wrapped in `try/catch` (private mode, quota, disabled storage) with in-memory fallback.

### 12.2 Embedding on intelliasg.com (`hooks/useEmbedBridge.js`)

The reference is "embedded in WordPress"; Median Quest is deployed to Vercel and embedded by iframe on the course page.

```html
<iframe src="https://<deployment>.vercel.app/?embed=1"
        title="Median Quest" style="width:100%;border:0;min-height:720px"
        allow="autoplay; fullscreen" loading="lazy"></iframe>
```

```js
// child → parent messages (origin-checked on the receiving side)
parent.postMessage({ source: 'intellia-median', type: 'resize', height: document.documentElement.scrollHeight }, '*');
parent.postMessage({ source: 'intellia-median', type: 'progress', phase, phasesDone, xp, stars }, '*');
parent.postMessage({ source: 'intellia-median', type: 'complete', xp, stars, badges }, '*');
```
- `?embed=1` hides the standalone intro header chrome if the host page already has branding (top bar kept for UI parity by default).
- Host page sample listener snippet is included in the README.
- Content-Security-Policy `frame-ancestors https://intelliasg.com https://*.intelliasg.com` set through `vercel.json` headers.
- **Autoplay:** browsers block audio until a user gesture; the Intro screen's "Start" button is the unlock gesture, and `useAudio` resumes the context there.

### 12.3 Telemetry
No third-party analytics and no PII. Optional anonymous counters (phase reached, lab completion, per-type accuracy) may be emitted through `postMessage` to the host page, which can decide to record them. Nothing leaves the browser otherwise except `/api/tts` text strings (no student data).

---

## 13. Accessibility and Internationalisation

| Concern | Implementation |
|---|---|
| Keyboard | All drags via `@dnd-kit` `KeyboardSensor`; number line pin and divider move with arrow keys (Shift = ×5); focus rings from reference tokens |
| Screen reader | `LiveRegion` announces moves, meter changes, results; charts have a "View as table" toggle and `aria-describedby` summaries (e.g., "Dot plot of 11 values, minimum 2, maximum 9") |
| Non-colour cues | Mean ▲ vs. median ◆, ✓/✗ icons, pattern fills on meters |
| Contrast | AA verified with axe in CI against token pairs |
| Touch targets | ≥ 44×44 px (NumberPad keys, dots with enlarged hit-areas, pin handle ≥ 48 px) |
| Motion | `usePrefersReducedMotion` + in-app toggle; FLIP animations skipped when reduced |
| Captions | Always rendered when `captions` setting on (default on) |
| Locale input | `NumericInput` normalises `,` → `.`, accepts `−` (U+2212) and `-`; displays using `Intl.NumberFormat` only where audio parity is unaffected |
| i18n readiness | All UI strings through `t(key)` map; v1 loads only `en`; numbers/dates via `Intl` |
| Text reflow | No fixed-height text containers; supports 200% zoom |

---

## 14. Performance Requirements

| Metric | Target |
|---|---|
| First contentful paint | < 1.0 s on a mid-range tablet over school Wi-Fi |
| Interactive | < 2.0 s; < 3 s end-to-end on the course page |
| JS bundle (gzipped) | < 350 KB initial (code-split labs and Play with `React.lazy`) |
| Dot plot / sort animation | 60 fps for n ≤ 21 dots |
| World generation | < 30 ms for 10 questions (single main-thread call) |
| Memory | < 80 MB |
| Lighthouse | Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 90 |
| Pre-generated audio | Static assets with long-lived cache headers; ≤ 60 KB each (mono, 64 kbps) |

Techniques: route-level code splitting, SVG instead of canvas, memoised stats per drag frame, `will-change` only during drags, avatar sprite sheet, audio preloaded lazily per phase.

---

## 15. Security and Privacy

- **API key:** server-side only (`api/tts.js`); never included in the client bundle; `.env` is git-ignored; CI scans for `ELEVENLABS` strings in the build output.
- **Abuse control on `/api/tts`:** same-origin / allow-listed origin check, text length cap (≤ 300 chars), per-IP rate limit, optional signed short-lived token issued at session start.
- **Input handling:** numeric inputs are parsed with strict regex; no `dangerouslySetInnerHTML`; story and glossary content are static.
- **Student data:** no accounts, no PII. `localStorage` stores progress only. Because the audience is 13 to 14 years old, the build follows data-minimisation principles (no tracking, no ads, no third-party scripts).
- **Third-party assets:** fonts self-hosted; no external CDNs at runtime beyond the TTS proxy.
- **Dependencies:** lockfile committed; `npm audit` in CI; Dependabot or equivalent.
- **Content safety:** names, contexts and illustrations come from reviewed local lists, not user input.

---

## 16. Testing Strategy

### 16.1 Unit and property tests (Vitest), the most important layer
- `stats.js`: table-driven cases (odd, even, duplicates, negatives, decimals, single value, two values) + **property tests** (via a seeded loop of 10,000 random sets):
  - `median(shuffle(xs)) === median(xs)`
  - `median(xs)` lies between `min` and `max`
  - for odd n, `isInData(xs, median(xs))`
  - `#(x < m) ≤ n/2` and `#(x > m) ≤ n/2`
  - `median(xs)` equals `solveMedianIndependent(xs)`
  - `medianFromFreq(rows) === median(expandFreq(rows))`
- Each **template**: run 10,000 seeds per tier → every result must pass `assertQuestion`; options unique; exactly one correct; the correct option equals the independently computed answer; hints and explanations non-empty; parity holds; names distinct; values within realistic context ranges.
- **Blueprint:** each world's mix sums to 10; every template registered.
- **Session builder:** 1,000 simulated sessions → zero duplicate signatures within a session; answer-position distribution within 20 to 30% per letter; no answer value repeated > 2 times in a row.
- **Spoken numbers:** table-driven cases (0, 12.5, −3, 1,250, 0.05).
- **T10:** uniqueness scanner verified against brute force.
- **T11:** step-replay test: running the (non-faulty) steps programmatically reproduces the shown results.
- **Lab round invariants:** see §9.8.

### 16.2 Component tests (React Testing Library)
Sort rail logic, constraint list updates, number input parsing (`12,5`, `−3`), badge toasts, gate logic (`canEnter`).

### 16.3 End-to-end (Playwright)
- Happy path: Intro → Wonder → Story → 6 labs → Learn Check → Play World 1 → results.
- Gate: attempt to reach `/play` directly without prerequisites → redirected (unless `?review=1`).
- Resume: reload mid-world → same question restored.
- Keyboard-only run of Lab A and Lab B.
- Mobile viewport (375 px) and tablet (768 px) screenshots.
- Audio: with `/api/tts` stubbed, ensure narration queue plays, aborts on navigation, and degrades silently on 500.

### 16.4 Accessibility and visual
- `axe-core` on every phase and lab in CI (fail on serious/critical).
- Visual regression of key screens against the reference tokens (colour and spacing snapshots).

### 16.5 Fuzz CLI

```bash
node scripts/fuzz_questions.js --runs 50000
# prints failures by template with the failing seed so a bug can be replayed:
# [T03] seed "abc:2:0:4#r1" → options not unique
```

### 16.6 Manual QA checklist
- Cross-device: iPad Safari 15+, Chrome 110+, Edge, Firefox, Android Chrome.
- Teacher review: 3 teachers sanity-check 30 random generated questions each (answers, wording, realism).
- Student testing: 6 to 10 students aged 13 to 14 across at least 3 regions for tone and comprehension.

---

## 17. Browser and Device Support

| Environment | Support |
|---|---|
| Chrome 110+ (desktop and Android) | Full |
| Safari 15+ (iPad, iOS) | Full (primary classroom device) |
| Firefox 110+ | Full |
| Edge 110+ | Full |
| IE 11 | Not supported |

Primary test device: iPad (768 px, touch). Secondary: school laptop (Chrome, 1366×768). Tertiary: phone (375 px).

---

## 18. Build, CI/CD and Deployment

- `npm run dev` / `build` / `preview` (Vite).
- **CI (GitHub Actions):** install → lint → unit + fuzz (5,000 runs) → component tests → build → Playwright against preview → axe → Lighthouse CI budget.
- **Deploy:** Vercel (as in the reference). Environment variables: `ELEVENLABS_API_KEY`, optional `TTS_ALLOWED_ORIGINS`, `TTS_RATE_LIMIT`.
- **Audio build step:** `npm run audio` (local, requires key) → commits new `.mp3` and `audioMap.js`; CI fails if `NARRATION` has text without a map entry (prevents shipping silent lines).
- **Release checklist:** curriculum sign-off; tokens match reference; fuzz at 50,000; accessibility pass; embed test on a staging copy of the course page.

---

## 19. Milestones (indicative)

| Milestone | Scope | Duration |
|---|---|---|
| M0 | Clone reference; freeze tokens; shell with phase router, top/bottom bars, mascot | 1 week |
| M1 | `engine/` core: rng, stats, names, contexts, solver, validate + tests | 1.5 weeks |
| M2 | Templates T01 to T07, session builder, Play UI (choice and numeric inputs), gamification | 2 weeks |
| M3 | Wonder + Story (8 panels, learn cards, quick checks), narration script, audio generation | 2 weeks |
| M4 | Labs A, B, C | 2 weeks |
| M5 | Labs D, E, F + Sandbox | 2 weeks |
| M6 | Templates T08 to T15 (incl. T11, T12 interactive), Learn Check gate, remediation | 2 weeks |
| M7 | Reflect, Growth Meter, embed bridge, TTS proxy hardening, performance pass | 1 week |
| M8 | Accessibility audit, student and teacher testing, fixes, curriculum sign-off, launch | 2 weeks |

---

## 20. Risks (technical)

| Risk | Impact | Mitigation |
|---|---|---|
| Generator edge cases produce flawed questions | Student confusion | Independent solver, `assertQuestion`, 50,000-seed fuzz in CI, seeds logged for replay |
| Dynamic TTS latency/cost | Delayed audio, budget overrun | Prefetch queue, CDN + KV cache, per-session cap, narrate stems only |
| Drag on small touch screens | Frustration | Tap-tap alternative, enlarged hit areas, keyboard path, device lab testing |
| Autoplay restrictions in iframes | Silent audio | Start-button gesture unlock, `allow="autoplay"`, visible audio-state indicator |
| Reference CSS not fully captured | UI drift | Step 0 token freeze, visual-regression snapshots against reference |
| Floating-point median errors | Wrong "correct" answers | Integer-scaled arithmetic, independent solver using different arithmetic |
| Locale decimal separators | Valid answers rejected | Input normalisation, tests for `12,5` |

---

## Appendix A: Misconception definitions (`engine/misconceptions.js`)

```js
export const MISCONCEPTIONS = {
  M1:  { name: 'Did not sort',            hint: 'Is the list in order? The median is the middle of the ordered list.', lab: 'A' },
  M2:  { name: 'Used the mean',           hint: 'That is the mean (add and divide). The median is the middle value.',  lab: 'D' },
  M3:  { name: 'Used the mode',           hint: 'That is the most frequent value. The median is the middle one.',      lab: 'D' },
  M4:  { name: 'Only one middle value',   hint: 'With an even number of values there are two middles. Find their halfway point.', lab: 'B' },
  M4off:{ name: 'Off by one position',    hint: 'Count carefully: which position is the middle?',                      lab: 'A' },
  M5:  { name: 'Position instead of value', hint: 'That is the position. What *value* is in that position?',           lab: 'A' },
  M6:  { name: 'Median must be in data',  hint: 'The median can fall between two values, as in Lab B.',                lab: 'B' },
  M7:  { name: 'Median moves with any change', hint: 'The median only changes when a value crosses the middle.',       lab: 'C' },
  M8:  { name: 'Used middle table row',   hint: 'Use the total N, then the cumulative frequency, not the middle row.', lab: 'E' },
  M9:  { name: 'Ignored stem key',        hint: 'Check the key: what does one leaf mean here?',                        lab: 'E' },
  M10: { name: 'Negative ordering',       hint: 'Remember: −8 is smaller than −3.',                                    lab: 'F' },
  M11: { name: 'Removed duplicates',      hint: 'Repeated values count each time they appear.',                        lab: 'A' },
  M12: { name: 'Used midrange',           hint: 'Halfway between the smallest and largest is not the median.',         lab: 'D' },
};
```

## Appendix B: `canEnter` and routing test cases

| State | Target | Expected |
|---|---|---|
| story not complete | simulate | blocked |
| 5 of 6 labs complete | learncheck | blocked |
| 6 labs complete, check not passed | play | blocked |
| 6 labs complete, check passed | play | allowed |
| `?review=1` | any | allowed |

## Appendix C: Example `Question` JSON (generated, T03)

```json
{
  "id": "T03_2_4_a91f3c",
  "templateId": "T03",
  "world": 2,
  "tier": 2,
  "seed": "5b0e…:2:0:4",
  "objectives": ["LO3"],
  "stem": { "text": "Six trains on the Seoul line were late by (minutes): Jin 4, Mei 9, Omar 2, Elena 7, Lars 12, Nia 5. What is the median delay?" },
  "data": { "kind": "list", "values": [4, 9, 2, 7, 12, 5], "unit": "minutes" },
  "input": { "kind": "choice" },
  "options": [
    { "id": "A", "label": "5",   "misconception": "M4" },
    { "id": "B", "label": "6",   "misconception": null },
    { "id": "C", "label": "6.5", "misconception": "M2" },
    { "id": "D", "label": "4.5", "misconception": "M1" }
  ],
  "correctOptionId": "B",
  "answer": { "kind": "number", "value": 6 },
  "hints": [
    { "level": 1, "text": "With an even number of values there are two middles. Find their halfway point.", "misconception": "M4" },
    { "level": 2, "text": "Sort the list: the 3rd and 4th values are the middle pair.", "scaffold": "autosort+highlight" },
    { "level": 3, "text": "Watch the worked replay.", "scaffold": "replay" }
  ],
  "explain": [
    { "op": "sort", "say": "Put the values in order: 2, 4, 5, 7, 9, 12." },
    { "op": "highlight", "idx": [2, 3], "say": "Six values, so the middle pair is the third and fourth: 5 and 7." },
    { "op": "average", "a": 5, "b": 7, "say": "Halfway between 5 and 7 is 6." },
    { "op": "conclude", "say": "The median delay is 6 minutes." }
  ],
  "why": "Ordered, the middle pair is 5 and 7, and halfway between them is 6."
}
```
(The sample is internally verified: sorted 2, 4, 5, 7, 9, 12 → (5 + 7) ÷ 2 = 6; mean = 39 ÷ 6 = 6.5; unsorted 3rd and 4th values 2 and 7 → 4.5.)

---

*End of TRD*
