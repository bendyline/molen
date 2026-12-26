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
import { buildDistrict, buildMaster, buildSkyline, surfaces } from './orbital-museum.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = 'content/worldgen/source/places/wt/wtq/shanghai_astronomy_museum';
const check = process.argv.includes('--check');
const read = (name) => readFile(resolve(dir, name));
const [spec, source] = await Promise.all(
  ['spec.json', 'source.json'].map(async (name) => JSON.parse(await read(name))),
);
const sourceModel = source.files.models[0];
const site = JSON.parse(await read('site-reference.json'));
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
assert(min[1] < -1 && min[1] > -2, 'The foundation must reach below the plaza');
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
spec.visualBrief =
  'A tilted saucer clad in silver metal scales leans out over the forecourt on a ribbed pale drum. A thin dark window band runs under its white rounded roof edge, a round opening lined with gold pierces the pale underside, and a glass bowl of 40 m sinks into the roof. South of it the blue-gray planetarium sphere of 30 m rises from a round metal parapet on a low ribbed wing, and a silver-clad ramp climbs around that wing from west to east.';
spec.geometrySource =
  'Original geometry. Cameras fitted to four openly licensed photographs give the heights and slopes of the saucer, the sphere, the ribbed wing and the ramp; plan and roof openings follow the mapped outline and facts of the published drawings.';
spec.geographicProposal.note = site.basis;
spec.nativeAxes.note = site.axes;
spec.fidelityStatus = 'reviewed-medium-fi';
spec.limitations = [
  'No open photograph shows the building from the north or east, or its roof. The rise of the ramp there, the low roof and the depth of the glass bowl are estimates.',
  'Entrance doors, the shallow pool, umbrellas, planting and the lettering on the lawn are simplified or left out.',
];
spec.qaCameras = [
  { name: 'lawn-southwest', position: [150, 9, 52], lookAt: [2, 11, 4], fov: 40 },
  { name: 'forecourt', position: [70, 4, 72], lookAt: [22, 12, -8], fov: 62 },
  { name: 'oculus-below', position: [30, 2, 58], lookAt: [12, 9, 20], fov: 66 },
  { name: 'sphere-south', position: [140, 24, -40], lookAt: [30, 11, -12], fov: 48 },
  { name: 'roof-openings', position: [40, 130, 95], lookAt: [-6, 14, 2], fov: 50 },
];
spec.runtimeLodOverlay.surfaces = surfaces;
spec.runtimeLodOverlay.authoredLevels = {
  district: { export: 'buildDistrict', errorMeters: 2, surfaces },
  closeup: { export: 'buildMaster', errorMeters: 0, surfaces },
};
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
