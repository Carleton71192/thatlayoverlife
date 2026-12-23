REFUTE CHECK, 23 Dec 2026 (read only)

VERDICTS ON THE FOUR REPORTS
1. CARRY: CONFIRMED, with four things it missed (below). Its list of what differs is complete.
2. MAP EXPORT REVIEW: CONFIRMED (FIX FIRST stands).
3. HOTSPOTS AND HOME COPY REVIEW: CONFIRMED (both verdicts stand).
4. BROWSER CHECK: expat PASS CONFIRMED by the numbers. Its home result is PARTLY REFUTED: the home page it loaded shows a visible copy defect it did not report.

EVIDENCE

Carry, redone independently
- My own diff of all 159 page pairs (split on tags, plain diff, only the host name mapped): 84 distinct change groups, 0 identical pages. They match carry's table line for line: 3 site-wide (publish stamp, stylesheet hash, schunk hash), the 93e74ae2 hash on 5 paths, the ledger script on 58 story pages, and every copy region carry lists. Nothing extra.
- Forward swap on 10 pages (www page + before-to-after expat blocks + the hash names, compared with test): /edit-profile, /account, /for-expats, home, /the-map, /stories, one story, one country page, /login, /submit. The only leftovers are exactly the items carry lists, plus the integrity values of the renamed files.
- Stylesheet: 8 declarations differ (1 lightbox list-style, 7 calc spacing). 93e74ae2: two entries removed. Schunk: same URL list; the Webflow Editor loader moved from jQuery ajax to fetch. Library only, as carry says.
- SRI of both jsDelivr scripts recomputed from git: match. Branch tips match the pins.
- Webflow API cross-check (4 read calls, no writes):
  - get_site: lastUpdated 08:18:54 UTC, 11 seconds after the 08:18:43 test publish, so nothing has been staged since. The test site equals what a www publish would send right now.
  - list_pages (96 pages): 14 pages changed since the 1 Dec www publish: the 12 copy pages (18 Dec 09:51:36 to 09:58:05), /edit-profile (3 Dec), /account (1 Dec). No draft page changed since 10 Nov.
  - Registered scripts created since 27 Nov: exactly five (tllregionchipsv1 and tllledgerhideemptyv1 on 10 Dec 02:21 UTC, tllhotspotsv1 15 Dec, tllhomecopyv2 and tllmapexportv1 18 Dec). Site-wide scripts unchanged (15, last change 27 Nov).

What carry missed
A. HOME HERO, VISIBLE DEFECT. The new hero line ends "Joining is free." The site layer (tll-site-layers-v16.js, run() in the cover block) appends "Free to join." to any promise line that does not end with those words. Rendered text on the test home: "... we say so before the first paragraph. Joining is free. Free to join." It is on the first screen. Seen in the browser checker's own saved DOM (browser/out/dom_.html) and in my render (screenshot below). The line also goes from 3 lines to 4 at 390, 1280 and 1440; the buttons do not move. Fix: end the line with "Free to join." in the Designer.
B. Both "10 Dec site review" scripts repeat things the site already does.
  - tllregionchipsv1: the site layer has added Asia, Middle East and Oceania chips on /stories since 29 Oct (tll-stories-places-v1). Offline render with and without the script: same 8 chips in the same order, same filtering (Asia 11, Middle East 2, Oceania 1, Europe 14, all 58), 0 errors, at 1280 and 390.
  - tllledgerhideemptyv1: the story template already hides empty What it cost, Sources, Disclosure and Edited by rows (20 Oct CSS), and the layer hides Last updated without a real date. The only new effect is that an empty TRIP row hides instead of saying "Contributor to add". That is 2 of 57 stories. Rendered with and without on two stories: only that row changes.
C. Old copy left behind by the 18 Dec edit: /contact JSON-LD description still says "Three doors. Press, partnerships, or general. Pick the one that fits..."; /for-brands og and twitter descriptions still say "Priced per brief. Labeled every time."; /support still prints "Response times: 48 hours, every door." at run time (an existing script writes it).
D. Carry's house-rule note is right ("partnerships" three times in the new /contact meta text, "membership" in one edited /contact line). I found no other banned word, em dash, exclamation mark or hashtag in the new text. "Five rules" on /support matches the guidelines page.

Other 11 edited pages, rendered offline (test HTML, site layers running, signed out, 1280): every new line shows as written, no old line comes back, 0 page errors. Only home is wrong (A).

www today against the 1 Dec copy (13 pages in reports/evidence/release-home-ux-2026-12-01-live/)
- 12 of 13 are byte for byte identical.
- /stories differs by one thing: one new CMS story card (the Doha layover story, dated 16 Dec). Nothing else. That is content, not a publish.

Map export review, spot-checked
- CDN copy equals git; SRI matches.
- Line 71 confirmed: each key falls back to localStorage even when signed in. /the-map writes tllLog and tllParks to localStorage with no owner mark and no removal (tllStates has an owner guard, the other two do not). So finding 3 (another member's cities and parks on a shared browser) is real.
- Lines 338 and 452 confirmed ("1 countries"). No setItem, no updateMember, one fetch (the atlas). Findings 1 and 3 I confirmed in code only, not in a run.

Hotspots and home copy review, spot-checked
- id="tll-map-canvas" appears 0 times in the served test and www /the-map. The script waits for it, so the layer cannot appear.
- Titles recounted against www /stories: 31 slugs, 28 exact, the same 3 shortened.
- Its "no clash" finding holds for the three swapped lines. Defect A is a different line on the same page and outside that script.

Browser check, numbers read (check1-390.json, check1-1440.json, check1b.json)
- Make it Public: top 150, bottom 217 or 218, bars end 56 (390) and 126 (1440), focused, 25 of 25 points clear, same at 0.3, 1, 2.5 and 5 s, 0 writes.
- Go to home base: input 168 to 216, wrapper 150 to 216, focused, 25 of 25.
- #ep-expat direct: row top 148 to 150, bottom 317 to 348 (390) and 244 to 246 (1440), switch focused.
- check1b: 26 of 26 pass. No entry below the bars or off screen. All with a stub member, offline.

OWNER SUMMARY

(a) What a www publish would carry today (it is all or nothing)
1. Expat opt-in blocks on /edit-profile, /for-expats and /account (approved).
2. Hotspots script on /the-map.
3. Home copy script (three lines swapped at run time).
4. Map export script on /account (the Save and share button).
5. A script on every story page that hides an empty row in the facts box.
6. A script on /stories that adds three place chips.
7. Copy edits on 12 pages, 66 places, made 18 Dec 09:51 to 09:58 UTC (home, /stories, /about, /contact, /support, /faq, /for-press, /for-brands, /for-expats, /editorial-charter, /community-guidelines, /the-paw-passport), including one image "sizes" change on the home hero.
8. Webflow's own rebuilt stylesheet and two runtime files.
9. The Doha story added to the www sitemap (the story is already live).
Nothing else. Nothing has been staged since the 08:18 test publish.

(b) Status
Checked and safe
- 1 Expat blocks: pass.
- 8 Webflow rebuilds: library only.
- 9 Sitemap line.
- 5 Story facts script: harmless; only hides an empty Trip row on 2 stories.
- 6 Place chips script: harmless and changes nothing a reader sees; the site already does this. Could be removed.
Need a fix first
- 7 Home hero reads "Joining is free. Free to join." End the line with "Free to join."
- 7 Leftovers: /contact JSON-LD, /for-brands og and twitter text, /support "48 hours, every door".
- 4 Map export: old numbers after an edit on the same page; Story image prints the legend over the logo; another member's cities on a shared browser; "1 countries"; French Guiana and Svalbard light up with France and Norway; one real iPhone test of the PDF button.
- 2 Hotspots: never shows; three story titles cut short. Rebuild for the new map or take the tag off.
Need her decision
- 7 The whole 12-page copy edit. There is no record she approved it. Meaning changes: /stories drops "a human reads every story, usually within 48 hours"; charter says "usually within two days"; /contact drops "Disclosure first, always"; /support rewords "no hidden sponsored content"; "hosted or gifted" becomes "hosted" on /faq and /for-press; /about switches to "I". "partnerships" and "membership" contain s-h-i-p.
- 3 The three home lines (same approval gap).
- 2 Hotspot wording. 4 Whether the export's Lists tab should match "Your lists".
- Whether to publish expat alone: that needs items 2 to 7 taken off or reverted first, because one publish sends everything.

(c) Nobody could verify
- Anything signed in on the real site, real Memberstack or the Worker. All browser runs were offline with a stub member.
- iPhone Safari: print, share sheet, download.
- The 11 edited pages on a phone width (I rendered them at 1280 only); new headlines may wrap differently.
- 143 country pages and 5 contributor pages were not fetched (same templates as the ones compared).
- Site settings (redirects, forms), Memberstack settings, CMS fields no page prints.
- Whether an older registered script was newly put on a page nobody fetched (the API shows only the five new ones; page lastUpdated does not move when a script is applied).
- Webflow forms were not submitted with the rebuilt runtime.
- Whether each listed story really lies inside its hotspot.

METHOD AND BANDWIDTH
- Webflow hosts: 1 GET through wf-get, 0.00 MB (label dec23-refute-ledgersync, one small script; it turned out unrelated to the story facts box). No other new GETs.
- Browser: 29 offline page loads under the lock, 0 bytes from Webflow hosts, 0 non-GET, signed out stub. Harness is a copy of the browser checker's lib.cjs and caches.
- Webflow API: 4 read actions (get_site, list_pages, get_registered_scripts, get_site_scripts). No write, no publish.
- Repo untouched except the one wf-get log line. No commit.

FILES
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/PROGRESS.md
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/mydiff.cjs
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/mydiff.out
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/clusters.json
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/perpage.json
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/swap5.cjs
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/pages-api.json
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/h/render.cjs
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/h/render2.cjs
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/h/render3.cjs
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/h/out/render.json
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/h/out/render2.json
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/h/out/render3.json
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/h/out/hero-new-390.png (the doubled line on the home hero)
- /tmp/claude-0/s/447280863318/scratchpad/dec23/refute/h/out/hero-new-1280.png
- /tmp/claude-0/s/447280863318/scratchpad/dec23/browser/out/dom_.html (the browser checker's own saved home DOM with the doubled line)