import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  turf: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.94 },
};

const { siteSurface: field, stones } = site;
const heath = rgb('697748');
const path = rgb('8c985e');
const dry = rgb('807950');
const rim = rgb('7e885c');
const damp = rgb('656743');
const grass = rgb('838e62');
const stonePalette = ['a09b85', 'a59b86', 'a89a85', 'aca287', '9e9a83', 'a49b8d'].map(rgb);
const rad = (d) => (d * Math.PI) / 180;
const limit = (v, a, b) => Math.max(a, Math.min(b, v));
const blend = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
const shade = (a, t) => a.map((v) => limit(v * t, 0, 1));

function terrain(x, z) {
  const [nx, nz] = field.count;
  const u = limit((x - field.origin[0]) / field.step, 0, nx - 1);
  const v = limit((z - field.origin[1]) / field.step, 0, nz - 1);
  const col = Math.min(nx - 2, Math.floor(u)),
    row = Math.min(nz - 2, Math.floor(v));
  const a = u - col,
    b = v - row,
    i = row * nx + col;
  return (
    (field.y[i] * (1 - a) + field.y[i + 1] * a) * (1 - b) +
    (field.y[i + nx] * (1 - a) + field.y[i + nx + 1] * a) * b
  );
}

function angularDistance(a, b) {
  return Math.abs(((a - b + 540) % 360) - 180);
}

function ditchWeight(degrees) {
  const distance = Math.min(angularDistance(degrees, 128), angularDistance(degrees, 313));
  const t = limit((distance - 2.4) / 4.7, 0, 1);
  return t * t * (3 - 2 * t);
}

function arcPoint(radius, angle, depth) {
  const a = rad(angle);
  const variation =
    (Math.cos(a * 2 - 0.55) * 0.65 + Math.sin(a * 5 + 0.31) * 0.42) * Math.min(1, radius / 47);
  const inc = limit((73 - radius) / 5, 0, 1) * variation;
  const x = (radius + inc) * Math.sin(a),
    z = -(radius + inc) * Math.cos(a);
  return [x, terrain(x, z) + depth * ditchWeight(angle), z];
}

function earthworks(out, detail) {
  const coarse = [
    [48, 0.06, heath],
    [54.4, 0.03, path],
    [58, -0.53, rim],
    [62, -1.14, damp],
    [66.4, -0.4, dry],
    [73, 0, grass],
  ];
  const contours = [
    [23, 0.07, heath],
    [44, 0.05, heath],
    [49, 0.03, heath],
    [54.1, 0.025, path],
    [55.65, 0.01, rim],
    [57.4, -0.31, rim],
    [59.45, -1.05, damp],
    [60.9, -1.48, damp],
    [63.1, -1.13, dry],
    [65.0, -0.51, dry],
    [67.4, 0.04, grass],
    [69.9, 0.13, grass],
    [73, 0, grass],
  ];
  const rings = detail === 0 ? coarse : contours;
  const count = [36, 56, 88, 144][detail];
  const ringsByAngle = rings.map(([r, y]) =>
    Array.from({ length: count }, (_, i) => arcPoint(r, (i * 360) / count, y)),
  );
  const center = [0, terrain(0, 0) + 0.11, 0];
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    const a = ((i + 0.5) * 360) / count;
    const ditch = ditchWeight(a);
    const grain = (r) =>
      1 + 0.026 * Math.sin(a * 0.17 + r * 0.34) + 0.025 * Math.sin(a * 0.035 - r * 0.66);
    tri(out, 'turf', center, ringsByAngle[0][j], ringsByAngle[0][i], heath);
    for (let r = 1; r < rings.length; r++) {
      const hi = ringsByAngle[r - 1],
        lo = ringsByAngle[r];
      const [, depth, color] = rings[r];
      const selected = depth < 0 ? blend(path, color, ditch) : color;
      const tone = shade(selected, grain(r));
      tri(out, 'turf', hi[i], hi[j], lo[j], tone);
      tri(out, 'turf', hi[i], lo[j], lo[i], tone);
    }
  }
}

// Sliced slab envelopes yield different pitches, shoulders, breaks, and side cleavages, even in the skyline tier.
function stone(out, row, index, detail) {
  const [x, z] = row.position;
  const rock = stonePalette[index % stonePalette.length];
  const a = rad(row.bearing);
  const base = terrain(x, z) - 0.11;
  const transform = (u, y, v) => [
    x + u * Math.cos(a) - v * Math.sin(a),
    y,
    z + u * Math.sin(a) + v * Math.cos(a),
  ];
  const footprints =
    detail === 0
      ? [
          [-0.5, -0.5],
          [0.5, -0.5],
          [0.5, 0.5],
          [-0.5, 0.5],
        ]
      : [
          [-0.5, -0.23],
          [-0.42, -0.49],
          [0.28, -0.5],
          [0.5, -0.27],
          [0.48, 0.25],
          [0.31, 0.5],
          [-0.35, 0.48],
          [-0.48, 0.28],
        ];
  const isFallen = row.label[0] === 'F';
  const split = detail >= 2 ? [0, 0.33, 0.67, 0.89, 1] : detail === 1 ? [0, 0.65, 1] : [0, 1];
  const rings = split.map((height, c) =>
    footprints.map(([u, v], i) => {
      const lean = row.lean * height;
      const moving =
        detail >= 2 ? Math.sin(index * 1.61 + c * 1.76 + i * 1.12) * 0.041 * height : 0;
      const taper = 1 - height * (row.crest < 0.46 ? 0.15 : 0.25);
      const apex = 0.98 - 0.42 * Math.abs(u * 1.36 - (row.crest - 0.5) * 1.75);
      const fracture = 0.05 * Math.sin(index * 1.06 + i * 1.6) * height;
      const y = base + (row.h + 0.11) * height * (limit(apex, 0.52, 1) + fracture);
      const shoulder = isFallen ? u * (1 - 0.14 * height) : u * taper + lean;
      const loc = transform(
        (shoulder + moving) * row.width,
        y,
        v * row.thickness * (1 - 0.16 * height) + moving * 0.18,
      );
      if (isFallen) loc[1] += terrain(loc[0], loc[2]) - terrain(x, z);
      return loc;
    }),
  );
  for (let r = 1; r < rings.length; r++) {
    const low = rings[r - 1],
      high = rings[r];
    for (let i = 0; i < low.length; i++) {
      const j = (i + 1) % low.length;
      const color = shade(
        rock,
        0.89 + (0.09 * r) / (rings.length - 1) + 0.052 * Math.cos(i * 1.4 + index * 0.65),
      );
      tri(out, 'stone', low[i], high[i], high[j], color);
      tri(out, 'stone', low[i], high[j], low[j], color);
    }
  }
  const top = rings.at(-1);
  const crest = top.reduce((sum, p) => sum.map((v, i) => v + p[i] / top.length), [0, 0, 0]);
  crest[1] += Math.min(0.1, row.h * 0.06);
  const cap = shade(rock, 1.06);
  if (detail === 0) {
    tri(out, 'stone', top[0], top[2], top[1], cap);
    tri(out, 'stone', top[0], top[3], top[2], cap);
  } else {
    for (let i = 0; i < top.length; i++)
      tri(out, 'stone', crest, top[(i + 1) % top.length], top[i], cap);
  }
}

function assemble(out, level) {
  earthworks(out, level);
  stones.forEach((row, index) => {
    stone(out, row, index, level);
  });
}

export const buildSkyline = (out) => assemble(out, 0);
export const buildDistrict = (out) => assemble(out, 1);
export const buildStreet = (out) => assemble(out, 2);
export const buildCloseup = (out) => assemble(out, 3);
export const buildMaster = buildCloseup;
