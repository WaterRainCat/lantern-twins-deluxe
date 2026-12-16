# Lantern Twins Deluxe

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/WaterRainCat/lantern-twins-deluxe/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/WaterRainCat/lantern-twins-deluxe/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Four scenes, two near-identical pictures each, and one very smug cat in
every single one of them.

**Lantern Twins Deluxe** is a complete spot-the-difference game in plain
static files — no build step, no network, no libraries, no image assets.
Every scene is hand-drawn canvas art, rendered twice: once as the original
and once as its twin, with a shuffled set of differences switched on.
Click a difference in either picture and it is ringed with a check badge
on **both** panels, under a big counter of how many remain.

## The four scenes

1. **Harbor Dawn** ⚓ — a striped lighthouse, two boats, a buoy, a jumping
   fish and a dock cat holding the lantern.
2. **Cozy Bookshop** 📚 — an arched night window, three shelves of books, a
   lying clock, a reading cat and a kitten asleep on the rug.
3. **Snowy Camp** ❄️ — aurora ribbons, a lit cabin, an owl, a snowman with
   opinions and a cat riding a sled next to a gift.
4. **Aquarium Day** 🐠 — a cat-piloted submarine, a polite octopus, a
   turtle, jellyfish and a treasure chest that may or may not be full.

Each scene hides a pool of 14–17 candidate differences; every run shuffles
the pool and deals a fresh subset, so replays are never the same hunt.

## How to play

- **Difficulty:** Classic (7 differences), **Deluxe (9, the default)** or
  Master (11), switchable in the HUD.
- **Mouse:** click a difference in either picture.
- **Keyboard:** arrow keys / WASD move the lantern ring on the twin,
  `Enter` guesses, `H` spends a hint, `R` restarts, `M` mutes.
- **Scoring:** +100 per find plus streak bonuses for consecutive finds;
  wrong clicks cost 25, hints cost 40. A pulsing hint ring points at one
  remaining difference. Finish fast for a time bonus and up to ★★★ per
  scene; a progress strip tracks the four-scene tour and your total score.

## How to run

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. The hand-in
program is `main.ts` (Node 22): it copies `game/` and `screenshots/` to
`/output` and writes `dossier.json` with the vendored make.fun library.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page, HUD, progress strip and styles (responsive:
  panels stack on narrow screens)
- `game/src/scenes.js` — the four hand-drawn scenes and their difference pools
- `game/src/main.js` — game state, input, markers, hints, scoring, stars
- `game/src/audio.js` — WebAudio chimes (no audio files)
- `vendor/makefun-game.ts` — make.fun dossier library, copied unchanged
- `screenshots/` — real renders of the game: harbor cover, bookshop play,
  snowy hint, aquarium victory

MIT licensed. Original art, names and sounds throughout.
