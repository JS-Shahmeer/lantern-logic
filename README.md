# Lantern Logic

An ad-funded logic puzzle for Android and iOS, built with Expo (React Native) and TypeScript.

Place one lantern in every row, every column and every coloured garden. Lanterns can't touch, not even diagonally. The hook: the board starts dark, and every lantern lights up the cells it rules out, so the rules are visible at a glance.

## Getting started

```bash
npm install
npm start          # Expo dev server (scan the QR code with Expo Go)
npm test           # unit tests for the core modules and level packs
npm run typecheck  # app + Node code
npm run generate   # rebuild src/data/levels.json and daily.json
```

Generator options: `npm run generate -- --count 1000 --daily 365 --seed 2026`. The same seed always produces the same levels.

## Project layout

```
App.tsx                temporary screen (replaced by the real board in modules 7-9)
src/
  core/                pure TypeScript, no React: runs in the app, Node and the playable ad
    types.ts           Board, Mark, Level
    random.ts          seeded random numbers
    rules/             module 1: board model, rule checks, win check
    lighting/          module 2: lit cells, shadow cells, short circuits
    solver/            module 3: solution counting, hints, difficulty rating
  data/                module 5: level packs + loader, Daily Lantern by date
tools/
  generator/           module 4: level generator (logic + CLI)
  prototype/           the browser prototype of the game, for reference
__tests__/             node:test unit tests
```

## Module status

| # | Module | Status |
| --- | --- | --- |
| 1 | Rules | Done |
| 2 | Lighting | Done |
| 3 | Solver | Done |
| 4 | Generator | Done: 1,000 levels + 365 daily puzzles, all unique and solvable without guessing |
| 5 | Level data | Done |
| 6 | State (Zustand + MMKV) | Next |
| 7 | Board UI (Skia) | Next |
| 8 | Effects | Next |
| 9 | Screens (Expo Router) | To do |
| 10 | Sound and haptics | To do |
| 11 | Ads (AdMob) | To do |
| 12 | Remove-ads purchase | To do |
| 13 | Analytics (Firebase) | To do |
| 14 | Playable ad | After launch |

See the design doc for the full plan.
