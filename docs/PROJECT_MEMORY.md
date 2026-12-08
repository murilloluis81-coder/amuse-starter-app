# amuse — project memory

Updated 1 December 2026. This is the current development baseline derived from Luis's conversation, not an export of automatic model memory or a claim that every external group decision has been recorded.

## Direction confirmed in the latest exchange

Luis approved the proposals in the preceding project discussion and requested all Markdown files needed for Claude, with the intention to see the app first and then develop features. The initial delivery milestone is therefore a visual prototype; the product scope below guides subsequent functional development.

- Before: visitors can explore what might interest them and decide whether to visit.
- During: visitors have chosen a museum but need a personalised timed route, deeper explanations and follow-up information.
- After: visitors can retain their journey and optionally share a summary. Private journal plus sharing is the agreed initial interpretation of posting; public feed/comments/followers are deferred.
- Primary audience changes from occasional visitors to frequent museum visitors seeking deeper engagement. Frequency does not imply expertise. First-time visitors remain a later audience, with accessible content retained from the start.
- Route planning is essential, not merely a conditional stop list. It must use verified or explicitly simulated room connections, ordered stops and estimated viewing/walking/buffer time.
- The amount of time allocated and a pace preference affect the plan; estimates are not promises.
- Madrid focus. One museum supplies initial complete routes; other venues may be discoverable without route support. Greater coverage is valuable when records can be maintained.
- Thyssen is the provisional first content-audit candidate; no final dataset, institutional relationship or location verification exists yet.
- Optional accounts and a persistent database support saved routes, preferences and history. Guest exploration remains available.
- English and Spanish are the initial reviewed release languages. Other European languages and Mandarin remain later targets until reviewed.
- Visual direction accepted: calm contemporary gallery guide, prominent artworks, generous spacing, restrained accent colour and welcoming language.

## Brand

Name: amuse, lowercase, no final d. Exact selling line: art at your pace. Approved brand concept: black a and colourful painted muse. Existing palette: white #FFFFFF, near-black #111111, cobalt #244DC5, coral #F16B52, gold #E7AD19, teal #168C8C, magenta #C12278. Do not distribute all accents equally throughout the interface.

Latest recorded selected assets were L1 logo and B5 banner; final package acceptance was pending in that branding log. Later feedback requested more gallery depth, one adult visitor and revised painting treatment. No asset files are included in this pack. Do not infer access to them.

## Development and evidence

Planned development workflow: Claude Code + Lovable through GitHub. No repository connection, live app, data import or model call has been verified here. Supabase and the model candidates are design proposals, not provisioned services. No user interviews, onsite timings, demand validation or app evaluation results have been established. Sample personas and classroom collection records are illustrative.

## Coursework

Sessions 1–5 have project artifacts. Submission status is not inferred from their existence. Session 6 promotional video used Gemini and is confirmed as 10 seconds; audiovisual contents were not successfully reviewed. Sessions 7–10 were explicitly reported unsubmitted on 28 November. Session 10 PRD and questions were prepared on 29 November; the subsequent visible conversation does not explicitly confirm their upload. Do not silently mark them submitted.

The amuse-specific external image-API report v3 was submitted, confirmed by Luis on 28 November. It proposes Recraft/Replicate for Brand Agent marketing production, recommends keeping the built-in generator for current branding, and is separate from the museum guide's runtime architecture. No external image API was connected or purchased.

Final presentation date recorded from the syllabus: 11 December 2026. Separate Industry Challenge 2–4 December; exact current submission arrangements require checking. This is not a new three-week build window.

## Supersession

PRD v0.5 is the development baseline (v0.4 plus social scope). Keep coursework v0.3 unchanged. Old AGENTS/Brand Foundry rules were revoked by the user. Prior instructions to avoid all app prompts or development were overtaken by the explicit request for this handoff. No new app implementation occurs merely by generating this pack.

## Repository and workflow (1 December update)

Lovable project created from the TanStack Start template and synced to GitHub `murilloluis81-coder/amuse-starter-app` (default branch `main`). Local clone: `amuse dev/starterapp`. Claude Code edits and commits locally; Luis pushes with GitHub Desktop; Lovable syncs from `main`, so local work costs no Lovable credits. The team is building a database of Madrid museums; museum coverage/pilot will be updated when it is ready. The approved L1 logo is used in the app.

## Design system v1.1 and museum database (1 December update)

The group's design system v1.1 (docs/DESIGN_SYSTEM.md) now leads visual and flow decisions: survey-first entry asking whether the visitor knows their museum, Madrid context, white Helvetica gallery styling, four-tab navigation (Discover, Visit, Feed, Profile), finish-visit rating 1–10 and Strava-style visit posts. Luis confirmed the social feed is in scope; PRD v0.5 adds F14 (visit posts, Following feed, Appreciate, comments, report/block) with posting private by default and no followers/public launch before moderation tools exist. The team's Madrid museum database (amuse_Madrid_Museums_MVP.xlsx, 128 venues / 255 records) exists but no record is yet approved for live recommendation; it is not imported into Phase 0.

## Demo build: real data and guide agent (8 December update)

For the demo week Luis accepted unreviewed database records (labelled in the UI). Prado, Reina Sofía and Thyssen are guided stop-list visits (no verified room links, walking time excluded); the other 125 venues are discovery-only. The guide agent (Phase 2 start) retrieves passages by artwork ID, calls Gemini's free tier server-side when a key is configured, validates cited passages and otherwise quotes the database. Luis does not want to pay for AI services. Details: docs/GUIDE_AGENT.md.

## Onboarding art-style choices (8 December update)

Louisa confirmed the shared art-style question copy and supplied six square artwork references. Both onboarding branches use Classical and figurative, Impressionist and light-filled, Expressive and emotional, Abstract and geometric, Bold and graphic, and the new saved value `loose_layered` (Loose and layered), in that order. Visitors choose up to three. `mix` remains the saved ID for the text-only A mix of styles choice; Open to anything is exclusive and clears all other selections. The supplied images are taste references, not museum collection records or attributed artworks.

## Opera Gallery Madrid (8 December update)

Louisa supplied a source-attributed research pack (1 venue, 2 exhibitions, 2 artists, 15 optional artwork examples, 5 editorial looking guides) and requested discovery, venue selection and short self-guided visits. It is bundled through the local adapter under `madrid-opera-gallery`, not a hosted import. Pablo Atchugarry runs 12 November–12 December 2026; Una caja escénica runs 14 January–13 February 2027, closing days included. These dated listings do not verify physical display. The gallery remains discovery coverage rather than a room-verified route; its separate looking guide never claims navigation.

Madrid opening hours and supplied 2026/2027 holiday calendars control recommendations. Optional requested date/time is retained in the preview survey. For 15–45 minutes the longest fitting exhibition guide is offered, limited by time before closing; outside listed exhibitions the 15-minute general guide is used. Date-only requests show published hours and a check-before-visiting reminder. Unknown calendar years are not recommended. Choosing a different venue remains unchanged. Looking-guide completion is temporary page state, not saved museum-visit history.

Louisa initially asked to omit pictures pending permission, then confirmed on 8 December that permission has been obtained and authorised the real website pictures with source credits. The gallery installation, two exhibition covers and 15 matching artwork images use official source images; original proportions and available photographer credits are retained. No prices, booking requirements or accessibility claims are invented. English source text is labelled in Spanish; translated interface copy is not a reviewed translation of the research pack.

Validation: 41 tests passed, including the 12 gallery-rule tests; desktop/mobile browser checks exercised discovery, known and recommendation survey branches, holidays, closing time, general and exhibition guides, step completion, artwork sources and preserved Prado selection. Official-picture follow-up: all 18 images loaded in the browser, including an artwork detail page; desktop/mobile screenshots checked, 41 tests passed and lint passed with existing warnings. Latest app build passed. Live display verification remains an external dependency.

## Reina Sofía Madrid (8 December update)

Louisa supplied a checked research pack with one main-site venue, 12 existing object updates, three optional illustrated works, three dated exhibitions and five editorial guides, plus four JPEGs and an image-credit file. The local repeatable import uses `madrid-reina-sofia`, merges by registration number or official URL and retains all 12 legacy public artwork IDs. The Fair is room hint 205.11; Spanish Dancer I is catalogue-only. The two Gathering records remain distinct.

Discovery, the known-venue picker and the help recommendation branch now lead to a separate Reina Sofía collection looking experience. Survey interests and 30/45/60/90-minute budgets choose a guide that fits Europe/Madrid hours, Tuesday/annual closures, local-holiday rechecks, reduced Sunday hours, last admission 30 minutes before close and required gallery exit 15 minutes before close. Time is inside only; travel is separate. Explicitly selected other venues remain unchanged, and La Menesunda is excluded from automatic quick visits. Dated exhibition labels include their closing day. Published rooms remain hints, not navigation or live display confirmation.

The Blanchard, Solana and Gris artwork photos use exact supplied `asset_path` matches, alt text, Wikimedia credits, source terms, licence links and resize-only notes. After Louisa confirmed reuse permission on 8 December, the 12 requested official artwork photos and the museum's Sabatini façade lead image were bundled from the Reina Sofía website with source links and visible artist/museum credits; no open licence is inferred. Guernica also retains its official gigapixel viewer. Looking-guide completion is temporary and never becomes saved visit history.

Initial validation: 53 tests passed, including repeated import, retained IDs, Guernica 30, Tuesday closure, Sunday admission/exit, ended exhibitions and survey-interest selection. Desktop/mobile browser checks covered discovery, the venue picker, all 15 records, guide checklist, closures, existing Guernica/Spanish Dancer links, supplied image loading/credits and horizontal overflow. No console errors; lint passed with eight pre-existing fast-refresh warnings.

Official-picture follow-up: all 15 collection cards and all 15 artwork detail pages loaded their images, including the 12 new official photos. Discovery and the collection lead use the official Sabatini picture. Desktop/mobile screenshots were checked, with no horizontal overflow or final console errors. Credit checks caught and corrected Spanish Dancer I to Joan Miró. The complete 55-test suite passed.

## Remaining external dependencies

Real approved images and wordmark; final museum content audit; route-ready room data; any image reuse permissions; provider account and budget; actual repository setup; additional language reviewers; named content/build/evaluation owners. Phase 0 can proceed with declared fixtures while these are resolved.

- 2026-12-08: Home is the Feed of friends' visits; five tabs Feed · Discover · Plan · Friends · Profile. Friends is sample-only until a social backend exists.
