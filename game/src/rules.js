// Word Loom rules: the chain link, the thread letter, scoring and hints.
// A woven word must start with the last letter of the word before it and must
// carry the round's glowing thread letter. The thread changes every 3 words.
import { WORDS, WORD_SET } from "./words.js";

export const THREAD_LETTERS = ["A", "E", "R", "S", "T", "N", "L", "O", "I", "C"];
export const ROUND_TARGETS = [60, 90, 120];
export const ROUND_SECONDS = 120;
export const START_WORDS = ["STONE", "RIVER", "LIGHT"];

export function lastLetter(word) {
  return word[word.length - 1];
}

export function threadFor(roundIndex, wovenCount, seed) {
  const step = Math.floor(wovenCount / 3);
  return THREAD_LETTERS[(seed + roundIndex * 3 + step) % THREAD_LETTERS.length];
}

export function scoreWord(word, streak) {
  const len = word.length;
  let lengthPoints = 5;
  if (len === 5) lengthPoints = 8;
  else if (len === 6) lengthPoints = 12;
  else if (len === 7) lengthPoints = 17;
  else if (len >= 8) lengthPoints = 23;
  return { lengthPoints, streakPoints: Math.min(streak * 2, 10) };
}

export function threadBonus(word, thread) {
  const hits = [...word].filter((ch) => ch === thread).length;
  return hits >= 2 ? 4 : 0;
}

// Returns { ok, reason } — reason always says exactly what to fix.
export function checkWord(raw, needStart, thread, used) {
  const word = raw.trim().toUpperCase();
  if (!word) return { ok: false, reason: "Type a word first." };
  if (!/^[A-Z]+$/.test(word)) return { ok: false, reason: "Letters only, no spaces or symbols." };
  if (word.length < 3) return { ok: false, reason: "Too short — woven words need at least 3 letters." };
  if (word[0] !== needStart) return { ok: false, reason: `Chain break: your word must start with ${needStart}.` };
  if (!word.includes(thread)) return { ok: false, reason: `Missing thread: the word must carry the glowing letter ${thread}.` };
  if (used.has(word)) return { ok: false, reason: `${word} is already woven — no repeats.` };
  if (!WORD_SET.has(word)) return { ok: false, reason: `${word} is not in the loom's word basket.` };
  return { ok: true, word };
}

export function findHint(needStart, thread, used) {
  for (const w of WORDS) {
    const up = w.toUpperCase();
    if (up[0] === needStart && up.includes(thread) && !used.has(up)) return up;
  }
  return null;
}

export function countOptions(needStart, thread, used) {
  let n = 0;
  for (const w of WORDS) {
    const up = w.toUpperCase();
    if (up[0] === needStart && up.includes(thread) && !used.has(up)) n++;
  }
  return n;
}
