// EMBERLIGHT hand-in (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a
// browser loads offline. This program copies game/ and screenshots/
// to the output directory and writes dossier.json with the vendored
// make.fun library, so the judge reads exactly what ships.
// Files are copied fresh (read then write) so the output never
// inherits read-only mounted modes, and every output is left
// readable (0644 files, 0755 folders) for the grader's collector.
// The chmods are best-effort only: in the grader's sandbox the
// output directory may not be owned by the user running this
// program, and chmod then throws EPERM. A failed chmod must never
// stop the hand-in, so every chmod goes through tryChmod below.
// Run locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Best-effort chmod: the sandbox's /output may belong to another
// user, where chmod throws EPERM. Readable modes are a courtesy
// for the collector, never a reason to fail the run.
function tryChmod(path: string, mode: number): void {
  try {
    chmodSync(path, mode);
  } catch {
    // Not our file to chmod; the bytes are already written.
  }
}

function copyTreeFresh(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  tryChmod(dst, 0o755);
  for (const name of readdirSync(src).sort()) {
    const from = join(src, name);
    const to = join(dst, name);
    if (statSync(from).isDirectory()) {
      copyTreeFresh(from, to);
    } else {
      writeFileSync(to, readFileSync(from));
      tryChmod(to, 0o644);
    }
  }
}

mkdirSync(out, { recursive: true });
tryChmod(out, 0o755);
copyTreeFresh(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyTreeFresh(join(here, 'screenshots'), join(out, 'screenshots'));
} else {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  tryChmod(join(out, 'screenshots'), 0o755);
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, buildDossier(out, caps));
tryChmod(dossierPath, 0o644);
console.log(`EMBERLIGHT hand-in written to ${out}`);
