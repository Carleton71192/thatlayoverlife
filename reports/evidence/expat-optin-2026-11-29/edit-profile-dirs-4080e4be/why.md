# /edit-profile, on-page code block 4080e4be (the Directories embed, data-ep="dirs")

Page 6a0df371cd5b09ac504421ae, page body embed 4080e4be-411e-19fe-af28-9d3d1b70fadf. before.html is the embed as served on www
on 28 Nov (reports/evidence/release-16.71.0-live/edit-profile-www.thatlayover.life.html), byte for byte the repo copy
src/pages/edit-profile/live-2026-11-10/after/4080e4be.html. 7,433 characters before, 12,543 after (limit 50,000).

Why: the switch that lists a member as an expat was titled "Live there" and never said "expat" on screen, and after switching it on
nothing said whether the member now shows on /for-expats.

What changes:
- The row is titled "Expat: I live there" and its line says what the switch does. The row gets id="ep-expat", so
  /edit-profile#ep-expat is a link straight to it. The screen reader name is "Expat: list me on the expats map".
- A new line under it (data-ep-xs, role status) says, after each save, either "You are on the expats map on /for-expats, at <home base>"
  with "See it →", or the one thing that keeps the member off the map, with a button to that field:
  the page is Unlisted or Off ("Make it Public →", opens Visibility and focuses Public), or the home base names no country the map can
  read ("Go to home base →", focuses the Home base box). Also: the public page did not update (the save to the Worker failed).
  The line is quiet while a save runs (aria-busy) and hidden while the switch is off, except right after switching it off.
- The home base check (tll-ep-js-x0) is the Worker's own rule (src/site-stats.js bylineCountries, used by src/expats-map.js), copied;
  test/expat-optin-home.test.js runs both on 27 samples and checks they agree.
- tll-ep-js-x2: with #ep-expat, waits for the page's section blocks (site code tll-ep-ux-v1), opens Directories, scrolls the row to the
  middle of the screen, outlines it for 2.6 s and moves focus to the switch. Also on hashchange.
- The lede drops "Places you know, not where you are now.", which contradicted "I live there".
- The desks-off note says "Switch on Expat" in place of "Switch on Live there".

Not changed: the field (list-expats), the switch and its OFF/ON wiring (script parts B and C), the save, the desks, every data-ms-*
element (the Home base box is focused, never changed), the "Make things" and "Press" rows, tll-ep-js-pf.
Each new inline script is under 2,000 characters (911, 1,677, 1,303).
