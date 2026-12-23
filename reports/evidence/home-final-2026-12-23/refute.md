# Independent check of the two final blocks (23 Dec 2026)

**Verdict: both blocks PASS WITH NOTES. I tried to break them and could not. No finding blocks the write to the test site.**

| Block | File | Verdict |
|---|---|---|
| 1. /submit footer (step bar) | `reports/evidence/submit-stepbar-2026-12-23/after-final.html` | **PASS WITH NOTES** |
| 2. Home head (jump link + tag fix) | `src/pages/home/live-2026-12-23/head.final.html` | **PASS WITH NOTES** |

I did not build either block. Every number below comes from my own scripts and my own page loads. I read the builders' scripts but used none of their result files.

Nothing was written to Webflow, Memberstack or any live service. No sign-in, no form sent. Every non-GET request in the browser was aborted and counted: 0 in every run. Nothing was downloaded from a Webflow host: all assets came from today's disk caches, 0 cache misses in every run. Nothing was committed, no branch was switched. The only file I added to the repo is this report.

## How I checked

- Offline headless Chromium (the preinstalled Playwright build), one browser at a time under the shared lock.
- Documents: the saved www pages of 1 Dec (byte equal to today's saved www copies, sha256 `0a2f518d...` for /submit and `912b78ad...` for home) with the block swapped in. For the main runs I repeated the check on **today's saved test site documents**, which is where the blocks will be written first (they use a different shared stylesheet and Webflow script build).
- Site script v16 and its chunks from git, Webflow css and js from disk, photos replaced by gray blocks, fonts from disk, Memberstack replaced by a local stand-in (signed in with a made-up member, signed out, or absent). On home, `/stories` was answered from today's saved copy, so the library holds all 57 cards.
- "Before" is the live block, "final" is the block under test. On home I also ran "jump only" (`head.after.html`) as a control.

## 1. Static checks (both blocks)

| Check | /submit | Home |
|---|---|---|
| Live block found in the saved www page | exactly once (1 Dec copy, today's www copy, today's test site copy) | exactly once in all three, **when the file's last newline is left off** (see note H4) |
| Final differs from live only where stated | yes. Everything outside style `tll-form-steps-v2` is byte equal. In that style, 3 old `.tllst-seg` lines are replaced by 1 comment and 6 rule lines | yes. The final block starts with the exact bytes of the live block, then adds 2 styles and 1 script. Only newlines sit between them |
| Existing scripts byte equal | `tll-form-steps-js-v2`, 8,878 characters, sha256 `a3277322efb0e5e40518e974dcee9b9f7389f9f4ebc75fca1c523e2bb27eadc0` before and after | all 11 live styles and scripts byte equal, same order. 14 ids in the block, none used twice |
| `data-ms-` attributes | 0 before, 0 after. `name=` 2, `id=` 3, `aria-` 5, `class=` 8, all equal | 0 before, 0 after |
| Nav or footer component touched | no. The only "nav" in the style is the form's own Back and Next row, unchanged | no. The script reads the height of `.tll-nav-v1` and changes nothing on it. `.h3-shelf-foot` is the library's foot line, not the site footer |
| New visible text | none. The only new `content` value is an empty string | only "Search the library →" and " · " (the string literals in the added script) |
| Banned copy (em dash, exclamation mark, hashtag) | 0 in the added comment and rules | 0 em dashes. The 3 exclamation marks are JavaScript "not" operators and the 3 "#" are the anchor `#tll-shelf`. No visible text has either |
| Block length | 13,449 characters (limit 50,000) | 18,259 characters (limit 50,000) |
| Inline scripts added today | none | 1: `tll-home-jump-js-v1`, 1,536 characters (limit 2,000) |
| sha256 of the block file | `755eada5...` | `01f422cb...` |

## 2. Block 1, /submit step bar: PASS WITH NOTES

### What holds (my measurements)

Nine setups: 1440x900 mouse, 390x844 touch, **600x800 mouse**, **1920x1080 mouse**, **844x390 touch (phone on its side)**, **touch first with a mouse attached**, mouse first with a touch screen, and the test site document at 1440 mouse and 390 touch. The four in bold are ones the builder did not use.

- **Nothing moves.** At steps 1, 2 and 3 in all nine setups: 684 to 687 elements paired by name, **0 moved**, page height equal (for example 3,632 / 4,789 / 4,769 at 1440 and 4,239 / 5,578 / 5,583 at 390), page width equal to the window. 0 page errors, the same 7 console lines before and after.
- **Pixels with a mouse.** Bar crop, live against final: **0 pixels differ** at steps 1, 2 and 3 at 1440, 600, 1920, mouse first with touch, and on the test site document. Also 0 while the pointer hovers on the line, 15 px above it and 18 px below it, and 0 while the button is held down (1440 and 600).
- **Step colors.** Current `rgb(6, 122, 121)`, done `rgb(10, 11, 20)`, to do `rgb(237, 230, 218)`: equal before and after at every step in every setup. Fade 0.15 s.
- **44 px row takes clicks.** With a mouse the button is on top from 22 px above to 22 px below the line center (20 px at the rounded ends). Real clicks 21 px above, 18 px above and 15 px below the center of part 2 go to step 2 with the final block and do nothing with the live block. Clicks 23 and 26 px below do nothing in both. On an empty form a click 15 px above the line is held by the first required field, the same as a click on the line today.
- **No other control loses clicks.** Grid of 28,035 points around the bar at 1440 (many scroll positions, also with the "Tell the editor" card open): every point that changed owner went to a step button from the form background, the bar or the eyebrow box. No point was taken from a link, field, button, the note pill or the note card. At 390 touch, also with the phone menu open: **0 of 25,965 points changed owner.**
- **Keyboard.** Tab reaches part 1, 2, 3, then the first field. Enter and Space change the step, Shift+Tab goes back, focus stays on the part.
- **Ring on the line.** 2 px `#C8325B`, 4 px outside the line on all four sides: 13 px tall at 1440 and 600, 14 px at 390. The button itself has outline width 0 and no shadow. The same pixels with `#tll-focus-v1` moved to the end of `body`. With `#tll-focus-v1` emptied the ring is still on the line only (2 px `#F0507A`, from the older site rule). Control: the earlier draft (`after-alt.html`) with the style moved does draw a second ring around the 44 px box, so the test can see the fault it guards against.
- **No ring after a mouse click or a tap.**
- **Autosave.** Local draft after 1.5 s and the one account write after 20 s: every field equal before and after except the random trip code (and the invite link built from it) and the time stamp. A live against live control differs in the same three places. 1 account write in each run, storage keys equal.
- **Signed out, and with Memberstack absent:** bar and form are hidden before and after, 684 of 684 boxes equal, no step button can be reached by Tab.
- **Reduced motion** (1440 mouse, 390 touch): 0 other elements move, colors and hit rows as above.
- **200% zoom** (windows of 720x450, 640x360 and 320x284 with a mouse): 0 other elements move, hit row 44 px, line 5 px.
- **Forced colors:** 0 other elements move, the ring is on the line.
- **Layout shift score:** same range before and after (1440: live 0.0424 and 0.0413, final 0.0438 and 0.0424 in two loads each). No shift entry names a step bar element.

### Notes

- **S1. The visible change on touch screens is large, by design.** 390 touch, step 1: the live bar is three filled blocks 110 x 44 px, the final bar is three lines 110 x 6 px in the middle of the same row. About 50,000 of the 128,880 crop pixels differ. Nothing around the bar moves. With a mouse there is no visible change at all.
- **S2. With a mouse, a click just above or below the line now changes the step.** 1440 mouse, step 1, form filled: click 21 px above the center of part 2, the page goes to step 2 (live: nothing happens). The row starts at about the bottom edge of the eyebrow letters and ends inside the gap above the form card. No text or control is covered.
- **S3. Made-up fallback state.** With every focus rule removed from every style sheet (60 rules), Chrome's own ring is drawn around the 44 px button as well: ring box 48 px tall at 1440 instead of 13. This matches the builder's note. It cannot happen while any one of the site's focus styles is present.
- **S4. Forced colors: the bar itself is not painted, before and after alike** (backgrounds are dropped in that mode). Only the keyboard ring shows where a part is. Not caused by this block.

## 3. Block 2, home head: PASS WITH NOTES

### What holds (my measurements)

- **Tags on the swipe row, all 57 cards** (six at a time through the page's own redraw, 10 sets per view plus the six shown on load):

| View | Before: overlap / cut | After: overlap / cut | Smallest gap after | Tags that change | After: lines 1 / 2 / 3+ |
|---|---|---|---|---|---|
| 320 touch | 39 / 28 | 0 / 0 | 2.0 px | 39 | 18 / 29 / 10 |
| **344 touch** | 38 / 20 | 0 / 0 | 2.0 px | 38 | 19 / 33 / 5 |
| 390 touch | 28 / 7 | 0 / 0 | 2.0 px | 28 | 29 / 26 / 2 |
| 390 touch, test site document | 28 / 7 | 0 / 0 | 2.0 px | 28 | 29 / 26 / 2 |
| **540 touch** | 4 / 1 | 0 / 0 | 2.0 px | 4 | 53 / 4 / 0 |
| **640x360** (1280x720 at 200%) | 1 / 1 | 0 / 0 | 2.0 px | 1 | 56 / 1 / 0 |
| **720x450** (1440x900 at 200%) | 0 / 0 (1 near) | 0 / 0 | 2.0 px | 1 | 56 / 1 / 0 |
| **767 touch**, 768 touch, **820 touch**, **899x800** | 0 / 0 | 0 / 0 | 26 to 128 px | 0 | 57 / 0 / 0 |
| 1280x720 | 22 / 5 | 0 / 0 | 2.0 px | 22 | 35 / 21 / 1 |
| **1366x768** | 15 / 4 | 0 / 0 | 2.0 px | 15 | 42 / 14 / 1 |
| **1440x900, reduced motion** (swipe row) | 7 / 4 | 0 / 0 | 2.0 px | 7 | 50 / 6 / 1 |
| **1920x1080, reduced motion** (swipe row) | 7 / 4 | 0 / 0 | 2.0 px | 7 | 50 / 6 / 1 |

  Sizes in bold are ones the builder did not use. In every view: no tag leaves its photo, every tag that changes was overlapping or within 2 px of the stamp before, every tag that already cleared the stamp by 2 px keeps its exact box, and tag font, color and text are equal. Stamp, photo, card size and tilt are equal on all 57 cards.
- **Swipe row pixels at 390.** Final against jump only, four scroll positions: the only pixels that differ (4,992) are inside the one wrapped tag in view. Jump only against a second jump only load: 0.
- **Pinned row untouched.** 1440x900, 2560x1440 and 1024x1366 touch: all 2,434 boxes equal to live, tag styles equal. Pixels at four scroll positions at 1440x900 and **2560x1440**: final against jump only **0 pixels differ**, final against live 1,032 pixels differ and every one is inside the box of the new link. Test site document at 1440x900: boxes equal too.
- **Nothing else moves.** Final against live, 2,434 elements: the only boxes that change are the wrapped tags, plus the foot line where the new link wraps (note H7). 0 other elements moved at every size. Page width equals the window at every size.
- **Minutes line.** In every set of six at every size the minutes lines of the six cards sit on one line: spread 0.0 px, before and after.
- **Jump lands under the bar.** Click, tap and Enter, also from the middle of the pinned slide and after a pillar chip was used:

| View | Row | Menu bar | Band top after the jump | "Search it" and the field |
|---|---|---|---|---|
| 344 touch, 390 touch, 720x450 | swipe | scrolls away | at the window top (within 0.3 px) | in view, not covered |
| **900x1000**, **950x700** | pinned / swipe | stuck, 142 px tall | 0.5 px from the bar's lower edge | in view, not covered |
| **1024x1366 touch** | pinned | stuck, 77 px | 0.2 px | in view, not covered |
| **1366x768** | swipe | stuck, 77 px | 0.2 px | in view, not covered |
| 1440x900, also reduced motion | pinned / swipe | stuck, 77 px | 0.4 px / 0 px | in view, not covered |

  Final and jump only land on the same pixel in every case. Back returns to the old place, Forward returns to the band. Same results on the test site document (390, 1440) and with the signed in stand-in (390, 1440). After the jump by keyboard, the next Tab goes to the search field inside the band.
- **Page opened with `#tll-shelf` in the address** (also with `/stories` answering 1.5 s late): the band ends right under the bar at every size above. With the live block the same address leaves the band's first 77 px under the bar, and at 900 and 950 wide 142 px, which hides the "Search it" heading. So this case gets better.
- **Second run of the script** (run again by hand, a second `DOMContentLoaded`, and the script tag inserted again): still 2 link nodes, 1 visible, same text.
- **Resize** 1440x900 > 800x900 > 1440x900 > 1440x600 > 1440x900 > 899x900 > 900x900 > 1440x900 with the six longest places shown: every pinned stage is equal to the first one (tag styles and boxes), every swipe stage has 0 overlaps and 0 cuts, and the link moves between the count line and the foot line as designed.
- **JavaScript off** (390 and 1440): 563 of 563 boxes equal to live. No link (the script adds it), 10 static cards, no stamps, tags keep their size.
- **Forced colors** (390 and 1440): the link shows in link color with an underline, tags as today, 0 overlaps at 390.
- **Link look.** Foot link: same font, color, 2 px underline and 44 px height as "Read the stories" beside it. Count line link: tap area 44 px tall and fully below the stuck menu bar. Keyboard ring 2 px `#C8325B` around the text.
- 0 page errors and 0 non-GET requests in every load.

### Notes

- **H1. The pinned row still has tags under the stamp, by design.** Same before and after: 13 of 57 overlap and 4 are cut at 1440x900, **20 of 57 and 5 cut at 1024x1366 touch** (a large tablet held upright gets the pinned row), 4 and 1 at 2560x1440. The block does not claim to fix these. Worth knowing before calling the tag problem closed.
- **H2. Tall tags on the narrowest phones.** At 320 one tag runs to 5 lines, 108 px tall on a 312 px tall photo ("SOUTH AFRICA, ZIMBABWE, ZAMBIA AND BOTSWANA"), and 9 tags take 3 lines. At 344 the same tag takes 4 lines (90 px). Readable, nothing is cut, but it covers a third of the photo's height.
- **H3. 1366x768 sits on the edge between the two rows.** There the row is a swipe row for most sets of six, but one of my sets (the last 3 cards alone) fit and was pinned, so those tags were left as they are. No overlap showed up in that set. The rule to remember: any time the row pins, tags are not touched.
- **H4. Rollback and the "still equals live" guard must ignore the file's last newline.** `head.before.html` and `head.final.html` end with a newline. The published page has none there (the block is followed at once by a script tag). With the newline the live block is found 0 times in the saved page, without it exactly once. This is how earlier writes worked, so it is a reminder, not a fault.
- **H5. The link keeps its click from listeners further up the page.** That is on purpose (Webflow's own scroll script would put the band under the bar). By reading the page and site script: the click tracker and the sign out listener run in the capture phase and still see the click, and the other page level click listeners (cookie settings, outbound links) do not act on an in-page link. I could not run real analytics offline.
- **H6. No link without JavaScript.** Nothing is lost against today, since the band is still on the page.
- **H7. The foot line grows where the new link wraps.** +52 px at 320 (71 to 123 px, three rows), at 390 and at 540 (44 to 96 px, two rows). No growth at 344 (the two links sit side by side on the second row), at 640 and wider, or on the pinned row. Everything below moves down by the same 52 px and nothing else changes.
- **H8. Not run by me:** the builder's "order independent" variant (tag style placed before the jump style). The shipped order is fixed, and the two added styles share no selector, so I see no way for order to matter.

## 4. Rollback

String swap on the saved pages, final block back to the live block:

| Page | Final found in the swapped page | Restored page equals the saved live page |
|---|---|---|
| /submit | once | yes, byte for byte (sha256 `0a2f518d...` both) |
| Home | once | yes, byte for byte (sha256 `912b78ad...` both), with the last newline left off as in note H4 |

## 5. What nobody could verify offline

- **Real Safari on iPhone and iPad, and Firefox.** All runs are Chromium. Points most worth a look on a real phone: the tap flash on the step bar, how the wrapped tags break in Safari's text engine, and the jump under the menu bar when Safari's own toolbar shows and hides.
- **Real phones and real touch.** Touch here is emulated. Chromium's touch adjustment already moves a near miss onto a step button, real fingers may differ.
- **Signed in runs with a real member.** The stand-in has a made-up member. The real account read and write on /submit, and the real signed in menu bar height on home, were not seen.
- **Real photos.** Gray blocks stood in for all photos, so I cannot say how a 3 to 5 line tag looks over a given picture.
- **Click tracking.** No analytics ran. Whether "Search the library" clicks should be counted is open.
- **The test site as published.** I used today's saved test site documents. After the write, the published page should be read back once and compared with the block.
- **Real Windows high contrast themes.** Forced colors was emulated in Chromium only.
- **The library after new stories land.** Checked with today's 57 cards. A longer place name than today's longest (48 characters with its number) would wrap to more lines at 320.
