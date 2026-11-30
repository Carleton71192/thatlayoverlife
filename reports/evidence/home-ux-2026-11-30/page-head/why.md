# Homepage head page code: why it changed (30 Nov 2026)

Nancy chose "Keep the live page": every section and its look stay, with small usability fixes only.
The live head block is kept byte for byte. Three pieces are added at its end, nothing else moves:

- `<style id="tll-home-older-v1">`: older-floor-shrink (card bylines 14px, Lounge postcard place names 16px,
  "The people who went" names 16px), older-search-target and older-letter-email (48px fields on phones),
  older-letter-link-target (taller tap area on the inline "Get the letter" link).
- `<script id="tll-home-older-js-v1">` (438 characters inside the tag): points the hidden "Email address" label
  at the letter's email field. Runs at DOMContentLoaded, submits nothing, does not touch the field, its name or the form.
- `<style id="tll-home-ux-1130-v1">`: identity-labels-13 (small mono labels 12px to 13px),
  identity-one-send-a-photo (second "Send a photo" hidden in chapter 06), phone-dedupe-close
  ("Read the stories" hidden in the closing band).

Size: 11,399 characters before, 14,467 after (limit 50,000). The footer block and the site core are unchanged.
No colors, faces, layout, form names, field names, data-ms-* elements, nav or footer are touched.
