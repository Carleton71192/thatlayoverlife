# Homepage UX fixes inside the live page (30 Nov 2026)

Branch claude/home-ux-2026-11-30. Nothing was written to Webflow, nothing published, no Memberstack, no forms submitted.
Only the homepage head page code changes (folder page-head/). Footer block and site core: unchanged.

## Blocks

| Block | Before | After | Limit |
|---|---|---|---|
| Homepage head page code | 11,399 chars | 14,467 chars | 50,000 |
| Homepage footer page code | 5,286 chars | 5,286 chars (unchanged) | 50,000 |
| New inline script tll-home-older-js-v1 | | 438 chars inside the tag (481 with the tag) | 2,000 |
| Registered site scripts | | none added | 15 |

before.html is byte-equal to the saved 28 Nov page's head block (one match in the saved page).
The variant page is the saved page with that block swapped for after.html; re-extracting it gives after.html exactly.

## Fixes applied (all eight)

- older-floor-shrink: card bylines 12 to 14px (56 cards), Lounge postcard place names 12 to 16px (5), "The people who went" names 12 to 16px (4).
- older-search-target: search field on phones 22px to 48px tall. Name and form unchanged. At 1440 it stays 72.8px.
- older-letter-email: email field on phones 30.8px to 48px. The label now names the field (labels: "Email address"; before: none).
- older-letter-link-target: "Get the letter and hear when they open →" tap area 19px to 45px tall; it stays inline, the line box keeps its height (45px at 390, 23px at 1440) and the text sits at the same spot inside it.
- phone-dedupe-close: "Read the stories" hidden in the closing band; "Build your map →" stays (390 and 1440).
- identity-labels-13: every listed label measures 13px at 390 and 1440. Letter spacing set in em scales with it; where the live CSS sets it in px (val eyebrow 2px, dashboard label 2px, letter note 1.5px, guides columns 2.4px) it stays the same px.
- identity-one-send-a-photo: chapter 06 keeps "Send your trip →"; its "Send a photo" is hidden. The Lounge "Send a photo" still shows.
- Left at 12px as asked (measured): chips, card place tags, photo captions, "More landing weekly."; footer and nav unchanged.

## Measurements, before vs after (offline render of the saved page, seeded, dpr 1)

| | 390 before | 390 after | 1440 before | 1440 after |
|---|---|---|---|---|
| Horizontal overflow | none | none | none | none |
| Page errors | 0 | 0 | 0 | 0 |
| Layout shift at load | 0 | 0 | 0.0005 | 0.0005 |
| Layout shift after scrolling the page | 0.1399 | 0.1366 | 0.2158 | 0.2158 |
| Text under 14px (render.cjs count) | 141 | 127 | 150 | 135 |
| Targets under 44px tall | 6 | 3 | 31 | 30 |
| Contrast fails | 0 | 0 | 0 | 0 |
| Page height | 14,425 | 14,539 | 13,767 | 13,791 |
| Search field top | 4,606 | 4,624 | 5,419 | 5,426 |

The three phone targets left under 44px are the skip link, the nav logo and the nav button (nav is off limits).

Library: still moves sideways. Phone: row 1,948px wide in a 370px window, one swipe width moves the first card from x 20 to x -304 (both).
Desktop: still pinned, the first card goes from x 28 to -521 at mid scroll and -1015 near the end (both, identical).

Every chapter still there: the same 13 headings in the same order, 13 sections, 56 polaroids, 5 postcards,
4 faces, the four full-width photo bands (Rio, Denmark, Montenegro, Antarctica) and the Magnus photo, all the same heights.
Full numbers: measurements.json.

## Things to know

- One new wrap: on phones the dashboard label "Sample passport: the editor's map. Log in and yours takes its place." goes from 2 lines to 3 (+26px). Part of the approved 13px set; see shots/dashboard-390.jpg.
- The round dot ring seen at the left edge of some phone crops (over "Counted from your map", over "Founding 01") is a fixed element of the live page, the same in before and after; it lands there because of where the crop was taken.
- The 6 Oct hero title rules, the 12 Nov rose focus ring, the 11 Nov board, the members-lead library order and "Coordinates stay, 12px floor" are untouched.
- Owner crops at deviceScaleFactor 2 ask for bigger photo files than the offline cache has; five photos were drawn from the biggest cached size of the same picture (1600 or 800 wide). Nothing was fetched. Full pages are dpr 1, scaled down.
- Not done here: "search higher up" was not in the approved list, so search stays where it is (it moves 18px lower on phones because the labels above it grew).

## Shots (shots/, before on the left, after on the right, JPEG quality 80, 5.2 MB in all)

full-390.jpg, full-1440.jpg; library-390, library-1440; pitch-chips-390/1440; search-390; guides-390/1440; dashboard-390/1440;
chapter03-390/1440; soon-line-390; lounge-390/1440; people-390/1440; chapter06-390/1440; founders-390; letter-390; closing-390/1440.

## Follow-up after the check (30 Nov)
- Check note 2 fixed: the "Get the letter" link keeps its 13px tap padding, but the keyboard ring drops it (`:focus-visible{padding-block:0}`), so the ring no longer crosses the line above.
- Check note 4 fixed: the 48px fields now apply up to 900px, which covers tablets and 200% zoom on a laptop. Offline probe: search 48px and email 48px at both 390 and 768.
- Re-render of the revised page: 0 page errors, 0 console errors, 0 contrast fails, 94 cache hits, 0 misses; same small-text and target counts as the build.
- Correction: seven fixes, not eight.
- Still open, needs Nancy: search higher up (moves the guides board, which she placed on 11 Nov) and the library on phones (no change passed both judges).
