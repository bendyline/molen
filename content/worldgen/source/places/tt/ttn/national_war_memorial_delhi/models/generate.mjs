/** Emit the researched memorial's source model and standalone review scene. */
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
import { buildDistrict, buildMemorial, buildSkyline, surfaces } from './memorial.mjs';

const dir = fileURLToPath(new URL('../', import.meta.url));
const sourcePath = 'content/worldgen/source/places/tt/ttn/national_war_memorial_delhi';
const id = 'national_war_memorial_delhi';
const assetId = `molen.worldgen.structure.${id}`;
const title = 'National War Memorial, New Delhi';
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
const { mesh, materials } = meshFor(buildMemorial, 'master', 16000);
const skyline = meshFor(buildSkyline, 'skyline', 1000);
const district = meshFor(buildDistrict, 'district', 4000);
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
assert(min[1] < -3.2 && Math.abs(max[1] - 14) < 0.005);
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
  { name: 'rings', position: [125, 166, 146], lookAt: [0, 0, 0], fov: 57 },
  { name: 'west-approach', position: [-19, 10, 95], lookAt: [0, 0, 0], fov: 62 },
  { name: 'court-from-the-stair', position: [6, 1.7, 39], lookAt: [0, 1, 0], fov: 68 },
  { name: 'name-walls', position: [17, 1.7, -75], lookAt: [-3, 3, 0], fov: 58 },
  { name: 'opposite-terraces', position: [-75, 49, -71], lookAt: [0, -0.4, 1], fov: 72 },
];
await emit('spec.json', {
  id,
  assetId,
  title,
  category: 'memorial',
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  wikidataId: 'Q17747063',
  referenceCoordinate: { longitude: frame.anchor[0], latitude: frame.anchor[1] },
  visualBrief:
    'A red obelisk with the national emblem in the middle of a sunken round court of grey stone, reached by a wide western stair. A pale open gallery under a planted roof rings the court; outside it two rings of low walls carry rows of red granite name tablets on their outer faces, with lawns, a promenade and an outer ring of trees.',
  size: max.map((n, i) => n - min[i]),
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z along the west approach toward India Gate',
    origin: 'Mapped center of the memorial at the reference grade',
  },
  sourceFacts: {
    obeliskHeightMeters: 15.5,
    sacrificeSectors: 8,
    wallsPerSector: 2,
    bronzeGalleryPanels: 6,
    opened: 2019,
  },
  materialMethod:
    'Shared sandstone, granite, bronze, exposed concrete and wood. Local colors mark landscape and trees.',
  sharedSurfaces: materials.flatMap((mat) => (mat.sharedSurface ? [mat.sharedSurface] : [])),
  referencePages: rights.references.map((entry) => entry.url),
  geographicProposal: {
    status: frame.nativePlacement?.status ?? 'draft',
    anchor: frame.anchor,
    heading: frame.heading,
    groundModelY: 0,
    source: frame.sourceUrl,
    note: frame.nativePlacement?.note ?? 'Mapped point and ceremonial axis are available. A bounded terrain fit and cutout require native review.',
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: frame.nativePlacement?.status === 'preview' ? 'reviewed-medium-fi' : 'pending',
  limitations: [
    'The scope covers the central memorial ensemble. Adjacent India Gate, the nearby canopy, statuary gardens and utility buildings are separate.',
    'Rings, wall arcs, stair and lawns follow the map; the depth of the court, the gallery height and the wall height are estimates from the 21 mapped steps and two photographs.',
    'The name tablets carry no inscriptions, the murals are plain bronze plates and the four flagpoles stand within about ten metres of their real places.',
  ],
  qaCameras: cameras,
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/memorial.mjs`,
    export: 'buildSkyline',
    errorMeters: 5,
    authoredLevels: { district: { export: 'buildDistrict', surfaces, errorMeters: 2.2 } },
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
      { id: 'memorial', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/memorial.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'map-frame.json',
        'reference-rights/sources.json',
        ...(source?.files.documents ?? []),
      ]),
    ],
  },
});
await emit(modelPath, bytes);
console.log(
  `${id} ${mesh.triangleCount} master, ${district.mesh.triangleCount} district, ${skyline.mesh.triangleCount} skyline · ${sha256}`,
);
