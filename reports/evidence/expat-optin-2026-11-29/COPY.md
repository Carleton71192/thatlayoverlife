# Expat opt-in: every new or changed sentence, for approval

Old on the left, new on the right. "(new)" means there was nothing there before. `<home base>` is the member's own home base.

## /edit-profile, section 07 · The directories (block 4080e4be)

| Where | Old | New |
|---|---|---|
| Section line | Three lists people search. Opt in, never ranked, never paid. Places you know, not where you are now. | Three lists people search. Opt in, never ranked, never paid. |
| Switch title | Live there | Expat: I live there |
| Line under the title | For people who live somewhere and know it. One desk per country you have lived in, below. | Switch on to show on the expats map on /for-expats, at the home base on your profile. Desks below are optional. |
| Screen reader name of the switch (not shown) | List me on expats | Expat: list me on the expats map |
| Note while the switch is off | Switch on Live there to list your expat desks. Your desks stay saved while it is off. | Switch on Expat to list your expat desks. Your desks stay saved while it is off. |
| After saving, listed | (new) | Saved. You are on the expats map on /for-expats, at `<home base>`. See it → |
| On page load, listed | (new) | You are on the expats map on /for-expats, at `<home base>`. See it → |
| Page set to Unlisted or Off | (new) | Not on the expats map yet: your page is set to Unlisted. Make it Public → (or "set to Off.") |
| Home base empty | (new) | Not on the expats map yet: add your home base, as in Lisbon, Portugal. Go to home base → |
| Home base with no country the map can read | (new) | Not on the expats map yet: we cannot find a country in your home base. Write it as City, Country. Go to home base → |
| Save to the public page failed | (new) | Not on the expats map yet: your public page did not update. The page tries again every 10 seconds. |
| Just switched off | (new) | Saved. You are not on the expats map. |

## /for-expats (page footer code)

| Where | Old | New |
|---|---|---|
| Under the hero buttons, signed out | (new) | Free to join. Join the Travelers, then list yourself as an expat with one switch. |
| Under the hero buttons, signed in, not listed | (new) | Turn on your expat listing → One switch in your profile puts you on the expats map. |
| Under the hero buttons, signed in, listed | (new) | Your expat listing is on. Check it in your profile → |
| Country finder, no expert yet | No expert in Portugal yet. Live there? The desk is yours to claim. A human reviews within 48 hours. CLAIM THE PORTUGAL DESK → | No expert in Portugal yet. Live there? Turn on your expat listing to join the expats map now, or claim the desk as a Location Expert. A human reviews claims within 48 hours. CLAIM THE PORTUGAL DESK → |

## /account (page footer code)

| Where | Old | New |
|---|---|---|
| Status row, PROFILE chip | Read the old share-level field, so a Public page could show "PROFILE · JUST YOU" | Same words (PUBLIC, LINK ONLY, JUST YOU), now read from the setting /edit-profile saves |
| Status row, DIRECTORY chip | Read the old is-expat field, so it stayed "DIRECTORY · OFF" | Same words ("DIRECTORY · OFF", "DIRECTORY · /EXPATS"), now read from the Expat switch |
| Status row, new link, not listed | (new) | Turn on your expat listing → |
| Status row, new link, listed | (new) | Expat listing on · Check it → |

All links named "Turn on your expat listing" or "Check it" go to /edit-profile#ep-expat, which opens The directories, scrolls to the
Expat switch, outlines it for about 3 seconds and puts the keyboard focus on it.

Checked: US English, no em dashes, no exclamation marks, none of the banned words.


Added 29 Nov after the check: when Memberstack refuses the save, the line under Expat reads "Not on the expats map yet: not saved. The page tries again every 10 seconds."
