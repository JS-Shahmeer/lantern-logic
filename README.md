# Lantern Logic

An ad-funded logic puzzle for Android and iOS, built with Expo (React Native) and TypeScript.

Place one lantern in every row, every column and every coloured garden. Lanterns can't touch, not even diagonally. The hook: the board starts dark, and every lantern lights up the cells it rules out, so the rules are visible at a glance.

## Getting started

```bash
npm install
npm start          # Expo dev server (scan the QR code with Expo Go; every library used runs in Expo Go)
npm test           # unit tests for the core modules and level packs
npm run typecheck  # app + Node code
npm run generate   # rebuild src/data/levels.json and daily.json
python3 tools/sounds/make_sounds.py  # rebuild the sound effects
npx tsx tools/icons/make_app_icons.ts # rebuild the app icon and splash (needs rsvg-convert)
```

Generator options: `npm run generate -- --count 1000 --daily 365 --seed 2026`. The same seed always produces the same levels.

## Project layout

```
src/
  core/                pure TypeScript, no React: runs in the app, Node and the playable ad
    types.ts           Board, Mark, Level
    random.ts          seeded random numbers
    rules/             module 1: board model, rule checks, win check
    lighting/          module 2: lit cells, shadow cells, short circuits
    solver/            module 3: solution counting, hints, difficulty rating
  data/                module 5: level packs + loader, Daily Lantern by date
  state/               module 6: game logic (pure), Zustand store, saved progress
  ui/board/            module 7: Skia board, touch handling
  ui/effects/          module 8: beam sweep, short circuit, glow-up
  ui/components/       buttons, screen frame, night city skyline
  screens/             game screen shared by the level and daily routes
  app/                 module 9: Expo Router screens (home, levels, play/[level], daily, city, settings)
  feedback/            module 10: sounds and haptics for game events
  tutorial/            the two guided tutorial levels and their step scripts
tools/
  generator/           module 4: level generator (logic + CLI)
  prototype/           the browser prototype of the game, for reference
  sounds/              synthesizes the sound effects into assets/sounds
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
| 6 | State (Zustand + expo-sqlite kv-store) | Done |
| 7 | Board UI (Skia) | Done |
| 8 | Effects | Done: beam sweep, short circuit, glow-up ripple, fireflies |
| 9 | Screens (Expo Router) | Done: home, levels, play, daily, night city, settings |
| 10 | Sound and haptics | Done: synthesized sounds, expo-audio, expo-haptics, mute settings |
| + | Guided tutorial | Done: 2 scripted levels with spotlight, blinking highlight and pointer |
| 11 | Ads (AdMob) | To do |
| 12 | Remove-ads purchase | To do |
| 13 | Analytics (Firebase) | To do |
| 14 | Playable ad | After launch |

See the design doc for the full plan.

## Credits

- Icons: [Ionicons](https://ionic.io/ionicons) (MIT) and [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0), via `@expo/vector-icons`.
- Lantern artwork: original vector drawing in `src/ui/lanternSvg.ts`. The app icon and splash are generated from it by `tools/icons/make_app_icons.ts`.
- Fonts: [Fredoka](https://fonts.google.com/specimen/Fredoka) and [M PLUS Rounded 1c](https://fonts.google.com/specimen/M+PLUS+Rounded+1c), SIL Open Font Licence.
- Sound effects: original, synthesized by `tools/sounds/make_sounds.py`.
