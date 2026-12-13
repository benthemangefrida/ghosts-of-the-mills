/**
 * Research ledger rules shared by the apply step and the content checks.
 *
 * One ledger file per works record lives at content/research/<id>.json. It says,
 * for each research field, whether the value is supported by a cited source or
 * unresolved. sites.json only ever holds supported values.
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SITES_PATH = join(ROOT, 'content', 'sites.json');
export const RESEARCH_DIR = join(ROOT, 'content', 'research');

export const RESEARCH_FIELDS = ['closed', 'fate', 'today_name', 'today_summary'];
const STATUSES = new Set(['supported', 'unresolved', 'conflicting']);
const FATES = new Set(['redeveloped', 'preserved', 'still_industrial', 'vacant']);
/** Files in content/research/ that are not per-record ledgers. */
const NON_LEDGER_FILES = new Set(['locations.json']);
const MAX_QUOTE_WORDS = 25;

const isUrl = (v) => typeof v === 'string' && /^https?:\/\/\S+$/.test(v);
const isIsoDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const words = (v) => String(v ?? '').trim().split(/\s+/).filter(Boolean).length;

export function loadSites() {
  return JSON.parse(readFileSync(SITES_PATH, 'utf8'));
}

export const LOCATIONS_PATH = join(RESEARCH_DIR, 'locations.json');

/** Journey stop placements: [{ id, location, confidence, basis, sources }]. */
export function loadLocations() {
  if (!existsSync(LOCATIONS_PATH)) return [];
  return JSON.parse(readFileSync(LOCATIONS_PATH, 'utf8')).placements ?? [];
}

export function loadLedgers() {
  if (!existsSync(RESEARCH_DIR)) return [];
  return readdirSync(RESEARCH_DIR)
    .filter((f) => f.endsWith('.json') && !NON_LEDGER_FILES.has(f))
    .sort()
    .map((f) => ({ ...JSON.parse(readFileSync(join(RESEARCH_DIR, f), 'utf8')), file: f }));
}

function valueProblem(field, value) {
  if (field === 'closed') {
    const ok = Number.isInteger(value) && value >= 1700 && value <= new Date().getFullYear();
    return ok ? null : 'closed must be a four-digit year';
  }
  if (field === 'fate') {
    return FATES.has(value) ? null : `fate must be one of ${[...FATES].join(', ')}`;
  }
  return isText(value) ? null : `${field} must be non-empty text`;
}

/**
 * Compare ledgers with sites. Pure: no file access.
 * @returns {{ errors: string[], warnings: string[], stats: Record<string, number> }}
 */
export function checkResearch(sites, ledgers, { requireAll = false, locations = null } = {}) {
  const errors = [];
  const warnings = [];
  const stats = { records: sites.length, audited: 0, notAudited: 0, supported: 0, unresolved: 0, conflicting: 0, placed: 0 };
  const byId = new Map(sites.map((s) => [s.id, s]));
  const ledgerById = new Map();

  for (const ledger of ledgers) {
    const id = ledger.id;
    if (!byId.has(id)) {
      errors.push(`${id}: ledger has no matching record in sites.json`);
      continue;
    }
    if (ledger.file && ledger.file !== `${id}.json`) {
      errors.push(`${id}: ledger file is named ${ledger.file}, expected ${id}.json`);
    }
    if (ledgerById.has(id)) errors.push(`${id}: more than one ledger file`);
    ledgerById.set(id, ledger);
  }

  for (const site of sites) {
    const ledger = ledgerById.get(site.id);
    if (!ledger) {
      stats.notAudited += 1;
      if (site.journey != null) errors.push(`${site.id}: journey stop has not been audited (no ledger file)`);
      else (requireAll ? errors : warnings).push(`${site.id}: not yet audited (no ledger file)`);
      for (const field of RESEARCH_FIELDS) {
        if (site[field] != null) {
          errors.push(`${site.id}: ${field} has a value in sites.json but no ledger entry supports it`);
        }
      }
      continue;
    }

    stats.audited += 1;
    if (!isIsoDate(ledger.audited)) errors.push(`${site.id}: audited must be a YYYY-MM-DD date`);

    for (const field of RESEARCH_FIELDS) {
      const entry = ledger.fields?.[field];
      const at = `${site.id}: ${field}`;
      if (!entry) {
        errors.push(`${at} is missing from the ledger`);
        continue;
      }
      if (!STATUSES.has(entry.status)) {
        errors.push(`${at} has invalid status "${entry.status}"`);
        continue;
      }
      stats[entry.status] += 1;

      if (entry.status === 'supported') {
        const problem = valueProblem(field, entry.value);
        if (problem) errors.push(`${at}: ${problem}`);
        const sources = Array.isArray(entry.sources) ? entry.sources : [];
        if (sources.length === 0) errors.push(`${at} is supported but cites no source`);
        for (const src of sources) {
          if (!isUrl(src?.url)) errors.push(`${at}: source needs an http(s) url`);
          if (!isText(src?.locator)) errors.push(`${at}: source needs a locator (page, section or heading)`);
          if (!isText(src?.quote)) {
            errors.push(`${at}: source needs a quote (the words that support the value)`);
          } else if (words(src.quote) > MAX_QUOTE_WORDS) {
            errors.push(`${at}: quote is longer than ${MAX_QUOTE_WORDS} words`);
          }
          if (!isIsoDate(src?.accessed)) {
            errors.push(`${at}: accessed must be a YYYY-MM-DD date`);
          }
          if (isUrl(src?.url) && !(site.sources ?? []).includes(src.url)) {
            errors.push(`${at}: supporting URL is not in the record's sources (${src.url})`);
          }
        }
        if (JSON.stringify(site[field]) !== JSON.stringify(entry.value)) {
          errors.push(`${at} in sites.json (${JSON.stringify(site[field])}) differs from the ledger (${JSON.stringify(entry.value)}); run npm run research:apply`);
        }
      } else {
        if (entry.value != null) errors.push(`${at} is ${entry.status} but the ledger carries a value`);
        if (!isText(entry.note)) errors.push(`${at} is ${entry.status} and needs a note saying why`);
        if (!Array.isArray(entry.checked) || entry.checked.length === 0 || !entry.checked.every(isUrl)) {
          errors.push(`${at} is ${entry.status} and needs the URLs checked`);
        }
        if (site[field] != null) {
          errors.push(`${at} is ${entry.status} but sites.json holds ${JSON.stringify(site[field])}; run npm run research:apply`);
        }
      }
    }
  }

  const seen = new Map();
  for (const site of sites) {
    const j = site.journey;
    if (j == null) continue;
    if (![1, 2, 3].includes(j.chapter)) errors.push(`${site.id}: journey chapter must be 1, 2 or 3`);
    if (!Number.isInteger(j.order) || j.order < 1) errors.push(`${site.id}: journey order must be a positive integer`);
    const key = `${j.chapter}/${j.order}`;
    if (seen.has(key)) errors.push(`${site.id}: duplicate journey placement ${key} (also ${seen.get(key)})`);
    else seen.set(key, site.id);
  }

  if (locations) {
    const placedById = new Map();
    for (const p of locations) {
      const site = byId.get(p.id);
      if (!site) {
        errors.push(`${p.id}: placement has no matching record in sites.json`);
        continue;
      }
      placedById.set(p.id, p);
      stats.placed += 1;
      if (!isText(p.basis)) errors.push(`${p.id}: placement needs a basis`);
      if (!Array.isArray(p.sources) || p.sources.length === 0 || !p.sources.every(isUrl)) {
        errors.push(`${p.id}: placement needs at least one source URL`);
      }
      if (p.confidence === 'exact') {
        errors.push(`${p.id}: placement confidence cannot be exact (the sheet is not survey-grade)`);
      } else if (!['approximate', 'uncertain'].includes(p.confidence)) {
        errors.push(`${p.id}: placement confidence must be approximate or uncertain`);
      }
      if (JSON.stringify(site.location) !== JSON.stringify(p.location)) {
        errors.push(`${p.id}: location in sites.json differs from locations.json; run npm run research:apply`);
      }
      if (site.location_confidence !== p.confidence) {
        errors.push(`${p.id}: location_confidence in sites.json differs from locations.json; run npm run research:apply`);
      }
    }
    for (const site of sites) {
      if (site.journey == null) continue;
      const p = placedById.get(site.id);
      if (!p) errors.push(`${site.id}: journey stop has no placement in locations.json`);
      else if (p.confidence === 'uncertain') errors.push(`${site.id}: journey stop placement is uncertain`);
    }
  }

  return { errors, warnings, stats };
}

/**
 * Copy supported ledger values into sites and null unsupported ones, and copy
 * placement coordinates. Records without a ledger or placement are left alone.
 * Returns a new array.
 */
export function applyResearch(sites, ledgers, locations = []) {
  const ledgerById = new Map(ledgers.map((l) => [l.id, l]));
  const placedById = new Map(locations.map((p) => [p.id, p]));
  return sites.map((original) => {
    const placement = placedById.get(original.id);
    const site = placement
      ? { ...original, location: [...placement.location], location_confidence: placement.confidence }
      : original;
    const ledger = ledgerById.get(site.id);
    if (!ledger) return site;
    const next = { ...site, sources: [...(site.sources ?? [])] };
    for (const field of RESEARCH_FIELDS) {
      const entry = ledger.fields?.[field];
      if (!entry) continue;
      if (entry.status === 'supported') {
        next[field] = entry.value;
        for (const src of entry.sources ?? []) {
          if (isUrl(src?.url) && !next.sources.includes(src.url)) next.sources.push(src.url);
        }
      } else {
        next[field] = null;
      }
    }
    return next;
  });
}
