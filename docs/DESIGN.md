# amuse — design specification

Version 0.1 | 1 December 2026 | Buildable first interpretation for visual review

The group accepted the calm contemporary gallery direction. Specific fonts, spacing, navigation and component choices below are proposed defaults, not previously approved visual artifacts. Build the first preview from these and invite feedback on screens.

## 1 Experience principles

Art first: images lead; controls support looking and learning. Calm confidence: readable short passages, careful hierarchy and generous space. Personal guidance: explain why a work fits without pretending to know the visitor intimately. Depth by choice: start concise, expand on request. Continuity: the current museum, route and artwork stay clear. Sources accessible without interrupting the main reading flow.

## 2 Brand and tokens

Name amuse, exact selling line art at your pace. Use the supplied approved wordmark when present. If absent, use a small plain lowercase text wordmark as a labelled temporary asset in the delivery notes. Do not simulate the painted interior with a random gradient or regenerate the logo.

| Token | Initial value/use |
| --- | --- |
| canvas | #FAF8F4, warm near-white page background |
| surface | #FFFFFF, cards/reading panels |
| ink | #111111, primary text |
| muted ink | #555B61, secondary text; verify contrast |
| line | #E4E0DA, decorative dividers only, not essential control boundaries |
| primary | #244DC5, primary actions/selected controls/focus |
| primary soft | #EEF2FC, subtle selected/background state |
| teal | #168C8C, limited supporting accents; check contrast before small text |
| coral/gold/magenta | #F16B52 / #E7AD19 / #C12278, sparing decorative details only |
| space | 4, 8, 12, 16, 24, 32, 48, 64px |
| radius | 10px controls; 16px cards; 24px occasional feature panel |
| shadow | Very light, used for floating controls; cards primarily use space/borders |

Implement as shared CSS variables or existing theme tokens. Do not scatter hex codes through components. One screen should usually use cobalt plus neutrals, not every brand colour. Status is expressed with text/icon as well as colour. Verify text contrast and essential control visibility.

## 3 Typography

Proposed pairing: Newsreader or another available restrained editorial serif for large headings; Inter or an available clean sans serif for UI/body. Prefer locally bundled fonts if present. Fall back gracefully to Georgia/Arial; no broken font dependency. Use actual licensed files or a supported font source; do not assume they are embedded here.

Mobile: H1 32/38, H2 25/31, H3 20/26, body 16/25, secondary 14/21, control 15–16px. Desktop hero up to 52/58. Keep long passages around 60–70 characters per line. Avoid tiny all-caps labels and dense academic blocks.

## 4 Layout and navigation

Mobile base at 390px, support 360px without horizontal scrolling; desktop maximum content width approximately 1200px. Mobile outer padding 20px; desktop 32–48px. Main navigation: Explore, My route, Journal. Small account/language control accessible from header/menu. Desktop header navigation; mobile bottom navigation with safe-area padding. Hide the bottom bar in focused quiz steps if needed, retaining a clear back control.

Explore: welcoming short proposition, one featured route-ready collection, a clearly distinct discovery-only example, artwork preview and a primary Plan my visit action. No fake ratings, subscriber counts or partner logos.

Route overview: title, estimated duration, scope notice, ordered stops, time breakdown, Edit preferences and Start visit. Desktop list plus schematic; mobile list first with optional View map. Show progress only after a visit starts.

Artwork page: large uncropped artwork image/placeholder, title and artist, room and route context, Why this stop, main explanation, What to notice, deeper context and Ask about this work. Sources open a sheet/panel. Keep the primary reading surface uncluttered.

Journal: saved/planned routes distinct from completed visits. Empty state invites the first plan. Visit detail separates actually visited stops, skipped works and private reflection.

## 5 Core components

- Primary button: cobalt background/white text, minimum 44px target, 48–52px preferred height. Descriptive action labels. Clear hover/focus/disabled/loading states.
- Secondary button: surface/ink, visible border. Destructive action labelled and confirmed where data loss matters.
- Interest chip: text + selected check, toggleable by keyboard. Do not rely on colour alone. Quiz config supplies labels/options.
- Artwork card: image first, title/artist, one relevant reason, room and viewing estimate; avoid a wall of metadata.
- Route stop: step number, artwork thumbnail, room, viewing minutes, completion state; transition minutes between stops.
- Source chip/panel: source title, institution, passage/source ID where useful, external link and verification date. An external link must point to a real source, not a fabricated page.
- Language switch: English / Español; preserve current screen and selections. Translate labels and dates consistently. Art titles may keep their source title with a reviewed translation when available.
- Account sheet: Continue exploring plus optional sign-in/save explanation. In Phase 0, use explicit demo simulation rather than requesting real credentials.
- Chat: current artwork always visible; suggested questions, short reply, source chips and follow-up field. Phase 0 labels replies Sample response.
- Notices: compact Demo badge and first-use sample-data explanation; clear unavailable/closed status; no constant giant disclaimer interrupting the experience.

## 6 Images and maps

Preserve complete artwork proportions using contain on detail screens, with a quiet neutral surrounding area. Cards may use a consistent frame but should not misleadingly crop away the work; default contain. Add actual artwork alt text when verified, not invented visual details. No AI-generated substitute passed off as a real painting.

Use approved artwork files if present with provenance. Otherwise follow DEMO_CONTENT.md: deliberate labelled abstract preview panels are layout fixtures, not authentic paintings. Do not rely on random remote image URLs or hotlink museum images without checking their use.

Map is a simple room-connection schematic, labelled Schematic and Demo where appropriate. It must not look like live GPS. Real routes need checked room topology. A schematic is not an accessibility-certified navigation aid.

## 7 Copy and depth

Voice warm, curious, clear and culturally informed. Use specific selection reasons instead of “perfect for you.” Do not equate sophistication with obscure vocabulary. Examples: Plan my visit; Your route; Why this stop; Look closer; Ask about this work; Save this route; Finish visit; Keep a reflection; Preview shared summary.

Never claim a route is optimal or a total time is guaranteed. Show “About 54 min” with a nearby breakdown. Empty source state says what is unavailable. Unsupported answer example: “I don't have enough information in this collection's sources to answer that. I can explain…” Only offer a related supported topic.

## 8 Responsive states and motion

Render selected/unselected quiz states; generating route; no fitting route; artwork unavailable; image missing; source sheet; answer loading; unsupported question; save failure; empty journal; completed visit; revoked share. Phase 0 exposes representative states via a small developer/demo menu, not cluttered product controls.

Use restrained 150–220ms transitions. Respect reduced motion. Do not animate artwork continuously, use heavy parallax, auto-play video or hide essential controls on hover. Focus is visible; dialogs trap/restore focus appropriately; all controls work with keyboard.

## 9 What to show at review

Provide mobile and desktop views of Explore, Preferences, Route and Artwork; include the journey summary and language switch in the working preview. Ask for feedback on mood, imagery, text density, ease of planning and route clarity. Separate missing original brand assets from actual layout issues. Store approved visual decisions in DECISIONS.md after feedback.
