/**
 * An archive whose read failed gets a fresh reader on a later read: pmtiles keeps a failed header
 * read, so without one an archive failed every read after a single dropped request.
 */
import { PMTiles, type RangeResponse, type Source } from 'pmtiles';
import { describe, expect, it } from 'vitest';
import { reopeningTerrainArchive, TerrainArchiveReaders } from '../src/archive-reopen';
import type { TerrainTileArchive } from '../src/package-types';
import { writePmtilesArchive } from '../src/pmtiles-writer';

const text = (value: string): Uint8Array => new TextEncoder().encode(value);

function archiveBytes(): Uint8Array {
  return writePmtilesArchive([{ z: 0, x: 0, y: 0, data: text('tile 0/0/0') }], {
    tileType: 'mvt',
    bounds: [-180, -85, 180, 85],
  });
}

/** A source over `bytes` that fails its next `failures` reads, as a dropped connection does. */
class FlakySource implements Source {
  reads = 0;
  constructor(
    private readonly bytes: Uint8Array,
    public failures: number,
  ) {}
  getKey(): string {
    return 'https://tiles.example/flaky.pmtiles';
  }
  async getBytes(offset: number, length: number): Promise<RangeResponse> {
    this.reads++;
    if (this.failures > 0) {
      this.failures--;
      throw new TypeError('Failed to fetch');
    }
    return { data: this.bytes.slice(offset, offset + length).buffer };
  }
}

async function tileText(archive: TerrainTileArchive): Promise<string | undefined> {
  const tile = await archive.getZxy(0, 0, 0);
  return tile === undefined ? undefined : new TextDecoder().decode(tile.data);
}

describe('reopeningTerrainArchive', () => {
  it('reads again after a failed header read, where a lone PMTiles reader stays failed', async () => {
    const lone = new PMTiles(new FlakySource(archiveBytes(), 1));
    await expect(lone.getZxy(0, 0, 0)).rejects.toThrow('Failed to fetch');
    // The source works again, but the reader kept the failed header.
    await expect(lone.getZxy(0, 0, 0)).rejects.toThrow('Failed to fetch');

    const source = new FlakySource(archiveBytes(), 1);
    let clock = 0;
    let opened = 0;
    const archive = reopeningTerrainArchive(
      () => {
        opened++;
        return new PMTiles(source);
      },
      { now: () => clock },
    );
    await expect(tileText(archive)).rejects.toThrow('Failed to fetch');
    // Within the pause the failed reader answers, without asking the network.
    clock = 999;
    const reads = source.reads;
    await expect(tileText(archive)).rejects.toThrow('Failed to fetch');
    expect(source.reads).toBe(reads);
    expect(opened).toBe(1);
    clock = 1000;
    expect(await tileText(archive)).toBe('tile 0/0/0');
    expect(opened).toBe(2);
    // A good reader stays.
    clock = 5000;
    expect(await tileText(archive)).toBe('tile 0/0/0');
    expect(opened).toBe(2);
    expect(await archive.getHeader?.()).toMatchObject({ minZoom: 0, maxZoom: 0 });
  });

  it('keeps the reader when the caller aborted the read, or the error is permanent', async () => {
    let opened = 0;
    const readers = new TerrainArchiveReaders(() => ++opened, {
      minReopenMs: 0,
      permanent: (error) => error instanceof Error && error.message === 'corrupt',
    });
    const aborted = new AbortController();
    aborted.abort();
    readers.failed(readers.current(), new Error('The operation was aborted.'), aborted.signal);
    expect(readers.current()).toBe(1);
    readers.failed(readers.current(), new Error('corrupt'));
    expect(readers.current()).toBe(1);
    // A failure of a reader already replaced changes nothing.
    readers.failed(0, new Error('late'));
    expect(readers.current()).toBe(1);
    readers.failed(readers.current(), new TypeError('Failed to fetch'));
    expect(readers.current()).toBe(2);
    expect(readers.isCurrent(2)).toBe(true);
  });

  it('has a header only when its readers do', () => {
    const bare = reopeningTerrainArchive(() => ({ getZxy: async () => undefined }));
    expect(bare.getHeader).toBeUndefined();
    const full = reopeningTerrainArchive(() => new PMTiles(new FlakySource(archiveBytes(), 0)));
    expect(full.getHeader).toBeTypeOf('function');
  });
});
