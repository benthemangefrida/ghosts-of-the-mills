<script lang="ts">
  import type { Site } from '../types/site';

  interface Props {
    sites: Site[];
    activeId: string | null;
    onselect: (siteId: string) => void;
  }

  let { sites, activeId, onselect }: Props = $props();

  const activeIndex = $derived(sites.findIndex((s) => s.id === activeId));
</script>

<nav class="rail" aria-label="Journey progress">
  <div class="line" aria-hidden="true"></div>
  <ol class="dots">
    {#each sites as site, i (site.id)}
      <li>
        <button
          type="button"
          class="dot"
          class:is-active={site.id === activeId}
          class:is-past={activeIndex >= 0 && i < activeIndex}
          aria-label="{site.name_1879} ({i + 1} of {sites.length})"
          aria-current={site.id === activeId ? 'step' : undefined}
          title={site.name_1879}
          onclick={() => onselect(site.id)}
        ><span aria-hidden="true"></span></button>
      </li>
    {/each}
  </ol>
</nav>

<style>
  .rail {
    position: fixed;
    z-index: 5;
    top: 50%;
    right: 1.1rem;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    padding: 0.75rem 0.35rem;
    pointer-events: auto;
    max-height: calc(100dvh - 10rem);
    overflow-y: auto;
  }

  .line {
    position: absolute;
    left: 50%;
    top: 0.9rem;
    bottom: 0.9rem;
    width: 2px;
    transform: translateX(-50%);
    border-radius: 1px;
    background: linear-gradient(
      180deg,
      rgba(196, 163, 90, 0.15),
      rgba(196, 163, 90, 0.55),
      rgba(196, 163, 90, 0.15)
    );
  }

  .dots {
    position: relative;
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .dot {
    width: 44px;
    height: 44px;
    padding: 0;
    display: grid;
    place-items: center;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .dot span {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid rgba(232, 226, 214, 0.45);
    background: rgba(26, 26, 24, 0.9);
    transition:
      transform 0.2s ease,
      background 0.2s ease,
      border-color 0.2s ease;
  }

  .dot:hover span {
    border-color: #e8e2d6;
    transform: scale(1.15);
  }

  .dot:focus-visible {
    outline: 2px solid #2ee6d6;
    outline-offset: 3px;
  }

  .dot.is-past span {
    background: rgba(196, 163, 90, 0.7);
    border-color: rgba(196, 163, 90, 0.9);
  }

  .dot.is-active span {
    background: #2ee6d6;
    border-color: #0a2a28;
    transform: scale(1.25);
    box-shadow: 0 0 0 3px rgba(46, 230, 214, 0.35);
  }

  @media (max-width: 640px) {
    .rail { right: 0.2rem; }
  }
</style>
