# Dawnlight Pier

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/xnightgarap-95jp/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/xnightgarap-95jp/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A small fishing day on one pier, built for the
[make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).
It plays offline in a desktop browser from static files — no network, no build step.

![Cover: a Reed Pike arcs out of the water at dusk, catch card and day log up](screenshots/1-cover.jpg)

## How a day goes

- **Pick a spot** — `1` Reed Shallows, `2` Sunken Wreck, `3` Deep Channel.
  Each band of water holds different fish, and the cheap hazel rod
  physically cannot reach the channel.
- **Cast** — hold `SPACE` (or press) to charge, release to throw.
  Every cast costs an hour: dawn, midday, dusk and night change the
  light *and* which species feed. Moon Trout want first/last light;
  the Lantern Catfish only stirs after dark.
- **Read the bite** — small bobber dips are nibbles. Strike at one and
  the fish leaves. Wait for the deep pull, the bursting ring and the
  `!`, then press to hook.
- **Play the fish** — hold to reel, ease off when it runs. Line tension
  has a safe band set by your line: bully it and it snaps, go slack and
  the hook shakes free.
- **Sell and upgrade** — the day log prices every fish in the keep-net.
  `B` opens the pier shop: longer rods reach further with a steadier
  power needle, better bait bites sooner and tempts rarer fish,
  stronger line widens the safe tension band. `S` sells the catch.

Six original species — Sun Perch, Glass Minnow, Copper Carp, Reed Pike,
Moon Trout, Lantern Catfish — each drawn to look like itself, cruising
their home water where you can see them before you cast.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server.
Hand-in (copies `game/` + `screenshots/` out and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

| File | Job |
|---|---|
| `game/src/lake-data.js` | Spots, hours, species, shop gear — pure data |
| `game/src/fishing-state.js` | Cast / bite / reel rules, catch log, shop logic |
| `game/src/fish-art.js` | One painter per species body plan |
| `game/src/scene-art.js` | Sky, cutaway water, pier, angler, line and bobber |
| `game/src/hud-panels.js` | Top bar, day log, catch card, meters, shop |
| `game/src/sound-synth.js` | Synthesized WebAudio cues, no audio files |
| `game/src/shot-scenes.js` | Deterministic staged states for screenshots |
| `game/src/main.js` | Boot, frame loop, keyboard/mouse wiring |
| `main.ts` | Hand-in: copies the game out, writes `dossier.json` |

MIT licensed — see `LICENSE`.
