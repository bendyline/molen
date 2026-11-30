/**
 * The diorama scenes of the open content packs, named by ref: what an override's `scene.ref` and
 * `view.dioramas.add({ ref })` play. A pack offers scenes by `provides.scenes` (each a
 * `molen/scene@3` file) and their local bounds by `provides['diorama-bounds']` (a bounds file in
 * the scene's own directory); the `molen.dioramas` pack is built that way. A scene's ref is its
 * directory's name (`ferris-wheel`), which the first pack offering it answers, or
 * `<pack id>/<name>` for one pack's.
 *
 * Reading the catalog reads each scene's manifest once, to tell a data-only scene (no scripts,
 * built without SES) from a scripted one; script files are read only when a scripted scene is
 * loaded and scripts are allowed. The packs' `diorama-placements` are never read: placing
 * scenes on the map is the host's choice.
 */

import {
  type DioramaBounds,
  type DioramaDefinition,
  dioramaHasScripts,
} from '@bendyline/molen-dioramas/client';
import type { Pack } from '@bendyline/molen-pack';
import type { JsonObject, SceneManifest } from '@bendyline/molen-schema';

/** How a scene is loaded by ref: see {@link EarthDioramaSceneCatalog.load}. */
export interface EarthDioramaSceneLoadOptions {
  signal?: AbortSignal;
  /** Load a scene that carries scripts (default true); false refuses one before reading its scripts. */
  allowScripts?: boolean;
  /** The host's settings for the instance (`DioramaDefinition.config`). */
  config?: JsonObject;
}

/** The scenes of a set of packs, by ref. */
export interface EarthDioramaSceneCatalog {
  /** Every scene by its short ref, the first pack's first; scripted and data-only. */
  readonly refs: readonly string[];
  /** The refs of the scenes without scripts: those a host that allows no scripts can play. */
  readonly dataRefs: readonly string[];
  /** Whether a ref (short or `<pack id>/<name>`) names a scene, and whether it carries scripts. */
  find(ref: string): { scripted: boolean } | undefined;
  /** A scene's definition: its manifest (scripts inlined), bounds and the given `config`. */
  load(ref: string, options?: EarthDioramaSceneLoadOptions): Promise<DioramaDefinition>;
}

interface Entry {
  name: string;
  pack: Pack;
  scene: string;
  bounds: string;
  scripted: boolean;
}

const directoryOf = (path: string): string =>
  path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';

/** A scene's ref name: its directory's name, or the file's own name for a scene at the root. */
function nameOf(path: string): string {
  const directory = directoryOf(path);
  if (directory !== '') return directory.slice(directory.lastIndexOf('/') + 1);
  return path.replace(/\.json$/, '');
}

/** `relative` resolved against a pack directory, or undefined when it climbs out of the pack. */
function resolvePackPath(directory: string, relative: string): string | undefined {
  const parts = directory === '' ? [] : directory.split('/');
  for (const part of relative.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (parts.length === 0) return undefined;
      parts.pop();
    } else parts.push(part);
  }
  return parts.join('/');
}

function bounds(value: unknown, where: string): DioramaBounds {
  const box = value as Partial<DioramaBounds> | null;
  const triple = (axis: unknown): axis is [number, number, number] =>
    Array.isArray(axis) && axis.length === 3 && axis.every((n) => Number.isFinite(n));
  if (box === null || typeof box !== 'object' || !triple(box.min) || !triple(box.max))
    throw new Error(`${where}: diorama bounds must be { min: [x, y, z], max: [x, y, z] }`);
  return { min: [...box.min], max: [...box.max] };
}

/**
 * Read the diorama scenes the packs offer. A scene whose manifest cannot be read, or that has no
 * bounds beside it, is left out and reported through `warn`.
 */
export async function readEarthDioramaScenes(
  packs: readonly Pack[],
  warn: (message: string) => void = () => {},
): Promise<EarthDioramaSceneCatalog> {
  const candidates = packs.flatMap((pack) => {
    const provided = pack.manifest.provides;
    const scenes = provided.scenes ?? [];
    if (scenes.length === 0) return [];
    const boundsByDirectory = new Map(
      (provided['diorama-bounds'] ?? []).map((path) => [directoryOf(path), path]),
    );
    return scenes.flatMap((scene) => {
      const directory = directoryOf(scene);
      const box =
        boundsByDirectory.get(directory) ??
        (pack.has(`${directory === '' ? '' : `${directory}/`}bounds.json`)
          ? `${directory === '' ? '' : `${directory}/`}bounds.json`
          : undefined);
      if (box === undefined) {
        warn(`diorama scene ${pack.manifest.id}/${scene} has no bounds beside it; left out`);
        return [];
      }
      return [{ name: nameOf(scene), pack, scene, bounds: box }];
    });
  });
  const read = await Promise.all(
    candidates.map(async (candidate): Promise<Entry | undefined> => {
      try {
        const manifest = await candidate.pack.readJson<Pick<SceneManifest, 'scripts'>>(
          candidate.scene,
        );
        return { ...candidate, scripted: dioramaHasScripts(manifest ?? {}) };
      } catch (error) {
        warn(
          `diorama scene ${candidate.pack.manifest.id}/${candidate.scene} unreadable: ${(error as Error).message}`,
        );
        return undefined;
      }
    }),
  );
  const entries = read.filter((entry): entry is Entry => entry !== undefined);
  const byName = new Map<string, Entry>();
  const byQualified = new Map<string, Entry>();
  for (const entry of entries) {
    if (!byName.has(entry.name)) byName.set(entry.name, entry);
    const qualified = `${entry.pack.manifest.id}/${entry.name}`;
    if (!byQualified.has(qualified)) byQualified.set(qualified, entry);
  }
  const lookup = (ref: string): Entry | undefined => byQualified.get(ref) ?? byName.get(ref);
  const refs = [...byName.keys()];
  return {
    refs,
    dataRefs: refs.filter((ref) => byName.get(ref)?.scripted === false),
    find(ref) {
      const entry = lookup(ref);
      return entry === undefined ? undefined : { scripted: entry.scripted };
    },
    async load(ref, options = {}) {
      const entry = lookup(ref);
      if (entry === undefined)
        throw new Error(`no diorama scene "${ref}" in the open content packs`);
      if (entry.scripted && options.allowScripts === false)
        throw new Error(
          `diorama scene "${ref}" has scripts, and this view does not run diorama scripts (allowScripts: false)`,
        );
      const read = options.signal !== undefined ? { signal: options.signal } : undefined;
      const [manifest, box] = await Promise.all([
        entry.pack.readJson<SceneManifest>(entry.scene, read),
        entry.pack.readJson(entry.bounds, read),
      ]);
      if (dioramaHasScripts(manifest) && options.allowScripts === false)
        throw new Error(
          `diorama scene "${ref}" has scripts, and this view does not run diorama scripts (allowScripts: false)`,
        );
      const directory = directoryOf(entry.scene);
      const scripts = await Promise.all(
        (manifest.scripts ?? []).map(async (script) => {
          if (script.path === undefined) return script;
          const path = resolvePackPath(directory, script.path);
          if (path === undefined || !/\.m?js$/.test(path))
            throw new Error(
              `diorama scene "${ref}" script ${script.id}: a pack scene's scripts are JavaScript files inside its pack`,
            );
          const { path: _path, ...rest } = script;
          return { ...rest, code: await entry.pack.readText(path, read) };
        }),
      );
      return {
        scene: scripts.length > 0 ? { ...manifest, scripts } : manifest,
        bounds: bounds(box, `diorama scene "${ref}"`),
        ...(options.config !== undefined ? { config: options.config } : {}),
      };
    },
  };
}
