# /for-expats, page head code

Page 6a3e5c68993a0f9ad19ee39d, page settings, custom code in <head>. before.html is split from the saved www page with
tools/page-code-from-html.py. 8,739 characters before, 9,308 after (limit 50,000).

Why: the line under the hero buttons is placed by the page footer script, which runs after the first paint at 1440. Inserted with no
room held, it pushed the page down (layout shift 0.016 measured). This style, in the head, holds 61 px under the buttons from the first
paint and styles the line; the footer script marks the buttons data-optin as it inserts the 16 px margin plus 45 px line, so the
height does not change. Only new rules, in a new style element tll-expats-optin-css; nothing else changes.
