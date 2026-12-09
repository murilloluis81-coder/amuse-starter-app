# Museum map in Profile (browser demo)

Built as a clearly labelled demo saved in this browser. Friend profiles use the existing sample people; there is no real privacy yet, and the screens say so.

## What visitors get
1. **Profile → Visits**: a "Museum map" block at the top with "Log a past visit", a summary ("6 museums · 4 cities · 4 countries"), a world map with one dot per visited country, and rankings with Categories / Cities / Countries tabs, sorted by Highest rated or Most museums. The visit journal, saved content and tabs below stay as they are.
2. **Dot tap**: the dot pulses, bursts into paint droplets in the Amuse palette (about 600 ms), then opens the city if there's one, or a city picker if there are several. Reduced motion skips straight there. Rapid taps open only one destination. Every dot is also reachable through the Countries list and the keyboard.
3. **City page**: back to Museum map, country and city heading with a paint accent, Museums / Avg. rating / Shared posts summary, museums ranked by score with Unrated last, linking to the catalogue page where one exists. Then shared posts, with an empty state when there are none.
4. **Log a past visit**: search the catalogue (city and country shown) or add a museum manually (name, city, country, category). Date is optional ("unknown" kept). A 1–10 rating can be skipped. The private note stays private. "Share with friends" is off by default, with a preview, and the button reads Save visit or Save and share visit. The owner can edit or remove a visit. A double tap saves only once.
5. **Friend profile** (`/people/$personId`, opened from Friends and Feed authors): the same map, rankings and city views built only from that person's sample visits marked shared, labelled "Based on visits shared with you", with "Museum rankings" as the heading. No log or edit controls. If nothing is shared: "No museum visits shared with you yet".
6. English and Spanish text. The owner's empty state reads "Log your first visit".

## Ranking rules (one shared module, with tests)
- Visible visits are picked first, then everything else is calculated from them.
- Museum score = average of its rated visits. Group score = average of its museum scores, each museum counted once. Unrated museums count toward totals and the map but not averages. A fully unrated group shows "Unrated" and sorts last.
- Ties sort alphabetically. Values are rounded to one decimal only for display.
- Tests use the brief's example: Prado 9.5, Madrid 8.8, Madrid Art 9.3, friend view of 2 museums averaging 9.0. Also a hidden visit that was the only one in its country makes that dot disappear.

## Technical details
- Extend `Visit` (optional `museumRef` catalogue id or manual museum `{name, city, countryCode, category}`, `visitedOn: string | null`, `createdAt`, `source: "guided" | "manual"`, `shared`). Existing visits are upgraded on load from their collection, so no data is lost.
- New `src/domain/museum-map.ts` (city/country normalisation, eligibility, aggregation) and `museum-map.test.ts`.
- Catalogue collections get country codes (Madrid → ES, Maó → ES).
- Map: a small bundled world outline SVG plus a table of representative country points (ISO codes), drawn locally with no map service.
- Components in `src/components/amuse/museum-map/` (map, burst, rankings, city view, city picker, log form), used by both `/profile` and `/people/$personId`. City routes: `/profile/city/$countryCode/$citySlug` and the matching `/people/...` route, with rankings tab and sort kept in the URL so Back returns to the same spot.
- Burst reuses the paint palette from `paint.tsx`. Sample friend visits go in `src/data/demo`, labelled Demo.
- Publishing reuses the existing visit-to-post flow and keeps the visit's id. A failed publish keeps the visit private and offers a retry.

## Not included
Real accounts, server-side access checks, blocks, and the two-account verification. All of these need Lovable Cloud sign-in later. The concept image, motion clip and Beli screenshot were not attached, so the design follows Amuse's existing style.
