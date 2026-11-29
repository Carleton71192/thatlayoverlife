# /edit-profile, page footer code

Page 6a0df371cd5b09ac504421ae, page settings, custom code before </body>. before.html is split from the saved www page with
tools/page-code-from-html.py. 10,272 characters before, 839 after.

Why: it removes the old "I'm an expat" directory editor (script tll-edit-dir-v1-js, 30 Sep 2026), a second, dead expat switch.

Why it is safe to remove:
- It can never render. Its first line is `var root=document.querySelector('[data-tll-edit="dir-app"]'); if(!root) return;`. The saved page
  has no such element (the only match is the script itself), nothing in src/ or the site code creates one, and the script runs once
  at the end of the page with no observer, so it exits every time.
- Nothing reads what it wrote. It wrote Memberstack is-expat, is-creator, is-press and the lives-*, knows, tags fields. The only reader of
  Memberstack is-expat was the /account DIRECTORY chip, which this change moves to list-expats (see ../account-footer/why.md).
  The Directory collection (read by the country pages and, as a second condition, the expats map) is a separate collection with one
  hand-made item; nothing syncs it from Memberstack (handoff/STATUS.md C02), so removing this editor changes nothing there.
- Values already saved stay in Memberstack; no field is removed.

Kept: the first script in the footer (the map count card; its element is on the page).
