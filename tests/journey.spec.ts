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

test('missing historic tiles return a not-found response', async ({ request }) => {
  const response = await request.get('/tiles/1879/17/0/0.png');
  expect(response.status()).toBe(404);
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

test('scroll fades reverse and manual comparison owns the display until resumed', async ({ page }) => {
  await page.goto(`/#${journey[1]}`);
  const historic = page.locator('.historic-viewport');
  await expect
    .poll(() => historic.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeCloseTo(0.5, 2);

  await page.mouse.move(1000, 450);
  await page.mouse.wheel(0, 145);
  await expect(historic).toHaveCSS('opacity', '0');
  await page.mouse.wheel(0, -290);
  await expect(historic).toHaveCSS('opacity', '1');

  await page.getByRole('button', { name: 'Compare maps' }).click();
  const divider = page.getByRole('slider', { name: 'Then/now divider' });
  await divider.press('PageUp');
  await expect(divider).toHaveAttribute('aria-valuenow', '60');

  await page.mouse.move(1000, 450);
  await page.mouse.wheel(0, 900);
  await expect(page.locator('.card.is-active')).toHaveAttribute('data-site-id', journey[2]);
  await expect(historic).toHaveCSS('opacity', '1');
  await expect(historic).toHaveCSS('clip-path', 'inset(0px 40% 0px 0px)');

  await page.locator('.rail').getByRole('button').nth(2).click();
  await expect
    .poll(async () => {
      const bounds = await page.locator('.card.is-active').boundingBox();
      return Math.abs(bounds!.y + bounds!.height / 2 - 450);
    })
    .toBeLessThan(2);
  await page.getByRole('button', { name: 'Resume story' }).click();
  await expect(historic).toHaveCSS('clip-path', 'none');
  await expect
    .poll(() => historic.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeCloseTo(0.5, 2);
  await page.getByRole('button', { name: 'Compare maps' }).click();
  await expect(divider).toHaveAttribute('aria-valuenow', '60');
});

test('divider keyboard and mouse input reach endpoints and cancel without trapping input', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Compare maps' }).click();
  const divider = page.getByRole('slider', { name: 'Then/now divider' });
  await divider.press('Home');
  await divider.press('ArrowRight');
  await divider.press('PageUp');
  await expect(divider).toHaveAttribute('aria-valuenow', '11');
  await divider.press('End');
  await expect(divider).toHaveAttribute('aria-valuenow', '100');

  let bounds = (await divider.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await expect(divider).toHaveAttribute('aria-valuenow', '100');
  await page.mouse.move(0, bounds.y + bounds.height / 2);
  await expect(divider).toHaveAttribute('aria-valuenow', '0');
  await page.mouse.move(1440, bounds.y + bounds.height / 2);
  await expect(divider).toHaveAttribute('aria-valuenow', '100');
  await page.mouse.move(432, bounds.y + bounds.height / 2);
  await expect(divider).toHaveAttribute('aria-valuenow', '30');
  await divider.dispatchEvent('pointercancel', { pointerId: 1, pointerType: 'mouse' });
  await page.mouse.move(1100, bounds.y + bounds.height / 2);
  await page.mouse.up();
  await expect(divider).toHaveAttribute('aria-valuenow', '30');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(divider).toHaveAttribute('aria-valuenow', '30');
  await expect(page.locator('.historic-viewport')).toHaveCSS('clip-path', 'inset(0px 70% 0px 0px)');
  await divider.press('Home');
  bounds = (await divider.boundingBox())!;
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  expect(bounds.width).toBeGreaterThanOrEqual(44);
  expect(bounds.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  await page.locator(`.card[data-site-id="${journey[2]}"]`).evaluate((card) => {
    window.scrollBy({ top: card.getBoundingClientRect().top - 460, behavior: 'instant' });
  });
  bounds = (await divider.boundingBox())!;
  const mapWidth = (await page.locator('.map-root').boundingBox())!.width;
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(mapWidth * 0.75, bounds.y + bounds.height / 2);
  await page.mouse.up();
  await expect(divider).toHaveAttribute('aria-valuenow', '75');
});

test('motion preference changes use persistent immediate toggles without interrupting comparison', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/#${journey[1]}`);
  const historic = page.locator('.historic-viewport');
  await expect(page.getByRole('button', { name: 'Then', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: 'Now', exact: true }).click();
  await expect(historic).toHaveCSS('opacity', '0');
  await page.mouse.move(1000, 450);
  await page.mouse.wheel(0, 900);
  await expect(page.locator('.card.is-active')).toHaveAttribute('data-site-id', journey[2]);
  await expect(historic).toHaveCSS('opacity', '0');
  await expect(historic).toHaveCSS('transition-duration', '0s');

  await page.getByRole('button', { name: 'Compare maps' }).click();
  await expect(historic).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Resume story' }).click();
  await expect(historic).toHaveCSS('opacity', '0');
  await page.getByRole('button', { name: 'Compare maps' }).click();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(historic).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Resume story' }).click();
  await expect
    .poll(() => historic.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeCloseTo(0.5, 2);
  await page.mouse.wheel(0, 80);
  await expect
    .poll(() => historic.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeLessThan(0.5);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByRole('button', { name: 'Now', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(historic).toHaveCSS('opacity', '0');
  await page.getByRole('button', { name: 'Then', exact: true }).click();
  await expect(historic).toHaveCSS('opacity', '1');
});

test.describe('touch comparison', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('touch dragging spans the map without scrolling the story', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Compare maps' }).tap();
    const divider = page.getByRole('slider', { name: 'Then/now divider' });
    const bounds = (await divider.boundingBox())!;
    const y = bounds.y + bounds.height / 2;
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 195, y }],
    });
    async function dragTo(from: number, to: number) {
      // Slow near each endpoint so releasing the synthetic drag does not launch a fling.
      for (let step = 1; step <= 12; step++) {
        await page.evaluate(
          () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
        );
        const progress = 1 - (1 - step / 12) ** 3;
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: from + (to - from) * progress, y }],
        });
      }
    }
    await dragTo(195, 0);
    await expect(divider).toHaveAttribute('aria-valuenow', '0');
    await dragTo(0, 390);
    await expect(divider).toHaveAttribute('aria-valuenow', '100');
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.getByRole('button', { name: 'Resume story' }).tap();
    await expect(divider).toHaveCount(0);
  });
});
