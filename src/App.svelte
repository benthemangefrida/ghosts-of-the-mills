<script lang="ts">
  // Scaffold shell. Stages 1–8 fill map, scroll, cards, explore.
</script>

<main class="shell">
  <header>
    <h1>Ghosts of the Mills</h1>
    <p>
      A scroll-driven story of Pittsburgh’s 1879 iron and steel works. Build stages
      live in the repo README and Linear project.
    </p>
  </header>
</main>

<style>
  :global(html, body, #app) {
    margin: 0;
    min-height: 100%;
  }

  .shell {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 2rem;
    font-family: Georgia, 'Times New Roman', serif;
    background: #1a1a18;
    color: #e8e2d6;
  }

  header {
    max-width: 32rem;
  }

  h1 {
    font-weight: 400;
    letter-spacing: 0.02em;
    margin: 0 0 0.75rem;
  }

  p {
    margin: 0;
    line-height: 1.5;
    color: #b8b0a0;
  }
</style>
