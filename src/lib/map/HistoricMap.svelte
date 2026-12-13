<script lang="ts">
  import { onDestroy, onMount, untrack } from 'svelte';
  import maplibregl from 'maplibre-gl';
  import 'maplibre-gl/dist/maplibre-gl.css';
  import type { Site } from '../types/site';
  import { flyDurationMs } from './motion';

  /** Approx extent of the 1879 sheet (from GeoTIFF / spec). */
  const BOUNDS: [[number, number], [number, number]] = [
    [-80.082, 40.385],
    [-79.913, 40.523],
  ];

  const DEFAULT_CAMERA = { zoom: 15, bearing: -35, pitch: 40 };

  interface Props {
    sites?: Site[];
    activeId?: string | null;
    /** Historic raster opacity 0–1 (S5 will drive this from scroll). */
    historicOpacity?: number;
  }

  let {
    sites = [],
    activeId = null,
    historicOpacity = 0.72,
  }: Props = $props();

  let container: HTMLDivElement;
  let map: maplibregl.Map | undefined;
  let ready = $state(false);
  let error = $state<string | null>(null);
  let lastFlownId: string | null = null;
  const markers = new Map<string, maplibregl.Marker>();

  function setHistoricOpacity(value: number) {
    if (!map?.getLayer('historic-1879')) return;
    map.setPaintProperty('historic-1879', 'raster-opacity', value);
  }

  function addHistoricOverlay(m: maplibregl.Map) {
    if (m.getSource('historic')) return;

    m.addSource('historic', {
      type: 'raster',
      tiles: ['/tiles/1879/{z}/{x}/{y}.png'],
      tileSize: 256,
      minzoom: 11,
      maxzoom: 17,
      bounds: [-80.09, 40.38, -79.9, 40.53],
      attribution:
        '1879 Iron Age map — Harvard Map Collection (educational, non-commercial)',
    });

    m.addLayer({
      id: 'historic-1879',
      type: 'raster',
      source: 'historic',
      paint: {
        'raster-opacity': historicOpacity,
        'raster-fade-duration': 0,
      },
    });
  }

  function clearMarkers() {
    for (const marker of markers.values()) marker.remove();
    markers.clear();
  }

  function syncMarkers(list: Site[]) {
    if (!map) return;
    clearMarkers();
    for (const site of list) {
      const el = document.createElement('div');
      el.className = 'site-marker';
      if (site.location_confidence !== 'exact') {
        el.classList.add('site-marker--soft');
      }
      el.title = site.name_1879;
      el.setAttribute('data-site-id', site.id);
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(site.location)
        .addTo(map);
      markers.set(site.id, marker);
    }
  }

  function markActive(id: string | null) {
    for (const [siteId, marker] of markers) {
      const el = marker.getElement();
      el.classList.toggle('is-active', siteId === id);
    }
  }

  /** Fly (or cut) to a site camera. Returns false if map not ready / unknown. */
  export function flyToSite(site: Site, opts?: { instant?: boolean }): boolean {
    if (!map || !ready) return false;
    const cam = site.camera ?? DEFAULT_CAMERA;
    const duration = opts?.instant ? 0 : flyDurationMs();
    map.flyTo({
      center: site.location,
      zoom: cam.zoom,
      bearing: cam.bearing,
      pitch: cam.pitch,
      duration,
      essential: true,
      curve: 1.2,
      speed: 0.8,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
    lastFlownId = site.id;
    return true;
  }

  export function isReady(): boolean {
    return ready;
  }

  onMount(() => {
    try {
      map = new maplibregl.Map({
        container,
        style: 'https://tiles.openfreemap.org/styles/positron',
        center: [-79.995, 40.44],
        zoom: 12.5,
        maxBounds: [
          [-80.2, 40.3],
          [-79.75, 40.6],
        ],
              });

      map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), 'top-right');
      map.fitBounds(BOUNDS, { padding: 48, duration: 0 });

      map.on('load', () => {
        if (!map) return;
        addHistoricOverlay(map);
        syncMarkers(sites);
        ready = true;
        markActive(activeId);
      });
      map.on('error', (e) => {
        console.error(e);
        // Tile 404s are expected until `npm run tiles`; don't surface every miss.
        const msg = e.error?.message ?? '';
        if (msg && !/ajax|failed to fetch|404/i.test(msg)) {
          error = msg;
        }
      });
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  });

  onDestroy(() => {
    clearMarkers();
    map?.remove();
    map = undefined;
  });

  $effect(() => {
    setHistoricOpacity(historicOpacity);
  });

  $effect(() => {
    if (!ready) return;
    syncMarkers(sites);
    // Re-apply active class after rebuild without depending on activeId here.
    untrack(() => markActive(activeId));
  });

  $effect(() => {
    if (!ready) return;
    markActive(activeId);
  });

  $effect(() => {
    if (!ready || !activeId) return;
    if (activeId === lastFlownId) return;
    const site = sites.find((s) => s.id === activeId);
    if (site) flyToSite(site);
  });
</script>

<div class="map-root">
  <div class="map" bind:this={container}></div>
  {#if error}
    <p class="err" role="alert">{error}</p>
  {/if}
</div>

<style>
  .map-root {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .map {
    position: absolute;
    inset: 0;
  }

  .err {
    position: absolute;
    z-index: 2;
    left: 1rem;
    bottom: 2.5rem;
    margin: 0;
    max-width: 20rem;
    padding: 0.5rem 0.75rem;
    border-radius: 6px;
    background: rgba(40, 16, 16, 0.9);
    color: #f0a0a0;
    font-size: 0.8rem;
    font-family: system-ui, sans-serif;
  }

  :global(.site-marker) {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #c4a35a;
    border: 2px solid #1a1a18;
    box-shadow: 0 0 0 2px rgba(196, 163, 90, 0.35);
    transition:
      transform 0.2s ease,
      background 0.2s ease,
      box-shadow 0.2s ease;
  }

  :global(.site-marker--soft) {
    width: 22px;
    height: 22px;
    background: rgba(196, 163, 90, 0.35);
    border: 2px solid rgba(196, 163, 90, 0.85);
    box-shadow: none;
  }

  :global(.site-marker.is-active) {
    background: #2ee6d6;
    border-color: #0a2a28;
    box-shadow: 0 0 0 3px rgba(46, 230, 214, 0.45);
    transform: scale(1.15);
  }

  :global(.site-marker--soft.is-active) {
    background: rgba(46, 230, 214, 0.4);
    border-color: #2ee6d6;
  }

  :global(.maplibregl-ctrl-attrib) {
    font-size: 10px;
  }

  :global(.maplibregl-ctrl-top-right) {
    top: 0.5rem;
    right: 0.5rem;
  }
</style>
