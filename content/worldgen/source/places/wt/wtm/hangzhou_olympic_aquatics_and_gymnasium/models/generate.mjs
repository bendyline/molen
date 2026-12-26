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
import { buildDistrict, buildMaster, buildSkyline, surfaces } from './butterfly-roofs.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = 'content/worldgen/source/places/wt/wtm/hangzhou_olympic_aquatics_and_gymnasium';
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
assert.equal(min[1], -2, 'The footings must cover the site slope');
assert(
  Math.abs(max[1] - spec.sourceFacts.architecturalHeightMeters) < 0.3,
  'The higher crown must reach its published height',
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
  'One silver aluminum shell spans two halls: a lower one of 35 m in the northwest and a higher one of 45 m in the southeast. Its south flank rises steeply over two scooped copper-colored portals and opens to a field of small dark gaps below the taller hall. Two oval openings lie in the saddle. The shell stands on a raised terrace with sunken planted courts, a white parapet and shops along the canal side.';
spec.geometrySource =
  'Original geometry on the mapped shell and terrace outlines. Heights follow published figures and the skyline of an openly licensed drone photograph; portals, openings and the perforated field were measured in the same photograph with a fitted camera.';
spec.geographicProposal.note = site.basis;
spec.nativeAxes.note = site.axes;
spec.fidelityStatus = 'reviewed-medium-fi';
spec.limitations = [
  'The north side of the shell has no open photograph; it follows the outline and the skyline seen from the south.',
  'Seams of the cladding, trees, shop fronts and beds are simplified. The bridges to the stadium and to the exposition center end at the terrace; a stair stands where the stadium bridge leaves it.',
];
spec.qaCameras = [
  { name: 'canal-side', position: [-215, 105, 300], lookAt: [10, 8, 10], fov: 58 },
  { name: 'aquatics-portal', position: [-190, 14, 118], lookAt: [-128, 18, 40], fov: 62 },
  { name: 'perforated-flank', position: [30, 34, 176], lookAt: [55, 20, 40], fov: 62 },
  { name: 'street-stairs', position: [-40, 34, -262], lookAt: [10, 16, -60], fov: 62 },
  { name: 'saddle-openings', position: [40, 150, 130], lookAt: [0, 18, 15], fov: 50 },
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
