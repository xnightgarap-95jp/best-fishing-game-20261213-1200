// TideLedger hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output directory and
// writes dossier.json with the vendored make.fun library, then prints the entry
// identity so a local run shows exactly what was handed in.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ENTRY = {
  title: 'TideLedger — 24 Species, 6 Waters, Tension-Reading Fight',
  systems: [
    '6 waters with unlocks, depth zones and their own silhouettes',
    '24 species, each with zone, bait, hour and weather preferences',
    'cast charge picks shallow / mid / deep; nibbles lie, gold ring hooks',
    'tension fight: reel in the green, ease the surge, slack the jump, lean the run',
    '8 baits, 6 rods, market species pays double, 3 daily quests',
    'basket, day ledger, species log 24, 2500 coins in 7 days',
  ],
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countFiles(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countFiles(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const game = countFiles(join(out, 'game'));
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  console.log(ENTRY.title);
  for (const system of ENTRY.systems) console.log(' - ' + system);
  console.log('game/: ' + game.files + ' files, ' + game.bytes + ' bytes');
  console.log('screenshots/: ' + shots.join(', '));
  console.log('dossier.json: ' + Buffer.byteLength(dossier) + ' bytes written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: dossier refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
