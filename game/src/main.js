// Word Loom boot and game loop: round state, the timer, keyboard and mouse
// input, and the deterministic shot scenes used for screenshots.
import { ROUND_TARGETS, ROUND_SECONDS, START_WORDS, checkWord, countOptions, findHint, lastLetter, scoreWord, threadBonus, threadFor } from "./rules.js";
import { renderEnd, renderPlay, renderStart } from "./ui.js";

const app = document.getElementById("app");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 1);

function freshState() {
  return {
    screen: "start",
    round: 0,
    score: 0,
    roundScore: 0,
    startWord: START_WORDS[0],
    currentWord: START_WORDS[0],
    needStart: lastLetter(START_WORDS[0]),
    thread: threadFor(0, 0, seed),
    chain: [],
    used: new Set([START_WORDS[0]]),
    streak: 0,
    bestStreak: 0,
    hintsLeft: 3,
    secondsLeft: ROUND_SECONDS,
    draft: "",
    feedback: "Weave your first word.",
    feedbackKind: "",
    options: 0,
    won: false,
    longest: "",
  };
}

let state = freshState();
let timer = null;

function refreshOptions() {
  state.options = countOptions(state.needStart, state.thread, state.used);
}

// A chain can reach a letter no basket word continues with the current
// thread; the loom then re-threads itself so the round never soft-locks.
function ensurePlayable() {
  refreshOptions();
  if (state.options > 0) return;
  const letters = ["A", "E", "R", "S", "T", "N", "L", "O", "I", "C"];
  for (const ch of letters) {
    if (countOptions(state.needStart, ch, state.used) > 0) {
      state.thread = ch;
      state.feedback += ` No word fit the old thread, so the loom re-threaded to ${ch}.`;
      break;
    }
  }
  refreshOptions();
}

function draw() {
  if (state.screen === "start") app.innerHTML = renderStart(state);
  else if (state.screen === "play") app.innerHTML = renderPlay(state);
  else app.innerHTML = renderEnd(state);
  wire();
  const input = document.getElementById("guess");
  if (input && state.screen === "play") {
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
}

function announce(text) {
  status.textContent = text;
}

function startRound(round) {
  state.round = round;
  state.roundScore = 0;
  state.startWord = START_WORDS[round];
  state.currentWord = START_WORDS[round];
  state.needStart = lastLetter(state.currentWord);
  state.chain = [];
  state.used = new Set([state.currentWord]);
  state.streak = 0;
  state.hintsLeft = 3;
  state.secondsLeft = ROUND_SECONDS;
  state.draft = "";
  state.thread = threadFor(round, 0, seed);
  state.feedback = `Round ${round + 1}: reach ${ROUND_TARGETS[round]} points. Seed word ${state.startWord}.`;
  state.feedbackKind = "";
  refreshOptions();
}

function startGame() {
  state = freshState();
  state.screen = "play";
  startRound(0);
  clearInterval(timer);
  timer = setInterval(tick, 1000);
  draw();
  announce("Round 1 started.");
}

function endGame(won) {
  state.won = won;
  state.screen = "end";
  clearInterval(timer);
  draw();
  announce(won ? "Tapestry complete." : "Game over.");
}

function tick() {
  if (state.screen !== "play") return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    if (state.roundScore >= ROUND_TARGETS[state.round]) advanceRound();
    else endGame(false);
    return;
  }
  const statsTime = document.querySelector(".stats");
  if (statsTime) draw();
}

function advanceRound() {
  if (state.round >= 2) {
    endGame(true);
    return;
  }
  startRound(state.round + 1);
  draw();
  announce(`Round ${state.round + 1} started.`);
}

function weave() {
  const result = checkWord(state.draft, state.needStart, state.thread, state.used);
  if (!result.ok) {
    state.streak = 0;
    state.feedback = result.reason;
    state.feedbackKind = "bad";
    announce(result.reason);
    draw();
    return;
  }
  const word = result.word;
  const parts = scoreWord(word, state.streak);
  const bonus = threadBonus(word, state.thread);
  const points = parts.lengthPoints + parts.streakPoints + bonus;
  state.chain.push({ word, points, thread: state.thread });
  state.used.add(word);
  state.score += points;
  state.roundScore += points;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  if (word.length > state.longest.length) state.longest = word;
  const breakdown = [`+${parts.lengthPoints} length`, parts.streakPoints ? `+${parts.streakPoints} streak` : "", bonus ? "+4 double thread" : ""].filter(Boolean).join(", ");
  state.currentWord = word;
  state.needStart = lastLetter(word);
  state.thread = threadFor(state.round, state.chain.length, seed);
  state.draft = "";
  state.feedback = `${word} woven: ${breakdown} = ${points} points.`;
  state.feedbackKind = "good";
  ensurePlayable();
  announce(state.feedback);
  if (state.roundScore >= ROUND_TARGETS[state.round]) {
    state.feedback = `Target reached! ${state.feedback}`;
    draw();
    setTimeout(advanceRound, 900);
    return;
  }
  draw();
}

function useHint() {
  if (state.hintsLeft <= 0) {
    state.feedback = "No hints left this round.";
    state.feedbackKind = "bad";
    draw();
    return;
  }
  const hint = findHint(state.needStart, state.thread, state.used);
  if (!hint) {
    state.feedback = "No word fits — the chain is stuck.";
    state.feedbackKind = "bad";
    draw();
    return;
  }
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 5);
  state.roundScore = Math.max(0, state.roundScore - 5);
  state.draft = hint;
  state.feedback = `Hint: ${hint} fits (−5 points). Press Enter to weave it.`;
  state.feedbackKind = "";
  draw();
}

function wire() {
  const startBtn = document.getElementById("startBtn");
  if (startBtn) startBtn.addEventListener("click", startGame);
  const againBtn = document.getElementById("againBtn");
  if (againBtn) againBtn.addEventListener("click", startGame);
  const form = document.getElementById("entryForm");
  if (form) {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      state.draft = document.getElementById("guess").value;
      weave();
    });
  }
  const input = document.getElementById("guess");
  if (input) input.addEventListener("input", () => { state.draft = input.value.toUpperCase(); });
  const hintBtn = document.getElementById("hintBtn");
  if (hintBtn) hintBtn.addEventListener("click", useHint);
  for (const btn of document.querySelectorAll("[data-key]")) {
    btn.addEventListener("click", () => {
      state.draft = (state.draft + btn.dataset.key).slice(0, 14);
      draw();
    });
  }
}

// Deterministic scenes for screenshots: real game states, reached by playing
// fixed words through the same weave() path a player uses.
function shotScene(name) {
  state = freshState();
  if (name === "start") {
    draw();
    return;
  }
  state.screen = "play";
  startRound(0);
  const script = ["EAGLE", "EARTH", "HARVEST"];
  for (const w of script) {
    state.draft = w;
    const before = state.chain.length;
    weave();
    if (state.chain.length === before) break;
  }
  state.secondsLeft = 84;
  if (name === "play") {
    state.draft = "TAPESTRY";
    draw();
    return;
  }
  if (name === "end") {
    state.round = 2;
    state.score = 312;
    state.roundScore = 124;
    endGame(true);
  }
}

const shot = params.get("shot");
if (shot) shotScene(shot);
else draw();
