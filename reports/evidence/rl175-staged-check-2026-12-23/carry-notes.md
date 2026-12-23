# Carry check, test site vs www, 23 Dec 2026

Test site published 23 Dec 08:18:41 UTC (stamp in the pages). www stamp 1 Dec 09:45:00 UTC. Pages fetched 08:20 to 08:27 UTC with tools/wf-get.cjs, plain GETs only. No browser, no writes, no sign-in.

## Verdict: UNEXPECTED DIFFERENCES FOUND

A www publish today would carry, besides the expat blocks and the three listed scripts:
1. Two page scripts nobody listed: tllledgerhideemptyv1 1.0.0 on every story page, tllregionchipsv1 1.0.0 on /stories.
2. Copy edits on 12 static pages (66 regions): /, /about, /community-guidelines, /contact, /editorial-charter, /faq, /for-brands, /for-expats, /for-press, /stories, /support, /the-paw-passport. Not in the lock file, not in any branch.
3. Webflow's own rebuilds: shared stylesheet hash, runtime chunk webflow.schunk (all pages), page bundle webflow.93e74ae2 (home, /contact, /stories). Library only, see below.

## Method
- Paths: 136 from https://www.thatlayover.life/sitemap.xml + 8 added from the brief (/account, /edit-profile, /submit, /my-pets, /share-photos, /login, /signup, /creators; the other four were already in the sitemap) = 144. Then 15 more found on the way: every internal link on the fetched pages that was not in the list (/awards, /corrections, /forgot-password, /newsletter, /spotlight, /travel-wire, /pillars/cultural-intelligence, /pillars/travel-logistics, one story missing from the www sitemap), /404, and 5 sample country pages with no stories. Total 159 paths on each host.
- Normalize: test host name replaced by www.thatlayover.life in the test copy only; "Last Published" comment masked on both. Byte compare (compare.cjs, classify.cjs).
- Regions: token diff at tag boundaries (regions2.cjs). Expat proof: in the test page each *.after block (after2 for the /edit-profile embed) is replaced by its *.before block, then compared with www again (swap.cjs, classify.cjs).

## Result table (159 paths, 0 byte-identical, 462 differing regions after the expat swap)
| Pages | Paths | Differences |
|---|---|---|
| /404, /cookies, /corrections, /destinations, /forgot-password, /gallery, /layovers, 2 layover items, /login, /my-pets, 1 pet page, 3 pillar pages, /privacy, /share-photos, /signup, /submit, /terms, /travelers, /travel-wire, 6 contributor pages, 54 country pages, plus /creators and /spotlight (both redirect to /travelers on both hosts) | 84 | Stylesheet hash; webflow.schunk hash. Nothing else. |
| 58 story pages (57 in the www sitemap + the Doha "sand dunes" story) | 58 | Stylesheet hash; schunk hash; UNLISTED script tllledgerhideemptyv1 |
| /the-map | 1 | Stylesheet hash; schunk hash; tllhotspotsv1 (listed) |
| /account | 1 | Expat block (account-footer, swap proof OK); stylesheet hash; schunk hash; tllmapexportv1 (listed) |
| /edit-profile | 1 | Expat blocks (dirs embed after2 + footer, 9 regions, swap proof OK: equals www except the two hashes); stylesheet hash; schunk hash |
| /for-expats | 1 | Expat blocks (head + footer, 3 regions, swap proof OK); stylesheet hash; schunk hash; UNEXPLAINED x8 (copy) |
| / (and /newsletter, which redirects to / on both hosts) | 2 | Stylesheet hash; schunk hash; webflow.93e74ae2 hash; tllhomecopyv2 (listed); UNEXPLAINED x5 (3 meta descriptions, hero image sizes attribute, hero lede) |
| /stories (and /awards, which redirects to /stories on both hosts) | 2 | Stylesheet hash; schunk hash; webflow.93e74ae2 hash; UNLISTED script tllregionchipsv1; UNEXPLAINED x4 (copy) |
| /contact | 1 | Stylesheet hash; schunk hash; webflow.93e74ae2 hash; UNEXPLAINED x9 (copy) |
| /faq | 1 | Stylesheet hash; schunk hash; UNEXPLAINED x8 (copy, incl. FAQ JSON-LD) |
| /for-press, /support | 2 | Stylesheet hash; schunk hash; UNEXPLAINED x9 each (copy) |
| /editorial-charter, /for-brands | 2 | Stylesheet hash; schunk hash; UNEXPLAINED x4 each (copy) |
| /the-paw-passport | 1 | Stylesheet hash; schunk hash; UNEXPLAINED x3 (meta descriptions) |
| /about | 1 | Stylesheet hash; schunk hash; UNEXPLAINED x2 (copy) |
| /community-guidelines | 1 | Stylesheet hash; schunk hash; UNEXPLAINED x1 (copy) |

## Expected items, checked
- Expat opt-in (rl174): all five blocks are in the test pages once, byte for byte (trimmed), and the before blocks are in www once. After swapping back, /edit-profile equals www except the two hashes; /account equals www except the two hashes and the map export tag; /for-expats still has 8 copy regions that are NOT part of the expat blocks (listed below).
- tllhotspotsv1 on /the-map: one tag added after the last page script, src https://cdn.jsdelivr.net/gh/Carleton71192/thatlayoverlife@b3970d7999c0a89c9d30870cd586c27f53927391/src/hotspots/tll-hotspots-layer-v1.js, integrity sha384-dCBD0L6qSvkLI1avTPSOkGZLURSBR6E/SXbmwRsd/mesTOVpOCDDFxCbCGvTttQA. b3970d7 is the tip of origin/claude/hotspots-layer-2026-12-15; sha384 of git show b3970d7:src/hotspots/tll-hotspots-layer-v1.js equals the tag (16,492 bytes).
- tllmapexportv1 on /account: src pinned at 2c3f5ca37d5f20c7d692ebe91bee8702a05e76eb, integrity sha384-ZMNCyf8pIm6pK1NvyKOVZqv24GSPxydPuScQems5enDPX0oThbqrhWctJCu6n1mB, both as in the brief; sha384 of the git file equals it (41,757 bytes).
- tllhomecopyv2 on home: served as a hosted registered script (…/tllhomecopyv2-1.0.0.js, 757 bytes), not as inline text in the page. Its code equals the quoted source; only a leading comment and line breaks differ ("18 Dec 2026 (Nancy accepted the AI-tell scrub) …").
- Quick static look at the two jsDelivr scripts (not a review): hotspots fetches only its own hotspots-2016.topojson next to the script; map export fetches d3-array, d3-geo, topojson-client and world-atlas from cdn.jsdelivr.net/npm and a Google Fonts stylesheet for the print page, reads localStorage, uses the share sheet and clipboard. No POST, no Memberstack write call in either.

## Unlisted scripts (full source, both fetched from the Webflow CDN)
tllledgerhideemptyv1-1.0.0.js, on all 58 story pages (story template), tag added after the last page script:
```
/* 10 Dec 2026 site review: an empty story ledger row (What it cost, Sources, Last updated, Trip when) hides instead of saying Contributor to add. */
(function(){var s=document.createElement('style');s.id='tll-ledger-hide-empty-v1';s.textContent='[data-tll-ledger] .tll-ledger-v.w-dyn-bind-empty::after{content:none !important}[data-tll-ledger] .tll-ledger-row:has(.tll-ledger-v.w-dyn-bind-empty){display:none !important}';document.head.appendChild(s);})();
```
tllregionchipsv1-1.0.0.js, on /stories only:
```
/* 10 Dec 2026 site review: adds Asia, Middle East and Oceania chips to the Stories place filter by cloning an existing chip. Values match the Stories Region option names. */
(function(){var all=[].slice.call(document.querySelectorAll('[data-tll-place]'));if(!all.length)return;function find(v){for(var i=0;i<all.length;i++){if(all[i].getAttribute('data-tll-place')===v)return all[i];}return null;}var tpl=find('Antarctica')||all[all.length-1];function add(v,after){if(find(v))return;var c=tpl.cloneNode(true);c.setAttribute('data-tll-place',v);c.classList.remove('tll-filter-chip-on');c.classList.add('tll-shelf-chip');c.setAttribute('aria-pressed','false');var leaf=c;while(leaf.children.length===1)leaf=leaf.children[0];leaf.textContent=v;var ref=find(after)||tpl;ref.parentNode.insertBefore(c,ref.nextSibling);all=[].slice.call(document.querySelectorAll('[data-tll-place]'));}add('Asia','Africa');add('Middle East','Asia');add('Oceania','Americas');})();
```
Neither is in handoff/WEBFLOW-LOCK.md or in any branch (grep over the repo: no hit). Not tested here.

## Webflow rebuilds
- Shared stylesheet: www …/css/that-layover-life.webflow.shared.b74f8cad5.css (700,395 bytes), test …shared.07486e7d0.css (700,388 bytes). 4,671 rules in both, none added or removed. 8 declarations differ: `.w-lightbox-backdrop { list-style: disc }` is now `list-style: outside` (Webflow's own lightbox rule), and 7 `calc()` values lost a double space (5 slider `padding-right` rules, 1 `margin-left`), same value. No site style change. (cssdiff.cjs, cssdiff.txt)
- webflow.schunk: www a411e893cbf215ac (57,397 bytes), test 9d513cce4c1dffe6 (69,919 bytes). Same ten Webflow modules (brand, dropdown, edit, focus, focus-visible, forms, links, navbar, scroll, touch); one new internal module (id 1321, an easing and animation helper, about 11 KB) and the whole file re-minified with other variable names. Webflow library only. (The 3 Dec test chunk was 76f13fd7af0c5231, so Webflow rebuilt it again since.)
- webflow.93e74ae2 (home, /contact, /stories): www fe91b37932ad1ed3, test 07484cbe8bf75adb. Two entries removed from Webflow's beta feature table (`fileUpload`, `dl`), nothing else. Library only.
- Unchanged: webflow.75bd4d11.adb190c349de343d.js, webflow.a4729d18.bd3a50b59d4c318b.js, jQuery, all other script tags (same set, same pins, same order on both hosts).

## Pages 200 on one host only
None. All 159 paths answer 200 on both hosts (/404 serves the Not Found page with 200 when asked by that path). Same redirects on both: /creators, /spotlight to /travelers; /newsletter to /; /awards to /stories.
Sitemaps: the test sitemap lists 137 URLs, www 136. The extra one is /stories/sand-dunes-museums-and-zero-stress-the-ultimate-doha-layover. That story is live on www too (200, linked from www pages); only the www sitemap, built at the 1 Dec publish, lacks it. A www publish adds it to the www sitemap.
Sitemap lastmod (test) dates the unlisted copy edits: 12 static pages carry 18 Dec 09:51 to 09:58 UTC (/the-paw-passport 09:51:36, /for-press 09:54:46, / 09:54:57, /support 09:55:27, /contact 09:55:58, /faq 09:56:08, /for-brands 09:56:49, /editorial-charter 09:57:10, /stories 09:57:30, /about 09:57:41, /community-guidelines 09:57:52, /for-expats 09:58:05). That is the same ten minutes in which tllhomecopyv2 was registered (09:57:54), whose comment says "Nancy accepted the AI-tell scrub". So these edits look like that scrub; I found no record of the approved text to compare them with.

## Things to look at in the unlisted copy
- Meaning changes, not only style: /stories drops "A human reads every story before it goes live, usually within 48 hours."; /editorial-charter rule 3 goes from "Read by a human within 48 hours, then published." to "Nancy reads it, usually within two days."; /contact drops "Disclosure first, always."; /support goes from "All paid placements are disclosed inline. No hidden sponsored content, no surprise advertorial." to "If a brand paid for it, the story says so at the top."
- House rules: no em dash, exclamation mark, hashtag or banned phrase in the 66 new regions. Two carry-overs that were already on www: "partnerships" in the new /contact meta descriptions and "membership" in a /contact line (both contain s-h-i-p).
- /about: the changed sentence now matches the first person of the paragraph around it. /support: "Five rules." matches the /community-guidelines heading.
- Home hero image tag: only `sizes` changed, from "(max-width: 2048px) 100vw, 2048px" to "100vw".
- Script names tllledgerhideemptyv1 and the selector .tll-ledger-* contain "ledger": internal names, not visible copy.

## Limits
- Plain HTML of published pages only. Not visible this way: draft pages, site settings (redirects, forms), Memberstack settings, CMS fields that no page prints, what scripts do at run time.
- Left out: 143 of the 148 country pages that are linked from /destinations but not in the sitemap (5 sampled, all equal except the two hashes), and 5 contributor pages linked from /travelers and one story (6 contributor pages in the sitemap were compared).
- Images, video and fonts were not fetched.

## Bandwidth
13 wf-get runs labeled dec23-carry-*, 337 GETs, 21.51 MB from Webflow (cap for this run 80 MB). HTML 21.15 MB (159 paths plus 4 redirect hops on each host, 326 GETs), the two stylesheets 0.18 MB, four bundles and three small scripts 0.18 MB, two sitemaps under 0.01 MB.

## Files (all in this folder)
PROGRESS.md, notes.md, paths.txt, paths.extra2.txt, status.*.txt, fetch.sh, compare.cjs, regions.cjs, regions2.cjs, allregions.cjs, swap.cjs, classify.cjs (classify.json, table.md, unexplained.txt), cssdiff.cjs (cssdiff.txt), jsdiff.cjs, jsstrings.cjs, unexplained.md, regions-full.txt; pages in www/, test/, www-extra/, test-extra/; normalized copies in norm/; assets in assets/.

## Unlisted copy and markup differences, in full

**/about** (2)
- www: Nancy spent years in broadcast news at NBC affiliate KGW in Portland, where she won a Regional Emmy as casting director on the Great Toy Drive.
  test: I spent years in broadcast news at KGW, NBC's Portland affiliate, and won a Regional Emmy as casting director on the Great Toy Drive.
- www: The rules are short. Every story happened, and it happened to the person whose name is on it. We get the facts right first and are funny second, because the joke is only earned by being right. We laugh at ourselves, at our own decisions and at the occasional inanimate object that had it coming, and never at a place or the people who live there.
  test: The rules are short. Every story happened, and it happened to the person whose name is on it. Facts first, jokes second. A joke about the wrong bus doesn't land. We laugh at ourselves, at our own decisions and at the occasional inanimate object that had it coming, and never at a place or the people who live there.

**/community-guidelines** (1)
- www: Specifics are the currency here. Pen names and anonymous posting are fine. Invented detail gets the whole piece pulled.
  test: Specifics are the point. Pen names and anonymous posting are fine. Invented detail gets the whole piece pulled.

**/contact** (9)
- meta description: www: Three doors: press, partnerships or general. Pick the one that fits and a human writes back, usually the same day. Or email hello@thatlayover.life.
  test: Press, partnerships or just saying hi. Nancy reads every email, usually the same day: hello@thatlayover.life.
- meta og:description: www: Three doors. Press, partnerships, or general. One human at hello@thatlayover.life.
  test: Press, partnerships or just saying hi. Nancy reads every email, usually the same day: hello@thatlayover.life.
- meta twitter:description: www: Three doors. Press, partnerships, or general. One human at hello@thatlayover.life.
  test: Press, partnerships or just saying hi. Nancy reads every email, usually the same day: hello@thatlayover.life.
- www: Three doors. Pick
  test: Say
- www: one
  test: hello
- www: Everything reaches one human, usually the same day. Pick the door that fits.
  test: Nancy reads all of it, usually the same day.
- www: Interviews, quotes, hosted-trip questions. Disclosure first, always. The founder is available on travel writing and AI, expat life, marathon continents and EU pet travel.
  test: Interviews, quotes, hosted-trip questions. The founder is available on travel writing and AI, expat life, marathon continents and EU pet travel.
- www: Sponsored stories, tourism boards, DMCs, hotels, gear. Labeled at the top or not at all. We pick the partners our readers would actually buy from.
  test: Sponsored stories, tourism boards, DMCs, hotels, gear. If it's sponsored, the story says so. We only work with brands we'd buy from ourselves.
- www: The FAQ has the things people actually ask: who can submit, how editorial works, what membership unlocks, how we keep stories human. 90-second skim before you email.
  test: The FAQ has the things people actually ask: who can submit, how editorial works, what membership unlocks, how we keep stories human.

**/editorial-charter** (4)
- www: Seven rules,
  test: Seven rules.
- www: kept in public
  test: We break one, you tell us
- www: Read by a human within 48 hours, then published. Edited lightly.
  test: Nancy reads it, usually within two days. Edited lightly.
- www: Disclosure at the top, never in a footnote.
  test: Paid-for things are labeled up top.

**/faq** (8)
- meta description: www: Questions, answered straight. What TLL is, whether it's free, how to publish and keep your byline, affiliate links, EU dog travel, and press trips.
  test: Is it free, do I keep my byline, can my dog come to Europe: answers here.
- meta og:description: www: Questions, answered straight. What TLL is, how to get published, EU dog travel, and press trips.
  test: Is it free, do I keep my byline, can my dog come to Europe: answers here.
- meta twitter:description: www: Questions, answered straight. What TLL is, how to get published, EU dog travel, and press trips.
  test: Is it free, do I keep my byline, can my dog come to Europe: answers here.
- JSON-LD (2 lines changed, rest equal): www: "description": "Questions, answered straight. What TLL is, whether it's free, how to publish and keep your byline, affiliate links, EU dog travel, and press trips.", / "text": "Yes, disclosure-first. Every hosted or gifted trip is labeled at the top of the story, never buried in a footnote. Press travelers and tourism boards are welcome through the For Press door."
  test: "description": "Is it free, do I keep my byline, can my dog come to Europe: answers here.", / "text": "Yes. The story says it was hosted before the first paragraph. The For Press page has the details."
- www: Questions, answered.
  test: The questions people
- www: By a human.
  test: actually ask.
- www: Yes, disclosure-first. Every hosted or gifted trip is labeled at the top of the story, never buried in a footnote. Press travelers and tourism boards are welcome through the For Press door.
  test: Yes. The story says it was hosted before the first paragraph. The For Press page has the details.
- www: A human reads the ones written by humans.
  test: Email us. Nancy answers.

**/for-brands** (4)
- www: Priced per brief.
  test: Every job priced on its own.
- www: Labeled every time.
  test: Every hosted story labeled.
- www: Nancy has cast talent for a living. We find creators whose audience matches your market, brief them, run the calendar and collect the receipts. You get people, not a follower count.
  test: Nancy has cast talent for a living. We find creators whose audience matches your market, brief them, run the calendar and collect the receipts. You get people whose audience actually flies your route.
- www: Itinerary requests, saves and clicks to book. Stopover campaigns are judged on people who ask how to go, not on impressions. So are we.
  test: Itinerary requests, saves and clicks to book. We count people asking how to get there. Impressions don't book flights.

**/for-expats** (8)
- meta description: www: Living it, not passing through. Eight years somewhere beats eight days everywhere. Bring the local truth from your city, credited and disclosed.
  test: Eight years somewhere beats eight days everywhere. Find the expats who live where you're going, or become the one people find.
- meta og:description: www: Living it, not passing through. Local truth from people with a postcode, credited and disclosed.
  test: Eight years somewhere beats eight days everywhere. Find the expats who live where you're going, or become the one people find.
- meta twitter:description: www: Living it, not passing through. Local truth from people with a postcode, credited and disclosed.
  test: Eight years somewhere beats eight days everywhere. Find the expats who live where you're going, or become the one people find.
- www: Each expert anchors their country page. Their links are the ones they switched on, nothing more.
  test: Each expert's stories go first on their country page. Their links are the ones they switched on, nothing more.
- www: One city or region, claimed on your profile. Your stories anchor its country page.
  test: One city or region, claimed on your profile. Your stories go first on that country's page.
- www: Files the local truth
  test: Writes down what visitors get wrong
- www: Bring the local truth.
  test: You know where the good bakery is.
- www: We bring the readers and the backlinks, credited and disclosed.
  test: We'll send you the people who need to know.

**/for-press** (9)
- meta description: www: Credentialed, disclosed, accountable. Press travelers welcome. Every hosted or gifted trip labeled at the top of the story, never buried in a footnote.
  test: Press travelers and hosted trips are welcome. The disclosure goes above the first paragraph, and the writer keeps the verdict.
- meta og:description: www: Credentialed, disclosed, accountable. Disclosure at the top of every story, never buried.
  test: Press travelers and hosted trips are welcome. The disclosure goes above the first paragraph, and the writer keeps the verdict.
- meta twitter:description: www: Credentialed, disclosed, accountable. Disclosure at the top of every story, never buried.
  test: Press travelers and hosted trips are welcome. The disclosure goes above the first paragraph, and the writer keeps the verdict.
- www: Disclosure at the top,
  test: Hosted trips welcome.
- www: never buried.
  test: Say so up top.
- www: Hosted or gifted travel is declared before commissioning, not confessed at publication. It is a production step, not a footnote.
  test: Tell us it's hosted when you pitch, not the night before it runs.
- www: The disclosure line sits above the first paragraph of the story. Every time, no exceptions.
  test: The disclosure line goes above the first paragraph. That's the whole rule.
- www: A hosted trip buys access, never the conclusion. If the answer is no, the story says no.
  test: If the hotel was bad, the story says the hotel was bad. Free nights don't change that.
- www: A disclosure standard written so a compliance team can say yes.
  test: The rules are short enough that your compliance team will actually read them.

**/** (5)
- meta description: www: Travel stories by real travelers about specific places at specific times. Edited and published by an actual human in Copenhagen.
  test: Travel stories about specific places at specific times, by the people who went. Edited in Copenhagen by Nancy and, loosely, a Samoyed.
- meta og:description: www: Travel stories from real travelers writing about specific places at specific times. Free to join, no card, no paywall.
  test: Travel stories about specific places at specific times, by the people who went. Edited in Copenhagen by Nancy and, loosely, a Samoyed.
- meta twitter:description: www: Travel stories from real travelers writing about specific places at specific times. Free to join, no card, no paywall.
  test: Travel stories about specific places at specific times, by the people who went. Edited in Copenhagen by Nancy and, loosely, a Samoyed.
- hero image tag (Curacao photo), sizes attribute only: www: sizes="(max-width: 2048px) 100vw, 2048px"
  test: sizes="100vw"
- www: True trip stories from the people who actually went. Every byline a real person, every hosted trip labeled at the top. Free to join.
  test: Travel stories written by the person who was actually there. If someone else paid for the trip, we say so before the first paragraph. Joining is free.

**/stories** (4)
- meta description: www: The TLL library: travelers writing about specific places on specific dates. Named humans, dated trips, edited by a person in Copenhagen. Free to read.
  test: Travel stories about real places on real dates, edited in Copenhagen.
- meta og:description: www: The library. Named travelers, dated trips, real places.
  test: Travel stories about real places on real dates, edited in Copenhagen.
- meta twitter:description: www: The library. Named travelers, dated trips, real places.
  test: Travel stories about real places on real dates, edited in Copenhagen.
- www: A human reads every story before it goes live, usually within 48 hours. Named or anonymous. The library is open. The bus is leaving.
  test: Named or anonymous. The library is open. The bus is leaving.

**/support** (9)
- meta description: www: Six routed help cards. Story corrections, account deletion, takedowns, appeals, press inquiries, and partnerships. One human at hello@thatlayover.life.
  test: Fix a story, delete your account, report a problem or ask about press. Everything goes to hello@thatlayover.life and Nancy answers.
- meta og:description: www: One human at hello@thatlayover.life. Story corrections, account deletion, takedowns, appeals, press, partnerships.
  test: Fix a story, delete your account, report a problem or ask about press. Everything goes to hello@thatlayover.life and Nancy answers.
- meta twitter:description: www: One human at hello@thatlayover.life. Story corrections, account deletion, takedowns, appeals, press, partnerships.
  test: Fix a story, delete your account, report a problem or ask about press. Everything goes to hello@thatlayover.life and Nancy answers.
- www: SUPPORT · ONE HUMAN READS EVERYTHING
  test: SUPPORT
- www: Six doors.
  test: Something wrong?
- www: Pick yours
  test: Start here
- www: Journalists writing about TLL or the people on it. We respond within 3 business days. Founder available for comment on travel-writing-and-AI questions.
  test: Journalists writing about TLL or the people on it. We respond within 3 business days. Nancy is happy to talk travel writing, AI, expat life and traveling with a 35-kilo dog.
- www: Tourism boards, brands, and hotels. All paid placements are disclosed inline. No hidden sponsored content, no surprise advertorial. We only partner with brands our readers would buy from.
  test: Tourism boards, brands, and hotels. If a brand paid for it, the story says so at the top. We say no to brands we wouldn't buy from.
- www: What we welcome, what we don't allow, how reports work, and what happens if you break the rules. Borrowed from Instagram and Pinterest, written in TLL voice.
  test: Five rules. Be kind, be specific, and don't post other people's photos.

**/the-paw-passport** (3)
- meta description: www: Four paws, zero complaints. Pet-travel logistics that save the trip: EU pet passport paperwork, timing, and verified large-dog-friendly hotels.
  test: Taking your dog across EU borders: the paperwork, the timing, and hotels that really take a 35-kilo dog.
- meta og:description: www: Pet-travel logistics that save the trip: EU pet passport, paperwork timing, large-dog hotels.
  test: Taking your dog across EU borders: the paperwork, the timing, and hotels that really take a 35-kilo dog.
- meta twitter:description: www: Pet-travel logistics that save the trip: EU pet passport, paperwork timing, large-dog hotels.
  test: Taking your dog across EU borders: the paperwork, the timing, and hotels that really take a 35-kilo dog.
