# Agent instructions — Ghosts of the Mills

## Product source of truth

- End-state spec: `specs/Ghosts of the Mills end-state spec.md`
- Tasks: Linear project **Ghosts of the Mills** (stages S1–S8 / BMA-49…BMA-56)
- Content truth: `content/sites.json` (never invent facts, years, or certainty)

## Required gate: milestone review loop

**After every major milestone (S1–S8) is claimed done, and before starting the next stage, run the agentic review loop.**

Full process: [`docs/agents/milestone-review-loop.md`](docs/agents/milestone-review-loop.md)  
Agent prompt: [`docs/agents/prompts/milestone-review.md`](docs/agents/prompts/milestone-review.md)

```bash
npm run review:milestone -- --stage=S1
# then complete the agent review pass using the prompt above
```

Do not mark the Linear stage issue Done until the review report’s **verdict** is `pass` or `pass-with-followups` and blocking findings are filed or fixed.

## Stack constraints (from spec)

- Static site only: Vite + TypeScript + Svelte + MapLibre
- No backend, CMS, accounts, or paid API keys
- Every shipped fact and photo needs sources / credit / rights
- Prefer high-level map motion quality and honest location confidence

## Token-light navigation (graphify)

A project knowledge graph lives in `graphify-out/` (~**11× fewer tokens** per question vs reading the corpus naively).

**Before bulk-reading source or the end-state spec**, prefer:

```bash
graphify query "<question>" --budget 1500
graphify explain "<node label>"
graphify path "<A>" "<B>"
```

Open `graphify-out/graph.html` for a visual map; skim `graphify-out/GRAPH_REPORT.md` for god nodes and bridges.

After meaningful code/doc changes:

```bash
/graphify --update          # or: graphify extract + rebuild
# code-only: AST path needs no LLM
```

Do not re-ingest the whole tree on every turn. Query first; open files only for the cited `source_location`s.
