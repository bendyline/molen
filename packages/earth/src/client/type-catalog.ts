// Entity types for an Earth view, read as they are needed. A pack built with `withTypeCatalog`
// carries a `type-catalog` (molen-kernel's `molen/type-catalog@1`): every type's id, component
// names, small components and an Earth summary (`EarthTypeSummary`: its name, kind, seats,
// liveries), and one `molen/types@1` document per type. The view lists what can be flown and
// driven, populates traffic and fills pickers from the catalog alone, and reads a type's full
// definition (an airliner's flight model, livery graphics and signals, ~300 KB) only when one is
// about to be built: `await types.ensure([id])`.
//
// Why: the stock aircraft are 16 MB of type JSON and the road vehicles 3 MB. Read whole at load,
// every view paid for every aircraft before it drew, on phones where a page has a hard memory
// limit (iOS ended a World at ~1.5 GB, Dec 2026) as much as on desktops.
//
// Packs without a catalog (older builds, a host's own types) are catalogued in memory when they
// load, so the library behaves the same either way.

import {
  buildTypeCatalog,
  createLazyTypeLibrary,
  TYPE_CATALOG_FORMAT,
  type TypeCatalogDoc,
  type TypeCatalogEntry,
  type TypeChecks,
  type TypeLibrary,
} from '@bendyline/molen-kernel/content';
import type { Pack, PackFile } from '@bendyline/molen-pack';
import type { PackSource } from '@bendyline/molen-pack/node';
import type { ComponentMap, JsonValue } from '@bendyline/molen-schema';

/** The pack role a type catalog is provided under. */
export const TYPE_CATALOG_ROLE = 'type-catalog';

/** What an Earth view (and a host's pickers) knows about a type before loading it. */
export interface EarthTypeSummary {
  /** The display name (`aircraft.spec.label` or `vehicle.spec.label`). */
  label?: string;
  /** Its kind in words ("General aviation", "Civil transport"). */
  genericLabel?: string;
  /** The flight or drive model (`helicopter`, `airplane`). */
  model?: string;
  /** A road vehicle's body style (`sedan`, `bicycle`). */
  bodyStyle?: string;
  /** Mass, kilograms, when the spec gives one. */
  mass?: number;
  /** Size, meters: nose to tail, wingtip to wingtip (an aircraft's `span`) and height. */
  length?: number;
  span?: number;
  height?: number;
  /**
   * An airplane's wing, as the flight model reads it (`aircraft.spec.airplane`): enough for a host
   * to work out a safe speed to start a flight at before the type is loaded.
   */
  wing?: { wingArea: number; liftSlope: number; stallAngle: number };
  /** A cycle, a vehicle on runners (snow), a rail vehicle. */
  cycle?: true;
  runners?: true;
  rail?: true;
  /** Seats a rider can take (`mountable.seats`). */
  seats?: number;
  /** Its paints: ids and names, and the one it wears by default. */
  liveries?: { selected?: string; variants: { id: string; label?: string }[] };
  /**
   * The places a host's role markings may take (`LiveryData.roles`), each role's in order: the
   * place's aspect (absent when its anchor is missing), how many copies it gets, and the variants
   * whose own art fills it. What `liveryRoles` answers, for a type not loaded yet.
   */
  roles?: Record<string, { aspect?: number; copies: number; avoid?: string[] }[]>;
}

function record(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

const text = (value: unknown): string | undefined =>
  typeof value === 'string' && value !== '' ? value : undefined;

/** The Earth summary of a resolved type: what lists and pickers need, nothing heavier. */
export function summarizeEarthType(components: ComponentMap): EarthTypeSummary {
  const spec =
    record(record(components.aircraft)?.spec) ?? record(record(components.vehicle)?.spec) ?? {};
  const summary: EarthTypeSummary = {};
  const label = text(spec.label);
  if (label !== undefined) summary.label = label;
  const genericLabel = text(spec.genericLabel);
  if (genericLabel !== undefined) summary.genericLabel = genericLabel;
  const model = text(spec.model);
  if (model !== undefined) summary.model = model;
  const bodyStyle = text(spec.bodyStyle);
  if (bodyStyle !== undefined) summary.bodyStyle = bodyStyle;
  if (typeof spec.mass === 'number' && Number.isFinite(spec.mass)) summary.mass = spec.mass;
  for (const name of ['length', 'span', 'height'] as const) {
    const value = spec[name];
    if (typeof value === 'number' && Number.isFinite(value)) summary[name] = value;
  }
  const airplane = record(spec.airplane);
  if (
    airplane !== undefined &&
    typeof airplane.wingArea === 'number' &&
    typeof airplane.liftSlope === 'number' &&
    typeof airplane.stallAngle === 'number'
  )
    summary.wing = {
      wingArea: airplane.wingArea,
      liftSlope: airplane.liftSlope,
      stallAngle: airplane.stallAngle,
    };
  if (spec.cycle !== undefined) summary.cycle = true;
  if (spec.runners !== undefined) summary.runners = true;
  if (spec.rail !== undefined) summary.rail = true;
  const seats = record(components.mountable)?.seats;
  if (Array.isArray(seats)) summary.seats = seats.length;
  const livery = record(components.livery);
  if (livery !== undefined && Array.isArray(livery.variants)) {
    const variants = livery.variants
      .map(record)
      .filter((variant): variant is Record<string, unknown> => text(variant?.id) !== undefined)
      .map((variant) => {
        const name = text(variant.label);
        return { id: variant.id as string, ...(name !== undefined ? { label: name } : {}) };
      });
    const selected = text(livery.selected);
    summary.liveries = { ...(selected !== undefined ? { selected } : {}), variants };
    const anchors = record(livery.anchors) ?? {};
    const roles: NonNullable<EarthTypeSummary['roles']> = {};
    for (const [role, places] of Object.entries(record(livery.roles) ?? {})) {
      if (!Array.isArray(places)) continue;
      roles[role] = places.map(record).map((place) => {
        const names = Array.isArray(place?.anchors) ? place.anchors : [];
        const size = record(anchors[String(names[0] ?? '')])?.size;
        const avoid = Array.isArray(place?.avoid)
          ? place.avoid.filter((v) => typeof v === 'string')
          : [];
        return {
          ...(Array.isArray(size) && size[1] > 0 ? { aspect: size[0] / size[1] } : {}),
          copies: names.length,
          ...(avoid.length > 0 ? { avoid: avoid as string[] } : {}),
        };
      });
    }
    if (Object.keys(roles).length > 0) summary.roles = roles;
  }
  return summary;
}

/**
 * Types whose definition is larger than this get a document of their own and are read when one is
 * about to be built; lighter types share a document per source and are ready when content loads.
 * It separates the aircraft (30 KB to 320 KB each: livery graphics, flight model, signals) from
 * road vehicles, rail cars and boats (a few KB each), whose specs draw the parked cars, yards and
 * moorings of any place a view shows.
 */
export const EARTH_HEAVY_TYPE_BYTES: number = 24 * 1024;

const CATALOG_PATH = 'types/catalog.json';

/**
 * A `buildPack` `prepare` step: a pack that provides `types` also gets a type catalog
 * (`types/catalog.json`, role `type-catalog`), one document per heavy type under `types/by-type/`
 * and one per source for the light ones under `types/grouped/` (`EARTH_HEAVY_TYPE_BYTES`). Its
 * `types` documents stay as they are, for readers that predate catalogs.
 */
export function withTypeCatalog(): (source: PackSource) => Promise<PackSource> {
  return async (source) => {
    const provides = source.config.provides;
    const typePaths = provides.types === undefined ? [] : [provides.types].flat();
    if (typePaths.length === 0) return source;
    const decoder = new TextDecoder();
    const docs = typePaths.map((path) => {
      const file = source.files.find((each) => each.path === path);
      if (file === undefined)
        throw new Error(`${source.dir}: provides.types names missing ${path}`);
      return JSON.parse(decoder.decode(file.bytes)) as unknown;
    });
    const built = buildTypeCatalog(docs, {
      checks: 'structure',
      docPath: (id, { source: index, bytes }) =>
        bytes > EARTH_HEAVY_TYPE_BYTES
          ? `types/by-type/${id}.types.json`
          : `types/grouped/${(typePaths[index] as string).split('/').pop()}`,
      summarize: (_id, components) =>
        summarizeEarthType(components) as unknown as Record<string, JsonValue>,
    });
    // The catalog lives beside the documents it names (paths are relative to the pack root).
    const encoder = new TextEncoder();
    const added: PackFile[] = [
      { path: CATALOG_PATH, bytes: encoder.encode(JSON.stringify(built.catalog)) },
      ...[...built.docs].map(([path, doc]) => ({
        path,
        bytes: encoder.encode(JSON.stringify(doc)),
      })),
    ];
    const taken = new Set(added.map((file) => file.path));
    return {
      ...source,
      files: [...source.files.filter((file) => !taken.has(file.path)), ...added],
      config: { ...source.config, provides: { ...provides, [TYPE_CATALOG_ROLE]: [CATALOG_PATH] } },
    };
  };
}

/**
 * One type library over every pack that provides types, in pack order: catalogued packs are read
 * as their types are needed, the rest are catalogued in memory from their documents. Light types
 * are ready when this resolves; heavy ones (`EARTH_HEAVY_TYPE_BYTES`) after `ensure`. A type id declared by
 * two packs is an error naming both. Undefined when no pack provides types.
 */
export async function readTypeLibrary(
  packs: readonly Pack[],
  checks: TypeChecks,
  onSkip: (message: string) => void,
): Promise<TypeLibrary | undefined> {
  const types: Record<string, TypeCatalogEntry> = {};
  const owners = new Map<string, string>();
  const readers: Array<(path: string) => Promise<unknown>> = [];
  const labels: string[] = [];
  for (const pack of packs) {
    const label = `${pack.manifest.id}@${pack.manifest.version}`;
    const catalogPath = pack.manifest.provides[TYPE_CATALOG_ROLE]?.[0];
    const typePaths = pack.manifest.provides.types ?? [];
    let catalog: TypeCatalogDoc;
    let read: (path: string) => Promise<unknown>;
    if (catalogPath !== undefined) {
      catalog = (await pack.readJson(catalogPath)) as TypeCatalogDoc;
      if (catalog?.format !== TYPE_CATALOG_FORMAT)
        throw new Error(`${label}: ${catalogPath} is not a ${TYPE_CATALOG_FORMAT}`);
      read = (path) => pack.readJson(path);
    } else if (typePaths.length > 0) {
      const docs = await Promise.all(typePaths.map((path) => pack.readJson(path)));
      const built = buildTypeCatalog(docs, {
        checks,
        onSkip,
        docPath: (id, { source: index, bytes }) =>
          bytes > EARTH_HEAVY_TYPE_BYTES ? `type:${id}` : `group:${index}`,
        summarize: (_id, components) =>
          summarizeEarthType(components) as unknown as Record<string, JsonValue>,
      });
      catalog = built.catalog;
      read = async (path) => built.docs.get(path);
    } else continue;
    const reader = readers.push(read) - 1;
    labels.push(label);
    for (const [id, entry] of Object.entries(catalog.types)) {
      const owner = owners.get(id);
      if (owner !== undefined && owner !== label)
        throw new Error(`entity type "${id}" is declared by both ${owner} and ${label}`);
      owners.set(id, label);
      types[id] = { ...entry, doc: `${reader}:${entry.doc}` };
    }
  }
  if (readers.length === 0) return undefined;
  const library = createLazyTypeLibrary(
    { format: TYPE_CATALOG_FORMAT, types },
    {
      label: labels.join(' + '),
      checks,
      onSkip,
      readDoc: (path) => {
        const split = path.indexOf(':');
        const read = readers[Number(path.slice(0, split))];
        if (read === undefined) throw new Error(`no pack for type document ${path}`);
        return read(path.slice(split + 1));
      },
    },
  );
  // Road vehicles, rail cars, boats and scenery are ready with the content: their specs draw the
  // parked cars, yards and moorings of any place, and their code reads them without waiting.
  // Heavy aircraft wait for `ensure`: the aircraft manager, ambient traffic and staging each load
  // a type before they build one.
  await library.ensure(
    Object.entries(types)
      .filter(([, entry]) => !isDeferredType(entry))
      .map(([id]) => id),
  );
  return library;
}

/** Whether a catalogued type is left unread until it is needed: a heavy aircraft. */
function isDeferredType(entry: TypeCatalogEntry): boolean {
  return (entry.bytes ?? 0) > EARTH_HEAVY_TYPE_BYTES && entry.components.includes('aircraft');
}

/**
 * A type's Earth summary from its library: the catalog's when it has one, else its components'.
 * A library without `summary` or `isLoaded` (a host's own, or one from before catalogs) is taken
 * as holding every type whole.
 */
export function earthTypeSummary(
  types: Pick<TypeLibrary, 'components'> & Partial<Pick<TypeLibrary, 'summary' | 'isLoaded'>>,
  id: string,
): EarthTypeSummary {
  const stored = types.summary?.(id);
  if (stored !== undefined) return stored as unknown as EarthTypeSummary;
  return types.isLoaded?.(id) !== false ? summarizeEarthType(types.components(id)) : {};
}

/** Whether a type has a livery variant, loaded or not. */
export function earthTypeHasLivery(types: TypeLibrary, id: string, variant: string): boolean {
  return (
    earthTypeSummary(types, id).liveries?.variants.some((each) => each.id === variant) === true
  );
}

/**
 * The roles a type's livery leaves room for when it wears `selected` (its own default without
 * one), as schema's `liveryRoles` answers for a loaded livery, from the summary.
 */
export function earthTypeLiveryRoles(
  types: TypeLibrary,
  id: string,
  selected?: string,
): { role: string; aspect: number; copies: number }[] {
  const summary = earthTypeSummary(types, id);
  const worn = selected ?? summary.liveries?.selected ?? '';
  const out: { role: string; aspect: number; copies: number }[] = [];
  for (const [role, places] of Object.entries(summary.roles ?? {})) {
    const place = places.find((each) => !(each.avoid ?? []).includes(worn));
    if (place?.aspect === undefined) continue;
    out.push({ role, aspect: place.aspect, copies: place.copies });
  }
  return out;
}
