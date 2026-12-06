// The Lantern Keeper of Marrowick — the entry program. It copies game/
// and screenshots/ from this repository to the output directory and writes
// /output/dossier.json there, using buildDossier from the kit's vendored
// library. Node 22, standard library only. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output directory itself is never removed: in the grader it is a
// mount point, and removing it fails the run. Only the three things this
// program owns inside it are cleared before each run.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Clear only what this program writes, never the output directory itself.
mkdirSync(outputDir, { recursive: true });
for (const owned of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(outputDir, owned), { recursive: true, force: true });
}
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Lantern Keeper entry written to ${outputDir}`);
