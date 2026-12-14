<script lang="ts">
  import { TYPE_LABEL, type Site } from '../types/site';
  import { FATE_LABEL, fateCounts, type CatalogFilters } from './catalog';

  interface Props {
    sites: Site[];
    matchingCount: number;
    filters: CatalogFilters;
    onchange: (filters: CatalogFilters) => void;
  }

  let { sites, matchingCount, filters, onchange }: Props = $props();
  const counts = $derived(fateCounts(sites));
</script>

<p class="inventory-summary">
  Of {sites.length} works in the 1879 inventory:
  {counts.redeveloped} redeveloped, {counts.preserved} preserved,
  {counts.still_industrial} still industrial, {counts.vacant} vacant,
  {counts.unknown} unknown.
</p>

<div class="filters">
  <label class="search">
    Search names
    <input
      id="site-search"
      type="search"
      placeholder="Past or present name"
      value={filters.query}
      oninput={(event) => onchange({ ...filters, query: event.currentTarget.value })}
    />
  </label>
  <label>
    Type
    <select
      value={filters.type}
      onchange={(event) => onchange({ ...filters, type: event.currentTarget.value as CatalogFilters['type'] })}
    >
      <option value="">All types</option>
      {#each Object.entries(TYPE_LABEL) as [value, label]}
        <option {value}>{label}</option>
      {/each}
    </select>
  </label>
  <label>
    Fate
    <select
      value={filters.fate}
      onchange={(event) => onchange({ ...filters, fate: event.currentTarget.value as CatalogFilters['fate'] })}
    >
      <option value="">All fates</option>
      {#each Object.entries(FATE_LABEL) as [value, label]}
        <option {value}>{label}</option>
      {/each}
    </select>
  </label>
</div>
<div class="result-status">
  <p role="status">{matchingCount} matching {matchingCount === 1 ? 'work' : 'works'}</p>
  <button type="button" onclick={() => onchange({ type: '', fate: '', query: '' })}>Reset</button>
</div>
{#if matchingCount === 0}
  <p class="empty">No works match. Try another name or reset the filters.</p>
{/if}

<style>
  .inventory-summary { margin: 0 0 1rem; color: #c8c0b4; font-size: 0.82rem; line-height: 1.5; }
  .filters { display: grid; grid-template-columns: 1fr 1fr; gap: 0.7rem; }
  label { display: grid; gap: 0.3rem; font-size: 0.78rem; color: #c4a35a; }
  .search { grid-column: 1 / -1; }
  input, select { min-width: 0; width: 100%; }
  .result-status { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .result-status p, .empty { font-size: 0.82rem; line-height: 1.5; }
  .result-status button { padding: 0.25rem 0.65rem; min-height: 2.25rem; }
</style>
