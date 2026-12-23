# Independent check of two drafts (23 Dec 2026)

Both drafts hold up. I could not break either one. Nothing was written to Webflow, nothing committed, no file in the repo touched, no wf-get call (all assets came from the other runs' caches, 0 cache misses).

| Draft | Verdict |
|---|---|
| A, /submit step bar | PASS WITH NOTES. Use `after-alt.html`, not `after.html`. |
| B, homepage jump link | PASS WITH NOTES. One thing for Nancy to OK: phones get 52 px taller. |

---

## DRAFT A, /submit step bar

### Static checks
- **before.html:** found exactly once in the saved www /submit (12,120 characters).
- **after.html:** 13,102 characters (+982). 9 edits, all inside style `tll-form-steps-v2`, between characters 2,127 and 2,322 of before. The diff matches the builder's.
- **after-alt.html:** 13,275 characters (+1,155). 11 edits in the same span.
- **Script:** 8,878 characters, same sha256 (a3277322efb0...) in all three files. It is the live script, already over 2,000 today; no script was added or changed.
- **Counts:** data-ms- 0, name= 2, id= 3, aria- 5 in all three. No visible text changed.
- **Limit:** block is under 50,000.

### What I ran and what held
- **Nothing moves.** In one page load I swapped only the style text (before, after, alt) and compared 682 elements at steps 1, 2 and 3. Result: 0.00 px moved and equal page height, for both after and alt, at all 10 setups:
  - touch: 320, 390, 768, 1440
  - mouse: 320, 768, 1024, 1440, 1920, and 720 at 2x (1440 at 200% zoom)
- **Hybrid devices.** Site rule and draft both use `pointer:coarse`, so they agree.
  - Mouse first plus a touch screen: line row stays 5 px, first card at the same y, page height 3,614 in all three.
  - Touch first plus a mouse: 44 px row, page height 3,661 in all three.
- **Hit band with a mouse.** The button takes clicks from 22.5 px above to 21.5 px below the line center, at every step.
  - Click 20 px above or below: the step button gets it and the step changes. Today the eyebrow or the form gets it and nothing happens.
  - Click 23 px above: the eyebrow (plain text). Click 24 px below: the fieldset (not a control).
  - No control overlaps the band. The nearest below is the first field label, 91.9 px away; the nearest above is a link 509 to 881 px away.
- **Touch.** Same 44 px box as today at 320, 390, 768 and 1440. Chrome snaps taps just outside the box to the button, before and after alike.
- **Signed out.** The form and the bar are hidden (members-only wrapper), same before and after.
- **Step colors.** Equal to live at steps 1, 2 and 3.
- **Hover and press.** No hover style. The site's press effect (scale .97) applies the same way.
- **Keyboard ring.** 2 px #C8325B, offset 2, around the line; 0 px on the see-through button. No ring after a mouse click or tap. Space and Enter work.
- **Forced colors (Chrome emulation).** The bar is white on white today and after, with identical pixel counts. The ring shows, 2 px black around the line.
- **Autosave at run time.** Same before and after: this browser's copy 1.5 s after typing, 1 account write at about 21 s, same save line.
- **Errors.** 0 page errors, 0 non-GET requests, no sideways overflow.

### Findings
1. **after.html changes the look with a mouse; after-alt.html does not.**
   - Repro: 1440 with a mouse, step 1, crop of the bar at 2x.
   - after.html: line is 6 px (11,408 cream pixels against 9,520 live) and the fade is .3s against .15s live.
   - after-alt.html: same pixel counts as live (9,520 cream, 5,777 teal) and .15s.
   - Fix: take after-alt.html. It passed every check above.
2. **The ring override wins only by source order.**
   - The draft rule and the site rule `tll-focus-v1` both score (1,2,2) with `!important`. Today the site style is in the head and the page footer style in the body, so the draft wins.
   - If the site layer ever adds its styles after the footer, the ring would sit on the 44 px box and cut through "STEP 1 OF 3".
   - Fix: write the selector as `html body .tllst-track .tllst-seg:not(#tll-note *):focus-visible` (+13 characters).
3. **If the site focus layer does not load, a teal halo lands on the 44 px box.**
   - Repro: empty `#tll-focus-v1`, Tab to part 2. A fallback rule puts a 6 px teal box shadow on the button. Today it wraps the 5 px line; after, it wraps the see-through box and crosses the eyebrow.
   - Fix: add `box-shadow:none !important` to the same focus rule. Low priority.
4. **Phones look different from live on purpose.** The 44 px slab becomes a 6 px line, with 29 px above it and 41 px below. Positions do not change. Nancy should see the 390 crop before it goes live.
5. **Contrast themes.** Not worse, not fixed. An untested option is a `@media(forced-colors:active)` rule that gives the line system colors.
6. **Not checked.** Real Safari, Firefox and Android.

### For the owner
The step bar on the share form becomes easy to click and tap, and nothing on the page moves, not even by a pixel. On a computer it can look exactly like today if we use the second version of the draft, which I recommend. On a phone the three fat blocks become three thin lines, which is the fix.

---

## DRAFT B, homepage jump link

### Static checks
- **before.html:** found exactly once in the saved www home (14,665 characters plus an end-of-file newline).
- **after.html:** before plus 2,616 characters added at the end, nothing else changed. Block is 17,282 (limit 50,000).
- **Script:** the new script is 1,536 characters (limit 2,000). The three existing scripts are byte equal.
- **Ids and attributes:** ids 11 to 13 (the two new ones). No data-ms-. The nav is only read (its height), never changed.
- **Copies match:** `src/pages/home/live-2026-12-23/head.after.html` equals `page-head/after.html` (sha256 a57617a960490425...).
- **Visible text added:** "Search the library →" and " · " only. Copy rules are met.

### What I ran and what held
Sizes: 320x568, 360x740, 390x844, 430x932, 768x1024 (touch); 900x600, 900x1200, 960x1100, 1024x768, 1024x1366, 1280x720, 1366x768, 1440x900, 1536x730, 1920x1080.

- **Nothing else moves.** All 896 elements compared before and after:
  - 0 moved at 360, 768 and every size from 900 up, including 1280x720 and 1536x730.
  - At 320, 390 and 430 the library band grows 52 px and the 317 elements below it move down 52 px. Nothing else changes.
- **Pinned or swipe row.** Same choice before and after at all 15 sizes, after each pillar chip, after a counts event (136 and 1,036), and through a resize 1440x900 to 800x900 to 1440x900 to 1440x600 and back.
- **Short laptops.** 1280x720, 1366x768 and 1536x730 fall back to the swipe row. The link is in the foot line there, on one line, 0 px moved.
- **Chips.** After every chip and "All" there are still exactly two link nodes and exactly one shows.
- **Count line.** One line at every pinned size, also with a four-digit total (ends at 695 of 855 px at 900 wide).
- **Double injection.** Running the script twice more and firing DOMContentLoaded again leaves 2 nodes.
- **The jump.** By click or tap from the start of the band, from mid-slide, with reduced motion, and by opening the page with `#tll-shelf`:
  - The band starts right under the bar where the bar is stuck (77 px; 142 px at 900 to 960 wide) and at the window top where it is not.
  - "Search it" and the field are fully visible with nothing on top, at all 15 sizes.
  - Back returns to the exact spot, Forward lands the same, and the next Tab lands in the search field.
- **Pinned slide.** Track positions and the note fade are identical before and after at 5 points through the slide.
- **"Read the stories →".** Still on top, still goes to /stories.
- **JavaScript off.** No link, 0 of 563 elements moved.
- **Print.** Same as on screen: +52 px at 390, 0 at 1440.
- **Keyboard.**
  - Pinned: last chip, then the link, then on.
  - Swipe row: last card, "Read the stories →", then the link.
  - Ring is 2 px #C8325B. Enter jumps.
- **Reload on a phone, scrolled below the library.** Chrome keeps the view in place, CLS 0.
- **Errors.** 0 page errors in 80+ loads, 0 non-GET requests.

### Findings
1. **Phones get 52 px taller. This is the one visible change outside the link itself.**
   - Repro: 390x844. The foot line goes from 44 px to 96 px; the new link sits alone on a second line. At 320 it goes from 71 to 123 px. At 360 it fits and nothing moves.
   - Options: accept it, or use the builder's tested-only rule that puts both links on one line (+27 px, but "Read the stories →" moves down a line).
   - Needs Nancy's OK either way.
2. **The jump is instant, no glide.** The view is at its final spot 120 ms after the click. This is by design, to land under the bar. A glide would need our own scroll code.
3. **The click is kept from page-level listeners.** `stopPropagation` hides it from Webflow's scroll script, which is the point, and from any click tracking that listens on the document. Trackers are blocked in the harness, so I could not see whether a count is lost. If clicks on this link should be counted, that needs a look.
4. **The scroll margin on the search band is also set at page open.** A future link to `/#tll-shelf` from another page would land under the bar, which is the better spot. I found no existing link or scroll call to that band in the home page, the site layer or the cached scripts.
5. **One pixel row of each link's box is covered.** The next band covers the foot link's bottom row, as it does for "Read the stories →" today. At 1440x900 the menu bar covers the count line link's top row. The other 43 px take clicks, and no other control sits under either box.
6. **1024x768 did not pin in my loads; it did in the builder's.** It depends on which six cards rotate in. Before and after always agreed, so this is not from the draft.
7. **Not checked.**
   - Real Safari, which has no scroll anchoring. A reload far down the page on an iPhone could shift the view by the 52 px.
   - A real redraw from the /stories fetch, which the rules abort. Chips, the counts event and a script re-run stood in for it.

### For the owner
The homepage gets one new link, "Search the library →", that takes readers straight to the search band, and it lands in the right spot at every window size I tried. Nothing else on the page changes on tablets and computers. On most phones the library section gets one line taller (52 px), which is yours to OK.

---

## Paths
- Work dir, with PROGRESS.md and scripts: /tmp/claude-0/s/447280863318/scratchpad/dec23/check2
- Raw results: /tmp/claude-0/s/447280863318/scratchpad/dec23/check2/out
- Crops: /tmp/claude-0/s/447280863318/scratchpad/dec23/check2/shots
- Draft A: /home/user/thatlayoverlife/reports/evidence/submit-stepbar-2026-12-23/ (before.html, after.html, after-alt.html)
- Draft B: /home/user/thatlayoverlife/src/pages/home/live-2026-12-23/head.after.html and /home/user/thatlayoverlife/reports/evidence/home-jump-2026-12-23/page-head/