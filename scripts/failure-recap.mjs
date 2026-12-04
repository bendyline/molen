// Output that survives copying the end of the terminal. A command that streams a long log (a
// recursive pnpm run, a lint step) prints its failure somewhere in the middle, and whatever runs
// after it scrolls the failure away. These helpers pass a child's output through as it arrives, keep
// its lines, and print the ones that failed again at the end, with the whole log saved to a file.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

/** How many lines of one failure are printed again; the rest are in its log file. */
export const RECAP_LINES = 200;
/** Logs go beside the command's working directory: the repository root for the root scripts. */
const LOGS = '.artifacts/logs';
const RULE = '─'.repeat(80);
/** A passing test file or test: vitest's ✓ (√ in a legacy console), node:test's ✔. */
const PASSED = /^\s*[✓√✔] /;

/** A line as the terminal shows it: no color codes, and only what follows a carriage return. */
function plain(raw) {
  const line = stripVTControlCharacters(raw.replace(/\r+$/, ''));
  return line.slice(line.lastIndexOf('\r') + 1);
}

/**
 * Passes a child's stdout and stderr (both piped) through to this process's as they arrive, and
 * hands every complete line to `onLine`. Resolves with `{ status, signal, error }` once the child
 * has exited and both streams are drained.
 */
export function tee(child, onLine) {
  return new Promise((done) => {
    const pass = (from, to) => {
      let pending = '';
      from.setEncoding('utf8');
      from.on('data', (chunk) => {
        to.write(chunk);
        const lines = (pending + chunk).split('\n');
        pending = lines.pop();
        for (const line of lines) onLine(plain(line));
      });
      from.on('end', () => {
        if (pending) onLine(plain(pending));
        pending = '';
      });
    };
    pass(child.stdout, process.stdout);
    pass(child.stderr, process.stderr);
    child.once('error', (error) => done({ status: null, signal: null, error }));
    child.once('close', (status, signal) => done({ status, signal, error: undefined }));
  });
}

/** A log file's name from its parts: `test:unit` and `packages/kernel` make
 * test-unit--packages-kernel.log. */
export function logName(...parts) {
  const safe = (part) => part.replace(/[^\w.]+/g, '-').replace(/^[-.]+|[-.]+$/g, '');
  return `${parts.map(safe).join('--')}.log`;
}

/** Writes `lines` to .artifacts/logs/`name`; returns that path, relative to the working directory. */
export function saveLog(name, lines) {
  const directory = resolve(LOGS);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, name), `${lines.join('\n')}\n`);
  return `${LOGS}/${name}`;
}

/**
 * Prints a failure's `lines` again under `heading`: its last RECAP_LINES, leaving out passing tests,
 * and says what was left out and where the whole log is.
 */
export function printRecap(heading, lines, log) {
  const kept = lines.filter((line) => !PASSED.test(line));
  const shown = kept.slice(-RECAP_LINES);
  const omitted = [];
  if (shown.length < kept.length) omitted.push(`its first ${kept.length - shown.length} lines`);
  if (kept.length < lines.length) omitted.push(`${lines.length - kept.length} passing-test lines`);
  const without = omitted.length > 0 ? `, without ${omitted.join(' or ')}` : '';
  console.log(`\n${RULE}`);
  console.log(`${heading}. Its output again${without}; all of it is in ${log}`);
  console.log(RULE);
  for (const line of shown) console.log(line);
}
