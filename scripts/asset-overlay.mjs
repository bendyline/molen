// Generators write more than GLBs: a source.json with its models' hashes, a spec.json with their
// measured size, a README, textures. Those files are committed, and an asset build must not change
// a committed file. So a build gives every job a directory of its own under .artifacts, and a
// preload (scripts/asset-overlay-preload.mjs) sends there whatever the job writes that is not a
// build output (scripts/asset-outputs.mjs). The job reads its own versions back; every other job,
// and every other program, sees the committed files throughout. Nothing has to be put back when a
// build ends, fails or is killed.
//
//   <directory>/files/<repository path>     what the job wrote
//   <directory>/removed/<repository path>   an empty file for each committed file it deleted
import fs from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { isBuildOutput } from './asset-outputs.mjs';

// The originals: the preload replaces these functions, and named imports would follow it.
const {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} = fs;

export const OVERLAY_ENV = 'MOLEN_ASSET_OVERLAY';
/** Directories below the asset roots that hold no committed files. */
const SCRATCH = new Set([
  'node_modules',
  'dist',
  'dist-types',
  '.git',
  '.artifacts',
  '.tmp',
  'packs',
]);

const isDirectory = (path) => statSync(path, { throwIfNoEntry: false })?.isDirectory() === true;

/**
 * Where one process's file operations go. The functions take what a caller passed to node:fs and
 * return the path to use instead, or the same value for anything that is not redirected.
 */
export function createOverlay({ root, directory, roots, masters = [] }) {
  const outputs = new Set(masters);
  let real;
  try {
    real = realpathSync.native(root);
  } catch {
    real = root;
  }
  /** The repository path of a file that a build may not change, or undefined. */
  const committed = (value) => {
    if (value instanceof URL) value = fileURLToPath(value);
    if (Buffer.isBuffer(value)) value = value.toString();
    if (typeof value !== 'string') return undefined;
    const absolute = resolve(value);
    for (const base of new Set([root, real])) {
      const parts = relative(base, absolute).split(sep);
      if (isAbsolute(parts.join(sep)) || !roots.includes(parts[0])) continue;
      const path = parts.join('/');
      return parts.some((part) => SCRATCH.has(part)) || isBuildOutput(path, outputs)
        ? undefined
        : path;
    }
  };
  const written = (path) => join(directory, 'files', path);
  const removed = (path) => join(directory, 'removed', path);
  const unsupported = (operation, path) =>
    new Error(
      `${operation} ${path}: an asset job may not do this to committed files (scripts/asset-overlay.mjs). Write or delete single files instead.`,
    );
  const read = (value) => {
    const path = committed(value);
    if (path === undefined) return value;
    // A deleted file resolves to its overlay path too, where there is nothing.
    return existsSync(written(path)) || existsSync(removed(path)) ? written(path) : value;
  };
  /** `keep`: the write leaves some of the file's bytes, so it starts from the committed ones. */
  const write = (value, { keep = false, exclusive = false } = {}) => {
    const path = committed(value);
    if (path === undefined) return value;
    if (exclusive && existsSync(read(value))) return read(value); // The write fails: it exists.
    const target = written(path);
    mkdirSync(dirname(target), { recursive: true });
    if (keep && !existsSync(target) && !existsSync(removed(path)) && existsSync(value))
      copyFileSync(value, target);
    rmSync(removed(path), { force: true });
    return target;
  };
  /** Hide the committed file from the job. */
  const hide = (path) => {
    mkdirSync(dirname(removed(path)), { recursive: true });
    writeFileSync(removed(path), '');
  };
  const remove = (value) => {
    const path = committed(value);
    if (path === undefined) return value;
    if (isDirectory(value)) throw unsupported('Removing the directory', path);
    if (existsSync(value)) {
      // The caller then deletes the job's version, which has to exist for that to succeed.
      write(value, { keep: true });
      hide(path);
    }
    return written(path);
  };
  /** The source of a rename: the job's version of the file, or a copy of the committed one. */
  const take = (value) => {
    const path = committed(value);
    if (path === undefined) return value;
    if (isDirectory(value)) throw unsupported('Renaming the directory', path);
    if (existsSync(value)) {
      write(value, { keep: true });
      hide(path);
    }
    return written(path);
  };
  /** The directory of files a job added to this one, and the names it deleted from it. */
  const listing = (value) => {
    if (value instanceof URL) value = fileURLToPath(value);
    if (typeof value !== 'string') return undefined;
    const path = [root, real]
      .map((base) => relative(base, resolve(value)).split(sep).join('/'))
      .find((candidate) => roots.includes(candidate.split('/')[0]));
    if (path === undefined) return undefined;
    const added = isDirectory(written(path)) ? written(path) : undefined;
    const gone = isDirectory(removed(path))
      ? readdirSync(removed(path), { withFileTypes: true })
          .filter((entry) => entry.isFile())
          .map((entry) => entry.name)
      : [];
    return added || gone.length ? { added, gone: new Set(gone) } : undefined;
  };
  const refuse = (operation, value) => {
    const path = committed(value);
    if (path !== undefined) throw unsupported(operation, path);
    return value;
  };
  return { read, write, remove, take, listing, refuse };
}

/** The environment that puts a Node job, and every Node process it starts, behind an overlay. */
export const overlayEnvironment = (options) => ({ [OVERLAY_ENV]: JSON.stringify(options) });

function filesBelow(directory, prefix = '') {
  if (!existsSync(join(directory, prefix))) return [];
  return readdirSync(join(directory, prefix), { withFileTypes: true }).flatMap((entry) => {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory() ? filesBelow(directory, path) : [path];
  });
}

function sameContent(a, b) {
  if (a.equals(b)) return true;
  if (a.subarray(0, 8000).includes(0) || b.subarray(0, 8000).includes(0)) return false;
  const [x, y] = [a, b].map((bytes) => bytes.toString('utf8').replaceAll('\r\n', '\n'));
  if (x === y) return true;
  try {
    return isDeepStrictEqual(JSON.parse(x), JSON.parse(y));
  } catch {
    return false;
  }
}

/**
 * What a finished job would have changed: repository paths whose content differs from the
 * checkout's, new paths, and deleted ones. The differing files stay in the overlay to look at; the
 * rest of it is removed.
 */
export function overlayChanges(root, directory) {
  const files = join(directory, 'files');
  const changed = [];
  const added = [];
  const deleted = filesBelow(join(directory, 'removed')).filter((path) =>
    existsSync(join(root, path)),
  );
  for (const path of filesBelow(files)) {
    const now = readFileSync(join(files, path));
    if (!existsSync(join(root, path))) added.push(path);
    else if (!sameContent(readFileSync(join(root, path)), now)) changed.push(path);
    else rmSync(join(files, path));
  }
  if (!changed.length && !added.length && !deleted.length)
    rmSync(directory, { recursive: true, force: true });
  return { changed: changed.sort(), added: added.sort(), removed: deleted.sort() };
}
