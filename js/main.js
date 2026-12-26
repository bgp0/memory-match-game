"use strict";

/* PairUp — memory match game.
   Pure game logic (deck building, scoring) is kept separate from the DOM
   rendering below so the rules stay easy to read and test. */

const THEMES = {
  animals: ["🦁","🐼","🦊","🐸","🦉","🐙","🦋","🐢","🦄","🐳","🦩","🐝"],
  food:    ["🍓","🍕","🍩","🥑","🍇","🧀","🍦","🌮","🍉","🥐","🍒","🍔"],
  space:   ["🚀","🪐","🌙","⭐","☄️","👽","🛸","🌍","🔭","🌠","🛰️","🌌"],
};
const LEVELS = { easy: 6, medium: 8, hard: 12 };
const PEEK_COST = 50;
const BEST_KEY = "pairup-best-v1";

function buildDeck(theme, pairs, rng = Math.random) {
  const faces = THEMES[theme].slice(0, pairs);
  const deck = faces.flatMap((face, id) => [{ id, face }, { id, face }]);
  for (let i = deck.length - 1; i > 0; i--) {           // Fisher–Yates shuffle
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function scoreFor({ pairs, moves, seconds, peeked }) {
  const base = pairs * 100;
  const speedBonus = Math.max(0, 300 - seconds * 2);
  const memoryBonus = Math.max(0, (pairs * 2 - moves) * 25);
  return Math.max(0, base + speedBonus + memoryBonus - (peeked ? PEEK_COST : 0));
}

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

/* ---------------- DOM game ---------------- */
const $ = (id) => document.getElementById(id);
const boardEl = $("board"), statusEl = $("status");

let state = null;
let timerId = null;

function loadBest() {
  try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; }
  catch { return {}; }
}
function saveBest(level, score) {
  const best = loadBest();
  if (!best[level] || score > best[level]) {
    best[level] = score;
    try { localStorage.setItem(BEST_KEY, JSON.stringify(best)); } catch {}
    return true;
  }
  return false;
}

function newGame() {
  const level = $("difficulty").value;
  const theme = $("theme").value;
  const pairs = LEVELS[level];
  clearInterval(timerId); timerId = null;
  state = {
    level, theme, pairs,
    deck: buildDeck(theme, pairs),
    open: [], matchedIds: new Set(),
    moves: 0, seconds: 0, started: false, locked: false, peeked: false, done: false,
  };
  $("peek").disabled = false;
  $("win").hidden = true;
  statusEl.textContent = "Pick a card to start. The timer begins on your first flip.";
  render();
}

function currentScore() {
  return state.matchedIds.size === state.pairs
    ? scoreFor({ pairs: state.pairs, moves: state.moves, seconds: state.seconds, peeked: state.peeked })
    : state.matchedIds.size * 100 - (state.peeked ? PEEK_COST : 0);
}

function render() {
  boardEl.className = `board ${state.level}`;
  boardEl.innerHTML = "";
  state.deck.forEach((card, index) => {
    const isOpen = state.open.includes(index) || state.matchedIds.has(card.id) || state.peeking;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card" + (isOpen ? " flipped" : "") + (state.matchedIds.has(card.id) ? " matched" : "");
    btn.setAttribute("aria-label", isOpen ? `Card showing ${card.face}` : "Face-down card");
    btn.disabled = state.matchedIds.has(card.id);
    btn.innerHTML = `<span class="inner"><span class="face back">?</span><span class="face front">${card.face}</span></span>`;
    btn.addEventListener("click", () => flip(index));
    boardEl.appendChild(btn);
  });
  $("moves").textContent = state.moves;
  $("matched").textContent = `${state.matchedIds.size} / ${state.pairs}`;
  $("timer").textContent = formatTime(state.seconds);
  $("score").textContent = Math.max(0, currentScore());
  const best = loadBest()[state.level];
  $("best").textContent = best ? best : "—";
}

function startTimer() {
  if (timerId) return;
  timerId = setInterval(() => { state.seconds++; $("timer").textContent = formatTime(state.seconds); }, 1000);
}

function flip(index) {
  if (state.locked || state.done || state.peeking) return;
  if (state.open.includes(index)) return;
  if (!state.started) { state.started = true; startTimer(); }
  state.open.push(index);
  render();
  if (state.open.length < 2) return;

  state.moves++;
  const [a, b] = state.open;
  if (state.deck[a].id === state.deck[b].id) {
    state.matchedIds.add(state.deck[a].id);
    state.open = [];
    statusEl.textContent = state.matchedIds.size === state.pairs
      ? "Last pair — that's the board!" : "Match! Keep going.";
    render();
    if (state.matchedIds.size === state.pairs) finish();
  } else {
    state.locked = true;
    statusEl.textContent = "Not a match — memorise those two.";
    boardEl.children[a].classList.add("shake");
    boardEl.children[b].classList.add("shake");
    setTimeout(() => { state.open = []; state.locked = false; render(); }, 850);
    render();
  }
}

function peek() {
  if (state.peeked || state.done || state.locked) return;
  state.peeked = true;
  state.peeking = true;
  $("peek").disabled = true;
  statusEl.textContent = `Peeking costs ${PEEK_COST} points — memorise fast!`;
  render();
  setTimeout(() => { state.peeking = false; render(); }, 3000);
}

function finish() {
  state.done = true;
  clearInterval(timerId); timerId = null;
  const score = currentScore();
  const isBest = saveBest(state.level, score);
  $("winText").textContent =
    `You matched ${state.pairs} pairs in ${state.moves} moves and ${formatTime(state.seconds)} ` +
    `for ${score} points${state.peeked ? " (peek included)" : ""}.` +
    (isBest ? " That's a new best for this level! 🏆" : "");
  $("win").hidden = false;
  render();
}

$("newGame").addEventListener("click", newGame);
$("playAgain").addEventListener("click", newGame);
$("peek").addEventListener("click", peek);
$("difficulty").addEventListener("change", newGame);
$("theme").addEventListener("change", newGame);
newGame();
