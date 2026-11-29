# Expat opt-in: independent check, 29 Nov 2026

Checked commit cb8ba98 (branch claude/expat-optin-2026-11-29) in a separate worktree. Nothing was written to Webflow or Memberstack,
nothing was published, no form was sent. Saved www pages only (reports/evidence/release-16.71.0-live/).

**Verdict: PASS WITH NOTES.** The fix does what the site owner asked: the switch says Expat, every new link reaches it, and the line under
it says whether you are on the map or what is missing. One small layout fault (note 1) and one wrong message (note 2) are worth fixing
before the write. Neither needs a core change.

## What was checked

| Check | Result |
|---|---|
| before.html = live code, byte for byte (trailing newline stripped) | 5 of 5. Four page head and footer blocks match tools/page-code-from-html.py on the saved www pages. The embed occurs once in the saved /edit-profile, as one whole w-embed, and equals src/pages/edit-profile/live-2026-11-10/after/4080e4be.html |
| after.html differs only as described | Yes. Diffs read line by line: embed (lede, row title, line, id, label, off note, 1 style, 3 scripts), /edit-profile footer (only tll-edit-dir-v1-js removed), /for-expats head (1 style), /for-expats footer (finder sentence and 1 script), /account footer (paintMember: 3 lines changed, 1 added). src/pages/account/a3-account.js equals the after script |
| Old editor really dead | Its mount `[data-tll-edit="dir-app"]` is not in the saved page (the only match is the script's own selector) or in src or dist |
| Blocks shared with other pages | None. Each before block is only on its own page (www and webflow.io copies of the same page) |
| Limits | Blocks 12,543 / 839 / 9,308 / 11,066 / 45,490 (limit 50,000). New scripts 915, 1,677, 1,303, 1,210 (under 2,000). Two existing scripts that were edited in place were already over 2,000 and grow a little: tll-expats-js-v1 9,663 to 9,774, tll-a3-account-js-v1 15,551 to 16,100. They are page code, not registered scripts |
| data-ms-*, form names, field names, nav and footer components | Unchanged. The only name that goes is `name="tll-cmode"`, inside the removed editor's HTML string. No nav or footer component is in any block |
| Writing rules, every new visible sentence | Pass: no em or en dash, no exclamation mark, no banned word, US spelling, "Free to join." on the signed-out line |
| `npx vitest run` | 75 files, 891 of 891 passed |
| `node --test worker/test/*.test.js` | 83 of 83 passed |

## Browser runs

One headless Chrome at a time (Chrome for Testing 153), 390 x 844 and 1440 x 900. Webflow hosts aborted, every non-GET aborted (all
to the Worker), other hosts aborted except fonts and jsDelivr. Site stylesheet from the 22 Nov local copy. Memberstack stubbed; /profile/save
answered by a stub in the page. Scripts: check/checker-verify.cjs (results check/checker-result.json), check/checker-probe3.cjs.

Passed at both widths:
- /for-expats: signed out (with and without Memberstack), member off, member on, and Memberstack answering after 2 s all show the right
  line and link; the line is 2 lines (45 px) in its 61 px of held room. Layout shift before vs after: 390 all 0; 1440 0.0001 vs 0.0001,
  0.0248 vs 0.0249, 0.0121 vs 0.0130. The finder (Japan) shows the new sentence with /edit-profile#ep-expat and the CLAIM link.
- Click-through: the hero link on /for-expats and the link on /account both land on /edit-profile#ep-expat with Directories open, the row
  centered, outlined, focus on the switch, at 1.5 s and 4.1 s.
- /account chips: off, on, visibility Off, and no visibility field read right ("PROFILE · JUST YOU" only for Off).
- /edit-profile on load with the switch on: Public shows "You are on the expats map ... See it →"; Unlisted and Off show "Make it Public →";
  empty, "Lisbon", "Istanbul, Turkey", "London, England" show the home base line; "Portugal" alone is accepted, as the Worker does.
  A home base holding HTML is shown as text, not run.
- Switch on, off, and on/off/on fast: the last write wins (Memberstack `{"list-expats":"true"}`, Worker `{"fields":{"list-expats":true}}`).
  Space toggles. Typing an unreadable home base while on turns the line to the home base message; Shift+Tab from the switch reaches
  "Go to home base →", Enter focuses the Home base box and outlines its wrapper; it is in view once the smooth scroll ends (by 0.9 s in the repeat
  probe; in one run it was still scrolling at 0.9 s).
- Screen reader names: switch "Expat: list me on the expats map", role switch, checked state right; the line is role status, polite.
- Hash with reduced motion, and a hash change on the same page: centered, outlined, focused.
- Signed out /edit-profile: no line, no error.
- Page errors: none except "WebFont is not defined", which the before pages have too (the Webflow font loader is blocked).

## Notes

1. **The hash link sometimes hides the Expat title under the sticky bar.** On a direct load of /edit-profile#ep-expat with normal motion,
   3 of 26 loads ended with the row at the very top of the screen. The bar ("SECTIONS" at 390, 57 px; 49 px at 1440) then covers
   "Expat: I live there". It stays there at 3.8 s. The switch is still focused and outlined. Not seen on the 4 click-throughs or the
   4 loads with reduced motion. Cause: the browser's own jump to `id="ep-expat"` runs after the script's smooth scroll and wins.
   Repro: `node check/checker-probe3.cjs PAGES SITE_CSS SHOTS`, which does 4 direct loads per width; one at 390 showed it.
   Fix: add `#ep-expat{scroll-margin-top:150px}` to tll-ep-css-x, the same margin `.ep-sec` already has (about 35 characters).
2. **A failed account save gets the wrong message.** If Memberstack refuses the save, the page status says "Not saved." but the line says
   "Not on the expats map yet: your public page did not update. The page tries again every 10 seconds." Nothing was saved, not just
   the public page. Repro: stub `updateMember` to reject, switch on (checker-verify.cjs case "ep switch on ms fail"). Fix: when the
   status text starts with "Not saved", say "Not on the expats map yet: not saved. The page tries again every 10 seconds."
3. **"You are on the expats map" on load is never checked.** It comes from the member's own settings only. A member whose Contributors item
   is missing (the save answers 404) sees the right message after a save, but after a reload the page says they are on the map. This is
   the same as left-open item 6 (drafts), and a little more common. A later fix could read GET /expats-map for the member's slug.
4. **"Write it as City, Country" does not help for some countries.** The Worker splits on " and " and " & " and reads only the browser's
   English region names. So "Sarajevo, Bosnia and Herzegovina", "Port of Spain, Trinidad and Tobago", "Yangon, Myanmar", "Abidjan,
   Ivory Coast", "New York, US" and "Seoul, Korea" never place, even though /edit-profile's own country list spells them that way.
   The page tells the member, which is right, but the hint leads nowhere. "Atlanta, Georgia" places the member in the country Georgia.
   All Worker behavior from before this change (left-open item 5); Worker aliases would fix it.
5. **The test compares against Node, not the Worker runtime.** test/expat-optin-home.test.js runs the Worker's rule in Node, whose region
   names differ from the Worker's for Hong Kong, Macao, Palestine and the Falklands. I ran the local workerd (2026-10-19): its 280 names
   equal Chrome 153's exactly, so the page and the Worker agree in Chrome. Safari and Firefox may name a few regions differently.
6. **The PROFILE chip on /account used to follow the share card setting.** COPY.md calls share-level "the old share-level field". It is
   the live "Who gets to see this?" setting of the share card (src/site-layers/tll-share-v1.js, on /account and /the-map). Reading
   visibility matches what /edit-profile's chips show and the E1 design note, but the owner should know what the chip followed before.
7. Small: with JavaScript off, /for-expats keeps an empty 61 px gap under the hero buttons. A signed-in member sees "Free to join." until
   Memberstack answers (no layout shift). "Your expat listing is on." and "One switch ... puts you on the expats map." are also shown to
   an Unlisted member or one with an unreadable home base, who is not on the map; /edit-profile then explains why. "See it →" goes to the
   top of /for-expats, not to the map.

The builder's left-open items 1 to 10 stand. Item 10 (the off note text changed after the final run) is covered: this check ran the
committed text ("Switch on Expat to list your expat desks. ...").

Bandwidth: saved pages only, about 138 browser page loads (about 24 of them in a run that stopped on a script error), 0 MB from Webflow.

## Addendum, 29 Nov (after the check): notes 1 and 2 fixed

- Note 1 (Expat title under the sticky bar): `#ep-expat{scroll-margin-top:150px}` added to tll-ep-css-x, and the hash script now scrolls with `block:"start"` instead of `"center"` (with the margin, centering pushed the row below the fold at 390). checker-probe3.cjs, 4 direct loads per width: the row is in view and the switch focused in 8 of 8, top 148 to 393 px, below the 57 px bar. checker-verify.cjs: every hash, click-through, same-page, reduced-motion and signed-out case in view and focused at 390 and 1440, no page errors beyond the WebFont one the before pages share.
- Note 2 (wrong message when Memberstack refuses the save): the fail line now reads "Not on the expats map yet: not saved. The page tries again every 10 seconds." when the page status starts with "Not saved"; otherwise it keeps "your public page did not update". Verified in the "ms fail" case at 390 and 1440.
- Script tll-ep-js-x is 1,735 characters (limit 2,000); the embed block is 12,636 (limit 50,000). vitest 891 of 891.
- Notes 3 to 7 stand as written.
