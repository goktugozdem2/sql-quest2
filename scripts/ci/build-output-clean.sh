#!/usr/bin/env bash
# Fails when `npm run build` changed committed build output.
#
# Run right after `npm run build` in CI. public/ is committed build output
# (CLAUDE.md), and the build is deterministic, so a rebuild of a commit must
# leave public/ and src/data/sitemap-lastmod.json exactly as committed. A
# diff means the commit changed a build input without committing the rebuild.
# That is how main's bundles lagged source from 12-13 to 12-16 (#740).
#
# Excluded: public/weekly/. `npm run build` never writes it; the deploy build
# renders it for the current ISO week (build:deploy), so it is date-dependent
# by design.
#
# The sitemap needs no exclusion: each generator removes its block and
# re-appends it in build order, so one build reaches a fixed point. The
# #640 reorder (decisions.md, 12-09) was a committed order that had not
# reached it yet.
set -euo pipefail

paths=(public/ src/data/sitemap-lastmod.json ':(exclude)public/weekly/')

changed=$(git status --porcelain --untracked-files=all -- "${paths[@]}")
if [ -z "$changed" ]; then
  echo "Build output matches the commit."
  exit 0
fi

echo "::error title=Build output is stale::npm run build changed committed files. Run npm run build and commit the result."
echo "$changed"
git --no-pager diff --stat -- "${paths[@]}" || true
exit 1
