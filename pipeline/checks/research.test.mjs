import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyResearch, checkResearch } from '../research-lib.mjs';

const MAP = 'https://example.org/1879-map';
const SRC = 'https://example.org/history';

function site(overrides = {}) {
  return {
    id: 'alpha-works',
    closed: null,
    fate: null,
    today_name: null,
    today_summary: null,
    sources: [MAP],
    journey: null,
    ...overrides,
  };
}

function unresolved() {
  return { status: 'unresolved', value: null, sources: [], checked: [MAP], note: 'Map gives no closure.' };
}

function supported(value) {
  return {
    status: 'supported',
    value,
    sources: [{ url: SRC, locator: 'p. 12', quote: 'closed in 1901', published: '1950', accessed: '2026-12-13' }],
    checked: [],
    note: '',
  };
}

function ledger(fields = {}) {
  return {
    id: 'alpha-works',
    audited: '2026-12-13',
    fields: {
      closed: unresolved(),
      fate: unresolved(),
      today_name: unresolved(),
      today_summary: unresolved(),
      ...fields,
    },
  };
}

test('a fully unresolved record with null fields passes and is counted', () => {
  const r = checkResearch([site()], [ledger()]);
  assert.deepEqual(r.errors, []);
  assert.equal(r.stats.audited, 1);
  assert.equal(r.stats.unresolved, 4);
  assert.equal(r.stats.supported, 0);
});

test('a supported field must equal the value in sites.json', () => {
  const r = checkResearch([site({ sources: [MAP, SRC] })], [ledger({ closed: supported(1901) })]);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /alpha-works.*closed/);
});

test('a supported field passes when value and source URL are in sites.json', () => {
  const r = checkResearch([site({ closed: 1901, sources: [MAP, SRC] })], [ledger({ closed: supported(1901) })]);
  assert.deepEqual(r.errors, []);
  assert.equal(r.stats.supported, 1);
});

test('a supporting URL missing from the record sources is an error', () => {
  const r = checkResearch([site({ closed: 1901 })], [ledger({ closed: supported(1901) })]);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /sources/);
});

test('a supported field needs a source with url and locator', () => {
  const bad = supported(1901);
  bad.sources = [{ url: SRC, locator: '' }];
  const r = checkResearch([site({ closed: 1901, sources: [MAP, SRC] })], [ledger({ closed: bad })]);
  assert.ok(r.errors.some((e) => /locator/.test(e)));
});

test('a quote longer than 25 words is an error', () => {
  const long = supported(1901);
  long.sources[0].quote = Array(26).fill('word').join(' ');
  const r = checkResearch([site({ closed: 1901, sources: [MAP, SRC] })], [ledger({ closed: long })]);
  assert.ok(r.errors.some((e) => /25 words/.test(e)));
});

test('an unresolved field with a value left in sites.json is an error', () => {
  const r = checkResearch([site({ fate: 'redeveloped' })], [ledger()]);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /alpha-works.*fate/);
});

test('an unresolved field needs a note and the sources checked', () => {
  const empty = { status: 'unresolved', value: null, sources: [], checked: [], note: '' };
  const r = checkResearch([site()], [ledger({ closed: empty })]);
  assert.ok(r.errors.some((e) => /note/.test(e)));
  assert.ok(r.errors.some((e) => /checked/.test(e)));
});

test('an invalid fate or a non-year closed value is an error', () => {
  const r = checkResearch(
    [site({ fate: 'demolished', closed: 19, sources: [MAP, SRC] })],
    [ledger({ fate: supported('demolished'), closed: supported(19) })],
  );
  assert.ok(r.errors.some((e) => /fate/.test(e)));
  assert.ok(r.errors.some((e) => /closed/.test(e)));
});

test('a research value with no ledger file is an error naming record and field', () => {
  const r = checkResearch([site({ today_name: 'Somewhere' })], []);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /alpha-works.*today_name/);
});

test('a record with no ledger is a warning by default and an error when all are required', () => {
  const lax = checkResearch([site()], []);
  assert.deepEqual(lax.errors, []);
  assert.equal(lax.warnings.length, 1);
  assert.equal(lax.stats.notAudited, 1);
  const strict = checkResearch([site()], [], { requireAll: true });
  assert.equal(strict.errors.length, 1);
});

test('a ledger for an unknown record or with a missing field is an error', () => {
  const stray = { ...ledger(), id: 'no-such-works' };
  const partial = ledger();
  delete partial.fields.fate;
  const r = checkResearch([site()], [stray, partial]);
  assert.ok(r.errors.some((e) => /no-such-works/.test(e)));
  assert.ok(r.errors.some((e) => /alpha-works.*fate/.test(e)));
});

test('journey placements must be unique and use chapters 1 to 3', () => {
  const a = site({ id: 'a', journey: { chapter: 1, order: 1 } });
  const b = site({ id: 'b', journey: { chapter: 1, order: 1 } });
  const c = site({ id: 'c', journey: { chapter: 4, order: 1 } });
  const r = checkResearch([a, b, c], []);
  assert.ok(r.errors.some((e) => /duplicate journey placement/.test(e)));
  assert.ok(r.errors.some((e) => /c: journey chapter/.test(e)));
});

test('apply copies supported values, adds their URLs, and nulls the rest', () => {
  const before = [site({ fate: 'redeveloped', today_name: 'Old guess' })];
  const after = applyResearch(before, [ledger({ closed: supported(1901) })]);
  assert.equal(after[0].closed, 1901);
  assert.equal(after[0].fate, null);
  assert.equal(after[0].today_name, null);
  assert.deepEqual(after[0].sources, [MAP, SRC]);
  assert.equal(before[0].fate, 'redeveloped', 'input is not mutated');
  assert.deepEqual(checkResearch(after, [ledger({ closed: supported(1901) })]).errors, []);
});

test('apply leaves records without a ledger untouched and is idempotent', () => {
  const other = site({ id: 'beta-works', today_name: 'Kept' });
  const l = [ledger({ closed: supported(1901) })];
  const once = applyResearch([site(), other], l);
  const twice = applyResearch(once, l);
  assert.deepEqual(once, twice);
  assert.equal(once[1].today_name, 'Kept');
});
