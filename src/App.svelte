<script lang="ts">
  import HistoricMap from './lib/map/HistoricMap.svelte';
</script>

<main>
  <HistoricMap />
</main>

<style>
  :global(html, body, #app) {
    margin: 0;
    width: 100%;
    height: 100%;
  }

  main {
    width: 100%;
    height: 100%;
  }
</style>
