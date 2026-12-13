<script lang="ts">
  import { onDestroy, onMount, untrack } from 'svelte';
  import maplibregl from 'maplibre-gl';
  import 'maplibre-gl/dist/maplibre-gl.css';
  import type { Site } from '../types/site';
  import { flyDurationMs } from './motion';
  import {
    BASEMAP_STYLE_URL,
    DEFAULT_CAMERA,
    DEFAULT_CENTER,
    DEFAULT_HISTORIC_OPACITY,
    DEFAULT_OVERVIEW_ZOOM,
    HISTORIC_ATTRIBUTION,
    HISTORIC_MAX_ZOOM,
    HISTORIC_MIN_ZOOM,
    HISTORIC_SOURCE_BOUNDS,
    HISTORIC_TILE_URL,
    MAP_MAX_BOUNDS,
    SHEET_BOUNDS,
  } from './mapConfig';

  interface Props {
    sites?: Site[];
    activeId?: string | null;
    /** Historic overlay opacity 0–1. */
    historicOpacity?: number;
    comparisonPosition?: number | null;
  }

  let {
    sites = [],
    activeId = null,
    historicOpacity = DEFAULT_HISTORIC_OPACITY,
    comparisonPosition = null,
  }: Props = $props();

  let root: HTMLDivElement;
  let container: HTMLDivElement;
  let historicContainer: HTMLDivElement;
  let map: maplibregl.Map | undefined;
  let historicMap: maplibregl.Map | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let ready = $state(false);
  let error = $state<string | null>(null);
  let lastFlownId: string | null = null;
  const markers = new Map<string, maplibregl.Marker>();

  function syncHistoricCamera() {
    if (!map || !historicMap) return;
    historicMap.jumpTo({
      center: map.getCenter(),
      zoom: map.getZoom(),
      bearing: map.getBearing(),
      pitch: map.getPitch(),
      padding: map.getPadding(),
    });
    // Paint this camera now rather than one animation frame behind the primary map.
    historicMap.redraw();
  }

  function onMapError(event: { error?: Error }) {
    console.error(event);
    // Tile 404s are expected until `npm run tiles`; don't surface every miss.
    const message = event.error?.message ?? '';
    if (message && !/ajax|failed to fetch|404/i.test(message)) error = message;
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

  function flyToSite(site: Site) {
    if (!map || !ready) return;
    const cam = site.camera ?? DEFAULT_CAMERA;
    map.flyTo({
      center: site.location,
      zoom: cam.zoom,
      bearing: cam.bearing,
      pitch: cam.pitch,
      duration: flyDurationMs(),
      essential: true,
      curve: 1.2,
      speed: 0.8,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
    lastFlownId = site.id;
  }

  onMount(() => {
    try {
      const initialSite = sites.find((site) => site.id === activeId);
      const camera = initialSite?.camera ?? DEFAULT_CAMERA;
      map = new maplibregl.Map({
        container,
        style: BASEMAP_STYLE_URL,
        center: initialSite?.location ?? DEFAULT_CENTER,
        zoom: initialSite ? camera.zoom : DEFAULT_OVERVIEW_ZOOM,
        bearing: initialSite ? camera.bearing : 0,
        pitch: initialSite ? camera.pitch : 0,
        maxBounds: MAP_MAX_BOUNDS,
        scrollZoom: false,
        attributionControl: { customAttribution: HISTORIC_ATTRIBUTION },
      });
      lastFlownId = initialSite?.id ?? null;

      map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), 'top-right');
      if (!initialSite) map.fitBounds(SHEET_BOUNDS, { padding: 48, duration: 0 });

      historicMap = new maplibregl.Map({
        container: historicContainer,
        interactive: false,
        attributionControl: false,
        center: map.getCenter(),
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch(),
        style: {
          version: 8,
          sources: {
            historic: {
              type: 'raster',
              tiles: [HISTORIC_TILE_URL],
              tileSize: 256,
              minzoom: HISTORIC_MIN_ZOOM,
              maxzoom: HISTORIC_MAX_ZOOM,
              bounds: HISTORIC_SOURCE_BOUNDS,
              attribution: HISTORIC_ATTRIBUTION,
            },
          },
          layers: [
            {
              id: 'historic-1879',
              type: 'raster',
              source: 'historic',
              paint: { 'raster-opacity': 1, 'raster-fade-duration': 0 },
            },
          ],
        },
      });
      historicMap.getCanvas().tabIndex = -1;
      historicMap.on('load', syncHistoricCamera);
      historicMap.on('error', onMapError);
      map.on('move', syncHistoricCamera);
      syncHistoricCamera();

      resizeObserver = new ResizeObserver(() => {
        map?.resize();
        historicMap?.resize();
        syncHistoricCamera();
      });
      resizeObserver.observe(root);

      map.on('load', () => {
        if (!map) return;
        syncMarkers(sites);
        ready = true;
        markActive(activeId);
      });
      map.on('error', onMapError);
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  });

  onDestroy(() => {
    resizeObserver?.disconnect();
    clearMarkers();
    map?.off('move', syncHistoricCamera);
    historicMap?.remove();
    historicMap = undefined;
    map?.remove();
    map = undefined;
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

<div class="map-root" bind:this={root}>
  <div class="map" bind:this={container}></div>
  <div
    class="historic-viewport"
    aria-hidden="true"
    style:opacity={historicOpacity}
    style:clip-path={comparisonPosition === null
      ? 'none'
      : `inset(0 ${100 * (1 - comparisonPosition)}% 0 0)`}
  >
    <div class="map" bind:this={historicContainer}></div>
  </div>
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

  .historic-viewport {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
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
    z-index: 2;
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
