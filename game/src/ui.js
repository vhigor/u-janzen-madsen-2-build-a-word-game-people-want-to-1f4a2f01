// Word Loom screens: start (with the how-to panel), the loom in play, and
// the finished tapestry. Pure rendering from game state; input lives in main.js.
import { ROUND_TARGETS, ROUND_SECONDS } from "./rules.js";

export function highlightThread(word, thread) {
  return [...word].map((ch) => (ch === thread ? `<span class="hl">${ch}</span>` : ch)).join("");
}

function header(state) {
  const round = Math.min(state.round + 1, 3);
  return `
  <div class="top">
    <div>
      <h1>WORD <span class="loom">LOOM</span></h1>
      <p class="tagline">Weave a chain of words — every word must carry the glowing thread.</p>
    </div>
    <div class="badges">
      <span class="badge">Round ${round} / 3</span>
      <span class="badge">Score ${state.score}</span>
      <span class="badge">Target ${ROUND_TARGETS[state.round]}</span>
    </div>
  </div>`;
}

export function renderStart(state) {
  return `
  ${header(state)}
  <div class="panel twist">
    <h2>The twist: the thread letter</h2>
    <p>Every word you weave must <b>carry the glowing thread letter</b> shown on the loom.
    The thread changes every 3 words, so a chain that worked a moment ago must bend to a new letter.
    Words with the thread twice earn a bonus.</p>
  </div>
  <div class="grid">
    <div class="panel">
      <h2>How to play</h2>
      <ul>
        <li><b>Chain rule:</b> your word must start with the <b>last letter</b> of the word before it.</li>
        <li><b>Thread rule:</b> your word must contain the glowing thread letter.</li>
        <li><b>No repeats:</b> a woven word cannot be woven again.</li>
        <li><b>Scoring:</b> longer words pay more; unbroken streaks add points; a double thread adds +4.</li>
        <li><b>Rounds:</b> reach 60, then 90, then 120 points before each ${ROUND_SECONDS}-second timer ends.</li>
      </ul>
    </div>
    <div class="panel">
      <h2>Controls</h2>
      <ul>
        <li>Type a word and press <b>Enter</b> (or tap <b>Weave</b>).</li>
        <li>Click the letter keys to build a word with the mouse.</li>
        <li><b>Backspace</b> deletes, <b>Hint</b> shows one valid word for −5 points.</li>
      </ul>
      <p class="small">Example: STONE → <b>E</b>AGLE (thread E) → <b>E</b>ARTH → <b>H</b>ARVEST…</p>
      <button class="big" id="startBtn">Start weaving</button>
    </div>
  </div>`;
}

function chainRows(state) {
  const rows = [`<div class="row seed"><span>${highlightThread(state.startWord, state.thread)}</span><span class="pts">seed word</span></div>`];
  for (const item of state.chain) {
    rows.push(`<div class="row"><span>${highlightThread(item.word, item.thread)}</span><span class="pts">+${item.points}</span></div>`);
  }
  return rows.join("");
}

function letterKeys(state) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return [...letters].map((ch) => {
    const cls = ch === state.thread ? "threadkey" : ch === state.needStart ? "startkey" : "";
    return `<button type="button" class="${cls}" data-key="${ch}">${ch}</button>`;
  }).join("");
}

export function renderPlay(state) {
  const pct = Math.min(100, Math.round((state.roundScore / ROUND_TARGETS[state.round]) * 100));
  const timePct = Math.max(0, Math.round((state.secondsLeft / ROUND_SECONDS) * 100));
  return `
  ${header(state)}
  <div class="grid">
    <div class="panel">
      <div class="badges">
        <span class="badge start">Start with ${state.needStart}</span>
        <span class="badge thread">Thread ${state.thread}</span>
        <span class="badge">Streak ${state.streak}</span>
        <span class="badge">Hints ${state.hintsLeft}</span>
      </div>
      <p class="current">${highlightThread(state.currentWord, state.thread)}</p>
      <p class="need">Next word starts with <b>${state.needStart}</b> and must carry thread <b class="t">${state.thread}</b> · ${state.options} words fit</p>
      <form class="entry" id="entryForm">
        <input id="guess" autocomplete="off" maxlength="14" placeholder="TYPE A WORD" value="${state.draft}">
        <button type="submit">Weave</button>
        <button type="button" class="ghost" id="hintBtn">Hint −5</button>
      </form>
      <p class="feedback ${state.feedbackKind}" id="feedback">${state.feedback}</p>
      <div class="keys">${letterKeys(state)}</div>
      <div class="stats">
        <span>Round score <b>${state.roundScore}</b> / ${ROUND_TARGETS[state.round]}</span>
        <span>Time <b>${state.secondsLeft}s</b></span>
      </div>
      <div class="meter"><div style="width:${pct}%"></div></div>
      <div class="meter timerbar"><div style="width:${timePct}%"></div></div>
    </div>
    <div class="panel">
      <h2>Your tapestry</h2>
      <div class="chain">${chainRows(state)}</div>
      <p class="small">Thread letter glows in every woven word. The thread changes every 3 words.</p>
    </div>
  </div>`;
}

export function renderEnd(state) {
  const won = state.won;
  const title = won ? "Tapestry complete!" : "The loom rests…";
  const line = won
    ? `You wove all three rounds and finished with ${state.score} points.`
    : `Round ${state.round + 1} fell short of its ${ROUND_TARGETS[state.round]}-point target. Final score: ${state.score}.`;
  return `
  ${header(state)}
  <div class="panel">
    <p class="endtitle">${title}</p>
    <p>${line}</p>
    <p>Words woven: <b>${state.chain.length}</b> · Best streak: <b>${state.bestStreak}</b> · Longest word: <b>${state.longest || "—"}</b></p>
    <button class="big" id="againBtn">Weave again</button>
  </div>
  <div class="panel">
    <h2>Finished tapestry</h2>
    <div class="chain">${chainRows(state)}</div>
  </div>`;
}
