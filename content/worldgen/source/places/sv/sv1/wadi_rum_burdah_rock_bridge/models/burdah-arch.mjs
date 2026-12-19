import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from './site-fit.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  varnish: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.98 },
  rim: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
};

const ochre = rgb('c6a081'),
  blush = rgb('c99a78'),
  buff = rgb('d2b799');
const dark = rgb('947351'),
  oxide = rgb('ab7859'),
  scree = rgb('c4a281'),
  bareRock = rgb('a19881');
const { axes, grid, controlBounds, cutStations, trail } = fit;
const [a0, a1, b0, b1] = controlBounds;
const { nu, nv, values } = grid;
const [approachU, approachV] = trail.tailInArchFrame.at(-2);
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const smooth = (x) => {
  const n = clamp(x);
  return n * n * (3 - 2 * n);
};
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const xyz = (u, y, v) => [
  axes.along[0] * u + axes.across[0] * v,
  y,
  axes.along[1] * u + axes.across[1] * v,
];
function facet(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function profile(u, v, edge) {
  const width = v < 0 ? lerp(3.6, 5.6, smooth((v + 18) / 18)) : lerp(5.6, 8.1, smooth(v / 15));
  const center = -6.9 + (v < 0 ? -0.82 * v : -0.16 * v);
  const ravine = 1 - smooth((Math.abs(u - center) - width * 0.41) / (width * 0.81));
  const stationFade = smooth((v - cutStations[0][0]) / 7) * smooth((cutStations.at(-1)[0] - v) / 6);
  const borderFade = smooth(edge / 4.1);
  const approach = 1 - smooth((Math.abs(u - (v * approachU) / approachV) - 2.2) / 2.65);
  const bank = approach * (1 - smooth((v + 4.6) / 1.8)) * smooth((v - approachV) / 3.5);
  const cut = ravine * stationFade * borderFade * (1 - bank);
  return cut;
}

function host(u, v) {
  const x = ((u - a0) / (a1 - a0)) * (nu - 1),
    z = ((v - b0) / (b1 - b0)) * (nv - 1);
  const i = Math.min(Math.floor(x), nu - 2),
    j = Math.min(Math.floor(z), nv - 2);
  return lerp(
    lerp(values[j][i], values[j][i + 1], x - i),
    lerp(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}

function floor(out, lod) {
  const columns = [12, 18, 28, 40][lod],
    rows = [];
  for (let j = 0; j < cutStations.length - 1; j++) {
    const a = cutStations[j],
      b = cutStations[j + 1];
    const segments = j >= 2 && j <= 4 ? [3, 5, 8, 10][lod] : [2, 3, 5, 7][lod];
    for (let k = 0; k < segments; k++) rows.push(a.map((x, i) => lerp(x, b[i], k / segments)));
  }
  rows.push(cutStations.at(-1));
  const point = (j, i) => {
    const [v, left, right] = rows[j],
      u = lerp(left, right, i / columns);
    const edge = Math.min(u - left, right - u, v - cutStations[0][0], cutStations.at(-1)[0] - v);
    const cut = profile(u, v, edge);
    const channel = 15 + 2.4 * Math.sin(v * 0.11) + 3.2 * smooth(v / 14);
    const h = host(u, v) - cut * channel + cut * 0.29 * Math.sin(u * 0.96 + v * 0.81);
    return { position: xyz(u, h, v), edge, cut };
  };
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < columns; i++) {
      const face = [point(j, i), point(j + 1, i), point(j + 1, i + 1), point(j, i + 1)];
      const edge = face.reduce((sum, p) => sum + p.edge, 0) / 4,
        cut = face.reduce((sum, p) => sum + p.cut, 0) / 4;
      const color = mix(
        bareRock,
        mix(scree, blush, 0.31),
        smooth(edge / 4.6) * (0.56 + 0.44 * cut),
      );
      facet(out, edge > 2.8 ? 'sandstone' : 'rim', ...face.map((p) => p.position), color);
    }
}

const shoulders = [
  {
    phase: 0.37,
    rings: [
      [-18, -17.1, 2.5, 12.2, 11.0],
      [-12.7, -17.5, 1.9, 9.1, 10.0],
      [-8.3, -17.2, 0.9, 8.0, 8.2],
      [-4.7, -16.7, 0.5, 7.2, 7.3],
      [-2, -15.8, 0.4, 7.8, 6.9],
      [0.2, -15.9, 0.3, 8.1, 6.7],
      [1.42, -16.2, 0.4, 7.5, 6.4],
      [2.52, -16.3, 0.2, 7.1, 5.95],
      [3.65, -17.4, 0.3, 5.75, 5.57],
      [4.22, -18.5, 0.25, 4.15, 4.9],
      [4.66, -19.4, 0.25, 1.88, 2.2],
    ],
  },
  {
    phase: 1.82,
    rings: [
      [-17, 8.8, 1.72, 11.1, 13.25],
      [-11.35, 8.3, 1.76, 9.75, 11.4],
      [-7.2, 8.6, 1.54, 8.3, 9.95],
      [-4, 7.7, 1.21, 8.25, 8.74],
      [-1.8, 7.15, 0.5, 7.8, 8.2],
      [0.7, 6.1, 0.25, 7.15, 7.24],
      [2.26, 6.2, 0.21, 6.29, 7.0],
      [3.95, 7.2, 0.8, 6.75, 6.68],
      [5.62, 8.79, 1.8, 5.13, 6.05],
      [6.49, 10.1, 2.31, 3.9, 5.58],
      [6.97, 10.7, 2.57, 1.81, 2.51],
    ],
  },
];

function tone(y, theta, phase, lod) {
  const stripe = Math.sin(y * 1.37 + Math.sin(theta * 2 + phase) * 0.26);
  const age = Math.sin(theta * 2.2 + phase) + 0.37 * Math.sin(theta * 6.6 - 0.3 * y);
  let color = mix(ochre, buff, clamp(0.39 + 0.13 * stripe + 0.15 * age));
  if (stripe < -0.79 && lod > 0) color = mix(color, oxide, 0.22);
  if (age < -0.91) color = mix(color, dark, 0.13);
  return color;
}

function rock(out, { rings, phase }, lod) {
  const levels =
    lod === 0
      ? [0, 2, 4, 6, 8, 10]
      : lod === 1
        ? [0, 1, 2, 3, 5, 7, 8, 9, 10]
        : rings.map((_, i) => i);
  const slices = [9, 15, 24, 34][lod];
  const sample = (row, index) => {
    const t = (index / slices) * 2 * Math.PI;
    const [h, u, v, ru, rv] = rings[row];
    const bulge =
      1 +
      0.087 * Math.sin(t * 3 + phase) +
      0.048 * Math.cos(t * 5 - 0.32 * h) +
      0.026 * Math.sin(t * 8 + 0.73 * h + phase);
    const striation = (lod === 0 ? 0.16 : 0.24) * Math.sin(t * 4 + phase + h * 0.24);
    return xyz(u + ru * bulge * Math.cos(t), h + striation, v + rv * bulge * Math.sin(t));
  };
  for (let k = 0; k < levels.length - 1; k++) {
    const row = levels[k],
      next = levels[k + 1];
    for (let i = 0; i < slices; i++) {
      const t = ((i + 0.5) / slices) * 2 * Math.PI,
        y = (rings[row][0] + rings[next][0]) * 0.5;
      const color = tone(y, t, phase, lod);
      facet(
        out,
        'sandstone',
        sample(row, i + 1),
        sample(row, i),
        sample(next, i),
        sample(next, i + 1),
        color,
      );
    }
  }
  const end = levels.at(-1),
    [h, u, v] = rings[end];
  const pin = xyz(u, h + 0.31, v);
  for (let i = 0; i < slices; i++)
    tri(
      out,
      'sandstone',
      sample(end, i + 1),
      sample(end, i),
      pin,
      tone(h, ((i + 0.5) * 2 * Math.PI) / slices, phase, lod),
    );
}

const neck = [
  [-20, 0.84, -0.24, 2.66, 5.22],
  [-17, 0.54, -0.28, 3.02, 5.14],
  [-13, -0.39, -0.58, 3.22, 4.31],
  [-10.41, -0.36, -0.94, 2.73, 3.69],
  [-7.5, -0.15, -0.63, 2.06, 3.6],
  [-4.15, -0.29, -0.42, 1.68, 3.53],
  [-0.95, -0.48, -0.35, 1.81, 3.56],
  [2.65, -0.69, -0.2, 2.14, 3.98],
  [7.6, -0.4, -0.07, 3.1, 4.52],
];

function crossing(out, lod) {
  const levels =
    lod === 0 ? [0, 2, 4, 6, 8] : lod === 1 ? [0, 1, 2, 4, 5, 6, 7, 8] : neck.map((_, i) => i);
  const slices = [8, 12, 20, 28][lod];
  const point = (row, i) => {
    const t = (i / slices) * 2 * Math.PI;
    const [u, y, v, ry, rv] = neck[row];
    const abrasion = 1 + 0.064 * Math.sin(3 * t + u * 0.43) + 0.041 * Math.sin(5 * t + u * 0.74);
    const slope = Math.cos(t);
    return xyz(u, y + ry * slope * abrasion, v + rv * Math.sin(t) * abrasion);
  };
  for (let j = 0; j < levels.length - 1; j++) {
    const a = levels[j],
      b = levels[j + 1];
    for (let i = 0; i < slices; i++) {
      const t = ((i + 0.5) * 2 * Math.PI) / slices,
        upper = Math.cos(t),
        y = (neck[a][1] + neck[b][1]) * 0.5;
      const varnish = upper < -0.3;
      const color = mix(tone(y, t, 0.37, lod), varnish ? dark : buff, varnish ? 0.24 : 0.16);
      facet(
        out,
        varnish ? 'varnish' : 'sandstone',
        point(a, i),
        point(a, i + 1),
        point(b, i + 1),
        point(b, i),
        color,
      );
    }
  }
}

function build(out, lod) {
  floor(out, lod);
  for (const shoulder of shoulders) rock(out, shoulder, lod);
  crossing(out, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['rim', 'sandstone'], grade: -11, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['rim', 'sandstone'], grade: -11 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['rim', 'sandstone'], grade: -11 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['rim', 'sandstone'], grade: -11 });
export const buildMaster = buildCloseup;
