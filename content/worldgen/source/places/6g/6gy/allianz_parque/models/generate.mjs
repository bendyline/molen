/** Build the portable geometry and maintain its authored source inventory. */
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
import { buildDistrict, buildModel, buildSkyline, surfaces } from './geometry.mjs';

const dir = fileURLToPath(new URL('..', import.meta.url));
const profile = JSON.parse(await readFile(resolve(dir, 'authoring.json'), 'utf8'));
const {
  id,
  title,
  category,
  facts,
  geographic,
  documents,
  preview,
  cameras,
  visualBrief,
  limitations,
} = profile;
const assetId = `molen.worldgen.structure.${id}`;
const sourcePath = `content/worldgen/source/places/6g/6gy/${id}`;
const check = process.argv.includes('--check');
const readPrevious = async (file) =>
  readFile(resolve(dir, file)).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });

async function emit(name, bytes) {
  const old = await readPrevious(name);
  if (check) assert(old?.equals(bytes), `${name}: stale generated output`);
  else if (!old?.equals(bytes)) await writeIndex(resolve(dir, name), bytes);
}

const outputJson = (name, value) =>
  emit(name, Buffer.from(biomeJson(value, `${sourcePath}/${name}`)));
function geometry(build, label, budget) {
  const authoring = createArchitecturalSurfaceAuthoring(surfaces);
  const builder = new MeshBufferBuilder();
  build(authoring.wrap(builder));
  const mesh = builder.finalize();
  validateAuthoredMesh(mesh, `${id}/${label}`);
  assert(
    mesh.triangleCount > 0 && mesh.triangleCount <= budget,
    `${id}/${label}: ${mesh.triangleCount} exceeds ${budget}`,
  );
  return { mesh, materials: authoring.materials(mesh.groups) };
}
const { mesh, materials } = geometry(buildModel, 'master', 16000);
const { mesh: skyline } = geometry(buildSkyline, 'skyline', 1000);
const { mesh: district } = geometry(buildDistrict, 'district', 4000);
const glb = Buffer.from(encodeGlb(mesh, materials, title));
const sha256 = hashBytes(glb);
const nativeReviewPath = 'native-placement-review.json';
const nativeReview = await readOptionalJson(resolve(dir, nativeReviewPath));
const reviewed =
  nativeReview?.status === 'approved-preview' &&
  nativeReview.asset === assetId &&
  nativeReview.sourceHash === sha256 &&
  Array.isArray(nativeReview.site?.anchor) &&
  nativeReview.site.anchor.length === geographic.anchor.length &&
  nativeReview.site.anchor.every((coordinate, axis) => coordinate === geographic.anchor[axis]) &&
  nativeReview.site.heading === geographic.heading &&
  nativeReview.site.elevation === geographic.elevation &&
  nativeReview.site.datum === geographic.datum;
const gltf = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, 'Unexpected private textures');
const sharedSurfaces = materials.flatMap((material) =>
  material.sharedSurface ? [material.sharedSurface] : [],
);
for (const surface of sharedSurfaces)
  assert(
    gltf.materials.some((m) => m.extras?.molenSurface?.ref === surface.ref),
    `Missing ${surface.ref}`,
  );

const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(mesh.positions[i], min[axis]);
  max[axis] = Math.max(mesh.positions[i], max[axis]);
}
assert.equal(min[1], -2.5, `${id}: foundation skirt reaches uneven native ground`);
const assetSize = max.map((value, i) => value - min[i]);
const prior = await readOptionalJson(resolve(dir, 'source.json'));
const oldMaster = await readPrevious('models/source.glb');
if (prior && oldMaster)
  assert.equal(hashBytes(oldMaster), prior.files.models[0].sha256, 'Preserve artist-edited source');
const references = JSON.parse(
  await readFile(resolve(dir, 'reference-rights/sources.json'), 'utf8'),
);

await outputJson('spec.json', {
  id,
  assetId,
  ...(profile.wikidataId ? { wikidataId: profile.wikidataId } : {}),
  title,
  category,
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: geographic.anchor[0], latitude: geographic.anchor[1] },
  visualBrief,
  size: assetSize,
  actualBounds: { min, max },
  nativeAxes: profile.axes,
  sourceFacts: facts,
  sharedSurfaces,
  referencePages: references.references.map(({ url }) => url),
  geographicProposal: { ...geographic, status: reviewed ? 'preview' : 'draft' },
  fidelityTarget: 'medium-fi',
  fidelityStatus: reviewed ? 'reviewed-medium-fi' : 'pending',
  limitations,
  qaCameras: cameras,
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/geometry.mjs`,
    export: 'buildSkyline',
    errorMeters: 5,
    surfaces,
    authoredLevels: { district: { export: 'buildDistrict', errorMeters: 2, surfaces } },
  },
  importOptions: { optimize: false },
  mesh: {
    triangles: mesh.triangleCount,
    vertices: mesh.vertexCount,
    materials: materials.length,
    bytes: glb.length,
    sha256,
  },
});
await outputJson('scene.json', {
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
        transform: { pos: [0, -0.14, 0], rot: [0, 0, 0, 1], scale: [380, 0.2, 380] },
        renderable: {
          kind: 'primitive',
          ref: 'box',
          materialRef: 'palette:#a4a394',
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
  camera: { mode: 'fixed', ...preview },
  physics: { engine: 'none' },
});
await outputJson('source.json', {
  format: 'molen/source-bundle@1',
  id: assetId,
  kind: 'static-structure',
  title,
  files: {
    definitions: ['authoring.json', 'spec.json', 'scene.json'],
    models: [
      {
        path: 'models/source.glb',
        assetId,
        output: structureAssetPathFromSource(sourcePath),
        pipeline: 'import',
        sha256,
      },
    ],
    generators: [
      { id: 'build', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/geometry.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'reference-rights/sources.json',
        ...documents,
        ...(prior?.files.documents ?? []),
        ...(nativeReview ? [nativeReviewPath] : []),
      ]),
    ],
  },
});
await emit('models/source.glb', glb);
console.log(
  `${id}: ${mesh.triangleCount} master, ${district.triangleCount} district, ${skyline.triangleCount} skyline triangles · ${sha256}`,
);
