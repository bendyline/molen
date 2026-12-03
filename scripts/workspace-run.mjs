#!/usr/bin/env node
// `pnpm -r <script>` for the root scripts, arranged so that what failed is the last thing printed.
//
// pnpm's interactive reporter folds each package into a box of its latest lines, and a package that
// fails ends the run before its box is drawn: the terminal shows ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL
// and the command, never the error the command printed. With --no-bail the error is printed, but
// every package after it scrolls it away, and pnpm's closing summary names the package without it.
// Either way, a copied tail of the terminal leaves out the one line that matters.
//
// This runs the same command with every line prefixed by its package (`--reporter=append-only
// --stream`, which prefixes --workspace-concurrency=1 runs too) and passes it through as it comes.
// When the run fails it prints each failed package's output again, then one summary line, and saves
// each one's whole output to .artifacts/logs/. Under bail only the first failure is printed again:
// packages pnpm stopped because of it report "Failed" too, but they are named as stopped.
//
// Usage: node scripts/workspace-run.mjs [pnpm flags] <script> [arguments for the script]
//   e.g. node scripts/workspace-run.mjs --workspace-concurrency=1 --no-bail test:unit
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startCommand } from './exec-command.mjs';
import { logName, printRecap, saveLog, tee } from './failure-recap.mjs';

/** pnpm's flags that make every line say which package printed it. */
export const PREFIXED = ['--reporter=append-only', '--stream'];

/**
 * The packages of a prefixed `pnpm -r` run, sorted out of its lines. pnpm starts a package with
 * `<dir> <script>$ <command>`, prefixes each line of its output with `<dir> <script>: ` and ends it
 * with `<dir> <script>: Done` or `Failed`. pnpm's own lines (Scope, ERR_PNPM_*, the --no-bail
 * summary) belong to no package and are skipped.
 */
export class WorkspaceRun {
  /** Packages by directory, in the order they started. */
  packages = new Map();
  #failures = 0;

  add(line) {
    const space = line.indexOf(' ');
    if (space <= 0) return;
    const dir = line.slice(0, space);
    const pkg = this.packages.get(dir);
    if (pkg === undefined) {
      const start = /^\S+ (\S+)\$ (.*)$/.exec(line);
      if (start) {
        this.packages.set(dir, {
          dir,
          script: start[1],
          command: start[2],
          lines: [],
          status: 'running',
        });
      }
      return;
    }
    const prefix = `${dir} ${pkg.script}:`;
    if (!line.startsWith(prefix)) return;
    const text = line.slice(prefix.length).replace(/^ /, '');
    pkg.lines.push(text);
    // A package's output may contain the words too; the last one pnpm prints is its verdict.
    if (text === 'Done' || text === 'Failed') {
      pkg.statusLine = pkg.lines.length - 1;
      pkg.status = text === 'Done' ? 'passed' : 'failed';
      if (pkg.status === 'failed') pkg.failedAt ??= this.#failures++;
    }
  }

  /** Packages that ended failed, in the order they failed. */
  get failed() {
    return [...this.packages.values()]
      .filter((pkg) => pkg.status === 'failed')
      .sort((a, b) => a.failedAt - b.failedAt);
  }
}

const plural = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;
const dirs = (packages) => packages.map((pkg) => pkg.dir).join(', ');

/**
 * Prints the failed packages' output again and a summary line, or one line when everything passed.
 * Nothing when pnpm failed before any package did (a bad filter, say): its own error is last then.
 */
export function report(run, { bail, status, concurrency = [] }) {
  const packages = [...run.packages.values()];
  if (packages.length === 0) return;
  const { script } = packages[0];
  if (status === 0) {
    console.log(`\n${script}: ${plural(packages.length, 'package')} passed.`);
    return;
  }
  const failed = run.failed;
  if (failed.length === 0) return;
  const again = bail ? failed.slice(0, 1) : failed;
  for (const pkg of again) {
    const log = saveLog(logName(script, pkg.dir), [`$ ${pkg.command}`, ...pkg.lines]);
    const lines = pkg.lines.filter((_, index) => index !== pkg.statusLine);
    printRecap(`${pkg.dir} ${script} failed`, lines, log);
  }
  if (bail) {
    const stopped = packages.filter((pkg) => pkg !== again[0] && pkg.status !== 'passed');
    const then = stopped.length > 0 ? `; pnpm stopped ${dirs(stopped)}, still running then` : '';
    console.log(`\n${script}: ${again[0].dir} failed${then}.`);
  } else {
    console.log(
      `\n${script}: ${failed.length} of the ${plural(packages.length, 'package')} that ran ` +
        `failed: ${dirs(failed)}.`,
    );
    // Even with --no-bail, pnpm never starts a package that depends on a failed one, and says
    // nothing about it: a fix can uncover failures there. The rerun keeps the run's concurrency:
    // test:unit runs one package at a time, and suites run side by side time each other out.
    const rerun = [
      ...concurrency,
      '--no-bail',
      ...failed.map((pkg) => `--filter "...{./${pkg.dir}}"`),
      script,
    ].join(' ');
    console.log(
      `pnpm skipped the packages that depend on ${failed.length === 1 ? 'it' : 'them'}; after a ` +
        `fix, this runs them too: node scripts/workspace-run.mjs ${rerun}`,
    );
  }
}

/** pnpm, run the way the root script was: the repository's pinned version when pnpm started us. */
function startPnpm(args) {
  const options = { stdio: ['inherit', 'pipe', 'pipe'] };
  const entry = process.env.npm_execpath;
  if (entry && /\.[cm]?js$/.test(entry)) return spawn(process.execPath, [entry, ...args], options);
  return startCommand('pnpm', args, options);
}

async function main(args) {
  if (args.length === 0) {
    console.error('Usage: node scripts/workspace-run.mjs [pnpm flags] <script> [script arguments]');
    return 2;
  }
  // Ctrl+C reaches pnpm too. Wait for it to stop rather than leave its output running on, and skip
  // the recap: nothing failed. A second Ctrl+C leaves at once.
  let interrupted = false;
  process.on('SIGINT', () => {
    if (interrupted) process.exit(130);
    interrupted = true;
  });
  const run = new WorkspaceRun();
  const result = await tee(startPnpm(['-r', ...PREFIXED, ...args]), (line) => run.add(line));
  if (result.error) {
    console.error(`workspace-run: could not start pnpm: ${result.error.message}`);
    return 1;
  }
  const status = result.status ?? 1;
  const at = args.findIndex((arg) => /^--workspace-concurrency(=|$)/.test(arg));
  const concurrency = at < 0 ? [] : args.slice(at, args[at].includes('=') ? at + 1 : at + 2);
  if (!interrupted) report(run, { bail: !args.includes('--no-bail'), status, concurrency });
  return status;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = await main(process.argv.slice(2));
}
