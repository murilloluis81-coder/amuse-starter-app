# amuse — screens and flows

Editable routes below are implementation defaults. User-facing views must remain coherent at mobile and desktop sizes. All Phase 0 actions use local declared fixtures, including save/sign-in/share simulations.

## Routes

| View           | Suggested path            | Contents and primary action                                     |
| -------------- | ------------------------- | --------------------------------------------------------------- |
| Explore        | /                         | Route-ready collection, discovery-only coverage, Plan my visit  |
| Collection     | /collections/:id          | Scope, themes, source access, coverage, start planning          |
| Preferences    | /plan                     | Interests, familiarity, time, pace, language; Generate my route |
| Route          | /routes/:id               | Stops, rooms, estimated breakdown; Start visit / Save           |
| Artwork stop   | /routes/:id/stops/:stopId | Explanation, observation, deeper context, sources, chat         |
| Journal        | /journal                  | Planned routes and completed visits                             |
| Visit summary  | /visits/:id               | Visited/skipped works, reflection, share preview                |
| Shared summary | /shared/:token            | Explicitly shared read-only fields only; unavailable state      |

Account and sources can be sheets rather than full pages. Chat is anchored to the current artwork. Avoid a detached generic chatbot page.

## Main guest journey

Explore → collection → preferences → route → start visit → artwork stop → ask question / next stop → finish → summary. Planning as guest requires no account. Guest can see a local preview summary; real cross-device history requires account save in later phases. Phase 0 saved state uses the Demo label throughout.

Quiz defaults: interests multi-select from config; familiarity (curious / comfortable / experienced); time presets 30/60/90 minutes plus a positive custom value; pace (quick / balanced / contemplative); English/Spanish. Depth defaults to more context for the target audience but remains adjustable. Include surprise-me as an alternative to specific interests. No need to decide all future options before implementation; keep the config in one place.

Generate validates inputs, shows progress, then resolves to a valid plan or a no-fit explanation. Never let a loading animation run indefinitely. Phase 0 simulates a short delay, then uses a clearly specified fixture plan. Do not claim sample plans respond to arbitrary profiles via real AI.

## Changes during planning

Back/Edit retains choices. Replace swaps an unvisited stop and rechecks timing/connectivity. If no eligible substitute exists, explain and retain the prior valid plan. Do not silently regenerate everything. Viewing a different language does not reset route or visited state.

## During visit

Opening a stop does not mark it visited. Mark visited is explicit and reversible. Skip records a skipped state, not completion. Next stop follows route order. A shorter remaining budget replans only future stops; completed stops stay in the journal. If the reduced budget cannot fit another work plus known travel, offer finish visit rather than fabricate a route. Fixed start point applies to initial planning; later real replanning starts from the known current room or asks for it.

## Save and sign-in

Guest presses Save → explain benefit → sign in or Continue as guest → after genuine successful auth, save once and return to route. Preserve the guest plan through the transition. Phase 0 uses a “Simulate sign-in” control, no password/email capture, and “Saved on this device for preview” confirmation. A sample profile must never be shown as a real authenticated account.

## Artwork and sources

Explanation starts concise. Look closer expands verified context. Ask about this work supports suggested questions and free text. Sources opens institution/title/date and direct links. Missing evidence gets a helpful limitation rather than an invented answer. Phase 0 canned replies must be labelled and any arbitrary unsupported question gets the declared demo fallback.

## Completion and sharing

Finish visit → distinguish visited/skipped/planned → optionally write private reflection → save. Share action opens a field-by-field preview, notes off by default → explicit create → read-only summary. Phase 0 previews the summary only; no real public URL, clipboard success or external posting is simulated as real. Later real sharing supports revocation and an unavailable state.

Posting (PRD v0.5): Save visit → optional Create a post → title, caption, cover, stats, audience (default Only me) → Save privately or Publish post. Feed tab shows Following posts with Appreciate; comments, report and block come with the live social slice. Phase 0 saves Only me posts locally and keeps Publish disabled.

## Required interface states

Guest and demo profile; valid/invalid quiz; route loading and no fit; selected/visited/skipped; image missing; missing source; supported/unsupported sample reply; empty/populated journal; save failure; share preview; shared page unavailable. Demo controls may expose states for review without implying production behaviour.

## Opera Gallery self-guided looking visit (8 December)

Discover Madrid → Opera Gallery Madrid → choose Madrid date, optional time and minutes inside → longest fitting looking guide → Start looking guide → explicitly mark/unmark looking steps. This is a separate temporary self-guided checklist, not the room-route planner or saved visit history. The known-venue survey accepts Opera and hands off to this view. The help branch offers Quick gallery visit for a fitting 15–45-minute slot; closed/holiday/too-short slots omit it without hiding discovery. Optional date/time also appears on the shared time question.

Exhibitions derive On view / Upcoming / Past from the selected date, including closing days. Outside a listed exhibition show the current-display reminder and, if open long enough, the general 15-minute guide. Artwork-example links open `/artworks/:artworkId` with medium/dimensions, artist/exhibition context, supplied looking prompts and source sheets. Always ask visitors to confirm display on arrival. Official gallery, exhibition and artwork pictures with visible source credits, following Louisa’s permission confirmation; no live inventory, indoor navigation, travel estimate, ticket price or accessibility promise.

## Reina Sofía self-guided collection visit (8 December)

Discover Madrid → Reina Sofía → selected Madrid date, optional time and 30/45/60/90 minutes inside → best interest-matched fitting editorial guide → optional temporary checklist. The known-venue branch retains Reina Sofía when selected; the help branch only suggests it when a guide fits. Another explicitly selected venue is never replaced.

The collection page shows the Sabatini photograph and licence, main address, both entrances, published hours, €12 general ticket link, map, directions and dated temporary exhibitions. Tuesday/annual closures, local-holiday rechecks, Sunday hours, last admission and required gallery exit constrain suggestions. Time is inside the museum and travel is separate. La Menesunda is not automatically included in a quick guide.

All 15 artwork records open at `/artworks/:artworkId`, retaining the 12 legacy IDs and adding three illustrated supplements. The Fair is room hint 205.11; Spanish Dancer I remains browsable but catalogue-only. Room labels do not provide navigation. The three supplied artwork images show their exact alt text, credit, licence and original terms. Following Louisa's confirmed reuse permission, the other 12 records use their official museum pictures and the collection/Discovery lead uses the museum's official Sabatini façade image, all with visible credits and source links. Guernica also retains its official gigapixel viewer. Guide completion is temporary and is not saved visit history.
