// Type catalogs: what a host may know about every entity type without loading it. A catalog
// (`molen/type-catalog@1`) lists each type's id, the type it extends, the names of its components,
// its small components whole, how large its definition is, and a host's summary (a name, a
// description, a picture), and names the `molen/types@1` document that defines it in full: one
// document for a heavy type, or one shared by a group of light ones. A lazy library
// (`createLazyTypeLibrary`) answers ids, `idsWith`, `hasComponent`, summaries and small components
// from the catalog, and reads a type's document only when `ensure` asks for it, before the type is
// spawned.
//
// Why: the stock aircraft alone are 9 MB of type JSON (an airliner's livery graphics, flight model
// and signals are ~300 KB). Read and resolved up front, every page that showed a map paid for
// every aircraft, though a visit flies one at most. Catalogs are built where packs are built
// (`buildTypeCatalog`); an eager library (`createTypeLibrary`) keeps working where there is none,
// with the same `ensure` (it has nothing to load).

import type { ComponentMap, JsonValue, ResolvedTypes, TypesDoc } from '@bendyline/molen-schema';
import { cloneJson } from './clone';
import { hashJson } from './hash';
import { resolveTypeDocuments, type TypeLibrary, type TypeLibraryOptions } from './type-library';

/** The catalog's format id. */
export const TYPE_CATALOG_FORMAT = 'molen/type-catalog@1';

/** One type in a catalog. */
export interface TypeCatalogEntry {
  /** The `molen/types@1` document defining it, relative to the catalog. Types may share one. */
  doc: string;
  /** The type it extends, when it extends one (its document is read with it). */
  extends?: string;
  /** Its resolved components' names, inherited ones included: what `idsWith` answers. */
  components: string[];
  /** Its resolved components at most the builder's `smallBytes`, whole. */
  small?: Record<string, JsonValue>;
  /** The size of its definition as JSON, bytes: what reading it whole costs. */
  bytes?: number;
  /** The host's summary of it (`BuildTypeCatalogOptions.summarize`): a name, a picture... */
  summary?: Record<string, JsonValue>;
}

/** A `molen/type-catalog@1` document. */
export interface TypeCatalogDoc {
  format: typeof TYPE_CATALOG_FORMAT;
  /** Every type, in document order. */
  types: Record<string, TypeCatalogEntry>;
}

export interface BuildTypeCatalogOptions extends Pick<TypeLibraryOptions, 'checks' | 'onSkip'> {
  /**
   * The document each type goes in, relative to the catalog (e.g. `by-type/<id>.json`). Types of
   * one source document may share a path: light types grouped in one document cost one read
   * between them, a heavy type in its own document is read alone. `info` gives the type's source
   * document (its index in the input) and the size of its definition as JSON.
   */
  docPath: (id: string, info: { source: number; bytes: number }) => string;
  /** Components whose JSON is at most this many bytes are carried whole (default 1024). */
  smallBytes?: number;
  /** A host's summary of a resolved type, kept in the catalog; undefined keeps none. */
  summarize?: (id: string, components: ComponentMap) => Record<string, JsonValue> | undefined;
}

export interface BuiltTypeCatalog {
  catalog: TypeCatalogDoc;
  /** The type documents, by their `docPath`. */
  docs: Map<string, TypesDoc>;
}

const DEFAULT_SMALL_BYTES = 1024;

/** One resolved type, as the registry holds it. */
type ResolvedType = ResolvedTypes extends ReadonlyMap<string, infer T> ? T : never;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Split `molen/types@1` documents into the documents `docPath` names, plus a catalog of their
 * types. Each written document keeps its source's envelope (format, namespace, owner) and its
 * types' definitions as written (`extends`, script refs and all), so a reader resolves it as it
 * would the original.
 */
export function buildTypeCatalog(
  input: unknown,
  options: BuildTypeCatalogOptions,
): BuiltTypeCatalog {
  const sources = Array.isArray(input) ? input : [input];
  const resolved = resolveTypeDocuments(sources, undefined, {
    ...(options.checks !== undefined ? { checks: options.checks } : {}),
    ...(options.onSkip !== undefined ? { onSkip: options.onSkip } : {}),
  });
  const smallBytes = options.smallBytes ?? DEFAULT_SMALL_BYTES;
  const encoder = new TextEncoder();
  const size = (value: unknown): number => encoder.encode(JSON.stringify(value)).length;
  const types: Record<string, TypeCatalogEntry> = {};
  const docs = new Map<string, TypesDoc>();
  const docSource = new Map<string, number>();
  sources.forEach((source, index) => {
    if (!isObject(source) || !isObject(source.types)) return;
    const { types: defs, ...envelope } = source;
    for (const [id, def] of Object.entries(defs)) {
      const type = resolved.get(id);
      // Left out by the checks (and reported through onSkip), or declared twice: the first wins.
      if (type === undefined || types[id] !== undefined) continue;
      const bytes = size(def);
      const path = options.docPath(id, { source: index, bytes });
      const from = docSource.get(path);
      if (from !== undefined && from !== index)
        throw new Error(`docPath gives "${path}" to types of two source documents`);
      docSource.set(path, index);
      const doc =
        docs.get(path) ?? ({ ...envelope, types: {} } as unknown as TypesDoc & { types: object });
      (doc.types as Record<string, unknown>)[id] = def;
      docs.set(path, doc);
      const small: Record<string, JsonValue> = {};
      for (const [name, data] of Object.entries(type.components)) {
        if (size(data) <= smallBytes) small[name] = cloneJson(data as JsonValue);
      }
      const summary = options.summarize?.(id, type.components);
      const base = isObject(def) && typeof def.extends === 'string' ? def.extends : undefined;
      types[id] = {
        doc: path,
        ...(base !== undefined ? { extends: base } : {}),
        components: Object.keys(type.components),
        ...(Object.keys(small).length > 0 ? { small } : {}),
        bytes,
        ...(summary !== undefined ? { summary } : {}),
      };
    }
  });
  return { catalog: { format: TYPE_CATALOG_FORMAT, types }, docs };
}

export interface LazyTypeLibraryOptions extends TypeLibraryOptions {
  /** Read a type document by its catalog `doc` path. */
  readDoc: (path: string) => Promise<unknown>;
}

/** Checks a catalog's shape; throws with what is wrong. */
function checkCatalog(doc: unknown): TypeCatalogDoc {
  if (!isObject(doc) || doc.format !== TYPE_CATALOG_FORMAT)
    throw new Error(`a type catalog must be a ${TYPE_CATALOG_FORMAT} document`);
  if (!isObject(doc.types)) throw new Error('a type catalog must map type ids to entries');
  for (const [id, entry] of Object.entries(doc.types)) {
    if (!isObject(entry) || typeof entry.doc !== 'string' || !Array.isArray(entry.components))
      throw new Error(`type catalog entry "${id}" needs a doc path and component names`);
    if (entry.extends !== undefined && typeof entry.extends !== 'string')
      throw new Error(`type catalog entry "${id}" has an invalid extends`);
  }
  return doc as unknown as TypeCatalogDoc;
}

/**
 * A type library over a catalog: ids, `has`, `idsWith`, `hasComponent`, summaries and small
 * components need nothing more, and `ensure` reads, checks and resolves a type's document (with
 * the documents of the types it extends) into `types`, after which `components`, `component` and
 * spawning it work. Every type in a document read becomes ready with it. A type's full components
 * read before `ensure` throws, naming the type, rather than handing out a partial type.
 */
export function createLazyTypeLibrary(
  catalog: unknown,
  options: LazyTypeLibraryOptions,
): TypeLibrary {
  const { types: entries } = checkCatalog(catalog);
  const label = options.label ?? 'the type library';
  const ids = Object.keys(entries);
  const names = new Map(ids.map((id) => [id, new Set(entries[id]?.components)]));
  const byDoc = new Map<string, string[]>();
  for (const id of ids) {
    const path = (entries[id] as TypeCatalogEntry).doc;
    byDoc.set(path, [...(byDoc.get(path) ?? []), id]);
  }
  const types = new Map<string, ResolvedType>();
  // Documents being read or resolved, by path: a document is read once.
  const pending = new Map<string, Promise<void>>();
  const done = new Set<string>();
  let hash: string | undefined;

  const entry = (id: string): TypeCatalogEntry => {
    const found = entries[id];
    if (found === undefined) throw new Error(`unknown entity type "${id}" in ${label}`);
    return found;
  };
  /**
   * The documents a set of types needs resolved together: their own, and those of every type any
   * type in those documents extends (a document resolves whole).
   */
  const closure = (wanted: readonly string[]): string[] => {
    const paths = new Set<string>();
    const queue = wanted.map((id) => entry(id).doc);
    for (let path = queue.pop(); path !== undefined; path = queue.pop()) {
      if (paths.has(path)) continue;
      paths.add(path);
      for (const id of byDoc.get(path) ?? []) {
        const base = entry(id).extends;
        if (base !== undefined) queue.push(entry(base).doc);
      }
    }
    return [...paths];
  };
  const load = async (paths: readonly string[]): Promise<void> => {
    const read = await Promise.all(paths.map((path) => options.readDoc(path)));
    const resolved = resolveTypeDocuments(read, options.scripts, {
      ...(options.checks !== undefined ? { checks: options.checks } : {}),
      ...(options.onSkip !== undefined ? { onSkip: options.onSkip } : {}),
    });
    for (const path of paths) {
      for (const id of byDoc.get(path) ?? []) {
        const type = resolved.get(id);
        // Left out by the checks (reported through onSkip): it stays unloaded, and says so.
        if (type !== undefined && !types.has(id)) types.set(id, type);
      }
      done.add(path);
    }
  };
  const loaded = (id: string): ComponentMap => {
    const type = types.get(id);
    if (type !== undefined) return type.components;
    entry(id);
    throw new Error(`entity type "${id}" is not loaded in ${label}: await ensure(["${id}"]) first`);
  };

  return {
    get hash() {
      hash ??= hashJson(catalog as JsonValue);
      return hash;
    },
    types,
    ids: () => [...ids],
    has: (id) => entries[id] !== undefined,
    components: (id) => cloneJson(loaded(id) as unknown as JsonValue) as unknown as ComponentMap,
    component: <T>(id: string, name: string): T => {
      const found = entry(id);
      if (names.get(id)?.has(name) !== true)
        throw new Error(`entity type "${id}" has no "${name}" component`);
      const small = found.small?.[name];
      if (small !== undefined && !types.has(id)) return cloneJson(small) as unknown as T;
      return cloneJson(loaded(id)[name] as JsonValue) as unknown as T;
    },
    idsWith: (name) => ids.filter((id) => names.get(id)?.has(name) === true),
    hasComponent: (id, name) => names.get(id)?.has(name) === true,
    isLoaded: (id) => types.has(id),
    summary: (id) => entries[id]?.summary,
    ensure: async (wanted) => {
      const missing = [...new Set(wanted)].filter((id) => !types.has(id));
      if (missing.length === 0) return;
      const paths = closure(missing).filter((path) => !done.has(path));
      const waits: Promise<void>[] = [];
      const fresh = paths.filter((path) => {
        const running = pending.get(path);
        if (running !== undefined) waits.push(running);
        return running === undefined;
      });
      if (fresh.length > 0) {
        // A failed read is forgotten, so the next ensure tries again.
        const loading = load(fresh).finally(() => {
          for (const path of fresh) pending.delete(path);
        });
        for (const path of fresh) pending.set(path, loading);
        waits.push(loading);
      }
      await Promise.all(waits);
      for (const id of missing)
        if (!types.has(id))
          throw new Error(`entity type "${id}" could not be resolved in ${label}`);
    },
  };
}
