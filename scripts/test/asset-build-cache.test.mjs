import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { existsSync, writeFileSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { afterEach, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { expireEngineJobs } from '../asset-engine.mjs';
import { createAssetFileCache } from '../asset-file-cache.mjs';
import { assetInputs, engineSources } from '../asset-inputs.mjs';
import { createJobCache } from '../asset-job-cache.mjs';
import { isBuildOutput } from '../asset-outputs.mjs';
import { archivePath, packAssets, seedAssets } from '../asset-packs.mjs';
import { buildAssetsFromSource, stopJob } from '../build-assets.mjs';
import { traceVerifiedAssetOutputs } from '../verified-asset-outputs.mjs';

const roots = [];
afterEach(async () => {
  for (const root of roots.splice(0)) {
    assert.ok(resolve(root).startsWith(`${resolve(tmpdir())}${sep}molen-build-cache-`));
    await rm(root, { recursive: true, force: true });
  }
});
async function put(root, path, text) {
  await mkdir(join(root, path, '..'), { recursive: true });
  await writeFile(join(root, path), text);
}
/** What packages/tooling does for an import, on models that are plain text. */
const IMPORTER = `
  import { createHash } from 'node:crypto';
  import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
  import { join } from 'node:path';
  const sha = (bytes) => 'sha256:' + createHash('sha256').update(bytes).digest('hex');
  export async function importAsset({ path, id, assetDir }) {
    const source = readFileSync(path);
    const model = Buffer.concat([Buffer.from('imported '), source]);
    mkdirSync(assetDir, { recursive: true });
    writeFileSync(join(assetDir, 'model.glb'), model);
    writeFileSync(join(assetDir, 'asset.json'), JSON.stringify({
      format: 'molen/asset@1', id, files: { main: 'model.glb' }, hash: sha(model),
      sourceHash: sha(source), stats: { sizeBytes: model.length },
    }));
    return { ok: true };
  }`;
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'molen-build-cache-'));
  roots.push(root);
  execFileSync('git', ['init', '-q'], { cwd: root });
  await put(
    root,
    'asset-build.json',
    JSON.stringify({
      format: 'molen/asset-build@2',
      node: process.versions.node.split('.')[0],
      repository: 'bendyline/molen',
      inputs: { version: 1, data: ['inputs'], exclude: [] },
      generators: ['one', 'two'].map((id) => ({ id, command: ['node', `scripts/${id}.mjs`] })),
      masters: [],
    }),
  );
  for (const file of [
    'packages/schema/dist/index.mjs',
    'packages/worldgen/dist/kernel.mjs',
    'packages/tooling/dist/index.mjs',
    'packages/tooling/dist/cli.mjs',
    'packages/worldgen/scripts/install-deterministic-math.mjs',
  ])
    await put(root, file, file === 'packages/tooling/dist/index.mjs' ? IMPORTER : '');
  await put(root, 'scripts/helper.mjs', 'export const suffix = "geometry";');
  for (const id of ['one', 'two']) {
    await put(root, `inputs/${id}.json`, JSON.stringify({ shape: id }));
    await put(
      root,
      `scripts/${id}.mjs`,
      `
      import { readFile, mkdir, writeFile, appendFile } from 'node:fs/promises';
      const { suffix } = await import('./helper.mjs');
      const input = JSON.parse(await readFile('inputs/${id}.json', 'utf8'));
      if (input.fail) throw new Error('deliberate failure');
      await mkdir('assets/${id}', {recursive:true});
      await writeFile('assets/${id}/model.glb', input.shape + suffix);
      await appendFile('.artifacts/runs.txt', '${id}\\n');
    `,
    );
  }
  return root;
}
const build = (root, options) =>
  buildAssetsFromSource({ root, log: () => {}, concurrency: 2, ...options });
const runIds = (report) =>
  report.generators
    .filter((job) => !job.cached)
    .map((job) => job.id)
    .sort();
async function waitFor(condition, what) {
  const deadline = Date.now() + 20000;
  while (!(await condition())) {
    if (Date.now() > deadline) throw new Error(`Timed out waiting for ${what}`);
    await new Promise((done) => setTimeout(done, 20));
  }
}
const running = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
};

test('verified unchanged GLBs retain cache ownership without rewriting their bytes', async () => {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  const job = plan.generators[0],
    file = join(root, 'assets/reused/model.glb');
  await put(root, 'assets/reused/model.glb', 'verified existing geometry');
  const cache = await createJobCache(root, plan),
    trace = await cache.begin(job);
  await traceVerifiedAssetOutputs([file], { root, directory: trace });
  await assert.rejects(
    traceVerifiedAssetOutputs([join(root, 'asset-build.json')], { root, directory: trace }),
    /repository GLBs/,
  );
  await cache.complete(job, trace);
  await cache.save();
  const current = await createJobCache(root, plan);
  assert.equal(await current.current(job), true);
  assert.deepEqual(current.outputs(job), ['assets/reused/model.glb']);
  assert.equal(await readFile(file, 'utf8'), 'verified existing geometry');
  await writeFile(file, 'changed after verification');
  assert.equal(await current.current(job), false);
});

test('child traces preserve earlier records when a process ID is reused', async () => {
  const root = await fixture();
  const directory = join(root, '.artifacts/pid-reuse');
  await mkdir(directory, { recursive: true });
  execFileSync(
    process.execPath,
    [
      '--import',
      pathToFileURL(resolve('scripts/trace-asset-job.mjs')).href,
      '--input-type=module',
      '-e',
      `
      import {mkdirSync, writeFileSync} from 'node:fs';
      import {join} from 'node:path';
      // Simulate the retained trace of an earlier child with this child's PID.
      writeFileSync(join(process.env.MOLEN_ASSET_TRACE_DIRECTORY, process.pid + '.json'),
        JSON.stringify({dependencies: [], writes: ['assets/previous.glb']}));
      mkdirSync('assets', {recursive: true});
      writeFileSync('assets/current.glb', 'current model');
    `,
    ],
    {
      cwd: root,
      env: {
        ...process.env,
        MOLEN_ASSET_TRACE_ROOT: root,
        MOLEN_ASSET_TRACE_DIRECTORY: directory,
      },
    },
  );
  const traces = await readdir(directory);
  assert.equal(traces.length, 2, 'a later child must not overwrite an earlier trace');
  const records = await Promise.all(
    traces.map(async (name) => JSON.parse(await readFile(join(directory, name), 'utf8'))),
  );
  const writes = records.flatMap((record) => record.writes);
  assert.ok(writes.includes('assets/previous.glb'));
  assert.ok(writes.includes('assets/current.glb'));
});

test('a second local build does no generation, including after an unrelated input edit', async () => {
  const root = await fixture();
  assert.deepEqual(runIds(await build(root)), ['one', 'two']);
  const before = await stat(join(root, 'assets/one/model.glb'));
  const repeat = await build(root);
  assert.deepEqual(runIds(repeat), []);
  assert.equal(repeat.hashes.hashed, 0, 'unchanged files reuse their persisted content hashes');
  assert.ok(repeat.hashes.reused > 0);
  await put(root, 'inputs/unrelated.json', '{"new":"model work elsewhere"}');
  assert.deepEqual(runIds(await build(root)), []);
  assert.equal((await stat(join(root, 'assets/one/model.glb'))).mtimeMs, before.mtimeMs);
  assert.equal(
    (await readFile(join(root, '.artifacts/runs.txt'), 'utf8')).trim().split('\n').length,
    2,
  );
});

test('touching inputs and outputs checks their hashes once without rebuilding models', async () => {
  const root = await fixture();
  await build(root);
  for (const path of ['inputs/one.json', 'assets/two/model.glb']) {
    const file = join(root, path);
    const info = await stat(file);
    await utimes(file, info.atime, new Date(info.mtimeMs + 60_000));
  }
  const touched = await build(root);
  assert.deepEqual(runIds(touched), []);
  assert.equal(touched.hashes.hashed, 2);
  assert.equal((await build(root)).hashes.hashed, 0);
});

test('a checkout with other line endings reruns no job', async () => {
  const root = await fixture();
  const lines = '{\n"shape": "one"\n}\n';
  await put(root, 'inputs/one.json', lines);
  await build(root);
  const helper = await readFile(join(root, 'scripts/helper.mjs'), 'utf8');
  await put(root, 'inputs/one.json', lines.replaceAll('\n', '\r\n'));
  assert.deepEqual(runIds(await build(root)), []);
  await put(root, 'scripts/helper.mjs', `${helper}\r\n`);
  assert.deepEqual(runIds(await build(root)), ['one', 'two'], 'a new line is a change');
  await put(root, 'scripts/helper.mjs', `${helper}\n`);
  assert.deepEqual(runIds(await build(root)), []);
});

test('missing or malformed hash hints recheck bytes without discarding successful jobs', async () => {
  const root = await fixture();
  await build(root);
  const path = '.artifacts/asset-build/file-hashes.json';
  await put(root, path, 'invalid JSON');
  const recovered = await build(root);
  assert.deepEqual(runIds(recovered), []);
  assert.ok(recovered.hashes.hashed > 0);
  await rm(join(root, path));
  const missing = await build(root);
  assert.deepEqual(runIds(missing), []);
  assert.ok(missing.hashes.hashed > 0);
  assert.equal((await build(root)).hashes.hashed, 0);
});

test('a file edited during hashing is checked again on the next read', async () => {
  const root = await fixture();
  const file = join(root, 'inputs/one.json');
  const cache = await createAssetFileCache(root);
  const digest = () => readFile(file, 'utf8');
  const old = await digest();
  assert.equal(
    await cache.get(file, 'test', async () => {
      await writeFile(file, 'changed during the read');
      return old;
    }),
    old,
  );
  assert.equal(await cache.get(file, 'test', digest), 'changed during the read');
  await cache.save();
  const restored = await createAssetFileCache(root);
  assert.equal(
    restored.getSync(file, 'test', () => assert.fail('unchanged file must not be read')),
    'changed during the read',
  );
  const forced = await createAssetFileCache(root, { force: true });
  assert.equal(await forced.get(file, 'test', digest), 'changed during the read');
  assert.equal(forced.stats.hashed, 1);
});

test('recording more than 8192 LOD sidecars preserves replay order on Windows', async () => {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  const job = plan.generators[0];
  const cache = await createJobCache(root, plan);
  await mkdir(join(root, '.artifacts/asset-build/jobs'), { recursive: true });
  // Reuse two files to exercise the full read count without creating a large fixture.
  await put(root, 'assets/a/asset.json', 'a');
  await put(root, 'assets/b/asset.json', 'b');
  await put(root, 'assets/a/model.glb', 'mesh');
  const paths = Array.from({ length: 9321 }, (_, i) =>
    i % 2 ? 'assets/b/asset.json' : 'assets/a/asset.json',
  );
  await cache.record(job, [], ['assets/a/model.glb'], paths)();
  await cache.save();
  const file = join(root, '.artifacts/asset-build/jobs', `${job.id}.json`);
  const record = JSON.parse(await readFile(file, 'utf8'));
  assert.deepEqual(
    record.replay.map(({ path }) => path),
    paths,
  );
  assert.equal(Buffer.from(record.replay.at(-1).bytes, 'base64').toString(), 'a');
});

test('hashing thousands of outputs at once keeps only a few files open', async () => {
  const root = await fixture();
  const paths = [];
  for (let index = 0; index < 300; index++) {
    paths.push(join(root, `assets/many/${index}.glb`));
    await put(root, `assets/many/${index}.glb`, String(index));
  }
  const cache = await createAssetFileCache(root);
  let open = 0,
    peak = 0;
  const values = await Promise.all(
    paths.map((path) =>
      cache.get(path, 'test', async () => {
        peak = Math.max(peak, ++open);
        await new Promise((done) => setTimeout(done, 1));
        open--;
        return readFile(path, 'utf8');
      }),
    ),
  );
  assert.deepEqual(
    values,
    paths.map((_, index) => String(index)),
  );
  // The landmark LOD job's ~8,900 outputs, hashed together, used to fail with EMFILE.
  assert.ok(peak <= 64, `${peak} hashes ran at once`);
});

test('only a changed model is regenerated, and shared dynamic recipe changes invalidate dependents', async () => {
  const root = await fixture();
  await build(root);
  await put(root, 'inputs/one.json', '{"shape":"changed"}');
  assert.deepEqual(runIds(await build(root)), ['one']);
  await put(root, 'scripts/helper.mjs', 'export const suffix = "new geometry";');
  assert.deepEqual(runIds(await build(root)), ['one', 'two']);
  assert.deepEqual(runIds(await build(root)), []);
});

test('a place added to the structure index reruns only jobs that go through the list', async () => {
  const root = await fixture();
  const index = 'content/worldgen/source/structure-index.json';
  const list = (...keys) =>
    put(root, index, JSON.stringify(keys.map((key) => ({ key, sourcePath: `assets/${key}` }))));
  await put(
    root,
    'packages/worldgen/scripts/structure-source-paths.mjs',
    `import { readFileSync } from 'node:fs';
     export const knownSourceEntries = () => JSON.parse(readFileSync('${index}', 'utf8'));
     export const structureSourceDirectory = (key) =>
       knownSourceEntries().find((entry) => entry.key === key).sourcePath;`,
  );
  const job = (id, name, body) =>
    put(
      root,
      `scripts/${id}.mjs`,
      `import { mkdirSync, writeFileSync } from 'node:fs';
       import { ${name} } from '../packages/worldgen/scripts/structure-source-paths.mjs';
       const directory = ${body};
       mkdirSync(directory, { recursive: true });
       writeFileSync(directory + '/model.glb', '${id}');`,
    );
  // "one" asks where its model lives; "two" goes through every place.
  await job('one', 'structureSourceDirectory', "structureSourceDirectory('one')");
  await job('two', 'knownSourceEntries', "'assets/two-of-' + knownSourceEntries().length");
  await list('one');
  await build(root);
  await list('one', 'another');
  assert.deepEqual(runIds(await build(root)), ['two']);
  assert.deepEqual(runIds(await build(root)), []);
  // A folder that moves takes the model with it, so its job runs again.
  await put(root, index, JSON.stringify([{ key: 'one', sourcePath: 'assets/moved' }]));
  await rm(join(root, 'assets/one'), { recursive: true });
  assert.deepEqual(runIds(await build(root)), ['one', 'two']);
  assert.ok(existsSync(join(root, 'assets/moved/model.glb')));
});

/** A published bundle's release: its listing and its attachments, served as GitHub serves them. */
function releaseServer(root, manifest) {
  const packs = join(root, '.artifacts/asset-packs');
  return async (url) => {
    if (url.startsWith('https://api.github.com/'))
      return Response.json([
        {
          tag_name: manifest.release,
          draft: false,
          published_at: '2026-11-24T00:00:00Z',
          assets: (await readdir(join(packs, manifest.release))).map((name) => ({ name })),
        },
      ]);
    const file = url.split('/').at(-1);
    const archive = manifest.archives.find((item) => item.file === file);
    return new Response(
      await readFile(archive ? archivePath(packs, archive) : join(packs, manifest.release, file)),
    );
  };
}

test('a fresh checkout seeded with an earlier build reruns only what changed since', async () => {
  // One run builds and publishes its bundle with its job records; the next starts from them.
  const earlier = await fixture();
  await put(earlier, 'LICENSE', 'Fixture license\n');
  assert.deepEqual(runIds(await build(earlier)), ['one', 'two']);
  const manifest = await packAssets({ root: earlier, log: () => {} });
  assert.equal(manifest.records.file, 'asset-records.tar.gz');
  const fresh = await fixture();
  await put(fresh, 'LICENSE', 'Fixture license\n');
  await put(fresh, 'inputs/one.json', '{"shape":"changed"}');
  const messages = [];
  assert.equal(
    await seedAssets({
      root: fresh,
      fetchImpl: releaseServer(earlier, manifest),
      log: (line) => messages.push(line),
    }),
    manifest.release,
  );
  assert.match(messages.at(-1), /1 inputs differ; 2 restored/);
  assert.deepEqual(runIds(await build(fresh)), ['one']);
  assert.equal(await readFile(join(fresh, 'assets/two/model.glb'), 'utf8'), 'twogeometry');
  assert.equal(await readFile(join(fresh, 'assets/one/model.glb'), 'utf8'), 'changedgeometry');
  assert.equal((await readFile(join(fresh, '.artifacts/runs.txt'), 'utf8')).trim(), 'one');
});

test('a job that carves engine code reruns, under a new bundle name, when that code changes', async () => {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  const entry = 'packages/figures/src/kernel.ts';
  plan.generators[0].engine = [entry];
  await put(root, 'asset-build.json', JSON.stringify(plan));
  await put(root, entry, "export { body } from './kernel/body';\n");
  await put(
    root,
    'packages/figures/src/kernel/body.ts',
    "import './shape';\nexport const body = 1;\n",
  );
  await put(root, 'packages/figures/src/kernel/shape.ts', 'export {};\n');
  await put(root, 'packages/figures/src/client.ts', 'export {};\n');
  const compiled = async (body) => {
    await put(root, 'packages/figures/dist/kernel.mjs', 'export * from "./body-1a2b.mjs";\n');
    await put(root, 'packages/figures/dist/body-1a2b.mjs', `export const body = ${body};\n`);
  };
  await compiled(1);
  assert.deepEqual(engineSources(root, entry), [
    entry,
    'packages/figures/src/kernel/body.ts',
    'packages/figures/src/kernel/shape.ts',
  ]);
  const { key, inputs } = await assetInputs(root);
  assert.ok(inputs.some(([path]) => path === 'packages/figures/src/kernel/shape.ts'));
  const quiet = { log: () => {} };
  assert.deepEqual(await expireEngineJobs(root, quiet), []);
  await build(root);
  assert.deepEqual(await expireEngineJobs(root, quiet), []);
  assert.deepEqual(runIds(await build(root)), []);

  // Nor do other line endings of the code it does reach.
  const compiledBody = 'packages/figures/dist/body-1a2b.mjs';
  const code = await readFile(join(root, compiledBody), 'utf8');
  await put(root, compiledBody, code.replaceAll('\n', '\r\n'));
  assert.deepEqual(await expireEngineJobs(root, quiet), []);
  await put(root, compiledBody, code);

  // Code the entry point does not reach changes nothing.
  await put(root, 'packages/figures/src/client.ts', 'export const other = 1;\n');
  await put(root, 'packages/figures/dist/client.mjs', 'export const other = 1;\n');
  assert.equal((await assetInputs(root)).key, key);
  assert.deepEqual(await expireEngineJobs(root, quiet), []);

  // A source it does reach names a new bundle; the compiled change reruns that job and no other.
  await put(root, 'packages/figures/src/kernel/shape.ts', 'export const taller = true;\n');
  assert.notEqual((await assetInputs(root)).key, key);
  assert.deepEqual(await expireEngineJobs(root, quiet), [], 'not compiled yet');
  await compiled(2);
  const messages = [];
  assert.deepEqual(await expireEngineJobs(root, { log: (line) => messages.push(line) }), ['one']);
  assert.match(messages[0], /one runs again: .*packages\/figures\/src\/kernel\.ts/);
  // A build that stops before the job ran must not leave its old models looking current.
  assert.deepEqual(await expireEngineJobs(root, quiet), []);
  assert.deepEqual(runIds(await build(root)), ['one']);
  assert.deepEqual(await expireEngineJobs(root, quiet), []);
  assert.deepEqual(runIds(await build(root)), []);

  // Records from a machine that never noted the engine code it ran do not vouch for it.
  await rm(join(root, '.artifacts/asset-build/jobs/one.engine.json'));
  assert.deepEqual(await expireEngineJobs(root, quiet), ['one']);
  assert.deepEqual(runIds(await build(root)), ['one']);

  await put(root, 'packages/figures/src/kernel/body.ts', "import './gone';\n");
  await assert.rejects(assetInputs(root), /body\.ts imports \.\/gone, which does not exist/);
  plan.generators[0].engine = ['packages/figures/dist/kernel.mjs'];
  await put(root, 'asset-build.json', JSON.stringify(plan));
  await assert.rejects(assetInputs(root), /Generator one: "engine" lists/);
});

test('missing or corrupted output rebuilds only its generator; force rebuilds all', async () => {
  const root = await fixture();
  await build(root);
  await rm(join(root, 'assets/one/model.glb'));
  assert.deepEqual(runIds(await build(root)), ['one']);
  const file = join(root, 'assets/two/model.glb');
  const original = await stat(file);
  const bytes = await readFile(file);
  await writeFile(file, Buffer.alloc(bytes.length, 32));
  await utimes(file, original.atime, original.mtime);
  assert.deepEqual(runIds(await build(root)), ['two']);
  assert.deepEqual(runIds(await build(root, { force: true })), ['one', 'two']);
});

test('successful jobs remain cached when a sibling fails', async () => {
  const root = await fixture();
  await put(root, 'inputs/two.json', '{"shape":"two","fail":true}');
  await assert.rejects(build(root), /deliberate failure/);
  await put(root, 'inputs/two.json', '{"shape":"fixed"}');
  assert.deepEqual(runIds(await build(root)), ['two']);
  assert.deepEqual(runIds(await build(root)), []);
});

// 0xC0000005 is how Windows ends a process for an access violation; only Windows reports it so.
const windowsOnly = { skip: process.platform !== 'win32' };
const crashRetry = (id) =>
  `  Generator ${id} lost a Node process to an access violation; retrying once in 2 seconds.`;

/**
 * Build a fixture whose generators are `scripts`, then `check` the outcome. Each script records
 * every attempt that reaches it as a line of `.artifacts/<id>-attempts.txt`. Windows can spend the
 * one retry before the deliberate crash does: a real access violation (the flake the retry exists
 * for) can end an attempt before its script's first line. So a first run that fails its check runs
 * once more on a fresh fixture; a broken retry fails both. Each failed run reports what it left
 * (retries logged, attempt lines, build error) as a test diagnostic.
 */
async function crashScenario(t, scripts, check) {
  for (let run = 1; ; run++) {
    const root = await fixture();
    for (const [id, text] of Object.entries(scripts)) await put(root, `scripts/${id}.mjs`, text);
    const messages = [];
    const outcome = await build(root, { log: (message) => messages.push(message) }).then(
      (report) => ({ report }),
      (error) => ({ error }),
    );
    const attempts = {};
    for (const id of Object.keys(scripts))
      attempts[id] = await readFile(join(root, `.artifacts/${id}-attempts.txt`), 'utf8').catch(
        () => '',
      );
    try {
      return await check({ root, messages, attempts, ...outcome });
    } catch (failure) {
      const head = (error) => error.message.split('\n')[0];
      const left = Object.entries(attempts).map(
        ([id, text]) =>
          `${id} ${messages.includes(crashRetry(id)) ? 'retried' : 'not retried'}, saw [${text.split('\n').filter(Boolean)}]`,
      );
      const built =
        outcome.error === failure
          ? ''
          : `; build ${outcome.error ? `failed: ${head(outcome.error)}` : 'succeeded'}`;
      t.diagnostic(`Run ${run} failed (${head(failure)}${built}); ${left.join('; ')}.`);
      if (run > 1) throw failure;
    }
  }
}

// A job reports the process it lost by dying of the uncaught error, and Node colours that report
// whenever FORCE_COLOR is set: "code: \x1b[33m3221225477\x1b[39m". `node --test` sets it for
// every test file when it reports to a terminal, so the environment must not choose the form:
// the build once missed the coloured one, which failed this test from a terminal and nowhere else.
for (const [output, forceColor] of [
  ['plain', undefined],
  ['coloured', '1'],
])
  test(
    `a generator that loses a Node process to an access violation runs once more (${output} output)`,
    windowsOnly,
    async (t) => {
      const inherited = process.env.FORCE_COLOR;
      t.after(() => {
        if (inherited === undefined) delete process.env.FORCE_COLOR;
        else process.env.FORCE_COLOR = inherited;
      });
      if (forceColor === undefined) delete process.env.FORCE_COLOR;
      else process.env.FORCE_COLOR = forceColor;
      // On the first attempt that reaches it, one's own process dies; two starts a process that does.
      await crashScenario(
        t,
        {
          one: `
    import {appendFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
    const first = !existsSync('.artifacts/one-attempts.txt');
    appendFileSync('.artifacts/one-attempts.txt', first ? 'first\\n' : 'again\\n');
    if (first) process.exit(0xC0000005);
    mkdirSync('assets/one', {recursive: true});
    writeFileSync('assets/one/model.glb', 'one');
  `,
          two: `
    import {execFile} from 'node:child_process';
    import {appendFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
    import {promisify} from 'node:util';
    const first = !existsSync('.artifacts/two-attempts.txt');
    appendFileSync('.artifacts/two-attempts.txt', first ? 'first\\n' : 'again\\n');
    if (first) await promisify(execFile)(process.execPath, ['-e', 'process.exit(0xC0000005)']);
    mkdirSync('assets/two', {recursive: true});
    writeFileSync('assets/two/model.glb', 'two');
  `,
        },
        async ({ root, messages, attempts, report, error }) => {
          if (error) throw error;
          assert.deepEqual(runIds(report), ['one', 'two']);
          for (const id of ['one', 'two']) {
            assert.equal(attempts[id], 'first\nagain\n');
            assert.ok(messages.includes(crashRetry(id)));
            assert.equal(await readFile(join(root, `assets/${id}/model.glb`), 'utf8'), id);
          }
          assert.deepEqual(runIds(await build(root)), []);
        },
      );
    },
  );

test(
  'a process that crashes on every attempt fails after the second; other failures run once',
  windowsOnly,
  async (t) => {
    await crashScenario(
      t,
      {
        one: `
    import {appendFileSync} from 'node:fs';
    appendFileSync('.artifacts/one-attempts.txt', 'attempt\\n');
    throw Error('deliberate failure');
  `,
        two: `
    import {appendFileSync} from 'node:fs';
    appendFileSync('.artifacts/two-attempts.txt', 'attempt\\n');
    process.exit(0xC0000005);
  `,
      },
      ({ attempts, error }) => {
        assert.ok(error, 'the build should fail');
        assert.match(error.message, /Generator one failed \(exit 1\)/);
        assert.match(error.message, /deliberate failure/);
        assert.match(error.message, /Generator two failed \(exit 3221225477\)/);
        assert.equal(attempts.one, 'attempt\n');
        assert.equal(attempts.two, 'attempt\nattempt\n');
      },
    );
  },
);

test('after-import progress and its log are visible before the job exits', async () => {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  plan.afterImport = [{ id: 'lods', command: ['node', 'scripts/lods.mjs'] }];
  await put(root, 'asset-build.json', JSON.stringify(plan));
  await put(
    root,
    'scripts/lods.mjs',
    `
    import {existsSync, readFileSync, writeFileSync} from 'node:fs';
    console.log('1/2 model-one complete');
    const deadline = Date.now() + 5000;
    while (!existsSync('.artifacts/progress-seen') ||
      !existsSync('.artifacts/asset-build/logs/lods.log') ||
      !readFileSync('.artifacts/asset-build/logs/lods.log', 'utf8').includes('1/2 model-one complete')) {
      if (Date.now() > deadline) throw Error('progress was buffered until exit');
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    writeFileSync('assets/one/lod.glb', 'derived model');
    console.error('2/2 model-two complete');
  `,
  );
  const messages = [];
  await build(root, {
    log: (message) => {
      messages.push(message);
      if (message.includes('1/2 model-one complete'))
        writeFileSync(join(root, '.artifacts/progress-seen'), 'seen while running');
    },
  });
  assert.ok(messages.some((message) => message.startsWith('Running lods (log: ')));
  assert.ok(messages.includes('  1/2 model-one complete'));
  assert.ok(messages.includes('  2/2 model-two complete'));
  const log = await readFile(join(root, '.artifacts/asset-build/logs/lods.log'), 'utf8');
  assert.match(log, /1\/2 model-one complete/);
  assert.match(log, /2\/2 model-two complete/);
});

test('a deterministic after-import failure runs once and preserves successful generator caches', async () => {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  plan.afterImport = [{ id: 'lods', command: ['node', 'scripts/lods.mjs'] }];
  await put(root, 'asset-build.json', JSON.stringify(plan));
  await put(
    root,
    'scripts/lods.mjs',
    `
    import {appendFileSync} from 'node:fs';
    appendFileSync('.artifacts/lod-attempts.txt', 'attempt\\n');
    throw Error('street: authored derivative exceeds its triangle ceiling');
  `,
  );
  await assert.rejects(build(root), /authored derivative exceeds its triangle ceiling/);
  assert.equal(await readFile(join(root, '.artifacts/lod-attempts.txt'), 'utf8'), 'attempt\n');
  const cache = await createJobCache(root, plan);
  for (const job of plan.generators) assert.equal(await cache.current(job), true);
});

test('directory discoveries, optional files and generated metadata remain cache-correct', async () => {
  const root = await fixture();
  await mkdir(join(root, 'inputs/parts'));
  await put(root, 'inputs/parts/a.txt', 'a');
  await put(
    root,
    'scripts/one.mjs',
    `
    import fs from 'node:fs';
    const names = fs.readdirSync('inputs/parts');
    const extra = fs.existsSync('inputs/optional.txt') ? fs.readFileSync('inputs/optional.txt', 'utf8') : '';
    try { fs.readFileSync('assets/one/generated.json'); } catch {}
    fs.mkdirSync('assets/one', {recursive:true});
    fs.writeFileSync('assets/one/model.glb', names.join(',') + extra);
    fs.writeFileSync('assets/one/generated.json', JSON.stringify({names}));
  `,
  );
  const report = await build(root);
  // A file that only a commit may add is reported, and stays out of the checkout.
  assert.deepEqual(report.metadata.added, ['assets/one/generated.json']);
  assert.equal(existsSync(join(root, 'assets/one/generated.json')), false);
  assert.equal(
    await readFile(
      join(root, '.artifacts/asset-build/overlay/one/files/assets/one/generated.json'),
      'utf8',
    ),
    '{"names":["a.txt"]}',
  );
  assert.deepEqual(runIds(await build(root)), []);
  await put(root, 'inputs/parts/b.txt', 'b');
  assert.deepEqual(runIds(await build(root)), ['one']);
  await put(root, 'inputs/optional.txt', 'optional');
  assert.deepEqual(runIds(await build(root)), ['one']);
});

/** A library whose one model is generated, imported (or copied), and given a detail level. */
async function library(pipeline = 'import') {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  plan.afterImport = [{ id: 'derived', command: ['node', 'scripts/derived.mjs'] }];
  await put(root, 'asset-build.json', JSON.stringify(plan));
  // Like the landmark LODs: adds to the sidecar what its import does not write.
  await put(
    root,
    'scripts/derived.mjs',
    `
    import {readFile, writeFile, appendFile} from 'node:fs/promises';
    import {createHash} from 'node:crypto';
    const directory = 'content/library/assets/one/';
    const metadata = JSON.parse(await readFile(directory + 'asset.json'));
    const model = await readFile(directory + 'model.glb');
    if (metadata.hash !== 'sha256:' + createHash('sha256').update(model).digest('hex')) throw Error('stale import metadata');
    await writeFile(directory + 'lod.glb', model);
    await writeFile(directory + 'asset.json', JSON.stringify({...metadata, runtimeLods: {levels: ['lod.glb']}}));
    await appendFile('.artifacts/derived-runs.txt', 'ran\\n');
  `,
  );
  const script = await readFile(join(root, 'scripts/one.mjs'), 'utf8');
  await put(
    root,
    'scripts/one.mjs',
    `${script.replaceAll('assets/one', 'content/library/source/one/models')}
    await writeFile('content/library/source/one/README.md', 'generated notes');`,
  );
  await put(root, 'content/library/source/one/README.md', 'authored notes');
  await put(root, 'content/library/project.json', '{}');
  await put(
    root,
    'content/library/source/one/source.json',
    JSON.stringify({
      format: 'molen/source-bundle@1',
      files: {
        models: [
          { path: 'models/model.glb', assetId: 'one', output: 'assets/one/asset.json', pipeline },
        ],
      },
    }),
  );
  return root;
}

/** Every file of a checkout that Git would commit: all but GLBs, built sidecars and .artifacts. */
async function committedFiles(root) {
  const files = {};
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    const path = join(entry.parentPath, entry.name);
    const name = path
      .slice(root.length + 1)
      .split(sep)
      .join('/');
    if (!entry.isFile() || /^\.(git|artifacts)\//.test(name) || isBuildOutput(name)) continue;
    files[name] = await readFile(path, 'utf8');
  }
  return files;
}

test('a build imports what changed, writes its sidecars, and changes no committed file', async () => {
  const root = await library();
  const committed = await committedFiles(root);
  const messages = [];
  const first = await build(root, { log: (message) => messages.push(message) });
  assert.equal(first.imports.run, 1);
  assert.deepEqual(first.metadata.changed, ['content/library/source/one/README.md']);
  assert.match(
    messages.join('\n'),
    /would now write a committed file differently[\s\S]*one\/README\.md/,
  );
  assert.deepEqual(await committedFiles(root), committed);
  const sidecar = join(root, 'content/library/assets/one/asset.json');
  const assertSidecar = async () => {
    const metadata = JSON.parse(await readFile(sidecar, 'utf8'));
    const model = await readFile(join(root, 'content/library/assets/one/model.glb'));
    assert.equal(metadata.hash, `sha256:${createHash('sha256').update(model).digest('hex')}`);
    assert.equal(metadata.stats.sizeBytes, model.length);
    assert.deepEqual(metadata.runtimeLods, { levels: ['lod.glb'] });
  };
  await assertSidecar();
  let next = await build(root);
  assert.deepEqual(runIds(next), []);
  assert.equal(next.imports.run, 0);
  await assertSidecar();
  const derivedRuns = () => readFile(join(root, '.artifacts/derived-runs.txt'), 'utf8');
  assert.equal(await derivedRuns(), 'ran\n');
  // A checkout of another commit can delete or replace it. The records have it.
  await rm(sidecar);
  next = await build(root);
  assert.equal(next.imports.run, 0);
  await assertSidecar();
  await rm(join(root, 'content/library/assets/one/lod.glb'));
  next = await build(root);
  assert.deepEqual(runIds(next), []);
  assert.equal(next.imports.run, 0);
  await assertSidecar();
  await rm(join(root, 'content/library/assets/one/model.glb'));
  next = await build(root);
  assert.deepEqual(runIds(next), []);
  assert.equal(next.imports.run, 1);
  await put(root, 'inputs/one.json', '{"shape":"changed"}');
  next = await build(root);
  assert.deepEqual(runIds(next), ['one']);
  assert.equal(next.imports.run, 1);
  assert.equal((await build(root)).imports.run, 0);
  await assertSidecar();
  await put(root, 'inputs/one.json', committed['inputs/one.json']);
  assert.deepEqual(await committedFiles(root), committed);
});

test('a build killed in a later stage keeps the records of its generators', async () => {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  plan.afterImport = [{ id: 'later', command: ['node', 'scripts/later.mjs'] }];
  await put(root, 'asset-build.json', JSON.stringify(plan));
  await put(
    root,
    'scripts/later.mjs',
    `
    import { existsSync, writeFileSync } from 'node:fs';
    ${HOLD}
    writeFileSync('assets/one/level.glb', 'level');
  `,
  );
  await killBuildWhileHeld(root);
  assert.deepEqual(runIds(await build(root)), []);
});

test('a copied model keeps the bytes of its source, and its sidecar says so', async () => {
  const root = await library('copy');
  await build(root);
  const read = (path) => readFile(join(root, 'content/library', path));
  const model = await read('assets/one/model.glb');
  assert.deepEqual(model, await read('source/one/models/model.glb'));
  const sidecar = JSON.parse(await read('assets/one/asset.json'));
  assert.equal(sidecar.hash, `sha256:${createHash('sha256').update(model).digest('hex')}`);
  assert.equal(sidecar.stats.sizeBytes, model.length);
  assert.equal((await build(root)).imports.run, 0);
});

test('import records from before the importer had its own file still stand', async () => {
  const root = await library();
  // The build depends on the importer's bytes when the checkout has it, as this repository does.
  await put(root, 'scripts/import-asset.mjs', await readFile('scripts/import-asset.mjs', 'utf8'));
  await build(root);
  const path = join(root, '.artifacts/asset-build/jobs/import-one.json');
  const record = JSON.parse(await readFile(path, 'utf8'));
  const importer = record.dependencies.find((d) => d.path === 'scripts/import-asset.mjs');
  assert.ok(importer);
  const former = '7c125b077082c8b03c6abc24d2ce1be97320a08a14422ff5fbfcdd515eae21ed';
  Object.assign(importer, { path: 'scripts/build-assets.mjs', value: former });
  await writeFile(path, JSON.stringify(record));
  assert.equal((await build(root)).imports.run, 0);
  // An edited importer is another matter.
  await put(root, 'scripts/import-asset.mjs', '// another importer');
  assert.equal((await build(root)).imports.run, 1);
});

test('after-import outputs survive repeat builds and only their missing files need regeneration', async () => {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  plan.afterImport = [{ id: 'lods', command: ['node', 'scripts/lods.mjs'] }];
  await put(root, 'asset-build.json', JSON.stringify(plan));
  await put(
    root,
    'scripts/lods.mjs',
    `
    import {readFile, writeFile, appendFile} from 'node:fs/promises';
    await writeFile('assets/one/lod.glb', await readFile('assets/one/model.glb'));
    await writeFile('assets/one/asset.json', JSON.stringify({generated: true}));
    await appendFile('.artifacts/lods.txt', 'ran\\n');
  `,
  );
  await build(root);
  assert.deepEqual(runIds(await build(root)), []);
  assert.equal(await readFile(join(root, '.artifacts/lods.txt'), 'utf8'), 'ran\n');
  await rm(join(root, 'assets/one/lod.glb'));
  assert.deepEqual(runIds(await build(root)), []);
  assert.equal(await readFile(join(root, '.artifacts/lods.txt'), 'utf8'), 'ran\nran\n');
});

test('non-Node jobs reuse their declared output trees independently of unrelated models', async () => {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  const job = {
    id: 'python',
    command: ['python', 'scripts/python/generate.py'],
    outputs: ['content/python/source'],
  };
  plan.generators.push(job);
  plan.inputs.data.push('content/python/source');
  await put(root, 'asset-build.json', JSON.stringify(plan));
  await put(root, job.command[1], '# deterministic generator');
  await put(root, 'content/python/source/model.json', '{"shape":"one"}');
  const open = async () => createJobCache(root, plan, { inputs: (await assetInputs(root)).inputs });
  const cache = await open();
  const trace = await cache.begin(job);
  await put(root, 'content/python/source/model.glb', 'geometry');
  await cache.complete(job, trace);
  await cache.save();
  assert.equal(await (await open()).current(job), true);
  await put(root, 'inputs/one.json', '{"shape":"unrelated edit"}');
  assert.equal(await (await open()).current(job), true);
  await put(root, 'content/python/source/model.json', '{"shape":"changed"}');
  assert.equal(await (await open()).current(job), false);
});

test('a stopped build ends its jobs and their processes, and leaves committed files alone', async () => {
  const root = await fixture();
  await put(root, 'content/notes.md', 'authored notes');
  await put(
    root,
    'scripts/one.mjs',
    `
    import { spawn } from 'node:child_process';
    import { writeFileSync } from 'node:fs';
    writeFileSync('content/notes.md', 'generated notes');
    // A process of the job's own that would write once the build had ended.
    spawn(process.execPath, ['-e', "setTimeout(() => require('fs').writeFileSync('content/late.md', 'late'), 1500)"], { stdio: 'ignore' });
    writeFileSync('.artifacts/one-started', String(process.pid));
    await new Promise((resolve) => setTimeout(resolve, 30000));
  `,
  );
  const listeners = process.listenerCount('SIGINT');
  const controller = new AbortController();
  const started = join(root, '.artifacts/one-started');
  const watch = setInterval(() => existsSync(started) && controller.abort(), 10);
  try {
    await assert.rejects(build(root, { signal: controller.signal }), { name: 'AbortError' });
  } finally {
    clearInterval(watch);
  }
  assert.equal(await readFile(join(root, 'content/notes.md'), 'utf8'), 'authored notes');
  assert.equal(running(Number(await readFile(started, 'utf8'))), false);
  await new Promise((done) => setTimeout(done, 2500));
  assert.equal(existsSync(join(root, 'content/late.md')), false);
  assert.equal(process.listenerCount('SIGINT'), listeners);
});

test('stopping a job that has just finished is not an error', {
  skip: process.platform === 'win32',
}, async () => {
  // A job leads its own process group. Once it has exited and before this process has reaped
  // it, macOS refuses a signal to that group with EPERM, where it would say ESRCH a moment
  // later. Nothing here yields to the event loop until the job is in that state.
  const child = spawn(process.execPath, ['-e', ''], { detached: true, stdio: 'ignore' });
  const exited = () =>
    execFileSync('ps', ['-o', 'stat=', '-p', String(child.pid)], { encoding: 'utf8' })
      .trim()
      .startsWith('Z');
  const deadline = Date.now() + 20000;
  while (!exited()) assert.ok(Date.now() < deadline, 'the job did not exit');
  stopJob(child);
  await once(child, 'exit');
  stopJob(child);
});

// A job that, while `.artifacts/hold` exists, reports its PID and then waits to be killed.
const HOLD = `
  if (existsSync('.artifacts/hold')) {
    writeFileSync('.artifacts/job-started', String(process.pid));
    while (!existsSync('.artifacts/release')) await new Promise((resolve) => setTimeout(resolve, 10));
    process.exit(1);
  }`;

/** Build in another process, and kill it outright once a held job has started. */
async function killBuildWhileHeld(root) {
  await put(root, '.artifacts/hold', '');
  const module = pathToFileURL(resolve('scripts/build-assets.mjs')).href;
  const builder = spawn(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import { buildAssetsFromSource } from ${JSON.stringify(module)};
      await buildAssetsFromSource({ root: ${JSON.stringify(root)}, log: () => {}, concurrency: 2 });`,
    ],
    { stdio: 'ignore' },
  );
  const started = join(root, '.artifacts/job-started');
  await waitFor(() => existsSync(started), 'the held job to start');
  const job = Number(await readFile(started, 'utf8'));
  // No handler runs: like a closed window, a crash or a lost machine.
  builder.kill('SIGKILL');
  await once(builder, 'exit');
  // Outside Windows the job outlives the build; let it go without writing anything more.
  await writeFile(join(root, '.artifacts/release'), '');
  await waitFor(() => !running(job), 'the held job to exit');
  await rm(join(root, '.artifacts/hold'));
}

test('a build killed outright leaves committed files alone, and the next one just builds', async () => {
  const root = await fixture();
  await put(root, 'content/notes.md', 'authored notes');
  await put(root, 'content/edited.md', 'authored too');
  await put(
    root,
    'scripts/one.mjs',
    `
    import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
    import { writeFile } from 'node:fs/promises';
    mkdirSync('assets/one', { recursive: true });
    writeFileSync('assets/one/model.glb', 'one');
    if (existsSync('.artifacts/hold')) {
      // Replaced through a temporary file, as the worldgen indexes are.
      writeFileSync('content/notes.md.tmp', 'half-built notes');
      renameSync('content/notes.md.tmp', 'content/notes.md');
      await writeFile('content/edited.md', 'half-built too');
      // The job itself sees what it wrote.
      if (readFileSync('content/notes.md', 'utf8') !== 'half-built notes') process.exit(3);
    }
    ${HOLD}
  `,
  );
  const committed = await committedFiles(root);
  // A model no job makes is set aside while the jobs run, and must outlive the build that did it.
  await put(root, 'assets/mine/model.glb', 'made by hand');
  await killBuildWhileHeld(root);
  assert.deepEqual(await committedFiles(root), committed);
  const report = await build(root);
  assert.deepEqual(runIds(report), ['one', 'two']);
  assert.deepEqual(await committedFiles(root), committed);
  assert.equal(await readFile(join(root, 'assets/mine/model.glb'), 'utf8'), 'made by hand');
});

test('an after-import job that read rewritten metadata still owns its outputs', async () => {
  const root = await fixture();
  const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
  plan.afterImport = [{ id: 'lods', command: ['node', 'scripts/lods.mjs'] }];
  await put(root, 'asset-build.json', JSON.stringify(plan));
  // Generator one rewrites a shared index, which later jobs still read as committed.
  await put(root, 'content/index.json', '{"committed":true}');
  const script = await readFile(join(root, 'scripts/one.mjs'), 'utf8');
  await put(
    root,
    'scripts/one.mjs',
    `${script}\nawait writeFile('content/index.json', '{"regenerated":true}');`,
  );
  const lods = `
    import { existsSync } from 'node:fs';
    import { appendFile, readFile, writeFile } from 'node:fs/promises';
    await readFile('content/index.json');
    const reused = existsSync('assets/one/lod.glb');
    await writeFile('assets/one/lod.glb', await readFile('assets/one/model.glb'));
    await appendFile('.artifacts/lods.txt', reused ? 'reused\\n' : 'built\\n');
  `;
  await put(root, 'scripts/lods.mjs', lods);
  await build(root);
  assert.equal(await readFile(join(root, 'content/index.json'), 'utf8'), '{"committed":true}');
  // The job read the committed index, so its record stands.
  assert.deepEqual(runIds(await build(root)), []);
  assert.equal(await readFile(join(root, '.artifacts/lods.txt'), 'utf8'), 'built\n');
  // An interrupted run does not give up lod.glb: the next finds it in place, not starting over.
  await put(root, 'scripts/lods.mjs', `throw Error('stopped part way');\n${lods}`);
  await assert.rejects(build(root), /stopped part way/);
  await put(root, 'scripts/lods.mjs', lods);
  await build(root);
  assert.equal(await readFile(join(root, '.artifacts/lods.txt'), 'utf8'), 'built\nreused\n');
});
