// Hands in Blackout Express (Node 22, standard library only). It copies game/ (the static game,
// index.html and its modules, no build step and no network request) and screenshots/ (the cover
// first by name) into the output directory, then writes dossier.json with the kit's buildDossier.
// The output directory is /output in the grader, or MAKEFUN_OUTPUT_DIR when run by hand:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Two runs write the same bytes: the copies are plain file copies and the dossier is built from
// their contents alone.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's caps, as the kit's starter passes them: only the text cap changes any byte. */
const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy one directory of the repository into the output, replacing any earlier copy. */
function copyIntoOutput(name: string): void {
  const from = join(repo, name);
  const to = join(output, name);
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

/** A short list of what went out, for the person running it by hand. */
function describeOutput(): string {
  const shots = readdirSync(join(output, 'screenshots')).filter((name) => !name.startsWith('.')).sort();
  const dossierBytes = statSync(join(output, 'dossier.json')).size;
  return `wrote ${output}: game/, ${shots.length} screenshots (${shots.join(', ')}), dossier.json ${dossierBytes} bytes`;
}

mkdirSync(output, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, DOSSIER_CAPS));
  console.log(describeOutput());
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`main.ts: buildDossier refused the entry: ${error.message}`);
  process.exitCode = 1;
}
