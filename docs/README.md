# amuse — Claude development pack

Baseline: 1 December 2026. Prepared for Group 3 after Luis approved the proposed direction and requested a visual preview before functional development.

## Start here

Place these Markdown files in the app repository root. Start Claude Code from that repository and paste START_HERE_CLAUDE.md. CLAUDE.md is the main project guidance; the remaining files supply requirements and design details. Attaching a ZIP alone does not guarantee its contents are read: extract it first.

If a Lovable project already exists, sync and inspect that actual repository first. Do not generate a second application in a nested folder. If none exists, create one app using the defaults in ARCHITECTURE.md. Do not overwrite or reset existing work.

**Current authorised milestone: Phase 0, an interactive visual prototype with local sample data.** Show the proposed experience and stop for design feedback before connecting paid AI, hosted accounts or production storage. The later feature work is specified so the preview can grow into the real app. Do not present Phase 0 as a functional AI MVP.

## Read order

1. CLAUDE.md — execution boundaries and working conventions.
2. PROJECT_MEMORY.md — latest decisions and provenance.
3. PRD.md — development requirements v0.5 (adds visit posts and feed).
4. DESIGN.md — visual and component specification.
5. USER_FLOWS.md — screens and interactions.
6. DEMO_CONTENT.md — explicit preview fixtures.
7. DATA_SPEC.md and ARCHITECTURE.md — future data and system contracts.
8. AI_AND_RAG.md — future grounding and model roles.
9. BUILD_PLAN.md and ACCEPTANCE.md — delivery and checks.
10. DECISIONS.md, CONTENT_SOURCES.md and COURSEWORK_MAP.md — open choices, source limits and course evidence.

## What is agreed

- Brand: amuse; exact selling line: art at your pace.
- First audience: frequent museum visitors seeking deeper experiences; accessible language and adjustable depth remain important.
- Before/during/after experience, centred on personalised, timed, ordered artwork routes.
- Initial functional scope: one route-ready Madrid museum; wider discovery can expand separately.
- Optional accounts, saved routes, visited stops, private reflections and a user-initiated shareable summary.
- English and Spanish first. Other European languages and Mandarin remain expansion targets requiring review.
- Calm gallery aesthetic, artwork-led pages, restrained colour and clear sources.

## What remains provisional

Thyssen is the first content-audit candidate, not an established partnership or completed dataset. Model candidates and Supabase are proposed implementation choices; no accounts, keys, purchases, connections or production tests have been completed in preparing this pack. Specific quiz choices, component sizes and sample content below are editable implementation defaults.

## Assets

No original logo, artwork images, floor plans, teaching decks or video are embedded in this Markdown-only pack. Use supplied approved assets if available in the repository. Otherwise use the explicit temporary treatments in DESIGN.md and DEMO_CONTENT.md. Do not recreate the painted logo with an image generator or silently substitute another identity.

## Version relationship

This PRD v0.4 supersedes v0.3 for new development. Preserve the 29 November Session 10 PRD and other coursework submissions unchanged as historical artifacts. The older occasional-visitor-first, three-stop, session-only brief is superseded where it conflicts with this pack. The old Brand Foundry framework is not this app's architecture. User revoked the previous AGENTS.md instructions in the conversation.

This is a handoff specification, not app code or proof of a working product. No app, repository connection or hosted service was created in preparing it. Full chat history is not automatically transferred; PROJECT_MEMORY.md is the curated project baseline.
