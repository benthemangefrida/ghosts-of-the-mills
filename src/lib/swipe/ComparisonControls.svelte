<script lang="ts">
  interface Props {
    comparing: boolean;
    reducedMotion: boolean;
    showThen: boolean;
    oncompare: () => void;
    onresume: () => void;
    ontoggle: (showThen: boolean) => void;
  }

  let { comparing, reducedMotion, showThen, oncompare, onresume, ontoggle }: Props = $props();
</script>

<div class="comparison-controls" role="group" aria-label="Then and now map">
  {#if reducedMotion && !comparing}
    <div class="toggles" role="group" aria-label="Map era">
      <button class="era" aria-pressed={showThen} onclick={() => ontoggle(true)}>Then</button>
      <button class="era" aria-pressed={!showThen} onclick={() => ontoggle(false)}>Now</button>
    </div>
  {:else}
    <span class="mode">{comparing ? '1879 | Now' : 'Scroll to fade'}</span>
  {/if}
  <button class="action" onclick={() => (comparing ? onresume() : oncompare())}>
    {comparing ? 'Resume story' : 'Compare maps'}
  </button>
</div>

<style>
  .comparison-controls {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.35rem 0.5rem 0.35rem 0.75rem;
    border: 1px solid rgba(232, 226, 214, 0.2);
    border-radius: 12px;
    background: rgba(26, 26, 24, 0.95);
    color: #e8e2d6;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    font-family: system-ui, sans-serif;
    pointer-events: auto;
  }

  .mode {
    font-size: 0.75rem;
    white-space: nowrap;
    color: #c4a35a;
  }

  .toggles {
    display: flex;
    gap: 0.2rem;
  }

  button {
    min-height: 44px;
    padding: 0.5rem 0.65rem;
    border: 1px solid transparent;
    border-radius: 8px;
    font: inherit;
    font-size: 0.8rem;
    color: inherit;
    cursor: pointer;
  }

  .action {
    background: #2b4a44;
  }

  .era {
    min-width: 44px;
    background: transparent;
  }

  .era[aria-pressed='true'] {
    border-color: #c4a35a;
    color: #c4a35a;
  }

  button:focus-visible {
    outline: 2px solid #2ee6d6;
    outline-offset: 3px;
  }
</style>
