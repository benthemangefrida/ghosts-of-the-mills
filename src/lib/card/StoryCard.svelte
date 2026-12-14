<script lang="ts">
  import type { Site } from '../types/site';
  import { TYPE_LABEL } from '../types/site';

  interface Props {
    site: Site;
    active?: boolean;
    index?: number;
    total?: number;
  }

  let { site, active = false, index, total }: Props = $props();

  const yearLine = $derived.by(() => {
    const bits: string[] = [];
    if (site.opened != null) bits.push(String(site.opened));
    if (site.closed != null) bits.push(String(site.closed));
    if (bits.length === 0) return '1879 map';
    if (bits.length === 1 && site.opened == null) return `closed ${bits[0]}`;
    if (bits.length === 1) return `built ${bits[0]}`;
    return bits.join(' – ');
  });

  const confidenceNote = $derived(
    site.location_confidence === 'exact'
      ? null
      : site.location_confidence === 'approximate'
        ? 'Location approximate'
        : 'Location uncertain',
  );
</script>

<article
  class="card"
  class:is-active={active}
  data-site-id={site.id}
  aria-current={active ? 'true' : undefined}
>
  <header class="card-head">
    <p class="kicker">
      <span class="type">{TYPE_LABEL[site.type]}</span>
      <span class="sep" aria-hidden="true">·</span>
      <span class="years">{yearLine}</span>
      {#if index != null && total != null}
        <span class="pos">{index + 1} / {total}</span>
      {/if}
    </p>
    <h2 class="name">{site.name_1879}</h2>
    {#if site.owner_1879}
      <p class="owner">{site.owner_1879}</p>
    {/if}
  </header>

  {#if site.story?.trim()}
    <p class="story">{site.story}</p>
  {:else}
    <p class="story story--empty">Story forthcoming — sources on file, narrative not yet written.</p>
  {/if}

  {#if site.today_name || site.today_summary}
    <p class="today">
      <span class="today-label">Today</span>
      {#if site.today_name}<strong>{site.today_name}</strong>{/if}
      {#if site.today_summary}
        {site.today_name ? ' — ' : ''}{site.today_summary}
      {/if}
    </p>
  {/if}

  {#if confidenceNote}
    <p class="confidence">{confidenceNote}</p>
  {/if}
</article>

<style>
  .card {
    width: min(22.5rem, calc(100vw - 2.5rem));
    padding: 1.15rem 1.25rem 1.25rem;
    border-radius: 12px;
    background: rgba(26, 26, 24, 0.92);
    color: #e8e2d6;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(232, 226, 214, 0.08);
    opacity: 0.72;
    transform: translateY(0);
    transition:
      opacity 0.25s ease,
      border-color 0.25s ease,
      box-shadow 0.25s ease;
  }

  .card.is-active {
    opacity: 1;
    border-color: rgba(46, 230, 214, 0.35);
    box-shadow: 0 14px 44px rgba(0, 0, 0, 0.5);
  }

  .card-head {
    margin-bottom: 0.75rem;
  }

  .kicker {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.35rem 0.45rem;
    margin: 0 0 0.35rem;
    font-size: 0.72rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #a8a090;
  }

  .type {
    color: #c4a35a;
    font-weight: 600;
  }

  .pos {
    margin-left: auto;
    letter-spacing: 0.04em;
    text-transform: none;
    color: #7a7468;
  }

  .name {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 650;
    line-height: 1.2;
    letter-spacing: 0.01em;
  }

  .owner {
    margin: 0.35rem 0 0;
    font-size: 0.88rem;
    color: #b8b0a0;
  }

  .story {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.55;
    color: #d8d0c4;
  }

  .story--empty {
    font-style: italic;
    color: #9a9286;
  }

  .today {
    margin: 0.9rem 0 0;
    padding-top: 0.75rem;
    border-top: 1px solid rgba(232, 226, 214, 0.12);
    font-size: 0.88rem;
    line-height: 1.45;
    color: #c8c0b4;
  }

  .today-label {
    display: inline-block;
    margin-right: 0.4rem;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #2ee6d6;
  }

  .confidence {
    margin: 0.65rem 0 0;
    font-size: 0.75rem;
    color: #9a9286;
  }
</style>
