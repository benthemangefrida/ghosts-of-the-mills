<script lang="ts">
  import StoryCard from '../card/StoryCard.svelte';
  import CatalogControls from '../explore/CatalogControls.svelte';
  import type { CatalogFilters } from '../explore/catalog';
  import type { Site } from '../types/site';

  interface Props {
    sites: Site[];
    matches: Site[];
    filters: CatalogFilters;
    onchange: (filters: CatalogFilters) => void;
    onselect: (id: string) => void;
  }

  let { sites, matches, filters, onchange, onselect }: Props = $props();
</script>

<section class="list-page" aria-labelledby="list-title">
  <h1 id="list-title" tabindex="-1">All works — plain list</h1>
  <CatalogControls {sites} {filters} {onchange} matchingCount={matches.length} />
  <ul class="site-list" aria-label="Works">
    {#each matches as site (site.id)}
      <li>
        <StoryCard {site} active />
        <button type="button" onclick={() => onselect(site.id)}>Show {site.name_1879} on map</button>
      </li>
    {/each}
  </ul>
</section>

<style>
  .list-page { position: relative; z-index: 2; padding: 5rem 1.25rem 3rem; max-width: 70rem; margin: 0 auto; }
  h1 { font-size: 1.6rem; }
  .site-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr)); align-items: start; gap: 1.5rem; margin: 1rem 0 0; padding: 0; list-style: none; }
  .site-list :global(.card) { width: 100%; }
  li > button { margin-top: 0.5rem; width: 100%; text-align: left; }
</style>
