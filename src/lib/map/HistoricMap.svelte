<script lang="ts">
  import { onDestroy, onMount, tick, untrack } from 'svelte';
  import maplibregl from 'maplibre-gl';
  import type { FeatureCollection, Point } from 'geojson';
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
    interactive?: boolean;
    clustered?: boolean;
    overviewSites?: Site[];
    onselect?: (id: string) => void;
  }

  let {
    sites = [],
    activeId = null,
    historicOpacity = DEFAULT_HISTORIC_OPACITY,
    comparisonPosition = null,
    interactive = false,
    clustered = false,
    overviewSites = [],
    onselect,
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
  let lastCameraMode: boolean | null = null;
  let explored = false;
  let members = $state<Site[]>([]);
  let memberHeading = $state<HTMLHeadingElement>();
  let markerRevision = 0;
  const navigation = new maplibregl.NavigationControl({ visualizePitch: false });
  let navigationAdded = false;
  const CLUSTER_MAX_ZOOM = 16;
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

  function addSiteMarker(site: Site, selectable: boolean) {
    if (!map) return;
    const el = document.createElement(selectable ? 'button' : 'div');
    if (el instanceof HTMLButtonElement) {
      el.type = 'button';
      el.setAttribute('aria-label', `${site.name_1879} — location ${site.location_confidence}`);
      el.addEventListener('click', () => {
        members = [];
        onselect?.(site.id);
      });
    }
    el.className = 'site-marker';
    el.classList.toggle('site-marker--selectable', selectable);
    el.classList.toggle('site-marker--soft', site.location_confidence !== 'exact');
    el.title = site.name_1879;
    el.setAttribute('data-site-id', site.id);
    el.appendChild(Object.assign(document.createElement('span'), { className: 'marker-dot' }));
    const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
      .setLngLat(site.location)
      .addTo(map);
    if (!selectable) {
      el.setAttribute('role', 'presentation');
      el.removeAttribute('tabindex');
    }
    markers.set(site.id, marker);
  }

  async function expandCluster(clusterId: number, count: number, center: [number, number]) {
    const source = map?.getSource<maplibregl.GeoJSONSource>('explore-sites');
    if (!source || !map) return;
    const revision = markerRevision;
    try {
      const zoom = await source.getClusterExpansionZoom(clusterId);
      if (!map || revision !== markerRevision || source !== map.getSource('explore-sites')) return;
      if (zoom > CLUSTER_MAX_ZOOM || zoom <= map.getZoom()) {
        const leaves = await source.getClusterLeaves(clusterId, count, 0);
        if (revision !== markerRevision || source !== map?.getSource('explore-sites')) return;
        const ids = new Set(leaves.map((leaf) => leaf.properties?.id));
        members = sites.filter((site) => ids.has(site.id));
        await tick();
        memberHeading?.focus({ preventScroll: true });
      } else {
        map.easeTo({ center, zoom, duration: flyDurationMs() });
      }
    } catch {
      if (revision === markerRevision) error = 'Could not expand this cluster. Open List view to read its works.';
    }
  }

  function renderClusters() {
    if (!map || !clustered || !map.getSource('explore-sites') || !map.isSourceLoaded('explore-sites')) return;
    clearMarkers();
    const seen = new Set<string>();
    for (const feature of map.querySourceFeatures('explore-sites')) {
      if (feature.geometry.type !== 'Point') continue;
      const props = feature.properties;
      const key = props.cluster ? `cluster-${props.cluster_id}` : String(props.id);
      if (seen.has(key)) continue;
      seen.add(key);
      if (!props.cluster) {
        const site = sites.find((item) => item.id === props.id);
        if (site) addSiteMarker(site, true);
        continue;
      }
      const center = feature.geometry.coordinates.slice(0, 2) as [number, number];
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'cluster-marker';
      el.textContent = String(props.point_count);
      el.setAttribute('aria-label', `Explore cluster of ${props.point_count} works`);
      el.addEventListener('click', () => void expandCluster(props.cluster_id, props.point_count, center));
      markers.set(key, new maplibregl.Marker({ element: el }).setLngLat(center).addTo(map));
    }
    markActive(activeId);
  }

  function syncMarkers(list: Site[], useClusters: boolean, selectable: boolean) {
    if (!map) return;
    markerRevision += 1;
    clearMarkers();
    members = [];
    if (useClusters) {
      const data: FeatureCollection<Point> = {
        type: 'FeatureCollection',
        features: list.map((site) => ({
          type: 'Feature',
          properties: { id: site.id },
          geometry: { type: 'Point', coordinates: site.location },
        })),
      };
      const source = map.getSource<maplibregl.GeoJSONSource>('explore-sites');
      if (source) {
        source.setData(data);
      } else {
        map.addSource('explore-sites', {
          type: 'geojson', data, cluster: true, clusterRadius: 45, clusterMaxZoom: CLUSTER_MAX_ZOOM,
        });
        map.addLayer({
          id: 'explore-source', type: 'circle', source: 'explore-sites',
          paint: { 'circle-opacity': 0, 'circle-radius': 0 },
        });
      }
    } else {
      if (map.getLayer('explore-source')) map.removeLayer('explore-source');
      if (map.getSource('explore-sites')) map.removeSource('explore-sites');
      for (const site of list) addSiteMarker(site, selectable);
    }
  }

  function syncInteraction(enabled: boolean) {
    if (!map) return;
    const handlers = [
      map.dragPan, map.dragRotate, map.scrollZoom, map.boxZoom,
      map.doubleClickZoom, map.touchZoomRotate, map.touchPitch, map.keyboard,
    ];
    for (const handler of handlers) {
      if (enabled) handler.enable();
      else handler.disable();
    }
    if (enabled && !navigationAdded) map.addControl(navigation, 'top-right');
    else if (!enabled && navigationAdded) map.removeControl(navigation);
    navigationAdded = enabled;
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
      lastCameraMode = interactive;

      syncInteraction(interactive);
      if (!initialSite) map.fitBounds(SHEET_BOUNDS, { padding: 48, duration: 0 });
      map.on('sourcedata', renderClusters);
      map.on('moveend', renderClusters);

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
          layers: [{
            id: 'historic-1879', type: 'raster', source: 'historic',
            paint: { 'raster-opacity': 1, 'raster-fade-duration': 0 },
          }],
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
        ready = true;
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
    syncInteraction(interactive);
    if (interactive && !explored) {
      explored = true;
      if (!activeId && overviewSites.length) {
        const bounds = new maplibregl.LngLatBounds();
        for (const site of overviewSites) bounds.extend(site.location);
        map?.fitBounds(bounds, { padding: 64, duration: 0, bearing: 0, pitch: 0 });
      }
    }
  });

  $effect(() => {
    if (!ready) return;
    syncMarkers(sites, clustered, interactive);
    // Re-apply active class after rebuild without depending on activeId here.
    untrack(() => markActive(activeId));
  });

  $effect(() => {
    if (!ready) return;
    markActive(activeId);
  });

  $effect(() => {
    if (!ready) return;
    if (!activeId) {
      lastFlownId = null;
      return;
    }
    if (activeId === lastFlownId && interactive === lastCameraMode) return;
    const site = sites.find((s) => s.id === activeId);
    if (site) {
      flyToSite(site);
      lastCameraMode = interactive;
    }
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
  {#if members.length}
    <section class="cluster-members" aria-labelledby="cluster-members-title">
      <h2 id="cluster-members-title" tabindex="-1" bind:this={memberHeading}>Works at this location</h2>
      <button type="button" onclick={() => { members = []; }}>Close locations</button>
      <ul>
        {#each members as site (site.id)}
          <li><button type="button" onclick={() => { members = []; onselect?.(site.id); }}>{site.name_1879}</button></li>
        {/each}
      </ul>
    </section>
  {/if}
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
    right: 4.5rem;
    top: 4.5rem;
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
    padding: 0;
    min-height: 0;
    width: 22px;
    height: 22px;
    display: grid;
    place-items: center;
    background: transparent;
    border: 0;
  }

  :global(.site-marker--selectable) {
    min-height: 44px;
    width: 44px;
    height: 44px;
    cursor: pointer;
  }

  :global(.site-marker .marker-dot) {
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

  :global(.site-marker--soft .marker-dot) {
    width: 22px;
    height: 22px;
    background: rgba(196, 163, 90, 0.35);
    border: 2px solid rgba(196, 163, 90, 0.85);
    box-shadow: none;
  }

  :global(.site-marker.is-active .marker-dot) {
    background: #2ee6d6;
    border-color: #0a2a28;
    box-shadow: 0 0 0 3px rgba(46, 230, 214, 0.45);
    transform: scale(1.15);
  }

  :global(.site-marker--soft.is-active .marker-dot) {
    background: rgba(46, 230, 214, 0.4);
    border-color: #2ee6d6;
  }

  :global(.maplibregl-ctrl-attrib) {
    font-size: 10px;
  }

  :global(.maplibregl-ctrl-top-right) {
    top: 4.25rem;
    right: 0.5rem;
  }

  :global(.site-marker--selectable:hover) { background: transparent; }
  :global(.cluster-marker) { z-index: 2; width: 44px; height: 44px; padding: 0; border-radius: 50%; background: #c4a35a; color: #1a1a18; border: 2px solid #1a1a18; font-weight: 700; }
  .cluster-members { position: absolute; z-index: 6; top: 4.5rem; right: 4.5rem; max-height: 65dvh; overflow: auto; width: min(22rem, calc(100vw - 2rem)); background: #1a1a18; padding: 1rem; border: 1px solid #c4a35a; border-radius: 12px; }
  .cluster-members h2 { font-size: 1rem; }
  .cluster-members ul { list-style: none; padding: 0; }
  .cluster-members li { margin-top: 0.5rem; }
  .cluster-members li button { width: 100%; text-align: left; }
  @media (max-width: 640px) {
    .cluster-members { top: auto; bottom: 4.5rem; right: 0.6rem; max-height: 40dvh; }
  }
</style>
