// workspace-run prints a failed package's output again at the end of a recursive pnpm run, so a
// copied tail of the terminal holds the error. It reads pnpm's prefixed lines, a format that is
// pnpm's to change, so these tests also run the real pnpm on a small workspace.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { WorkspaceRun } from '../workspace-run.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

test('sorts prefixed lines by package and keeps the order packages failed in', () => {
  const run = new WorkspaceRun();
  for (const line of [
    'Scope: 3 of 4 workspace projects',
    'packages/a test:unit$ vitest run',
    'packages/b test:unit$ vitest run',
    'packages/a test:unit: ✓ test/a.test.ts (2 tests) 3ms',
    'packages/b test:unit: Done',
    'packages/b test:unit: Error: b broke',
    'packages/c test:unit$ vitest run',
    'packages/b test:unit: Failed',
    'packages/a test:unit: Done',
    'packages/c test:unit:',
    'packages/c test:unit: Failed',
    '[ERR_PNPM_RECURSIVE_FAIL]',
  ]) {
    run.add(line);
  }
  const [a, b, c] = run.packages.values();
  assert.deepEqual(
    [a, b, c].map((pkg) => [pkg.dir, pkg.script, pkg.status]),
    [
      ['packages/a', 'test:unit', 'passed'],
      ['packages/b', 'test:unit', 'failed'],
      ['packages/c', 'test:unit', 'failed'],
    ],
  );
  // A package's own "Done" is output; only pnpm's last word on it is the verdict.
  assert.deepEqual(b.lines, ['Done', 'Error: b broke', 'Failed']);
  assert.equal(b.statusLine, 2);
  assert.deepEqual(c.lines, ['', 'Failed']);
  assert.deepEqual(
    run.failed.map((pkg) => pkg.dir),
    ['packages/b', 'packages/c'],
  );
});

const PASS = (name) => `console.log('${name} built');\n`;

/**
 * A workspace of three packages whose `build` passes, fails with an error, passes; with
 * `dependent`, a fourth, d, depends on the failing b.
 */
async function workspace({ dependent = false } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'molen-workspace-run-'));
  const { packageManager } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  await writeFile(join(dir, 'package.json'), JSON.stringify({ private: true, packageManager }));
  await writeFile(join(dir, 'pnpm-workspace.yaml'), 'packages:\n  - p/*\n');
  const builds = {
    a: PASS('a'),
    b: "console.log('b started');\nconsole.error('Error: b broke here');\nprocess.exit(1);\n",
    c: PASS('c'),
    ...(dependent ? { d: PASS('d') } : {}),
  };
  for (const [name, code] of Object.entries(builds)) {
    await mkdir(join(dir, 'p', name), { recursive: true });
    const pkg = { name, private: true, scripts: { build: 'node build.mjs' } };
    if (name === 'd') pkg.dependencies = { b: 'workspace:*' };
    await writeFile(join(dir, 'p', name, 'package.json'), JSON.stringify(pkg));
    await writeFile(join(dir, 'p', name, 'build.mjs'), code);
  }
  return dir;
}

function workspaceRun(dir, ...args) {
  const result = spawnSync(process.execPath, [join(root, 'scripts/workspace-run.mjs'), ...args], {
    cwd: dir,
    encoding: 'utf8',
  });
  const lines = result.stdout.replaceAll('\r\n', '\n').trimEnd().split('\n');
  return { status: result.status, lines, stderr: result.stderr };
}

const HEADING =
  'p/b build failed. Its output again; all of it is in .artifacts/logs/build--p-b.log';

test('prints the failed package again after everything pnpm printed, with --no-bail', async () => {
  const dir = await workspace({ dependent: true });
  try {
    const { status, lines, stderr } = workspaceRun(
      dir,
      '--workspace-concurrency=1',
      '--no-bail',
      'build',
    );
    assert.equal(status, 1, stderr);
    // pnpm never starts d, which depends on b, and does not say so; the hint names the rerun.
    assert.ok(!lines.some((line) => line.startsWith('p/d build')), lines.join('\n'));
    assert.equal(lines.at(-2), 'build: 1 of the 3 packages that ran failed: p/b.');
    // It keeps the run's concurrency: root test:unit runs one package at a time.
    const rerun = '--workspace-concurrency=1 --no-bail --filter "...{./p/b}" build';
    assert.equal(
      lines.at(-1),
      `pnpm skipped the packages that depend on it; after a fix, this runs them too: node scripts/workspace-run.mjs ${rerun}`,
    );
    const heading = lines.indexOf(HEADING);
    const streamed = lines.findLastIndex((line) => /^p\/\w build[$:]/.test(line));
    assert.ok(heading > streamed, lines.join('\n'));
    assert.ok(lines.slice(heading).includes('Error: b broke here'), lines.join('\n'));
    const log = await readFile(join(dir, '.artifacts/logs/build--p-b.log'), 'utf8');
    assert.match(log, /^\$ node build\.mjs\nb started\nError: b broke here\n/);
    // Once b is fixed, the hinted filter runs b and the package that depends on it.
    await writeFile(join(dir, 'p/b/build.mjs'), PASS('b'));
    const fixed = workspaceRun(dir, '--no-bail', '--filter', '...{./p/b}', 'build');
    assert.equal(fixed.status, 0, fixed.stderr);
    assert.equal(fixed.lines.at(-1), 'build: 2 packages passed.');
    assert.ok(
      fixed.lines.some((line) => line.startsWith('p/d build')),
      fixed.lines.join('\n'),
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('names the first failure under bail, and says so when everything passed', async () => {
  const dir = await workspace();
  try {
    const failed = workspaceRun(dir, '--workspace-concurrency=1', 'build');
    assert.equal(failed.status, 1, failed.stderr);
    assert.equal(failed.lines.at(-1), 'build: p/b failed.');
    assert.ok(failed.lines.slice(failed.lines.indexOf(HEADING)).includes('Error: b broke here'));
    const passed = workspaceRun(dir, '--filter', 'a', '--filter', 'c', 'build');
    assert.equal(passed.status, 0, passed.stderr);
    assert.equal(passed.lines.at(-1), 'build: 2 packages passed.');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
