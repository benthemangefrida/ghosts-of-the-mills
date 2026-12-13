# Prompt: Warp Factory, S3 kickoff

Paste everything below the line into a new chat with the Factory foreman, or into a comment on BMA-51 that mentions the Warp app. Part 1 applies to any stage and can also live in the worker's shared instructions; Part 2 is specific to S3.

---

## Part 1: How to work on this project without stalling

This is a one-person project. The owner is often away for hours and reads results in batches. The last S3 run produced an approved plan and then stopped on a single question about one journey stop, while research on 54 other records that did not depend on the answer sat untouched. What helps the owner is finished, checkable work waiting when they return, with decisions written down, not a queue of questions.

**Sort every open question into one of three kinds before you stop for it.**

1. *A fact.* Settle it yourself from the primary source and cite it. For this project the printed 1879 sheet outranks anything already in the repository, including `content/sites.json`.
2. *A reversible choice.* Use the default written in the plan or the issue. If there is none, take the option that is easiest to undo, and record it under a "Decisions taken" heading in the pull request. Do not ask.
3. *An owner decision.* Only these: changing which works are in the journey or their order beyond the written rule, epilogue content, card voice, photo rights, deploying or making anything public, and closing a stage issue. Ask once, as a comment on the specific sub-issue, with your recommendation and what you are doing in the meantime. Then carry on with everything that does not depend on the answer.

**One question never pauses a stage.** If a sub-issue truly cannot proceed, leave it with its question and move to the next sub-issue that can.

**A pull request is the approval surface.** The plan is already approved. Do not ask for approval of an approach, a scope or a plan before starting, and do not open pull requests that contain only a plan or a proposal. Milestone review reports are the one exception.

**Do not wait for merges.** If a dependency's pull request is open but not merged, branch from its head and open a stacked pull request that says which one it sits on.

**Missing tools are not blockers.** Note the gap in one line and use the fallback:

- `graphify` not installed: read `graphify-out/GRAPH_REPORT.md` and the files you need.
- No GeoTIFF or 1879 tiles in the environment: run `npm run tiles:fetch` to download the prebuilt tiles. If that fails (network policy), the tests stub tile requests; say the overlay was not visually checked and do not hold work for it.
- A web source refuses automated access: record it under `checked` and try another source.

**Stop and ask only when** the next step needs a credential or a paid service, would delete or overwrite someone else's work, would publish or deploy, or two primary sources contradict each other about a journey stop and the issue gives no rule for it.

**Keep Linear quiet and accurate.**

- The sub-issue is the contract. Do not rewrite issue descriptions; post one comment of five lines or fewer when you open a pull request: what changed, decisions taken, what is unresolved.
- Move a sub-issue to In Review when its pull request opens. Never mark anything Done, never merge, and leave the parent issue's status alone.
- Check for duplicate or overlapping work once per run, not once per task.

**Research has a budget and an honest exit.** For each record, stop at the first sufficient source or after six sources checked. "Unresolved, with the sources checked" is a complete result. Never fill a field to make a table look finished, and never infer a present-day occupant from where a marker sits.

## Part 2: S3 assignment

Repository: `benthemangefrida/ghosts-of-the-mills`. Parent issue: BMA-51. Read `AGENTS.md` and `specs/S3 research and journey proposal.md` (revision 2) first; the plan's Decisions table holds defaults D1–D6, which you apply without asking.

Work the sub-issues in this order. Each one states its own acceptance criteria and defaults.

| Step | Issues | Notes |
| --- | --- | --- |
| 1 | BMA-62 | Correct row 13 to Glenwood and transcribe "When Built". Nothing else can start cleanly before this. |
| 2 | BMA-63 and BMA-68, in parallel | Ledger and checks proven on one record; place the 14 journey stops. |
| 3 | BMA-64, 65, 66, 67 and BMA-69, in parallel | Four research batches, each writing only its own ledger files; journey activation. Give the research batches to researcher workers. |
| 4 | BMA-70 | The missing S2 review. Any time after step 1. |
| 5 | BMA-71 | S3 milestone review by a fresh reviewer, after everything above. |

Rules specific to this stage:

- One pull request per sub-issue, titled with its issue id. Run `npm run validate`, `npm run check`, `npm run build` and `npm test` before opening it.
- Research tasks write `content/research/<id>.json` and run the apply step. They never hand-edit research fields in `content/sites.json`. On a conflict in `sites.json`, rebase and re-run the apply step.
- Stop 14 follows default D2: Glenwood is activated only if BMA-68 places it with a stated basis; otherwise the journey ships with 13 stops. Either way, say which happened at the top of the BMA-69 pull request. Do not ask first and do not choose a replacement.
- Merging the BMA-69 pull request is the owner's sign-off for S3. It is the only approval this stage needs.
- Out of scope: S6 stories and photos, epilogue records, camera tuning, new dependencies, loosening the validator's map extent, and changes to runtime components outside BMA-69.
- Always pass `--base` to `npm run review:milestone`; its default compares against the previous commit only.

When the run ends, post one summary comment on BMA-51: a table of sub-issue, pull request, state and one-line result, followed by a single list of any owner questions, each with the default you applied in the meantime.
