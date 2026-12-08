# amuse — app design system

Version 1.1 · 1 December 2026  
Scope: survey-first planning for Madrid museums, galleries where supported, personal guidance during a visit, and sharing afterwards.  
Status: product design direction for implementation. Features and example journeys below describe intended behaviour, not an already functioning app or verified museum coverage.

## 1. The design idea

**A contemporary gallery in your pocket, with a personal record of the art you experience.**

The app should feel clean, culturally informed and easy to use. Think generous white space, confident Swiss-style typography, large images and precise information hierarchy. Art brings the colour and personality. The interface supplies calm, useful structure.

The visual references are Hauser & Wirth and David Zwirner. The experience reference for posting is Strava: a completed experience becomes a personal activity with a title, images, meaningful stats and an optional shared story. These are references for principles; amuse has its own identity, layouts and terminology.

### Five principles

1. **Art first.** Give images room. Keep museum, artist, artwork title and source information close to the work.
2. **Quiet interface, expressive identity.** Mostly white and near-black, with deliberate brand-colour accents.
3. **Personalisation must be visible.** Explain why something fits. Different time budgets, interests and knowledge should produce meaningful changes.
4. **Attention returns to the artwork.** Short explanations first, optional depth, no endless chat requirement.
5. **A visit is worth remembering.** Save and share the experience without turning appreciation of art into a competition.

### Visual boundaries

Avoid glossy gradients, glass effects, floating dashboard tiles, oversized pill controls, heavy shadows, cartoon mascots and coloured containers around every piece of content. Rich paint textures belong in images, not behind paragraphs or form fields. Keep artwork rectangular. Use colour sparingly enough that the logo and art remain distinctive.

## 2. Brand identity

| Element | Specification |
| --- | --- |
| Product name | **amuse**, always lowercase |
| Campaign slogan | **Art at your pace.** |
| Supporting line | **A museum companion shaped around you.** |
| Product description | Discover museums in Madrid and explore the art with guidance shaped around your interests, knowledge and time. |
| Initial interface language | English; keep layouts ready for Spanish and longer translated labels |
| Voice | Warm, curious, clear and culturally informed |

Use the supplied painted wordmark. The black `a` and multicoloured `muse` are the identity; ordinary typeset text is not a replacement logo. Keep the existing slogan spelling unless the team explicitly changes it.

### Logo asset and placement

- Original: [`assets/amuse/brand/wordmark-original.png`](assets/amuse/brand/wordmark-original.png).
- Original banner: [`assets/amuse/brand/banner-original.png`](assets/amuse/brand/banner-original.png).
- Use the original logo on a clean white surface in the app header, onboarding and share-card footer.
- Minimum visible wordmark width: 120 px in the app; preferred 144–168 px. This measures the letters, not the surrounding square PNG canvas.
- Preserve at least half the visible lowercase letter height as clear space on every side.
- The source PNG has substantial white canvas. A dedicated logo viewport may mask **only outer blank canvas**, keeping the complete mark, clear space and original aspect ratio. Do not render the entire square at a tiny size or stretch it into a wide box.
- On a coloured sharing template, place the original logo in a small white footer area with proper padding. Do not invert its colours or place the opaque white bitmap directly over a photograph.
- Do not extract the `a` as an app icon or redraw the mark. A standalone app icon is a separate asset decision.
- The banner is a welcome/marketing image. Its baked-in wording is not app body text. Give essential app copy its own accessible text elements.

## 3. Colour scheme

### Exact brand palette

| Token | Hex | Role |
| --- | --- | --- |
| `brand.ink` | `#111111` | Main text, navigation, outlines |
| `brand.white` | `#FFFFFF` | Main canvas and breathing room |
| `brand.cobalt` | `#244DC5` | Primary actions, active state, links, focus |
| `brand.coral` | `#F16B52` | Warm editorial accents and selected sharing compositions |
| `brand.gold` | `#E7AD19` | Small highlights and warm sharing compositions |
| `brand.teal` | `#168C8C` | Secondary visual emphasis, visit diagrams and progress accents |
| `brand.magenta` | `#C12278` | Expressive editorial detail and saved/liked emphasis |

Aim for roughly 85% neutral interface surface. The five bright colours should be present through the logo and artwork, with usually one dominant functional accent per screen. Do not assign arbitrary rainbow colours to every navigation item.

### Supporting interface colours

These support the identity; they do not replace the exact brand palette.

| Token | Hex | Use |
| --- | --- | --- |
| `surface.subtle` | `#F6F5F2` | Quiet secondary surface, image loading background |
| `border.subtle` | `#E5E3DE` | Decorative dividers |
| `border.control` | `#8A8A8A` | Input boundaries where the boundary communicates interactivity |
| `text.secondary` | `#666666` | Secondary text on white |
| `surface.selected` | `#EEF2FC` | Selected filter background with cobalt text and checkmark |
| `text.teal` | `#106B6B` | Accessible teal-toned small text on white |
| `status.error` | `#B42318` | Error text and icon, always accompanied by a message |

### Contrast rules

Calculated for solid sRGB colours: ink/white **18.88:1**, secondary text/white **5.74:1**, cobalt/white **7.14:1**, magenta/white **5.57:1**. White on the original teal is **4.07:1**, coral **3.02:1**, and gold **2.02:1**. Consequently:

- Use white text on cobalt primary buttons.
- Use near-black text on coral or gold fills. Ink/coral is 6.26:1; ink/gold is 9.34:1.
- Keep original teal for visual accents; use `text.teal` for normal-size teal text on white.
- Colour alone never communicates selected, saved, invalid or completed states.
- Pale divider lines are decorative. Essential controls need a stronger boundary or an equally clear shape/fill.
- Recheck contrast on actual rendered surfaces, especially over images and in disabled or hover states.

## 4. Typography

Use a neutral sans-serif family throughout:

```css
font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
```

This follows the project's Helvetica reference. It is not a claim about the exact typefaces used by the reference galleries or inside the raster logo. Use regular 400, medium 500 where available, and bold 700. Avoid compressed display type or a second decorative font.

| Style | Mobile | Desktop | Weight / line-height |
| --- | --- | --- | --- |
| Editorial display | 40 px | 64 px | 700 / 1.04–1.10 |
| Screen title | 32 px | 44 px | 700 / 1.12 |
| Section title | 24 px | 30 px | 500–700 / 1.20 |
| Item title | 20 px | 24 px | 500–700 / 1.25 |
| Body | 16 px | 17 px | 400 / 1.50 |
| Supporting text | 14 px | 14 px | 400 / 1.45 |
| Caption / metadata | 13 px | 13 px | 400 / 1.40 |
| Visit statistic | 28 px | 36 px | 500–700 / 1.10 |

Use slightly tight tracking for large headings, around `-0.03em`. Body text uses normal tracking. Uppercase labels are short and occasional. Reading columns should stay around 55–70 characters wide. Never use an oversized slogan where a museum description or useful screen title is needed.

## 5. Space, shape and responsive layout

- Spacing scale: **4, 8, 12, 16, 24, 32, 48, 64, 96 px**.
- Mobile content gutter: **20 px**, reducing to 16 px on very narrow screens.
- Tablet gutter: **32 px**. Desktop gutter: **48 px**.
- Maximum main content width: **1280 px**. Long-form artwork reading width: **640 px**. Feed width: **640–680 px**.
- Layout modes: compact below 768 px; medium 768–1199 px; wide 1200 px and above. Content must still reflow at 320 px and with enlarged text.
- Images: square corners by default. Input/button radius: **6 px**. Bottom-sheet top corners: **16 px**. Avatars: circular.
- Borders: 1 px. Avoid resting shadows; reserve a subtle shadow for a temporary elevated sheet where needed.
- Comfortable touch targets: at least **44 × 44 px**. Icon artwork is usually 20–24 px inside that target.
- Respect device safe areas. Sticky navigation and actions must not obscure the last item or keyboard-focused control.

On desktop, museum discovery can use an asymmetric editorial grid with a large lead image and smaller secondary items. Mobile returns to one readable image-led column. Detail pages may place imagery next to text at wide widths; keep mobile reading order image, identity, explanation, actions.

## 6. Image library and art direction

The assets below are copied from this project's real generated outputs into a portable folder. Originals remain preserved. Use these files rather than new stock imagery or recreated versions.

### Brand artwork

| File under `assets/amuse/artworks/` | Character | Suggested placement |
| --- | --- | --- |
| `drip-painting.png` | Airy, colourful poured lines and splashes | Welcome, preference introduction, expressive share-card background |
| `pop-art.png` | Bold contours, dots and brushstrokes | Feed introduction, sharing cover option, occasional editorial feature |
| `mixed-media-collage.png` | Torn paper, translucent layers, print textures | Community feature, visit-journal cover |
| `color-field.png` | Soft luminous stacked colour fields | Quiet welcome variant, reflective post-visit screen |
| `inverted-tree.png` | Rough gestural inverted tree | Secondary editorial feature or journal cover |
| `geometric.png` | Crisp geometric composition | Discovery introduction or simple share-cover option |
| `textured-landscape-light.png` | Bright material painting in logo colours | Preferred material-texture hero; current presentation image |
| `textured-landscape-dark.png` | Deeper, weathered material painting | Alternate editorial asset; use sparingly in the light app |

The first five were made in this chat as drip-painting, pop-art, collage, colour-field and expressionist explorations. Artist references describe creative direction, **not authorship or affiliation**. Display neutral names such as “amuse colour study” if a label is needed. Never identify these images as works by Pollock, Lichtenstein, Rauschenberg, Rothko or Baselitz.

![Light material painting in amuse colours](assets/amuse/artworks/textured-landscape-light.png)

![Original drip-painting exploration](assets/amuse/artworks/drip-painting.png)

### Gallery imagery

`assets/amuse/gallery/arrival.png`, `companion.png`, and `discovery.png` are fictional AI-generated museum scenes. Use them on welcome/editorial surfaces. They are not photographs of Madrid museums or evidence of a partnership. Rotate scenes instead of using the same visitor everywhere.

### Treatment rules

- Show artwork in its original proportions using `contain` on artwork-detail pages. Offer pinch/zoom or an accessible larger view.
- Use `cover` selectively for decorative heroes and feed covers; choose a focal point and offer repositioning for user photos.
- Avoid tinting, blurring or darkening the art to force it into the brand palette. Use a separate text surface when contrast is insufficient.
- Use at most one expressive art image as the visual anchor of a normal screen. Keep the content area white.
- For actual museum and artwork recommendations, use the relevant collection image with a checked source/permission and caption. These brand illustrations are not substitutes for factual collection photography.
- If a collection image is missing, use a quiet “Image unavailable” state with the correct title. Prototype fixtures may use brand studies only when clearly labelled as examples.
- Give decorative images empty alt text; give informative artwork images meaningful alt text. Credits and source links are separate from alt text.
- `assets/amuse/icons/editorial-atlas.png` is the generated presentation icon sheet. It may support editorial prototypes. For production navigation, use a consistent, accessible outline-icon set with 1.75–2 px stroke and clear labels; do not make tiny cropped raster icons the core navigation.

## 7. App structure

The design covers three moments: **discover, experience, remember/share**. Madrid is the first city. A Madrid-wide focus does not mean every institution is already covered.

### Primary navigation

| Tab | Purpose | Important state |
| --- | --- | --- |
| Discover | Browse Madrid museums, search, edit interests | Available without an account |
| Visit | Current stop list, artwork explanations and guide | “Plan a visit” when none is active |
| Feed | Museum-visit posts from people the visitor follows | Helpful empty state until there are posts |
| Profile | Saved visits, personal journal, saved works and settings | Sign-in prompt for syncing and posting; browsing remains available |

Use a four-item bottom bar on mobile with outline icons and visible labels. Active state is cobalt plus a shape/weight change. On desktop, use a quiet horizontal header with the same destinations. The logo returns to Discover. Search stays directly accessible there.

### Main journey: survey first

**The first-use planning experience opens directly into the survey.** Keep the logo and Madrid context visible, then ask whether the visitor already knows the museum they want to visit. A marketing landing page or browsing grid must not replace this first step.

The first decision is about choosing a venue; both branches still personalise the exhibition/artwork experience. A returning visitor with an active visit sees **Continue your visit** and **Plan a new visit**. Starting a new visit opens the survey again, with reusable answers editable rather than silently assumed. Discover, Feed and Profile remain available outside the focused survey.

```mermaid
flowchart TD
    A[Open planning survey: Madrid] --> B{Know your museum?}
    B -->|Yes| C[Select supported museum or gallery]
    B -->|No| D[Theme, mood and visit goal]
    C --> E[Time, art knowledge and visual preferences]
    D --> E
    E --> F[What catches your eye, exploration style, past favourites]
    F --> G[Review answers]
    G --> H{Venue selected?}
    H -->|Yes| I[Plan for that venue]
    H -->|No| J[Personalised Madrid venue suggestions]
    J --> K[Visitor chooses a venue]
    K --> I
    I --> L[Relevant exhibition or collection, artwork stops and explanation]
    L --> M[Explore and ask]
    M --> N[Finish, save privately and choose to share]
```

A supplied **database of several Madrid museums** is the source of eligible venues, exhibitions and artworks. Geographic focus is Madrid; actual coverage is the set of records the team supplies and verifies. The system should not invent institutions, exhibitions or artwork holdings to fill gaps.

## 8. Screen specifications

### 8.1 First entry: location and the branching question

White canvas, existing wordmark, small **Madrid** location context, a concise introduction such as **Let's shape your visit**, and this question:

**Do you already know which museum you want to visit?**

Two clear actions: **Yes, I have one in mind** and **No, help me choose**. Show these as large text-led selectable rows with simple icons. No account wall and no decorative artwork that pushes the answers below the first screen.

Location service can establish that the visitor is in Madrid **if permission is granted**. Request it contextually with **Use my location**, not as an unexplained operating-system prompt on launch. Always offer **Continue with Madrid**. Denied, unavailable or approximate location must not block the MVP. If location is outside Madrid, explain that the current experience covers Madrid and allow planning a Madrid visit. Never silently pretend the device is in Madrid or that other cities are supported.

Only retain precise location when a specific enabled feature requires it; a city-level planning context is enough for the survey. A visible visit date can default to today in Europe/Madrid and remain editable when checking exhibition dates or opening information.

### 8.2 Known-museum branch: choose a Madrid venue

Selecting Yes opens a searchable list of **supported museums in Madrid**, populated from the supplied database. Each row has a real venue name, representative image when available, short collection/theme description and location. Search by name and common aliases; do not make someone spell an accented name perfectly to find a match.

Include a **Galleries** category only when the database has sufficient gallery and exhibition records to support a useful visit. A venue type alone is not enough. Keep unsupported galleries out of the guided-visit picker, or clearly identify discovery-only listings. Do not promise that the list contains every museum or gallery in the city.

After selection, pin the venue name above subsequent questions with **Change**. This branch personalises the chosen venue's visit; it must not recommend switching museums simply because a preference has no match there. Offer an explanation and supported alternatives inside the venue, with a separate optional **Help me choose another museum** action.

If the desired venue is missing, show **This museum isn't in our guided collection yet** and offer to search supported places or return to the No branch. Do not fabricate its collection.

### 8.3 Survey question bank and branch order

The copy below is the implementation starting point. Use the same answer IDs in the accompanying [`survey.schema.json`](survey.schema.json). Genre/style, subject, mood, knowledge and exploration preference are separate signals. A visitor can like portraits and abstract colour, or be an expert who wants a short explanation today.

#### Branch A: “Yes, I know my museum”

| Order | Question | Answer treatment | Purpose |
| --- | --- | --- | --- |
| A1 | **Which museum are you visiting?** | Search/select an eligible venue from the supplied Madrid database; galleries when supported | Locks the venue for this plan |
| A2 | **How much time do you have inside the museum?** | 30, 60, 90, 120 minutes, or custom positive minutes | Sets the viewing budget; travel to the museum is separate |
| A3 | **How familiar are you with art?** | New to it / Some experience / I like going deeper | Sets explanatory vocabulary and context |
| A4 | **Which art styles are you most drawn to?** | Six square image-led art choices, select up to three; A mix of styles and the exclusive Open to anything below the grid | Gives a visual starting point for selection |
| A5 | **What tends to catch your eye?** | People and portraits / Nature and landscapes / Abstract and bold / Everyday life and objects / Open to anything | Captures subject and visual interests |
| A6 | **How do you like to explore an exhibition?** | A few works in depth / A balanced mix / A broad overview / Help me discover something unexpected | Adjusts the breadth/depth of the stop list |
| A7 | **Is there an artist, exhibition or museum you've loved?** | Optional searchable suggestions plus free text and Nothing comes to mind | Adds a personal reference without requiring art vocabulary |
| Review | **Your visit, your way** | Venue, time and answers with individual Edit actions | Confirms inputs before **Build my visit** |

A5–A7 supply the additional discovery requested for this branch. A5/A6 support an explicit no-preference answer; A7 is always optional. Optional mood/goal controls may appear under **Fine-tune my visit** rather than repeating the entire unknown-museum flow.

#### Branch B: “No, help me choose”

| Order | Question | Answer treatment | Purpose |
| --- | --- | --- | --- |
| B1 | **What would you like to explore?** | Art and artists / History and culture / Design and objects / Something unexpected / Help me decide; only include themes represented by the dataset | Matches museum/exhibition themes |
| B2 | **What are you feeling like today?** | Calm and reflective / Curious and ready to learn / Bold and energetic / Open to a surprise | A self-described experience preference, not an inferred psychological label |
| B3 | **How much time do you have inside the museum?** | Same time control as A2 | Helps compare feasible visit sizes |
| B4 | **What would you like to get out of the visit?** | Understand something new / Feel inspired / Slow down and look / See a few highlights / Discover something unfamiliar | Establishes the visitor's desired outcome |
| B5 | **How familiar are you with art?** | Same knowledge control as A3 | Sets explanatory support |
| B6 | **Which art styles are you most drawn to?** | Same six image-led art choices and text-only alternatives as A4; optional for visitors who prefer non-art themes | Captures visual preferences without excluding other museum types |
| B7 | **What tends to catch your eye?** | Same choices as A5 | Captures subject/visual interest |
| B8 | **How do you like to explore an exhibition?** | Same choices as A6 | Sets breadth/depth and discovery balance |
| B9 | **Is there an artist, exhibition or museum you've loved?** | Same optional reference as A7 | Adds a personal taste anchor |
| Review | **Here's what you're looking for** | Time, theme, mood, goal and shared answers with Edit actions | Submits with **Find my museum** |

Do not turn every preference into a mandatory gate. After time and an explicit preference or **Help me decide**, allow **Show my suggestions**; the visitor can continue with the remaining discovery questions to refine the match. The full sequence remains available and does not ask the same shared question twice. Art-specific choices are optional when a visitor selects a non-art theme.

#### Visual art choices: supplied artwork references

Use the six supplied square artwork files directly, each with its short plain-language style label below the image. The purpose is to help visitors express taste; recognising or identifying a work is not a test. Do not infer an artist, title, date or museum attribution from these files. Below the grid, keep **A mix of styles** and **Open to anything** as text-only choices. Open to anything is exclusive and clears all other selections.

Starting categories, in display order: **Classical and figurative**, **Impressionist and light-filled**, **Expressive and emotional**, **Abstract and geometric**, **Bold and graphic**, and **Loose and layered**. Their existing answer IDs remain stable; Loose and layered uses `loose_layered`. A mix of styles retains `mix`. Select up to three options across the image cards and A mix of styles. Only map a choice to catalogue tags that exist; keep unavailable interests as preferences rather than pretending a matching work exists. These categories should be tested for clarity.

Initial reference works for preparing the picture cards:

| Reference work | Example use | Source / asset status |
| --- | --- | --- |
| Vincent van Gogh, *Self-Portrait with a Straw Hat*, 1887 | People/portraits subject card; expression and visible brushwork | [The Met object 436532](https://www.metmuseum.org/art/collection/search/436532). [Official API record](https://collectionapi.metmuseum.org/public/collection/v1/objects/436532) returned `isPublicDomain: true` and an image URL on 1 December 2026. Image source is recorded in `survey.schema.json`; not downloaded into this bundle. |
| Vincent van Gogh, *Wheat Field with Cypresses*, 1889 | Nature/landscapes subject card | [The Met object 436535](https://www.metmuseum.org/art/collection/search/436535). [Official API record](https://collectionapi.metmuseum.org/public/collection/v1/objects/436535) returned `isPublicDomain: true` and an image URL on 1 December 2026. Source recorded; image not downloaded into this bundle. |
| Vasily Kandinsky, *Improvisation 27 (Garden of Love II)*, 1912 | Abstract/bold reference candidate | [Official collection record](https://www.metmuseum.org/es/art/collection/search/488319). Identity verified; reuse-ready image/rights designation not verified in this pass. Keep this image slot unpublished until checked or replaced with a verified reproduction. |

The Met's [Open Access policy](https://www.metmuseum.org/hubs/open-access) describes its CC0 image programme; check the **individual image record**, not just the artist's age or the museum's general policy. Some famous works have no reusable image in the API. Build the remaining style cards from individually verified reproductions; these three records do not constitute a complete six-style image set.

Preference examples can come from museums outside Madrid, but the survey must label them as **Taste references — not the works in your visit**. Never suggest the Met's works are in a Madrid venue. Use more than one example per style over time so a single painting's colour or subject does not define the entire genre. Do not recolour famous paintings to fit amuse. Generated brand studies remain welcome/editorial art, not stand-ins labelled as famous works.

On mobile, use a two-column image grid with at least a 44 px selectable target, a checkmark and a clear caption. Each supplied image stays square within a consistent card frame. Tapping the image selects it. Keyboard and screen-reader users receive the same labels and selection state. Do not auto-advance multi-select questions.

#### Discovery options and behaviour shared by both branches

- **Subject:** People and portraits; Nature and landscapes; Abstract and bold; Everyday life and objects; Open to anything. Multi-select is allowed.
- **Exploration:** A few works in depth; A balanced mix; A broad overview; Help me discover something unexpected. Add **No preference**.
- **Past favourite:** Accept an artist, exhibition or museum name. Suggest known entities without requiring a match. Keep unmatched text as a preference hint, not a new factual record or a guaranteed Madrid offering.
- **Knowledge:** Change support and vocabulary, never the assumed ability to enjoy unfamiliar art. Allow a separate **Keep it brief** option later regardless of knowledge level.
- **Mood and goal:** Use explicit visitor choices to tune presentation and explain the recommendation. Do not infer mental health, identity or personality from them. They are soft preferences, not guarantees of an emotional outcome.

#### Survey layout and state

One dominant question per screen, white background, concise text, visible Back, retained values and a clear Continue action. Use a short stage label/progress indicator that accounts for the current branch; do not display a fixed total that becomes incorrect after switching branches. The visual art question can occupy a whole screen. Secondary discovery questions can be skipped or refined after initial results.

Store a session draft with the branch, selected venue and answers. Back navigation and recoverable errors preserve it. Switching Yes to No keeps shared preferences but removes the hard venue constraint. Switching No to Yes preserves shared answers, asks for a venue and treats theme/mood/goal as optional refinements. Changing a venue invalidates the old route and triggers a new checked result; it never keeps another museum's artworks attached to the new venue.

Before submission show a brief editable summary. Prevent duplicate requests, show meaningful progress and retain the draft on failure. No login is needed to complete the survey. Persisting a profile across visits is a separate, explicit visitor choice.

#### Output: museum, exhibition and personal route

**Known venue:** show the selected museum/gallery, relevant exhibition or permanent collection, and a personalised set of artwork/exhibit stops inside it. Explain how the selections connect to the answers. Honour the venue selection unless the visitor changes it.

**Unknown venue:** first show a best-fit supported museum with a reason and a small set of alternatives when eligible records exist. Let the visitor inspect and choose a venue, then build its exhibition/collection and stop plan. The overall journey still ends in a complete proposed visit, rather than stopping at a generic museum list.

The result includes:

1. Museum/gallery identity and a brief **Why this fits you** explanation grounded in catalogue themes.
2. Exhibition or collection identity and date applicability when known. Show the permanent collection when that is the supported choice; never invent a temporary show.
3. An ordered list of artwork/exhibit stops with title, image when available, relevance reason, viewing estimate and source access.
4. Plain-language explanations matched to knowledge and depth, plus prompts and follow-up questions during the visit.
5. A time summary distinguishing known viewing time from any checked travel between rooms, and an honest limitation when a complete duration cannot be verified.
6. **Edit answers**, **Change museum**, **Replace a stop**, **Why these choices?**, and **Start visit** actions.

“Personalised route” describes the intended experience. Render it as a stop sequence by default; draw an indoor walking route only when verified room connections, status and travel data support it. The MVP's default is one chosen venue per visit, even though its recommendation catalogue covers several Madrid museums. A multi-venue city itinerary would require a separate time/travel design.

### 8.3.1 Database-grounded matching contract

The team will supply a database of several Madrid museums. Design and recommendation logic must distinguish **planned data**, **loaded records** and **verified current information**; no connection or full catalogue is claimed by this specification.

| Data entity | Fields needed for the experience |
| --- | --- |
| Venue | Stable ID, name/aliases, type (museum/gallery), city, description, themes, source links, content verification date, discovery/guidance readiness; coordinates when known |
| Exhibition / collection | Stable ID, parent venue ID, title, description/themes, temporary/permanent designation, start/end dates when applicable, source and verification date |
| Artwork / exhibit | Stable ID, parent venue and exhibition/collection IDs, title, artist where known, approved description, style/subject/theme tags, image reference/credit/reuse status, display eligibility, source links, viewing estimate; room where known |
| Route support | Room connections, accessibility constraints, closures and travel-time estimates, with sources and verification date; optional until supported |

Application checks first constrain the candidate set to eligible Madrid records, the chosen venue if any, relevant date/display status and explicit exclusions. AI can interpret preference language, compare supported themes, explain matches and adapt the wording. Recommendation text must reference existing IDs; the backend rejects invented IDs and cross-museum mismatches.

Each generated suggestion uses retrieved, approved records. No model-only claims about current shows, room numbers, opening hours or availability. Unknown fields stay unknown. Retrieval can be an exact/filtered lookup for a small catalogue; a vector database is not a required product assumption.

If an interest has no match in the chosen museum, acknowledge that and offer the nearest supported choice without silently changing the venue. If no eligible museum fits, explain the catalogue limit and let the visitor broaden preferences. Never relax a hard exclusion without their choice. When even one stop cannot fit the known viewing budget, say so and offer a longer budget or another supported venue.

### 8.4 Museum detail

Large identity image, museum name, clear factual description, relevant visitor information and sources. Place **Why it fits you** near the primary action. Show representative works only when they belong to the museum's actual catalogue.

Primary action: **Build my visit** when survey answers exist, otherwise **Plan my visit** to enter the known-venue survey branch. Secondary: **Save museum**. If the museum has discovery information but insufficient artwork records for guidance, say so and keep its sourced discovery page useful. Do not promise a full guided visit for unsupported coverage.

### 8.5 Visit plan

Title: **Your visit at [museum]**. Show the selected exhibition or collection, time budget and an editable survey summary. The selected museum, its exhibition and each artwork must share valid catalogue relationships. Use an ordered artwork list with a small thumbnail, title, artist where known, specific relevance reason and qualified viewing estimate. Allow replace, remove and reorder where the data supports it.

Viewing time and walking time are different. A stop list is the default when room connections are unknown. Only show a walking order, room-level map or total visit-duration estimate after route checks. Unverified travel time must not look like a guaranteed fit.

Primary action: **Start visit**. The design does not impose a universal three-stop cap; the number should fit the agreed catalogue and time logic. Prototype examples may use three works, clearly as examples.

### 8.6 Artwork detail / guide

Image first, followed by title, artist, date/medium where known, and source access. Then a concise initial explanation, around 60–100 words as a starting content target, and one specific **Look closer** prompt.

Example prompt style: “Where does your eye go first?” A question about a specific painted detail must be supported by the actual record/image. Avoid prescribing an emotion or inventing the artist's intention.

Actions: **Explain more simply**, **Go deeper**, **Ask about this work**, **Save** and **Next stop**. Keep the current work visible when asking a question. Longer reading expands in place; it should not push the image out of reach permanently.

### 8.7 Ask about the art

A compact conversational sheet or page, anchored to the current artwork. Start with a couple of useful example questions rather than a blank generic chatbot. Answers include unobtrusive source links. Give a clear unsupported-answer response, for example: “I couldn't find that in the museum information available. I can explain the work's technique instead.”

Retain the question and visit state on errors. Never display invented sources, room locations or a claim that retrieval guarantees correctness. Loading copy: **Finding an explanation…**. Stop/retry controls are available when appropriate.

### 8.8 Finish visit

Visitor explicitly ends the visit, reviews completed works and can add a note, choose photos and optionally rate the museum. Preserve the earlier product direction of a **1–10 rating**, with accessible labelled input; do not silently change it to five stars.

Primary action: **Save visit**. Follow with **Create a post** as an optional next step. A suggested stop is not automatically a completed work. Planned minutes are not recorded visit duration.

## 9. Posting: a museum activity feed

**A post is a visit, not just an uploaded picture.** Borrow Strava's experience-recap structure: identity, activity title, prominent media, a small stats row and conversation. Translate the vocabulary and visual identity to art.

### Post anatomy, in order

1. Avatar, display name, visit date and visibility indicator.
2. Visitor-written title, such as **A slow afternoon with modern art**.
3. Museum name and city. For a multi-museum journal entry, name the actual included museums.
4. Large photo carousel, a verified visit diagram, or a selected amuse artwork cover.
5. Two or three meaningful visit stats, when supported.
6. Short caption, then a clearly labelled **Read more** expansion.
7. Optional saved/favourite work references linked to their actual records.
8. Reaction, comment and save controls with accessible labels. Overflow menu for edit/delete on owned posts, or report on others' posts.

Use white, full-width feed rows separated by space or fine rules rather than cards with heavy borders/shadows. Media is the centre of attention. A small magenta reaction accent can add warmth; retain cobalt for navigation and primary actions. Do not copy Strava orange, its logo, proprietary badges or exact screen composition.

### Museum stats and data integrity

| Stat | Definition | Fallback |
| --- | --- | --- |
| Visit duration | Elapsed time between explicit start/end, including pauses unless separately measured | Label a user-entered duration as such; omit if unknown |
| Works explored | Distinct works the visitor explicitly marks as explored | Do not count recommendations, image views or AI messages as completed works |
| Museums visited | Distinct museums the visitor marks as visited | A single-museum visit usually shows museum name rather than a redundant count |
| Personal rating | Optional visitor-provided score out of 10 | Hide when absent; no invented aggregate |

No speed, calories, pace, competitive rank or inferred distance. A route line appears only when the actual route is available. If only a planned stop order exists, label it **Visit plan**. If there is no verified spatial data, use a beautifully typeset sequence of artwork stops instead of drawing a fictional GPS trail.

### Illustrative feed row

```text
[Avatar] Alex                                     1 Dec · Followers
A slow afternoon with modern art
Example Museum · Madrid

[Large photo or artwork-cover carousel]

72 min                         5
Visit duration                 Works explored

“I stayed longest with the work I almost skipped.”

[Appreciate]     [Comment]     [Save]               [More]
```

All names, museum text and statistics in this wireframe are demonstration fixtures. A brand-study cover must not imply that the visitor photographed or saw that painting in a real museum. The cover picker labels these options **amuse artwork cover**.

### Interaction and visibility

- Feed defaults to **Following**, with recent posts first. Discovery of public posts is a separate view when real content exists.
- Save a completed visit privately by default. Creating a public/followers post requires an explicit action and a visible audience choice.
- Audience choices: **Only me**, **Followers**, **Public**. For a new post, default to Only me until the visitor chooses otherwise.
- For a private account, follower access requires approval. Keep audience labels consistent across feed, profile and post detail.
- Reactions are a simple **Appreciate** action with an undo state. No competitive streaks or fastest-visitor messaging.
- Comments, reporting and blocking must be available before launching a public social feed. Clear ownership actions: edit, change visibility, delete.
- Preserve a local draft if photo upload or posting fails; do not show a published state before the save succeeds.

## 10. Post creation and share cards

### Composer

After Save visit, offer **Create a post**. Prefill only facts from that visit. Let the visitor edit the title/caption, select and reorder photos, choose a cover, include/hide each statistic and set the audience. A preview should match the final post.

Primary button stays specific: **Publish post** for Followers/Public, **Save privately** for Only me. Publishing is an explicit confirmation; editing a caption or finishing a visit never posts automatically.

Request photo access when adding a photo. Core visit planning works without camera, photo, location or notification permissions. Strip unnecessary location metadata from uploaded images and make precise-location sharing an explicit choice.

### Share-card formats

Provide **1080 × 1350** portrait, **1080 × 1920** story and **1080 × 1080** square exports. Export a high-quality image with safe margins; keep a text summary available for accessibility. The platform's native share sheet is opened only after the visitor chooses Share.

Three templates are enough:

| Template | Layout |
| --- | --- |
| Photo journal | Photo-led upper area; white lower area containing title, museum, selected stats and small original logo |
| Visit sequence | White background; selected artwork thumbnails and an ordered stop sequence; one cobalt connecting line where sequence is known |
| Colour study | Visitor-selected generated artwork cover from this project; separate white caption/stat area; strong black typography and small logo |

For portrait exports keep at least 64 px internal margin; for story format keep essential content away from the top/bottom platform-overlay areas, initially 250 px top and bottom, then test in the target apps. Aim for 2–3 stats, a short title and one photo/cover. Do not put long captions over busy art. Limit the logo's presence so the visitor's experience stays primary.

Hidden stats stay hidden in exported cards. A change to post audience does not recall an image already shared elsewhere; explain this at the relevant sharing step in plain language. External social accounts are optional.

## 11. Profile, journal and saved content

Profile uses an editorial header: avatar, name, short bio, follower controls and a restrained total-visits summary based on actual saved visits. Below, show **Visits**, **Saved** and **About** as simple text tabs.

The personal journal is useful even without public posts. A grid/list toggle can reveal photo-led visits or a chronological log. A museum map is a supporting journal view when valid museum coordinates exist; it is not evidence of tracked indoor movement. Keep private visits visible only to their owner.

A rating-by-museum-type view may support reflection later. Label it personal preference rather than objective museum quality. Empty state: **Your next visit starts here** with a link to Discover; never fabricate friends or activity to populate a demo feed without clear demo labelling.

## 12. Components and states

| Component | Visual / interaction specification |
| --- | --- |
| Primary button | Cobalt fill, white label, 48 px minimum height, 6 px radius; clear focus and loading state |
| Secondary button | White or transparent surface, ink label, visible boundary or text/action treatment |
| Text link | Cobalt, underline or another visible link cue; descriptive label |
| Filter | Compact text-led control; selected tint, cobalt text and a checkmark; easy clear/reset |
| Museum / artwork item | Image, identity and meaningful supporting text; save action separate from main link |
| Source disclosure | “Sources” link leading to readable source names and links, without implementation jargon |
| Stat | Large number, small explicit unit/label; align numbers without making a dashboard |
| Toast | Short result with undo where useful; never the only place an error is explained |
| Sheet / dialog | Clear title and close action; focus containment; return focus on dismissal |
| Form field | Persistent label, meaningful help text, inline error and retained value |

Show loading skeletons with stable image aspect ratios and no excessive shimmer. Empty searches offer clear/reset or broader interests. Offline/errors preserve already loaded content and inputs. Unknown values stay unknown. Disabled controls remain legible and explain the missing prerequisite when needed.

## 13. Motion and behaviour

Use short functional transitions: 120–180 ms for controls, around 200 ms for sheets and state changes. No parallax or autoplay hero carousels. Avoid moving artwork while a visitor is reading. Respect reduced-motion settings. A save/reaction can have a small opacity/scale response; avoid confetti after visiting art.

## 14. Accessibility

Target WCAG 2.2 AA in implementation. This is a requirement, not a claim of completed compliance testing.

- Semantic headings, landmarks and real buttons/links; visible keyboard focus.
- At least 4.5:1 normal-text contrast, 3:1 large-text and essential graphical/control contrast where applicable.
- Touch targets of at least 44 px; sufficient spacing between save, share and overflow actions.
- Text enlargement and 200% zoom must preserve content and action access.
- Label icons and inputs; selected state is not conveyed by colour alone.
- Image carousels have accessible controls and position labels. No autoplay media.
- Announce async completion/errors without repeatedly interrupting screen-reader users.
- Meaningful error recovery, captions/transcripts if audio/video is introduced, and a text alternative to any map or diagram.

## 15. Example design tokens

These values are a framework-neutral starting point. Use semantic roles in components rather than scattering literal colours throughout the app.

```css
:root {
  --amuse-ink: #111111;
  --amuse-white: #ffffff;
  --amuse-cobalt: #244dc5;
  --amuse-coral: #f16b52;
  --amuse-gold: #e7ad19;
  --amuse-teal: #168c8c;
  --amuse-magenta: #c12278;
  --surface-canvas: #ffffff;
  --surface-subtle: #f6f5f2;
  --surface-selected: #eef2fc;
  --text-primary: #111111;
  --text-secondary: #666666;
  --text-teal: #106b6b;
  --border-subtle: #e5e3de;
  --border-control: #8a8a8a;
  --action-primary: #244dc5;
  --action-on-primary: #ffffff;
  --status-error: #b42318;
  --font-ui: "Helvetica Neue", Helvetica, Arial, sans-serif;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-24: 96px;
  --radius-art: 0px;
  --radius-control: 6px;
  --radius-sheet: 16px;
  --target-min: 44px;
  --content-max: 1280px;
  --reading-max: 640px;
}
```

### Image performance

Preserve the supplied PNGs as masters. During implementation, make responsive delivery variants without changing the composition or colour treatment. Use a smaller image for a feed thumbnail and load the larger asset only for detail/zoom; do not download all brand artwork on first entry. Reserve image dimensions before loading, lazy-load offscreen feed media and keep source/credit text usable when media fails.

## 16. Scope and implementation order

This document adds a fully specified social/posting direction at the user's request. It supersedes earlier design assumptions that sharing should be absent, while leaving release sequencing open to the team.

1. Establish logo handling, tokens, responsive shell and real catalogue/image provenance.
2. Build the survey-first Yes/No branches, Madrid database-backed museum/exhibition matching, selected-venue plan, guide, source display and fallback states.
3. Build the private visit journal, finish-visit review, cover selection and share-card export.
4. Connect profiles, follower visibility, feed publishing, comments and reporting together as a complete social slice.

For a prototype, use clearly labelled fixtures and keep unavailable operations explicit. Never display a working Publish button if it cannot save. Scanning, audio guides, global discovery, automatic location tracking and full indoor routing need separate implementation/data decisions. Their absence should not prevent a useful guided visit or private journal.

## 17. Acceptance review

Before treating a screen or flow as ready:

- The original amuse logo is legible, correctly proportioned and given clear space.
- White/ink dominate the interface; accent colours have a clear role and readable contrast.
- Artwork is the visual anchor; metadata is precise and images are correctly attributed.
- The generated art library is actually used on appropriate brand/editorial surfaces and is never labelled as a real collection.
- First-time planning opens with the Madrid-context survey and the known-museum Yes/No question.
- Both branches preserve shared answers and end in a supported museum, exhibition/collection and personal stop plan.
- Famous-picture preferences use correctly identified source images and never imply those reference works are in Madrid.
- Selected venues stay fixed; switching venue clears and rebuilds the previous venue-specific plan.
- Galleries appear as guided destinations only when their catalogue records support the experience.
- Changes to interests, time and depth have observable effects or an honest catalogue-limit explanation.
- Source-backed answers and missing-evidence responses are both designed.
- Post cards show a visit, with truthful stats and editable media; export respects hidden details.
- Saving is private by default; publishing and audience changes are deliberate.
- Feed/report/block and error states exist before public social launch.
- Layouts fit at 320, 390, 768 and 1440 px, with large text, keyboard use and reduced motion checked.
- The app feels like a calm gallery publication made interactive, with a useful social journal attached.

## 18. References, asset provenance and open decisions

### Design references

- [Hauser & Wirth](https://www.hauserwirth.com/): gallery/editorial reference supplied by the user; reviewed 1 December 2026. Image-led exhibition identity and clear artist/location/date information inform our interpretation.
- [David Zwirner](https://www.davidzwirner.com/), [Exhibitions](https://www.davidzwirner.com/exhibitions): user-specified aesthetic reference. Search results were available; direct page requests returned HTTP 403. No claim is made to have audited its exact current styling or fonts.
- [Strava: sharing activities](https://support.strava.com/en-us/articles/15401840-sharing-your-strava-activities): reference for sharing an experience using media and selected information. Its GPS eligibility rules are specific to Strava and are not amuse requirements.
- [Strava: adding photos and videos](https://support.strava.com/en-us/articles/15401859-how-do-i-add-videos-and-photos-to-my-activity): reference for choosing/reordering visit media and selecting a cover.

The detailed colours, layouts, interaction specifications and museum-post model in this document are **proposed amuse design decisions**, not copied specifications from these services.

- [W3C: WCAG 2.2](https://www.w3.org/TR/WCAG22/): accessibility requirements reference. The 44 px touch-target size above is an amuse design choice; this document does not claim that every specified choice is a minimum AA requirement.

### Project provenance

Sources: this chat's retained amuse identity; the user's 1 December survey-first branching flow and planned multi-museum Madrid database; user direction for Madrid-wide discovery and guidance; original App Overview; and the generated images made here on 29–30 November 2026. The supplied logo/banner are copied unchanged. Asset dimensions, file hashes and original paths are recorded in [`assets/amuse/asset-manifest.json`](assets/amuse/asset-manifest.json).

### Decisions still requiring product/data agreement

Exact contents of the supplied Madrid database, per-venue gallery feasibility, complete verified famous-picture survey set, approved artwork/source records and image permissions; route data; account/storage implementation; social release timing and moderation operations; final standalone app-icon asset. These do not change the visual direction specified above. No branding acceptance, museum partnership, implementation or visitor validation is inferred from this document.


### Revision 1.1 decision note

The user explicitly specified survey-first entry, the known-museum Yes/No branch, Madrid context/location, optional gallery coverage, time/knowledge/visual taste and shared discovery questions, followed by museum/exhibition/route output. This replaces version 1.0's browse-first default. Brand identity, clean gallery styling and visit-sharing design remain unchanged. `survey.schema.json` is the companion question/data contract; its source-image entries distinguish verified available image URLs from pending image slots. No museum database was supplied or connected during this document update.
