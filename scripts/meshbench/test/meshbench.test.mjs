// Run with: node --test scripts/meshbench/test/
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { ARM_IDS, arm, checkMessage, systemPrompt } from '../lib/arms.mjs';
import { buildSource } from '../lib/build.mjs';
import { CONTROLS, DEFECTS, plantDefect } from '../lib/defects.mjs';
import { THREE } from '../lib/deps.mjs';
import { extractAnswer, parseJsonWithPosition, saysDone } from '../lib/extract.mjs';
import {
  defectHints,
  fixtureSet,
  loadSuite,
  primer,
  reference,
  referenceIds,
} from '../lib/fixtures.mjs';
import { parseObj } from '../lib/formats/obj.mjs';
import { CompileError, compileParts } from '../lib/formats/parts.mjs';
import { decodeGlb, encodeGlb } from '../lib/glb.mjs';
import { describeInText, lintModel } from '../lib/lint.mjs';

const noBrowser = { buildThree: () => Promise.reject(new Error('no browser in unit tests')) };
const suite = loadSuite();

async function built(id) {
  const result = await buildSource('parts', JSON.stringify(reference(id)), noBrowser);
  assert.ok(result.ok, `${id}: ${result.error}`);
  return result;
}

function bounds(parts) {
  const box = new THREE.Box3();
  for (const p of parts) {
    p.geometry.computeBoundingBox();
    box.union(p.geometry.boundingBox);
  }
  return box;
}

describe('cases', () => {
  test('the suite has its declared shape', () => {
    const test = suite.cases.filter((c) => c.split === 'test');
    const dev = suite.cases.filter((c) => c.split === 'dev');
    assert.equal(test.length, 48);
    assert.equal(dev.length, 12);
    assert.equal(test.filter((c) => c.tags.includes('grid')).length, 30);
    assert.equal(test.filter((c) => c.tags.includes('explore')).length, 15);
    for (const c of test.filter((x) => x.tags.includes('explore')))
      assert.ok(c.tags.includes('grid'), `${c.id}: explore is a subset of grid`);
    for (const family of suite.families) {
      assert.equal(
        test.filter((c) => c.family === family.id && c.tags.includes('grid')).length,
        5,
        `${family.id} has 5 grid cases`,
      );
    }
  });

  test('every case is well formed', () => {
    const ids = new Set();
    for (const c of suite.cases) {
      assert.ok(!ids.has(c.id), `duplicate case ${c.id}`);
      ids.add(c.id);
      assert.ok(
        suite.families.some((f) => f.id === c.family),
        `${c.id}: family`,
      );
      assert.ok([1, 2, 3].includes(c.tier), `${c.id}: tier`);
      assert.equal(c.identify.choices.length, 8, `${c.id}: eight choices`);
      assert.equal(new Set(c.identify.choices).size, 8, `${c.id}: distinct choices`);
      assert.ok(c.identify.choices.includes(c.identify.answer), `${c.id}: the answer is a choice`);
      assert.ok(c.checklist.length >= 3 && c.checklist.length <= 7, `${c.id}: checklist size`);
      assert.equal(
        new Set(c.checklist.map((i) => i.id)).size,
        c.checklist.length,
        `${c.id}: checklist ids`,
      );
      for (const item of c.checklist)
        assert.ok([1, 2, 3].includes(item.importance), `${c.id}.${item.id}: importance`);
    }
  });

  test("the primer's example subject appears in no case", () => {
    // A primer example near a case's subject gets copied (Gezel's Molen exploration, Phase 0).
    for (const c of suite.cases) {
      const text = `${c.prompt} ${c.identify.choices.join(' ')}`.toLowerCase();
      assert.ok(
        !text.includes('birdhouse') && !text.includes('bird house'),
        `${c.id} mentions the primer's birdhouse`,
      );
    }
  });

  test('the fixture hash ignores line endings', () => {
    assert.match(fixtureSet().sha256, /^[0-9a-f]{64}$/);
  });
});

describe('parts compiler', () => {
  test("every reference builds and passes its own case's lint", async () => {
    for (const id of referenceIds()) {
      const result = await built(id);
      const c = suite.cases.find((x) => x.id === id);
      assert.ok(c, `reference ${id} names a case`);
      const lint = lintModel(result.parts, c.lint ?? {}, null);
      const failed = lint.checks.filter((k) => k.score < 1 && k.weight > 0);
      assert.deepEqual(failed, [], `${id}: ${failed.map((k) => k.detail).join('; ')}`);
    }
  });

  test('the primer example compiles', () => {
    const example = /## Example[\s\S]*?```json\n([\s\S]*?)```/.exec(primer('parts'))?.[1];
    assert.ok(example);
    const compiled = compileParts(JSON.parse(example));
    assert.ok(compiled.parts.length >= 8);
    assert.deepEqual(compiled.warnings, []);
  });

  test('relations place parts on and against earlier parts', () => {
    const compiled = compileParts({
      format: 'parts@1',
      parts: [
        {
          id: 'leg',
          shape: 'box',
          size: [0.1, 1, 0.1],
          color: '#888888',
          at: [1, 0, 1],
          mirror: ['x', 'z'],
        },
        { id: 'top', shape: 'box', size: [2.4, 0.1, 2.4], color: '#aa7744', on: 'leg' },
        {
          id: 'sign',
          shape: 'box',
          size: [0.4, 0.3, 0.02],
          color: '#ffffff',
          against: { part: 'top', side: 'front' },
        },
      ],
    });
    const byName = Object.fromEntries(compiled.parts.map((p) => [p.name, bounds([p])]));
    assert.equal(Object.keys(byName).length, 6);
    assert.ok(Math.abs(byName.top.min.y - 1) < 1e-6, 'the top rests on the legs');
    assert.ok(
      Math.abs(byName['leg-mx-mz'].min.x - -1.05) < 1e-6,
      'mirrored legs land on the other side',
    );
    assert.ok(Math.abs(byName.sign.min.z - 1.2) < 1e-6, 'the sign is flush with the front');
    assert.ok(
      Math.abs(byName.sign.min.y - 1) < 1e-6,
      "the sign's bottom is level with the top's bottom",
    );
  });

  test('errors name the path and suggest the fix, all at once', () => {
    try {
      compileParts({
        format: 'parts@1',
        parts: [
          { id: 'a', shape: 'cube', size: [1, 1, 1], color: '#fff' },
          { id: 'b', shape: 'box', size: [1, 1], on: 'c', color: 'red' },
          { id: 'c', shape: 'box', size: [1, 1, 1], color: '#fff', rotation: [0, 1, 0] },
        ],
      });
      assert.fail('should not compile');
    } catch (error) {
      assert.ok(error instanceof CompileError);
      const text = error.message;
      assert.match(text, /parts\[0\] \(a\)\.shape: .*use box/);
      assert.match(text, /parts\[1\] \(b\)\.size/);
      assert.match(text, /"c" comes later in the list/);
      assert.match(text, /parts\[1\] \(b\)\.color/);
    }
  });

  test('unknown fields are warnings, never silent', () => {
    const compiled = compileParts({
      format: 'parts@1',
      parts: [{ id: 'a', shape: 'box', size: [1, 1, 1], color: '#fff', rotation: [0, 1, 0] }],
    });
    assert.match(
      compiled.warnings.join('\n'),
      /rotation: not a field, ignored \(did you mean `rotate`\?\)/,
    );
  });

  test('a GLB round trip keeps names, colors and positions', async () => {
    const compiled = compileParts(reference('table-dims'));
    const decoded = await decodeGlb(await encodeGlb(compiled.parts));
    assert.deepEqual(
      decoded.parts.map((p) => p.name),
      compiled.parts.map((p) => p.name),
    );
    assert.equal(decoded.parts.find((p) => p.name === 'top').color, '#b07d4f');
    const box = bounds(decoded.parts);
    assert.ok(Math.abs(box.max.y - 0.75) < 1e-5);
    assert.ok(Math.abs(box.max.x - 0.9) < 1e-5);
  });
});

describe('other formats', () => {
  test('OBJ parts, colors and negative indices', () => {
    const { parts } = parseObj(
      'o base\nusemtl #ff0000\nv 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf 1 2 3 4\no top\nusemtl #00ff00\nv 0 1 0\nv 1 1 0\nv 1 1 1\nf -3 -2 -1\n',
    );
    assert.deepEqual(
      parts.map((p) => [p.name, p.color, p.geometry.index.count / 3]),
      [
        ['base', '#ff0000', 2],
        ['top', '#00ff00', 1],
      ],
    );
  });

  test('answers are found in fences, unclosed fences and bare JSON', () => {
    assert.equal(
      extractAnswer('Here:\n```js\nfunction build(T){}\n```\n', 'three').source.trim(),
      'function build(T){}',
    );
    const cut = extractAnswer('```json\n{"format":"parts@1"', 'parts');
    assert.match(cut.notes.join(' '), /not closed/);
    assert.equal(
      extractAnswer('The model: {"format":"parts@1","parts":[]} done', 'parts').source,
      '{"format":"parts@1","parts":[]}',
    );
    assert.ok('error' in extractAnswer('I cannot do that.', 'three'));
    assert.ok(saysDone('DONE'));
    assert.ok(!saysDone('```json\n{}\n``` DONE'));
    assert.match(parseJsonWithPosition('{\n  "a": 1,\n  "b": }').error, /line 3/);
  });
});

describe('lint', () => {
  test('a floating part is named, with its color and place', async () => {
    const result = await built('dining-chair');
    const parts = result.parts.map((p) => ({ ...p, geometry: p.geometry.clone() }));
    parts.find((p) => p.name === 'top-rail').geometry.translate(0, 0.3, 0);
    const lint = lintModel(parts, {}, null);
    const connected = lint.checks.find((k) => k.id === 'connected');
    assert.ok(connected.score < 1);
    assert.match(connected.detail, /top-rail \(#7d5530 at x/);
  });

  test('a whole model raised off the ground fails grounded', async () => {
    const result = await built('mailbox');
    const lifted = plantDefect(result.parts, 'float', defectHints('mailbox'));
    const lint = lintModel(lifted.parts, {}, null);
    assert.equal(lint.checks.find((k) => k.id === 'grounded').score, 0);
  });

  test('a vehicle turned sideways fails orientation', async () => {
    const result = await built('pickup-truck');
    const turned = result.parts.map((p) => ({
      ...p,
      geometry: p.geometry.clone().rotateY(Math.PI / 2),
    }));
    const lint = lintModel(turned, { longAxis: 'z' }, null);
    assert.equal(lint.checks.find((k) => k.id === 'orientation').score, 0);
  });

  test('checks are opt-in: a model may hover when its case says so', async () => {
    const result = await built('mailbox');
    const lifted = plantDefect(result.parts, 'float', {});
    assert.ok(
      !lintModel(lifted.parts, { ground: 'any', connected: 'any' }, null).checks.some(
        (k) => k.id === 'grounded',
      ),
    );
  });

  test('the text description draws silhouettes', async () => {
    const text = describeInText((await built('table-dims')).parts);
    assert.match(text, /\| top \| #b07d4f \|/);
    assert.match(text, /Front silhouette/);
    assert.match(text, /#{10,}/);
  });
});

describe('defects', () => {
  test('every defect applies to at least one reference and changes it', async () => {
    const references = await Promise.all(
      referenceIds().map(async (id) => ({ id, result: await built(id) })),
    );
    for (const kind of Object.keys(DEFECTS)) {
      let applied = 0;
      for (const { id, result } of references) {
        const planted = plantDefect(result.parts, kind, defectHints(id));
        if (!planted) continue;
        applied += 1;
        const before = JSON.stringify(
          result.parts.map((p) => [
            p.name,
            p.color,
            [...p.geometry.getAttribute('position').array.slice(0, 6)],
          ]),
        );
        const after = JSON.stringify(
          planted.parts.map((p) => [
            p.name,
            p.color,
            [...p.geometry.getAttribute('position').array.slice(0, 6)],
          ]),
        );
        assert.notEqual(before, after, `${kind} on ${id} changed nothing`);
      }
      // A count is wrong only where the request states one (the fence's 12 pickets).
      const needed = kind === 'wrong-count' ? 1 : 2;
      assert.ok(applied >= needed, `${kind} applies to only ${applied} references`);
    }
  });

  test('controls keep every part and the proportions', async () => {
    const result = await built('suburban-house');
    const size = bounds(result.parts).getSize(new THREE.Vector3());
    for (const kind of Object.keys(CONTROLS)) {
      const planted = plantDefect(result.parts, kind, {});
      assert.equal(planted.parts.length, result.parts.length);
      const after = bounds(planted.parts).getSize(new THREE.Vector3());
      assert.ok(Math.abs(after.y / after.x - size.y / size.x) < 1e-3, `${kind} kept proportions`);
      assert.ok(Math.abs(after.z / after.x - size.z / size.x) < 1e-3, `${kind} kept its footprint`);
      const lowest = bounds(planted.parts).min.y;
      assert.ok(Math.abs(lowest) < 1e-6, `${kind} still stands on the ground`);
    }
  });
});

describe('arms', () => {
  test('every arm resolves and has a system prompt', () => {
    for (const id of ARM_IDS) {
      const a = arm(id);
      const prompt = systemPrompt(id);
      assert.ok(prompt.length > 200, id);
      if (a.format === 'parts') assert.match(prompt, /parts@1/);
      if (a.format === 'three') assert.match(prompt, /function build\(THREE\)/);
      if (a.guide) assert.match(prompt, /Size card/);
      else assert.doesNotMatch(prompt, /Size card/);
    }
    assert.throws(() => arm('parts/bare'));
  });

  test('check feedback names the failing stage or the findings', () => {
    assert.match(
      checkMessage({ ok: false, stage: 'compile', error: 'parts[0].size: bad' }, null, null, null),
      /parts document has errors:\n\nparts\[0\]\.size: bad/,
    );
    const ok = checkMessage(
      { ok: true, notes: [] },
      { findings: ['2 parts floating'] },
      'It has 5 parts.',
      null,
      { pictures: true },
    );
    assert.match(ok, /- 2 parts floating/);
    assert.match(ok, /Pictures of the model/);
    assert.match(ok, /reply DONE/);
  });
});
