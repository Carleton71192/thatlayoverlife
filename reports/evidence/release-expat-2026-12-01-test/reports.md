# rl174 expat opt-in, test-site check (1 and 3 Dec 2026)

## Carry check (1 Dec)

VERDICT: PASS

The test site carries only the five expat blocks over www. Nothing else differs on any of the 13 pages.

Method: I fetched each page with one plain GET per site using tools/wf-get.cjs, at 14:15 UTC. In the test copy only, I replaced that-layover-life.webflow.io with www.thatlayover.life. That host appeared once per test page, in html data-wf-domain, and never in a www page. I masked the Last Published comment on both sides (test 14:14:05 UTC, www 09:45:00 UTC). The canonical link is www on both sites. On the three changed pages I swapped each after block in the test copy for its before block, then compared byte for byte.

| Page | Status test/www | Result |
|---|---|---|
| / | 200/200 | identical |
| /stories | 200/200 | identical |
| /about | 200/200 | identical |
| /travelers | 200/200 | identical |
| /the-map | 200/200 | identical |
| /for-expats | 200/200 | identical after swapping 2 blocks (head, footer) |
| /account | 200/200 | identical after swapping 1 block (footer) |
| /submit | 200/200 | identical |
| /my-pets | 200/200 | identical |
| /share-photos | 200/200 | identical |
| /login | 200/200 | identical |
| /stories/balkans-ev-road-trip-twelve-countries | 200/200 | identical |
| /edit-profile | 200/200 | identical after swapping 2 blocks (body embed 4080e4be, footer) |

Block checks:
- Each after block appears exactly once on the test page.
- Each before block appears exactly once on the www page.
- No after block is on www, with one expected exception. The edit-profile-footer after text (839 chars) is part of its before block, so it also shows up on www.
- The for-expats-head before text is part of its after block, so it also shows up on test. Also expected.
- The head and footer copy files end with a newline that the pages do not have, so I matched those with the final newline trimmed. The edit-profile body embed matched exactly.

No findings.

MB used: 1.76 MB (two runs of 13 GETs, 0.88 MB each, all 200). wf-get wrote both log lines in handoff/BANDWIDTH-LOG.md (run d9c9f4 for test, run 771062 for www), and I added no extra lines.

Nothing was written to Webflow, published, signed in or committed. No browser was used.

Files are in /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/dec01/rl174/carry/:
- PROGRESS.md
- test/ and www/ (raw pages)
- work/ (normalized copies)
- scripts/carry.py and scripts/anom.py

## Behavior check (1 Dec)

VERDICT: FAIL. The cause is narrow: the two jump buttons inside the status line ("Make it Public →" and "Go to home base →") do not leave their target in view on the served test pages. Every other case you listed passes at 390 and 1440 and matches 29 Nov. Nothing was written to Webflow or Memberstack, nothing was published, and no form was sent.

HOW IT RAN
- Pages: I reused the 14:14 UTC test pages in dec01/rl174/t/*.html, so there were no new GETs, no wf-get run and no bandwidth line. Each after block appears once in them.
- "Before" copies: I swapped each after block back for its before block. Each before copy equals the 14:15 www copy (rl174/carry/www) except for the publish stamp and data-wf-domain.
- Serving: pages were served as https://that-layover-life.webflow.io/<page>. Webflow assets came from the nov21 sweep cache: 908 and 920 hits, 0 bytes from Webflow. The only 4 misses were favicon and webclip PNGs, which were aborted.
- Blocked: same-origin requests other than the page, all 136 and 137 non-GET requests (all to workers.dev), webfont.js and static.memberstack.com.
- Unlike 29 Nov, the Webflow JS (webflow.js, jQuery) now runs, from the cache.
- Memberstack and /profile/save were stubbed exactly as in checker-verify.cjs.
- Every run went under the browser lock. In total there were about 164 headless page loads.

PER CASE (390 and 1440 unless a width is named)
1. Expat row: PASS. Title "Expat: I live there". Line "Switch on to show on the expats map on /for-expats, at the home base on your profile. Desks below are optional." The switch is named "Expat: list me on the expats map" with role switch. The status line has role status and aria-live polite. The section line is "Three lists people search. Opt in, never ranked, never paid."
2. Status lines: PASS. Each one matches COPY.md word for word.
   - Listed on load: "You are on the expats map on /for-expats, at Lisbon, Portugal. See it →" (link /for-expats).
   - After switching on: "Saved. You are on the expats map ...". Memberstack got {"list-expats":"true"} and the Worker body was {"fields":{"list-expats":true}}. The line stays quiet with aria-busy while saving.
   - Unlisted: "...your page is set to Unlisted. Make it Public →". Visibility Off: "...set to Off. Make it Public →".
   - No home base: "...add your home base, as in Lisbon, Portugal. Go to home base →".
   - No readable country ("Prague, Czech Republic", "Istanbul, Turkey", "Lisbon"): "...we cannot find a country in your home base. Write it as City, Country. Go to home base →".
   - Memberstack save rejected: status "Not saved." and line "Not on the expats map yet: not saved. The page tries again every 10 seconds."
   - Worker 500 or 404: status "Saved to your account. Your public page did not update." and line "...your public page did not update. The page tries again every 10 seconds."
   - Just switched off: "Saved. You are not on the expats map." (Memberstack got {"list-expats":"false"}).
   - Typing "Prague, Czechia" turns the line to the saved and listed text. A home base holding HTML is shown as text and does not run.
   - Signed out: no line.
3. #ep-expat jump: PASS.
   - Direct loads: 4 of 4 per width. Directories open, the switch is focused and the row outlined (solid 2px, gone by 3.8 s). The title is visible, not covered.
   - Row position: at 390 it sits at 148 to 320 px, below the 57 px bar. At 1440 it sits at 150 to 262 px, below the nav plus Sections bar (126 px).
   - Also passed: reduced motion, a hash change on the same page, the click-through from /for-expats (1440 top 226) and from /account, and Space after the jump.
   - 29 Nov: run4 centered the row at 568 (390), and the probe saw 3 of 26 loads hidden under the bar. That is fixed here.
4. /for-expats line: PASS. 45 px tall, 2 lines.
   - Signed out, with or without Memberstack: "Free to join. Join the Travelers, then list yourself as an expat with one switch." (/signup).
   - Signed in, not listed (also with Memberstack 2 s late): "Turn on your expat listing → One switch in your profile puts you on the expats map."
   - Listed: "Your expat listing is on. Check it in your profile →". Both signed-in links go to /edit-profile#ep-expat.
   - No line with JavaScript off.
5. Country finder: PASS for Portugal (signed out) and Japan (signed in). Text: "No expert in <country> yet. Live there? Turn on your expat listing to join the expats map now, or claim the desk as a Location Expert. A human reviews claims within 48 hours. CLAIM THE <COUNTRY> DESK →". Links go to /edit-profile#ep-expat and #tll-expert-apply.
6. /account chips: PASS.
   - Off and public: "PROFILE · PUBLIC", "DIRECTORY · OFF", "Turn on your expat listing →".
   - Listed and public: "PROFILE · PUBLIC", "DIRECTORY · /EXPATS", "Expat listing on · Check it →".
   - Listed and unlisted: "PROFILE · LINK ONLY", "DIRECTORY · /EXPATS", "Expat listing on · Check it →".
   - Visibility Off: "PROFILE · JUST YOU". No visibility field: "PROFILE · PUBLIC".
   - Links go to /edit-profile#ep-expat. The before page showed "PROFILE · JUST YOU", "DIRECTORY · OFF" for the same member, as on 29 Nov.
7. Page errors: PASS. Only "WebFont is not defined", once per load, and the before pages have it too. No other errors in about 164 loads.
8. Layout shift on /for-expats: PASS.
   - 390: 0 before and after in every state, in the main run and in 4 repeats.
   - 1440, 4 repeats per state: member on 0.0009 vs 0.0001 to 0.0009, member off 0.0001 to 0.0009 vs 0.0001, Memberstack with nobody signed in 0.0038 vs 0.0037.
   - Every shift source was the nav rows (tll-nav-links-row, tll-nav-cta-row), never the new line.
   - The main run had one load at 0.0321 (member on, after). It did not repeat in 4 tries.
   - /account at 1440 is about 0.77 to 0.81 both before and after (after is no higher), the same existing footer shift as 29 Nov. /edit-profile at 1440 also comes and goes on its own (0.46 before, 0.15 after).
9. data-ms-*: PASS.
   - In the HTML: test, www and before copies are equal (97, 16 and 35 attributes, no difference).
   - In the browser: the data-ms-* set on /edit-profile is the same on before, after, and after the switch interactions. No ep-hl class lands on a data-ms element. The home base input itself is untouched; only its wrapper gets the outline.

THE FAIL (new since 29 Nov; it shows only because the served page runs Webflow JS, and that check counted "in view" without allowing for the sticky bars)
- "Go to home base →": the box is focused, but the smooth scroll stops partway. At 390 the box ends at -762 px (off screen above), and at 1440 at -528 or -507 px. This held at 2.5 s, 2 of 2 loads per width plus the main run.
  - Trace: jump() calls scrollIntoView(smooth), then focus({preventScroll:true}). The site's "keep the field being typed in still" code (src/site-layers/chunks/edit-profile.js:124, hold()) then calls window.scrollBy during the scroll, which cancels it.
  - With Webflow JS dropped the scroll finishes. With reduced motion it jumps straight there. In both cases the box lands at 18 to 66 px, under the bar (390 ep-bar-in; 1440 site nav).
- "Make it Public →": the Public option is focused but lands at 0 to 68 px (1440, fully under the nav plus Sections bar) and 0 to 85 px (390, mostly under the 57 px bar). The screenshot at 1440 shows only "Off" in view.
- A likely fix: give the jump targets the same scroll-margin-top as #ep-expat (150px on .tll-edit-field and the visibility options). For the home base box, also keep hold() from fighting the scroll, for example by focusing only after the scroll ends or by not smooth scrolling. I did not test either fix.

SAME AS 29 NOV, NOT NEW: signed out, /edit-profile#ep-expat still opens Directories and focuses the switch with no line shown. Notes 3 to 7 of check.md stand.

Files (in /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/dec01/rl174/behave/):
- PROGRESS.md
- check.cjs, with results in result-390.json and result-1440.json
- probe.cjs, with results in probe-390.json and probe-1440.json (CLS repeats and home base timing)
- probe2.cjs, with results in probe2-390.json and probe2-1440.json (jump targets against the bars)
- dbg.cjs, with results in dbg2-390.json, dbg2-390-nowf.json, dbg2-1440.json and dbg-1440-nowf.json (scroll call trace)
- swap.py and dms.py, with the before and after page copies in pages/
- shots/ (34 PNGs), including shots/ep-vis-jump@1440.png and shots/ep-home-jump@390.png

Nothing was committed.

## Skeptic (1 Dec)

VERDICT: CONFIRMED PASS for the carry check. I could not refute it. The behavior checker's FAIL also holds. Its PASS items survived my checks, and its FAIL on the two jump buttons is real.

I made no GETs, ran no wf-get, used no browser, wrote nothing to Webflow or Memberstack, published nothing and committed nothing. Everything below comes from the checkers' saved files, the repo copies and the 29 Nov evidence.

PER CLAIM
1. Approved copies: CONFIRMED. All 10 files in src/pages/expat-optin/live-2026-12-01 (before and after) are byte for byte the same as the 29 Nov approved copies in reports/evidence/expat-optin-2026-11-29/<block>/.
2. Nothing else differs on the 13 pages: CONFIRMED with my own script (refute/scripts/split.py), not theirs.
   - Method: I cut each test page around its after blocks and each www page around its before blocks, then compared the parts outside the blocks.
   - The only masks were the Last Published comment and data-wf-domain.
   - The test host shows up exactly once per test page, inside data-wf-domain, and never on www. So their global host swap hid nothing.
   - Result: equal on 13 of 13, outside parts equal in every case. Home is equal on both sites.
3. Blocks on test equal their after copies: CONFIRMED.
   - Each after block appears once on test, and each before block appears once on www.
   - One small error in their wording. Only the account-footer after copy has a final newline the page lacks, which matches the lock line ("trailing newline dropped"). The other newlines are on the before copies, and Webflow serves them without it on www too. This is a wording slip, not a site difference.
   - The 14:14 t/*.html pages equal carry/test byte for byte.
4. www unchanged: CONFIRMED. All 13 carry/www pages (14:15 UTC) are byte for byte the same as reports/evidence/release-home-ux-2026-12-01-live/*.html (09:47 UTC). wf-get fetches live with no cache read. This shows www as of 14:15 only.
5. New visible wording is all in COPY.md: CONFIRMED. I checked every added string: the line under the switch, all status line variants, the three buttons and links, the switch label, the section line, the desks-off note, the three /for-expats lines, the country finder text and the two /account links. The status pill texts "Not saved." and "Saved to your account. Your public page did not update." were already on www, so they are not new.
6. Banned words, em dash, exclamation: NONE in the added lines. The only "#" hits are color codes and #ep-expat anchors. The only "!" hits are code operators and CSS !important. "ledger" appears only in the old, unchanged footer script ID and comment, and that text is not visible.
7. data-ms-*: CONFIRMED unchanged. The sets are equal on test and www for /edit-profile, /for-expats and /account, and equal before and after inside each block.
8. No new way to lose member data: CONFIRMED.
   - No updateMember, updateMemberJSON, fetch or E.set calls were added. The jump buttons only focus fields, and focus alone does not trigger a save.
   - The removed footer editor (tll-edit-dir-v1-js) had an updateMember write. It was dead: no element on the page carries data-tll-edit="dir-app", and nothing in src/site-layers creates one. Removing it takes a write path away.
   - The /account change only reads data: the chips now read visibility and list-expats.
   - E.get always returns a string, so the new paint wrapper cannot throw and break saves.
9. Behavior FAIL: CONFIRMED by reading the code as well as their probe2 and dbg data.
   - Only #ep-expat and .ep-sec have scroll-margin-top:150px. The Public option and the home base field have none, so they land under the sticky bars (0 to 85 px at 390, 0 to 68 px at 1440).
   - The layer file the page loads (tll-site-layers-v16 at 2597422) contains hold() with window.scrollBy. Their trace shows the smooth scroll stopping with the field 762 px off screen at 390.
   - One detail in their report is off: hold() comes from the site's own layer file, not webflow.js. Their no-Webflow-JS run still lands the field under the bar, so the FAIL stands either way.

GAPS (not findings): Only the 13 pages were compared. Other pages, such as /signup or profile templates, were not fetched, though site-wide code shows on all 13. www is shown unchanged as of 14:15 UTC only.

Files are in /tmp/claude-0/-home-user-thatlayoverlife/16a08c1e-77ab-50a3-8cf3-b364d5e24f1b/scratchpad/dec01/rl174/refute/:
- PROGRESS.md
- scripts/split.py
- split.out
- added.txt

SUMMARY FOR THE OWNER: I tried to find holes in the test site check and found none. The test site differs from www only by the five approved expat blocks, and each block matches its approved copy. www is exactly as it was at 09:47 UTC this morning. Every new sentence on the pages is in the approved wording, with no banned words, dashes or exclamation marks. No member settings attributes changed, and the new code adds no way to save or overwrite member data; it removes one old unused save path. The second checker's problem is real, though. On /edit-profile, the "Make it Public →" and "Go to home base →" buttons put the cursor in the right field but leave that field hidden under the sticky top bar or scrolled off screen. It is a small display fix (top spacing on those targets, and stopping the scroll fight with the "keep the field still" code), and it should be fixed and rechecked before www gets this.

## Fix and recheck (1 to 3 Dec)
- Cause of the FAIL: the two buttons in the Expat line ("Make it Public", "Go to home base") started a smooth scroll and then outlined the target; the layers core field-hold code (src/site-layers/chunks/edit-profile.js, hold()) answered the outline change with window.scrollBy and cancelled the scroll, and the targets had no top margin for the sticky bars.
- Fix (only tll-ep-js-x2 in the /edit-profile embed): those two buttons scroll instantly to 150 px below the top, then focus and outline. The #ep-expat jump is unchanged. New copy src/pages/expat-optin/live-2026-12-01/edit-profile-dirs-4080e4be.after2.html (12,866 characters; script 1,533).
- Written 3 Dec about 15:09 UTC, subdomain published 15:09:22 UTC (publishTaskId fac83036-88d0-43bf-841a-106d30be13fc). Test /edit-profile serves after2 once; www still serves the before block.
- The served page equals the tested copy except one Webflow runtime chunk rebuilt by the publish (webflow.schunk.a411e893cbf215ac to 76f13fd7af0c5231). Fetched once (0.02 MB) and diffed: Webflow's own animation library, renamed variables and small additions, no site data.
- Probe on the served page with that chunk: Make it Public lands at 150 px, Go to home base at 168 px (smooth and reduced motion), focused, not covered, at 390 and 1440, 2 runs each, 0 page errors.
