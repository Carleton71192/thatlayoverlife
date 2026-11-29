#!/usr/bin/env bash
# Rebuild styles.css from input.css with the Tailwind v4 CLI (not a repo dependency).
# Install it once outside the repo: mkdir -p /tmp/tw && cd /tmp/tw && npm i tailwindcss@4 @tailwindcss/cli@4
# Then run this script from this folder: TWDIR=/tmp/tw ./build.sh
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); TWDIR=${TWDIR:-/tmp/tw}
sed "s#@source \"./#@source \"$HERE/#" "$HERE/input.css" > "$TWDIR/input.css"
(cd "$TWDIR" && ./node_modules/.bin/tailwindcss -i input.css -o "$HERE/styles.css" --minify)
