// `pnpm lint`: every lint step runs even when an earlier one fails, so one run lists every
// problem instead of revealing them one fix at a time. Each workspace package's own `lint` runs
// with --no-bail, Biome reports every diagnostic rather than its first 20, and the exit code is
// non-zero if any step failed. The summary at the end names the failed steps.
import { fileURLToPath } from 'node:url';
import { spawnCommand } from './exec-command.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const biome = fileURLToPath(new URL('../node_modules/@biomejs/biome/bin/biome', import.meta.url));
const node = process.execPath;

const steps = [
  { name: 'package lints', command: 'pnpm', args: ['-r', '--no-bail', 'lint'] },
  { name: 'biome check .', command: node, args: [biome, 'check', '.', '--max-diagnostics=none'] },
  {
    name: 'script tests',
    command: node,
    args: [
      '--test',
      'scripts/test/golden-ci.test.mjs',
      'scripts/test/node-version.test.mjs',
      'scripts/test/asset-ci.test.mjs',
      'scripts/test/lod-tests.test.mjs',
      'scripts/test/release-metadata.test.mjs',
      'scripts/test/release-flow.test.mjs',
    ],
  },
  { name: 'release gate', command: node, args: ['scripts/check-release-gate.mjs'] },
  { name: 'package contents', command: node, args: ['scripts/check-package-contents.mjs'] },
  { name: 'shipped docs', command: node, args: ['scripts/check-shipped-docs.mjs'] },
];

/** A Windows native crash (0xC0000374 heap corruption, say) reads better in hex. */
const describe = ({ status, signal, error }) => {
  if (error) return error.message;
  if (signal) return `signal ${signal}`;
  return status > 255 ? `exit 0x${status.toString(16).toUpperCase()}` : `exit ${status}`;
};

const failed = [];
for (const step of steps) {
  console.log(`\n== lint: ${step.name} ==`);
  const result = spawnCommand(step.command, step.args, { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) failed.push(`${step.name} (${describe(result)})`);
}

if (failed.length > 0) {
  console.error(`\nlint: ${failed.length} of ${steps.length} steps failed:`);
  for (const step of failed) console.error(`  - ${step}`);
  process.exit(1);
}
console.log(`\nlint: all ${steps.length} steps passed.`);
