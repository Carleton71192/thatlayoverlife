# Homepage jump link: render check (23 Dec 2026)

Branch claude/new-session-zxm063. Nothing was written to Webflow, nothing published, no Memberstack, no forms submitted.
No Webflow download was needed: the stylesheet and bundles came from caches other runs had already made today.
Only the homepage head page code changes (page-head/before.html, after.html, why.md). after.html is the same file as
src/pages/home/live-2026-12-23/head.after.html.

How it was checked: the saved www home (1 Dec 2026, still what www serves) with the head block swapped, rendered offline in
one headless Chrome. before.html is in the saved page exactly once; re-extracting the swapped page with
tools/page-code-from-html.py gives after.html exactly. Photos are 1x1 stand-ins (blank in the crops), trackers,
Memberstack, every non-GET and same-origin fetches are aborted. The library rotation is seeded so both pages show the same six cards.

## Blocks

| Block | Before | After | Limit |
|---|---|---|---|
| Homepage head page code | 14,666 chars | 17,282 chars | 50,000 |
| New inline script tll-home-jump-js-v1 | | 1,536 chars inside the tag | 2,000 |
| New style tll-home-jump-v1 | | 999 chars inside the tag | |
| Footer page code, site core, registered scripts | | unchanged | |

Visible text added: "Search the library →" and " · ". Nothing else.

## 1. Foot line on the swipe row (lines, height, change)

| Window | Before | "Search the library →" (draft) | "Search →" | "Search it →" |
|---|---|---|---|---|
| 320x568 | 2 lines, 71px | 3 lines, 123px (+52) | 2 lines, 71px (0) | 2 lines, 71px (0) |
| 360x740 | 2 lines, 71px | 2 lines, 71px (0) | 2 lines, 71px (0) | 2 lines, 71px (0) |
| 390x844 | 1 line, 44px | 2 lines, 96px (+52) | 2 lines, 96px (+52) | 2 lines, 96px (+52) |
| 430x932 | 1 line, 44px | 2 lines, 96px (+52) | 2 lines, 96px (+52) | 2 lines, 96px (+52) |
| 768x1024 | 1 line, 44px | 1 line, 44px (0) | 1 line, 44px (0) | 1 line, 44px (0) |
| 1280x720 (short window) | 1 line, 44px | 1 line, 44px (0) | 1 line, 44px (0) | 1 line, 44px (0) |
| 1024x768, 1440x900 | row pinned, foot line hidden by design | same | same | same |

- Tap targets: every foot link is 44px tall at every width. "Read the stories →" 127x44 (unchanged), "Search the library →" 138x44,
  "Search →" 65x44, "Search it →" 78x44. No link text wraps.
- A shorter label only helps at 320px. At 390 and 430 no label keeps one line: "More landing weekly." and "Read the stories →"
  already use 339px of the 350px (390) or 390px (430) the line has, and the shortest label needs 89px more with its gap.
- At 360 the new link fits beside "Read the stories →" on the second line the live page already has, so nothing grows.
- Where the foot grows, the library band grows by the same 52px and everything below moves down 52px. Nothing else.

### Label

Recommended: keep "Search the library →".
- It says where it goes, in a section titled "The library.", and it reads as a pair with "Read the stories →".
- "Search →" reads like a button that runs a search, and the band already has a button named "Search".
- "Search it →" has nothing for "it" to point at in the foot line or the count line. It only makes sense once you are
  standing under the "Search it" label.
- Cost: one extra line (+52px) on 320px phones only. At 390 and 430 the cost is the same for all three labels.
- If the same line count at 320 matters more: "Search it →" is the better short one (it matches the band's own label).

Not in the draft, tested only: one extra rule that gives "More landing weekly." its own line on phones puts both links side by
side under it. Growth at 390 and 430 is then +27px instead of +52px (2 lines, 71px). It moves "Read the stories →" down one
line from where the live page has it at those widths, so it was left out.

## 2. Pinned row (count line with the link)

| Window | Count line before | Count line after | Link box | Clickable height below the bar |
|---|---|---|---|---|
| 900x1200 (bar 146px) | 1 line | 1 line | 213x44 | all of it |
| 1024x768 | 1 line | 1 line | 213x44 | 38px (the count line sits right under the bar on this short window, as on the live page) |
| 1024x1366 | 1 line | 1 line | 213x44 | all of it |
| 1440x900 | 1 line | 1 line | 213x44 | all of it (the first draft had its top 3px under the bar) |
| 1920x1080 | 1 line | 1 line | 213x44 | all of it |

- One line everywhere it pins, also with a three digit total ("6 stories here · 136 published so far · Search the library →").
  At 900px, the narrowest pinned width, the line ends at 674px of the 855px it has.
- Nothing in the pinned view moves: count line, title, side note, track, all six cards and the pinned box have the same
  position and size before and after at the start, middle and end of the slide (to 0.1px), and the slide distance is the same.
- Readable: 13px, weight 600, the count line's own teal #067A79 on cream #F7F1E8, 4.6 to 1 (the same as the count line beside it).
  The rose underline (#C8325B, 4.6 to 1) marks it as a link without leaning on color alone.
- It survives the count line's own updates: after three pillar chips, "All", a counts event (total rewritten to 136),
  a resize down to the swipe row and back, there is still exactly one link in the count line and one in the foot line,
  and only one of the two shows.

## 3. The jump (final draft)

| Case | Scroll from, to | Menu bar bottom | Band top | "Search it" | Field | Window height | Back returns to |
|---|---|---|---|---|---|---|---|
| 320, foot link | 1704, 4237 | bar not stuck | 0 | 86 to 107 | 224 to 272 | 568 | 1704 |
| 390, foot link | 1768, 4459 | bar not stuck | 0 | 106 to 127 | 217 to 265 | 844 | 1768 |
| 390, reduced motion | 1760, 4459 | bar not stuck | 0 | 106 to 127 | 217 to 265 | 844 | 1760 |
| 768, foot link | 2815, 4604 | bar not stuck | 0 | 122 to 143 | 233 to 281 | 1024 | 2815 |
| 900x600, foot link | 2228, 3318 | 146 | 146 | 232 to 253 | 343 to 391 | 600 | 2228 |
| 900x1200, pinned, start of slide | 2051, 5823 | 146 | 146 | 284 to 304 | 395 to 443 | 1200 | 2051 |
| 960x1100, pinned, mid slide | 2758, 5628 | 146 | 146 | 275 to 296 | 386 to 435 | 1100 | 2758 |
| 1024x768, pinned, start | 1764, 4729 | 77 | 77 | 177 to 197 | 288 to 339 | 768 | 1764 |
| 1280x720, foot link | 2324, 3664 | 77 | 77 | 172 to 193 | 283 to 348 | 720 | 2324 |
| 1440x900, pinned, start of slide | 1943, 5135 | 77 | 77 | 188 to 209 | 300 to 372 | 900 | 1943 |
| 1440x900, pinned, mid slide | 2570, 5135 | 77 | 77 | 188 to 209 | 300 to 372 | 900 | 2570 |
| 1440x900, reduced motion (swipe row) | 2511, 4130 | 77 | 77 | 188 to 209 | 299 to 372 | 900 | 2511 |

- In every case "Search it" and the field are fully visible below the bar, and nothing else sits on top of them (hit test).
- The address ends in `#tll-shelf`. Back returns to the exact spot in the library (also mid slide), Forward goes to the band again,
  a second click lands on the same spot. 0 page errors.
- Opening the page with `#tll-shelf` already in the address (reload, new tab) lands the same way at 390, 900x600, 960x1100, 1280x720 and 1440x900.
- The jump is instant with normal and reduced motion (see why.md for the trade).
- Keyboard, pinned row (1440): last pillar chip, then "Search the library →", then the first card. Shift+Tab goes back the same way.
- Keyboard, swipe row (390 and 1280x720): last card, "Read the stories →", "Search the library →", then the next band.
- The link shows the site ring (2px solid #C8325B, offset 2px, the same as the chips, cards and "Read the stories →").
  Enter does the same jump, and the next Tab lands in the search field.

First draft, for the record: the band's top edge landed at the top of the window (Webflow's glide). Fine at 390, 768, 1280x720
and 1440x900 ("Search it" 18 to 34px below the bar), covered between 900 and 991px wide. shots/jump-900x600-first-draft.jpg and -final.jpg.

## 4. Nothing else changes

| Check | Result |
|---|---|
| Section boxes (menu bar, 13 bands, footer), 11 window sizes | identical at 360, 768, 1024x768, 1280x720, 1440x900, 900x1200, 1024x1366, 1920x1080. At 320, 390, 430: library band +52px, the 12 boxes below move down 52px, nothing else |
| Every element (654), at 320, 390, 768, 1280x720, 1440x900 | 0 unexpected. 768 and wider: all 654 identical. 320 and 390: 334 identical, 317 moved down 52px, 3 grew by 52px (the foot line and the two boxes around it) |
| Page errors | 0 in every load, before and after |
| Horizontal overflow | none. At 320 the live page's body is already 336px wide in a 320px window; same before and after |
| Layout shift at load | equal before and after at every size: 0 on phones, 0.00002 at 768, 0.0003 to 0.003 on wide windows (the nav settling when fonts arrive) |
| Layout shift over a full scroll pass | equal. Now and then 0.02 to 0.12 shows up in either page: the rotating word in the closing band moves the footer. Held at the bottom for 8 seconds: 0.1863 before, 0.1863 after |

## Things to know

- The jump is instant now. That is the fix for the covered label between 900 and 991px wide, and the plain browser behavior.
- The offline page reads "10 published so far" because the live count comes from a same-origin fetch that is aborted here. The live number has the same or one more digit; 136 was tested.
- Keyboard ring on the last foot line: its bottom edge is covered by the next band, because the foot line ends exactly where the library band ends.
  The live page does the same to "Read the stories →" today. Not changed. One rule would fix both if wanted
  (`.h3-shelf-foot .h3-shelf-all:focus-visible{outline-offset:-2px}`).
- 1024x768 pins on a fresh load, so it shows the count line link, not the foot link.
- The site layer restyles `.h3-shelf-all` (16px IBM Plex Sans Condensed, underlined), so the foot link gets the same look as
  "Read the stories →" with no CSS of its own.

## Files

- page-head/before.html, after.html, why.md
- shots/ (deviceScaleFactor 2, JPEG): foot-390-before.jpg, foot-390-after.jpg; countline-1440-before.jpg, countline-1440-after.jpg
  (and -close crops); jump-390-1-before-click.jpg, jump-390-2-search-band.jpg; jump-1440-1-before-click.jpg (pinned, mid slide),
  jump-1440-2-search-band.jpg; jump-900x600-first-draft.jpg, jump-900x600-final.jpg; focus-countline-1440.jpg, focus-foot-390.jpg
- measurements.json: every number above and more
- check/: the scripts and logs (they expect the offline asset cache in the session scratch folder; head.after.first-draft.html is the draft as it came in)
