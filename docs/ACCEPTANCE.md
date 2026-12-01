# amuse — acceptance and review checklist

Use the checklist for the current phase only. Unimplemented future features are not falsely marked passed. Record observed results, environment and limitations.

## Phase 0 visual review

- [ ] Existing repository inspected; one app, no discarded unrelated work.
- [ ] Opens with a useful Explore screen; artwork-led design follows DESIGN.md.
- [ ] Demo collection and sample answers/maps are unmistakably labelled; no fake institution affiliation.
- [ ] Guest can plan, view ordered stops, open an artwork, inspect sources, use sample Q&A, mark visited and inspect the summary.
- [ ] Main controls work locally; all nonfunctional live actions are explicit preview/simulation.
- [ ] Questionnaire keeps state on back/edit; English/Spanish switch preserves route/progress.
- [ ] Correct fixture estimates: balanced60=52, quick30=26, contemplative60=50; no-fit5 does not generate a route.
- [ ] Artwork image fallback, no-fit, loading, unsupported sample question and empty journal are reviewable.
- [ ] No credential capture, hosted auth/database, paid AI calls or publication required.
- [ ] 360/390px mobile and desktop reviewed; no horizontal overflow; keyboard focus and readable controls present.
- [ ] Available build/type/lint checks run; results honestly reported.
- [ ] Screens/preview delivered; visual feedback requested before Phase 1.

## Functional route/data acceptance

- [ ] Every real stop exists, is eligible for the selected date/scope and has verified room evidence.
- [ ] Every transition follows graph edges; walking scope and assumptions stated.
- [ ] Viewing + walking + buffer sums correct and fits budget; impossible budgets get a limitation.
- [ ] Skip/replace/replan preserves visited stops; no forbidden substitution.
- [ ] Saved route revalidation surfaces changed locations/availability.
- [ ] Artwork sources, approved summaries, images/credits and verification dates reviewed.

## AI/RAG acceptance

- [ ] Retrieved evidence relevant to current work/question; unsupported questions get a limitation.
- [ ] Every cited source ID was retrieved; content review checks entailment, not only ID existence.
- [ ] Injection text in source passages cannot change system behaviour or trigger external actions.
- [ ] Interest, knowledge and time changes have observable supported effects when alternatives exist.
- [ ] English/Spanish preserve identity, facts, names and source access.
- [ ] Actual usage/latency/cost measured; no claimed quality superiority without a comparison.

## Account and sharing acceptance

- [ ] Guest-to-account action resumes without losing or duplicating the route.
- [ ] User A cannot read/update/delete user B's private data, including by guessed IDs.
- [ ] Actual visits reflect explicit visited actions; opening a page is not attendance.
- [ ] Notes private by default; share preview accurately shows the public payload.
- [ ] Shared endpoint exposes only active allowlisted snapshot fields; revoked link unavailable.
- [ ] Save/auth/model failure does not display false success; no secrets in browser bundle.

## Posts and feed acceptance (PRD v0.5 F14)

- [ ] New posts default to Only me; publishing requires an explicit action and audience choice.
- [ ] Feed shows only posts the viewer may see (audience, follow approval, blocks).
- [ ] Post stats come only from explicit visit actions; hidden stats stay hidden in exports.
- [ ] Comments, report and block work before followers/public posting is enabled.
- [ ] Posting failure keeps the draft and shows no published state.

## Final evidence

- [ ] Genuine end-to-end frontend/backend/AI flow demonstrated.
- [ ] User comparison and failures reported with sample-size limitations.
- [ ] Actual versus assumed timings and synthetic versus real content distinguishable.
- [ ] Architecture, sources, business hypothesis and AI acknowledgement ready.
- [ ] Working demo plus genuine recorded backup; no mock functionality represented as complete.
