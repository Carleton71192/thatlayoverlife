# Why the place tag runs into the stamp (home library cards)

Measured 23 Dec 2026 on the saved www home page (1 Dec 2026, still what www serves), offline. Nothing was written to Webflow.

## The short version

The tag and the stamp are two separate layers on the photo. Each is placed from its own corner, and neither knows the other is there.

- The tag starts 12px from the left edge and may grow to within 12px of the right edge.
- The stamp sits 10px from the right edge and is 58px wide (68px wide and 12px in from 768px up).
- So the last 56px of the tag's allowed width is the stamp's ground (68px from 768px up).

On a wide card a normal place name never gets that far. On a phone the card is only 78% of the screen wide, so about half the place names do.

## The rules

Tag (home page embed, style block of the library chapter):

```css
.h3-card-tag{position:absolute;left:12px;top:12px;background:var(--h3-ink);color:var(--h3-cream);font-family:var(--h3-mono);
  font-size:10px;letter-spacing:.2em;text-transform:uppercase;padding:6px 10px;
  max-width:calc(100% - 24px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.h3-card-tag,.h3-card-meta,.h3-shelf-note{font-size:12px}            /* later block: 12px */
```

- One line only (`nowrap`), cut with "…" at `100% - 24px`, which is the full photo width minus the two 12px insets.
- 12px JetBrains Mono with .2em tracking is 9.6px per character. The tag is 9.6px x characters + 20px padding. "01 · " is 5 characters.
- The 30 Nov block (`tll-home-ux-1130-v1`) leaves the tag alone on purpose ("the card place tags, the stamps, the coordinates"). It is not part of the cause.

Stamp (site layers v16, cover layer, added by script to every card that has a place):

```css
.h3-card-ph .tll-mg-card-stamp{position:absolute;right:10px;top:10px;width:58px;...;border-radius:50%;z-index:2;transform:rotate(-6deg)}
@media(min-width:768px){.h3-card-ph .tll-mg-card-stamp{width:68px;right:12px;top:12px}}
```

- The stamp is above the tag (`z-index:2`), so where they meet the stamp covers the end of the place name.

Card width:

```css
.h3-card{flex:0 0 clamp(260px,26vw,380px)}
@media(max-width:899px){.h3-card{flex-basis:78vw}}                      /* phones and tablets: 78% of the screen */
.h3-shelf.is-pinned .h3-card{flex-basis:max(336px,min(clamp(260px,26vw,440px),calc((100vh - var(--h3-navh,0px) - 360px)*.8)))}
```

## The arithmetic

Room for the tag before the stamp = card width - 12 (tag inset) - stamp width - stamp inset.

| Screen | Card | Room before the stamp | Longest tag that fits | Tag is cut with "…" from |
|---|---|---|---|---|
| 320 | 249.6 | 169.6 | 15 characters | 22 |
| 360 | 280.8 | 200.8 | 18 | 25 |
| 375 | 292.5 | 212.5 | 20 (0.5px to spare) | 26 |
| 390 | 304.2 | 224.2 | 21 (2.6px to spare) | 28 |
| 414 | 322.9 | 242.9 | 23 (2.1px to spare) | 30 |
| 430 | 335.4 | 255.4 | 24 | 31 |
| 768 | 599.0 | 507.0 | 50 | never today |
| 1280x720 (swipe row) | 332.8 | 240.8 | 23 (touching) | 31 |
| 1440x900 (pinned row) | 370.4 | 278.4 | 26 | about 35 |

Today's 57 cards have tags from 10 to 48 characters. 39 of them are 16 or longer, 28 are 22 or longer.

Two things follow:

1. On phones this is not three cards. It is every card whose place is longer than about 16 letters ("São Paulo, Brazil" is already too long at 390). The 30 Nov check saw 3 of the 6 cards shown that day; the track holds 57.
2. The longest places are also cut with "…" today, and the cut end sits under the stamp. So part of the place name is lost twice.

## Why the earlier fix did not cover this

The 11 Nov rule ("a pinned card is never narrower than 336px") dealt with the same clash on short laptop windows by keeping pinned cards wide. It did nothing for the swipe row, where the card width follows the screen.

## Why the fix is a wrap

- Ellipsis alone would cut 28 of 57 places at 390. That fails "a long place must stay fully readable".
- Less padding gains 8px at most, under one character.
- The stamp, the font size and the card size are fixed by recorded decisions.
- That leaves the tag's own width: end it before the stamp and let the rest of the place go to a second line.
