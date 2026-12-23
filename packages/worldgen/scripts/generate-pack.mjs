/**
 * Deterministically generate the default pack's derived content: procedural material documents
 * (`molen/matgraph@1`, authored light so palette tints multiply cleanly) and the roof prop models
 * (core glTF 2.0 GLBs with `molen/asset@1` sidecars). Runs after `tsdown` (imports the built
 * kernel for the mesh builder and GLB encoder).
 *
 *   node scripts/generate-pack.mjs            write content/worldgen/{materials,assets}
 *   node scripts/generate-pack.mjs --check    fail when any generated file is missing or stale
 */

import './install-deterministic-math.mjs';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeGlb, MeshBufferBuilder } from '../dist/kernel.mjs';
import { architecturalMaterialCatalog } from './architectural-material-catalog.mjs';
import { bridgePatternDescriptions, bridgePatternGraphs } from './bridge-pattern-materials.mjs';
import { formatJson } from './format-json.mjs';
import { rosettePatternDescription, rosettePatternGraph } from './rosette-pattern-materials.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packDir = resolve(root, '../../content/worldgen');
const propSourceDir = resolve(packDir, 'source/props');
const check = process.argv.includes('--check');

// ------------------------------------------------------------------ materials

const noise = (id, scale, octaves, seedOffset, kind = 'simplex') => ({
  id,
  type: 'noise',
  params: { kind, octaves, scale, seedOffset },
});
const ramp = (id, input, stops) => ({
  id,
  type: 'ramp',
  input,
  params: { stops: stops.map(([t, color]) => ({ t, color })) },
});
const levels = (id, input, outMin, outMax) => ({
  id,
  type: 'levels',
  input,
  params: { outMin, outMax },
});
const multiply = (id, a, b) => ({
  id,
  type: 'blend',
  inputs: { a, b },
  params: { mode: 'multiply', factor: 1 },
});
const bricks = (id, rows, cols, mortarWidth, offset = 0.5, output = undefined) => ({
  id,
  type: 'bricks',
  params: { rows, cols, mortarWidth, offset, ...(output === undefined ? {} : { output }) },
});
const twoTone = (id, input, mortar, face) =>
  ramp(id, input, [
    [0, mortar],
    [0.5, mortar],
    [0.56, face],
    [1, face],
  ]);
/** Fine multiplicative grain in [low, 1]. */
const grain = (scale, low, seedOffset) => [
  noise('grain-noise', scale, 3, seedOffset),
  levels('grain', 'grain-noise', low, 1),
];

/** Repeat stops explicitly: uv-transform transforms coordinates, not an upstream pattern. */
function profile(id, count, angleDeg, stops) {
  const repeated = [];
  for (let repeat = 0; repeat < count; repeat++) {
    for (const [t, color] of stops) {
      if (repeat > 0 && t === 0 && color === stops.at(-1)[1]) continue;
      repeated.push([(repeat + t) / count, color]);
    }
  }
  return [
    { id: `${id}-axis`, type: 'gradient', params: { kind: 'linear', angleDeg } },
    ramp(id, `${id}-axis`, repeated),
  ];
}

const blend = (id, a, b, mode, factor = 1) => ({
  id,
  type: 'blend',
  inputs: { a, b },
  params: { mode, factor },
});

/** Thin ceramic-frit gaps, repeating at the endpoints and half-cell. */
const fritLines = (id, input) =>
  ramp(id, input, [
    [0, '#d9dfdf'],
    [0.006, '#d9dfdf'],
    [0.013, '#fafafa'],
    [0.487, '#fafafa'],
    [0.494, '#d9dfdf'],
    [0.506, '#d9dfdf'],
    [0.513, '#fafafa'],
    [0.987, '#fafafa'],
    [0.994, '#d9dfdf'],
    [1, '#d9dfdf'],
  ]);

/** Mirrored coordinates meet exactly at texture borders; anisotropy follows construction. */
function fibers(xScale, yScale, low = 0.9) {
  const scale = Math.max(xScale, yScale);
  return [
    { id: 'u', type: 'gradient', params: { kind: 'linear', angleDeg: 0 } },
    { id: 'v', type: 'gradient', params: { kind: 'linear', angleDeg: 90 } },
    ramp('u-fold', 'u', [
      [0, '#000000'],
      [0.5, '#ff0000'],
      [1, '#000000'],
    ]),
    ramp('v-fold', 'v', [
      [0, '#000000'],
      [0.5, '#00ff00'],
      [1, '#000000'],
    ]),
    blend('fold', 'u-fold', 'v-fold', 'add'),
    { id: 'stretch', type: 'const', params: { value: [xScale / scale, yScale / scale, 0, 1] } },
    multiply('fiber-uv', 'fold', 'stretch'),
    { ...noise('fiber-noise', scale, 2, 31), input: 'fiber-uv' },
    levels('fiber', 'fiber-noise', low, 1),
  ];
}

function finishSurface(nodes, roughness, height = undefined, metalness = undefined) {
  const outputs = { baseColor: 'out', roughness: 'rough' };
  nodes.push({ id: 'rough', type: 'const', params: { value: roughness } });
  if (height !== undefined) {
    nodes.push({
      id: 'normal',
      type: 'height-to-normal',
      input: height,
      params: { strength: 0.009 },
    });
    outputs.normal = 'normal';
  }
  if (metalness !== undefined) {
    nodes.push({ id: 'metalness', type: 'const', params: { value: metalness } });
    outputs.metalness = 'metalness';
  }
  return { nodes, outputs };
}

function masonry(rows, cols, mortarWidth, offset, mortar, face, roughness, low = 0.92) {
  return finishSurface(
    [
      bricks('bond', rows, cols, mortarWidth, offset),
      twoTone('face', 'bond', mortar, face),
      ...fibers(18, 18, low),
      multiply('out', 'face', 'fiber'),
    ],
    roughness,
    'bond',
  );
}

function boards(count, vertical, stops, roughness = 0.86, low = 0.91) {
  return finishSurface(
    [
      ...profile('board', count, vertical ? 0 : 90, stops),
      ...fibers(vertical ? 44 : 3, vertical ? 3 : 44, low),
      multiply('out', 'board', 'fiber'),
    ],
    roughness,
    'board',
  );
}

function renderSurface(low, high, roughness, xScale = 12, yScale = 12) {
  return finishSurface(
    [
      ...fibers(xScale, yScale),
      ramp('out', 'fiber-noise', [
        [0, low],
        [1, high],
      ]),
    ],
    roughness,
  );
}

/**
 * Framed glazing. Frames stay satin while the panes are smooth glass, so the sky environment
 * reflects in them and brightens toward grazing angles instead of a sheen baked into the color.
 */
const glass = (rows, cols, mortarWidth, frame, pane, roughness) => ({
  nodes: [
    bricks('frame', rows, cols, mortarWidth, 0),
    twoTone('panes', 'frame', frame, pane),
    { id: 'sheen', type: 'gradient', params: { kind: 'linear', angleDeg: 55 } },
    levels('sheen-soft', 'sheen', 0.9, 1),
    multiply('out', 'panes', 'sheen-soft'),
    { id: 'rough', type: 'levels', input: 'frame', params: { outMin: 0.62, outMax: roughness } },
  ],
  outputs: { baseColor: 'out', roughness: 'rough' },
});

const MATERIALS = {
  wood_plain: {
    doc: 'Continuous neutral timber grain without board joints, for individually modeled beams, planks and trim. U follows the grain; species color comes from the asset tint.',
    seed: 205,
    nodes: [
      ...fibers(2, 36, 0.88),
      ramp('out', 'fiber-noise', [
        [0, '#cecece'],
        [0.3, '#e3e3e3'],
        [0.65, '#f0f0f0'],
        [1, '#f7f7f7'],
      ]),
      levels('rough', 'fiber-noise', 0.77, 0.91),
      {
        id: 'normal',
        type: 'height-to-normal',
        input: 'fiber-noise',
        params: { strength: 0.0013 },
      },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  fabric_canvas: {
    doc: 'Neutral canvas-like woven cloth for sails and awnings; fine crosswise yarns with restrained normal response. Seams, hems, folds and tension remain model geometry.',
    seed: 206,
    nodes: [
      ...profile('warp', 32, 0, [
        [0, '#999999'],
        [0.25, '#dddddd'],
        [0.5, '#ffffff'],
        [0.75, '#dddddd'],
        [1, '#999999'],
      ]),
      ...profile('weft', 32, 90, [
        [0, '#999999'],
        [0.25, '#dddddd'],
        [0.5, '#ffffff'],
        [0.75, '#dddddd'],
        [1, '#999999'],
      ]),
      blend('weave', 'warp', 'weft', 'mix', 0.5),
      levels('out', 'weave', 0.87, 0.98),
      levels('rough', 'weave', 0.91, 0.99),
      { id: 'normal', type: 'height-to-normal', input: 'weave', params: { strength: 0.001 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  wood_painted_lap: {
    doc: 'Painted horizontal wood lap boards: eight 200 mm exposures, restrained grain beneath an intact matte paint film. White, cream and blue are shared tint variants.',
    seed: 201,
    nodes: [
      ...profile('lap-height', 8, 90, [
        [0, '#101010'],
        [0.04, '#101010'],
        [0.06, '#999999'],
        [0.96, '#cccccc'],
        [1, '#101010'],
      ]),
      ramp('paint', 'lap-height', [
        [0, '#bcbcbc'],
        [0.1, '#e9e9e9'],
        [0.25, '#f7f7f7'],
        [1, '#f7f7f7'],
      ]),
      ...fibers(2, 46, 0.985),
      multiply('out', 'paint', 'fiber'),
      levels('rough', 'fiber-noise', 0.58, 0.7),
      blend('height', 'lap-height', 'fiber-noise', 'mix', 0.025),
      { id: 'normal', type: 'height-to-normal', input: 'height', params: { strength: 0.007 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  wood_painted_shingle: {
    doc: 'Painted wood shingles with eight 200 mm exposures, staggered 200 mm widths, narrow butt joints and fine vertical grain under the coating. Green and white are tint variants.',
    seed: 202,
    nodes: [
      bricks('seams', 8, 8, 0.018, 0.5),
      ...profile('exposure', 8, 90, [
        [0, '#101010'],
        [0.04, '#101010'],
        [0.06, '#777777'],
        [0.96, '#bbbbbb'],
        [1, '#101010'],
      ]),
      multiply('shingle-height', 'seams', 'exposure'),
      twoTone('paint', 'seams', '#b5b5b5', '#f6f6f6'),
      ...fibers(42, 3, 0.974),
      multiply('out', 'paint', 'fiber'),
      levels('rough', 'fiber-noise', 0.65, 0.79),
      blend('height', 'shingle-height', 'fiber-noise', 'mix', 0.035),
      { id: 'normal', type: 'height-to-normal', input: 'height', params: { strength: 0.007 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  metal_bronze_cast: {
    doc: 'Continuous cast bronze with fine irregular patination and casting pits; no sheet seams, mortar or directional joints. Neutral pale maps take the model vertex tint.',
    seed: 216,
    nodes: [
      noise('patina', 7, 3, 1),
      noise('pits', 53, 2, 4, 'value'),
      ramp('out', 'patina', [
        [0, '#c7cbc7'],
        [0.45, '#e6e8e3'],
        [1, '#f5f5ed'],
      ]),
      levels('rough', 'patina', 0.59, 0.72),
      levels('metal', 'patina', 0.55, 0.75),
      { id: 'normal', type: 'height-to-normal', input: 'pits', params: { strength: 0.00025 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', metalness: 'metal', normal: 'normal' },
  },
  metal_painted: {
    doc: 'Continuous coated steel with subtle paint-film stipple; dielectric paint conceals the metal substrate. Rivets, panel edges, welds and damage remain asset geometry or unique art.',
    seed: 203,
    nodes: [
      ...fibers(34, 34, 0.99),
      ramp('out', 'fiber-noise', [
        [0, '#f1f1f1'],
        [1, '#f8f8f8'],
      ]),
      levels('rough', 'fiber-noise', 0.49, 0.61),
      {
        id: 'normal',
        type: 'height-to-normal',
        input: 'fiber-noise',
        params: { strength: 0.0008 },
      },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  etfe_film: {
    doc: 'Smooth neutral ETFE architectural film, with restrained dielectric sheen and very fine nondirectional surface variation. Inflated cushion curvature and weld seams belong to geometry. This graph is opaque; transparent roof film keeps a local alpha material because shared replacement does not preserve GLB transparency.',
    seed: 214,
    nodes: [
      ...fibers(29, 29, 0.999),
      ramp('out', 'fiber-noise', [
        [0, '#fafafa'],
        [1, '#fdfdfd'],
      ]),
      levels('rough', 'fiber-noise', 0.22, 0.28),
      { id: 'metal', type: 'const', params: { value: 0 } },
      {
        id: 'normal',
        type: 'height-to-normal',
        input: 'fiber-noise',
        params: { strength: 0.000025 },
      },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', metalness: 'metal', normal: 'normal' },
  },
  metal_stainless: {
    doc: 'Continuous uncoated stainless steel with a fine directional brushed grain, high metallic response and no panel seams. Welds and joint hardware belong to the model geometry.',
    seed: 208,
    nodes: [
      ...fibers(3, 72, 0.994),
      ramp('out', 'fiber-noise', [
        [0, '#e4e5e5'],
        [1, '#efefef'],
      ]),
      levels('rough', 'fiber-noise', 0.25, 0.37),
      { id: 'metal', type: 'const', params: { value: 1 } },
      {
        id: 'normal',
        type: 'height-to-normal',
        input: 'fiber-noise',
        params: { strength: 0.00015 },
      },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', metalness: 'metal', normal: 'normal' },
  },
  metal_stainless_polished: {
    doc: 'Polished uncoated stainless steel, shared by engraved metal, sculpture and architectural trim. Model geometry supplies distinct patterns; the graph supplies a low-roughness reflective finish.',
    seed: 209,
    nodes: [
      ...fibers(3, 72, 0.998),
      ramp('out', 'fiber-noise', [
        [0, '#eeeeee'],
        [1, '#f4f4f4'],
      ]),
      levels('rough', 'fiber-noise', 0.075, 0.105),
      { id: 'metal', type: 'const', params: { value: 1 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', metalness: 'metal' },
  },
  metal_stainless_beadblasted: {
    doc: 'Fine isotropic bead-blasted uncoated stainless steel for sculpture and architectural cladding. The shared fine grain softens reflections without painted-metal shading or baked panel joints.',
    seed: 210,
    nodes: [
      noise('grain-noise', 128, 2, 0),
      ramp('out', 'grain-noise', [
        [0, '#e8e9e9'],
        [1, '#eeeeee'],
      ]),
      levels('rough', 'grain-noise', 0.42, 0.5),
      { id: 'metal', type: 'const', params: { value: 1 } },
      {
        id: 'normal',
        type: 'height-to-normal',
        input: 'grain-noise',
        params: { strength: 0.00003 },
      },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', metalness: 'metal', normal: 'normal' },
  },
  stone_marble: {
    doc: 'Continuous honed marble for modeled columns, sculpture and cladding: restrained mineral veins and fine grain without brick courses or mortar joints. Stone color comes from vertex tint.',
    seed: 207,
    nodes: [
      ...fibers(3, 7, 0.994),
      ramp('veins', 'fiber-noise', [
        [0, '#f8f8f8'],
        [0.28, '#f7f7f7'],
        [0.32, '#f3f3f3'],
        [0.345, '#e9e9e9'],
        [0.37, '#f3f3f3'],
        [0.45, '#f8f8f8'],
        [1, '#f8f8f8'],
      ]),
      {
        id: 'mineral-grain',
        type: 'noise',
        input: 'fiber-uv',
        params: { kind: 'simplex', scale: 70, octaves: 2, seedOffset: 39 },
      },
      levels('grain', 'mineral-grain', 0.985, 1),
      multiply('out', 'veins', 'grain'),
      levels('rough', 'mineral-grain', 0.52, 0.64),
      {
        id: 'normal',
        type: 'height-to-normal',
        input: 'mineral-grain',
        params: { strength: 0.00025 },
      },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  stone_granite: {
    doc: 'Fine matte dressed granite without masonry joints: low-contrast interlocking mineral flecks and shallow granular microstructure. Joint courses belong to geometry or a masonry graph.',
    seed: 204,
    nodes: [
      ...fibers(38, 38, 0.93),
      {
        id: 'minerals',
        type: 'worley',
        input: 'fiber-uv',
        params: { scale: 38, jitter: 0.93, output: 'f1' },
      },
      ramp('speckle', 'minerals', [
        [0, '#a9a9a9'],
        [0.18, '#d2d2d2'],
        [0.48, '#efefef'],
        [1, '#d7d7d7'],
      ]),
      multiply('out', 'speckle', 'fiber'),
      levels('rough', 'fiber-noise', 0.82, 0.94),
      { id: 'normal', type: 'height-to-normal', input: 'minerals', params: { strength: 0.0012 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  stone_travertine: {
    doc: 'Continuous pale travertine with restrained bedding and scattered shallow pores. Neutral tint supports modeled blocks without adding a second set of masonry joints.',
    seed: 209,
    nodes: [
      ...fibers(3, 26, 0.98),
      {
        id: 'pores',
        type: 'worley',
        input: 'fiber-uv',
        params: { scale: 23, jitter: 0.94, output: 'f1' },
      },
      ramp('pore-color', 'pores', [
        [0, '#c6c6c6'],
        [0.09, '#e6e6e6'],
        [0.19, '#f8f8f8'],
        [1, '#fafafa'],
      ]),
      multiply('out', 'pore-color', 'fiber'),
      levels('rough', 'fiber-noise', 0.82, 0.94),
      { id: 'normal', type: 'height-to-normal', input: 'pores', params: { strength: 0.0004 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  stone_basalt_raw: {
    doc: 'Continuous fine volcanic stone for individually modeled basalt blocks and arches. Subtle isotropic crystalline grain and sparse small pores; no masonry courses or baked lighting. Dark gray or brown mineral color comes from vertex tint.',
    seed: 215,
    nodes: [
      ...fibers(44, 44, 0.97),
      {
        id: 'pores',
        type: 'worley',
        input: 'fiber-uv',
        params: { scale: 62, jitter: 0.97, output: 'f1' },
      },
      ramp('pore-color', 'pores', [
        [0, '#bbbbbb'],
        [0.045, '#e4e4e4'],
        [0.14, '#f8f8f8'],
        [1, '#fcfcfc'],
      ]),
      multiply('out', 'pore-color', 'fiber'),
      levels('rough', 'fiber-noise', 0.86, 0.95),
      { id: 'normal', type: 'height-to-normal', input: 'pores', params: { strength: 0.0004 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  stone_sandstone_raw: {
    doc: 'Continuous granular sandstone for separately modeled rubble and dressed stones. Restrained horizontal sediment variation and fine quartz grain; no mortar or false block seams. Use per-stone buff, red and gray tints.',
    seed: 216,
    nodes: [
      ...fibers(2, 37, 0.91),
      {
        id: 'grains',
        type: 'noise',
        input: 'fiber-uv',
        params: { kind: 'simplex', octaves: 2, scale: 66, seedOffset: 23 },
      },
      ramp('mineral', 'grains', [
        [0, '#d7d7d7'],
        [0.4, '#eeeeee'],
        [1, '#ffffff'],
      ]),
      multiply('out', 'mineral', 'fiber'),
      levels('rough', 'grains', 0.9, 0.98),
      { id: 'normal', type: 'height-to-normal', input: 'grains', params: { strength: 0.0007 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  stone_limestone_raw: {
    doc: 'Continuous neutral porous limestone for individually modeled natural boulders and irregular blocks. Fine pitting and restrained mineral mottling contain no ashlar courses, mortar joints or directional lighting; stone color comes from vertex tint.',
    seed: 211,
    nodes: [
      ...fibers(5, 5, 0.96),
      {
        id: 'pores',
        type: 'worley',
        input: 'fiber-uv',
        params: { scale: 38, jitter: 0.97, output: 'f1' },
      },
      ramp('pore-color', 'pores', [
        [0, '#cfcfcf'],
        [0.055, '#e4e4e4'],
        [0.14, '#f6f6f6'],
        [1, '#fafafa'],
      ]),
      multiply('out', 'pore-color', 'fiber'),
      levels('rough', 'fiber-noise', 0.86, 0.96),
      ramp('pore-depth', 'pores', [
        [0, '#000000'],
        [0.16, '#f4f4f4'],
        [1, '#ffffff'],
      ]),
      { id: 'normal', type: 'height-to-normal', input: 'pore-depth', params: { strength: 0.0007 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  stone_limestone_weathered: {
    doc: 'Continuous weathered limestone with mineral mottling, dark biological patina and fine open pores. No mortar courses or painted directional shadows; use for individually modeled exposed ancient stones.',
    seed: 212,
    nodes: [
      ...fibers(5, 5, 0.79),
      {
        id: 'mineral',
        type: 'noise',
        input: 'fiber-uv',
        params: { kind: 'simplex', octaves: 4, scale: 13, seedOffset: 19 },
      },
      ramp('patina', 'mineral', [
        [0, '#656860'],
        [0.34, '#91968b'],
        [0.49, '#d3d4ca'],
        [0.65, '#eeeade'],
        [1, '#faf7ed'],
      ]),
      {
        id: 'pores',
        type: 'worley',
        input: 'fiber-uv',
        params: { scale: 52, jitter: 0.98, output: 'f1' },
      },
      ramp('pore-color', 'pores', [
        [0, '#90958b'],
        [0.09, '#c4c8bb'],
        [0.25, '#f9f8ef'],
        [1, '#ffffff'],
      ]),
      multiply('stone', 'patina', 'fiber'),
      multiply('out', 'stone', 'pore-color'),
      levels('rough', 'fiber-noise', 0.9, 0.99),
      { id: 'normal', type: 'height-to-normal', input: 'mineral', params: { strength: 0.003 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  clay_fired: {
    doc: 'Continuous matte fired-clay grain without mortar courses, for individually modeled radial bricks, terracotta blocks and sculpted ceramic. Vertex tint supplies firing color.',
    seed: 210,
    nodes: [
      ...fibers(43, 43, 0.97),
      ramp('out', 'fiber-noise', [
        [0, '#eeeeee'],
        [1, '#fafafa'],
      ]),
      levels('rough', 'fiber-noise', 0.86, 0.96),
      {
        id: 'normal',
        type: 'height-to-normal',
        input: 'fiber-noise',
        params: { strength: 0.0005 },
      },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'normal' },
  },
  siding_lap: {
    doc: 'Horizontal lap siding: fourteen boards per repeat (about 180 mm each on a house wall), each with a shadow line under its lip and relief from the board profile. Baked at 512 px so the lines stay crisp at street level.',
    seed: 11,
    size: [512, 512],
    nodes: [
      ...profile('lap-height', 14, 90, [
        [0, '#141414'],
        [0.05, '#141414'],
        [0.09, '#a6a6a6'],
        [0.95, '#d6d6d6'],
        [1, '#141414'],
      ]),
      ramp('lap', 'lap-height', [
        [0, '#8c8c8c'],
        [0.4, '#dcdcdc'],
        [0.7, '#eeeeee'],
        [1, '#f5f5f5'],
      ]),
      ...grain(5, 0.88, 1),
      multiply('out', 'lap', 'grain'),
      { id: 'normal', type: 'height-to-normal', input: 'lap-height', params: { strength: 0.007 } },
    ],
    outputs: { baseColor: 'out', normal: 'normal' },
  },
  siding_shingle: {
    doc: 'Staggered wood shingles.',
    seed: 12,
    nodes: [
      bricks('courses', 8, 5, 0.08),
      twoTone('shingles', 'courses', '#8e8e8e', '#ebebeb'),
      ...grain(7, 0.8, 2),
      multiply('out', 'shingles', 'grain'),
    ],
    outputs: { baseColor: 'out' },
  },
  stucco: {
    doc: 'Soft mottled stucco.',
    seed: 13,
    nodes: [
      noise('mottle', 6, 5, 3),
      ramp('out', 'mottle', [
        [0, '#d8d1c5'],
        [1, '#f8f4ed'],
      ]),
    ],
    outputs: { baseColor: 'out' },
  },
  brick: {
    doc: 'Running-bond brick, light so a palette supplies the brick color.',
    seed: 14,
    nodes: [
      bricks('bond', 12, 8, 0.1),
      twoTone('courses', 'bond', '#b8b2aa', '#f2e4dc'),
      ...grain(12, 0.84, 4),
      multiply('out', 'courses', 'grain'),
    ],
    outputs: { baseColor: 'out' },
  },
  concrete_panel: {
    doc: 'Precast panels with narrow joints.',
    seed: 15,
    nodes: [
      bricks('joints', 1, 1, 0.03, 0),
      twoTone('panels', 'joints', '#a6a6a4', '#e8e8e6'),
      ...grain(9, 0.9, 5),
      multiply('out', 'panels', 'grain'),
    ],
    outputs: { baseColor: 'out' },
  },
  concrete_plain: {
    doc: 'Plain poured concrete.',
    seed: 16,
    nodes: [
      { id: 'cells', type: 'worley', params: { scale: 8, jitter: 1, output: 'f1' } },
      noise('speckle', 14, 3, 6),
      {
        id: 'mix',
        type: 'blend',
        inputs: { a: 'cells', b: 'speckle' },
        params: { mode: 'mix', factor: 0.5 },
      },
      ramp('out', 'mix', [
        [0, '#cdcdc9'],
        [1, '#ecece8'],
      ]),
    ],
    outputs: { baseColor: 'out' },
  },
  shingle_asphalt: {
    doc: 'Asphalt shingle courses: per-tab granule tones, a shadowed butt line under each course, tab slots, granular grain and broad weathering, with a stepped course normal.',
    seed: 17,
    nodes: [
      bricks('courses', 14, 6, 0.035),
      ramp('slots', 'courses', [
        [0, '#8f8f8f'],
        [1, '#ffffff'],
      ]),
      bricks('tab-pick', 14, 6, 0, 0.5, 'random'),
      // Each tab its own blend of granules, as on a real roof seen from the street.
      ramp('tabs', 'tab-pick', [
        [0, '#dcdcdc'],
        [0.5, '#f2f2f2'],
        [1, '#ffffff'],
      ]),
      bricks('course-phase', 14, 6, 0, 0.5, 'row'),
      // The course above overlaps this one: a narrow darker band below its butt edge.
      ramp('butt-line', 'course-phase', [
        [0, '#9c9c9c'],
        [0.12, '#e6e6e6'],
        [0.2, '#ffffff'],
        [1, '#ffffff'],
      ]),
      noise('grain-noise', 96, 2, 7, 'value'),
      levels('grain', 'grain-noise', 0.88, 1),
      noise('weather-noise', 3, 3, 11),
      levels('weather', 'weather-noise', 0.93, 1),
      multiply('lined', 'tabs', 'butt-line'),
      multiply('slotted', 'lined', 'slots'),
      multiply('grained', 'slotted', 'grain'),
      multiply('out', 'grained', 'weather'),
      {
        id: 'relief',
        type: 'height-to-normal',
        input: 'course-phase',
        params: { strength: 0.012 },
      },
      { id: 'rough', type: 'const', params: { value: 0.9 } },
    ],
    outputs: { baseColor: 'out', roughness: 'rough', normal: 'relief' },
  },
  tile_ceramic: {
    doc: 'Barrel tiles: aligned courses with a rounded shading profile.',
    seed: 18,
    nodes: [
      bricks('courses', 8, 8, 0.06, 0),
      twoTone('tiles', 'courses', '#9d9a94', '#efeeea'),
      ...profile('curve', 8, 0, [
        [0, '#bdbdbd'],
        [0.5, '#ffffff'],
        [1, '#bdbdbd'],
      ]),
      multiply('out', 'tiles', 'curve'),
    ],
    outputs: { baseColor: 'out' },
  },
  membrane: {
    doc: 'Flat-roof membrane: rolls with lapped seams and staggered end laps, sheet mottling, cap-sheet granules, ponding stains and grime.',
    seed: 19,
    nodes: [
      noise('sheet', 10, 4, 8),
      ramp('base', 'sheet', [
        [0, '#cdcdc9'],
        [1, '#f0f0ed'],
      ]),
      // Two rolls per 6 m repeat: real membrane comes in 3 m (10 ft) rolls, and narrower ones
      // read as decking. A dark lap shadow, then the lighter welded edge of the next sheet.
      bricks('roll', 2, 1, 0, 0.5, 'row'),
      // A welded lap is 10-15 cm of doubled sheet: wide enough to read from the air.
      ramp('seams', 'roll', [
        [0, '#a8a8a4'],
        [0.02, '#c6c6c2'],
        [0.04, '#f6f6f4'],
        [0.055, '#ffffff'],
        [1, '#ffffff'],
      ]),
      bricks('laps', 2, 1, 0.004, 0.5),
      ramp('end-laps', 'laps', [
        [0, '#b4b4b0'],
        [1, '#ffffff'],
      ]),
      noise('ponding-noise', 3, 3, 21),
      levels('ponding', 'ponding-noise', 0.82, 1),
      noise('grime-noise', 5, 3, 13),
      levels('grime', 'grime-noise', 0.8, 1),
      // Granules in the cap sheet: a fine speckle that keeps a flat roof from reading as paper.
      noise('speck-noise', 48, 2, 33),
      levels('speck', 'speck-noise', 0.88, 1),
      multiply('seamed', 'base', 'seams'),
      multiply('lapped', 'seamed', 'end-laps'),
      multiply('stained', 'lapped', 'ponding'),
      multiply('grimed', 'stained', 'grime'),
      multiply('out', 'grimed', 'speck'),
    ],
    outputs: { baseColor: 'out' },
  },
  // The shared membrane returns 40% of the light its tint asks for, so no tint draws a white roof;
  // landmark models were authored against it. Generated buildings take this one, whose tint is
  // very nearly the roof's color.
  membrane_coated: {
    doc: 'Coated or single-ply flat roof: wide rolls with welded laps, faint sheet mottling and light ponding stains.',
    seed: 19,
    nodes: [
      noise('sheet', 10, 4, 8),
      ramp('base', 'sheet', [
        [0, '#f6f6f4'],
        [1, '#ffffff'],
      ]),
      bricks('roll', 2, 1, 0, 0.5, 'row'),
      ramp('seams', 'roll', [
        [0, '#cfcfcb'],
        [0.02, '#e2e2de'],
        [0.04, '#fafaf8'],
        [0.055, '#ffffff'],
        [1, '#ffffff'],
      ]),
      bricks('laps', 2, 1, 0.004, 0.5),
      ramp('end-laps', 'laps', [
        [0, '#d2d2ce'],
        [1, '#ffffff'],
      ]),
      noise('ponding-noise', 3, 3, 21),
      levels('ponding', 'ponding-noise', 0.92, 1),
      noise('grime-noise', 5, 3, 13),
      levels('grime', 'grime-noise', 0.92, 1),
      multiply('seamed', 'base', 'seams'),
      multiply('lapped', 'seamed', 'end-laps'),
      multiply('stained', 'lapped', 'ponding'),
      multiply('out', 'stained', 'grime'),
    ],
    outputs: { baseColor: 'out' },
  },
  gravel: {
    doc: 'Ballast gravel.',
    seed: 20,
    nodes: [
      { id: 'stones', type: 'worley', params: { scale: 24, jitter: 1, output: 'f1' } },
      ramp('out', 'stones', [
        [0, '#ebe9e3'],
        [1, '#bfbdb6'],
      ]),
    ],
    outputs: { baseColor: 'out' },
  },
  stone: {
    doc: 'Rubble stone with mortar joints.',
    seed: 21,
    nodes: [
      { id: 'cells', type: 'worley', params: { scale: 7, jitter: 1, output: 'f2-f1' } },
      { id: 'joints', type: 'threshold', input: 'cells', params: { edge: 0.12, smoothness: 0.04 } },
      ramp('blocks', 'joints', [
        [0, '#a29d94'],
        [1, '#e2ded5'],
      ]),
      ...grain(9, 0.82, 9),
      multiply('out', 'blocks', 'grain'),
    ],
    outputs: { baseColor: 'out' },
  },
  window_punched: {
    doc: 'One framed pane per window.',
    seed: 22,
    ...glass(1, 1, 0.1, '#e9e7e2', '#4a6175', 0.07),
  },
  window_grid: {
    doc: 'One storey of paired commercial panes; no horizontal subdivision suggesting extra floors.',
    seed: 23,
    ...glass(1, 2, 0.045, '#b8bcbf', '#4a6175', 0.07),
  },
  window_grid_gold: {
    doc: 'Warm bronze-gold hotel and office glazing with pale metal mullions.',
    seed: 23,
    ...glass(1, 2, 0.042, '#dac591', '#a08342', 0.11),
  },
  window_grid_emerald: {
    doc: 'Emerald curtain wall glazing with muted green mullions.',
    seed: 23,
    ...glass(1, 2, 0.042, '#799587', '#326f51', 0.09),
  },
  window_sliding: {
    doc: 'Two sliding panes.',
    seed: 24,
    ...glass(1, 2, 0.07, '#ebe9e4', '#4d6476', 0.07),
  },
  storefront: {
    doc: 'Full-height storefront glazing.',
    seed: 25,
    ...glass(1, 1, 0.04, '#4b4e52', '#566b80', 0.06),
  },
  brick_flemish: {
    doc: 'Flemish bond: alternating broad stretchers and short headers in every course.',
    seed: 101,
    ...finishSurface(
      [
        ...profile('a', 4, 0, [
          [0, '#000000'],
          [0.035, '#ffffff'],
          [0.63, '#ffffff'],
          [0.66, '#000000'],
          [0.695, '#ffffff'],
          [0.965, '#ffffff'],
          [1, '#000000'],
        ]),
        ...profile('b', 4, 0, [
          [0, '#ffffff'],
          [0.145, '#ffffff'],
          [0.18, '#000000'],
          [0.215, '#ffffff'],
          [0.795, '#ffffff'],
          [0.83, '#000000'],
          [0.865, '#ffffff'],
          [1, '#ffffff'],
        ]),
        ...profile('rows', 4, 90, [
          [0, '#ffffff'],
          [0.495, '#ffffff'],
          [0.505, '#000000'],
          [1, '#000000'],
        ]),
        { id: 'rows-inverse', type: 'invert', input: 'rows', params: {} },
        multiply('even', 'a', 'rows'),
        multiply('odd', 'b', 'rows-inverse'),
        blend('headers', 'even', 'odd', 'add'),
        bricks('courses', 8, 1, 0.045, 0),
        multiply('bond', 'headers', 'courses'),
        twoTone('face', 'bond', '#bcb7ae', '#f0e4da'),
        ...fibers(18, 18),
        multiply('out', 'face', 'fiber'),
      ],
      0.9,
      'bond',
    ),
  },
  brick_stack: {
    doc: 'Stack-bond face brick with continuous vertical joints for modern facades.',
    seed: 102,
    ...masonry(10, 6, 0.045, 0, '#c5bdb4', '#eee3d9', 0.88),
  },
  brick_longformat: {
    doc: 'Slender long-format Roman brick with fine staggered joints.',
    seed: 103,
    ...masonry(16, 4, 0.055, 0.5, '#c5bfb3', '#efe3d5', 0.88),
  },
  brick_glazed: {
    doc: 'Smooth glazed brick with crisp recessed mortar; palette supplies glaze hue.',
    seed: 104,
    ...masonry(10, 6, 0.035, 0.5, '#aaaeb0', '#f5f5f1', 0.28, 0.98),
  },
  wood_board_batten: {
    doc: 'Vertical wide boards with raised narrow battens and directional fibers.',
    seed: 105,
    ...boards(6, true, [
      [0, '#b7b4ad'],
      [0.07, '#efebe3'],
      [0.16, '#efebe3'],
      [0.2, '#b7b4ad'],
      [0.24, '#ddd8ce'],
      [0.95, '#e8e2d7'],
      [1, '#b7b4ad'],
    ]),
  },
  wood_vertical: {
    doc: 'Tongue-and-groove vertical timber boards with narrow seams.',
    seed: 106,
    ...boards(10, true, [
      [0, '#b4b0a6'],
      [0.045, '#e9e4d7'],
      [0.955, '#e9e4d7'],
      [1, '#b4b0a6'],
    ]),
  },
  wood_log: {
    doc: 'Horizontal rounded log courses; pale base receives species or paint tint.',
    seed: 107,
    ...boards(
      7,
      false,
      [
        [0, '#b5aa96'],
        [0.12, '#d4c8b1'],
        [0.5, '#f1e7d2'],
        [0.88, '#d4c8b1'],
        [1, '#b5aa96'],
      ],
      0.92,
      0.9,
    ),
  },
  wood_shou_sugi_ban: {
    doc: 'Charred cedar crackle on vertical boards; use charcoal palette tint.',
    seed: 108,
    ...finishSurface(
      [
        bricks('boards', 1, 8, 0.025, 0),
        { id: 'crackle', type: 'worley', params: { scale: 18, jitter: 0.9, output: 'f2-f1' } },
        ramp('char', 'crackle', [
          [0, '#a8a9a7'],
          [0.045, '#d7d8d5'],
          [0.25, '#eeeeea'],
          [1, '#eeeeea'],
        ]),
        twoTone('face', 'boards', '#a2a3a1', '#eeeeeb'),
        multiply('out', 'face', 'char'),
      ],
      0.97,
      'crackle',
    ),
  },
  wood_weatherboard: {
    doc: 'Wide horizontal weathered boards with silver grain and small beveled seams.',
    seed: 109,
    ...boards(
      5,
      false,
      [
        [0, '#aaa9a4'],
        [0.07, '#d4d5cd'],
        [0.18, '#f0eee5'],
        [0.94, '#dbdcd4'],
        [1, '#aaa9a4'],
      ],
      0.94,
      0.83,
    ),
  },
  bamboo: {
    doc: 'Vertical bamboo poles with alternating nodes and fine longitudinal fibers.',
    seed: 110,
    ...finishSurface(
      [
        ...profile('poles', 12, 0, [
          [0, '#b2af96'],
          [0.16, '#dbd7bb'],
          [0.45, '#f1ecd0'],
          [0.84, '#d5d1b6'],
          [1, '#b2af96'],
        ]),
        bricks('nodes', 3, 12, 0.035, 0.5),
        twoTone('rings', 'nodes', '#b8b69e', '#ffffff'),
        multiply('stalks', 'poles', 'rings'),
        ...fibers(42, 3, 0.95),
        multiply('out', 'stalks', 'fiber'),
      ],
      0.78,
      'poles',
    ),
  },
  slate: {
    doc: 'Broad staggered slate plates with subtle cleavage across their faces.',
    seed: 111,
    ...finishSurface(
      [
        bricks('courses', 8, 5, 0.035, 0.5),
        twoTone('slates', 'courses', '#a9b0b6', '#e0e6e9'),
        ...fibers(3, 24, 0.86),
        multiply('out', 'slates', 'fiber'),
      ],
      0.82,
      'courses',
    ),
  },
  shingle_cedar: {
    doc: 'Cedar roof shakes with broad exposures, staggered seams and vertical grain.',
    seed: 112,
    ...finishSurface(
      [
        bricks('courses', 7, 9, 0.04, 0.5),
        twoTone('shakes', 'courses', '#b3ab98', '#eae2cd'),
        ...fibers(46, 3, 0.86),
        multiply('out', 'shakes', 'fiber'),
      ],
      0.96,
      'courses',
    ),
  },
  thatch: {
    doc: 'Layered reed bundles with dense longitudinal strands and broad tying courses.',
    seed: 113,
    ...finishSurface(
      [
        ...profile('bundles', 4, 90, [
          [0, '#b7af95'],
          [0.14, '#e4dabe'],
          [0.8, '#eee3c7'],
          [1, '#b7af95'],
        ]),
        ...fibers(64, 3, 0.77),
        multiply('out', 'bundles', 'fiber'),
      ],
      0.99,
      'bundles',
    ),
  },
  tile_flat: {
    doc: 'Small flat clay tiles laid in overlapping staggered courses.',
    seed: 114,
    ...masonry(12, 8, 0.035, 0.5, '#bdb2a5', '#f0e5d8', 0.78),
  },
  tile_glazed: {
    doc: 'Glossy aligned barrel tiles with a rounded cross-section and recessed lap joints.',
    seed: 115,
    ...finishSurface(
      [
        bricks('courses', 7, 9, 0.035, 0),
        twoTone('tiles', 'courses', '#b4babe', '#f5f5ef'),
        ...profile('curve', 9, 0, [
          [0, '#c7cdcd'],
          [0.2, '#e0e5e3'],
          [0.5, '#ffffff'],
          [0.8, '#e0e5e3'],
          [1, '#c7cdcd'],
        ]),
        multiply('out', 'tiles', 'curve'),
      ],
      0.25,
      'curve',
    ),
  },
  tile_mosaic: {
    doc: 'Small alternating ceramic mosaic squares with fine pale grout.',
    seed: 116,
    ...finishSurface(
      [
        { id: 'squares', type: 'checker', params: { scale: 12 } },
        twoTone('enamel', 'squares', '#d4e1e2', '#f4f1e4'),
        bricks('grout', 12, 12, 0.035, 0),
        twoTone('joints', 'grout', '#b9b6ae', '#ffffff'),
        multiply('out', 'enamel', 'joints'),
      ],
      0.32,
      'grout',
    ),
  },
  metal_standing_seam: {
    doc: 'Standing-seam metal pans with narrow folded ribs; coated matte metal response.',
    seed: 117,
    ...finishSurface(
      [
        ...profile('seams', 5, 0, [
          [0, '#b9c0c4'],
          [0.04, '#eef0f0'],
          [0.075, '#bcc3c7'],
          [0.11, '#e2e6e7'],
          [0.95, '#e2e6e7'],
          [1, '#b9c0c4'],
        ]),
        ...fibers(4, 24, 0.97),
        multiply('out', 'seams', 'fiber'),
      ],
      0.5,
      'seams',
      0.45,
    ),
  },
  metal_corrugated: {
    doc: 'Galvanized corrugated sheets with narrow rounded vertical flutes.',
    seed: 118,
    ...finishSurface(
      [
        ...profile('flutes', 16, 0, [
          [0, '#bfc6c8'],
          [0.25, '#dce1e1'],
          [0.5, '#f4f5f2'],
          [0.75, '#dce1e1'],
          [1, '#bfc6c8'],
        ]),
        ...fibers(12, 12, 0.96),
        multiply('out', 'flutes', 'fiber'),
      ],
      0.56,
      'flutes',
      0.62,
    ),
  },
  metal_copper: {
    doc: 'Broad copper sheets with soldered seams and soft patination; tint copper or verdigris.',
    seed: 119,
    ...finishSurface(
      [
        bricks('panels', 3, 3, 0.025, 0.5),
        twoTone('copper', 'panels', '#a5b8b2', '#e4eae0'),
        ...fibers(6, 6, 0.87),
        multiply('out', 'copper', 'fiber'),
      ],
      0.63,
      'panels',
      0.58,
    ),
  },
  stone_ashlar: {
    doc: 'Dressed ashlar blocks in staggered courses with narrow recessed joints.',
    seed: 120,
    ...masonry(5, 4, 0.035, 0.5, '#bbb7ae', '#eae6dd', 0.9, 0.89),
  },
  stone_limestone: {
    doc: 'Large pale limestone blocks with restrained fossil-like pores.',
    seed: 121,
    ...finishSurface(
      [
        bricks('joints', 4, 3, 0.025, 0.5),
        twoTone('blocks', 'joints', '#c7bfb0', '#f0eadc'),
        { id: 'pores', type: 'worley', params: { scale: 28, jitter: 0.85, output: 'f1' } },
        levels('pitting', 'pores', 0.92, 1),
        multiply('out', 'blocks', 'pitting'),
      ],
      0.91,
      'joints',
    ),
  },
  stone_sandstone: {
    doc: 'Coursed sandstone with horizontal sediment bands; tint ochre, pink or rust.',
    seed: 122,
    ...finishSurface(
      [
        bricks('joints', 6, 3, 0.04, 0.5),
        twoTone('blocks', 'joints', '#bdb09b', '#f0e3cb'),
        ...fibers(3, 38, 0.85),
        multiply('out', 'blocks', 'fiber'),
      ],
      0.96,
      'joints',
    ),
  },
  stone_basalt: {
    doc: 'Tightly coursed split volcanic masonry with granular faces; use dark basalt tint.',
    seed: 123,
    ...masonry(7, 4, 0.045, 0.5, '#aab0ad', '#dce0db', 0.97, 0.83),
  },
  stone_drywall: {
    doc: 'Unmortared irregular fieldstone with dark open joints and broad weathered faces.',
    seed: 124,
    ...finishSurface(
      [
        { id: 'cells', type: 'worley', params: { scale: 7, jitter: 0.9, output: 'f2-f1' } },
        ramp('stones', 'cells', [
          [0, '#a09e93'],
          [0.045, '#b0afa3'],
          [0.09, '#dedbd0'],
          [0.3, '#ebe8dc'],
          [1, '#dbd9ce'],
        ]),
        ...fibers(14, 14, 0.9),
        multiply('out', 'stones', 'fiber'),
      ],
      0.98,
      'cells',
    ),
  },
  earth_adobe: {
    doc: 'Broad hand-formed adobe blocks with soft earth joints and fibrous faces.',
    seed: 125,
    ...masonry(5, 3, 0.055, 0.5, '#c2b295', '#eedfc0', 0.99, 0.87),
  },
  earth_rammed: {
    doc: 'Compacted earth lifts with subtle alternating sediment strata.',
    seed: 126,
    ...finishSurface(
      [
        ...profile('lifts', 6, 90, [
          [0, '#d5c7ac'],
          [0.06, '#e9dbc0'],
          [0.42, '#e4d5b7'],
          [0.7, '#eee1c8'],
          [1, '#d5c7ac'],
        ]),
        ...fibers(8, 36, 0.94),
        multiply('out', 'lifts', 'fiber'),
      ],
      0.99,
    ),
  },
  plaster_lime: {
    doc: 'Fine limewash with broad overlapping brush-like clouding.',
    seed: 127,
    ...renderSurface('#e2dfd2', '#faf6e9', 0.94, 6, 12),
  },
  plaster_tadelakt: {
    doc: 'Smooth burnished lime plaster with soft broad trowel mottling.',
    seed: 128,
    ...renderSurface('#ddd8ca', '#f5eedf', 0.48, 4, 5),
  },
  concrete_boardformed: {
    doc: 'Horizontal timber formwork impressions on poured concrete.',
    seed: 129,
    ...boards(
      8,
      false,
      [
        [0, '#b4b5af'],
        [0.045, '#dedfd7'],
        [0.12, '#ebebe2'],
        [0.95, '#e0e1da'],
        [1, '#b4b5af'],
      ],
      0.94,
      0.93,
    ),
  },
  glass_frit_triangular: {
    doc: 'White ceramic-frit equilateral triangles behind flat backed glass. Original procedural reconstruction from the First Canadian Place architect close-up; 50mm triangle side is an unmeasured working scale. Smooth glass has no relief normal, alpha cutouts, copied photography or baked reflections. Panel joints and metallic retaining trims remain geometry.',
    seed: 136,
    nodes: [
      { id: 'u', type: 'gradient', params: { kind: 'linear', angleDeg: 0 } },
      { id: 'v', type: 'gradient', params: { kind: 'linear', angleDeg: 90 } },
      ramp('inverse-v', 'v', [
        [0, '#ffffff'],
        [1, '#000000'],
      ]),
      blend('rising', 'u', 'v', 'mix', 0.5),
      blend('falling', 'u', 'inverse-v', 'mix', 0.5),
      fritLines('line-a', 'rising'),
      fritLines('line-b', 'falling'),
      fritLines('line-c', 'v'),
      multiply('diagonals', 'line-a', 'line-b'),
      multiply('color', 'diagonals', 'line-c'),
      { id: 'rough', type: 'const', params: { value: 0.2 } },
      { id: 'metal', type: 'const', params: { value: 0 } },
    ],
    outputs: { baseColor: 'color', roughness: 'rough', metalness: 'metal' },
  },
  metal_expanded_diamond: {
    doc: 'Neutral painted expanded aluminium with staggered elongated diamond alpha apertures and56% open area, following the Warsaw stadium engineer manual. A0.12m by0.04m repeat reconstructs the observed3:1 aspect; the precise fabrication pitch remains unmeasured. Woven facade strips, thickness and supporting posts remain geometry.',
    seed: 135,
    alphaTest: 0.3,
    nodes: [
      ...profile('u-distance', 1, 0, [
        [0, '#ffffff'],
        [0.5, '#000000'],
        [1, '#ffffff'],
      ]),
      ...profile('v-distance', 1, 90, [
        [0, '#ffffff'],
        [0.5, '#000000'],
        [1, '#ffffff'],
      ]),
      blend('distance', 'u-distance', 'v-distance', 'mix', 0.5),
      ramp('color', 'distance', [
        [0, '#fafafa00'],
        [0.3732, '#fafafa00'],
        [0.3752, '#fafafaff'],
        [0.6248, '#fafafaff'],
        [0.6268, '#fafafa00'],
        [1, '#fafafa00'],
      ]),
      { id: 'rough', type: 'const', params: { value: 0.5 } },
      { id: 'metal', type: 'const', params: { value: 0 } },
    ],
    outputs: { baseColor: 'color', roughness: 'rough', metalness: 'metal' },
  },
  metal_perforated_round_open: {
    doc: 'Neutral painted sheet metal with round9mm alpha apertures on12mm square centers, approximately44% open. Reusable high-open shading screen; hole dimensions are a reconstruction within a30–60% architectural open-area range, not a specific fabrication schedule. Panel folds and frames remain geometry.',
    seed: 134,
    alphaTest: 0.3,
    nodes: [
      { id: 'distance', type: 'gradient', params: { kind: 'radial', angleDeg: 0 } },
      ramp('color', 'distance', [
        [0, '#fafafa00'],
        [0.747, '#fafafa00'],
        [0.753, '#fafafaff'],
        [1, '#fafafaff'],
      ]),
      { id: 'rough', type: 'const', params: { value: 0.5 } },
      { id: 'metal', type: 'const', params: { value: 0 } },
    ],
    outputs: { baseColor: 'color', roughness: 'rough', metalness: 'metal' },
  },
  metal_perforated_round: {
    doc: 'Painted sheet metal with round4mm alpha apertures on12mm square centers. Neutral tintable finish; panel folds and edge trims remain geometry. A reusable reconstruction, not a particular facade fabrication schedule.',
    seed: 133,
    alphaCoverage: true,
    nodes: [
      { id: 'distance', type: 'gradient', params: { kind: 'radial', angleDeg: 0 } },
      ramp('color', 'distance', [
        [0, '#fafafa00'],
        [0.33, '#fafafa00'],
        [0.337, '#fafafaff'],
        [1, '#fafafaff'],
      ]),
      { id: 'rough', type: 'const', params: { value: 0.5 } },
      { id: 'metal', type: 'const', params: { value: 0 } },
    ],
    outputs: { baseColor: 'color', roughness: 'rough', metalness: 'metal' },
  },
  metal_perforated_square: {
    doc: 'Painted metal with real square alpha cutouts:65.5mm apertures on85mm centers. Tint with vertex colors; use opaque geometry for cassette folds and supporting frames.',
    seed: 131,
    alphaCoverage: true,
    nodes: [
      bricks('holes', 1, 1, (1 - 65.5 / 85) / 2, 0),
      ramp('color', 'holes', [
        [0, '#fafafaff'],
        [0.5, '#fafafaff'],
        [0.501, '#fafafa00'],
        [1, '#fafafa00'],
      ]),
      { id: 'rough', type: 'const', params: { value: 0.48 } },
      { id: 'metal', type: 'const', params: { value: 0 } },
    ],
    outputs: { baseColor: 'color', roughness: 'rough', metalness: 'metal' },
  },
  terracotta_screen: {
    doc: 'Ventilated terracotta block screen: square recesses within thick ceramic webs.',
    seed: 130,
    ...finishSurface(
      [
        bricks('openings', 6, 6, 0.17, 0),
        twoTone('ceramic', 'openings', '#eee0cc', '#a9a295'),
        ...fibers(16, 16, 0.96),
        multiply('out', 'ceramic', 'fiber'),
      ],
      0.88,
      'openings',
    ),
  },
};
for (const [name, graph] of Object.entries(bridgePatternGraphs))
  MATERIALS[name] = {
    ...graph,
    doc: bridgePatternDescriptions[name],
  };
MATERIALS.metal_rosette_screen = { ...rosettePatternGraph(), doc: rosettePatternDescription };

// ------------------------------------------------------------------ building-only materials
// Graphs the regional building styles draw and no authored model binds; their metadata is in
// building-materials.mjs, apart from the shared library's (see that file for why).

/** Stops repeated `count` times along an input that runs 0..1 (see `profile`). */
function repeatStops(count, stops) {
  const repeated = [];
  for (let repeat = 0; repeat < count; repeat++)
    for (const [t, color] of stops) repeated.push([(repeat + t) / count, color]);
  return repeated;
}

/**
 * A roof of single tiles, `cols` across the slope and `rows` down it: each tile's rounded
 * profile across (`rib`, dark in the channel between two tiles), the shade under the tile lapped
 * over it (`lap`, from the top of a course to its butt), and its own tone, since fired clay
 * never comes out of the kiln one color. Roof UVs run V down the slope.
 */
function tiledRoof(cols, rows, rib, lap, vary, roughness) {
  return finishSurface(
    [
      ...profile('rib', cols, 0, rib),
      bricks('course', rows, 1, 0, 0, 'row'),
      ramp('lap', 'course', lap),
      bricks('each', rows, cols, 0, 0, 'random'),
      levels('tone', 'each', vary, 1),
      multiply('ribbed', 'rib', 'lap'),
      multiply('out', 'ribbed', 'tone'),
    ],
    roughness,
    'rib',
  );
}

/**
 * A window in its frame: the surround, then `rows` by `cols` panes between glazing bars. The
 * shared `glass` helper draws bars and surround at one width, which leaves a many-paned window
 * a hairline frame; here the surround has its own.
 */
const framedGlass = (surround, rows, cols, bar, frame, pane, roughness = 0.07) => ({
  nodes: [
    bricks('surround', 1, 1, surround, 0),
    bricks('bars', rows, cols, bar, 0),
    multiply('frame', 'surround', 'bars'),
    twoTone('panes', 'frame', frame, pane),
    { id: 'sheen', type: 'gradient', params: { kind: 'linear', angleDeg: 55 } },
    levels('sheen-soft', 'sheen', 0.9, 1),
    multiply('out', 'panes', 'sheen-soft'),
    { id: 'rough', type: 'levels', input: 'frame', params: { outMin: 0.62, outMax: roughness } },
  ],
  outputs: { baseColor: 'out', roughness: 'rough' },
});

Object.assign(MATERIALS, {
  masonry_rubble: {
    doc: 'Coursed rubble: squared stones of two lengths in level courses, flush pale mortar, each stone its own tone.',
    seed: 201,
    ...finishSurface(
      [
        // Long stones and short ones in alternate courses, at bonds that never line up: no
        // course reads as brickwork.
        bricks('long', 8, 3, 0.03, 0.37),
        bricks('short', 8, 5, 0.03, 0.61),
        bricks('long-tone', 8, 3, 0.03, 0.37, 'random'),
        bricks('short-tone', 8, 5, 0.03, 0.61, 'random'),
        ...profile('pair', 4, 90, [
          [0, '#000000'],
          [0.5, '#000000'],
          [0.5, '#ffffff'],
          [1, '#ffffff'],
        ]),
        { id: 'pair-not', type: 'invert', input: 'pair' },
        multiply('long-rows', 'long', 'pair'),
        multiply('short-rows', 'short', 'pair-not'),
        blend('bond', 'long-rows', 'short-rows', 'add'),
        multiply('long-tones', 'long-tone', 'pair'),
        multiply('short-tones', 'short-tone', 'pair-not'),
        blend('each', 'long-tones', 'short-tones', 'add'),
        // Mortar a step darker than the stone and no more: joints read as texture, not a grid.
        twoTone('faces', 'bond', '#d3ccbf', '#f4efe5'),
        levels('tone', 'each', 0.86, 1),
        multiply('stones', 'faces', 'tone'),
        ...fibers(14, 14, 0.91),
        multiply('out', 'stones', 'fiber'),
      ],
      0.95,
      'bond',
    ),
  },
  timber_frame: {
    doc: 'Half-timbering: dark posts and rails round pale rendered panels, with a brace across about one panel in four.',
    seed: 202,
    ...finishSurface(
      [
        bricks('panels', 3, 4, 0.07, 0),
        bricks('panel', 3, 4, 0.07, 0, 'random'),
        // (4u + 3v) / 7 is whole along each panel's falling diagonal: a bar there is a brace
        // (`u` and `v` are the fibers' own axes, below).
        levels('u-part', 'u', 0, 4 / 7),
        levels('v-part', 'v', 0, 3 / 7),
        blend('diagonal', 'u-part', 'v-part', 'add'),
        ramp(
          'bar',
          'diagonal',
          repeatStops(7, [
            [0, '#ffffff'],
            [0.085, '#ffffff'],
            [0.1, '#000000'],
            [0.9, '#000000'],
            [0.915, '#ffffff'],
            [1, '#ffffff'],
          ]),
        ),
        {
          id: 'braced',
          type: 'threshold',
          input: 'panel',
          params: { edge: 0.74, smoothness: 0.002 },
        },
        multiply('brace', 'bar', 'braced'),
        { id: 'unbraced', type: 'invert', input: 'brace' },
        multiply('infill', 'panels', 'unbraced'),
        twoTone('faces', 'infill', '#66513f', '#f6f1e7'),
        ...fibers(11, 11, 0.93),
        multiply('out', 'faces', 'fiber'),
      ],
      0.9,
      'infill',
    ),
  },
  tile_barrel: {
    doc: 'Barrel tile (coppi, mission tile): rounded covers over shaded channels, laid in long laps, tile by tile in its own tone.',
    seed: 203,
    ...tiledRoof(
      10,
      6,
      [
        [0, '#a8a49c'],
        [0.13, '#cdc9c1'],
        [0.5, '#ffffff'],
        [0.87, '#d8d4cc'],
        [1, '#a8a49c'],
      ],
      [
        [0, '#b0aca4'],
        [0.09, '#f3f0ea'],
        [0.9, '#ffffff'],
        [1, '#ffffff'],
      ],
      0.84,
      0.86,
    ),
  },
  tile_pantile: {
    doc: 'Pantile: single-lap S-profile tiles, each rising to a roll over its neighbour, in short courses.',
    seed: 204,
    ...tiledRoof(
      10,
      6,
      [
        [0, '#98948d'],
        [0.2, '#ffffff'],
        [0.55, '#e6e2db'],
        [0.82, '#c2beb6'],
        [1, '#98948d'],
      ],
      [
        [0, '#b6b2aa'],
        [0.07, '#f4f1eb'],
        [1, '#ffffff'],
      ],
      0.87,
      0.8,
    ),
  },
  window_sash: {
    doc: 'A sash window: two sashes one over the other, two panes to each.',
    seed: 205,
    ...framedGlass(0.07, 2, 2, 0.035, '#eeece6', '#4a6175'),
  },
  window_casement: {
    doc: 'A tall casement: two leaves of three panes, as on a French or Mediterranean front.',
    seed: 206,
    ...framedGlass(0.065, 3, 2, 0.04, '#e6e1d6', '#4b6276'),
  },
  window_louvre: {
    doc: 'A louvre window: a bank of glass blades in a frame, as fitted across the tropics.',
    seed: 207,
    ...framedGlass(0.07, 9, 1, 0.1, '#d6d3cb', '#55697a'),
  },
});

function materialDocument(entry) {
  // A physical response travels with the shared material instead of depending on a wall/roof slot.
  const roughness = entry.outputs.roughness === undefined;
  return {
    format: 'molen/matgraph@1',
    size: entry.size ?? [256, 256],
    seed: entry.seed,
    ...(entry.alphaTest === undefined ? {} : { alphaTest: entry.alphaTest }),
    ...(entry.alphaCoverage ? { alphaCoverage: true } : {}),
    nodes: roughness
      ? [...entry.nodes, { id: 'rough', type: 'const', params: { value: 0.88 } }]
      : entry.nodes,
    outputs: roughness ? { ...entry.outputs, roughness: 'rough' } : entry.outputs,
  };
}

// ------------------------------------------------------------------ prop models

const SLOT = 'wall';
const REF = 'palette:#ffffff';

function box(out, [x0, y0, z0], [x1, y1, z1], color) {
  const faces = [
    {
      n: [0, 0, -1],
      p: [
        [x0, y0, z0],
        [x1, y0, z0],
        [x1, y1, z0],
        [x0, y1, z0],
      ],
    },
    {
      n: [0, 0, 1],
      p: [
        [x0, y0, z1],
        [x1, y0, z1],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
    },
    {
      n: [-1, 0, 0],
      p: [
        [x0, y0, z0],
        [x0, y0, z1],
        [x0, y1, z1],
        [x0, y1, z0],
      ],
    },
    {
      n: [1, 0, 0],
      p: [
        [x1, y0, z0],
        [x1, y0, z1],
        [x1, y1, z1],
        [x1, y1, z0],
      ],
    },
    {
      n: [0, 1, 0],
      p: [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
    },
    {
      n: [0, -1, 0],
      p: [
        [x0, y0, z0],
        [x1, y0, z0],
        [x1, y0, z1],
        [x0, y0, z1],
      ],
    },
  ];
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  for (const face of faces) out.addQuad(SLOT, REF, face.p, face.n, uv, color);
}

function cylinder(out, cx, cz, radius, y0, y1, segments, color) {
  const ring = [];
  for (let index = 0; index < segments; index++) {
    const angle = (index / segments) * Math.PI * 2;
    ring.push([cx + Math.cos(angle) * radius, cz + Math.sin(angle) * radius]);
  }
  for (let index = 0; index < segments; index++) {
    const a = ring[index];
    const b = ring[(index + 1) % segments];
    const mid = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cz];
    const length = Math.hypot(mid[0], mid[1]) || 1;
    out.addQuad(
      SLOT,
      REF,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [mid[0] / length, 0, mid[1] / length],
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      color,
    );
  }
  out.addConvexPolygon(
    SLOT,
    REF,
    ring.map(([x, z]) => [x, y1, z]),
    [0, 1, 0],
    (p) => [p[0], p[2]],
    color,
  );
  out.addConvexPolygon(
    SLOT,
    REF,
    ring.map(([x, z]) => [x, y0, z]),
    [0, -1, 0],
    (p) => [p[0], p[2]],
    color,
  );
}

async function loadProps() {
  const props = [];
  for (const entry of await readdir(propSourceDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const model = JSON.parse(
      await readFile(resolve(propSourceDir, entry.name, 'models/model.json'), 'utf8'),
    );
    props.push(model);
  }
  return props.sort((a, b) => a.id.localeCompare(b.id));
}

function buildProp(out, model) {
  for (const part of model.parts) {
    if (part.shape === 'box') box(out, part.min, part.max, part.color);
    else if (part.shape === 'cylinder') {
      cylinder(
        out,
        part.center[0],
        part.center[1],
        part.radius,
        part.y[0],
        part.y[1],
        part.segments,
        part.color,
      );
    } else throw new Error(`${model.id}: unknown prop shape ${part.shape}`);
  }
}

const PROPS = await loadProps();

function round(value) {
  return Math.round(value * 10_000) / 10_000;
}

function sidecar(id, buffers, glb) {
  const min = [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY];
  const max = [Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY];
  const positions = buffers.positions;
  for (let index = 0; index < positions.length; index += 3) {
    for (let axis = 0; axis < 3; axis++) {
      min[axis] = Math.min(min[axis], positions[index + axis]);
      max[axis] = Math.max(max[axis], positions[index + axis]);
    }
  }
  const lo = min.map(round);
  const hi = max.map(round);
  const center = lo.map((value, axis) => round((value + hi[axis]) / 2));
  let radius = 0;
  for (let index = 0; index < positions.length; index += 3) {
    radius = Math.max(
      radius,
      Math.hypot(
        positions[index] - center[0],
        positions[index + 1] - center[1],
        positions[index + 2] - center[2],
      ),
    );
  }
  const corners = [
    [lo[0], lo[1], lo[2]],
    [hi[0], lo[1], lo[2]],
    [hi[0], lo[1], hi[2]],
    [lo[0], lo[1], hi[2]],
    [lo[0], hi[1], lo[2]],
    [hi[0], hi[1], lo[2]],
    [hi[0], hi[1], hi[2]],
    [lo[0], hi[1], hi[2]],
  ].flat();
  return {
    format: 'molen/asset@1',
    id,
    kind: 'model',
    files: { main: 'model.glb', variants: {} },
    hash: `sha256:${createHash('sha256').update(glb).digest('hex')}`,
    bounds: { aabb: { min: lo, max: hi }, sphere: { center, radius: round(radius) } },
    stats: {
      triangles: buffers.triangleCount,
      vertices: buffers.vertexCount,
      meshes: 1,
      primitives: buffers.groups.length,
      materials: buffers.groups.length,
      textures: 0,
      animations: 0,
      sizeBytes: glb.byteLength,
    },
    nodes: [{ name: id, triangles: buffers.triangleCount }],
    nodesTruncated: false,
    animations: [],
    materials: buffers.groups.map((group) => ({
      name: `${group.slot}`,
      slots: ['baseColor'],
      doubleSided: false,
      alphaMode: 'OPAQUE',
    })),
    collision: { hulls: [{ node: id, points: corners }] },
    extensionsUsed: [],
  };
}

// ------------------------------------------------------------------ emit

// GLBs are build outputs (pnpm assets:build / assets:fetch) whose bytes follow float formatting,
// so --check skips them and compares sidecars without the fields derived from their bytes.
const withoutGlbBytes = (text) =>
  text
    .replaceAll('\r\n', '\n')
    .replace(/"hash": ?"sha256:[0-9a-f]{64}"/g, '"hash": ""')
    .replace(/"sizeBytes": ?\d+/g, '"sizeBytes": 0');

let stale = 0;
async function emit(relativePath, bytes) {
  const destination = resolve(packDir, relativePath);
  if (check) {
    if (relativePath.endsWith('.glb')) return;
    let current;
    try {
      current = await readFile(destination);
    } catch {
      throw new Error(
        `content/worldgen/${relativePath} is missing; run node scripts/generate-pack.mjs`,
      );
    }
    const same =
      current.equals(bytes) ||
      (relativePath.endsWith('.json') &&
        withoutGlbBytes(current.toString('utf8')) === withoutGlbBytes(bytes.toString('utf8')));
    if (!same) {
      stale++;
      console.error(`stale: content/worldgen/${relativePath}`);
    }
    return;
  }
  try {
    if ((await readFile(destination)).equals(bytes)) return;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
}

for (const [name, entry] of Object.entries(MATERIALS)) {
  await emit(
    `materials/${name}.matgraph.json`,
    Buffer.from(`${formatJson(materialDocument(entry))}\n`),
  );
}
const materialCatalog = architecturalMaterialCatalog(
  Object.fromEntries(
    Object.entries(MATERIALS).map(([key, entry]) => [key, materialDocument(entry)]),
  ),
  Object.fromEntries(Object.entries(MATERIALS).map(([key, entry]) => [key, entry.doc])),
);
await emit('source/material-library/catalog.json', Buffer.from(`${formatJson(materialCatalog)}\n`));
for (const model of PROPS) {
  const id = model.id;
  const name = id.replace('molen.worldgen.prop.', '');
  const out = new MeshBufferBuilder();
  buildProp(out, model);
  const buffers = out.finalize();
  const glb = Buffer.from(encodeGlb(buffers, [{ name: 'prop', roughness: 0.85, metallic: 0 }]));
  await emit(`assets/prop/${name}/model.glb`, glb);
  await emit(
    `assets/prop/${name}/asset.json`,
    Buffer.from(`${formatJson(sidecar(id, buffers, glb))}\n`),
  );
}
if (stale > 0) {
  console.error(`${stale} generated pack file(s) are stale; run node scripts/generate-pack.mjs`);
  process.exit(1);
}
console.log(
  `${check ? 'Verified' : 'Generated'} ${Object.keys(MATERIALS).length} materials and ${PROPS.length} prop models.`,
);
