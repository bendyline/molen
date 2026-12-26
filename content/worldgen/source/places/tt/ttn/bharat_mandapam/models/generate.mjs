/** Emit the deterministically authored convention-hall master and review scene. */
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
  root,
  writeIndex,
} from '../../../../../../../../packages/worldgen/scripts/structure-model-files.mjs';
import { buildDistrict, buildMandapam, buildSkyline, buildStreet, surfaces } from './mandapam.mjs';

const dir = fileURLToPath(new URL('../', import.meta.url));
const sourcePath = 'content/worldgen/source/places/tt/ttn/bharat_mandapam';
const id = 'bharat_mandapam';
const assetId = `molen.worldgen.structure.${id}`;
const title = 'Bharat Mandapam';
const modelPath = 'models/source.glb';
const source = await readOptionalJson(resolve(dir, 'source.json'));
const frame = await readOptionalJson(resolve(dir, 'map-frame.json'));
const rights = await readOptionalJson(resolve(dir, 'reference-rights/sources.json'));
const check = process.argv.includes('--check');

function meshFor(build, label, cap) {
  const builder = new MeshBufferBuilder();
  const authoring = createArchitecturalSurfaceAuthoring(surfaces);
  build(authoring.wrap(builder));
  const mesh = builder.finalize();
  validateAuthoredMesh(mesh, `${id}/${label}`);
  assert(
    mesh.triangleCount > 0 && mesh.triangleCount <= cap,
    `${label}: ${mesh.triangleCount} triangles`,
  );
  return { mesh, materials: authoring.materials(mesh.groups) };
}
const { mesh, materials } = meshFor(buildMandapam, 'master', 16000);
const skyline = meshFor(buildSkyline, 'skyline', 1000);
const district = meshFor(buildDistrict, 'district', 4000);
const street = meshFor(buildStreet, 'street', 16000);
const bytes = Buffer.from(encodeGlb(mesh, materials, title));
const sha256 = hashBytes(bytes);
const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0);
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert(min[1] < 0 && Math.abs(max[1] - 31.5) < 0.005);
const olderMaster = await readFile(resolve(dir, modelPath)).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (olderMaster && source)
  assert.equal(hashBytes(olderMaster), source.files.models[0].sha256, 'Preserve edited master');

async function emit(path, value) {
  const file = resolve(dir, path);
  const contents = Buffer.isBuffer(value)
    ? value
    : Buffer.from(biomeJson(value, resolve(root, sourcePath, path)));
  const previous = await readFile(file).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (check) assert(previous?.equals(contents), `Stale output ${path}`);
  else if (!previous?.equals(contents)) await writeIndex(file, contents);
}
const cameras = [
  { name: 'south-exterior', position: [109, 63, 171], lookAt: [0, 14, 0], fov: 47 },
  { name: 'plaza-front', position: [15, 7, 190], lookAt: [0, 16, 0], fov: 38 },
  { name: 'arrival-canopy', position: [30, 7, 108], lookAt: [0, 14, 27], fov: 60 },
  { name: 'rear-return', position: [-101, 45, -150], lookAt: [0, 14, 0], fov: 49 },
  { name: 'conch-roof', position: [88, 140, 123], lookAt: [0, 11, 0], fov: 46 },
];
await emit('spec.json', {
  id,
  assetId,
  title,
  category: 'convention-center',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: frame.anchor[0], latitude: frame.anchor[1] },
  visualBrief:
    'A red, bowl-shaped oval shell that widens upwards: a deep folded top edge, a tall curved glass band over a dark lower one, a red belt with the name, red louvres curling in below it and pairs of raked columns on a raised sandstone terrace, with a charcoal ring canopy and a plain sandstone drum behind.',
  size: max.map((n, i) => n - min[i]),
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z southwest toward the fountain approach',
    origin: 'Mapped main hall part (OSM way 1248079204) centroid at the common local grade',
  },
  sourceFacts: {
    publishedDesignHeightMeters: 32.4,
    mappedHeightMeters: 31.5,
    mappedRearHeightMeters: 24.5,
    groundFloorToFloorMeters: 5.4,
    podiumFloorToFloorMeters: 9,
    completionYear: 2023,
  },
  materialMethod:
    'Shared sandstone, concrete and painted-metal graphs, with plain red cladding panels, a light roof deck and tinted opaque glazing.',
  sharedSurfaces: materials.flatMap((mat) => (mat.sharedSurface ? [mat.sharedSurface] : [])),
  referencePages: rights.references.map((entry) => entry.url),
  geographicProposal: {
    status: 'preview',
    anchor: frame.anchor,
    heading: frame.heading,
    groundModelY: 0,
    source: frame.sourceUrl,
    orientationPolicy: 'mapped-building-parts',
    note: 'The paired mapped building parts set the anchor, the southwest axis from the rear part centroid through the main part centroid, the occupied contour and the outer roof extents. The terrace follows the mapped ring round the hall. The Earth placement and its review govern runtime status.',
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: 'reviewed-medium-fi',
  limitations: [
    'The scope covers the hall, the drum behind it and the terrace round both. The stepped garden, pools, statue, shop wings and exhibition halls lie outside the asset.',
    'Heights between terrace and roof are measured in one photograph, about a metre either way. The back of the shell, the roof deck and the wall of the drum are drawn plain; rooftop plant and interiors are left out.',
  ],
  qaCameras: cameras,
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/mandapam.mjs`,
    export: 'buildSkyline',
    errorMeters: 5,
    surfaces,
    authoredLevels: {
      district: { export: 'buildDistrict', surfaces, errorMeters: 2.2 },
      street: { export: 'buildStreet', surfaces, errorMeters: 1.2 },
    },
  },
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
  name: `${title} exterior review`,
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
  camera: {
    mode: 'fixed',
    position: cameras[0].position,
    lookAt: cameras[0].lookAt,
    fov: cameras[0].fov,
  },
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
        path: modelPath,
        assetId,
        output: structureAssetPathFromSource(sourcePath),
        pipeline: 'import',
        sha256,
      },
    ],
    generators: [
      { id: 'mandapam', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/mandapam.mjs' },
      { id: 'mapped-outlines', path: 'models/mapped-outlines.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'map-frame.json',
        'terrain-grid.json',
        'reference-rights/sources.json',
        'geometry-review.md',
        'preview.png',
        ...(source?.files.documents ?? []),
      ]),
    ],
  },
});
await emit(modelPath, bytes);
console.log(
  `${id} ${mesh.triangleCount} master, ${street.mesh.triangleCount} street, ${district.mesh.triangleCount} district, ${skyline.mesh.triangleCount} skyline · ${sha256}`,
);
