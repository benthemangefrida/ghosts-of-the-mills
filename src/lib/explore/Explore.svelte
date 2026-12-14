<script lang="ts">
  import { tick } from 'svelte';
  import StoryCard from '../card/StoryCard.svelte';
  import type { Site } from '../types/site';
  import CatalogControls from './CatalogControls.svelte';
  import type { CatalogFilters } from './catalog';

  interface Props {
    sites: Site[];
    matches: Site[];
    filters: CatalogFilters;
    selected: Site | undefined;
    onchange: (filters: CatalogFilters) => void;
    onselect: (id: string) => void;
    onclose: () => void;
  }

  let { sites, matches, filters, selected, onchange, onselect, onclose }: Props = $props();
  let selectionPanel = $state<HTMLElement>();

  export async function focusSelection() {
    await tick();
    selectionPanel?.focus({ preventScroll: true });
  }
</script>

<aside class="catalog-panel" class:has-selection={!!selected} aria-labelledby="explore-title">
  <h1 id="explore-title" tabindex="-1">Explore the works</h1>
  <CatalogControls {sites} {filters} onchange={onchange} matchingCount={matches.length} />
  {#if filters.query.trim() && matches.length}
    <ul class="search-results" aria-label="Name search results">
      {#each matches as site (site.id)}
        <li><button type="button" onclick={() => onselect(site.id)}>{site.name_1879}</button></li>
      {/each}
    </ul>
  {:else if matches.length}
    <p class="hint">Select a marker, or search a past or present name. The list view has every card.</p>
  {/if}
</aside>

{#if selected}
  <section class="selection-panel" aria-label="Selected works" tabindex="-1" bind:this={selectionPanel}>
    <button class="close" type="button" onclick={onclose}>Close card</button>
    <StoryCard site={selected} active />
  </section>
{/if}

<style>
  .catalog-panel { position: fixed; z-index: 3; top: 4.5rem; left: 1.25rem; width: min(23rem, calc(100vw - 2.5rem)); max-height: calc(100dvh - 10rem); overflow: auto; padding: 1.1rem; background: rgba(26,26,24,0.96); border: 1px solid #534b3d; border-radius: 12px; }
  h1 { margin: 0 0 0.75rem; font-size: 1.35rem; }
  .hint { margin: 0; font-size: 0.8rem; color: #b8b0a0; line-height: 1.5; }
  .search-results { margin: 0; padding: 0; list-style: none; display: grid; gap: 0.4rem; }
  .search-results button { width: 100%; text-align: left; }
  .selection-panel { position: fixed; z-index: 4; right: 4.5rem; bottom: 3rem; max-height: calc(100dvh - 8rem); overflow: auto; border-radius: 12px; background: #1a1a18; }
  .close { position: sticky; top: 0.5rem; z-index: 1; display: block; margin: 0.65rem 0.65rem 0.5rem auto; }
  .selection-panel :global(.card) { max-width: 100%; }
  @media (max-width: 640px) {
    .catalog-panel { top: 4.25rem; left: 0.6rem; width: calc(100vw - 4.25rem); max-height: 55dvh; padding: 0.8rem; }
    .catalog-panel.has-selection { max-height: 30dvh; }
    .selection-panel { left: 0.6rem; right: 0.6rem; bottom: 10.5rem; max-height: 28dvh; }
    .selection-panel :global(.card) { width: 100%; }
  }
</style>
