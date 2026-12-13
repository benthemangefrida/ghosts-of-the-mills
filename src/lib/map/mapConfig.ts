/** Shared MapLibre constants for the 1879 sheet + keyless basemap. */

/** Approx extent of the 1879 Iron Age sheet (from GeoTIFF / spec). */
export const SHEET_BOUNDS: [[number, number], [number, number]] = [
  [-80.082, 40.385],
  [-79.913, 40.523],
];

/** Raster source bounds (slightly padded). */
export const HISTORIC_SOURCE_BOUNDS: [number, number, number, number] = [
  -80.09, 40.38, -79.9, 40.53,
];

export const MAP_MAX_BOUNDS: [[number, number], [number, number]] = [
  [-80.2, 40.3],
  [-79.75, 40.6],
];

/** OpenFreeMap Positron — no API key (Carto requires one). */
export const BASEMAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

export const HISTORIC_TILE_URL = '/tiles/1879/{z}/{x}/{y}.png';

export const HISTORIC_ATTRIBUTION =
  '1879 Iron Age map — Harvard Map Collection (educational, non-commercial)';

export const DEFAULT_CAMERA = {
  zoom: 15,
  bearing: -35,
  pitch: 40,
} as const;

export const DEFAULT_CENTER: [number, number] = [-79.995, 40.44];
export const DEFAULT_OVERVIEW_ZOOM = 12.5;

export const HISTORIC_MIN_ZOOM = 11;
export const HISTORIC_MAX_ZOOM = 17;

/** Default then/now blend when no control is driving opacity. */
export const DEFAULT_HISTORIC_OPACITY = 0.72;
