import './install-deterministic-math.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeGlb, MeshBufferBuilder } from '../dist/kernel.mjs';
import { createArchitecturalSurfaceAuthoring } from './architectural-surface-authoring.mjs';
import { validateAuthoredMesh } from './authored-structure-mesh.mjs';
import { bridgeSurfaces } from './city-cable-bridge-mesh.mjs';
import { biomeJson } from './format-json.mjs';
import { structureAssetPathFromSource } from './structure-asset-paths.mjs';
import { hashBytes, readOptionalJson, root, writeIndex } from './structure-model-files.mjs';
import { encodeSourceGeohash } from './structure-source-paths.mjs';

export async function generateCityBridge(bundleUrl, geometry) {
  const folder = fileURLToPath(bundleUrl);
  const plan = await readOptionalJson(resolve(folder, 'map-frame.json'));
  const existing = await readOptionalJson(resolve(folder, 'source.json'));
  const references = await readOptionalJson(resolve(folder, 'reference-rights/sources.json'));
  const { id, title, anchor, heading, elevation, cameras } = plan;
  const assetId = `molen.worldgen.structure.${id}`;
  const cell = encodeSourceGeohash(...anchor);
  const prefix = `content/worldgen/source/places/${cell.slice(0, 2)}/${cell}/${id}`;
  const check = process.argv.includes('--check');
  const surfaces = geometry.surfaces ?? bridgeSurfaces;
  const levels = [geometry.buildSkyline, geometry.buildDistrict, geometry.buildMaster].map(
    (build, i) => {
      const builder = new MeshBufferBuilder();
      const authoring = createArchitecturalSurfaceAuthoring(surfaces);
      build(authoring.wrap(builder));
      const mesh = builder.finalize();
      validateAuthoredMesh(mesh, `${id}/${i}`);
      assert(
        mesh.triangleCount > 0 && mesh.triangleCount <= [1000, 4000, 16000][i],
        `${id}/${i}: ${mesh.triangleCount} triangles`,
      );
      return { mesh, materials: authoring.materials(mesh.groups) };
    },
  );
  const { mesh, materials } = levels[2];
  const bytes = Buffer.from(encodeGlb(mesh, materials, title));
  const sha256 = hashBytes(bytes);
  const nativeReview =
    plan.nativeReview && (await readOptionalJson(resolve(folder, 'native-placement-review.json')));
  const reviewed =
    nativeReview?.status === 'approved-preview' && nativeReview.sourceHash === sha256;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < mesh.positions.length; i++) {
    const axis = i % 3;
    min[axis] = Math.min(min[axis], mesh.positions[i]);
    max[axis] = Math.max(max[axis], mesh.positions[i]);
  }
  async function emit(relative, data) {
    const path = resolve(folder, relative);
    const contents = Buffer.isBuffer(data)
      ? data
      : Buffer.from(biomeJson(data, resolve(root, prefix, relative)));
    const previous = await readFile(path).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (check) assert(previous?.equals(contents), `Stale output ${path}`);
    else if (!previous?.equals(contents)) await writeIndex(path, contents);
  }
  await emit('spec.json', {
    id,
    assetId,
    title,
    category: 'bridge',
    collectionName: 'Top 100 urban areas',
    quality: 'medium-fi',
    ...(plan.wikidataId ? { wikidataId: plan.wikidataId } : {}),
    referenceCoordinate: { longitude: anchor[0], latitude: anchor[1] },
    visualBrief: plan.visualBrief,
    size: max.map((coordinate, axis) => coordinate - min[axis]),
    actualBounds: { min, max },
    nativeAxes: { up: '+Y', front: plan.axis, origin: plan.origin },
    sourceFacts: plan.facts,
    referencePages: references.references.map(({ url }) => url),
    materialMethod:
      plan.materialMethod ??
      'Metric shared concrete and metal surfaces with vertex tints. The observation glazing is local color.',
    sharedSurfaces: materials.flatMap((material) =>
      material.sharedSurface ? [material.sharedSurface] : [],
    ),
    geographicProposal: {
      status: reviewed ? 'preview' : 'draft',
      anchor,
      heading,
      elevationMeters: elevation,
      source: plan.source,
      note: plan.note,
    },
    fidelityTarget: 'medium-fi',
    fidelityStatus: reviewed ? 'reviewed-medium-fi' : 'pending',
    limitations: plan.limits,
    qaCameras: cameras,
    runtimeLodOverlay: {
      level: 'skyline',
      module: `${prefix}/models/bridge.mjs`,
      export: 'buildSkyline',
      errorMeters: plan.skylineErrorMeters,
      authoredLevels: {
        district: {
          export: 'buildDistrict',
          surfaces,
          errorMeters: plan.districtErrorMeters,
        },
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
            ambient: { sky: '#caddeb', ground: '#798879', intensity: 1.8 },
            sun: { direction: [-8, 14, 9], color: '#fff1d8', intensity: 3.2, castShadow: true },
            background: '#c5dce8',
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
  const sourceModelPath = 'models/source.glb';
  const manifest = {
    format: 'molen/source-bundle@1',
    id: assetId,
    kind: 'static-structure',
    title,
    files: {
      definitions: ['spec.json', 'scene.json'],
      models: [
        {
          path: sourceModelPath,
          assetId,
          output: structureAssetPathFromSource(prefix),
          pipeline: 'import',
          sha256,
        },
      ],
      generators: [
        { id: 'bundle', path: 'models/generate.mjs' },
        { id: 'geometry', path: 'models/bridge.mjs' },
        ...(plan.sourceGenerators ?? []),
      ],
      scripts: [],
      textures: [],
      sounds: [],
      documents: [
        ...new Set([
          'README.md',
          'map-frame.json',
          'reference-rights/sources.json',
          ...(nativeReview ? ['native-placement-review.json'] : []),
          ...(existing?.files.documents ?? []),
        ]),
      ],
    },
  };
  await emit('source.json', manifest);
  await emit(sourceModelPath, bytes);
  console.log(
    `${id}: ${levels.map(({ mesh }) => mesh.triangleCount).join('/')} skyline/district/master triangles, ${sha256}`,
  );
}
