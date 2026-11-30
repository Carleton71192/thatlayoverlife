# rl173 render check of the test home (read only)
- [x] inputs: test/home.html (11:46 UTC GET, reused, no new GET); head block present once byte for byte
- [x] asset cache: 24 of 25 Webflow scripts/CSS cached; miss = js/webflow.93e74ae2.fe91b37932ad1ed3.js (new chunk hash from the 11:46 publish; www has 5d836a1e9dd39700). Not fetched (HTML-only rule).
- [x] variants in v/: test.html (verbatim), test-chunkswap.html (only that script tag swapped to the www tag), offline.html (saved www + head.after)
- [x] harness renders 390/1440 -> h/*.json, h/*.png
- [x] checks.cjs at 320/390/768/1440 -> checks.json (real Tab presses for the focus test)
- [x] pixel compare swap vs offline: only the webflow.io badge, the rotating closing word and 51 subpixels at 1440
- [x] bandwidth line appended (0 MB)
- [x] verdict PASS, reported
