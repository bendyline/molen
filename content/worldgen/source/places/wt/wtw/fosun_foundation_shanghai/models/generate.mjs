/** Build the portable master and its reproducible authoring metadata. */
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
import { buildFosunFoundation, plinthBottom, surfaces } from './curtain-center.mjs';

const id = 'fosun_foundation_shanghai';
const title = 'Fosun Foundation Shanghai';
const assetId = `molen.worldgen.structure.${id}`;
const sourcePath = `content/worldgen/source/places/wt/wtw/${id}`;
const dir = fileURLToPath(new URL('..', import.meta.url));
const check = process.argv.includes('--check');

async function emit(name, bytes) {
  const path = resolve(dir, name);
  const old = await readFile(path).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (check) assert(old?.equals(bytes), `${name}: stale generated output`);
  else if (!old?.equals(bytes)) await writeIndex(path, bytes);
}

const json = (name, value) => emit(name, Buffer.from(biomeJson(value, `${sourcePath}/${name}`)));
const authoring = createArchitecturalSurfaceAuthoring(surfaces);
const builder = new MeshBufferBuilder();
buildFosunFoundation(authoring.wrap(builder));
const mesh = builder.finalize();
validateAuthoredMesh(mesh, id);
assert(mesh.triangleCount > 0 && mesh.triangleCount <= 16000, 'Fosun Foundation master budget');
const materialList = authoring.materials(mesh.groups);
const master = Buffer.from(encodeGlb(mesh, materialList, title));
const sourceHash = hashBytes(master);
const gltf = JSON.parse(master.toString('utf8', 20, 20 + master.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, 'Fosun Foundation has no private texture copies');
for (const { sharedSurface } of materialList) {
  if (sharedSurface)
    assert(
      gltf.materials.some((material) => material.extras?.molenSurface?.ref === sharedSurface.ref),
      `Missing shared surface ${sharedSurface.ref}`,
    );
}

const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  min[i % 3] = Math.min(mesh.positions[i], min[i % 3]);
  max[i % 3] = Math.max(mesh.positions[i], max[i % 3]);
}
assert.equal(min[1], plinthBottom, 'Fosun Foundation plinth depth');
assert(Math.abs(max[1] - 22.85) < 0.01, 'Fosun Foundation modeled roof envelope');
const size = max.map((value, i) => value - min[i]);
const previous = await readOptionalJson(resolve(dir, 'source.json'));
const oldMaster = await readFile(resolve(dir, 'models/source.glb')).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (previous && oldMaster)
  assert.equal(
    hashBytes(oldMaster),
    previous.files.models[0].sha256,
    'Preserve artist-edited source',
  );

const entranceCamera = { position: [47, 27, 53], lookAt: [0, 10.8, 0], fov: 37 };
const landmarkCamera = { position: [17, 3.2, 49], lookAt: [0, 9.8, 2], fov: 44 };
const references = await readOptionalJson(resolve(dir, 'reference-rights/sources.json'));
const anchor = [121.49355949465564, 31.22887];
const limits = [
  'The venue and construction references inform scale. Roof height, plan dimensions, floor setbacks and sleeve positions are approximate exterior reconstruction.',
  'The three curtains are held in an illustrative phase. The source geometry has 675 sleeves and does not simulate the live mechanisms.',
  'Scope is the four-storey arts venue and its immediate plinth. Its neighbor buildings, roof installations, interiors and logos are outside scope.',
  'The reviewed exterior follows the cultural centre footprint and the west plaza axis. The entry elevation and immediate grade follow the rendered terrain and photographic references.',
];

await emit('models/source.glb', master);
await json('spec.json', {
  id,
  assetId,
  title,
  category: 'art-center',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: anchor[0], latitude: anchor[1] },
  visualBrief:
    'Three staggered bronze screens with draped hems, on a stepped granite gallery above a recessed glazed entrance.',
  size,
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z toward the plaza in the preview frame',
    origin: 'Ground level beneath the cultural centre',
  },
  sourceFacts: {
    aboveGroundStories: 4,
    curtainLayers: 3,
    sleeves: 675,
    sleeveDiameterMeters: 0.3,
    sleeveLengthRangeMeters: [2, 16],
    completed: 2017,
  },
  geometrySource:
    'Original deterministic reconstruction from published venue dimensions, the mapped OSM footprint and open exterior photographs.',
  materialMethod:
    'Shared bronze, painted metal, granite, concrete and roof membrane with metric UVs. Locally tinted blue-grey glazing.',
  sharedSurfaces: materialList.flatMap((material) =>
    material.sharedSurface ? [material.sharedSurface] : [],
  ),
  referencePages: references.references.map(({ url }) => url),
  geographicProposal: {
    status: 'preview',
    anchor,
    heading: -2.351117825261066,
    datum: 'sea-level',
    elevation: 9.55,
    groundModelY: 0,
    source: 'https://www.openstreetmap.org/way/520214798',
    note: 'The west-facing gallery aligns to the named Shanghai arts centre. The Earth placement and its signed review record govern runtime status.',
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/curtain-center.mjs`,
    export: 'buildSkyline',
    errorMeters: 2.7,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 1.1, surfaces },
    },
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: 'reviewed-medium-fi',
  limitations: limits,
  qaCameras: [
    { name: 'plaza-height', ...landmarkCamera },
    { name: 'street-and-curtain', position: [-53, 18, -40], lookAt: [0, 10, 0], fov: 41 },
    { name: 'roof-terrace', position: [41, 58, -49], lookAt: [0, 13, 0], fov: 39 },
  ],
  importOptions: { optimize: false },
  mesh: {
    triangles: mesh.triangleCount,
    vertices: mesh.vertexCount,
    materials: mesh.groups.length,
    bytes: master.length,
    sha256: sourceHash,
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
        transform: { pos: [0, -0.14, 0], rot: [0, 0, 0, 1], scale: [115, 0.2, 115] },
        renderable: {
          kind: 'primitive',
          ref: 'box',
          materialRef: 'palette:#a5a3a0',
          shadows: { receive: true },
        },
      },
    },
    {
      id: 'environment',
      components: {
        environment: {
          ambient: { sky: '#c4dcec', ground: '#8d8580', intensity: 1.4 },
          sun: { direction: [-8, 14, 9], color: '#fff6e7', intensity: 3, castShadow: true },
          background: '#c4dcec',
          toneMapping: 'neutral',
          exposure: 1.03,
          shadows: 'high',
        },
      },
    },
  ],
  camera: { mode: 'fixed', ...entranceCamera },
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
        path: 'models/source.glb',
        assetId,
        output: structureAssetPathFromSource(sourcePath),
        pipeline: 'import',
        sha256: sourceHash,
      },
    ],
    generators: [
      { id: 'fosun-foundation', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/curtain-center.mjs' },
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
console.log(`${id}: ${mesh.triangleCount} triangles · ${sourceHash}`);
