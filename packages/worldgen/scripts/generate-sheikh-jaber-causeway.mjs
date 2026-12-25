/** Rebuild the Sheikh Jaber Causeway master and independently streamed bridge sections. */
import './install-deterministic-math.mjs';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  buildAssembly,
  buildCausewaySection,
  layout,
  surfaces,
} from '../../../content/worldgen/source/places/tj/tj4/sheikh_jaber_al_ahmad_al_sabah_causeway/models/causeway-model.mjs';
import { encodeGlb, MeshBufferBuilder } from '../dist/kernel.mjs';
import { createArchitecturalSurfaceAuthoring } from './architectural-surface-authoring.mjs';
import { validateAuthoredMesh } from './authored-structure-mesh.mjs';
import { hashEvidenceText } from './evidence-text-hash.mjs';
import { biomeJson } from './format-json.mjs';
import { hashBytes, readOptionalJson, root, writeIndex } from './structure-model-files.mjs';
import { encodeSourceGeohash } from './structure-source-paths.mjs';

const folder = 'content/worldgen/source/places/tj/tj4';
const collection = 'sheikh_jaber_al_ahmad_al_sabah_causeway';
const streamedSections = [
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_01',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_02',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_03',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_04',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_05',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_06',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_07',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_08',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_09',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_navigation_span',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_11',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_12',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_13',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_14',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_15',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_16',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_17',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_18',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_19',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_20',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_21',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_22',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_23',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_24',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_main_25',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_doha_01',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_doha_02',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_doha_03',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_doha_04',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_doha_05',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_doha_06',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_doha_07',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_01',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_02',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_03',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_04',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_05',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_06',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_07',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_08',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_09',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_10',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_11',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_12',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_13',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_14',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_15',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_16',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_17',
  'sheikh_jaber_al_ahmad_al_sabah_causeway_ramp_18',
];
assert.deepEqual(
  layout.sections.map(({ id }) => id),
  streamedSections,
);
const parent = resolve(root, folder, collection);
const check = process.argv.includes('--check');
const selected = process.argv
  .find((arg) => arg.startsWith('--ids='))
  ?.slice(6)
  .split(',');
const buildAll = !selected || selected.includes(collection);
// Heights are absolute. Review pictures of pieces that stand on land put their test ground at the
// level of the graded site (site-grades.json); the other pieces stand in the sea or on the shore.
const reviewGround = {
  doha_01: 5.9,
  doha_02: 2.4,
  main_01: 4,
  main_02: 3.6,
  main_06: 3.75,
  main_17: 3.75,
  main_24: 2.8,
  main_25: 36,
  ramp_06: 3.6,
  ramp_07: 3.6,
  ramp_09: 3.6,
  ramp_10: 3.6,
  ramp_11: 3.6,
  ramp_12: 3.6,
  ramp_13: 4.5,
  ramp_14: 4.5,
  ramp_15: 3.75,
  ramp_16: 3.75,
  ramp_17: 3.75,
  ramp_18: 3.75,
};
// The review cameras stand near sea level: lift them too where the ground is higher than they are.
const reviewContext = (groundY) => ({
  groundY,
  ...(groundY > 20 ? { focus: { center: [0, groundY, 0] } } : {}),
});
const levels = { skyline: 1.7, district: 0.45, street: 0.27, closeup: 0 };
const levelExport = (level) => `build${level[0].toUpperCase()}${level.slice(1)}`;
const references = await readOptionalJson(resolve(parent, 'reference-observations.json'));
const layoutBytes = await readFile(resolve(parent, 'layout.json'));
const recipeHash = hashBytes(
  Buffer.from(
    [
      hashEvidenceText(layoutBytes),
      hashEvidenceText(await readFile(resolve(parent, 'models/causeway-model.mjs'))),
    ].join('\n'),
  ),
);
for (const id of selected ?? [])
  assert(id === collection || streamedSections.includes(id), `Unknown section ${id}`);

async function emit(path, bytes) {
  const old = await readFile(path).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (check) assert(old?.equals(bytes), `Stale source output: ${path}`);
  else if (!old?.equals(bytes)) await writeIndex(path, bytes);
}
const json = (path, value) => emit(path, Buffer.from(biomeJson(value, path)));

function encode(name, build) {
  const builder = new MeshBufferBuilder();
  const authoring = createArchitecturalSurfaceAuthoring(surfaces);
  build(authoring.wrap(builder));
  const mesh = builder.finalize();
  validateAuthoredMesh(mesh, name);
  const materials = authoring.materials(mesh.groups);
  const bytes = Buffer.from(encodeGlb(mesh, materials, name));
  return { mesh, materials, bytes, sha256: hashBytes(bytes) };
}

for (const section of layout.sections) {
  const { id, title } = section;
  if (!buildAll && !selected.includes(id)) continue;
  const assetId = `molen.worldgen.structure.${id}`;
  const cell = encodeSourceGeohash(...section.anchor);
  const place = `content/worldgen/source/places/${cell.slice(0, 2)}/${cell}`;
  const dir = resolve(root, place, id);
  const draft = await readOptionalJson(resolve(dir, 'placement-draft.json'));
  const frame = await readFile(resolve(dir, 'map-frame.json'));
  assert.equal(draft.asset, assetId);
  assert.deepEqual(draft.anchor, section.anchor);
  assert.equal(draft.heading, section.heading);
  const master = encode(`Molen original ${title} master`, (out) =>
    buildCausewaySection(out, 'master', id),
  );
  const { mesh, bytes, sha256, materials } = master;
  const bounds = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  mesh.positions.forEach((value, index) => {
    const axis = index % 3;
    bounds.min[axis] = Math.min(bounds.min[axis], value);
    bounds.max[axis] = Math.max(bounds.max[axis], value);
  });
  const size = bounds.max.map((value, axis) => value - bounds.min[axis]);
  const module = `${place}/${id}/models/causeway-model.mjs`;
  const camera = {
    position: [
      Math.min(-38, bounds.min[0] * 0.11),
      bounds.max[1] + 32,
      Math.max(66, size[2] * 0.44),
    ],
    lookAt: [0, (bounds.max[1] + bounds.min[1]) / 2, 0],
    fov: 53,
  };
  const visualBrief =
    section.kind === 'ramp'
      ? 'The separately mapped elevated interchange ramp has a concrete deck and its own pier row, with parapet openings at connected merges.'
      : 'The paired carriageways have distinct box girders, flared pier heads and pale median light poles. The navigation span has a curved pylon and a yellow fan of paired stays.';
  const spec = {
    id,
    planId: collection,
    collectionId: collection,
    assetId,
    title: draft.title,
    category: 'bridge',
    quality: 'detailed',
    wikidataId: references.wikidataId,
    referenceCoordinate: { longitude: draft.anchor[0], latitude: draft.anchor[1] },
    visualBrief,
    nativeAxes:
      '+X follows the section chord, +Y is up, +Z is the right side of +X in the placement frame.',
    actualBounds: bounds,
    size,
    geometrySource:
      'Original deterministic exterior geometry from ordinary photographs and OpenStreetMap carriageways via Protomaps PMTiles, with deck heights from ICESat-2 laser passes.',
    materialMethod:
      'Shared board-formed concrete, plain concrete and painted metal with metric UVs and vertex tints.',
    sharedSurfaces: materials.flatMap((material) =>
      material.sharedSurface ? [material.sharedSurface] : [],
    ),
    referencePages: references.pages,
    geographicProposal: {
      status: draft.status === 'preview' ? 'preview-proposal' : 'draft-proposal',
      anchor: draft.anchor,
      heading: draft.heading,
      bounds: draft.bounds,
      minLevel: draft.minLevel,
      elevationMode: 'sea-level',
      elevationMeters: 0,
      orientationPolicy: 'approximate-visualization',
      groundModelY: 0,
      groundContactReviewed: draft.status === 'preview',
      groundContactBasis:
        'The section uses absolute deck heights from ICESat-2 laser passes and estimates between them; the footings reach below the graded ground or the sea.',
      replaceFootprint: false,
      replaceRoads: draft.replaceRoads,
      mapIdentity: { maxDistance: section.kind === 'ramp' ? 5 : 20 },
      mapGeometrySource: 'map-frame.json',
      mapGeometryHash: hashEvidenceText(frame),
      mapGeometryLicense: 'ODbL-1.0',
      attribution: '© OpenStreetMap contributors; Protomaps basemap',
      wikidataId: references.wikidataId,
      source: draft.source,
      notes:
        'Placement follows the authored bounds and paired map axes. Deck heights between the laser passes, pier stations and steel-span extents are visual estimates.',
    },
    sourceGeometry: { module, export: 'buildMaster', layoutHash: hashEvidenceText(layoutBytes) },
    runtimeLodOverlay: {
      level: 'skyline',
      module,
      export: levelExport('skyline'),
      inputHash: recipeHash,
      errorMeters: levels.skyline,
      surfaces,
      authoredLevels: Object.fromEntries(
        Object.entries(levels)
          .slice(1)
          .map(([level, errorMeters]) => [
            level,
            { export: levelExport(level), surfaces, errorMeters },
          ]),
      ),
    },
    ...(id.slice(collection.length + 1) in reviewGround
      ? { mediumFiContext: reviewContext(reviewGround[id.slice(collection.length + 1)]) }
      : {}),
    fidelityTarget: 'medium-fi',
    fidelityStatus: 'pending',
    reviewStatus: 'Current visual and placement acceptance is recorded separately.',
    limitations: layout.limitations,
    qaCameras: [{ name: 'section', ...camera }],
    importOptions: { optimize: false },
    mesh: {
      triangles: mesh.triangleCount,
      vertices: mesh.vertexCount,
      materials: mesh.groups.length,
      bytes: bytes.length,
      sha256,
    },
  };
  const scene = {
    format: 'molen/scene@3',
    name: `${draft.title} preview`,
    seed: id,
    tickRate: 30,
    physics: { engine: 'none' },
    camera: { mode: 'fixed', ...camera },
    entities: [
      {
        id: 'structure',
        components: {
          transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
          renderable: { kind: 'gltf', ref: assetId, shadows: { cast: true, receive: true } },
        },
      },
      {
        id: 'water',
        components: {
          transform: { pos: [0, -0.15, 0], rot: [0, 0, 0, 1], scale: [5000, 0.2, 5000] },
          renderable: {
            kind: 'primitive',
            ref: 'box',
            materialRef: 'palette:#53777c',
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
  };
  const sourcePath = resolve(dir, 'source.json');
  const old = await readOptionalJson(sourcePath);
  if (!check) await mkdir(resolve(dir, 'models'), { recursive: true });
  await emit(resolve(dir, 'models/source.glb'), bytes);
  await json(resolve(dir, 'spec.json'), spec);
  await json(resolve(dir, 'scene.json'), scene);
  await json(sourcePath, {
    format: 'molen/source-bundle@1',
    id: assetId,
    kind: 'static-structure',
    title: draft.title,
    files: {
      definitions: ['spec.json', 'scene.json', 'placement-draft.json'],
      models: [
        {
          path: 'models/source.glb',
          assetId,
          output: `assets/places/${cell.slice(0, 2)}/${cell}/${id}/asset.json`,
          pipeline: 'import',
          sha256,
        },
      ],
      generators: [{ id, path: 'models/causeway-model.mjs' }],
      scripts: [],
      textures: [],
      sounds: [],
      documents: [...new Set(['map-frame.json', ...(old?.files.documents ?? [])])],
    },
  });
  console.log(`${id}: ${mesh.triangleCount} triangles, ${bytes.length} bytes`);
}

if (buildAll) {
  const { bytes, sha256 } = encode('Molen original Sheikh Jaber Causeway assembly master', (out) =>
    buildAssembly(out, 'master'),
  );
  await emit(resolve(parent, 'models/assembly-master.glb'), bytes);
  const path = resolve(parent, 'source.json');
  const manifest = await readOptionalJson(path);
  manifest.files.models = [{ path: 'models/assembly-master.glb', sha256 }];
  await json(path, manifest);
  console.log(`Sheikh Jaber Causeway source assembly: ${bytes.length} bytes, ${sha256}`);
}
