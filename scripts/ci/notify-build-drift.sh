#!/usr/bin/env bash
# Drift notice for CI's "Build output is committed" step (push to main only).
# One open issue labelled build-drift; later drift comments on it instead of
# opening another. GitHub emails the repo's watchers on both.
# Model: scripts/gsc/notify-failure.sh.
# Usage: notify-build-drift.sh "<run url>"   (run after npm run build)
set -euo pipefail
run_url="$1"
title="Committed build output lags source on main"
files=$(git status --porcelain --untracked-files=all -- public/ src/data/sitemap-lastmod.json ':(exclude)public/weekly/' | sed 's/^/    /')
count=$(printf '%s\n' "$files" | grep -c . || true)
sha=$(git rev-parse --short HEAD)
body="Run: $run_url ($(date -u +%Y-%m-%dT%H:%MZ)), main at $sha.

\`npm run build\` changed $count committed file(s). A merge changed a build input without committing the rebuild. Production is not affected (deploy-prod.yml builds from source). Fix: a \`chore(build)\` PR with \`npm run build\` output only (the #740 pattern).

$files

Reverse rule (orchestrator 2026-12-16): drift twice within 30 days after #740 makes this a PR gate."
gh label create build-drift --color B60205 --description "Committed public/ lags source on main" 2>/dev/null || true
existing=$(gh issue list --label build-drift --state open --search "\"$title\" in:title" --json number --jq '.[0].number // empty')
if [ -n "$existing" ]; then
  gh issue comment "$existing" --body "$body"
else
  gh issue create --title "$title" --label build-drift --body "$body"
fi
