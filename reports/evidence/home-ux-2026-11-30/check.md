# Independent check: homepage UX fixes (30 Nov 2026)

Checked: branch claude/home-ux-2026-11-30 at d4a1e38 (fetched into a separate worktree). Nothing was written to Webflow, nothing published, no Memberstack, no form sent (every non-GET aborted), no outreach. Nothing fetched from Webflow.

**Verdict: PASS WITH NOTES.** The code change is what the builder says: small, additive, and it keeps every chapter and its look. Notes 1 and 2 should reach Nancy with the before/after.

## What holds

- before.html is byte-equal to the live 28 Nov head block (11,399 chars, one match in the saved page). I extracted it myself with tools/page-code-from-html.py.
- after.html is the live block unchanged, plus 3,068 characters at its end: style tll-home-older-v1, script tll-home-older-js-v1, style tll-home-ux-1130-v1. My own variant (saved page with the block swapped) is identical to the builder's variant.html, and re-extracting it gives after.html exactly. Footer block (5,286) unchanged, site core unchanged.
- Limits: head 14,467 of 50,000. One inline script, 438 characters inside the tag (481 with it), limit 2,000. No registered scripts added.
- Every rule maps to one of the listed fixes. Every font change on the page is 12px to 13, 14 or 16px, only on the listed selectors. Chips, card place tags, stamps, hero coordinates, captions, luggage tag, postcards, "More landing weekly.", nav and footer keep their sizes. The 14px and 16px restores match the sizes the live CSS sets (.h3-card-by 14px, .h3-pc span b 16px, .tll-mg-faces b 16px in core v16).
- The 6 Oct hero rules, 12 Nov rose ring, 11 Nov board and the members-lead library order are untouched. The hero is pixel-identical at 1920, and identical at 390 down to the library eyebrow.
- Render: the harness gives 94 cache hits and 0 Webflow misses at 390 and 1440, with the real hero photo and nav. Numbers match the builder: text under 14px 141 to 127 and 150 to 135, targets under 44px 6 to 3 and 31 to 30, 0 contrast fails, 0 errors.
- At 320, 375, 390, 430, 768, 1024, 1440 and 1920, plus 200% zoom (720 and 640 at dpr 2): no horizontal overflow, 0 page errors and nothing newly clipped. Six cards, 13 sections and all five photo bands are present at every width.
- Keyboard only (390, 1440): the tab order is identical except for the two hidden duplicate links. Every stop shows a ring and is in view.
- Library: it behaves the same before and after under touch drag at 390 (first card x 20 to -304, one card per swipe, vertical drag still scrolls the page), mouse wheel at 1440 (pinned, x 65 to -310 to -685 to -1061 to -1070, back to 65), horizontal wheel, keyboard, and reduced motion (at 1440 it unpins into a sideways row).
- Forms: search with Enter goes to GET /stories?q=Patagonia, the same before and after. The letter form's POST to webflow.com was aborted all 4 times (fail box shown); nothing was sent. The email field now has the accessible name "Email address" (before: none).

## Visible differences, chapter by chapter (full pages at 390 and 1440, compared side by side)

Hero, pitch and chips, library, guides board, the five photo bands, dashboard, chapter 03 with its checklist, Magnus beside the rose panel, the Lounge with its postcards, the people, chapter 06, the letter, the closing band and the footer all keep their layout, colors, photos and words. Besides easier reading (labels 1px larger, bylines and names back to 14 and 16px), the visible differences are:
- Chapter 06 shows only "Send your trip →". The closing band shows only "Build your map →" (both approved).
- On phones the search and email fields are taller (48px), which puts a little more space around them.
- The page is 22 to 146px longer depending on width. At 320 it is 31px shorter, because the stacked duplicate buttons are gone.

No reader would call this a redesign.

## Findings

1. **Two of Nancy's four named fixes are not in this change (scope, not a builder error).** She asked for "bigger tiny labels, search higher up, no repeated buttons, the library easier on phones". The approved list covered the first and third only.
   - Search is still 32% of the way down a 390 phone (y 4,624 of 14,575, the 29th tab stop), and now sits 18px lower than before.
   - The library on phones is unchanged: same row, same large gap between title and minutes line.
   - Proposals for both exist (phone-search-up and identity's search-up script, and phone-lib-meta).
   - The builder report says "Not applied: none" and does not mention the library. Tell Nancy plainly before she sees the shots.
2. **New: the focus ring on "Get the letter and hear when they open →" cuts through the line above at 320 to 430.**
   - Repro: at 390, tab to that link. The ring of its second line runs through "Guides, visa dates and city hubs are on the way." (check/soon-focus-390.jpg, before on top).
   - The 13px inline padding also lets a tap on the lower half of that first line open the link.
   - At 768 and up the link is on one line and the ring is clean.
   - Simple fix: keep the padding only at 600px and up, or drop it while the link has focus (`.tll-soon-line a:focus-visible{padding-block:0}`).
3. **More new wraps than reported.**
   - At 430 (a common large phone), "03 · Living there, not passing through" and the letter note "No schedule we'd break. Unsubscribe anytime." go from 1 line to 2.
   - The dashboard label also goes from 2 lines to 3 at 375 and 768, not only at 390.
   - These are cosmetic and part of the 13px fix, but they belong in the owner notes.
4. **The 48px fields are phone-only (600px and under).**
   - At 768 the search field is 39px and the email field 37px.
   - At 200% zoom on a 1440 or 1280 screen (an older reader zooming the desktop), search is 36 or 32px and email 35 or 31px.
   - To cover them, widen the media query to 900px.
5. **Count mismatch.** The report and notes.md say "all eight" fixes but list seven. Either name the eighth or say seven.
6. **Pre-existing, unchanged (for the record).**
   - On phones the card place-tag box touches or overlaps the postmark stamp box on 3 cards at 375 and 390, and 5 at 320 (the text stays readable in the 390 shot).
   - Tabbing through the library at 390 leaves cards 2, 4 and 6 partly off screen when they get focus.
   - Layout shift after scrolling at 1440 is 0.2158.
   - All of these are the same before and after.

## Files

- check/soon-focus-390.jpg: the focus ring, before on top, after below.
- check/check-measurements.json: per-width sizes, field heights, hidden buttons, library runs and form runs.
- Scratch: /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/home/checkwork. It holds PROGRESS.md, harness.cjs, sweep.cjs, kbd.cjs, lib.cjs, forms.cjs, soon.cjs and the renders.

Bandwidth: 0 MB from Webflow, about 55 browser page loads, saved pages and the asset cache only.
