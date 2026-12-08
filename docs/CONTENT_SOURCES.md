# amuse — content sources and research limits

The following links were inspected during the preceding project discussion on 1 December 2026. They are starting evidence, not a downloaded/approved dataset, API guarantee, image licence or assurance of current onsite conditions. Recheck the relevant pages when importing.

## Pilot candidate evidence

Thyssen thematic route “En línea” includes artwork explanations, room references, a route-map context and an explicit not-on-display marker for one listed work:
https://www.museothyssen.org/visita/recorridos-tematicos/linea

Thyssen collection virtual visit is a possible orientation source, not a verified machine-readable room graph:
https://www.museothyssen.org/thyssenmultimedia/visitas-virtuales/coleccion

Reina Sofía collection-room example lists room context and works:
https://www.museoreinasofia.es/colecciones/sala-20201/

Reina Sofía official plan is a possible layout source; the reviewed material warns of reorganisation/temporary room closure:
https://recursos.museoreinasofia.es/Visita/plano.pdf

No complete comparative audit of Prado/Thyssen/Reina Sofía or Madrid galleries has been completed. An attempted Prado routes URL and an attempted Thyssen individual-artwork URL were inaccessible through the browsing tool; do not cite them as successfully inspected or infer missing museum data from a tool access failure. No verified artwork-by-artwork timing dataset has been gathered.

## Audit checklist

For each candidate, sample 10–15 works before importing a large catalogue. Check stable IDs/URLs, sufficient interpretive depth, relevant theme variety, current display status, room location, connected-room evidence, source languages, source dates, image/text permitted use and update effort. Prefer a coherent connected subset to broad unverified coverage.

An official source can be read without necessarily permitting unrestricted copying of images/text. Use authorised assets and reviewed summaries with attribution; do not assume an API or open licence exists. Record unknowns and ask for an alternative asset rather than laundering them into invented facts.

For galleries, start with exhibition discovery/date/official link. Add route-ready coverage only when a specific exhibition has adequate artwork and location data. Treat temporary exhibitions as time-bounded records with update ownership.

## Reina Sofía supplied research and images (8 December 2026)

Louisa supplied `reina-sofia-madrid.json`, checked 8 December 2026, containing the main-site practical details, 12 existing object updates, three optional illustrated works, three temporary exhibitions and five editorial looking guides. The bundled source records retain their official URLs and check dates. Room numbers and display status are published hints, not live verification or a checked navigation graph.

The four supplied JPEGs are mapped only by their exact `asset_path`. `src/data/reina/IMAGE-CREDITS.md` records the Wikimedia Commons credits, original terms, CC BY-SA 4.0 / CC BY 2.0 / Public Domain Mark 1.0 licences and resize-only changes. No other museum artwork image is inferred to be reusable; those records link to the official object or viewer page instead.

## Platform and model sources

- Lovable GitHub sync: https://docs.lovable.dev/integrations/github
- Lovable Supabase connection: https://docs.lovable.dev/integrations/supabase
- Generation candidate: https://aistudio.google.com/docs/models/gemini-3.5-flash-lite
- Comparison candidate: https://aistudio.google.com/docs/models/gemini-3.8-flash
- Embeddings: https://ai.google.dev/gemini-api/docs/embeddings

Provider capabilities are documented claims, not amuse benchmark results. No live price or account entitlement is asserted in this pack. Verify again at integration time.
