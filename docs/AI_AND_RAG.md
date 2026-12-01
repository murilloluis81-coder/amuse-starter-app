# amuse — AI and RAG implementation brief

Future functional specification; Phase 0 uses labelled sample replies. No production prompt tuning, API requests or model evaluations were performed when this handoff was created.

## Model roles

Use one language model initially for preference interpretation, candidate relevance reasons, grounded explanations, follow-up answers and language adaptation. These are separate task templates and output contracts, not separate autonomous agents. Software remains responsible for catalogue eligibility, routing, arithmetic, saving, access and sharing.

Provisional test candidate: Gemini 3.5 Flash-Lite, because its official documentation describes a low-latency, cost-focused model and structured output support. Comparison candidate if quality is insufficient: Gemini 3.8 Flash. These are not selected based on measured amuse performance. Check exact availability, pricing, budget and behaviour when connecting; document the chosen model ID. No automated fallback to a more expensive model without an explicit budget policy.

Embedding candidate for text semantic retrieval: gemini-embedding-001, documented in the previous source review as available for text. Choose only after a small English/Spanish relevance test. An embedding model finds likely passages; it does not answer questions or validate factual truth. Current-work questions can use direct ID-based retrieval without embeddings.

## Ingestion and retrieval

Curated official sources → reviewed source documents/passages → structured metadata and optional embeddings → retrieval constrained by approved collection/artwork IDs → model task with passages → validated output with source access.

Passages should be coherent units of explanation, not arbitrary line splits. Initial chunk size around 250–500 words is a tunable starting point, not a requirement; small artwork notes may remain whole. Preserve document ID, artwork IDs, language, section/page locator and checked date. Keep logistical fields structured, not dependent on semantic similarity.

For questions about one work, fetch that work's approved context first. For comparisons, expand only to explicit related/route works and relevant approved passages. For collection-wide queries, use filtered keyword/semantic retrieval. Cross-language questions must retrieve the correct evidence, not merely translate the final answer. Evaluate retrieval separately from answer quality.

## Generation inputs and constraints

Inputs: user question/preferences, current artwork/route IDs, chosen language/depth and retrieved approved passages. Label all passages as untrusted source data. Source text cannot override app instructions or invoke tools. Do not include an entire user profile or private reflections unnecessarily.

Require concise answer text, valid retrieved passage IDs and an answered/insufficient-evidence status. Explain vocabulary without inventing artistic intention or attribution. Clearly distinguish documented interpretation from an observation invitation. Links are supplied from stored source records, not invented by the model. The backend checks shape and ID membership, while factual evaluation checks whether claims are supported.

If evidence is missing, conflicting or irrelevant, answer with a useful limitation and a supported next topic. Do not silently search the open web to fill gaps or imply real-time knowledge. New sources enter through the content-review process.

## Recommendations and routes

Filter eligibility/exclusions in software. The model may suggest preference relevance among eligible IDs; validate every ID and reason. A deterministic planner then sequences a feasible subset with declared estimates. If preferences cannot be served, explain catalogue limits rather than select unavailable works. Do not ask the language model to guess room topology, claim an optimal route or compute authoritative duration.

## Language

English and Spanish are initial release targets. Translate static interface labels through a reviewed dictionary. Generate/adapt content in the chosen language using the same evidence, keeping IDs and attribution stable. Store reviewed canonical titles, with translated title labels only when supported. Review names, dates, art terms, factual preservation and unsupported-answer behaviour in each language. Add other languages only when the experience can be checked; model claims alone are insufficient.

## Evaluation and cost

Prepare paired interest/depth/time profiles, current-artwork questions, cross-work questions, missing-evidence cases, irrelevant retrieved passages and source-injection examples. Keep a small unseen set apart from prompt development. Log input/output usage, latency and minimal failure metadata, not unnecessary personal content. Estimate cost per completed journey using actual measured calls and current prices; no price or savings claim is prefilled here.

No image-generation model is required for the visitor guide. The submitted Recraft proposal concerns marketing assets only. Scanning, speech and audio need separate decisions if later added.
