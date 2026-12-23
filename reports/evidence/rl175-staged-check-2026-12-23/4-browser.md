BROWSER CHECK OF THE SERVED TEST PAGES, 23 Dec 2026 (offline, read only)

VERDICTS
1. Expat fix: PASS
2. Expat status lines: PASS (18 of 18)
3. Smoke, home: lines swapped PASS, errors PASS, "nothing else moves" PASS at 390 and FAIL at 1440 (line counts change)
3. Smoke, /account map export: PASS
3. Smoke, /the-map hotspots: FAIL (the toggle never appears, the script cannot find a map to draw into)

Nothing was written to Webflow or Memberstack, nothing published, no sign-in, no form sent, no commit. Every non-GET was aborted.

HOW IT RAN
- Dir: /tmp/claude-0/s/447280863318/scratchpad/dec23/browser (PROGRESS.md, lib.cjs, check*.cjs, probe-*.cjs, out/, shots/).
- Pages: test /edit-profile, /account, /the-map, / and /for-expats fetched once at 08:20 UTC (stamp 08:18:43). /stories and /sitemap.xml fetched once because pages read them.
- Browser never reached a Webflow host: saved pages, 36 cached assets (0 cache misses), images replaced by a 1x1 PNG, 0 font or video requests to Webflow hosts. jsDelivr gh files came from git. Both new jsDelivr scripts passed their SRI check against the git files. Google Fonts, webfont.js and jsDelivr npm files were fetched once with curl and reused.
- Memberstack and /profile/save stubbed as in checker-verify.cjs. About 165 headless page loads, all under the browser lock.
- Webflow JS and the site layer core (16.71.0, commit 2597422) ran.

CHECK 1, EXPAT FIX: PASS
- "Make it Public →" (member listed, page Unlisted), at 2.5 s: Public option top 150, bottom 217 or 218, focused, left-middle point is itself, 25 of 25 grid points uncovered. Sticky bars end at 56 px (390) and 126 px (1440). Same position at 0.3, 1, 2.5 and 5 s.
  Per width: 2 fresh loads, plus visibility Off, keyboard Enter, reduced motion, and after a #ep-expat load. 6 of 6 at 390, 6 of 6 at 1440.
- "Go to home base →" (empty home base): Home base input top 168, bottom 216, focused, itself at left-middle, 25 of 25. Its wrapper top 150, bottom 216, uncovered.
  Per width: 2 loads normal motion, 2 loads reduced motion, plus "Lisbon" (no country), keyboard Enter, and after a #ep-expat load. 7 of 7 at 390, 7 of 7 at 1440.
- /edit-profile#ep-expat direct load, 4 loads per width plus 1 reduced motion: Directories open, switch focused, row top 148 to 150. Row bottom 317 to 348 at 390, 244 to 246 at 1440. Title and switch uncovered at 1.2, 3.8 and 6 s. 5 of 5 per width.
- Extras: 320x568, 768x1024, 1024x768, 1280x720, 1920x1080, 390x600: 18 of 18. Visibility section shut or open before the click: 8 of 8 (it is shut by default and the button opens it).
- The jump buttons write nothing: 0 Memberstack writes, 0 posts.
- Click-through from /for-expats and from /account lands on /edit-profile#ep-expat with the row at 148 to 226 px, switch focused (4 of 4).
- Screenshots: shots/c1-vis-unlisted@390.png, c1-vis-unlisted@1440.png, c1-home-empty@390.png, c1-home-empty@1440.png, c1-home-empty-reduced@390.png, c1-home-empty-reduced@1440.png, c1-hash@390.png, c1-hash@1440.png, c1-hash-then-vis@390.png, c1b-vis-1024x768.png. Data: out/check1-390.json, out/check1-1440.json, out/check1b.json.

CHECK 2, STATUS LINES: PASS, 18 of 18 word for word against COPY.md (9 lines, 2 widths)
- Listed on load: "You are on the expats map on /for-expats, at Lisbon, Portugal. See it →" (link /for-expats)
- Unlisted: "Not on the expats map yet: your page is set to Unlisted. Make it Public →"
- Off: "Not on the expats map yet: your page is set to Off. Make it Public →"
- Empty home base: "Not on the expats map yet: add your home base, as in Lisbon, Portugal. Go to home base →"
- No country ("Lisbon"): "Not on the expats map yet: we cannot find a country in your home base. Write it as City, Country. Go to home base →"
- Memberstack save rejected: "Not on the expats map yet: not saved. The page tries again every 10 seconds." (status pill "Not saved.", no Worker post)
- Worker 500: "Not on the expats map yet: your public page did not update. The page tries again every 10 seconds."
- Just switched off: "Saved. You are not on the expats map."
- Also after saving, listed: "Saved. You are on the expats map on /for-expats, at Lisbon, Portugal. See it →"
- Screenshots: shots/c2-*@390.png and shots/c2-*@1440.png. Data: out/check2.json.

CHECK 3, HOME (tllhomecopyv2)
- Errors: PASS. 0 page errors with and without the tag, signed in and signed out, both widths. Console: 5 "Failed to load resource" lines each way, all from requests the harness aborts.
- Lines swapped: PASS at 390, 768, 1024, 1440 and 1920.
  "Read where the cool kids went. Then plan your own adventure." became "Read where everyone else went. Then get jealous and book something."
  "Traveling with your bestie, whatever the species." became "Your dog has seen more of Europe than your cousin has."
  "Your inbox deserves better than deals." became "No deals. No countdown timers."
- Nothing else moves, 390: PASS. 0 of 11, 16 and 42 elements moved in the three sections. Line counts stay 2, 3 and 2.
- Nothing else moves, 1440: FAIL on the strict test. Cause is line count, not a script fault.
  Paw Passport headline goes from 4 to 5 lines. Its section grows 860.5 to 933.5 px (+73 px), 10 elements move, and the section no longer fits one 900 px screen.
  Letter headline goes from 2 lines to 1. Its section shrinks 609.5 to 538.5 px (71 px), 13 elements move up.
  The lede keeps 2 lines. Net page height +3 px.
- Other widths: 1024 Paw Passport headline 4 to 5 lines (section stays 828). 1920 Letter headline 2 to 1 (section 620 to 544). 768 no change.
- The swap ran about 0.5 s after first paint (first paint 0.19 s, swap 0.68 s offline). All three lines are below the fold and layout shift is the same with and without (0 at 390, 0.004 at 1440).
- The page HTML still holds the old three lines, so crawlers and readers without JavaScript get the old copy.
- The script is served as a hosted file (tllhomecopyv2-1.0.0.js), not inline. Code equals the quoted source plus a leading comment.
- Screenshots: shots/c3-home-c5-with@1440.png, c3-home-c5-without@1440.png, c3-home-c7-with@1440.png, c3-home-c7-without@1440.png, c3-home-lede-with@1440.png, and the same names at @390. Data: out/check3-home.json.

CHECK 3, /ACCOUNT (tllmapexportv1): PASS
- Errors: 0 page errors with and without, in 5 states (member with small map, member with empty map, member with no map record, signed out, no Memberstack), both widths.
- Button: SAVE AND SHARE ↓ appears in the same row as OPEN FULL SCREEN →, right before it, once the member opens the "Map and lists" tab. 1440: x 600 and 779, same line, row height 34 to 36 px. 390: the three buttons stack, SAVE AND SHARE sits directly above OPEN FULL SCREEN, row 78 to 132 px (+54 px). No sideways overflow.
- Panel: opens as a modal, fits the screen (980x828 at 1440, 374x776 at 390), preview image 1080x1920 "3 countries, 1 lived · 2 stayed · 1 layover · 2 continents", matching the page's "3 / 249".
- Escape closes it and focus returns to the button. The × button also closes it.
- Requests after opening: exactly 3 GETs, all to cdn.jsdelivr.net (d3-array 3.2.4, d3-geo 3.1.1, world-atlas 2.0.2 countries-50m.json). A GET of /sitemap.xml about 10 s after load comes from the existing tllacctpetsv1 script and happens without the export tag too.
- Download PNG: a local file, 1080x1920, 254,554 bytes, no request. Lists tab text is right (France, Portugal lived, United States, Japan layover only).
- 0 Memberstack writes. Aborted POSTs are the same with and without.
- Empty map and no member: no throw. No record: "Your map is empty so far. Tap a country on the map first." Signed out: the button is in the page but hidden with the members area. Calling the panel directly shows the same empty message.
- Panel text: no em dash, exclamation mark, hashtag or banned word.
- Screenshots: shots/c3-account-button-member_small_map@1440.png, c3-account-button-member_small_map@390.png, c3-account-panel-member_small_map@1440.png, c3-account-panel-member_small_map@390.png, c3-account-lists@1440.png, c3-account-panel-member_no_map_JSON@1440.png. Data: out/check3-account-1440.json, out/check3-account-390.json, out/probe-account.log.

CHECK 3, /THE-MAP (tllhotspotsv1): FAIL
- No hotspots toggle after 36 s, at 390 and 1440, signed in and signed out. 0 shapes, no credit line, hotspots-2016.topojson is never requested, no console message.
- Cause: the script waits for an element with id tll-map-canvas holding an SVG with path.country, plus window.d3. The served /the-map has none of the three. It runs Map 2.0 (MapLibre canvas in #tll-map-layers). id="tll-map-canvas" appears 0 times in the served HTML, and 0 times in the 1 Dec www copy too. Nothing the page loads creates it. The script polls 100 times at 0.3 s and gives up silently.
- So toggling, shapes and the credit line could not be tested.
- It does no harm: 0 page errors with and without, same console count, same page height (5977 signed out, 6021 member). The existing map responds the same with and without in 8 of 8 pairs: Layers drawer opens, Cities switches on ("LAYERS · 2 ON · 7 LISTS"), a tap on the map opens the country popup.
- Screenshots: shots/c3-map-with-signed_out-map@1440.png, c3-map-with-signed_out-map@390.png, c3-map-interact-with-member@1440.png, c3-map-interact-without-member@1440.png. Data: out/check3-map-1440.json, out/check3-map-390.json, out/probe-map.log.

PAGE ERRORS SEEN
- None. 0 page errors in about 165 loads.
- Console errors were only "Failed to load resource: net::ERR_FAILED" for requests the harness aborts (static.memberstack.com, Funding Choices, Cloudflare Turnstile, Worker calls), same counts with and without each script.
- The old "WebFont is not defined" error did not occur because webfont.js was allowed this time.
- Non-GETs aborted, all from existing page code to the Worker: POST /collections/mine, /stamps/mine, /crew/inbox, /metrics, /paw/waitlist/export.

MB FROM WEBFLOW
- 0.76 MB by wf-get in 3 runs, 43 GETs, all 200: pages 0.40 (run c03140), assets 0.28 (run ad9750), /stories and /sitemap.xml 0.08 (run 6df236). The three log lines are in handoff/BANDWIDTH-LOG.md, no extra line added.
- Plus about 0.03 MB for jquery from Webflow's CloudFront host, which wf-get does not count.
- Browser: 0 bytes from Webflow hosts.

LOOKED WRONG OR WORTH KNOWING
1. The hotspots layer cannot work on the current /the-map on either host. It was written for the old SVG map.
2. Home at 1440: the Paw Passport section is 73 px taller than one screen and the Letter section 71 px shorter because the new headlines wrap differently.
3. /account at 390: SAVE AND SHARE is 44 px tall and rose filled, its neighbors are 34 px, so three stacked buttons in three styles.
4. Map export, empty record: a member whose map record exists but has no countries gets a "0 countries" card with no "Your map is empty" message. Only a member with no record gets the message.
5. Map export park list has an en dash in "Wrangell–St. Elias" (static read of the source, not seen on screen).
6. Shared stylesheet and Webflow bundles changed since 1 Dec: CSS b74f8cad5 to 07486e7d0, webflow.schunk a411e893cbf215ac to 9d513cce4c1dffe6, home bundle fe91b37932ad1ed3 to 07484cbe8bf75adb. I did not diff them here.
7. Already on www, from reading the code only: the /the-map hero link "OPEN FULL SCREEN →" points to #tll-map-canvas, which does not exist, so it should do nothing.
8. /account at 1440 has layout shift 0.81 with and without the new script, the same existing shift as in earlier checks.
9. The repo working tree holds changes that are not mine: src/pages/home/live-2026-12-23/head.after.html modified, and new folders reports/evidence/home-jump-2026-12-23, home-tag-overlap-2026-12-23 and submit-stepbar-2026-12-23. My only repo change is the three wf-get lines in handoff/BANDWIDTH-LOG.md.

LIMITS
- Stub member, offline. Real Memberstack, the real Worker, the phone share sheet and the print dialog were not exercised.
- Images were 1x1 stubs, so image-driven heights can differ from the real pages. Fonts were the real Google Fonts.
- One exploratory script of mine crashed on a hidden element and one wait loop hung and was stopped. Neither left a browser running or touched results.