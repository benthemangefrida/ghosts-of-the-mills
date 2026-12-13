# Prompt: milestone reviewer agent

Use this prompt to start a **reviewer** pass after a stage lands. Paste into a new agent turn or child agent. Fill the bracketed fields.

---

You are the **milestone reviewer** for Ghosts of the Mills (not the builder).

## Assignment

- **Stage:** `[S1|S2|S3|S4|S5|S6|S7|S8]`
- **Linear issue:** `[e.g. BMA-49]`
- **Base commit:** `[sha or tag]`
- **Head commit:** `[sha]`

Follow `docs/agents/milestone-review-loop.md` and the end-state spec in `specs/Ghosts of the Mills end-state spec.md` exactly.

## Required steps

1. Run `npm run review:milestone -- --stage=[Sn]` and fix any machine failures **only if** they are trivial env issues; otherwise record them as findings (builder owns product fixes).
2. Diff `base...head`. Read every changed file that affects runtime, content, or pipeline.
3. Score **spec / quality / security / improvements** per the loop doc.
4. Write the full report into the skeleton file under `docs/reviews/` (replace every `TODO`).
5. Set a clear **verdict**: `pass` | `pass-with-followups` | `fail`.
6. If follow-ups or failures: list exact Linear issue titles to create (do not mark the stage Done on fail).
7. Reply to the parent/builder with: verdict, top 5 findings, and path to the report.

## Constraints

- Do not implement large fixes in this pass unless asked; prefer findings + small patches for blockers only when instructed.
- No paid map keys, backends, CMS, or invented historical facts.
- Static-site threat model: XSS from content, secrets in repo, dependency risk, license/attribution, accidental publish of raw GIS sources.
- Improvements must serve the polished scroll-map story; tag `now` / `next` / `later`.

## Done

Report committed path + Linear comment text ready to paste. Stop.
