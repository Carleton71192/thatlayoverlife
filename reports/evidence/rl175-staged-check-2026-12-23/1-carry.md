VERDICT: UNEXPECTED DIFFERENCES FOUND

A www publish today would carry more than the expat blocks and the three listed scripts:
1. Two page scripts nobody listed: `tllledgerhideemptyv1` 1.0.0 on every story page and `tllregionchipsv1` 1.0.0 on /stories.
2. Copy edits on 12 static pages (66 regions). They are not in the lock file or any branch.
3. Webflow's own rebuilds of the shared stylesheet and two runtime bundles. These are library changes only.

Everything was read only: plain GETs through wf-get, no browser, no writes, no sign-in. The repo is untouched except the BANDWIDTH-LOG lines wf-get wrote itself.

## Pages compared
- 159 paths on each host; none is byte-identical after normalizing, because the stylesheet and schunk hashes changed on every page.
- 144 came from the brief: 136 in the www sitemap plus 8 added (/the-map, /for-expats, /travelers and /for-press were already in it).
- 15 more I added: 9 internal link targets missing from the list (/awards, /corrections, /forgot-password, /newsletter, /spotlight, /travel-wire, two pillar pages, one story), /404, and 5 sample country pages.
- Four paths are redirects, the same on both hosts: /creators and /spotlight go to /travelers, /newsletter to /, /awards to /stories. That leaves 155 distinct pages.

## Table of differing pages
| Pages | Paths | Differences |
|---|---|---|
| /404, /cookies, /corrections, /destinations, /forgot-password, /gallery, /layovers, 2 layover items, /login, /my-pets, 1 pet page, 3 pillar pages, /privacy, /share-photos, /signup, /submit, /terms, /travelers, /travel-wire, 6 contributor pages, 54 country pages, /creators, /spotlight | 84 | Stylesheet hash; webflow.schunk hash. Nothing else. |
| 58 story pages | 58 | Stylesheet hash; schunk hash; UNLISTED script `tllledgerhideemptyv1` |
| /the-map | 1 | Stylesheet hash; schunk hash; `tllhotspotsv1` (listed) |
| /account | 1 | Expat block (account-footer); stylesheet hash; schunk hash; `tllmapexportv1` (listed) |
| /edit-profile | 1 | Expat blocks (dirs embed after2 + footer); stylesheet hash; schunk hash |
| /for-expats | 1 | Expat blocks (head + footer); stylesheet hash; schunk hash; UNEXPLAINED x8 (copy) |
| / (and /newsletter) | 2 | Stylesheet hash; schunk hash; webflow.93e74ae2 hash; `tllhomecopyv2` (listed); UNEXPLAINED x5 |
| /stories (and /awards) | 2 | Stylesheet hash; schunk hash; webflow.93e74ae2 hash; UNLISTED script `tllregionchipsv1`; UNEXPLAINED x4 |
| /contact | 1 | Stylesheet hash; schunk hash; webflow.93e74ae2 hash; UNEXPLAINED x9 |
| /faq | 1 | Stylesheet hash; schunk hash; UNEXPLAINED x8 (incl. FAQ JSON-LD) |
| /for-press, /support | 2 | Stylesheet hash; schunk hash; UNEXPLAINED x9 each |
| /editorial-charter, /for-brands | 2 | Stylesheet hash; schunk hash; UNEXPLAINED x4 each |
| /the-paw-passport | 1 | Stylesheet hash; schunk hash; UNEXPLAINED x3 (meta descriptions) |
| /about | 1 | Stylesheet hash; schunk hash; UNEXPLAINED x2 |
| /community-guidelines | 1 | Stylesheet hash; schunk hash; UNEXPLAINED x1 |

## Expected items
- **Expat blocks:** each after block (after2 for the /edit-profile embed) is in the test page once, byte for byte, and each before block is in www once. After swapping back:
  - /edit-profile equals www except the two hashes.
  - /account equals www except the two hashes and the map export tag.
  - /for-expats still has 8 copy regions that are not part of the expat blocks.
- **`tllhotspotsv1`:** one tag on /the-map, pinned on jsDelivr at b3970d7999c0a89c9d30870cd586c27f53927391, the tip of origin/claude/hotspots-layer-2026-12-15. Its SRI is sha384-dCBD0L6qSvkLI1avTPSOkGZLURSBR6E/SXbmwRsd/mesTOVpOCDDFxCbCGvTttQA and equals the sha384 of the git file.
- **`tllmapexportv1`:** one tag on /account, with the commit and SRI as in the brief. The SRI equals the sha384 of the git file.
- **`tllhomecopyv2`:** on home it is served as a hosted registered script (`tllhomecopyv2-1.0.0.js`), not inline in the page. The code equals the quoted source; it only adds a leading comment: "18 Dec 2026 (Nancy accepted the AI-tell scrub) ...".
- **Quick static look at the two jsDelivr scripts (not a review):** neither has a POST or a Memberstack write call.
  - Hotspots fetches only its own topojson file next to the script.
  - Map export fetches d3 and world-atlas from jsDelivr npm and a Google Fonts stylesheet for the print page, and reads localStorage.

## Unexplained differences, in full

### A. Two unlisted page scripts
Both are on the Webflow CDN and both carry a "10 Dec 2026 site review" comment. Neither is in the lock file or the repo, and I did not test them.
- **`tllledgerhideemptyv1-1.0.0.js`** (all 58 story pages): adds a style tag so an empty story facts row (What it cost, Sources, Last updated, Trip when) hides instead of saying "Contributor to add". It uses `:has()`.
- **`tllregionchipsv1-1.0.0.js`** (/stories only): adds Asia, Middle East and Oceania chips to the place filter by cloning an existing chip.
- Full source of both is in notes.md.

### B. Copy and markup, 66 regions on 12 pages
The test sitemap dates all 12 pages to 18 Dec 09:51 to 09:58 UTC, the same ten minutes in which `tllhomecopyv2` was registered. So this looks like the "AI-tell scrub", but I found no record of the approved text to compare against. Where a meta line is marked "description, og, twitter", all three tags changed to the same test text.

**/about** (2)
- www: Nancy spent years in broadcast news at NBC affiliate KGW in Portland, where she won a Regional Emmy as casting director on the Great Toy Drive.
  test: I spent years in broadcast news at KGW, NBC's Portland affiliate, and won a Regional Emmy as casting director on the Great Toy Drive.
- www: ...We get the facts right first and are funny second, because the joke is only earned by being right. We laugh at ourselves...
  test: ...Facts first, jokes second. A joke about the wrong bus doesn't land. We laugh at ourselves...

**/community-guidelines** (1)
- www: Specifics are the currency here.
  test: Specifics are the point.

**/contact** (9)
- meta description. www: Three doors: press, partnerships or general. Pick the one that fits and a human writes back, usually the same day. Or email hello@thatlayover.life.
  meta og and twitter. www: Three doors. Press, partnerships, or general. One human at hello@thatlayover.life.
  test (all three): Press, partnerships or just saying hi. Nancy reads every email, usually the same day: hello@thatlayover.life.
- Heading. www: "Three doors. Pick" + "one"
  test: "Say" + "hello" (2 regions)
- www: Everything reaches one human, usually the same day. Pick the door that fits.
  test: Nancy reads all of it, usually the same day.
- www: Interviews, quotes, hosted-trip questions. Disclosure first, always. The founder is available...
  test: the same without "Disclosure first, always."
- www: ...Labeled at the top or not at all. We pick the partners our readers would actually buy from.
  test: ...If it's sponsored, the story says so. We only work with brands we'd buy from ourselves.
- www: ...how we keep stories human. 90-second skim before you email.
  test: the same without the last sentence.

**/editorial-charter** (4)
- Heading. www: "Seven rules," + "kept in public"
  test: "Seven rules." + "We break one, you tell us" (2 regions)
- www: Read by a human within 48 hours, then published. Edited lightly.
  test: Nancy reads it, usually within two days. Edited lightly.
- www: Disclosure at the top, never in a footnote.
  test: Paid-for things are labeled up top.

**/faq** (8)
- meta description. www: Questions, answered straight. What TLL is, whether it's free, how to publish and keep your byline, affiliate links, EU dog travel, and press trips.
  meta og and twitter. www: Questions, answered straight. What TLL is, how to get published, EU dog travel, and press trips.
  test (all three): Is it free, do I keep my byline, can my dog come to Europe: answers here.
- JSON-LD: the same two texts change (the description and the hosted-trip answer below); the rest is equal.
- Heading. www: "Questions, answered." + "By a human."
  test: "The questions people" + "actually ask." (2 regions)
- www: Yes, disclosure-first. Every hosted or gifted trip is labeled at the top of the story, never buried in a footnote. Press travelers and tourism boards are welcome through the For Press door.
  test: Yes. The story says it was hosted before the first paragraph. The For Press page has the details.
- www: A human reads the ones written by humans.
  test: Email us. Nancy answers.

**/for-brands** (4)
- www: Priced per brief.
  test: Every job priced on its own.
- www: Labeled every time.
  test: Every hosted story labeled.
- www: ...You get people, not a follower count.
  test: ...You get people whose audience actually flies your route.
- www: ...Stopover campaigns are judged on people who ask how to go, not on impressions. So are we.
  test: ...We count people asking how to get there. Impressions don't book flights.

**/for-expats** (8, outside the expat blocks)
- meta description. www: Living it, not passing through. Eight years somewhere beats eight days everywhere. Bring the local truth from your city, credited and disclosed.
  meta og and twitter. www: Living it, not passing through. Local truth from people with a postcode, credited and disclosed.
  test (all three): Eight years somewhere beats eight days everywhere. Find the expats who live where you're going, or become the one people find.
- www: Each expert anchors their country page.
  test: Each expert's stories go first on their country page.
- www: Your stories anchor its country page.
  test: Your stories go first on that country's page.
- www: Files the local truth
  test: Writes down what visitors get wrong
- www: Bring the local truth.
  test: You know where the good bakery is.
- www: We bring the readers and the backlinks, credited and disclosed.
  test: We'll send you the people who need to know.

**/for-press** (9)
- meta description. www: Credentialed, disclosed, accountable. Press travelers welcome. Every hosted or gifted trip labeled at the top of the story, never buried in a footnote.
  meta og and twitter. www: Credentialed, disclosed, accountable. Disclosure at the top of every story, never buried.
  test (all three): Press travelers and hosted trips are welcome. The disclosure goes above the first paragraph, and the writer keeps the verdict.
- Heading. www: "Disclosure at the top," + "never buried."
  test: "Hosted trips welcome." + "Say so up top." (2 regions)
- www: Hosted or gifted travel is declared before commissioning, not confessed at publication. It is a production step, not a footnote.
  test: Tell us it's hosted when you pitch, not the night before it runs.
- www: The disclosure line sits above the first paragraph of the story. Every time, no exceptions.
  test: The disclosure line goes above the first paragraph. That's the whole rule.
- www: A hosted trip buys access, never the conclusion. If the answer is no, the story says no.
  test: If the hotel was bad, the story says the hotel was bad. Free nights don't change that.
- www: A disclosure standard written so a compliance team can say yes.
  test: The rules are short enough that your compliance team will actually read them.

**/ (home)** (5)
- meta description. www: Travel stories by real travelers about specific places at specific times. Edited and published by an actual human in Copenhagen.
  meta og and twitter. www: Travel stories from real travelers writing about specific places at specific times. Free to join, no card, no paywall.
  test (all three): Travel stories about specific places at specific times, by the people who went. Edited in Copenhagen by Nancy and, loosely, a Samoyed.
- Hero image tag (Curacao photo), `sizes` attribute only. www: "(max-width: 2048px) 100vw, 2048px"
  test: "100vw"
- www: True trip stories from the people who actually went. Every byline a real person, every hosted trip labeled at the top. Free to join.
  test: Travel stories written by the person who was actually there. If someone else paid for the trip, we say so before the first paragraph. Joining is free.

**/stories** (4)
- meta description. www: The TLL library: travelers writing about specific places on specific dates. Named humans, dated trips, edited by a person in Copenhagen. Free to read.
  meta og and twitter. www: The library. Named travelers, dated trips, real places.
  test (all three): Travel stories about real places on real dates, edited in Copenhagen.
- www: A human reads every story before it goes live, usually within 48 hours. Named or anonymous. The library is open. The bus is leaving.
  test: Named or anonymous. The library is open. The bus is leaving.

**/support** (9)
- meta description. www: Six routed help cards. Story corrections, account deletion, takedowns, appeals, press inquiries, and partnerships. One human at hello@thatlayover.life.
  meta og and twitter. www: One human at hello@thatlayover.life. Story corrections, account deletion, takedowns, appeals, press, partnerships.
  test (all three): Fix a story, delete your account, report a problem or ask about press. Everything goes to hello@thatlayover.life and Nancy answers.
- www: SUPPORT · ONE HUMAN READS EVERYTHING
  test: SUPPORT
- Heading. www: "Six doors." + "Pick yours"
  test: "Something wrong?" + "Start here" (2 regions)
- www: ...Founder available for comment on travel-writing-and-AI questions.
  test: ...Nancy is happy to talk travel writing, AI, expat life and traveling with a 35-kilo dog.
- www: ...All paid placements are disclosed inline. No hidden sponsored content, no surprise advertorial. We only partner with brands our readers would buy from.
  test: ...If a brand paid for it, the story says so at the top. We say no to brands we wouldn't buy from.
- www: What we welcome, what we don't allow, how reports work, and what happens if you break the rules. Borrowed from Instagram and Pinterest, written in TLL voice.
  test: Five rules. Be kind, be specific, and don't post other people's photos.

**/the-paw-passport** (3)
- meta description. www: Four paws, zero complaints. Pet-travel logistics that save the trip: EU pet passport paperwork, timing, and verified large-dog-friendly hotels.
  meta og and twitter. www: Pet-travel logistics that save the trip: EU pet passport, paperwork timing, large-dog hotels.
  test (all three): Taking your dog across EU borders: the paperwork, the timing, and hotels that really take a 35-kilo dog.

### Points for the owner in the unlisted copy
- **Meaning changes, not only style:**
  - /stories drops the "human reads every story ... within 48 hours" promise.
  - The charter goes from "within 48 hours" to "usually within two days".
  - /contact drops "Disclosure first, always."
  - /support replaces the "no hidden sponsored content" wording.
- **House rules:** no em dash, exclamation mark, hashtag or banned phrase in the 66 new regions. Two carry-overs were already on www: "partnerships" in the new /contact meta descriptions and "membership" in one /contact line. Both contain s-h-i-p.
- **Internal names:** the script name `tllledgerhideemptyv1` and its `.tll-ledger-*` selectors contain "ledger". These are internal names, not visible copy.

## Stylesheet and bundle changes
- **Shared stylesheet:** www `shared.b74f8cad5.css`, test `shared.07486e7d0.css`. Both have 4,671 rules; none added or removed. Eight declarations differ, with no site style change:
  - `.w-lightbox-backdrop` goes from `list-style: disc` to `list-style: outside` (Webflow's own lightbox rule).
  - Seven `calc()` values lost a double space (six slider `padding-right`, one `margin-left`); the values are the same.
- **webflow.schunk** (all pages): www `a411e893cbf215ac` (57,397 bytes), test `9d513cce4c1dffe6` (69,919 bytes). It has the same ten Webflow modules, one new internal easing helper module (id 1321, about 11 KB), and the file is re-minified. Library only. The 3 Dec test chunk was `76f13fd7af0c5231`, so Webflow has rebuilt it again since.
- **webflow.93e74ae2** (home, /contact, /stories): www `fe91b37932ad1ed3`, test `07484cbe8bf75adb`. Two entries (`fileUpload`, `dl`) were removed from Webflow's beta feature table, nothing else. Library only.
- **Unchanged:** `webflow.75bd4d11`, `webflow.a4729d18`, jQuery, and every other script tag (same pins on both hosts, site layers still 2597422).

## Pages 200 on one host only
None. All 159 paths answer 200 on both hosts.

The test sitemap has 137 URLs and www has 136. The extra one is /stories/sand-dunes-museums-and-zero-stress-the-ultimate-doha-layover. That story is already live on www (200, and linked from www pages); only the www sitemap lacks it. A www publish would add it to the www sitemap.

## Limits
- This compares the plain HTML of published pages only. It cannot see draft pages, site settings (redirects, forms), Memberstack settings, CMS fields that no page prints, or what scripts do at run time.
- Left out: 143 of the 148 country pages linked from /destinations but not in the sitemap (5 sampled; all differ only by the two hashes), and 5 contributor pages not in the sitemap (6 were compared).
- No images, video or fonts were fetched.

## Bandwidth
21.51 MB from Webflow against the 80 MB cap: 13 wf-get runs labeled dec23-carry-*, 337 GETs. HTML was 21.15 MB, the two stylesheets 0.18 MB, and the four bundles plus three small scripts 0.18 MB.

## Files
Everything is in /tmp/claude-0/s/447280863318/scratchpad/dec23/carry.
- /tmp/claude-0/s/447280863318/scratchpad/dec23/carry/notes.md (full notes, including the source of both unlisted scripts and the 66 regions with complete text)
- /tmp/claude-0/s/447280863318/scratchpad/dec23/carry/unexplained.md
- /tmp/claude-0/s/447280863318/scratchpad/dec23/carry/table.md
- /tmp/claude-0/s/447280863318/scratchpad/dec23/carry/classify.json
- /tmp/claude-0/s/447280863318/scratchpad/dec23/carry/cssdiff.txt
- /tmp/claude-0/s/447280863318/scratchpad/dec23/carry/PROGRESS.md
- Scripts in the same folder: fetch.sh, compare.cjs, regions.cjs, regions2.cjs, allregions.cjs, swap.cjs, classify.cjs, cssdiff.cjs, jsdiff.cjs, jsstrings.cjs
- Fetched pages in the subfolders www/, test/, www-extra/, test-extra/ and assets/