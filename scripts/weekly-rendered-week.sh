#!/usr/bin/env bash
# Prints the ISO week ("2026-W50") the built /weekly/ page was rendered for,
# or nothing.
#
#   bash scripts/weekly-rendered-week.sh <page> [<page> …]   # first readable page wins
#
# .github/workflows/deploy-prod.yml stamps it on the deployment as
# `--meta weeklyWeek=<week>` (2026-12-12, review of #690): /weekly/ is
# rendered at `vercel build` time, which is the week that matters — not the
# deployment's `created`, which a build straddling Monday midnight would get
# wrong. scripts/vercel-live-sha.sh --week reads it back; no stamp means no
# week, and no week means deploy-decide.sh's weekly rule stays silent.
#
# The label comes from the page's own `const weekLabel = '…'` (src/weekly.html).
set -u
for page in "$@"; do
  [ -r "$page" ] || continue
  week="$(sed -n "s/.*const weekLabel = '\([0-9][0-9][0-9][0-9]-W[0-9][0-9]\)'.*/\1/p" "$page" | head -n 1)"
  if [ -n "$week" ]; then printf '%s\n' "$week"; exit 0; fi
done
exit 0
