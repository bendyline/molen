import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  varnish: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  sand: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  scrub: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Dry valley shrubs',
    roughness: 0.98,
  },
};
const [ochre, buff, oxide, pale, dark, sand] = [
  'c49874',
  'b88963',
  'a77656',
  'd1ae89',
  '765d48',
  'b6a084',
].map(rgb);
const { east, south } = controls.axes;
const P = (u, y, v) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const clamp = (n) => Math.min(1, Math.max(0, n));
const smooth = (x) => {
  const a = clamp(x);
  return a * a * (3 - 2 * a);
};
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const { stations, hostGrid } = controls;

function cell(out, slot, a, b, c, d, t) {
  tri(out, slot, a, b, c, t);
  tri(out, slot, a, c, d, t);
}

function grade(u, v) {
  const {
    bounds: [u0, u1, v0, v1],
    columns,
    rows,
    values,
  } = hostGrid;
  const s = clamp((u - u0) / (u1 - u0)) * (columns - 1),
    t = clamp((v - v0) / (v1 - v0)) * (rows - 1);
  const i = Math.min(Math.floor(s), columns - 2),
    j = Math.min(Math.floor(t), rows - 2);
  return lerp(
    lerp(values[j][i], values[j][i + 1], s - i),
    lerp(values[j + 1][i], values[j + 1][i + 1], s - i),
    t - j,
  );
}

function floorPoint([v, u0, u1], f) {
  const u = lerp(u0, u1, f),
    foot = grade(u, v);
  const rim = Math.min(u - u0, u1 - u, v - stations[0][0], stations.at(-1)[0] - v);
  const canyon = (1 - smooth((Math.abs(u + 0.47 + 0.061 * v) - 3.55) / 5.2)) * smooth(rim / 3.57);
  const towardTrail = smooth((v - 1.5) / 10.0);
  const low = lerp(-11.63, -8.42, smooth((v + 16) / 22)) + 0.53 * Math.sin(0.34 * u + 0.12 * v);
  const y = lerp(foot, Math.min(foot, low), canyon * (1 - towardTrail));
  return P(u, y, v);
}

function floor(out, level) {
  const strips = [7, 12, 18, 27][level],
    perSegment = [2, 3, 4, 5][level];
  const rows = stations
    .slice(0, -1)
    .flatMap((a, i) =>
      Array.from({ length: perSegment }, (_, j) =>
        a.map((v, k) => lerp(v, stations[i + 1][k], j / perSegment)),
      ),
    );
  rows.push(stations.at(-1));
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < strips; i++) {
      const a = i / strips,
        b = (i + 1) / strips;
      const color = mix(sand, buff, 0.15 + 0.19 * Math.sin(0.43 * i + 0.61 * j));
      cell(
        out,
        'sand',
        floorPoint(rows[j - 1], a),
        floorPoint(rows[j], a),
        floorPoint(rows[j], b),
        floorPoint(rows[j - 1], b),
        color,
      );
    }
}

const supports = [
  [
    [-15.9, -10.72, 0.35, 7.0, 8.25],
    [-12.7, -10.24, 0.25, 7.0, 8.06],
    [-9.08, -10.14, 0.05, 6.12, 7.24],
    [-6.38, -9.41, -0.5, 5.3, 6.75],
    [-4.04, -8.67, -0.74, 4.99, 6.14],
    [-1.8, -8.11, -0.91, 4.64, 5.94],
    [0.16, -7.55, -0.81, 4.5, 5.42],
    [1.91, -7.09, -0.52, 4.69, 4.53],
    [3.07, -7.56, -0.4, 3.89, 3.48],
    [3.83, -8.21, -0.62, 2.31, 2.08],
  ],
  [
    [-17.25, 10.39, -2.29, 8.23, 8.43],
    [-13.09, 10.71, -2.03, 8.39, 8.24],
    [-9.93, 10.76, -1.97, 7.84, 7.76],
    [-7.16, 10.25, -1.91, 7.04, 7.28],
    [-4.52, 9.81, -1.75, 6.41, 6.66],
    [-2.42, 9.12, -1.38, 5.88, 6.41],
    [-0.63, 8.73, -1.06, 5.27, 5.89],
    [1.62, 8.47, -0.81, 5.2, 5.02],
    [3.07, 8.26, -0.69, 4.02, 4.0],
    [3.52, 8.18, -0.82, 2.57, 2.38],
  ],
];
const bridgeRows = [
  [-8.24, 1.81, -0.61, 2.03, 3.61],
  [-6.72, 2.72, -0.43, 1.28, 2.41],
  [-4.4, 2.94, -0.37, 1.04, 2.14],
  [-2.72, 2.79, -0.31, 1.11, 1.97],
  [-0.81, 2.77, -0.28, 1.15, 1.86],
  [1.26, 2.71, -0.41, 1.13, 1.78],
  [3.12, 2.71, -0.37, 1.13, 1.99],
  [5.29, 2.68, -0.47, 1.41, 2.22],
  [7.82, 2.41, -0.73, 1.93, 3.71],
];

function tint(angle, height, phase) {
  const layering = Math.sin(2.26 * height + 0.57 * Math.sin(angle * 2 + phase));
  const patina =
    0.47 + 0.15 * Math.sin(angle * 3 + phase) + 0.08 * Math.sin(angle * 8 + 0.27 * height);
  return mix(mix(ochre, buff, patina), layering > 0.6 ? pale : oxide, Math.abs(layering) * 0.23);
}

function support(out, rows, key, level) {
  const selected =
    level === 0
      ? [0, 2, 4, 6, 8, 9]
      : level === 1
        ? [0, 1, 2, 4, 6, 7, 8, 9]
        : rows.map((_, i) => i);
  const count = [12, 20, 36, 52][level];
  const point = (index, j) => {
    const [h, u, v, rx, rz] = rows[index],
      a = (j / count) * Math.PI * 2,
      p = key === 0 ? 0.16 : 2.53;
    const wobble =
      1 +
      0.084 * Math.cos(a * 3 + p) +
      0.073 * Math.sin(a * 5 + 0.32 * h) +
      0.062 * Math.sin(a * 8 - 0.49 * h + p);
    const vertical = Math.min(0.57, Math.abs(h) * 0.052 + 0.08) * Math.sin(a * 5 + h * 0.28 + p);
    return P(u + rx * wobble * Math.cos(a), h + vertical, v + rz * wobble * Math.sin(a));
  };
  for (let k = 1; k < selected.length; k++)
    for (let j = 0; j < count; j++) {
      const a = selected[k - 1],
        b = selected[k],
        h = (rows[a][0] + rows[b][0]) / 2,
        t = ((j + 0.5) / count) * Math.PI * 2;
      const material = level >= 2 && (j + k) % 9 === 0 ? 'varnish' : 'sandstone';
      cell(
        out,
        material,
        point(a, j),
        point(b, j),
        point(b, j + 1),
        point(a, j + 1),
        tint(t, h, key * 2.16),
      );
    }
  const end = selected.at(-1),
    [h, u, v] = rows[end],
    fin = P(u - 0.21, h + 0.34, v + 0.16);
  for (let j = 0; j < count; j++)
    tri(
      out,
      'sandstone',
      fin,
      point(end, j + 1),
      point(end, j),
      tint((j / count) * Math.PI * 2, h, key),
    );
}

function bridge(out, level) {
  const sampled =
    level === 0
      ? [0, 2, 4, 6, 8]
      : level === 1
        ? [0, 1, 2, 4, 5, 6, 8]
        : bridgeRows.map((_, i) => i);
  const sides = [8, 13, 22, 32][level];
  const point = (i, j) => {
    const [u, y, v, height, width] = bridgeRows[i],
      a = (j / sides) * Math.PI * 2;
    const swell = 1 + 0.067 * Math.sin(a * 3 + u * 0.35) + 0.061 * Math.cos(a * 5 - u * 0.23);
    return P(u, y + Math.cos(a) * height * swell, v + Math.sin(a) * width * swell);
  };
  for (let i = 1; i < sampled.length; i++)
    for (let j = 0; j < sides; j++) {
      const a = sampled[i - 1],
        b = sampled[i],
        t = ((j + 0.5) / sides) * Math.PI * 2,
        bottom = Math.cos(t) < -0.25;
      const shade = mix(
        tint(t, (bridgeRows[a][1] + bridgeRows[b][1]) * 0.5, 0.82),
        bottom ? dark : pale,
        bottom ? 0.29 : 0.13,
      );
      cell(
        out,
        bottom ? 'varnish' : 'sandstone',
        point(a, j),
        point(a, j + 1),
        point(b, j + 1),
        point(b, j),
        shade,
      );
    }
}

function bushes(out, level) {
  if (level === 0) return;
  const colors = ['757453', '837a55', '67684a', '8a835d'].map(rgb);
  const bunches = [
    [2.53, 14.41, 0.81],
    [-4.96, 13.02, 0.62],
    [6.88, 14.62, 1.03],
    [5.14, 18.02, 0.67],
    [-3.88, 17.83, 0.57],
    [-9.09, 14.03, 0.5],
  ];
  const n = level === 1 ? 7 : level === 2 ? 10 : 17;
  for (const [k, [u, v, r]] of bunches.slice(0, level === 1 ? 2 : 6).entries()) {
    const y = grade(u, v) + 0.06,
      p = P(u + 0.25 * r, y + r * 0.78, v + 0.13 * r);
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2,
        b = ((j + 1) / n) * Math.PI * 2;
      const point = (t) => {
        const w = r * (0.64 + 0.23 * Math.sin(3 * t + k * 0.63) + 0.13 * Math.cos(5 * t + k));
        return P(
          u + Math.cos(t) * w,
          y + r * (0.17 + 0.13 * Math.sin(t * 4 + k)),
          v + Math.sin(t) * w * 0.81,
        );
      };
      tri(out, 'scrub', p, point(b), point(a), colors[(k + j) % colors.length]);
    }
  }
}

function build(out, level) {
  floor(out, level);
  for (const [key, rows] of supports.entries()) support(out, rows, key, level);
  bridge(out, level);
  bushes(out, level);
}
export const buildSkyline = outward((o) => build(o, 0), { ground: ['rim', 'sand', 'sandstone'], grade: -13 });
export const buildDistrict = outward((o) => build(o, 1), { ground: ['rim', 'sand', 'sandstone'], grade: -13 });
export const buildStreet = outward((o) => build(o, 2), { ground: ['rim', 'sand', 'sandstone'], grade: -13 });
export const buildCloseup = outward((o) => build(o, 3), { ground: ['rim', 'sand', 'sandstone'], grade: -13 });
export const buildMaster = buildCloseup;
