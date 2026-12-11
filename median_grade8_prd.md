# Product Requirements Document (PRD)

## Median Quest: Find the Middle | Grade 8 Math, Statistics

**Intellia SG | Global Mathematics Curriculum Alignment**
Document version 1.0 | November 2026
Reference UI: https://equal-tau.vercel.app/ | Reference repo: https://github.com/dsamyak/equal
Target page: https://intelliasg.com/courses/grade-8-math (proposed lesson slug: `/lessons/median/`)

---

## 1. Executive Summary

**Median Quest** is a standalone, browser-based interactive lesson that teaches the **median** to Grade 8 students (ages 13 to 14) in any country. It is a simulation-first, story-driven, gamified module built in React (Vite + JSX).

It follows the same product skeleton as the reference lesson *Equal Groups* (Grade 1): the same top bar, 5-phase tracker, bottom reward bar, sidebar phase map, mascot, world map, XP/stars/streak system and ElevenLabs "Alice" narration. Only the content, the simulations and the question engine change.

The three things that make this lesson different from the reference:

1. **Learning first, practice second.** Students cannot enter the Play phase until they have finished the story, all six simulation labs and a short Learn Check.
2. **Every question is generated, never stored.** The reference uses a fixed bank of 100 questions. Median Quest generates all 100 questions per session from parameterised templates with a seeded random engine. Answers are computed by code, so there is no hand-keyed answer to get wrong. No two sessions are alike.
3. **Six unique simulations** built for this concept (not the drag-into-groups mechanic of the reference), each designed so the student discovers a rule by manipulating data.

### Learner journey at a glance

```
INTRO ──► WONDER ──► STORY ──► SIMULATE ──► [Learn Check gate] ──► PLAY ──► REFLECT
(map)    (hook)     (8 panels   (6 labs)                       (100 random   (journal +
                     + Learn                                    Qs, 10        badge)
                     Cards)                                     worlds)
         ◄────────── LEARN FIRST ──────────►                   ◄─ PRACTICE ─►
```

---

## 2. Product Vision and Goals

### Vision
Make the median feel like a *discoverable idea* rather than a procedure to memorise. A student should leave able to explain **why** the median is the middle, **when** it beats the mean, and **how** to find it from a list, a dot plot, a frequency table or a stem-and-leaf plot.

### Goals and metrics

| Goal | Metric (v1.0 target) |
|---|---|
| Learning completion | ≥ 85% of starters finish Wonder, Story and all 6 labs |
| Gate pass | ≥ 80% pass the Learn Check on first attempt |
| Practice engagement | ≥ 90% of students who reach Play answer ≥ 20 questions |
| Mastery | Average first-attempt accuracy in Play ≥ 70% |
| Misconception reduction | Post-lesson "Growth Meter" score ≥ 25 percentage points above the optional pre-check |
| Session length | Median active time 35 to 50 minutes (resumable across 2 sittings) |
| Simulation engagement | ≥ 95% attempt every lab; ≥ 70% use the "Try your own data" sandbox at least once |
| Curriculum fit | 100% of learning objectives (Section 4.3) covered by at least one lab and one question template |

---

## 3. Target Users

### Primary: Grade 8 students (13 to 14 years)
- Confident readers; comfortable with number lines, ordering, basic mean and decimals.
- Respond to autonomy, mild competition, story and "beat the system" framing; dislike babyish visuals.
- Global audience: varied English proficiency, so short sentences, audio support, and glossary on tap.
- Mostly tablets, school laptops and phones.

### Secondary: Teachers and parents
- Want clear syllabus alignment, a lesson that runs in one period or two, and visible completion state.
- Teachers may use it as a flipped-classroom starter or revision tool.

### Tone adaptation vs. the Grade 1 reference
Same layout and components, but copy is cooler and more concise, the mascot has less baby talk, and the progression language is rank-based (Rookie, Analyst, Detective, Data Master) alongside stars and XP.

---

## 4. Curriculum Alignment (Global)

### 4.1 Where the median sits in major syllabuses

The median is taught at different grade points around the world. Grade 8 is the consolidation and extension year in most systems, which is exactly how this lesson is pitched.

| Curriculum | Where median appears | How Median Quest fits |
|---|---|---|
| **Singapore MOE** (Lower Secondary) | Data analysis: mean, median, mode; dot diagrams, stem-and-leaf | Core fit; matches Intellia SG's primary audience |
| **England National Curriculum** (KS3) | Averages and spread (mean, mode, median, range); appropriate measure of central tendency; outliers | Core fit incl. "choose the appropriate average" |
| **Cambridge Lower Secondary** (Stage 8) | Mean, median, mode, range; frequency tables | Core fit incl. frequency tables |
| **Cambridge IGCSE / Edexcel** (preparation) | Median from frequency tables; later grouped data and cumulative frequency | Stretch content in World 5 and World 10 |
| **US Common Core** | Introduced in Grade 6 (6.SP); Grade 8 statistics focuses on bivariate data and outliers | Review and deepening; outlier robustness lab |
| **Australian Curriculum** (Year 8) | Summary statistics, effect of outliers, comparing data sets | Fit via Outlier Storm and compare-groups questions |
| **India (NCERT)** | Central tendency introduced in the middle grades; Grade 8 extends data handling | Revision and extension |
| **IB MYP** (Year 3) | Statistics: measures of centre and spread, interpreting data | Fit via reasoning and justification tasks |

> **Verification note:** this table states alignment at the level of topic and grade band. Before launch, a curriculum reviewer must confirm exact standard codes against the current published documents for each system. Codes are deliberately not quoted here.

### 4.2 Scope: only median-related content is included

Included: ordering data, median for odd and even counts, position rule, median from dot plots, frequency tables, stem-and-leaf plots, effect of outliers and of adding or removing values, choosing between mean, median and mode, missing-value problems, constructing data sets with a given median, comparing groups using median and range.

Excluded (mentioned only as "coming next"): quartiles and IQR, box plots, grouped-data cumulative frequency curves, standard deviation. Mean and mode appear **only** as comparison points.

### 4.3 Learning Objectives

| ID | The student can... |
|---|---|
| LO1 | Define the median as the middle value of an ordered data set |
| LO2 | Order data, then find the median of an odd-sized set |
| LO3 | Find the median of an even-sized set as the mean of the two middle values |
| LO4 | Use the position rule (n + 1) ÷ 2 and its even-n variant |
| LO5 | Find the median from a dot plot, frequency table and stem-and-leaf plot |
| LO6 | Explain that the median need not be a value in the data set |
| LO7 | Predict and explain how adding, removing or changing values (especially outliers) affects the median and the mean |
| LO8 | Choose the most suitable measure (mean, median or mode) for a context and justify it |
| LO9 | Solve for an unknown value given the median; build a data set with a stated median |
| LO10 | Compare two groups using median and range, and communicate a conclusion |

### 4.4 Misconception Library (drives distractors, hints and reports)

Every wrong answer in Play is tagged with one of these IDs, so hints can address the actual error.

| ID | Misconception | Example error |
|---|---|---|
| M1 | Does not sort first | Takes the middle item of an unsorted list |
| M2 | Confuses median with mean | Adds and divides |
| M3 | Confuses median with mode | Picks the most frequent value |
| M4 | Even n: takes only one middle value | Picks the lower or upper middle |
| M5 | Gives the *position* instead of the *value* | "The median is 5" (it is the 5th value) |
| M6 | Believes the median must appear in the data | Rejects 14.5 as a median |
| M7 | Believes the median moves whenever any value changes | Thinks a larger outlier shifts the median |
| M8 | Frequency tables: uses the middle *row* instead of the middle of N | Picks the middle value in the table column |
| M9 | Stem-and-leaf: ignores the key or miscounts leaves | Reads 3 \| 4 as 34 when the key says 3.4 |
| M10 | Orders negatives incorrectly | Puts −8 above −3 |
| M11 | Removes duplicates before finding the middle | Lists unique values only |
| M12 | Uses the midrange | (max + min) ÷ 2 |

---

## 5. The Learner Journey (Intellia Phase Model)

The structure matches the reference: an intro screen with a progress map, then five phases shown as five dots in the top bar.

### Phase 0: INTRO (≈ 1 min)
- Welcome screen: "Midway City needs a data detective. Ready?"
- Locked lesson badge, 5 glowing phase dots, rank ladder preview.
- **Optional 3-question Pulse Check** (skippable) to power the Growth Meter at the end. Questions are generated from the same engine.
- Audio on/off and "reduce motion" toggles.

### Phase 1: WONDER (≈ 2 min)
**Hook.** A wall of 9 students from different countries is shown with their heights. Sarah says: *"The vault only opens for the person who stands exactly in the middle. Who is it?"* Students guess by tapping a person. Most tap the one who *looks* central, which is wrong because the line is unsorted. The line then rearranges itself and the real middle glows. LearnFlow: *"Interesting. Looking in the middle isn't the same as being in the middle."*

- Purpose: surface the "must sort first" misconception (M1) and create curiosity.
- Audio: pre-generated, style `thinking`.

### Phase 2: STORY (≈ 5 to 6 min): "The Golden Middle"
Eight illustrated, animated panels. Each ends with a **Learn Card** (a short, visual rule) and a **Quick Check** (one ungraded micro-question, instant feedback, no XP penalty). See Section 6 for the full story bible.

### Phase 3: SIMULATE (≈ 18 to 22 min): Six Labs
The student must complete all six labs. Each lab has 3 to 4 randomised rounds. Full specification in Section 8.

| Lab | Name | Core idea discovered |
|---|---|---|
| A | **The Lineup** | Sort first; pairs of extremes cancel until the middle remains |
| B | **Even Crowd** | Two middles → the median sits halfway; it may not be in the data |
| C | **Half-and-Half** | The median splits the *count* in half, not the distances |
| D | **Outlier Storm** | The mean chases outliers; the median holds firm |
| E | **Table Detective** | Same median from list, dot plot, stem-and-leaf and frequency table |
| F | **Median Mixer** | Reverse reasoning: build or repair a data set to hit a target median |

### Gate: LEARN CHECK (≈ 2 min)
Five generated questions. **≥ 4 of 5 to unlock Play.** If the student misses the gate, the app routes them back to the specific lab linked to their dominant misconception (for example M4 → Lab B) and then offers a fresh set of 5. No XP is lost; there is no limit on retries.

### Phase 4: PLAY (≈ 15 to 20 min, resumable): IntelliPlay™ Median Edition
- 100 questions across 10 worlds, 10 per world, all procedurally generated (Section 9).
- Stars, XP, streak, badges, ranks and a world map, mirroring the reference.
- A world unlocks the next at ≥ 6/10. Three stars unlocks a 3-question Bonus Challenge.

### Phase 5: REFLECT (≈ 3 min)
- Prompt: *"Explain to a friend why the median of 1, 2, 3, 4, 100 is still 3."* Student types, speaks (optional) or chooses from a sentence-builder for lower-confidence writers.
- Growth Meter: pre-check vs. post-check score.
- Summary card: XP, stars, badges, rank, strongest and weakest misconception area.
- Lesson-complete badge; "Share with your teacher" (downloadable summary image / print view).

### Time budget

| Phase | Time |
|---|---|
| Intro + Pulse | 1 to 3 min |
| Wonder | 2 min |
| Story | 5 to 6 min |
| Simulate (6 labs) | 18 to 22 min |
| Learn Check | 2 min |
| Play (100 Qs) | 15 to 20 min (can be split) |
| Reflect | 3 min |
| **Total** | **≈ 45 to 55 min** (two class periods or one long one) |

Progress auto-saves; a returning student resumes within 24 hours (same mechanism as the reference).

---

## 6. Story Bible: "The Golden Middle"

### Premise
**Midway City** is hosting the **Global Youth Data Summit**. The prize, the **Golden Middle** trophy, is locked in the **Median Vault**. The **MedianLock** opens only for a *true* middle value. A glitchy giant number, **Outlier Oz** (a walking "9,999"), has been sneaking into data sets to drag averages away and jam the lock. A team of students from around the world must restore the data and open the vault.

### Cast (global, no stereotypes)

| Character | Home | Role in story | Misconception they carry or fix |
|---|---|---|---|
| **Sarah** | Canada | Team captain, calm and methodical | Models the correct method |
| **Mike** | Australia | Confident shortcut-taker, comic relief | Always grabs the middle item *without sorting* (M1) |
| **John** | UK | Careful measurer | Reminds the team to check units and order |
| **Aisha** | Nigeria | Arrives with the 10th delegate, making the group even | Even-count insight (M4) |
| **Carlos** | Mexico | Market-price expert | Meets Outlier Oz in a price list |
| **Priya** | India | Rainfall and tables expert | Frequency tables (M8) |
| **Wei** | Singapore | Quiz-scores analyst | Choosing the right measure |
| **Yuki** | Japan | Transit-times analyst | Even average with decimals (M6) |
| **Sofia** | Brazil | Event organiser | Build-a-set challenge |
| **Kofi** | Ghana | Race timekeeper | Frequency table of race results |
| **Fatima** | Egypt | Skeptic who asks "why?" | Prompts explanations |
| **LearnFlow** | (the Intellia robot) | Guide and mascot | Hints and feedback |
| **Outlier Oz** | Glitch zone | Antagonist | The outlier that fools the mean (M2, M7) |

A larger pool of names is in Appendix A and is used to randomise every lab round and every question.

### The 8 Story Panels

Each panel: illustration (animated slide-in) + 2 to 3 narrated sentences + key term highlighted + **Learn Card** + **Quick Check**.

| # | Title | Scene | Learn Card | Quick Check |
|---|---|---|---|---|
| 1 | **Arrival** | Sarah arrives in Midway City. The vault screen reads: *"Only the middle may enter."* | **Median** = the middle value of data arranged in order | Which word means "arranged smallest to largest"? (Ascending) |
| 2 | **Mike's Shortcut** | Mike lines up 7 delegates by arrival, taps the one in the centre. Lock buzzes. John re-lines by height. A new person stands in the middle, and the lock glows. | **Step 1: Order the data.** Never skip it. | Drag 5 cards into order |
| 3 | **Pairs Cancel** | Sarah removes the tallest and shortest, again and again. One remains. | **Odd n:** the median is the single middle value, at position (n + 1) ÷ 2 | 9 values: which position? (5th) |
| 4 | **Aisha Joins** | A 10th delegate arrives. Two people now share the middle. Yuki: *"Use the halfway point."* | **Even n:** median = mean of the two middle values; it may not appear in the data | Median of 6, 8? (7) |
| 5 | **Oz Strikes** | Carlos reads market prices; Oz slips in as 9,999. The average explodes. The vault panel flickers; the median barely moves. | The **median resists outliers**; the mean does not | Who moved more: mean or median? |
| 6 | **Priya's Rainfall Table** | A frequency table of rainy days. Priya unrolls it into a strip of cards and counts to the middle. | **Frequency tables:** find N, then locate position(s) with cumulative frequency | If N = 21, which position? (11th) |
| 7 | **Wei's Dilemma** | House prices include one mansion. Wei, Fatima and Kofi debate which average to trust. | **Choose the measure:** skewed or outlier-heavy → median; symmetric → mean OK; "most common" → mode | Pick the best measure for salaries |
| 8 | **Sofia's Challenge** | The vault asks for a data set that *has* median 15. Sofia and the team build one. | **Reverse thinking:** work from the median outward | Which set has median 15? |

### Boss Finale
World 10 ("Global Summit") is framed as the final battle against Outlier Oz. Winning triggers the vault-opening animation, the Golden Middle trophy and the completion badge.

### Narration style
Short, confident, lightly witty. No baby talk. Names always appear with a flag emoji on character cards to reinforce the global setting.

---

## 7. Learn Content Specification

### 7.1 Concept map

```
                           MEDIAN
          ┌─────────────────┼──────────────────┐
     HOW TO FIND         WHAT IT TELLS      WHEN TO USE
          │                  │                  │
   1 Order the data     Half below,        Outliers or skewed
   2 Count n            half above         data → median
   3 Locate middle      (counts, not       Symmetric data →
     odd: (n+1)/2        distances)        mean is fine
     even: average of                      Most common → mode
     two middles
          │
   From: list · dot plot · stem-and-leaf · frequency table
```

### 7.2 Key vocabulary (glossary on tap, with audio)
median, data set, ascending order, middle value, position, odd/even number of values, mean, mode, range, outlier, frequency, cumulative frequency, stem, leaf, key, skewed data.

### 7.3 Learn Card design
A Learn Card is a single screen: one rule, one animated example (≤ 12 seconds), one "Remember" line, and a "Try it" button that triggers the Quick Check. A **Concept Vault** (menu) stores every unlocked card for revision.

### 7.4 Representation ladder (concrete → representational → abstract)
1. **Concrete:** people and cards that can be physically lined up and removed in pairs (Lab A).
2. **Pictorial:** dot plots, strips, number lines, frequency strips (Labs B, C, E).
3. **Abstract:** (n + 1) ÷ 2, "average of the two middle values", written solutions (Labs E, F and Play).

---

## 8. Simulation Design (Phase 3)

All labs share these rules:

- Data, names, contexts and numbers are **freshly generated each round** (Section 9.2 of the TRD defines the generators).
- Every lab supports **drag and tap-tap** (and keyboard) interaction.
- **"Try your own data" sandbox:** after finishing a lab, a toggle lets the student enter custom numbers and see the same visual machinery run.
- Each lab ends with a one-line **"What did you discover?"** multiple-choice that states the rule, which is then added to the Concept Vault.
- No time pressure. Hints are always available (ladder: nudge → visual scaffold → worked replay).
- LearnFlow reacts to each round; every spoken line is pre-generated audio.

---

### Lab A: THE LINEUP (LO1, LO2, LO4)
**Hook:** "The vault has scanned the delegates. Put them in order and find the one in the middle."

**Layout.** A stage with *n* character cards (avatar + name + flag + value, such as height in cm, steps, or quiz points) shuffled in a row. Below, an empty "Order Rail" with n slots, a position ruler (1…n), and a formula chip that is hidden until the student earns it.

**Interaction**
1. **Sort:** drag cards into the rail from smallest to largest (live "✓ ordered" indicator per adjacent pair; ties allowed).
2. **Cancel pairs:** a "Remove ends" button removes the smallest and largest, each with a puff animation. Repeats until one card remains. The student can also try to "click the middle" early and get a gentle nudge if the data is unsorted.
3. **Locate:** the remaining card glows as the median. The student types the median and its position.
4. Formula chip reveals: **position = (n + 1) ÷ 2**.

**Rounds (randomised order and data)**

| Round | n | Twist |
|---|---|---|
| 1 | 5 | Integers, clean spread |
| 2 | 7 | Duplicate value present (tests M11) |
| 3 | 9 | "Mike's Trap": the *unsorted* centre card is visibly tempting |
| 4 | 11 | Larger values; position rule must be used for speed |

**Scaffolds:** if the student clicks the unsorted centre card, Mike's avatar shrugs and LearnFlow says, *"Check the order first."*
**Success:** correct order, correct median, correct position.
**Aha line:** *"Order first, then the middle is easy."*

---

### Lab B: EVEN CROWD (LO3, LO6)
**Hook:** "Aisha brings one more delegate. Now two people stand in the middle."

**Layout.** A sorted rail of *n* cards (even), a number line beneath it from min to max with each value as a tick, and a draggable **Midpoint Pin**.

**Interaction**
1. Student sorts (pre-sorted in later rounds so attention moves to the new idea).
2. The two middle cards glow. Their values are projected onto the number line.
3. Student **drags the Midpoint Pin** until the *gap mirror* shows equal distance to each middle value (two equal arrows). The pin snaps to 0.5 units, then free-drags in later rounds.
4. The student types the value. If it is not a value in the data, a dashed **ghost card** appears: *"The median doesn't have to be a member of the data."*

**Rounds**

| Round | n | Middle pair | Answer type |
|---|---|---|---|
| 1 | 6 | Same parity → integer mean | Whole number |
| 2 | 8 | Different parity | x.5 (ghost card) |
| 3 | 10 | Decimal data (1 d.p.) | Decimal |
| 4 | 6 | Both middles *equal* | Median is in the data (contrast case) |

**Scaffolds:** a "Show the average" toggle displays (a + b) ÷ 2 with numbers substituted.
**Aha line:** *"Two middles? Meet halfway."*

---

### Lab C: HALF-AND-HALF (LO1, LO6, LO7)
**Hook:** "The MedianLock checks whether the same number of delegates are on each side."

**Layout.** A dot plot (≈ 15 to 21 dots stacked on a number line). A draggable vertical **Divider**. Live counters: **Left | On line | Right**, and a **Half-and-Half Meter** (two bars).

**Interaction**
1. Drag the divider along the number line. Meter turns green when the divider is a valid median (neither side holds more than half the dots).
2. **Wiggle Test:** drag any dot on the left side farther left (or any dot on the right farther right). The divider remains valid, so the student sees that **the median cares about order, not distance**.
3. **Cross-over Test:** drag one dot from the left side across to the right side. The meter breaks. The student must reposition the divider and sees the median move *only* when a value crosses the middle. This is the key insight into outlier robustness (preparing Lab D).

**Rounds:** odd N dot plot; even N dot plot; skewed distribution.
**Success:** student finds a valid median in each round and answers the discovery question: *"When does the median change?"* (When a value crosses it.)
**Aha line:** *"The median splits the count, not the distances."*

---

### Lab D: OUTLIER STORM (LO7, LO8)
**Hook:** "Oz is on the loose! Can he fool the average?"

**Layout.** A dot plot of 7 to 11 values in a real context (prices, daily steps, pocket money, delays). Two live markers: **Mean ▲** and **Median ◆**. A **Robustness Meter** compares how far each has moved since the start. A draggable **Oz** dot that the student can drop anywhere on an extended axis (up to 100× the original range).

**Missions**
1. **Chase:** drag Oz right and watch the mean run while the median stays. Mission complete when the mean has moved more than a target and the student states what happened.
2. **Nudge:** find the *smallest* change that makes the median move (drag a single dot across the middle). Confirms the Lab C insight.
3. **Make the mean lie:** place Oz so the mean is higher than all but one of the original values.
4. **Choose the witness:** a short context ("A news site says *average* salary is huge") with a multiple choice: Which measure would you trust and why? Feedback is explanatory, not just right or wrong.

**Rounds:** 3 contexts (random from the context list).
**Aha line:** *"The mean chases outliers; the median keeps its cool."*
**Note on balance:** the lab also includes one "symmetric data" round where mean ≈ median, so the student does not over-generalise to "median is always better".

---

### Lab E: TABLE DETECTIVE (LO4, LO5)
**Hook:** "Priya's data comes in many disguises. Crack the case in any form."

**Layout.** One data set, shown in four synchronised views with tabs (the **Rosetta View**):
- **List** (unordered)
- **Dot plot**
- **Stem-and-leaf** (with key)
- **Frequency table** (value | frequency | cumulative frequency)

Selecting a data point in one view highlights it in all other views.

**Interaction**
1. Student works in the representation assigned by the round.
2. For frequency tables: an **Unroll** button expands each row into a strip of cards (e.g., 7 × "2 rainy days"). A pointer scrolls to the *(N + 1) ÷ 2* position; cumulative frequency is filled in progressively.
3. For stem-and-leaf: the student first taps the **key** to confirm reading (prevents M9), then counts leaves.
4. The student types the median and chooses the "fastest" method.

**Rounds**

| Round | View | N | Twist |
|---|---|---|---|
| 1 | Frequency table | odd | Median row ≠ middle row (trap M8) |
| 2 | Frequency table | even | Two middle positions fall in the *same* row |
| 3 | Stem-and-leaf | even | Two middle positions fall in *different* rows → average |
| 4 | Dot plot | odd | Includes a repeated value |

**Aha line:** *"Different views, same middle."*

---

### Lab F: MEDIAN MIXER (LO9)
**Hook:** "The vault now *gives you the answer* and asks for the data. Sofia says: *Build it.*"

**Layout.** A row of *n* editable slots (number inputs with ± steppers), a live **Median Meter** (dial plus value), and a **Constraint Checklist** (✓ / ✗ per constraint).

**Interaction**
- The student edits values until all constraints are met. Validity is checked by **code, not by matching a stored answer**, so every valid set is accepted.
- **Stability puzzles:** "Add one number so the median stays the same" and "Add one number so the median rises to X."

**Rounds**

| Round | Challenge | Example constraints |
|---|---|---|
| 1 | Build | 5 numbers, median 12, all different |
| 2 | Build | 6 numbers, median 14.5, min 8, max 25 |
| 3 | Repair | Given a set with a missing value x; find x so the median is 20 |
| 4 | Stability | "Add one number so the median does not change" (and "…so it increases") |

**Aha line:** *"Work from the middle outward."*

---

### Lab completion rewards
Finishing all six labs unlocks the **Group Builder → "Lab Rat"** badge, +100 XP, and the Learn Check gate.

---

## 9. Play Phase: IntelliPlay™ Median Edition

### 9.1 Design principle: every question is random
- A **seeded generator** produces each question from a template. The seed is derived from `sessionId + world + index`, so a session is reproducible for debugging but unique to the student.
- **Answers are computed by code** from the generated data. Nothing is hand-keyed.
- **Distractors are misconception-tagged** (Section 4.4), so wrong answers are meaningful.
- A **duplicate guard** prevents two questions with the same data signature in a session, and avoids repeating the same answer value more than twice in a row.
- "Retry World" always generates a **new** set of 10.

### 9.2 Question types (15 templates)

| ID | Type | Input mode | LO |
|---|---|---|---|
| T01 | Median of a **sorted** odd list | Number / MCQ | LO2 |
| T02 | Median of an **unsorted** odd list | Number / MCQ | LO2 |
| T03 | Median of an **even** list (average of two middles) | Number | LO3 |
| T04 | Median from a **dot plot** (read or tap on the number line) | Number / tap | LO5 |
| T05 | Median from a **frequency table** | Number | LO4, LO5 |
| T06 | Median from a **stem-and-leaf plot** (key shown) | Number | LO5 |
| T07 | **Position** questions ("Which position holds the median of 23 values?") | Number | LO4 |
| T08 | **Effect** of adding, removing or changing a value on the median and mean | MCQ | LO7 |
| T09 | **Choose the measure** (mean, median or mode) for a context | MCQ + reason | LO8 |
| T10 | **Missing value** (find x so the median equals a target) | Number | LO9 |
| T11 | **Spot the error** in a worked solution | Tap the faulty step | LO1 to LO4 |
| T12 | **Build a set** with a target median (interactive) | Constructive | LO9 |
| T13 | **Compare two groups** (median and range) | MCQ | LO10 |
| T14 | **True or False** misconception statements | T/F + one-tap reason | LO6, LO7 |
| T15 | **Multi-step context** (combine groups, before and after, units) | Number | LO3, LO10 |

### 9.3 World Map and Question Blueprint

| World | Name | Theme city | Tier | Focus | Type mix (10 questions) |
|---|---|---|---|---|---|
| 1 | Toronto Lineup | Toronto | 1 | Odd n, small ints, sorted/unsorted | T01×4, T02×3, T07×1, T14×2 |
| 2 | Cairo Bazaar | Cairo | 1 → 2 | Unsorted odd, dot plots | T02×4, T04×2, T07×2, T01×1, T14×1 |
| 3 | Seoul Subway | Seoul | 2 | Even n, two middles | T03×5, T02×2, T04×1, T07×1, T14×1 |
| 4 | Sydney Surf | Sydney | 2 | Decimals, dot plots, first comparisons | T03×3, T04×3, T02×2, T13×1, T14×1 |
| 5 | Nairobi Marathon | Nairobi | 2 | Frequency tables | T05×6, T03×1, T07×1, T13×1, T14×1 |
| 6 | Reykjavik Freeze | Reykjavik | 2 → 3 | Negative numbers, stem-and-leaf | T06×4, T03×3, T02×1, T05×1, T14×1 |
| 7 | Mumbai Monsoon | Mumbai | 3 | Outliers and change effects | T08×5, T09×2, T03×1, T13×1, T14×1 |
| 8 | São Paulo Carnival | São Paulo | 3 | Choosing the measure; compare | T09×5, T13×2, T08×1, T11×1, T14×1 |
| 9 | Tokyo Tech | Tokyo | 3 | Missing values, error analysis, build | T10×4, T11×3, T12×2, T08×1 |
| 10 | Global Summit (Boss) | Midway City | 3 | Mixed, multi-step | T15×3, T13×2, T05×1, T09×1, T10×1, T11×1, T12×1 |

Unlock gate: **≥ 6 / 10** to open the next world. **3 stars** unlocks the **Bonus Challenge** (3 extra generated questions).

### 9.4 Difficulty tiers

| Tier | Data size | Values | Even-n behaviour | Representation |
|---|---|---|---|---|
| 1 | n = 5 to 9 (odd) | Integers 5 to 50 | n/a | List |
| 2 | n = 6 to 15 | Integers to 150; 1-decimal values | Two middles with integer mean, then ".5" | Dot plot, table, list |
| 3 | n up to 21 (N up to 40 in tables) | Negatives, decimals, large values, outliers | Any, including equal middles | All, with context and multi-step |

### 9.5 Contexts (global, neutral, non-branded)
Heights, quiz scores, daily steps, bus or train delays, rainfall, temperatures (including below zero), race times, game points, screen time, savings (shown as "credits" or a locale-neutral currency), plant growth, battery life, reading minutes, sports distances.

Rules: no brands; no real-person data; no references that depend on one culture's holidays or foods; numbers are plausible for the context (a 14-year-old's height is not 3 m).

### 9.6 Hints and feedback ladder

| Attempt | Behaviour |
|---|---|
| Wrong #1 | Gentle shake. **Misconception-targeted hint** (e.g., M1: "Is the list in order?") |
| Wrong #2 | **Visual scaffold:** the list auto-sorts, middle positions highlight, cumulative column appears |
| Wrong #3 | **Worked replay** (animated, narrated) of the correct method and answer. No XP penalty |

No negative scoring; encouragement-first, same as the reference.

### 9.7 Question presentation
Each question card shows: world banner, character + context illustration, stem text with the **data highlighted** and **audio button**, input area, hint button, streak flame, and XP float on success. After answering, a **"Why?" strip** shows a one-line explanation.

---

## 10. Gamification Design

### 10.1 Rewards (parity with the reference)

| Element | Rule |
|---|---|
| **XP** | 10 first try · 7 second try · 5 if a hint was used · +5 streak bonus when streak ≥ 5 |
| **Stars** (per world) | 6 to 7 correct = 1★ · 8 = 2★ · 9 to 10 = 3★ |
| **Streak** 🔥 | Consecutive correct answers; resets on a wrong answer |
| **Ranks** | Rookie (0) → Analyst (300 XP) → Detective (700 XP) → Data Master (1,200 XP) |

### 10.2 Badges

| Badge | Condition |
|---|---|
| 🧭 **Median Explorer** | Finish Wonder and Story |
| 🧪 **Lab Rat** | Complete all 6 labs |
| 🎓 **Gate Keeper** | Pass the Learn Check on the first try |
| 🔀 **Order Master** | 10 correct T01/T02 answers without a hint |
| ✌️ **Two-Middle Tamer** | 5 correct T03 answers in a row |
| 🌪️ **Outlier Slayer** | Finish Lab D with no wrong answers; 5 correct T08 |
| 🕵️ **Table Detective** | 5 correct T05/T06 |
| ⚖️ **Fair Judge** | 5 correct T09 (choosing the right measure) |
| 🎯 **Sharp Eye** | 5 correct T11 (spot the error) |
| 💎 **Perfect World** | 10/10 in any world |
| 🔥 **Streak Star** | Streak of 10 |
| 🏆 **Golden Middle** | ≥ 80 correct in Play |
| 🌟 **Full Journey** | All phases complete |

### 10.3 World map
Horizontal scrollable map (parity with the reference `WorldMap`), each world a city skyline tile with lock icon, stars and best score. Completed cities light up on a small globe in the sidebar, so progress looks like *travelling the world*.

### 10.4 Mascot: LearnFlow
Moods: idle · curious · happy · thinking · celebrating · encouraging. Reacts to: correct and incorrect answers, badge unlocks, streak milestones, world completion, lab discoveries.

### 10.5 Growth Meter
If the Pulse Check was taken, the Reflect screen shows a before/after bar. If it was skipped, the screen shows first-attempt accuracy by question type instead.

---

## 11. Audio and Narration (matches the reference pipeline)

The reference's audio is produced by **ElevenLabs** only, with the voice **Alice** (Voice ID `Xb7hH8MSUJpSbSDYk0k2`, model `eleven_multilingual_v2`), pre-generated `.mp3` files for all fixed phrases, and dynamic generation for new text. Median Quest uses the **same voice, models, style presets and 1:1 text-to-audio parity rule**.

> **Assumption:** no separate audio file was attached. "Audio like the provided file" has been interpreted as the ElevenLabs Alice pipeline documented in the reference repo's PRD and TRD. If a different voice or sample was intended, only the voice ID and style presets in the TRD need to change.

### 11.1 Coverage

| Content | Delivery |
|---|---|
| Intro, Wonder, Story panels, Learn Cards, lab instructions, lab feedback, badge unlocks, world-complete, Reflect | **Pre-generated** `.mp3` (≈ 120 to 150 phrases), auto-play |
| Play-phase question stems (random every time) | **Dynamic** generation via a server-side proxy, prefetched, cached |
| Explanations / worked replays | Dynamic (cached) or composed from pre-generated sentence fragments |

### 11.2 Speech styles

| Style | Used for |
|---|---|
| statement | Story narration |
| instruction | Lab prompts |
| question | Quiz stems |
| encouragement | Correct feedback |
| emphasis | Key vocabulary and rules |
| thinking | Wonder hook, mascot thinking |
| celebration | Badges, world complete |

(Numeric settings are in the TRD, section 10.)

### 11.3 Spoken-math rules (new for this content)
- `12.5` → "twelve point five"; `−3` → "negative three"; `1,250` → "one thousand two hundred fifty".
- Lists are read with short pauses: "four, nine, fourteen, twenty-one, thirty".
- Longer lists (> 12 values) are summarised: "A list of fifteen numbers is shown on screen."
- Words like "median" and "mean" are always read in full (no "avg").
- Names with non-English origins use phonetic spellings in the TTS text field (display text unchanged), listed in the name pool.

### 11.4 Parity rule
Any narrated on-screen sentence must match the audio text **exactly**. For generated questions, the narration string is built from the **same template** as the on-screen string, so they cannot drift.

### 11.5 Controls
Master audio toggle, replay button on every narrated card, playback speed (0.85×, 1×, 1.15×), captions always visible, background music off by default.

### 11.6 Sample narration lines (full script in Appendix B)

- **Wonder (thinking):** "Nine delegates. One vault. And only the person standing exactly in the middle can open it. Who is it?"
- **Lab A (instruction):** "Put the delegates in order from smallest to largest, then find the one in the middle."
- **Lab D (emphasis):** "Watch the mean. Now watch the median. One of them just ran away."
- **Correct (celebration):** "Exactly right. The middle value is thirty-four."
- **Wrong #1 (encouragement):** "Not quite. Before you pick the middle, is the list in order?"

---

## 12. UX and Visual Design Requirements

### 12.1 Strict parity with the reference UI
The reference (https://equal-tau.vercel.app/ and `dsamyak/equal`) is the visual contract. **Median Quest must reuse the same layout, component set, motion language and colour tokens.** Implementation step 0 is to extract the exact tokens from the repo's `src/App.css` and `index.html` and freeze them in a shared theme file; nothing below overrides those values.

> **Note:** the live reference is a client-rendered single-page app, so its rendered CSS was not visible while writing this document. The values below come from the reference PRD/TRD and must be reconciled with the actual stylesheet.

### 12.2 Layout

```
┌───────────────────────────────────────────────────────────────┐
│ TOP BAR   [Intellia logo]  Median · Find the Middle   ● ● ● ● ● │  ← 5-phase dot tracker
├────────┬──────────────────────────────────────────────────────┤
│SIDEBAR │                                                      │
│vertical│                MAIN STAGE                            │
│phase   │       (phase content, smooth transitions)            │
│map +   │                                                      │
│globe   │                                                      │
├────────┴──────────────────────────────────────────────────────┤
│ BOTTOM BAR   XP ▓▓▓▓░  ★ Stars   🔥 Streak   ◀  ▶  🔊  ⚙      │
└───────────────────────────────────────────────────────────────┘
```
Sidebar hidden on mobile, shown on tablet and up (as in the reference).

### 12.3 Tokens inherited from the reference

| Token | Value / rule |
|---|---|
| Primary blue | #4A90D9 (or the exact value found in the reference CSS) |
| Accent | Gold/yellow for stars, XP and rewards |
| Error | Soft coral for shake states (never harsh red) |
| Surfaces | White cards, soft drop shadows, large radii |
| Typography | Nunito (body) and Fredoka (headings and numbers), the rounded playful families named in the reference |
| Phase bands | Distinct colour per phase, as in the reference journey infographic |
| Motion | `bounceIn`, `shake`, `floatUp`, `pulseGlow`, `celebrate`, `slideInUp`, `groupCirclePop`, reused from the reference; new keyframes only where a lab needs them (e.g., `pinSnap`, `puffAway`) |

### 12.4 New visual components (in the same style)

| Component | Description |
|---|---|
| **Character card** | Avatar (illustrated, diverse), name, flag, value; used in Labs A and B |
| **Order Rail** | Slotted rail with position numbers |
| **Number line with Midpoint Pin** | Lab B |
| **Dot plot** | Stacked dots, draggable markers, axis breaks for outliers |
| **Half-and-Half meter** | Dual bar |
| **Mean ▲ / Median ◆ markers** | Distinct shapes and colours; never colour-only |
| **Frequency strip** | Unrolled cards for tables |
| **Stem-and-leaf board** | With key tooltip |
| **Ghost card** | Dashed card representing a non-member median |
| **Constraint checklist** | Lab F |

### 12.5 Accessibility
- WCAG 2.1 AA contrast; tap targets ≥ 44 × 44 px.
- Every drag interaction has **tap-tap** and **keyboard** alternatives (arrow keys to move, Space to pick up and drop).
- Screen-reader announcements for sort changes ("Mike, 172, moved to position 3 of 7"), meter changes and results.
- Charts have text equivalents (table view toggle).
- Colour is never the only signal (shapes, labels, patterns).
- "Reduce motion" setting honoured (replaces flights and shakes with fades).
- Captions on all audio; no required time pressure.

### 12.6 Responsiveness
Primary: tablet (768 px+) and school laptops. Secondary: desktop 1280 px+. Tertiary: mobile 375 px+ with single-column layout; dot plots switch to horizontally scrollable with pinch-zoom disabled in favour of +/− zoom buttons.

### 12.7 Internationalisation
- v1.0 language: **English** (international vocabulary; no idioms).
- Strings externalised for later translation.
- Number input accepts both `12.5` and `12,5`; displays follow the locale where it does not affect audio parity.
- Metric units by default; °C for temperatures.

---

## 13. Content Guidelines: Inclusion and Safety

- **Names:** drawn from a global pool (Appendix A), balanced across regions and genders; no two characters in one question share a region where avoidable; no name is tied to a stereotype (job, food, behaviour).
- **Avatars:** diverse skin tones, hairstyles and clothing; no flags used as costumes.
- **Contexts:** neutral and school-appropriate; no alcohol, gambling, weapons or political references.
- **Data realism:** values sensible for the context.
- **Privacy:** no personal data is collected; no accounts (see out of scope).
- **Age appropriateness:** students aged 13 to 14; design should respect age-appropriate design principles for online services.

---

## 14. Success Criteria / Acceptance (v1.0)

| Criterion | Requirement |
|---|---|
| All 6 labs functional with randomised rounds | ✅ Required |
| Every Play question generated procedurally; 0 hard-coded questions | ✅ Required |
| Generated answers verified by an independent solver (fuzz-tested over ≥ 10,000 questions per template, 0 failures) | ✅ Required |
| No duplicate data signatures within a session | ✅ Required |
| Learn-first gate (Play locked until labs + Learn Check done) | ✅ Required |
| 10-world progression, stars, XP, streaks, ranks, badges | ✅ Required |
| ElevenLabs Alice audio for all fixed phases + dynamic question narration | ✅ Required |
| Audio/text 1:1 parity | ✅ Required |
| UI parity with the reference (layout, components, tokens, motion) | ✅ Required |
| Keyboard and touch parity for all drag interactions | ✅ Required |
| WCAG 2.1 AA | ✅ Required |
| Loads in < 3 s on a school network (production build) | ✅ Required |
| Resumes progress within 24 h | ✅ Required |
| Embeds cleanly on the Intellia course page | ✅ Required |
| Curriculum reviewer sign-off on alignment table | ✅ Required |

---

## 15. Out of Scope (v1.0)

- Teacher dashboard, rosters, or backend analytics.
- Student accounts or cross-device sync.
- Multiplayer or class-wide competition.
- Quartiles, IQR, box plots, grouped-data cumulative frequency curves, standard deviation (flagged as "next lessons").
- Printable worksheets (the Reflect summary is the only export).
- Languages other than English.
- Voice input for the Reflect prompt beyond optional browser dictation.

---

## 16. Assumptions, Risks and Open Questions

### Assumptions
1. The course page `https://intelliasg.com/courses/grade-8-math` could not be opened while writing this document, so the lesson slug (`/lessons/median/`) and the embed method (iframe from a Vercel deployment) are **proposed**, mirroring how the reference lesson is hosted.
2. The reference UI tokens will be taken verbatim from the repository CSS.
3. Audio uses the Alice voice from the reference pipeline.

### Risks

| Risk | Mitigation |
|---|---|
| Random generation produces an ambiguous or invalid question | Independent solver validation, fuzz tests, `assertQuestion()` guard that regenerates on failure |
| Dynamic TTS cost and latency (every question is new) | Server proxy with caching, prefetch of the next 2 questions, per-session cap, silent fallback (see TRD) |
| "Choose the measure" questions feel subjective | Use only clear-cut contexts (outlier ratio thresholds); explanation always given |
| Grade 8 students find the tone childish | Mature copy, rank system, concise mascot lines, user testing with 13 to 14 year olds |
| Drag interactions fail on small phones | Tap-tap and keyboard alternatives are first-class; mobile test matrix |
| Syllabus mismatch in some country | Reviewer checks the alignment table; content is median-only so it can be re-labelled easily |

### Open questions for the team
1. Should Play be **mandatory** before the lesson is marked complete on the course page, or is completion triggered by Reflect?
2. Is a localisation roadmap (e.g., Hindi, Chinese, Spanish) needed for v1.1?
3. Should there be a teacher "review mode" URL parameter that unlocks all phases for demonstration?

---

## Appendix A: Global Name Pool (for random generation)

Display name · region · TTS hint (if needed)

| Name | Region | Name | Region |
|---|---|---|---|
| Sarah | Canada | Mike | Australia |
| John | United Kingdom | Aisha | Nigeria |
| Carlos | Mexico | Priya | India |
| Wei | Singapore | Yuki | Japan |
| Fatima | Egypt | Liam | Ireland |
| Sofia | Brazil | Kofi | Ghana |
| Olga | Poland | Hiro | Japan |
| Amara | Kenya | Noah | United States |
| Zara | UAE | Mateo | Argentina |
| Lina | Lebanon | Arjun | India |
| Mei | China | Jin | South Korea |
| Elena | Spain | Lars | Norway |
| Chloe | France | Omar | Morocco |
| Thandi | South Africa | Ivan | Serbia |
| Diego | Chile | Nia | Tanzania |
| Anika | Germany | Raj | Malaysia |
| Camila | Colombia | Tariq | Pakistan |
| Emma | Sweden | Hana | Czechia |

Rules: ≥ 3 regions per 5-person question; never repeat a name inside one question; protagonists (Sarah, Mike, John, Aisha, Carlos, Priya, Wei, Yuki, Sofia, Kofi, Fatima) get priority in story and labs, while the whole pool is used in Play.

---

## Appendix B: Narration Script Sample (pre-generated)

| Key | Style | Text |
|---|---|---|
| wonder_1 | thinking | "Nine delegates. One vault. And only the person standing exactly in the middle can open it." |
| wonder_2 | question | "Who do you think it is? Tap a delegate." |
| wonder_3 | encouragement | "Interesting. Looking in the middle is not the same as being in the middle. Let us find out why." |
| story1_a | statement | "Sarah arrives in Midway City for the Global Youth Data Summit." |
| story1_b | emphasis | "The vault reads: only the middle may enter. In maths, we call that the median." |
| story2_a | statement | "Mike lines up seven delegates by arrival time and points to the one in the centre." |
| story2_b | statement | "The lock buzzes. John sorts the line by height, and now a different person stands in the middle." |
| story2_c | emphasis | "Step one: order the data. Never skip it." |
| story3_a | statement | "Sarah removes the tallest and the shortest. Again, and again, until one delegate is left." |
| story3_b | emphasis | "With an odd number of values, the median is the single middle value." |
| story4_a | statement | "Aisha arrives with a tenth delegate. Now two people share the middle." |
| story4_b | emphasis | "With an even number of values, the median is halfway between the two middle values." |
| story5_a | statement | "Carlos reads the market prices. Then Outlier Oz slips in with a price of nine thousand nine hundred ninety-nine." |
| story5_b | emphasis | "The mean explodes. The median barely moves. The median resists outliers." |
| story6_a | statement | "Priya records rainy days in a frequency table. Count how many values there are first." |
| story6_b | emphasis | "Find the position of the median, then use cumulative frequency to locate it." |
| story7_a | question | "House prices include one giant mansion. Which average would you trust?" |
| story8_a | statement | "The vault now asks for a data set whose median is fifteen. Sofia says: build it from the middle outward." |
| labA_instr | instruction | "Put the delegates in order from smallest to largest, then find the one in the middle." |
| labB_instr | instruction | "Two middle values. Drag the pin until it is exactly halfway between them." |
| labC_instr | instruction | "Slide the divider until there are as many delegates on each side." |
| labD_instr | instruction | "Drag Oz along the axis. Watch the mean and the median." |
| labE_instr | instruction | "Same data, four disguises. Find the median in each." |
| labF_instr | instruction | "Build a data set that meets every rule on the checklist." |
| correct_1 | celebration | "Exactly right. You found the middle." |
| correct_2 | encouragement | "Nice. Order first, then the middle. You have got it." |
| wrong_1 | encouragement | "Not quite. Check the order first." |
| wrong_2 | thinking | "Watch how I sort the list and find the middle." |
| badge_explorer | celebration | "Badge unlocked: Median Explorer." |
| complete | celebration | "The vault opens. The Golden Middle is yours. You are a Data Master." |
| reflect | thinking | "Explain to a friend why the median of one, two, three, four, one hundred is still three." |

---

## Appendix C: Sample Generated Questions (illustrative output, not stored content)

**T02 (Tier 1)**
> *Stem:* Five friends scored points in a quiz: Noah 18, Aisha 25, Carlos 12, Mei 31, Liam 20. What is the median score?
> *Answer:* sorted 12, 18, **20**, 25, 31 → **20**
> *Distractors:* 12 (M1: middle of the unsorted list = Carlos), 21.2 (M2: mean), 18 (off by one), 3 (M5: position)

**T03 (Tier 2)**
> *Stem:* Delays (minutes) on a Seoul line: 4, 9, 2, 7, 12, 5. What is the median delay?
> *Answer:* sorted 2, 4, 5, 7, 9, 12 → (5 + 7) ÷ 2 = **6**
> *Distractors:* 5 (M4 lower middle), 7 (M4 upper middle), 6.5 (M2 mean), 4.5 (M1: averaged the 3rd and 4th items of the *unsorted* list, 2 and 7)

**T08 (Tier 3)**
> *Stem:* Daily steps (thousands) for Priya: 6, 7, 7, 8, 9, 10, 11. The 11 is replaced by 60. What happens?
> *Answer:* The median stays at 8; the mean increases greatly.

**T11 (Tier 3)**
> *Stem:* Wei found the median of 3, 8, 1, 9, 5: "Step 1: middle item is 1. Step 2: median = 1." Which step has the error?
> *Answer:* Step 1: the list was not sorted. Correct median: 5.

---

*End of PRD*
