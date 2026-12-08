# amuse — decisions and open items

1 December 2026 baseline. Confirmed direction comes from Luis's agreement with the preceding proposals. Editable implementation defaults below make the first preview concrete without claiming prior group approval of each UI detail.

## Confirmed product direction

Frequent visitors first; accessible deeper content; before/during/after journey; timed ordered artwork routes; Madrid focus with one initial route-ready museum and expandable discovery; optional accounts and persistent history; private reflection plus optional shareable summary; English/Spanish initially; calm gallery design; visual preview before functional integrations. Original brand identity retained.

## Provisional choices and defaults

| Item | Current position | Can Phase 0 proceed? |
| --- | --- | --- |
| Museum | Thyssen first audit candidate; not yet audited or partnered | Yes, separate fictional demo |
| Collection size | Real subset provisionally 20–30 if feasible; demo 12 | Yes |
| Start and route boundary | One museum, one known entrance, connected subset; no city route | Yes |
| First quiz | Interests, familiarity, minutes, pace, language; depth adjustable | Yes; config-driven |
| Design tokens/fonts | DESIGN.md defaults pending screen review | Yes |
| Repository | Inspect actual Lovable/GitHub state; never assume connected | Yes if repo accessible, otherwise local prototype |
| Backend | Supabase proposed; inspect existing app before connecting | Yes, local adapter |
| Models | Gemini candidates in AI_AND_RAG.md, not evaluated | Yes, canned labelled replies |
| Public sharing | Limited revocable summary, no feed; Phase 0 preview only | Yes |

## Dependencies before functional release

- Confirm pilot based on descriptions, images/use terms, display locations and room graph evidence. Choose a different museum if the candidate fails.
- Provide approved wordmark/artwork assets or agree a temporary prototype treatment; do not mark temporary assets final.
- Assign content, build, evaluation and submission owners.
- Agree provider account/budget and deployment target. No credentials in docs.
- Verify exact course deadline and current submission statuses with the group.
- Review both initial languages; explicitly name and review any additional language before exposing it as supported.

## Change log

| Date | Change | Impact |
| --- | --- | --- |
| 29 Nov | Coursework PRD v0.3 reviewed | Historical submission baseline; no new implementation results |
| 1 Dec | Frequent-visitor, timed-route and persistent-journey direction approved in chat | v0.4 replaces v0.3 for development |
| 1 Dec | User requested Claude files and visual-first build | Phase 0 only is the immediate implementation milestone |
| 1 Dec | Handoff pack created | Specification only; no app or service setup claimed |
| 1 Dec | Luis: team is building a database of Madrid museums; museum scope will be updated once it is ready | Pilot/coverage choices (F01, Thyssen candidate) pending; Phase 0 keeps fictional fixtures behind a swappable catalogue adapter |
| 1 Dec | Luis: Lovable project created (TanStack Start template) synced to GitHub `amuse-starter-app`; Claude Code commits locally, Luis pushes via GitHub Desktop, Lovable pulls from `main` | Pack moved to docs/; CLAUDE.md at root. Avoid concurrent Lovable-chat and Claude Code edits |
| 1 Dec | Approved L1 logo (transparent PNG, Session 05 brand pack) used in app header | Replaces temporary text wordmark |
| 1 Dec | Fonts default to DESIGN.md (Newsreader headings, Inter UI); brand pack specifies Helvetica — open for Phase 0 review | One-token change if Helvetica chosen |
| 1 Dec | Stitch not adopted as a code source (recommendation; optional for visual exploration only) | Single source of truth stays the GitHub repo |
| 1 Dec | Luis: group design system v1.1 (docs/DESIGN_SYSTEM.md) applied to the preview | Supersedes docs/DESIGN.md where they conflict: white canvas, Helvetica Neue only (Newsreader dropped), 6px controls, square artwork, no resting shadows; nav Discover / Visit / Feed / Profile; survey-first Yes/No entry; finish with 1–10 rating; Strava-style visit posts |
| 1 Dec | Social feed/posting moved into design scope by design system v1.1 | Resolved by PRD v0.5 (below) |
| 1 Dec | Luis confirmed: social feed in scope; PRD updated to v0.5 (F14 visit posts and Following feed, rating 1–10) | DATA_SPEC social records, BUILD_PLAN Phase 3 social slice, ACCEPTANCE posts/feed checks, USER_FLOWS posting added. No followers/public posting before comments, report and block exist. Phase 0 unchanged: Publish stays disabled |
| 1 Dec | Team supplied amuse_Madrid_Museums_MVP.xlsx (128 venues, 255 records, all pending review, no images, no room links, eligible_for_live_recommendation = 0) | Not imported in Phase 0. Planned use: venue picker and discovery pages first; guided visits only after records pass the release gate and room data exists |
| 1 Dec | design.md references assets/amuse/ images and survey.schema.json that were not supplied | Style picture cards and brand artwork use labelled placeholders until files arrive |
| 8 Dec | Luis: for this week's demo, use the team database without per-record review and accept some errors; start the guide agent (Phase 2) | Prado, Reina Sofía and Thyssen load as guided "stop-list" venues (no verified room links, so walking time is not estimated); other venues discovery-only. Records marked "not exhibited" are excluded. UI labels database content as not yet reviewed; English-only descriptions are labelled in Spanish. Release gate in the database ReadMe still applies before any public launch |
| 8 Dec | Luis: no paid AI. Guide uses Gemini free tier (gemini-3.5-flash-lite, the PRD candidate) server-side when GEMINI_API_KEY is set; otherwise quotes database text (labelled) | Claude API and Lovable AI gateway not used (cost / Lovable credits). Deviates from AGENTS.md "keep model calls on Lovable's gateway"; key stored as a Lovable Secret, never in code. Free-tier content may be used by Google, so only public museum text and the question are sent. See docs/GUIDE_AGENT.md |
| 8 Dec | Louisa supplied six artwork references and confirmed the revised shared art-style onboarding question | Both branches show six square image cards in the supplied order, with up to three selections. Added saved value `loose_layered`; retained existing IDs and `mix` for text-only A mix of styles. Open to anything clears all other selections. No artist, title or museum attribution is inferred from the supplied images |

| 8 Dec | Louisa requested Opera Gallery Madrid from the attached research pack | Local stable-ID merge adds discovery, enabled venue choice and separate 15/30-minute self-guided looking plans. Madrid dates/hours/holiday closures choose the longest fitting guide; dated work listings are optional examples, never room-ready routes. Unknown admission/access values stay unset. 12 rule tests and mobile/desktop browser checks added. No hosted services or AI calls added |
| 8 Dec | Louisa confirmed no picture reuse permission and asked to add images manually later | Omit all downloaded gallery pictures and retain existing missing-image treatments; manual assets and reuse permission are prerequisites for replacing the placeholders |

| 8 Dec | Louisa confirmed picture reuse permission obtained and requested real Opera Gallery website pictures | Supersedes the earlier picture hold. Official gallery installation, exhibition covers and 15 matching artwork examples are stored as asset pointers with source pages and available photographer credits. No generated replacements or live-display claims. |

For later changes record date, who confirmed, affected requirements, migration/test implications and whether new approval is needed. A completed design iteration is not implicit approval of paid integrations or public sharing.
