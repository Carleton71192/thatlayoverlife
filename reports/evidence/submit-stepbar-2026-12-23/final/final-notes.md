# /submit step bar: the final block (23 Dec 2026)

Verdict: **PASS WITH NOTES.** `../after-final.html` is the block to use. Draft only: nothing was written to Webflow, Memberstack or
any live service, nothing was committed, and no Webflow host was contacted (every asset came from the disk caches of today's
earlier runs, 0 cache misses).

## What changed against `after-alt.html`

Two lines inside style `tll-form-steps-v2`, nothing else. These are findings 2 and 3 of `../check/independent-check.md`.

```diff
-html body .tllst-seg:not(#tll-note *):focus-visible{outline-width:0 !important}
+html body .tllst-track .tllst-seg:not(#tll-note *):focus-visible{outline-width:0 !important;box-shadow:none !important}
```

and one sentence added at the end of the comment line above the rules:

```diff
-... and the line takes over its style, color and offset. */
+... and the line takes over its style, color and offset. That rule names .tllst-track so it outranks the site rule wherever the site style sits, and it clears any focus shadow on the button. */
```

1. **The selector names `.tllst-track`.** The rule now scores (1,3,2) against (1,2,2) for the site rule `tll-focus-v1`, so it wins
   by weight and no longer by where the style sits in the page. `.tllst-track` is the real class: the footer script builds the bar
   in one piece of markup, `<div class="tllst-track">` with the three `<button class="tllst-seg">` inside it. Checked three ways:
   in the block's text (3 of 3 buttons inside the track, no other place creates one), in the saved www page (the class names occur
   only inside this block) and in the running page at all 6 setups (3 buttons, each a direct child of the one track, none inside `#tll-note`).
2. **The same rule sets `box-shadow:none !important`.** If the site focus style is missing, the older head rule
   (`tll-v9-chrome-v1`) no longer puts its 6 px teal halo on the 44 px see-through button.

Static facts:

| | before.html | after-alt.html | after-final.html |
|---|---|---|---|
| Characters | 12,120 | 13,275 | 13,449 (+174 against alt, limit 50,000) |
| sha256 of the block | 85b47dd21752... | 60525d4d131a... | `755eada5df74c8e6389ef37f1689f69f53edd6d3a9e77625b3a7fe7c85a95153` |
| Script (8,878 characters), sha256 | a3277322efb0... | same | same |
| `data-ms-` / `name=` / `id=` / `aria-` | 0 / 2 / 3 / 5 | same | same |

`before.html` is still found exactly once in the saved www page. Everything outside the style is byte equal to `before.html`.
Inside the style 2 of 21 lines differ from `after-alt.html` (the comment and the focus rule). Before any write, the stored footer
must still equal `before.html`.

## How it was checked

One headless Chrome at a time, offline, with the checker's harness (`lib.cjs`, a copy from the independent check). The document
is the saved www page of 1 Dec. For a to f the page is loaded once per setup and only the text of style `tll-form-steps-v2` is
swapped (live, final, alt), so every compare is inside one page load. For g the document carries the real `after-final.html`
block. Memberstack is a local stand-in with a made-up member, test text is made up. 11 page loads in the final runs:
6 (a) + 2 (b to f) + 3 (g).

## Results

| | Check | Result |
|---|---|---|
| a | Nothing moves | **Holds.** 685 elements under `body` boxed at steps 1, 2 and 3 in 6 setups: 390 touch, 320 touch, 768 touch, 1440 mouse, 1024 mouse, and 1280 mouse first with a touch screen (`pointer:fine`, `any-pointer:coarse`). Largest move **0.00 px**, 0 of 682 elements moved, page height equal in all 18 compares (for example 4,239 at 390 step 1, 3,632 at 1440 step 1). The other 3 elements are the step buttons: on touch their boxes are equal too (44 px before and after); with a mouse the button box grows from 5 to 44 px by design while the painted line keeps its exact box (0.00 px). Final against alt: 0.00 px for all 685. |
| b | Pixels at 1440 with a mouse | **Holds.** Bar crop at 2x (314,496 pixels), live against final: **0 pixels differ** at step 1, step 2 and step 3. Final against alt: 0. |
| c | Hit area | **Holds.** 1440 mouse, real clicks 15 px above and 15 px below the line center: 5 of 5 changed the step (parts 2, 3 and 1, both directions); with the live style the same 5 clicks land on the eyebrow or the form and do nothing. On an empty form a click 15 px above part 2 is held by the required fields, the same as a click on the line today. 390 touch: the same 5 taps move the step before and after. Probe with `elementFromPoint`, live against final, at steps 1, 2, 3: in a grid of 23,474 points around the bar (60 px above to 60 px below) the points that changed owner all went from plain page parts (eyebrow, bar, form) to a step button, 7,002 of them; 0 went anywhere else and no other control lies in the grid. Every other control on the page probed at 5 points each (52, 83 and 89 controls at 1440; 27, 58 and 64 at 390): identical results. At 390 the grid is identical point for point. |
| d | Keyboard | **Holds.** Tab from the link before the form reaches part 1, part 2, part 3, then the first field. Enter and Space both change the step (5 of 5, both sizes) and focus stays on the part. Ring: 2 px `#C8325B`, 2 px offset, measured in the pixels as a band 4 px out from the line on all four sides, so 13 px tall at 1440 and 14 px at 390, not 52 px. The button itself has outline width 0 and no shadow. After a mouse click or a tap: 0 pixels differ from the crop with no focus, so no ring. |
| e | Order test (finding 2) | **Holds.** With `#tll-focus-v1` moved to the end of `body`, after the footer block: the ring is still on the line only, and the crop is pixel equal (0 differ) to the one in the normal order, at 1440 and at 390. The same test on `after-alt.html` fails as the check predicted: a second ring is drawn around the 44 px box (at 1440 it reaches into the eyebrow's box). |
| f | Fallback test (finding 3) | **Holds, a ring still shows.** With `#tll-focus-v1` emptied and Tab on part 2: a **2 px `#F0507A` ring, 2 px offset, around the line**, no halo, nothing on the 44 px box, at 1440 and at 390. It comes from the older head rule that is still on the site (`tll-a11y-focus-v1` gives the style, color and offset; the block fixes the width at 2 px). Contrast of that pink on the page color is 3.26 to 1. For compare: live shows 3 px `#F0507A` plus a 6 px teal halo around the 5 px line (around the 44 px slab at 390); alt shows the thin ring on the line plus the teal halo around the 44 px box. |
| g | Autosave | **Holds.** Three loads with the real block (live at 1440, final at 1440, final at 390 touch): the copy in this browser is there 1.5 s after typing and is equal in all three, 1 account write (stand-in) by 23 s with equal content, and the save line reads the same ("Draft saved · H:MM AM. Kept on this device and in your account. Photos are added when you send."). 0 page errors in all 11 loads. 0 non-GET requests attempted. The 7 "Failed to load resource" console lines per load are the requests the harness aborts, the same 7 before and after. No sideways scroll. |
| h | Size | **13,449 characters** (limit 50,000). The script is not changed, so the 2,000 character rule for new inline scripts does not apply. |

## Notes, and what did not hold

1. **One case outside the brief: every site ring rule gone at once.** I also removed all 43 focus ring rules the page carries
   (so not only `tll-focus-v1` but also the three older head blocks). Then only the browser's own ring is left, and Chrome draws
   it twice: around the line and around the 44 px box, because its default ring ignores a width of 0. A ring still shows, so
   keyboard users are not left without one, but at 1440 the outer one crosses the eyebrow's box. Live in the same case shows one
   ring around the line. This comes from the design that `after-alt.html` already has, not from the two changes (alt was not run
   in this case). It needs the whole site head code to be missing, so I did not change the block for it.
2. **The fallback ring in f is thinner than today's fallback**: 2 px pink on the line against 3 px pink plus a teal halo. It is
   visible and passes 3 to 1. The normal ring (d) is the same as with alt.
3. **Corners of the ring**: as in `../notes.md` point 4, the ring keeps the line's 6 px corners; today it is nearly square. Not changed here.
4. **A harness fact, so nobody is misled later**: the fill helper used by all of today's step bar scripts walks all three steps
   and leaves the form on step 3 (the form's own `invalid` listener opens each step that still has an empty required field).
   The scripts here go back to step 1 after it, and the "empty form holds you on step 1" case in c is run before any fill.
5. **The save line at 1.5 s** still shows the standing text in all three loads, live and final alike; "Draft saved" shows after
   the account write. Same behavior before and after, noted only because the table says "reads the same".
6. **Not re-run on the final block** (run on alt by the independent check; final against alt is 0.00 px and 0 pixels different in
   every setup above): 320, 768 and 1920 with a mouse, 720 at 2x, forced colors, hover and press states, signed out, reduced motion.
7. **Not checked at all**: real Safari, Firefox and Android. Only Chrome with touch emulation is on this machine.
8. **Tests**: none added, the suite was not run. `../notes.md` and `../why.md` still name `after-alt.html` as the recommended
   file; they were not edited.

## Files here

- `bar-390-before-step1.jpg`, `bar-390-final-step1.jpg`: the phone crop, live and final (2x).
- `bar-1440-final-focus.jpg`: keyboard ring on part 2, final (2x). `bar-1440-final-focus-fallback.jpg`: the same with the site focus style emptied (f).
- `build.py` (makes `after-final.html` from `after-alt.html`), `static.py`, `common.cjs`, `lib.cjs`, `run.sh`, `f1.cjs` (a), `f2.cjs` (b to f), `f3.cjs` (g), `an2.py` (pixel work).
  They ran from the scratch folder next to a copy of the asset cache; here they are for reading.
- `results/`: `static.json`, `f1.json`, `an2-1440f.json`, `an2-390t.json`, `f3.json`.

## Rollback

Write `../before.html` back to the /submit footer block and publish.
