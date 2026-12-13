import { readFileSync } from 'node:fs';
import { expect, test } from 'playwright/test';
import { BASEMAP_STYLE_URL } from '../src/lib/map/mapConfig';

// The journey comes from content, so these tests follow whatever stops are active.
type Stop = { id: string; journey: { chapter: number; order: number } | null };
const journey = (JSON.parse(readFileSync('content/sites.json', 'utf8')) as Stop[])
  .filter((s) => s.journey != null)
  .sort((a, b) => a.journey!.chapter - b.journey!.chapter || a.journey!.order - b.journey!.order)
  .map((s) => s.id);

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

test('the journey has at least three stops', () => {
  expect(journey.length).toBeGreaterThanOrEqual(3);
});

test('a fresh visit keeps the opening visible until the reader scrolls', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-marker')).toHaveCount(journey.length);

  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(new URL(page.url()).hash).toBe('');
  await expect(page.locator('.card.is-active')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Ghosts of the Mills' })).toBeInViewport();
});

test('wheel input over the map advances the journey in both directions', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-marker')).toHaveCount(journey.length);
  await page.mouse.move(1000, 450);

  const stops = [journey[0], journey[1], journey[2], journey[1], journey[0]];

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
  // The last stop is never one of the first three, so this also covers a later chapter.
  const target = journey[journey.length - 1];
  const previous = journey[journey.length - 2];
  const styleGate = Promise.withResolvers<void>();
  await page.route(BASEMAP_STYLE_URL, async (route) => {
    await styleGate.promise;
    await route.fulfill({ json: basemap });
  });

  await page.goto(`/#${target}`, { waitUntil: 'domcontentloaded' });
  const card = page.locator(`.card[data-site-id="${target}"]`);
  try {
    await expect(card).toHaveClass(/is-active/);
    const bounds = await card.boundingBox();
    expect(bounds).not.toBeNull();
    expect(Math.abs(bounds!.y + bounds!.height / 2 - 450)).toBeLessThan(2);
  } finally {
    styleGate.resolve();
  }

  const marker = page.locator(`.site-marker[data-site-id="${target}"]`);
  await marker.waitFor({ state: 'attached' });
  const bounds = await marker.boundingBox();
  expect(bounds).not.toBeNull();
  expect(Math.abs(bounds!.x + bounds!.width / 2 - 720)).toBeLessThan(10);
  expect(Math.abs(bounds!.y + bounds!.height / 2 - 450)).toBeLessThan(10);

  await page.mouse.move(1000, 450);
  await page.mouse.wheel(0, -900);
  await expect(page.locator(`.card[data-site-id="${previous}"]`)).toHaveClass(/is-active/);
  expect(new URL(page.url()).hash).toBe(`#${previous}`);
});
