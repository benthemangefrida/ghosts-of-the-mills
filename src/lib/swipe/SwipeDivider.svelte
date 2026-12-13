<script lang="ts">
  import { onDestroy } from 'svelte';

  interface Props {
    value: number;
    onchange: (value: number) => void;
  }

  let { value, onchange }: Props = $props();
  let root: HTMLDivElement;
  let handle: HTMLDivElement;
  let pointerId: number | null = null;
  const percent = $derived(Math.round(value * 100));

  function setFromPointer(event: PointerEvent) {
    const bounds = root.getBoundingClientRect();
    if (bounds.width > 0) {
      onchange(Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)));
    }
  }

  function startDrag(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    handle.focus({ preventScroll: true });
    pointerId = event.pointerId;
    handle.setPointerCapture(pointerId);
  }

  function moveDrag(event: PointerEvent) {
    if (event.pointerId !== pointerId) return;
    setFromPointer(event);
  }

  function endDrag() {
    const previous = pointerId;
    pointerId = null;
    if (previous !== null && handle.hasPointerCapture(previous)) {
      handle.releasePointerCapture(previous);
    }
  }

  function onKeydown(event: KeyboardEvent) {
    let next = value;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        next -= 0.01;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        next += 0.01;
        break;
      case 'PageDown':
        next -= 0.1;
        break;
      case 'PageUp':
        next += 0.1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    onchange(Math.max(0, Math.min(1, next)));
  }

  onDestroy(endDrag);
</script>

<div class="swipe-divider" bind:this={root} style:--divider-position={`${value * 100}%`}>
  <div class="line" aria-hidden="true"></div>
  <div
    class="handle"
    bind:this={handle}
    role="slider"
    tabindex="0"
    aria-label="Then/now divider"
    aria-orientation="horizontal"
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuenow={percent}
    aria-valuetext={`${percent}% historic map`}
    onpointerdown={startDrag}
    onpointermove={moveDrag}
    onpointerup={endDrag}
    onpointercancel={endDrag}
    onlostpointercapture={endDrag}
    onkeydown={onKeydown}
  >
    <span aria-hidden="true">↔</span>
  </div>
</div>

<style>
  .swipe-divider {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .line {
    position: fixed;
    z-index: 1;
    top: 0;
    bottom: 0;
    left: var(--divider-position);
    width: 2px;
    background: #e8e2d6;
    box-shadow: 0 0 6px rgba(0, 0, 0, 0.7);
  }

  .handle {
    position: fixed;
    z-index: 3;
    left: clamp(24px, var(--divider-position), calc(100% - 24px));
    bottom: 7.5rem;
    transform: translateX(-50%);
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    box-sizing: border-box;
    border: 2px solid #e8e2d6;
    border-radius: 50%;
    background: #1a1a18;
    color: #e8e2d6;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
    font: 1.5rem system-ui, sans-serif;
    cursor: ew-resize;
    touch-action: none;
    user-select: none;
    pointer-events: auto;
  }

  .handle:focus-visible {
    outline: 3px solid #2ee6d6;
    outline-offset: 4px;
  }
</style>
