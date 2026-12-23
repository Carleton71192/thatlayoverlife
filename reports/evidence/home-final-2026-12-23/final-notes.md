# Final homepage head block: jump link + tag fix, checked together (23 Dec 2026)

**Verdict: PASS WITH NOTES.** Checks a to g all hold. The notes are at the end; none of them is a defect of the final block.

Nothing was written to Webflow or Memberstack, nothing was published, no sign-in, no form sent. Nothing was downloaded from a Webflow host: every asset came from the disk caches of today's earlier runs (0 cache misses, 0 network fetches). Nothing was committed.

## The block

`src/pages/home/live-2026-12-23/head.final.html` = `head.after.html` followed by `snippet-v2.html`, joined the way the earlier blocks are joined (one newline between them, no blank line; the file ends with one newline).

| Check | Result |
|---|---|
| Length | 18,259 characters with the end-of-file newline, 18,258 without (18,261 bytes). Limit 50,000 |
| Starts with the exact bytes of the live block (`head.before.html`, 14,668 bytes) | yes |
| Starts with the exact bytes of the jump link draft (`head.after.html`, 17,284 bytes) | yes |
| The rest equals `snippet-v2.html` byte for byte (977 bytes, comment included) | yes |
| The 11 live styles and scripts | byte equal, same order |
| `tll-home-jump-v1` (style) and `tll-home-jump-js-v1` (script) | byte equal to the jump link draft |
| `tll-home-tag-v1` (style) | byte equal to snippet-v2 |
| Styles and scripts in the block | 14 (10 styles, 4 scripts), 14 ids, no id used twice, in the block or in the rendered page |
| Longest inline script | `tll-home-jump-js-v1`, 1,536 characters inside the tag (1,578 with the tag). Limit 2,000. The others: 1,426, 438, 434 |
| `data-ms-` attributes | 0 |
| sha256 of the file | 01f422cbc21472bd66f7d120320a43db34703724c30da3ac436252adebbf5880 |

## How it was checked

- The saved www home of 1 Dec 2026 with the head block swapped, rendered offline in headless Chrome (Chrome for Testing 159). The live block is in the saved page exactly once.
- Four versions of the block: **live** (before), **jump only** (`head.after.html`), **final** (`head.final.html`), and **tag first** (the same parts with the tag style placed before the jump style, for check g).
- All 57 library cards (today's saved www `/stories`), shown six at a time. Each set of six is laid out by the page's own redraw (the "All" chip is clicked), then measured. 10 sets per view, plus the six shown on load.
- Views: 320, 360, 375, 390, 414, 430, 768, 1280x720 (swipe row), 1440x900 and 1920x1080 (pinned row). The jump was also run at 900x600 and 1024x768.
- JetBrains Mono was loaded in every run (ten capital M at 12px = 72.0px).
- "Gap" is the stamp's left edge minus the tag's right edge, inside the photo, with the tilt switched off for the reading only. Under 0 they overlap. 0 to under 2px is "near". "Cut" means the tag text is clipped.
- 120 page loads in all. 0 page errors in every one.

## a. Tag vs stamp, all 57 cards, live against final

| View | Row | Cards | Before: overlap / near / cut | After: overlap / near / cut | Smallest gap after | Tags that change | After: tags on 1 / 2 / 3+ lines |
|---|---|---|---|---|---|---|---|
| 320 | swipe | 57 | 39 / 0 / 28 | 0 / 0 / 0 | 2.0px | 39 | 18 / 29 / 10 (nine on 3, one on 5) |
| 360 | swipe | 57 | 36 / 0 / 17 | 0 / 0 / 0 | 2.0px | 36 | 21 / 31 / 5 |
| 375 | swipe | 57 | 33 / 3 / 15 | 0 / 0 / 0 | 2.0px | 36 | 21 / 31 / 5 |
| 390 | swipe | 57 | 28 / 0 / 7 | 0 / 0 / 0 | 2.0px | 28 | 29 / 26 / 2 |
| 414 | swipe | 57 | 20 / 0 / 5 | 0 / 0 / 0 | 2.0px | 20 | 37 / 19 / 1 |
| 430 | swipe | 57 | 17 / 0 / 5 | 0 / 0 / 0 | 2.0px | 17 | 40 / 16 / 1 |
| 768 | swipe | 57 | 0 / 0 / 0 | 0 / 0 / 0 | 26.2px | 0 | 57 / 0 / 0 |
| 1280x720 | swipe | 57 | 22 / 0 / 5 | 0 / 0 / 0 | 2.0px | 22 | 35 / 21 / 1 |
| 1440x900 | pinned | 57 | 13 / 0 / 4 | 13 / 0 / 4 | not touched | 0 | 57 / 0 / 0 |
| 1920x1080 | pinned | 57 | 4 / 0 / 1 | 4 / 0 / 1 | not touched | 0 | 57 / 0 / 0 |

- As expected: 0 overlaps and 0 cut tags on every swipe row after, smallest gap 2.0px.
- The counts match the checker's run of snippet-v2 alone (28 change at 390, 20 at 414).
- No tag leaves its photo. Tag font size, face, letter spacing, color, background and text are the same before and after on all 57 cards at every view.
- A tag that cleared the stamp by 2px or more keeps its exact box at every view.
- Tag heights after: 37.6px on one line (as today), 55.2px on two, 72.8px on three, 108.0px on five.
- At 1280x720, two of the 22 "overlaps" before are tags that touch the stamp edge to edge (gap 0.0): Portugal and Spain, Texas Hill Country.
- Three-line tags at 390: "01 · SOUTH AFRICA, / ZIMBABWE, ZAMBIA AND / BOTSWANA" and "02 · CROATIA AND / BOSNIA AND / HERZEGOVINA". At 320 one card has the number alone on the first line ("02 · / TORREVIEJA, / SPAIN"); the checker had found that one too.

### Which cards (gap before, then lines after; "c" = cut today; blank = unchanged)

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
| PORTUGAL AND SPAIN (23) | -56c > 2 | -40 > 2 | -28 > 2 | -17 > 2 |  |  | 0 > 2 |
| TEXAS HILL COUNTRY (23) | -56c > 2 | -40 > 2 | -28 > 2 | -17 > 2 |  |  | 0 > 2 |
| ARUBA AND CURAÇAO (22) | -56c > 2 | -30 > 2 | -19 > 2 | -7 > 2 |  |  |  |
| ISTANBUL, TÜRKIYE (22) | -56c > 2 | -30 > 2 | -19 > 2 | -7 > 2 |  |  |  |
| SÃO PAULO, BRAZIL (22), 3 stories | -56c > 2 | -30 > 2 | -19 > 2 | -7 > 2 |  |  |  |
| TORREVIEJA, SPAIN (22) | -56c > 3 | -30 > 2 | -19 > 2 | -7 > 2 |  |  |  |
| BOGOTÁ, COLOMBIA (21) | -52 > 2 | -21 > 2 | -9 > 2 |  |  |  |  |
| HANOI TO BANGKOK (21) | -52 > 2 | -21 > 2 | -9 > 2 |  |  |  |  |
| LISBON, PORTUGAL (21) | -52 > 2 | -21 > 2 | -9 > 2 |  |  |  |  |
| PORTLAND, OREGON (21) | -52 > 2 | -21 > 2 | -9 > 2 |  |  |  |  |
| SEVEN CONTINENTS (21) | -52 > 2 | -21 > 2 | -9 > 2 |  |  |  |  |
| BALI, INDONESIA (20) | -42 > 2 | -11 > 2 | 0 > 2 |  |  |  |  |
| SANTIAGO, CHILE (20) | -42 > 2 | -11 > 2 | 0 > 2 |  |  |  |  |
| VIENTIANE, LAOS (20) | -42 > 2 | -11 > 2 | 0 > 2 |  |  |  |  |
| MADRID, SPAIN (18) | -23 > 2 |  |  |  |  |  |  |
| POMPEI, ITALY (18) | -23 > 2 |  |  |  |  |  |  |
| AGRA, INDIA (16) | -4 > 2 |  |  |  |  |  |  |

The other 18 cards never reach the stamp and are unchanged at every view: Mexico (2), Brazil (2), Vietnam (3), Montenegro, Ghana, Denmark, Antarctica, Tanzania, Balkans, Paraguay, Qatar, Morocco, Costa Rica, Egypt.

## b. Pinned row, 1440x900 and 1920x1080

| Check | 1440x900 | 1920x1080 |
|---|---|---|
| Row pinned at both scroll positions (start of the row, and 500px further) | yes, yes | yes, yes |
| Tags the tag rule matches while pinned (six shown; all 57 in the ten sets) | 0; 0 | 0; 0 |
| Tag values while pinned (final) | nowrap, max width 100% minus 24px, line height 25.6px, padding 6px 10px: the live values | same |
| Every computed property of the six tags, final against jump only (10,020 values) | 0 differ | 0 differ |
| Window screenshot, final against jump only, position 1 and 2 | byte identical, byte identical | byte identical, byte identical |
| Control: jump only against a second jump only load | byte identical, byte identical | byte identical, byte identical |
| Window screenshot, final against tag first | byte identical, byte identical | byte identical, byte identical |
| Final against live: where the pixels differ | one box, 233 x 14px, 1,032 pixels, at x 497 to 730, y 100 to 114: inside the jump link's box on the count line (x 484 to 729, y 92 to 136). Same at both positions | one box, 233 x 14px, 1,032 pixels, at x 737 to 970, y 109 to 123: inside the jump link's box (x 724 to 969, y 101 to 145). Same at both positions |
| Tag boxes, live against final, all 57 cards | 0 changed | 0 changed |

So on the pinned row the final block draws exactly what "live + jump only" draws, and the jump link is the only thing that differs from live.

Swipe row pixels, for completeness:
- 390, the six shown on load: the two cards whose tags do not change (Pompei, Madrid) give the same picture byte for byte in final and jump only; the four whose tags wrap differ, as they should.
- 768: the window and all six cards are byte identical in final, jump only and live (no tag changes at 768).
- 1280x720: the window is byte identical in final and jump only; of the six cards only Doha (its tag wraps) differs.

## c. The jump link with the tag fix present (final block)

| Window | Row, link used | Link nodes, shown | Scroll from, to | Menu bar bottom | Band top | "Search it" | Field | Window height | Back returns to |
|---|---|---|---|---|---|---|---|---|---|
| 390, tap | swipe, foot line | 2, 1 | 1794, 4459 | bar not stuck | -0.1 | 105.8 to 126.6 | 217 to 265 | 844 | 1794 |
| 768, tap | swipe, foot line | 2, 1 | 2815, 4604 | bar not stuck | -0.2 | 122 to 142.8 | 233.1 to 281.1 | 1024 | 2815 |
| 900x600, click | swipe, foot line | 2, 1 | 2228, 3318 | 146 | 146.1 | 232.1 to 252.9 | 343.3 to 391.3 | 600 | 2228 |
| 1024x768, click | pinned, start, count line | 2, 1 | 1786, 4729 | 77 | 77.4 | 176.5 to 197.3 | 287.6 to 339.4 | 768 | 1786 |
| 1024x768, click | pinned, mid slide, count line | 2, 1 | 2375, 4729 | 77 | 77.4 | 176.5 to 197.3 | 287.6 to 339.4 | 768 | 2375 |
| 1280x720, click | swipe, foot line | 2, 1 | 2324, 3664 | 77 | 77.2 | 172 to 192.8 | 283.2 to 347.9 | 720 | 2324 |
| 1440x900, click | pinned, start, count line | 2, 1 | 1964, 5126 | 77 | 77.4 | 188.4 to 209.2 | 299.6 to 372.4 | 900 | 1964 |
| 1440x900, click | pinned, mid slide, count line | 2, 1 | 2526, 5126 | 77 | 77.4 | 188.4 to 209.2 | 299.6 to 372.4 | 900 | 2526 |

- Both link nodes exist and exactly one shows in every case: the foot line link on the swipe row, the count line link on the pinned row. The link is the top element where it is clicked.
- The same holds in all 120 states of the card runs (10 views x 12 states): 2 nodes, 1 shown, in the right place. Each of those states comes after a redraw, so the links survive the redraw.
- The band's top edge lands within half a pixel of the menu bar's bottom edge where the bar is stuck (77px, or 146px at 900 wide) and at the window top where it is not.
- "Search it" and the field are fully inside the window, below the bar, with nothing on top of them (hit test), in every case.
- The jump is instant (the view is at its final spot 120ms after the click). The address ends in `#tll-shelf`.
- Back returns to the exact scroll position, also from mid slide. Forward lands on the same spot again.
- Opening the page with `#tll-shelf` already in the address lands the same way at all six sizes (at 1024x768 the band top is at 76.4, bar bottom 77).
- The same eight cases run on "jump only" give the same numbers, to the pixel. The tag fix changes nothing about the jump.

## d. Nothing else moves: every element box, live against final

Every element in the page body with a box (2,368; script, style and similar are left out, and the jump link nodes are compared apart). Read at the top of the page as loaded:

| View | Elements | Foot line growth | Same box | Tag boxes changed | Moved down by the growth | Grew by the growth | Anything else |
|---|---|---|---|---|---|---|---|
| 320 | 2,368 | 52px | 2,043 | 6 | 316 | 3 | 0 |
| 390 | 2,368 | 52px | 2,045 | 4 | 316 | 3 | 0 |
| 768 | 2,368 | 0 | 2,368 | 0 | 0 | 0 | 0 |
| 1280x720 | 2,368 | 0 | 2,367 | 1 | 0 | 0 | 0 |
| 1440x900 | 2,368 | 0 | 2,368 | 0 | 0 | 0 | 0 |
| 360 (extra) | 2,368 | 0 | 2,364 | 4 | 0 | 0 | 0 |
| 375 (extra) | 2,368 | 0 | 2,364 | 4 | 0 | 0 | 0 |
| 414 (extra) | 2,368 | 52px | 2,048 | 1 | 316 | 3 | 0 |
| 430 (extra) | 2,368 | 52px | 2,048 | 1 | 316 | 3 | 0 |
| 1920x1080 (extra) | 2,368 | 0 | 2,368 | 0 | 0 | 0 | 0 |

- The three boxes that grow by 52px are the foot line, the library section and the embed box around it. The 316 below them move down by exactly 52px. Nothing else differs.
- The tag boxes that change are tags of cards counted as changed in table a (six shown on load: all 6 change at 320, 4 at 360 to 390, 1 at 414, 430 and 1280x720, 0 at 768).
- The same compare was repeated in all 12 states per view (page top, at the row, and each of the ten sets): 28,416 box readings per view, 0 unexpected at every view.
- Final against jump only, same 12 states, all ten views: the only boxes that differ are tag boxes. 0 moved, 0 grew. The jump link nodes have the same boxes, display and text in both.
- Live against jump only: the foot growth and the 316 moved boxes, nothing else. This is the known change from the jump link draft.
- Pinned or swipe, section height setting, track width, hint and count text: equal in live and final for every set at every view.

## e. Minutes line, tilt, stamp, cards (live against final, 10 sets per view)

| View | Sets | Cards | Sets with the minutes text off one baseline, before / after | Tilt differs | Stamp box differs | Card box differs | Photo box differs | Any other box inside a card differs |
|---|---|---|---|---|---|---|---|---|
| 320 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| 360 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| 375 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| 390 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| 414 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| 430 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| 768 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| 1280x720 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| 1440x900 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |
| 1920x1080 | 10 | 57 | 0 / 0 | 0 | 0 | 0 | 0 | 0 |

- "N min read" ends on one baseline across the six cards in all 100 sets, before and after.
- The polaroid tilt (the photo's turn: two values, about 0.8 degrees one way and 0.9 the other, alternating) and the stamp's turn (6 degrees) are the same on every card.
- Stamp box, stamp text, card box and photo box: equal on all 57 cards at every view.
- On narrow cards a minutes line that also carries a pillar name ("Stories From the Road · 7 min read") takes two lines. The live page does the same: 3 of 10 sets have such a card at 320 to 375, 2 of 10 at 390 to 430 and 1280x720, before and after alike. The "N min read" part still sits on the shared baseline.

## f. Errors, requests, overflow, lengths

| View | Page errors, before / final | Non-GET requests, before / final | Window width | Page width, before / final | Body width, before / final | Page height, before / final |
|---|---|---|---|---|---|---|
| 320 | 0 / 0 | 0 / 0 | 320 | 320 / 320 | 336 / 336 | 13,939 / 13,991 |
| 360 | 0 / 0 | 0 / 0 | 360 | 360 / 360 | 360 / 360 | 14,257 / 14,257 |
| 375 | 0 / 0 | 0 / 0 | 375 | 375 / 375 | 375 / 375 | 13,664 / 13,664 |
| 390 | 0 / 0 | 0 / 0 | 390 | 390 / 390 | 390 / 390 | 14,515 / 14,567 |
| 414 | 0 / 0 | 0 / 0 | 414 | 414 / 414 | 414 / 414 | 14,679 / 14,731 |
| 430 | 0 / 0 | 0 / 0 | 430 | 430 / 430 | 430 / 430 | 14,861 / 14,913 |
| 768 | 0 / 0 | 0 / 0 | 768 | 768 / 768 | 768 / 768 | 15,016 / 15,016 |
| 1280x720 | 0 / 0 | 0 / 0 | 1280 | 1280 / 1280 | 1280 / 1280 | 11,367 / 11,367 |
| 1440x900 | 0 / 0 | 0 / 0 | 1440 | 1440 / 1440 | 1440 / 1440 | 13,784 / 13,784 |
| 1920x1080 | 0 / 0 | 0 / 0 | 1920 | 1920 / 1920 | 1920 / 1920 | 15,401 / 15,401 |

- Page errors: 0 in all 120 loads (live, jump only, final, tag first; card runs, jump runs, pixel runs, crops).
- Non-GET requests: 0 attempted in the 104 loads of the card, jump and pixel runs. The harness aborts and counts any that are tried. The order run and the crop run (16 loads) use the same harness and did not log the count.
- Sideways overflow: no change. At 320 the live page's body is already 336px wide in a 320px window; the final block gives the same 336.
- Page height grows by 52px at 320, 390, 414 and 430 (the foot line), and not at all elsewhere.
- Block length 18,258 characters (limit 50,000). Longest inline script 1,536 characters (limit 2,000).
- The browser console shows the same six "failed to load" lines in every load, before and after: they are the harness's own aborts (trackers, Memberstack, two same-origin reads).

## g. Order independence (final against "tag first")

"Tag first" = the live block, then `tll-home-tag-v1`, then `tll-home-jump-v1`, then `tll-home-jump-js-v1`.

| View | Cards | Tag measures that differ | Element boxes that differ (12 states) | Jump link boxes equal |
|---|---|---|---|---|
| 320 | 57 | 0 | 0 | yes |
| 360 | 57 | 0 | 0 | yes |
| 375 | 57 | 0 | 0 | yes |
| 390 | 57 | 0 | 0 | yes |
| 414 | 57 | 0 | 0 | yes |
| 430 | 57 | 0 | 0 | yes |
| 768 | 57 | 0 | 0 | yes |
| 1280x720 | 57 | 0 | 0 | yes |
| 1440x900 | 57 | 0 | 0 | yes |
| 1920x1080 | 57 | 0 | 0 | yes |

- Every measure and every box in every state is equal in the two orders at all ten views.
- Every computed property of the six shown tags (about 5,010 values per view) and of the three jump link elements (about 2,505) is equal in the two orders at 390, 1280x720 and 1440x900.
- The jump link elements have the same computed properties with and without the tag style (final against jump only): 0 differ at the same three views.
- Window screenshots are byte identical in the two orders at 390, 768, 1280x720, and at both scroll positions at 1440x900 and 1920x1080.
- Why it cannot matter: the tag style has one selector, `.h3-shelf:not(.is-pinned) .h3-card-tag` (twice, once inside the 768px media rule). The jump style has four, all ending in `.tll-jump` or `.tll-jump a`. In the page the tag rule matches 57 elements on a swipe row (0 on a pinned row), the jump rules match 2, and no element is matched by both. No tag sits inside a jump link and no jump link sits inside a tag. Neither style uses the important flag, and the jump script never names the tag.

## Notes (nothing here fails a check)

1. **The foot line also grows by 52px at 414.** The earlier jump notes list 320, 390 and 430; 414 was not measured then. It is the same effect (the new link takes a second line), it comes from the jump link alone, and it is the same with and without the tag fix. 360 and 375 do not grow.
2. **The pinned row still has the clash, by the brief.** 13 of 57 cards at 1440x900 and 4 of 57 at 1920x1080 overlap the stamp, before and after. The tag rule leaves the pinned row alone.
3. **1024x768 pinned in these loads.** Whether it pins depends on which six cards are shown. When it pins, the tag rule does not apply to it. The jump worked there from the start and from mid slide.
4. **How the file is joined.** `head.after.html` already ends with a newline, so the final file is the two files one after the other: one newline between the last `</script>` and `<style id="tll-home-tag-v1">`, no blank line.
5. **Run notes.** One script of mine started once outside the browser lock while a live-block card run was at 768, 1280x720, 1440x900 and 1920x1080. Its results were thrown away, those four live-block runs were repeated under the lock, and the repeat is equal to the first run in every measure and box.

## Not checked

- Safari, Firefox, a real phone. Chrome only, offline, phone widths emulated.
- Real photos. Gray blocks stand in for them, so what a taller tag covers on a real picture was not judged here.
- Keyboard order, reduced motion, pillar chips other than "All", 200% zoom, the fallback font and very long place names were checked on each draft alone today, not again on the final block.
- Click tracking on the new link (trackers are blocked in the harness).
- Lazy reads the lower page makes when it comes into view (three from a public script CDN, one from the site's own worker) were aborted in every version alike.
- The live story count. The offline page shows the count from the saved file.

## Crops (390x844, 2x, gray blocks in place of photos, the owner's own stories only)

- `crop-390-row-top-before.jpg`, `crop-390-row-top-after.jpg`: the top of six library cards, live and final. Two long places wrap onto three lines, one onto two, three are unchanged.
- `crop-390-foot-before.jpg`, `crop-390-foot-after.jpg`: the foot line under the row, 44px on one line today, 96px on two lines with the new link.

## Files

- `final-notes.md` (this file), `measurements.json` (every number above, per card and per view; cards are named by place, no story address and no byline).
- `scripts/`: `lib.cjs` (offline harness), `v.cjs` (the four blocks), `pf2.cjs` (in-page measures), `m.cjs` (card runs), `an.cjs` (compare), `c.cjs` (jump), `p.cjs` and `px.py` (pixels), `g.cjs` (order), `k.cjs` (crops), `build.cjs`, `tables.cjs`, `run.sh`. They expect the asset caches of the session work folder.
- Work folder (temporary): /tmp/claude-0/s/447280863318/scratchpad/dec23/homefinal
