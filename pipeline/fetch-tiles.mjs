#!/usr/bin/env node
/**
 * Download the prebuilt 1879 XYZ tiles from the GitHub release and unpack
 * them into public/tiles/1879/. Use this when you don't have the source
 * GeoTIFF (cloud agents, fresh clones). `npm run tiles` remains the way to
 * rebuild them from the GeoTIFF.
 *
 * Uses curl and tar so it works behind HTTPS proxies without extra packages.
 *
 * Usage:
 *   npm run tiles:fetch            # skip if tiles already present
 *   npm run tiles:fetch -- --force # replace existing tiles
 *
 * Override the source with TILES_URL=<url to a .tgz of the 11..17 folders>.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TILES = join(ROOT, 'public', 'tiles', '1879');
const WORK = join(ROOT, 'pipeline', 'work');
const ARCHIVE = join(WORK, 'tiles-1879.tgz');
const DEFAULT_URL =
  'https://github.com/benthemangefrida/ghosts-of-the-mills/releases/download/tiles-1879-v1/tiles-1879.tgz';
const URL = process.env.TILES_URL || DEFAULT_URL;
/** gdal2tiles z11–17 over the sheet yields ~3.5k tiles; far fewer means a bad archive. */
const MIN_TILES = 3000;

function countPngs(dir) {
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) n += countPngs(p);
    else if (entry.endsWith('.png')) n += 1;
  }
  return n;
}

const force = process.argv.includes('--force');
const existing = countPngs(TILES);
if (existing >= MIN_TILES && !force) {
  console.log(`${existing} tiles already in public/tiles/1879; use --force to replace.`);
  process.exit(0);
}

mkdirSync(WORK, { recursive: true });
console.log(`Downloading ${URL}`);
try {
  execFileSync('curl', ['-fL', '--retry', '3', '-o', ARCHIVE, URL], { stdio: 'inherit' });
} catch {
  console.error(
    '\nDownload failed. Check that github.com and release-assets.githubusercontent.com are reachable,\n' +
      'or build tiles from the GeoTIFF with `npm run tiles` (see pipeline/raw/SOURCES.md).',
  );
  process.exit(1);
}

rmSync(TILES, { recursive: true, force: true });
mkdirSync(TILES, { recursive: true });
execFileSync('tar', ['-xzf', ARCHIVE, '-C', TILES], { stdio: 'inherit' });
rmSync(ARCHIVE, { force: true });

const n = countPngs(TILES);
if (n < MIN_TILES) {
  console.error(`Only ${n} tiles unpacked (expected ≥ ${MIN_TILES}); the archive looks wrong.`);
  process.exit(1);
}
console.log(`Done. ${n} PNG tiles in public/tiles/1879 (served at /tiles/1879/{z}/{x}/{y}.png).`);
