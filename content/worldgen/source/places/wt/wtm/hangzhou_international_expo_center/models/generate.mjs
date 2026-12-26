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
} from './expo-garden-roof.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = 'content/worldgen/source/places/wt/wtm/hangzhou_international_expo_center';
const check = process.argv.includes('--check');
const read = (name) => readFile(resolve(dir, name));
const [spec, source] = await Promise.all(
  ['spec.json', 'source.json'].map(async (name) => JSON.parse(await read(name))),
);
const sourceModel = source.files.models[0];
const site = JSON.parse(await read('site-reference.json'));
const rights = JSON.parse(await read('reference-rights/sources.json'));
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
meshFor(buildStreet, 12000);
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
assert(min[1] <= 0 && min[1] >= -7, 'The footings must cover the site slope');
assert.equal(max[1], Math.fround(99.95));
const oldMaster = await read(sourceModel.path).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (oldMaster && sourceModel.sha256) {
  assert.equal(hashBytes(oldMaster), sourceModel.sha256, 'Preserve artist-edited source');
}
sourceModel.sha256 = sha256;
spec.size = max.map((value, i) => value - min[i]);
spec.actualBounds = { min, max };
spec.sharedSurfaces = materials.flatMap(({ sharedSurface }) =>
  sharedSurface ? [sharedSurface] : [],
);
spec.referenceCoordinate = { longitude: site.anchor[0], latitude: site.anchor[1] };
spec.visualBrief =
  'The original 2016 exposition complex: a wide podium with two storeys of slender cream columns before dark glass, a planted roof at 44 m, a silver ribbon that rises and dips over the gardens on white arches and falls over the south front, a glass dome under its round opening, and four wings with banded walls and tan sail-shaped roofs.';
spec.sourceFacts = {
  ...spec.sourceFacts,
  gardenTerraceHeightMeters: 44,
  livingRoomSphericalDiameterMeters: 60,
  livingRoomShellRiseMeters: 23.5,
  reportedTowerHeightMeters: 99.95,
};
spec.nativeAxes.note = site.axes;
spec.referencePages = rights.sources.map(({ url }) => url);
spec.geographicProposal = {
  status: 'preview',
  anchor: site.anchor,
  heading: site.heading,
  elevationMeters: site.elevation,
  groundModelY: 0,
  source: site.feature,
  sourceDocument: 'site-reference.json',
  note: site.basis,
};
spec.fidelityStatus = 'reviewed-medium-fi';
spec.limitations = [
  'Original 2016 public exterior with its roof planting, office wings and portico. The phase 2 halls and the separate pavilion at the southeast are not part of it.',
  'Wing heights, ribbon profile, arches and gallery rows are measured in photographs to about 3 m. The east side repeats the west side, and the south storey east of the ribbon is a plain estimate, because no open photograph shows them close.',
];
spec.qaCameras = [
  { name: 'west-galleries', position: [-560, 70, 150], lookAt: [-150, 32, -30], fov: 44 },
  { name: 'northwest-corner', position: [-430, 12, -262], lookAt: [-215, 44, -95], fov: 52 },
  { name: 'portico', position: [-262, 9, 214], lookAt: [-203, 20, 80], fov: 56 },
  { name: 'roof-garden-and-ribbon', position: [-330, 175, -215], lookAt: [-120, 40, -10], fov: 50 },
];
spec.runtimeLodOverlay.surfaces = surfaces;
spec.runtimeLodOverlay.authoredLevels = {
  district: { export: 'buildDistrict', errorMeters: 2.7, surfaces },
  street: { export: 'buildStreet', errorMeters: 1.6, surfaces },
  closeup: { export: 'buildMaster', errorMeters: 0, surfaces },
};
source.files.generators = [
  { id: 'master', path: 'models/generate.mjs' },
  { id: 'geometry', path: 'models/expo-garden-roof.mjs' },
  { id: 'alignment', path: 'models/alignment.mjs' },
];
if (!source.files.documents.includes('native-placement-review.json'))
  source.files.documents.push('native-placement-review.json');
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
  `${spec.id}: ${mesh.triangleCount} master, ${district} district, ${skyline} skyline triangles. ${sha256}`,
);
