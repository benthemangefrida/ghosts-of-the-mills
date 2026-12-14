<script lang="ts">
  import { tick, untrack } from 'svelte';
  import StoryCard from '../card/StoryCard.svelte';
  import ProgressRail from './ProgressRail.svelte';
  import { prefersReducedMotion } from '../map/motion';
  import type { Site } from '../types/site';

  interface Props {
    sites: Site[];
    inventoryCount: number;
    activeId: string | null;
    enabled: boolean;
    restoreY: number | null;
    onactive: (id: string) => void;
    oncomplete: (explicit: boolean) => void;
    onopacity: (value: number) => void;
  }
  let { sites, inventoryCount, activeId, enabled, restoreY, onactive, oncomplete, onopacity }: Props = $props();
  let scroller: HTMLElement | undefined;
  let outro: HTMLElement;
  let progressFrame: number | undefined;

  function updateScrollOpacity() {
    progressFrame = undefined;
    const card = activeId
      ? scroller?.querySelector<HTMLElement>(`[data-site-id="${CSS.escape(activeId)}"]`)
      : undefined;
    if (!card) {
      onopacity(1);
      return;
    }
    const bounds = card.getBoundingClientRect();
    const height = window.innerHeight;
    const center = bounds.top + bounds.height / 2;
    const progress = Math.max(0, Math.min(1, (0.65 * height - center) / (0.3 * height)));
    onopacity(1 - progress);
  }

  function scheduleProgress() {
    if (progressFrame === undefined) progressFrame = requestAnimationFrame(updateScrollOpacity);
  }

  function onRailSelect(id: string) {
    onactive(id);
    scroller?.querySelector<HTMLElement>(`[data-site-id="${CSS.escape(id)}"]`)
      ?.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'center' });
  }

  $effect(() => {
    if (!enabled) return;
    activeId;
    scheduleProgress();
  });

  $effect(() => {
    if (!enabled) return;
    window.addEventListener('scroll', scheduleProgress, { passive: true });
    window.addEventListener('resize', scheduleProgress);
    return () => {
      window.removeEventListener('scroll', scheduleProgress);
      window.removeEventListener('resize', scheduleProgress);
      if (progressFrame !== undefined) cancelAnimationFrame(progressFrame);
      progressFrame = undefined;
    };
  });

  $effect(() => {
    if (!enabled) return;
    let canceled = false;
    let observer: IntersectionObserver | undefined;
    let completion: IntersectionObserver | undefined;
    let frame = 0;
    untrack(async () => {
      await tick();
      if (canceled) return;
      if (restoreY != null) {
        window.scrollTo({ top: restoreY, behavior: 'instant' });
      } else if (activeId) {
        scroller?.querySelector<HTMLElement>(`[data-site-id="${CSS.escape(activeId)}"]`)
          ?.scrollIntoView({ behavior: 'instant', block: 'center' });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      frame = requestAnimationFrame(() => {
        if (canceled || !scroller) return;
        observer = new IntersectionObserver((entries) => {
          if (canceled) return;
          const top = entries.filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          const id = (top?.target as HTMLElement | undefined)?.dataset.siteId;
          if (id && id !== activeId) onactive(id);
        }, { rootMargin: '-35% 0px -35% 0px', threshold: [0.1, 0.25, 0.5, 0.75] });
        for (const card of scroller.querySelectorAll('[data-site-id]')) observer.observe(card);
        completion = new IntersectionObserver((entries) => {
          const usingControl = document.activeElement?.matches('a, button, input, select, textarea');
          if (!canceled && !usingControl && entries.some((entry) => entry.isIntersecting)) oncomplete(false);
        }, { rootMargin: '-45% 0px -45% 0px' });
        completion.observe(outro);
      });
    });
    return () => {
      canceled = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      completion?.disconnect();
    };
  });
</script>

<div class="journey" hidden={!enabled}>
  <div class="scrim" aria-hidden="true"></div>

  <div class="scroller" bind:this={scroller}>
    <header class="intro">
      <p class="eyebrow">Pittsburgh · 1879</p>
      <h1 id="journey-title" tabindex="-1">Ghosts of the Mills</h1>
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

    <footer class="outro" bind:this={outro}>
      <div>
        <p>
          Beyond the journey: explore all {inventoryCount} works in the current 1879 inventory.
        </p>
        <button type="button" onclick={() => oncomplete(true)}>Explore all works</button>
      </div>
    </footer>
  </div>

  {#if enabled && sites.length > 0}
    <ProgressRail {sites} {activeId} onselect={onRailSelect} />
  {/if}
</div>

<style>
  .journey {
    position: relative;
    width: 100%;
    min-height: 100%;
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
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    pointer-events: none;
  }

  .step {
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
    min-height: 100dvh;
  }

  .outro button {
    margin-top: 1rem;
    pointer-events: auto;
  }

  @media (max-width: 640px) {
    .step :global(.card) { width: calc(100vw - 5.25rem); }
  }
</style>
