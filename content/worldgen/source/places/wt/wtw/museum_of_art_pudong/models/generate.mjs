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
import site from '../site-outline.json' with { type: 'json' };
import { buildMuseum, museumSurfaces } from './museum.mjs';

const id = 'museum_of_art_pudong';
const title = 'Museum of Art Pudong';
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
const authoring = createArchitecturalSurfaceAuthoring(museumSurfaces);
const builder = new MeshBufferBuilder();
buildMuseum(authoring.wrap(builder));
const mesh = builder.finalize();
validateAuthoredMesh(mesh, id);
assert(mesh.triangleCount > 0 && mesh.triangleCount <= 16000, 'Museum of Art Pudong master budget');
const materialList = authoring.materials(mesh.groups);
const master = Buffer.from(encodeGlb(mesh, materialList, title));
const sourceHash = hashBytes(master);
const gltf = JSON.parse(master.toString('utf8', 20, 20 + master.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, 'Museum of Art Pudong has no private texture copies');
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
assert(Math.abs(min[1] + 2.95) <= 0.001, 'Museum of Art Pudong waterfront footing');
assert.equal(max[1], 46, 'Estimated attached east shaft above the published 30 m building');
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

const entranceCamera = { position: [-80, 54, 169], lookAt: [0, 12, 5], fov: 36 };
const landmarkCamera = { position: [38, 6, 125], lookAt: [0, 13, 24], fov: 47 };
const references = await readOptionalJson(resolve(dir, 'reference-rights/sources.json'));
const { anchor, heading } = site;
const limits = [
  'The published 30 m roof height and mapped plan set scale. The rooftop geometry, entrance threshold, wall joints and window arrangement are approximate exterior reconstruction.',
  'The waterfront footbridge and stairs run from the mapped recess toward the riverside path. Their exact alignment is approximate. The separate signal tower, artworks, interior galleries, signage and night installations are excluded.',
  'The occupied plan follows the retained named map footprint. The local terrace grades are exterior estimates following the retained waterfront heights.',
];

await emit('models/source.glb', master);
await json('spec.json', {
  id,
  assetId,
  title,
  category: 'museum',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: anchor[0], latitude: anchor[1] },
  visualBrief:
    'Two recessed river-facing mirror galleries, a pale stone mass, angular plaza-side returns, rooftop terraces and a diagonal waterfront footbridge.',
  size,
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z toward the west and the Huangpu River',
    origin: 'Approximate ground beneath the mapped museum center',
  },
  sourceFacts: {
    mainBuildingHeightMeters: 30,
    estimatedShaftHeightMeters: 46,
    mirrorHallsMeters: [6, 11],
    footbridgeMeters: 53,
    opened: 2021,
  },
  geometrySource:
    'Original deterministic reconstruction from the attributed map outline, published venue dimensions and exterior photographs.',
  materialMethod:
    'Shared white granite, painted metal, concrete and roof membrane with metric UVs. Local blue-grey glass and reflective mirror-gallery panes.',
  sharedSurfaces: materialList.flatMap((material) =>
    material.sharedSurface ? [material.sharedSurface] : [],
  ),
  referencePages: references.references.map(({ url }) => url),
  geographicProposal: {
    status: 'preview',
    anchor,
    heading,
    groundModelY: 0,
    source: site.way,
    sourceDocument: 'site-outline.json',
    note: 'Retained PMTiles polygon and west frontage fix alignment. The native placement review records the local terrain and bridge landing checks.',
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/museum.mjs`,
    export: 'buildSkyline',
    errorMeters: 5,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 2, surfaces: museumSurfaces },
    },
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: 'reviewed-medium-fi',
  limitations: limits,
  qaCameras: [
    { name: 'mirror-galleries', ...landmarkCamera },
    { name: 'plaza-returns', position: [-94, 36, -161], lookAt: [-7, 18, -4], fov: 42 },
    { name: 'roof-terraces', position: [107, 156, -85], lookAt: [0, 12, 0], fov: 40 },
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
    definitions: ['spec.json', 'scene.json', 'site-outline.json'],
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
      { id: 'museum', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/museum.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'reference-rights/sources.json',
        'geometry-review.md',
        'native-placement-review.json',
        'preview.png',
        ...(previous?.files.documents ?? []),
      ]),
    ],
  },
});
console.log(`${id}: ${mesh.triangleCount} triangles · ${sourceHash}`);
