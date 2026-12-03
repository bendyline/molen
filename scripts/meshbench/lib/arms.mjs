/**
 * Arms: what a contestant is told and what happens after its first answer. An arm is
 * `<format>/<kind>`. One-shot kinds (`bare`, `guide`) are one request. Feedback kinds run up to
 * two more rounds after the first: `retry` (a content-free "improve it if you can", the control
 * that separates feedback from another attempt), `check` (compile errors and geometry lint as
 * text), `look` (the same text plus pictures of the model as built) and `describe` (the text plus
 * a part table and character silhouettes, a stand-in for sight). `plan` asks for a part table
 * first; `schema` constrains decoding to the parts document's JSON schema.
 *
 * Every arm's prompts are files under fixtures/primers, frozen by the fixture hash.
 */
import { primer } from './fixtures.mjs';

export const FORMATS = ['three', 'parts', 'obj'];
const KINDS = {
  bare: { feedback: 'none', rounds: 1, guide: false },
  guide: { feedback: 'none', rounds: 1, guide: true },
  retry: { feedback: 'retry', rounds: 3, guide: true },
  check: { feedback: 'check', rounds: 3, guide: true },
  look: { feedback: 'look', rounds: 3, guide: true },
  describe: { feedback: 'describe', rounds: 3, guide: true },
  plan: { feedback: 'none', rounds: 1, guide: true, plan: true },
  schema: { feedback: 'none', rounds: 1, guide: true, schema: true },
};

export const ARM_IDS = [
  'three/bare',
  'three/guide',
  'parts/guide',
  'obj/guide',
  ...['three', 'parts'].flatMap((format) =>
    ['retry', 'check', 'look', 'describe', 'plan'].map((kind) => `${format}/${kind}`),
  ),
  'parts/schema',
];

export function arm(id) {
  const [format, kind] = String(id).split('/');
  if (!FORMATS.includes(format) || !KINDS[kind] || !ARM_IDS.includes(id)) {
    throw new Error(`unknown arm ${id}; one of ${ARM_IDS.join(', ')}`);
  }
  if (format === 'parts' && kind === 'bare')
    throw new Error('parts/bare cannot exist: a model cannot know the format unprompted');
  return { id, format, kind, ...KINDS[kind] };
}

export function describeArm(id) {
  const a = arm(id);
  const what = {
    three: 'three.js build function',
    parts: 'parts document compiled by code',
    obj: 'raw OBJ mesh text',
  }[a.format];
  const how = {
    bare: 'output contract only',
    guide: 'with building guidance and a size card',
    retry: 'guidance, then up to two "improve it if you can" rounds (control)',
    check: 'guidance, then up to two rounds of compile errors and geometry lint as text',
    look: 'guidance, then up to two rounds of lint text plus pictures of the model',
    describe: 'guidance, then up to two rounds of lint text plus a part table and silhouettes',
    plan: 'guidance, with a part table written first',
    schema: 'guidance, decoding constrained to the parts schema',
  }[a.kind];
  return {
    id: a.id,
    label: `${what}, ${how}`,
    format: a.format,
    feedback: a.feedback,
    rounds: a.rounds,
  };
}

export function systemPrompt(id) {
  const a = arm(id);
  const sections = [];
  if (a.format === 'three') {
    sections.push(primer('three-contract'));
    if (a.guide) sections.push(primer('three-tips'));
  } else if (a.format === 'parts') {
    sections.push(primer('parts'));
  } else {
    sections.push(primer('obj-contract'));
  }
  if (a.guide) sections.push(primer('guide'));
  return sections.join('\n\n');
}

export function requestPrompt(c) {
  return `Build this model: ${c.prompt}`;
}

export const PLAN_PROMPT =
  'Before writing the model, list the parts you will build as a table with columns: part, shape, size in meters (x, y, z), and where it goes (on, against or beside which part, and which side). Then stop; do not write the model yet.';
export const AFTER_PLAN_PROMPT = 'Now write the model, following your plan.';

const RETURN_LINE =
  'Reply with the complete model again in the same format, or reply DONE if it needs no change.';

export function retryMessage() {
  return `Here is the model you sent. Look over your answer and improve it if you can. ${RETURN_LINE}`;
}

/**
 * The feedback after a round for check, look and describe arms.
 * @param {{ ok: boolean, stage?: string, error?: string, notes?: string[] }} build
 * @param {{ findings: string[] } | null} lint
 * @param {string | null} summary what was built, from describeBuild
 * @param {string | null} extra the describe arm's part table and silhouettes
 */
export function checkMessage(build, lint, summary, extra, { pictures = false } = {}) {
  const lines = [];
  if (!build.ok) {
    const stage =
      {
        extract: 'No model was found in your reply',
        parse: 'Your model could not be read',
        compile: 'Your parts document has errors',
        build: 'Your build function failed',
        glb: 'Your model could not be drawn',
      }[build.stage] ?? 'Your model failed';
    lines.push(`${stage}:`, '', build.error ?? '', '');
  } else {
    lines.push(`Your model was built. ${summary ?? ''}`.trim(), '');
    const notes = (build.notes ?? []).filter((n) => !/code blocks; used the longest/.test(n));
    if (notes.length) lines.push('Notes from building it:', ...notes.map((n) => `- ${n}`), '');
    if (lint?.findings.length) {
      lines.push('Problems a check found:', ...lint.findings.map((f) => `- ${f}`), '');
    } else {
      lines.push(
        'An automatic check found no floating, sunk or hidden parts, and the size and colors are plausible.',
        '',
      );
    }
    if (extra) lines.push('What was built, as text:', '', extra, '');
    if (pictures) {
      lines.push(
        'Pictures of the model as built follow: front three-quarter, rear three-quarter, front (+Z), right side (+X) and top. Compare them with the request: is every named part there, recognizable, in proportion and attached?',
        '',
      );
    }
  }
  lines.push(`Fix what is wrong. ${RETURN_LINE}`);
  return lines.join('\n');
}
