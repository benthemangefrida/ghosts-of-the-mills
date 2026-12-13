#!/usr/bin/env node
/**
 * Content check: the research ledger (content/research/) and sites.json must agree.
 * Run by `npm run validate`. Pass --require-all to fail on records with no ledger.
 * Pass --ledger-only to check the ledger files on their own, as if the apply step
 * had just run (useful while writing ledgers, before applying).
 */

import { applyResearch, checkResearch, loadLedgers, loadLocations, loadSites } from './research-lib.mjs';

const requireAll = process.argv.includes('--require-all');
const ledgerOnly = process.argv.includes('--ledger-only');
const ledgers = loadLedgers();
const locations = loadLocations();
const sites = ledgerOnly ? applyResearch(loadSites(), ledgers, locations) : loadSites();
const { errors, warnings, stats } = checkResearch(sites, ledgers, { requireAll, locations });

console.log(
  `Research ledger: ${stats.audited} of ${stats.records} records audited, ${stats.notAudited} not yet audited`,
);
console.log(
  `  fields: ${stats.supported} supported, ${stats.unresolved} unresolved, ${stats.conflicting} conflicting`,
);
console.log(`  journey placements: ${stats.placed} recorded in content/research/locations.json`);
if (warnings.length && !requireAll) {
  console.log(`  ${warnings.length} record(s) have no ledger file yet (warning until S3 review)`);
}

if (errors.length) {
  console.error(`Research check failed (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('OK — research ledger and sites.json agree');
