/** Emit the deterministic exterior and its portable project preview. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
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
import { buildCloseup, buildDistrict, buildSkyline, buildStreet, surfaces } from './novembro.mjs';

const dir = fileURLToPath(new URL('../', import.meta.url));
const id = basename(dir);
const sourcePath = `content/worldgen/source/places/kq/kq3/${id}`;
const assetId = `molen.worldgen.structure.${id}`;
const check = process.argv.includes('--check');
const {
  title,
  category = 'museum',
  wikidataId,
  module,
  anchor,
  heading,
  headingBasis,
  geographicStatus = 'draft',
  brief,
  facts,
  limits,
  cameras,
  mapSource,
} = JSON.parse(await readFile(resolve(dir, 'design-and-placement.json')));
const references = JSON.parse(await readFile(resolve(dir, 'reference-rights/sources.json')));
const levels = [
  { name: 'skyline', fn: buildSkyline, export: 'buildSkyline', cap: 1000, errorMeters: 3.2 },
  { name: 'district', fn: buildDistrict, export: 'buildDistrict', cap: 4000, errorMeters: 2.5 },
  { name: 'street', fn: buildStreet, export: 'buildStreet', cap: 16000, errorMeters: 2.3 },
  { name: 'closeup', fn: buildCloseup, export: 'buildCloseup', cap: 64000, errorMeters: 0 },
];

for (const { name, fn, cap } of levels) {
  const lod = new MeshBufferBuilder();
  fn(createArchitecturalSurfaceAuthoring(surfaces).wrap(lod));
  const mesh = lod.finalize();
  validateAuthoredMesh(mesh, `${id}/${name}`);
  assert(mesh.triangleCount <= cap, `${id}/${name}: ${mesh.triangleCount} exceeds ${cap}`);
}

const authoring = createArchitecturalSurfaceAuthoring(surfaces);
const builder = new MeshBufferBuilder();
buildCloseup(authoring.wrap(builder));
const mesh = builder.finalize();
const materials = authoring.materials(mesh.groups);
const bytes = Buffer.from(encodeGlb(mesh, materials, title));
const sha256 = hashBytes(bytes);
const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0);
const shared = materials.flatMap((material) =>
  material.sharedSurface ? [material.sharedSurface] : [],
);
for (const { ref } of shared)
  assert(gltf.materials.some((material) => material.extras?.molenSurface?.ref === ref));
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  min[i % 3] = Math.min(min[i % 3], mesh.positions[i]);
  max[i % 3] = Math.max(max[i % 3], mesh.positions[i]);
}
assert(Math.abs(min[1] - (facts.fieldModelY ?? 0)) < 0.01);
assert(Math.abs(max[1] - facts.heightMeters) <= 0.25);

const master = 'models/source.glb';
const previous = await readOptionalJson(resolve(dir, 'source.json'));
const readExisting = (path) =>
  readFile(path).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
const old = await readExisting(resolve(dir, master));
if (previous && old)
  assert.equal(
    hashBytes(old),
    previous.files.models[0].sha256,
    `${id}: preserve an edited source master`,
  );
async function emit(file, contents) {
  const path = resolve(dir, file);
  const before = await readExisting(path);
  if (check) assert(before?.equals(contents), `${id}/${file}: stale generated output`);
  else if (!before?.equals(contents)) await writeIndex(path, contents);
}
const json = (file, value) => emit(file, Buffer.from(biomeJson(value, `${sourcePath}/${file}`)));

await emit(master, bytes);
await json('spec.json', {
  id,
  assetId,
  title,
  wikidataId,
  category,
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: anchor[0], latitude: anchor[1] },
  visualBrief: brief,
  sourceFacts: facts,
  actualBounds: { min, max },
  size: max.map((value, i) => value - min[i]),
  nativeAxes: {
    up: '+Y',
    front: '+Z faces the public approach',
    origin: 'Public apron datum; the open pitch sits below it',
  },
  geometrySource:
    'Original meter-scale shell and bowl from the mapped stadium relation and completed rehabilitation photographs.',
  materialMethod:
    'Metric UVs for shared graph surfaces and vertex tints for glass and metal courses.',
  sharedSurfaces: shared,
  referencePages: references.references.map(({ url }) => url),
  geographicProposal: {
    status: geographicStatus,
    anchor,
    heading,
    groundModelY: 0,
    source: mapSource,
    note: headingBasis,
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/${module}`,
    export: levels[0].export,
    errorMeters: levels[0].errorMeters,
    surfaces,
    authoredLevels: Object.fromEntries(
      levels
        .slice(1)
        .map(({ name, export: fn, errorMeters }) => [name, { export: fn, errorMeters, surfaces }]),
    ),
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: geographicStatus === 'preview' ? 'reviewed' : 'pending',
  limitations: limits,
  qaCameras: cameras,
  importOptions: { optimize: false },
  mesh: {
    triangles: mesh.triangleCount,
    vertices: mesh.vertexCount,
    materials: materials.length,
    bytes: bytes.length,
    sha256,
  },
});
const { name: cameraName, ...camera } = cameras[0];
assert(cameraName);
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
    ...[
      { id: 'field-ground', position: [0, -3.92, 0], size: [199, 0.2, 129] },
      { id: 'east-apron', position: [0, -0.11, 126], size: [382, 0.2, 125] },
      { id: 'west-apron', position: [0, -0.11, -126], size: [382, 0.2, 125] },
      { id: 'north-apron', position: [143, -0.11, 0], size: [96, 0.2, 127] },
      { id: 'south-apron', position: [-143, -0.11, 0], size: [96, 0.2, 127] },
    ].map(({ id, position, size }) => ({
      id,
      components: {
        transform: { pos: position, rot: [0, 0, 0, 1], scale: size },
        renderable: {
          kind: 'primitive',
          ref: 'box',
          materialRef: 'palette:#b1a18a',
          shadows: { receive: true },
        },
      },
    })),
    {
      id: 'environment',
      components: {
        environment: {
          ambient: { sky: '#c4dcec', ground: '#7a7258', intensity: 2 },
          sun: { direction: [-8, 14, 9], color: '#fff1d8', intensity: 3.5, castShadow: true },
          background: '#c4dcec',
          toneMapping: 'neutral',
          exposure: 1,
          shadows: 'high',
        },
      },
    },
  ],
  camera: { mode: 'fixed', ...camera },
  physics: { engine: 'none' },
});
await json('source.json', {
  format: 'molen/source-bundle@1',
  id: assetId,
  kind: 'static-structure',
  title,
  files: {
    definitions: ['spec.json', 'scene.json', 'design-and-placement.json'],
    models: [
      {
        path: master,
        assetId,
        output: structureAssetPathFromSource(sourcePath),
        pipeline: 'import',
        sha256,
      },
    ],
    generators: [
      { id: 'master', path: 'models/generate.mjs' },
      { id: 'geometry', path: `models/${module}` },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'reference-rights/sources.json',
        'preview.png',
        'review.md',
        'map-frame.json',
        'native-placement-review.json',
        ...(previous?.files.documents ?? []),
      ]),
    ],
  },
});
console.log(`${id}: ${mesh.triangleCount} master triangles, ${sha256}`);
