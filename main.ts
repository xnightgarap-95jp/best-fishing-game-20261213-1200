// main.ts — hands Dawnlight Pier in: copies game/ and screenshots/ from
// this repository to the output directory and writes dossier.json with
// the kit's buildDossier. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output.

import { cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The entry in one breath, printed after the hand-in so a run log shows
// what was actually shipped.
const ENTRY_FEATURES = [
  'three spots (Reed Shallows, Sunken Wreck, Deep Channel) with their own fish',
  'an hour per cast: dawn, midday, dusk and night change what feeds',
  'bite reading: fake nibbles punish mashing, the deep pull is the strike',
  'tension reeling: hold to gain line, ease off during a run or snap',
  'pier shop: rods reach further, bait bites sooner, line forgives more',
  'day log pricing every catch in the keep-net',
] as const;

function copyTree(from: string, to: string): number {
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  let files = 0;
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else files += 1;
    }
  };
  walk(to);
  return files;
}

mkdirSync(outputDir, { recursive: true });
const gameFiles = copyTree(join(repoDir, 'game'), join(outputDir, 'game'));
const shotFiles = copyTree(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`Dawnlight Pier handed in: ${gameFiles} game files, ${shotFiles} screenshots, dossier ${dossier.length} bytes.`);
for (const feature of ENTRY_FEATURES) console.log(`  - ${feature}`);
