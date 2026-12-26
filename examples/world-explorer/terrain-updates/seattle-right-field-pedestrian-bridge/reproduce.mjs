import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = import.meta.dirname;
const args = process.argv.slice(2);
assert.equal(
  args.length,
  2,
  'Pass the exact Seattle regional package directory and a separate output directory.',
);
const [input, output] = args.map((p) => resolve(p));
assert.notEqual(input, output);
const digest = (x) => `sha256:${createHash('sha256').update(x).digest('hex')}`;
const read = (...p) => readFile(resolve(...p));
const parse = (b) => JSON.parse(b.toString('utf8'));
const req = createRequire(resolve('examples/world-explorer/package.json'));
const { writePmtilesArchive } = await import(
  pathToFileURL(req.resolve('@bendyline/molen-terrain/kernel')).href
);
const { PMTiles, tileIdToZxy } = req('pmtiles');
const [plan, source, prior, edits, finalManifest] = await Promise.all([
  read(kit, 'update.json').then(parse),
  read(input, 'world.pmtiles'),
  read(input, 'terrain-package.json'),
  read(kit, 'vector-tile-overrides.pmtiles'),
  read(kit, 'terrain-package.json'),
]);
assert.equal(digest(source), plan.archiveHash);
assert.equal(digest(prior), plan.baseDescriptorHash);
assert.equal(digest(edits), plan.overlayHash);
const open = (bytes) =>
  new PMTiles({
    getKey: () => digest(bytes),
    getBytes: async (offset, length) => ({
      data: Uint8Array.from(bytes.subarray(offset, offset + length)).buffer,
    }),
  });
async function tiles(blob) {
  const archive = open(blob),
    head = await archive.getHeader();
  assert.equal(head.tileCompression, 2);
  const dir = await archive.cache.getDirectory(
    archive.source,
    head.rootDirectoryOffset,
    head.rootDirectoryLength,
    head,
  );
  assert(dir.every((r) => r.runLength >= 1));
  const list = dir.flatMap((r) =>
    Array.from({ length: r.runLength }, (_, i) => {
      const xyz = tileIdToZxy(r.tileId + i);
      return [
        xyz.join('/'),
        {
          xyz,
          data: blob.subarray(
            head.tileDataOffset + r.offset,
            head.tileDataOffset + r.offset + r.length,
          ),
        },
      ];
    }),
  );
  return { archive, head, index: new Map(list) };
}
const [original, override] = await Promise.all([tiles(source), tiles(edits)]);
assert.equal(override.index.size, 1);
for (const { tile, before, after } of plan.changedTiles) {
  assert(original.index.has(tile) && override.index.has(tile), tile);
  const at = original.index.get(tile).xyz;
  assert.equal(digest(new Uint8Array((await original.archive.getZxy(...at)).data)), before, tile);
  assert.equal(digest(new Uint8Array((await override.archive.getZxy(...at)).data)), after, tile);
}
const h = original.head;
const patched = writePmtilesArchive(
  [...original.index].map(([key, v]) => {
    const [z, x, y] = v.xyz;
    return { z, x, y, data: override.index.get(key)?.data ?? v.data };
  }),
  {
    tileType: 'mvt',
    tileCompression: 'gzip',
    metadata: await original.archive.getMetadata(),
    bounds: [h.minLon, h.minLat, h.maxLon, h.maxLat],
    center: [h.centerLon, h.centerLat, h.centerZoom],
  },
);
assert.equal(digest(patched), plan.expectedWorldHash);
const files = parse(finalManifest).files;
await mkdir(output, { recursive: true });
for (const { path, bytes, sha256 } of files) {
  const data =
    path === 'world.pmtiles'
      ? patched
      : ['SOURCES.json', 'LICENSES.md'].includes(path)
        ? await read(kit, path)
        : await read(input, path);
  assert.equal(data.byteLength, bytes, path);
  assert.equal(digest(data), `sha256:${sha256}`, path);
  await writeFile(resolve(output, path), data, { flag: 'wx' });
}
await writeFile(resolve(output, 'terrain-package.json'), finalManifest, { flag: 'wx' });
console.log('Reproduced Seattle Right Field bridge station package.');
