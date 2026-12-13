/** Site deep links use URL hash only; updates never push history. */

export function readSiteHash(): string | null {
  const raw = window.location.hash.replace(/^#/, '').trim();
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/** Replace the hash without creating a history entry (back leaves the page). */
export function replaceSiteHash(siteId: string | null): void {
  const url = new URL(window.location.href);
  if (siteId) {
    url.hash = siteId;
  } else {
    url.hash = '';
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next === current) return;
  window.history.replaceState(window.history.state, '', next);
}
