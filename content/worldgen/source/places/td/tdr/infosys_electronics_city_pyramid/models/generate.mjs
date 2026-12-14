/** Emit the deterministically authored landmark master and review scene. */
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
import { hashEvidenceText } from '../../../../../../../../packages/worldgen/scripts/evidence-text-hash.mjs';
import { biomeJson } from '../../../../../../../../packages/worldgen/scripts/format-json.mjs';
import { structureAssetPathFromSource } from '../../../../../../../../packages/worldgen/scripts/structure-asset-paths.mjs';
import {
  hashBytes,
  readOptionalJson,
  root,
  writeIndex,
} from '../../../../../../../../packages/worldgen/scripts/structure-model-files.mjs';
import { buildCloseup, buildDistrict, buildSkyline, buildStreet, surfaces } from './geometry.mjs';

const dir = fileURLToPath(new URL('../', import.meta.url));
const meta = await readOptionalJson(resolve(dir, 'design.json'));
const { id, title } = meta;
const sourcePath = `content/worldgen/source/places/td/tdr/${id}`;
const assetId = `molen.worldgen.structure.${id}`;
const modelPath = 'models/source.glb';
const source = await readOptionalJson(resolve(dir, 'source.json'));
const frameBytes = await readFile(resolve(dir, 'map-frame.json'));
const frame = JSON.parse(frameBytes);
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
const { mesh, materials } = meshFor(buildCloseup, 'master', 64000);
const skyline = meshFor(buildSkyline, 'skyline', 1000);
const district = meshFor(buildDistrict, 'district', 4000);
const street = meshFor(buildStreet, 'street', 16000);
const bytes = Buffer.from(encodeGlb(mesh, materials, title));
const sha256 = hashBytes(bytes);
const reviewPath = 'native-placement-review.json';
const review = await readOptionalJson(resolve(dir, reviewPath));
const reviewed =
  review?.status === 'approved-preview' &&
  review.asset === assetId &&
  review.sourceHash === sha256 &&
  review.site?.anchor?.length === frame.anchor.length &&
  review.site.anchor.every((coordinate, axis) => coordinate === frame.anchor[axis]) &&
  review.site.heading === frame.heading &&
  review.site.elevation === frame.elevation &&
  review.site.datum === frame.datum;
const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
assert.equal(gltf.images?.length ?? 0, 0);
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < mesh.positions.length; i++) {
  const axis = i % 3;
  min[axis] = Math.min(min[axis], mesh.positions[i]);
  max[axis] = Math.max(max[axis], mesh.positions[i]);
}
assert(min[1] <= 0 && Math.abs(max[1] - meta.targetHeight) < 0.25);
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
const cameras = meta.cameras;
await emit('spec.json', {
  id,
  assetId,
  title,
  category: meta.category,
  collectionName: 'Top 100 urban areas',
  quality: 'medium-fi',
  referenceCoordinate: { longitude: frame.anchor[0], latitude: frame.anchor[1] },
  visualBrief: meta.visualBrief,
  size: max.map((n, i) => n - min[i]),
  actualBounds: { min, max },
  nativeAxes: {
    up: '+Y',
    front: '+Z toward the reference-facing facade',
    origin: 'Building center at assumed grade',
  },
  sourceFacts: meta.facts,
  materialMethod: 'Shared architectural surfaces with tinted local accents.',
  sharedSurfaces: materials.flatMap((mat) => (mat.sharedSurface ? [mat.sharedSurface] : [])),
  referencePages: rights.references.map((entry) => entry.url),
  geographicProposal: {
    status: reviewed ? 'preview' : 'draft',
    anchor: frame.anchor,
    heading: frame.heading,
    ...(frame.elevation === undefined ? {} : { elevation: frame.elevation }),
    ...(frame.datum === undefined ? {} : { datum: frame.datum }),
    groundModelY: 0,
    source: frame.sourceUrl,
    mapGeometrySource: 'map-frame.json',
    mapGeometryHash: hashEvidenceText(frameBytes),
    orientationPolicy: reviewed ? 'fixed' : 'approximate-visualization',
    note: frame.note,
  },
  fidelityTarget: 'medium-fi',
  fidelityStatus: reviewed ? 'reviewed-medium-fi' : 'pending',
  limitations: meta.limitations,
  qaCameras: cameras,
  runtimeLodOverlay: {
    level: 'skyline',
    module: `${sourcePath}/models/geometry.mjs`,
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
      { id: 'generate', path: 'models/generate.mjs' },
      { id: 'geometry', path: 'models/geometry.mjs' },
    ],
    scripts: [],
    textures: [],
    sounds: [],
    documents: [
      ...new Set([
        'README.md',
        'map-frame.json',
        'design.json',
        'reference-rights/sources.json',
        'geometry-review.md',
        'preview.png',
        ...(review ? [reviewPath] : []),
        ...(source?.files.documents ?? []),
      ]),
    ],
  },
});
await emit(modelPath, bytes);
console.log(
  `${id} ${mesh.triangleCount} master, ${street.mesh.triangleCount} street, ${district.mesh.triangleCount} district, ${skyline.mesh.triangleCount} skyline · ${sha256}`,
);
