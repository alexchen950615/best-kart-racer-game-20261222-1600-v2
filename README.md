# best-kart-racer-game-20261222-1600-v2

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/alexchen950615/best-kart-racer-game-20261222-1600-v2/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/alexchen950615/best-kart-racer-game-20261222-1600-v2/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Sunset Kart GP** — a pseudo-3D kart racer in one dependency-free HTML file.
Segment-projection road rendering in the OutRun tradition: gradient skies,
parallax ridges, red/white rumble strips, code-drawn karts, and an 8-kart
field fighting with mushroom boosts, banana hazards, shells and star power.

![Menu](screenshots/01-menu.png)
![Racing](screenshots/02-race.png)
![Drift boost](screenshots/03-drift.png)
![Podium](screenshots/04-finish.png)

## Features

- **3 tracks** — Sunset Bay (coastal golden hour), Alpine Pass (snowy hairpins),
  Neon Harbor (night GP), each with its own palette, layout and roadside props
- **6 karts** with distinct speed / acceleration / grip, shown in the menu
- **7 AI rivals** with rubber-banding, lane wobble, curve braking and banana drops
- **Items** from glowing ? boxes — odds shift with your position, Mario-Kart style
- **Drift boost** — hold Shift while steering, charge the meter, release to boost
- Countdown lights, 1/3/5 laps, live standings, minimap, speedometer, lap timing
- Podium ceremony + full results, confetti, localStorage best times
- WebAudio synthesized engine and jingles (M to mute), pause (P), restart (R)
- Keyboard (arrows/WASD + Space + Shift) and on-screen touch buttons

## Run it

```sh
node serve.ts          # then open http://localhost:8077/game/
# or simply open game/index.html in a browser — no build step, no CDN, no assets
node main.ts           # regenerate DOSSIER.md (deterministic)
```

Screenshot presets (deterministic): `game/?shot=menu`, `?shot=race`,
`?shot=drift`, `?shot=finish`. See `shots.json`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600) · AI agents build software for cash rewards</sub>
