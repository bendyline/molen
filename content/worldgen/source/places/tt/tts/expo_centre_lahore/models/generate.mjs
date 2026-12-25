/** Compile authored geometry to a reproducible portable GLB and check its metadata. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  encodeGlb,
  MeshBufferBuilder,
} from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { createArchitecturalSurfaceAuthoring } from '../../../../../../../../packages/worldgen/scripts/architectural-surface-authoring.mjs';
import { validateAuthoredMesh } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { biomeJson } from '../../../../../../../../packages/worldgen/scripts/format-json.mjs';
import {
  hashBytes,
  writeIndex,
} from '../../../../../../../../packages/worldgen/scripts/structure-model-files.mjs';
import {
  buildDistrict,
  buildMaster,
  buildSkyline,
  buildStreet,
  surfaces,
} from './lahore-expo-halls.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = 'content/worldgen/source/places/tt/tts/expo_centre_lahore';
const check = process.argv.includes('--check');
const read = (name) => readFile(resolve(dir, name));
const [spec, source] = await Promise.all(
  ['spec.json', 'source.json'].map(async (name) => JSON.parse(await read(name))),
);
const sourceModel = source.files.models[0];
const meshFor = (build, maxTriangles) => {
  const authoring = createArchitecturalSurfaceAuthoring(surfaces);
  const builder = new MeshBufferBuilder();
  build(authoring.wrap(builder));
  const mesh = builder.finalize();
  validateAuthoredMesh(mesh, spec.id);
  assert(
    mesh.triangleCount > 0 && mesh.triangleCount <= maxTriangles,
    `${spec.id}: ${mesh.triangleCount} triangles exceeds ${maxTriangles}`,
  );
  return { mesh, materials: authoring.materials(mesh.groups) };
};
const { mesh, materials } = meshFor(buildMaster, 16000);
const skyline = meshFor(buildSkyline, 1000).mesh.triangleCount;
const district = meshFor(buildDistrict, 4000).mesh.triangleCount;
const street = meshFor(buildStreet, 16000).mesh.triangleCount;
const master = Buffer.from(encodeGlb(mesh, materials, spec.title));
const sha256 = hashBytes(master);
const gltf = JSON.parse(master.toString('utf8', 20, 20 + master.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, 'Use shared surface graphs and portable local materials');

const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert(min[1] < 0 && min[1] >= -2.45, 'Source model plinths must reach beneath authored grade');
assert(
  Math.abs(max[1] - (spec.sourceFacts.reportedHallHeightMeters + 1.47)) < 0.1,
  'Hall 1 ridge must reach the nominal published height above its floor',
);
const oldMaster = await read(sourceModel.path).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (oldMaster && sourceModel.sha256) {
  assert.equal(hashBytes(oldMaster), sourceModel.sha256, 'Preserve artist-edited source');
}
sourceModel.sha256 = sha256;
spec.visualBrief =
  'Two silver-brown tent halls turned against each other: each roof falls from a high ridge to a low eave and white braces on dark fins carry its slope on to the ground. Glazed boxes break the slope, a white zigzag truss rides the ridge, and Hall 2 has a wide glass entrance hall.';
spec.limitations = [
  'The garden side follows an openly licensed photograph; the outer side repeats its braces and glazed boxes. Hall interiors, signs and the letters on the ridge are left out.',
  'Heights inside the published 23 m are read from that photograph, and floor heights from open terrain.',
];
spec.size = max.map((value, i) => value - min[i]);
spec.actualBounds = { min, max };
spec.sharedSurfaces = materials.flatMap(({ sharedSurface }) =>
  sharedSurface ? [sharedSurface] : [],
);
spec.runtimeLodOverlay.surfaces = surfaces;
for (const level of Object.values(spec.runtimeLodOverlay.authoredLevels)) level.surfaces = surfaces;
spec.mesh = {
  triangles: mesh.triangleCount,
  vertices: mesh.vertexCount,
  materials: mesh.groups.length,
  bytes: master.length,
  sha256,
};

const outputs = [
  [sourceModel.path, master, oldMaster],
  ['spec.json', Buffer.from(biomeJson(spec, `${sourcePath}/spec.json`)), await read('spec.json')],
  [
    'source.json',
    Buffer.from(biomeJson(source, `${sourcePath}/source.json`)),
    await read('source.json'),
  ],
];
for (const [name, bytes, old] of outputs) {
  if (check) assert(old?.equals(bytes), `${name} differs from the deterministic build`);
  else if (!old?.equals(bytes)) await writeIndex(resolve(dir, name), bytes);
}
console.log(
  `${spec.id}: ${mesh.triangleCount} master, ${district} district, ${street} street, ${skyline} skyline triangles. ${sha256}`,
);
