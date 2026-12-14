# TideLedger — 24 Species, 6 Waters, Tension-Reading Fight

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![make.fun rank](https://make.fun/badge/best-fishing-game-20261213-1200/xnightgarap-95jp/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![make.fun reward](https://make.fun/badge/best-fishing-game-20261213-1200/xnightgarap-95jp/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entry for the make.fun bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

A complete, original, offline fishing game in plain static files. No build step,
no network requests, keyboard + mouse.

## The game

You keep the tide ledger: **2500 coins in 7 days**, then fish on. Every cast
moves the clock 45 minutes through dawn, day, dusk and night, under 5 weathers.

- **6 waters** — Embermill Pond, Gullshade Harbor, Fernshade River, Moonlit
  Quarry, Saltmarsh Flats, Crownpeak Tarn — unlocked with coins, each with its
  own depth, silhouette and species pool.
- **24 species**, each with a depth zone, favourite baits, feeding hour and
  weather, rarity stars, size/weight ranges and a fight style (runner, diver,
  jumper, shaker, steady). Fish are drawn parametrically: pattern, fins and
  colours come from the species data.
- **Cast by zone**: hold to charge, release to cast. Shallow, mid and deep
  water hold different fish. Nibbles lie; when the real bite comes a gold ring
  shrinks — press inside it, centre for a PERFECT hook.
- **Tension-reading fight**: hold to reel, but read the fish. Reel in the green
  zone, ease off on the surge, give line on the long run, slack the jump,
  feather the head-shake, lean against the run with ←/→. Red snaps the line,
  slack shakes the hook free.
- **Ledger economy**: basket, sell at the shop, one market species pays double
  each day, 3 daily quests from a pool of 12, a species log of all 24, and a
  day-by-day ledger of what each day was worth.
- **Tackle**: 8 baits with stock, 6 rods trading cast power against tension
  control. Synthesised sound (splash, bite, reel, catch), M to mute, progress
  saved in localStorage.

## Controls

- Mouse aims, hold Space/click to charge, release to cast
- Space/click inside the gold ring to hook
- Hold Space/click to reel, ←/→ (or A/D) to lean
- Q/E swap bait · 1–6 travel waters · B shop · L log · M mute

## Run it

```sh
node serve.ts            # serves game/ on http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## Layout

- `game/index.html` — page shell and canvas
- `game/src/data.js` — waters, species, baits, rods, weathers, quests
- `game/src/engine.js` — rng, day cycle, cast/bite/fight, shop, quests, ledger
- `game/src/render-scene.js` — sky, water, silhouettes, angler, line, fish
- `game/src/render-hud.js` — ledger rail, tension bar, shop/log/caught panels
- `game/src/main.js` — input, loop, modes, save/load
- `game/src/shots-scenes.js` — deterministic screenshot scenes
- `game/src/audio.js` — WebAudio synth, no audio files
- `main.ts` — hand-in program (copies game/ + screenshots/, writes dossier)
- `vendor/makefun-game.ts` — kit library, unchanged
- `screenshots/` — 4 real renders of the game

MIT licensed.
