import { chromium } from 'playwright';
import { mkdirSync, existsSync, readdirSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(process.cwd(), 'pipeline', 'raw');
mkdirSync(OUT, { recursive: true });

const CATALOG = 'https://hgl.harvard.edu/catalog/harvard-g3824-p6h1-1879-m3';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ acceptDownloads: true });
const page = await context.newPage();

page.setDefaultTimeout(120_000);

console.log('Opening catalog…');
await page.goto(CATALOG, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5000);

// Capture page title / body snippet for debugging WAF
const title = await page.title();
const bodyText = await page.locator('body').innerText().catch(() => '');
console.log('title:', title);
console.log('body snippet:', bodyText.slice(0, 400).replace(/\s+/g, ' '));

// Screenshot for diagnostics
await page.screenshot({ path: join(OUT, 'hgl-page.png'), fullPage: true });

// Try common download selectors
const candidates = [
  'text=DOWNLOAD GEOTIFF',
  'text=Download GeoTIFF',
  'text=Download',
  'a[href*="download"]',
  'button:has-text("Download")',
];

let clicked = false;
for (const sel of candidates) {
  const loc = page.locator(sel).first();
  if (await loc.count()) {
    console.log('Found selector', sel);
    try {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 60_000 }),
        loc.click({ timeout: 10_000 }),
      ]);
      const suggested = download.suggestedFilename();
      const dest = join(OUT, suggested || 'harvard-1879.zip');
      await download.saveAs(dest);
      console.log('Saved download to', dest, 'size', statSync(dest).size);
      clicked = true;
      break;
    } catch (e) {
      console.log('Click/download failed for', sel, e.message);
    }
  }
}

if (!clicked) {
  // Dump all links
  const hrefs = await page.$$eval('a', (as) => as.map((a) => ({ text: a.innerText.trim(), href: a.href })).filter((x) => x.href));
  console.log('links:', JSON.stringify(hrefs.slice(0, 50), null, 2));
}

await browser.close();
console.log('done. files:', readdirSync(OUT));
