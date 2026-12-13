/** Default fly-to length (spec: 2–3 seconds eased). */
export const FLY_DURATION_MS = 2500;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function flyDurationMs(): number {
  return prefersReducedMotion() ? 0 : FLY_DURATION_MS;
}
