/** Rebuild the original Tri-Bowl source GLB and preview metadata. */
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
import { buildDistrict, buildSkyline, buildTriBowl, skylightY, surfaces } from './tri-bowl.mjs';

const dir = fileURLToPath(new URL('../', import.meta.url));
const sourcePath = 'content/worldgen/source/places/wy/wyd/incheon_tri_bowl';
const id = 'incheon_tri_bowl';
const title = 'Tri-Bowl';
const assetId = `molen.worldgen.structure.${id}`;
const check = process.argv.includes('--check');
const plan = await readOptionalJson(resolve(dir, 'site-plan.json'));
const [longitude, latitude] = plan.anchor;
const coordinate = { longitude, latitude };
const reference = JSON.parse(await readFile(resolve(dir, 'reference-rights/sources.json'), 'utf8'));
const masterPath = 'models/source.glb';
const source = await readOptionalJson(resolve(dir, 'source.json'));
const nativeReview = await readOptionalJson(resolve(dir, 'native-placement-review.json'));

function buildModel(draw, budget) {
  const builder = new MeshBufferBuilder();
  const authoring = createArchitecturalSurfaceAuthoring(surfaces);
  draw(authoring.wrap(builder));
  const mesh = builder.finalize();
  validateAuthoredMesh(mesh, id);
  assert(
    mesh.triangleCount > 0 && mesh.triangleCount <= budget,
    `${id}: ${mesh.triangleCount} triangles exceed ${budget}`,
  );
  return { mesh, materials: authoring.materials(mesh.groups) };
}

const { mesh, materials } = buildModel(buildTriBowl, 5000);
const district = buildModel(buildDistrict, 4000).mesh;
const skyline = buildModel(buildSkyline, 1000).mesh;
const bytes = Buffer.from(encodeGlb(mesh, materials, title));
const sha256 = hashBytes(bytes);
const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0, `${id}: unexpected embedded texture`);
const sharedSurfaces = materials.flatMap((material) =>
  material.sharedSurface ? [material.sharedSurface] : [],
);
assert.equal(sharedSurfaces.length, 4);
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert.equal(min[1], 0, `${id}: basin bottom must meet the preview datum`);
assert(Math.abs(max[1] - skylightY) < 1e-5, `${id}: unexpected highest skylight`);

async function readIfPresent(file) {
  return readFile(file).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
}
const oldMaster = await readIfPresent(resolve(dir, masterPath));
if (source && oldMaster)
  assert.equal(
    hashBytes(oldMaster),
    source.files.models[0].sha256,
    `${id}: preserve an edited master`,
  );

async function emit(path, data) {
  const file = resolve(dir, path);
  const value = Buffer.isBuffer(data) ? data : Buffer.from(biomeJson(data, file));
  const existing = await readIfPresent(file);
  if (check) assert(existing?.equals(value), `${id}: stale ${path}`);
  else if (!existing?.equals(value)) await writeIndex(file, value);
}

const overview = { position: [100, 72, 115], lookAt: [-3, 5, 0], fov: 41 };
const reviewed =
  nativeReview?.status === 'approved-preview' &&
  nativeReview.asset === assetId &&
  nativeReview.sourceHash === sha256;
await emit('spec.json', {
  id,
  assetId,
  title,
  category: 'arts center',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: coordinate,
  visualBrief:
    'Three linked upward-flaring silver and concrete shells under a flat roof, with raised skylights, a reflecting basin and a narrow entrance bridge.',
  size: max.map((value, axis) => value - min[axis]),
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z along the public entrance bridge toward the paved landing',
    origin: 'Registered reflecting basin base',
  },
  sourceFacts: {
    openingYear: 2010,
    aboveGroundFloors: 3,
    publishedBuildingAreaMetersSquared: 3159.31,
    approximateMappedHeightMeters: 20,
  },
  referencePages: reference.references.map(({ url }) => url),
  sharedSurfaces,
  geographicProposal: {
    status: reviewed ? 'preview' : 'draft',
    anchor: plan.anchor,
    heading: plan.heading,
    elevationMeters: plan.elevation,
    groundModelY: 0,
    note: reviewed
      ? 'The connected roof and basin rim fit their independent mapped outlines. The public footbridge meets the repaired park landing.'
      : 'Mapped roof outline, situated basin corners and entrance bridge. Native placement and a localized basin datum await visual confirmation.',
  },
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/tri-bowl.mjs`,
    export: 'buildSkyline',
    errorMeters: 2.4,
    authoredLevels: {
      district: { export: 'buildDistrict', errorMeters: 0.8, surfaces },
    },
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: reviewed ? 'reviewed-medium-fi' : 'pending',
  limitations: [
    'Roof lobes, basin and footbridge follow the OpenStreetMap outline, pond and footways; upper seams follow public views and floor plans. Skylights are a generic pattern. Individual shell dimensions, cladding and terrain are approximate.',
    'The water uses a portable color and gloss. Live reflections, media lighting, landscape and interiors are outside this exterior study.',
  ],
  qaCameras: [
    { name: 'park-overview', ...overview },
    { name: 'connected-roofs', position: [85, 105, -100], lookAt: [-4, 6, -2], fov: 38 },
    { name: 'approach', position: [11, 4.9, 63], lookAt: [5, 7, 12], fov: 51 },
    { name: 'west-shell', position: [-67, 6.3, -44], lookAt: [-7, 9, 0], fov: 52 },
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
        transform: { pos: [0, -0.12, 0], rot: [0, 0, 0, 1], scale: [250, 0.2, 250] },
        renderable: {
          kind: 'primitive',
          ref: 'box',
          materialRef: 'palette:#a9a08a',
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
  camera: { mode: 'fixed', ...overview },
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
      { id: 'tri-bowl', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/tri-bowl.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'reference-rights/sources.json',
        'site-plan.json',
        ...(source?.files.documents ?? []),
        ...(nativeReview ? ['native-placement-review.json'] : []),
      ]),
    ],
  },
});
await emit(masterPath, bytes);
console.log(
  `${id}: ${mesh.triangleCount} master, ${district.triangleCount} district, ${skyline.triangleCount} skyline triangles, ${sha256}`,
);
