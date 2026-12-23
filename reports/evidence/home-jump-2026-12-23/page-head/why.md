# Homepage head page code: why it changed (23 Dec 2026)

Nancy chose "Jump link" on 23 Dec: the search band stays where it is, and the library gets one small link to it.
The live head block is kept byte for byte (before.html, 14,666 characters). Two pieces are added at its end, nothing else moves:

- `<style id="tll-home-jump-v1">`: shows the count line link only while the library row is pinned, gives it the
  count line's own color with a rose underline, a 44px tall tap area that sits below the menu bar, and a keyboard
  ring that keeps to the text.
- `<script id="tll-home-jump-js-v1">` (1,536 characters inside the tag, limit 2,000): adds the link
  "Search the library →" (href `#tll-shelf`, the search band) in two places and shows one at a time:
  - swipe row (phones, tablets, short windows): in the library foot line after "Read the stories →", same class `h3-shelf-all`;
  - pinned row (wide screens, where the foot line is hidden by design): at the end of the count line, after " · ".
  It also sets a top scroll margin on the search band, as tall as the menu bar when the bar is stuck to the top of the
  window, when the page opens and on each click. The click is kept from Webflow's own scroll script.

Size: 14,666 characters before, 17,282 after (limit 50,000). The footer block and the site core are unchanged.
No colors, faces, layout, form names, field names, data-ms-* elements, nav or footer are touched. No band moves.

## What the render check changed in the first draft

1. The click is kept from Webflow's scroll script, and the margin is only set when the bar is stuck.
   Webflow's bundle catches every click on a same-page link, cancels the browser's own jump and glides the band's top edge
   to the top of the window. It ignores scroll margin, so the first draft's margin did nothing. That worked by luck at most
   sizes, because "Search it" sits 86 to 150px below the band's top edge and the bar is 77px tall. Between 900 and 991px wide
   the bar is stuck and 146px tall, and it covered "Search it" (900x600: "Search it" at 86 to 107px, bar down to 146px).
   Now the browser does the jump itself and the band starts right under the bar at every size.
   On phones and tablets under 900px the bar is not stuck, so the margin is 0 there (the first draft would have used 127px).
2. The margin is also set when the page opens, so a reload or a link that already ends in `#tll-shelf` lands the same way.
3. Count line link padding: 13px above and below became 5px above and 22px below. The box is 44px tall (it was 43px) and
   sits below the menu bar while the row is pinned (at 1440x900 the first draft had its top 3px under the bar).
4. Keyboard ring on the count line link keeps to the text (`padding-block:0` on focus), the same pattern as the
   "Get the letter" link from 30 Nov.

Trade: the jump is now instant, the plain browser jump. With the first draft Webflow glided there in about 1.7 seconds
(instant with reduced motion). Keeping the glide and the right landing spot would need our own scroll code; not done, to keep it small.
