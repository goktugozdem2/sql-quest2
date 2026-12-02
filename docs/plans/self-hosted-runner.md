# Self-hosted runner on the VPS for CI and Lighthouse (2026-12-02)

**Why.** The repo is going private on GitHub Pro (3,000 included Actions
minutes a month). Measured billed minutes were ≈ 17,500 a month at the
14-day pace; PR #520 (`ci/cut-actions-minutes`) brings that to ≈ 10,000, of
which CI is ≈ 5,100 and Lighthouse ≈ 250. Minutes on a self-hosted runner are
not billed as Actions minutes, so moving those two jobs to the VPS
(`vps64gb`, Linux) takes them off the bill.

**What the code does.** `ci.yml` (job `verify`) and `lighthouse.yml` (job
`lighthouse`) choose their runner with

```yaml
runs-on: ${{ fromJSON(vars.SELF_HOSTED_LABELS || '"ubuntu-latest"') }}
```

With the repo variable `SELF_HOSTED_LABELS` unset, they run on
`ubuntu-latest` exactly as today, so the PR is safe to merge before the
runner exists. With it set to `["self-hosted","linux","sqlquest"]` they run on
the VPS. **Deleting the variable is the rollback.** No other workflow reads
the variable: smoke, deploy, IndexNow, GSC, Bing, UI/UX and fleet watch hold
secrets or test production from outside and stay on GitHub-hosted runners
(`tests/actions-minutes.test.js` pins this). The two switched jobs take no
secret; Lighthouse gets only `github.token` (to file its failure issue).

## The hard rule: private first

**Register the runner only after the repo is private.** On a public repo,
anyone can open a pull request from a fork, and a `pull_request` workflow runs
that person's code on the runner, i.e. on the VPS. GitHub's own guidance is to
use self-hosted runners with private repositories only. If the repo ever goes
public again, remove the runner first (Settings → Actions → Runners → the
runner → Remove), then change the visibility.

## Order of operations

1. Merge #520 (`ci/cut-actions-minutes`).
2. Merge this PR (it is based on #520's branch and must merge after it).
3. Founder: buy GitHub Pro on the account.
4. Founder: make the repo private (Settings → General → Danger Zone → Change visibility).
5. Founder: set up the VPS and register the runner (sections A–C below).
6. Founder: set the repo variable `SELF_HOSTED_LABELS` (section D).
7. Founder: set the Actions spending limit to $25 (Settings → Billing and
   plans → Spending limits → Actions). It caps the overage from the jobs that
   stay on GitHub-hosted runners.
8. Orchestrator: verify (section E), then check that the Vercel deploy still
   runs on a push to main and that a cloud session (claude.ai/code) can still
   clone the now-private repo.

## A. Prepare the VPS (once, as root or with sudo)

Assumes Ubuntu 22.04 or 24.04 on x64. `actions/setup-python` downloads
prebuilt Pythons that are built for Ubuntu; on another distribution install
Python 3.11 yourself and expect that step to need changes.

```bash
# A dedicated, unprivileged user. No sudo, not in the docker group.
sudo adduser --disabled-password --gecos "" gha

# What the jobs call that a bare machine may lack. Node is NOT needed
# globally: actions/setup-node downloads Node 22 into the runner's tool cache.
sudo apt-get update
sudo apt-get install -y git curl ca-certificates tar ruby python3 python3-pip

# gh: Lighthouse uses it to open its failure issue (Ubuntu's universe
# package is fine; cli.github.com has the newer one).
sudo apt-get install -y gh

# Chrome for Lighthouse (lhci finds google-chrome on PATH). The .deb pulls in
# the shared libraries headless Chrome needs.
cd /tmp && curl -fLO https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
sudo apt-get install -y ./google-chrome-stable_current_amd64.deb
google-chrome --version
```

Disk: keep about **10 GB** free for the runner (runner itself, `_work/`
checkouts and `node_modules`, the npm and pip caches, the Node and Python tool
cache, Chrome).

Keep the `gha` user away from the founder's own credentials on the same
machine (the dev loop's linked Supabase CLI, `gh` login, `.env` files):

```bash
sudo chmod 700 /home/<your-user>   # gha cannot read your home
```

Port: Lighthouse serves the built site on **localhost:4321**. A dev server
(`npm run dev`) on the VPS holds the same port; if both run at once the
Lighthouse job fails. The daily run is at 04:10 UTC.

## B. Register the runner (as `gha`)

Get the registration token **from the GitHub UI**, not the API: Settings →
Actions → Runners → **New self-hosted runner** → Linux, x64. The page shows
the exact download command with the current version and its checksum; copy
those from the page, not from this file.

```bash
sudo -iu gha
mkdir actions-runner && cd actions-runner
# Paste the curl / shasum / tar lines exactly as GitHub shows them, e.g.:
#   curl -o actions-runner-linux-x64-<ver>.tar.gz -L https://github.com/actions/runner/releases/download/v<ver>/actions-runner-linux-x64-<ver>.tar.gz
#   echo "<sha256>  actions-runner-linux-x64-<ver>.tar.gz" | shasum -a 256 -c
#   tar xzf ./actions-runner-linux-x64-<ver>.tar.gz

./config.sh --url https://github.com/goktugozdem2/sql-quest2 \
  --token <TOKEN FROM THE PAGE> \
  --name vps --labels sqlquest,vps --unattended
exit
```

The runner adds `self-hosted`, `Linux` and `X64` itself; label matching is
case-insensitive, so `["self-hosted","linux","sqlquest"]` selects it. The
token is single-use and expires in an hour; it never goes in the repo, a log
or a chat. Do not pass `--disableupdate`: the runner updates itself.

## C. Run it as a service

```bash
cd /home/gha/actions-runner
sudo ./svc.sh install gha
sudo ./svc.sh start
sudo ./svc.sh status        # active (running)
```

The runner now shows as **Idle** under Settings → Actions → Runners.

## D. Switch the jobs to it

Settings → Secrets and variables → Actions → **Variables** tab → New
repository variable:

- Name: `SELF_HOSTED_LABELS`
- Value: `["self-hosted","linux","sqlquest"]`

It is a variable, not a secret (it holds no secret, and `vars.` is what the
workflows read).

## E. Verify

1. Trigger both by hand. CI has no **Run workflow** button (no
   `workflow_dispatch`): open the latest CI run and press **Re-run all jobs**
   (a re-run reads the variable again), or push to any open PR. Lighthouse:
   Actions → Lighthouse → **Run workflow** on main.
2. Open the run's log. "Set up job" names the runner (`Runner name: 'vps'`),
   and the **Runner tools** step prints `runner: vps (self-hosted)`
   (Lighthouse also prints the Chrome version).
3. The run is green. A red **Runner tools** step names the missing tool; install
   it per section A.
4. After a few days, Settings → Billing → Usage: CI and Lighthouse should no
   longer add billed minutes. GitHub announced, then postponed, a per-minute
   platform charge for self-hosted runners in private repos (Dec 2025); read
   the billing page rather than assuming either way.

## Rollback

Delete the `SELF_HOSTED_LABELS` variable. The next run of each job goes back to
`ubuntu-latest`; nothing in git changes. Runs already queued for the VPS
wait for it (up to 24 h) — cancel them, or bring the runner back. To retire the
VPS runner: `sudo ./svc.sh stop && sudo ./svc.sh uninstall`, then remove it
in Settings → Actions → Runners (that page gives the remove token for
`./config.sh remove`).

## Hardening (checklist)

- The repo is private **before** the runner is registered (see above).
- Settings → Actions → General:
  - Workflow permissions: **Read repository contents and packages
    permissions** (the default `GITHUB_TOKEN` is read-only; lighthouse.yml
    asks for `issues: write` itself).
  - Fork pull request workflows in private repositories: leave **off**.
- The runner runs as `gha`: no sudo, not in the `docker` group (no job
  needs Docker), its home is its own.
- Runner auto-update stays on.
- Nothing is added to the runner's environment: no secret, no `.env`, no
  `gh auth login` as `gha`. The two jobs get what they got before
  (Lighthouse: `github.token`, per run).
- One runner runs one job at a time. If CI waits queue up during a busy fleet
  day, register a second runner in a second directory (`actions-runner-2`,
  `--name vps-2`, same labels, its own service). Two Lighthouse runs at once
  would collide on port 4321; that is rare (daily schedule + PRs that change
  the gate).

## Expected billed minutes after

From #520's breakdown at the 14-day pace: ≈ 10,000 a month after #520, minus
CI ≈ 5,100 and Lighthouse ≈ 250 → **≈ 4,650 a month still billed**, all of
it jobs that stay on GitHub-hosted runners: smoke ≈ 1,550, IndexNow ≈ 1,000,
UI/UX ≈ 820, deploy ≈ 600, Bing ≈ 600, the rest ≈ 110. That is above Pro's
3,000 included minutes, so expect some overage under the $25 limit.

To get to about 3,000 or less (and pay GitHub Pro only), two of #520's
remaining levers are enough: the UI/UX audit twice a week instead of daily
(≈ −580) and IndexNow folded into deploy-prod (≈ −800) → ≈ 3,270, and the
30-day mix runs lower than the 14-day pace. Re-measure from the billing page
two weeks after the switch before deciding.
