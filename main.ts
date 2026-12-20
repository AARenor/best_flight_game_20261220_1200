// Publish HALCYON RUN's static game and deterministic dossier with Node's standard library.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const sourceRoot = dirname(fileURLToPath(import.meta.url));
const destinationRoot = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const publicationLimits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

rmSync(destinationRoot, { recursive: true, force: true });
mkdirSync(destinationRoot, { recursive: true });
cpSync(join(sourceRoot, 'game'), join(destinationRoot, 'game'), { recursive: true });
mkdirSync(join(destinationRoot, 'screenshots'), { recursive: true });
cpSync(join(sourceRoot, 'screenshots'), join(destinationRoot, 'screenshots'), { recursive: true });
writeFileSync(join(destinationRoot, 'dossier.json'), buildDossier(destinationRoot, publicationLimits));
