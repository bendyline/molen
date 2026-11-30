/**
 * Reusable park attraction showpieces (bandstand, fountain, pavilion) through the same GLB source
 * contract as the other reusable map structures. Hosts place them by asset id, for example as a
 * map override's `models: [{ asset: 'molen.worldgen.structure.<key>' }]`; they are categories,
 * never named landmarks, and no map rule selects them.
 *
 *   node packages/worldgen/scripts/generate-attraction-structures.mjs [--ids=a,b] [--check]
 */
import './install-deterministic-math.mjs';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeGlb, MeshBufferBuilder } from '../dist/kernel.mjs';
import { bandstand } from './attraction-bandstand-model.mjs';
import { fountain } from './attraction-fountain-model.mjs';
import { pavilion } from './attraction-pavilion-model.mjs';
import { cross, normalize, validateAuthoredMesh } from './authored-structure-mesh.mjs';
import { biomeJson } from './format-json.mjs';
import { MATERIAL_REPEAT_METERS } from './standard-materials.mjs';
import { structureAssetPathFromSource } from './structure-asset-paths.mjs';

const models = [bandstand, fountain, pavilion];
const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '../../..');
const sourceFolder = 'content/worldgen/source/map-structures';
const check = process.argv.includes('--check');
const selected = process.argv
  .find((arg) => arg.startsWith('--ids='))
  ?.slice(6)
  .split(',');
for (const id of selected ?? [])
  if (!models.some((model) => model.id === id)) throw new Error(`Unknown attraction ${id}`);
const hash = (bytes) => `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
// Reports other tools add to a bundle; regeneration keeps them listed.
const reviewDocuments = [
  'import-report.json',
  'capture-report.json',
  'shared-capture-report.json',
  'medium-fi-report.json',
  'qa.json',
];

/** Meters on each face divided by the shared repeat; round work takes arc length around Y. */
function metricProjection(points, faceNormal, surface) {
  const n = normalize(faceNormal);
  const repeat = MATERIAL_REPEAT_METERS[surface.graph];
  if (!repeat || repeat.some((value) => !Number.isFinite(value) || value <= 0))
    throw new Error(`Missing shared repeat for ${surface.graph}`);
  const horizontal = Math.abs(n[1]) >= 0.98;
  if (surface.projection === 'cylindrical' && !horizontal) {
    const center = points.reduce((sum, p) => [sum[0] + p[0], sum[1] + p[2]], [0, 0]);
    const reference = Math.atan2(center[1], center[0]);
    return (point) => {
      let angle = Math.atan2(point[2], point[0]);
      while (angle - reference > Math.PI) angle -= Math.PI * 2;
      while (angle - reference < -Math.PI) angle += Math.PI * 2;
      return [(angle * Math.hypot(point[0], point[2])) / repeat[0], point[1] / repeat[1]];
    };
  }
  let u;
  if (surface.projection === 'long-edge') {
    const edges = points.map((point, i) =>
      points[(i + 1) % points.length].map((v, axis) => v - point[axis]),
    );
    const lengthSquared = ([x, y, z]) => x * x + y * y + z * z;
    u = normalize(
      edges.reduce((best, edge) => (lengthSquared(edge) > lengthSquared(best) ? edge : best)),
    );
  } else u = horizontal ? [1, 0, 0] : normalize([n[2], 0, -n[0]]);
  const v = normalize(cross(n, u));
  const courses =
    (surface.projection === 'courses' || surface.projection === 'cylindrical') && !horizontal;
  return (point) => [
    point.reduce((sum, value, axis) => sum + value * u[axis], 0) / repeat[0],
    (courses ? point[1] : point.reduce((sum, value, axis) => sum + value * v[axis], 0)) / repeat[1],
  ];
}

/** Semantic component names become legal mesh slots plus distinct shared references. */
function surfaceBuilder(builder, definitions, used) {
  const prepare = (component, points, normal) => {
    const surface = definitions[component];
    if (!surface) throw new Error(`Unassigned model surface: ${component}`);
    const materialRef = surface.graph
      ? `matgraph:molen.worldgen.material.${surface.graph}`
      : 'palette:#ffffff';
    const key = `${surface.slot}:${materialRef}`;
    const previous = used.get(key);
    if (
      previous &&
      (previous.roughness !== surface.roughness || previous.metallic !== surface.metallic)
    )
      throw new Error(`${component}: one material, two finishes (${key})`);
    used.set(key, surface);
    return {
      surface,
      materialRef,
      uv: surface.graph ? metricProjection(points, normal, surface) : () => [0, 0],
    };
  };
  return {
    addQuad(component, _ref, points, normal, _uv, color) {
      const item = prepare(component, points, normal);
      builder.addQuad(
        item.surface.slot,
        item.materialRef,
        points,
        normal,
        points.map(item.uv),
        color,
      );
    },
    addTriangle(component, _ref, points, normal, _uv, color) {
      const item = prepare(component, points, normal);
      builder.addTriangle(
        item.surface.slot,
        item.materialRef,
        points,
        normal,
        points.map(item.uv),
        color,
      );
    },
    addConvexPolygon(component, _ref, points, normal, _uvOf, color) {
      const item = prepare(component, points, normal);
      builder.addConvexPolygon(item.surface.slot, item.materialRef, points, normal, item.uv, color);
    },
  };
}

async function readOptional(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

async function emit(path, bytes) {
  const previous = await readOptional(path);
  const same =
    previous &&
    (previous.equals(bytes) ||
      previous.toString('utf8').replaceAll('\r\n', '\n') === bytes.toString('utf8'));
  if (check) {
    if (!same) throw new Error(`${path}: stale or missing generated source`);
    return;
  }
  if (same) return;
  await mkdir(resolve(path, '..'), { recursive: true });
  await writeFile(path, bytes);
}

for (const model of models.filter((entry) => !selected || selected.includes(entry.id))) {
  const assetId = `molen.worldgen.structure.${model.id}`;
  const sourcePath = `${sourceFolder}/${model.id}`;
  const dir = resolve(root, sourcePath);
  const modelPath = resolve(dir, 'models/source.glb');
  const previousManifest = await readOptional(resolve(dir, 'source.json'));
  const manifest = previousManifest ? JSON.parse(previousManifest) : undefined;
  // Protect an artist's modified source master before regeneration.
  const current = await readOptional(modelPath);
  if (manifest && current && hash(current) !== manifest.files.models[0].sha256)
    throw new Error(
      `${model.id}: artist-edited master differs from generator baseline; preserve it before regenerating`,
    );
  const out = new MeshBufferBuilder(),
    used = new Map();
  model.build(surfaceBuilder(out, model.surfaces, used));
  const mesh = out.finalize();
  validateAuthoredMesh(mesh, model.id);
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < mesh.positions.length; i++) {
    const value = mesh.positions[i],
      axis = i % 3;
    if (!Number.isFinite(value)) throw new Error(`${model.id}: non-finite mesh coordinate`);
    min[axis] = Math.min(min[axis], value);
    max[axis] = Math.max(max[axis], value);
  }
  const glb = Buffer.from(
    encodeGlb(
      mesh,
      mesh.groups.map((group) => {
        const surface = used.get(`${group.slot}:${group.materialRef}`);
        if (!surface) throw new Error(`Missing surface metadata for ${group.materialRef}`);
        return {
          name: `${surface.graph ?? surface.name}-${surface.slot}`,
          roughness: surface.roughness,
          metallic: surface.metallic,
          ...(surface.graph
            ? { sharedSurface: { ref: group.materialRef, slot: surface.slot, uv: 'repeats' } }
            : {}),
        };
      }),
      `Molen original ${model.id}`,
    ),
  );
  // An old dist encoder would silently omit these opt-in references. Fail before
  // writing the source master instead of issuing a misleading shared-texture asset.
  const gltf = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'));
  for (const [index, group] of mesh.groups.entries())
    if (
      group.materialRef.startsWith('matgraph:') &&
      gltf.materials[index]?.extras?.molenSurface?.ref !== group.materialRef
    )
      throw new Error(
        `${model.id}: shared surface metadata missing; build @bendyline/molen-worldgen before generation`,
      );
  const sha256 = hash(glb);
  const centimeters = (value) => Math.round(value * 100) / 100;
  const size = max.map((value, axis) => centimeters(value - min[axis]));
  // An override samples ground over a rectangle centered on the origin: cover the far side.
  const groundFootprint = [0, 2].map((axis) =>
    centimeters(2 * Math.max(-min[axis], max[axis]) - 0.1),
  );
  const spec = {
    id: model.id,
    assetId,
    title: model.title,
    category: model.category,
    quality: 'medium-fi-exterior',
    visualBrief: model.brief,
    size,
    actualBounds: { min, max },
    nativeAxes: {
      up: '+Y',
      front: '+Z',
      origin: model.origin,
    },
    scaleBasis: model.scaleBasis,
    referencePages: [],
    geometrySource:
      'Original deterministic Molen mesh from common construction vocabulary for the type; no reference picture, third-party mesh or image is used or embedded.',
    sourceLicense: 'Original geometry under repository license.',
    appearance: {
      standard: 'docs-src/guide/medium-fi.md',
      colorEncoding: 'sRGB palette decoded to linear COLOR_0',
      palette: model.palette,
    },
    materialMethod:
      'Shared material-graph references in GLB material extras with metric repeat UVs; original vertex colors supply tints. Water is a local smooth PBR material. The standalone GLB keeps portable PBR fallback materials; no texture is copied into it.',
    sharedSurfaces: [...used.values()]
      .filter((surface) => surface.graph)
      .map((surface) => ({
        ref: `matgraph:molen.worldgen.material.${surface.graph}`,
        slot: surface.slot,
        uv: 'repeats',
        repeatMeters: MATERIAL_REPEAT_METERS[surface.graph],
        projection: surface.projection ?? 'face-tangent',
      })),
    animation: 'Static; no animation clips.',
    hostPlacement: {
      assetId,
      footprint: [size[0], size[2]],
      footprintBounds: [
        [centimeters(min[0]), centimeters(min[2])],
        [centimeters(max[0]), centimeters(max[2])],
      ],
      height: centimeters(max[1]),
      buriedDepth: centimeters(-min[1]),
      scale: 1,
      ground: { footprint: groundFootprint, fit: 'max' },
      maxRelief: model.maxRelief,
      minLevel:
        'The override’s own minLevel (tile level 11 by default), as for any catalogued structure.',
      ...model.hostPlacement,
    },
    limitations: [
      model.limits,
      'A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.',
    ],
    reviewStatus: 'medium-fi review in medium-fi-report.json; see README',
    importOptions: { optimize: false },
    importReason:
      'Preserve the shared-surface UVs, vertex tints and slender ironwork; the registered runtime LOD job derives the detail levels.',
    qaCameras: model.qaCameras,
    mediumFiContext: model.mediumFiContext,
    mesh: {
      triangles: mesh.triangleCount,
      vertices: mesh.vertexCount,
      materials: mesh.groups.length,
      bytes: glb.length,
      sha256,
    },
  };
  const h = max[1],
    extent = Math.max(max[0] - min[0], h, max[2] - min[2]);
  const scene = {
    format: 'molen/scene@3',
    name: `${model.title} asset preview`,
    seed: model.id,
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
          transform: {
            pos: [0, -0.1, 0],
            rot: [0, 0, 0, 1],
            scale: [extent * 3, 0.2, extent * 3],
          },
          renderable: {
            kind: 'primitive',
            ref: 'box',
            materialRef: 'palette:#8aa065',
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
      position: [extent * 0.75, h * 0.55 + extent * 0.35, extent * 1.45],
      lookAt: [0, h * 0.42, 0],
      fov: 38,
    },
    physics: { engine: 'none' },
  };
  const present = new Set(await readdir(dir).catch(() => []));
  const source = {
    format: 'molen/source-bundle@1',
    id: assetId,
    kind: 'static-structure',
    title: model.title,
    files: {
      definitions: ['spec.json', 'scene.json'],
      models: [
        {
          path: 'models/source.glb',
          assetId,
          output: structureAssetPathFromSource(sourcePath),
          pipeline: 'import',
          sha256,
        },
      ],
      scripts: [],
      textures: [],
      sounds: [],
      documents: [
        ...new Set([
          'README.md',
          'preview.png',
          ...(manifest?.files.documents ?? []).filter(
            (name) => !reviewDocuments.includes(name) || present.has(name),
          ),
          ...reviewDocuments.filter((name) => present.has(name)),
        ]),
      ],
    },
  };
  const placement = model.hostPlacement;
  const readme = `# ${model.title}

![Lit Molen preview](preview.png)

${model.brief}

## Identity and scale

A reusable **${model.category}** for hosts that build their own places, not a named landmark and not
placed by any map rule. ${model.scaleBasis} Up is +Y and the front faces +Z. ${model.origin}
Envelope ${size.join(' × ')} m (X × Y × Z, footing included); bounds ${min.map((n) => n.toFixed(2)).join(', ')} to ${max.map((n) => n.toFixed(2)).join(', ')}.

## Placing it

The runtime asset is \`${assetId}\`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own \`minLevel\`
(tile level 11 by default); it needs no minimum tile level of its own:

\`\`\`ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [${placement.overrideSize.join(', ')}], heading },
  surface: '${placement.surface}',
  models: [
    {
      id: '${model.id.replace('attraction_', '')}',
      asset: '${assetId}',
      position: [0, 0],
      ground: { footprint: [${groundFootprint.join(', ')}], fit: 'max' },
    },
  ],
});
\`\`\`

\`ground\` stands it on the highest of nine ground samples over its footprint; the ${(-min[1]).toFixed(1)} m
footing below the origin then fills the low side, so ground falling up to about ${model.maxRelief} m across
the footprint is covered. Steeper sites need leveled ground or a lower \`fit\`. ${placement.notes}

## Source and materials

Original deterministic geometry from \`packages/worldgen/scripts/${model.recipe}\` and the shared
helpers in \`attraction-structure-kit.mjs\`; no downloaded mesh, photograph or texture. Shared
material graphs (${[...new Set(spec.sharedSurfaces.map((surface) => surface.ref.split('.').at(-1)))].join(', ')}) carry the
surfaces with metric repeat UVs and vertex tints from the palette in \`spec.json\`.
${mesh.triangleCount.toLocaleString('en-US')} source triangles, ${mesh.vertexCount.toLocaleString('en-US')} vertices, ${mesh.groups.length} materials, ${glb.length.toLocaleString('en-US')} bytes. Source SHA-256: \`${sha256}\`.

Regenerate with \`node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=${model.id}\`
(\`--check\` verifies the committed outputs), then import with
\`node packages/worldgen/scripts/import-structure-models.mjs --ids=${model.id}\` and derive the
runtime levels with \`node packages/tooling/scripts/generate-landmark-lods.mjs --ids=${model.id}\`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

${spec.limitations.join(' ')}
`;
  await emit(modelPath, glb);
  for (const [name, data] of [
    ['spec.json', spec],
    ['scene.json', scene],
    ['source.json', source],
  ])
    await emit(resolve(dir, name), Buffer.from(biomeJson(data, resolve(dir, name))));
  await emit(resolve(dir, 'README.md'), Buffer.from(readme));
  console.log(
    `${model.id}: ${mesh.triangleCount} triangles, ${mesh.groups.length} materials, ${glb.length} bytes; bounds ${JSON.stringify({ min, max })}`,
  );
}
