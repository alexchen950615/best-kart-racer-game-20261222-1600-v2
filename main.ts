// Sunset Kart GP — entry dossier generator.
// Hand-authored for the make.fun "best kart racer game" bounty.
// Hands the entry in with the kit buildDossier library (dossier.json in the output dir).
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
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

// ---- hand-in: copy game/ + screenshots/ to the output dir, write dossier.json ----
import { cpSync, mkdirSync } from "node:fs";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
console.log(`Sunset Kart GP: game/index.html ${game.bytes} bytes, sha256 ${game.sha256.slice(0, 12)}`);
console.log(featureRows.join("\n"));
console.log(shotRows.join("\n"));
mkdirSync(outputDir, { recursive: true });
cpSync(join(root, "game"), join(outputDir, "game"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
}
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossierJson: string = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, "dossier.json"), dossierJson);
  console.log(`Sunset Kart GP: dossier.json written (${Buffer.byteLength(dossierJson)} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Sunset Kart GP: dossier refused the entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
