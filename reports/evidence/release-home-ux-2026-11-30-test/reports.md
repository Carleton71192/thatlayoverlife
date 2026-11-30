# rl173 test-site check (30 Nov 2026)

## Carry check

Verdict: FAIL. Expected 12 of 13 pages identical. Got 11 of 13. One unexpected difference shows up on two pages. Everything that was supposed to change looks right.

Per-page table (both hosts masked, "Last Published" masked; no data-wf-* timestamp attributes were found):

| page | result |
|---|---|
| / (home) | Differs. The appended block is there once on test and missing on www, as expected. The interactions bundle hash also differs (finding F1). |
| /stories | Differs. Only the interactions bundle hash (F1). |
| /about, /travelers, /the-map, /for-expats, /account, /submit, /my-pets, /share-photos, /login, /stories/balkans-ev-road-trip-twelve-countries, /edit-profile | Identical |

Finding F1: the interactions bundle for the home and /stories page group was rebuilt on test.
- test: `js/webflow.93e74ae2.fe91b37932ad1ed3.js`, integrity sha384-4LIFRO29AHNmAmXxiahGx0FOe7VNKvZgc6qj/eTfbTvw6bNamaSLB9vHFxNL9Ipg
- www: `js/webflow.93e74ae2.5d836a1e9dd39700.js`, integrity sha384-q18n7V7yMqlrzUwme2LL18zkQqwI7TrZ33GlpsWNbEjFyCkmhpb1CGK1aHgrKUF0
- If I mask that one script tag, home (without the added block) and /stories match www byte for byte. The other bundles are the same on both hosts: 75bd4d11 (9 pages), a4729d18 (the story page) and schunk a411e893.
- Past copies in reports/evidence show the old hash 5d836a1e9dd39700 held through the 27 Nov test-only publishes at 10:05 and 16:41 and the 28 Nov 09:16 publish. It did change on the 25 Nov and 27 Nov www publishes, and 75bd4d11 stayed the same both times. So this hash does move on some publishes, but a test-only publish has never moved it before.
- I did not compare what is inside the two JS files, because the rules allow HTML GETs only. The cause could be Webflow rebuilding the bundle on its own, or an interaction change in the Designer on home or /stories that went out with this publish. Either way, the next www publish will carry the new bundle.
- Next step, if you approve: one guarded GET of each .js file and a diff, or a look at the Designer interactions panel for home and /stories.

Checks that passed:
- Home on test has the appended text (head.after.html minus head.before.html, 3,266 characters) exactly once. It sits in the head, right after the old block. On www it is absent. Each of the three ids (tll-home-older-v1, tll-home-older-js-v1, tll-home-ux-1130-v1) appears once on test and zero times on www.
- Test home without the added block (bundle masked) matches the 28 Nov test home saved in reports/evidence/release-16.71.0-live/.
- Core pin 2597422466de9dc1ff7f8bcb0c738c2f2f84f933 (tll-site-layers-v16.js) is on all 13 test pages and all 13 www pages.
- Home footer code is unchanged. The section from the bundle script to `</body>` (53,064 characters) is the same on test, on www and in the 28 Nov copy.
- Last Published on test is 30 Nov 11:46:16 UTC. On www it is 28 Nov 09:16:21 UTC.

MB used: 1.76 MB in 26 plain GETs, all status 200 (0.88 MB per site).

Bandwidth log: wf-get already appended these two lines to handoff/BANDWIDTH-LOG.md, so I did not add them a second time:
- 30 Nov 11:47 UTC, rl173-carry-test: wf-get run df8b32, 13 GETs (0 not 200), 0.88 MB from Webflow (M)
- 30 Nov 11:47 UTC, rl173-carry-www: wf-get run 67ece9, 13 GETs (0 not 200), 0.88 MB from Webflow (M)

Side note: the log already had the rl173-home-byte line (run 49666f) twice before this run.

No Webflow writes, no publishes, no browser runs, nothing committed.

Files are in /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/carry:
- notes.md
- PROGRESS.md
- test/ and www/ (the saved pages)
- tools/cmp.cjs, tools/cmp2.cjs, tools/cmp3.cjs (the compare scripts)

## Render check

VERDICT: PASS. The served test home matches the offline variant on every listed check, at every width I tested.

What I rendered:
- I reused the test home HTML fetched at 11:46 UTC. It contains the new head block once, byte for byte. I made no new GET.
- Outside the head block, the test page differs from the offline variant (the saved www home with head.after.html) in only 3 places: the publish date comment, data-wf-domain=that-layover-life.webflow.io, and a new Webflow chunk hash (js/webflow.93e74ae2.fe91b37932ad1ed3.js; www has 5d836a1e9dd39700).
- That one chunk is not in the asset cache, and I did not fetch it, because the task allows HTML GETs only. So I rendered 3 versions under the harness:
  - test (verbatim; the missing chunk is blocked)
  - swap (the verbatim page with only that one script tag replaced by the www tag)
  - offline (the build variant)
- Harness runs at 390 and 1440. Fix checks at 320, 390, 768 and 1440, using real Tab presses for the focus test.

Results on the test page. All three versions give the same numbers at all four widths:
- **Card bylines:** 14px (56 of 56).
- **Postcard place names:** 16px (5 of 5).
- **People names:** 16px (4 of 4).
- **Listed labels:** 13px, 151 of 151 across the 21 selector groups. The left-alone items stay at 12px (69) or 16px (3).
- **Search field and letter email field:** 48px tall at 320, 390 and 768 (min-height 48px). At 1440 they are 72.8 and 69.7px.
- **"Get the letter and hear when they open" link:**
  - Padding is 13px top and bottom.
  - It got focus on Tab press 37 at 320, 390 and 768, and press 41 at 1440. Focus-visible was true, padding then 0px top and bottom, ring 2px solid with a 2px offset, link in view.
- **Chapter 06:** its "Send a photo" link is hidden (display none). The Lounge's "Send a photo" is still shown.
- **Closing band:** shows "Build your map →"; "Read the stories" is hidden.
- **Email label:** its for attribute is h3-news-email, label.control is the email field, and the field's accessible label is "Email address".
- **Overflow:** none at 320, 390, 768 or 1440 (scrollWidth equals the viewport).
- **Page errors:** 0 at every width.
- **Library:** still slides sideways.
  - 390: card x moves 20 to -304.
  - 320: 20 to -250.
  - 768: 38 to -581.
  - 1440: pinned, 28 to -521 to -1015.
- **Sections:** 13, all shown, in the same order as offline. There are 13 headings, and their text and order match measurements.json.
- **Harness totals:** text under 14px is 127 at 390 and 135 at 1440. Targets under 44px are 3 and 30. 0 contrast fails, 0 form boxes shown.

Against the build (reports/evidence/home-ux-2026-11-30/measurements.json and check.md):
- All 31 size groups are identical at 390 and 1440.
- Page height is 14539 at 390 and 13791 at 1440, same as the build. Chapter positions are identical.
- Search y is 4624 at 390, as in the build.
- The library numbers are the same.
- Two notes from check.md are fixed on the test page:
  - Note 2: the focus padding is 0, so the ring keeps the old box.
  - Note 4: the fields are 48px at 768, where the check found 39 and 37px.

Differences from the offline variant:
1. **Webflow badge (test site only).** With the real chunk, the webflow.io domain adds the "Made in Webflow" badge, fixed at the bottom right.
   - It adds 1 target under 44px (38px tall at 390).
   - Its 2 SVG images are not cached, so they show as placeholders in my render.
   - This is expected on the subdomain and will not happen on www.
2. **Pixel compare, swap vs offline.** The only other differences are the rotating closing word ("visa run" vs "marathon" at 390) and 51 subpixel pixels at the 1440 people row. Nothing else changed.
3. **Render artifact from the blocked chunk, not the served page.** In the verbatim render, chapter 02 onward sits 16px higher and the page is 34px shorter at 320 and 390, and the random closing word differs. The swap render matches offline exactly, so this comes from the uncached chunk. I did not verify the new chunk's content. A real browser loads it from the CDN.

Bandwidth: 0 MB from Webflow (15 browser page loads, asset cache and saved pages only). I appended that line to /home/user/thatlayoverlife/handoff/BANDWIDTH-LOG.md. Nothing is committed. No Webflow write or publish, no non-GET sent (all aborted).

Files (scratchpad /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/render):
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/render/PROGRESS.md
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/render/checks.json (all fix checks, 3 versions by 4 widths)
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/render/checks.cjs
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/render/h/ (harness JSON and PNGs for test, test-chunkswap, offline)
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/render/v/ (the 3 HTML versions)
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/render/diff-390-close.png and /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/render/diff-1440.png (the only pixel differences)

## Skeptic

VERDICT: CONFIRMED PASS for the homepage head change on the test site. I could not refute it. One item stays open, and neither checker closed it either: the new interactions bundle on home and /stories (carry finding F1). Nobody has looked inside it.

Method: read only. I worked from the checkers' saved files and the 28 Nov evidence copies in reports/evidence/release-16.71.0-live/. I made 0 GETs, ran no browser and called no Webflow tool. I added no bandwidth line because 0 MB was used. Nothing is committed.

Claims checked:

1. **www did not change. Confirmed, and with a stricter test than the carry check.** All 13 saved www pages are byte equal to the 28 Nov www copies. I masked only the "Last Published" comment, with no host mask. www still reads Last Published 28 Nov 09:16:21 UTC. All three new ids appear 0 times on www.

2. **No non-home difference was hidden by masking. Confirmed.** I compared each test page with its own 28 Nov test copy (same host, so no host mask was needed, "Last Published" masked only):
   - 11 of the 13 are byte equal.
   - /stories differs in exactly one tag, the 93e74ae2 bundle script (5d836a1e9dd39700 to fe91b37932ad1ed3, new integrity hash).
   - Nothing else differs on any page.

3. **The head block on test is exactly head.after.html. Confirmed.**
   - head.after.html (without its final newline) appears exactly once in the test home, inside head, before `</head>`. head.before.html is its exact prefix, and the added text is 3,266 characters.
   - The evidence copies page-head/before.html and after.html are byte equal to the src files.
   - Test home with the added text removed and the old bundle tag put back is byte equal to the 28 Nov test home. So the only changes on home are the block and the bundle tag.
   - The three saved copies of the test home (rl173/test, carry/test, render/v/test.html) are identical.

4. **The fixes are active on the served page. Confirmed for the head code.**
   - render/v/test-chunkswap.html equals the served page with only the bundle tag swapped. render/v/offline.html equals the www home with head.before swapped for head.after.
   - In checks.json, every fix value is the same for test, swap and offline at 320, 390, 768 and 1440. That covers bylines 14px, postcards and names 16px, labels 13px, fields 48px up to 900px, focus padding 0 with a ring, chapter 06 "Send a photo" hidden, "Read the stories" hidden, label for set to h3-news-email with the name "Email address", no overflow and 0 page errors.
   - Page heights at swap match measurements.json: 14539 at 390 and 13791 at 1440.
   - The served HTML has the targets the CSS needs: label for="", #h3-news-email, #Search-the-library, and one /share-photos link in chapter 06.

5. **Nothing changes the look beyond the approved list. Confirmed for the head code.**
   - The added CSS sets only font-size (14, 16 or 13px on the listed selectors), min-height 48px (up to 900px), padding-block (13px, and 0 on focus) and display:none on the two duplicate links.
   - It sets no color, font family, layout or section rule.
   - The script only sets label.htmlFor.

6. **The pixel differences are minor. Confirmed.** diff-1440.png is subpixel noise in the people row. The rotating closing word accounts for the 390 difference.

Open item (not a refutation): F1, the rebuilt 93e74ae2 bundle.
- Its content is unknown. The served page was never rendered with it. The only render under it had the chunk blocked, and there chapters 5 to 12 sit 16px higher and the page is 34px shorter at 320 and 390. So "the served page looks like the build" is proven only with the old bundle swapped in.
- Context from the evidence history weakens the "test-only publishes never move it" point:
  - This hash also moved on the 25 Nov www publish, which changed only a site script and no page in that group.
  - Page code writes on pages in the other bundle group (/submit and /edit-profile on 27 Nov 10:05, /my-pets on 27 Nov 13:44) never moved that group's bundle.
  - The rl173 pre-check found the site last updated 28 Nov 09:16:37 with nothing staged, so there is no sign of an unlogged Designer edit since 28 Nov.
  - A Webflow-side rebuild is the likelier cause, but it is not proven.
- Limits: only the 13 listed pages were checked. Other pages in the home and /stories group, if any, were not. The apex is not reachable from here.

Summary for the owner: The homepage fixes went to the test site exactly as approved, and nothing else in the page code changed. The new code on the test homepage matches the approved file character for character. Every fix works there at phone, tablet and desktop widths. The code changes no colors, fonts or layout. The 12 other checked pages on the test site are unchanged since 28 Nov except for one script link on /stories. www.thatlayover.life has not changed at all since 28 Nov. One thing is still unexplained: Webflow rebuilt the small animation script that the homepage and /stories share. It has done this on its own before, and nothing points to an edit, but nobody has looked inside the new file yet. If you want certainty before going live, the next step is one check of that file, or a quick look at those two pages on the test site in your browser.

Files:
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/refute/PROGRESS.md
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/refute/tools/r1.cjs (www and test against the 28 Nov copies, head block placement)
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/refute/tools/r2.cjs (home minus block equals 28 Nov, bundle hashes per page)
- /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/nov30/rl173/refute/tools/r3.cjs (render variants, target elements)

## F1 closed (30 Nov 12:01 UTC, one guarded GET, 0.07 MB)
The rebuilt bundle js/webflow.93e74ae2.fe91b37932ad1ed3.js was fetched once and compared with the cached old one (5d836a1e9dd39700). It holds no site interaction data (no ix2 events; the one element id is the same in both). The 179 token changes are all in Webflow's own runtime: a new data-wf-ix-controlled attribute for Lottie animations and the renamed variables around it. So this is a Webflow platform update that came with the publish, not an edit to the site. The same bundle changed on the 25 Nov www publish for the same kind of reason. The next www publish will carry it either way.
