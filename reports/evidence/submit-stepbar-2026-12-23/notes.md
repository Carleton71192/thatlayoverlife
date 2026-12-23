# /submit step bar (B15 rebuilt): notes and measurements (23 Dec 2026)

Page /submit (6a0d5e5eb7804d3a750dc266), footer custom code, style `tll-form-steps-v2`. Draft only. Nothing was written to
Webflow, Memberstack or the Worker, and no Webflow host was contacted (0 bytes; every asset came from disk).

## Files

| File | What | Characters |
|---|---|---|
| `before.html` | The footer block as in the saved www page of 1 Dec 2026 (`../release-home-ux-2026-12-01-live/submit.html`), split with `tools/page-code-from-html.py`. Found in that page exactly once. No end-of-file newline, so the bytes match the page. | 12,120 |
| `after.html` | `before.html` with the three `.tllst-seg` lines replaced. As asked: 6 px line, .3s fade. | 13,102 |
| `after-alt.html` | Same fix; with a mouse the line stays 5 px and the fade stays .15s (what the live page really does). Extra, not asked for. | 13,275 |
| `shots/` | Before and after crops of the bar, 390 and 1440, deviceScaleFactor 2, JPEG. | |
| `check/` | Copies of the check scripts and their output (`report.txt`, `fc.json`). They ran from the scratch folder with the asset cache; here they are for reading. In `check.cjs` the variant `alt` is `after-alt.html`. | |

The limit is 50,000 characters per block. No script changed, so the 2,000 character rule for inline scripts does not apply.
The live footer already holds the 27 Nov autosave change (B02), so the old combined file `../classb-2026-11-25/submit-footer-B02-B15`
is out of date; this draft replaces the old `B15-submit-step-bar` draft.

sha256 before `85b47dd21752b3fcba6ca3cf763f6b0369b81921212cd25e948208d29f11d96d`,
after `34bbac9ec08f7f266baeb0d5d4f4544e5243c56848bc49fe808c8fe9f4d34e89`,
after-alt `60525d4d131a2f2486194edef89453fc91a8a15e031378ba3ed0cff5cfcb0ef4`.
Before any write, the stored footer must still equal `before.html`.

## The CSS diff (before.html to after.html)

```diff
-.tllst-seg{flex:1;height:5px;background:#EDE6DA;border-radius:6px;border:0;padding:0;cursor:pointer;transition:background .3s}
-.tllst-seg.on{background:#067A79}
-.tllst-seg.done{background:#0A0B14}
+/* 23 Dec 2026 (sweep B15): ... one comment line, 618 characters, see after.html ... */
+.tllst-seg{flex:1;position:relative;height:44px;margin:-19px 0 -20px;background:transparent;border-radius:6px;border:0;padding:0;cursor:pointer}
+.tllst-seg::before{content:"";position:absolute;left:0;right:0;top:19px;height:6px;background:#EDE6DA;border-radius:6px;transition:background .3s;outline:inherit;outline-width:2px;outline-offset:inherit}
+.tllst-seg.on::before{background:#067A79}
+.tllst-seg.done::before{background:#0A0B14}
+html body .tllst-seg:not(#tll-note *):focus-visible{outline-width:0 !important}
+@media(pointer:coarse){.tllst-seg{margin:0}}
```

Everything outside the style `tll-form-steps-v2` is byte for byte the same (the script, with the autosave, has the same sha256 in
all three files). In that style 14 lines are kept, 3 removed, 7 added. Counts of `data-ms-`, `name=`, `id="` and `aria-` are equal.

`after-alt.html` differs from `after.html` in three places: `height:5px` in the `::before` line, `transition:background-color .15s`,
and `@media(pointer:coarse){.tllst-seg{margin:0}.tllst-seg::before{height:6px}}` (plus one clause in the comment).

How it works:
- The button is a 44 px tall see-through box. The line is its `::before`, 19 px from the top, so a click or tap anywhere in the box
  counts as the button.
- With a mouse the button was 5 px tall. `margin:-19px 0 -20px` gives back the 39 px, so the row is still 5 px tall in the layout.
  The line starts at the same pixel as today and its 6th pixel grows down into the 22 px gap under the bar.
- On touch screens the site rule `@media(pointer:coarse){...button:not(.tllmm-btn){min-height:44px}}` already made the button 44 px
  tall. The same media query sets the margins to 0 there, so the row keeps its 44 px.
- Focus ring: the site rule (tll-focus-v1 in the site layer, `html body :is(a,button,...):not(#tll-note *):focus-visible`, with
  !important) draws the ring on the button. On a 44 px see-through button that ring would cut through the words "STEP 1 OF 3". So the
  button's ring width is set to 0 with a selector that copies the site's own `:not(#tll-note *)` to outrank it, and the line takes
  over the ring's style, color and offset with `inherit`. If the site ring color changes, the line follows it. Only the 2 px width is fixed here.

## How it was checked

One headless Chrome at a time, offline. The document is the saved www page with the footer block swapped (asserted found exactly
once). Shared stylesheet b74f8cad5, both bundles, jQuery and the 15 registered scripts from the disk caches of the two other
workflows of today; the site layer and photo-clean from git at their pins. Images get a 1x1 PNG. Fonts from Webflow hosts, trackers,
static.memberstack.com, Turnstile, the Worker, every non-GET and the same-origin fetches (/stories, /sitemap.xml) are aborted.
Memberstack is a local stand-in with a made-up member. Test text is made up. No wf-get call, no new line in the bandwidth log.

Sizes: **390 with touch emulation** (`pointer:coarse` true) and **1440 with a mouse** (`pointer:coarse` false). Two more as a cross
check of the media query: 390 with a mouse and 1440 with touch. 26 page loads in all, 18 of them in the final runs.

Per load: positions of every visible element on the page at step 1, step 1 with text typed, step 2 and step 3; the bar's boxes and
computed colors on each step; `elementFromPoint` every 0.5 px from 30 px above the line's center to 30 px below, at the left edge,
center and right edge of each part; a click or tap 15 px above the line's center on part 2; color samples each frame for 0.5 s
after it; Tab from the share picker to parts 1, 2, 3, then Enter on part 3 and Space on part 1; the 1 s local save and the 20 s
account save; scroll width; page errors.

## Results, `after.html` against the live block

| | 390 touch, before | 390 touch, after | 1440 mouse, before | 1440 mouse, after |
|---|---|---|---|---|
| Elements compared, steps 1 / 1 typed / 2 / 3 | | 133 / 131 / 202 / 211 | | 159 / 157 / 228 / 237 |
| of these inside the form | | 37 / 37 / 106 / 115 | | 37 / 37 / 106 / 115 |
| Largest move of any element | | **0.00 px** | | **0.00 px** |
| Button box | 110 x 44 | 110 x 44 | 240 x 5 | 240 x 44, margins -19 and -20 |
| Row height in the layout | 44 | 44 | 5 | 5 |
| Painted line (pixels of the PNG) | 44 px slab | 6 px | 5 px | 6 px |
| Line top, from the row's top | 0 | 19 | 0 | 0 |
| Eyebrow to line / line to card | 10 / 22 px | 29 / 41 px | 10 / 22 px | 10 / 21 px |
| Rounded ends (corner pixel is paper color) | yes | yes | yes | yes |
| Height that takes a click or tap | 44 px | 44 px | 5 px | 44 px |
| Click or tap 15 px above the line's center | moves | moves | does nothing | moves to step 2 |
| Colors step 1 (parts 1, 2, 3) | #067A79, #EDE6DA, #EDE6DA | same | same | same |
| Colors step 2 | #0A0B14, #067A79, #EDE6DA | same | same | same |
| Colors step 3 | #0A0B14, #0A0B14, #067A79 | same | same | same |
| Fade: frames with an in-between color / last one at | 8 / 131 ms | 16 / 264 ms | 8 / 130 ms | 16 / 261 ms |
| Tab order from the share picker | part 1, 2, 3 | same | same | same |
| Ring with the keyboard | 2 px #C8325B, offset 2 px, around the 44 px slab | same ring, around the line | same ring, around the 5 px line | same ring, around the 6 px line |
| Ring after a mouse click or tap | none | none | none | none |
| Enter on part 3 / Space on part 1 | step 3 / step 1 | same | same | same |
| Local draft 1.3 s after typing | saved | saved | saved | saved |
| Account draft after 20 s (stand-in) | 1 write | 1 write | 1 write | 1 write |
| Scroll width at start and end | 390 | 390 | 1440 | 1440 |
| Page errors / non-GET requests tried | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

The save line reads the same in all loads ("Draft saved · 8:49 AM. Kept on this device and in your account. Photos are added when you send.").
Each load logs 7 "Failed to load resource" console lines, the same 7 before and after: they are the requests the harness aborts.

Cross check: 390 with a mouse behaves like 1440 with a mouse (box 110 x 5 before, 110 x 44 with the negative margins after,
0.00 px moved). 1440 with touch behaves like 390 with touch (240 x 44 before and after, margins 0, 0.00 px moved).

Pixels that differ between the before and after crops (PNG, 2x): 1440 mouse step 1: 2,968 of 400,336 (the line's sixth row and
the end caps). 390 touch step 1: 50,052 of 254,320 (the slabs).

### Does the bigger target take clicks from anything

- 390 touch: the button box is the same 44 px box as today. Nothing lies under it. No change.
- 1440 mouse (and 390 mouse): the 44 px box reaches 19 px above the line and 19 px below it. Above, it covers the lowest 9 px of the
  eyebrow's line box ("STEP 1 OF 3 · THE STORY"); 3.4 px of that is the bottom edge of the letters. The eyebrow is plain text
  (an aria-live div), not a control. Below, it ends 2 px above the first card.
- Nothing that can be clicked is under the box or within 60 px of it. The nearest ones: the first field label, 92 px below the box
  (112 px on touch), and the share picker, 570 px above (776 px on touch). Same on steps 2 and 3, and in the scrolled position
  the form jumps to after a step change (the bar at the top of the window: nothing fixed covers it).
- So the hit area was not made smaller on either side.

At the four corners of each box the 6 px radius takes up to 2 px off the hit area. The 6 px gaps between the parts do not take
clicks, as today.

## What did not hold, or is not as the brief assumed

1. **The live fade is .15s, not .3s.** The block says `transition:background .3s`, but a site rule for buttons outranks it:
   the computed value on the live button is `background-color .15s ease`, and the samples show the fade over at about 130 ms.
   `after.html` uses .3s as asked, so its fade takes twice as long as today (over at about 260 ms). `after-alt.html` uses .15s.
   With "reduce motion" on, the site sets .15s on everything, pseudo-elements included, so both fade in .15s there.
2. **With a mouse the line is 6 px, today it is 5 px.** It starts on the same pixel and grows 1 px down, so the gap to the card is
   21 px, not 22. Nothing moves. `after-alt.html` keeps 5 px with a mouse: in its 1440 crops of step 1 and step 2, 0 of 400,336
   pixels differ from the live page; with the ring on part 3, about 215 differ (ring corners, see 4).
3. **On touch the line has more air around it than on desktop.** The row keeps its 44 px so that nothing moves, and the line sits
   in its middle: 29 px under the eyebrow (10 on desktop) and 41 px above the card (22 on desktop). Making it tighter would move the
   form up by up to 38 px on phones, which this fix was told not to do.
4. **The ring's corners.** Today the site makes a focused button's corners 2 px, so the live ring is nearly square. The ring on the
   line keeps the line's 6 px corners. On touch the ring now hugs the line and not a 44 px slab.
5. **The eyebrow overlap** in the section above: 3.4 px of the letters' lower edge now take a click for the step under them.
6. **Windows contrast themes (forced colors):** the three parts are white on white today and still are after. Not made worse,
   not fixed. The eyebrow text still names the step.
7. **Not checked:** real Safari on iOS, Firefox, real Android. Only Chrome with touch emulation is on this machine. On a real
   iPhone the gray tap flash will cover the 44 px box, as it covers the slab today.
8. **Layout shift score** on load is the same before and after in the final runs (0.0424 at 1440, 0 at 390 touch). It varied by
   0.002 between two earlier loads of the same variant, from other parts of the page.
9. **Tests:** none added and the suite was not run; only files in this folder were added. `test/classb-2026-11-25.test.js`
   still describes the old B15 draft.

## Check on the test site, when this goes there

390 (a real phone) and 1440: the bar is a thin line with round ends; a tap or click anywhere in the 44 px row moves the step (going
forward needs the step's required fields); steps 1 to 3 show teal, ink and sand; Tab reaches the three parts and the ring sits on the
line; the first card sits where it sat before.

## Rollback

Write `before.html` back to the /submit footer block and publish.
