# /account, page footer code

Page 6a0d5c23c57426a9c563e8de, page settings, custom code before </body>. before.html is split from the saved www page with
tools/page-code-from-html.py (same as src/pages/live-2026-11-21/account/page-footer.html). 44,941 characters before, 45,490 after
(limit 50,000).

Why: /account said "DIRECTORY · OFF" for a member /edit-profile showed as "DIRECTORY · /EXPATS", because the chips read the old fields
(is-expat, is-creator, is-press, share-level) that /edit-profile no longer writes. A member could not tell from /account that the
switch worked, and there was no way from /account to the switch.

What changes (script tll-a3-account-js-v1, function paintMember only):
- The PROFILE chip reads visibility, the DIRECTORY chip reads list-expats, list-creators and list-press, with the same words and the same
  default (Public) as the chips on /edit-profile (its script part E).
- A third item in the same row links to /edit-profile#ep-expat: "Turn on your expat listing →", or "Expat listing on · Check it →".
  It is added in the same step as the two chips. Its link is sized from the start the way the site's link rule sizes it later
  (inline-block, 4 px top and bottom), so the row does not grow after load; without that, it moved the page by 0.0023 at 390.

Not changed: everything else in the footer, the Finish your profile list, every data-ms-* element. src/pages/account/a3-account.js is
updated to the after script (it was one line behind live: "counted out of 250").
