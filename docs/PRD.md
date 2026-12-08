# amuse — Product Requirements

Version 0.5 | Development baseline | 1 December 2026

v0.5 (1 December 2026, confirmed by Luis): visit posts and a Following feed move into product scope, aligned with the group design system v1.1 (DESIGN_SYSTEM.md). Approved direction in Luis's latest exchange. Detailed interaction defaults are specified below so development can begin; they remain editable through design review. This document replaces v0.3 and v0.4 for new development, not retrospectively for coursework.

## 1 Outcome and audience

amuse is a personal museum guide: discover what interests you, plan an estimated visit, explore artworks more deeply and keep a record of the journey. Primary users are frequent museum visitors seeking richer engagement. Art familiarity is an independent preference; explanations stay accessible and can deepen on request. First-time visitors are part of the expansion audience.

Problem hypothesis: even frequent visitors must assemble collection knowledge, room information and generic guides into a visit that fits their interests and time. Test whether a personalised route and grounded companion improve perceived relevance, understanding and planning effort.

## 2 Before, during and after

Before: inspect supported collections, select interests/time/pace/language/depth, generate a route, inspect and adjust stops, optionally sign in to save.
During: follow ordered stops, identify rooms, read a short explanation, explore deeper supported context, ask questions, skip/complete stops and shorten the remaining plan.
After: review works actually marked visited, keep a private reflection and optional 1–10 rating, retain history, and explicitly choose whether to share a limited summary or turn the visit into a post for followers or the public. A Following feed shows other visitors' visit posts.

## 3 Scope

| Initial functional release | Expansion after core acceptance |
| --- | --- |
| One route-ready Madrid museum; curated artwork and source records | More route-ready museums, temporary exhibitions and galleries |
| Personalised ordered stops within an estimated time budget | Rich city discovery and inter-venue planning |
| Room labels and simple checked schematic/map reference | Indoor positioning, turn-by-turn navigation and live crowd feeds |
| Artwork explanations, observation prompts and grounded text questions | Audio, scanning, AR and open-ended unsupported art-history chat |
| Guest use; optional sign-in; saved routes, preferences and private history | Payments, subscriptions and institutional dashboards |
| Mark visited/skip; private reflection; 1–10 rating; shareable summary | Public discovery feed beyond Following, badges/streaks, external social-network integrations |
| Visit posts (Only me / Followers / Public), Following feed, Appreciate, comments, report and block, share-card export | Rich media beyond visit photos, recommendations from other visitors' activity |
| English and Spanish | Additional reviewed European languages and Mandarin |

One route-ready collection is the initial end-to-end promise. A discoverable museum can have a summary/source link without route support; the interface must make this distinction clear. Thyssen is a provisional pilot pending a content audit. No exact artwork count is a locked requirement: begin with a sufficiently varied approved subset, provisionally 20–30 route-ready records if feasible, and expand only after data checks. Phase 0 uses 12 declared fixtures, not a purported imported collection.

## 4 Functional requirements

| ID | Requirement and acceptance |
| --- | --- |
| F01 | Discovery: show museum/collection scope and coverage status. Never offer Generate route on discovery-only records. Display the source/check date for real practical information. |
| F02 | Preferences: interests, art familiarity, available minutes, pace and language; explanation depth can be adjusted. Validate positive time and at least one interest or surprise-me. Back navigation preserves inputs. |
| F03 | Recommendations: return existing eligible artwork IDs with source-supported reasons. Interests affect ranking when alternatives exist. Frequency and knowledge are not equated. Respect explicit exclusions. |
| F04 | Timed route: order selected stops through known room connections. Sum viewing, walking and buffer estimates in software. Meet the budget or explain why no valid plan fits. No fixed three-stop rule; stop count follows pace, time and eligible supply. Default UI supports 1–8 stops; this is a controllable initial delivery limit, not a claim of full-museum coverage. |
| F05 | Route control: replace/skip a stop, shorten remaining time and recalculate future stops. Preserve completed works. Never silently relax exclusions or invent a connection. |
| F06 | Guided artwork: image, title/artist when known, room, concise core explanation, observation prompt, why selected, optional deeper supported context and visible source access. Default core text 80–140 words, as an editable content target. |
| F07 | Grounded Q&A: current artwork/route scope, approved retrieved passages, source references per answer and explicit missing-evidence fallback. Relevant session context persists without mixing visits or users. |
| F08 | Optional account: explore/plan as guest; prompt sign-in when saving across devices or keeping history. Return to the intended action after sign-in. Own records accessible only to their owner except deliberately shared fields. |
| F09 | Persistence: save route snapshot and preferences. Starting a saved route checks current eligibility/location again; show differences and request confirmation rather than silently altering the saved plan. |
| F10 | Visit journal: explicit mark-visited action, accurate completion summary and private note. Planned works are not reported as actually visited. User can correct a mistaken completion. |
| F11 | Sharing: preview and explicitly create a limited read-only summary; notes excluded by default. Share owner can revoke access. No email, complete chat, private preferences or exact visit timestamp in the public payload by default. |
| F12 | Languages: static UI and core flows in English/Spanish; generated content follows chosen language while IDs and sources remain stable. Do not call another language supported without review. |
| F13 | Resilience/accessibility: readable mobile layouts, keyboard operation, source text, useful empty/loading/error states and retained input on failure. No fake success on save, share or model failure. |
| F14 | Visit posts and feed: after Save visit, an optional composer prefilled only with facts from that visit (title, caption, photos/cover, chosen stats, audience). Audience Only me / Followers / Public, default Only me; publishing is an explicit action and never automatic. Stats are truthful: duration only from explicit start/end, works explored only from explicit marks; hidden stats stay hidden in exports. Following feed, Appreciate with undo, comments, edit/delete/change visibility on own posts, report and block. Comments, reporting and blocking must exist before any public or followers posting launches. Private accounts approve followers. Posting failure keeps a local draft and never shows a published state. No speed, rank or competitive messaging. |

## 5 Timing and routing

Estimated duration = sum of stop viewing estimates adjusted by declared pace + graph walking estimates + explicit buffer. All components carry their provenance: published guidance, team assumption, onsite observation or synthetic fixture. Museum-wide average durations do not establish artwork-specific viewing averages.

Initial functional version uses one fixed entrance/start point and a checked connected subset of rooms. No live location is required. Ask for remaining time when shortening a route; do not treat wall-clock time as exact spent viewing. Compare available minutes with the entire plan, including travel and buffer. Offer fewer stops or a longer budget when necessary. No route is marked usable unless stop locations and room edges have passed the data gate. Estimated does not mean physically unverified.

## 6 Personalisation and AI responsibilities

Interest changes selections when supported alternatives exist. Knowledge/depth changes vocabulary and supporting context without changing facts. Time/pace changes stop count or allocations while the route stays feasible under declared estimates. Explain unchanged outcomes when collection coverage limits alternatives.

AI interprets free text, suggests relevance and writes/adapts supported explanations. Software controls IDs, exclusions, display eligibility, source references, timing, ordering, account access and persistence. RAG supplies approved passages; the model must acknowledge missing evidence. No model is trusted to invent rooms or confirm live availability.

## 7 Data and fallback requirements

Use curated museum/artwork/source records, room graphs, estimates and verification dates as described in DATA_SPEC.md. Publicly readable content is not automatically licensed for wholesale reuse. Never substitute AI-generated art for a real artwork photograph. Unknown artist/date/location stays unknown. Conflicting display status excludes a work from real routes until resolved.

No matching works: explain limits and offer changed preferences. Missing route evidence: discovery and planning preview may remain available, but no real visit-ready route. Missing answer support: acknowledge limitation with a related supported topic. Model/network failure: preserve prior results and enable retry. Account failure: keep guest plan. Revoked shared link: show unavailable state without leaking content. Posting failure: keep the draft and show no published state.

## 8 Visual and technical delivery

See DESIGN.md and ARCHITECTURE.md. Mobile-first web application, responsive desktop layout, shared design tokens, large artwork images, readable typography and restrained gallery-inspired colour. Optional sign-in does not block initial discovery. Backend keeps private data and service credentials off the client. No public social network is required.

## 9 Validation

Targets, not achieved results:
- In the release test set, every route has valid eligible IDs, connected rooms and correct time arithmetic; all labelled estimates fit their stated budgets.
- Review factual claims against retrieved sources; remove unsupported claims and record failures. Passing a small set does not establish zero errors elsewhere.
- Paired profiles demonstrate meaningful interest/depth/time changes where catalogue alternatives allow them.
- Formative testing with 5–8 target users against a fixed museum route: planning effort, relevance, comprehension, ease of finding sources and task completion. Report counts, limitations and negative feedback.
- Record response time, model usage and estimated operating cost per completed journey. Set a response-time target after measurement rather than inventing performance.
- Test private record isolation, shared-summary minimisation, revocation and guest-to-account save behaviour.
- Test post audience enforcement (Only me / Followers / Public), private-by-default saving, follower approval, report/block effects, hidden-stat exclusion from exports and draft retention on posting failure.
- Test English and Spanish factual preservation and UI coverage. Disclose simulated rooms or offsite evaluation.

## 10 Delivery gates

Phase 0: local interactive visual preview. Phase 1: audited collection and deterministic route planner. Phase 2: grounded AI and multilingual evaluation. Phase 3: accounts/history/sharing, then the social slice (posts, following, feed, comments, report/block) released together. Phase 4: reliability, user evaluation and presentation. BUILD_PLAN.md defines the order; only Phase 0 is currently requested for immediate implementation.

Final presentation is recorded as 11 December 2026, with a separate 2–4 December challenge. Assign owners and adapt dates to actual availability; preserve a feature freeze and rehearsal window. If integration slips, cut expansion features before weakening route/data accuracy. A mock preview alone is not the final functional MVP.

## 11 Revision history

v0.5 (1 December 2026): visit posts, Following feed, Appreciate, comments, report/block and share cards added (F14), replacing the v0.4 exclusion of a public feed, comments and followers. Finish visit adds an optional 1–10 rating. Visual and flow details follow DESIGN_SYSTEM.md v1.1 (survey-first Yes/No entry, Discover/Visit/Feed/Profile navigation). The team's Madrid museum database is the planned venue/artwork source once records pass review.

v0.4 from v0.3: 
Primary audience changed to frequent visitors. Planned timed routes moved into core scope. Before/after journey added. Optional accounts, persistence, private reflections and sharing introduced. One-to-three recommendations replaced by budget-driven stop counts. English/Spanish baseline adopted. Madrid coverage split into discoverable versus route-ready. Earlier submission files remain historical.

## 12 Evidence and acknowledgement

Based on the project conversation, reviewed coursework PRD and Luis's latest agreement. Commercial demand, willingness to pay, partnership, factual content availability and model performance have not been validated. ChatGPT/Codex assisted in requirements, design and development-handoff preparation. Model/provider proposals remain subject to testing and budget approval.

## 13 Reina Sofía supplied collection extension (8 December 2026)

F01/F02/F03/F06 extension requested by Louisa: merge the supplied main-site research under `madrid-reina-sofia`, preserve the 12 legacy artwork links, and add three optional illustrated records without duplicates on reimport. Discovery, known-venue selection and help recommendations offer separate 30/45/60/90-minute editorial looking guides chosen by interests and fitting Madrid hours. Apply museum closures, date exceptions, last admission and required exit; keep travel separate and another selected venue unchanged.

The Fair uses published room hint 205.11; Spanish Dancer I remains catalogue-only and is excluded from suggestions. Room numbers never imply verified navigation. Temporary exhibition labels derive from the selected visit date, and La Menesunda is excluded from automatic quick visits. Retain the exact supplied licensed image assets with their alt text, credit, licence and source terms. Louisa subsequently confirmed reuse permission for the 12 requested official website artwork pictures and an official Sabatini museum lead picture; bundle them with visible artist/museum credits and official source links, without inferring an open licence. Guernica also links to the official gigapixel viewer. No live display, room availability or route-ready claim is added.

## 14 Opera Gallery preview extension (8 December 2026)

F01/F02/F06 extension requested by Louisa: Opera Gallery Madrid is discoverable and selectable, with partial source research and separate editorial self-guided looking plans rather than a route-ready collection. Optional Madrid visit date/time determines exhibition status and practical availability. Recommend a Quick gallery visit only for 15–45-minute budgets that fit published hours, applying supplied public holidays first and choosing the longest fitting guide. Date-only requests show hours with a check reminder; unknown holiday years are not recommended. Preserve explicitly chosen other venues. Treat listed artworks as optional examples, not verified stops; after an exhibition ends use the general 15-minute guide if it fits. Keep missing admission, booking and accessibility values unset. Louisa subsequently confirmed picture reuse permission; official gallery, exhibition and artwork pictures are bundled with source credits. No paid generation, hosted data, auth or public launch is authorised by this extension.
