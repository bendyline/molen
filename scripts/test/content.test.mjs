import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { afterEach, test } from 'node:test';
import { metadataDrift, runContent } from '../content.mjs';
import { regenerateMetadata } from '../regenerate-metadata.mjs';

const roots = [];
afterEach(async () => {
  for (const root of roots.splice(0)) {
    assert.ok(resolve(root).startsWith(`${resolve(tmpdir())}${sep}molen-content-`));
    await rm(root, { recursive: true, force: true });
  }
});

// Reads in.txt (from a child process too, which the tracer follows), lists list/, and writes
// out.txt; with --check it only compares.
const STEP = `
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const input = execFileSync(process.execPath, ['-e', "process.stdout.write(require('node:fs').readFileSync('in.txt', 'utf8'))"], { encoding: 'utf8' });
const text = input + ':' + readdirSync('list').sort().join(',');
if (process.argv.includes('--check')) {
  let out;
  try { out = readFileSync('out.txt', 'utf8'); } catch {}
  process.exit(out === text ? 0 : 1);
}
if (input === 'fail') process.exit(2);
writeFileSync('out.txt', text);
`;

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'molen-content-'));
  roots.push(root);
  await mkdir(join(root, 'list'));
  await writeFile(join(root, 'list/a'), '');
  await writeFile(join(root, 'in.txt'), 'one');
  await writeFile(join(root, 'unrelated.txt'), 'x');
  await writeFile(join(root, 'step.mjs'), STEP);
  const steps = [
    { id: 'fixture:step', cwd: '.', script: 'step.mjs', write: [], check: ['--check'] },
  ];
  const content = (options = {}) =>
    runContent({ root, steps, assets: false, build: false, log: () => {}, ...options });
  return { root, content };
}

test('a step runs once, then only when a file it read, listed or wrote changes', async () => {
  const { root, content } = await fixture();
  assert.deepEqual(await content(), ['fixture:step']);
  assert.equal(await readFile(join(root, 'out.txt'), 'utf8'), 'one:a');
  assert.deepEqual(await content(), []);

  await writeFile(join(root, 'unrelated.txt'), 'y');
  assert.deepEqual(await content(), [], 'a file the step never touched');

  // Same bytes, new mtime: the hash decides, and the record keeps the new mtime.
  await writeFile(join(root, 'in.txt'), 'one');
  await utimes(join(root, 'in.txt'), new Date(), new Date(Date.now() + 5000));
  assert.deepEqual(await content(), []);

  await writeFile(join(root, 'in.txt'), 'two');
  assert.deepEqual(await content(), ['fixture:step'], 'read by a child process');
  assert.equal(await readFile(join(root, 'out.txt'), 'utf8'), 'two:a');

  await writeFile(join(root, 'list/b'), '');
  assert.deepEqual(await content(), ['fixture:step'], 'a listed directory gained a file');

  await writeFile(join(root, 'out.txt'), 'edited by hand');
  assert.deepEqual(await content(), ['fixture:step'], 'its output changed');
  assert.equal(await readFile(join(root, 'out.txt'), 'utf8'), 'two:a,b');

  await writeFile(join(root, 'step.mjs'), `${STEP}\n// edited\n`);
  assert.deepEqual(await content(), ['fixture:step'], 'its own script changed');

  assert.deepEqual(await content({ force: true }), ['fixture:step']);
  assert.deepEqual(await content({ only: ['other'] }), []);
});

test('other line endings alone do not run a step again', async () => {
  const { root, content } = await fixture();
  await writeFile(join(root, 'in.txt'), 'one\ntwo\n');
  assert.deepEqual(await content(), ['fixture:step']);
  await writeFile(join(root, 'in.txt'), 'one\r\ntwo\r\n');
  assert.deepEqual(await content(), []);
  await writeFile(join(root, 'in.txt'), 'one\r\n\r\ntwo\r\n');
  assert.deepEqual(await content(), ['fixture:step']);
});

test('check runs a stale step’s own check and writes nothing', async () => {
  const { root, content } = await fixture();
  assert.deepEqual(await content({ check: true }), ['fixture:step'], 'no output yet');
  await content();
  assert.deepEqual(await content({ check: true }), [], 'record current');

  await writeFile(join(root, 'in.txt'), 'three');
  assert.deepEqual(await content({ check: true }), ['fixture:step']);
  assert.equal(await readFile(join(root, 'out.txt'), 'utf8'), 'one:a');

  // Stale record, current output (it was regenerated without this runner): the check passes.
  await writeFile(join(root, 'out.txt'), 'three:a');
  assert.deepEqual(await content({ check: true }), []);
});

test('a failed step keeps no record and stops the run', async () => {
  const { root, content } = await fixture();
  await content();
  await writeFile(join(root, 'in.txt'), 'fail');
  await assert.rejects(content(), /fixture:step failed \(exit 2\)/);
  await writeFile(join(root, 'in.txt'), 'one');
  assert.deepEqual(await content(), [], 'the earlier record still describes one:a');
});

test('metadata drift counts only for the bundle a local build installed', async () => {
  const { root } = await fixture();
  const report = (key, changed) =>
    writeFile(
      join(root, '.artifacts/asset-build/report.json'),
      JSON.stringify({ bundle: { key }, metadata: { changed, added: [], updated: [] } }),
    );
  const stamp = (key, from) =>
    writeFile(
      join(root, '.artifacts/asset-packs/installed.json'),
      JSON.stringify({ format: 'molen/asset-install@1', key, from }),
    );
  assert.deepEqual(await metadataDrift(root), []);
  await mkdir(join(root, '.artifacts/asset-build'), { recursive: true });
  await mkdir(join(root, '.artifacts/asset-packs'), { recursive: true });
  await report('a', ['spec.json']);
  assert.deepEqual(await metadataDrift(root), [], 'nothing is installed');
  await stamp('a', 'build');
  assert.deepEqual(await metadataDrift(root), ['spec.json']);
  await stamp('b', 'build');
  assert.deepEqual(await metadataDrift(root), [], 'the report is for other inputs');
  await stamp('a', 'fetch');
  assert.deepEqual(await metadataDrift(root), [], 'a fetched bundle was not built here');
});

test('regenerating metadata reruns the jobs that recorded writing it, with deterministic Math', async () => {
  const { root } = await fixture();
  const put = async (path, text) => {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), text);
  };
  await put('packages/worldgen/scripts/install-deterministic-math.mjs', 'globalThis.fixed = true;');
  await put(
    'asset-build.json',
    JSON.stringify({
      generators: ['one', 'two'].map((id) => ({ id, command: ['node', `${id}.mjs`] })),
    }),
  );
  await put(
    'one.mjs',
    `import { writeFileSync } from 'node:fs';
    writeFileSync('spec.json', JSON.stringify({ fixed: globalThis.fixed === true }));`,
  );
  await put('two.mjs', `throw new Error('not an owner');`);
  const record = (path) => JSON.stringify({ products: [{ path, size: 0, sha256: '' }] });
  await put('.artifacts/asset-build/jobs/one.json', record('spec.json'));
  await put('.artifacts/asset-build/jobs/two.json', record('other.json'));
  const quiet = { log: () => {} };
  assert.deepEqual(await regenerateMetadata(root, ['spec.json'], quiet), ['one']);
  assert.deepEqual(JSON.parse(await readFile(join(root, 'spec.json'), 'utf8')), { fixed: true });
  await assert.rejects(
    regenerateMetadata(root, ['spec.json', 'missing.json'], quiet),
    /No recorded asset job wrote missing\.json/,
  );
});
