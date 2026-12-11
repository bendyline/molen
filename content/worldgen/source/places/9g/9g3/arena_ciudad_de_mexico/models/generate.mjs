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
  readOptionalJson,
  writeIndex,
} from '../../../../../../../../packages/worldgen/scripts/structure-model-files.mjs';
import { buildDistrict, buildMaster, buildSkyline, surfaces } from './metal-arena.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = 'content/worldgen/source/places/9g/9g3/arena_ciudad_de_mexico';
const check = process.argv.includes('--check');
const read = (name) => readFile(resolve(dir, name));
const [spec, source, site] = await Promise.all(
  ['spec.json', 'source.json', 'site-reference.json'].map(async (name) => JSON.parse(await read(name))),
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
const master = Buffer.from(encodeGlb(mesh, materials, spec.title));
const sha256 = hashBytes(master);
const nativeReviewPath = 'native-placement-review.json';
const nativeReview = await readOptionalJson(resolve(dir, nativeReviewPath));
const reviewed =
  nativeReview?.status === 'approved-preview' &&
  nativeReview.asset === spec.assetId &&
  nativeReview.sourceHash === sha256 &&
  Array.isArray(nativeReview.site?.anchor) &&
  nativeReview.site.anchor.length === site.anchor.length &&
  nativeReview.site.anchor.every((coordinate, i) => coordinate === site.anchor[i]) &&
  nativeReview.site.heading === site.heading &&
  nativeReview.site.elevation === site.elevation &&
  nativeReview.site.datum === site.datum;
const gltf = JSON.parse(master.toString('utf8', 20, 20 + master.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, 'Use shared surface graphs and portable local materials');

const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert.equal(min[1], Math.fround(-4.8), 'Foundation must extend below the plaza datum');
if (spec.sourceFacts.architecturalHeightMeters)
  assert.equal(max[1], Math.fround(spec.sourceFacts.architecturalHeightMeters));
const oldMaster = await read(sourceModel.path).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (oldMaster && sourceModel.sha256) {
  assert.equal(hashBytes(oldMaster), sourceModel.sha256, 'Preserve artist-edited source');
}
sourceModel.sha256 = sha256;
if (nativeReview && !source.files.documents.includes(nativeReviewPath))
  source.files.documents.push(nativeReviewPath);
spec.referenceCoordinate = { longitude: site.anchor[0], latitude: site.anchor[1] };
spec.nativeAxes.note = site.axes;
spec.geographicProposal = {
  ...spec.geographicProposal,
  status: reviewed ? 'preview' : 'draft',
  anchor: site.anchor,
  heading: site.heading,
  elevation: site.elevation,
  datum: site.datum,
  note: site.basis,
};
spec.fidelityStatus = reviewed ? 'reviewed-medium-fi' : 'pending';
spec.size = max.map((value, i) => value - min[i]);
spec.actualBounds = { min, max };
spec.sharedSurfaces = materials.flatMap(({ sharedSurface }) =>
  sharedSurface ? [sharedSurface] : [],
);
spec.runtimeLodOverlay.authoredLevels.district.surfaces = surfaces;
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
