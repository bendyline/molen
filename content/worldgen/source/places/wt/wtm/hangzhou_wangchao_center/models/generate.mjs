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
import { buildDistrict, buildMaster, buildSkyline, surfaces } from './river-columns.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = 'content/worldgen/source/places/wt/wtm/hangzhou_wangchao_center';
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
assert(
  Math.abs(max[1] - spec.sourceFacts.architecturalHeightMeters) < 0.2,
  'The roof must stand at the published height',
);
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
  'Office tower of 280 m in gray-blue glass with a thin dark line on every floor. Its plan turns from a square at the roof into a near-diamond, back into a square at half height, and opens again toward the ground. Eight pale metal ribbons follow the eight corners: they meet at the roof, spread to the middles of the faces and meet again at half height. The lobby is glazed on all sides, with a rounded entrance on each street axis.';
spec.sourceFacts.architectStoreys = 54;
spec.geometrySource =
  'Original geometry. The upper 160 m are solved level by level from an openly licensed skyline photograph with a fitted camera; the foot is the mapped octagon; height, columns and lobby follow published text.';
spec.geographicProposal.note = site.basis;
spec.nativeAxes.note = site.axes;
spec.fidelityStatus = 'reviewed-medium-fi';
spec.limitations = [
  'Below about 120 m other buildings hide the tower in the only open photograph of its whole height. That part repeats the upper sweep down to the mapped foot.',
  'Lobby glazing, entrances, travertine core and the spacing of the glass joints are plain estimates. The sign and the cleaning crane on the roof are left out.',
];
spec.qaCameras = [
  { name: 'skyline-corner', position: [430, 40, 430], lookAt: [0, 138, 0], fov: 32 },
  { name: 'turning-plan', position: [120, 190, 60], lookAt: [0, 175, 0], fov: 58 },
  { name: 'tower-base', position: [34, 6, 58], lookAt: [0, 24, 0], fov: 61 },
  { name: 'roof-edge', position: [70, 330, 70], lookAt: [0, 262, 0], fov: 46 },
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
