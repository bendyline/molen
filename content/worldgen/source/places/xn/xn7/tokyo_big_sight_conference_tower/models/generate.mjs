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
import { buildConferenceTower, footingBottom, towerSurfaces } from './conference-tower.mjs';
import { pedestrianDeckFooting } from './station-deck.mjs';

const id = 'tokyo_big_sight_conference_tower';
const title = 'Tokyo Big Sight Conference Tower';
const assetId = `molen.worldgen.structure.${id}`;
const sourcePath = `content/worldgen/source/places/xn/xn7/${id}`;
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
const authoring = createArchitecturalSurfaceAuthoring(towerSurfaces);
const builder = new MeshBufferBuilder();
buildConferenceTower(authoring.wrap(builder));
const mesh = builder.finalize();
validateAuthoredMesh(mesh, id);
assert(mesh.triangleCount > 0 && mesh.triangleCount <= 16000, 'Conference Tower master budget');
const materialList = authoring.materials(mesh.groups);
const master = Buffer.from(encodeGlb(mesh, materialList, title));
const sourceHash = hashBytes(master);
const gltf = JSON.parse(master.toString('utf8', 20, 20 + master.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, 'Conference Tower has no private texture copies');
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
assert.equal(min[1], Math.fround(Math.min(footingBottom, pedestrianDeckFooting)), 'Foundation depth');
assert.equal(max[1], 58, 'Conference Tower published height');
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

const entranceCamera = { position: [103, 73, 143], lookAt: [0, 25, 3], fov: 40 };
const landmarkCamera = { position: [25, 8, 130], lookAt: [0, 27, 6], fov: 44 };
const references = await readOptionalJson(resolve(dir, 'reference-rights/sources.json'));
const nativeReview = await readOptionalJson(resolve(dir, 'native-placement-review.json'));
const reviewed = nativeReview?.status === 'approved-preview' && nativeReview.sourceHash === sourceHash;
const anchor = [139.79407095, 35.6297844];
const heading = -2.560797765557248;
const limits = [
  'The published 58 m height and retained mapped roof footprint set the tower scale. Rooftop installations and the height of the exterior concourse supports are approximations.',
  'The tower and the mapped level-two approach are included. The exhibition halls, station interior, public art and logos are outside the model scope.',
  'The mapped roof perimeter fixes the anchor and the station-side plaza fixes the entrance direction. The trial ground datum uses public GSI elevation data.',
];

await emit('models/source.glb', master);
await json('spec.json', {
  id,
  assetId,
  title,
  category: 'conference-center',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: anchor[0], latitude: anchor[1] },
  visualBrief:
    'Four inverted titanium pyramids over glazed shafts, with an open elevated entrance plaza and a central rooftop landing pad.',
  size,
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z toward the entrance plaza',
    origin: 'Ground under tower center',
  },
  sourceFacts: { architecturalHeightMeters: 58, aboveGroundStories: 8, opened: 1996 },
  geometrySource:
    'Original deterministic construction from operator dimensions and exterior photographs.',
  materialMethod:
    'Shared stainless steel, painted metal, concrete and roof membrane with metric UVs. Local blue-grey glazing.',
  sharedSurfaces: materialList.flatMap((material) =>
    material.sharedSurface ? [material.sharedSurface] : [],
  ),
  referencePages: references.references.map(({ url }) => url),
  geographicProposal: {
    status: reviewed ? 'preview' : 'draft',
    anchor,
    heading,
    datum: 'sea-level',
    elevation: 7.1,
    groundModelY: 0,
    source: 'https://www.openstreetmap.org/way/154080988',
    note: 'Fit to the named Conference Tower outline and its contiguous level-two pedestrian deck. The entrance grade follows public GSI elevation data.',
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/conference-tower.mjs`,
    export: 'buildSkyline',
    errorMeters: 5,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 2, surfaces: towerSurfaces },
    },
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: reviewed ? 'reviewed-medium-fi' : 'pending',
  limitations: limits,
  qaCameras: [
    { name: 'entrance-plaza', ...landmarkCamera },
    { name: 'canopy', position: [4, 8.1, 58], lookAt: [0, 14.7, 31], fov: 63 },
    { name: 'station-link', position: [130, 62, 255], lookAt: [85, 8, 160], fov: 61 },
    { name: 'rear-approach', position: [-102, 62, -131], lookAt: [0, 26, 0], fov: 41 },
    { name: 'roof-separation', position: [100, 158, -119], lookAt: [0, 24, 1], fov: 39 },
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
        transform: { pos: [0, -0.14, 0], rot: [0, 0, 0, 1], scale: [760, 0.2, 760] },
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
      { id: 'conference-tower', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/conference-tower.mjs' },
      { id: 'station-deck', path: 'models/station-deck.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'reference-rights/sources.json',
        'geometry-review.md',
        'native-placement-diagnostic.json',
        ...(previous?.files.documents ?? []),
      ]),
    ],
  },
});
console.log(`${id}: ${mesh.triangleCount} triangles · ${sourceHash}`);
