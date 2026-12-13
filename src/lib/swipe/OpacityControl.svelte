<script lang="ts">
  interface Props {
    /** Historic raster opacity 0–1. */
    value?: number;
    onchange?: (value: number) => void;
  }

  let { value = $bindable(0.72), onchange }: Props = $props();

  function onInput(e: Event) {
    const next = Number((e.currentTarget as HTMLInputElement).value) / 100;
    value = next;
    onchange?.(next);
  }
</script>

<div class="opacity-control" role="group" aria-label="Then and now map blend">
  <span class="label now" aria-hidden="true">Now</span>
  <input
    class="slider"
    type="range"
    min="0"
    max="100"
    step="1"
    value={Math.round(value * 100)}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(value * 100)}
    aria-label="Historic map opacity"
    oninput={onInput}
  />
  <span class="label then" aria-hidden="true">1879</span>
</div>

<style>
  .opacity-control {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.45rem 0.7rem;
    border-radius: 999px;
    background: rgba(26, 26, 24, 0.88);
    border: 1px solid rgba(232, 226, 214, 0.12);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    pointer-events: auto;
  }

  .label {
    font-size: 0.68rem;
    font-weight: 650;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #a8a090;
    user-select: none;
  }

  .label.then {
    color: #c4a35a;
  }

  .slider {
    width: 7.5rem;
    height: 0.35rem;
    margin: 0;
    accent-color: #2ee6d6;
    cursor: pointer;
  }

  .slider:focus-visible {
    outline: 2px solid #2ee6d6;
    outline-offset: 3px;
  }
</style>
