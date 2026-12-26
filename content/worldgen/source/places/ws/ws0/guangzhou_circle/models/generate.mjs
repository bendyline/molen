/** Rebuild the Guangzhou Circle exterior and its preview metadata. */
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
import { buildGuangzhouCircle, surfaces } from './guangzhou-circle.mjs';

const dir = fileURLToPath(new URL('../', import.meta.url));
const sourcePath = 'content/worldgen/source/places/ws/ws0/guangzhou_circle';
const id = 'guangzhou_circle';
const title = 'Guangzhou Circle';
const assetId = `molen.worldgen.structure.${id}`;
const check = process.argv.includes('--check');
const coordinate = { longitude: 113.253959, latitude: 23.052860351 };
const references = await readOptionalJson(resolve(dir, 'reference-rights/sources.json'));
const authoring = createArchitecturalSurfaceAuthoring(surfaces);
const builder = new MeshBufferBuilder();
buildGuangzhouCircle(authoring.wrap(builder));
const mesh = builder.finalize();
validateAuthoredMesh(mesh, id);
assert(mesh.triangleCount > 0 && mesh.triangleCount <= 16000, `${id}: master exceeds its budget`);
const materials = authoring.materials(mesh.groups);
const bytes = Buffer.from(encodeGlb(mesh, materials, title));
const sha256 = hashBytes(bytes);
const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, `${id}: unexpected embedded texture`);
assert.equal(materials.filter((material) => material.sharedSurface).length, 2);
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert(Math.abs(min[1] + 2.6) < 0.001, `${id}: the discs and columns must reach below the exterior datum`);
assert(Math.abs(max[1] - 138) < 0.1, `${id}: roof height differs from published height`);
const masterPath = 'models/source.glb';
const prior = await readOptionalJson(resolve(dir, 'source.json'));
const oldMaster = await readFile(resolve(dir, masterPath)).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (prior && oldMaster) {
  assert.equal(
    hashBytes(oldMaster),
    prior.files.models[0].sha256,
    `${id}: preserve an edited master`,
  );
}

async function emit(path, data) {
  const file = resolve(dir, path);
  const value = Buffer.isBuffer(data) ? data : Buffer.from(biomeJson(data, file));
  const existing = await readFile(file).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (check) assert(existing?.equals(value), `${id}: stale ${path}`);
  else if (!existing?.equals(value)) await writeIndex(file, value);
}

const sky = { position: [112, 107, 257], lookAt: [0, 69, 0], fov: 36 };
await emit('spec.json', {
  id,
  assetId,
  title,
  category: 'skyscraper',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: coordinate,
  visualBrief:
    'Two pale gold lattice discs cut off by the ground, a round 48 m opening, staggered blocks of golden glass between the discs, columns under both ends and two crossing entrance arches.',
  size: max.map((value, axis) => value - min[axis]),
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z toward the Pearl River',
    origin: 'Terrain datum at the center of the tower',
  },
  sourceFacts: { heightMeters: 138, openingDiameterMeters: 48, floors: 33, completionYear: 2013 },
  referencePages: references.references.map(({ url }) => url),
  sharedSurfaces: materials.flatMap((material) =>
    material.sharedSurface ? [material.sharedSurface] : [],
  ),
  geographicProposal: {
    status: 'preview',
    anchor: [coordinate.longitude, coordinate.latitude],
    heading: 0.541314548062,
    groundModelY: 0,
    note: 'The center and river-facing heading come from OSM way 520960738. The Earth placement and its review record govern runtime status.',
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/guangzhou-circle.mjs`,
    export: 'buildSkyline',
    errorMeters: 6,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 1.2, surfaces },
    },
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: 'reviewed-medium-fi',
  limitations: [
    'Overall height and opening follow published values. The diameter and depth of the discs, the lattice and the blocks were measured on open photographs, to about a metre. The far end and the land side repeat what the photographs show of the others.',
    'Exterior only. Interior floors, surrounding roads and grounds, signs and corporate marks are omitted.',
  ],
  qaCameras: [
    { name: 'riverfront', ...sky },
    { name: 'side-cantilevers', position: [235, 40, 60], lookAt: [0, 66, 0], fov: 42 },
    { name: 'entry', position: [22, 3, 78], lookAt: [0, 15, 14], fov: 49 },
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
await emit('scene.json', {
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
        transform: { pos: [0, -0.12, 0], rot: [0, 0, 0, 1], scale: [350, 0.2, 350] },
        renderable: {
          kind: 'primitive',
          ref: 'box',
          materialRef: 'palette:#a49c88',
          shadows: { receive: true },
        },
      },
    },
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
  camera: { mode: 'fixed', ...sky },
  physics: { engine: 'none' },
});
await emit('source.json', {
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
      { id: 'guangzhou-circle', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/guangzhou-circle.mjs' },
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
        ...(prior?.files.documents ?? []),
      ]),
    ],
  },
});
await emit(masterPath, bytes);
console.log(`${id}: ${mesh.triangleCount} triangles, ${sha256}`);
