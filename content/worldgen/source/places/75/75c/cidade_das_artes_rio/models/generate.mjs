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
} from './raised-arts-terrace.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = 'content/worldgen/source/places/75/75c/cidade_das_artes_rio';
const check = process.argv.includes('--check');
const read = (name) => readFile(resolve(dir, name));
const [spec, source] = await Promise.all(
  ['spec.json', 'source.json'].map(async (name) => JSON.parse(await read(name))),
);
const sourceModel = source.files.models[0];
const siteReference = JSON.parse(await read('site-reference.json'));
const rights = JSON.parse(await read('reference-rights/sources.json'));
const review = await read('native-placement-review.json')
  .then(JSON.parse)
  .catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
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
assert(min[1] <= 0 && max[1] > 0, 'Source model must span authored grade');
if (spec.sourceFacts.architecturalHeightMeters)
  assert.equal(max[1], Math.fround(spec.sourceFacts.architecturalHeightMeters));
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
const approved = review?.status === 'approved-preview' && review.sourceHash === sha256;
spec.referenceCoordinate = {
  longitude: siteReference.anchor[0],
  latitude: siteReference.anchor[1],
};
spec.visualBrief =
  'A long concrete terrace raised 10 m above the park and an equally long flat roof, with great curved concrete sails between them whose edges are cut on a slant and whose tips run down to the ground. The west end shows a blank concrete box, white crossed slats and three slits; the east end a curved block and leaning walls; three curved ramps lead up.';
spec.nativeAxes.note = siteReference.axis;
spec.sourceFacts = {
  ...spec.sourceFacts,
  slabLengthMeters: 220,
  slabThicknessMeters: 1.5,
  mainRoofHeightMeters: 31.6,
  architecturalHeightMeters: 43.6,
};
spec.referencePages = rights.references.map(({ url }) => url);
spec.geographicProposal = {
  status: approved ? 'preview' : 'draft',
  anchor: siteReference.anchor,
  heading: siteReference.heading,
  groundModelY: 0,
  elevationMeters: siteReference.elevation,
  source: siteReference.source,
  note: siteReference.review,
};
spec.fidelityStatus = approved ? 'reviewed-medium-fi' : 'pending';
spec.limitations = [
  'Sails, roof, stage tower, west end and east end were solved from open photographs taken from the northwest, west and northeast, on the mapped outline. Heights assume the published terrace height of 10 m and are good to about one meter.',
  'The long south side has no open photograph: its rooms follow the published outline and are plain. Hall bodies behind the sails, supports under the terrace and the inner drum are simplified.',
  'Stairwells and the oval opening in the terrace floor, the reflecting pools and planting are not modeled. The two park stairs follow their mapped lines. Finished approach grades are model fits against coarse terrain.',
];
spec.runtimeLodOverlay.surfaces = surfaces;
spec.runtimeLodOverlay.authoredLevels = {
  district: { export: 'buildDistrict', errorMeters: 2.6, surfaces },
  street: { export: 'buildStreet', errorMeters: 1.5, surfaces },
  closeup: { export: 'buildMaster', errorMeters: 0, surfaces },
};
source.files.generators = [
  { id: 'master', path: 'models/generate.mjs' },
  { id: 'geometry', path: 'models/raised-arts-terrace.mjs' },
  { id: 'alignment', path: 'models/alignment.mjs' },
];
if (approved && !source.files.documents.includes('native-placement-review.json'))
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
