import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkAssetSidecar, resolveStylePackDocuments } from '../../src/kernel/stylepack';
import '../../src/kernel';

const packDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../content/worldgen');

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(resolve(packDir, path), 'utf8'));
}

const delay = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
/** One event-loop turn without a timer, which Windows rounds up to its ~16 ms clock tick. */
const turn = (): Promise<void> => new Promise((done) => setImmediate(done));

describe('style pack document loading', () => {
  it('resolves the default pack to the same hash as the one-at-a-time loader', async () => {
    const manifest = await readJson('stylepack.json');
    // Serialize the underlying reads, even when the resolver schedules them concurrently.
    // Compare actual results so adding a catalog entry does not require a new hash pin.
    let queue: Promise<void> = Promise.resolve();
    const serialReader = (path: string): Promise<unknown> => {
      const result = queue.then(() => readJson(path));
      queue = result.then(() => undefined);
      return result;
    };
    const sequential = await resolveStylePackDocuments(manifest, serialReader);
    const concurrent = await resolveStylePackDocuments(manifest, readJson);
    expect(concurrent.hash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(concurrent).toStrictEqual(sequential);
    expect(Object.keys(concurrent.archstyles)).toEqual(Object.keys(concurrent.root.styles));
    expect(Object.keys(concurrent.materials)).toEqual(Object.keys(concurrent.root.materials));
    expect(concurrent.assets).toEqual(concurrent.root.assets);
  }, 30_000); // Serial reads of the full pack can exceed 5 s under parallel test load.

  it('reads documents concurrently, at most 64 at a time, and each only once', async () => {
    let inFlight = 0;
    let peak = 0;
    const reads = new Map<string, number>();
    const reader = async (path: string): Promise<unknown> => {
      reads.set(path, (reads.get(path) ?? 0) + 1);
      inFlight++;
      peak = Math.max(peak, inFlight);
      // Hold the slot while the other readers start. A timer here cost a tick per batch of
      // documents (16 then), over 5 s on Windows once the pack passed 5,000.
      await turn();
      inFlight--;
      return readJson(path);
    };
    await resolveStylePackDocuments(await readJson('stylepack.json'), reader);
    // The bound is wide so the pack reader's own limit decides what reaches the network
    // (stylepack.ts, READ_CONCURRENCY): an unzipped pack fetches 24 files at a time.
    expect(peak).toBeGreaterThan(16);
    expect(peak).toBeLessThanOrEqual(64);
    expect([...reads.values()].every((count) => count === 1)).toBe(true);
  }, 30_000); // ~5,200 documents since 2026-12-02: 3.6 s alone, over 5 s in a full run.

  it('resolves the same pack without reading a sidecar when assets are listed', async () => {
    const manifest = (await readJson('stylepack.json')) as { assets: Record<string, string> };
    const sidecars = new Set(Object.values(manifest.assets));
    expect(sidecars.size).toBeGreaterThan(0);
    const read: string[] = [];
    const reader = (path: string): Promise<unknown> => {
      read.push(path);
      return readJson(path);
    };
    const listed = await resolveStylePackDocuments(manifest, reader, { assets: 'listed' });
    expect(read.filter((path) => sidecars.has(path))).toEqual([]);
    // Sidecars only ever contribute their paths, so nothing differs, hash included, but the
    // notices that an asset is named by no style, which a runtime has no reader for.
    const whole = await resolveStylePackDocuments(manifest, readJson);
    const unusedAsset = (warning: string): boolean =>
      warning.startsWith('/assets/') && warning.includes('never referenced');
    expect(listed.warnings.some(unusedAsset)).toBe(false);
    expect(listed).toStrictEqual({
      ...whole,
      warnings: whole.warnings.filter((warning) => !unusedAsset(warning)),
    });
  }, 30_000);

  it('checks a sidecar read later against the id the manifest gives it', async () => {
    const manifest = (await readJson('stylepack.json')) as { assets: Record<string, string> };
    const [id, path] = Object.entries(manifest.assets)[0] as [string, string];
    const doc = (await readJson(path)) as { id: string };
    expect(checkAssetSidecar(doc, id, path).id).toBe(id);
    expect(() => checkAssetSidecar({ ...doc, id: `${id}-other` }, id, path)).toThrow(
      `declares id "${id}-other"`,
    );
    expect(() => checkAssetSidecar({ format: 'molen/asset@1' }, id, path)).toThrow(`asset "${id}"`);
  });

  it('reports the first failure in manifest order, not the first to finish', async () => {
    const root = (await readJson('stylepack.json')) as { styles: Record<string, string> };
    const [first, second] = Object.values(root.styles) as [string, string];
    const reader = async (path: string): Promise<unknown> => {
      // The later document fails first; the error must still name the earlier one.
      if (path === first) {
        await delay(20);
        throw new Error(`cannot read ${path}`);
      }
      if (path === second) throw new Error(`cannot read ${path}`);
      return readJson(path);
    };
    await expect(resolveStylePackDocuments(root, reader)).rejects.toThrow(`cannot read ${first}`);
  });
});
