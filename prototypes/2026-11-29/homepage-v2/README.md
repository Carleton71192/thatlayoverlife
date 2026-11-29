# Homepage, simpler (v2, 29 Nov 2026)

Mock-up only. Keeps the live homepage's look (palette, Playfair Display, IBM Plex Sans Condensed, JetBrains Mono labels,
photo hero with postmark, polaroid library cards, departure-board guides, rose map, Magnus on rose, Lounge postcards, rose letter band)
and makes it simpler: 15 bands down to 7, one button per job, body text 19px, labels 14 to 15px, buttons 56px, no sideways library.

Cut from the live page (each can come back): the "family slide show" band and its "What do you collect?" chips, the five full-width
photo interludes, "You went. Write it down." (its founding row came back as "The people who went" on 29 Nov), the three "Coming soon" expat cards,
and the closing "visa run" band.

Photos are the site's own published images, copied from the local asset cache (no new downloads), resized. The hero is the
Willemstad waterfront from the Lounge, standing in for the Curaçao cover. Story titles, places, read times and bylines come
from the live /stories page saved 28 Nov 2026. The map shades countries named in published story places. The newsletter form never sends.
Rebuild CSS: TWDIR=<tailwind cli dir> ./build.sh

## Polish, 29 Nov

Changes that help a reader without changing the look. Checked at 390, 430 and 1440 wide.

- Hero: the approved promise line is back, word for word, ending "Free to join." Nancy's avatar and name credit the photo.
  No eyebrow on phones and less top padding, so both buttons show on the first screen. The headline stays on two lines down to 320 wide.
  Read the stories lands on the first card. Build your free map goes straight to The Map. The postmark is bigger, with larger coordinates.
- Phone header: Share your story sits on the wordmark row, with 44px link rows. It is 168px tall instead of 241px at 390 wide.
- Focus: one ring, 2px rose with a 2px offset, colored for its surface (deep rose on cream, rose on Midnight, ink on rose). The search field shows it too.
- Library: the order follows the live rules (photo first, other writers before Nancy, newest first) and rotates on each visit.
  Phones show 3 cards, then See all the stories. Tags show the place only. Covers are silent for screen readers because the title names the link.
  Search results show no made-up byline: only Nancy's and Chesney's names, otherwise the read time.
- Search on phones: the placeholder fits ("e.g. Portugal"), the keyboard closes on Search and the results scroll into view.
- People row: a proper landmark, and a one-column list with 72px faces on phones (958px tall instead of 1,182px at 390).
- Layover guides: the whole row is the link. Live pace words and published titles. Board tiles 36px on phones, so 320 wide has no sideways scroll.
- Map: the editor's own map, as on live (rose for lived or stayed, teal for layovers), with the live lede and caption.
  No typed country list or count. owner-map.json is drawn from map-2.0/data/owner-record.json. The map loads only as you near it.
- Lounge: each postcard says "Greetings from" its place, with one credit line and the live "Send it." line. For Expats uses the live line.
- Letter: same left edge as every other chapter, the italic in cream as on live, and the live "Lounge wine optional."
- Footer: every link is at least 44px tall and wide. Page title and og:title use the site line.
- Images below the hero load lazily.

For the real build: the live Curaçao cover is the azure water and boat photo. The only local copy is 500px wide
(src/pages/home/mobile-proto-2026-10-26/img/hero-curacao.jpg), so this mock-up keeps the Willemstad waterfront.
