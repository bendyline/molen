/** Deterministic source GLBs for the first site-specific structure studies: the Golden Gate and
 * SR 520 bridge sections. The Space Needle moved to its own bundle generator
 * (content/worldgen/source/places/c2/c22/space-needle/models/).
 * Run after building @bendyline/molen-worldgen:
 *   node packages/worldgen/scripts/generate-site-structures.mjs [--ids=C02] [--check]
 *
 * The source specs and GLBs live in content/worldgen/source/places. Import the GLBs
 * with `molen asset import`; this script never writes runtime sidecars.
 */

import './install-deterministic-math.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMaster as goldenGate } from '../../../content/worldgen/source/places/9q/9q8/golden-gate-bridge/models/runtime-lods.mjs';
import { encodeGlb, MeshBufferBuilder } from '../dist/kernel.mjs';
import { structureAssetSidecarPath } from './structure-asset-paths.mjs';
import { readOptionalJson } from './structure-model-files.mjs';
import { structureSourceDirectory } from './structure-source-paths.mjs';

const check = process.argv.includes('--check');
const biome = resolve(
  fileURLToPath(new URL('.', import.meta.url)),
  '../node_modules/@biomejs/biome/bin/biome',
);
const names = ['golden-gate-bridge', 'sr-520-floating-bridge'];
const white = [0.88, 0.9, 0.88];
const concrete = [0.58, 0.6, 0.58];
const road = [0.16, 0.18, 0.19];
const uv = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
const ref = 'palette:#ffffff';

function quad(out, slot, points, normal, color) {
  out.addQuad(slot, ref, points, normal, uv, color);
}

function box(out, slot, lo, hi, color) {
  const [x0, y0, z0] = lo;
  const [x1, y1, z1] = hi;
  quad(
    out,
    slot,
    [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    [0, 0, 1],
    color,
  );
  quad(
    out,
    slot,
    [
      [x1, y0, z0],
      [x0, y0, z0],
      [x0, y1, z0],
      [x1, y1, z0],
    ],
    [0, 0, -1],
    color,
  );
  quad(
    out,
    slot,
    [
      [x0, y0, z0],
      [x0, y0, z1],
      [x0, y1, z1],
      [x0, y1, z0],
    ],
    [-1, 0, 0],
    color,
  );
  quad(
    out,
    slot,
    [
      [x1, y0, z1],
      [x1, y0, z0],
      [x1, y1, z0],
      [x1, y1, z1],
    ],
    [1, 0, 0],
    color,
  );
  quad(
    out,
    slot,
    [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    [0, 1, 0],
    color,
  );
  quad(
    out,
    slot,
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y0, z1],
      [x0, y0, z1],
    ],
    [0, -1, 0],
    color,
  );
}

function normalize(v) {
  const size = Math.hypot(...v) || 1;
  return v.map((x) => x / size);
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

/** Capped faceted tube from a to b, used for legs, cables, braces, and masts. */
function tube(out, slot, a, b, radius, color, sides = 8) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = normalize(cross(axis, across));
  const ring = (center, angle) =>
    center.map((v, i) => v + radius * (Math.cos(angle) * across[i] + Math.sin(angle) * other[i]));
  for (let i = 0; i < sides; i++) {
    const t0 = (i / sides) * Math.PI * 2;
    const t1 = ((i + 1) / sides) * Math.PI * 2;
    const normal = normalize(
      across.map((v, k) => Math.cos((t0 + t1) / 2) * v + Math.sin((t0 + t1) / 2) * other[k]),
    );
    quad(out, slot, [ring(a, t0), ring(a, t1), ring(b, t1), ring(b, t0)], normal, color);
  }
  out.addConvexPolygon(
    slot,
    ref,
    Array.from({ length: sides }, (_, i) => ring(a, (i / sides) * Math.PI * 2)),
    axis.map((v) => -v),
    (p) => [p[0], p[2]],
    color,
  );
  out.addConvexPolygon(
    slot,
    ref,
    Array.from({ length: sides }, (_, i) => ring(b, (i / sides) * Math.PI * 2)),
    axis,
    (p) => [p[0], p[2]],
    color,
  );
}

function sr520(out, spec) {
  const length = spec.lengthMeters;
  const end = length / 2;
  const width = spec.widthMeters;
  const deckY = spec.deckHeightMeters;
  box(out, 'foundation', [-end, deckY - 2.4, -width / 2], [end, deckY - 0.7, width / 2], concrete);
  box(out, 'roof', [-end, deckY - 0.7, -width / 2 + 4], [end, deckY, width / 2 - 1.6], road);
  box(out, 'foundation', [-end, deckY - 0.7, width / 2 - 1.6], [end, deckY, width / 2], concrete);
  box(
    out,
    'trim',
    [-end, deckY - 0.7, -width / 2],
    [end, deckY, -width / 2 + 4],
    [0.52, 0.56, 0.56],
  );
  for (const z of [-width / 2 + 0.7, width / 2 - 0.7]) {
    box(out, 'trim', [-end, deckY, z - 0.2], [end, deckY + 1.35, z + 0.2], [0.55, 0.59, 0.6]);
  }
  // 21 longitudinal, two cross and 54 supplemental stability pontoons (27 on each side).
  const count = spec.longitudinalPontoons;
  const step = length / count;
  for (let i = 0; i < count; i++) {
    const x0 = -end + i * step + 0.45;
    // Reserve both end bays for the transverse pontoons, including the joint.
    const left = Math.max(x0, -end + 9.45);
    const right = Math.min(x0 + step - 0.9, end - 9.45);
    box(out, 'foundation', [left, -1.2, -11], [right, 1.8, 11], concrete);
    for (const x of [left + 8, right - 8])
      for (const z of [-8.5, 8.5])
        box(out, 'wall', [x - 1.5, 1.8, z - 1.5], [x + 1.5, deckY - 2.4, z + 1.5], concrete);
  }
  for (const endSign of [-1, 1]) {
    const x = endSign * (end - 5);
    box(out, 'foundation', [x - 4, -1.2, -25], [x + 4, 1.8, 25], concrete);
    for (const side of [-1, 1]) {
      box(out, 'wall', [x - 2, 1.8, side * 10 - 2], [x + 2, deckY - 2.4, side * 10 + 2], concrete);
      // WSDOT gives 123 ft for the tallest eastern sentinel. The smaller pair
      // and the recessed face are estimates, detailed in the bundle README.
      const z = side * 22.5;
      const top = 123 * 0.3048 * (endSign > 0 ? (side > 0 ? 1 : 0.92) : 0.8);
      box(out, 'foundation', [x - 3.2, 1.8, z - 2.2], [x + 3.2, deckY + 1, z + 2.2], concrete);
      box(out, 'wall', [x - 2.5, deckY + 1, z - 1.6], [x + 2.5, top - 0.15, z + 1.6], concrete);
      for (const edge of [-1, 1]) {
        const rib = x + edge * 2.25;
        box(out, 'trim', [rib - 0.33, deckY + 1, z - 1.95], [rib + 0.33, top, z + 1.95], white);
      }
      const face = z + side * 1.64;
      box(
        out,
        'trim',
        [x - 1.9, deckY + 3, face - 0.07],
        [x + 1.9, top - 0.65, face + 0.07],
        [0.12, 0.36, 0.39],
      );
    }
  }
  for (const z of [-17, 17]) {
    for (let i = 0; i < spec.supplementalPontoons / 2; i++) {
      const x = -end + ((i + 0.5) * length) / (spec.supplementalPontoons / 2);
      box(out, 'foundation', [x - 16, -1.2, z - 5], [x + 16, 1.2, z + 5], concrete);
      box(out, 'wall', [x - 2, 1.2, z - 1.4], [x + 2, deckY - 2.4, z + 1.4], concrete);
    }
  }
  box(out, 'trim', [-end, deckY, 0.7], [end, deckY + 0.9, 1.5], concrete);
  box(out, 'trim', [-end, deckY, -16.1], [end, deckY + 0.9, -15.7], concrete);
  for (const z of [-8.1, -4.5, 6.2, 9.8])
    for (let x = -end; x < end; x += 12)
      box(out, 'trim', [x, deckY, z], [Math.min(end, x + 4), deckY + 0.04, z + 0.12], white);
  for (let x = -end + 70; x < end; x += 140) {
    tube(
      out,
      'trim',
      [x, deckY + 1.3, -width / 2 + 0.5],
      [x, deckY + 7.4, -width / 2 + 0.5],
      0.16,
      [0.56, 0.61, 0.63],
      6,
    );
  }
}

const builders = {
  'golden-gate-bridge': goldenGate,
  'sr-520-floating-bridge': sr520,
};
const material = {
  wall: { name: 'painted-steel', roughness: 0.58, metallic: 0.42 },
  roof: { name: 'deck-or-roof', roughness: 0.83, metallic: 0.04 },
  trim: { name: 'structural-trim', roughness: 0.55, metallic: 0.52 },
  foundation: { name: 'concrete-foundation', roughness: 0.92, metallic: 0.02 },
  window: { name: 'dark-glazing', roughness: 0.27, metallic: 0.15 },
};

function previewScene(name, spec) {
  const isBridge = true;
  const length =
    name === 'golden-gate-bridge'
      ? spec.mainSpanMeters + 2 * spec.sideSpanMeters
      : spec.lengthMeters;
  const camera =
    name === 'golden-gate-bridge'
      ? { position: [80, 320, 1500], lookAt: [0, 95, 0], fov: 43 }
      : { position: [250, 55, 240], lookAt: [0, 5, 0], fov: 43 };
  return {
    format: 'molen/scene@3',
    name: `${spec.title} asset preview`,
    seed: spec.generator,
    tickRate: 30,
    entities: [
      {
        id: 'structure',
        components: {
          transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
          renderable: {
            kind: 'gltf',
            ref: spec.assetId ?? spec.id,
            shadows: { cast: true, receive: true },
          },
        },
      },
      {
        id: 'ground',
        components: {
          transform: {
            pos: [0, -0.12, 0],
            rot: [0, 0, 0, 1],
            scale: [length + 250, 0.2, isBridge ? 600 : 320],
          },
          renderable: {
            kind: 'primitive',
            ref: 'box',
            materialRef: isBridge ? 'palette:#63899d' : 'palette:#798369',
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
    camera: { mode: 'fixed', ...camera },
    physics: { engine: 'none' },
  };
}

// GLBs are build outputs (pnpm assets:build / assets:fetch) whose bytes follow float formatting,
// so --check skips them and compares source.json without the model sha256 pin.
const unpinned = (bytes) =>
  bytes
    .toString('utf8')
    .replaceAll('\r\n', '\n')
    .replace(/"sha256": ?"sha256:[0-9a-f]{64}"/g, '"sha256": ""');

async function emit(path, bytes, textFile = false) {
  if (check) {
    if (path.endsWith('.glb')) return;
    const previous = await readFile(path);
    const normalize = (value) => {
      const text = unpinned(value);
      return basename(path) === 'source.json' ? JSON.stringify(JSON.parse(text)) : text;
    };
    const same = previous.equals(bytes) || (textFile && normalize(previous) === normalize(bytes));
    if (!same) throw new Error(`${path}: generated source is stale`);
  } else {
    await mkdir(resolve(path, '..'), { recursive: true });
    await writeFile(path, bytes);
  }
}

function formattedJson(value, path) {
  return Buffer.from(
    execFileSync(process.execPath, [biome, 'format', '--stdin-file-path', path], {
      input: JSON.stringify(value),
      encoding: 'utf8',
    }),
  );
}

const ids = process.argv
  .find((arg) => arg.startsWith('--ids='))
  ?.slice(6)
  .split(',');
for (const name of names) {
  const dir = structureSourceDirectory(name);
  const manifestPath = resolve(dir, 'source.json');
  const registeredFiles = (await readOptionalJson(manifestPath))?.files;
  const registeredDocuments = registeredFiles?.documents ?? [];
  const spec = JSON.parse(await readFile(resolve(dir, 'spec.json'), 'utf8'));
  if (ids && !ids.includes(spec.id)) continue;
  const assetId = spec.assetId ?? spec.id;
  if (spec.generator !== name || typeof assetId !== 'string')
    throw new Error(`${name}: invalid spec`);
  const out = new MeshBufferBuilder();
  builders[name](out, spec);
  const buffers = out.finalize();
  const materials = buffers.groups.map(({ slot }) => {
    const surface =
      name === 'golden-gate-bridge' ? spec.runtimeLodOverlay.surfaces[slot] : undefined;
    return surface
      ? { name: surface.name, roughness: surface.roughness, metallic: surface.metallic }
      : (material[slot] ?? { name: slot });
  });
  const glb = Buffer.from(encodeGlb(buffers, materials, 'molen site structures'));
  const hash = `sha256:${createHash('sha256').update(glb).digest('hex')}`;
  const source = {
    format: 'molen/source-bundle@1',
    id: assetId,
    kind: 'static-structure',
    title: spec.title,
    files: {
      definitions: ['spec.json', 'scene.json'],
      models: [
        {
          path: 'models/source.glb',
          assetId,
          output: structureAssetSidecarPath(assetId),
          pipeline: 'import',
          sha256: hash,
        },
      ],
      ...(registeredFiles?.generators === undefined
        ? {}
        : { generators: registeredFiles.generators }),
      scripts: [],
      textures: [],
      sounds: [],
      documents: [...new Set([...registeredDocuments, 'README.md', 'preview.png'])],
    },
  };
  if (name === 'golden-gate-bridge') {
    const actualBounds = {
      min: [Infinity, Infinity, Infinity],
      max: [-Infinity, -Infinity, -Infinity],
    };
    buffers.positions.forEach((value, index) => {
      const axis = index % 3;
      actualBounds.min[axis] = Math.min(actualBounds.min[axis], value);
      actualBounds.max[axis] = Math.max(actualBounds.max[axis], value);
    });
    const mesh = {
      triangles: buffers.triangleCount,
      vertices: buffers.vertexCount,
      materials: materials.length,
      bytes: glb.byteLength,
      sha256: hash,
    };
    await emit(
      resolve(dir, 'spec.json'),
      formattedJson({ ...spec, actualBounds, mesh }, `${name}/spec.json`),
    );
  }
  await emit(resolve(dir, 'models/source.glb'), glb);
  await emit(
    resolve(dir, 'scene.json'),
    formattedJson(previewScene(name, spec), `${name}/scene.json`),
    true,
  );
  await emit(manifestPath, formattedJson(source, `${name}/source.json`), true);
  console.log(
    `${name}: ${buffers.triangleCount} triangles, ${buffers.vertexCount} vertices, ${glb.byteLength} bytes`,
  );
}
