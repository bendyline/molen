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
 * A group is not rebuilt for ever: after `maxRounds` rebuilds in a row (about eight minutes) it
 * waits for a miss from a fresh load, after a quiet spell, before it starts again. While the
 * device says it is offline nothing is rebuilt (each rebuild would only miss again); when it comes
 * back online every group still missing detail is rebuilt at once, from the first wait.
 *
 * `createTerrainPackageSemanticLayers` makes one for its detail sources and hands it to every
 * stream its layers are passed to (`TerrainPyramidTileLayer.attach`), so any host gets its detail
 * back without wiring this up. A host with layers of its own creates one with `refresh` calling
 * the stream's `refreshLayers` and `pyramid` the stream's descriptor (in its frame), or `attach`es
 * streams to it, and passes misses to `missed`.
 *
 * Related: pyramid-stream.ts (`refreshLayers`, `attach`), package-semantic-client.ts.
 */

import type { TerrainPyramidLayerHost, TerrainPyramidLayerRefresh } from './pyramid-stream';
import {
  type TerrainPyramidDescriptor,
  type TerrainPyramidTileAddress,
  terrainPyramidAncestor,
  terrainPyramidTileKey,
  terrainPyramidTileOrigin,
  terrainPyramidTileSize,
} from './pyramid-types';

/** The device's connection, as far as a page can tell. */
export interface TerrainDetailRefreshNetwork {
  /** False while the device is known to be offline (`navigator.onLine`). */
  online(): boolean;
  /** Calls `back` each time the device comes back online; returns what stops listening. */
  onOnline(back: () => void): () => void;
}

export interface TerrainDetailRefreshOptions {
  /** Build tiles again: a stream's `refreshLayers`. Give `pyramid` with it. */
  refresh?: (request: TerrainPyramidLayerRefresh) => Promise<void> | void;
  /** The pyramid of the stream `refresh` builds, in its frame: where a tile is in world X/Z. */
  pyramid?: TerrainPyramidDescriptor;
  /** The coarsest level whose tiles read detail (`detailMinLevel`): rebuilds start there. */
  minLevel: number;
  /** First wait, ms (default 4000). */
  delayMs?: number;
  /** Longest wait, ms (default 120000). */
  maxDelayMs?: number;
  /**
   * Rebuilds a group gets in a row before it waits for a miss from a fresh load (default 8:
   * 4 s, 8 s, ... 2 min, 2 min, 2 min, about eight minutes in all).
   */
  maxRounds?: number;
  /**
   * The device's connection (default: `navigator.onLine` and the global `online` event, where
   * there are such things); `false` ignores it.
   */
  network?: TerrainDetailRefreshNetwork | false;
  /** Timers and clock, for tests. */
  setTimeout?: (callback: () => void, ms: number) => unknown;
  clearTimeout?: (timer: unknown) => void;
  now?: () => number;
}

export interface TerrainDetailRefresh {
  /**
   * A detail tile could not be read: the tiles over it were built without it. True when this
   * miss started a wait for its group (the first since its last rebuild): a host that reports
   * misses reports that one, since the others are the same outage.
   */
  missed(address: TerrainPyramidTileAddress): boolean;
  /**
   * Build again through `host` as well (a stream: what `TerrainPyramidTileLayer.attach` is
   * given). Returns what detaches it; with nothing left to build through, waits are dropped.
   */
  attach(host: TerrainPyramidLayerHost): () => void;
  /** Groups waiting for their rebuild, or for the device to come back online. */
  pending(): number;
  /** Cancel every waiting rebuild, and stop. */
  dispose(): void;
}

interface Group {
  address: TerrainPyramidTileAddress;
  /** Rebuilds asked for in this round. */
  rounds: number;
  timer?: unknown;
  /** When the last rebuild was asked for. */
  refreshedAt?: number;
  /** Its rebuild came due while the device was offline: built when it is back. */
  offline?: boolean;
}

/** Groups kept between rounds before the quiet ones are forgotten. */
const KEEP_GROUPS = 256;

/** `navigator.onLine` and the global `online` event, where they exist (a page, a worker). */
function defaultNetwork(): TerrainDetailRefreshNetwork {
  const scope = globalThis as {
    navigator?: { onLine?: boolean };
    addEventListener?: (type: string, listener: () => void) => void;
    removeEventListener?: (type: string, listener: () => void) => void;
  };
  return {
    online: () => scope.navigator?.onLine !== false,
    onOnline(back) {
      if (typeof scope.addEventListener !== 'function') return () => undefined;
      scope.addEventListener('online', back);
      return () => scope.removeEventListener?.('online', back);
    },
  };
}

/** Build tiles that missed detail again, later (see the module comment). */
export function createTerrainDetailRefresh(
  options: TerrainDetailRefreshOptions,
): TerrainDetailRefresh {
  const delayMs = options.delayMs ?? 4000;
  const maxDelayMs = options.maxDelayMs ?? 120_000;
  const maxRounds = options.maxRounds ?? 8;
  if (!(delayMs > 0) || !(maxDelayMs >= delayMs))
    throw new RangeError('detail refresh delays must be positive, the longest at least the first');
  if (!Number.isSafeInteger(options.minLevel) || options.minLevel < 0)
    throw new RangeError('detail refresh minLevel must be a whole, non-negative level');
  if (!Number.isSafeInteger(maxRounds) || maxRounds < 1)
    throw new RangeError('detail refresh maxRounds must be a whole number of at least 1');
  if ((options.refresh === undefined) !== (options.pyramid === undefined))
    throw new RangeError('detail refresh needs both refresh and pyramid, or neither');
  const schedule = options.setTimeout ?? ((callback, ms) => globalThis.setTimeout(callback, ms));
  const cancel =
    options.clearTimeout ??
    ((timer) => globalThis.clearTimeout(timer as ReturnType<typeof globalThis.setTimeout>));
  const now = options.now ?? Date.now;
  const network = options.network === false ? undefined : (options.network ?? defaultNetwork());
  const groups = new Map<string, Group>();
  /** The streams it builds through: `options.refresh` over `options.pyramid`, and attached ones. */
  const hosts = new Set<TerrainPyramidLayerHost>();
  const own: TerrainPyramidLayerHost | undefined =
    options.refresh !== undefined && options.pyramid !== undefined
      ? {
          descriptor: options.pyramid,
          refreshLayers: async (request) => {
            await options.refresh?.(request);
          },
        }
      : undefined;
  if (own !== undefined) hosts.add(own);
  let disposed = false;
  let stopListening: (() => void) | undefined;

  const quiet = (group: Group, at: number): boolean =>
    group.timer === undefined &&
    group.offline !== true &&
    (group.refreshedAt === undefined || at - group.refreshedAt > maxDelayMs);

  const forgetQuiet = (at: number): void => {
    if (groups.size <= KEEP_GROUPS) return;
    for (const [key, group] of groups) if (quiet(group, at)) groups.delete(key);
  };

  const rebuild = (group: Group): void => {
    group.timer = undefined;
    if (network !== undefined && !network.online()) {
      group.offline = true;
      return;
    }
    group.offline = false;
    group.refreshedAt = now();
    for (const host of hosts) {
      const [x, z] = terrainPyramidTileOrigin(host.descriptor, group.address);
      const size = terrainPyramidTileSize(host.descriptor, group.address.level);
      try {
        // A refresh that fails leaves the tiles as they are; the next miss tries again.
        host
          .refreshLayers({ bounds: [x, z, x + size, z + size], minLevel: options.minLevel })
          .catch(() => undefined);
      } catch {
        // As above.
      }
    }
  };

  /** Back online: every group still without its detail is built now, from the first wait. */
  const backOnline = (): void => {
    if (disposed) return;
    for (const group of groups.values()) {
      if (group.timer !== undefined) continue;
      if (group.offline !== true && group.rounds < maxRounds) continue;
      group.rounds = 0;
      rebuild(group);
    }
  };

  const listen = (): void => {
    if (stopListening === undefined && network !== undefined)
      stopListening = network.onOnline(backOnline);
  };

  /** Nothing left to build through: drop every wait, and stop listening. */
  const idle = (): void => {
    for (const group of groups.values()) if (group.timer !== undefined) cancel(group.timer);
    groups.clear();
    stopListening?.();
    stopListening = undefined;
  };

  if (hosts.size > 0) listen();

  return {
    missed(address) {
      if (disposed) return false;
      const at = now();
      const owner =
        address.level > options.minLevel
          ? terrainPyramidAncestor(address, options.minLevel)
          : address;
      const key = terrainPyramidTileKey(owner);
      let group = groups.get(key);
      if (group !== undefined && (group.timer !== undefined || group.offline === true))
        return false;
      if (group === undefined || quiet(group, at)) {
        forgetQuiet(at);
        group = { address: owner, rounds: 0 };
        groups.set(key, group);
      }
      // Given up for now: a miss from a fresh load after a quiet spell starts it again.
      if (group.rounds >= maxRounds) return false;
      const wait = Math.min(maxDelayMs, delayMs * 2 ** group.rounds);
      group.rounds++;
      const waiting = group;
      waiting.timer = schedule(() => {
        if (!disposed) rebuild(waiting);
      }, wait);
      return true;
    },
    attach(host) {
      if (disposed) return () => undefined;
      hosts.add(host);
      listen();
      return () => {
        if (!hosts.delete(host) || disposed) return;
        if (hosts.size === 0) idle();
      };
    },
    pending() {
      let waiting = 0;
      for (const group of groups.values())
        if (group.timer !== undefined || group.offline === true) waiting++;
      return waiting;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      idle();
      hosts.clear();
    },
  };
}
