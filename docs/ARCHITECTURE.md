# amuse — architecture and development workflow

The immediate deliverable is a local interactive preview. The later runtime design below is proposed; accounts, subscriptions, provider access and deployments are not provisioned by this document.

## 1 Development tools versus running app

Claude Code edits/tests the repository. Lovable can generate/refine the interface. GitHub stores/synchronises code. None of these facts determines the app's runtime model. Inspect any existing repository before choosing packages. Avoid simultaneous uncoordinated edits in Lovable and Claude; sync/review before changing the same files.

For a new app, default to React + TypeScript + Vite + Tailwind, with a small router and existing accessible UI primitives where available. Reuse a suitable existing stack rather than migrating for preference. No need for a separate mobile-native app.

Suggested separation (adapt to repository conventions): components/ for reusable UI; features/ for planning/guide/journal; domain/ for types and pure route/time rules; services/ for catalogue/planner/guide/account/share adapters; data/demo/ for fixtures; i18n/ for labels; docs/ for this pack if moved with updated links. CLAUDE.md should remain at the repository root.

## 2 Phase 0

UI → typed local service interfaces → fictional fixtures and demo session state. No external API required. Preserve component contracts so adapters can later change without rewriting every screen. Actual schemas and provider SDKs can follow functional implementation. Do not over-engineer production infrastructure during visual review.

## 3 Proposed functional runtime

Browser → backend/server functions → catalogue/database + route planner + source retriever → language model → response validation → browser. Backend also controls account-linked persistence and explicitly created share snapshots. Keys stay server-side; model responses are not trusted to authorise database actions.

Supabase is the proposed first backend: Postgres catalogue and visitor data, managed authentication, storage for authorised assets and server functions. Semantic search can use Postgres vector support if needed, or another deliberately chosen retrieval adapter. Do not duplicate the database with a second managed retrieval service without a reason. Lovable also offers backend options; choose one coherent backend after inspecting the actual project, rather than silently running two.

## 4 Functional service boundaries

CatalogueService lists coverage and approved records. PlannerService ranks candidates, checks display eligibility and constructs/validates routes. GuideService retrieves passages and requests explanations/answers. AccountService handles managed auth and guest-plan migration. JourneyService saves progress/reflections. ShareService creates/minimises/revokes published snapshots. Services return explicit errors; UI never manufactures success.

## 5 Deterministic route planner

Represent rooms and known transitions as a graph. Compute shortest known paths between candidates, choose a budget-feasible subset, and sequence it from a fixed entrance. A simple heuristic is enough initially; do not claim global optimality. Apply declared viewing pace and buffer, validate total and reject disconnected or unavailable works. Show all transit rooms if needed, not only artwork rooms. On replanning preserve completed stops and use known current room or ask the visitor.

No full-museum average can replace transition data. If a valid connected subset cannot be established, the real route feature is blocked until content is corrected; the labelled visual demo can still be reviewed.

## 6 API and security basics

Authenticate private endpoints, enforce ownership in the database, validate input limits and outputs, apply reasonable model-call rate/budget limits, keep diagnostics minimal and redact secrets. Use separate demo and real data adapters. Do not send private journal notes to the model merely because they exist. A share route must fetch an allowlisted snapshot only. Public catalogue access and private journal access are different policies.

## 7 Provider configuration

One generation model candidate + optional embedding model, configured server-side behind adapters. See AI_AND_RAG.md for roles. Do not hard-code a stale model ID throughout the app. At live connection time verify provider availability, pricing, quotas, data handling and team budget; document the selected version. Phase 0 needs none of these credentials.

## 8 External documentation

Official references checked in the preceding project discussion on 1 December 2026, not integration tests:
- https://docs.lovable.dev/integrations/github
- https://docs.lovable.dev/integrations/supabase
- https://aistudio.google.com/docs/models/gemini-3.5-flash-lite
- https://aistudio.google.com/docs/models/gemini-3.8-flash
- https://ai.google.dev/gemini-api/docs/embeddings

Read the current provider instructions when implementing. No hosted cost or specific plan entitlement is asserted here.
