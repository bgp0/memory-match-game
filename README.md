# PairUp — Memory Match Game

A responsive memory matching game built with HTML, CSS and vanilla JavaScript — no frameworks, no build step, no external dependencies.

**▶ Live demo:** https://bgp0.github.io/memory-match-game/

![PairUp screenshot](screenshot.png)

## Overview

Flip two cards at a time and try to match every pair on the board. PairUp tracks your moves, time and score live, rewards fast finishes and sharp memory, and saves your best score per difficulty in the browser. Three difficulties and three card themes keep it fresh, and a one-time "peek" can rescue a stuck game — for a price.

## Features

- **Three difficulties** — Easy (6 pairs), Medium (8 pairs) and Hard (12 pairs), each with its own board layout.
- **Three card themes** — animals 🦁, food 🍓 and space 🚀.
- **3D card flips** with a shake animation on a miss, and matched pairs highlighted and locked face-up.
- **Live stats** — moves, pairs matched, elapsed timer (starts on your first flip), current score, and your saved best for the level.
- **Scoring that rewards memory** — 100 points per pair, plus a speed bonus (up to 300) and a memory bonus for finishing in fewer moves than twice the pair count.
- **One peek per game** — reveals the whole board for three seconds and costs 50 points.
- **Best scores persist** per difficulty via `localStorage`; nothing leaves the browser.
- **Keyboard accessible** — cards are real `<button>` elements with descriptive `aria-label`s, and the status line is announced with `aria-live`.
- **Fully responsive** — the board and stat cards reflow cleanly down to phone widths.

## How scoring works

```
score = pairs × 100
      + max(0, 300 − seconds × 2)        speed bonus
      + max(0, (pairs × 2 − moves) × 25) memory bonus
      − 50 if you peeked
```

A perfect Medium game (8 pairs in 8 moves, 30 seconds, no peek) scores
`800 + 240 + 200 = 1240`.

## Tech & design decisions

- **Vanilla everything.** One `index.html`, one stylesheet, one script. The game runs from any static host — or straight from the file system.
- **Logic separated from rendering.** Deck building (Fisher–Yates shuffle), scoring and time formatting are pure functions at the top of `js/main.js`; the DOM code below only renders state and forwards clicks. That keeps the rules readable and unit-testable.
- **State is a single object** (`deck`, `open`, `matchedIds`, `moves`, `seconds`, …) and every change re-renders from it, so the UI can never drift out of sync with the game.
- **Emoji card faces** instead of image assets: zero downloads, crisp at any size, and themes are just arrays of strings.
- **No accounts, no tracking.** Best scores live in `localStorage` under one key.

## Project structure

```
memory-match-game/
├── index.html        # page structure, controls, stats, board container
├── css/
│   └── style.css     # dark theme, card flip animation, responsive grid
├── js/
│   └── main.js       # game logic (deck, scoring) + DOM rendering
├── screenshot.png
└── LICENSE
```

## Getting started

Open the [live demo](https://bgp0.github.io/memory-match-game/), or run it locally:

```bash
git clone https://github.com/bgp0/memory-match-game.git
cd memory-match-game
# open index.html in a browser, or serve it:
python3 -m http.server 8000   # then visit http://localhost:8000
```

## How to play

1. Pick a difficulty and theme (changing either starts a fresh board).
2. Click a card to flip it; click a second to attempt a match. That is one move.
3. Matches stay face-up; misses flip back after a short pause — memorise them.
4. Clear the board to see your final score and whether it beat your best.

## Roadmap

- [ ] Daily challenge board (same shuffle for everyone, seeded by date)
- [ ] Two-player hot-seat mode with alternating turns
- [ ] Sound effects with a mute toggle
- [ ] Move-by-move replay after a win

## License

MIT — see [LICENSE](LICENSE).
