# Map export: Save and share on /account

`tll-map-export-v1.js` adds a **SAVE AND SHARE** button beside OPEN FULL SCREEN on the member map (`#my-map` on /account).
It opens a panel with:

- **Image**: a flat Equal Earth map, or a big-number card, as a PNG in Story 1080×1920, Feed 1080×1350 or Wide 1600×900, dark or light,
  with or without layover-only countries. **Share** uses the phone's share sheet where the browser can share files (Chrome, Edge, Safari);
  elsewhere it is hidden and **Download PNG** does the job.
- **Lists**: countries by continent, layover only, US national parks, other parks, cities and airports, as text to copy or one CSV.
- **Print or save PDF**: a one-page travel record (map plus every list) through the browser's print dialog.

Counts come from `TLLMapCounts.countRecord` (the Map 2.0 counting functions already on the page), so the image matches the page.
It reads only the member's own saved record (`tllStates`, `tllLog`, `tllParks`), sends nothing anywhere, and never shows dates or trip order.
d3-geo, topojson-client and world-atlas 50m load from jsDelivr only when the panel opens.

Edit `tll-map-export.src.js`, then run `python3 src/map-export/build.py` (needs `pip install pycountry`) to build `tll-map-export-v1.js`.
Webflow: registered hosted script `tllmapexportv1`, pinned by commit with an SRI hash, applied to the /account page footer.

Phase 1 and item 5 of the build order in "TLL map export and share options: STORM research" (18 Dec 2026).
