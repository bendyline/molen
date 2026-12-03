/**
 * Cases, reference models and primers, and one hash over everything that shapes what a model is
 * asked and how its answer is built. A round records the hash and the harness refuses to mix
 * rounds made under different ones: editing a primer, a case or a compiler is a new benchmark.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { benchRoot, sha256 } from './deps.mjs';

export const BENCH_ID = 'meshbench';
export const BENCH_VERSION = '0.1.0';

const fixturesDir = () =>
  resolve(process.env.MESHBENCH_FIXTURES_DIR ?? join(benchRoot, 'fixtures'));

export function loadSuite() {
  return JSON.parse(readFileSync(join(fixturesDir(), 'cases.json'), 'utf8'));
}

export function primer(name) {
  return readFileSync(join(fixturesDir(), 'primers', `${name}.md`), 'utf8').trim();
}

export function referenceIds() {
  return readdirSync(join(fixturesDir(), 'reference'))
    .filter((f) => f.endsWith('.parts.json'))
    .map((f) => f.replace(/\.parts\.json$/, ''))
    .sort();
}

export function reference(id) {
  return JSON.parse(readFileSync(join(fixturesDir(), 'reference', `${id}.parts.json`), 'utf8'));
}

export function defectHints(id) {
  const all = JSON.parse(readFileSync(join(fixturesDir(), 'reference', 'defects.json'), 'utf8'));
  return all[id] ?? {};
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

/**
 * Every input that decides what is asked and how answers are built, hashed with line endings
 * normalized. The reference models and their planted-defect targets (`fixtures/reference/`) are
 * left out: they feed only the judge-validity study, never a contestant.
 */
export function fixtureSet() {
  const dir = fixturesDir();
  const reference = join(dir, 'reference');
  const files = [
    ...walk(dir).filter((file) => !file.startsWith(reference)),
    ...['lib/arms.mjs', 'lib/build.mjs', 'lib/glb.mjs', 'lib/render.html', 'lib/extract.mjs'].map(
      (f) => join(benchRoot, f),
    ),
    ...walk(join(benchRoot, 'lib', 'formats')),
  ].sort();
  const parts = files.map((file) => {
    const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    return `${relative(benchRoot, file).replaceAll('\\', '/')}\n${sha256(text)}`;
  });
  return {
    id: process.env.MESHBENCH_FIXTURES_DIR ? 'holdout' : 'public',
    sha256: sha256(parts.join('\n')),
  };
}
