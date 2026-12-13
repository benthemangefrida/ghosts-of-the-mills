# Ghosts of the Mills: end-state spec

Dec 13, 2026 · @Benjamin Mangefrida

## Summary

Ghosts of the Mills is a single-page, scroll-driven web story that carries a reader along Pittsburgh's rivers from one 19th-century iron or steel works to the next, and shows what stands on each site today.

The spine is an 1879 map of the city's furnaces, rolling mills and steel works, laid over a modern map. As the reader scrolls, the camera flies from site to site, the old map dissolves into the present, and a short card tells what the works was and what replaced it.

It is a personal project. The point is a polished, shareable piece where most of the effort goes into map motion, transitions and typography. It is a static site with no backend, no accounts and no paid services.

This document describes the finished product. Technical choices in it are proposals, marked as such, and can be swapped without changing the experience.

## The experience

A visitor moves through four parts in order: an opening, a guided journey, an epilogue, and a free-explore map.

### Opening

The 1879 map fills the screen, slightly desaturated, with the title, a two-sentence premise and a scroll cue. Nothing else is on screen. First scroll tilts the camera and begins the journey.

### Guided journey

The map stays pinned to the full viewport. Story cards scroll over it. Each card is one works.

```
+--------------------------------------------------------------+
|  [progress rail: river line with a dot per site]             |
|                                                              |
|  +--------------------+                                      |
|  | ROLLING MILL  1879 |          ( 1879 map fading to        |
|  | American Iron Works|            the present-day map       |
|  | [archival photo]   |            under a pulsing           |
|  | 80-word story      |            site marker )             |
|  | TODAY: SouthSide   |                                      |
|  | Works              |                         [then | now] |
|  +--------------------+                                      |
+--------------------------------------------------------------+
```

- **Camera.** When a card enters, the camera flies to its site in 2 to 3 seconds, eased, following the river rather than cutting across land. Each site has its own zoom, bearing and pitch.
- **Then to now.** While a card is in view, scroll position drives a cross-fade from the 1879 map to the present-day map around the site. Scrolling back reverses it.
- **Swipe control.** A draggable then/now divider is available at any time for readers who want to compare by hand.
- **Card content.** Type of works, name as printed in 1879, owner, years active, one archival photo with caption and credit, a story of 90 words or fewer, and a "Today" line naming what occupies the site.
- **Location honesty.** If a site's position is approximate, the marker is drawn as a soft circle and the card says so.
- **Progress rail.** A thin river-shaped line with one dot per site shows position. Clicking a dot jumps to that site.
- **Deep links.** Every site has its own URL fragment, so a reader can share a single works.

### Order of the journey

The journey follows the water in three chapters, 12 to 16 sites in total, chosen from the works listed on the 1879 map.

1. Down the Allegheny to the Point.
2. Across to the South Side.
3. Up the Monongahela to the eastern edge of the 1879 sheet.

### Epilogue: after the map

The largest and best-known works sit outside the 1879 main sheet or were built after it. Homestead, Carrie Furnaces and Edgar Thomson get a short closing chapter on the modern map alone, with no historic overlay. The chapter says plainly why the old map stops.

### Explore mode

After the last card the map unlocks. Every works listed on the 1879 map appears as a marker, including those not in the guided journey.

- Filter by type: blast furnace, rolling mill, steel works.
- Filter by fate: redeveloped, preserved, still industrial, vacant.
- Search by name, past or present.
- A single summary line computed from the data: of N works in 1879, how many fall into each fate.
- Selecting a marker opens the same card used in the journey.

### On a phone

Cards become a bottom sheet covering the lower 40 percent of the screen. The map stays interactive above it. The swipe control and progress rail remain, scaled for touch.

### Accessibility

- With reduced motion set, flights become instant cuts and the cross-fade becomes a toggle.
- The whole journey works by keyboard: next, previous, toggle then/now.
- A plain list view of all sites with the same card content is reachable from the header, for screen readers and for anyone the map does not serve.

## Scope

The project is finished when one reader can scroll from the opening to explore mode on a phone or a laptop and every fact on screen traces to a source.

### Goals

- Map motion and transitions that feel deliberate and smooth, at 50 frames per second or better on a mid-range phone.
- A complete, sourced record for every works listed on the 1879 map.
- A guided journey of 12 to 16 sites that reads in under 10 minutes.
- A site that loads from static files and costs nothing to host.

### Non-goals

- No backend, database, accounts, comments or user submissions.
- No content management system. Content lives in files in the repository.
- No 3D buildings or terrain in the first version.
- Not a full history of steel or of labor in Pittsburgh. Each card covers one site.
- No coverage beyond the 1879 map's works plus the three epilogue sites.

### Anti-goals

These make the project a failure even if it runs.

- A fact, date or location presented as certain when it was guessed.
- A photo shown without a credit, or with unclear reuse rights.
- Scroll behavior that fights the reader: hijacked scroll speed, trapped scrolling, or a back button that does not work.
- A map that needs a paid API key to load.
- A first screen that takes more than 3 seconds to appear on a 4G connection.

## Data sources

Five sources cover the whole project. The 1879 map is confirmed public and georeferenced; photo rights and image access still need a per-item check.

| Source | Used for | Known | To confirm |
| --- | --- | --- | --- |
| [1879 map of furnaces, rolling mills and steel works](https://geodata.libraries.mit.edu/record/gisogm:edu.harvard:c54ec7c6f2de) (Chilton Co., hosted by Harvard Map Collection) | The historic overlay and the master list of sites | Georeferenced GeoTIFF, public access. Pennsylvania South State Plane NAD 1983, feet. Scale about 1:33,800. Covers roughly -80.082 to -79.913 longitude and 40.385 to 40.523 latitude, with an inset reaching McKeesport. Three printed lists: blast furnaces, rolling mills, steel works. | That the file downloads from the [Harvard Geospatial Library record](https://hgl.harvard.edu/catalog/harvard-g3824-p6h1-1879-m3), its reuse terms, and how many works the lists name. |
| [Historic Pittsburgh](https://historicpittsburgh.org/collections) (University of Pittsburgh and partners) | Archival photos for cards | Holds industrial photo collections, including Homestead Steel Works images from the 1880s to the 1970s. Metadata is open for reuse. The [FAQ](https://www.historicpittsburgh.org/faq) says most content is public domain, some rights are retained by owning institutions, and access is for educational, non-commercial and private research use. | Rights statement on each chosen image. Whether images can be fetched programmatically; if not, about 30 are downloaded by hand. |
| [Carnegie Library Iron & Steel Heritage Collection](https://carnegielibrary.org/?p=47407) | Second source for photos and period descriptions | Digitized books, journals, photographs and trade catalogs. | Rights per image. |
| [Western Pennsylvania Brownfields Center case studies](https://www.cmu.edu/steinbrenner/brownfields/case-studies/index.html) (Carnegie Mellon) and [URA brownfield projects](https://www.ura.org/pages/brownfield-projects) | The "Today" line and closure dates | Case studies exist for SouthSide Works, The Waterfront, Carrie Furnace, Pittsburgh Technology Center and others. | Current status of each site at build time. Redevelopment is ongoing at several. |
| [WPRDC open data API](https://www.github.com/WPRDC/WPRDC-data-API-overview) | Optional: neighborhood boundaries and present-day parcels | Free CKAN API with SQL queries, no key. | Which tables to use, if any. |

The present-day basemap comes from an OpenStreetMap-based tile source that needs no paid key. The choice of provider is left to the builder.

Every photo and every fact stored in the project carries the URL it came from.

## Data model

All content lives in one file, `sites.json`, with one record per works. The page renders entirely from it, so adding or correcting a site never touches code.

| Field | Meaning |
| --- | --- |
| `id` | URL-safe slug, used for deep links |
| `name_1879` | Name exactly as printed on the map |
| `list`, `list_number` | Which printed list the works is on, and its number there |
| `type` | `blast_furnace`, `rolling_mill` or `steel_works` |
| `owner_1879` | Firm named on the map |
| `later_names` | Names the works went by afterward |
| `location` | Longitude and latitude of the marker |
| `location_confidence` | `exact`, `approximate` or `uncertain` |
| `footprint` | Optional polygon of the works' extent |
| `opened`, `closed` | Years; empty when unknown, never guessed |
| `fate` | `redeveloped`, `preserved`, `still_industrial` or `vacant` |
| `today_name`, `today_summary` | What occupies the site now, in one sentence |
| `story` | Card text, 90 words or fewer |
| `photos` | List of file, caption, date, credit, source URL, rights statement |
| `sources` | URLs backing every fact in the record |
| `journey` | Chapter and position in the guided journey, or empty for explore-only sites |
| `camera` | Zoom, bearing and pitch for the fly-to |

An example record. Values are illustrative and must be replaced by researched ones.

```json
{
  "id": "american-iron-works",
  "name_1879": "American Iron Works",
  "list": "rolling_mills",
  "list_number": 1,
  "type": "rolling_mill",
  "owner_1879": "Jones & Laughlins",
  "later_names": ["J&L Pittsburgh Works", "LTV South Side Works"],
  "location": [-79.965, 40.428],
  "location_confidence": "approximate",
  "opened": null,
  "closed": 1985,
  "fate": "redeveloped",
  "today_name": "SouthSide Works",
  "today_summary": "A 123-acre mixed-use riverfront district.",
  "story": "...",
  "photos": [{
    "file": "american-iron-works-01.webp",
    "caption": "...",
    "date": "...",
    "credit": "...",
    "source_url": "...",
    "rights": "..."
  }],
  "sources": ["https://www.ura.org/pages/southside-works"],
  "journey": {"chapter": 2, "order": 1},
  "camera": {"zoom": 15.5, "bearing": -30, "pitch": 45}
}
```

Two rules bind the content.

- A record with an empty `sources` list does not ship.
- A photo with an empty `rights` or `credit` field does not ship.

## Technical approach

The proposal is a hand-built static site: an open-source web map library driven by scroll position, with the 1879 map pre-cut into tiles. Everything in this section is a proposed call, not a settled decision.

### Approaches considered

| Approach | What it gives | What it costs |
| --- | --- | --- |
| **Hand-built static site** (proposed): MapLibre GL JS, scroll-triggered steps, historic map as raster tiles | Full control of motion, transitions and layout; free hosting; no keys | Most code to write; the tile pipeline is a one-time chore |
| Hosted story builder such as ArcGIS StoryMaps or Knight Lab StoryMap | A working story in a day | Almost no custom interface work, which is the reason for the project |
| Cinematic 3D with terrain and extruded buildings | Pittsburgh's hills and river valleys shown dramatically | Heavier on phones, more to tune; better as a second version |

### Proposed stack

- **Build:** Vite with TypeScript and Svelte. Output is plain static files.
- **Map:** MapLibre GL JS. The 1879 map is a raster layer above the modern basemap, with opacity driven by scroll.
- **Scroll:** native IntersectionObserver or Scrollama to detect the active card; scroll progress within a card drives the cross-fade.
- **Historic tiles:** a one-time Python and GDAL script reprojects the GeoTIFF from State Plane to Web Mercator and cuts tiles, zoom 11 to 17, packaged as a single PMTiles file or a tile folder.
- **Photos:** resized to WebP, 200 KB or less each, stored in the repository.
- **Hosting:** GitHub Pages or Cloudflare Pages.

### Repository shape

```
/pipeline      one-time scripts: reproject, tile, resize photos, validate sites.json
/content       sites.json, photos, credits
/src           map, scroll engine, card, swipe control, explore mode, list view
/tests         data validation and end-to-end journey tests
```

### Performance budget

- First screen visible in under 3 seconds on 4G.
- JavaScript under 400 KB compressed, map library included.
- Photos load lazily, one card ahead of the reader.

## Build stages

Eight stages, each ending in something that can be looked at. Stage 1 is a gate: if the map cannot be obtained or does not align, the project changes shape before any interface work starts.

1. **Map spike (gate).** Download the GeoTIFF, confirm its reuse terms, reproject and tile it, and show it over a modern basemap with an opacity slider. Done when the overlay sits within about 30 meters of the modern map at the Point and at two river bridges that existed in 1879.
2. **Site list.** Transcribe the three printed lists into `sites.json` with name, type, owner and list number. Place each works on the map and set its location confidence. Done when every listed works has a record.
3. **Site research.** For each record, fill in closure, fate, today's occupant and sources. Propose the 12 to 16 journey sites and their order. Done when the owner has reviewed and approved the journey list.
4. **Story engine.** Pinned map, scrolling cards, fly-to per card, progress rail, deep links. Built against three real sites with placeholder photos. Done when scrolling forward and back through three sites is smooth on a phone.
5. **Then and now.** Scroll-driven cross-fade and the draggable swipe control. Done when both work together without fighting each other.
6. **Content fill.** Stories, photos with credits and rights, and the epilogue chapter. Done when the validation script passes on every record.
7. **Explore mode.** Unlocking after the journey, filters, search, summary line, list view. Done when every record is reachable three ways: journey or marker, search, list.
8. **Polish and ship.** Phone layout, reduced motion, keyboard path, performance budget, credits page, deploy. Done when the acceptance criteria below all pass.

Stages 2 and 3 are research and can run alongside stage 4. Stage 3 is the one place a person must sign off before work continues.

## Acceptance criteria

The build is accepted when every line below is true on the deployed site.

### Experience

- Scrolling from the opening to explore mode works without a stall or a jump, forward and backward, on current Chrome, Safari and Firefox and on iOS Safari and Android Chrome.
- Each journey card triggers exactly one flight, and the camera ends on that card's site.
- The cross-fade tracks scroll position in both directions.
- The swipe control can be dragged across the full map width by mouse and by touch.
- Opening a deep link lands on that site's card with the map already positioned.
- The browser back button leaves the page; it is never captured.

### Content

- Every works on the 1879 lists has a record, and the record count matches the printed lists.
- Every record has at least one source URL.
- Every photo shows a credit and has a stored rights statement.
- Approximate and uncertain locations are visibly marked as such.
- The summary line's counts equal the counts in the data.

### Quality

- First screen in under 3 seconds on a throttled 4G profile.
- Map animation at 50 frames per second or better on a mid-range phone.
- With reduced motion set, no flight or fade animation plays.
- The journey can be completed by keyboard alone.
- The list view exposes every record to a screen reader.
- No request goes to a service that needs a paid key.

### Automated checks

- A validation script fails the build on a record with missing sources, a photo with missing credit or rights, a story over 90 words, or a location outside the map's extent.
- An end-to-end test scrolls the full journey and asserts the active site at each step.

## Open questions and risks

Three decisions belong to the owner; four risks belong to the build.

### Decisions for the owner

- **Epilogue or strict 1879?** The spec includes Homestead, Carrie Furnaces and Edgar Thomson as a closing chapter because readers will expect them. A stricter version stops where the map stops.
- **Who writes the card text?** The proposal is that the build drafts each story from its sources and the owner edits for voice.
- **How public is it?** Historic Pittsburgh's terms cover educational, non-commercial and private research use. A personal, ad-free site fits; anything commercial would need permission per image.

### Risks

- **Map access.** The record is marked public, but the download and its reuse terms have not been tested. Stage 1 settles this. The fallback is to georeference a scan of the same map by hand.
- **Locating the works.** At about 1:33,800 the map places a works to within a city block at best. Some sites will stay approximate, and the design shows that rather than hiding it.
- **Number of sites.** The count on the three printed lists is unknown until transcribed. If it runs past 60, explore mode needs marker clustering.
- **Stale "Today" lines.** Several sites are mid-redevelopment. Each record's present-day status is checked at build time against a dated source, and the credits page states the as-of date.
