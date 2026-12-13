#!/usr/bin/env bash
# Optional S8-adjacent path: pack XYZ historic tiles into one PMTiles file.
# Default S1 path remains npm run tiles → public/tiles/1879/{z}/{x}/{y}.png
#
# Requires (not installed by this repo):
#   brew install tippecanoe          # provides tippecanoe; go-pmtiles often separate
#   # or: https://github.com/protomaps/go-pmtiles  → install `pmtiles` CLI
#
# Usage (after npm run tiles):
#   npm run tiles:pmtiles
#   # → public/tiles/1879.pmtiles (gitignored with public/tiles/)
#
# App still serves PNG XYZ today; wire MapLibre pmtiles:// in a later stage.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
XYZ="$ROOT/public/tiles/1879"
OUT="$ROOT/public/tiles/1879.pmtiles"

if ! command -v pmtiles >/dev/null 2>&1; then
  cat <<'EOF' >&2
pmtiles CLI not found.

Install tippecanoe / pmtiles, then re-run:

  brew install tippecanoe
  # and ensure `pmtiles` is on PATH (go-pmtiles release or tippecanoe stack)

This is an optional packaging path (see S1 review I1 / S8 deploy).
Default workflow: npm run tiles
EOF
  exit 1
fi

if [[ ! -d "$XYZ" ]]; then
  echo "No XYZ tiles at $XYZ — run: npm run tiles" >&2
  exit 1
fi

echo "+ pmtiles convert $XYZ $OUT"
pmtiles convert "$XYZ" "$OUT"
echo "Wrote $OUT"
ls -lh "$OUT"
