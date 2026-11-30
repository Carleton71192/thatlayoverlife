# rl173 carry check, 30 Nov 2026 (read only)

26 plain GETs with tools/wf-get.cjs (13 test, 13 www), all 200, 1.76 MB total (0.88 + 0.88).
wf-get wrote its own log lines to handoff/BANDWIDTH-LOG.md (not appended a second time):
- 30 Nov 11:47 UTC, rl173-carry-test: wf-get run df8b32, 13 GETs (0 not 200), 0.88 MB from Webflow (M)
- 30 Nov 11:47 UTC, rl173-carry-www: wf-get run 67ece9, 13 GETs (0 not 200), 0.88 MB from Webflow (M)

Masking: both host names to HOST, the "Last Published" comment, data-wf-* timestamp attributes (none found; data-wf-domain is covered by the host mask).
Scripts: tools/cmp.cjs, tools/cmp2.cjs, tools/cmp3.cjs in this folder.

## Verdict: FAIL (one unexpected difference, on two pages)

| page | result |
|---|---|
| / (home) | differs: appended block once on test, absent on www (expected) PLUS interactions bundle hash (finding) |
| /stories | differs: interactions bundle hash only (finding) |
| /about, /travelers, /the-map, /for-expats, /account, /submit, /my-pets, /share-photos, /login, /stories/balkans-ev-road-trip-twelve-countries, /edit-profile | identical |

11 of 13 identical (expected 12).

## Finding F1: page-group interactions bundle rebuilt on test (home and /stories)
test: js/webflow.93e74ae2.fe91b37932ad1ed3.js integrity sha384-4LIFRO29AHNmAmXxiahGx0FOe7VNKvZgc6qj/eTfbTvw6bNamaSLB9vHFxNL9Ipg
www:  js/webflow.93e74ae2.5d836a1e9dd39700.js integrity sha384-q18n7V7yMqlrzUwme2LL18zkQqwI7TrZ33GlpsWNbEjFyCkmhpb1CGK1aHgrKUF0
- Only home and /stories load the 93e74ae2 bundle; the 75bd4d11 bundle (9 pages), a4729d18 (story page) and webflow.schunk.a411e893cbf215ac are the same on both hosts.
- With that one script tag masked, home (minus the added block) and /stories are byte equal to www.
- History in reports/evidence: 5d836a1e9dd39700 was stable from the 27 Nov 09:44 www publish through test-only publishes 27 Nov 10:05 and 16:41 and the 28 Nov 09:16 publish. Earlier it changed on www publishes 25 Nov (8dec6be7 to 126c7ad1) and 27 Nov (126c7ad1 to 5d836a1e) while 75bd4d11 stayed. So this hash moves on some publishes, but a test-only publish has not moved it before.
- Content of the two JS files not compared: the rules allow HTML GETs only. Possible causes: Webflow regenerating the IX2 bundle, or an interaction change in the Designer on home or /stories that went out with this publish. Any later www publish will carry the new bundle too.
- Suggested next step (needs an OK): one guarded GET of each of the two .js files from cdn.prod.website-files.com and a diff; or check the Designer interactions panel for home and /stories.

## Expected parts: all OK
- Home: head.after.html minus head.before.html (3,266 chars, ids tll-home-older-v1, tll-home-older-js-v1, tll-home-ux-1130-v1) is present once on test, directly after the old head block, inside <head>; absent on www. Each id: test 1, www 0.
- Test home minus the added block (bundle masked) equals the 28 Nov test home in reports/evidence/release-16.71.0-live/.
- Core pin 2597422466de9dc1ff7f8bcb0c738c2f2f84f933 (tll-site-layers-v16.js via jsdelivr) on all 13 test pages and all 13 www pages; once on home.
- Home footer code unchanged: the region from the bundle script to </body> (53,064 chars) is equal on test, www and the 28 Nov test evidence.
- Last Published: test 30 Nov 11:46:16 UTC, www 28 Nov 09:16:21 UTC.
