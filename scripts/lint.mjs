// `pnpm lint`: every lint step runs even when an earlier one fails, so one run lists every
// problem instead of revealing them one fix at a time. Each workspace package's own `lint` runs
// with --no-bail, Biome reports every diagnostic rather than its first 20, and the exit code is
// non-zero if any step failed. Each failed step's output is printed again at the end, above the
// summary that names the failed steps, so the end of the terminal holds the errors themselves.
import { fileURLToPath } from 'node:url';
import { startCommand } from './exec-command.mjs';
import { logName, printRecap, saveLog, tee } from './failure-recap.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const biome = fileURLToPath(new URL('../node_modules/@biomejs/biome/bin/biome', import.meta.url));
const node = process.execPath;

const steps = [
  {
    name: 'package lints',
    command: node,
    args: ['scripts/workspace-run.mjs', '--no-bail', 'lint'],
  },
  { name: 'biome check .', command: node, args: [biome, 'check', '.', '--max-diagnostics=none'] },
  {
    name: 'script tests',
    command: node,
    args: [
      '--test',
      // Piped output would otherwise get the TAP reporter rather than the terminal's.
      '--test-reporter=spec',
      'scripts/test/golden-ci.test.mjs',
      'scripts/test/node-version.test.mjs',
      'scripts/test/asset-ci.test.mjs',
      'scripts/test/lod-tests.test.mjs',
      'scripts/test/release-metadata.test.mjs',
      'scripts/test/release-flow.test.mjs',
      'scripts/test/workspace-run.test.mjs',
      'scripts/test/biome-format.test.mjs',
      'scripts/test/structure-model-checks.test.mjs',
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
  const lines = [];
  const child = startCommand(step.command, step.args, {
    cwd: root,
    stdio: ['inherit', 'pipe', 'pipe'],
  });
  const result = await tee(child, (line) => lines.push(line));
  if (result.status !== 0) failed.push({ step, result, lines });
}

if (failed.length > 0) {
  for (const { step, result, lines } of failed) {
    const log = saveLog(logName('lint', step.name), lines);
    printRecap(`lint: ${step.name} failed (${describe(result)})`, lines, log);
  }
  console.log(`\nlint: ${failed.length} of ${steps.length} steps failed:`);
  for (const { step, result } of failed) console.log(`  - ${step.name} (${describe(result)})`);
  // Not process.exit: that can cut off the recap while a pipe is still taking it.
  process.exitCode = 1;
} else {
  console.log(`\nlint: all ${steps.length} steps passed.`);
}
