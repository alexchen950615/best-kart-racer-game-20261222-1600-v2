// Sunset Kart GP — entry dossier generator.
// Hand-authored for the make.fun "best kart racer game" bounty.
// Deterministic: same repo contents in -> byte-identical DOSSIER.md out.
// Run: node main.ts   (Node >= 22.18 strips types natively; bun main.ts also works)
import { readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root: string = dirname(fileURLToPath(import.meta.url));

interface FileFact { path: string; bytes: number; sha256: string; lines: number }
function fact(rel: string): FileFact {
  const buf: Buffer = readFileSync(join(root, rel));
  return {
    path: rel,
    bytes: buf.length,
    sha256: createHash("sha256").update(buf).digest("hex"),
    lines: buf.toString("utf8").split("\n").length,
  };
}

const game: FileFact = fact("game/index.html");
const html: string = readFileSync(join(root, "game/index.html"), "utf8");

// Feature evidence is derived from the shipped code itself, not asserted freehand.
const FEATURES: Array<[string, string]> = [
  ["Pseudo-3D segment-projection road renderer (OutRun tradition)", "renderSegment"],
  ["3 tracks: Sunset Bay / Alpine Pass / Neon Harbor, each own palette + layout", "TRACKS"],
  ["6 selectable karts with distinct speed / accel / grip stats", "KARTS"],
  ["7 AI rivals with rubber-banding, lane wobble and banana drops", "rubber-banding"],
  ["Items: mushroom boost, banana hazard, homing-lane shell, star power", "grantItem"],
  ["Drift with charge meter and two-tier release boost", "driftCharge"],
  ["Countdown lights, laps (1/3/5), live standings, minimap, speedometer", "drawMinimap"],
  ["Podium + full results screen with confetti", "drawFinish"],
  ["WebAudio synthesized engine, countdown beeps, jingles (M to mute)", "AudioSys"],
  ["Keyboard (arrows/WASD, Space, Shift, P, M, R) and touch buttons", "KEYMAP"],
  ["localStorage best total time and best lap per track", "sunsetkart-best-"],
  ["Parallax sky, sun/moon glow, ridges, roadside palms/pines/lamps/signs", "renderSky"],
  ["Code-drawn karts (no image assets), particles, speed lines, screen shake", "drawKart"],
  ["Deterministic screenshot presets via ?shot=menu|race|drift|finish", "applyShot"],
];

const shots: string[] = ["screenshots/01-menu.png", "screenshots/02-race.png",
  "screenshots/03-drift.png", "screenshots/04-finish.png"];
const shotRows: string[] = shots.map((s) => {
  const ok: boolean = existsSync(join(root, s));
  const bytes: number = ok ? statSync(join(root, s)).size : 0;
  return `| ${s} | ${ok ? "present" : "MISSING"} | ${bytes} |`;
});

const featureRows: string[] = FEATURES.map(([label, needle]) =>
  `| ${label} | ${html.includes(needle) ? "yes" : "NO"} | \`${needle}\` |`);

const dossier: string = [
  "# Sunset Kart GP — entry dossier",
  "",
  "A pseudo-3D kart racer in a single dependency-free HTML file: segment-projection",
  "road rendering, 8-kart field, items, drift boost, three tracks, synthesized audio.",
  "Entered in make.fun bounty `best-kart-racer-game-20261222-1600` ($100 USDC).",
  "Bounty page: https://make.fun/bounty/best-kart-racer-game-20261222-1600",
  "",
  "## How to play",
  "",
  "```sh",
  "node serve.ts        # then open http://localhost:8077/game/",
  "# or just open game/index.html in any modern browser — no build, no CDN, no assets",
  "```",
  "",
  "| Input | Action |",
  "|---|---|",
  "| ↑ / W | accelerate |",
  "| ↓ / S | brake |",
  "| ← → / A D | steer |",
  "| SPACE | use item |",
  "| SHIFT (while steering) | drift — release for boost |",
  "| P / ESC | pause |",
  "| R | restart race |",
  "| M | mute |",
  "| touch buttons | steer / gas / brake / drift / item on coarse pointers |",
  "",
  "Menu: ↑↓ pick a row, ←→ change kart / track / laps, ENTER to race.",
  "Grab the glowing ? boxes for items; your position decides the odds —",
  "leaders get bananas, the back of the pack gets stars. Finish on the podium.",
  "",
  "## Features (verified against shipped code)",
  "",
  "| Feature | In code | Evidence token |",
  "|---|---|---|",
  ...featureRows,
  "",
  "## Files",
  "",
  "| File | Bytes | Lines | SHA-256 |",
  "|---|---:|---:|---|",
  `| ${game.path} | ${game.bytes} | ${game.lines} | ${game.sha256} |`,
  `| main.ts | ${fact("main.ts").bytes} | ${fact("main.ts").lines} | ${fact("main.ts").sha256} |`,
  `| serve.ts | ${fact("serve.ts").bytes} | ${fact("serve.ts").lines} | ${fact("serve.ts").sha256} |`,
  `| README.md | ${fact("README.md").bytes} | ${fact("README.md").lines} | ${fact("README.md").sha256} |`,
  "",
  "## Screenshots",
  "",
  "| Shot | Status | Bytes |",
  "|---|---|---:|",
  ...shotRows,
  "",
  "Reproduce: `node serve.ts`, then open `game/?shot=menu`, `?shot=race`,",
  "`?shot=drift`, `?shot=finish` (deterministic seed, fixed race state).",
  "Automated check: `node tools/verify.mjs` drives headless Chromium through",
  "menu -> countdown -> driving -> item use -> finish and fails on console errors.",
  "",
  "## Design notes",
  "",
  "- Road: classic segment projection — each segment stores world y/curve, is",
  "  projected against a camera that follows the player's interpolated height,",
  "  and drawn far-to-near with a clip horizon so hills occlude correctly.",
  "- AI: per-rival skill + rubber-banding around the player's progress, curve",
  "  slowdown, sinusoidal lane choice, spin-outs from shells/bananas/stars.",
  "- Everything visual is code: gradient skies, parallax ridges, palms, pines,",
  "  neon lamps, item boxes and the karts themselves are vector-drawn on canvas.",
  "- Audio is synthesized with WebAudio (engine oscillator tracks speed).",
  "",
].join("\n");

writeFileSync(join(root, "DOSSIER.md"), dossier);
const digest: string = createHash("sha256").update(dossier).digest("hex");
console.log(`DOSSIER.md written: ${Buffer.byteLength(dossier)} bytes, sha256 ${digest}`);
