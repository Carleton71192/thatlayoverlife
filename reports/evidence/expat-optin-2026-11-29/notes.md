# Expat opt-in, 29 Nov 2026: notes

The site owner: "I am personally confused how to turn my Expat status on, which means others would be too."
Drafted, not written to Webflow. Nothing was published, no form sent, no Memberstack write.

## The fix: five page code blocks, no core change

| Block | Page | Where | Characters before | After |
|---|---|---|---|---|
| edit-profile-dirs-4080e4be | /edit-profile 6a0df371cd5b09ac504421ae | body embed 4080e4be (Directories) | 7,433 | 12,543 |
| edit-profile-footer | /edit-profile 6a0df371cd5b09ac504421ae | page footer | 10,272 | 839 |
| for-expats-head | /for-expats 6a3e5c68993a0f9ad19ee39d | page head | 8,739 | 9,308 |
| for-expats-footer | /for-expats 6a3e5c68993a0f9ad19ee39d | page footer | 9,702 | 11,066 |
| account-footer | /account 6a0d5c23c57426a9c563e8de | page footer | 44,941 | 45,490 |

Every before.html is the code as served on www on 28 Nov (reports/evidence/release-16.71.0-live/), split with
tools/page-code-from-html.py, or cut from the page for the embed (equal to src/pages/edit-profile/live-2026-11-10/after/4080e4be.html).
New inline scripts: 911, 1,677 and 1,303 characters on /edit-profile, 1,210 on /for-expats. Each folder has a why.md; COPY.md lists
every new or changed sentence for approval. src/pages/account/a3-account.js now equals the after script.

What a member sees now:
1. /for-expats, under the hero buttons: signed in, "Turn on your expat listing →" (to /edit-profile#ep-expat); listed, "Your expat
   listing is on. Check it in your profile →"; signed out, "Free to join. Join the Travelers, then list yourself as an expat with one
   switch." The country finder's empty result offers the switch before the desk claim.
2. /account: "Turn on your expat listing →" beside the chips, and the chips now agree with /edit-profile.
3. /edit-profile#ep-expat opens The directories, scrolls the switch to the middle, outlines it and focuses it. The switch is titled
   "Expat: I live there".
4. After the save, the line under it says "Saved. You are on the expats map on /for-expats, at <home base>. See it →", or the one thing
   keeping them off it (page Unlisted or Off, home base empty or with no country the map can read, public page did not update), with a
   button to that field.
5. The dead "I'm an expat" editor is gone from the /edit-profile footer (why: edit-profile-footer/why.md).

## Proof (check/run.cjs, check/compose.py, check/run.sh; results in check/result-run4.json)

One headless Chrome, saved www pages with the after blocks swapped in, 390 x 844 (phone) and 1440 x 900. Webflow hosts aborted (1,066
requests in the final run), every non-GET aborted (128, all to the Worker), other hosts aborted (110); fonts and jsDelivr live; the
Webflow site stylesheet from a local copy (scratchpad nov21/sweep-build/shared.css). Memberstack is a stub; the /profile/save reply comes
from a fetch stub in the page, so no save request left the browser. Same results at both widths:

- Switch on: Memberstack gets {"list-expats":"true"}, the Worker body is {"fields":{"list-expats":true}} (unchanged), the line reads
  "Saved. You are on the expats map on /for-expats, at Lisbon, Portugal. See it →". While saving it stays quiet (aria-busy).
  Switch off: {"list-expats":false}, "Saved. You are not on the expats map."
- Unlisted: "Not on the expats map yet: your page is set to Unlisted. Make it Public →". Keyboard: Shift+Tab from the switch reaches
  the button, Enter opens Visibility, scrolls to and focuses Public (outlined, in view), Enter picks it, the line turns to "Saved. You
  are on the expats map".
- "Prague, Czech Republic": "we cannot find a country in your home base. Write it as City, Country. Go to home base →"; the button
  focuses the Home base box (in view; its wrapper is outlined, the data-ms input itself gets no class). Typing "Prague, Czechia" turns
  the line to "Saved. You are on the expats map ... at Prague, Czechia." Empty home base: "add your home base, as in Lisbon, Portugal."
- Worker save fails (500 or 404): page status "Saved to your account. Your public page did not update.", line "Not on the expats map
  yet: your public page did not update. The page tries again every 10 seconds."
- #ep-expat: after 1.2 s Directories is open, the row is in view (390: 568 to 772 of 844; 1440: 663 to 758 of 900), outlined, focus on
  the switch; at 3.8 s still in place, outline gone. Space then turns it on and the line confirms. Same with reduced motion.
- /for-expats: the line is there for signed out, signed in, and listed, with the right links; finder for Portugal shows the new text with
  /edit-profile#ep-expat and the claim link.
- /account: "PROFILE · PUBLIC", "DIRECTORY · OFF", "Turn on your expat listing →"; listed and Unlisted: "PROFILE · LINK ONLY",
  "DIRECTORY · /EXPATS", "Expat listing on · Check it →". Before, the same member read "PROFILE · JUST YOU", "DIRECTORY · OFF".
- Layout shift on load, before against after: 390, all three pages 0 and 0. 1440: /for-expats signed out 0.0001 and 0.0001, signed in
  0.0121 and 0.0130 (the same existing shift of main, which now holds one more line). /edit-profile and /account at 1440 have an
  existing shift of the footer that comes and goes between loads (0.89 on /edit-profile, 0.39 to 0.44 on /account); repeat loads
  (check/clsprobe.cjs) showed it on the before page as often as on the after page, so it is not from this change. Two shifts this change
  caused were found and fixed: the /for-expats line at 1440 (0.016; now its room is held by the head style) and the /account link at
  390 (0.0023; now sized from the start).
- Page errors: only "WebFont is not defined", the same on before pages (the Webflow font loader is blocked in the test).
- The final run used the desks-off note's earlier wording ("Switch on Expat above"); the text was shortened after, nothing else changed.

Tests: npx vitest run, node --test worker/test/*.test.js (numbers in the commit message). test/expat-optin-home.test.js: the page's
home base check agrees with the Worker (bylineCountries and buildExpats) on 27 samples; block and script limits; only the dead editor
leaves the footer; data-ms-*, form names and field names unchanged; /account reads visibility and list-*.

## Left open

1. Write the five blocks to Webflow and publish (needs the site owner's go-ahead, and COPY.md approved). Order does not matter; the
   /for-expats head and footer go together.
2. The "Want to be listed as a location expert? Claim your desk →" note at the top of Directories (site code tll-ep-ux-v1.js) still
   points to the Location Expert application, just above the Expat switch. Core change for the next release: name the difference
   ("Expat: you list yourself. Location Expert: an editor reviews you.").
3. Two other places still say "Switch on Live there" or "Switch on Expats" and link to /edit-profile without #ep-expat: the /travelers
   empty tile (site code tll-travelers-fix-v1.js) and the expats map join line on /for-expats (site code tll-expats-map-v1.js). Core.
4. K01: /for-expats "The experts so far." stays empty and the finder says "DESK OPEN" everywhere, because its script reads an old
   /travelers card style. Not fixed here.
5. The map reads the home base country only by its current English name. "Czech Republic", "Turkey", "England", "Viet Nam" and a bare
   city are not read. The page now tells the member, but a few Worker aliases (src/site-stats.js) would remove the need. Worker deploy.
6. A profile the editor keeps as a draft is not detected on the page (the save answers ok with published false); the line would say
   "on the map". Rare. Would need the save reply passed from script part C.
7. The Worker caches /expats-map for an hour (src/expats-map.js). If that cache works on the workers.dev address, a new member shows on
   the map up to an hour after the page says so. Not verified; the code reader found Cloudflare's documentation says it does not.
8. The Memberstack form's success text "The editor publishes profile changes to the public page." is Designer content (inside the
   data-ms form), not changed.
9. Old Memberstack is-expat values stay on accounts; after this change nothing reads them. The Directory collection (country pages)
   is still hand-made (STATUS.md C02, C07).

Bandwidth: saved pages only, about 133 browser page loads (two runs cut short, one debug, CLS repeats, two full runs of 38), 0 MB from
Webflow.
