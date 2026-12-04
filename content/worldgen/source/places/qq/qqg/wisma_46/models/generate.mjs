/** Reproduce the published architectural-scale master and source bundle metadata. */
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
import { buildWisma46, heightMeters, surfaces } from './wisma-tower.mjs';

const id = 'wisma_46';
const title = 'Wisma 46';
const assetId = `molen.worldgen.structure.${id}`;
const sourcePath = `content/worldgen/source/places/qq/qqg/${id}`;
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
buildWisma46(authoring.wrap(builder));
const mesh = builder.finalize();
validateAuthoredMesh(mesh, id);
assert(mesh.triangleCount > 0 && mesh.triangleCount <= 16000, 'Wisma 46 master budget');
const materialList = authoring.materials(mesh.groups);
const master = Buffer.from(encodeGlb(mesh, materialList, title));
const sourceHash = hashBytes(master);
const gltf = JSON.parse(master.toString('utf8', 20, 20 + master.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, 'Wisma 46 uses shared surfaces without private textures');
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
assert.equal(min[1], 0, 'Wisma 46 local grade');
assert(Math.abs(max[1] - heightMeters) < 0.01, 'Wisma 46 architectural height');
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

const cameras = [
  { name: 'approach', position: [103, 119, 461], lookAt: [0, 130, 0], fov: 36 },
  { name: 'reverse-quarter', position: [-210, 173, -420], lookAt: [0, 130, 0], fov: 36 },
  { name: 'podium', position: [42, 7, 111], lookAt: [1, 25, 12], fov: 47 },
  { name: 'crown', position: [61, 222, 142], lookAt: [2, 222, 0], fov: 34 },
];
const references = await readOptionalJson(resolve(dir, 'reference-rights/sources.json'));
const anchor = [106.82, -6.20361];

await emit('models/source.glb', master);
await json('spec.json', {
  id,
  assetId,
  title,
  category: 'office-tower',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: anchor[0], latitude: anchor[1] },
  visualBrief:
    'A tall pale office slab with punched windows and bow-front blue glazing, topped by a tapering glazed shoulder and silver fountain-pen spire.',
  size,
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z toward the modeled public approach',
    origin: 'Ground level below the center of the main tower',
  },
  sourceFacts: {
    architecturalHeightMeters: heightMeters,
    aboveGroundStories: 46,
    typicalOfficeFloorAreaSquareMeters: [1700, 1750],
    completed: 1996,
  },
  geometrySource:
    'Original procedural exterior from architectural height, published typical floor area and exterior photographs.',
  materialMethod:
    'Shared plain concrete, stainless steel, painted metal and granite with metric UVs. Locally tinted blue-gray glazing.',
  sharedSurfaces: materialList.flatMap((material) =>
    material.sharedSurface ? [material.sharedSurface] : [],
  ),
  referencePages: references.references.map(({ url }) => url),
  geographicProposal: {
    status: 'draft',
    anchor,
    groundModelY: 0,
    source: 'https://en.wikipedia.org/wiki/Wisma_46',
    note: 'Published tower-center approximation. Named OSM way 334982528 appears to describe the broader site. Ground fit and footprint orientation need native review.',
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/wisma-tower.mjs`,
    export: 'buildSkyline',
    errorMeters: 2.1,
    surfaces,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 4.0, surfaces },
      street: { export: 'buildStreet', errorMeters: 2.66, surfaces },
      closeup: { export: 'buildCloseup', errorMeters: 0, surfaces },
    },
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: 'pending',
  limitations: [
    'The architectural tip is 261.9 m. Podium and shaft section, window spacing, crown breadth and spire offsets are reconstructed from photographs and published typical office floor area.',
    'The model represents the tower and its immediate podium. Logos, interiors, adjacent offices and garden details are outside scope.',
    'The registered feature identity, draft tower coordinate and photographed approach inform the placement proposal. Geographic review remains open.',
  ],
  qaCameras: cameras,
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
        transform: { pos: [0, -0.14, 0], rot: [0, 0, 0, 1], scale: [200, 0.2, 210] },
        renderable: {
          kind: 'primitive',
          ref: 'box',
          materialRef: 'palette:#aaa69d',
          shadows: { receive: true },
        },
      },
    },
    {
      id: 'environment',
      components: {
        environment: {
          ambient: { sky: '#ccdce8', ground: '#888683', intensity: 1.4 },
          sun: { direction: [-8, 13, 9], color: '#fff6e7', intensity: 3, castShadow: true },
          background: '#ccdce8',
          toneMapping: 'neutral',
          exposure: 1.03,
          shadows: 'high',
        },
      },
    },
  ],
  camera: {
    mode: 'fixed',
    position: cameras[0].position,
    lookAt: cameras[0].lookAt,
    fov: cameras[0].fov,
  },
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
      { id: 'wisma-46', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/wisma-tower.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'reference-rights/sources.json',
        'geometry-review.md',
        'preview.png',
        ...(previous?.files.documents ?? []),
      ]),
    ],
  },
});
console.log(`${id}: ${mesh.triangleCount} triangles · ${sourceHash}`);
