// Turkey Trot — entry program for make.fun turkey-run-game-01.
// Node 22, standard library only. It hands the game in: copies the static
// game/ folder and the screenshots/ folder into the output directory, then
// writes dossier.json with the vendored make.fun game library. The library
// file must stay exactly as the kit shipped it; the scorer rebuilds the
// dossier with its own copy and compares the two byte for byte.
//
// Local check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyFolder(name) {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) return 0;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  return readdirSync(from).length;
}

mkdirSync(outputDir, { recursive: true });
const gameEntries = copyFolder('game');
const shotEntries = copyFolder('screenshots');

// The scorer's own caps (reference/gate.json): text_max_bytes is the only
// one that shapes bytes; the others refuse an entry the scorer would refuse
// anyway (more than 4 screenshots or one over 256 KiB; game/ past 993 files
// or 48 MiB — game/ shares /output's 1000-entry cap with screenshots/ and
// dossier.json, so the numbers below leave room).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Turkey Trot handed in: game/ ${gameEntries} entries, screenshots/ ${shotEntries} entries, dossier ${dossier.length} bytes.`);
