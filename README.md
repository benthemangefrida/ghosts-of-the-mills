# Ghosts of the Mills

Scroll-driven web story of Pittsburgh’s 19th-century iron and steel works, laid over a modern map.

Personal, static, no backend. Spec: [`specs/Ghosts of the Mills end-state spec.md`](specs/Ghosts%20of%20the%20Mills%20end-state%20spec.md).

## Stack

- Vite + TypeScript + Svelte
- MapLibre GL JS (added in Stage 1+)
- Content in `content/sites.json` + photos
- One-time GIS pipeline in `pipeline/`

## Repo layout

```
pipeline/   # reproject, tile, resize photos, validate sites.json
content/    # sites.json, photos/, credits
src/        # map, scroll, cards, swipe, explore, list view
tests/      # data validation and e2e journey tests
specs/      # end-state product spec
```

## Develop

```bash
npm install
npm run dev
```

Historic map tiles are gitignored. Without them the 1879 overlay is blank. The quickest way to get them (cloud agents and fresh clones included) is to download the prebuilt set from the `tiles-1879-v1` release:

```bash
npm run tiles:fetch   # → public/tiles/1879/{z}/{x}/{y}.png (needs curl, tar, and access to github.com)
```

To rebuild them yourself, place the GeoTIFF under `pipeline/raw/` (see `pipeline/raw/SOURCES.md`):

```bash
brew install gdal   # once
npm run tiles       # → public/tiles/1879/{z}/{x}/{y}.png
```

Optional PMTiles pack (CLI install notes in `pipeline/package-pmtiles.sh`; app still uses PNG XYZ until S8): `npm run tiles:pmtiles`.

```bash
npm run build    # static files in dist/
npm run check    # typecheck
npm run validate # content validation (Stage 2+)
npm run review:milestone -- --stage=S1  # post-milestone agentic review gate
```

After every stage S1–S8, run the [milestone review loop](docs/agents/milestone-review-loop.md) before starting the next stage. Agent entrypoint: [`AGENTS.md`](AGENTS.md).

For a findings-only review of current main in the Claude desktop application, use the [local review guide](docs/agents/claude-desktop-review.md). [`CLAUDE.md`](CLAUDE.md) imports the shared agent instructions.

## Hosting

Private repo for now. Ship later via GitHub Pages or Cloudflare Pages (static only, no paid map keys).

## Sources as-of

Content and “Today” lines are checked at build time. Credits page will state the as-of date when content ships.
