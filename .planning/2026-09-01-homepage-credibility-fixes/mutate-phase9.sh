#!/usr/bin/env bash
# Phase 9 mutation harness.
#   mutate.sh backup            snapshot the four mutable sources
#   mutate.sh restore           put them back, byte for byte
#   mutate.sh run <label>       build + run the credibility gate, log to gates/mut-<label>.log
set -u
ROOT=/home/clinton/dev/terra
BK=/tmp/claude-1000/-home-clinton-dev-terra/96b1a436-43a8-4a3e-9f05-1d09edc2f96b/scratchpad/backup
OUT=/tmp/claude-1000/-home-clinton-dev-terra/96b1a436-43a8-4a3e-9f05-1d09edc2f96b/scratchpad/gates
FILES="src/types/content.ts src/components/FooterContact.tsx src/content/site.ts src/content/home.ts"

case "$1" in
  backup)
    mkdir -p "$BK"
    for f in $FILES; do mkdir -p "$BK/$(dirname "$f")"; cp "$ROOT/$f" "$BK/$f"; done
    echo "backed up"; ;;
  restore)
    for f in $FILES; do cp "$BK/$f" "$ROOT/$f"; done
    echo "restored"; ;;
  verify-restore)
    for f in $FILES; do diff -q "$BK/$f" "$ROOT/$f" || echo "DIFFERS: $f"; done
    echo "restore check done"; ;;
  run)
    label="$2"
    cd "$ROOT"
    if ! npm run build > "$OUT/mut-$label-build.log" 2>&1; then
      echo "BUILD FAILED for $label"; tail -20 "$OUT/mut-$label-build.log"; exit 1
    fi
    node scripts/verify-homepage-credibility.mjs > "$OUT/mut-$label.log" 2>&1
    echo "--- $label ---"
    grep -a "FAIL" "$OUT/mut-$label.log"
    ;;
esac
