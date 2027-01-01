// Node-only pack helpers: open packs from files and source directories, build them, extract them.

import { copyFile, mkdir, open, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  PACK_MANIFEST_ENTRY,
  type PackIndex,
  type PackIndexEntry,
  type PackManifest,
  type PackSourceConfig,
  validate,
} from '@bendyline/molen-schema';
import { createPack, type PackFile, type PackOptions, sha256 } from './build';
import {
  isDirectoryPackUrl,
  type OpenPackOptions,
  openDirectoryPack,
  openPack,
  type Pack,
  packFromFiles,
} from './pack';
import type { RangeReader } from './source';

/** Build settings file in a pack's source directory. */
export const PACK_SOURCE_FILE = 'molen-pack.source.json';
/** Index written next to built packs. */
export const PACK_INDEX_FILE = 'index.json';

/** Open a built pack file. Reads go to the file on demand; close() releases it. */
export async function openFilePack(path: string, options: OpenPackOptions = {}): Promise<Pack> {
  const handle = await open(path, 'r');
  try {
    const { size } = await handle.stat();
    const reader: RangeReader = {
      size,
      read: async (offset, length) => {
        const buffer = new Uint8Array(length);
        const { bytesRead } = await handle.read(buffer, 0, length, offset);
        if (bytesRead !== length) throw new Error(`${path}: short read at ${offset}`);
        return buffer;
      },
    };
    const pack = await openPack(reader, { label: path, ...options });
    const close = pack.close.bind(pack);
    pack.close = () => {
      close();
      void handle.close();
    };
    return pack;
  } catch (error) {
    await handle.close();
    throw error;
  }
}

function globToRegExp(glob: string): RegExp {
  let pattern = '';
  for (let i = 0; i < glob.length; i++) {
    const char = glob[i] as string;
    if (char === '*' && glob[i + 1] === '*') {
      const slash = glob[i + 2] === '/';
      pattern += slash ? '(?:.*/)?' : '.*';
      i += slash ? 2 : 1;
    } else if (char === '*') pattern += '[^/]*';
    else if (char === '?') pattern += '[^/]';
    else pattern += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${pattern}$`);
}

/** Add every file under `dir` (a path in `root`) to `out`, except in directories `skip` names. */
async function walk(
  root: string,
  dir: string,
  skip: (dir: string) => boolean,
  out: string[],
): Promise<void> {
  const inside: string[] = [];
  for (const item of await readdir(join(root, dir), { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'node_modules') continue;
    const path = dir === '' ? item.name : `${dir}/${item.name}`;
    if (item.isDirectory()) {
      if (!skip(path)) inside.push(path);
    } else if (item.isFile()) out.push(path);
  }
  await Promise.all(inside.map((path) => walk(root, path, skip, out)));
}

export interface PackSource {
  dir: string;
  config: PackSourceConfig;
  files: PackFile[];
}

/** List validated source settings and included paths without loading file contents. */
export async function listPackSource(dir: string): Promise<{
  dir: string;
  config: PackSourceConfig;
  paths: string[];
}> {
  const root = resolve(dir);
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(join(root, PACK_SOURCE_FILE), 'utf8'));
  } catch (error) {
    throw new Error(`${root} has no readable ${PACK_SOURCE_FILE}`, { cause: error });
  }
  const parsed = validate('pack-source', raw);
  if (!parsed.ok) throw new Error(`${join(root, PACK_SOURCE_FILE)}:\n${parsed.formatted}`);
  const config = parsed.value;
  const include = config.include.map(globToRegExp);
  const exclude = config.exclude.map(globToRegExp);
  // `source/**` leaves out all there is under `source`, so that directory is not read at all: the
  // sources of a pack's models can be many times the files the pack holds.
  const skipped = config.exclude
    .filter((glob) => glob.endsWith('/**'))
    .map((glob) => globToRegExp(glob.slice(0, -'/**'.length)));
  const paths: string[] = [];
  await walk(root, '', (dir) => skipped.some((glob) => glob.test(dir)), paths);
  const selected = paths
    .filter((path) => path !== PACK_SOURCE_FILE)
    .filter((path) => include.some((glob) => glob.test(path)))
    .filter((path) => !exclude.some((glob) => glob.test(path)))
    .sort();
  return { dir: root, config, paths: selected };
}

/**
 * Files read at once. A process may hold only so many open (8,192 on Windows, often 1,024 on Linux
 * and 256 on macOS), and a pack can have more files than that.
 */
const READS_AT_ONCE = 64;

/** Read `paths` under `dir`, in order, a bounded number at a time. */
async function readFiles(dir: string, paths: readonly string[]): Promise<PackFile[]> {
  const files = new Array<PackFile>(paths.length);
  let next = 0;
  const reader = async (): Promise<void> => {
    while (next < paths.length) {
      const index = next++;
      const path = paths[index] as string;
      try {
        files[index] = {
          path,
          bytes: new Uint8Array(await readFile(join(dir, ...path.split('/')))),
        };
      } catch (error) {
        // The read as a whole has failed: the other readers stop at the file they are on.
        next = paths.length;
        throw error;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(READS_AT_ONCE, paths.length) }, reader));
  return files;
}

/** Read a pack's source directory: its settings file and every file it includes. */
export async function readPackSource(dir: string): Promise<PackSource> {
  const source = await listPackSource(dir);
  const files = await readFiles(source.dir, source.paths);
  return { dir: source.dir, config: source.config, files };
}

function optionsOf(config: PackSourceConfig): PackOptions {
  return {
    id: config.id,
    version: config.version,
    ...(config.title !== undefined ? { title: config.title } : {}),
    ...(config.license !== undefined ? { license: config.license } : {}),
    ...(config.notice !== undefined ? { notice: config.notice } : {}),
    ids: config.ids,
    provides: config.provides,
    solid: config.solid,
    independent: config.independent,
  };
}

/**
 * Open an unbuilt pack source directory as a pack. It has the manifest the built pack would
 * have (same entries, ids and contentHash), without zipping anything.
 */
export async function openDirPack(
  dir: string,
  options: Pick<OpenPackOptions, 'expect'> = {},
): Promise<Pack> {
  const source = await readPackSource(dir);
  const pack = await packFromFiles(source.files, optionsOf(source.config), source.dir);
  const expected = options.expect?.contentHash;
  if (expected !== undefined && pack.manifest.contentHash !== expected) {
    throw new Error(
      `${source.dir}: pack "${pack.manifest.id}" has contentHash ${pack.manifest.contentHash}, expected ${expected}`,
    );
  }
  return pack;
}

/** Open a pack from a URL, a built pack file, or a pack source directory. */
export async function openPackAt(source: string, options: OpenPackOptions = {}): Promise<Pack> {
  if (/^https?:\/\//.test(source)) return openPack(source, options);
  if (source.endsWith(PACK_MANIFEST_ENTRY)) {
    const base = pathToFileURL(resolve(source));
    return openDirectoryPack(base, {
      ...options,
      fetch: async (input) => {
        const url = new URL(String(input));
        if (url.protocol !== 'file:' || !url.href.startsWith(new URL('.', base).href))
          throw new Error('Pack file outside its directory');
        return new Response(await readFile(fileURLToPath(url)));
      },
    });
  }
  const info = await stat(source);
  return info.isDirectory() ? openDirPack(source, options) : openFilePack(source, options);
}

export interface BuiltPackFile {
  manifest: PackManifest;
  /** File name, `<id>-<first 12 hex of the file's sha256>.zip`. */
  file: string;
  /** Absolute path of the written file. */
  path: string;
  size: number;
  /** sha256 of the file's bytes. */
  fileSha256: string;
  /** Path of the updated index.json. */
  indexPath: string;
}

async function readIndex(path: string): Promise<PackIndex> {
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return { format: 'molen/pack-index@1', packs: {} };
  }
  const parsed = validate('pack-index', raw);
  if (!parsed.ok) throw new Error(`${path} is not a pack index:\n${parsed.formatted}`);
  return parsed.value;
}

/**
 * List a pack file in `outDir/index.json` (a molen/pack-index@1 document), replacing the entry for
 * the same pack id and deleting that entry's previous file when nothing else lists it. Returns the
 * index path. A browser opens packs from that index (`openPacksFromIndex` in molen-earth).
 */
export async function recordInPackIndex(
  outDir: string,
  id: string,
  entry: PackIndexEntry,
): Promise<string> {
  const indexPath = join(outDir, PACK_INDEX_FILE);
  const index = await readIndex(indexPath);
  const previous = index.packs[id]?.file;
  index.packs[id] = entry;
  const sorted: PackIndex = {
    format: 'molen/pack-index@1',
    packs: Object.fromEntries(Object.entries(index.packs).sort(([a], [b]) => (a < b ? -1 : 1))),
  };
  await writeFile(indexPath, `${JSON.stringify(sorted, null, 2)}\n`);
  const stillListed = Object.values(sorted.packs).some((e) => e.file === previous);
  if (previous !== undefined && previous !== entry.file && !stillListed) {
    await rm(join(outDir, previous), { force: true });
  }
  return indexPath;
}

/**
 * Build a pack source directory into `outDir`. The file name carries a hash of its bytes, so a
 * host can cache it forever; `index.json` in `outDir` maps the pack id to its current file, and
 * the previous build of the same pack is removed.
 */
export async function buildPack(
  dir: string,
  options: {
    outDir: string;
    solid?: boolean;
    compression?: PackOptions['compression'];
    /**
     * Change the source before it is packed: add generated files and the roles that provide
     * them (molen-earth's `withTypeCatalog` adds a type catalog and one document per type). It
     * gets the source as read and returns the source to pack.
     */
    prepare?: (source: PackSource) => PackSource | Promise<PackSource>;
  },
): Promise<BuiltPackFile> {
  const read = await readPackSource(dir);
  const source = options.prepare !== undefined ? await options.prepare(read) : read;
  const built = await createPack(source.files, {
    ...optionsOf(source.config),
    ...(options.solid !== undefined ? { solid: options.solid } : {}),
    ...(options.compression !== undefined ? { compression: options.compression } : {}),
  });
  const fileSha256 = await sha256(built.bytes);
  const id = built.manifest.id;
  const file = `${id}-${fileSha256.slice('sha256:'.length, 'sha256:'.length + 12)}.zip`;
  const outDir = resolve(options.outDir);
  await mkdir(outDir, { recursive: true });
  const path = join(outDir, file);
  await writeFile(path, built.bytes);
  const indexPath = await recordInPackIndex(outDir, id, {
    version: built.manifest.version,
    file,
    contentHash: built.manifest.contentHash,
    size: built.bytes.length,
  });
  return {
    manifest: built.manifest,
    file,
    path,
    size: built.bytes.length,
    fileSha256,
    indexPath,
  };
}

/**
 * Write every file of a pack into `outDir`, with a `molen-pack.source.json` that builds it back
 * to the same content.
 */
export async function extractPack(pack: Pack, outDir: string): Promise<string[]> {
  const root = resolve(outDir);
  const written: string[] = [];
  for (const path of pack.paths()) {
    const target = join(root, ...path.split('/'));
    if (!target.startsWith(root + sep))
      throw new Error(`refusing to write outside ${root}: ${path}`);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, new Uint8Array(await pack.readBytes(path)));
    written.push(path);
  }
  const { manifest } = pack;
  const config: PackSourceConfig = {
    format: 'molen/pack-source@1',
    id: manifest.id,
    version: manifest.version,
    ...(manifest.title !== undefined ? { title: manifest.title } : {}),
    ...(manifest.license !== undefined ? { license: manifest.license } : {}),
    ...(manifest.notice !== undefined ? { notice: manifest.notice } : {}),
    include: ['**'],
    exclude: [],
    ids: manifest.ids,
    provides: manifest.provides,
    solid: Object.keys(manifest.blocks).length > 0,
    independent: Object.entries(manifest.entries)
      .filter(([, entry]) => entry.block === undefined)
      .map(([path]) => path),
  };
  await writeFile(join(root, PACK_SOURCE_FILE), `${JSON.stringify(config, null, 2)}\n`);
  return written;
}

/**
 * Write `pack` unzipped, for static hosting: every file at its own path under `outDir`, then a
 * `molen-pack.json` that lists them loose (no solid blocks) with the same contentHash. Serve the
 * directory and `openPack('<url>/molen-pack.json')` reads it back. The manifest is written last,
 * so a directory without one is an interrupted write.
 */
export async function writeDirectoryPack(
  pack: Pack,
  outDir: string,
): Promise<{ manifest: PackManifest; manifestBytes: number }> {
  const root = resolve(outDir);
  for (const path of pack.paths()) {
    const target = join(root, ...path.split('/'));
    if (!target.startsWith(root + sep))
      throw new Error(`refusing to write outside ${root}: ${path}`);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, new Uint8Array(await pack.readBytes(path)));
  }
  const entries = Object.fromEntries(
    Object.entries(pack.manifest.entries).map(
      ([path, { block: _block, offset: _offset, ...entry }]) => [path, entry],
    ),
  );
  const manifest: PackManifest = { ...pack.manifest, blocks: {}, entries };
  const parsed = validate('pack', manifest);
  if (!parsed.ok)
    throw new Error(`${pack.label}: unzipped manifest is invalid\n${parsed.formatted}`);
  const text = `${JSON.stringify(manifest)}\n`;
  await mkdir(root, { recursive: true });
  await writeFile(join(root, PACK_MANIFEST_ENTRY), text);
  return { manifest, manifestBytes: new TextEncoder().encode(text).length };
}

/**
 * The largest zip `hostPacks` publishes as is (4 MiB): readers fetch an archive this small whole
 * (`openPack`'s `wholeThreshold`, `cachingRangeReader`'s `wholeBelow`), so it costs one request
 * however many files it holds.
 */
export const HOSTED_ZIP_BELOW: number = 4 * 1024 * 1024;

export interface HostPacksOptions {
  /** Where to publish: `<pack id>/<version>/…` per pack, then `index.json`. */
  outDir: string;
  /** Which pack ids to publish (default: every pack in the index). */
  include?(id: string): boolean;
  /**
   * Publish a pack as its zip when the zip is at most this many bytes (default
   * `HOSTED_ZIP_BELOW`); larger packs are published unzipped. 0 unzips every pack.
   */
  zipBelow?: number;
  /**
   * Also publish a pack larger than `zipBelow` as its zip when at least this share (0–1) of its
   * files sit in solid blocks, small text documents packed together. A reader fetches a zip that
   * large by range, a block at a time, so a pack of thousands of small documents (a style pack)
   * costs a few requests, where unzipped every document read is its own request. Packs of large
   * files (models, sounds) still unzip, so readers fetch only the files they use. Off by default.
   *
   * Range reads after a zip's first carry `If-Range`: a host serving other origins must allow that
   * header in its CORS policy, or those reads fail there.
   */
  zipSolidShare?: number;
  log?(line: string): void;
}

export interface HostedPacks {
  /** Path of the written `index.json`. */
  indexPath: string;
  index: PackIndex;
  /** Pack ids written by this call. */
  written: string[];
  /** Pack ids whose version directory was already complete. */
  reused: string[];
  /** Pack ids published as their zip rather than unzipped. */
  zipped: string[];
}

/** The share of a built zip's files that sit in solid blocks (0 for an empty pack). */
async function solidShare(file: string, contentHash: string): Promise<number> {
  const pack = await openFilePack(file, { expect: { contentHash } });
  try {
    const entries = Object.values(pack.manifest.entries);
    if (entries.length === 0) return 0;
    return entries.filter((entry) => entry.block !== undefined).length / entries.length;
  } finally {
    pack.close();
  }
}

/** A pack version's directory: the first 12 hex digits of its contentHash. */
export function hostedVersionDir(contentHash: string): string {
  return contentHash.replace('sha256:', '').slice(0, 12);
}

/**
 * Publish the packs a pack index lists (a `molen/pack-index@1` file beside its built zips) for a
 * CDN. Each pack version goes to `<id>/<12 hex of its contentHash>/` once and never changes, so a
 * host can serve those files as immutable. A pack whose zip is at most `zipBelow` bytes is
 * published as that zip, which readers fetch whole in one request; a larger one is published
 * unzipped, every file at its own path, so readers fetch only the files they use. `index.json`,
 * written last and the only document that changes between releases, names each version's zip or
 * `molen-pack.json`. Complete versions from an earlier run are kept; older versions are left in
 * place for clients still holding an older index.
 */
export async function hostPacks(
  sourceIndexPath: string,
  options: HostPacksOptions,
): Promise<HostedPacks> {
  const source = resolve(sourceIndexPath);
  const outDir = resolve(options.outDir);
  const log = options.log ?? (() => undefined);
  const raw = await readFile(source, 'utf8').catch((error: unknown) => {
    throw new Error(`${source}: cannot read the pack index`, { cause: error });
  });
  const parsed = validate('pack-index', JSON.parse(raw));
  if (!parsed.ok) throw new Error(`${source} is not a pack index:\n${parsed.formatted}`);
  const zipBelow = options.zipBelow ?? HOSTED_ZIP_BELOW;
  const packs: Record<string, PackIndexEntry> = {};
  const written: string[] = [];
  const reused: string[] = [];
  const zipped: string[] = [];
  const ids = Object.keys(parsed.value.packs).sort();
  for (const id of ids) {
    if (options.include !== undefined && !options.include(id)) continue;
    const entry = parsed.value.packs[id] as PackIndexEntry;
    const version = hostedVersionDir(entry.contentHash);
    const dir = join(outDir, id, version);
    const sourceFile = join(dirname(source), ...entry.file.split('/'));
    if (
      !isDirectoryPackUrl(entry.file) &&
      ((await stat(sourceFile)).size <= zipBelow ||
        (options.zipSolidShare !== undefined &&
          (await solidShare(sourceFile, entry.contentHash)) >= options.zipSolidShare))
    ) {
      // The zip itself, under its own name (a hash of its bytes), beside any earlier unzipped copy.
      const name = basename(sourceFile);
      const target = join(dir, name);
      let complete = false;
      try {
        (await openFilePack(target, { expect: { contentHash: entry.contentHash } })).close();
        complete = true;
      } catch {}
      if (complete) reused.push(id);
      else {
        (await openFilePack(sourceFile, { expect: { contentHash: entry.contentHash } })).close();
        await mkdir(dir, { recursive: true });
        await copyFile(sourceFile, target);
        written.push(id);
        log(`${id}@${entry.version} → ${id}/${version}/${name}`);
      }
      zipped.push(id);
      packs[id] = {
        version: entry.version,
        file: `${id}/${version}/${name}`,
        contentHash: entry.contentHash,
        size: (await stat(target)).size,
      };
      continue;
    }
    const manifestPath = join(dir, PACK_MANIFEST_ENTRY);
    let manifestBytes: number | undefined;
    try {
      const existing = JSON.parse(await readFile(manifestPath, 'utf8')) as PackManifest;
      if (existing.contentHash === entry.contentHash) {
        manifestBytes = (await stat(manifestPath)).size;
        reused.push(id);
      }
    } catch {}
    if (manifestBytes === undefined) {
      // Missing or interrupted: write the version directory from scratch.
      await rm(dir, { recursive: true, force: true });
      const pack = await openPackAt(sourceFile, {
        expect: { contentHash: entry.contentHash },
      });
      try {
        manifestBytes = (await writeDirectoryPack(pack, dir)).manifestBytes;
      } finally {
        pack.close();
      }
      written.push(id);
      log(`${id}@${entry.version} → ${id}/${version}/`);
    }
    packs[id] = {
      version: entry.version,
      file: `${id}/${version}/${PACK_MANIFEST_ENTRY}`,
      contentHash: entry.contentHash,
      size: manifestBytes,
    };
  }
  const index: PackIndex = { format: 'molen/pack-index@1', packs };
  const checked = validate('pack-index', index);
  if (!checked.ok) throw new Error(`hosted pack index is invalid:\n${checked.formatted}`);
  await mkdir(outDir, { recursive: true });
  const indexPath = join(outDir, PACK_INDEX_FILE);
  await writeFile(indexPath, `${JSON.stringify(index, null, 2)}\n`);
  return { indexPath, index, written, reused, zipped };
}
