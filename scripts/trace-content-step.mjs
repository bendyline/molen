// Preloaded (NODE_OPTIONS --import) into every Node process of one `pnpm content` step, children
// included. Records which repository paths the step read, listed, probed and wrote, so the next run
// can skip a step whose files are unchanged (scripts/content.mjs takes the snapshots afterwards).
//
// Unlike scripts/trace-asset-job.mjs this records compiled package `dist` files too: content steps
// import engine code (the schema's validators, the client's applyLivery, the tooling's renderer),
// and a change there must rerun them. That tracer is left as it is because editing it reruns every
// asset job. Paths under node_modules, .git and .artifacts are not recorded; the runner keys every
// record on the lockfile instead.

import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import promises from 'node:fs/promises';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.env.MOLEN_CONTENT_TRACE_ROOT;
const directory = process.env.MOLEN_CONTENT_TRACE_DIRECTORY;
if (root && directory) {
  const writeFileSync = fs.writeFileSync;
  let realRoot = root;
  try {
    realRoot = fs.realpathSync.native(root);
  } catch {}
  const reads = new Set(),
    probes = new Set(),
    writes = new Set(),
    listings = new Map();
  const skipped = new Set(['node_modules', '.git', '.artifacts']);
  /** The repository-relative path `value` names, or undefined outside it (and for descriptors). */
  const repoPath = (value) => {
    if (value instanceof URL) {
      if (value.protocol !== 'file:') return undefined;
      value = fileURLToPath(value);
    } else if (Buffer.isBuffer(value)) value = value.toString();
    if (typeof value !== 'string') return undefined;
    const absolute = resolve(value);
    // A script resolves relative paths against its real cwd, so a root reached through a symlink
    // (macOS's /var → /private/var temp directories) must match its real form too.
    for (const base of [root, realRoot]) {
      const path = relative(base, absolute);
      if (!path || isAbsolute(path) || path === '..' || path.startsWith(`..${sep}`)) continue;
      const parts = path.split(sep);
      return parts.some((part) => skipped.has(part)) ? undefined : parts.join('/');
    }
    return undefined;
  };
  const read = (value) => {
    const path = repoPath(value);
    if (path) reads.add(path);
  };
  const probe = (value) => {
    const path = repoPath(value);
    if (path) probes.add(path);
  };
  const wrote = (value) => {
    const path = repoPath(value);
    if (path) writes.add(path);
  };
  const listed = (value, options) => {
    const path = repoPath(value);
    if (path) listings.set(path, listings.get(path) === true || options?.recursive === true);
  };
  /** Wrap fs[name], fs[`${name}Sync`] and promises[name] to call `note(args)` first. */
  const hook = (name, note) => {
    for (const [object, key] of [
      [fs, name],
      [fs, `${name}Sync`],
      [promises, name],
    ]) {
      const original = object[key];
      if (typeof original !== 'function') continue;
      object[key] = function (...args) {
        note(args);
        return original.apply(this, args);
      };
    }
  };
  hook('readFile', ([path]) => read(path));
  hook('readdir', ([path, options]) => listed(path, options));
  for (const name of ['stat', 'lstat', 'access']) hook(name, ([path]) => probe(path));
  hook('exists', ([path]) => probe(path));
  for (const name of ['writeFile', 'appendFile', 'truncate']) hook(name, ([path]) => wrote(path));
  for (const name of ['rm', 'unlink', 'rmdir']) hook(name, ([path]) => wrote(path));
  hook('copyFile', ([from, to]) => {
    read(from);
    wrote(to);
  });
  hook('cp', ([from, to]) => {
    read(from);
    wrote(to);
  });
  // A rename removes its source and replaces its destination.
  hook('rename', ([from, to]) => {
    wrote(from);
    wrote(to);
  });
  hook('open', ([path, flags = 'r']) => {
    const writable =
      typeof flags === 'number'
        ? (flags &
            (fs.constants.O_WRONLY |
              fs.constants.O_RDWR |
              fs.constants.O_CREAT |
              fs.constants.O_TRUNC |
              fs.constants.O_APPEND)) !==
          0
        : /[wa+]/.test(flags);
    if (writable) wrote(path);
    if (!writable || (typeof flags === 'string' && flags.includes('+'))) read(path);
  });
  for (const [name, mode] of [
    ['createReadStream', 'r'],
    ['createWriteStream', 'w'],
  ]) {
    const original = fs[name];
    fs[name] = function (path, options) {
      if (/[wa]/.test(options?.flags ?? mode)) wrote(path);
      else read(path);
      return original.call(this, path, options);
    };
  }
  syncBuiltinESMExports();
  registerHooks({
    load(url, context, nextLoad) {
      if (url.startsWith('file:')) read(new URL(url));
      return nextLoad(url, context);
    },
  });
  // Written whatever the exit code: a child that fails while its parent goes on still read files.
  process.on('exit', () => {
    writeFileSync(
      // Windows can reuse a PID within one step.
      join(directory, `${process.pid}-${randomUUID()}.json`),
      JSON.stringify({
        reads: [...reads],
        probes: [...probes],
        writes: [...writes],
        listings: [...listings],
      }),
    );
  });
}
