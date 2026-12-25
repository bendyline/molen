/** Build the original meter-scale Guangzhou Opera House exterior and its preview metadata. */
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
import { structureAssetPathFromSource } from '../../../../../../../../packages/worldgen/scripts/structure-asset-paths.mjs';
import {
  hashBytes,
  readOptionalJson,
  writeIndex,
} from '../../../../../../../../packages/worldgen/scripts/structure-model-files.mjs';
import { buildDistrict, buildOperaHouse, buildSkyline, operaHouseSite, surfaces } from './opera-house.mjs';

const dir = fileURLToPath(new URL('../', import.meta.url));
const id = 'guangzhou_opera_house';
const sourcePath = `content/worldgen/source/places/ws/ws0/${id}`;
const title = 'Guangzhou Opera House';
const assetId = `molen.worldgen.structure.${id}`;
const { anchor, heading, elevation, footingBottom, height } = operaHouseSite;
const check = process.argv.includes('--check');
const references = await readOptionalJson(resolve(dir, 'reference-rights/sources.json'));
const authoring = createArchitecturalSurfaceAuthoring(surfaces);
const builder = new MeshBufferBuilder();
buildOperaHouse(authoring.wrap(builder));
const mesh = builder.finalize();
validateAuthoredMesh(mesh, id);
assert(mesh.triangleCount > 0 && mesh.triangleCount <= 16000, `${id}: master triangle budget`);
for (const [name, build, ceiling] of [
  ['skyline', buildSkyline, 1000],
  ['district', buildDistrict, 4000],
]) {
  const derivative = new MeshBufferBuilder();
  build(authoring.wrap(derivative));
  const output = derivative.finalize();
  validateAuthoredMesh(output, `${id}/${name}`);
  assert(output.triangleCount <= ceiling, `${id}/${name}: triangle budget`);
}
const materials = authoring.materials(mesh.groups);
const bytes = Buffer.from(encodeGlb(mesh, materials, title));
const sha256 = hashBytes(bytes);
const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, `${id}: unexpected embedded texture`);
const shared = materials.flatMap((material) =>
  material.sharedSurface ? [material.sharedSurface] : [],
);
assert.equal(shared.length, 3, `${id}: expected granite, concrete and painted metal`);
for (const { ref } of shared)
  assert(
    gltf.materials.some((entry) => entry.extras?.molenSurface?.ref === ref),
    `${id}: missing shared material ${ref}`,
  );
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert.equal(min[1], Math.fround(footingBottom), `${id}: footing bottom must match the site fit`);
assert(Math.abs(max[1] - height) < 0.3, `${id}: expected published height, got ${max[1]}`);
const masterPath = 'models/source.glb';
const previous = await readOptionalJson(resolve(dir, 'source.json'));
const oldMaster = await readFile(resolve(dir, masterPath)).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (previous && oldMaster)
  assert.equal(
    hashBytes(oldMaster),
    previous.files.models[0].sha256,
    `${id}: preserve artist-edited master`,
  );

async function emit(name, bytes) {
  const path = resolve(dir, name);
  const old = await readFile(path).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (check) assert(old?.equals(bytes), `${name}: stale generated output`);
  else if (!old?.equals(bytes)) await writeIndex(path, bytes);
}
const json = (name, value) => emit(name, Buffer.from(biomeJson(value, `${sourcePath}/${name}`)));
const overview = { position: [172, 62, 188], lookAt: [2, 12, -2], fov: 38 };
await emit(masterPath, bytes);
await json('spec.json', {
  id,
  assetId,
  title,
  category: 'performing-arts-center',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: anchor[0], latitude: anchor[1] },
  visualBrief:
    'Two pebble-like halls of folded granite with rounded edges and walls that lean outward: a long dark main hall with a glazed prow to the south and a raised crown, and a smaller pale hall with a sloping dark glass wall toward the pool, separated by a narrow foot passage.',
  size: max.map((value, axis) => value - min[axis]),
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z south toward the Pearl River',
    origin: 'Approximate apron datum within the mapped two-hall composition',
  },
  sourceFacts: {
    architecturalHeightMeters: height,
    approximateWidthMeters: 190,
    mainHallSeats: 1800,
    multipurposeHallSeats: 400,
    completed: 2010,
  },
  geometrySource:
    'Original deterministic geometry. The corners come from a joint camera fit of openly licensed photographs to the mapped outline and the mapped towers around the site.',
  materialMethod:
    'Shared granite, concrete and painted metal with metric UVs. Dark wall glazing and paler roof glazing in triangular bays.',
  sharedSurfaces: shared,
  referencePages: references.references.map(({ url }) => url),
  geographicProposal: {
    status: 'preview',
    anchor,
    heading,
    datum: 'sea-level',
    elevation,
    groundModelY: 0,
    note: 'Two envelopes follow the named OSM complex, split at its passage notch. The Earth placement and its signed review record govern runtime status.',
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/opera-house.mjs`,
    export: 'buildSkyline',
    errorMeters: 2.4,
    authoredLevels: { district: { export: 'buildDistrict', errorMeters: 0.7, surfaces } },
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: 'reviewed-medium-fi',
  limitations: [
    'The south and east sides follow open photographs within about 3 m. The west and north walls of the main hall are known from photographs of the building site only; their finished openings are not shown.',
    'The raised terrace, the ramps, the lawn mound and the pool around the halls are not part of the model, so the main hall reaches down to the street level instead of the terrace.',
  ],
  qaCameras: [
    { name: 'riverfront-overview', ...overview },
    { name: 'pool-side-glass', position: [150, 5, 18], lookAt: [40, 12, 6], fov: 45 },
    { name: 'prow-and-passage', position: [62, 9, 118], lookAt: [6, 14, 10], fov: 52 },
    { name: 'prow-from-the-forecourt', position: [-48, 5, 112], lookAt: [-12, 17, 40], fov: 55 },
    { name: 'roof-and-rear', position: [149, 123, -168], lookAt: [-6, 13, 2], fov: 42 },
  ],
  importOptions: { optimize: false },
  mesh: {
    triangles: mesh.triangleCount,
    vertices: mesh.vertexCount,
    materials: materials.length,
    bytes: bytes.length,
    sha256,
  },
});
await json('scene.json', {
  format: 'molen/scene@3',
  name: `${title} exterior preview`,
  seed: id,
  tickRate: 30,
  entities: [
    {
      id: 'structure',
      components: {
        transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
        renderable: { kind: 'gltf', ref: assetId, shadows: { cast: true, receive: true } },
      },
    },
    {
      id: 'ground',
      components: {
        transform: { pos: [0, -0.11, 0], rot: [0, 0, 0, 1], scale: [330, 0.2, 250] },
        renderable: {
          kind: 'primitive',
          ref: 'box',
          materialRef: 'palette:#b7b5a9',
          shadows: { receive: true },
        },
      },
    },
    {
      id: 'environment',
      components: {
        environment: {
          ambient: { sky: '#c4dcec', ground: '#888888', intensity: 2 },
          sun: { direction: [-8, 14, 9], color: '#ffffff', intensity: 3.5, castShadow: true },
          background: '#c4dcec',
          toneMapping: 'neutral',
          exposure: 1,
          shadows: 'high',
        },
      },
    },
  ],
  camera: { mode: 'fixed', ...overview },
  physics: { engine: 'none' },
});
await json('source.json', {
  format: 'molen/source-bundle@1',
  id: assetId,
  kind: 'static-structure',
  title,
  files: {
    definitions: ['spec.json', 'scene.json'],
    models: [
      {
        path: masterPath,
        assetId,
        output: structureAssetPathFromSource(sourcePath),
        pipeline: 'import',
        sha256,
      },
    ],
    generators: [
      { id: 'guangzhou-opera-house', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/opera-house.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'reference-rights/sources.json',
        'native-placement-review.json',
        ...(previous?.files.documents ?? []),
      ]),
    ],
  },
});
console.log(`${id}: ${mesh.triangleCount} triangles, ${sha256}`);
