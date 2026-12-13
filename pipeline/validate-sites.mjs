#!/usr/bin/env node
/**
 * Validate content/sites.json against shipping rules from the end-state spec.
 * Fails the process on missing sources, photo credit/rights, story >90 words,
 * or location outside the 1879 map extent.
 *
 * Empty array is allowed during early stages (exit 0 with a note).
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITES_PATH = join(ROOT, 'content', 'sites.json');

/** Approx extent of the 1879 sheet (spec). */
const EXTENT = {
  minLon: -80.082,
  maxLon: -79.913,
  minLat: 40.385,
  maxLat: 40.523,
};

const FATES = new Set(['redeveloped', 'preserved', 'still_industrial', 'vacant']);
const TYPES = new Set(['blast_furnace', 'rolling_mill', 'steel_works']);
const CONFIDENCE = new Set(['exact', 'approximate', 'uncertain']);

function wordCount(text) {
  return String(text ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function main() {
  const raw = readFileSync(SITES_PATH, 'utf8');
  /** @type {unknown} */
  const data = JSON.parse(raw);

  if (!Array.isArray(data)) {
    console.error('sites.json must be a JSON array');
    process.exit(1);
  }

  if (data.length === 0) {
    console.log('sites.json is empty — nothing to validate yet');
    process.exit(0);
  }

  /** @type {string[]} */
  const errors = [];

  for (const [i, site] of data.entries()) {
    const label = site?.id ?? `index ${i}`;

    if (!site?.id || typeof site.id !== 'string') {
      errors.push(`${label}: missing id`);
    }
    if (!TYPES.has(site?.type)) {
      errors.push(`${label}: invalid type`);
    }
    if (!Array.isArray(site?.sources) || site.sources.length === 0) {
      errors.push(`${label}: sources required (does not ship empty)`);
    }
    if (!Array.isArray(site?.location) || site.location.length !== 2) {
      errors.push(`${label}: location must be [lon, lat]`);
    } else {
      const [lon, lat] = site.location;
      if (
        lon < EXTENT.minLon ||
        lon > EXTENT.maxLon ||
        lat < EXTENT.minLat ||
        lat > EXTENT.maxLat
      ) {
        // Epilogue sites may sit outside the sheet; flag only if not marked journey.epilogue later.
        errors.push(
          `${label}: location outside 1879 map extent (${lon}, ${lat})`,
        );
      }
    }
    if (site?.location_confidence && !CONFIDENCE.has(site.location_confidence)) {
      errors.push(`${label}: invalid location_confidence`);
    }
    if (site?.fate && !FATES.has(site.fate)) {
      errors.push(`${label}: invalid fate`);
    }
    if (site?.story != null && wordCount(site.story) > 90) {
      errors.push(`${label}: story exceeds 90 words (${wordCount(site.story)})`);
    }
    if (Array.isArray(site?.photos)) {
      for (const [j, photo] of site.photos.entries()) {
        if (!photo?.credit) errors.push(`${label} photo[${j}]: credit required`);
        if (!photo?.rights) errors.push(`${label} photo[${j}]: rights required`);
      }
    }
  }

  if (errors.length) {
    console.error(`Validation failed (${errors.length}):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log(`OK — ${data.length} site(s) passed validation`);
}

main();
