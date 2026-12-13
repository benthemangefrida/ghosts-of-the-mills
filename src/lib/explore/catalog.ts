import type { Site, SiteFate, SiteType } from '../types/site';

export type FateFilter = SiteFate | 'unknown' | '';

export interface CatalogFilters {
  type: SiteType | '';
  fate: FateFilter;
  query: string;
}

export const FATE_LABEL: Record<SiteFate | 'unknown', string> = {
  redeveloped: 'Redeveloped',
  preserved: 'Preserved',
  still_industrial: 'Still industrial',
  vacant: 'Vacant',
  unknown: 'Unknown',
};

export function filterSites(sites: Site[], filters: CatalogFilters): Site[] {
  const query = filters.query.trim().toLowerCase();
  return sites.filter((site) =>
    (!filters.type || site.type === filters.type)
    && (!filters.fate || (site.fate ?? 'unknown') === filters.fate)
    && (!query || [site.name_1879, ...site.later_names, site.today_name]
      .some((name) => name?.toLowerCase().includes(query))),
  );
}

export function fateCounts(sites: Site[]): Record<SiteFate | 'unknown', number> {
  const counts = { redeveloped: 0, preserved: 0, still_industrial: 0, vacant: 0, unknown: 0 };
  for (const site of sites) counts[site.fate ?? 'unknown'] += 1;
  return counts;
}

export function shouldCluster(catalogSize: number): boolean {
  return catalogSize > 60;
}
