# Continuous integration (CI)

`.github/workflows/ci.yml` runs on every pull request and on every push to `main`. One job, `check`, installs dependencies with `npm ci` and runs lint, the Prettier format check, the TypeScript type check, and the tests with the 95% coverage threshold. It is the same as `npm run check` on your Mac.

## Reading a failed check
Open the PR, click **Details** next to the failing `check` run, and expand the red step. The step names match the commands: `Lint` is `npm run lint`, and so on. Reproduce it locally with the same command, fix it, and push; CI runs again.

## Make the check required (branch protection)
Do this once, after this PR is merged and the workflow has run at least once (GitHub only offers checks it has already seen). It needs your repository admin rights, so Claude can't do it for you.

1. On GitHub open the repository, then **Settings** > **Branches** (or **Rules** > **Rulesets**).
2. **Add branch ruleset** (or **Add classic branch protection rule**) targeting `main`.
3. Turn on **Require a pull request before merging**.
4. Turn on **Require status checks to pass**, then search for and add **check**.
5. Optionally turn on **Require branches to be up to date before merging**, and **Block force pushes**.
6. Save.

From then on the **Merge** button stays disabled until `check` is green.

Also turn on **secret scanning** and **push protection** under **Settings** > **Code security**, before the Supabase keys arrive in the sign-in PR.

Using the command line instead (run inside the repo as its admin; `gh` fills in `{owner}` and `{repo}` from the checkout). This version also applies the rules to admins and blocks force pushes:

```bash
gh api -X PUT repos/{owner}/{repo}/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["check"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "allow_force_pushes": false
}
JSON
```
