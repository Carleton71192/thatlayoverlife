# Independent check: tag vs stamp draft (home library cards)

**Verdict: PASS WITH NOTES**

The draft does what it says and breaks nothing. The notes are about how heavy the wrapped tags look, not about function. Nothing was written to the repo or to Webflow by this check. 0 Webflow GETs, 0 network fetches (all from copied caches). Chrome only, offline, photos are gray placeholders.

## What I ran
My own scripts, not the builder's result files. The six cards of each set were laid out by the page's own redraw (I clicked the "All" chip), a different route from the builder's. Snippet appended after the live head block of the saved www home (1 Dec). JetBrains Mono loaded in every run (ten M = 72.0px).

## Result per view (all 57 cards, before and after)

| View | Row | Before: overlap / near / cut | After: overlap / near / cut | Tags changed | After: lines 1 / 2 / 3+ |
|---|---|---|---|---|---|
| 320 | swipe | 39 / 0 / 28 | 0 / 0 / 0 | 39 | 18 / 29 / 9, one on 5 |
| 360 | swipe | 36 / 0 / 17 | 0 / 0 / 0 | 36 | 21 / 31 / 5 |
| 375 | swipe | 33 / 3 / 15 | 0 / 0 / 0 | 36 | 21 / 31 / 5 |
| 390 | swipe | 28 / 5 / 7 | 0 / 0 / 0 | 33 | 24 / 31 / 2 |
| 414 | swipe | 20 / 2 / 5 | 0 / 0 / 0 | 22 | 35 / 21 / 1 |
| 430 | swipe | 17 / 0 / 5 | 0 / 0 / 0 | 17 | 40 / 16 / 1 |
| 768 | swipe | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 57 / 0 / 0 |
| 1024x768 | 8 of 10 sets pinned | 22 / 1 / 7 | 18 / 1 / 5 | 4 | 53 / 4 / 0 |
| 1280x720 | swipe | 22 / 0 / 5 | 0 / 0 / 0 | 22 | 35 / 21 / 1 |
| 1440x900 | pinned | 13 / 0 / 4 | 13 / 0 / 4 | 0 | 57 / 0 / 0 |

These match the builder's table at every view we both ran. Smallest gap on a swipe row after the fix is 4.0px.

## Checks that passed
- **Other boxes:** 0 moved. Compared on every card of every set at every view, plus the whole library section and the 558 elements outside it. Section height, page height, track width and pinned state are equal.
- **"Min read" line:** on one line across the six in all 110 sets, before and after.
- **Stamp:** same box and same drawing on every card. The two coordinate lines on this page (12.17° N, 68.99° W) are outside the library and did not move. The stamp itself carries place and date, no coordinates.
- **Tag type:** 12px, same face, spacing, color and text. A tag that cleared the stamp by 4px keeps its exact box, and its picture is byte-identical at 1x, 2x and 3x.
- **Swipe and snap:** finger swipes at 320, 390 and 768 and wheel at 1280x720 settle on each card in turn. Positions are identical before and after, also with the finger starting on the tag.
- **Pillar chips:** every chip and back to All keeps the fix at 320, 390 and 1280x720. The row returns to card 1.
- **Pinned slide:** window screenshots are byte-identical at 8 scroll positions at 1440x900 and 1920x1080, with a before-vs-before control. Slide positions are equal. Switching live between pinned and swipe (resize, reduced motion) and back is consistent.
- **200% zoom:** 1440x900, 1280x720, 1024x768, 1366x768 and 1920x1080 at 200%, and two at 400%: 0 overlaps, 0 cuts.
- **Long names:** "Ho Chi Minh City, Vietnam" takes 2 lines at 360 to 430 and 3 at 320. "Bosnia and Herzegovina" takes 2 lines. No overlap, no cut. A 58-letter single word breaks inside the word and stays in the box.
- **Fallback font:** with the JetBrains files blocked (letters 9.82px, not 9.60px), 0 overlaps and 0 cuts at 320, 390, 430, 768 and 1280x720. Forced wide face and text at 150% and 200% also hold, and the tag never leaves the photo.
- **Other widths:** 280, 344, 412, 540, 600, 767, 820, 899, 844x390, 1366x768, 1536x730, and 1440 and 2560 with reduced motion: swipe rows 0 overlaps, 0 cuts.
- **Jump link draft:** no clash at 390, 768, 960x1100, 1280x720 and 1440x900, in either order. No shared selector, no duplicate id, 0 page errors. The jump link boxes are equal with and without the snippet, and the link still works. Both together are 18,147 of 50,000 characters.

## Findings

**1. Wrapped tags look heavy (identity, medium).**
- Repro: 390x844, cards as loaded. Four of six tags go from a 37.6px strip to a block 220 x 63.2px. The block is always the full allowed width, so short names leave it half empty ("03 · SÃO PAULO," / "BRAZIL"). Lines sit 25.6px apart.
- Crop: `shots/crop-390-loaded-top.jpg`.
- Suggested fix: add `line-height:17.6px;padding:10px` to the first rule. Two lines become 55.2px, three 72.8px, five 108px. One-line tags stay byte-identical at 1x, 2x and 3x, which the builder's tighter variants did not manage.
- Crop of the fix: `shots/crop-390-loaded-a176-top.jpg`.

**2. The 4px floor wraps cards that were fine (identity, medium).**
- Repro: 390, "Bogotá, Colombia", "Seven Continents", "Lisbon, Portugal", "Portland, Oregon", "Hanoi to Bangkok". They cleared the stamp by 2.6px and now wrap ("06 · SEVEN" / "CONTINENTS"). Two more at 414 cleared it by 2.1px.
- Six more at 390 (22-character tags such as "São Paulo, Brazil") had the box 7px under the stamp but every letter visible.
- So 11 of the 33 changed cards at 390 had fully readable text before.
- Crop: `shots/crop-390-mix-top.jpg`.
- Suggested fix: 82px and 94px in place of 84px and 96px. Then 28 tags change at 390 (not 33) and 20 at 414 (not 22).
- Both fixes together (`alt/a176g2.html`) measured on all 10 views: 0 overlaps, 0 cuts, smallest gap 2.0px, nothing else moves.
- Crop of both fixes: `shots/crop-390-mix-a176g2-top.jpg`.

**3. Awkward wraps at 320 only (low).**
- "02 · " alone on line 1 for "Torrevieja, Spain" (the first word plus comma is one letter too long).
- "South Africa, Zimbabwe, Zambia and Botswana" takes 5 lines, 140px of a 312px photo (108px with fix 1).
- Nine more cards take 3 lines at 320: Doha, New Orleans, Ibiza, Acadia, Croatia, Sagarmatha, Kuala Lumpur, Reims, Torrevieja.
- Crop: `shots/crop-320-worst-top.jpg`.
- No clean CSS fix without changing the tag text. I would accept it at 320.
- At 360 to 430 no number is orphaned and no word is split. Three-line tags: 5 at 360 and 375, 2 at 390, 1 at 414 and 430.

**4. Pinned row still overlaps, by the brief (decision, not a defect).**
- 13 of 57 at 1440x900, 4 at 1920x1080, 20 at 900x1200 and at 1024x1366 (iPad Pro upright, 336px cards).
- At 1024x768 the row pins or not depending on the six shown, so some sets are fixed and some are not.
- Simulated at 1440x900: "Ho Chi Minh City, Vietnam" runs 29.6px under the stamp.
- The builder's option (drop `:not(.is-pinned)`) was not checked by me.

**5. Limits of this check.**
- Not Safari, not a real phone.
- Placeholder photos, so I could not judge what a taller tag covers on real pictures. A two-line tag covers about 12% of the photo at 390, against about 8% today (10.5% with fix 1).
- `document.fonts.check` stays true when the font files are blocked, so the fallback run was confirmed by letter width.

## Identity verdict
A regular reader would still say these are the same cards (polaroid, tilt, stamp, tag text and size all hold), but on a 390 phone four of the six tags they see turn into chunky two-line blocks, so it reads as "same, a bit heavier" as drafted and "same, just tidier" with the two small changes above.

## For the owner (three sentences)
On phones, long place names on the library cards used to slide under the round stamp or get cut off, and the draft makes them wrap onto a second line so every place reads in full. Nothing else on the cards or the page moves: the stamp, the tilt, the photo, the swipe and the "min read" line are the same, and the wide-screen slide is untouched. Two small tweaks would make the wrapped labels slimmer and leave five cards alone that were already fine.

## Files
All in `/tmp/claude-0/s/447280863318/scratchpad/dec23/tagcheck`:
- `PROGRESS.md`
- Scripts: `m1.cjs`, `a1.cjs`, `m2.cjs`, `swipe2.cjs`, `altpx.cjs`, `crop.cjs`, `pf.cjs`, `lib.cjs`
- Results: `out/a1.json`, `out/a1-a176g2.json`, `out/m2-*.log`, `out/m2-jump2.log`, `out/swipe2.log`, `out/altpx.log`
- Crops: `shots/crop-390-loaded-top.jpg`, `shots/crop-390-mix-top.jpg`, `shots/crop-320-worst-top.jpg`, `shots/crop-390-loaded-a176-top.jpg`, `shots/crop-390-mix-a176g2-top.jpg`, `shots/crop-1280x720-loaded-screen.jpg`
- Suggested variant: `alt/a176g2.html`

Draft under test: `/home/user/thatlayoverlife/reports/evidence/home-tag-overlap-2026-12-23/snippet.html`