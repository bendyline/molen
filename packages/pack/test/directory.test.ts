import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createBlockCache, createMemoryByteStore } from '../src/block-cache';
import { createPack, type PackFile } from '../src/build';
import { cachingRangeReader } from '../src/cache-adapters';
import { HOSTED_ZIP_BELOW, hostedVersionDir, hostPacks, recordInPackIndex } from '../src/node';
import { isDirectoryPackUrl, openDirectoryPack, openPack, PackIntegrityError } from '../src/pack';
import { urlRangeReader } from '../src/source';
import { encode, sampleFiles } from './helpers';

const temps: string[] = [];
async function temp(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'molen-pack-dir-'));
  temps.push(dir);
  return dir;
}
afterEach(async () => {
  for (const dir of temps.splice(0)) await rm(dir, { recursive: true, force: true });
});

const CDN = 'https://cdn.test/';

/** Built zips plus their index, the way a release writes them. */
async function builtPacks(files: PackFile[] = sampleFiles()): Promise<string> {
  const dir = await temp();
  const built = await createPack(files, { id: 'example.pack', version: '1.0.0' });
  const file = 'example.pack-0001.zip';
  await writeFile(join(dir, file), built.bytes);
  return recordInPackIndex(dir, 'example.pack', {
    version: '1.0.0',
    file,
    contentHash: built.manifest.contentHash,
    size: built.bytes.length,
  });
}

/** A static host over `root`: plain GETs and single byte ranges, like a CDN or R2. */
function cdn(root: string): typeof fetch & { requests: string[] } {
  const requests: string[] = [];
  const handler = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = new URL(String(input));
    requests.push(url.pathname);
    let bytes: Uint8Array;
    try {
      bytes = new Uint8Array(await readFile(join(root, decodeURIComponent(url.pathname))));
    } catch {
      return new Response('not found', { status: 404 });
    }
    const range = new Headers(init?.headers).get('range')?.match(/^bytes=(\d+)-(\d+)$/);
    if (range === undefined || range === null) return new Response(bytes, { status: 200 });
    const start = Number(range[1]);
    const end = Number(range[2]);
    return new Response(bytes.slice(start, end + 1), {
      status: 206,
      headers: { 'content-range': `bytes ${start}-${end}/${bytes.length}`, etag: '"v1"' },
    });
  };
  return Object.assign(handler as typeof fetch, { requests });
}

describe('unzipped packs', () => {
  it('recognizes a manifest URL', () => {
    expect(isDirectoryPackUrl('https://cdn.test/_a/molen.sky/405f4d03dd0f/molen-pack.json')).toBe(
      true,
    );
    expect(isDirectoryPackUrl('packs/molen.sky/1/molen-pack.json?v=2')).toBe(true);
    expect(isDirectoryPackUrl('https://cdn.test/packs/molen.sky-405f4d03dd0f.zip')).toBe(false);
    expect(isDirectoryPackUrl('https://cdn.test/molen-pack.json.zip')).toBe(false);
  });

  it('publishes versioned directories that read back byte for byte', async () => {
    const out = await temp();
    const hosted = await hostPacks(await builtPacks(), { outDir: out, zipBelow: 0 });
    const entry = hosted.index.packs['example.pack'];
    if (entry === undefined) throw new Error('example.pack is not in the hosted index');
    const version = hostedVersionDir(entry.contentHash);
    expect(entry.file).toBe(`example.pack/${version}/molen-pack.json`);
    expect(hosted.written).toEqual(['example.pack']);
    expect(JSON.parse(await readFile(join(out, 'index.json'), 'utf8'))).toEqual(hosted.index);

    // Every file is loose: the zip's solid blocks are gone, the contentHash is unchanged.
    const manifest = JSON.parse(await readFile(join(out, entry.file), 'utf8'));
    expect(manifest.blocks).toEqual({});
    expect(Object.values(manifest.entries).some((e) => 'block' in (e as object))).toBe(false);
    expect(entry.size).toBe((await readFile(join(out, entry.file))).length);

    const fetch = cdn(out);
    const pack = await openPack(new URL(entry.file, CDN), {
      fetch,
      integrity: 'sha256',
      expect: { contentHash: entry.contentHash },
    });
    expect(pack.paths()).toEqual(
      sampleFiles()
        .map((f) => f.path)
        .sort(),
    );
    for (const file of sampleFiles()) {
      expect(new Uint8Array(await pack.readBytes(file.path))).toEqual(file.bytes);
    }
    // One request per non-empty file, then reads come from the pack's cache.
    const before = fetch.requests.length;
    await pack.readText('NOTICE.md');
    expect(fetch.requests.length).toBe(before);
    expect(fetch.requests).not.toContain(`/example.pack/${version}/models/roadster/empty.bin`);
    pack.close();
  });

  it('skips version directories that are already complete', async () => {
    const out = await temp();
    const index = await builtPacks();
    await hostPacks(index, { outDir: out, zipBelow: 0 });
    const again = await hostPacks(index, { outDir: out, zipBelow: 0 });
    expect(again.written).toEqual([]);
    expect(again.reused).toEqual(['example.pack']);
  });

  it('rewrites a version directory whose manifest was never written', async () => {
    const out = await temp();
    const index = await builtPacks();
    const first = await hostPacks(index, { outDir: out, zipBelow: 0 });
    const file = first.index.packs['example.pack']?.file as string;
    await rm(join(out, file));
    const again = await hostPacks(index, { outDir: out, zipBelow: 0 });
    expect(again.written).toEqual(['example.pack']);
    expect((await readFile(join(out, file))).length).toBeGreaterThan(0);
  });

  it('publishes only the packs asked for', async () => {
    const out = await temp();
    const hosted = await hostPacks(await builtPacks(), { outDir: out, include: () => false });
    expect(hosted.index.packs).toEqual({});
  });

  it('escapes each path segment when fetching', async () => {
    const out = await temp();
    const files = [{ path: 'docs/a b#c.txt', bytes: encode('spaced') }];
    const hosted = await hostPacks(await builtPacks(files), { outDir: out, zipBelow: 0 });
    const entry = hosted.index.packs['example.pack'] as { file: string };
    const pack = await openPack(new URL(entry.file, CDN), { fetch: cdn(out) });
    expect(await pack.readText('docs/a b#c.txt')).toBe('spaced');
  });

  it('fails a file whose bytes do not match the manifest', async () => {
    const out = await temp();
    const hosted = await hostPacks(await builtPacks(), { outDir: out, zipBelow: 0 });
    const entry = hosted.index.packs['example.pack'] as { file: string };
    const dir = join(out, entry.file, '..');
    await writeFile(join(dir, 'NOTICE.md'), 'tampered');
    const short = await openPack(new URL(entry.file, CDN), { fetch: cdn(out) });
    await expect(short.readText('NOTICE.md')).rejects.toThrow();
    const notice = sampleFiles().find((f) => f.path === 'NOTICE.md') as PackFile;
    await writeFile(join(dir, 'NOTICE.md'), new Uint8Array(notice.bytes.length));
    const checked = await openPack(new URL(entry.file, CDN), {
      fetch: cdn(out),
      integrity: 'sha256',
    });
    await expect(checked.readText('NOTICE.md')).rejects.toBeInstanceOf(PackIntegrityError);
  });

  it('refuses a manifest with solid blocks and a mismatched contentHash', async () => {
    const out = await temp();
    const built = await createPack(sampleFiles(), { id: 'example.pack', version: '1.0.0' });
    expect(Object.keys(built.manifest.blocks).length).toBeGreaterThan(0);
    await writeFile(join(out, 'molen-pack.json'), JSON.stringify(built.manifest));
    await expect(
      openDirectoryPack(new URL('molen-pack.json', CDN), { fetch: cdn(out) }),
    ).rejects.toThrow(/solid blocks/);

    const hosted = await hostPacks(await builtPacks(), { outDir: out, zipBelow: 0 });
    const entry = hosted.index.packs['example.pack'] as { file: string };
    await expect(
      openDirectoryPack(new URL(entry.file, CDN), {
        fetch: cdn(out),
        expect: { contentHash: `sha256:${'0'.repeat(64)}` },
      }),
    ).rejects.toThrow(/expected sha256:0000/);
  });

  it('reads 24 files at once by default, or the concurrency asked for', async () => {
    const out = await temp();
    const docs = Array.from({ length: 60 }, (_, i) => ({
      path: `docs/d${i}.json`,
      bytes: encode(JSON.stringify({ i })),
    }));
    const hosted = await hostPacks(await builtPacks([...sampleFiles(), ...docs]), {
      outDir: out,
      zipBelow: 0,
    });
    const entry = hosted.index.packs['example.pack'] as { file: string };
    /** The CDN with each file's response held a moment, counting requests in flight. */
    const slow = (): typeof fetch & { peak: number } => {
      const inner = cdn(out);
      let active = 0;
      const counted = Object.assign(
        (async (input: RequestInfo | URL, init?: RequestInit) => {
          if (String(input).endsWith('molen-pack.json')) return inner(input, init);
          active++;
          counted.peak = Math.max(counted.peak, active);
          await new Promise((resolve) => setTimeout(resolve, 5));
          try {
            return await inner(input, init);
          } finally {
            active--;
          }
        }) as typeof fetch,
        { peak: 0 },
      );
      return counted;
    };
    const readAll = async (pack: Awaited<ReturnType<typeof openDirectoryPack>>): Promise<void> => {
      await Promise.all(docs.map((doc) => pack.readJson(doc.path)));
    };
    const byDefault = slow();
    await readAll(await openDirectoryPack(new URL(entry.file, CDN), { fetch: byDefault }));
    expect(byDefault.peak).toBe(24);
    const asked = slow();
    await readAll(
      await openDirectoryPack(new URL(entry.file, CDN), { fetch: asked, concurrency: 4 }),
    );
    expect(asked.peak).toBe(4);
  });

  it('opens a manifest a newer molen wrote, leaving out the keys it does not know', async () => {
    const out = await temp();
    const hosted = await hostPacks(await builtPacks(), { outDir: out, zipBelow: 0 });
    const entry = hosted.index.packs['example.pack'] as { file: string; contentHash: string };
    const path = join(out, entry.file);
    const manifest = JSON.parse(await readFile(path, 'utf8')) as Record<string, unknown>;
    const entries = manifest.entries as Record<string, Record<string, unknown>>;
    (entries['NOTICE.md'] as Record<string, unknown>).compressedWith = 'none';
    await writeFile(path, JSON.stringify({ ...manifest, publishedBy: 'molen 9.9.9' }));
    const notices: string[] = [];
    const pack = await openDirectoryPack(new URL(entry.file, CDN), {
      fetch: cdn(out),
      expect: { contentHash: entry.contentHash },
      onNotice: (message) => notices.push(message),
    });
    expect(pack.manifest).not.toHaveProperty('publishedBy');
    expect(await pack.readText('NOTICE.md')).toContain('Example content');
    expect(notices).toHaveLength(1);
    expect(notices[0]).toMatch(/\/publishedBy/);
    expect(notices[0]).toMatch(/\/entries\/NOTICE\.md\/compressedWith/);
    // A tool checking packs it built can still refuse them.
    await expect(
      openDirectoryPack(new URL(entry.file, CDN), { fetch: cdn(out), unknownKeys: 'reject' }),
    ).rejects.toThrow(/unknown key/);
    // A newer manifest format is a change an older engine would misread: it still fails.
    await writeFile(path, JSON.stringify({ ...manifest, format: 'molen/pack@2' }));
    await expect(openDirectoryPack(new URL(entry.file, CDN), { fetch: cdn(out) })).rejects.toThrow(
      /invalid pack manifest/,
    );
  });

  it('reports a missing manifest as an HTTP error', async () => {
    const out = await temp();
    await expect(
      openDirectoryPack(new URL('missing/molen-pack.json', CDN), { fetch: cdn(out) }),
    ).rejects.toThrow(/404/);
  });
});

describe('hosted zips', () => {
  it('publishes a small pack as its zip, read whole in one request', async () => {
    const out = await temp();
    const index = await builtPacks();
    const zip = await readFile(join(dirname(index), 'example.pack-0001.zip'));
    expect(zip.length).toBeLessThanOrEqual(HOSTED_ZIP_BELOW);
    const hosted = await hostPacks(index, { outDir: out });
    const entry = hosted.index.packs['example.pack'];
    if (entry === undefined) throw new Error('example.pack is not in the hosted index');
    const version = hostedVersionDir(entry.contentHash);
    expect(entry.file).toBe(`example.pack/${version}/example.pack-0001.zip`);
    expect(entry.size).toBe(zip.length);
    expect(hosted.zipped).toEqual(['example.pack']);
    expect(hosted.written).toEqual(['example.pack']);
    expect(await readFile(join(out, entry.file))).toEqual(zip);

    // Every file, however many, from one request.
    const fetch = cdn(out);
    const pack = await openPack(new URL(entry.file, CDN), {
      fetch,
      sizeHint: entry.size,
      integrity: 'sha256',
      expect: { contentHash: entry.contentHash },
    });
    for (const file of sampleFiles()) {
      expect(new Uint8Array(await pack.readBytes(file.path))).toEqual(file.bytes);
    }
    expect(fetch.requests).toEqual([`/${entry.file}`]);
    pack.close();
  });

  it('opens a hosted zip from cached bytes after one request', async () => {
    const out = await temp();
    const hosted = await hostPacks(await builtPacks(), { outDir: out });
    const entry = hosted.index.packs['example.pack'] as { file: string; size: number };
    const archive = { key: 'example.pack', url: new URL(entry.file, CDN).href, size: entry.size };
    const store = createMemoryByteStore();
    const fetch = cdn(out);
    const open = async (cache = createBlockCache(store)) =>
      openPack(
        cachingRangeReader(urlRangeReader(archive.url, { ...archive, fetch }), cache, archive),
      );

    const cache = createBlockCache(store);
    const first = await open(cache);
    for (const file of sampleFiles()) await first.readBytes(file.path);
    expect(fetch.requests).toEqual([`/${entry.file}`]);
    await cache.flush();

    const again = await open();
    for (const file of sampleFiles()) {
      expect(new Uint8Array(await again.readBytes(file.path))).toEqual(file.bytes);
    }
    expect(fetch.requests).toHaveLength(1);
  });

  it('unzips a pack whose zip is larger than zipBelow', async () => {
    const index = await builtPacks();
    const size = (await readFile(join(dirname(index), 'example.pack-0001.zip'))).length;
    const atLimit = await hostPacks(index, { outDir: await temp(), zipBelow: size });
    expect(atLimit.index.packs['example.pack']?.file).toMatch(/\.zip$/);
    const over = await hostPacks(index, { outDir: await temp(), zipBelow: size - 1 });
    expect(over.index.packs['example.pack']?.file).toMatch(/\/molen-pack\.json$/);
    expect(over.zipped).toEqual([]);
  });

  it('keeps a large zip of mostly solid-blocked documents when zipSolidShare allows', async () => {
    // Many small text documents: built solid, nearly every file sits in a block.
    const documents: PackFile[] = Array.from({ length: 40 }, (_, i) => ({
      path: `docs/doc-${String(i).padStart(2, '0')}.json`,
      bytes: encode(JSON.stringify({ id: i, text: 'x'.repeat(200 + i) })),
    }));
    const index = await builtPacks(documents);
    const size = (await readFile(join(dirname(index), 'example.pack-0001.zip'))).length;
    const solid = await hostPacks(index, {
      outDir: await temp(),
      zipBelow: size - 1,
      zipSolidShare: 0.9,
    });
    expect(solid.index.packs['example.pack']?.file).toMatch(/\.zip$/);
    expect(solid.zipped).toEqual(['example.pack']);
    // The sample pack's files are mostly loose members: it still unzips at the same share.
    const loose = await builtPacks();
    const looseSize = (await readFile(join(dirname(loose), 'example.pack-0001.zip'))).length;
    const unzipped = await hostPacks(loose, {
      outDir: await temp(),
      zipBelow: looseSize - 1,
      zipSolidShare: 0.9,
    });
    expect(unzipped.index.packs['example.pack']?.file).toMatch(/\/molen-pack\.json$/);
  });

  it('keeps a published zip and rewrites a truncated one', async () => {
    const out = await temp();
    const index = await builtPacks();
    const first = await hostPacks(index, { outDir: out });
    const again = await hostPacks(index, { outDir: out });
    expect(again.written).toEqual([]);
    expect(again.reused).toEqual(['example.pack']);

    const file = join(out, first.index.packs['example.pack']?.file as string);
    const whole = await readFile(file);
    await writeFile(file, whole.subarray(0, whole.length - 10));
    const repaired = await hostPacks(index, { outDir: out });
    expect(repaired.written).toEqual(['example.pack']);
    expect(await readFile(file)).toEqual(whole);
  });

  it('refuses a zip whose contentHash the index does not match', async () => {
    const dir = await temp();
    const built = await createPack(sampleFiles(), { id: 'example.pack', version: '1.0.0' });
    await writeFile(join(dir, 'example.pack-0001.zip'), built.bytes);
    const index = await recordInPackIndex(dir, 'example.pack', {
      version: '1.0.0',
      file: 'example.pack-0001.zip',
      contentHash: `sha256:${'0'.repeat(64)}`,
      size: built.bytes.length,
    });
    await expect(hostPacks(index, { outDir: await temp() })).rejects.toThrow(
      /expected sha256:0000/,
    );
  });
});
