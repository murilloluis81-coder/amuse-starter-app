# Feed-first navigation, paint transitions, launch reveal and tour

## What the live project has today
- Shared layout: `AppShell` (header + mobile bottom bar) wraps every page from `__root.tsx`.
- Bottom bar today: Discover · Visit · Scan · Feed · Profile. Header logo links to Discover.
- `/` is the survey entry ("Do you already know…", known / help branches) with the Resume visit block; `/plan` holds the survey steps; `/visit` is the active-visit entry.
- `/feed` shows one labelled sample post (`src/data/demo/feed.ts`) or an empty state. Posts have author, initials, date, audience, title, museum, duration, works — but no rating and no photo of the visit itself (cover is an artwork).
- Wordmark: one PNG, `public/brand/amuse-logo.png`.
- No motion library is installed; animations would use CSS / Web Animations.
- Tests: `src/test/app-routing.test.tsx` plus domain tests.

## Gaps to flag
1. **No Friends data at all.** No people, follow relationships, search or profiles exist. Plan: a Friends screen with a clearly labelled sample list (reusing the demo toggle) and an honest empty state; follow/unfollow only flips local demo state, labelled as preview. Feed and Friends read the same demo "following" list.
2. **Ratings and visit photos are missing** from posts. Rating shows only when present (sample post gets one, labelled sample); photo falls back to the cover artwork.
3. **Like / comment / save don't exist**, so they stay hidden.
4. **Scan leaves the bottom bar** (brief fixes five tabs). Scan stays reachable from the active visit and artwork stops, not removed.
5. **Wordmark is a single flat PNG.** The pale silhouette and "colored muse, pale a" reveal will use the PNG as a CSS mask; the dark "a" in the header is the PNG as-is.
6. **Brush and splash artwork** do not exist as assets. They will be drawn as SVG (brush, bristle band, corner splashes) in brand pigments, matched to the mockup.

## Pass 1 — Feed home, five destinations, survey entry
- New tab order: Feed `/` · Discover `/discover` · Plan `/plan` (center, dark plus button) · Friends `/friends` · Profile `/profile`, with labels, visible indicator and `aria-current`. Same five on desktop header.
- `/` becomes the Feed: wordmark header, dark **Plan a visit**, "Friends' visits", posts or empty state linking to Friends, plus the existing **Resume visit** block when a visit is active.
- Current survey entry moves to `/plan` (no step = entry screen); `/plan?branch&step` unchanged. `/feed` redirects to `/`. Header logo links to Feed.
- New `/friends` screen as described in gap 1.
- Bottom-bar padding includes the safe area. Focused screens (survey steps, stops, shared route) keep hiding the bar.
- Horizontal swipe between adjacent tabs on top-level screens only, ignoring vertical scrolls, carousels and edge zones.

## Pass 2 — Wipe and corner splash (Feed → Discover first)
- One `PaintTransition` overlay in `AppShell`, triggered only when the main tab changes (tap, swipe, or Plan a visit). Direction follows tab order.
- Brush SVG leads a full-height textured band; destination revealed behind its trailing edge with a clip-path; tab switches on arrival. ~1,000 ms.
- `CornerSplash` per tab: Discover cobalt+coral, Plan magenta+gold, Feed/Friends/Profile restrained pairs; one drip, few droplets, `aria-hidden`, `pointer-events: none`, scaled down on narrow widths.
- Rapid input cancels the running wipe and jumps to the newest destination; reduced motion = instant navigation + static splash.
- Tune on mobile preview with Feed → Discover, then enable for all tabs.

## Pass 3 — Launch reveal and walkthrough
- Once per session (sessionStorage): white screen, pale wordmark, brush sweeps across "muse" revealing colour via mask, "a" stays pale, hold, fade to the intended route (deep links honoured). ~2.5 s. Reduced motion or asset failure skips it.
- Five-step tour card above the bottom bar, opened after first launch on Feed: Skip tour, "1 of 5", Next/Done, switches tabs without touching survey answers; focus trapped in the card; completion saved in the local demo store.

## Checks
- Update routing tests: `/` is Feed, Plan tab and Plan a visit reach the same entry, both branches still work, `/feed` redirects, shared links and Resume visit still open.
- Unit tests: swipe target selection, transition cancel logic, tour persistence, once-per-session launch.
- Playwright at 375 px and desktop: launch order, each tab settles with one splash clear of headings and answers, reduced-motion path, keyboard focus.
- Real-phone Safari/Chrome testing can't be done from here.

## Technical details
- Files touched: `app-shell.tsx`, `routes/index.tsx` (Feed), `routes/plan.tsx` (entry screen), `routes/feed.tsx` (redirect), new `routes/friends.tsx`, new `components/amuse/paint-transition.tsx`, `corner-splash.tsx`, `launch-reveal.tsx`, `tour.tsx`, `data/demo/friends.ts`, `state/demo-store.tsx` (following, tour flag), `i18n/strings.ts` (EN/ES).
- Docs: DECISIONS.md, PROJECT_MEMORY.md, DESIGN.md, USER_FLOWS.md updated.
