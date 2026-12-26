import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { afterEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { AUTHORED_SIDECARS, isBuildOutput, isBuiltSidecar } from '../asset-outputs.mjs';
import { overlayChanges, overlayEnvironment } from '../asset-overlay.mjs';
import { ASSET_ROOTS } from '../asset-packs.mjs';

const REPOSITORY = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const PRELOAD = new URL('../asset-overlay-preload.mjs', import.meta.url).href;
const roots = [];
afterEach(async () => {
  for (const root of roots.splice(0)) {
    assert.ok(resolve(root).startsWith(`${resolve(tmpdir())}${sep}molen-overlay-`));
    await rm(root, { recursive: true, force: true });
  }
});

/** A checkout holding `files`, and a function that runs a script in it as an asset job. */
async function checkout(files) {
  const root = await mkdtemp(join(tmpdir(), 'molen-overlay-'));
  roots.push(root);
  for (const [path, text] of Object.entries(files)) {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), text);
  }
  const directory = join(root, '.artifacts/overlay');
  const read = (path) => readFileSync(join(root, path), 'utf8');
  const job = (script) => {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: root,
      encoding: 'utf8',
      env: {
        ...process.env,
        NODE_OPTIONS: `--import=${PRELOAD}`,
        ...overlayEnvironment({
          root,
          directory,
          roots: ASSET_ROOTS,
          masters: ['content/master.glb'],
        }),
      },
    });
    return { ...result, changes: () => overlayChanges(root, directory) };
  };
  return { root, directory, read, job };
}
const passed = (result) => assert.equal(result.status, 0, result.stderr);

test('a job writes GLBs and sidecars into the checkout and every other file into its overlay', async () => {
  const { root, directory, read, job } = await checkout({
    'content/a/spec.json': '{"size":1}',
    'content/a/README.md': 'authored',
    'content/a/image.png': 'committed pixels',
    'content/a/same.json': '{"a":1,"b":[2]}',
    'content/master.glb': 'authored master',
    'content/x/assets/a/asset.json': '{"old":true}',
  });
  const result = job(`
    import assert from 'node:assert/strict';
    import fs from 'node:fs';
    import { appendFile, copyFile, open, readFile, rename, rm, writeFile } from 'node:fs/promises';
    await writeFile('content/a/model.glb', 'geometry');
    fs.writeFileSync('content/x/assets/a/asset.json', '{"new":true}');
    // Through a temporary file, as the shared writers do.
    await writeFile('content/a/spec.json.1.tmp', '{"size":2}', { flag: 'wx' });
    await rename('content/a/spec.json.1.tmp', 'content/a/spec.json');
    await rm('content/a/spec.json.1.tmp', { force: true });
    await writeFile('content/a/second.glb.tmp', 'more geometry');
    await rename('content/a/second.glb.tmp', 'content/a/second.glb');
    await appendFile('content/a/README.md', ' and generated');
    await copyFile('content/a/model.glb', 'content/a/image.png');
    fs.writeFileSync('content/a/same.json', JSON.stringify({ a: 1, b: [2] }, null, 2));
    fs.writeFileSync('content/master.glb', 'overwritten');
    const handle = await open('content/a/added.txt', 'w');
    await handle.writeFile('new file');
    await handle.close();
    // The job sees its own versions.
    assert.equal(await readFile('content/a/spec.json', 'utf8'), '{"size":2}');
    assert.equal(fs.readFileSync('content/a/README.md', 'utf8'), 'authored and generated');
    assert.equal(fs.statSync('content/a/image.png').size, 'geometry'.length);
    assert.equal(fs.existsSync('content/a/added.txt'), true);
    assert.deepEqual(fs.readdirSync('content/a').sort(), [
      'README.md', 'added.txt', 'image.png', 'model.glb', 'same.json', 'second.glb', 'spec.json',
    ]);
  `);
  passed(result);
  assert.equal(read('content/a/model.glb'), 'geometry');
  assert.equal(read('content/a/second.glb'), 'more geometry');
  assert.equal(read('content/x/assets/a/asset.json'), '{"new":true}');
  assert.equal(read('content/a/spec.json'), '{"size":1}');
  assert.equal(read('content/a/README.md'), 'authored');
  assert.equal(read('content/a/image.png'), 'committed pixels');
  assert.equal(read('content/master.glb'), 'authored master');
  assert.equal(existsSync(join(root, 'content/a/added.txt')), false);
  assert.equal(existsSync(join(root, 'content/a/second.glb.tmp')), false);
  // A file that says the same in another layout is no change.
  assert.deepEqual(result.changes(), {
    changed: [
      'content/a/README.md',
      'content/a/image.png',
      'content/a/spec.json',
      'content/master.glb',
    ],
    added: ['content/a/added.txt'],
    removed: [],
  });
  assert.equal(readFileSync(join(directory, 'files/content/a/spec.json'), 'utf8'), '{"size":2}');
  assert.equal(existsSync(join(directory, 'files/content/a/same.json')), false);
});

test('a file a job deletes or renames is gone for that job alone', async () => {
  const { read, job } = await checkout({
    'content/a/old.png': 'old',
    'content/a/moved.json': '{"moved":1}',
    'content/a/kept/notes.md': 'notes',
  });
  const result = job(`
    import assert from 'node:assert/strict';
    import fs from 'node:fs';
    import { rename, rm, unlink } from 'node:fs/promises';
    await rm('content/a/old.png');
    await rm('content/a/kept/notes.md');
    await rename('content/a/moved.json', 'content/a/target.json');
    assert.equal(fs.existsSync('content/a/old.png'), false);
    await assert.rejects(fs.promises.readFile('content/a/old.png'), { code: 'ENOENT' });
    assert.equal(fs.readFileSync('content/a/target.json', 'utf8'), '{"moved":1}');
    assert.deepEqual(fs.readdirSync('content/a').sort(), ['kept', 'target.json']);
    assert.deepEqual(await fs.promises.readdir('content/a/kept'), []);
    await assert.rejects(unlink('content/a/never.png'), { code: 'ENOENT' });
    await rm('content/a/never.png', { force: true });
  `);
  passed(result);
  assert.equal(read('content/a/old.png'), 'old');
  assert.equal(read('content/a/moved.json'), '{"moved":1}');
  assert.equal(read('content/a/kept/notes.md'), 'notes');
  assert.deepEqual(result.changes(), {
    changed: [],
    added: ['content/a/target.json'],
    removed: ['content/a/kept/notes.md', 'content/a/moved.json', 'content/a/old.png'],
  });
});

test('processes a job starts share its overlay; an exclusive write still fails on a committed file', async () => {
  const { read, job } = await checkout({ 'content/a/index.json': '{"n":1}' });
  const result = job(`
    import assert from 'node:assert/strict';
    import { spawnSync } from 'node:child_process';
    import fs from 'node:fs';
    fs.writeFileSync('content/a/index.json', '{"n":2}');
    const child = spawnSync(process.execPath, ['-e', \`
      const fs = require('fs');
      const { n } = JSON.parse(fs.readFileSync('content/a/index.json'));
      fs.writeFileSync('content/a/index.json', JSON.stringify({ n: n + 1 }));
    \`], { encoding: 'utf8' });
    assert.equal(child.status, 0, child.stderr);
    assert.equal(fs.readFileSync('content/a/index.json', 'utf8'), '{"n":3}');
    assert.throws(() => fs.writeFileSync('content/a/index.json', 'x', { flag: 'wx' }), { code: 'EEXIST' });
  `);
  passed(result);
  assert.equal(read('content/a/index.json'), '{"n":1}');
});

test('an operation the overlay cannot redirect fails instead of changing the checkout', async () => {
  const { read, job } = await checkout({ 'content/a/notes.md': 'notes' });
  for (const script of [
    `fs.rmSync('content/a', { recursive: true })`,
    `fs.renameSync('content/a', 'content/b')`,
    `fs.cpSync('content/a', 'content/b', { recursive: true })`,
  ]) {
    const { status, stderr } = job(`import fs from 'node:fs'; ${script};`);
    assert.notEqual(status, 0);
    assert.match(stderr, /an asset job may not do this to committed files/);
  }
  assert.equal(read('content/a/notes.md'), 'notes');
});

test('Git ignores exactly what a build writes', () => {
  const paths = [
    ...AUTHORED_SIDECARS,
    'assets/structures/red-barn/assets/red_barn_weathered/asset.json',
    'content/entities/assets/tree/conifer/fir/asset.json',
    'content/worldgen/assets/places/dp/dp3/willis_tower/asset.json',
    'examples/lantern-dungeon/public/assets/lantern/mob/vault-bat/asset.json',
    'content/worldgen/assets/places/dp/dp3/willis_tower/model.glb',
    'content/worldgen/source/places/dp/dp3/willis_tower/source.json',
    'content/worldgen/project.json',
  ];
  const ignored = execFileSync('git', ['check-ignore', '--no-index', '--stdin'], {
    cwd: REPOSITORY,
    input: paths.join('\n'),
    encoding: 'utf8',
  })
    .trim()
    .split('\n');
  assert.deepEqual(
    ignored,
    paths.filter((path) => isBuildOutput(path)),
  );
  // Every authored one exists, and is not mistaken for a built one.
  for (const path of AUTHORED_SIDECARS) {
    assert.equal(isBuiltSidecar(path), false);
    assert.ok(existsSync(join(REPOSITORY, path)));
  }
});
