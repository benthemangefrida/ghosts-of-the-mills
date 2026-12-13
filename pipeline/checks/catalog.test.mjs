import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fateCounts, filterSites, shouldCluster } from '../../src/lib/explore/catalog.ts';

const sites = JSON.parse(readFileSync(new URL('../../content/sites.json', import.meta.url), 'utf8'));
const defaults = { type: '', fate: '', query: '' };
const sample = {
  ...sites[0],
  name_1879: 'Original Furnace',
  later_names: ['Former Ironworks'],
  today_name: 'River Park',
  type: 'blast_furnace',
  fate: null,
};

test('name search covers original, later and present names without searching other fields', () => {
  for (const query of [' ORIGINAL ', 'IRONWORKS', 'river park']) {
    assert.deepEqual(filterSites([sample], { ...defaults, query }), [sample]);
  }
  assert.deepEqual(filterSites([{ ...sample, owner_1879: 'Excluded Owner' }], {
    ...defaults, query: 'excluded',
  }), []);
});

test('type, fate and name combine with AND and unknown does not match known fates', () => {
  const records = [sample, { ...sample, id: 'other', type: 'rolling_mill', fate: 'preserved' }];
  assert.deepEqual(filterSites(records, { type: 'blast_furnace', fate: 'unknown', query: 'Furnace' }), [sample]);
  assert.deepEqual(filterSites(records, { type: 'blast_furnace', fate: 'preserved', query: '' }), []);
});

test('reset preserves catalog order without mutating the inventory', () => {
  const before = structuredClone(sites);
  filterSites(sites, { ...defaults, query: 'iron' });
  assert.deepEqual(filterSites(sites, defaults), before);
  assert.deepEqual(sites, before);
});

test('fate totals include zero buckets and count every unknown record', () => {
  const records = [sample, sample, { ...sample, fate: 'redeveloped' }, { ...sample, fate: 'preserved' }];
  assert.deepEqual(fateCounts(records), {
    redeveloped: 1, preserved: 1, still_industrial: 0, vacant: 0, unknown: 2,
  });
  assert.equal(Object.values(fateCounts(sites)).reduce((a, b) => a + b, 0), sites.length);
});

test('clustering begins only above sixty catalog records', () => {
  assert.equal(shouldCluster(60), false);
  assert.equal(shouldCluster(61), true);
});
