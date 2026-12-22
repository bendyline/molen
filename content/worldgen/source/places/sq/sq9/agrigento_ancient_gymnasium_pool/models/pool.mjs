import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: surface('wall', 'stone_limestone_raw', 0.94),
  worn: surface('foundation', 'stone_limestone_weathered', 0.97),
  floor: surface('foundation', 'stone_sandstone_raw', 0.96),
};
const tint = palette({
  pale: 'c7b99e',
  cream: 'cec4ae',
  damp: 'afa48d',
  seam: 'aea28a',
  bedding: 'a99b81',
  grit: 'b7ac96',
  paving: 'b6b0a2',
  edge: 'c0b8a6',
  sediment: 'a99f8c',
});
const [c, s] = site.axis;
const world = (x, y, z) => [c * x + s * z, y, -s * x + c * z];
const stock = floorSampler(site.terrainGrid);
const floorY = -0.54;
const blend = (a, b, t) => a.map((n, i) => mix(n, b[i], t));

function grain(seed, key) {
  let bits = Math.imul(seed + 139, 0x9e3779b1) ^ Math.imul(key + 47, 0x85ebca77);
  bits = Math.imul(bits ^ (bits >>> 16), 0xc2b2ae3d);
  return ((bits ^ (bits >>> 13)) >>> 0) / 0x100000000;
}

function stone(out, slot, base, low, high, color, id, wear = 0) {
  const bottom = base.map(([x, z]) => world(x, typeof low === 'function' ? low(x, z) : low, z));
  const centre = base.reduce(
    ([x, z], [u, v]) => [x + u / base.length, z + v / base.length],
    [0, 0],
  );
  const rim = base.map(([x, z], i) => {
    const upper = typeof high === 'function' ? high(x, z) : high;
    return world(
      mix(x, centre[0], wear * 0.25),
      upper + (grain(id, i) - 0.43) * wear,
      mix(z, centre[1], wear * 0.25),
    );
  });
  loft(out, slot, [bottom, rim], color);
}

function disc(out, level) {
  const outline = site.excavation;
  const edge =
    level === 0
      ? outline
      : outline.flatMap((point, i) => [
          point,
          blend(point, outline[(i + 1) % outline.length], 0.46),
        ]);
  const upper = edge.map(([x, z]) =>
    world(x * 1.036, stock([x * 1.036, z * 1.036]) - 0.008, z * 1.036),
  );
  const lip = edge.map(([x, z]) =>
    world(x * 0.993, stock([x * 0.993, z * 0.993]) - 0.027, z * 0.993),
  );
  const bottom = edge.map(([x, z], i) =>
    world(x * (0.83 + grain(11, i) * 0.073), floorY - 0.012, z * (0.81 + grain(41, i) * 0.083)),
  );
  for (let i = 0; i < edge.length; i++) {
    const j = (i + 1) % edge.length;
    const soil = blend(tint.grit, tint.bedding, grain(7, i) * 0.55);
    const shelf = [upper[i], upper[j], lip[j], lip[i]],
      bank = [lip[i], lip[j], bottom[j], bottom[i]];
    quad(out, 'floor', shelf, normalFor(shelf[0], shelf[1], shelf[2]), soil);
    quad(out, 'floor', bank, normalFor(bank[0], bank[1], bank[2]), soil);
  }
  const bed = outline.map(([x, z]) => [x * 0.946, z * 0.926]);
  stone(
    out,
    'floor',
    bed,
    floorY - 0.17,
    (x, z) => floorY + 0.011 * x + 0.006 * z,
    tint.paving,
    15,
  );
}

const outline = (x, z, w, d, chip = 0) =>
  chip === 0
    ? [
        [x - w / 2, z - d / 2],
        [x - w / 2, z + d / 2],
        [x + w / 2, z + d / 2],
        [x + w / 2, z - d / 2],
      ]
    : [
        [x - w / 2 + chip, z - d / 2],
        [x - w / 2, z - d / 2 + chip],
        [x - w / 2, z + d / 2 - chip],
        [x - w / 2 + chip, z + d / 2],
        [x + w / 2 - chip, z + d / 2],
        [x + w / 2, z + d / 2 - chip],
        [x + w / 2, z - d / 2 + chip],
        [x + w / 2 - chip, z - d / 2],
      ];

function northWall(out, level) {
  const left = -3.84,
    right = 3.26;
  const bands = level === 0 ? 2 : level === 1 ? 6 : level === 2 ? 8 : 11;
  const width = (right - left) / bands;
  stone(
    out,
    'worn',
    outline((right + left) / 2, -2.21, right - left + 0.3, 0.65),
    floorY - 0.15,
    floorY + 0.15,
    tint.seam,
    23,
    0.018,
  );
  for (let i = 0; i < bands; i++) {
    const x = left + (i + 0.5) * width;
    const firstDepth = 0.4 + grain(i, 4) * 0.14;
    const upperHeight = floorY + 0.37 + grain(i, 6) * 0.1;
    const color = blend(tint.pale, i % 3 === 0 ? tint.cream : tint.damp, grain(i, 19) * 0.68);
    const chip = level < 2 ? 0 : Math.min(0.085, width * 0.19);
    stone(
      out,
      'ashlar',
      outline(x, -2.28, width - 0.018, firstDepth, chip),
      floorY + 0.1,
      upperHeight,
      color,
      i + 52,
      0.047,
    );
    if (grain(i, 8) < 0.18 || i === bands - 1) continue;
    const cap = blend(tint.cream, tint.pale, grain(i, 13) * 0.72);
    stone(
      out,
      'ashlar',
      outline(x - 0.03, -2.51, width - 0.031, firstDepth * 0.74, chip),
      upperHeight - 0.018,
      Math.max(upperHeight + 0.08, stock([x, -2.53]) + 0.065 + grain(i, 16) * 0.066),
      cap,
      i + 111,
      0.039,
    );
  }
}

function fragments(out, level) {
  const remnants = [
    [3.26, -2.15, 0.54, 0.84, 0.33],
    [3.43, -1.27, 0.61, 0.86, 0.25],
    [3.22, -0.19, 0.62, 0.57, 0.19],
    [3.45, 0.63, 0.59, 0.53, 0.23],
    [-3.74, -2.02, 0.51, 0.51, 0.24],
    [-3.83, -1.47, 0.41, 0.46, 0.18],
    [-3.72, -0.89, 0.39, 0.54, 0.13],
    [-3.68, -0.37, 0.45, 0.45, 0.095],
    [-3.42, 1.88, 0.61, 0.39, 0.17],
    [-1.92, 1.98, 0.71, 0.32, 0.14],
    [1.94, 1.82, 0.5, 0.39, 0.12],
    [3.04, 1.49, 0.48, 0.44, 0.18],
  ];
  for (const [i, [x, z, w, d, h]] of remnants.entries()) {
    if (level < 2 && i % 2 !== 0) continue;
    const color = blend(tint.damp, tint.edge, grain(i, 19) * 0.67);
    stone(
      out,
      'worn',
      outline(x, z, w, d, level >= 2 ? 0.058 : 0),
      floorY - 0.035,
      floorY + h,
      color,
      173 + i,
      0.042,
    );
  }
}

function staircaseBases(out, level) {
  const blocks = [
    [-3.47, 0.97, 1.16, 0.42, 0.17],
    [-3.5, 1.39, 1.27, 0.49, 0.27],
  ];
  for (const [i, [x, z, w, d, h]] of blocks.entries()) {
    stone(
      out,
      'worn',
      outline(x, z, w, d, level >= 2 ? 0.079 : 0),
      floorY - 0.046,
      floorY + h,
      blend(tint.paving, tint.seam, 0.24 + i * 0.47),
      41 + i,
      0.044,
    );
  }
}

function deposits(out, level) {
  if (level < 2) return;
  const n = level === 2 ? 10 : 17;
  for (let i = 0; i < n; i++) {
    const x = 2.24 + 1.03 * grain(i, 5),
      z = 0.19 + 1.65 * grain(i, 6),
      w = 0.2 + grain(i, 7) * 0.28,
      d = 0.11 + grain(i, 8) * 0.27;
    const base = floorY + 0.011 * x + 0.006 * z;
    const color = blend(tint.sediment, tint.grit, grain(i, 9) * 0.57);
    stone(
      out,
      'floor',
      outline(x, z, w, d, 0.038),
      base - 0.014,
      base + 0.018 + grain(i, 11) * 0.042,
      color,
      211 + i,
      0.021,
    );
  }
}

function build(out, level) {
  disc(out, level);
  northWall(out, level);
  fragments(out, level);
  staircaseBases(out, level);
  deposits(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['floor'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['floor'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['floor'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['floor'] });
export const buildMaster = buildCloseup;
