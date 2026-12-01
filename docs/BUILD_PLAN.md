# amuse — build plan

Baseline 1 December 2026. The current request is to see the app before developing functional integrations. Implement Phase 0 first; later phases are the implementation roadmap, not permission to provision every service immediately.

## Phase 0 — interactive visual prototype

Goal: review the look, flow and route presentation using declared sample data.

1. Inspect actual repository and run path. Reuse existing code/framework; otherwise create one app with ARCHITECTURE.md defaults.
2. Establish design tokens, typography/fallbacks, navigation, responsive shell and temporary/approved asset treatment.
3. Add typed fictional fixtures and configurable quiz choices with demo service adapters.
4. Build connected Explore/collection, Preferences, Route, Artwork/Q&A, Journal and visit-summary views. Sharing is a preview only.
5. Wire real local interactions: edit inputs, switch English/Spanish, sample route selection, expand explanations, sources, demo reply, mark/undo visited, skip, simulated save and summary. No dead primary controls.
6. Add representative empty/loading/error/no-fit states. Keep sample scope visible without overwhelming the design.
7. Run available checks; inspect 390px mobile and representative desktop, plus 360px overflow. Verify the fixture route sums.
8. Provide launch instructions/preview and screenshots if available. Ask for feedback on artwork prominence, colours/fonts, information density, route clarity and navigation. Stop before live integrations.

Done: user can complete a coherent local preview journey; sample data and unconnected features are honestly labelled; design is reviewable. This is not final functional-MVP acceptance.

## Phase 1 — approved collection and real route logic

Complete Thyssen candidate audit or choose another museum by evidence. Import a small varied source-backed collection, authorised images, verified room subset, explicit timings and graph edges. Implement eligibility filtering, budget-constrained routing, skip/replace/shorten behaviour and correct estimates. Keep content staging separate. Gate: no real route is labelled usable without connected verified locations and declared timing assumptions.

## Phase 2 — grounded AI

Choose/test the generation model and retrieval approach. Connect backend with server-only credentials. Add approved passage retrieval, structured outputs, supported explanations and Q&A, missing-evidence fallback and English/Spanish review. Test invalid IDs, irrelevant/malicious passages, latency and costs. Gate: factual and retrieval failures recorded and addressed, no fixture response presented as AI output.

## Phase 3 — accounts, journal and sharing

Connect managed auth and private persistence, migrate guest plan after sign-in, save/revalidate routes, record visited/skipped, add private reflection and history. Add optional limited share snapshot, preview and revocation. Test two-user isolation, sign-in failure and revoked public links. Then build the social slice as one unit (PRD v0.5 F14): post composer, audiences, follows, Following feed, Appreciate, comments, report and block, share-card export. Gate: private content never exposed through catalogue/share/feed queries; no followers/public posting until comments, reporting and blocking work.

## Phase 4 — evaluation and final presentation

Run formative tasks with target visitors; compare against a fixed route; review actual relevance, comprehension, planning effort, route validity and performance. Fix critical failures. Prepare honest architecture/data/cost/limitations slides and a recorded backup of the genuine working flow. Check course requirements and AI-use acknowledgement.

## Timing and cuts

Final presentation recorded for 11 December; separate challenge 2–4 December. Target a reviewed preview first, then one functional route+grounded guide by the weekend if feasible, reserving 7–10 December for integration/evaluation/fixes and rehearsal. This is an assumption-based target, not a delivery guarantee. Assign actual owners/hours.

If work slips: defer wider venue discovery, richer sharing and optional visual enhancements first; preserve route validity and grounded answers. Record any functional-scope reduction explicitly instead of pretending mock auth or sharing is complete. Public sharing can remain deferred only if the team records the change to F11. If the social slice cannot be completed with moderation, keep posts Only me and record the F14 reduction rather than launching an unmoderated feed.

## Review evidence

Maintain a concise development log: milestone, real checks performed, screenshots, source version, known failures, user decisions and next action. Do not fabricate research, model tests, museum partnership, account setup or course submission.
