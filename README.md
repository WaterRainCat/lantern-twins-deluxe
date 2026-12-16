# Lantern Twins Deluxe

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/WaterRainCat/lantern-twins-deluxe/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/WaterRainCat/lantern-twins-deluxe/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Six scenes, two near-identical pictures each, a magnifier for the sneaky
ones, eight achievements to chase, and one very smug cat in every scene.

**Lantern Twins Deluxe** is a complete spot-the-difference game in plain
static files — no build step, no network, no libraries, no image assets.
Every scene is hand-drawn canvas art, rendered twice: once as the original
and once as its twin, with a shuffled set of differences switched on.
Click a difference in either picture and it is ringed with a check badge
on **both** panels, under a big counter of how many remain.

## The six scenes

1. **Harbor Dawn** ⚓ — a striped lighthouse, two boats, a buoy, a jumping
   fish and a dock cat holding the lantern.
2. **Cozy Bookshop** 📚 — an arched night window, three shelves of books, a
   lying clock, a reading cat and a kitten asleep on the rug.
3. **Snowy Camp** ❄️ — aurora ribbons, a lit cabin, an owl, a snowman with
   opinions and a cat riding a sled next to a gift.
4. **Aquarium Day** 🐠 — a cat-piloted submarine, a polite octopus, a
   turtle, jellyfish and a treasure chest that may or may not be full.
5. **Night Market** 🏮 — noodle steam, a lantern stall, a toy windmill,
   skewers on the grill, a festival drum and a cat balloon that may or
   may not have floated in. （夜市！）
6. **Rainy Rooftop** 🌧️ — rain over the city skyline, washing on the
   line, pigeons on a wire, a neon 雨夜 sign, puddles with a paper boat
   and a frog, and a cat under a very large umbrella. （雨夜天台！）

Each scene hides a pool of 14–18 candidate differences; every run shuffles
the pool and deals a fresh subset, so replays are never the same hunt.

## How to play

- **Difficulty:** Classic (7 differences), **Deluxe (9, the default)** or
  Master (11), switchable in the HUD.
- **Mouse:** click a difference in either picture. Press and hold on a
  picture to raise the magnifier without guessing.
- **Magnifier:** the 🔎 Zoom button, `Z`, holding `Shift`, or
  press-and-hold shows a circular 1.9× lens that follows your pointer
  over **both** pictures; click through it to guess, `Z` puts it away.
  Keyboard players move the lens with the ring.
- **Keyboard:** arrow keys / WASD move the lantern ring on the twin,
  `Enter` guesses, `H` spends a hint, `Z` toggles the magnifier,
  `R` restarts, `M` mutes.
- **Scoring:** +100 per find plus streak bonuses for consecutive finds;
  wrong clicks cost 25, hints cost 40. A pulsing hint ring points at one
  remaining difference. Finish fast for a time bonus and up to ★★★ per
  scene; a progress strip tracks the six-scene tour and your total score.
- **Streak meter:** the HUD shows your combo as 🔥 ×N with five pips and
  exactly what the next find pays, so you can feel a hot streak building —
  and a wrong click resets it to zero.
- **Achievements:** 8 to unlock — 🐾 First Find, 🔥 On Fire (5 in a row),
  🔎 Sharp Eyes (find one through the magnifier), ✨ Flawless, ⚡ Swift
  Paws (under 60 seconds), 🏮 Master Hunter, 🌧️ Rain Walker and 🏆 Grand
  Tour (clear all six scenes). Unlocks pop a toast in the corner; the
  🏅 Achievements button opens the full panel, locked ones included.
- **Saved bests:** your best stars and best score for every scene, plus
  your achievements, are kept in `localStorage` on this device and shown
  in the HUD (🏆 Best ★/18), on the progress strip and on the start card
  — come back tomorrow and your stars are still there. Saves from the
  five-scene version load unchanged. No account, no network; if storage
  is unavailable the game simply plays without a save.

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
- `game/src/scenes.js` — the six hand-drawn scenes and their difference pools
- `game/src/main.js` — game state, input, markers, hints, magnifier,
  streak meter, scoring, stars, achievements and the localStorage save
- `game/src/audio.js` — WebAudio chimes (no audio files)
- `vendor/makefun-game.ts` — make.fun dossier library, copied unchanged
- `screenshots/` — real renders of the game: rainy-rooftop cover with an
  achievement toast, night market, aquarium magnifier, snowy hint

MIT licensed. Original art, names and sounds throughout.
