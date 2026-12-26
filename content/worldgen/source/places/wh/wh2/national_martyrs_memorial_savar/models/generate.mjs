/** Build the memorial master and preview scene from its original geometric recipe. */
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
import {
  buildMemorial,
  foundationDepthMeters,
  heightMeters,
  surfaces,
  terraceY,
} from './savar-memorial.mjs';

const id = 'national_martyrs_memorial_savar';
const title = 'National Martyrs’ Memorial';
const assetId = `molen.worldgen.structure.${id}`;
const sourcePath = `content/worldgen/source/places/wh/wh2/${id}`;
const dir = fileURLToPath(new URL('../', import.meta.url));
const check = process.argv.includes('--check');
const masterPath = 'models/source.glb';
const prior = await readOptionalJson(resolve(dir, 'source.json'));
const references = await readOptionalJson(resolve(dir, 'reference-rights/sources.json'));
const frame = await readOptionalJson(resolve(dir, 'draft-placement-evidence.json'));
const nativeReview = await readOptionalJson(resolve(dir, 'native-placement-review.json'));

async function readOptionalFile(path) {
  return readFile(resolve(dir, path)).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
}

async function emit(path, data) {
  const file = resolve(dir, path);
  const bytes = Buffer.isBuffer(data)
    ? data
    : Buffer.from(biomeJson(data, `${sourcePath}/${path}`));
  const existing = await readOptionalFile(path);
  if (check) assert(existing?.equals(bytes), `${id}: stale ${path}`);
  else if (!existing?.equals(bytes)) await writeIndex(file, bytes);
}

const authoring = createArchitecturalSurfaceAuthoring(surfaces);
const builder = new MeshBufferBuilder();
buildMemorial(authoring.wrap(builder));
const mesh = builder.finalize();
validateAuthoredMesh(mesh, id);
assert(
  mesh.triangleCount > 0 && mesh.triangleCount <= 1000,
  'The folded monument must fit all LODs',
);
const materials = authoring.materials(mesh.groups);
const master = Buffer.from(encodeGlb(mesh, materials, title));
const sourceHash = hashBytes(master);
const oldMaster = await readOptionalFile(masterPath);
if (prior && oldMaster)
  assert.equal(
    hashBytes(oldMaster),
    prior.files.models[0].sha256,
    `${id}: preserve an edited master`,
  );
const gltf = JSON.parse(master.toString('utf8', 20, 20 + master.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, `${id}: unexpected embedded texture`);
const sharedSurfaces = materials.map((material) => material.sharedSurface);
assert.deepEqual(
  gltf.materials.map((material) => material.extras?.molenSurface),
  sharedSurfaces,
);
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert(Math.abs(min[1] + foundationDepthMeters) < 1e-5, 'The lower brick terrace is embedded');
assert(
  Math.abs(max[1] - terraceY - heightMeters) < 0.00001,
  'Published height above the terrace must control scale',
);

const { anchor, heading, elevation } = frame;
const reviewed =
  nativeReview?.status === 'approved-preview' &&
  nativeReview.asset === assetId &&
  nativeReview.sourceHash === sourceHash;
const defaultCamera = { position: [-66, 34, 150], lookAt: [0, 16, 14], fov: 30 };
const limitations = [
  'The published 150 ft (45.72 m) is taken from the brick terrace to the top of the metal point. The feet, folds and crests were fitted to four open photographs with the mapped footprint as the scale; the uncertainty is about 0.5 m.',
  reviewed
    ? 'The brick foundation and centered first tread meet sampled native terrain. The park outside the terrace uses native water, landscaping and standard paving.'
    : 'The OSM footprint and its axis establish the pose. The open terrain holds a false hill at the monument, so the ground contact waits for a site grade.',
  'The model is the folded monument with its brick terrace, two side flights and the inner slab and wedge of the front wall. Door openings between the walls are left out. The preview represents the pool and lawn separately.',
];

await emit(masterPath, master);
await emit('spec.json', {
  id,
  assetId,
  title,
  category: 'memorial',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: anchor[0], latitude: anchor[1] },
  visualBrief:
    'Seven nested V-shaped concrete walls whose feet stand on one front line toward the pool: the narrowest in front rises to 45.7 m, each one behind it is wider and lower. Vertical folds on the axis, pale sloping front edges, a red-brick terrace, and an outline that changes from a concave spire (front, rear) to a staircase of blades (side).',
  size: max.map((value, axis) => value - min[axis]),
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z toward the ceremonial and pool approach',
    origin: 'Paved court level below the center of the wall sequence; the walls stand 1.4 m higher on the terrace',
  },
  sourceFacts: { architecturalHeightMeters: heightMeters, foldedWallPairs: 7, inaugurated: 1982 },
  geometrySource:
    'Original deterministic geometry fitted to four open photographs, the mapped footprint and the published height.',
  materialMethod:
    'Shared exposed concrete and brick graphs with metric UVs and portable vertex tints.',
  sharedSurfaces,
  referencePages: references.references.map(({ url }) => url),
  geographicProposal: {
    status: reviewed ? 'preview' : 'draft',
    anchor,
    heading,
    elevationMeters: elevation,
    groundModelY: 0,
    source: frame.source,
    note: frame.note,
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/savar-memorial.mjs`,
    export: 'buildSkyline',
    errorMeters: 0,
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: reviewed ? 'reviewed-medium-fi' : 'pending',
  limitations,
  qaCameras: [
    { name: 'axial-approach', position: [0, 7.5, 126], lookAt: [0, 16, 13], fov: 36 },
    { name: 'lateral-folds', position: [-108, 6, 78], lookAt: [0, 23, 0], fov: 24 },
    { name: 'three-quarter-folds', position: [-66, 59, 166], lookAt: [0, 20, 5], fov: 22 },
    { name: 'rear-terrace', position: [-50, 22, -83], lookAt: [0, 17, 0], fov: 36 },
    { name: 'rear-fold', position: [0, 3, -52], lookAt: [0, 21, 0], fov: 60 },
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

function sceneBox(id, pos, scale, color) {
  return {
    id,
    components: {
      transform: { pos, rot: [0, 0, 0, 1], scale },
      renderable: {
        kind: 'primitive',
        ref: 'box',
        materialRef: `palette:${color}`,
        shadows: { receive: true },
      },
    },
  };
}

await emit('scene.json', {
  format: 'molen/scene@3',
  name: `${title} exterior preview`,
  seed: id,
  tickRate: 30,
  entities: [
    {
      id: 'memorial',
      components: {
        transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
        renderable: { kind: 'gltf', ref: assetId, shadows: { cast: true, receive: true } },
      },
    },
    sceneBox('ground', [0, -0.22, 32], [210, 0.4, 260], '#849760'),
    sceneBox('court', [0, -0.05, 76], [66, 0.14, 110], '#b0604c'),
    sceneBox('pool', [-2, 0.05, 80], [13.4, 0.032, 60.8], '#536f70'),
    {
      id: 'environment',
      components: {
        environment: {
          ambient: { sky: '#c6ddea', ground: '#8e8266', intensity: 1.4 },
          sun: { direction: [-8, 12, 7], color: '#fff6e7', intensity: 3, castShadow: true },
          background: '#bfd8e7',
          toneMapping: 'neutral',
          exposure: 1.03,
          shadows: 'high',
        },
      },
    },
  ],
  camera: { mode: 'fixed', ...defaultCamera },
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
        sha256: sourceHash,
      },
    ],
    generators: [
      { id: 'savar-memorial', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/savar-memorial.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'REVIEW.md',
        'preview.png',
        'reference-rights/sources.json',
        ...(prior?.files.documents ?? []),
        ...(nativeReview ? ['native-placement-review.json'] : []),
      ]),
    ],
  },
});
console.log(`${id}: ${mesh.triangleCount} triangles · ${sourceHash}`);
