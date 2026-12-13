// Ashen Archive — entry program for the make.fun roguelike deckbuilder bounty.
//
// The playable game lives in game/ as plain static files (index.html, one
// stylesheet, ES modules under src/, no libraries, no network requests).
// This program hands the entry in: it copies game/ and screenshots/ into
// the output directory and asks the vendored make.fun library to write
// dossier.json, the summary the judge reads beside the screenshots.
//
// The run itself: a branching map of eight flooded rows (battles, elites,
// rests, a ferryman's shop, strange events, the Index Warden on top),
// turn-based combat against telegraphed enemy intents, a draft after
// every victory, relics and potions, and a deck that grows — or is
// deliberately kept lean — across the climb. Four screenshots show a
// mid-run fight, the route map, an elite reward draft, and the boss.
// The README's make.fun badges use the /badge/<slug>.svg form, verified
// live (HTTP 200) for this bounty on 13 Dec 2026; the bare /<slug>.svg
// form 404s here, so the badge shape is checked per bounty, never assumed.
//
// Play it locally with any static server, e.g.
//   python3 -m http.server --directory game 8000
// then open http://localhost:8000. Outside the grader, point
// MAKEFUN_OUTPUT_DIR at a scratch folder to rehearse the hand-in:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copied trees keep the repository's read-only modes, so a previous run's
// output cannot be deleted until every entry is made writable again.
function makeWritable(path: string): void {
  chmodSync(path, 0o755);
  for (const name of safeList(path)) makeWritable(join(path, name));
}
function safeList(path: string): string[] {
  try {
    return readdirSync(path);
  } catch {
    return [];
  }
}

// Empty the output directory entry by entry. The directory itself is a
// mount point in the grader and must never be removed or renamed —
// deleting it fails with EACCES and the whole run is rejected.
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) {
  const target = join(out, name);
  makeWritable(target);
  rmSync(target, { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps the scorer enforces: at most four screenshots of 256 KiB each, a
// game tree under 993 entries / 48 MiB, paths under 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}
