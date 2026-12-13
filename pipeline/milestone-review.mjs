#!/usr/bin/env node
/**
 * Machine half of the agentic milestone review loop.
 * Runs automated gates and writes a report skeleton for the reviewer agent.
 *
 * Usage: npm run review:milestone -- --stage=S1
 *        node pipeline/milestone-review.mjs --stage=S4 --base=<sha>
 */

import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REVIEWS = join(ROOT, 'docs', 'reviews');

const STAGES = {
  S1: {
    title: 'Map spike (gate)',
    linear: 'BMA-49',
    paths: ['pipeline/', 'src/lib/map/', 'public/'],
    expectAny: [
      'pipeline/tile-historic-map.py',
      'src/lib/map',
    ],
  },
  S2: {
    title: 'Site list',
    linear: 'BMA-50',
    paths: ['content/sites.json'],
    expectAny: ['content/sites.json'],
  },
  S3: {
    title: 'Site research (owner gate)',
    linear: 'BMA-51',
    paths: ['content/'],
    expectAny: ['content/sites.json'],
  },
  S4: {
    title: 'Story engine',
    linear: 'BMA-52',
    paths: ['src/lib/map/', 'src/lib/scroll/', 'src/lib/card/', 'src/'],
    expectAny: ['src/lib/scroll', 'src/lib/card'],
  },
  S5: {
    title: 'Then and now',
    linear: 'BMA-53',
    paths: ['src/lib/swipe/', 'src/lib/map/'],
    expectAny: ['src/lib/swipe'],
  },
  S6: {
    title: 'Content fill',
    linear: 'BMA-54',
    paths: ['content/'],
    expectAny: ['content/sites.json', 'content/photos'],
  },
  S7: {
    title: 'Explore mode',
    linear: 'BMA-55',
    paths: ['src/lib/explore/', 'src/lib/list/'],
    expectAny: ['src/lib/explore', 'src/lib/list'],
  },
  S8: {
    title: 'Polish and ship',
    linear: 'BMA-56',
    paths: ['src/', 'tests/', 'content/'],
    expectAny: ['tests/'],
  },
};

const SECRET_PATTERNS = [
  /(?:api[_-]?key|secret|token|password)\s*[:=]\s*['"][^'"]{8,}/i,
  /sk-[a-zA-Z0-9]{20,}/,
  /AIza[0-9A-Za-z\-_]{20,}/,
  /pk\.[a-zA-Z0-9]{20,}/, // Mapbox-style
];

function parseArgs(argv) {
  /** @type {{ stage: string | null, base: string | null, head: string }} */
  const out = { stage: null, base: null, head: 'HEAD' };
  for (const a of argv) {
    if (a.startsWith('--stage=')) out.stage = a.slice(8).toUpperCase();
    else if (a.startsWith('--base=')) out.base = a.slice(7);
    else if (a.startsWith('--head=')) out.head = a.slice(7);
  }
  return out;
}

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    cwd: ROOT,
    encoding: 'utf8',
    shell: false,
    ...opts,
  });
  return {
    ok: res.status === 0,
    status: res.status ?? 1,
    stdout: res.stdout ?? '',
    stderr: res.stderr ?? '',
  };
}

function git(args) {
  return run('git', args);
}

function npmScript(name) {
  return run('npm', ['run', name, '--silent']);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function listFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === '.git') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) listFiles(p, acc);
    else acc.push(p);
  }
  return acc;
}

function scanSecrets() {
  /** @type {string[]} */
  const hits = [];
  const roots = ['src', 'content', 'pipeline', 'public', 'tests'].map((d) =>
    join(ROOT, d),
  );
  for (const root of roots) {
    for (const file of listFiles(root)) {
      if (/\.(png|jpg|jpeg|webp|gif|tif|tiff|pmtiles|woff2?)$/i.test(file)) {
        continue;
      }
      let text = '';
      try {
        text = readFileSync(file, 'utf8');
      } catch {
        continue;
      }
      for (const re of SECRET_PATTERNS) {
        if (re.test(text)) {
          hits.push(`${file.replace(ROOT + '/', '')} matches ${re}`);
        }
      }
    }
  }
  return hits;
}

function stagePresence(stage) {
  /** @type {string[]} */
  const missing = [];
  for (const rel of stage.expectAny) {
    const p = join(ROOT, rel);
    if (!existsSync(p)) missing.push(rel);
  }
  // expectAny is "at least something toward the stage" — if ALL missing, fail hard
  return {
    missing,
    ok: missing.length < stage.expectAny.length || stage.expectAny.length === 0,
    allMissing: missing.length === stage.expectAny.length,
  };
}

function packageBudgetNote() {
  const dist = join(ROOT, 'dist', 'assets');
  if (!existsSync(dist)) return 'dist/ missing — build may have failed';
  const js = readdirSync(dist).filter((f) => f.endsWith('.js'));
  let total = 0;
  for (const f of js) total += statSync(join(dist, f)).size;
  const kb = (total / 1024).toFixed(1);
  return `dist JS raw total ~${kb} KiB across ${js.length} file(s) (gzip budget is 400 KiB including MapLibre; raw is a coarse early signal)`;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.stage || !STAGES[args.stage]) {
    console.error(
      'Usage: npm run review:milestone -- --stage=S1 [--base=<sha>] [--head=HEAD]',
    );
    console.error(`Stages: ${Object.keys(STAGES).join(', ')}`);
    process.exit(2);
  }

  const stage = STAGES[args.stage];
  mkdirSync(REVIEWS, { recursive: true });

  const headRes = git(['rev-parse', args.head]);
  const headSha = headRes.ok ? headRes.stdout.trim() : args.head;
  let baseSha = args.base;
  if (!baseSha) {
    // Best-effort: previous commit on main; reviewer should override
    const log = git(['log', '-1', '--pretty=%P', headSha]);
    baseSha = log.ok ? log.stdout.trim().split(/\s+/)[0] || 'HEAD~1' : 'HEAD~1';
  }

  const diffStat = git([
    '--no-pager',
    'diff',
    '--stat',
    `${baseSha}...${headSha}`,
  ]);

  console.log(`\n=== Milestone review machine gate: ${args.stage} ${stage.title} ===\n`);

  /** @type {{ name: string, ok: boolean, detail: string }[]} */
  const checks = [];

  for (const script of ['check', 'validate', 'build']) {
    process.stdout.write(`→ npm run ${script} ... `);
    const r = npmScript(script);
    checks.push({
      name: `npm run ${script}`,
      ok: r.ok,
      detail: r.ok ? 'ok' : (r.stderr || r.stdout).slice(-800),
    });
    console.log(r.ok ? 'ok' : 'FAIL');
  }

  const secrets = scanSecrets();
  checks.push({
    name: 'secret pattern scan (src/content/pipeline/public/tests)',
    ok: secrets.length === 0,
    detail: secrets.length ? secrets.join('\n') : 'no matches',
  });
  console.log(
    secrets.length ? `→ secrets: FAIL (${secrets.length})` : '→ secrets: ok',
  );

  const presence = stagePresence(stage);
  checks.push({
    name: `stage path presence (${args.stage})`,
    ok: !presence.allMissing,
    detail: presence.allMissing
      ? `all expected paths missing: ${presence.missing.join(', ')}`
      : presence.missing.length
        ? `some paths not yet present (may be ok mid-stage): ${presence.missing.join(', ')}`
        : 'expected paths present',
  });

  // Paid-key anti-goal: flag mapbox/google maps packages if introduced
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const allDeps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };
  const banned = Object.keys(allDeps || {}).filter((n) =>
    /mapbox-gl|@googlemaps|google-maps|here-maps/i.test(n),
  );
  checks.push({
    name: 'no paid map SDK dependencies',
    ok: banned.length === 0,
    detail: banned.length ? `found: ${banned.join(', ')}` : 'ok',
  });

  const budgetNote = packageBudgetNote();
  const machineFail = checks.some((c) => !c.ok);
  const slug = stage.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const reportName = `${today()}-${args.stage}-${slug}.md`;
  const reportPath = join(REVIEWS, reportName);

  const report = `# Milestone review: ${args.stage} — ${stage.title}

- **Date:** ${today()}
- **Linear:** ${stage.linear}
- **Base:** \`${baseSha}\`
- **Head:** \`${headSha}\`
- **Machine verdict:** ${machineFail ? 'FAIL' : 'PASS'} (agent must still complete full review)
- **Final verdict:** TODO — \`pass\` | \`pass-with-followups\` | \`fail\`

## Diff stat

\`\`\`
${diffStat.ok ? diffStat.stdout.trim() || '(empty diff)' : diffStat.stderr.trim()}
\`\`\`

## Machine checks

| Check | Result | Detail |
| --- | --- | --- |
${checks
  .map(
    (c) =>
      `| ${c.name} | ${c.ok ? 'PASS' : 'FAIL'} | ${String(c.detail).replace(/\|/g, '\\|').replace(/\n/g, '<br>')} |`,
  )
  .join('\n')}

### Bundle note

${budgetNote}

## Spec alignment (TODO — reviewer)

| Criterion | Status | Evidence |
| --- | --- | --- |
| Stage “Done when” from Linear ${stage.linear} | TODO | |
| Spec stage ${args.stage} acceptance | TODO | |

## Quality findings (TODO — reviewer)

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| Q1 | | | |

## Security findings (TODO — reviewer)

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| S1 | | | |

## Improvements (TODO — reviewer)

| ID | When | Suggestion | Why |
| --- | --- | --- | --- |
| I1 | now/next/later | | |

## Follow-ups to file in Linear (TODO)

- [ ] …

## Reviewer notes

TODO

## Sign-off

- Reviewer: TODO
- Builder notified: TODO
- Linear comment posted: TODO
`;

  writeFileSync(reportPath, report, 'utf8');
  console.log(`\nReport skeleton: ${reportPath.replace(ROOT + '/', '')}`);
  console.log(
    machineFail
      ? '\nMachine gate FAILED — fix before or record as blockers in the agent review.'
      : '\nMachine gate PASSED — run the reviewer agent prompt to complete the loop.',
  );
  console.log(
    'Prompt: docs/agents/prompts/milestone-review.md\nProcess: docs/agents/milestone-review-loop.md\n',
  );

  process.exit(machineFail ? 1 : 0);
}

main();
