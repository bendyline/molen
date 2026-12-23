/**
 * Semantic tiles as they cross between threads. A decoded town tile is up to 100k small point
 * arrays, and structured cloning them one by one held the main thread 30-80 ms each way: once
 * as a decoder worker's reply, and again for every worker the tile went on to (surfaces, land
 * cover, worldgen). A packet carries the points in one Float64Array and the rest as text
 * (packed-records.ts). It is also how a tile is kept while it shows (`keepTerrainSemanticTile`).
 *
 * A tile made from another on the way to the screen (its roads graded, its streets fitted) is
 * told so (`deriveTerrainSemanticTilePacket`), and its packet is worked out if it is ever wanted:
 * the first tile's, with what the last one replaced. Three or four edits follow one another on a
 * bridged town tile, each replacing most roads of the one before, and nothing reads those between.
 */
import { finishSteps, type PackedRecord, packRecordSteps, unpackRecord } from './packed-records';
import type { TerrainPyramidTileAddress } from './pyramid-types';
import { overzoomTerrainSemanticTile } from './semantic-overzoom';
import {
  markTerrainSemanticTileChecked,
  setTerrainSemanticTileContentHash,
  type TerrainBuildingFeature,
  type TerrainBuiltUpCoverage,
  type TerrainCanopyCoverage,
  type TerrainGroundTone,
  type TerrainLandcoverFeature,
  type TerrainPoiFeature,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
  terrainSemanticTileChecked,
  terrainSemanticTileContentHash,
} from './semantic-types';

/** A tile packed by packTerrainSemanticTile: the skeleton as UTF-8 text (or, failing that, as an
 * object) and every line's points in `points` (packed-records.ts). */
export interface TerrainSemanticTilePacket {
  json?: Uint8Array;
  tile?: unknown;
  points: Float64Array;
  /** A tile composed with another's land cover (see composeTerrainSemanticTile). */
  landcover?: TerrainSemanticTilePacket;
  /** ...and its POIs too, where the tile has none. */
  landcoverPois?: boolean;
  /** Collections a derived tile replaced, applied in order (see deriveTerrainSemanticTilePacket). */
  edits?: readonly TerrainSemanticTileEdit[];
  /**
   * The packed tile is an ancestor's, re-expressed for a descendant on unpacking (see
   * overzoomTerrainSemanticTile), before any land cover or edits.
   */
  overzoom?: {
    from: TerrainPyramidTileAddress;
    to: TerrainPyramidTileAddress;
    buffer?: number;
  };
  /** Built-up evidence attached after the tile was packed (see deriveBuiltUpTerrainSemanticTilePacket). */
  builtUp?: TerrainBuiltUpCoverage;
  /** Canopy evidence attached after the tile was packed, the same way (canopy-grid.ts). */
  canopy?: TerrainCanopyCoverage;
  /** Ground tone evidence attached after the tile was packed, the same way (ground-tone-grid.ts). */
  groundTone?: TerrainGroundTone;
}

/**
 * A derived tile's replacement for a collection: each entry the feature at that index of the
 * collection as it stood, or a new feature.
 */
export interface TerrainSemanticTileEdit {
  /**
   * The collections below, packed as a tile is when there are new features among them: the other
   * fields are then absent. A bridged town tile's graded roads are some thousands of small
   * objects, which would be cloned with every message and kept whole with every kept packet.
   */
  packed?: { json: Uint8Array; points: Float64Array };
  buildings?: readonly (number | TerrainBuildingFeature)[];
  transportation?: readonly (number | TerrainTransportationFeature)[];
  landcover?: readonly (number | TerrainLandcoverFeature)[];
  /** Indexes count into the tile's POIs after any land-cover tile's were joined (none: empty). */
  pois?: readonly (number | TerrainPoiFeature)[];
}

const EDITABLE = ['buildings', 'transportation', 'landcover', 'pois'] as const;

/**
 * A copy of `tile` whose points are moved into one Float64Array; the rest goes as text unless an
 * undefined array entry or a non-plain object would not survive it, else as an object. A browser
 * reads the text several times faster than it deserializes the same objects from a structured
 * clone. unpackTerrainSemanticTile rebuilds every point and number exactly.
 */
export function packTerrainSemanticTile(tile: TerrainSemanticTile): TerrainSemanticTilePacket {
  return finishSteps(packRecordSteps(tile));
}

/**
 * `packTerrainSemanticTile` in steps: it yields every hundred or so features, a fraction of a
 * millisecond of work each time, for a thread that also draws. The packet is the same.
 */
export function packTerrainSemanticTileSteps(
  tile: TerrainSemanticTile,
): Generator<void, TerrainSemanticTilePacket, void> {
  return packRecordSteps(tile);
}

/**
 * The tile a packet's `json`, or its `tile`, and `points` make. An object is taken apart in place
 * (it is the receiver's own copy).
 */
export function unpackTerrainSemanticTile(
  packed: unknown,
  points: Float64Array,
): TerrainSemanticTile {
  return unpackRecord(packed, points) as TerrainSemanticTile;
}

const packets = new WeakMap<TerrainSemanticTile, TerrainSemanticTilePacket>();
/** Tiles told to be another with some features replaced, by the tile with a packet they are of. */
const edited = new WeakMap<TerrainSemanticTile, TerrainSemanticTile>();

/** A tile's packet, worked out now for one derived from another. */
function packetOf(tile: TerrainSemanticTile): TerrainSemanticTilePacket | undefined {
  const known = packets.get(tile);
  if (known !== undefined) return known;
  const base = edited.get(tile);
  if (base === undefined) return undefined;
  edited.delete(tile);
  const packet = editedPacket(base, tile);
  if (packet !== undefined) packets.set(tile, packet);
  return packet;
}

/**
 * The packet `tile` arrived as from a decoder worker, or its base did (see
 * deriveTerrainSemanticTilePacket), to post on to other workers as is (without transferring its
 * buffers: it is reused). Undefined for a tile made on this thread from nothing packed: post the
 * tile itself, or pack it if it is wanted more than once.
 */
export function terrainSemanticTilePacket(
  tile: TerrainSemanticTile,
): TerrainSemanticTilePacket | undefined {
  return packetOf(tile);
}

/** Internal: keep the packet a tile arrived as (see terrainSemanticTilePacket). */
export function rememberTerrainSemanticTilePacket(
  tile: TerrainSemanticTile,
  packet: TerrainSemanticTilePacket,
): void {
  packets.set(tile, packet);
}

/** The tile a received packet carries. The packet must be the receiver's own copy. */
export function terrainSemanticTileFromPacket(
  packet: TerrainSemanticTilePacket,
): TerrainSemanticTile {
  return readPacket(packet);
}

/** Options for {@link createTerrainSemanticReader}. */
export interface TerrainSemanticReaderOptions {
  /**
   * Deep-freeze each tile it keeps (its arrays and records; typed arrays cannot be frozen), so
   * a consumer that writes into a shared feature throws where it writes instead of changing what
   * the next role reads. For tests and development builds; it costs a walk of every tile kept.
   */
  freeze?: boolean;
}

/** Freeze a decoded tile's records and arrays, skipping typed arrays and what is frozen. */
function freezeTile(value: unknown): void {
  if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value)) return;
  if (Object.isFrozen(value)) return;
  Object.freeze(value);
  for (const child of Object.values(value)) freezeTile(child);
}

/** A page's shared worker can serve the same source to several roles. Only the unedited
 * geographic facts are shared. Consumers must treat nested features as read-only (`freeze`
 * enforces it). The estimate includes the wire data and an allowance for expanded points and
 * records. */
export function createTerrainSemanticReader(
  maxBytes: number = 8 * 1024 * 1024,
  options: TerrainSemanticReaderOptions = {},
): {
  read: typeof terrainSemanticTileFromPacket;
  stats(): { bytes: number; entries: number; peakBytes: number; hits: number; misses: number };
  clear(): void;
} {
  if (!Number.isFinite(maxBytes) || maxBytes < 0)
    throw new RangeError('Invalid semantic cache budget');
  const recent: {
    json: Uint8Array;
    points: Float64Array;
    tile: TerrainSemanticTile;
    bytes: number;
  }[] = [];
  let bytes = 0;
  let peakBytes = 0;
  let hits = 0;
  let misses = 0;
  const base = (json: Uint8Array, points: Float64Array): TerrainSemanticTile => {
    // Read back, a byte of text by shape makes some thirty of records.
    const cost = 256 + json.length * 32 + points.buffer.byteLength + points.byteLength * 5;
    // Multiple tiles can have identical structure but different coordinates. Check the
    // actual content, including signed zeros. A hash or a tile address alone is insufficient.
    for (let i = recent.length - 1; i >= 0; i--) {
      const entry = recent[i];
      if (!entry || entry.points.length !== points.length) continue;
      if (!sameBytes(entry.json, json)) continue;
      if (!points.every((v, j) => Object.is(v, entry.points[j]))) continue;
      hits++;
      if (i !== recent.length - 1) {
        recent.splice(i, 1);
        recent.push(entry);
      }
      return entry.tile;
    }
    misses++;
    const tile = unpackTerrainSemanticTile(json, points);
    if (options.freeze === true) freezeTile(tile);
    if (cost <= maxBytes) {
      while (recent.length >= 12 || bytes + cost > maxBytes) {
        const old = recent.shift();
        if (!old) break;
        bytes -= old.bytes;
      }
      recent.push({ json, points, tile, bytes: cost });
      bytes += cost;
      peakBytes = Math.max(peakBytes, bytes);
    }
    return tile;
  };
  return {
    read: (packet: TerrainSemanticTilePacket): TerrainSemanticTile => readPacket(packet, base),
    stats: () => ({ bytes, entries: recent.length, peakBytes, hits, misses }),
    clear(): void {
      recent.length = 0;
      bytes = 0;
    },
  };
}

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function readPacket(
  packet: TerrainSemanticTilePacket,
  base?: (json: Uint8Array, points: Float64Array) => TerrainSemanticTile,
): TerrainSemanticTile {
  // A fresh top-level record keeps land cover, replacement indices, and built-up
  // evidence specific to this request. Object skeletons must be unpacked in place.
  let tile =
    base && packet.json !== undefined
      ? { ...base(packet.json, packet.points) }
      : unpackTerrainSemanticTile(packet.json ?? packet.tile, packet.points);
  if (packet.overzoom !== undefined) {
    const { from, to, buffer } = packet.overzoom;
    tile = overzoomTerrainSemanticTile(tile, from, to, buffer === undefined ? {} : { buffer });
  }
  if (packet.landcover !== undefined) {
    const land = readPacket(packet.landcover, base);
    tile.landcover = land.landcover;
    if (land.cliffs !== undefined) tile.cliffs = land.cliffs;
    if (packet.landcoverPois && tile.pois === undefined && land.pois !== undefined)
      tile.pois = land.pois;
  }
  for (const given of packet.edits ?? []) {
    const edit: TerrainSemanticTileEdit =
      given.packed === undefined
        ? given
        : (unpackRecord(given.packed.json, given.packed.points) as TerrainSemanticTileEdit);
    const buildings = edit.buildings;
    if (buildings !== undefined) {
      const from = tile.buildings;
      tile.buildings = buildings.map((entry) =>
        typeof entry === 'number' ? (from[entry] as TerrainBuildingFeature) : entry,
      );
    }
    const transportation = edit.transportation;
    if (transportation !== undefined) {
      const from = tile.transportation;
      tile.transportation = transportation.map((entry) =>
        typeof entry === 'number' ? (from[entry] as TerrainTransportationFeature) : entry,
      );
    }
    const landcover = edit.landcover;
    if (landcover !== undefined) {
      const from = tile.landcover;
      tile.landcover = landcover.map((entry) =>
        typeof entry === 'number' ? (from[entry] as TerrainLandcoverFeature) : entry,
      );
    }
    const pois = edit.pois;
    if (pois !== undefined) {
      const from = tile.pois ?? [];
      tile.pois = pois.map((entry) =>
        typeof entry === 'number' ? (from[entry] as TerrainPoiFeature) : entry,
      );
    }
  }
  if (packet.builtUp !== undefined) tile.builtUp = packet.builtUp;
  if (packet.canopy !== undefined) tile.canopy = packet.canopy;
  if (packet.groundTone !== undefined) tile.groundTone = packet.groundTone;
  return tile;
}

/** Whether a packet decodes afresh each time: its skeleton, and any it derives from, is text. */
function redecodable(packet: TerrainSemanticTilePacket): boolean {
  return (
    packet.json !== undefined && (packet.landcover === undefined || redecodable(packet.landcover))
  );
}

/**
 * A tile to come back to later, kept as the packet it arrived as when it can be decoded again
 * from it (see terrainSemanticTilePacket): the returned call answers the tile while it lives,
 * else decodes it afresh, with its packet, content hash and check. A layer keeping every
 * displayed tile whole for a rebuild that seldom comes kept every point of them on the heap
 * that each collection walks. Other tiles are kept as they are.
 */
export function keepTerrainSemanticTile(tile: TerrainSemanticTile): () => TerrainSemanticTile {
  const packet = packetOf(tile);
  // Each call made in a function of its own: closures share their function's scope, and one
  // holding the tile would keep it for the other too.
  if (packet === undefined || !redecodable(packet)) return keptWhole(tile);
  return keptAsPacket(
    packet,
    new WeakRef(tile),
    terrainSemanticTileContentHash(tile),
    terrainSemanticTileChecked(tile),
  );
}

function keptWhole(tile: TerrainSemanticTile): () => TerrainSemanticTile {
  return () => tile;
}

function keptAsPacket(
  packet: TerrainSemanticTilePacket,
  first: WeakRef<TerrainSemanticTile>,
  hash: string | undefined,
  checked: boolean,
): () => TerrainSemanticTile {
  let kept = first;
  return () => {
    let current = kept.deref();
    if (current === undefined) {
      current = terrainSemanticTileFromPacket(packet);
      packets.set(current, packet);
      if (hash !== undefined) setTerrainSemanticTileContentHash(current, hash);
      if (checked) markTerrainSemanticTileChecked(current);
      kept = new WeakRef(current);
    }
    return current;
  };
}

/**
 * Remember a packet and content hash for `tile`, overzoomed from `ancestor` (see
 * overzoomTerrainSemanticTile): the ancestor's, with the overzoom to apply. A tile finer than its
 * source was otherwise cloned whole to each worker and serialized whole for cache keys.
 */
export function deriveOverzoomTerrainSemanticTilePacket(
  ancestor: TerrainSemanticTile,
  tile: TerrainSemanticTile,
  from: TerrainPyramidTileAddress,
  to: TerrainPyramidTileAddress,
  buffer?: number,
): void {
  if (tile === ancestor) return;
  const packet = packetOf(ancestor);
  if (
    packet !== undefined &&
    packet.overzoom === undefined &&
    packet.landcover === undefined &&
    packet.edits === undefined &&
    !packets.has(tile)
  )
    packets.set(tile, {
      ...packet,
      overzoom: {
        from: { level: from.level, x: from.x, z: from.z },
        to: { level: to.level, x: to.x, z: to.z },
        ...(buffer !== undefined ? { buffer } : {}),
      },
    });
  const hash = terrainSemanticTileContentHash(ancestor);
  if (hash !== undefined && terrainSemanticTileContentHash(tile) === undefined)
    setTerrainSemanticTileContentHash(
      tile,
      `${hash}|overzoom:${from.level}/${from.x}/${from.z}>${to.level}/${to.x}/${to.z}:${buffer ?? ''}`,
    );
}

/** What a package's evidence grids attach to a tile already packed. */
const EVIDENCE: ReadonlySet<string> = new Set(['builtUp', 'canopy', 'groundTone']);

/**
 * Remember a packet for `derived`, which is `base` with evidence attached
 * (`TerrainSemanticTile.builtUp`, `canopy`, `groundTone`): `base`'s packet and the evidence, a few
 * dozen numbers each. Without it every tile of a package with an evidence grid would be cloned whole to
 * each worker. Nothing is remembered when `base` has no packet or anything else differs.
 */
export function deriveBuiltUpTerrainSemanticTilePacket(
  base: TerrainSemanticTile,
  derived: TerrainSemanticTile,
): void {
  if (
    derived === base ||
    (derived.builtUp === undefined &&
      derived.canopy === undefined &&
      derived.groundTone === undefined) ||
    packets.has(derived)
  )
    return;
  const packet = packetOf(base);
  if (packet === undefined) return;
  const before = base as unknown as Record<string, unknown>;
  const after = derived as unknown as Record<string, unknown>;
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)]))
    if (!EVIDENCE.has(key) && before[key] !== after[key]) return;
  packets.set(derived, {
    ...packet,
    ...(derived.builtUp !== undefined ? { builtUp: derived.builtUp } : {}),
    ...(derived.canopy !== undefined ? { canopy: derived.canopy } : {}),
    ...(derived.groundTone !== undefined ? { groundTone: derived.groundTone } : {}),
  });
}

/** A feature's own arrays and objects, and one level within them (lines, polygons, rings). */
function* featureParts(feature: object): Generator<object> {
  for (const value of Object.values(feature)) {
    if (value === null || typeof value !== 'object') continue;
    yield value;
    if (!Array.isArray(value)) continue;
    for (const item of value) {
      if (item === null || typeof item !== 'object') continue;
      yield item;
      if (Array.isArray(item)) continue;
      const { outer, holes } = item as { outer?: unknown; holes?: unknown };
      if (Array.isArray(outer)) yield outer;
      if (Array.isArray(holes)) {
        yield holes;
        for (const hole of holes) if (Array.isArray(hole)) yield hole;
      }
    }
  }
}

/**
 * Remember a content hash for `derived`, made from `base` by an edit that `key` names completely
 * (what was removed and added, and the tile geometry it was worked out in): `base`'s hash and the
 * key. A cache keyed by tile content then need not serialize the edited tile, 8-20 ms of main
 * thread for a dense town's. Nothing is remembered when `base` has no hash or `derived` has one.
 */
export function deriveTerrainSemanticTileContentHash(
  base: TerrainSemanticTile,
  derived: TerrainSemanticTile,
  key: string,
): void {
  if (derived === base) return;
  const hash = terrainSemanticTileContentHash(base);
  if (hash !== undefined && terrainSemanticTileContentHash(derived) === undefined)
    setTerrainSemanticTileContentHash(derived, `${hash}|${key}`);
}

/**
 * Note that `derived` is `base` with some of its buildings, transportation, land cover or POIs
 * replaced and most features kept as they are, so that its packet, when one is wanted, is
 * `base`'s and the edit. A footprint-filtered or road-replaced town tile then crosses to a worker
 * without being cloned whole, 7-10 ms of main thread each time, and is kept without its features.
 * It has no packet when `base` has none, when anything else differs, when the derived tile drops
 * its POI list altogether, or when a new feature shares a line, ring or object with a kept one: a
 * clone keeps that sharing and an edit would not.
 */
export function deriveTerrainSemanticTilePacket(
  base: TerrainSemanticTile,
  derived: TerrainSemanticTile,
): void {
  if (derived === base || packets.has(derived) || edited.has(derived)) return;
  // Of an edit of an edit, only the first tile and the last are read (see the module comment).
  const from = packets.has(base) ? base : edited.get(base);
  if (from !== undefined && editable(from, derived)) edited.set(derived, from);
}

/** Whether two tiles differ, if at all, in what an edit replaces. */
function editable(base: TerrainSemanticTile, derived: TerrainSemanticTile): boolean {
  const before = base as unknown as Record<string, unknown>;
  const after = derived as unknown as Record<string, unknown>;
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)]))
    if (!(EDITABLE as readonly string[]).includes(key) && before[key] !== after[key]) return false;
  // Only `pois` is optional. A tile without the list is not the tile with an empty one.
  return EDITABLE.every((key) => base[key] === derived[key] || derived[key] !== undefined);
}

/** `base`'s packet and what `derived` replaced of it: see deriveTerrainSemanticTilePacket. */
function editedPacket(
  base: TerrainSemanticTile,
  derived: TerrainSemanticTile,
): TerrainSemanticTilePacket | undefined {
  const packet = packets.get(base);
  if (packet === undefined) return undefined;
  const edit: { -readonly [K in keyof TerrainSemanticTileEdit]: TerrainSemanticTileEdit[K] } = {};
  const kept: object[] = [];
  const fresh = new Set<object>();
  for (const key of EDITABLE) {
    if (base[key] === derived[key]) continue;
    const from = (base[key] ?? []) as readonly object[];
    const index = new Map<object, number>();
    for (const [i, feature] of from.entries()) index.set(feature, i);
    const entries = ((derived[key] ?? []) as readonly object[]).map((feature) => {
      const at = index.get(feature);
      if (at !== undefined) kept.push(feature);
      else for (const part of featureParts(feature)) fresh.add(part);
      return at ?? feature;
    });
    (edit as Record<string, unknown>)[key] = entries;
  }
  if (Object.keys(edit).length === 0) return packet;
  if (fresh.size > 0)
    for (const feature of kept)
      for (const part of featureParts(feature)) if (fresh.has(part)) return undefined;
  const { json, points }: Partial<PackedRecord> = finishSteps(packRecordSteps(edit));
  return {
    ...packet,
    edits: [
      ...(packet.edits ?? []),
      json !== undefined && points !== undefined ? { packed: { json, points } } : edit,
    ],
  };
}

/**
 * `features` with `land`'s land cover (and, with `pois`, its POIs where `features` has none), as
 * a package joins a land-use sidecar to its feature tiles. The decoded parts' packet, content
 * hash and check carry over, so the joined tile still crosses threads and keys caches cheaply.
 */
export function composeTerrainSemanticTile(
  features: TerrainSemanticTile,
  land: TerrainSemanticTile,
  options: { pois?: boolean } = {},
): TerrainSemanticTile {
  const tile: TerrainSemanticTile = {
    ...features,
    landcover: land.landcover,
    ...(land.cliffs !== undefined ? { cliffs: land.cliffs } : {}),
    ...(options.pois && features.pois === undefined && land.pois !== undefined
      ? { pois: land.pois }
      : {}),
  };
  const base = packetOf(features);
  const cover = packetOf(land);
  if (base !== undefined && cover !== undefined && base.landcover === undefined)
    packets.set(tile, {
      ...base,
      landcover: cover,
      ...(options.pois ? { landcoverPois: true } : {}),
    });
  const a = terrainSemanticTileContentHash(features);
  const b = terrainSemanticTileContentHash(land);
  if (a !== undefined && b !== undefined)
    setTerrainSemanticTileContentHash(tile, `${a}|landcover:${b}${options.pois ? '|pois' : ''}`);
  if (terrainSemanticTileChecked(features) && terrainSemanticTileChecked(land))
    markTerrainSemanticTileChecked(tile);
  return tile;
}
