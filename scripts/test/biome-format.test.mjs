// Generators format what they write with biomeFormat. A Biome that never sees the end of its stdin
// once held `pnpm all` for hours, so these tests stand in for Biome with scripts that hang.
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { biomeFormat } from '../biome-format.mjs';

const TEMP = ['TMPDIR', 'TMP', 'TEMP'];
const saved = TEMP.map((name) => [name, process.env[name]]);
let directory;
let temporary;

before(() => {
  directory = mkdtempSync(join(tmpdir(), 'molen-biome-format-test-'));
  temporary = mkdtempSync(join(directory, 'tmp-'));
  for (const name of TEMP) process.env[name] = temporary;
});

after(() => {
  for (const [name, value] of saved) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
  rmSync(directory, { recursive: true, force: true });
});

/** A script run in Biome's place. */
function stand(name, source) {
  const path = join(directory, `${name}.cjs`);
  writeFileSync(path, source);
  return path;
}

test('formats as the repository does, past the size of a pipe buffer', () => {
  const value = { list: Array.from({ length: 20_000 }, (_, id) => ({ id, at: [id, 0, 1] })) };
  const output = biomeFormat(JSON.stringify(value), 'generated.json');
  assert.deepEqual(JSON.parse(output), value);
  assert.match(output, /^ {4}\{ "id": 0, "at": \[0, 0, 1\] \},$/m);
  assert.deepEqual(readdirSync(temporary), []);
});

test('uses the repository biome.json wherever the caller runs', () => {
  const cwd = process.cwd();
  process.chdir(directory);
  try {
    // Biome's own default is tabs.
    assert.equal(biomeFormat('{\n"a": 1}', 'generated.json'), '{\n  "a": 1\n}\n');
  } finally {
    process.chdir(cwd);
  }
});

test('gives Biome a file as stdin, not a pipe', () => {
  const biome = stand(
    'kind',
    `const fs = require('node:fs');
     process.stdout.write(JSON.stringify({ file: fs.fstatSync(0).isFile(), args: process.argv.slice(2) }));`,
  );
  const { file, args } = JSON.parse(biomeFormat('{}', 'a/b.json', { biome }));
  assert.equal(file, true);
  assert.deepEqual([args[0], ...args.slice(-2)], ['format', '--stdin-file-path', 'a/b.json']);
});

test('runs a hung Biome once more, with the whole input', () => {
  const marker = JSON.stringify(join(directory, 'hung-once'));
  const biome = stand(
    'hangs-once',
    `const fs = require('node:fs');
     const input = fs.readFileSync(0, 'utf8');
     if (fs.existsSync(${marker})) process.stdout.write(input);
     else { fs.writeFileSync(${marker}, ''); setInterval(() => {}, 1000); }`,
  );
  assert.equal(biomeFormat('{"a":1}', 'a.json', { biome, timeoutMs: 3000 }), '{"a":1}');
  assert.deepEqual(readdirSync(temporary), []);
});

test('names the file when Biome hangs every time', () => {
  const biome = stand('hangs', 'setInterval(() => {}, 1000);');
  assert.throws(
    () => biomeFormat('{}', 'stuck.json', { biome, timeoutMs: 300 }),
    /hung on stuck\.json: no result in 0\.3s, 2 times/,
  );
  assert.deepEqual(readdirSync(temporary), []);
});

test('fails on empty output and on a failed Biome, without a second run', () => {
  const runs = join(directory, 'runs');
  const count = `require('node:fs').appendFileSync(${JSON.stringify(runs)}, 'x');`;
  assert.throws(
    () => biomeFormat('{}', 'ignored.json', { biome: stand('empty', count) }),
    /no output for ignored\.json/,
  );
  assert.throws(
    () => biomeFormat('{', 'bad.json', { biome: stand('fails', `${count} process.exit(1);`) }),
    (error) => error.status === 1,
  );
  assert.equal(readFileSync(runs, 'utf8'), 'xx');
});
