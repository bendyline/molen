#!/usr/bin/env node
// A release runs the checks a pull request runs, and everything they check can be run locally.
//
// The Release workflow calls CI (ci.yml) on the commit it releases and tags nothing until that run
// passes; neither it nor Site repeats a check of its own. That is sound only while three things
// hold, and each is a pair of hand-kept lists that drift the moment someone adds a step:
//
//   - CI runs every check `pnpm verify` names, so nothing a release relied on went missing;
//   - Release calls CI, and the job that tags waits for that call;
//   - every root script CI, Release and Site run is reachable from `pnpm all`, so a green local
//     `pnpm all` is a promise that none of them fails on a check you could have run yourself.
//
// So instead of comparing lists this walks the script graph: it expands `all` transitively through
// the root scripts it calls (and their pre* hooks) and reads the `run:` steps of the workflows.
// It does not check that CI runs everything in `all`, which also installs and fetches.
//
// Run by the root `lint` script, which is itself inside `verify`, so CI and a local run enforce it.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WORKFLOWS = '.github/workflows';
const CI = `${WORKFLOWS}/ci.yml`;
const RELEASE = `${WORKFLOWS}/release.yml`;
const SITE = `${WORKFLOWS}/site.yml`;
/** The command in Release that tags; its job must wait for Release's own CI run. */
const TAGS = 'multi-semantic-release';
const ENTRY = 'all';
const CHECKS = 'verify';
/** Root scripts that make or publish the GLB bundle rather than check anything. */
const ACTIONS = new Set(['assets:build', 'assets:pack', 'assets:publish']);

/** pnpm's own verbs. `pnpm install` is not a script, and `pnpm exec foo` runs a binary. */
const BUILTINS = new Set([
  'install',
  'i',
  'add',
  'remove',
  'update',
  'exec',
  'dlx',
  'publish',
  'why',
  'store',
  'link',
  'prune',
  'rebuild',
]);

const scripts = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts ?? {};

/**
 * Root script names a command line invokes. Handles `pnpm a`, `pnpm run a`, `pnpm a b c` (pnpm
 * accepts several), and ignores flags, recursive forms and anything that is not a root script.
 * `recursive` also counts `pnpm -r a`, which runs package scripts of the same name.
 */
function scriptsInvokedBy(command, { recursive = false } = {}) {
  const found = new Set();
  for (const segment of command.split(/&&|\|\||;|(?<=\s)--(?=\s+pnpm\s)/)) {
    const tokens = segment.trim().split(/\s+/);
    if (tokens[0] !== 'pnpm') continue;
    let rest = tokens.slice(1);
    if (recursive && rest[0] === '-r') rest = rest.slice(1);
    if (rest[0] === 'run') rest = rest.slice(1);
    if (rest.length > 0 && BUILTINS.has(rest[0])) continue;
    // Leading names, stopping at the first flag or unknown word: `pnpm lint typecheck` is two.
    for (const token of rest) {
      if (token.startsWith('-')) break;
      if (!(token in scripts)) break;
      found.add(token);
    }
  }
  return found;
}

/** Every root script reachable from `name`, following calls and its pre/post hooks. */
function reachableFrom(name, seen = new Set()) {
  if (seen.has(name) || !(name in scripts)) return seen;
  seen.add(name);
  for (const hook of [`pre${name}`, `post${name}`]) {
    if (hook in scripts) reachableFrom(hook, seen);
  }
  for (const called of scriptsInvokedBy(scripts[name])) reachableFrom(called, seen);
  return seen;
}

const inCI = process.env.CI && process.env.CI !== 'false';
if (!inCI && !existsSync(join(ROOT, WORKFLOWS))) {
  // Source-only copies may omit GitHub metadata entirely. There is nothing to compare there, but a
  // missing file in CI or an existing workflows directory is still an error.
  console.log('check-release-gate: skipped (this source checkout has no .github/workflows).');
  process.exit(0);
}

const problems = [];

/** A workflow's text without comments, and its `run:` commands in order (one line each). */
function readWorkflow(path) {
  let text;
  try {
    text = readFileSync(join(ROOT, path), 'utf8').replaceAll('\r\n', '\n');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    console.error(`check-release-gate: missing ${path}. Restore it from a complete checkout.`);
    process.exit(1);
  }
  text = text.replace(/^\s*#.*\n/gm, '');
  // Enough YAML for files we control; a real parser would be a dependency for one field. A block
  // scalar (`run: |`) is every deeper-indented line below it.
  const steps = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^(\s*)(?:- )?run:\s*(.+?)\s*$/);
    if (!match) continue;
    if (!/^[|>][-+]?$/.test(match[2])) {
      steps.push(match[2]);
      continue;
    }
    const indent = match[1].length;
    while (i + 1 < lines.length && (!lines[i + 1].trim() || lines[i + 1].search(/\S/) > indent)) {
      i++;
      if (lines[i].trim()) steps.push(lines[i].trim());
    }
  }
  return { path, text, steps };
}

/** A workflow's jobs, by id: each one's text, its id line first. */
function jobsOf({ text }) {
  const jobs = new Map();
  for (const block of (text.split(/^jobs:\s*$/m)[1] ?? '').split(/^(?= {2}[\w-]+:\s*$)/m)) {
    const id = block.match(/^ {2}([\w-]+):/)?.[1];
    if (id) jobs.set(id, block);
  }
  return jobs;
}

/** The job ids a job's `needs:` names, in its scalar, flow or block form. */
function needsOf(job) {
  const match = job.match(/^ {4}needs:[ \t]*(.*)$/m);
  if (!match) return [];
  const value = match[1].trim();
  if (value.startsWith('['))
    return value
      .slice(1, -1)
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
  if (value) return [value];
  const ids = [];
  for (const line of job.slice(match.index).split('\n').slice(1)) {
    const item = line.match(/^\s+- ([\w-]+)\s*$/);
    if (!item) break;
    ids.push(item[1]);
  }
  return ids;
}

const release = readWorkflow(RELEASE);
const site = readWorkflow(SITE);
const ci = readWorkflow(CI);
for (const { path, steps } of [release, site, ci]) {
  if (steps.length === 0) {
    console.error(`check-release-gate: no \`run:\` steps found in ${path}.`);
    process.exit(1);
  }
}
// CI's own reusable workflows are part of it.
const called = [
  ...ci.text.matchAll(/^\s+uses: \.\/(\.github\/workflows\/[\w-]+\.ya?ml)\s*$/gm),
].map(([, path]) => readWorkflow(path));

const reachable = reachableFrom(ENTRY);
for (const { path, steps } of [release, site, ci, ...called]) {
  for (const step of steps) {
    for (const name of scriptsInvokedBy(step)) {
      if (!reachable.has(name) && !ACTIONS.has(name))
        problems.push(
          `${path} runs \`pnpm ${name}\`, which \`pnpm ${ENTRY}\` does not. Add it to \`${ENTRY}\` ` +
            'in package.json, or take the step out of the workflow.',
        );
    }
  }
}

// Release checks the commit itself: a job calls CI, and the job that tags waits for it.
if (!/^\s+workflow_call:/m.test(ci.text))
  problems.push(`${CI} cannot be called (no \`workflow_call\` trigger), so Release cannot run it.`);
const jobs = [...jobsOf(release)];
const checks = jobs.find(([, job]) =>
  new RegExp(`^\\s+uses: \\./${CI.replaceAll('.', '\\.')}\\s*$`, 'm').test(job),
)?.[0];
const tags = jobs.find(([, job]) => job.includes(TAGS));
if (!checks) problems.push(`${RELEASE} never calls ${CI}; it would release a commit unchecked.`);
else if (!tags) problems.push(`${RELEASE} does not run ${TAGS}; update this check.`);
else if (!needsOf(tags[1]).includes(checks))
  problems.push(
    `${RELEASE} runs ${TAGS} in job \`${tags[0]}\`, which does not wait for \`${checks}\` ` +
      `(${CI}): add \`needs: ${checks}\`.`,
  );

const checked = new Set();
for (const { steps } of [ci, ...called])
  for (const step of steps)
    for (const name of scriptsInvokedBy(step, { recursive: true })) checked.add(name);
const required = scriptsInvokedBy(scripts[CHECKS] ?? '');
for (const name of required) {
  if (!checked.has(name))
    problems.push(
      `\`pnpm ${CHECKS}\` runs \`pnpm ${name}\`, but no step of ${CI} does. A release would go out ` +
        'without that check: add it to CI.',
    );
}

if (problems.length > 0) {
  console.error('check-release-gate: CI is not a complete gate.\n');
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log(
  `check-release-gate: CI runs all ${required.size} checks of \`pnpm ${CHECKS}\`, release.yml ` +
    `runs CI before it tags, and every script the workflows run is reachable from \`pnpm ${ENTRY}\`.`,
);
