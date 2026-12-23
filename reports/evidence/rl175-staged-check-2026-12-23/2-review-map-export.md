VERDICT: FIX FIRST

The script is safe for member data and cannot break the rest of /account, but it has visible defects in its main flow. None need a redesign.

Line numbers are for tll-map-export-v1.js (same numbering as the .src.js, only line 28 differs).

## Checks that passed

- **jsDelivr file equals the commit.** Byte for byte identical to `git show origin/claude/map-export-2026-12-18:src/map-export/tll-map-export-v1.js` (41,757 bytes). Its sha384 is `ZMNCyf8pIm6pK1NvyKOVZqv24GSPxydPuScQems5enDPX0oThbqrhWctJCu6n1mB`, which matches the registered SRI.
- **Build reproduces.** Rebuilding with build.py and pycountry 26.2.16 gives the same bytes. The 250-code table matches the count rules table with no gaps.
- **Staged tag is correct.** On the test site /account it appears once, as the last script in the body, with `integrity` and `crossorigin="anonymous"`.
- **It is a page script.** It is on /account only: absent from the 39 other test-site pages another dec23 agent fetched today (carry/test, review-ab/test). The only other script difference from the 1 Dec www /account is the Webflow schunk hash.
- **No writes.** No `updateMember`, no `updateMemberJSON`, no `localStorage.setItem`, no cookies. The browser harness recorded zero storage writes and zero non-GET requests.
- **Nothing leaves the browser on its own.** The only network calls are GETs to jsDelivr npm for the three libraries and the atlas (lines 284 to 289), and a Google Fonts stylesheet in the print frame (line 330). Both hosts are already used by the page. `navigator.share` (line 461) runs only on the member's tap and sends the PNG plus one fixed sentence with the site URL.
- **What it reads.** `tllStates`, `tllLog` and `tllParks`, from `tllAcctLists.json()` or else localStorage (lines 68 to 73). It never touches Memberstack directly.
- **No dates, no trip order.** Timestamps in the log are ignored and every list is sorted by name. Traveler names, pet names, emails and ids are never output.
- **Granularity.** The image is country level only. Text and CSV add park names and the city and airport names exactly as the member typed them (free text, up to 80 characters).
- **Cannot break /account.** One IIFE with a guard (line 14); the only document listener is `DOMContentLoaded`; no errors at load or in any scenario run. Globals: `__tllMapExport` and `TLLMapExport` at load, `d3` and `topojson` once the panel opens. Nothing else on the page uses those names.
- **Counts.** With TLLMapCounts present, countries, layovers and continents come straight from `countRecord`, the same function the on-page map uses.
- **Copy.** No em dash, no exclamation mark, no hashtag, no banned word, and US spelling in every visible string. The only nit is an en dash in the park name "Wrangell–St. Elias" (line 49).
- **Panel basics.** Native modal dialog, focus moves to Close, Tab stays inside, Escape and backdrop close it and return focus to the button. Fields are labeled, tabs take arrow keys, status lines are announced.

## Findings, most severe first

1. **Export is stale after an edit on the same page (lines 70 to 71).**
   - The script prefers `tllAcctLists.json()`, which the page loads once. The inline map editor on /account saves to localStorage and Memberstack but nothing refreshes that object.
   - Scenario: a member with a saved map taps Italy on the /account map, the map turns pink, they tap SAVE AND SHARE, and the image and lists still show the old count.
   - Confirmed in the logic test (export 2 countries, map 3). Not run against real Memberstack, since I did not sign in.
   - Fix: take the latest record from the map's `tll:states` event, or from `#tll-map-layers.tllmState()`.

2. **Story card, the default, overlaps for common numbers (lines 239 to 245 and 273 to 277).**
   - The stat line wraps at 48 characters, the map height stays fixed, and the legend lands on the wordmark.
   - Scenario: "3 LIVED · 42 STAYED · 12 LAYOVERS · 6 CONTINENTS" measures 922 px against a 920 px limit. Any member with at least one lived country and two-digit stayed and layover counts gets LIVED / STAYED / LAYOVER ONLY printed through "that LAYOVER LIFE."
   - Rendered and seen. Feed and Wide are fine.
   - Fix: shrink the line with the unused `fitFont` (line 162), or move the map and legend down with the wrap.

3. **Another member's logbook can appear in a signed-in member's export (line 71).**
   - The fallback to localStorage is per key and applies even when signed in. The logbook on /the-map writes browser copies of `tllLog` and `tllParks`, and nothing in the repo clears them on sign-out or member change. The on-page map ignores those copies for signed-in members.
   - Scenario: on a shared browser, member A used the logbook; member B, who never did, signs in and opens Save and share. B's Lists tab, CSV and PDF show A's cities, airports and parks.
   - Confirmed in the logic test. It is city level with no name, but it is someone else's data.
   - Fix: no localStorage fallback when a member is signed in.

4. **The Lists tab is not the "Your lists" section on the same page.**
   - The export reads `tllLog` and `tllParks` (the /the-map logbook). "Your lists" and "Log a place" on /account use `tllLists`.
   - Scenario: a member adds airports and cities under "Log a place", opens Save and share, and those entries are missing.
   - This may be intended, but it needs an owner decision or a line of copy.

5. **Map shapes differ from the on-page map (lines 166 to 179 and 290 to 292).**
   - The page splits French Guiana, Guadeloupe, Martinique, Réunion, Mayotte, Svalbard, Bouvet, Caribbean Netherlands, Christmas and Cocos out of their parent shapes; the export does not.
   - Scenario: logging France paints French Guiana in South America, and logging Norway paints Svalbard. Logging French Guiana alone gives a dot on an unfilled shape. Both rendered and seen.
   - Smaller shape issues: small layover-only countries such as Qatar get a solid "stayed" dot (line 183), Australia gets a stray dot from a duplicate atlas id, and Somaliland and Northern Cyprus are not drawn.

6. **"Print or save PDF" on iPhone is untested and risky (lines 340 to 344).**
   - It prints a hidden zero-size iframe about 0.3 to 2.8 seconds after the tap. From memory, not checked today, iOS Safari has a history of printing the parent page instead of the iframe, and Safari may prompt for a print that is not tied to a tap.
   - Scenario: the member gets a PDF of the whole /account page instead of the travel record.
   - Headless Chrome called print on the iframe with the right content. This needs one real iPhone test before publish.

7. **The three libraries and the atlas load without SRI (lines 16 to 22, 284, 289).**
   - Versions are pinned exactly, and the script tags already set `crossOrigin`, so adding `integrity` is a small change.
   - Scenario: a tampered jsDelivr file would run on /account with the member session. The page already trusts jsDelivr this way elsewhere, so the added risk is small.
   - Hashes from today's files:
     - d3-array 3.2.4: `sha384-VpKMdU+TlpggHFip46tJ/xkFUs8NFBwLqUMo3+3uiu411lU6eUQYsHVU+JFpA5ja`
     - d3-geo 3.1.1: `sha384-VNiKRUXp0MmglFfqDwkfuk+Y78C3WTJShdKSaFwOacLR3UmamxHIJLBTD3BadIXD`
     - topojson-client 3.1.0: `sha384-Ukv1p/xTma6P4/2bY5KzWBw+ydSpXmhCMtyciIQVDJ1RmOxtCYNMF1uXT9T63H67`
     - countries-50m.json 2.0.2: `sha384-Aw4s9pX1PTPntIYkZ/qV9IYiF5Gv8eTl6Dd/TT56zfO1Wwd+owFwYUuuXNUMrWkc`
   - Line 17 also lets any earlier script swap the library URLs through `__tllMapExportLibs`.

8. **Copy bug: "1 countries".**
   - The print header reads "1 countries. The record." (line 338) and the preview alt text reads "1 countries" (line 452). The card itself is correct (line 226).

9. **Numbers that can differ from the page.**
   - Antarctica: the export recounts Lived and Stayed without it (lines 206 to 208); the map's depth rows include it. A member with Antarctica sees "42 STAYED" on the image and "Stayed 43" on the map.
   - Fallback counter (lines 75 to 89): used only if the map bundle has not loaded. It double counts Kosovo saved under two keys, accepts old-format records, shows no continents, and files every country under "Other".
   - Kosovo continent: the export counts it as Europe, like the map; the /account `tllCounts` function gives it none. That is an existing page gap, not this script's.

10. **Tap targets under 44 px and text under the 12 px floor.**
    - Measured heights: opener button 36 (line 348), Close 40 by 40 (line 354), Card and Colors options 40 (line 360), checkbox rows 32 (line 363). Tabs and action buttons are 44.
    - Seven 11 px labels: the eyebrow, the legends and the size sublabels (lines 353, 358, 362). The page's 12 px safety net runs before the panel exists, so they stay 11 px.

11. **Empty, offline and failed states are quiet.**
    - Empty map: the message shows, but a "0 countries" card still renders and can be downloaded or shared (line 469).
    - Offline or jsDelivr down: the message shows and Lists still works, but Download PNG and Print stay enabled and do nothing, with no message (lines 419 and 421). Retry works only by closing and reopening.
    - "Saved file." shows even if the browser blocked the download.

12. **Signed out.**
    - No crash and no Memberstack call. The export reads only browser copies, so it can show a leftover local map or "empty" while the on-page map shows the owner's showcase.

13. **Small items.**
    - CSV does not neutralize cells that start with `=` (line 136); this is the member's own typed text.
    - The file name carries today's UTC date (line 304).
    - Lived and Stayed colors are close (#D63859 and #F0507A).
    - "Nothing logged yet." can never show (line 434).
    - Browsers older than Safari 15.4 get a non-modal fallback (line 471).
    - /account now has two share tools: this one and the older tll-share-v1 panel.

## Not verified

- No real iPhone or Safari run: print, share sheet and download are judged from code only.
- No signed-in run on the real page.
- The harness used the published bytes with a stubbed page, the real TLLMapCounts block and the real libraries.

## Summary for the owner

The Save and share button on /account only reads a member's own map, sends nothing anywhere, writes nothing, and cannot break the rest of the page, and the published file matches the approved code exactly. It should not go to www yet: it shows old numbers right after a member edits the map on that page, the default Story image prints the legend on top of the logo for many members, and on a shared computer it can list another member's cities and airports. Those three, plus "1 countries" and French Guiana and Svalbard lighting up with France and Norway, should be fixed first, and the PDF button needs one test on a real iPhone.

## Bandwidth and files

One Webflow GET, 0.07 MB, logged by wf-get as `dec23-mapexport-account-test`. Everything else came from git, jsDelivr and Google Fonts. The repo is untouched apart from that log line.

Files are in /tmp/claude-0/s/447280863318/scratchpad/dec23/mapexport-review:
- PROGRESS.md
- t/logic-test.cjs
- t/leftover.cjs
- t/harness.cjs
- t/wrap.cjs
- t/out/results.json
- t/out/wrap.json
- t/out/wrapA-story-map-dark.png (finding 2)
- t/out/guiana-feed-map-dark.png (finding 5)
- t/out/panel-desktop.png
- t/out/panel-mobile.png