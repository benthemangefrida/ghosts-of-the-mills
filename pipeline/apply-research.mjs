#!/usr/bin/env node
/**
 * Apply step: copy supported values from content/research/<id>.json into
 * content/sites.json, add their source URLs, and null unsupported research fields.
 * Records with no ledger file are left alone. Safe to run repeatedly.
 */

import { writeFileSync } from 'node:fs';
import { RESEARCH_FIELDS, SITES_PATH, applyResearch, loadLedgers, loadLocations, loadSites } from './research-lib.mjs';

const before = loadSites();
const after = applyResearch(before, loadLedgers(), loadLocations());

let changed = 0;
for (const [i, site] of after.entries()) {
  const fields = [...RESEARCH_FIELDS, 'location', 'location_confidence'].filter(
    (f) => JSON.stringify(site[f]) !== JSON.stringify(before[i][f]),
  );
  const addedSources = site.sources.length - before[i].sources.length;
  if (fields.length || addedSources) {
    changed += 1;
    console.log(`${site.id}: ${[...fields, addedSources ? `+${addedSources} source(s)` : null].filter(Boolean).join(', ')}`);
  }
}

writeFileSync(SITES_PATH, `${JSON.stringify(after, null, 2)}\n`);
console.log(changed ? `Updated ${changed} record(s) in content/sites.json` : 'sites.json already matches the ledger');
