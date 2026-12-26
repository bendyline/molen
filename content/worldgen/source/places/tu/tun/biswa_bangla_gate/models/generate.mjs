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
import { buildBiswaBanglaGate, gateSurfaces } from './biswa-bangla-gate.mjs';

const id = 'biswa_bangla_gate';
const title = 'Biswa Bangla Gate';
const assetId = `molen.worldgen.structure.${id}`;
const sourcePath = `content/worldgen/source/places/tu/tun/${id}`;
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
const authoring = createArchitecturalSurfaceAuthoring(gateSurfaces);
const builder = new MeshBufferBuilder();
buildBiswaBanglaGate(authoring.wrap(builder));
const mesh = builder.finalize();
validateAuthoredMesh(mesh, id);
assert(mesh.triangleCount > 0 && mesh.triangleCount <= 12000, 'Biswa Bangla Gate master budget');
const materialList = authoring.materials(mesh.groups);
const master = Buffer.from(encodeGlb(mesh, materialList, title));
const sourceHash = hashBytes(master);
const gltf = JSON.parse(master.toString('utf8', 20, 20 + master.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, 'Biswa Bangla Gate has no private texture copies');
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
assert(min[1] < -4.6 && min[1] > -6, 'Biswa Bangla Gate foundation depth');
assert(Math.abs(max[1] - 55) < 0.05, 'Biswa Bangla Gate published height');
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

const entranceCamera = { position: [73, 62, 103], lookAt: [0, 23, 0], fov: 40 };
const landmarkCamera = { position: [14, 8, 101], lookAt: [0, 24, 0], fov: 43 };
const references = await readOptionalJson(resolve(dir, 'reference-rights/sources.json'));
const anchor = [88.4718103, 22.57863512];
const heading = -0.231599;
const elevation = 0.6;
const datum = 'sea-level';
const nativeReviewPath = 'native-placement-review.json';
const nativeReview = await readOptionalJson(resolve(dir, nativeReviewPath));
const reviewed =
  nativeReview?.status === 'approved-preview' &&
  nativeReview.asset === assetId &&
  nativeReview.sourceHash === sourceHash &&
  Array.isArray(nativeReview.site?.anchor) &&
  nativeReview.site.anchor.length === anchor.length &&
  nativeReview.site.anchor.every((coordinate, axis) => coordinate === anchor[axis]) &&
  nativeReview.site.heading === heading &&
  nativeReview.site.elevation === elevation &&
  nativeReview.site.datum === datum;
const openPages = [
  'https://commons.wikimedia.org/wiki/Category:Biswa_Bangla_Gate',
  'https://www.openstreetmap.org/relation/17304258',
  'https://en.wikipedia.org/wiki/New_Town_Gate',
];
const limits = [
  'The arch curve, the section widths, the ring heights, the stairs and the lift tower come from one camera solved on a photograph against the mapped feet; heights have an uncertainty of about one metre.',
  'The published ring diameter of 60 m is a rounded or centre-line figure: the mapped ring and the photograph both give an outer radius of 32 m.',
  'The drawn ground at the north-eastern foot stands about 3 m above the junction, so the start of that stair is hidden.',
  'The ticket building at the lift, the restaurant inside the ring, the night lighting and the junction itself are outside the model.',
];

await emit('models/source.glb', master);
await json('spec.json', {
  id,
  assetId,
  title,
  category: 'observation-structure',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: anchor[0], latitude: anchor[1] },
  visualBrief:
    'Two crossing white steel arches with folded legs that run straight into the grass, a hanging gallery ring with teal glazing and pale diagonals outside and a rounded white shell inside, bars from the arches to the ring, open spiral stairs around the north-eastern and south-western legs, and a grey panelled lift tower with bridges beside the south-western one.',
  size,
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z toward the south-southwest road approach',
    origin: 'Intersection center at ground level',
  },
  sourceFacts: { archHeightMeters: 55, galleryDiameterMeters: 60, walkwayHeightMeters: 25 },
  mediumFiContext: { groundY: 0, scale: 1.6 },
  geometrySource:
    'Original geometry on the ring and the arch ends of OpenStreetMap relation 17304258, with published heights and a camera solved on an openly licensed photograph of 2020 (reference-rights/open-review.md).',
  materialMethod:
    'Metric shared surfaces for painted steel, trim and roof membrane. Local teal glazing.',
  sharedSurfaces: materialList.flatMap((material) =>
    material.sharedSurface ? [material.sharedSurface] : [],
  ),
  referencePages: [...openPages, ...references.references.map(({ url }) => url)],
  geographicProposal: {
    status: reviewed ? 'preview' : 'draft',
    anchor,
    heading,
    elevation,
    datum,
    groundModelY: 0,
    source: 'https://www.openstreetmap.org/relation/17304258',
    note: 'The mapped ring defines the center and the four mapped arch ends set the legs on their traffic islands. The stairs wind around the north-eastern and south-western legs, and the lift tower stands beside the latter.',
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/biswa-bangla-gate.mjs`,
    export: 'buildSkyline',
    errorMeters: 5,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 2, surfaces: gateSurfaces },
    },
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: reviewed ? 'reviewed-medium-fi' : 'pending',
  limitations: limits,
  qaCameras: [
    { name: 'from-the-south-west', position: [-47.8, 2.6, 71], lookAt: [-17.9, 14.5, 30.9], fov: 50 },
    { name: 'stair-and-lift', position: [-60, 9, 60], lookAt: [-37, 14, 36], fov: 46 },
    { name: 'street-approach', ...landmarkCamera },
    { name: 'opposite-quadrants', position: [-86, 44, -98], lookAt: [0, 25, 0], fov: 42 },
    { name: 'ring-void', position: [63, 138, -62], lookAt: [0, 23, 0], fov: 39 },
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
        transform: { pos: [0, -0.14, 0], rot: [0, 0, 0, 1], scale: [232, 0.2, 232] },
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
      { id: 'biswa-bangla-gate', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/biswa-bangla-gate.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'reference-rights/sources.json',
        'reference-rights/open-review.md',
        'geometry-review.md',
        'preview.png',
        ...(previous?.files.documents ?? []),
        ...(nativeReview ? [nativeReviewPath] : []),
      ]),
    ],
  },
});
console.log(`${id}: ${mesh.triangleCount} triangles · ${sourceHash}`);
