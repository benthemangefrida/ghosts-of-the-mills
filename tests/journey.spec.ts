import { expect, test } from 'playwright/test';
import { BASEMAP_STYLE_URL } from '../src/lib/map/mapConfig';

// Keep network-dependent imagery out of gesture and camera regressions.
const basemap = {
  version: 8,
  sources: {},
  layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#ddd' } }],
};

test.beforeEach(async ({ page }) => {
  await page.route(BASEMAP_STYLE_URL, (route) => route.fulfill({ json: basemap }));
  await page.route('**/tiles/1879/**', (route) => route.abort());
});

test('a fresh visit keeps the opening visible until the reader scrolls', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-marker')).toHaveCount(3);

  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(new URL(page.url()).hash).toBe('');
  await expect(page.locator('.card.is-active')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Ghosts of the Mills' })).toBeInViewport();
});

test('wheel input over the map advances the journey in both directions', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-marker')).toHaveCount(3);
  await page.mouse.move(1000, 450);

  const stops = [
    'isabella-furnaces',
    'union-iron-mills',
    'american-iron-works',
    'union-iron-mills',
    'isabella-furnaces',
  ];

  for (const [index, id] of stops.entries()) {
    const previousY = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, index < 3 ? 900 : -900);
    await expect
      .poll(async () => {
        const currentY = await page.evaluate(() => window.scrollY);
        return index < 3 ? currentY - previousY : previousY - currentY;
      })
      .toBeGreaterThan(300);
    await expect(page.locator(`.card[data-site-id="${id}"]`)).toHaveClass(/is-active/);
    await expect(page.locator(`.site-marker[data-site-id="${id}"]`)).toHaveClass(/is-active/);
    await expect(page.locator('.rail button[aria-current="step"]')).toHaveCount(1);
    expect(new URL(page.url()).hash).toBe(`#${id}`);
  }
});

test('a deep link initializes before map readiness and accepts immediate scrolling', async ({
  page,
}) => {
  const styleGate = Promise.withResolvers<void>();
  await page.route(BASEMAP_STYLE_URL, async (route) => {
    await styleGate.promise;
    await route.fulfill({ json: basemap });
  });

  await page.goto('/#american-iron-works', { waitUntil: 'domcontentloaded' });
  const card = page.locator('.card[data-site-id="american-iron-works"]');
  try {
    await expect(card).toHaveClass(/is-active/);
    const bounds = await card.boundingBox();
    expect(bounds).not.toBeNull();
    expect(Math.abs(bounds!.y + bounds!.height / 2 - 450)).toBeLessThan(2);
  } finally {
    styleGate.resolve();
  }

  const marker = page.locator('.site-marker[data-site-id="american-iron-works"]');
  await marker.waitFor({ state: 'attached' });
  const bounds = await marker.boundingBox();
  expect(bounds).not.toBeNull();
  expect(Math.abs(bounds!.x + bounds!.width / 2 - 720)).toBeLessThan(10);
  expect(Math.abs(bounds!.y + bounds!.height / 2 - 450)).toBeLessThan(10);

  await page.mouse.move(1000, 450);
  await page.mouse.wheel(0, -900);
  await expect(page.locator('.card[data-site-id="union-iron-mills"]')).toHaveClass(/is-active/);
  expect(new URL(page.url()).hash).toBe('#union-iron-mills');
});
