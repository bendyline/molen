/**
 * Tiles built without some of their detail, built again later.
 *
 * Building and street detail come from a sidecar read tile by tile (semantic-building-detail.ts,
 * semantic-road-detail.ts). A detail tile that cannot be read (a dropped connection, a server
 * error past its retries) does not fail the tiles over it: they are composed from what did load,
 * the coarse map's own buildings and roads in its part, and the source reports the miss
 * (`onDetailMissing` of `createTerrainPackageSemanticLayers`). Left there, those tiles kept no
 * houses near the camera for as long as they stayed resident.
 *
 * `createTerrainDetailRefresh` builds them again. Misses are grouped by their tile at the coarsest
 * level that reads detail (`minLevel`: 16 detail tiles feed one tile two levels up, and an outage
 * takes them together), and each group is built again after a wait that doubles while it keeps
 * missing (4 s, 8 s, ... at most 2 min), through the stream's `refreshLayers` from `minLevel` on,
 * which keeps what is on screen until its replacement is ready. A rebuild that reads its detail
 * misses nothing and ends the round; a group quiet for longer than the longest wait starts again
 * from the first.
 *
 * Usage: create it once the stream exists, with `refresh` calling the stream's `refreshLayers`
 * and `pyramid` the stream's descriptor (in its frame), and pass misses to `missed`.
 *
 * Related: pyramid-stream.ts (`refreshLayers`), package-semantic-client.ts (`detailMinLevel`).
 */

import type { TerrainPyramidLayerRefresh } from './pyramid-stream';
import {
  type TerrainPyramidDescriptor,
  type TerrainPyramidTileAddress,
  terrainPyramidAncestor,
  terrainPyramidTileKey,
  terrainPyramidTileOrigin,
  terrainPyramidTileSize,
} from './pyramid-types';

export interface TerrainDetailRefreshOptions {
  /** Build tiles again: the stream's `refreshLayers`. */
  refresh: (request: TerrainPyramidLayerRefresh) => Promise<void> | void;
  /** The stream's pyramid, in its frame: where a tile is in world X/Z. */
  pyramid: TerrainPyramidDescriptor;
  /** The coarsest level whose tiles read detail (`detailMinLevel`): rebuilds start there. */
  minLevel: number;
  /** First wait, ms (default 4000). */
  delayMs?: number;
  /** Longest wait, ms (default 120000). */
  maxDelayMs?: number;
  /** Timers and clock, for tests. */
  setTimeout?: (callback: () => void, ms: number) => unknown;
  clearTimeout?: (timer: unknown) => void;
  now?: () => number;
}

export interface TerrainDetailRefresh {
  /** A detail tile could not be read: the tiles over it were built without it. */
  missed(address: TerrainPyramidTileAddress): void;
  /** Groups waiting for their rebuild. */
  pending(): number;
  /** Cancel every waiting rebuild. */
  dispose(): void;
}

interface Group {
  address: TerrainPyramidTileAddress;
  /** Rebuilds asked for in this round. */
  rounds: number;
  timer?: unknown;
  /** When the last rebuild was asked for. */
  refreshedAt?: number;
}

/** Groups kept between rounds before the quiet ones are forgotten. */
const KEEP_GROUPS = 256;

/** Build tiles that missed detail again, later (see the module comment). */
export function createTerrainDetailRefresh(
  options: TerrainDetailRefreshOptions,
): TerrainDetailRefresh {
  const delayMs = options.delayMs ?? 4000;
  const maxDelayMs = options.maxDelayMs ?? 120_000;
  if (!(delayMs > 0) || !(maxDelayMs >= delayMs))
    throw new RangeError('detail refresh delays must be positive, the longest at least the first');
  if (!Number.isSafeInteger(options.minLevel) || options.minLevel < 0)
    throw new RangeError('detail refresh minLevel must be a whole, non-negative level');
  const schedule = options.setTimeout ?? ((callback, ms) => globalThis.setTimeout(callback, ms));
  const cancel =
    options.clearTimeout ??
    ((timer) => globalThis.clearTimeout(timer as ReturnType<typeof globalThis.setTimeout>));
  const now = options.now ?? Date.now;
  const groups = new Map<string, Group>();
  let disposed = false;

  const quiet = (group: Group, at: number): boolean =>
    group.timer === undefined &&
    (group.refreshedAt === undefined || at - group.refreshedAt > maxDelayMs);

  const forgetQuiet = (at: number): void => {
    if (groups.size <= KEEP_GROUPS) return;
    for (const [key, group] of groups) if (quiet(group, at)) groups.delete(key);
  };

  const rebuild = (group: Group): void => {
    group.timer = undefined;
    group.refreshedAt = now();
    const [x, z] = terrainPyramidTileOrigin(options.pyramid, group.address);
    const size = terrainPyramidTileSize(options.pyramid, group.address.level);
    try {
      const done = options.refresh({
        bounds: [x, z, x + size, z + size],
        minLevel: options.minLevel,
      });
      // A refresh that fails leaves the tiles as they are; the next miss tries again.
      if (done !== undefined) done.catch(() => undefined);
    } catch {
      // As above.
    }
  };

  return {
    missed(address) {
      if (disposed) return;
      const at = now();
      const owner =
        address.level > options.minLevel
          ? terrainPyramidAncestor(address, options.minLevel)
          : address;
      const key = terrainPyramidTileKey(owner);
      let group = groups.get(key);
      if (group !== undefined && group.timer !== undefined) return;
      if (group === undefined || quiet(group, at)) {
        forgetQuiet(at);
        group = { address: owner, rounds: 0 };
        groups.set(key, group);
      }
      const wait = Math.min(maxDelayMs, delayMs * 2 ** group.rounds);
      group.rounds++;
      const waiting = group;
      waiting.timer = schedule(() => {
        if (!disposed) rebuild(waiting);
      }, wait);
    },
    pending() {
      let waiting = 0;
      for (const group of groups.values()) if (group.timer !== undefined) waiting++;
      return waiting;
    },
    dispose() {
      disposed = true;
      for (const group of groups.values()) {
        if (group.timer !== undefined) cancel(group.timer);
        group.timer = undefined;
      }
      groups.clear();
    },
  };
}
