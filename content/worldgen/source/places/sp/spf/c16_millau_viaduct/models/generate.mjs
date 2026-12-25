import './../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  encodeGlb,
  MeshBufferBuilder,
} from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { createArchitecturalSurfaceAuthoring } from '../../../../../../../../packages/worldgen/scripts/architectural-surface-authoring.mjs';
import { hashEvidenceText } from '../../../../../../../../packages/worldgen/scripts/evidence-text-hash.mjs';
import { validateAuthoredMesh } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  hashBytes,
  readOptionalJson,
  writeIndex,
} from '../../../../../../../../packages/worldgen/scripts/structure-model-files.mjs';
import { at, buildMaster, road, surfaces } from './landmark.mjs';

const dir = dirname(fileURLToPath(import.meta.url));
const specPath = resolve(dir, '../spec.json');
const sourcePath = resolve(dir, '../source.json');
const master = resolve(dir, 'source.glb');
const [spec, source] = await Promise.all([
  readOptionalJson(specPath),
  readOptionalJson(sourcePath),
]);
const author = createArchitecturalSurfaceAuthoring(surfaces);
const builder = new MeshBufferBuilder();
buildMaster(author.wrap(builder));
const mesh = builder.finalize();
validateAuthoredMesh(mesh, spec.assetId);
const materials = author.materials(mesh.groups);
const bytes = Buffer.from(encodeGlb(mesh, materials, 'Molen Millau Viaduct master'));
const sha256 = hashBytes(bytes);
const min = [Infinity, Infinity, Infinity],
  max = [-Infinity, -Infinity, -Infinity];
for (const [i, value] of mesh.positions.entries()) {
  min[i % 3] = Math.min(min[i % 3], value);
  max[i % 3] = Math.max(max[i % 3], value);
}
/** A camera beside the deck: `s` metres south of its middle, `v` metres west of its centre line, `y` over the road. */
const beside = (s, v, y) => at(s, v, road(s) + y).map((value) => Math.round(value * 100) / 100);
const levels = {
  skyline: { export: 'buildSkyline', errorMeters: 10 },
  district: { export: 'buildDistrict', errorMeters: 2.9 },
  street: { export: 'buildStreet', errorMeters: 0.76 },
  closeup: { export: 'buildCloseup', errorMeters: 0.25 },
};
const { skyline, ...nearer } = levels;
const authored = {
  visualBrief:
    'Seven slender concrete piers of 78 to 245 m carry one thin steel deck, 2,460 m long, across the Tarn valley. Each pier forks into two columns in its upper 90 m and is continued over the road by a white inverted-V pylon with eleven pairs of stays in the middle plane. The deck climbs evenly to the south on a curve of 20 km radius, with clear wind screens on both edges.',
  runtimeLodOverlay: {
    module: 'content/worldgen/source/places/sp/spf/c16_millau_viaduct/models/landmark.mjs',
    level: 'skyline',
    ...skyline,
    surfaces,
    authoredLevels: Object.fromEntries(
      Object.entries(nearer).map(([level, value]) => [level, { ...value, surfaces }]),
    ),
  },
  mediumFiContext: {
    groundY: -155,
    scale: 2.2,
    far: 7000,
    focus: { center: [0, 128, 0] },
    terrain: {
      descriptor: 'terrain-review.terrain.json',
      heightmap: 'terrain-review.height.png',
    },
  },
  qaCameras: [
    { name: 'overview', position: [-420, 330, 1980], lookAt: [20, 60, 0], fov: 48 },
    { name: 'span-detail', position: [-430, 20, 420], lookAt: [-620, 88, -10], fov: 52 },
    { name: 'deck-level', position: beside(-552, 6.5, 5), lookAt: beside(-684, 1, 16), fov: 61 },
    { name: 'pylon-and-stays', position: beside(-120, 120, 40), lookAt: beside(0, 0, 32), fov: 48 },
    { name: 'forked-pier', position: [-70, 40, 95], lookAt: [0, 104, 0], fov: 52 },
    { name: 'north-abutment', position: beside(-1130, 85, 22), lookAt: beside(-1235, 0, -6), fov: 48 },
    { name: 'south-abutment', position: beside(1120, 85, 22), lookAt: beside(1235, 0, -6), fov: 48 },
  ],
  limitations: [
    'Stay anchors, pylon tapers, the gap between the pier columns and the wind-screen slats are measured on open photographs and rounded; the deck carries no lamps, sensors or access doors.',
    'The motorway beyond the abutments belongs to the map. The open terrain misses the embankment and cutting there by up to 17 m, so the viewer carries the road from the deck to the ground.',
  ],
};
const metrics = {
  ...authored,
  geographicProposal: {
    ...spec.geographicProposal,
    mapGeometryHash: hashEvidenceText(await readFile(resolve(dir, '../map-frame.json'))),
  },
  actualBounds: { min, max },
  size: max.map((value, axis) => value - min[axis]),
  mesh: {
    triangles: mesh.triangleCount,
    vertices: mesh.vertexCount,
    materials: materials.length,
    bytes: bytes.length,
    sha256,
  },
  sharedSurfaces: materials.flatMap(({ sharedSurface }) => sharedSurface ?? []),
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
