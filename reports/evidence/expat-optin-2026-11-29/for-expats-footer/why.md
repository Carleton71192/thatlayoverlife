# /for-expats, page footer code

Page 6a3e5c68993a0f9ad19ee39d, page settings, custom code before </body>. before.html is split from the saved www page with
tools/page-code-from-html.py. 9,702 characters before, 11,066 after (limit 50,000).

Why: nothing on /for-expats told a member how to get listed, and every call to action went to the Location Expert application.

What changes:
- New script tll-expats-optin-v1 (1,210 characters) puts one line under the two hero buttons:
  - signed out (and until Memberstack answers): "Free to join. Join the Travelers, then list yourself as an expat with one switch." (link /signup);
  - signed in, not listed: "Turn on your expat listing →" (link /edit-profile#ep-expat) "One switch in your profile puts you on the expats map.";
  - signed in, listed: "Your expat listing is on. Check it in your profile →".
  Its room (61 px) is held from the first paint by the page head style (../for-expats-head), and the line keeps two lines of room,
  so neither the line nor the swap from signed out to signed in moves anything. Without that, the line moved the page by 0.016 at 1440.
- The country finder's empty result ("No expert in X yet. Live there? ...") now offers the switch first, then the desk claim. The
  CLAIM THE X DESK link stays.

Not changed: the Location Expert application form, its name and fields, the finder logic, the travelers fetch (known item K01 stays
open, see ../notes.md), the expats map section (site code).
