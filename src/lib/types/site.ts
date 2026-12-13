/** Content model from the end-state spec (`content/sites.json`). */

export type SiteType = 'blast_furnace' | 'rolling_mill' | 'steel_works';
export type LocationConfidence = 'exact' | 'approximate' | 'uncertain';
export type SiteFate = 'redeveloped' | 'preserved' | 'still_industrial' | 'vacant';
export type PrintedList = 'blast_furnaces' | 'rolling_mills' | 'steel_works';

export interface SitePhoto {
  file: string;
  caption: string;
  date: string | null;
  credit: string;
  source_url: string;
  rights: string;
}

export interface JourneyPlacement {
  chapter: number;
  order: number;
}

export interface SiteCamera {
  zoom: number;
  bearing: number;
  pitch: number;
}

export interface Site {
  id: string;
  name_1879: string;
  list: PrintedList;
  list_number: number | null;
  type: SiteType;
  owner_1879: string | null;
  later_names: string[];
  /** [longitude, latitude] */
  location: [number, number];
  location_confidence: LocationConfidence;
  footprint?: number[][] | null;
  opened: number | null;
  closed: number | null;
  fate: SiteFate | null;
  today_name: string | null;
  today_summary: string | null;
  /** Card text ≤90 words; null/empty until S3 narrative is written. */
  story: string | null;
  photos: SitePhoto[];
  sources: string[];
  /** null / omitted = explore-only */
  journey: JourneyPlacement | null;
  camera: SiteCamera | null;
}

export const TYPE_LABEL: Record<SiteType, string> = {
  blast_furnace: 'Blast furnace',
  rolling_mill: 'Rolling mill',
  steel_works: 'Steel works',
};
