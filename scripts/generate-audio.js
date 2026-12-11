// Audio Generation Script for Median G8 Module
// Run: node scripts/generate-audio.js
// Requires: npm install node-fetch (or Node 18+ built-in fetch)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const API_KEY   = 
const MODEL     = 'eleven_multilingual_v2';
const OUT_DIR   = path.join(__dirname, '..', 'public', 'audio');

// All narration texts — keyed by filename (without .mp3)
const CLIPS = {

  // ── WELCOME / INTRO ──────────────────────────────────────
  'intro_welcome': `Welcome to the Median Module! I'm Alice, your guide for today. We're going to discover Median — the middle value in statistics. This is Grade 8 Statistics, and by the end you'll be a Median expert. Let's begin your journey!`,

  // ── WONDER PHASE ─────────────────────────────────────────
  'wonder_question': `John's class measured everyone's height: 142, 158, 149, 165, 153, 148, 161 centimetres. The teacher asked — What is the MIDDLE height? Sarah said, Just average them! But Mike said, Wait — maybe we need the MIDDLE number, not the average! Who is right? Can a single number really represent the middle of all the data? Let's become statistics detectives and find out!`,

  // ── STORY PHASE — 5 slides ───────────────────────────────
  'story_slide1': `One morning, John's math teacher wrote 7 numbers on the board: 3, 7, 5, 9, 11, 7, 2. She asked, Find the middle number! John stared at them, confused. But they're all jumbled up! he said. That's when she smiled and said — First, you must put them in ORDER, John. That's the first secret of the Median! The first step to find the Median is to arrange data in ascending order.`,

  'story_slide2': `Sarah scored 12, 15, 10, 18, and 14 points in 5 basketball games. She wanted to find her typical score. First she arranged them: 10, 12, 14, 15, 18. Then she counted — 5 numbers total. The middle one? The 3rd number — which is 14! My median score is 14! she cheered. The crowd went wild! For an ODD number of values, the Median equals the middle value after sorting.`,

  'story_slide3': `In science class, Mike recorded 5 temperatures: 25 degrees, 20 degrees, 23 degrees, 21 degrees, 22 degrees. His lab partner said, Just pick any number! But Mike shook his head. He sorted them carefully: 20, 21, 22, 23, 25. The median is 22! he announced. It's the number right in the CENTER — equal numbers on both sides! After sorting, the median sits in the center — same count on left and right!`,

  'story_slide4': `John, Sarah and Mike faced a tricky dataset: 4, 11, 7, 15, 9, 13. That's 6 numbers — even! Sorted: 4, 7, 9, 11, 13, 15. With an even count, there's no single middle! Take the two middle numbers — 9 and 11, Mike said. Then average them: 9 plus 11, divided by 2 equals 10. The chalkboard glowed golden. The median was 10! For an EVEN count, Median equals the average of the two middle numbers.`,

  'story_slide5': `The next day, John, Sarah and Mike saw median everywhere! House prices in real estate ads, salary reports in newspapers, test scores in class — all using median! The median is resistant to extreme values, Sarah said. If one house costs 10 crores, the median home price won't be pulled sky-high the way the mean would! Median is preferred over Mean when data has extreme values, also called outliers!`,

  // ── SIMULATE PHASE — station intros ──────────────────────
  'simulate_intro': `Welcome to the Simulate Phase! You have 5 interactive stations, each with 3 rounds of increasing difficulty. Work through each one to master Median step by step. Let's go!`,

  // ── FEEDBACK ─────────────────────────────────────────────
  'feedback_correct': `Very good!`,
  'feedback_wrong': `Incorrect! Try again.`,
  'feedback_correct_alt': `Excellent! That's right!`,
  'feedback_wrong_alt': `Not quite. Think again!`,

  // ── PRACTICE PHASE ───────────────────────────────────────
  'practice_intro': `Practice Phase! Choose a card and test your Median skills. Answer correctly to earn stars and XP. Good luck!`,

  // ── REFLECT PHASE ────────────────────────────────────────
  'reflect_intro': `Reflect Phase! Teach the robot mascot everything you learned about Median. Answer the questions and show what you know!`,

  'reflect_q1': `Question 1. What is the first step to find the median?`,
  'reflect_q2': `Question 2. For an EVEN number of values, the median is?`,
  'reflect_q3': `Question 3. Why is Median preferred over Mean when data has outliers?`,
  'reflect_q4': `Question 4. What is the median of the dataset: 5, 2, 8, 1, 9?`,

  'reflect_complete_great':  `Outstanding! You are a Median Master! Congratulations on completing the module!`,
  'reflect_complete_good':   `Great effort! Keep practising and you will become a Median expert!`,
  'reflect_complete_ok':     `Good start! Try the module again to improve your score. You can do it!`,
};

async function generate(key, text) {
  const outFile = path.join(OUT_DIR, `${key}.mp3`);
  if (fs.existsSync(outFile)) {
    console.log(`  [SKIP] ${key}.mp3 already exists`);
    return;
  }

  console.log(`  [GEN]  ${key} ...`);

  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      model_id: MODEL,
      voice_settings: {
        stability: 0.55,
        similarity_boost: 0.80,
        style: 0.20,
        use_speaker_boost: true,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error(`  [ERR]  ${key}: ${res.status} — ${err}`);
    return;
  }

  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outFile, buf);
  console.log(`  [OK]   ${key}.mp3  (${(buf.length / 1024).toFixed(1)} KB)`);

  // Rate limit: wait 500ms between calls
  await new Promise(r => setTimeout(r, 500));
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    console.log(`Created ${OUT_DIR}`);
  }

  console.log(`\nGenerating ${Object.keys(CLIPS).length} audio clips via ElevenLabs...\n`);

  for (const [key, text] of Object.entries(CLIPS)) {
    await generate(key, text);
  }

  console.log('\nDone! All clips saved to public/audio/');
}

main().catch(console.error);
