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
  surfaces,
} from './arfa-technology-park.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = 'content/worldgen/source/places/tt/tts/arfa_software_technology_park';
const check = process.argv.includes('--check');
const read = (name) => readFile(resolve(dir, name));
const review = await read('native-placement-review.json')
  .then(JSON.parse)
  .catch((error) => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });
const site = await read('site-reference.json').then(JSON.parse);
const rights = await read('reference-rights/sources.json').then(JSON.parse);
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
const master = Buffer.from(encodeGlb(mesh, materials, spec.title));
const sha256 = hashBytes(master);
const gltf = JSON.parse(master.toString('utf8', 20, 20 + master.readUInt32LE(12)));
assert.equal(
  gltf.images?.length ?? 0,
  0,
  'Use shared surface graphs and portable local materials',
);

const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert(
  min[1] < 0 && min[1] >= -8,
  'Foundations must reach below grade without widening the modeled building',
);
if (spec.sourceFacts.architecturalHeightMeters)
  assert.equal(max[1], spec.sourceFacts.architecturalHeightMeters);
const oldMaster = await read(sourceModel.path).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (oldMaster && sourceModel.sha256) {
  assert.equal(hashBytes(oldMaster), sourceModel.sha256, 'Preserve artist-edited source');
}
const reviewed = review?.status === 'approved-preview' && review.sourceHash === sha256;
sourceModel.sha256 = sha256;
spec.visualBrief =
  'A pointed, lens-shaped tower of teal glass with pale bands on its two broad sides, all-glass points, pale shields with rounded shoulders at the top and a dark louvre crown that falls from the northern point and stops short of the stepped southern end, behind a tall clear entrance hall and beside the pale garage and university block.';
spec.nativeAxes = {
  up: '+Y',
  front: site.axes,
  origin: 'Entrance datum beneath the mapped tower and crescent',
};
spec.geographicProposal = {
  ...spec.geographicProposal,
  status: reviewed ? 'preview' : 'draft',
  anchor: site.anchor,
  heading: site.heading,
  groundModelY: 0,
  elevationMeters: site.elevation,
  source: site.source,
  note: site.basis,
};
spec.referencePages = rights.references.map(({ url }) => url);
spec.fidelityStatus = reviewed ? 'reviewed-medium-fi' : 'pending';
spec.limitations = [
  'The tower and the entrance hall follow their mapped edges. Heights come from two openly licensed photographs; the side away from the road repeats the road side. The garage is a generic block between the mapped service roads with the storeys that the photograph of the northern point shows.',
  'The lettering is left out. The far side of the garage and the ground floor behind the garden wall are generic.',
  'Separate technology development and offices are outside this existing landmark model.',
];
source.files.generators = [
  ...source.files.generators.filter(({ id }) => id !== 'alignment'),
  { id: 'alignment', path: 'models/alignment.mjs' },
];
if (review)
  source.files.documents = [
    ...new Set([...source.files.documents, 'native-placement-review.json']),
  ];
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
  [
    'spec.json',
    Buffer.from(biomeJson(spec, `${sourcePath}/spec.json`)),
    await read('spec.json'),
  ],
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
