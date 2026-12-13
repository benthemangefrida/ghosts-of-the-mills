# Tests

- Data validation: `npm run validate` (`pipeline/validate-sites.mjs`)
- Journey regressions: `npm test` (Playwright Chromium; install with `npx playwright install chromium`).
- The regressions use a deterministic basemap and abort historic tile requests.
  They exercise the real MapLibre camera and wheel handling, not imagery or alignment.
- Full journey coverage across browsers and physical phones remains Stage 8.
