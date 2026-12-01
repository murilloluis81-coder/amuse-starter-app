# amuse — data contracts

Version 0.1. Phase 0 implements TypeScript equivalents and local adapters only. Later database migrations should follow these domain concepts; do not provision tables merely because they are listed here.

## Core records

| Entity | Required conceptual fields |
| --- | --- |
| Museum | id, name, city, coverageLevel (discovery/route-ready), officialUrl, practicalInfoCheckedAt, defaultStartRoomId, demo flag |
| Exhibition/collection | id, museumId, title, type (permanent/temporary/demo), date range when applicable, sourceIds, checkedAt, routeCoverageStatus |
| Artwork | id, collectionId, title, creator nullable, dateLabel nullable, medium nullable, approvedSummary, themes, roomId nullable, displayStatus (verified-displayed/unavailable/unknown/simulated), locationCheckedAt, sourceIds, imageId nullable, demo flag |
| Image asset | id, local/storage reference, sourceUrl, credit, reuseStatus, altTextByLanguage, checkedAt |
| Room | id, museumId, floorLabel, label, schematicPosition optional, verification/source, demo flag |
| Room edge | fromRoomId, toRoomId, estimatedMinutes, directionality, availability, provenance, checkedAt; accessibility characteristics only when verified |
| Viewing estimate | artworkId, baseMinutes, paceRule, provenance (assumption/published/observed/synthetic), checkedAt |
| Source document | id, institution, title, canonicalUrl nullable only for fixtures, language, fetchedAt, reviewedAt, reuseNotes, approved status, demo flag |
| Source passage | id, documentId, text, artworkIds, themes, language, section/page locator; embedding reference optional |

Unknown values are nullable/explicit, never invented. Real artwork routing requires verified-displayed status, a room, a source and a connected route graph. Display eligibility is a curated snapshot, not a live guarantee. A collection page alone does not prove display status. Do not store missing real URLs as invented links.

## Visitor records

Use managed authentication; never design a custom password table. UserProfile references the auth user ID and stores only needed preferences/language. Route has owner nullable while guest, museum/collection, preferences snapshot, start point, stop IDs/order, viewing/walking/buffer/total minutes, content version and created/updated dates. Stop has route ID, artwork ID, order, viewing allocation and status (planned/visited/skipped). Visit stores actual explicit progress and completion. Reflection is private and belongs to a visit/user. Do not save raw chat history by default; make persistence a separate considered choice.

Source snapshots and current records must be distinguishable. Saved plans retain their old version; revalidate before a real visit. Show changed rooms/status and let the visitor accept a revised plan.

## Share records

A share uses an unguessable token and an explicit allowlisted snapshot: visitor-selected display name if any, collection title, visited artwork titles/images only when reuse permits, optional user-approved note and a broad date label if chosen. No email/auth ID, private profile, raw chat, exact timestamps or unapproved note. Public view must not join back to unrestricted owner tables. Add createdAt/revokedAt and enforce revocation server-side. Visit posts (PRD v0.5 F14) are separate records, not share snapshots.

## Social records (PRD v0.5)

Post: id, owner, visit ID, title, caption, cover reference, media references, chosen stats, audience (only-me/followers/public), created/updated/deleted dates. Follow: follower, followee, status (requested/approved) for private accounts. Reaction (Appreciate): post, user. Comment: post, author, text, dates, removal state. Report and Block: reporter/blocker, target, reason, status. Feed queries return only posts the viewer may see by audience, follow status and blocks; never join to private notes, preferences or raw chat. Strip unnecessary photo location metadata on upload.

## Access boundaries for later implementation

Public approved catalogue readable to guests. Only authorised content administrators write catalogue/source data. Owners alone read/write private profiles, plans, progress and notes. Public share endpoint returns only the share snapshot if active. Post visibility is enforced server-side by audience, follow approval and blocks. Never expose a database service-role key. Explicitly test user A cannot read/write user B records and public links cannot enumerate private data. Database existence does not imply access controls are correctly configured.

## Data ingestion gate

1. Record official source and permitted use for text/images separately.
2. Extract into staging records, preserve provenance and uncertainty.
3. Human review approves factual summaries and any visible-detail prompts.
4. Check room/display status and graph connections for route-ready works.
5. Set estimated timing provenance and scope.
6. Validate IDs, source links, image handling and graph connectivity.
7. Promote approved records into the serving catalogue; retain import/version history.

Temporary exhibition end dates and status need explicit checks. Choose an owner and review cadence before calling the data current. Synthetic fixtures remain separate from real imports and must never satisfy real-data release gates.

## Response contracts

Route response: routeId, collectionId, ordered stops with artworkId/roomId/reason/sourceIds/viewingMinutes, walkingMinutes, bufferMinutes, totalMinutes, estimateScope, contentVersion and warnings. Server computes arithmetic and order; model-provided IDs/reasons are untrusted until checked.

Q&A response: status (answered/insufficient-evidence), answerText, sourcePassageIds, artworkIds, language and limitations. Validate source IDs against retrieved approved passages. Valid IDs do not by themselves prove each claim is entailed; content review/evaluation must check support.
