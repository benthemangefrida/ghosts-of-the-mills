# Graph Report - mill_ghosts  (2026-12-13)

## Corpus Check
- Corpus is ~7,928 words - fits in a single context window. You may not need a graph.

## Summary
- 140 nodes · 169 edges · 10 communities (8 shown, 2 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 16 edges (avg confidence: 0.83)
- Token cost: 12,000 input · 3,500 output

## Community Hubs (Navigation)
- Package Dependencies
- Agent Review Gate
- Content Validation Pipeline
- TS Node Config
- Milestone Review Script
- Story Experience Model
- TS App Config
- npm Scripts
- TS Project Refs

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 15 edges
2. `compilerOptions` - 10 edges
3. `End-state Spec` - 9 edges
4. `main()` - 8 edges
5. `scripts` - 7 edges
6. `Guided Journey` - 7 edges
7. `Milestone Review Loop` - 7 edges
8. `main()` - 5 edges
9. `Scroll-driven Story Experience` - 5 edges
10. `AGENTS.md Gate` - 5 edges

## Surprising Connections (you probably didn't know these)
- `main()` --implements--> `sites.json Data Model`  [INFERRED]
  pipeline/validate-sites.mjs → specs/Ghosts of the Mills end-state spec.md
- `src/lib/card` --implements--> `Guided Journey`  [INFERRED]
  README.md → specs/Ghosts of the Mills end-state spec.md
- `src/lib/scroll` --implements--> `Guided Journey`  [INFERRED]
  README.md → specs/Ghosts of the Mills end-state spec.md
- `Project README` --references--> `End-state Spec`  [EXTRACTED]
  README.md → specs/Ghosts of the Mills end-state spec.md
- `src/lib/explore` --implements--> `Explore Mode`  [INFERRED]
  README.md → specs/Ghosts of the Mills end-state spec.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Four-part visitor experience** — specs_ghosts_of_the_mills_end_state_spec_opening, specs_ghosts_of_the_mills_end_state_spec_guided_journey, specs_ghosts_of_the_mills_end_state_spec_epilogue, specs_ghosts_of_the_mills_end_state_spec_explore_mode [EXTRACTED 1.00]
- **Content shipping integrity** — specs_ghosts_of_the_mills_end_state_spec_sites_json, pipeline_validate_sites_main, content_sites_json_file, specs_ghosts_of_the_mills_end_state_spec_anti_goals [INFERRED 0.85]
- **Agentic review gate system** — agents_agents_md, docs_agents_milestone_review_loop, agents_prompts_milestone_review, pipeline_milestone_review, agents_milestone_review_verdict [EXTRACTED 1.00]

## Communities (10 total, 2 thin omitted)

### Community 0 - "Package Dependencies"
Cohesion: 0.10
Nodes (22): devDependencies, playwright@^1.66.0, svelte@^5.59.1, svelte-check@^4.7.8, @sveltejs/vite-plugin-svelte@^7.3.1, @tsconfig/svelte@^5.0.9, @types/node@^26.6.6, typescript@~6.0.3 (+14 more)

### Community 1 - "Agent Review Gate"
Cohesion: 0.11
Nodes (18): AGENTS.md Gate, Machine Review Gate, Static-site Threat Model, Review Verdict, Reviewer Agent Prompt, Milestone Review Loop, Graphify Token Reduction, Linear Project Ghosts of the Mills (+10 more)

### Community 2 - "Content Validation Pipeline"
Cohesion: 0.14
Nodes (11): candidates, OUT, CONFIDENCE, EXTENT, FATES, main(), ROOT, SITES_PATH (+3 more)

### Community 3 - "TS Node Config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 4 - "Milestone Review Script"
Cohesion: 0.21
Nodes (14): git(), listFiles(), main(), npmScript(), packageBudgetNote(), parseArgs(), REVIEWS, ROOT (+6 more)

### Community 5 - "Story Experience Model"
Cohesion: 0.13
Nodes (15): Deep Links, Epilogue Chapter, Explore Mode, Guided Journey, Plain List View A11y, Opening, Progress Rail, Scroll-driven Story Experience (+7 more)

### Community 6 - "TS App Config"
Cohesion: 0.14
Nodes (13): @tsconfig/svelte/tsconfig.json, compilerOptions, allowArbitraryExtensions, allowJs, checkJs, module, moduleDetection, noEmit (+5 more)

### Community 7 - "npm Scripts"
Cohesion: 0.29
Nodes (7): scripts, build, check, dev, preview, review:milestone, validate

## Knowledge Gaps
- **16 isolated node(s):** `@tsconfig/svelte/tsconfig.json`, `Opening`, `Epilogue Chapter`, `Progress Rail`, `Deep Links` (+11 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 74 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `playwright` connect `Package Dependencies` to `Content Validation Pipeline`?**
  _High betweenness centrality (0.238) - this node is a cross-community bridge._
- **What connects `@tsconfig/svelte/tsconfig.json`, `Opening`, `Epilogue Chapter` to the rest of the system?**
  _16 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.10461538461538461 - nodes in this community are weakly interconnected._
- **Why does `End-state Spec` connect `Agent Review Gate` to `Content Validation Pipeline`, `Story Experience Model`?**
  _High betweenness centrality (0.191) - this node is a cross-community bridge._
- **Should `Agent Review Gate` be split into smaller, more focused modules?**
  _Cohesion score 0.11067193675889328 - nodes in this community are weakly interconnected._
- **Why does `main()` connect `Content Validation Pipeline` to `Milestone Review Script`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **Should `Content Validation Pipeline` be split into smaller, more focused modules?**
  _Cohesion score 0.13970588235294118 - nodes in this community are weakly interconnected._