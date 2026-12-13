# Agentic milestone review loop

Run this loop **after each major build stage (S1–S8)** before starting the next stage. It is a gate, not a nicety.

## Purpose

1. **Confirm quality** — the stage’s done criteria and automated checks hold.
2. **Check security** — no secrets, unsafe deps, XSS/injection paths, paid keys, or data leakage.
3. **Suggest improvements** — features, UX, a11y, perf, and maintainability that fit the end-state spec (not scope creep).

## When it triggers

| Trigger | Action |
| --- | --- |
| Stage issue moved toward Done (BMA-49…BMA-56) | Run full loop for that stage |
| PR that closes a stage | Loop must pass before merge |
| Owner says “milestone done” / “ship S_n” | Loop first, then celebrate |

Parallel research stages (S2/S3 alongside S4) each get their own review when *that* stage finishes.

## Roles

- **Builder agent** — implements the stage; must not self-certify alone.
- **Reviewer agent** — separate pass (same conversation only if a fresh review prompt is used and builder work is treated as frozen). Prefer a dedicated child agent or a clean review turn.
- **Owner** — resolves product judgment calls (journey list, epilogue, voice); not required for pure eng/security findings.

## Loop (do in order)

```text
1. FREEZE   → note stage id, commit SHA, Linear issue
2. MACHINE  → npm run review:milestone -- --stage=Sn
3. SPEC     → map stage acceptance criteria; prove each met or gap
4. QUALITY  → code health, tests, perf budget impact
5. SECURITY → threat pass for this stage’s surface area
6. IMPROVE  → ranked suggestions (in-scope vs later)
7. VERDICT  → pass | pass-with-followups | fail
8. RECORD   → write report, comment Linear, open follow-up issues
9. UNBLOCK  → only then start Sn+1 (or fix and re-run from 2)
```

### 1. Freeze

Capture:

- Stage: `S1`…`S8`
- Linear issue id (e.g. `BMA-49`)
- Base commit (start of stage) and head commit
- Changed paths (`git diff --stat base...head`)

Do not keep editing while reviewing. If fixes are required, leave review mode, fix, re-run from step 2.

### 2. Machine checks

```bash
npm run review:milestone -- --stage=S1
```

This writes a skeleton under `docs/reviews/` and runs:

- `npm run check`
- `npm run validate`
- `npm run build`
- dependency / secret greps (lightweight)
- stage-specific file presence checks

Machine green is necessary but not sufficient.

### 3. Spec alignment

Read the stage section in `specs/Ghosts of the Mills end-state spec.md` and the Linear issue **Done when**.

For each acceptance bullet: `met` | `partial` | `not-met` | `n/a` with evidence (path, command, screenshot note).

Stage cheat-sheet:

| Stage | Focus |
| --- | --- |
| S1 | Map download/reuse, tiles, overlay ±30 m at Point + two bridges, free basemap |
| S2 | Full list transcription, locations + confidence, count matches printed lists |
| S3 | Sources filled, journey proposal, **owner sign-off** |
| S4 | Pinned map, cards, fly-to, rail, deep links; smooth 3-site phone scroll |
| S5 | Scroll cross-fade + swipe; no fight; reduced-motion toggle |
| S6 | Stories ≤90 words, photo rights/credits, validate green |
| S7 | Explore unlock, filters, search, summary counts, list view |
| S8 | a11y, perf budgets, e2e journey, credits as-of, deploy |

### 4. Quality review

Inspect the stage diff:

- Types sound; no `any` escape hatches without reason
- Svelte reactivity / lifecycle cleanup (map listeners, observers)
- Scroll and map code does not hijack scroll or trap the back button
- Content rules: empty `sources` / photo `credit`/`rights` cannot ship
- Bundle impact vs 400 KB JS gzip budget (flag regressions early)
- Tests added or updated when behavior is assertable
- Dead code, duplicate logic, unclear names

### 5. Security review

Project-specific threat model (static story site):

| Area | Look for |
| --- | --- |
| Secrets | API keys, tokens, `.env` committed, Mapbox/Google paid keys |
| Supply chain | unexpected deps, install scripts, lockfile drift |
| XSS | `{@html`, unsanitized `sites.json` strings into HTML, URL injection in deep links |
| Path / pipeline | pipeline scripts writing outside work dirs; command injection on file paths |
| Privacy | analytics, trackers, third-party beacons without need |
| Licensing | photo/map reuse terms violated; missing attribution |
| Hosting | directory listing of `pipeline/raw`, source GeoTIFF exposed publicly |

Severity: `blocker` (must fix before next stage) · `high` · `medium` · `low` · `info`

### 6. Improvement suggestions

Propose only what advances the end-state experience. Tag each:

- `now` — cheap, high value, still in this stage’s spirit
- `next` — natural fit for an upcoming stage
- `later` — post-v1 / polish backlog

Cover: motion feel, mobile bottom sheet, a11y, explore UX, content tooling, tile pipeline ergonomics, CI.

Do **not** suggest backends, accounts, CMS, 3D terrain (v1 non-goal), or paid map services.

### 7. Verdict

| Verdict | Meaning |
| --- | --- |
| `pass` | Stage done criteria met; no blocker/high security issues |
| `pass-with-followups` | Done criteria met; non-blocking issues filed in Linear |
| `fail` | Missing done criteria or blocker/high security issue remains |

`fail` → fix → re-run loop. Do not start the next stage.

### 8. Record

1. Complete the report file created by `review:milestone` in `docs/reviews/`.
2. Comment on the Linear stage issue with verdict + link/path to report.
3. Create Linear issues for each `now`/`next` follow-up (labels: stage + Bug/Improvement/Feature).
4. Commit the report with the stage (or immediately after).

### 9. Unblock

Only after `pass` or `pass-with-followups`:

- Mark stage Linear issue Done
- Start next stage (respect blockers: S1 before S4; S3 owner gate before S6)

## Anti-patterns

- Reviewer rubber-stamping their own large diff without a structured pass
- Skipping security because “it’s only a static site”
- Expanding scope into non-goals under the guise of “improvements”
- Marking Linear Done before the report exists
- Inventing historical facts during content review

## Output location

```
docs/reviews/YYYY-MM-DD-S{n}-{short-slug}.md
```

Template is embedded in `pipeline/milestone-review.mjs` and filled by the reviewer agent.
