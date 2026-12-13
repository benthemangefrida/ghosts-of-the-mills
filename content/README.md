# Content

- `sites.json` — one record per works (schema in the end-state spec)
- `research/` — the research ledger: one file per record, plus `locations.json`
- `photos/` — WebP images referenced by `photos[].file` (≤200 KB each)
- Every record needs `sources`. Every photo needs `credit` and `rights`. Empty → does not ship.

## Research ledger

`research/<id>.json` records what is known about a works after 1879 and how we know it.
It has four fields: `closed`, `fate`, `today_name`, `today_summary`. Each one is either:

- `supported` — a `value`, and at least one source with `url`, `locator` (where on the page)
  and a short verbatim `quote` (25 words at most); or
- `unresolved` / `conflicting` — no value, a `note` saying why, and the URLs `checked`.

`sites.json` only holds supported values. Do not type research values into it by hand:

```bash
npm run research:apply   # copy supported values and their source URLs into sites.json
npm run validate         # fails if sites.json and the ledger disagree
```

`npm run validate` prints how many records are audited and how many fields are supported
or unresolved. A record with no ledger file fails `npm run validate`. To check ledger files
before applying them: `node pipeline/check-research.mjs --ledger-only`.

`closed` is the year a works stopped working. A source that says it was "abandoned" in a year
counts; "dismantled" or "demolished" alone does not, and that date stays in the note.

`research/locations.json` holds the position of each guided-journey stop and the basis for
it (which printed symbol it was read from). `research:apply` copies those coordinates too.
A journey stop must have a placement that is not `uncertain`, and none is ever `exact`.

`opened` is the "When Built" year printed on the 1879 sheet (see `S2_STATUS.md`), not a
research field.
