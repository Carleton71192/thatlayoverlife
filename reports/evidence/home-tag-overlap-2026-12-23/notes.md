# Place tag vs stamp on the library cards: draft fix (23 Dec 2026)

Draft only. Nothing was written to Webflow, nothing published. The fix is one style block for the home head code: `snippet.html` (865 characters; the live head block is 14,665 of 50,000).

## What was measured

- The saved www home page of 1 Dec 2026 (byte-equal to www as fetched today by another check), rendered offline in Chrome.
- All 57 cards in the track, not just the six shown. They were shown six at a time, laid out the way the page's own script lays out a set (moved to the front, numbered 01 to 06). The newer stories come from www `/stories` as saved today.
- Widths 320, 360, 375, 390, 414, 430, 768, the pinned row at 1440x900 and the swipe row at 1280x720. Extra, not asked for: 1280x900, 1024x768, 1920x1080.
- JetBrains Mono was loaded for every run (`document.fonts.check` true, ten capital M at 12px = 72.0px).
- "Gap" is the stamp's left edge minus the tag's right edge, inside the photo. Under 0 they overlap. 0 to 4px reads as touching and is counted as "near".

## Before and after

| View | Row | Cards | Before: overlap / near / cut with "…" | After: overlap / near / cut | Tags that changed | After: tags on 1 / 2 / 3 lines |
|---|---|---|---|---|---|---|
| 320 | swipe | 57 | 39 / 0 / 28 | 0 / 0 / 0 | 39 | 18 / 29 / 9, one on 5 |
| 360 | swipe | 57 | 36 / 0 / 17 | 0 / 0 / 0 | 36 | 21 / 31 / 5 |
| 375 | swipe | 57 | 33 / 3 / 15 | 0 / 0 / 0 | 36 | 21 / 31 / 5 |
| 390 | swipe | 57 | 28 / 5 / 7 | 0 / 0 / 0 | 33 | 24 / 31 / 2 |
| 414 | swipe | 57 | 20 / 2 / 5 | 0 / 0 / 0 | 22 | 35 / 21 / 1 |
| 430 | swipe | 57 | 17 / 0 / 5 | 0 / 0 / 0 | 17 | 40 / 16 / 1 |
| 768 | swipe | 57 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 57 / 0 / 0 |
| 1280x720 | swipe | 57 | 22 / 0 / 5 | 0 / 0 / 0 | 22 | 35 / 21 / 1 |
| 1440x900 | pinned | 57 | 13 / 0 / 4 | 13 / 0 / 4 (not touched) | 0 | all 1 |

After the fix the smallest gap on the swipe row is 4.0px at every width. No tag is cut anywhere on the swipe row.

Extra views: 1280x900 pinned 20 overlap before and after (not touched). 1920x1080 pinned 4 before and after. 1024x768 pins or swipes depending on the six shown: its swipe sets go from 11 overlap to 0, its pinned sets keep 13.

## Which cards (gap before, then lines after; "c" = also cut with "…" today; blank = unchanged)

| Place (tag length with "01 · ") | 320 | 360 | 375 | 390 | 414 | 430 | 1280x720 |
|---|---|---|---|---|---|---|---|
| SOUTH AFRICA, ZIMBABWE, ZAMBIA AND BOTSWANA (48) | -56c > 5 | -56c > 3 | -56c > 3 | -56c > 3 | -56c > 3 | -56c > 3 | -68c > 3 |
| CROATIA AND BOSNIA AND HERZEGOVINA (39) | -56c > 3 | -56c > 3 | -56c > 3 | -56c > 3 | -56c > 2 | -56c > 2 | -68c > 2 |
| IBIZA, VALENCIA AND BUÑOL, SPAIN (37) | -56c > 3 | -56c > 3 | -56c > 3 | -56c > 2 | -56c > 2 | -56c > 2 | -68c > 2 |
| SAGARMATHA NATIONAL PARK, NEPAL (36) | -56c > 3 | -56c > 3 | -56c > 3 | -56c > 2 | -56c > 2 | -56c > 2 | -68c > 2 |
| ACADIA NATIONAL PARK, MAINE (32) | -56c > 3 | -56c > 3 | -56c > 3 | -56c > 2 | -56c > 2 | -56c > 2 | -68c > 2 |
| REIMS, CHAMPAGNE, FRANCE (29) | -56c > 3 | -56c > 2 | -56c > 2 | -56c > 2 | -55 > 2 | -43 > 2 | -58 > 2 |
| PUNTA DEL ESTE, URUGUAY (28) | -56c > 2 | -56c > 2 | -56c > 2 | -56c > 2 | -46 > 2 | -33 > 2 | -48 > 2 |
| AMSTERDAM, NETHERLANDS (27) | -56c > 2 | -56c > 2 | -56c > 2 | -55 > 2 | -36 > 2 | -24 > 2 | -38 > 2 |
| CABO SAN LUCAS, MEXICO (27) | -56c > 2 | -56c > 2 | -56c > 2 | -55 > 2 | -36 > 2 | -24 > 2 | -38 > 2 |
| KUALA LUMPUR, MALAYSIA (27) | -56c > 3 | -56c > 2 | -56c > 2 | -55 > 2 | -36 > 2 | -24 > 2 | -38 > 2 |
| NEW ORLEANS, LOUISIANA (27) | -56c > 3 | -56c > 2 | -56c > 2 | -55 > 2 | -36 > 2 | -24 > 2 | -38 > 2 |
| RIO DE JANEIRO, BRAZIL (27) | -56c > 2 | -56c > 2 | -56c > 2 | -55 > 2 | -36 > 2 | -24 > 2 | -38 > 2 |
| SANTA ANA, EL SALVADOR (27) | -56c > 2 | -56c > 2 | -56c > 2 | -55 > 2 | -36 > 2 | -24 > 2 | -38 > 2 |
| DOHA (LAYOVER), QATAR (26) | -56c > 3 | -56c > 2 | -56c > 2 | -45 > 2 | -27 > 2 | -14 > 2 | -29 > 2 |
| WESTPORT, NEW ZEALAND (26) | -56c > 2 | -56c > 2 | -56c > 2 | -45 > 2 | -27 > 2 | -14 > 2 | -29 > 2 |
| ESWATINI AND LESOTHO (25) | -56c > 2 | -56c > 2 | -48 > 2 | -36 > 2 | -17 > 2 | -5 > 2 | -19 > 2 |
| SCHENGEN, LUXEMBOURG (25) | -56c > 2 | -56c > 2 | -48 > 2 | -36 > 2 | -17 > 2 | -5 > 2 | -19 > 2 |
| CHILE AND ARGENTINA (24) | -56c > 2 | -50 > 2 | -38 > 2 | -26 > 2 | -7 > 2 |  | -10 > 2 |
| PHUKET TO SINGAPORE (24) | -56c > 2 | -50 > 2 | -38 > 2 | -26 > 2 | -7 > 2 |  | -10 > 2 |
| SIEM REAP, CAMBODIA (24) | -56c > 2 | -50 > 2 | -38 > 2 | -26 > 2 | -7 > 2 |  | -10 > 2 |
| PORTUGAL AND SPAIN (23) | -56c > 2 | -40 > 2 | -28 > 2 | -17 > 2 | 2 > 2 |  | 0 > 2 |
| TEXAS HILL COUNTRY (23) | -56c > 2 | -40 > 2 | -28 > 2 | -17 > 2 | 2 > 2 |  | 0 > 2 |
| ARUBA AND CURAÇAO (22) | -56c > 2 | -30 > 2 | -19 > 2 | -7 > 2 |  |  |  |
| ISTANBUL, TÜRKIYE (22) | -56c > 2 | -30 > 2 | -19 > 2 | -7 > 2 |  |  |  |
| SÃO PAULO, BRAZIL (22), three stories | -56c > 2 | -30 > 2 | -19 > 2 | -7 > 2 |  |  |  |
| TORREVIEJA, SPAIN (22) | -56c > 3 | -30 > 2 | -19 > 2 | -7 > 2 |  |  |  |
| BOGOTÁ, COLOMBIA (21) | -52 > 2 | -21 > 2 | -9 > 2 | 3 > 2 |  |  |  |
| HANOI TO BANGKOK (21) | -52 > 2 | -21 > 2 | -9 > 2 | 3 > 2 |  |  |  |
| LISBON, PORTUGAL (21) | -52 > 2 | -21 > 2 | -9 > 2 | 3 > 2 |  |  |  |
| PORTLAND, OREGON (21) | -52 > 2 | -21 > 2 | -9 > 2 | 3 > 2 |  |  |  |
| SEVEN CONTINENTS (21) | -52 > 2 | -21 > 2 | -9 > 2 | 3 > 2 |  |  |  |
| BALI, INDONESIA (20) | -42 > 2 | -11 > 2 | 0 > 2 |  |  |  |  |
| SANTIAGO, CHILE (20) | -42 > 2 | -11 > 2 | 0 > 2 |  |  |  |  |
| VIENTIANE, LAOS (20) | -42 > 2 | -11 > 2 | 0 > 2 |  |  |  |  |
| MADRID, SPAIN (18) | -23 > 2 |  |  |  |  |  |  |
| POMPEI, ITALY (18) | -23 > 2 |  |  |  |  |  |  |
| AGRA, INDIA (16) | -4 > 2 |  |  |  |  |  |  |

The 18 other cards (15 characters or fewer: Montenegro, Costa Rica, Antarctica, Vietnam, Mexico and so on) never reach the stamp and are unchanged at every width. Per-card numbers are in `measurements.json`.

## The fix

```css
.h3-shelf:not(.is-pinned) .h3-card-tag{max-width:calc(100% - 84px);white-space:normal;overflow-wrap:break-word}
@media(min-width:768px){.h3-shelf:not(.is-pinned) .h3-card-tag{max-width:calc(100% - 96px)}}
```

- On the swipe row the tag now ends 4px before the stamp. 84 = 12 (tag inset) + 58 (stamp) + 10 (stamp inset) + 4. From 768px the stamp is 68 wide and 12 in, so 96.
- A place that does not fit goes onto a second line inside the tag. Nothing is cut: every place reads in full, including the ones that end in "…" today.
- A tag that already cleared the stamp by 4px or more keeps its exact box.
- `overflow-wrap:break-word` repeats a rule the site already sets on every span. It is there so a very long single word would break and not be cut, even if that site rule goes.
- Why 4px: it keeps "01 · " plus a ten-letter word (Montenegro, Costa Rica) on one line at 320. At 6px those three cards would wrap at 320. It is one number if the owner wants more air.

## What moved

Only the tag's own box, and only on cards that overlapped or sat within 4px of the stamp.

- Wrapped tags are as wide as the new limit and taller: 37.6px for one line, 63.2px for two, 88.8px for three (the lines sit 25.6px apart, the line height the tag already had).
- Everything else was compared box by box, before and after, on every card of every set at every view: card, byline, photo, image, stamp, title, minutes line and every other element inside the card. 0 differences.
- Section height, track width, page height, pinned or not: 0 differences. The minutes line stays on one baseline in every set.
- Tag font size 12px before and after. Stamp, coordinates, tilt and card width identical.
- Outside the cards, every other element of the page (about 2,400) keeps its box at every view, as loaded.
- Pixel check at 390, the six cards shown on load: the two unchanged cards (Pompei, Madrid) are the same picture byte for byte; the four changed ones differ, as expected (their tags wrapped).
- Pinned row at 1440x900: the rule does not match there. All 835 computed properties of all six tags are identical before and after (checked twice, with a before-against-before control). Every element box on the page is identical. The window screenshot is byte-identical at the start of the row and after 900px of scroll. One earlier single run showed a different hash for the first tag's computed style; it did not repeat in the property-by-property runs, and the boxes and pixels matched in that run too.

## What the owner will see

- On a 390 phone, 33 of the 57 cards get a taller tag: 31 on two lines, 2 on three. On a 430 phone, 17 (16 on two lines, 1 on three).
- The worst case is the longest place at 320: "South Africa, Zimbabwe, Zambia and Botswana" takes five lines (140px of a 312px-tall photo). At 360 and up it takes three.
- The loose line spacing (25.6px) is the tag's existing line height. A tighter version (two extra declarations) was tried and looks neater, but it shifts the text of one-line tags by a fraction of a pixel, so it is not in the draft. Crops of both are in the work folder (`shots/cand/`).

## Not fixed here, for a decision

- **The pinned row on wide screens has the same clash.** 13 of 57 cards at 1440x900 (places of 22 letters or more; the longest 4 are also cut), 20 at 1280x900, 4 at 1920x1080. The brief keeps the pinned row untouched, so the draft does. The same rule without `:not(.is-pinned)` was measured as an option: 0 overlaps and 0 cut tags at every view, 13 tags change at 1440x900, nothing else moves there either. It is a one-word change if wanted.
- The stamp itself shortens a long place to 16 letters ("CROATIA AND BOSN"). That is the stamp's own rule and was left alone.

## Shots (before left, after right, 2x)

- `shots/390-1-south-africa-zimbabwe-zambia-botswana.jpg`, `shots/390-2-croatia-bosnia-herzegovina.jpg`, `shots/390-3-ibiza-valencia-bunol.jpg`: the three worst at 390 (the longest places; all three are cut and covered today).
- `shots/320-1-south-africa-zimbabwe-zambia-botswana.jpg`: the worst at 320, and the worst the fix can look (five lines).
- `shots/390-4-typical-chile-and-argentina.jpg`: extra, a typical two-line case.
- **The photos are placeholders.** The render is offline and never asks Webflow for images. A plain gray block stands in for each photo and face, so the dark tag and the pale stamp read as they do over a real photo. The rounded corners of the gray block come with the placeholder; the real photos fill the frame.

## Limits

- Chrome only (offline render, phone widths emulated). Not run on a real iPhone or in Safari. The rules used are plain CSS that Safari has had for years.
- The story set is today's. A new story with a longer place will wrap the same way; none can overlap, because the limit is on the tag's width, not on the text.
- Not rendered together with today's jump-link draft (`tll-home-jump-v1`). The two share no selector.
- The render made no request to Webflow: 0 cache misses, 0 page errors. Images from Webflow hosts were answered with a 1x1 PNG (a gray block for the crops), fonts and video from Webflow hosts were aborted, Google Fonts came from a disk copy fetched earlier today by another check. Trackers, Memberstack, every non-GET and the two other same-origin reads (`/sitemap.xml`, `/pets/magnus-waffles`) were aborted. The `/stories` read the library makes was answered inside the page from the saved file, so no request left the page for it.

## Files

- `snippet.html`: the style block to append to the home head code.
- `why.md`: which rules cause it.
- `measurements.json`: every card at every view, before and after, plus the checks.
- `harness/`: the scripts used (they expect the work folder's asset copies).
- Work folder (temporary): /tmp/claude-0/s/447280863318/scratchpad/dec23/tag

## 23 Dec, after the independent check (added by the main session)
- Check verdict: PASS WITH NOTES (check/check.md). Function passes everywhere; the notes are about weight: wrapped tags as drafted are chunky two-line blocks, and the 4px floor wraps five cards at 390 that were readable before.
- The checker's slimmer variant is saved as snippet-v2.html (977 chars): limit 82px and 94px in place of 84px and 96px, plus `line-height:17.6px;padding:10px`. Measured by the checker on all 10 views: 0 overlaps, 0 cuts, smallest gap 2.0px, nothing else moves; 28 tags change at 390 (not 33); one-line tags stay byte-identical.
- snippet-v2.html is the version to show Nancy and to stage. snippet.html is kept as the first draft.
- Before and after for Nancy: check/crop-390-mix-a176g2-top.jpg.
- Still open: the pinned row on wide screens has the same clash (13 of 57 at 1440x900) and is not touched by either snippet. Nothing written to Webflow.
- Crops left out of the repo: the checker's "loaded", "320-worst" and "1280x720" crops named in check/check.md showed contributor bylines, so they are not kept here (house rule: no member names in files). The "mix" crops and shots/ show the owner's stories only.
