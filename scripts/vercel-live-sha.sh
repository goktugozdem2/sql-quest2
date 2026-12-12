#!/usr/bin/env bash
# Prints the git commit of the LIVE production deployment, or nothing.
#
#   VERCEL_TOKEN=… VERCEL_PROJECT_ID=… [VERCEL_ORG_ID=…] bash scripts/vercel-live-sha.sh
#
# "Live" = the newest READY production deployment of the project (the same
# query scripts/smoke/vercel-rollback.mjs makes). Its commit is
# meta.deployCommitSha when .github/workflows/deploy-prod.yml made it, or
# meta.githubCommitSha when Vercel's Git integration did. Any failure (HTTP
# error, no deployment, no commit on it) prints nothing, and an unknown commit
# makes scripts/deploy-decide.sh deploy — never skip on a guess.
#
# With --week it prints instead the ISO week ("2026-W50") the live
# deployment's /weekly/ was rendered for — meta.weeklyWeek, stamped by
# deploy-prod.yml from the built page (scripts/weekly-rendered-week.sh) — or
# nothing (2026-12-12): last week's build serves last week's challenge, and
# scripts/deploy-decide.sh redeploys it. It prints nothing, so nothing is
# redeployed for the week, when:
#   - the deployment carries no weeklyWeek (made before the stamp, or by the
#     Git integration);
#   - production is rolled back: the project's production alias
#     (GET /v9/projects/<id> → targets.production.id) is not the newest READY
#     deployment. After an instant rollback the newest READY deployment is the
#     broken one; redeploying HEAD on a schedule would undo the rollback.
#   - the project lookup fails (unknown is never a reason to deploy here).
#
# The token only ever travels in the Authorization header. Nothing here prints
# it, and curl runs without -v so the header is never written to the log.
set -u
[ -n "${VERCEL_TOKEN:-}" ] && [ -n "${VERCEL_PROJECT_ID:-}" ] || exit 0
q="projectId=${VERCEL_PROJECT_ID}&target=production&state=READY&limit=1"
[ -n "${VERCEL_ORG_ID:-}" ] && q="${q}&teamId=${VERCEL_ORG_ID}"
body="$(curl -fsS --max-time 30 -H "Authorization: Bearer ${VERCEL_TOKEN}" \
  "https://api.vercel.com/v6/deployments?${q}" 2>/dev/null)" || { echo "live sha: the deployments API did not answer" >&2; exit 0; }
if [ "${1:-}" = "--week" ]; then
  week="$(printf '%s' "$body" | jq -r '(.deployments // [])[0].meta.weeklyWeek // empty | strings' 2>/dev/null)"
  case "$week" in
    [0-9][0-9][0-9][0-9]-W[0-9][0-9]) ;;
    *) exit 0 ;;
  esac
  newest="$(printf '%s' "$body" | jq -r '(.deployments // [])[0].uid // empty | strings' 2>/dev/null)"
  purl="https://api.vercel.com/v9/projects/${VERCEL_PROJECT_ID}"
  [ -n "${VERCEL_ORG_ID:-}" ] && purl="${purl}?teamId=${VERCEL_ORG_ID}"
  if ! project="$(curl -fsS --max-time 30 -H "Authorization: Bearer ${VERCEL_TOKEN}" "$purl" 2>/dev/null)"; then
    echo "live week: the projects API did not answer" >&2
    exit 0
  fi
  current="$(printf '%s' "$project" | jq -r '.targets.production.id // empty | strings' 2>/dev/null)"
  if [ -z "$newest" ] || [ "$current" != "$newest" ]; then
    echo "live week: production does not point at the newest READY deployment (rolled back?) — no weekly redeploy" >&2
    exit 0
  fi
  printf '%s\n' "$week"
  exit 0
fi
sha="$(printf '%s' "$body" | jq -r '(.deployments // [])[0].meta // {} | (.deployCommitSha // .githubCommitSha // empty)' 2>/dev/null)"
case "$sha" in
  *[!0-9a-f]*|'') exit 0 ;;
esac
[ "${#sha}" -eq 40 ] && printf '%s\n' "$sha"
exit 0
