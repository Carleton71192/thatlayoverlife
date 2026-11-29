#!/bin/sh
# Expat opt-in check (29 Nov 2026). Run from the worktree root. Writes the composed test pages and screenshots outside the repo
# (the saved pages carry member placeholders). One headless Chrome; Webflow hosts and every non-GET request aborted.
set -e
OUT=${OUT:-/tmp/expat-optin-check}
mkdir -p "$OUT/pages" "$OUT/shots"
python3 -I reports/evidence/expat-optin-2026-11-29/check/compose.py reports/evidence/release-16.71.0-live reports/evidence/expat-optin-2026-11-29 "$OUT/pages"
node reports/evidence/expat-optin-2026-11-29/check/run.cjs "$OUT/pages" "${SITE_CSS:?path to a saved copy of the Webflow site stylesheet}" "$OUT/shots" > "$OUT/result.json"
