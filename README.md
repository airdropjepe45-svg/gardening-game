# Sunhaven Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/airdropjepe45-svg/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/airdropjepe45-svg/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete gardening game in plain static files — plant seeds in three raised
beds, carry the watering can from the well, watch eight crops grow through four
stages, and mind the season calendar: every crop has a favourite season in which
it grows faster and yields more. Soil moisture carries between days, rain soaks
the whole garden, and the harvest basket sells for coins that buy next season's
seeds. Played with keyboard and mouse in a desktop browser, fully offline.

Entered in the [best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun.

## How to play

- **WASD / arrow keys** — walk the garden.
- **1 / 2 / 3** or the tool buttons — pick the seed pouch, watering can, or harvest basket.
- **Click a plot** — use the tool on it: plant the selected seed, water the soil, or pick a ripe crop (gold ring).
- **Click a seed row** — select that seed; **Buy** adds a packet for coins.
- **E** by the well — refill the watering can.
- **End Day** (or Enter) — night falls: watered crops grow, soil dries, the calendar turns. Seven days a season, four seasons a year.

## Layout

- `game/` — the game itself: `index.html` plus ES modules under `game/src/`
  (`config`, `crops`, `garden`, `economy`, `player`, `render`, `input`, `shots`,
  `random`, `main`), each with one clear job. No libraries, no network requests.
- `screenshots/` — four staged scenes of the game's own code (`?shot=cover`,
  `planting`, `harvest`, `calendar`), the first by name the cover.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.
- `serve.ts` — a tiny local static server for playing the game during development.

Run it with `node serve.ts` and open http://localhost:8080.
