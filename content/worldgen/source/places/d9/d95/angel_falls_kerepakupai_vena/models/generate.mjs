import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeGlb } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { validateAuthoredMesh } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  hashBytes,
  readOptionalJson,
  writeIndex,
} from '../../../../../../../../packages/worldgen/scripts/structure-model-files.mjs';
import { raw, surfaces } from './building.mjs';
import { FineMesh } from './fine-mesh.mjs';

/**
 * Writes source.glb, the master the World draws up close as it stands: the closeup of building.mjs in a
 * FineMesh, and the drawn rock (rock-texture.mjs) on its walls, which no other level carries.
 */
const REF = 'palette:#ffffff';
const dir = dirname(fileURLToPath(import.meta.url));
const specPath = resolve(dir, '../spec.json');
const sourcePath = resolve(dir, '../source.json');
const master = resolve(dir, 'source.glb');
const [spec, source, rockColor, rockNormal] = await Promise.all([
  readOptionalJson(specPath),
  readOptionalJson(sourcePath),
  readFile(resolve(dir, 'rock-color.jpg')),
  readFile(resolve(dir, 'rock-normal.jpg')),
]);

const fine = new FineMesh(
  Object.fromEntries(Object.entries(surfaces).map(([name, { slot }]) => [name, slot])),
  REF,
);
raw.closeup(fine);
const mesh = fine.finalize();
validateAuthoredMesh(mesh, spec.assetId);
const materials = mesh.groups.map(({ slot }) => {
  const surface = Object.values(surfaces).find((entry) => entry.slot === slot);
  return {
    name: surface.name ?? 'Roraima sandstone',
    roughness: surface.roughness,
    ...(surface.alphaMode ? { alphaMode: surface.alphaMode } : {}),
    ...(surface.baseColorFactor ? { baseColorFactor: surface.baseColorFactor } : {}),
  };
});

/** The GLB with the two pictures of the rock added to its first material. */
function withRock(input) {
  const aligned = (n) => (n + 3) & ~3;
  const jsonLength = input.readUInt32LE(12);
  const doc = JSON.parse(input.subarray(20, 20 + jsonLength).toString());
  const body = input.subarray(28 + jsonLength);
  const parts = [body];
  let length = body.length;
  const add = (bytes, name) => {
    doc.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: bytes.length });
    parts.push(bytes, Buffer.alloc(aligned(bytes.length) - bytes.length));
    length += aligned(bytes.length);
    return { name, mimeType: 'image/jpeg', bufferView: doc.bufferViews.length - 1 };
  };
  doc.images = [add(rockColor, 'Drawn sandstone'), add(rockNormal, 'Drawn sandstone, relief')];
  doc.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }];
  doc.textures = [
    { source: 0, sampler: 0 },
    { source: 1, sampler: 0 },
  ];
  const [rock] = doc.materials;
  rock.pbrMetallicRoughness.baseColorTexture = { index: 0 };
  rock.normalTexture = { index: 1 };
  doc.buffers[0].byteLength = length;
  const json = Buffer.from(JSON.stringify(doc));
  const space = Buffer.alloc(aligned(json.length) - json.length, 0x20);
  const header = Buffer.alloc(20);
  const second = Buffer.alloc(8);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + json.length + space.length + length, 8);
  header.writeUInt32LE(json.length + space.length, 12);
  header.writeUInt32LE(0x4e4f534a, 16);
  second.writeUInt32LE(length, 0);
  second.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([header, json, space, second, ...parts]);
}

const bytes = withRock(Buffer.from(encodeGlb(mesh, materials, spec.title)));
const sha256 = hashBytes(bytes);
const min = [Infinity, Infinity, Infinity],
  max = [-Infinity, -Infinity, -Infinity];
for (const [i, value] of mesh.positions.entries()) {
  min[i % 3] = Math.min(min[i % 3], value);
  max[i % 3] = Math.max(max[i % 3], value);
}
const metrics = {
  actualBounds: { min, max },
  size: max.map((value, axis) => value - min[axis]),
  mesh: {
    triangles: mesh.triangleCount,
    vertices: mesh.vertexCount,
    materials: materials.length,
    bytes: bytes.length,
    sha256,
  },
  sharedSurfaces: [],
};
const model = source.files.models[0];
if (process.argv.includes('--check')) {
  assert((await readFile(master)).equals(bytes));
  assert.equal(model.sha256, sha256);
  for (const [key, value] of Object.entries(metrics)) assert.deepEqual(spec[key], value);
} else {
  const save = (path, value) => writeIndex(path, `${JSON.stringify(value, null, 2)}\n`);
  await writeIndex(master, bytes);
  if (model.sha256 !== sha256) {
    model.sha256 = sha256;
    await save(sourcePath, source);
  }
  if (
    Object.keys(metrics).some((key) => JSON.stringify(spec[key]) !== JSON.stringify(metrics[key]))
  )
    await save(specPath, { ...spec, ...metrics });
}
console.log(`${spec.id}: ${mesh.triangleCount} triangles, ${bytes.length} bytes, ${sha256}`);
