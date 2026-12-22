# Sunset Kart GP — entry dossier

A pseudo-3D kart racer in a single dependency-free HTML file: segment-projection
road rendering, 8-kart field, items, drift boost, three tracks, synthesized audio.
Entered in make.fun bounty `best-kart-racer-game-20261222-1600` ($100 USDC).
Bounty page: https://make.fun/bounty/best-kart-racer-game-20261222-1600

## How to play

```sh
node serve.ts        # then open http://localhost:8077/game/
# or just open game/index.html in any modern browser — no build, no CDN, no assets
```

| Input | Action |
|---|---|
| ↑ / W | accelerate |
| ↓ / S | brake |
| ← → / A D | steer |
| SPACE | use item |
| SHIFT (while steering) | drift — release for boost |
| P / ESC | pause |
| R | restart race |
| M | mute |
| touch buttons | steer / gas / brake / drift / item on coarse pointers |

Menu: ↑↓ pick a row, ←→ change kart / track / laps, ENTER to race.
Grab the glowing ? boxes for items; your position decides the odds —
leaders get bananas, the back of the pack gets stars. Finish on the podium.

## Features (verified against shipped code)

| Feature | In code | Evidence token |
|---|---|---|
| Pseudo-3D segment-projection road renderer (OutRun tradition) | yes | `renderSegment` |
| 3 tracks: Sunset Bay / Alpine Pass / Neon Harbor, each own palette + layout | yes | `TRACKS` |
| 6 selectable karts with distinct speed / accel / grip stats | yes | `KARTS` |
| 7 AI rivals with rubber-banding, lane wobble and banana drops | yes | `rubber-banding` |
| Items: mushroom boost, banana hazard, homing-lane shell, star power | yes | `grantItem` |
| Drift with charge meter and two-tier release boost | yes | `driftCharge` |
| Countdown lights, laps (1/3/5), live standings, minimap, speedometer | yes | `drawMinimap` |
| Podium + full results screen with confetti | yes | `drawFinish` |
| WebAudio synthesized engine, countdown beeps, jingles (M to mute) | yes | `AudioSys` |
| Keyboard (arrows/WASD, Space, Shift, P, M, R) and touch buttons | yes | `KEYMAP` |
| localStorage best total time and best lap per track | yes | `sunsetkart-best-` |
| Parallax sky, sun/moon glow, ridges, roadside palms/pines/lamps/signs | yes | `renderSky` |
| Code-drawn karts (no image assets), particles, speed lines, screen shake | yes | `drawKart` |
| Deterministic screenshot presets via ?shot=menu|race|drift|finish | yes | `applyShot` |

## Files

| File | Bytes | Lines | SHA-256 |
|---|---:|---:|---|
| game/index.html | 46920 | 854 | 3b17797f734cf9f1944b39285aa11dbe75d320b6959cae4f95c3f665a5908f1c |
| main.ts | 5978 | 128 | 606f09812e3e8e699bf129ba0b7cce80e532e11bb364fc28ce664c937a6c3b5b |
| serve.ts | 1298 | 28 | 8e1b73652cb17fff309151a9ba2c58f3a0ec048ff6e3afd5165021bb046f58e7 |
| README.md | 2655 | 44 | c54775679d00554b08a2efe7d7bac753743b984d63364ed869187d467824c633 |

## Screenshots

| Shot | Status | Bytes |
|---|---|---:|
| screenshots/01-menu.png | present | 221441 |
| screenshots/02-race.png | present | 265348 |
| screenshots/03-drift.png | present | 298133 |
| screenshots/04-finish.png | present | 255770 |

Reproduce: `node serve.ts`, then open `game/?shot=menu`, `?shot=race`,
`?shot=drift`, `?shot=finish` (deterministic seed, fixed race state).
Automated check: `node tools/verify.mjs` drives headless Chromium through
menu -> countdown -> driving -> item use -> finish and fails on console errors.

## Design notes

- Road: classic segment projection — each segment stores world y/curve, is
  projected against a camera that follows the player's interpolated height,
  and drawn far-to-near with a clip horizon so hills occlude correctly.
- AI: per-rival skill + rubber-banding around the player's progress, curve
  slowdown, sinusoidal lane choice, spin-outs from shells/bananas/stars.
- Everything visual is code: gradient skies, parallax ridges, palms, pines,
  neon lamps, item boxes and the karts themselves are vector-drawn on canvas.
- Audio is synthesized with WebAudio (engine oscillator tracks speed).
