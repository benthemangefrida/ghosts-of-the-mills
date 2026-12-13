<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import maplibregl from 'maplibre-gl';
  import 'maplibre-gl/dist/maplibre-gl.css';

  /** Approx extent of the 1879 sheet (from GeoTIFF / spec). */
  const BOUNDS: [[number, number], [number, number]] = [
    [-80.082, 40.385],
    [-79.913, 40.523],
  ];

  /** Alignment check markers (modern positions). */
  const CHECKPOINTS = [
    { id: 'point', name: 'The Point', lng: -80.0121, lat: 40.4417 },
    { id: 'smithfield', name: 'Smithfield St Bridge area', lng: -80.0022, lat: 40.4345 },
    { id: 'sixteenth', name: '16th St Bridge area', lng: -79.9856, lat: 40.4495 },
  ] as const;

  let container: HTMLDivElement;
  let map: maplibregl.Map | undefined;
  let opacity = $state(0.7);
  let ready = $state(false);
  let error = $state<string | null>(null);

  function setHistoricOpacity(value: number) {
    opacity = value;
    map?.setPaintProperty('historic-1879', 'raster-opacity', value);
  }

  onMount(() => {
    try {
      map = new maplibregl.Map({
        container,
        style: {
          version: 8,
          sources: {
            basemap: {
              type: 'raster',
              tiles: [
                'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
                'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
                'https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
              ],
              tileSize: 256,
              attribution:
                '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>',
            },
            historic: {
              type: 'raster',
              tiles: ['/tiles/1879/{z}/{x}/{y}.png'],
              tileSize: 256,
              minzoom: 11,
              maxzoom: 17,
              bounds: [-80.09, 40.38, -79.9, 40.53],
              attribution:
                '1879 Iron Age map — Harvard Map Collection (educational, non-commercial)',
            },
          },
          layers: [
            { id: 'basemap', type: 'raster', source: 'basemap' },
            {
              id: 'historic-1879',
              type: 'raster',
              source: 'historic',
              paint: { 'raster-opacity': opacity, 'raster-fade-duration': 0 },
            },
          ],
        },
        center: [-79.995, 40.44],
        zoom: 12.5,
        maxBounds: [
          [-80.2, 40.3],
          [-79.75, 40.6],
        ],
      });

      map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), 'top-right');
      map.fitBounds(BOUNDS, { padding: 40, duration: 0 });

      for (const cp of CHECKPOINTS) {
        const el = document.createElement('div');
        el.className = 'checkpoint';
        el.title = cp.name;
        new maplibregl.Marker({ element: el }).setLngLat([cp.lng, cp.lat]).addTo(map);
      }

      map.on('load', () => {
        ready = true;
      });
      map.on('error', (e) => {
        console.error(e);
        error = e.error?.message ?? 'Map error';
      });
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  });

  onDestroy(() => {
    map?.remove();
    map = undefined;
  });
</script>

<div class="wrap">
  <div class="map" bind:this={container}></div>

  <div class="panel" aria-label="Map controls">
    <h1>Ghosts of the Mills</h1>
    <p class="meta">Stage 1 spike — 1879 overlay on a free basemap</p>

    <label class="slider">
      <span>Historic opacity {Math.round(opacity * 100)}%</span>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={opacity}
        oninput={(e) => setHistoricOpacity(Number(e.currentTarget.value))}
        disabled={!ready}
      />
    </label>

    <p class="hint">
      Slide to compare. Cyan dots mark modern checkpoints (Point, Smithfield bridge area, 16th St
      bridge area) for the ±30&nbsp;m alignment check.
    </p>

    {#if error}
      <p class="err" role="alert">{error}</p>
    {/if}
  </div>
</div>

<style>
  .wrap {
    position: relative;
    width: 100%;
    height: 100vh;
    overflow: hidden;
  }

  .map {
    position: absolute;
    inset: 0;
  }

  .panel {
    position: absolute;
    z-index: 2;
    left: 1rem;
    top: 1rem;
    max-width: 20rem;
    padding: 1rem 1.1rem;
    border-radius: 10px;
    background: rgba(26, 26, 24, 0.92);
    color: #e8e2d6;
    font-family: system-ui, -apple-system, sans-serif;
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35);
  }

  h1 {
    margin: 0 0 0.25rem;
    font-size: 1.15rem;
    font-weight: 600;
    letter-spacing: 0.01em;
  }

  .meta {
    margin: 0 0 0.9rem;
    font-size: 0.8rem;
    color: #a8a090;
  }

  .slider {
    display: grid;
    gap: 0.4rem;
    font-size: 0.85rem;
  }

  .slider input {
    width: 100%;
  }

  .hint {
    margin: 0.85rem 0 0;
    font-size: 0.75rem;
    line-height: 1.4;
    color: #9a9286;
  }

  .err {
    margin: 0.75rem 0 0;
    color: #f0a0a0;
    font-size: 0.8rem;
  }

  :global(.checkpoint) {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #2ee6d6;
    border: 2px solid #0a2a28;
    box-shadow: 0 0 0 2px rgba(46, 230, 214, 0.45);
  }

  :global(.maplibregl-ctrl-attrib) {
    font-size: 10px;
  }
</style>
