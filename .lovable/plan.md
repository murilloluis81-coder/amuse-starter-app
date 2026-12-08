# Discover as Home — review and plan

## What exists today
- `/` is the Feed (Plan a visit button, Resume visit, one sample post). `/feed` redirects to `/`.
- `/discover` has a title, a Plan a visit button, museum search and the museum cards (Opera, Reina Sofía, others).
- Header: painted wordmark links to the Feed ("amuse — Feed").
- Bottom bar: Feed · Discover · Plan · Friends · Profile; order lives in one place and drives swipes and the paint wipe.
- `/plan` without options is the shared survey entry used by the Plan tab and the Feed button.
- Paint wipe between tabs and corner splashes are built (Option A).

## Assumptions to flag
- The launch logo reveal and the walkthrough tour do NOT exist yet (they were Pass 3). The brief calls them "existing"; they will be built here.
- Feed has no real friends data; it stays a labelled sample, with an empty state when nobody is followed.

## Changes
1. Home = Discover at `/`: welcome block (heading, one sentence, dark Plan a visit, Browse museums link, Resume visit when a route is active, three-step How it works, Take a tour link) above the current Discover content.
2. Feed moves to `/feed`; `/discover` redirects to `/` so old links keep working.
3. Tab order becomes Discover · Feed · Plan · Friends · Profile; Discover selected on Home.
4. Wordmark links to Home ("Amuse home"); from another tab it plays the wipe; on Home it scrolls to top.
5. Launch reveal once per session (muse in colour, faint a), then Home. Skipped for direct links and reduced motion.
6. Five-step skippable tour starting on Discover, following the new order; never touches survey or visit progress.
7. Corner splash kept clear of headings and buttons on Home.

## Checks
Phone preview: first-time visitor reaches the survey in one tap, Feed one tap away, wordmark returns Home, Resume visit works; reduced motion; direct artwork/shared links; tests for tab order.
