#!/usr/bin/env node
/**
 * meshbench task pack: what is tested and how an answer becomes a judged model. Gezel's harness
 * (evals/src/meshbench) owns models, daemons, judging and statistics, and talks to this program
 * only through the bench-pack contract (@bendyline/gezel/eval, schema version 2).
 *
 *   node scripts/meshbench/cli.mjs describe [--split test|dev|all]
 *   node scripts/meshbench/cli.mjs run --endpoint <url> --model <id> --arm <format/kind>
 *        --trial <n> --seed <n> --out-dir <dir> [--context <tokens>] [--cases a,b] [--split test]
 *   node scripts/meshbench/cli.mjs render --glb <file> --out <dir> [--code <text>]
 *   node scripts/meshbench/cli.mjs lint --glb <file> --case <id>
 *   node scripts/meshbench/cli.mjs plant-defect --glb <file> --kind <kind> --out <file> [--reference <id>]
 *   node scripts/meshbench/cli.mjs references --out <dir>
 *   node scripts/meshbench/cli.mjs local --case <id> --from <file> [--format parts|three|obj] --out <dir>
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { ARM_IDS, arm, describeArm } from './lib/arms.mjs';
import { buildSource } from './lib/build.mjs';
import { CONTROLS, DEFECTS, plantDefect } from './lib/defects.mjs';
import { openEndpoint } from './lib/endpoint.mjs';
import {
  BENCH_ID,
  BENCH_VERSION,
  defectHints,
  fixtureSet,
  loadSuite,
  reference,
  referenceIds,
} from './lib/fixtures.mjs';
import { decodeGlb, encodeGlb } from './lib/glb.mjs';
import { lintModel } from './lib/lint.mjs';
import { openRenderer, VIEWS } from './lib/render.mjs';
import { RUBRIC_ID, runArmTrial, SCHEMA_VERSION } from './lib/run.mjs';

const EVENT_PREFIX = '[bench-event] ';

/**
 * Proves pictures reach the model before a look-and-fix run. A trial daemon whose vision
 * projector is missing drops images without an error, which would turn every look round into a
 * check round and credit sight with nothing.
 */
async function visionCanary(endpoint, renderer) {
  const doc = {
    format: 'parts@1',
    parts: [
      { id: 'base', shape: 'cylinder', size: [1, 1, 1], color: '#2e9d43' },
      { id: 'top', shape: 'box', size: [0.8, 0.8, 0.8], color: '#d22b2b', on: 'base' },
    ],
  };
  const built = await buildSource('parts', JSON.stringify(doc), renderer);
  const rendered = await renderer.render(built.glb, { views: ['front3q'] });
  const reply = await endpoint.complete({
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Look at the picture. What color is the shape on top, and what color is the shape under it? Answer in one short sentence.',
          },
          {
            type: 'image_url',
            image_url: {
              url: `data:image/png;base64,${rendered.views.front3q.toString('base64')}`,
            },
          },
        ],
      },
    ],
    maxTokens: 2048,
    seed: 1,
  });
  const answer = reply.text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  return {
    ok: /red/i.test(answer) && /green/i.test(answer),
    answer: answer.slice(0, 400),
    ms: reply.ms,
  };
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i++) {
    const token = rest[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = rest[i + 1];
    if (next === undefined || next.startsWith('--')) flags[key] = true;
    else {
      flags[key] = next;
      i += 1;
    }
  }
  return { command, flags };
}

const list = (value) =>
  typeof value === 'string'
    ? value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

/** The judge rubric every case shares; the harness builds its prompts from these texts. */
const JUDGE_SPEC = {
  rubricId: RUBRIC_ID,
  mode: 'visual',
  vision: true,
  instructions:
    'A model was asked to build a 3D model from the request below. It is shown on a sheet of six views rendered by a fixed renderer: front three-quarter, rear three-quarter, a grey clay view of the shape alone, then orthographic front (+Z), right side (+X) and top. The ground is at y = 0 with a metric grid; the grid step is written on each view. Flat colors and simple shapes are intended: judge what a person would see, not how detailed it is.',
  axes: [
    {
      id: 'proportions',
      label: 'Proportions',
      description:
        'The overall shape and the relative sizes of its parts match the real thing: a car is long and low, a chair seat is at knee height, a lighthouse is tall and narrow.',
    },
    {
      id: 'construction',
      label: 'Construction',
      description:
        'Parts are attached where they belong: nothing floats, nothing is buried or hidden inside another part, nothing is turned the wrong way, everything that stands reaches the ground.',
    },
    {
      id: 'appearance',
      label: 'Appearance',
      description:
        'It reads clearly and looks intentional: colors tell the parts apart and suit the subject, nothing is near-black or muddy, and it would be acceptable as a simple asset in a game or a diagram.',
    },
  ],
};

function manifest(split) {
  const suite = loadSuite();
  const cases = suite.cases.filter((c) => split === 'all' || c.split === split);
  return {
    schemaVersion: SCHEMA_VERSION,
    id: BENCH_ID,
    version: BENCH_VERSION,
    fixtures: fixtureSet(),
    families: suite.families,
    tasks: suite.families
      .map((family) => ({
        id: family.id,
        family: family.id,
        label: family.label,
        description: `${family.label}: one 3D model per case, built, rendered and judged.`,
        trials: 3,
        scoring: { checks: 0, judge: 1 },
        judge: JUDGE_SPEC,
        cases: cases
          .filter((c) => c.family === family.id)
          .map((c) => ({
            id: c.id,
            label: c.prompt.slice(0, 80),
            tags: [...c.tags, `tier-${c.tier}`, c.split],
          })),
      }))
      .filter((task) => task.cases.length > 0),
    arms: ARM_IDS.map(describeArm),
  };
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  if (command === 'describe') {
    process.stdout.write(`${JSON.stringify(manifest(flags.split ?? 'test'), null, 2)}\n`);
    return;
  }
  if (command === 'run') {
    for (const key of ['endpoint', 'model', 'arm', 'out-dir']) {
      if (typeof flags[key] !== 'string') throw new Error(`run needs --${key}`);
    }
    const suite = loadSuite();
    const split = flags.split ?? 'test';
    const wanted = list(flags.cases);
    const cases = suite.cases.filter((c) =>
      wanted.length ? wanted.includes(c.id) : split === 'all' || c.split === split,
    );
    if (wanted.length && cases.length !== wanted.length) {
      throw new Error(
        `unknown case: ${wanted.filter((id) => !cases.some((c) => c.id === id)).join(', ')}`,
      );
    }
    const endpoint = openEndpoint({ endpoint: flags.endpoint, model: flags.model });
    const context = flags.context ? Number(flags.context) : await endpoint.contextWindow();
    const emit = (event) => process.stdout.write(`${EVENT_PREFIX}${JSON.stringify(event)}\n`);
    emit({
      type: 'start',
      model: flags.model,
      contextWindow: context ?? null,
      cases: cases.length,
    });
    const renderer = await openRenderer();
    if (arm(flags.arm).feedback === 'look') {
      const canary = await visionCanary(endpoint, renderer);
      await mkdir(resolve(flags['out-dir']), { recursive: true });
      await writeFile(
        join(resolve(flags['out-dir']), 'canary.json'),
        `${JSON.stringify(canary, null, 2)}\n`,
      );
      if (!canary.ok) {
        await renderer.close();
        process.stderr.write(
          `vision canary failed: the endpoint did not see the picture (it answered ${JSON.stringify(canary.answer)}). Is the model's vision projector installed and loaded?\n`,
        );
        process.exitCode = 3;
        return;
      }
    }
    const started = Date.now();
    try {
      const done = await runArmTrial({
        endpoint,
        armId: flags.arm,
        cases,
        trial: Number(flags.trial ?? 0),
        seed: Number(flags.seed ?? 1000),
        outDir: resolve(flags['out-dir']),
        context,
        renderer,
        emit,
        modelLabel: flags.model,
      });
      emit({ type: 'done', cases: done, ms: Date.now() - started });
    } finally {
      await renderer.close();
    }
    return;
  }
  if (command === 'render') {
    const renderer = await openRenderer();
    try {
      const glb = await readFile(flags.glb);
      const out = resolve(flags.out);
      await mkdir(join(out, 'views'), { recursive: true });
      const result = await renderer.render(glb, {
        views: VIEWS,
        code: typeof flags.code === 'string' ? flags.code : null,
      });
      await writeFile(join(out, 'sheet.png'), result.sheet);
      for (const [view, data] of Object.entries(result.views))
        await writeFile(join(out, 'views', `${view}.png`), data);
      process.stdout.write(
        `${JSON.stringify({ sheet: join(out, 'sheet.png'), gridStep: result.gridStep, visibility: result.visibility, stats: result.stats })}\n`,
      );
    } finally {
      await renderer.close();
    }
    return;
  }
  if (command === 'lint') {
    const c = loadSuite().cases.find((x) => x.id === flags.case);
    if (!c) throw new Error(`unknown case ${flags.case}`);
    const decoded = await decodeGlb(await readFile(flags.glb));
    process.stdout.write(
      `${JSON.stringify(lintModel(decoded.parts, c.lint ?? {}, null), null, 2)}\n`,
    );
    return;
  }
  if (command === 'plant-defect') {
    const kind = String(flags.kind);
    if (!DEFECTS[kind] && !CONTROLS[kind])
      throw new Error(
        `unknown defect ${kind}: ${[...Object.keys(DEFECTS), ...Object.keys(CONTROLS)].join(', ')}`,
      );
    const decoded = await decodeGlb(await readFile(flags.glb));
    const hints = typeof flags.reference === 'string' ? defectHints(flags.reference) : {};
    const planted = plantDefect(decoded.parts, kind, hints);
    if (!planted) {
      process.stdout.write(`${JSON.stringify({ applied: false, kind })}\n`);
      process.exitCode = 2;
      return;
    }
    await mkdir(dirname(resolve(flags.out)), { recursive: true });
    await writeFile(flags.out, Buffer.from(await encodeGlb(planted.parts)));
    process.stdout.write(
      `${JSON.stringify({ applied: true, kind, changed: planted.changed, out: resolve(flags.out) })}\n`,
    );
    return;
  }
  if (command === 'references') {
    const out = resolve(flags.out);
    await mkdir(out, { recursive: true });
    const renderer = await openRenderer();
    const suite = loadSuite();
    const rows = [];
    try {
      for (const id of referenceIds()) {
        const built = await buildSource('parts', JSON.stringify(reference(id)), renderer);
        if (!built.ok) throw new Error(`reference ${id} does not build: ${built.error}`);
        await writeFile(join(out, `${id}.glb`), built.glb);
        const c = suite.cases.find((x) => x.id === id);
        rows.push({
          id,
          glb: join(out, `${id}.glb`),
          case: c ? c.id : null,
          hints: defectHints(id),
        });
      }
    } finally {
      await renderer.close();
    }
    process.stdout.write(
      `${JSON.stringify({ references: rows, defects: DEFECTS, controls: CONTROLS }, null, 2)}\n`,
    );
    return;
  }
  if (command === 'cases') {
    // What a judge needs about each case, for judging models built outside a run (references).
    const cases = loadSuite().cases.map((c) => ({
      id: c.id,
      family: c.family,
      tier: c.tier,
      split: c.split,
      prompt: c.prompt,
      checklist: c.checklist,
      identify: c.identify,
    }));
    process.stdout.write(
      `${JSON.stringify({ rubricId: RUBRIC_ID, judge: JUDGE_SPEC, cases }, null, 2)}\n`,
    );
    return;
  }
  if (command === 'local') {
    const c = loadSuite().cases.find((x) => x.id === flags.case);
    if (!c) throw new Error(`unknown case ${flags.case}`);
    const from = String(flags.from);
    const format =
      flags.format ??
      (extname(from) === '.json' ? 'parts' : extname(from) === '.obj' ? 'obj' : 'three');
    const renderer = await openRenderer();
    try {
      const built = await buildSource(format, await readFile(from, 'utf8'), renderer);
      if (!built.ok) {
        process.stdout.write(
          `${JSON.stringify({ ok: false, stage: built.stage, error: built.error }, null, 2)}\n`,
        );
        process.exitCode = 1;
        return;
      }
      const out = resolve(flags.out);
      await mkdir(out, { recursive: true });
      const rendered = await renderer.render(built.glb, { views: VIEWS, code: 'LOCAL' });
      await writeFile(join(out, 'sheet.png'), rendered.sheet);
      await writeFile(join(out, 'model.glb'), built.glb);
      const lint = lintModel(built.parts, c.lint ?? {}, rendered.visibility);
      process.stdout.write(
        `${JSON.stringify({ ok: true, sheet: join(out, 'sheet.png'), notes: built.notes, ...lint }, null, 2)}\n`,
      );
    } finally {
      await renderer.close();
    }
    return;
  }
  process.stderr.write(
    'usage: cli.mjs describe | run | render | lint | plant-defect | references | local (see the header of scripts/meshbench/cli.mjs)\n',
  );
  process.exitCode = 64;
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`,
  );
  process.exitCode = 1;
});
