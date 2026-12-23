#!/bin/bash
# usage: run.sh script.cjs [args]  (one browser at a time, under the shared lock)
cd /tmp/claude-0/s/447280863318/scratchpad/dec23/homefinal
S="$1"; shift
flock /tmp/claude-0/s/447280863318/scratchpad/browser.lock bash -c 'until [ "$(pgrep -c -x chrome)" = 0 ]; do sleep 0.5; done; NODE_PATH=/opt/node22/lib/node_modules node '"$S $*"
