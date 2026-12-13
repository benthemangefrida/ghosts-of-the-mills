<script lang="ts">
  import Journey from './lib/scroll/Journey.svelte';
</script>

<main>
  <Journey />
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
</style>
