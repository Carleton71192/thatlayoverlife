CODE REVIEW, 23 Dec 2026: A) /the-map hotspots layer, B) tllhomecopyv2

VERDICTS
- A (tllhotspotsv1): FIX FIRST. It does no harm if it rides along to www, but it does nothing at all: the layer never appears for any reader. It also shortens three story titles.
- B (tllhomecopyv2): DO NOT PUBLISH to www until Nancy confirms the three lines herself. The code is sound. The open item is approval, plus three copy points for her to judge.

Read only throughout. No Webflow write or publish call, no sign-in, no form, no non-GET.

====================================================
A) BIODIVERSITY HOTSPOTS LAYER

How it is registered (served test /the-map, fetched once with wf-get)
- Last script tag in the body:
  https://cdn.jsdelivr.net/gh/Carleton71192/thatlayoverlife@b3970d7999c0a89c9d30870cd586c27f53927391/src/hotspots/tll-hotspots-layer-v1.js
  integrity sha384-dCBD0L6qSvkLI1avTPSOkGZLURSBR6E/SXbmwRsd/mesTOVpOCDDFxCbCGvTttQA, crossorigin anonymous, no defer.
- Pin b3970d7 is the tip of origin/claude/hotspots-layer-2026-12-15. It is on no other branch.
- Served file equals the committed file byte for byte (16,492 bytes, 6,415 on the wire). The SRI hash matches, and Chrome ran the script with it.
- The topojson on the CDN also equals the commit: 135,330 bytes, 38,662 on the wire, 36 features (35 MultiPolygon, 1 Polygon). All 36 ids match the 36 rows of the H table.

Findings, by severity

A1. HIGH. The layer never appears, for anyone.
- Scenario: a reader opens /the-map or /the-map?layer=hotspots, signed in or out. No button, no hatching, no credit line. The script polls 100 times over 30 seconds, then stops. The topojson is never requested.
- Cause: the script draws into the old flat SVG map (`#tll-map-canvas svg path.country`, drawn by tll_world_map_v1 with d3). That block is hidden in Webflow (visibility false in /home/user/thatlayoverlife/src/pages/heroes-2026-10-29/trees/the-map.json), so Webflow leaves it out of the published HTML. There is no element with id tll-map-canvas in the served test page or in today's www copy. The map readers see is Map 2.0 (MapLibre canvas, tll-map-layers pinned at 46a21a18).
- With no canvas, tll_world_map_v1 exits at once, so d3 never loads either. No script on the page creates the canvas. I checked the inline code, the five map scripts, tll_world_map_v1, the pinned Map 2.0 bundle, site layers v16, quick-log, member-way and tll-share.
- Confirmed in a browser on the saved test page, signed out: after 35 s the script had run, with no canvas, no d3, no button, and Map 2.0 running. Signed in was not run (no sign-in allowed), but the HTML is the same for every reader.
- Counter-test: with the old canvas div put back into the saved page, the layer works (36 shapes, projection check passes, panel and credit show). So the code is fine; its target is gone.
- Fix: rebuild it as a Map 2.0 layer (MapLibre fill and line from the same topojson, panel mounted next to `#tll-map-layers`). Until then, take the tag off /the-map.
- Side risk: the Map 2.0 rollback step ("set the old block back to Display: Block") would switch this layer on by surprise, with the unapproved copy and the short titles below.

A2. HIGH (content rule; bites as soon as A1 is fixed). Three of 31 story titles are shortened. The other 28 equal the live titles on www /stories exactly.

| Slug | In the script | Live title |
| --- | --- | --- |
| unmatchable-pompeii-how-i-designed-my-perfect-day-in-the-roman-city | Unmatchable Pompeii | Unmatchable Pompeii: How I Designed my Perfect Day in the Roman City |
| montenegro-budva-switchback-roads | The annual retreat | The annual retreat, or what happens when you put a Mangalitsa fillet and a switchback road in a blender |
| torrevieja-street-food-market-2026-rocking-out-with-some-great-food | Torrevieja Street Food Market 2026 | Torrevieja Street Food Market 2026: Rocking Out With Some Great Food |

- Two of the three are by contributors other than the owner.
- Fix: use the full live titles. Better, read them at run time instead of a typed table.

A3. MEDIUM. New visible copy with no recorded approval.
- Strings: "Show the 36 biodiversity hotspots", "Hide the hotspots", "The 36 places on Earth with the most plants found nowhere else, and the most wild habitat already gone. Hatched means hotspot. Tap one to see our stories from inside it.", "N stories from inside this one:", "No stories from here yet. Been? We want the story.", region labels, and the credit line.
- All pass the house rules: US English, no em dash, no exclamation mark, no hashtag, no banned word.
- The explainer is loose on fact. A hotspot is a threshold (at least 1,500 plant species found nowhere else and at least 70% of original habitat lost), not "the most". Nancy should approve the wording.

A4. MEDIUM, only if it is pointed back at the old SVG. With the layer on, the hotspot shapes sit above the countries and stop the click, so a member tapping a country under the hatching would pick the hotspot, not log the country. I did not test this, or the share-image code that clones the SVG.

A5. LOW to MEDIUM, performance.
- By design the 135 KB topojson (39 KB on the wire) loads on every map view as soon as the map is ready, though the layer starts off. Load it on the first tap.
- The script is one more blocking jsDelivr tag at the end of the body, the same pattern as quick-log and member-way.
- Today's cost on the page: 6.4 KB plus a 30 s poll, for nothing.

A6. LOW. The slug table is typed by hand.
- All 31 unique slugs (32 links; one story sits in two hotspots) exist in the www sitemap today.
- 31 of 57 live stories are listed. A new story will not show, and a story unpublished or given a new slug becomes a dead link.
- I did not re-check that each story lies inside its hotspot (no coordinates to test).

A7. LOW. The pinned commit lives only on an unmerged branch, and the staging session left no entry in handoff/WEBFLOW-LOCK.md.

A8. LOW. Failure handling is fine. A failed fetch, bad JSON or a projection mismatch gives a console warning, and the layer stays off with no broken UI. If the script were ever re-hosted on Webflow's CDN, the data URL (derived from the script URL) would 404 and the layer would stay off silently.

Checked and fine
- Member data: the script never reads or writes localStorage, Memberstack or tllStates. Its only request is one GET for the topojson. localStorage was empty after the counter-test.
- Other map scripts: no effect on tllmapaddv2, tllmapfillv2, tllmapembedv1, tllmapidsv1 or tllquicklogv1 as the page stands (it never gets past its wait loop). It is skipped in embed mode.
- License credit, as the README says: "Boundaries: Conservation International, Biodiversity Hotspots 2016.1, CC BY-SA 4.0, simplified for this map." It links to the source and the license, and shows whenever the shapes show. The README states the derived file carries the same license.
- Contrast is 5.7 to 6.4:1 for the green on white and bone. The button and chips have pressed states and a focus ring. No overflow at 1280.
- "Tumbes-Chocó-Magdalena" has an accent the data name lacks. Harmless.

====================================================
B) tllhomecopyv2

What it is: a hosted registered file, not inline in the HTML (tllhomecopyv2-1.0.0.js on the Webflow CDN, 757 bytes, no SRI). It is the last script tag in the body of the test home page. The code equals the quoted source, plus a comment line: "18 Dec 2026 (Nancy accepted the AI-tell scrub): three home lines live inside large embeds, so they are swapped here. Move into the embeds when convenient, then remove this script."

Old vs new (old text from www home, fetched once with wf-get)

| Where | Old (live on www) | New (script) |
| --- | --- | --- |
| Lede after #h3-klarna (01 · The stories, under "Trips that can't wait for payday.") | Read where the cool kids went. Then plan your own adventure. | Read where everyone else went. Then get jealous and book something. |
| #h3-c5-t (04 · Paw Passport heading) | Traveling with your bestie, *whatever the species.* | Your dog has seen more of Europe than *your cousin has.* |
| #h3-c7-t (07 · The Layover Letter heading) | Your inbox deserves *better than deals.* | No deals. *No countdown timers.* |

Findings, by severity

B1. BLOCKER (approval, not code). The script says "Nancy accepted the AI-tell scrub". This session has no record of that approval.
- There is no source file, no log entry by the staging session and no mention of the three lines on any branch of the repo.
- Nancy must confirm the three lines herself before a www publish.
- Scenario if skipped: three AI-written lines replace home page copy that she may never have seen.

B2. MEDIUM, copy points for Nancy. All three lines pass the mechanical house rules (US English, no em dash, no exclamation mark, no hashtag, no banned word).
- Line 3 uses the paired "No X. No Y." fragment, the same shape as the banned "No filler". The band then reads three "No" fragments in a row: "No deals. No countdown timers." / "One story, when it's worth it. Lounge wine optional." / "No schedule we'd break. Unsubscribe anytime." The heading also stops saying what the band offers (the old one said "inbox").
- Line 2 narrows "whatever the species" to "dog". That changes the meaning, and her scrub skill says to keep meaning and headings on light fixes.
- Line 1 says "book something" on a site that sells no bookings and says "No deals" further down.

B3. LOW. The old lines stay in the HTML.
- The swap runs at DOMContentLoaded, after more than 20 blocking scripts. Readers with scripts off, and crawlers that do not run scripts, still get the old lines.
- Flash of old text: the old text paints first (first paint about 0.2 s, swap 0.3 to 0.7 s in the offline run; the gap is longer on a real connection). All three lines sit below the first screen. The lede is at 1,105 px on a 390x844 phone and 1,841 px on 1280x900; the other two are 9,000 to 13,000 px down. A reader sees the old text only by scrolling before scripts finish.
- No layout shift was recorded. At 1280 the Paw Passport heading grows by one line, below the fold. This was measured with fallback fonts, so line counts are approximate.
- Proper fix, as its own comment says: change the three lines in the embeds and remove the script.

B4. INFO. No clash found.
- The rotating word is `[data-h3-fw]` inside #h3-close-t, a different element. It still rotates.
- The 30 Nov head CSS (label sizes, tap areas, hiding "Read the stories" in the closing band) does not depend on the three texts. Site layers v16 and the other home scripts do not read or rewrite them.
- After a full scroll the three new lines were still in place. No sideways overflow at 390 or 1280. The sections' aria-labelledby follows the new headings.

B5. INFO. Contrast of the inline #F7F1E8 on the rose band (#F0507A) is 3.05:1.
- It passes AA only as large text. It is large here: 36 px bold on a phone, 66 px on desktop.
- It is no change from today: the live heading uses the same inline color on the same band.
- The ink part of the heading is 5.73:1.

====================================================
SHORT SUMMARY FOR THE OWNER
- Hotspots layer: it is on the test site, but you will not see it. It was built for the old flat map, which is hidden since Map 2.0, so no button and no shapes show for anyone. It touches no member data and breaks nothing. It needs a rebuild for the new map. Three story titles in it were cut short and must be put back in full. Its new wording needs your OK.
- Home copy script: it swaps three lines on the home page (table above). It works and breaks nothing. Its note says you accepted these lines; this session has no record of that, so please confirm each line yourself before www. Look hardest at "No deals. No countdown timers." (three "No" lines in a row in that band) and at "Your dog..." (it drops "whatever the species").

Bandwidth and method
- Webflow: 3 GETs through wf-get, 0.25 MB (labels dec23-reviewab-test and dec23-reviewab-www, logged by the tool). The www sitemap was reused from the carry run's copy, with no new GET.
- Browser: 4 page loads, one browser at a time under the lock, 0 bytes from Webflow. The saved pages and the browser run's asset cache were read only; jsDelivr and Google CSS went through curl. Every non-GET would have been aborted; none was sent. Memberstack, the Worker and analytics were aborted.
- One side note: tll-member-way-v1 on test /the-map is not new; it is in the 1 Dec www copy too.

Files are in /tmp/claude-0/s/447280863318/scratchpad/dec23/review-ab:
- PROGRESS.md
- br/asis.json
- br/cf-layer.json
- br/cf-layer.png
- br/b.json
- br/b-c7-1280.png
- br/b-c5-1280.png
- test/the-map.html
- www/home.html
- www/stories.html
- src-hotspots/tll-hotspots-layer-v1.js