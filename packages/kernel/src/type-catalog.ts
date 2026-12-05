// Type catalogs: what a host may know about every entity type without loading it. A catalog
// (`molen/type-catalog@1`) lists each type's id, the type it extends, the names of its components,
// its small components whole, and a host's summary (a name, a description, a picture), and names
// the document that defines it in full: one `molen/types@1` document per type. A lazy library
// (`createLazyTypeLibrary`) answers ids, `idsWith` and small components from the catalog, and reads
// a type's full definition only when `ensure` asks for it, before the type is spawned.
//
// Why: the stock aircraft alone are 16 MB of type JSON (an airliner's livery graphics, flight model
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
  /** The `molen/types@1` document defining it, relative to the catalog. */
  doc: string;
  /** The type it extends, when it extends one (its document is read with it). */
  extends?: string;
  /** Its resolved components' names, inherited ones included: what `idsWith` answers. */
  components: string[];
  /** Its resolved components at most the builder's `smallBytes`, whole. */
  small?: Record<string, JsonValue>;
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
  /** Where each type's own document goes, relative to the catalog (e.g. `by-type/<id>.json`). */
  docPath: (id: string) => string;
  /** Components whose JSON is at most this many bytes are carried whole (default 1024). */
  smallBytes?: number;
  /** A host's summary of a resolved type, kept in the catalog; undefined keeps none. */
  summarize?: (id: string, components: ComponentMap) => Record<string, JsonValue> | undefined;
}

export interface BuiltTypeCatalog {
  catalog: TypeCatalogDoc;
  /** Each type's own document, by its `docPath`. */
  docs: Map<string, TypesDoc>;
}

const DEFAULT_SMALL_BYTES = 1024;

/** One resolved type, as the registry holds it. */
type ResolvedType = ResolvedTypes extends ReadonlyMap<string, infer T> ? T : never;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Split `molen/types@1` documents into one document per type plus a catalog of them. Each type's
 * document keeps its source's envelope (format, namespace, owner) and its own definition as
 * written (`extends`, script refs and all), so a reader resolves it as it would the original.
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
  const types: Record<string, TypeCatalogEntry> = {};
  const docs = new Map<string, TypesDoc>();
  for (const source of sources) {
    if (!isObject(source) || !isObject(source.types)) continue;
    const { types: defs, ...envelope } = source;
    for (const [id, def] of Object.entries(defs)) {
      const type = resolved.get(id);
      // Left out by the checks (and reported through onSkip), or declared twice: the first wins.
      if (type === undefined || types[id] !== undefined) continue;
      const path = options.docPath(id);
      if (docs.has(path)) throw new Error(`docPath gives "${path}" to more than one type`);
      docs.set(path, { ...envelope, types: { [id]: def } } as unknown as TypesDoc);
      const small: Record<string, JsonValue> = {};
      for (const [name, data] of Object.entries(type.components)) {
        if (encoder.encode(JSON.stringify(data)).length <= smallBytes)
          small[name] = cloneJson(data as JsonValue);
      }
      const summary = options.summarize?.(id, type.components);
      const base = isObject(def) && typeof def.extends === 'string' ? def.extends : undefined;
      types[id] = {
        doc: path,
        ...(base !== undefined ? { extends: base } : {}),
        components: Object.keys(type.components),
        ...(Object.keys(small).length > 0 ? { small } : {}),
        ...(summary !== undefined ? { summary } : {}),
      };
    }
  }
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
 * A type library over a catalog: ids, `has`, `idsWith`, summaries and small components need
 * nothing more, and `ensure` reads, checks and resolves a type's document (and its bases') into
 * `types`, after which `components`, `component` and spawning it work. A type's full components
 * read before `ensure` throws, naming the type, rather than handing out a partial type.
 */
export function createLazyTypeLibrary(
  catalog: unknown,
  options: LazyTypeLibraryOptions,
): TypeLibrary {
  const { types: entries } = checkCatalog(catalog);
  const label = options.label ?? 'the type library';
  const ids = Object.keys(entries);
  const types = new Map<string, ResolvedType>();
  // Documents read so far, by path: kept for the types they define, which later types may extend.
  const docs = new Map<string, Promise<unknown>>();
  const pending = new Map<string, Promise<void>>();
  let hash: string | undefined;

  const entry = (id: string) => {
    const found = entries[id];
    if (found === undefined) throw new Error(`unknown entity type "${id}" in ${label}`);
    return found;
  };
  /** The type and every type it extends, base first. */
  const chain = (id: string): string[] => {
    const out: string[] = [];
    for (let cur: string | undefined = id; cur !== undefined; cur = entry(cur).extends) {
      if (out.includes(cur)) throw new Error(`entity type "${id}" extends itself through "${cur}"`);
      out.unshift(cur);
    }
    return out;
  };
  const readDoc = (path: string): Promise<unknown> => {
    let read = docs.get(path);
    if (read === undefined) {
      read = options.readDoc(path);
      docs.set(path, read);
      // A failed read is forgotten, so the next ensure tries again.
      read.catch(() => {
        if (docs.get(path) === read) docs.delete(path);
      });
    }
    return read;
  };
  const load = async (id: string): Promise<void> => {
    const needed = chain(id);
    const read = await Promise.all(needed.map((each) => readDoc(entry(each).doc)));
    const resolved = resolveTypeDocuments(read, options.scripts, {
      ...(options.checks !== undefined ? { checks: options.checks } : {}),
      ...(options.onSkip !== undefined ? { onSkip: options.onSkip } : {}),
    });
    for (const each of needed) {
      const type = resolved.get(each);
      if (type === undefined)
        throw new Error(`entity type "${each}" could not be resolved in ${label}`);
      if (!types.has(each)) types.set(each, type);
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
      if (!found.components.includes(name))
        throw new Error(`entity type "${id}" has no "${name}" component`);
      const small = found.small?.[name];
      if (small !== undefined && !types.has(id)) return cloneJson(small) as unknown as T;
      return cloneJson(loaded(id)[name] as JsonValue) as unknown as T;
    },
    idsWith: (name) => ids.filter((id) => entries[id]?.components.includes(name) === true),
    isLoaded: (id) => types.has(id),
    summary: (id) => entries[id]?.summary,
    ensure: async (wanted) => {
      await Promise.all(
        [...new Set(wanted)].map((id) => {
          if (types.has(id)) return undefined;
          let loading = pending.get(id);
          if (loading === undefined) {
            loading = load(id).finally(() => pending.delete(id));
            pending.set(id, loading);
          }
          return loading;
        }),
      );
    },
  };
}
