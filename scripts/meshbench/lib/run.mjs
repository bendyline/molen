/**
 * One arm, one trial, over a set of cases: ask, build, check, feed back (feedback arms), keep the
 * last attempt that built, render a judge sheet with a fresh code, and write one outcome per case
 * in the bench-pack contract (schema version 2). Everything a viewer needs (each round's reply,
 * source, GLB and sheet) is written beside the outcome.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  AFTER_PLAN_PROMPT,
  arm,
  checkMessage,
  PLAN_PROMPT,
  requestPrompt,
  retryMessage,
  systemPrompt,
} from './arms.mjs';
import { buildAnswer } from './build.mjs';
import { require, sha256 } from './deps.mjs';
import { EndpointError } from './endpoint.mjs';
import { saysDone } from './extract.mjs';
import { BENCH_VERSION } from './fixtures.mjs';
import { describeBuild, describeInText, lintModel } from './lint.mjs';
import { CONTESTANT_VIEWS, sheetCode, VIEWS } from './render.mjs';
import { PARTS_SCHEMA } from './schema.mjs';

export const SCHEMA_VERSION = 2;
export const RUBRIC_ID = 'meshbench-visual@1';
const sharp = require('sharp');
const MAX_OUTPUT_TOKENS = 16_000;

const fence = { three: 'js', parts: 'json', obj: 'obj' };
const estimateTokens = (messages) =>
  messages.reduce((n, m) => {
    if (typeof m.content === 'string') return n + m.content.length / 3.2;
    return (
      n +
      m.content.reduce((k, part) => k + (part.type === 'text' ? part.text.length / 3.2 : 700), 0)
    );
  }, 0);

function maxTokensFor(messages, context) {
  if (!context) return MAX_OUTPUT_TOKENS;
  return Math.max(
    1024,
    Math.min(MAX_OUTPUT_TOKENS, Math.floor(context - estimateTokens(messages) - 1024)),
  );
}

async function writeFileTracked(dir, outcomeDir, relativePath, data, role) {
  const path = join(dir, relativePath);
  await mkdir(join(path, '..'), { recursive: true });
  await writeFile(path, data);
  return {
    role,
    path: join(dir.slice(outcomeDir.length + 1), relativePath).replaceAll('\\', '/'),
    sha256: sha256(data),
    bytes: data.length,
  };
}

/**
 * @param {object} options
 * @param {{ complete: Function }} options.endpoint
 * @param {string} options.armId
 * @param {object[]} options.cases
 * @param {number} options.trial
 * @param {number} options.seed
 * @param {string} options.outDir directory for `<family>/<caseId>-t<trial>.json`
 * @param {number | null} options.context the launch context window
 * @param {object} options.renderer from openRenderer
 * @param {(event: object) => void} options.emit
 * @param {string} options.modelLabel
 */
export async function runArmTrial({
  endpoint,
  armId,
  cases,
  trial,
  seed,
  outDir,
  context,
  renderer,
  emit,
  modelLabel,
}) {
  const a = arm(armId);
  const system = systemPrompt(armId);
  let done = 0;
  for (const c of cases) {
    const started = Date.now();
    emit({ type: 'case-start', taskId: c.family, caseId: c.id });
    const caseDir = join(outDir, c.family, `${c.id}-t${trial}`);
    await mkdir(caseDir, { recursive: true });
    const outcomeDir = join(outDir, c.family);
    const files = [];
    const calls = [];
    const trace = [];
    const notes = [];
    let error = null;
    let final = null;
    const request = requestPrompt(c);
    const base = [
      { role: 'system', content: system },
      { role: 'user', content: request },
    ];
    let messages = base;
    try {
      if (a.plan) {
        const planMessages = [
          { role: 'system', content: system },
          { role: 'user', content: `${request}\n\n${PLAN_PROMPT}` },
        ];
        const plan = await endpoint.complete({
          messages: planMessages,
          seed,
          maxTokens: maxTokensFor(planMessages, context),
        });
        calls.push({
          promptTokens: plan.promptTokens,
          completionTokens: plan.completionTokens,
          finishReason: plan.finishReason,
          ms: plan.ms,
        });
        await writeFile(join(caseDir, 'plan.txt'), plan.text);
        messages = [
          ...planMessages,
          { role: 'assistant', content: plan.text },
          { role: 'user', content: AFTER_PLAN_PROMPT },
        ];
      }
      for (let round = 0; round < a.rounds; round += 1) {
        const reply = await endpoint.complete({
          messages,
          seed: seed + round,
          maxTokens: maxTokensFor(messages, context),
          ...(a.schema
            ? {
                responseFormat: {
                  type: 'json_schema',
                  json_schema: { name: 'parts_document', schema: PARTS_SCHEMA, strict: false },
                },
              }
            : {}),
        });
        calls.push({
          promptTokens: reply.promptTokens,
          completionTokens: reply.completionTokens,
          finishReason: reply.finishReason,
          ms: reply.ms,
        });
        files.push(
          await writeFileTracked(
            caseDir,
            outcomeDir,
            `r${round}.reply.txt`,
            Buffer.from(reply.text),
            `reply:${round}`,
          ),
        );
        if (round > 0 && saysDone(reply.text)) {
          trace.push({
            round,
            usable: false,
            stage: 'done',
            message: 'the model said the model was right',
          });
          break;
        }
        const build = await buildAnswer(a.format, reply.text, renderer);
        if (build.source !== null) {
          files.push(
            await writeFileTracked(
              caseDir,
              outcomeDir,
              `r${round}.${fence[a.format]}`,
              Buffer.from(build.source),
              `source:${round}`,
            ),
          );
        }
        const entry = {
          round,
          usable: build.ok,
          stage: build.ok ? 'built' : build.stage,
          finishReason: reply.finishReason,
        };
        if (!build.ok) entry.message = build.error.slice(0, 2000);
        let rendered = null;
        let lint = null;
        if (build.ok) {
          rendered = await renderer.render(build.glb, { views: VIEWS });
          lint = lintModel(build.parts, c.lint ?? {}, rendered.visibility);
          entry.findings = lint.findings;
          entry.metrics = lint.metrics;
          files.push(
            await writeFileTracked(caseDir, outcomeDir, `r${round}.glb`, build.glb, `glb:${round}`),
          );
          const jpeg = await sharp(rendered.sheet).jpeg({ quality: 82 }).toBuffer();
          files.push(
            await writeFileTracked(
              caseDir,
              outcomeDir,
              `r${round}-sheet.jpg`,
              jpeg,
              `sheet:${round}`,
            ),
          );
          final = { round, build, rendered, lint };
        }
        if (build.notes.length) entry.notes = build.notes.slice(0, 20);
        trace.push(entry);
        if (round + 1 >= a.rounds || a.feedback === 'none') break;

        // ---- the next round's messages: the request, the latest attempt, and the feedback
        const previous =
          build.source !== null
            ? `\`\`\`${fence[a.format]}\n${build.source}\n\`\`\``
            : reply.text.slice(0, 6000);
        let feedback;
        if (a.feedback === 'retry') {
          feedback = retryMessage();
        } else {
          const summary = build.ok ? describeBuild(build.parts, rendered.gridStep) : null;
          const extra = build.ok && a.feedback === 'describe' ? describeInText(build.parts) : null;
          feedback = checkMessage(build, lint, summary, extra, {
            pictures: a.feedback === 'look' && build.ok,
          });
        }
        const content =
          a.feedback === 'look' && build.ok
            ? [
                { type: 'text', text: feedback },
                ...CONTESTANT_VIEWS.map((view) => ({
                  type: 'image_url',
                  image_url: {
                    url: `data:image/png;base64,${rendered.views[view].toString('base64')}`,
                  },
                })),
              ]
            : feedback;
        const head = a.plan ? messages.slice(0, 4) : base;
        messages = [...head, { role: 'assistant', content: previous }, { role: 'user', content }];
      }
    } catch (failure) {
      if (failure instanceof EndpointError) {
        error = {
          class: failure.kind === 'model' ? 'model' : 'infra',
          message: failure.message.slice(0, 1000),
        };
      } else {
        throw failure;
      }
    }

    let checks = [];
    let metrics = {};
    let judgeInput = null;
    let artifact = null;
    if (final) {
      const code = sheetCode();
      const sheet = await renderer.render(final.build.glb, { views: VIEWS, code });
      files.push(await writeFileTracked(caseDir, outcomeDir, 'final.glb', final.build.glb, 'glb'));
      files.push(await writeFileTracked(caseDir, outcomeDir, 'sheet.png', sheet.sheet, 'sheet'));
      for (const view of VIEWS) {
        files.push(
          await writeFileTracked(
            caseDir,
            outcomeDir,
            `views/${view}.png`,
            sheet.views[view],
            `view:${view}`,
          ),
        );
      }
      checks = final.lint.checks;
      metrics = {
        ...final.lint.metrics,
        finalRound: final.round,
        rounds: trace.length,
        gridStep: sheet.gridStep,
      };
      judgeInput = {
        rubricId: RUBRIC_ID,
        context: c.prompt,
        checklist: c.checklist,
        identify: c.identify,
        sheetCode: code,
      };
      artifact = { kind: a.format === 'parts' ? 'json' : 'text', content: final.build.source };
      if (final.round < trace.length - 1)
        notes.push(`kept round ${final.round}: the last round that built`);
    } else {
      metrics = { rounds: trace.length };
      if (!error) notes.push(`nothing built: ${trace.at(-1)?.stage ?? 'no reply'}`);
    }
    const outcome = {
      schemaVersion: SCHEMA_VERSION,
      packVersion: BENCH_VERSION,
      taskId: c.family,
      caseId: c.id,
      trial,
      seed,
      model: modelLabel,
      contextWindow: context ?? null,
      arm: armId,
      usable: final !== null && !error,
      checks,
      artifact,
      judgeInput: error ? null : judgeInput,
      calls,
      error,
      notes,
      ms: Date.now() - started,
      files,
      trace,
      metrics,
    };
    const file = join(outcomeDir, `${c.id}-t${trial}.json`);
    await writeFile(file, `${JSON.stringify(outcome, null, 2)}\n`);
    done += 1;
    emit({
      type: 'case-done',
      taskId: c.family,
      caseId: c.id,
      usable: outcome.usable,
      error: error ? error.class : null,
      ms: outcome.ms,
      file,
    });
  }
  return done;
}
