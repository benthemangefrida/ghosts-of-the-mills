import { readFileSync } from 'node:fs';
import { expect, test } from 'playwright/test';
import type { Site } from '../src/lib/types/site';
import { BASEMAP_STYLE_URL } from '../src/lib/map/mapConfig';

const sites: Site[] = JSON.parse(readFileSync('content/sites.json', 'utf8'));
const journey = sites.filter((site) => site.journey)
  .sort((a, b) => a.journey!.chapter - b.journey!.chapter || a.journey!.order - b.journey!.order);
const nonJourney = sites.find((site) => !site.journey)!;
const lastStop = journey.at(-1)!;
const basemap = {
  version: 8,
  sources: {
    credits: {
      type: 'geojson', data: { type: 'FeatureCollection', features: [] },
      attribution: '© OpenMapTiles © OpenStreetMap contributors',
    },
  },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#ddd' } },
    { id: 'credits', type: 'circle', source: 'credits' },
  ],
};

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(BASEMAP_STYLE_URL, (route) => route.fulfill({ json: basemap }));
  await page.route('**/tiles/1879/**', (route) => route.abort());
});

test('focusing the closing action does not change mode before keyboard activation', async ({ page }) => {
  await page.goto(`/#${lastStop.id}`);
  const action = page.getByRole('button', { name: 'Explore all works', exact: true });
  await action.focus();
  await expect(action).toBeInViewport();
  await expect(action).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Explore the works' })).toHaveCount(0);
  await action.press('Enter');
  await expect(page.getByRole('heading', { name: 'Explore the works' })).toBeFocused();
});

test('journey completion unlocks the persistent map and return restores the last card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(`/#${lastStop.id}`);
  await expect(page.locator('.site-marker')).toHaveCount(journey.length);
  const canvas = await page.locator('.maplibregl-canvas').first().elementHandle();
  await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toHaveCount(0);
  await page.keyboard.press('End');
  await expect(page.getByRole('heading', { name: 'Explore the works' })).toBeVisible();
  await expect(page.locator('.site-marker--selectable')).toHaveCount(sites.length);
  await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toBeVisible();
  expect(await canvas!.evaluate((element) => element === document.querySelector('.maplibregl-canvas'))).toBe(true);
  const historic = page.locator('.historic-viewport');
  await page.getByRole('button', { name: 'Now', exact: true }).click();
  await expect(historic).toHaveCSS('opacity', '0');
  await page.getByRole('button', { name: 'Then', exact: true }).click();
  await expect(historic).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Compare maps' }).click();
  const divider = page.getByRole('slider', { name: 'Then/now divider' });
  await divider.press('PageUp');
  await page.getByRole('link', { name: 'List view' }).click();
  await page.getByRole('button', { name: 'Back to explore' }).click();
  await expect(divider).toHaveAttribute('aria-valuenow', '60');
  await page.getByRole('button', { name: 'Return to journey' }).click();
  await expect(divider).toHaveAttribute('aria-valuenow', '60');
  await expect(page.locator(`.journey .card[data-site-id="${lastStop.id}"]`)).toBeInViewport();
  await expect(page.getByRole('heading', { name: 'Explore the works' })).toHaveCount(0);
  await expect(page.locator('.site-marker')).toHaveCount(journey.length);
  await page.mouse.move(1000, 450);
  await page.mouse.wheel(0, -900);
  await expect(page.locator(`.journey .card[data-site-id="${journey.at(-2)!.id}"]`)).toHaveClass(/is-active/);
});

test('every record is reachable by name, marker and plain-list card', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(`/#${nonJourney.id}`);
  const historyLength = await page.evaluate(() => history.length);
  await expect(page.locator('.selection-panel .card')).toHaveAttribute('data-site-id', nonJourney.id);
  for (const [index, site] of sites.entries()) {
    await page.getByRole('searchbox', { name: 'Search names' }).fill(site.name_1879);
    const duplicateIndex = sites.slice(0, index).filter((other) => other.name_1879 === site.name_1879).length;
    await page.getByRole('list', { name: 'Name search results' })
      .getByRole('button', { name: site.name_1879, exact: true }).nth(duplicateIndex).click();
    await expect(page.locator('.selection-panel .card')).toHaveAttribute('data-site-id', site.id);
    await page.getByRole('button', { name: 'Close card' }).click();
    const marker = page.locator(`button.site-marker[data-site-id="${site.id}"]`);
    await marker.focus();
    await marker.press('Enter');
    await expect(page.locator('.selection-panel .card')).toHaveAttribute('data-site-id', site.id);
  }
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.getByRole('link', { name: 'List view' }).click();
  await expect(page.locator('.site-list .card')).toHaveCount(sites.length);
  expect(await page.locator('.site-list .card').evaluateAll((cards) => cards.map((card) => card.getAttribute('data-site-id'))))
    .toEqual(sites.map((site) => site.id));
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
});

test('shared filters clear excluded selection, retain global counts and recover from no matches', async ({ page }) => {
  await page.goto(`/#${nonJourney.id}`);
  const summary = await page.locator('.inventory-summary').innerText();
  const nullFates = sites.filter((site) => site.fate === null);
  await page.getByRole('combobox', { name: 'Fate', exact: true }).selectOption('unknown');
  await expect(page.getByRole('status')).toHaveText(`${nullFates.length} matching works`);
  await expect(page.locator('.inventory-summary')).toHaveText(summary);
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('rolling_mill');
  await page.getByRole('searchbox', { name: 'Search names' }).fill('not-a-record-name');
  await expect(page.getByRole('status')).toHaveText('0 matching works');
  await expect(page.locator('.selection-panel')).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe('');
  await page.getByRole('link', { name: 'List view' }).click();
  await expect(page.getByRole('searchbox', { name: 'Search names' })).toHaveValue('not-a-record-name');
  await expect(page.locator('.site-list .card')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.locator('.site-list .card')).toHaveCount(sites.length);
});

test('the list works by keyboard before map readiness and restores its opener', async ({ page }) => {
  const gate = Promise.withResolvers<void>();
  await page.route(BASEMAP_STYLE_URL, async (route) => {
    await gate.promise;
    await route.fulfill({ json: basemap });
  });
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: 'List view' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'All works — plain list' })).toBeFocused();
    await expect(page.locator('.site-list .card')).toHaveCount(sites.length);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('searchbox', { name: 'Search names' })).toBeFocused();
    await page.keyboard.type(nonJourney.name_1879);
    await expect(page.locator(`.site-list .card[data-site-id="${nonJourney.id}"]`)).toBeVisible();
    await page.getByRole('button', { name: 'Back to journey' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('link', { name: 'List view' })).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(new URL(page.url()).hash).toBe('');
  } finally {
    gate.resolve();
  }
});

test('narrow selected cards leave map space and keep chrome and close reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/#${nonJourney.id}`);
  await expect(page.locator('.site-marker--selectable')).toHaveCount(sites.length);
  const catalog = await page.locator('.catalog-panel').boundingBox();
  const card = await page.locator('.selection-panel').boundingBox();
  const blend = await page.getByRole('group', { name: 'Then and now map', exact: true }).boundingBox();
  const attribution = await page.locator('.maplibregl-ctrl-attrib').boundingBox();
  expect(card!.y - catalog!.y - catalog!.height).toBeGreaterThan(100);
  expect(card!.y + card!.height).toBeLessThanOrEqual(blend!.y);
  expect(blend!.y + blend!.height).toBeLessThanOrEqual(attribution!.y);
  await page.getByRole('button', { name: 'Compare maps' }).click();
  const divider = await page.getByRole('slider', { name: 'Then/now divider' }).boundingBox();
  expect(divider!.y).toBeGreaterThanOrEqual(catalog!.y + catalog!.height);
  expect(divider!.y + divider!.height).toBeLessThanOrEqual(card!.y);
  await page.locator('.selection-panel').evaluate((panel) => { panel.scrollTop = panel.scrollHeight; });
  await expect(page.getByRole('button', { name: 'Close card' })).toBeInViewport();
  await page.getByRole('button', { name: 'Close card' }).click();
  await expect(page.getByRole('searchbox', { name: 'Search names' })).toBeFocused();
});

test('non-journey fragments route before map readiness and reset incompatible filters', async ({ page }) => {
  await page.goto('/#%E0%A4%A');
  await expect(page.getByRole('heading', { name: 'Ghosts of the Mills', exact: true })).toBeInViewport();
  expect(new URL(page.url()).hash).toBe('');
  await page.evaluate((id) => { window.location.hash = id; }, nonJourney.id);
  await expect(page.locator('.selection-panel .card')).toHaveAttribute('data-site-id', nonJourney.id);
  await page.getByRole('searchbox', { name: 'Search names' }).fill('no match');
  await page.evaluate((id) => { window.location.hash = id; }, nonJourney.id);
  await expect(page.getByRole('searchbox', { name: 'Search names' })).toHaveValue('');
  await expect(page.locator('.selection-panel .card')).toHaveAttribute('data-site-id', nonJourney.id);
});

test('over-sixty catalogs cluster filtered members and expose coincident works', async ({ page }) => {
  const synthetic = Array.from({ length: 61 }, (_, index) => ({
    ...sites[0], id: `synthetic-${index}`, name_1879: `Synthetic works ${index}`,
    journey: null, type: index < 31 ? 'blast_furnace' : 'rolling_mill',
    location: [-79.99 + (index < 31 ? 0 : 0.0007), 40.44],
    camera: { zoom: 14, bearing: 0, pitch: 0 },
  }));
  await page.route('**/content/sites.json*', (route) => route.fulfill({
    contentType: 'application/javascript', body: `export default ${JSON.stringify(synthetic)};`,
  }));
  await page.goto('/#synthetic-0');
  await expect(page.getByRole('button', { name: 'Explore cluster of 61 works', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close card' }).click();
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('blast_furnace');
  await expect(page.getByRole('button', { name: 'Explore cluster of 31 works', exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('31 matching works');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.getByRole('button', { name: 'Explore cluster of 61 works', exact: true }).click();
  await page.getByRole('button', { name: 'Explore cluster of 31 works', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Works at this location' })).toBeVisible();
  await page.getByRole('button', { name: 'Synthetic works 30', exact: true }).click();
  await expect(page.locator('.selection-panel .card')).toHaveAttribute('data-site-id', 'synthetic-30');
});
