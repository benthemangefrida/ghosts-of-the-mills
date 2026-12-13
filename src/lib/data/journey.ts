import rawSites from '../../../content/sites.json';
import type { Site } from '../types/site';

const sites = rawSites as unknown as Site[];

/** All records (explore + journey). */
export function allSites(): Site[] {
  return sites;
}

/** Guided-journey sites only, ordered by chapter then order. */
export function journeySites(): Site[] {
  return sites
    .filter((s): s is Site & { journey: NonNullable<Site['journey']> } => s.journey != null)
    .sort((a, b) => {
      if (a.journey.chapter !== b.journey.chapter) {
        return a.journey.chapter - b.journey.chapter;
      }
      return a.journey.order - b.journey.order;
    });
}

export function siteById(id: string): Site | undefined {
  return sites.find((s) => s.id === id);
}
