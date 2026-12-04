/** Original logo-free architecture for the Strip, registered as independent regional assets. */
import './install-deterministic-math.mjs';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { encodeGlb, MeshBufferBuilder } from '../dist/kernel.mjs';
import { createArchitecturalSurfaceAuthoring } from './architectural-surface-authoring.mjs';
import { validateAuthoredMesh } from './authored-structure-mesh.mjs';
import { biomeJson } from './format-json.mjs';
import { centerModels } from './las-vegas-center-models.mjs';
import { cityCenterModels } from './las-vegas-citycenter-models.mjs';
import { vegasSurfaces } from './las-vegas-geometry.mjs';
import { northModels } from './las-vegas-north-models.mjs';
import { southModels } from './las-vegas-south-models.mjs';
import { venueModels } from './las-vegas-venues-models.mjs';
import { structureAssetPathFromSource } from './structure-asset-paths.mjs';
import {
  content,
  hashBytes,
  readOptionalJson,
  root,
  writeIndex,
} from './structure-model-files.mjs';
import { encodeSourceGeohash } from './structure-source-paths.mjs';

const districts = {
  south: ['las-vegas-south-models', 'southModels', southModels],
  citycenter: ['las-vegas-citycenter-models', 'cityCenterModels', cityCenterModels],
  center: ['las-vegas-center-models', 'centerModels', centerModels],
  venues: ['las-vegas-venues-models', 'venueModels', venueModels],
  north: ['las-vegas-north-models', 'northModels', northModels],
};
const check = process.argv.includes('--check');
const selection = process.argv
  .find((arg) => arg.startsWith('--ids='))
  ?.slice(6)
  .split(',');
const district = process.argv.find((arg) => arg.startsWith('--district='))?.slice(11);
assert(!district || Object.hasOwn(districts, district), `Unknown Las Vegas district: ${district}`);
const referenceDate = '2026-11-30';
const visitorMap = 'https://www.visitlasvegas.com/plan/getting-here-and-around/maps/';
const limitations =
  'Architectural visualization of the exteriors. Dimensions and exterior groupings without a published basis are approximate. No interiors, signs, lettering or logos.';

async function emit(path, bytes) {
  const old = await readFile(path).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (check) {
    assert(old?.equals(bytes), `Stale source output: ${relative(root, path)}`);
  } else if (!old?.equals(bytes)) {
    await mkdir(dirname(path), { recursive: true });
    await writeIndex(path, bytes);
  }
}

const json = (path, value) => emit(path, Buffer.from(biomeJson(value, path)));
const glbJson = (buffer) => JSON.parse(buffer.toString('utf8', 20, 20 + buffer.readUInt32LE(12)));

function geometry(model, detail) {
  const builder = new MeshBufferBuilder();
  const authoring = createArchitecturalSurfaceAuthoring(vegasSurfaces);
  model.build(
    detail
      ? authoring.wrap(builder)
      : {
          addQuad: (_slot, _ref, ...args) => builder.addQuad('wall', 'palette:#ffffff', ...args),
          addTriangle: (_slot, _ref, ...args) =>
            builder.addTriangle('wall', 'palette:#ffffff', ...args),
          addConvexPolygon: (_slot, _ref, ...args) =>
            builder.addConvexPolygon('wall', 'palette:#ffffff', ...args),
        },
    detail,
  );
  const mesh = builder.finalize();
  validateAuthoredMesh(mesh, `${model.id}/${detail ? 'master' : 'skyline'}`);
  assert(
    mesh.triangleCount > 0 && mesh.triangleCount <= (detail ? 16000 : 1000),
    `${model.id}: ${mesh.triangleCount} ${detail ? 'master' : 'skyline'} triangles`,
  );
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < mesh.positions.length; i++) {
    min[i % 3] = Math.min(min[i % 3], mesh.positions[i]);
    max[i % 3] = Math.max(max[i % 3], mesh.positions[i]);
  }
  assert(
    min[1] <= 0.01 && min[1] >= (model.terrainElevation === undefined ? -0.01 : -4.01),
    `${model.id}: ground contact ${min[1]}`,
  );
  const materials = detail
    ? authoring.materials(mesh.groups)
    : [{ name: 'architectural-silhouette', roughness: 0.85 }];
  const bytes = Buffer.from(encodeGlb(mesh, materials, `Molen ${model.id}`));
  assert.equal(glbJson(bytes).images?.length ?? 0, 0, model.id);
  return { mesh, bytes, min, max, materials };
}

function preview(spec, camera) {
  const [width, , depth] = spec.size;
  return {
    format: 'molen/scene@3',
    name: spec.title + ' exterior preview',
    seed: spec.id,
    tickRate: 30,
    entities: [
      {
        id: 'structure',
        components: {
          transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
          renderable: { kind: 'gltf', ref: spec.assetId, shadows: { cast: true, receive: true } },
        },
      },
      ground(width + 210, depth + 210),
      environment,
    ],
    camera: { mode: 'fixed', ...camera },
    physics: { engine: 'none' },
  };
}

function ground(width, depth) {
  return {
    id: 'ground',
    components: {
      transform: { pos: [0, -0.12, 0], rot: [0, 0, 0, 1], scale: [width, 0.2, depth] },
      renderable: {
        kind: 'primitive',
        ref: 'box',
        materialRef: 'palette:#a49a85',
        shadows: { receive: true },
      },
    },
  };
}
const environment = {
  id: 'environment',
  components: {
    environment: {
      ambient: { sky: '#dce5ed', ground: '#817764', intensity: 1.15 },
      sun: { direction: [-8, 14, 9], color: '#fff1d3', intensity: 2.2, castShadow: true },
      background: '#b5d2df',
      toneMapping: 'agx',
      exposure: 1.08,
      shadows: 'high',
    },
  },
};

async function generate(model, module) {
  const { id, title, anchor, heading, identity, references } = model;
  assert(
    /^[a-z0-9_]+$/.test(id) && title && identity.length >= 3 && references.length,
    `Incomplete Las Vegas brief for ${id}`,
  );
  assert(anchor.length === 2 && anchor.every(Number.isFinite) && Number.isFinite(heading), id);
  const [longitude, latitude] = anchor;
  const cell = encodeSourceGeohash(longitude, latitude, 3);
  const assetId = `molen.worldgen.structure.${id}`;
  const sourcePath = `content/worldgen/source/places/${cell.slice(0, 2)}/${cell}/${id}`;
  const dir = resolve(root, sourcePath);
  const { mesh, bytes, min, max, materials } = geometry(model, true);
  const skyline = geometry(model, false);
  const sourceHash = hashBytes(bytes);
  const size = max.map((value, i) => value - min[i]);
  const [width, height, depth] = size;
  const center = min.map((value, i) => (value + max[i]) / 2);
  const far = Math.max(width * 1.55, height * 1.55, depth * 1.55, 80);
  const camera = {
    position: [center[0] + far * 0.53, height * 0.85 + 40, center[2] + far],
    lookAt: [center[0], height * 0.43, center[2]],
    fov: 40,
  };
  const streetCamera = model.streetCamera ?? {
    position: [center[0] + width * 0.15, 3, max[2] + Math.max(32, width * 0.18)],
    lookAt: [center[0], Math.min(22, height * 0.38), center[2]],
    fov: 52,
  };
  const detailLevels = Object.entries(model.runtimeDetailLevels ?? {});
  const detailExport = (name) => 'build' + name[0].toUpperCase() + name.slice(1);
  const spec = {
    id,
    assetId,
    title,
    category: model.category ?? 'building',
    collectionName: 'Las Vegas Strip',
    quality: 'medium-fi',
    referenceCoordinate: { longitude, latitude },
    visualBrief: identity.join(' · '),
    size,
    actualBounds: { min, max },
    nativeAxes: { up: '+Y', front: '+Z', origin: 'Ground at the architectural reference anchor' },
    geometrySource:
      'Original deterministic geometry from the recorded architectural and geographic references.',
    materialMethod:
      'Shared Molen stucco, limestone, brick, metal, membrane and concrete where applicable. Glazing uses an untextured vertex-color surface.',
    sharedSurfaces: materials.flatMap((material) =>
      material.sharedSurface ? [material.sharedSurface] : [],
    ),
    referencePages: [...new Set([visitorMap, ...references.map(({ url }) => url)])],
    geographicProposal: {
      status: 'draft',
      anchor,
      heading,
      groundModelY: 0,
      ...(model.mappedFootprint ? { mappedFootprint: model.mappedFootprint } : {}),
      ...(model.terrainElevation !== undefined ? { terrainElevation: model.terrainElevation } : {}),
      ...(model.terrainBasis ? { terrainBasis: model.terrainBasis } : {}),
      note:
        model.placementStatus === 'draft'
          ? 'Construction-era snapshot. The regional preview scene shows approximated current massing.'
          : 'Regional preview anchor and orientation. Live Earth registration requires geographic fit review.',
    },
    runtimeLodOverlay: {
      level: 'skyline',
      module: sourcePath + '/models/skyline.mjs',
      export: 'buildSkyline',
      errorMeters: model.skylineErrorMeters ?? 6,
      ...(detailLevels.length
        ? {
            authoredLevels: Object.fromEntries(
              detailLevels.map(([name, { errorMeters }]) => [
                name,
                { export: detailExport(name), errorMeters, surfaces: vegasSurfaces },
              ]),
            ),
          }
        : {}),
      ...(mesh.triangleCount > 4000
        ? { caps: { district: { triangles: 4000, errorMeters: 1.5, prune: true } } }
        : {}),
    },
    fidelityTarget: 'medium-fi',
    fidelityStatus: 'pending',
    limitations: model.limitations ? [limitations, ...[].concat(model.limitations)] : [limitations],
    qaCameras: [{ name: 'boulevard', ...streetCamera }],
    importOptions: { optimize: false },
    mesh: {
      triangles: mesh.triangleCount,
      vertices: mesh.vertexCount,
      materials: mesh.groups.length,
      bytes: bytes.length,
      sha256: sourceHash,
    },
  };
  const modelFile = resolve(dir, 'models/skyline.mjs');
  const recipe = relative(
    dirname(modelFile),
    resolve(root, `packages/worldgen/scripts/${module}.mjs`),
  ).replaceAll('\\', '/');
  const docs = (await readOptionalJson(resolve(dir, 'source.json')))?.files.documents ?? [];
  const manifest = {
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
      generators: [{ id: 'skyline', path: 'models/skyline.mjs' }],
      scripts: [],
      textures: [],
      sounds: [],
      documents: [...new Set(['README.md', 'reference-rights/sources.json', ...docs])],
    },
  };
  const previous = await readOptionalJson(resolve(dir, 'source.json'));
  const oldMaster = await readFile(resolve(dir, 'models/source.glb')).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (previous && oldMaster)
    assert.equal(
      hashBytes(oldMaster),
      previous.files.models[0].sha256,
      `${id}: preserve edited source`,
    );

  await emit(
    modelFile,
    Buffer.from(
      `// Skyline geometry ${hashBytes(skyline.bytes)}\n` +
        `import { ${districts[model.district][1]} } from '${recipe}';\n\n` +
        `const model = ${districts[model.district][1]}.find(({ id }) => id === '${id}');\n\n` +
        'export function buildSkyline(out) {\n  model.build(out, false);\n}\n' +
        detailLevels
          .map(
            ([name, { detail }]) =>
              `\nexport function ${detailExport(name)}(out) {\n  model.build(out, ${detail});\n}\n`,
          )
          .join(''),
    ),
  );
  await emit(resolve(dir, 'models/source.glb'), bytes);
  await json(resolve(dir, 'spec.json'), spec);
  await json(resolve(dir, 'scene.json'), preview(spec, camera));
  await json(resolve(dir, 'source.json'), manifest);
  await json(resolve(dir, 'reference-rights/sources.json'), {
    accessedOn: referenceDate,
    use: 'Factual research and visual observation. Original geometry. No reference image or map raster is embedded.',
    references: [
      {
        url: visitorMap,
        license: 'LVCVA visitor material, research reference only',
        facts: 'Major resort corridor endpoints and approximate property order.',
      },
      ...references,
    ],
  });
  await emit(
    resolve(dir, 'README.md'),
    Buffer.from(
      `# ${title}\n\n${identity.map((cue) => '- ' + cue).join('\n')}\n\n` +
        `${limitations}\n\nGenerate with \`node packages/worldgen/scripts/generate-las-vegas-strip.mjs --ids=${id}\`. ` +
        'The full model and four runtime levels are built from the original recipe. ' +
        'The regional scene uses an approximate geographic anchor and orientation. ' +
        'Research URLs and permitted use are recorded in [sources.json](reference-rights/sources.json).\n',
    ),
  );
  console.log(
    `${id}: ${mesh.triangleCount} master / ${skyline.mesh.triangleCount} skyline triangles`,
  );
  return {
    id,
    title,
    assetId,
    anchor,
    heading,
    references,
    placementStatus: model.placementStatus,
  };
}

const generated = [];
const ids = new Set();
for (const [name, [module, , models]] of Object.entries(districts)) {
  if (district && name !== district) continue;
  for (const model of models) {
    assert(!ids.has(model.id), `Duplicate Las Vegas model: ${model.id}`);
    ids.add(model.id);
    if (!selection || selection.includes(model.id)) {
      generated.push(await generate({ ...model, district: name }, module));
    }
  }
}
for (const id of selection ?? []) assert(ids.has(id), `Unknown Las Vegas model: ${id}`);
assert(generated.length, 'No Las Vegas models selected');

if (process.argv.includes('--placement-drafts')) {
  const { checkPlacementSources } = await import(
    '../../worldgen-earth/scripts/build-placement-catalogs.mjs'
  );
  const { placementSourcePath } = await import(
    '../../worldgen-earth/scripts/placement-sources.mjs'
  );
  const entries = generated.map(
    ({ id, title, assetId, anchor, heading, references, placementStatus }) => ({
      id: id.replaceAll('_', '.'),
      title,
      asset: assetId,
      anchor,
      heading,
      orientation: 'fixed',
      datum: 'terrain',
      status: 'draft',
      source: references[0].url,
      note:
        placementStatus === 'draft'
          ? 'Approximate construction-era exterior. Retained for the regional preview scene.'
          : 'Approximate architectural anchor and heading. Pending native terrain and footprint review.',
    }),
  );
  checkPlacementSources(entries);
  for (const entry of entries) {
    const path = placementSourcePath(entry);
    const prior = await readOptionalJson(path);
    if (prior && prior.status !== 'draft') continue;
    await emit(path, Buffer.from(`${JSON.stringify(entry, null, 2)}\n`));
  }
}

if (process.argv.includes('--region-scene')) {
  assert(!selection && !district, 'The region scene requires all five districts');
  const previous = await Promise.all(
    // Landmarks with place models of their own, at their placements.
    [
      'bellagio.hotel.casino',
      'luxor.resort.casino',
      'the.strat.hotel.casino.skypod',
      'mandalay-bay',
      'mgm-grand-las-vegas',
      'venetian-resort-las-vegas',
    ].map(async (placement) => {
      const { asset, anchor, heading } = JSON.parse(
        await readFile(resolve(root, `content/earth/source/placements/9q/9qq/${placement}.json`)),
      );
      return { id: asset.split('.').at(-1), assetId: asset, anchor, heading };
    }),
  );
  const origin = [-115.17271, 36.11772];
  const metersPerDegreeLongitude = 111319.491 * Math.cos((origin[1] * Math.PI) / 180);
  const scenePath = resolve(content, 'source/places/9q/9qq/las-vegas-strip.scene.json');
  await json(scenePath, {
    format: 'molen/scene@3',
    name: 'Las Vegas Strip exterior previews',
    seed: 'las-vegas-strip',
    tickRate: 30,
    entities: [
      ...[...generated, ...previous].map(({ id, assetId, anchor, heading }) => ({
        id,
        components: {
          transform: {
            pos: [
              Math.round((anchor[0] - origin[0]) * metersPerDegreeLongitude * 100) / 100,
              0,
              Math.round((origin[1] - anchor[1]) * 111319.491 * 100) / 100,
            ],
            rot: [0, Math.sin(heading / 2), 0, Math.cos(heading / 2)],
          },
          renderable: { kind: 'gltf', ref: assetId, shadows: { cast: true, receive: true } },
        },
      })),
      ground(6800, 11000),
      environment,
    ],
    camera: { mode: 'fixed', position: [4260, 4180, 5500], lookAt: [0, 0, 0], fov: 47 },
    physics: { engine: 'none' },
  });
}
