<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Gallery research and looking visits

- Keep fixed Opera research records in `src/data/opera`, mapped into domain types through its adapter; stable-ID merges preserve source links so reimporting cannot duplicate the venue.
- Keep Madrid date/hour/holiday and longest-fitting-guide rules in `src/domain/opera-visit.ts`, with boundary tests; do not use the room-route planner for unverified exhibition examples.
- Render Opera looking visits separately from saved route/history flows; checklist completion is temporary and cannot imply an artwork was visited.
- Keep official Opera images in a typed source/credit map backed by asset pointers, separate from fictional image keys; use owner-confirmed permission without inferring rights from public availability.

## Reina Sofía collection research and looking visits

- Keep the supplied Reina Sofía records in `src/data/reina`; merge legacy artworks by registration/official URL while retaining public page IDs, and keep the venue ID `madrid-reina-sofia` stable across repeated imports.
- Keep Madrid opening, last-admission, required-exit and interest-matched guide selection in `src/domain/reina-visit.ts`; editorial looking guides are not room routes because published rooms are unverified hints.
- Keep supplied image files in the exact `asset_path`-keyed credit map with alt text and licences; works without a licensed bundle link to the museum rather than receiving a substitute image.

## Main navigation
- Tab order and path→tab mapping live only in `src/lib/tab-swipe.ts`; shell, swipes and future transitions read it so they never disagree.
- `/plan` without search params is the shared planning entry; never reintroduce a second survey entry at `/`.
- `/` is Discover-as-Home (welcome, How it works, museum browsing); Feed lives at `/feed` and `/discover` redirects to `/`, so old links keep working.
- Launch reveal (`launch-reveal.tsx`) runs once per session and only when the session starts on `/`; the tour (`tour.tsx`) is read-only so it never alters survey or visit state.
- Tab paint colours, wipe and corner splash live in `src/components/amuse/paint.tsx`, triggered only from AppShell on main-tab changes; keeps decoration in one place.

## AI recommendations and Home dropdowns
- Visit-plan artwork ranking calls the Lovable AI Gateway in `src/guide/gateway.server.ts` with interests and available minutes; the model only reorders server-built candidates and the planner still enforces time, so AI can never break the budget.
- Home sections are one-open-at-a-time `PaintFold` dropdowns from `paint.tsx`, reusing the tab brush at panel scale; keeps decoration in one place.

## Albarrán Bourdais and destinations
- Keep Albarrán Bourdais records in `src/data/albarran`; `mergeAlbarranCollections` matches by stable ID or city+street address and reports legacy IDs to `canonicalVenueId`, so reimports never duplicate and old links resolve.
- Session-fit, exhibition-status and Maó no-auto-recommend rules live in `src/domain/albarran-visit.ts` with tests; a guide must fit inside one published session.
- Destination (city) filtering lives only in `src/domain/destination.ts` (`Collection.city`, `SurveyDraft.destination`, absent = Madrid); Discovery, venue picker and suggestions all use it.

## Discover guided-visit covers
- Cover image + focal point per collection lives in `src/data/discover-covers.ts` (`coverFor`), falling back to the collection's own image, then a neutral frame; keeps card imagery consistent and credited.

## Museum map (Profile)
- Visibility and ranking rules live only in `src/domain/museum-map.ts` (filter visits the viewer may see first, then aggregate; museum = mean of rated visits, groups = mean of museum scores), with tests; every map, ranking and city view calls it so numbers never disagree.
- Past visits are `museumLog` records in the demo store; guided visits are converted to map visits by `src/state/museum-map-data.ts` instead of being migrated, so old saved visits keep working untouched.
- Owner and friend views share the components in `src/components/amuse/museum-map/`; friend data comes from labelled sample people, and following a sample person stands in for an approved friendship until real accounts exist.
- The world outline is a pre-generated path (`src/data/world/land-path.ts`, Natural Earth 110m); no map service or map library is loaded at runtime.
