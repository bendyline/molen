// Preloaded into every Node process an asset build starts, and every process they start: writes to
// committed files go to the job's overlay (scripts/asset-overlay.mjs). Load it before the job
// tracer, which then sees the paths the job asked for.
import fs from 'node:fs';
import promises from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
// The tracer hashes a job's inputs with the functions this module captures when it loads. Loading
// it first makes those the originals: an input is the committed file, never a job's version of it.
import './asset-job-cache.mjs';
import { createOverlay, OVERLAY_ENV } from './asset-overlay.mjs';

const options = process.env[OVERLAY_ENV];
if (options) {
  const overlay = createOverlay(JSON.parse(options));
  const { O_WRONLY, O_RDWR, O_CREAT, O_TRUNC, O_APPEND, O_EXCL } = fs.constants;
  /** What an open with these flags does to the file, or undefined when it only reads. */
  const writing = (flags) => {
    if (typeof flags === 'number')
      return flags & (O_WRONLY | O_RDWR | O_CREAT | O_TRUNC | O_APPEND)
        ? { keep: !(flags & O_TRUNC), exclusive: (flags & O_EXCL) !== 0 }
        : undefined;
    return /[wa+]/.test(flags)
      ? { keep: !flags.includes('w'), exclusive: flags.includes('x') }
      : undefined;
  };
  const opened = (path, flags) => {
    const mode = writing(flags);
    return mode ? overlay.write(path, mode) : overlay.read(path);
  };
  const flagOf = (options, otherwise) =>
    (options && typeof options === 'object' && (options.flag ?? options.flags)) || otherwise;

  /** Replace the callback, Sync and promise forms of a function by ones that map its arguments. */
  const redirect = (name, map) => {
    for (const [object, form] of [
      [fs, name],
      [fs, `${name}Sync`],
    ]) {
      const original = object[form];
      if (!original) continue;
      const mapped = function (...args) {
        return original.apply(this, map(args));
      };
      object[form] = Object.assign(mapped, original);
    }
    const original = promises[name];
    if (original)
      promises[name] = async function (...args) {
        return original.apply(this, map(args));
      };
  };
  const first =
    (map) =>
    ([path, ...rest]) => [map(path, rest), ...rest];

  redirect(
    'writeFile',
    first((path, [, options]) => opened(path, flagOf(options, 'w'))),
  );
  redirect(
    'appendFile',
    first((path) => overlay.write(path, { keep: true })),
  );
  redirect(
    'truncate',
    first((path) => overlay.write(path, { keep: true })),
  );
  for (const name of ['readFile', 'stat', 'lstat', 'access'])
    redirect(
      name,
      first((path) => overlay.read(path)),
    );
  for (const name of ['rm', 'unlink'])
    redirect(
      name,
      first((path) => overlay.remove(path)),
    );
  for (const name of ['rmdir', 'chmod', 'utimes'])
    redirect(
      name,
      first((path) => overlay.refuse(name, path)),
    );
  redirect('copyFile', ([from, to, ...rest]) => [overlay.read(from), overlay.write(to), ...rest]);
  redirect('rename', ([from, to, ...rest]) => [overlay.take(from), overlay.write(to), ...rest]);
  for (const name of ['cp', 'link', 'symlink'])
    redirect(name, ([from, to, ...rest]) => [from, overlay.refuse(name, to), ...rest]);
  // fs.open(path, callback) omits the flags.
  redirect(
    'open',
    first((path, [flags]) => opened(path, typeof flags === 'function' ? 'r' : (flags ?? 'r'))),
  );
  for (const [name, flags] of [
    ['createReadStream', 'r'],
    ['createWriteStream', 'w'],
  ]) {
    const original = fs[name];
    fs[name] = function (path, options) {
      return original.call(this, opened(path, flagOf(options, flags)), options);
    };
  }
  const exists = fs.existsSync;
  fs.existsSync = (path) => exists(overlay.read(path));

  // A listing shows the files the job added and hides those it deleted.
  const list = fs.readdirSync;
  const merged = (path, options, names) => {
    const changes = overlay.listing(path);
    if (!changes) return names;
    const typed = options?.withFileTypes === true;
    if (options?.recursive)
      throw new Error(`An asset job may not list ${path} recursively after changing files in it.`);
    const nameOf = (entry) => (typed ? entry.name : String(entry));
    const kept = names.filter((entry) => !changes.gone.has(nameOf(entry)));
    const known = new Set(names.map(nameOf));
    const added = changes.added ? list(changes.added, options) : [];
    return [...kept, ...added.filter((entry) => !known.has(nameOf(entry)))];
  };
  fs.readdirSync = (path, options) => merged(path, options, list(path, options));
  const listAsync = promises.readdir;
  promises.readdir = async (path, options) => merged(path, options, await listAsync(path, options));
  const listCallback = fs.readdir;
  fs.readdir = (path, options, callback) => {
    if (typeof options === 'function') [options, callback] = [undefined, options];
    listCallback(path, options, (error, names) => {
      if (error) return callback(error);
      let result;
      try {
        result = merged(path, options, names);
      } catch (problem) {
        return callback(problem);
      }
      callback(null, result);
    });
  };
  syncBuiltinESMExports();
}
