# /submit step bar: why this fix, and what it changes (23 Dec 2026)

Draft only. Nothing was written to Webflow. This is sweep item B15, rebuilt from the footer code that is live on www today.

## What is wrong today

The story form has a small progress line at the top: three parts, one per step.

- **On a phone** each part shows as a big colored block, 44 px tall, so the bar reads as three slabs and not as a line.
  See `shots/bar-390-before-step2.jpg`.
- **With a mouse** the line looks right, but each part is only 5 px tall, so it is hard to hit. A click 15 px above the
  line does nothing.

## What changes

- **Phone:** the three blocks become one thin line (6 px). The whole 44 px row still takes the tap, so it is as easy to
  tap as before. See `shots/bar-390-after-step2.jpg`.
- **Mouse:** the line looks the same and is now easy to click: the whole 44 px row around it works (19 px above the
  line and 19 px below it).
- **Keyboard:** the focus ring sits around the line itself, at both sizes.

## What stays exactly the same

- Nothing on the page moves. Measured on all three steps, phone and desktop: 0 px, for every element.
- Same three colors, same rounded ends, and the color still fades when the step changes.
- The form, its fields, the autosave and the send are not touched. Only the three style lines for the bar change.

The first draft of this fix (25 Nov) had three costs: square ends, no fade, and the whole form moved down 39 px on
desktop. This version has none of them.

## One choice

- `after.html` is built as asked: the line is 6 px at every size and fades in 0.3 s. On desktop that is 1 px thicker than
  today (5 px), and the fade is a little slower than today (the live page fades in 0.15 s, see notes.md).
- `after-alt.html` is the same fix, but with a mouse the line stays 5 px and the fade stays 0.15 s. In the desktop
  pictures of step 1 and step 2 not one pixel differs from the live page. On a phone it is the same as `after.html`.

Both were checked the same way. If the rule is "keep the live page exactly as it looks", `after-alt.html` is the closer one.

## Pictures (before and after, twice the size)

| | Phone, 390 | Desktop, 1440 |
|---|---|---|
| Step 1 | `bar-390-before-step1.jpg`, `bar-390-after-step1.jpg` | `bar-1440-before-step1.jpg`, `bar-1440-after-step1.jpg` |
| Step 2 | `bar-390-before-step2.jpg`, `bar-390-after-step2.jpg` | `bar-1440-before-step2.jpg`, `bar-1440-after-step2.jpg` |
| Step 3 (ring on part 3) | `bar-390-before-step3.jpg`, `bar-390-after-step3.jpg` | `bar-1440-before-step3.jpg`, `bar-1440-after-step3.jpg` |
| Keyboard ring | `bar-390-before-focus.jpg`, `bar-390-after-focus.jpg` | `bar-1440-before-focus.jpg`, `bar-1440-after-focus.jpg` |

All in `shots/`.
