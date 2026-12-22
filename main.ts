// Sunset Kart GP — entry program for the make.fun kart racer bounty
// (best-kart-racer-game-20261222-1600).
//
// The game itself is the static site under game/: open game/index.html in a
// desktop browser and it plays offline, no build step, no network requests.
// This program hands the entry in: it copies game/ and screenshots/ next to
// this file into the output directory (/output in the grader, or
// MAKEFUN_OUTPUT_DIR locally) and writes dossier.json there using the kit's
// vendored buildDossier library, so the judge reads the same summary the
// gate rebuilds.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Local play:   node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const GAME_TITLE = 'Sunset Kart GP';
const COMPETITION = 'best-kart-racer-game-20261222-1600';

const here = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

console.log(`${GAME_TITLE}: packaging entry for ${COMPETITION}`);
console.log(`${GAME_TITLE}: copying game/ and screenshots/ to ${outputDir}`);

mkdirSync(outputDir, { recursive: true });
cpSync(join(here, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's caps for this competition: dossier text budget, at most four
// screenshots of at most 256 KiB each, and the game tree size limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`${GAME_TITLE}: dossier.json written (${Buffer.byteLength(dossier)} bytes)`);
  console.log(`${GAME_TITLE}: entry packaged successfully`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`${GAME_TITLE}: dossier refused the entry: ${err.message}`);
    console.error('Fix the named file, then run again locally before submitting.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
