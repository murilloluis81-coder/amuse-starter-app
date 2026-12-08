# amuse guide agent and museum data

Status: 8 December 2026, demo build. Live-tested with a free Gemini key on Prado and Opera Gallery works (Q&A, simpler, deeper, Spanish translation). See DECISIONS.md for the policy behind it.

## Museum data

- Source: the team workbook `amuse_Madrid_Museums_MVP.xlsx`.
- Import: `python3 scripts/import_museums.py "/path/to/amuse_Madrid_Museums_MVP.xlsx"` writes `src/data/madrid/{venues,artworks,sources}.json`. Re-run after every spreadsheet edit, then commit the JSON.
- Guided venues are listed in `GUIDED` at the top of the script (Prado, Reina Sofía, Thyssen). Everything else is discovery-only.
- Theme tags that connect survey answers to artworks come from `TAG_RULES` in the same script.
- Records are not reviewed yet; the app labels them "Unreviewed data". Works marked "not exhibited" are excluded.
- No room connections exist, so guided visits are stop lists: viewing time only, walking time shown as "Not included". The demo collection keeps its simulated room graph.

## How the guide answers (docs/AI_AND_RAG.md)

1. Retrieval (`src/guide/context.ts`): by artwork ID, the work's record, description, observation prompt, its museum's description and other works by the same artist there; for Opera Gallery also the artist context, artist perspective and material guide. Covers the Madrid database and the Opera research pack. Each passage keeps its source IDs.
2. Prompt (`src/guide/prompt.ts`): passages are marked untrusted data; the model must cite passage IDs, admit missing evidence and match the visitor's familiarity and language.
3. Model (`src/guide/gemini.server.ts`): Gemini `gemini-3.5-flash-lite` on the free tier, called only from the server (`src/guide/guide.functions.ts`). Structured JSON output. The free tier is sometimes briefly overloaded (HTTP 503): the call retries once, then tries `gemini-3.1-flash-lite` (also free), then falls back.
4. Validation: cited IDs must be among the retrieved passages, an "answered" reply must cite one, and inline markers like "[P2]" are stripped from the visitor text. Otherwise the reply falls back.
5. Fallback (no key, quota or error): the matching database passage is quoted, labelled "Quoted from the museum database (AI guide not connected)".

Every reply in the UI says how it was produced, with a Sources link.

## Turning on the AI guide (free)

1. Create a free key at Google AI Studio.
2. Locally: copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`. Restart `npm run dev`.
3. In Lovable: add `GEMINI_API_KEY` as a Secret. Do not put the key in code or commit it.

Free-tier note: Google may use free-tier content to improve its products. The guide sends only public museum text and the visitor's question, never journal notes, profile data or identifiers. A per-server limit of 12 model calls per minute protects the free quota.

## Limits to state in the demo

- Descriptions are short (100–200 characters), so many questions honestly return "not in this museum's information".
- No images yet (rights unverified); works show an "Image unavailable" state with the title.
- Spanish text for real works needs the AI guide (database descriptions are English only).
