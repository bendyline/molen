import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Run from the repository root. Use a separate output directory so no source fixture is overwritten.
const args = process.argv.slice(2);
assert.equal(
  args.length,
  2,
  'Usage: node reproduce.mjs <original Las Vegas package directory> <separate output directory>',
);
const [source, output] = args.map((p) => resolve(p));
assert.notEqual(source, output);
const requireHere = createRequire(resolve('examples/world-explorer/package.json'));
const { writePmtilesArchive } = await import(
  pathToFileURL(requireHere.resolve('@bendyline/molen-terrain/kernel')).href
);
const { PMTiles, tileIdToZxy } = requireHere('pmtiles');
const digest = (bytes) => `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
const parse = (bytes) => JSON.parse(bytes.toString('utf8'));
const pretty = (value) => Buffer.from(`${JSON.stringify(value, null, 2)}\n`);
const [plan, manifest, world, sourceText, rightsText] = await Promise.all([
  readFile(resolve(import.meta.dirname, 'update.json')).then(parse),
  readFile(resolve(source, 'terrain-package.json')).then(parse),
  readFile(resolve(source, 'world.pmtiles')),
  readFile(resolve(source, 'SOURCES.json')).then(parse),
  readFile(resolve(source, 'LICENSES.md'), 'utf8'),
]);
assert.equal(plan.format, 'molen/las-vegas-north-strip-terrain-update@1');
assert.equal(
  digest(world),
  plan.upstream.archiveHash,
  'Upstream archive changed since the geographic review',
);
assert.equal(manifest.name, 'Las Vegas, Nevada');
assert.equal(manifest.features.source.path, 'world.pmtiles');
assert.equal(manifest.tileMatrix.maxLevel, 15);
const correction = await readFile(resolve(import.meta.dirname, plan.fontainebleau.overrideFile));
assert.equal(digest(correction), plan.fontainebleau.overrideHash);

function archiveOf(bytes) {
  const hash = digest(bytes);
  return new PMTiles({
    getKey: () => hash,
    getBytes: async (offset, size) => ({
      data: Uint8Array.from(bytes.subarray(offset, offset + size)).buffer,
    }),
  });
}
async function indexedByAddress(archive) {
  const h = await archive.getHeader();
  assert.equal(h.tileCompression, 2);
  const directory = await archive.cache.getDirectory(
    archive.source,
    h.rootDirectoryOffset,
    h.rootDirectoryLength,
    h,
  );
  assert(directory.every((row) => row.runLength > 0));
  const addresses = directory.flatMap((row) =>
    Array.from({ length: row.runLength }, (_, i) => {
      const xyz = tileIdToZxy(row.tileId + i);
      return [xyz.join('/'), { xyz, offset: h.tileDataOffset + row.offset, length: row.length }];
    }),
  );
  return { h, addresses: new Map(addresses) };
}
const [upstream, patch] = [archiveOf(world), archiveOf(correction)];
const [{ h, addresses }, overrides] = await Promise.all([
  indexedByAddress(upstream),
  indexedByAddress(patch),
]);
const replacements = new Map();
for (const { z, x, y, before, after } of plan.fontainebleau.changedTiles) {
  const key = [z, x, y].join('/');
  const edge = overrides.addresses.get(key);
  assert(edge && addresses.has(key), key);
  const [oldTile, newTile] = await Promise.all([upstream.getZxy(z, x, y), patch.getZxy(z, x, y)]);
  assert.equal(digest(new Uint8Array(oldTile.data)), before, key);
  assert.equal(digest(new Uint8Array(newTile.data)), after, key);
  replacements.set(key, correction.subarray(edge.offset, edge.offset + edge.length));
}
assert.equal(replacements.size, overrides.addresses.size);
const worldTiles = [...addresses].map(([key, edge]) => {
  const [z, x, y] = edge.xyz;
  return {
    z,
    x,
    y,
    data: replacements.get(key) ?? world.subarray(edge.offset, edge.offset + edge.length),
  };
});
const patched = writePmtilesArchive(worldTiles, {
  tileType: 'mvt',
  tileCompression: 'gzip',
  metadata: await upstream.getMetadata(),
  bounds: [h.minLon, h.minLat, h.maxLon, h.maxLat],
  center: [h.centerLon, h.centerLat, h.centerZoom],
});
assert.equal(digest(patched), plan.fontainebleau.resultHash);

function protobufFields(bytes) {
  const fields = [];
  let offset = 0;
  const read = () => {
    let n = 0,
      factor = 1;
    while (offset < bytes.length) {
      const b = bytes[offset++];
      n += (b & 127) * factor;
      if (b < 128) return n;
      factor *= 128;
    }
    throw new Error('Unexpected end of a vector layer');
  };
  while (offset < bytes.length) {
    const start = offset,
      tag = read(),
      wire = tag % 8;
    let content;
    if (wire === 2) {
      const size = read();
      const startContent = offset;
      offset += size;
      content = bytes.subarray(startContent, offset);
    } else if (wire === 0) read();
    else if (wire === 1) offset += 8;
    else if (wire === 5) offset += 4;
    else throw new Error(`Unexpected vector field wire type ${wire}`);
    assert(offset <= bytes.length);
    fields.push({ id: tag >> 3, serialized: bytes.subarray(start, offset), content });
  }
  return fields;
}
const layerNames = new Set(['buildings', 'building', 'pois', 'poi']);
const detailTiles = await Promise.all(
  plan.encore.children.map(async ([x, y]) => {
    const z = plan.encore.level;
    const { data } = await upstream.getZxy(z, x, y);
    const layers = protobufFields(new Uint8Array(data)).filter((field) => {
      if (field.id !== 3) return false;
      const named = protobufFields(field.content).find((f) => f.id === 1);
      return named && layerNames.has(Buffer.from(named.content).toString('utf8'));
    });
    assert(layers.length);
    return { z, x, y, data: Uint8Array.from(Buffer.concat(layers.map((l) => l.serialized))) };
  }),
);
const detail = writePmtilesArchive(detailTiles, {
  bounds: plan.encore.outputBounds,
  tileType: 'mvt',
});
assert.equal(digest(detail), plan.encore.outputHash);

const sources = {
  ...sourceText,
  regionalUpdate: {
    id: 'las-vegas-north-strip',
    source: plan.upstream.providerUrl,
    license: plan.license,
    landmarkGeographicControls: {
      fontainebleau: plan.fontainebleau.OSM,
      roof: plan.fontainebleau.roof,
      genericRoofHeightM: plan.fontainebleau.nominalClearance,
      encore: plan.encore.sourceWays,
    },
    changedVectorTiles: plan.fontainebleau.changedTiles,
    buildingDetail: {
      level: plan.encore.level,
      file: plan.encore.outputName,
      coverageZ14: [plan.encore.parentAt14],
    },
  },
};
const rights = [
  rightsText.trimEnd(),
  '',
  '## North Strip detail update',
  '',
  'The four 15-level detail tiles and the four replaced base tiles retain their OpenStreetMap and',
  'Protomaps attribution and ODbL 1.0 terms. The two private approaches to Avenue Fontainebleau',
  'come from versioned OpenStreetMap ways 1232331978 and 1418135382. The roof uses the independently',
  'mapped way 1418135381. The canopy is a generic height approximation and does not state a surveyed',
  'or posted vehicle clearance. The Encore detail extracts only the existing building and POI layers.',
  'Exact source identities and tile digests are in SOURCES.json.',
  '',
].join('\n');
const contents = new Map([
  ['world.pmtiles', patched],
  [plan.encore.outputName, detail],
  ['SOURCES.json', pretty(sources)],
  ['LICENSES.md', Buffer.from(rights)],
]);
for (const f of manifest.files)
  if (!contents.has(f.path)) {
    const bytes = await readFile(resolve(source, f.path));
    assert.equal(digest(bytes), `sha256:${f.sha256}`);
    contents.set(f.path, bytes);
  }
const files = [...manifest.files.map((x) => x.path), plan.encore.outputName].map((path) => {
  const bytes = contents.get(path);
  return { path, bytes: bytes.length, sha256: digest(bytes).slice(7) };
});
const candidate = {
  ...manifest,
  features: {
    ...manifest.features,
    buildingDetail: {
      source: { kind: 'pmtiles', path: plan.encore.outputName },
      level: plan.encore.level,
    },
  },
  provenance: {
    ...manifest.provenance,
    sources: [
      ...manifest.provenance.sources,
      {
        id: 'openstreetmap-north-strip',
        release:
          'Reviewed Encore tower and casino, Avenue Fontainebleau ways 1232331978 v8, 1418135382 v6 and roof 1418135381 v1',
      },
    ],
  },
  files,
};
contents.set('terrain-package.json', pretty(candidate));
await mkdir(output, { recursive: false });
for (const [name, bytes] of contents) await writeFile(resolve(output, name), bytes, { flag: 'wx' });
console.log(
  JSON.stringify({
    output,
    payloadsChanged: replacements.size,
    unchangedPayloads: addresses.size - replacements.size,
    world: digest(patched),
    buildingDetail: digest(detail),
    descriptor: digest(contents.get('terrain-package.json')),
  }),
);
