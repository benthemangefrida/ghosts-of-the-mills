<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte';
  import HistoricMap from '../map/HistoricMap.svelte';
  import StoryCard from '../card/StoryCard.svelte';
  import ProgressRail from './ProgressRail.svelte';
  import { OpacityControl } from '../swipe';
  import { journeySites, allSites } from '../data/journey';
  import { DEFAULT_HISTORIC_OPACITY } from '../map/mapConfig';
  import { readSiteHash, replaceSiteHash } from './hash';
  import type { Site } from '../types/site';

  const sites: Site[] = journeySites();
  const inventoryCount = allSites().length;

  let activeId = $state<string | null>(sites[0]?.id ?? null);
  let historicOpacity = $state(DEFAULT_HISTORIC_OPACITY);
  let scroller: HTMLElement | undefined;
  let mapComp: HistoricMap | undefined;
  let observer: IntersectionObserver | undefined;
  /** Skip observer-driven hash thrash while programmatically scrolling. */
  let suppressObserver = false;
  let bootstrapped = false;

  function setActive(id: string, opts?: { scroll?: boolean; instantMap?: boolean }) {
    if (!sites.some((s) => s.id === id)) return;
    activeId = id;
    replaceSiteHash(id);

    if (opts?.scroll && scroller) {
      const el = scroller.querySelector<HTMLElement>(`[data-site-id="${CSS.escape(id)}"]`);
      if (el) {
        suppressObserver = true;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => {
          suppressObserver = false;
        }, 600);
      }
    }

    // Map $effect also flies on activeId; instant path for deep links once ready.
    if (opts?.instantMap && mapComp) {
      const site = sites.find((s) => s.id === id);
      if (site) mapComp.flyToSite(site, { instant: true });
    }
  }

  function onRailSelect(id: string) {
    setActive(id, { scroll: true });
  }

  function bindObserver() {
    observer?.disconnect();
    if (!scroller) return;

    observer = new IntersectionObserver(
      (entries) => {
        if (suppressObserver) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (!top) return;
        const id = (top.target as HTMLElement).dataset.siteId;
        if (id && id !== activeId) {
          activeId = id;
          replaceSiteHash(id);
        }
      },
      {
        root: null,
        // Prefer the card nearest viewport center.
        rootMargin: '-35% 0px -35% 0px',
        threshold: [0.1, 0.25, 0.5, 0.75],
      },
    );

    const cards = scroller.querySelectorAll<HTMLElement>('[data-site-id]');
    for (const card of cards) observer.observe(card);
  }

  async function bootstrapFromHash() {
    await tick();
    bindObserver();
    const hashId = readSiteHash();
    if (hashId && sites.some((s) => s.id === hashId)) {
      setActive(hashId, { scroll: true, instantMap: true });
    } else if (sites[0]) {
      replaceSiteHash(sites[0].id);
      activeId = sites[0].id;
    }
    bootstrapped = true;
  }

  function onHashChange() {
    if (!bootstrapped) return;
    const hashId = readSiteHash();
    if (hashId && hashId !== activeId && sites.some((s) => s.id === hashId)) {
      setActive(hashId, { scroll: true });
    }
  }

  onMount(() => {
    void bootstrapFromHash();
    window.addEventListener('hashchange', onHashChange);
  });

  onDestroy(() => {
    observer?.disconnect();
    window.removeEventListener('hashchange', onHashChange);
  });
</script>

<div class="journey">
  <div class="map-layer" aria-hidden="false">
    <HistoricMap bind:this={mapComp} {sites} {activeId} {historicOpacity} />
  </div>

  <div class="scrim" aria-hidden="true"></div>

  <div class="scroller" bind:this={scroller}>
    <header class="intro">
      <p class="eyebrow">Pittsburgh · 1879</p>
      <h1>Ghosts of the Mills</h1>
      <p>
        A scroll through iron and steel works on the 1879 Iron Age map. The camera follows each card
        along the rivers — then fades toward the city that replaced them.
      </p>
      <p class="meta">
        Guided journey: {sites.length} stops · {inventoryCount} works on the sheet inventory
      </p>
    </header>

    {#each sites as site, index (site.id)}
      <section class="step">
        <StoryCard {site} {index} total={sites.length} active={site.id === activeId} />
      </section>
    {/each}

    <footer class="outro">
      <p>
        End of the seed journey ({sites.length} stops). {inventoryCount} works from the 1879 printed
        lists are in the inventory; stories and explore mode come next.
      </p>
    </footer>
  </div>

  <div class="chrome">
    <OpacityControl bind:value={historicOpacity} />
  </div>

  {#if sites.length > 0}
    <ProgressRail {sites} {activeId} onselect={onRailSelect} />
  {/if}
</div>

<style>
  .journey {
    position: relative;
    width: 100%;
    min-height: 100%;
  }

  .map-layer {
    position: fixed;
    inset: 0;
    z-index: 0;
    width: 100%;
    height: 100%;
    pointer-events: auto;
  }

  .scrim {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      rgba(18, 18, 16, 0.55) 0%,
      rgba(18, 18, 16, 0.2) 28%,
      rgba(18, 18, 16, 0) 48%
    );
  }

  .scroller {
    position: relative;
    z-index: 2;
    width: 100%;
    pointer-events: none;
  }

  .intro,
  .outro,
  .step {
    display: flex;
    align-items: center;
    min-height: 100vh;
    min-height: 100dvh;
    padding: 2rem 1.25rem;
    box-sizing: border-box;
  }

  .intro,
  .outro {
    pointer-events: none;
  }

  .step {
    /* Cards receive pointer events; empty map side stays pannable underneath. */
    pointer-events: none;
  }

  .step :global(.card) {
    pointer-events: auto;
  }

  .intro .eyebrow {
    margin: 0 0 0.4rem;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #c4a35a;
    text-shadow: 0 1px 12px rgba(0, 0, 0, 0.5);
  }

  .intro h1 {
    margin: 0 0 0.5rem;
    max-width: 22rem;
    font-family: system-ui, sans-serif;
    font-size: 1.75rem;
    font-weight: 650;
    color: #e8e2d6;
    text-shadow: 0 2px 16px rgba(0, 0, 0, 0.55);
  }

  .intro p,
  .outro p {
    margin: 0;
    max-width: 22rem;
    font-family: system-ui, sans-serif;
    font-size: 1rem;
    line-height: 1.5;
    color: #c8c0b4;
    text-shadow: 0 1px 12px rgba(0, 0, 0, 0.5);
  }

  .intro .meta {
    margin-top: 0.75rem;
    font-size: 0.82rem;
    color: #9a9286;
  }

  .outro {
    min-height: 55vh;
  }

  .chrome {
    position: fixed;
    z-index: 4;
    left: 1.1rem;
    bottom: 1.1rem;
    pointer-events: none;
  }

  .chrome :global(.opacity-control) {
    pointer-events: auto;
  }

  @media (max-width: 640px) {
    .chrome {
      left: 50%;
      transform: translateX(-50%);
      bottom: 0.85rem;
    }
  }
</style>
