/** Build the two authored map-feature wind models through the standard GLB source contract. */
import './install-deterministic-math.mjs';
import { mkdir, readdir, readFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeOperatingStructure } from '../../tooling/scripts/operating-structure-glb.mjs';
import { biomeJson } from './format-json.mjs';
import { mapStructures } from './map-structure-models.mjs';
import { MATERIAL_REPEAT_METERS } from './standard-materials.mjs';
import { structureAssetSidecarPath } from './structure-asset-paths.mjs';
import { hashBytes, writeIndex } from './structure-model-files.mjs';

const sourceRoot = fileURLToPath(
  new URL('../../../content/worldgen/source/map-structures/', import.meta.url),
);
const check = process.argv.includes('--check');
const ids = process.argv
  .find((arg) => arg.startsWith('--ids='))
  ?.slice(6)
  .split(',');

async function readOptional(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

async function emit(path, bytes) {
  const previous = await readOptional(path);
  if (previous?.equals(bytes)) return;
  if (check) {
    if (
      !previous ||
      path.endsWith('.glb') ||
      previous.toString('utf8').replaceAll('\r\n', '\n') !== bytes.toString('utf8')
    ) {
      throw new Error(`${path}: stale or missing generated source`);
    }
    return;
  }
  await mkdir(dirname(path), { recursive: true });
  await writeIndex(path, bytes);
}

for (const asset of mapStructures.filter(({ id }) => !ids || ids.includes(id))) {
  const assetId = `molen.worldgen.structure.${asset.id}`;
  const dir = resolve(sourceRoot, asset.id);
  const path = resolve(dir, 'models/source.glb');
  const [oldSource, current] = await Promise.all([
    readOptional(resolve(dir, 'source.json')),
    readOptional(path),
  ]);
  if (oldSource && current && hashBytes(current) !== JSON.parse(oldSource).files.models[0].sha256) {
    throw new Error(`${asset.id}: artist-edited master differs from generator baseline`);
  }
  const definition = asset.level(3);
  const { bytes, triangles, drawCalls } = await encodeOperatingStructure(definition);
  const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
  const positionIds = new Set(
    gltf.meshes.flatMap((mesh) =>
      mesh.primitives.map((primitive) => primitive.attributes.POSITION),
    ),
  );
  const positions = [...positionIds].map((id) => gltf.accessors[id]);
  const min = [0, 1, 2].map((axis) => Math.min(...positions.map((accessor) => accessor.min[axis])));
  const max = [0, 1, 2].map((axis) => Math.max(...positions.map((accessor) => accessor.max[axis])));
  const vertices = positions.reduce((count, accessor) => count + accessor.count, 0);
  const sharedSurfaces = gltf.materials.flatMap((material) => {
    const shared = material.extras?.molenSurface;
    if (!shared) return [];
    const graph = shared.ref.replace('matgraph:molen.worldgen.material.', '');
    const surface = Object.values(definition.surfaces).find(
      (item) => item.graph === graph && item.slot === shared.slot,
    );
    return [
      {
        ...shared,
        repeatMeters: MATERIAL_REPEAT_METERS[graph],
        projection: surface.projection ?? 'face-tangent',
      },
    ];
  });
  const spec = {
    id: asset.id,
    assetId,
    title: asset.title,
    category: asset.class,
    quality: 'detailed',
    visualBrief: asset.brief,
    size: asset.size,
    actualBounds: { min, max },
    operatingBounds: definition.sweptBounds,
    nativeAxes: {
      up: '+Y',
      front: '+Z',
      origin: 'Tower base at ground level with rotor facing +Z',
    },
    scaleBasis: asset.scaleBasis,
    referencePages: asset.refs,
    geometrySource:
      'Original deterministic Molen geometry with an authored glTF operating clip and shared surfaces.',
    sourceGeometry: { module: asset.module, export: asset.export },
    sourceLicense:
      'Original geometry under repository license. The linked references retain their own rights.',
    materialMethod:
      'Metric UVs and vertex tints reference shared material graphs. Portable PBR fallback materials are included.',
    sharedSurfaces,
    animation: asset.animation,
    mesh: {
      triangles,
      vertices,
      materials: drawCalls,
      bytes: bytes.length,
      sha256: hashBytes(bytes),
    },
    ...(asset.mediumFiContext ? { mediumFiContext: asset.mediumFiContext } : {}),
    limitations: asset.limitations,
    reviewStatus: 'source-geometry; visual verification required',
    importOptions: { optimize: false },
    importReason:
      'Preserve exact skinned geometry, shared material bindings and the operating clip.',
    qaCameras: asset.qaCameras,
  };
  const height = max[1];
  const extent = Math.max(max[0] - min[0], height, max[2] - min[2]);
  const scene = {
    format: 'molen/scene@3',
    name: `${asset.title} asset preview`,
    seed: asset.id,
    tickRate: 30,
    entities: [
      {
        id: 'structure',
        components: {
          transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
          renderable: {
            kind: 'gltf',
            ref: assetId,
            shadows: { cast: true, receive: true },
            animation: { clip: 'Operating', loop: 'repeat' },
          },
        },
      },
      {
        id: 'ground',
        components: {
          transform: {
            pos: [0, -0.15, 0],
            rot: [0, 0, 0, 1],
            scale: [extent * 1.3, 0.2, extent * 1.3],
          },
          renderable: {
            kind: 'primitive',
            ref: 'box',
            materialRef: 'palette:#777b72',
            shadows: { receive: true },
          },
        },
      },
      {
        id: 'environment',
        components: {
          environment: {
            ambient: { sky: '#dce5ed', ground: '#6c7473', intensity: 1.15 },
            sun: { direction: [-8, 14, 9], color: '#fff1d3', intensity: 2.2, castShadow: true },
            background: '#b5d2df',
            toneMapping: 'agx',
            exposure: 1.08,
            shadows: 'high',
          },
        },
      },
    ],
    camera: {
      mode: 'fixed',
      position: [extent * 0.55, height * 0.65, extent * 1.9],
      lookAt: [0, height * 0.48, 0],
      fov: 38,
    },
    physics: { engine: 'none' },
  };
  const optionalReports = (await readdir(dir))
    .filter((name) =>
      [
        'import-report.json',
        'capture-report.json',
        'shared-capture-report.json',
        'medium-fi-report.json',
        'qa.json',
      ].includes(name),
    )
    .sort();
  const source = {
    format: 'molen/source-bundle@1',
    id: assetId,
    kind: 'static-structure',
    title: asset.title,
    files: {
      definitions: ['spec.json', 'scene.json'],
      models: [
        {
          path: 'models/source.glb',
          assetId,
          output: structureAssetSidecarPath(assetId),
          pipeline: 'import',
          sha256: hashBytes(bytes),
        },
      ],
      ...(asset.scripts && {
        generators: asset.scripts.map((path) => ({ id: basename(path, '.mjs'), path })),
      }),
      scripts: [],
      textures: [],
      sounds: [],
      documents: ['README.md', 'preview.png', 'reference-observations.json', ...optionalReports],
    },
  };
  const readme = `# ${asset.title}\n\n![Lit Molen preview](preview.png)\n\n${asset.brief}\n\n${asset.scaleBasis}\n\n${asset.animation}\n\nThe model sources are in \`${asset.module}\`. The \`Operating\` clip ships at all four detail levels. The closeup master has ${triangles.toLocaleString('en-US')} triangles, ${drawCalls} material groups and SHA-256 \`${hashBytes(bytes)}\`.\n\n## References\n\nSee [reference observations](reference-observations.json) for the sources, licenses and the model decisions each supports.\n\n## Rebuild\n\n\`node packages/worldgen/scripts/generate-map-structures.mjs --ids=${asset.id}\` rebuilds the source. Run the same command with \`--check\` to prove reproducibility, then import and build the same ID through the normal structure commands.\n\n## Scope\n\n${asset.limitations.join('\n\n')}\n`;
  await emit(path, bytes);
  for (const [name, data] of [
    ['spec.json', spec],
    ['scene.json', scene],
    ['source.json', source],
  ]) {
    const file = resolve(dir, name);
    await emit(file, Buffer.from(biomeJson(data, file)));
  }
  await emit(resolve(dir, 'README.md'), Buffer.from(readme));
  console.log(`${asset.id}: ${triangles} triangles, ${bytes.length} bytes`);
}
