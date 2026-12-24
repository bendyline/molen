#!/usr/bin/env node
/**
 * Bring every committed file derived from content up to date, rebuilding only what is stale.
 *
 *   pnpm content                          # regenerate what is stale (`pnpm all` runs this first)
 *   pnpm content:check                    # write nothing; fail and name each stale step
 *   pnpm content --only=liveries,earth:fonts   # steps, or groups by the part before the colon
 *   pnpm content --force                  # rerun every step whatever its record says
 *   pnpm content --list
 *
 * First the packages compile (the steps import their `dist`). Then the GLBs: `assets` restores the
 * published bundle for these inputs or builds the missing one from source, rerunning only the
 * generators whose recorded inputs changed (content/ASSET-PACKS.md). When that build reports that
 * generators would change committed metadata (a structure's spec.json after an edit to its model
 * script), the metadata is regenerated and the bundle built again: a build that runs those
 * generators, as CI's does, derives the runtime sidecars from what they write. Then the files
 * derived from models and source data, in the order below. Each of those steps runs its script in
 * write mode under a tracer (scripts/trace-content-step.mjs) that records every repository file it
 * read, listed, probed and wrote, kept in `.artifacts/content/steps/`. The next run skips a step
 * while those files are unchanged (same size and mtime, else same SHA-256, where a text file's CRLF
 * line endings count as LF), and so are its command, the tracer, Node's version, the lockfile and
 * biome.json. A step that writes an asset input (an entity definition, the livery catalog) changes
 * the bundle's inputs, so the bundle is brought up to date again and the steps are looked at again,
 * until a pass runs nothing.
 *
 * `--check` runs no write: a step whose record is current passes, any other runs its own `--check`,
 * and the bundle fails when the build that installed it reported such metadata.
 * The package builds and `pnpm verify` still run their checks; this makes them pass.
 */
import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { lfText } from './asset-inputs.mjs';
import { readStamp } from './asset-packs.mjs';
import { spawnCommand } from './exec-command.mjs';
import { regenerateMetadata } from './regenerate-metadata.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Bump when the record or its comparison changes meaning: every step then runs once.
const FORMAT = 'molen/content-step@1';
const TRACER = fileURLToPath(new URL('./trace-content-step.mjs', import.meta.url));
const RECORDS = '.artifacts/content/steps';
const TRACES = '.artifacts/content/traces';
const BUILD_REPORT = '.artifacts/asset-build/report.json';
/** Inputs no trace sees: dependencies (node_modules is not traced) and Biome's native reads. */
const SHARED_INPUTS = ['pnpm-lock.yaml', 'biome.json'];
const PASSES = 3;

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const fileSha = (path) => sha(lfText(readFileSync(path)));
const gone = (error) => ['ENOENT', 'ENOTDIR'].includes(error.code);

/** A step that runs `script` with node in `cwd`: `write` arguments to update, `check` to verify. */
function step(id, cwd, script, { write = [], check = ['--check'] } = {}) {
  return { id, cwd, script, write, check };
}

/** Aircraft with a livery design (packages/entities/scripts/liveries/aircraft/<slug>.mjs). */
function liveryDesigns(root) {
  return readdirSync(join(root, 'packages/entities/scripts/liveries/aircraft'))
    .filter((name) => name.endsWith('.mjs') && !name.startsWith('_'))
    .map((name) => name.slice(0, -'.mjs'.length))
    .sort();
}

/**
 * The derived-content steps, in dependency order. GLB generators are not here: the asset build
 * runs them (asset-build.json). Neither are the generators every `pnpm build` already runs in write
 * mode (generate-landmark-index, build-placement-catalogs).
 */
export function contentSteps(root = ROOT) {
  const entities = 'packages/entities',
    worldgen = 'packages/worldgen',
    earth = 'packages/worldgen-earth';
  const designs = `--ids=${liveryDesigns(root).join(',')}`;
  return [
    // Collision discs, lamps, flight and driving metadata measured from the models.
    step('entities:aircraft-collision', entities, 'scripts/update-aircraft-collision.mjs'),
    step('entities:vehicle-collision', entities, 'scripts/update-vehicle-collision.mjs'),
    step('entities:aircraft-lights', entities, 'scripts/update-aircraft-lights.mjs'),
    step('entities:aircraft-performance', entities, 'scripts/update-aircraft-performance.mjs'),
    step('entities:vehicle-dynamics', entities, 'scripts/update-vehicle-dynamics.mjs'),
    // Aircraft liveries are placed from the runtime model's slot bounds, so a model change moves
    // them; then the type catalogs carry them, and the preview sheets show them.
    step('liveries:aircraft', entities, 'scripts/build-aircraft-liveries.mjs', {
      write: [designs],
      check: [designs, '--check'],
    }),
    step('entities:types', entities, 'scripts/generate-models.mjs'),
    // Renders only the sheets whose livery, model or image hash changed. Needs Playwright's
    // Chromium (`pnpm exec playwright install chromium`) when one did.
    step('liveries:previews', entities, 'scripts/preview-liveries.mjs', {
      write: ['--capture'],
      check: [],
    }),
    step('worldgen:source-index', worldgen, 'scripts/index-structure-sources.mjs'),
    step('worldgen:structures', worldgen, 'scripts/generate-structures.mjs'),
    // About five minutes to rebuild; `pnpm source:check` checks it.
    step(
      'worldgen:authoring-index',
      '.',
      'packages/worldgen/scripts/index-structure-authoring.mjs',
    ),
    step('earth:ecology', earth, '../../content/ecology/source/build-catalog.mjs'),
    step('earth:architecture', earth, '../../content/ecology/source/build-architecture.mjs'),
    step('earth:wildlife', earth, '../../content/wildlife/source/build-catalog.mjs'),
    step('earth:structure-atlas', earth, 'scripts/generate-structure-atlas.mjs'),
    step('earth:fonts', '.', 'scripts/build-fonts.mjs'),
    step('earth:road-signs', '.', 'scripts/build-road-sign-regions.mjs'),
    step('earth:us-road-signs', '.', 'scripts/build-us-road-signs.mjs'),
  ];
}

/** Whether `--only` names this id: the whole id, or its group (the part before the colon). */
function selected(only, id) {
  return !only || only.some((name) => name === id || name === id.split(':')[0]);
}

function listingHash(path, recursive) {
  return sha(JSON.stringify(readdirSync(path, { recursive }).map(String).sort()));
}

/** The state of one traced path now: a file's size, mtime and hash, a listing, or existence. */
export function snapshot(root, entry) {
  const full = join(root, entry.path);
  let stats;
  try {
    stats = statSync(full);
  } catch (error) {
    if (gone(error)) return { ...entry, missing: true };
    throw error;
  }
  if (entry.kind === 'probe') return { ...entry, type: stats.isDirectory() ? 'directory' : 'file' };
  if (stats.isDirectory()) return { ...entry, names: listingHash(full, entry.recursive === true) };
  if (entry.kind === 'listing') return { ...entry, type: 'file' };
  return { ...entry, size: stats.size, mtimeMs: stats.mtimeMs, sha256: fileSha(full) };
}

/**
 * Whether a recorded path is as it was. A file whose size and mtime match is taken as unchanged;
 * otherwise its hash decides, and an equal hash refreshes the recorded size and mtime
 * (`refreshed`), so a rewrite with the same content (every package compile, a checkout, other line
 * endings) costs one hash, not one a run.
 */
function unchanged(root, recorded, refreshed) {
  const full = join(root, recorded.path);
  let stats;
  try {
    stats = statSync(full);
  } catch (error) {
    if (gone(error)) return recorded.missing === true;
    throw error;
  }
  if (recorded.missing) return false;
  if (recorded.kind === 'probe')
    return recorded.type === (stats.isDirectory() ? 'directory' : 'file');
  if (recorded.names !== undefined)
    return stats.isDirectory() && listingHash(full, recorded.recursive === true) === recorded.names;
  if (recorded.type === 'file') return stats.isFile();
  if (!stats.isFile()) return false;
  if (stats.size === recorded.size && stats.mtimeMs === recorded.mtimeMs) return true;
  if (fileSha(full) !== recorded.sha256) return false;
  refreshed.push([recorded, { size: stats.size, mtimeMs: stats.mtimeMs }]);
  return true;
}

function stepKey(root, step) {
  const shared = SHARED_INPUTS.map((path) => {
    try {
      return fileSha(join(root, path));
    } catch (error) {
      if (gone(error)) return null;
      throw error;
    }
  });
  return sha(
    JSON.stringify([
      FORMAT,
      process.version,
      fileSha(TRACER),
      shared,
      step.cwd,
      step.script,
      step.write,
    ]),
  );
}

const recordPath = (root, id) => join(root, RECORDS, `${id.replace(/[^\w.-]+/g, '-')}.json`);

async function readRecord(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    if (gone(error) || error instanceof SyntaxError) return undefined;
    throw error;
  }
}

async function writeRecord(path, record) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = `${path}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(record));
  await rename(temporary, path);
}

/** Whether a step's record still describes the repository, refreshing sizes and mtimes it can. */
async function current(root, step, path) {
  const record = await readRecord(path);
  if (record?.format !== FORMAT || record.key !== stepKey(root, step)) return false;
  const refreshed = [];
  for (const entry of record.entries) if (!unchanged(root, entry, refreshed)) return false;
  if (refreshed.length) {
    for (const [entry, stats] of refreshed) Object.assign(entry, stats);
    await writeRecord(path, record);
  }
  return true;
}

/** Merge a step's per-process traces into the entries its record keeps. */
async function traced(directory) {
  const reads = new Set(),
    probes = new Set(),
    writes = new Set(),
    listings = new Map();
  for (const name of await readdir(directory)) {
    const trace = JSON.parse(await readFile(join(directory, name), 'utf8'));
    for (const path of trace.reads) reads.add(path);
    for (const path of trace.probes) probes.add(path);
    for (const path of trace.writes) writes.add(path);
    for (const [path, recursive] of trace.listings)
      listings.set(path, listings.get(path) === true || recursive);
  }
  // A file the step wrote is its output: what it read of the old bytes does not matter.
  const entries = [...writes].map((path) => ({ kind: 'write', path }));
  for (const path of reads) if (!writes.has(path)) entries.push({ kind: 'read', path });
  for (const path of probes)
    if (!writes.has(path) && !reads.has(path)) entries.push({ kind: 'probe', path });
  for (const [path, recursive] of listings) entries.push({ kind: 'listing', path, recursive });
  return { entries, writes: [...writes] };
}

/** Run one step in write mode under the tracer and record what it touched. */
async function runTraced(root, step, path, log) {
  const directory = join(root, TRACES, `${step.id.replace(/[^\w.-]+/g, '-')}-${randomUUID()}`);
  await mkdir(directory, { recursive: true });
  try {
    const started = performance.now();
    log(`content: running ${step.id}`);
    const preload = `--import "${pathToFileURL(TRACER).href}"`;
    const result = spawnSync(process.execPath, [step.script, ...step.write], {
      cwd: join(root, step.cwd),
      stdio: 'inherit',
      env: {
        ...process.env,
        MOLEN_CONTENT_TRACE_ROOT: root,
        MOLEN_CONTENT_TRACE_DIRECTORY: directory,
        NODE_OPTIONS: [process.env.NODE_OPTIONS, preload].filter(Boolean).join(' '),
      },
    });
    if (result.error) throw result.error;
    if (result.status !== 0)
      throw new Error(`${step.id} failed (${result.signal ?? `exit ${result.status}`})`);
    const { entries, writes } = await traced(directory);
    await writeRecord(path, {
      format: FORMAT,
      key: stepKey(root, step),
      entries: entries.map((entry) => snapshot(root, entry)),
    });
    const seconds = ((performance.now() - started) / 1000).toFixed(1);
    log(`content: ${step.id} took ${seconds}s`);
    return writes;
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

/** Repository-relative prefixes whose files name the GLB bundle (asset-build.json `inputs.data`). */
async function assetInputRoots(root) {
  try {
    const plan = JSON.parse(await readFile(join(root, 'asset-build.json'), 'utf8'));
    return plan.inputs.data;
  } catch (error) {
    if (gone(error)) return [];
    throw error;
  }
}

/**
 * Committed metadata that the generators of the installed bundle wrote differently and its build
 * kept as committed (the build's "would change" list). Nothing when the bundle was fetched, or
 * when the last build report is for other inputs than the installed bundle's.
 */
export async function metadataDrift(root = ROOT) {
  let report;
  try {
    report = JSON.parse(await readFile(join(root, BUILD_REPORT), 'utf8'));
  } catch (error) {
    if (gone(error) || error instanceof SyntaxError) return [];
    throw error;
  }
  const stamp = await readStamp(root);
  if (stamp?.from !== 'build' || !stamp.key || report?.bundle?.key !== stamp.key) return [];
  return Array.isArray(report.metadata?.changed) ? report.metadata.changed : [];
}

function describeDrift(drift) {
  return `generators would change ${drift.length} committed metadata files that the asset build kept as committed:\n  ${drift.join('\n  ')}`;
}

/**
 * Restore or build the bundle for these inputs. Metadata its build reports stale is regenerated
 * (scripts/regenerate-metadata.mjs reruns their generators), which changes the inputs, so the
 * bundle is brought up to date once more, and then has to report none.
 */
async function updateBundle(root, log, { regenerate = true } = {}) {
  if (!run(root, process.execPath, ['scripts/asset-packs.mjs', 'fetch']))
    throw new Error('The GLB bundle could not be restored or built.');
  const drift = await metadataDrift(root);
  if (!drift.length) return;
  if (!regenerate)
    throw new Error(`After regenerating, ${describeDrift(drift)}\nIs the generator deterministic?`);
  log(`content: ${describeDrift(drift)}\ncontent: regenerating them`);
  await regenerateMetadata(root, drift, { log });
  await updateBundle(root, log, { regenerate: false });
}

function run(root, command, args, options = {}) {
  const result = spawnCommand(command, args, { cwd: root, stdio: 'inherit', ...options });
  if (result.error) throw result.error;
  return result.status === 0;
}

function compile(root, log) {
  log('content: compiling packages');
  const result = spawnCommand('pnpm', ['-r', '--filter', './packages/**', 'exec', 'tsdown'], {
    cwd: root,
    encoding: 'utf8',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    process.stdout.write(result.stdout ?? '');
    process.stderr.write(result.stderr ?? '');
    throw new Error('Package compilation failed.');
  }
}

/**
 * Bring the selected steps up to date (or, with `check`, report the stale ones). Returns the ids
 * that ran or, with `check`, the ids that are stale.
 */
export async function runContent({
  root = ROOT,
  check = false,
  force = false,
  only,
  steps = contentSteps(root),
  assets = selected(only, 'assets'),
  build = true,
  log = console.log,
} = {}) {
  const chosen = steps.filter((s) => selected(only, s.id));
  if (build) compile(root, log);
  if (check) {
    const stale = [];
    if (assets) {
      const drift = await metadataDrift(root);
      if (!run(root, process.execPath, ['scripts/asset-packs.mjs', 'check'])) stale.push('assets');
      else if (drift.length) {
        log(`content: ${describeDrift(drift)}`);
        stale.push('assets');
      }
    }
    for (const s of chosen) {
      if (!force && (await current(root, s, recordPath(root, s.id)))) continue;
      log(`content: checking ${s.id}`);
      const result = spawnSync(process.execPath, [s.script, ...s.check], {
        cwd: join(root, s.cwd),
        stdio: 'inherit',
      });
      if (result.error) throw result.error;
      if (result.status !== 0) stale.push(s.id);
    }
    log(
      stale.length
        ? `content: stale: ${stale.join(', ')}. Run \`pnpm content\` to bring them up to date.`
        : `content: all ${chosen.length + (assets ? 1 : 0)} steps are up to date.`,
    );
    return stale;
  }
  const inputRoots = await assetInputRoots(root);
  const isAssetInput = (path) =>
    inputRoots.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
  const ran = [];
  let refreshAssets = assets,
    rerunAll = force;
  for (let pass = 1; ; pass++) {
    if (refreshAssets) await updateBundle(root, log);
    const ranThisPass = [];
    refreshAssets = false;
    for (const s of chosen) {
      const path = recordPath(root, s.id);
      if (!rerunAll && (await current(root, s, path))) continue;
      const writes = await runTraced(root, s, path, log);
      ranThisPass.push(s.id);
      if (assets && writes.some(isAssetInput)) refreshAssets = true;
    }
    ran.push(...ranThisPass);
    rerunAll = false;
    if (!ranThisPass.length) break;
    if (pass === PASSES)
      throw new Error(
        `Content did not settle after ${PASSES} passes; these steps still changed: ${ranThisPass.join(', ')}`,
      );
  }
  log(
    ran.length
      ? `content: up to date; ran ${[...new Set(ran)].join(', ')}.`
      : `content: up to date; all ${chosen.length} steps were current.`,
  );
  return ran;
}

async function main() {
  const { values } = parseArgs({
    options: {
      check: { type: 'boolean' },
      force: { type: 'boolean' },
      only: { type: 'string' },
      list: { type: 'boolean' },
    },
  });
  const only = values.only?.split(',').filter(Boolean);
  const steps = contentSteps();
  if (only) {
    const known = new Set(['assets', ...steps.flatMap((s) => [s.id, s.id.split(':')[0]])]);
    const unknown = only.filter((name) => !known.has(name));
    if (unknown.length) throw new Error(`Unknown content step: ${unknown.join(', ')} (see --list)`);
  }
  if (values.list) {
    console.log('assets (GLBs: scripts/asset-packs.mjs fetch)');
    for (const s of steps) console.log(`${s.id} (${join(s.cwd, s.script)})`);
    return;
  }
  const result = await runContent({ check: values.check, force: values.force, only, steps });
  if (values.check && result.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
