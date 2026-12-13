# Review current main in Claude Desktop

Use the **Code** tab in the Claude desktop application with a **Local** environment and this repository's folder.
This is not the ordinary Chat tab, a cloud session, or an offline model.
The desktop app includes Claude Code; a separate `claude` CLI installation is not required.
Access to the Code tab depends on your Claude plan and organization policy.
See Anthropic's [desktop quickstart](https://code.claude.com/docs/en/desktop-quickstart) if the tab is unavailable.

## Prepare your local checkout

Use Git and Node.js 24 with npm for the repository checks.
Run these commands from the repository root in your terminal, not in Claude's prompt box.

1. Inspect your checkout:

   ```bash
   git remote -v
   git status --short --branch
   ```

   Confirm that this is `benthemangefrida/ghosts-of-the-mills`.
   If there are local changes, stop and preserve them before switching branches; do not discard them for this review.

2. Update main and record the exact review target:

   ```bash
   git switch main
   git pull --ff-only
   git rev-parse HEAD
   ```

   Keep the printed commit SHA with the review findings.
   Do not change branches or pull new commits during the review.
   This workflow reviews the current tracked tree, not an empty `main...main` diff.

3. Install the locked dependencies and collect the baseline:

   ```bash
   npm ci
   npm run check
   npm run validate
   npm run build
   ```

   Keep failures and warnings as review evidence; do not ask Claude to repair them during this findings-only pass.
   `check` runs Svelte/TypeScript checks, `validate` checks content, and `build` produces `dist/`.
   There is no separate lint or formatter script.

4. Optional journey checks:

   ```bash
   npx playwright install chromium
   npm test
   ```

   These commands download a browser and run a local Vite server.
   Follow [tests/README.md](../../tests/README.md) for coverage limits.
   The tests use a deterministic basemap and abort historic tile requests; a pass does not prove imagery or overlay alignment.
   Record any generated test reports as untracked artifacts, not source changes.
   If you skip these checks, say so in the review.

Historic tiles are gitignored and are not supplied by cloning or installing dependencies.
Use [pipeline/raw/SOURCES.md](../../pipeline/raw/SOURCES.md) and the [development instructions](../../README.md#develop) if you need imagery verification.
Do not download or regenerate GIS assets just to perform a source review.
No API key or `.env` file is required for the documented baseline checks.

## Open the review session

1. In Claude Desktop, open **Code**, choose **Local**, and select the repository root containing `package.json` and `CLAUDE.md`.
2. Check the session's actual branch and commit, especially if Desktop uses a separate worktree.
   Its HEAD must match the recorded main SHA; record the worktree branch name even if it is not `main`.
3. Use **Plan** mode for the findings-only pass rather than accepting edits automatically.
   If the app has different controls, use its approval-based mode and decline file changes.
   These instructions are not a filesystem permission boundary.
4. Ask Claude to confirm it has read `CLAUDE.md` and the imported `AGENTS.md` before reviewing.
   The entrypoint uses Claude's [documented instruction import syntax](https://code.claude.com/docs/en/memory#import-additional-files) to keep project rules in one place.
5. Paste the prompt below and provide the captured SHA and baseline output.
   Do not use a default branch-diff review when you intend to review all of main.

## Findings-only prompt

```text
Review the entire tracked Ghosts of the Mills repository at the main commit
SHA I provide, even if your worktree has a different branch name.
First report your branch, HEAD SHA, and working-tree status.
If HEAD differs or tracked files have local changes, stop.
List untracked generated reports separately and leave them alone.
Confirm that you read CLAUDE.md and AGENTS.md.

This is a review, not an implementation task. Do not edit tracked files,
apply fixes, install dependencies, regenerate assets or the knowledge graph,
write review reports, commit, push, open a PR, or change Linear.
Use the baseline outputs I provide. Ask before running further commands
that install software, create files, or start a server.

Use AGENTS.md to locate the product spec and content source of truth.
If graphify is installed, query it before bulk reading and verify its
references against source. If unavailable, use targeted file reads.
Review authored source, tests, content, and pipeline scripts; do not spend
the pass reading node_modules, dist, generated tiles, or generated graph
files as though they were product source.

Check correctness, Svelte lifecycle cleanup, scrolling and browser history,
deep links, keyboard access, reduced motion, content URL/HTML safety,
dependency and pipeline risks, and source/photo rights and location
confidence. Distinguish unfinished milestone work from regressions.
Never turn example spec values or unsupported historical claims into facts.

Return findings in severity order. For each, give path:line, the failing
scenario, impact, source evidence, and a concise suggested correction.
Separate confirmed defects from questions and optional improvements.
List checks run and their outcomes, checks skipped, and evidence limits.
Do not claim visual, performance, geographic alignment, or milestone
acceptance from static inspection or a green build alone.
If no defects are found, say so and state the remaining risks.
Finish by reporting working-tree status and any generated artifacts.
```

A general code review does not complete an S1–S8 milestone.
For a milestone acceptance review, separately follow the [milestone review loop](milestone-review-loop.md) with its stage, Linear issue, frozen base/head, machine gate, and structured report.
Do not mark a milestone complete or unblock S6 without its required owner approval.
