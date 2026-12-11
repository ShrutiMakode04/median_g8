import { useState, useCallback, useEffect, useRef } from 'react';
import { useAudio } from '../hooks/useAudio';

// ══════════════════════════════════════════════════
//  QUESTION BANK — 8 Cards × 10 Questions each
//  Every question is unique across all cards.
// ══════════════════════════════════════════════════
const CARD_DATA = [
  {
    id: 'c1',
    name: 'Starter',
    icon: '🌱',
    color: '#4caf50',
    desc: 'Basic concepts',
    questions: [
      { q: 'What is the median of [3, 5, 7, 9, 11]?', opts: ['5', '7', '9', '6'], ans: '7', hint: 'Sort and find the middle (3rd) value.' },
      { q: 'What must you do FIRST before finding the median?', opts: ['Add all numbers', 'Arrange in order', 'Count total values', 'Find the mode'], ans: 'Arrange in order', hint: 'Always sort the data before finding the middle.' },
      { q: 'What is the median of [10, 20, 30]?', opts: ['10', '20', '30', '15'], ans: '20', hint: 'The middle value of 3 numbers is the 2nd.' },
      { q: 'How many values are on EACH side of the median?', opts: ['Zero', 'Equal number', 'More on the left', 'More on the right'], ans: 'Equal number', hint: 'The median splits data into two equal halves.' },
      { q: 'What is the median of [2, 4, 6, 8, 10]?', opts: ['4', '6', '8', '5'], ans: '6', hint: 'Middle (3rd) of 5 sorted values = 6.' },
      { q: 'The median is also called the...', opts: ['Mean', 'Mode', 'Middle value', 'Range'], ans: 'Middle value', hint: 'Median = the middle value when data is sorted.' },
      { q: 'What is the median of [1, 1, 1, 5, 9]?', opts: ['1', '5', '9', '3.4'], ans: '1', hint: 'Middle (3rd) value of sorted [1,1,1,5,9] is 1.' },
      { q: 'If data has 7 values, the median is at position...?', opts: ['3rd', '4th', '5th', '7th'], ans: '4th', hint: 'Position = (7+1)/2 = 4th value.' },
      { q: 'What is the median of [50, 70, 90, 30, 10]?', opts: ['10', '50', '70', '30'], ans: '50', hint: 'Sorted: [10,30,50,70,90] → 3rd value = 50.' },
      { q: 'Which of these datasets has a median of 5?', opts: ['[1,2,5,8,9]', '[3,4,6,7,8]', '[2,4,6,8,10]', '[1,5,10]'], ans: '[1,2,5,8,9]', hint: 'Sorted [1,2,5,8,9] → 3rd value = 5.' },
    ],
  },
  {
    id: 'c2',
    name: 'Even Count',
    icon: '⚖️',
    color: '#2196f3',
    desc: 'Even-sized datasets',
    questions: [
      { q: 'What is the median of [4, 8, 12, 16]?', opts: ['8', '10', '12', '9'], ans: '10', hint: 'Even count: (8+12)/2 = 10.' },
      { q: 'For an even dataset, the median is the _____ of the two middle values.', opts: ['Sum', 'Average', 'Product', 'Difference'], ans: 'Average', hint: 'Add the two middle numbers and divide by 2.' },
      { q: 'What is the median of [3, 7, 9, 13]?', opts: ['7', '8', '9', '10'], ans: '8', hint: '(7+9)/2 = 16/2 = 8.' },
      { q: 'Dataset [2, 4, 6, 8] — which are the two middle values?', opts: ['2 and 4', '4 and 6', '6 and 8', '2 and 8'], ans: '4 and 6', hint: 'In [2,4,6,8], positions 2 & 3 are 4 and 6.' },
      { q: 'What is the median of [1, 3, 5, 7, 9, 11]?', opts: ['5', '6', '7', '5.5'], ans: '6', hint: 'Middle pair: 5 and 7 → (5+7)/2 = 6.' },
      { q: 'What is the median of [10, 20, 30, 40, 50, 60]?', opts: ['30', '35', '40', '25'], ans: '35', hint: 'Middle pair: 30 and 40 → (30+40)/2 = 35.' },
      { q: 'Dataset [5, 15, 25, 35] — the median is...?', opts: ['15', '20', '25', '10'], ans: '20', hint: '(15+25)/2 = 40/2 = 20.' },
      { q: 'If the two middle values are 11 and 13, the median is?', opts: ['11', '12', '13', '11.5'], ans: '12', hint: '(11+13)/2 = 24/2 = 12.' },
      { q: 'What is the median of [6, 9, 12, 15, 18, 21]?', opts: ['12', '13', '13.5', '14'], ans: '13.5', hint: 'Middle pair: 12 & 15 → (12+15)/2 = 13.5.' },
      { q: 'Dataset [100, 200, 300, 400] — median is?', opts: ['200', '250', '300', '150'], ans: '250', hint: '(200+300)/2 = 500/2 = 250.' },
    ],
  },
  {
    id: 'c3',
    name: 'Sort & Solve',
    icon: '🔀',
    color: '#9c27b0',
    desc: 'Unsorted data',
    questions: [
      { q: 'Find median of [15, 3, 9, 7, 21]?', opts: ['7', '9', '15', '3'], ans: '9', hint: 'Sorted: [3,7,9,15,21] → 3rd = 9.' },
      { q: 'Find median of [32, 18, 25, 10, 42, 7]?', opts: ['21.5', '25', '21', '18'], ans: '21.5', hint: 'Sorted: [7,10,18,25,32,42] → (18+25)/2=21.5.' },
      { q: 'Find median of [100, 55, 80, 30, 65]?', opts: ['65', '55', '80', '70'], ans: '65', hint: 'Sorted: [30,55,65,80,100] → middle=65.' },
      { q: 'Find median of [8, 2, 14, 6, 10, 4]?', opts: ['6', '7', '8', '9'], ans: '7', hint: 'Sorted: [2,4,6,8,10,14] → (6+8)/2=7.' },
      { q: 'Find median of [45, 23, 67, 12, 89]?', opts: ['23', '45', '67', '50'], ans: '45', hint: 'Sorted: [12,23,45,67,89] → 3rd=45.' },
      { q: 'Find median of [5, 1, 3, 7, 9, 11, 13]?', opts: ['5', '7', '9', '6'], ans: '7', hint: 'Sorted: [1,3,5,7,9,11,13] → 4th=7.' },
      { q: 'Find median of [18, 6, 12, 24]?', opts: ['12', '15', '18', '14'], ans: '15', hint: 'Sorted: [6,12,18,24] → (12+18)/2=15.' },
      { q: 'Find median of [70, 40, 10, 50, 30, 60]?', opts: ['40', '45', '50', '55'], ans: '45', hint: 'Sorted: [10,30,40,50,60,70] → (40+50)/2=45.' },
      { q: 'Find median of [19, 5, 11, 17, 3]?', opts: ['5', '11', '17', '9'], ans: '11', hint: 'Sorted: [3,5,11,17,19] → 3rd=11.' },
      { q: 'Find median of [200, 50, 150, 100]?', opts: ['100', '125', '150', '130'], ans: '125', hint: 'Sorted: [50,100,150,200] → (100+150)/2=125.' },
    ],
  },
  {
    id: 'c4',
    name: 'Real Life',
    icon: '🏙️',
    color: '#ff5722',
    desc: 'Word problems',
    questions: [
      { q: "Mike's test scores: 72, 85, 91, 78, 68. What is his median score?", opts: ['72', '78', '85', '80'], ans: '78', hint: 'Sorted: [68,72,78,85,91] → 3rd=78.' },
      { q: "Sarah bought books for ₹120, ₹95, ₹140, ₹85, ₹110. What is the median price?", opts: ['₹95', '₹110', '₹120', '₹105'], ans: '₹110', hint: 'Sorted: [85,95,110,120,140] → 3rd=110.' },
      { q: "John measured heights: 142, 158, 149, 165, 153 cm. What is the median height?", opts: ['142', '149', '153', '158'], ans: '153', hint: 'Sorted: [142,149,153,158,165] → 3rd=153.' },
      { q: "7 students scored: 60, 75, 80, 55, 70, 90, 65. What is the median score?", opts: ['65', '70', '75', '60'], ans: '70', hint: 'Sorted: [55,60,65,70,75,80,90] → 4th=70.' },
      { q: "Daily steps for a week: 8200, 7500, 9100, 6800, 8500. What is the median?", opts: ['7500', '8200', '8500', '7900'], ans: '8200', hint: 'Sorted: [6800,7500,8200,8500,9100] → 3rd=8200.' },
      { q: "Monthly salaries (₹000s): 25, 30, 22, 35, 28, 40. What is the median?", opts: ['28', '29', '30', '27.5'], ans: '29', hint: 'Sorted: [22,25,28,30,35,40] → (28+30)/2=29.' },
      { q: "Rainfall (mm) over 5 days: 12, 5, 18, 9, 15. What is the median?", opts: ['9', '12', '15', '11'], ans: '12', hint: 'Sorted: [5,9,12,15,18] → 3rd=12.' },
      { q: "Shoe sizes of 6 students: 7, 8, 6, 9, 8, 7. What is the median?", opts: ['7', '7.5', '8', '8.5'], ans: '7.5', hint: 'Sorted: [6,7,7,8,8,9] → (7+8)/2=7.5.' },
      { q: "Temperatures (°C): 28, 32, 25, 30, 27. What is the median?", opts: ['25', '27', '28', '30'], ans: '28', hint: 'Sorted: [25,27,28,30,32] → 3rd=28.' },
      { q: "Ages of group members: 13, 15, 12, 16, 14, 11. What is the median age?", opts: ['12.5', '13', '13.5', '14'], ans: '13.5', hint: 'Sorted: [11,12,13,14,15,16] → (13+14)/2=13.5.' },
    ],
  },
  {
    id: 'c5',
    name: 'Formula',
    icon: '📐',
    color: '#00bcd4',
    desc: 'Formulas & rules',
    questions: [
      { q: 'For n=9 values, the median is at position...?', opts: ['4th', '5th', '6th', '4.5th'], ans: '5th', hint: '(9+1)/2 = 5th position.' },
      { q: 'For n=12 values, the median is average of positions...?', opts: ['5th & 6th', '6th & 7th', '7th & 8th', '5th & 7th'], ans: '6th & 7th', hint: 'Even n: positions n/2 and n/2+1 = 6th & 7th.' },
      { q: 'If n is ODD, the median formula position is...?', opts: ['n/2', '(n+1)/2', 'n+1', 'n/2+1'], ans: '(n+1)/2', hint: 'For odd n: median at (n+1)/2.' },
      { q: 'For n=5, the median position is?', opts: ['2nd', '3rd', '4th', '2.5th'], ans: '3rd', hint: '(5+1)/2 = 3rd position.' },
      { q: 'If the median of [x, 10, 14] sorted is 10, what is x?', opts: ['5', '8', 'Any number ≤10', '10'], ans: 'Any number ≤10', hint: 'x must be ≤10 for 10 to be the middle value.' },
      { q: 'For n=6 values, the two middle positions are...?', opts: ['2nd & 3rd', '3rd & 4th', '4th & 5th', '2nd & 5th'], ans: '3rd & 4th', hint: 'Even n=6: positions 3 and 4.' },
      { q: 'Adding the same value to ALL data points will...?', opts: ['Not change median', 'Change the median by that value', 'Double the median', 'Halve the median'], ans: 'Change the median by that value', hint: 'If you add k to all values, median increases by k.' },
      { q: 'What is true about the median of [5,5,5,5,5]?', opts: ['Cannot be found', 'Median is 0', 'Median is 5', 'Median is 25'], ans: 'Median is 5', hint: 'Middle value of [5,5,5,5,5] is 5.' },
      { q: 'If you multiply all values by 2, the median...?', opts: ['Stays the same', 'Doubles', 'Halves', 'Increases by 2'], ans: 'Doubles', hint: 'Multiplying all by k multiplies median by k.' },
      { q: 'What is the median of a dataset with just ONE value, say [42]?', opts: ['0', '21', '42', 'Undefined'], ans: '42', hint: 'With one value, that value IS the median.' },
    ],
  },
  {
    id: 'c6',
    name: 'Tricky',
    icon: '🧩',
    color: '#ff9800',
    desc: 'Challenge questions',
    questions: [
      { q: 'Median of [1, 2, 3, 4, 100] vs mean — which is higher?', opts: ['Median', 'Mean', 'They are equal', 'Cannot determine'], ans: 'Mean', hint: 'Mean = 110/5 = 22 > Median = 3 (outlier effect).' },
      { q: 'If median of [a, 5, 9] is 5 (sorted), what can a be?', opts: ['a > 9', 'a < 5', 'a = 7', 'a can be any value'], ans: 'a < 5', hint: 'For 5 to be the middle, a must be less than 5.' },
      { q: 'The median of [2, 4, 6] is 4. If we add 10 to dataset: [2,4,6,10], median is?', opts: ['4', '5', '6', '7'], ans: '5', hint: 'Sorted [2,4,6,10]: (4+6)/2 = 5.' },
      { q: 'Which dataset has the same median as [3, 7, 11]?', opts: ['[2, 7, 15]', '[5, 6, 8]', '[1, 3, 9]', '[4, 8, 12]'], ans: '[2, 7, 15]', hint: 'All have median 7 when sorted.' },
      { q: 'Adding an OUTLIER like 999 to [5, 6, 7, 8, 9] makes the median...?', opts: ['Jump to 999', 'Stay at 7', 'Become 7.5', 'Become 8'], ans: 'Become 7.5', hint: 'New sorted: [5,6,7,8,9,999] → (7+8)/2=7.5.' },
      { q: 'Median of [10, 20, 30, 40, 50, 60, 70] is?', opts: ['30', '35', '40', '45'], ans: '40', hint: 'n=7, position (7+1)/2 = 4th = 40.' },
      { q: 'If we REMOVE the largest value from [5,10,15,20,25], median...?', opts: ['Stays 15', 'Becomes 10', 'Becomes 12.5', 'Becomes 7.5'], ans: 'Becomes 12.5', hint: 'Remove 25: [5,10,15,20] → (10+15)/2=12.5.' },
      { q: "John scored 80 on 5 tests with median 75. Which set is possible?", opts: ['[65,70,75,80,85]', '[70,75,80,80,90]', '[60,70,75,80,80]', 'All of these'], ans: '[65,70,75,80,85]', hint: 'Median of [65,70,75,80,85] is 75 (3rd value).' },
      { q: 'What is the median of [−5, −3, 0, 2, 4]?', opts: ['−3', '−1', '0', '2'], ans: '0', hint: 'Middle (3rd) of sorted [−5,−3,0,2,4] = 0.' },
      { q: 'Two datasets both have median = 10. If we merge them, the median...?', opts: ['Must be 10', 'Could be different', 'Must be 20', 'Cannot be found'], ans: 'Could be different', hint: 'Merging datasets changes positions, so median can shift.' },
    ],
  },
  {
    id: 'c7',
    name: 'Grouped Data',
    icon: '📊',
    color: '#607d8b',
    desc: 'Frequency & groups',
    questions: [
      { q: 'If values [3,3,5,7,9] with frequencies [2,1,1,1,1] — total n is?', opts: ['4', '5', '6', '7'], ans: '6', hint: 'Sum of frequencies: 2+1+1+1+1 = 6.' },
      { q: 'Median class is the class containing the _____ cumulative frequency.', opts: ['Highest', 'Lowest', 'n/2 th', 'First'], ans: 'n/2 th', hint: 'Find the class where cumulative frequency ≥ n/2.' },
      { q: 'Data: 2,2,3,4,5,5,6. The median is?', opts: ['3', '4', '5', '4.5'], ans: '4', hint: 'n=7, position (7+1)/2 = 4th value = 4.' },
      { q: 'Scores: [5,6,7,8,9] with freqs [1,2,3,2,1]. What is the median?', opts: ['6', '7', '8', '6.5'], ans: '7', hint: 'Total n=9, median is 5th value = 7 (cumulatives: 1,3,6...).' },
      { q: 'Which statement about grouped median is TRUE?', opts: ['Uses exact middle value', 'Uses class boundaries', 'Same as mode', 'Always a whole number'], ans: 'Uses class boundaries', hint: 'Grouped median uses lower boundary + interpolation.' },
      { q: 'Ages: 10,11,11,12,12,12,13,13. Total values?', opts: ['5', '6', '7', '8'], ans: '8', hint: 'Count all values: 10,11,11,12,12,12,13,13 = 8.' },
      { q: 'For the dataset above (8 values), median positions are?', opts: ['3rd & 4th', '4th & 5th', '5th & 6th', '3rd & 5th'], ans: '4th & 5th', hint: 'Even n=8: positions 4 & 5. Values are 12 and 12.' },
      { q: 'Marks: [0-10: 5 students, 10-20: 8 students, 20-30: 7 students]. n=20, n/2=10. The median class is?', opts: ['0-10', '10-20', '20-30', 'Cannot find'], ans: '10-20', hint: 'Cumulative: 5, 13, 20. n/2=10 falls in 10-20.' },
      { q: 'What formula do we use for median of grouped data?', opts: ['M = L + (n/2 - cf)/f × h', 'M = (a+b)/2', 'M = ΣfX/Σf', 'M = max+min/2'], ans: 'M = L + (n/2 - cf)/f × h', hint: 'L=lower boundary, cf=cumulative freq before, f=freq, h=width.' },
      { q: 'Leaves counted: 3,4,4,5,5,5,6,6. Median is?', opts: ['4', '4.5', '5', '5.5'], ans: '5', hint: 'n=8, positions 4&5: both values are 5. (5+5)/2=5.' },
    ],
  },
  {
    id: 'c8',
    name: 'Master',
    icon: '🏆',
    color: '#ffc107',
    desc: 'Expert level',
    questions: [
      { q: 'If median of [a, 15, 20] is 15, what is a?', opts: ['a ≤ 15', 'a ≥ 15', 'a = 15', 'a < 10'], ans: 'a ≤ 15', hint: 'For 15 to be median (middle), a must be ≤ 15.' },
      { q: 'Range of [10,20,30,40,50] = 40. If we add 60, new median?', opts: ['35', '30', '40', '25'], ans: '35', hint: 'New sorted [10,20,30,40,50,60] → (30+40)/2=35.' },
      { q: 'The sum of deviations from the MEDIAN is NOT always zero. True or False?', opts: ['True', 'False', 'Only for even n', 'Only for odd n'], ans: 'True', hint: 'Median minimizes sum of ABSOLUTE deviations, not plain deviations.' },
      { q: 'Median of [p, p, p, q, q] where p < q is?', opts: ['p', 'q', '(p+q)/2', 'Cannot find'], ans: 'p', hint: 'Sorted [p,p,p,q,q] → middle (3rd) = p.' },
      { q: 'For symmetric distribution, median equals...?', opts: ['Mode only', 'Mean only', 'Both Mean and Mode', 'Neither'], ans: 'Both Mean and Mode', hint: 'In a perfect symmetric dist., Mean = Median = Mode.' },
      { q: 'Mike has 9 cards with values: 1,3,5,7,9,11,13,15,17. He removes the highest and lowest. New median?', opts: ['7', '9', '10', '8'], ans: '9', hint: 'Remove 1&17. Sorted: [3,5,7,9,11,13,15] → 4th=9.' },
      { q: 'What is the median of the first 10 natural numbers?', opts: ['5', '5.5', '6', '4.5'], ans: '5.5', hint: '[1..10]: (5+6)/2 = 11/2 = 5.5.' },
      { q: "Sarah's 7 quiz scores median is 68. If she scored 90 on quiz 8, what is new median?", opts: ['68', 'Between 68-90', '79', 'Cannot determine without all scores'], ans: 'Cannot determine without all scores', hint: 'We need to know all 7 scores to find the new median.' },
      { q: 'Median of [2n, 4n, 6n, 8n, 10n] for n > 0?', opts: ['4n', '6n', '5n', '8n'], ans: '6n', hint: 'Middle (3rd) of sorted list = 6n.' },
      { q: 'John says "Median is ALWAYS between mean and mode." Is he correct?', opts: ['Yes always', 'No never', 'Only for normal distributions', 'Sometimes, not always'], ans: 'Sometimes, not always', hint: 'The empirical relation holds approximately but not always exactly.' },
    ],
  },
];

// ══════════════════════════════════════════════════
//  PlayPhase Component
// ══════════════════════════════════════════════════
export default function PlayPhase({ onComplete }) {
  const [view, setView] = useState('map'); // 'map' | 'quiz' | 'cardResult'
  const [activeCard, setActiveCard] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [cardResults, setCardResults] = useState({});
  const [showXp, setShowXp] = useState(false);
  const [xpAmt, setXpAmt] = useState(0);
  const [cardScore, setCardScore] = useState(0);
  const xpRef = useRef(null);
  const { play } = useAudio();

  // Play practice intro when map view first shows
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => { if (!cancelled) play('practice_intro'); }, 400);
    return () => { clearTimeout(t); cancelled = true; };
  }, [play]);

  // Which cards are unlocked
  const isUnlocked = (idx) => {
    if (idx === 0) return true;
    return cardResults[CARD_DATA[idx - 1].id] !== undefined;
  };

  const startCard = useCallback((card) => {
    setActiveCard(card);
    setQIndex(0);
    setScore(0);
    setHearts(3);
    setStreak(0);
    setSelected(null);
    setAnswered(false);
    setCardScore(0);
    setView('quiz');
  }, []);

  const handleOption = useCallback((opt) => {
    if (answered) return;
    setSelected(opt);
    setAnswered(true);
    const correct = opt === activeCard.questions[qIndex].ans;
    if (correct) {
      play('feedback_correct');
      const earned = 10 + streak * 2;
      setScore(s => s + 1);
      setCardScore(s => s + 1);
      setXp(x => x + earned);
      setStreak(s => {
        const ns = s + 1;
        setMaxStreak(m => Math.max(m, ns));
        return ns;
      });
      setXpAmt(earned);
      setShowXp(true);
      setTimeout(() => setShowXp(false), 1500);
    } else {
      play('feedback_wrong');
      setHearts(h => h - 1);
      setStreak(0);
    }
    setTimeout(() => {
      setAnswered(false);
      setSelected(null);
      const nextIdx = qIndex + 1;
      if (nextIdx >= activeCard.questions.length || hearts <= 1 && !correct) {
        // End of card
        const finalScore = correct ? cardScore + 1 : cardScore;
        const stars = finalScore >= 9 ? 3 : finalScore >= 7 ? 2 : finalScore >= 5 ? 1 : 0;
        setCardResults(r => ({ ...r, [activeCard.id]: { score: finalScore, total: activeCard.questions.length, stars } }));
        setView('cardResult');
      } else {
        setQIndex(nextIdx);
      }
    }, 1000);
  }, [answered, activeCard, qIndex, streak, hearts, cardScore]);

  const handleCardDone = useCallback(() => {
    // Check if all cards done
    const allDone = CARD_DATA.every(c => cardResults[c.id] !== undefined);
    if (allDone) {
      const totalScore = Object.values(cardResults).reduce((a, r) => a + r.score, 0);
      const totalAns = Object.values(cardResults).reduce((a, r) => a + r.total, 0);
      onComplete({ score: totalScore, totalAnswered: totalAns, xp, maxStreak, worldResults: cardResults });
    } else {
      setView('map');
    }
  }, [cardResults, xp, maxStreak, onComplete]);

  const q = activeCard?.questions[qIndex];
  const progress = qIndex / (activeCard?.questions.length || 10);

  // ── MAP VIEW ────────────────────────────────────────────────────────────
  if (view === 'map') {
    const allDone = CARD_DATA.every(c => cardResults[c.id] !== undefined);
    return (
      <div className="play-phase">
        <div className="play-header">
          <h2 className="play-title">🎮 Practice Phase</h2>
          <div className="play-subtitle">Complete all 8 cards — 10 unique questions each!</div>
          <div className="play-xp-badge">⚡ {xp} XP earned</div>
        </div>

        <div className="card-grid">
          {CARD_DATA.map((card, i) => {
            const unlocked = isUnlocked(i);
            const result = cardResults[card.id];
            return (
              <div
                key={card.id}
                className={`play-card ${!unlocked ? 'locked' : ''} ${result ? 'completed' : ''}`}
                onClick={() => unlocked && startCard(card)}
                style={{ '--world-color': card.color, borderColor: result ? 'var(--green)' : undefined }}
                id={`card-${card.id}`}
              >
                {!unlocked && <div className="play-card-lock">🔒</div>}
                <div className="play-card-icon" style={{ fontSize: '2rem' }}>{card.icon}</div>
                <div className="play-card-name" style={{ color: card.color }}>{card.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{card.desc}</div>
                {result && (
                  <div className="play-card-stars">
                    {[1,2,3].map(s => (
                      <span key={s} style={{ opacity: s <= result.stars ? 1 : 0.2 }}>⭐</span>
                    ))}
                  </div>
                )}
                {result && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--green-light)' }}>
                    {result.score}/{result.total}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {allDone && (
          <button className="btn btn-green btn-lg" onClick={() => {
            const totalScore = Object.values(cardResults).reduce((a, r) => a + r.score, 0);
            const totalAns = Object.values(cardResults).reduce((a, r) => a + r.total, 0);
            onComplete({ score: totalScore, totalAnswered: totalAns, xp, maxStreak, worldResults: cardResults });
          }}>
            🏆 Complete Practice!
          </button>
        )}
      </div>
    );
  }

  // ── CARD RESULT VIEW ─────────────────────────────────────────────────────
  if (view === 'cardResult') {
    const result = cardResults[activeCard.id];
    return (
      <div className="play-phase" style={{ justifyContent: 'center' }}>
        <div className="world-complete-card">
          <div className="world-complete-icon">{activeCard.icon}</div>
          <div className="world-complete-title">{activeCard.name} Complete!</div>
          <div className="world-complete-score">{result?.score}/{activeCard.questions.length}</div>
          <div className="world-complete-stars">
            {[1,2,3].map(s => (
              <span key={s} className={`world-star ${s <= (result?.stars || 0) ? 'earned' : ''}`} style={{ animationDelay: `${s * 0.2}s` }}>⭐</span>
            ))}
          </div>
          <div style={{ color: 'var(--gold)', margin: '8px 0 16px', fontWeight: 600 }}>+{xpAmt || 10} XP</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: 20 }}>
            {result?.score >= 9 ? '🌟 Outstanding! You are a Median Master!' :
             result?.score >= 7 ? '💪 Great job! Keep it up!' :
             result?.score >= 5 ? '😊 Good effort! Try again to improve!' :
             '📚 Keep practicing — you will get it!'}
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleCardDone}>
            {CARD_DATA.every(c => cardResults[c.id] !== undefined) ? '🏆 Finish!' : '→ Back to Cards'}
          </button>
        </div>
      </div>
    );
  }

  // ── QUIZ VIEW ─────────────────────────────────────────────────────────────
  return (
    <div className="play-phase">
      {showXp && (
        <div className="xp-popup">+{xpAmt} XP {streak > 1 ? `🔥 x${streak}` : ''}</div>
      )}

      {/* HUD */}
      <div className="hud">
        <div className="hud-item" style={{ color: activeCard.color }}>
          {activeCard.icon} {activeCard.name}
        </div>
        <div className="hud-item">
          ⚡ {xp} XP
        </div>
        {streak > 1 && (
          <div className="hud-item" style={{ color: 'var(--coral)' }}>
            🔥 {streak}x
          </div>
        )}
        <div className="hearts">
          {[1,2,3].map(i => (
            <span key={i} style={{ opacity: i <= hearts ? 1 : 0.2 }}>❤️</span>
          ))}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: 760, marginBottom: 8 }}>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${progress * 100}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
          <span>Q{qIndex + 1} of {activeCard.questions.length}</span>
          <span>Score: {score}</span>
        </div>
      </div>

      {/* Question Card */}
      {q && (
        <div className="question-card">
          <div className="question-badge">📊 Median — {activeCard.name}</div>
          <div className="question-text">{q.q}</div>
          <div className="options-grid">
            {q.opts.map((opt, i) => {
              let cls = 'option-btn';
              if (answered) {
                if (opt === q.ans) cls += ' correct';
                else if (opt === selected) cls += ' wrong';
                else cls += ' disabled';
              }
              return (
                <button
                  key={i}
                  id={`opt-${i}`}
                  className={cls}
                  onClick={() => handleOption(opt)}
                  disabled={answered}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {answered && (
            <div className="hint-text" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', color: 'var(--gold-light)', fontStyle: 'italic', marginTop: 8, justifyContent: 'center' }}>
              💡 {q.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
