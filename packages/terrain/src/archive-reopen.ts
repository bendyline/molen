/**
 * Archives that recover from a failed read.
 *
 * pmtiles keeps the promise of an archive's header, and of each directory, from the first read
 * that asks for it, and keeps it when it rejects. One failed request (a dropped connection, a
 * server error past its retries, a proxy answering with a web page) then failed every later read
 * of that archive for as long as it stayed open. An Earth view opens its archives once, so a
 * region's elevation, land cover or building detail stayed missing until the view was mounted
 * again; a second view over the same ground (a replay) could lose a region the first one kept,
 * having read its header before the failure.
 *
 * `TerrainArchiveReaders` holds an archive's reader and hands the next read after a failure a
 * fresh one, opened from the same source: a cached archive reads its header again from the cache.
 * A read its caller aborted is not a failure, and the caller may name errors a fresh reader would
 * only meet again (`permanent`: archive-cache.ts repairs a corrupt archive itself). Readers are
 * replaced at most once per `minReopenMs`, so an archive that is really gone is asked for its
 * header once a second at most, not once per tile. `reopeningTerrainArchive` wraps a reader factory
 * as a `TerrainTileArchive`; the default PMTiles readers of package and archive-set archives use it.
 *
 * Related: archive-cache.ts (the cached reader, which also repairs bad bytes once),
 * archive-set-client.ts and package-client.ts (the default readers).
 */

import type { TerrainArchiveHeader, TerrainTileArchive } from './package-types';

/** How an archive replaces its reader after a failed read. */
export interface TerrainArchiveReopenOptions {
  /** Least time between two readers of one archive, ms (default 1000). */
  minReopenMs?: number;
  /** Errors a fresh reader would meet again; they leave the reader in place (default: none). */
  permanent?: (error: unknown) => boolean;
  /** The clock (default `Date.now`), for tests. */
  now?: () => number;
}

const DEFAULT_MIN_REOPEN_MS = 1000;

/** One archive's reader, replaced on the next read after a read with it failed. */
export class TerrainArchiveReaders<R> {
  private reader: R;
  private openedAt: number;
  private stale = false;
  private readonly minReopenMs: number;
  private readonly permanent: (error: unknown) => boolean;
  private readonly now: () => number;

  constructor(
    private readonly open: () => R,
    options: TerrainArchiveReopenOptions = {},
  ) {
    this.minReopenMs = options.minReopenMs ?? DEFAULT_MIN_REOPEN_MS;
    this.permanent = options.permanent ?? (() => false);
    this.now = options.now ?? Date.now;
    this.reader = open();
    this.openedAt = this.now();
  }

  /** The reader for the next read: a fresh one once the last failed and `minReopenMs` has passed. */
  current(): R {
    if (this.stale && this.now() - this.openedAt >= this.minReopenMs) this.reopen();
    return this.reader;
  }

  /** Whether `reader` is still the one in use. */
  isCurrent(reader: R): boolean {
    return reader === this.reader;
  }

  /**
   * A read with `reader` failed. Unless its caller aborted it (`signal`) or the error is
   * permanent, the next read after a pause opens a fresh reader. (An abort the caller did not ask
   * for counts: pmtiles may keep it as the archive's header.)
   */
  failed(reader: R, error: unknown, signal?: AbortSignal): void {
    if (reader !== this.reader || signal?.aborted === true || this.permanent(error)) return;
    this.stale = true;
  }

  /** Open a fresh reader now. */
  reopen(): R {
    this.reader = this.open();
    this.openedAt = this.now();
    this.stale = false;
    return this.reader;
  }
}

/**
 * An archive over `open`'s readers that opens a fresh one on the next read after a read fails
 * (see the module comment). It has `getHeader` when the readers do.
 */
export function reopeningTerrainArchive(
  open: () => TerrainTileArchive,
  options: TerrainArchiveReopenOptions = {},
): TerrainTileArchive {
  const readers = new TerrainArchiveReaders(open, options);
  const watched = async <T>(
    read: (archive: TerrainTileArchive) => Promise<T>,
    signal?: AbortSignal,
  ): Promise<T> => {
    const archive = readers.current();
    try {
      return await read(archive);
    } catch (error) {
      readers.failed(archive, error, signal);
      throw error;
    }
  };
  const archive: TerrainTileArchive = {
    getZxy: (level, x, y, signal) =>
      watched((current) => current.getZxy(level, x, y, signal), signal),
  };
  if (readers.current().getHeader !== undefined) {
    archive.getHeader = (): Promise<TerrainArchiveHeader> =>
      watched((current) => {
        if (current.getHeader === undefined) throw new Error('the archive has no header');
        return current.getHeader();
      });
  }
  return archive;
}
