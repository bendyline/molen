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
import { buildDistrict, buildMaster, buildSkyline, surfaces } from './space-theatre.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = 'content/worldgen/source/places/tu/tun/science_city_space_odyssey';
const check = process.argv.includes('--check');
const read = (name) => readFile(resolve(dir, name));
const [spec, source, site, rights] = await Promise.all(
  ['spec.json', 'source.json', 'site-reference.json', 'reference-rights/sources.json'].map(async (name) => JSON.parse(await read(name))),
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
assert.equal(gltf.images?.length ?? 0, 0, 'Use shared surface graphs and portable local materials');

const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert(min[1] < 0 && min[1] >= -2 && max[1] >= 19, 'Source model must span the pavilion and grade');
if (spec.sourceFacts.architecturalHeightMeters)
  assert.equal(max[1], spec.sourceFacts.architecturalHeightMeters);
const oldMaster = await read(sourceModel.path).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (oldMaster && sourceModel.sha256) {
  assert.equal(hashBytes(oldMaster), sourceModel.sha256, 'Preserve artist-edited source');
}
sourceModel.sha256 = sha256;
spec.size = max.map((value, i) => value - min[i]);
spec.actualBounds = { min, max };
spec.referenceCoordinate = { longitude: site.anchor[0], latitude: site.anchor[1] };
spec.referencePages = rights.references.map(({ url }) => url);
spec.visualBrief =
  'A smooth buff dome with two tilted dark bands, a cream pavilion whose roof swings up beside the dome, and a tall red parabolic arch on slanting struts in the north garden.';
spec.geometrySource =
  'Original, meter-scale exterior from the mapped dome and pavilion outline and from cameras solved on openly licensed photographs.';
spec.nativeAxes = { up: '+Y', front: site.axes, origin: 'Model datum beneath the mapped dome centre' };
spec.geographicProposal = {
  status: site.reviewState, anchor: site.anchor, heading: site.heading, groundModelY: 0,
  datum: site.placementDatum, elevation: site.targetElevation,
  source: site.source, sourceDocument: 'site-reference.json', note: site.basis,
};
spec.fidelityStatus = site.reviewState === 'preview' ? 'reviewed-medium-fi' : 'pending';
spec.limitations = [
  'The 23 m of the published text is the inner projection surface; the outer dome follows the mapped circle of about 31 m.',
  'The east side repeats the west side, which the photographs show. Doors behind the porch are generic.',
  'Colors follow a photograph of 2015. Openly licensed photographs of 2017 and 2022 show only the arch.',
  'The model covers the Space Theatre with its pavilion and porch. The Dynamotion Hall to the south stays a generic building.',
];
spec.mediumFiContext = { groundY: 0, scale: 1.2 };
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
