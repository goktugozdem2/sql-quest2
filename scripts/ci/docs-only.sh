#!/usr/bin/env bash
# Is this pull request docs-only? (ci.yml, 2026-12-02)
#
# Reads changed file names on stdin, one per line. Prints `true` when every one
# is under docs/ or is a Markdown file at the repo root (BACKLOG.md, CLAUDE.md,
# README.md, …); otherwise `false`. An empty list is `false`: when the diff
# cannot be read, CI runs in full.
#
# What a docs-only PR still runs in ci.yml: the WHOLE vitest suite. 22 test
# files read docs/ or a root .md (ledger, metrics, flag queue, fleet skills,
# reads behind the alternatives and company pages; found by deleting every
# docs file and running the suite), so a docs PR can break a test and is never
# waved through. What it skips: lint (src/utils/ and tests/ only), the build,
# its validation, the bundle budget and the Python A/B tests — none of them
# reads a file this predicate accepts. tests/actions-minutes.test.js walks the
# build chain and its imports and fails on any docs/ or root .md path in it.
#
# Markdown below the root (src/llms.template.md, scripts/agent/tasks/*.md) is
# NOT docs here: the build and the agent tasks read it.
set -euo pipefail
files=$(grep -v '^$' || true)
if [ -n "$files" ] && ! printf '%s\n' "$files" | grep -Ev '^(docs/|[^/]+\.md$)' >/dev/null; then
  echo true
else
  echo false
fi
