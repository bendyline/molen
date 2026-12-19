import { createRequire } from 'node:module';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const req = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = req('earcut').default;
export const surfaces = {
  weathered: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  damp: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.86 },
  soil: { slot: 'trim', graph: 'gravel', roughness: 0.96 },
  leaf: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Tropical rim grass and ferns',
    roughness: 0.98,
  },
  water: { slot: 'door', localRef: 'palette:#ffffff', name: 'Mineral-grey lake', roughness: 0.48 },
  foam: {
    slot: 'trim',
    localRef: 'palette:#eeeeef',
    name: 'Foaming vent and ripples',
    roughness: 0.78,
  },
  steam: {
    slot: 'window',
    localRef: 'palette:#ecf2f0',
    name: 'Translucent geothermal steam',
    roughness: 1,
    alphaMode: 'BLEND',
    baseColorFactor: [0.93, 0.97, 0.95, 0.072],
  },
};
const [cold, cloud, blue, gray, tan, brown, sulfur, olive, grass, moss, pale] = [
  '829b9e',
  '9caeae',
  '759396',
  '6a695d',
  '9d8864',
  '65574b',
  'b9a166',
  '5d7843',
  '82944a',
  '637f49',
  'd5e1d9',
].map(rgb);
const clamp = (t) => Math.max(0, Math.min(1, t));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const atHeight = ([x, z], y) => [x, y, z];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const area = ([x, , z], [a, , b], [c, , d]) => (b - z) * (c - x) - (a - x) * (d - z);
const phase = (x, z) => Math.sin(0.52 * x + 0.31 * z) * 0.57 + Math.cos(0.75 * z - 0.27 * x) * 0.43;
const { shore, outline } = site;
function grade(x, z) {
  const { origin, extent, resolution, values } = site.terrain;
  const d = (resolution - 1) / extent;
  const a = (x - origin[0]) * d,
    b = (z - origin[1]) * d;
  const i = Math.floor(a),
    j = Math.floor(b),
    s = a - i,
    t = b - j;
  const at = (i, j) => values[i + resolution * j];
  return (
    ((1 - s) * at(i, j) + s * at(i + 1, j)) * (1 - t) +
    ((1 - s) * at(i, j + 1) + s * at(i + 1, j + 1)) * t
  );
}
function up(out, slot, a, b, c, tint) {
  const sign = area(a, b, c);
  if (Math.abs(sign) > 1e-7) tri(out, slot, a, ...(sign > 0 ? [b, c] : [c, b]), tint);
}
function skinQuad(out, slot, a, b, c, d, tint) {
  up(out, slot, a, b, c, tint);
  up(out, slot, a, c, d, tint);
}
const vent = [9, -2.6];
function lake(out, stage) {
  const f = earcut(shore.flat());
  const density = [1, 3, 5, 7][stage];
  for (let k = 0; k < f.length; k += 3) {
    const [a, b, c] = f.slice(k, k + 3).map((j) => shore[j]);
    const point = (i, j) => atHeight(mix(a, mix(b, c, j / (i || 1)), i / density), 0);
    for (let i = 1; i <= density; i++)
      for (let j = 0; j < i; j++) {
        const p = point(i - 1, j),
          q = point(i, j),
          r = point(i, j + 1);
        const dx = (p[0] + q[0] + r[0]) / 3,
          dz = (p[2] + q[2] + r[2]) / 3;
        const reach = Math.hypot(dx - vent[0], dz - vent[1]);
        const wave =
          0.44 + 0.14 * Math.sin(dx * 0.49 + dz * 0.38) + 0.17 * Math.cos(dz * 0.28 - dx * 0.22);
        const tint = mix(mix(blue, cold, wave), cloud, clamp(1 - reach / 8) * 0.31 + 0.12);
        up(out, 'water', p, q, r, tint);
        if (j < i - 1) up(out, 'water', p, r, point(i - 1, j + 1), tint);
      }
  }
}

const profiles = [
  [
    [0, 0],
    [0.18, 0.06],
    [0.68, 0.93],
    [1, 1],
  ],
  [
    [0, 0],
    [0.1, 0.04],
    [0.23, 0.13],
    [0.47, 0.72],
    [0.73, 0.98],
    [0.84, 1],
    [1, 1],
  ],
  [
    [0, 0],
    [0.09, 0.02],
    [0.18, 0.08],
    [0.25, 0.15],
    [0.38, 0.43],
    [0.49, 0.71],
    [0.53, 0.72],
    [0.64, 0.93],
    [0.73, 1],
    [0.85, 1],
    [1, 1],
  ],
  [
    [0, 0],
    [0.055, 0.013],
    [0.13, 0.045],
    [0.19, 0.087],
    [0.23, 0.13],
    [0.31, 0.24],
    [0.4, 0.5],
    [0.47, 0.64],
    [0.51, 0.69],
    [0.57, 0.75],
    [0.63, 0.93],
    [0.68, 0.95],
    [0.73, 1],
    [0.84, 1],
    [0.92, 1],
    [1, 1],
  ],
];
function wallVertex(inner, outer, radial, vertical, stage) {
  const [x, z] = mix(inner, outer, radial);
  const rim = grade(...outer);
  const lip = Math.max(1.55, rim * 0.82 + grade(...inner) * 0.18) + 1.43 * phase(...inner) + 0.65;
  const grit = stage < 2 ? 0 : 0.21 * Math.sin(2.25 * x + z * 0.57) * Math.sin(1.68 * z - x);
  const inland = clamp((radial - 0.73) / 0.27);
  const steep = vertical * lip + Math.sin(Math.PI * radial) * grit - 0.065;
  return [x, steep + (rim - steep) * inland, z];
}
function wallColor(x, z, y, f) {
  const ribs = clamp(
    0.49 + 0.24 * Math.cos(0.59 * x + 0.29 * z) + 0.28 * Math.sin(z * 0.39 - 0.61 * x),
  );
  const reds = 0.49 + 0.39 * Math.cos(0.27 * x - 0.44 * z);
  if (f < 0.22) return ['soil', mix(brown, tan, ribs * 0.61)];
  if (f > 0.64 && ribs > 0.33 && y > 3.8 && Math.sin(0.19 * z + 0.28 * x) > 0.03)
    return ['leaf', mix(olive, grass, ribs)];
  if (f > 0.36 && reds > 0.66) return ['weathered', mix(tan, sulfur, ribs * 0.66)];
  if (f < 0.44 || ribs < 0.3) return ['damp', mix(brown, gray, ribs * 0.78)];
  return ['weathered', mix(gray, tan, ribs * 0.7)];
}
function crater(out, stage) {
  const skin = [];
  const levels = profiles[stage];
  for (let j = 0; j < shore.length; j++) {
    const m = (j + 1) % shore.length;
    const count = Math.max(1, Math.ceil(dist(shore[j], shore[m]) / [11, 7, 3.3, 2.05][stage]));
    for (let i = 0; i < count; i++) {
      const p = mix(shore[j], shore[m], i / count),
        q = mix(shore[j], shore[m], (i + 1) / count);
      const r = mix(outline[j], outline[m], i / count),
        s = mix(outline[j], outline[m], (i + 1) / count);
      for (let k = 1; k < levels.length; k++) {
        const a = wallVertex(p, r, ...levels[k - 1], stage),
          b = wallVertex(q, s, ...levels[k - 1], stage);
        const c = wallVertex(q, s, ...levels[k], stage),
          d = wallVertex(p, r, ...levels[k], stage);
        const [x, y, z] = mix(a, c, 0.5);
        const [slot, tint] = wallColor(x, z, y, (levels[k - 1][0] + levels[k][0]) * 0.5);
        skinQuad(out, slot, a, b, c, d, tint);
        if (stage >= 2 && levels[k][0] > 0.59) skin.push([a, b, c], [a, c, d]);
      }
    }
  }
  return skin;
}

function ripple(out, where, radius, start, end, width, steps, seed) {
  const at = (i, side) => {
    const t = start + ((end - start) * i) / steps;
    const r =
      radius * (1 + 0.075 * Math.sin(t * 3 + seed) + 0.035 * Math.cos(t * 6)) + width * side;
    return [
      where[0] + r * Math.cos(t),
      0.021 + 0.009 * Math.sin(seed + t),
      where[1] + r * 0.76 * Math.sin(t),
    ];
  };
  for (let i = 1; i <= steps; i++) {
    const a = at(i - 1, 0),
      b = at(i, 0),
      c = at(i, 1),
      d = at(i - 1, 1);
    const tint = mix(
      cloud,
      pale,
      0.29 + 0.27 * Math.sin(i * 0.91 + seed) * Math.sin(i * 0.91 + seed),
    );
    skinQuad(out, 'foam', a, b, c, d, tint);
  }
}
function foam(out, stage) {
  if (stage < 1) return;
  const rings = [0, 5, 10, 16][stage];
  for (let j = 0; j < rings; j++) {
    const reach = 0.55 + 0.54 * j;
    const angle = (j * 2.399) % (Math.PI * 2);
    const width = 0.058 + j * 0.006;
    const center = [vent[0] + 1.06 * Math.cos(j * 0.81), vent[1] + 0.95 * Math.sin(j * 0.81)];
    ripple(
      out,
      center,
      reach,
      angle,
      angle + 1.14 + (j / rings) * 0.59,
      width,
      stage === 3 ? 12 : 7,
      j,
    );
  }
}
function waterfall(out, stage) {
  const mouth = site.spillway;
  const next = site.riverJunctions[1];
  const length = dist(mouth, next);
  const direction = next.map((x, i) => (x - mouth[i]) / length);
  const side = [-direction[1], direction[0]];
  const stageHeight = grade(...mouth) + 0.35;
  const center = (t, s) => [
    mouth[0] + (0.03 + 1.74 * t) * direction[0] + s * side[0],
    stageHeight * (1 - t) + 0.027 * (1 - Math.cos(Math.PI * t)),
    mouth[1] + (0.03 + 1.74 * t) * direction[1] + s * side[1],
  ];
  const rows = [2, 4, 7, 10][stage];
  for (let i = 1; i <= rows; i++) {
    const t = (i - 1) / rows,
      u = i / rows;
    const left = 0.24 + 0.1 * t,
      right = 0.24 + 0.1 * u;
    const tint = mix(cloud, pale, 0.32 + 0.32 * Math.sin(i * 1.1) * Math.sin(i * 1.1));
    skinQuad(
      out,
      'foam',
      center(t, -left),
      center(t, left),
      center(u, right),
      center(u, -right),
      tint,
    );
  }
  if (stage > 0) {
    const p = center(1, 0);
    ripple(
      out,
      [p[0] + 0.28 * direction[0], p[2] + 0.28 * direction[1]],
      0.84,
      0.4,
      3.9,
      0.11,
      12,
      2.7,
    );
  }
}
function steam(out, stage) {
  if (stage < 1) return;
  const count = [0, 5, 9, 14][stage];
  for (let j = 0; j < count; j++) {
    const f = j / count;
    const x = vent[0] - f * 10 + 2.2 * Math.sin(j * 2.94),
      z = vent[1] + f * 14 + 1.4 * Math.cos(j * 2.41);
    const y = 0.58 + f * 8.1;
    const scale = 2.8 + f * 4.65,
      sides = stage === 3 ? 12 : 9;
    const polygon = Array.from({ length: sides }, (_, i) => {
      const a = (i / sides) * Math.PI * 2;
      const r = scale * (1 + 0.16 * Math.sin(a * 3 + j) + 0.11 * Math.cos(a * 5 + j * 0.49));
      const along = r * Math.cos(a),
        across = r * Math.sin(a);
      return [
        x + 1.45 * along - 0.37 * across,
        y + 0.16 * along + 0.11 * across,
        z + 0.63 * along + 0.85 * across,
      ];
    });
    for (let i = 0; i < sides; i++)
      up(out, 'steam', [x, y + 0.36, z], polygon[i], polygon[(i + 1) % sides], pale);
  }
}
function rimPlants(out, stage, skin) {
  if (stage < 2) return;
  for (let i = 0; i < (stage === 3 ? 49 : 23); i++) {
    const k = Math.floor(((i * 0.61803398875) % 1) * shore.length);
    const l = (k + 1) % shore.length;
    const t = (0.17 + ((i * 0.754877666) % 1)) * 0.75;
    const s = 0.66 + ((0.19 * i) % 1) * 0.28;
    const [x, z] = mix(mix(shore[k], shore[l], t), mix(outline[k], outline[l], t), s);
    if (
      dist([x, z], site.viewpoint) < 3.7 ||
      site.riverJunctions.some((p) => dist([x, z], p) < 3.6)
    )
      continue;
    const p = [x, 0, z];
    let y;
    for (const [a, b, c] of skin) {
      const n = area(a, b, c);
      if (Math.abs(n) < 1e-7) continue;
      const u = area(p, b, c) / n,
        v = area(a, p, c) / n,
        w = 1 - u - v;
      if (Math.min(u, v, w) < -1e-6) continue;
      y = u * a[1] + v * b[1] + w * c[1];
      break;
    }
    if (y === undefined || y < 3.7) continue;
    for (let j = 0; j < (stage === 3 ? 5 : 4); j++) {
      const a = (i * 0.73 + j * 1.51) * 2.1,
        s = Math.sin(a),
        c = Math.cos(a);
      const height =
        0.27 + 0.33 * (0.27 + 0.73 * Math.sin(i * 0.73 + j * 0.32) * Math.sin(i * 0.73 + j * 0.32));
      const [p, q, r, w] = [
        [x, y - 0.08, z],
        [x + c * 0.26, y + height, z + s * 0.26],
        [x + c * 0.51, y + height * 0.55, z + s * 0.51],
        [x + c * 0.34 - s * 0.093, y + height * 0.73, z + s * 0.34 + c * 0.093],
      ];
      const tint = mix(moss, grass, 0.48 + 0.31 * Math.sin(j * 1.71 + i));
      up(out, 'leaf', p, q, w, tint);
      up(out, 'leaf', w, q, r, tint);
    }
  }
}
function build(out, stage) {
  const skin = crater(out, stage);
  lake(out, stage);
  foam(out, stage);
  waterfall(out, stage);
  steam(out, stage);
  rimPlants(out, stage, skin);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['damp', 'leaf', 'soil', 'water', 'weathered'], grade: -2, open: ['steam'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['damp', 'leaf', 'soil', 'water', 'weathered'], grade: -2, open: ['steam'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['damp', 'leaf', 'soil', 'water', 'weathered'], grade: -2, open: ['steam'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['damp', 'leaf', 'soil', 'water', 'weathered'], grade: -2, open: ['steam'] });
export const buildMaster = buildCloseup;
