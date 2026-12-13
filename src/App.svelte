<script lang="ts">
  import { onMount, tick } from 'svelte';
  import Journey from './lib/scroll/Journey.svelte';
  import HistoricMap from './lib/map/HistoricMap.svelte';
  import Explore from './lib/explore/Explore.svelte';
  import SiteList from './lib/list/SiteList.svelte';
  import { allSites, journeySites } from './lib/data/journey';
  import { filterSites, shouldCluster, type CatalogFilters } from './lib/explore/catalog';
  import { readSiteHash, replaceSiteHash } from './lib/scroll/hash';
  import { ComparisonControls, SwipeDivider } from './lib/swipe';

  type View = 'journey' | 'explore' | 'list';
  const sites = allSites();
  const stops = journeySites();
  const initialSite = sites.find((site) => site.id === readSiteHash());
  let view = $state<View>(initialSite && !initialSite.journey ? 'explore' : 'journey');
  let journeyId = $state<string | null>(initialSite?.journey ? initialSite.id : null);
  let selectedId = $state<string | null>(initialSite && !initialSite.journey ? initialSite.id : null);
  let journeyY = $state<number | null>(null);
  let listReturnView = $state<'journey' | 'explore'>('journey');
  let filters = $state<CatalogFilters>({ type: '', fate: '', query: '' });
  let comparing = $state(false);
  let dividerPosition = $state(0.5);
  let scrollOpacity = $state(1);
  let reducedMotion = $state(false);
  let showThen = $state(true);
  const historicOpacity = $derived(
    comparing ? 1 : reducedMotion || view !== 'journey' ? (showThen ? 1 : 0) : scrollOpacity,
  );
  let explore = $state<Explore>();
  let listLink: HTMLAnchorElement;
  const matches = $derived(filterSites(sites, filters));
  const selected = $derived(sites.find((site) => site.id === selectedId));
  const mapView = $derived(view === 'list' ? listReturnView : view);

  function setJourneyActive(id: string) {
    journeyId = id;
    replaceSiteHash(id);
  }

  async function enterExplore(explicit = true) {
    if (view === 'journey') {
      if (!reducedMotion && !comparing) showThen = scrollOpacity >= 0.5;
      const card = document.querySelector<HTMLElement>('.journey .card.is-active');
      journeyY = card ? window.scrollY + card.getBoundingClientRect().top
        + card.offsetHeight / 2 - window.innerHeight / 2 : 0;
    }
    view = 'explore';
    replaceSiteHash(selectedId);
    await tick();
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (explicit) document.getElementById('explore-title')?.focus({ preventScroll: true });
  }

  async function returnToJourney() {
    view = 'journey';
    replaceSiteHash(journeyId);
    await tick();
    document.getElementById('journey-title')?.focus({ preventScroll: true });
  }

  async function openList(event: MouseEvent) {
    event.preventDefault();
    if (view === 'list') return;
    if (view === 'journey') journeyY = window.scrollY;
    listReturnView = view;
    view = 'list';
    await tick();
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('list-title')?.focus({ preventScroll: true });
  }

  async function closeList() {
    view = listReturnView;
    replaceSiteHash(view === 'journey' ? journeyId : selectedId);
    await tick();
    if (view === 'explore') window.scrollTo({ top: 0, behavior: 'instant' });
    listLink.focus({ preventScroll: true });
  }

  function updateFilters(next: CatalogFilters) {
    filters = next;
    if (selectedId && !filterSites(sites, next).some((site) => site.id === selectedId)) {
      selectedId = null;
      replaceSiteHash(null);
    }
  }

  async function selectSite(id: string) {
    if (!matches.some((site) => site.id === id)) return;
    if (view === 'journey') journeyY = window.scrollY;
    selectedId = id;
    view = 'explore';
    replaceSiteHash(id);
    await tick();
    window.scrollTo({ top: 0, behavior: 'instant' });
    await explore?.focusSelection();
  }

  async function closeCard() {
    selectedId = null;
    replaceSiteHash(null);
    await tick();
    document.getElementById('site-search')?.focus({ preventScroll: true });
  }

  async function routeHash() {
    const site = sites.find((item) => item.id === readSiteHash());
    filters = { type: '', fate: '', query: '' };
    if (site?.journey) {
      journeyId = site.id;
      journeyY = null;
      view = 'journey';
      await tick();
      document.querySelector<HTMLElement>(`.journey [data-site-id="${CSS.escape(site.id)}"]`)
        ?.scrollIntoView({ behavior: 'instant', block: 'center' });
    } else if (site) {
      await selectSite(site.id);
    } else {
      journeyId = null;
      journeyY = 0;
      view = 'journey';
      replaceSiteHash(null);
      await tick();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  onMount(() => {
    if (!initialSite) replaceSiteHash(null);
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updatePreference() {
      if (preference.matches && !reducedMotion && !comparing && view === 'journey') {
        showThen = scrollOpacity >= 0.5;
      }
      reducedMotion = preference.matches;
    }
    updatePreference();
    window.addEventListener('hashchange', routeHash);
    preference.addEventListener('change', updatePreference);
    return () => {
      window.removeEventListener('hashchange', routeHash);
      preference.removeEventListener('change', updatePreference);
    };
  });
</script>

<header class="site-header">
  <span>Ghosts of the Mills <span class="header-year">· 1879</span></span>
  <nav aria-label="Views">
    {#if view === 'list'}
      <button type="button" onclick={closeList}>Back to {listReturnView}</button>
    {:else if view === 'explore'}
      <button type="button" onclick={returnToJourney}>Return to journey</button>
    {/if}
    <a href="#list" onclick={openList} aria-current={view === 'list' ? 'page' : undefined} bind:this={listLink}>List view</a>
  </nav>
</header>
<main>
  <div class="map-layer" class:covered={view === 'list'} aria-hidden={view === 'list'} inert={view === 'list'}>
    <HistoricMap
      sites={mapView === 'journey' ? stops : matches}
      activeId={mapView === 'journey' ? journeyId : selectedId}
      {historicOpacity}
      comparisonPosition={comparing ? dividerPosition : null}
      interactive={mapView === 'explore'}
      clustered={mapView === 'explore' && shouldCluster(sites.length)}
      overviewSites={sites}
      onselect={selectSite}
    />
  </div>
  <Journey
    sites={stops}
    inventoryCount={sites.length}
    activeId={journeyId}
    enabled={view === 'journey'}
    restoreY={journeyY}
    onactive={setJourneyActive}
    oncomplete={enterExplore}
    onopacity={(value) => (scrollOpacity = value)}
  />
  {#if comparing && view !== 'list'}
    <div class="comparison-layer" class:exploring={view === 'explore'} class:has-selection={!!selected}>
      <SwipeDivider value={dividerPosition} onchange={(value) => (dividerPosition = value)} />
    </div>
  {/if}
  {#if view === 'explore'}
    <Explore {sites} {matches} {filters} {selected} onchange={updateFilters} onselect={selectSite} onclose={closeCard} bind:this={explore} />
  {:else if view === 'list'}
    <SiteList {sites} {matches} {filters} onchange={updateFilters} onselect={selectSite} />
  {/if}
  {#if view !== 'list'}
    <div class="chrome">
      <ComparisonControls
        {comparing}
        reducedMotion={reducedMotion || view === 'explore'}
        {showThen}
        oncompare={() => (comparing = true)}
        onresume={() => (comparing = false)}
        ontoggle={(value) => (showThen = value)}
      />
    </div>
  {/if}
</main>

<style>
  :global(html) {
    scroll-behavior: smooth;
  }

  :global(html, body, #app) {
    margin: 0;
    width: 100%;
    min-height: 100%;
  }

  :global(body) {
    background: #1a1a18;
    color: #e8e2d6;
  }

  @media (prefers-reduced-motion: reduce) {
    :global(html) {
      scroll-behavior: auto;
    }
  }

  main {
    width: 100%;
    min-height: 100%;
  }

  .site-header { position: fixed; inset: 0 0 auto; z-index: 8; display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; min-height: 3.5rem; padding: 0.5rem 1.1rem; background: rgba(26,26,24,0.96); border-bottom: 1px solid #534b3d; font-size: 0.9rem; }
  .header-year { color: #c4a35a; }
  nav { display: flex; align-items: center; gap: 0.6rem; }
  nav a { color: #e8e2d6; padding: 0.6rem; white-space: nowrap; }
  .map-layer { position: fixed; inset: 0; }
  .covered { opacity: 0; pointer-events: none; }
  .chrome { position: fixed; z-index: 5; bottom: 1.5rem; left: 1.1rem; }
  .comparison-layer { position: fixed; inset: 0; z-index: 2; pointer-events: none; }
  :global(body) { font-family: system-ui, sans-serif; }
  :global(*), :global(*::before), :global(*::after) { box-sizing: border-box; }
  :global(button), :global(input), :global(select) { font: inherit; color: #e8e2d6; background: #282823; border: 1px solid #716650; border-radius: 6px; padding: 0.6rem; min-height: 44px; }
  :global(button) { cursor: pointer; }
  :global(button:hover), :global(a:hover) { background-color: #38382e; }
  :global(:focus-visible) { outline: 2px solid #2ee6d6; outline-offset: 3px; }
  @media (max-width: 640px) {
    .site-header { padding: 0.4rem 0.6rem; font-size: 0.72rem; }
    nav { gap: 0.2rem; }
    nav button { padding: 0.4rem; }
    .header-year { display: none; }
    .chrome { bottom: 6rem; left: 0.6rem; }
    .comparison-layer :global(.handle) { bottom: 11rem; }
    .comparison-layer.exploring.has-selection :global(.handle) { top: calc(4.25rem + 30dvh + 0.5rem); bottom: auto; }
  }
</style>
