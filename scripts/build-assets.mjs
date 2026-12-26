#!/usr/bin/env node
// Build every repository GLB from checked-in source. asset-build.json lists the generator programs
// that write source GLBs; every source bundle (source.json) says how its models become runtime
// GLBs. The result is stamped with the key of those inputs (scripts/asset-inputs.mjs), never
// compared with bytes built elsewhere. CI runs exactly this when no bundle exists for its inputs.
//
// A build writes GLBs, their asset.json sidecars and .artifacts, all of which Git ignores. It never
// changes a committed file: whatever else a generator writes goes to an overlay of its own
// (scripts/asset-overlay.mjs), and the build ends by naming the committed files it would change.
import { spawn, spawnSync } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { cp, lstat, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { availableParallelism, totalmem } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual, parseArgs, stripVTControlCharacters } from 'node:util';
import { holdBuildLock } from './asset-build-lock.mjs';
import { createAssetFileCache } from './asset-file-cache.mjs';
import { assetInputs, inputDigest, writeOnlyFiles } from './asset-inputs.mjs';
import { createJobCache } from './asset-job-cache.mjs';
import { forgetIndexLookups } from './asset-lookups.mjs';
import { overlayChanges, overlayEnvironment } from './asset-overlay.mjs';
import {
  ASSET_ROOTS,
  bundleFiles,
  clearStamp,
  fileInfo,
  inventory,
  readMasters,
  readStamp,
  safePath,
  writeStamp,
} from './asset-packs.mjs';
import { installedSidecars, readSidecar } from './asset-sidecars.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PLAN = 'asset-build.json';
const PLAN_FORMAT = 'molen/asset-build@2';
const OUT = '.artifacts/asset-build';
const DETERMINISTIC_MATH = 'packages/worldgen/scripts/install-deterministic-math.mjs';
// Generators read package builds, never the content packs under examples/*/public.
const COMPILED = [
  'packages/schema/dist/index.mjs',
  'packages/worldgen/dist/kernel.mjs',
  'packages/tooling/dist/index.mjs',
  'packages/tooling/dist/cli.mjs',
];
// Directories that hold runtime outputs or review captures, never source bundles.
const NOT_BUNDLES = new Set([
  'node_modules',
  'dist',
  'dist-types',
  '.git',
  '.artifacts',
  '.tmp',
  'packs',
  'assets',
  'public',
  'shots',
]);
const OVERLAY_PRELOAD = new URL('./asset-overlay-preload.mjs', import.meta.url).href;
const IMPORT_SCRIPT = fileURLToPath(new URL('./import-asset.mjs', import.meta.url));
// The file whose bytes decide what an import does, so that import records depend on it.
const IMPORTER = 'scripts/import-asset.mjs';
// The importer was part of this file until it moved to its own. The records of that version, which
// the bundles published until then hold, still stand: an import does the same.
const FORMER_IMPORTER = {
  path: 'scripts/build-assets.mjs',
  value: '7c125b077082c8b03c6abc24d2ce1be97320a08a14422ff5fbfcdd515eae21ed',
};
// Ctrl+C, a terminal or console closing, a polite kill, Ctrl+Break.
const STOP_SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK'];
const GIB = 1024 ** 3;
const sha = (info) => `sha256:${info?.sha256}`;
const posix = (root, path) => relative(root, path).split(sep).join('/');

async function exists(path) {
  try {
    return await lstat(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

export function validatePlan(plan) {
  if (
    plan?.format !== PLAN_FORMAT ||
    !Array.isArray(plan.generators) ||
    !Array.isArray(plan.masters) ||
    !Array.isArray(plan.afterImport ?? []) ||
    !/^\d+$/.test(plan.node ?? '')
  )
    throw new Error(
      `Invalid ${PLAN}: expected ${PLAN_FORMAT} with a node major, generators and masters.`,
    );
  const ids = new Set();
  // afterImport: project scripts that derive reports from the imported runtime models.
  for (const job of [...plan.generators, ...(plan.afterImport ?? [])]) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(job.id ?? '') || ids.has(job.id))
      throw new Error(`Invalid or duplicate generator id: ${job.id}`);
    ids.add(job.id);
    const [program, script, ...args] = job.command ?? [];
    if (
      !['node', 'python'].includes(program) ||
      typeof script !== 'string' ||
      !/^(assets|content|examples|packages|scripts)\//.test(script) ||
      script.split('/').includes('..') ||
      !args.every((arg) => typeof arg === 'string')
    )
      throw new Error(`Generator ${job.id} must run a repository script with node or python.`);
    if (
      job.outputs !== undefined &&
      (!Array.isArray(job.outputs) ||
        !job.outputs.every(
          (path) =>
            typeof path === 'string' &&
            /^(assets|content|examples)\//.test(path) &&
            !path.split('/').some((part) => !part || part === '..' || /[\\:]/.test(part)),
        ))
    )
      throw new Error(`Generator ${job.id} has invalid output directories.`);
  }
  for (const path of plan.masters) safePath(path);
  return plan;
}

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

async function bundleDirectories(root) {
  const found = [];
  async function walk(directory) {
    if (!(await exists(directory))) return;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.isDirectory() && !NOT_BUNDLES.has(entry.name))
        await walk(join(directory, entry.name));
      else if (entry.isFile() && entry.name === 'source.json') found.push(directory);
    }
  }
  for (const name of ASSET_ROOTS) await walk(join(root, name));
  return found.sort();
}

async function owningProject(root, directory) {
  for (let current = directory; current !== root; current = dirname(current)) {
    if (await exists(join(current, 'project.json'))) return join(current, 'project.json');
    if (dirname(current) === current) break;
  }
  throw new Error(`${posix(root, directory)}: no owning project.json for its model outputs.`);
}

/**
 * Every model a source bundle turns into a runtime GLB, derived from the committed manifests alone:
 * a fresh checkout has no sidecars yet.
 */
export async function importPlan(root = ROOT) {
  const imports = [];
  for (const directory of await bundleDirectories(root)) {
    const bundle = await readJson(join(directory, 'source.json'));
    if (bundle.format !== 'molen/source-bundle@1') continue;
    for (const model of bundle.files?.models ?? []) {
      if (!model.output || !model.pipeline || !model.path.endsWith('.glb')) continue;
      const project = await owningProject(root, directory);
      const sidecarPath = join(dirname(project), model.output);
      if (model.assetId === undefined)
        throw new Error(`${posix(root, directory)}/source.json: ${model.path} needs an assetId.`);
      const spec = (await exists(join(directory, 'spec.json')))
        ? await readJson(join(directory, 'spec.json'))
        : undefined;
      imports.push({
        id: model.assetId,
        pipeline: model.pipeline,
        optimize: spec?.importOptions?.optimize !== false,
        source: posix(root, join(directory, model.path)),
        sidecar: posix(root, sidecarPath),
        output: posix(root, join(dirname(sidecarPath), 'model.glb')),
        project: posix(root, project),
      });
    }
  }
  const outputs = new Set();
  for (const entry of imports) {
    if (outputs.has(entry.output)) throw new Error(`Two bundles import ${entry.output}`);
    outputs.add(entry.output);
  }
  return imports;
}

async function pool(items, concurrency, work, signal) {
  const queue = [...items];
  const failures = [];
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(concurrency, queue.length)) }, async () => {
      while (queue.length && !signal?.aborted) {
        try {
          await work(queue.shift());
        } catch (error) {
          failures.push(error);
        }
      }
    }),
  );
  signal?.throwIfAborted();
  if (failures.length) throw new Error(failures.map((error) => error.message).join('\n\n'));
}

const pythonExecutable = () => (process.platform === 'win32' ? 'python' : 'python3');

// Python jobs need 3.10+ and the exact versions pinned in the requirements.txt beside their
// script (Lantern Dungeon's Pillow). Checked up front, a wrong interpreter is one clear message
// rather than a traceback after every other generator has run.
const PYTHON_MIN = [3, 10];
const SET_PYTHON = `Set PYTHON to a Python ${PYTHON_MIN.join('.')}+ interpreter.`;
const PYTHON_PROBE = `import importlib.metadata as m, json, sys
def version(name):
    try: return m.version(name)
    except m.PackageNotFoundError: return None
print(json.dumps({"python": list(sys.version_info[:3]), "packages": {n: version(n) for n in sys.argv[1:]}}))`;

/** `name==version` pins from the requirements.txt beside each Python job's script. */
async function pythonPins(root, scripts) {
  const pins = new Map();
  for (const script of scripts) {
    const file = join(root, dirname(script), 'requirements.txt');
    if (!(await exists(file))) continue;
    for (const line of (await readFile(file, 'utf8')).split('\n')) {
      const pin = /^\s*([A-Za-z0-9][\w.-]*)\s*==\s*([^\s;#]+)/.exec(line);
      if (pin) pins.set(pin[1], { version: pin[2], file: posix(root, file) });
    }
  }
  return pins;
}

/** Why the probed interpreter (`found`) cannot run the Python jobs; empty when it can. */
export function pythonProblems(executable, found, pins) {
  const [major, minor] = found.python;
  const problems = [];
  if (major < PYTHON_MIN[0] || (major === PYTHON_MIN[0] && minor < PYTHON_MIN[1]))
    problems.push(
      `${executable} is Python ${found.python.join('.')}; the Python generators need ${PYTHON_MIN.join('.')}+. ${SET_PYTHON}`,
    );
  for (const [name, { version, file }] of pins)
    if (found.packages[name] !== version)
      problems.push(
        `${file} pins ${name}==${version}; ${executable} has ${found.packages[name] ?? 'none'}. Run: ${executable} -m pip install -r ${file}`,
      );
  return problems;
}

/** Fail before any generator runs when the Python jobs among `jobs` would. */
export async function checkPython(
  root,
  jobs,
  executable = process.env.PYTHON ?? pythonExecutable(),
  probe = spawnSync,
) {
  const scripts = jobs.filter((job) => job.command[0] === 'python').map((job) => job.command[1]);
  if (!scripts.length) return;
  const pins = await pythonPins(root, scripts);
  const result = probe(executable, ['-c', PYTHON_PROBE, ...pins.keys()], {
    cwd: root,
    encoding: 'utf8',
    windowsHide: true,
  });
  if (result.error || result.status !== 0)
    throw new Error(
      `Python generators run ${executable}, which failed (${result.error?.code ?? result.stderr.trim().split('\n').at(-1)}). ${SET_PYTHON}`,
    );
  const problems = pythonProblems(executable, JSON.parse(result.stdout), pins);
  if (problems.length) throw new Error(problems.join('\n'));
}

/** Discover an installed Python, isolating missing pinned packages from the system interpreter. */
export async function preparePython(
  root,
  jobs,
  { executable = process.env.PYTHON, candidates, probe = spawnSync, setup, log = console.log } = {},
) {
  const scripts = jobs.filter((job) => job.command[0] === 'python').map((job) => job.command[1]);
  if (!scripts.length) return;
  // An explicit override remains authoritative: do not silently use a different interpreter.
  if (executable !== undefined && executable !== null) {
    await checkPython(root, jobs, executable, probe);
    return executable;
  }
  const pins = await pythonPins(root, scripts);
  const environment = join(root, OUT, 'python');
  const local = join(
    environment,
    process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python',
  );
  candidates ??= [
    local,
    pythonExecutable(),
    'python3.12',
    'python3.14',
    'python3.13',
    'python3.11',
    'python3.10',
    'python',
  ];
  let compatible;
  const failures = [];
  for (const candidate of new Set(candidates)) {
    const result = probe(candidate, ['-c', PYTHON_PROBE, ...pins.keys()], {
      cwd: root,
      encoding: 'utf8',
      windowsHide: true,
    });
    if (result.error || result.status !== 0) continue;
    const found = JSON.parse(result.stdout);
    if (!pythonProblems(candidate, found, pins).length) {
      log(`Python generators use ${candidate} (Python ${found.python.join('.')}).`);
      return candidate;
    }
    if (!pythonProblems(candidate, found, new Map()).length) compatible ??= candidate;
    else failures.push(...pythonProblems(candidate, found, new Map()));
  }
  if (!compatible)
    throw new Error(
      `No usable Python ${PYTHON_MIN.join('.')}+ found for the asset generators. ${SET_PYTHON}\n${failures.join('\n')}`,
    );
  setup ??= (command, args, name) =>
    run(['python', ...args], {
      root,
      python: command,
      log: join(root, OUT, `python-${name}.log`),
      label: `Python ${name}`,
    });
  await mkdir(join(root, OUT), { recursive: true });
  if (compatible !== local) {
    log(`Creating local asset Python environment with ${compatible}: ${environment}`);
    await setup(compatible, ['-m', 'venv', environment], 'venv');
  }
  const requirements = [...new Set([...pins.values()].map((pin) => pin.file))];
  if (requirements.length) {
    log(`Installing pinned asset dependencies in ${environment}.`);
    await setup(
      local,
      [
        '-m',
        'pip',
        '--disable-pip-version-check',
        'install',
        '--no-input',
        ...requirements.flatMap((file) => ['-r', file]),
      ],
      'install',
    );
  }
  await checkPython(root, jobs, local, probe);
  log(`Python generators use ${local}.`);
  return local;
}

/** End a job and every process it started. */
export function stopJob(child) {
  // Windows: hidden jobs have no console, so Ctrl+C reaches only the build. A Node process
  // that is killed takes the processes it started with it (libuv puts them in a job object).
  if (process.platform === 'win32') child.kill();
  else {
    // Elsewhere each job leads its own process group (see run), which this signals as a whole.
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch (error) {
      if (error.code === 'ESRCH') return;
      // macOS says EPERM, not ESRCH, for a group whose members have all exited and are not yet
      // reaped: a job that finished a moment before the build was stopped. Signalling the job
      // itself tells that apart from one this process really may not signal.
      if (error.code !== 'EPERM') throw error;
      try {
        process.kill(child.pid, 'SIGTERM');
      } catch (direct) {
        if (direct.code !== 'ESRCH') throw direct;
      }
    }
  }
}

function run(command, { root, log, label, python, trace, progress, signal, overlay, cwd = root }) {
  const [program, ...args] = command;
  const executable = program === 'node' ? process.execPath : python;
  const heap = /--max-old-space-size/.test(process.env.NODE_OPTIONS ?? '')
    ? ''
    : ' --max-old-space-size=12288';
  // Every Node process a build starts, and each one they start, computes with the same Math on
  // any CPU (packages/worldgen/scripts/deterministic-math.mjs).
  const math = ` --import=${pathToFileURL(join(root, DETERMINISTIC_MATH)).href}`;
  // Before the tracer, which then records the paths the job asked for.
  const guard = overlay ? ` --import=${OVERLAY_PRELOAD}` : '';
  const tracking = trace
    ? ` --import=${new URL('./trace-asset-job.mjs', import.meta.url).href}`
    : '';
  return new Promise((done, fail) => {
    if (signal?.aborted) return fail(signal.reason);
    const started = Date.now();
    const child = spawn(executable, args, {
      cwd,
      shell: false,
      windowsHide: true,
      detached: process.platform !== 'win32',
      env: {
        ...process.env,
        NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''}${heap}${guard}${tracking}${math}`.trim(),
        ...(overlay ? overlayEnvironment(overlay) : {}),
        ...(trace ? { MOLEN_ASSET_TRACE_ROOT: root, MOLEN_ASSET_TRACE_DIRECTORY: trace } : {}),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const stop = () => stopJob(child);
    signal?.addEventListener('abort', stop, { once: true });
    const output = [];
    const file = createWriteStream(log);
    file.on('error', fail);
    for (const stream of [child.stdout, child.stderr]) {
      stream.on('data', (bytes) => {
        output.push(bytes);
        file.write(bytes);
      });
      if (progress) createInterface({ input: stream, crlfDelay: Infinity }).on('line', progress);
    }
    child.on('error', fail);
    child.on('close', (code) => {
      signal?.removeEventListener('abort', stop);
      file.end(() => {
        const text = Buffer.concat(output).toString('utf8');
        const seconds = Math.round((Date.now() - started) / 1000);
        if (code === 0) done(seconds);
        else if (signal?.aborted) fail(signal.reason);
        else fail(new Error(`${label} failed (exit ${code}); log: ${log}\n${text.slice(-4000)}`));
      });
    });
  });
}

/**
 * Run a job of another runtime, whose writes no preload can redirect, on a copy of its script's
 * directory and its declared outputs. The GLBs it made move into the checkout; what else it wrote
 * is left in its overlay, like a Node job's.
 */
async function runOnCopy(job, { root, overlay, ...options }) {
  const copy = join(overlay.directory, 'files');
  const trees = [dirname(job.command[1]), ...(job.outputs ?? [])];
  for (const path of trees)
    if (await exists(join(root, path)))
      await cp(join(root, path), join(copy, path), { recursive: true });
  const seconds = await run(job.command, { root, cwd: copy, ...options });
  for (const path of await inventory(copy)) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await rename(join(copy, path), join(root, path));
  }
  return seconds;
}

// ---------------------------------------------------------------------------------------------

/** Whether the runtime model and its sidecar are an import of the source as it is now. */
async function importCurrent(root, entry, fileCache) {
  const output = resolve(root, entry.output);
  const sidecar = await readSidecar(root, entry.sidecar);
  if (!sidecar || !(await exists(output))) return false;
  const [source, runtime] = await Promise.all(
    [resolve(root, entry.source), output].map((path) => fileInfo(path, { fileCache })),
  );
  if (sha(runtime) !== sidecar.hash) return false;
  return entry.pipeline === 'copy'
    ? runtime.sha256 === source.sha256
    : sidecar.sourceHash === sha(source);
}

const importRecord = (root, id) => join(root, OUT, 'jobs', `import-${id}.json`);

/** Whether the sidecar on disk still says what its import wrote. Later jobs add detail levels. */
async function sidecarKept(root, entry) {
  const now = await readSidecar(root, entry.sidecar).catch(() => undefined);
  const { replay } = await readJson(importRecord(root, entry.id));
  const wrote = replay?.find(({ path }) => path === entry.sidecar);
  if (!now?.files || !wrote) return false;
  const imported = ({ runtimeLods, files, ...sidecar }) => ({ ...sidecar, main: files.main });
  return isDeepStrictEqual(
    imported(now),
    imported(JSON.parse(Buffer.from(wrote.bytes, 'base64').toString('utf8'))),
  );
}

/** Make import records that name the importer's former file name its own. */
async function adoptImportRecords(root, imports) {
  if (!(await exists(join(root, IMPORTER)))) return;
  const value = inputDigest(IMPORTER, await readFile(join(root, IMPORTER)));
  await pool(imports, 32, async ({ id }) => {
    const path = importRecord(root, id);
    const text = await readFile(path, 'utf8').catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (!text?.includes(FORMER_IMPORTER.value)) return;
    const record = JSON.parse(text);
    record.dependencies = record.dependencies.map((dependency) =>
      dependency.path === FORMER_IMPORTER.path && dependency.value === FORMER_IMPORTER.value
        ? { ...dependency, path: IMPORTER, value }
        : dependency,
    );
    await writeFile(path, `${JSON.stringify(record)}\n`);
  });
}

function defaultConcurrency() {
  // Large stadium and bridge generators peak at several GiB each.
  return Math.max(1, Math.min(availableParallelism(), Math.floor(totalmem() / (6 * GIB))));
}

async function compilePackages(root, log) {
  log('Compiling packages (tsdown) for the generators.');
  const { spawnCommand } = await import('./exec-command.mjs');
  const result = spawnCommand('pnpm', ['--filter', './packages/**', '-r', 'exec', 'tsdown'], {
    cwd: root,
    stdio: 'inherit',
  });
  if (result.status !== 0) throw new Error('Package compilation failed.');
}

/** Move generated GLBs aside so generators start clean. Returns the paths it moved. */
async function stageAside(root, paths, backup) {
  await rm(backup, { recursive: true, force: true });
  const moved = [];
  for (const path of paths) {
    const from = join(root, path);
    if (!(await exists(from))) continue;
    const to = join(backup, path);
    await mkdir(dirname(to), { recursive: true });
    await rename(from, to);
    moved.push(path);
  }
  return moved;
}

/** Put back each moved GLB that `keep` selects and no generator recreated. */
async function restoreMoved(root, moved, backup, keep) {
  for (const path of moved) {
    if (!keep(path) || (await exists(join(root, path)))) continue;
    await mkdir(dirname(join(root, path)), { recursive: true });
    await rename(join(backup, path), join(root, path));
  }
}

const FILE_LOCK = {
  what: 'hit a Windows file lock',
  pattern:
    /\b(?:EBUSY|EPERM|EACCES|EUNKNOWN|UNKNOWN): (?:resource busy or locked|operation not permitted|permission denied|unknown error), (?:open|read|write|rename|unlink|copyfile)\b/i,
};
// Windows ended a Node process for an access violation (0xC0000005) before it reported anything.
// `run` says "exit 3221225477" when that was the job's own process; a process the job started
// leaves "code: 3221225477" (execFile) or "status: 3221225477" (spawnSync) in the job's output.
// A job's own errors exit 1, so this is the runtime failing rather than the job. It is rare, but
// a full build starts thousands of processes.
const PROCESS_CRASH = {
  what: 'lost a Node process to an access violation',
  pattern: /\b(?:exit|code:|status:) 3221225477\b/,
};

// Retry individual generators and imports only for failures that Windows caused rather than the
// job. A failed batch (especially the LOD pass) must report its error rather than silently
// rerunning every successful model.
async function withWindowsRetry(work, log, label, transients) {
  try {
    return await work();
  } catch (error) {
    // Under FORCE_COLOR a job's Node colours the error it dies of, even into a pipe, which puts
    // escape codes inside the text these patterns look for ("code: \x1b[33m3221225477\x1b[39m").
    const text = stripVTControlCharacters(String(error.message));
    const transient =
      process.platform === 'win32' && transients.find(({ pattern }) => pattern.test(text));
    if (!transient) throw error;
    log(`  ${label} ${transient.what}; retrying once in 2 seconds.`);
    await new Promise((done) => setTimeout(done, 2000));
    return work();
  }
}

/**
 * Build every GLB from source. A stop signal (or the caller's `signal`) ends the running jobs and
 * puts back the GLBs that were not rebuilt before the build rejects. Committed files need nothing:
 * no job can change them.
 */
export async function buildAssetsFromSource({
  root = ROOT,
  log = console.log,
  signal,
  ...options
} = {}) {
  root = resolve(root);
  const stopping = new AbortController();
  const stop = (name) => {
    if (stopping.signal.aborted) {
      log(`${name}: still stopping.`);
      return;
    }
    log(`\n${name}: stopping asset jobs. Wait for this to finish.`);
    const error = new Error(`Asset build stopped (${name}).`);
    error.name = 'AbortError';
    stopping.abort(error);
  };
  // Listening also keeps Node from exiting at once, before the jobs are stopped.
  for (const name of STOP_SIGNALS) process.on(name, stop);
  try {
    const release = await holdBuildLock(join(root, OUT));
    try {
      return await build({
        ...options,
        root,
        log,
        signal: signal ? AbortSignal.any([signal, stopping.signal]) : stopping.signal,
      });
    } finally {
      await release();
    }
  } finally {
    for (const name of STOP_SIGNALS) process.off(name, stop);
  }
}

/**
 * Tell which committed files the generators would write differently. The build does not depend on
 * it: every job read the committed versions. A difference in nothing but the hashes and measured
 * sizes of the models is counted, not listed, since other machines build other bytes and nothing
 * compares them.
 */
async function reportChanges(root, overlays, changes, { inputs, writeOnly, log }) {
  const known = new Map(inputs);
  const lines = [];
  let facts = 0;
  for (const { job, changed, added, removed } of changes) {
    const files = join(overlays, job.id, 'files');
    const paths = [];
    for (const path of [...changed, ...added]) {
      const same =
        known.has(path) &&
        !writeOnly.has(path) &&
        inputDigest(path, await readFile(join(files, path))) === known.get(path);
      if (same) facts++;
      else paths.push(path);
    }
    paths.push(...removed);
    if (paths.length) lines.push(`  ${job.id}\n${paths.map((path) => `    ${path}`).join('\n')}`);
  }
  if (facts)
    log(
      `${facts} committed files record other model hashes or sizes than this machine built. That is normal, and nothing checks them.`,
    );
  if (!lines.length) return;
  log(
    `These generators would now write ${lines.length === 1 ? 'a committed file' : 'committed files'} differently. The build changed none of them. To take one, copy it from ${posix(root, overlays)}/<job>/files:\n${lines.slice(0, 50).join('\n')}${lines.length > 50 ? `\n  … and ${lines.length - 50} more generators` : ''}`,
  );
}

async function build({
  root,
  generate = true,
  force = false,
  compile = false,
  concurrency = defaultConcurrency(),
  log,
  signal,
}) {
  const started = Date.now();
  const plan = validatePlan(await readJson(join(root, PLAN)));
  // V8's Math.pow changes between Node majors (three.js's sRGB conversion uses it), so committed
  // metadata only matches builds on one; switching would rewrite it.
  if (process.versions.node.split('.')[0] !== plan.node)
    throw new Error(
      `Asset builds use Node ${plan.node} (${PLAN} "node"); this is Node ${process.versions.node}. Switch Node major, or use pnpm assets:fetch.`,
    );
  const masters = await readMasters(root);
  const fileCache = await createAssetFileCache(root, { force });
  // The bundle is named by the inputs the build starts from; until it finishes, none is installed.
  const inputs = await assetInputs(root, { fileCache });
  const previous = await readStamp(root);
  // A build that was killed left the GLBs it had set aside there: put them back before judging
  // what is current. One may be somebody's own model, which no job can make again.
  const backup = join(root, OUT, 'previous');
  await restoreMoved(root, await inventory(backup), backup, () => true);
  await forgetIndexLookups(root, plan.generators);
  const cache = await createJobCache(root, plan, {
    force,
    inputs: inputs.inputs,
    fileCache,
  });
  const current = new Set();
  for (const job of generate ? plan.generators : [])
    if (await cache.current(job)) current.add(job.id);
  // Keep derived files during incremental generation. Recheck their dependencies after imports.
  for (const job of plan.afterImport ?? []) await cache.current(job);
  const jobs = generate ? plan.generators.filter((job) => !current.has(job.id)) : [];
  const python = await preparePython(
    root,
    [...jobs, ...(plan.afterImport ?? []).filter((job) => job.command[0] === 'python')],
    { log },
  );
  await clearStamp(root);
  const out = join(root, OUT);
  const logs = join(out, 'logs');
  await rm(logs, { recursive: true, force: true });
  await mkdir(logs, { recursive: true });
  for (const path of masters)
    if (!(await exists(join(root, path))))
      throw new Error(`Missing committed master ${path}; it is source, restore it from Git.`);
  if (compile || !(await Promise.all(COMPILED.map((p) => exists(join(root, p))))).every(Boolean))
    await compilePackages(root, log);
  const overlays = join(out, 'overlay');
  await rm(overlays, { recursive: true, force: true });
  const overlayOf = (job) => ({
    root,
    directory: join(overlays, job.id),
    roots: ASSET_ROOTS,
    masters: [...masters],
  });
  const changes = [];
  /** Run a job behind its overlay and note what it would have changed. */
  const runJob = async (job, options) => {
    const overlay = overlayOf(job);
    await rm(overlay.directory, { recursive: true, force: true });
    const seconds = await (job.command[0] === 'node' ? run : (_, given) => runOnCopy(job, given))(
      job.command,
      { root, python, signal, overlay, ...options },
    );
    const { changed, added, removed } = overlayChanges(root, overlay.directory);
    if (changed.length || added.length || removed.length)
      changes.push({ job, changed, added, removed });
    return seconds;
  };
  const imports = await importPlan(root);
  const importOutputs = new Set(imports.map((entry) => entry.output));
  const report = {
    format: 'molen/asset-build-report@1',
    generators: [...current].map((id) => ({ id, cached: true })),
    imports: { run: 0, current: 0 },
  };
  signal.throwIfAborted();

  if (generate) {
    // Only uncached jobs start clean. Preserving current sources and derived LODs is necessary
    // for the import and LOD stages to reuse unchanged models too.
    const generated = new Set([
      ...(await inventory(root)),
      ...(previous?.files.map((f) => f.path) ?? []),
    ]);
    for (const path of [...masters, ...importOutputs]) generated.delete(path);
    if (!force)
      for (const job of [
        ...plan.generators.filter((job) => current.has(job.id)),
        ...(plan.afterImport ?? []),
      ])
        for (const path of cache.outputs(job)) generated.delete(path);
    const moved = await stageAside(root, [...generated], backup);
    const owned = new Set(previous?.files.map((f) => f.path));
    log(`Running ${jobs.length} generators (${current.size} cached; ${concurrency} at a time).`);
    try {
      for (const job of plan.generators.filter((job) => current.has(job.id))) {
        signal.throwIfAborted();
        await cache.restore(job);
      }
      await pool(
        jobs,
        concurrency,
        async (job) => {
          let trace;
          const seconds = await withWindowsRetry(
            async () => {
              // Processes of a crashed attempt that did finish left their records: trace afresh.
              if (trace) await rm(trace, { recursive: true, force: true });
              trace = await cache.begin(job);
              return runJob(job, {
                log: join(logs, `${job.id}.log`),
                label: `Generator ${job.id}`,
                trace,
              });
            },
            log,
            `Generator ${job.id}`,
            [PROCESS_CRASH],
          );
          await cache.complete(job, trace);
          report.generators.push({ id: job.id, seconds });
          log(`  ${job.id}: ${seconds}s`);
        },
        signal,
      );
    } catch (error) {
      // Put back every GLB that was not rebuilt.
      await restoreMoved(root, moved, backup, () => true);
      await cache.save();
      throw error;
    }
    // A moved GLB the last build or fetch did not place, and no generator rebuilt, is someone's
    // work: keep it. Outputs of the previous bundle stay in the backup, so stale ones disappear.
    await restoreMoved(root, moved, backup, (path) => !owned.has(path));
    // Kept now, not only at the end: a build that dies in a later stage keeps what it generated.
    await cache.save();
  }

  await adoptImportRecords(root, imports);
  const pending = [];
  const imported = new Map();
  let finished = 0;
  try {
    for (const entry of imports) {
      signal.throwIfAborted();
      if (!(await exists(resolve(root, entry.source))))
        throw new Error(`${entry.source}: no generator produced this source model.`);
      const job = {
        id: `import-${entry.id}`,
        // What the record is filed under, not what runs (see FORMER_IMPORTER).
        command: ['node', FORMER_IMPORTER.path, JSON.stringify(entry)],
      };
      const record = () =>
        cache.record(job, [entry.source, IMPORTER], [entry.output], [entry.sidecar])();
      if (await cache.current(job)) {
        if (!(await sidecarKept(root, entry))) await cache.restore(job);
        report.imports.current++;
      } else if (!force && !cache.known(job) && (await importCurrent(root, entry, fileCache))) {
        await record();
        report.imports.current++;
      } else {
        pending.push(entry);
        imported.set(entry.id, record);
      }
    }
    log(`Importing ${pending.length} models (${report.imports.current} already current).`);
    await pool(
      pending,
      concurrency,
      async (entry) => {
        const encoded = Buffer.from(JSON.stringify({ ...entry, root })).toString('base64url');
        const job = {
          id: `import-${entry.id}`,
          command: ['node', IMPORT_SCRIPT, encoded],
        };
        await withWindowsRetry(
          () => runJob(job, { log: join(logs, `${job.id}.log`), label: `Import ${entry.id}` }),
          log,
          `Import ${entry.id}`,
          [FILE_LOCK, PROCESS_CRASH],
        );
        await imported.get(entry.id)();
        report.imports.run++;
        if (++finished % 25 === 0) log(`  imported ${finished}/${pending.length}`);
      },
      signal,
    );
    await cache.save();
    for (const job of plan.afterImport ?? []) {
      signal.throwIfAborted();
      if (await cache.current(job)) {
        await cache.restore(job);
        log(`  ${job.id}: cached`);
        continue;
      }
      const trace = await cache.begin(job);
      log(`Running ${job.id} (log: ${join(logs, `${job.id}.log`)}).`);
      const seconds = await runJob(job, {
        log: join(logs, `${job.id}.log`),
        label: `After-import ${job.id}`,
        trace,
        progress: (line) => log(`  ${line}`),
      });
      await cache.complete(job, trace);
      log(`  ${job.id}: ${seconds}s`);
    }
  } catch (error) {
    await cache.save();
    throw error;
  }
  const built = await bundleFiles(root, { fileCache });
  const sidecars = await installedSidecars(root, built, { fileInfo, fileCache });
  // The sidecar of a model this bundle no longer has goes with its GLB.
  const kept = new Set(sidecars.map(({ path }) => path));
  for (const { path } of previous?.sidecars ?? [])
    if (!kept.has(path)) await rm(join(root, path), { force: true });
  await cache.save();
  await writeStamp(root, { ...inputs, from: 'build', prefix: '', files: built, sidecars });
  Object.assign(report, {
    files: built.length,
    seconds: Math.round((Date.now() - started) / 1000),
    bundle: { release: inputs.release, key: inputs.key },
  });
  await rm(backup, { recursive: true, force: true });

  const paths = (kind) => changes.flatMap((change) => change[kind]).sort();
  report.metadata = {
    changed: paths('changed'),
    added: paths('added'),
    removed: paths('removed'),
  };
  await reportChanges(root, overlays, changes, {
    inputs: inputs.inputs,
    writeOnly: new Set([...plan.generators, ...(plan.afterImport ?? [])].flatMap(writeOnlyFiles)),
    log,
  });
  report.hashes = { ...fileCache.stats };
  await writeFile(join(out, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  log(
    `${generate ? 'Built' : 'Imported'} ${built.length} GLBs in ${report.seconds}s as ${inputs.release}.`,
  );
  return report;
}

async function main() {
  const { values } = parseArgs({
    options: {
      'no-generate': { type: 'boolean' },
      force: { type: 'boolean' },
      compile: { type: 'boolean' },
      jobs: { type: 'string' },
    },
  });
  const concurrency = values.jobs === undefined ? undefined : Number(values.jobs);
  if (concurrency !== undefined && !(Number.isInteger(concurrency) && concurrency > 0))
    throw new Error('--jobs expects a positive integer.');
  await buildAssetsFromSource({
    generate: !values['no-generate'],
    force: values.force,
    compile: values.compile,
    ...(concurrency ? { concurrency } : {}),
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = error.name === 'AbortError' ? 130 : 1;
  });
}
