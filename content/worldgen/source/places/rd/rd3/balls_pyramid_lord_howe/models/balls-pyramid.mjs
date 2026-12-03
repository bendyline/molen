import { createRequire } from 'node:module';
import {
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const terrainDeps = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
);
const worldgenDeps = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { intersection } = terrainDeps('polygon-clipping');
const earcut = worldgenDeps('earcut').default;

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.94 },
  marine: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.87 },
};

const cold = rgb('686967'),
  tuff = rgb('8a7769'),
  dark = rgb('40454a'),
  tan = rgb('ac9f8e');
const ferric = rgb('83584b'),
  green = rgb('626c53'),
  wet = rgb('414541');
const clamp = (n) => Math.max(0, Math.min(1, n));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((n, i) => lerp(n, b[i], t));
const [ex, ez] = site.ridgeAxis;
const axis = ([x, z]) => [x * ex + z * ez, -x * ez + z * ex];
const world = ([u, v]) => [u * ex - v * ez, u * ez + v * ex];
const points = outwardRing(site.outline.map(axis));
const outline = [points.concat([points[0]])];
const stations = site.ridgeControls;
const all = (i) => points[i % points.length];
const uByStage = [102, 68, 37, 17],
  vByStage = [89, 52, 29, 16];
const coarse = [-370, -214, -122, -46, 0, 85, 151, 226, 344, 440, 524, 608];
const district = stations.filter((_, i) => i % 2 === 0).map((p) => p[0]);
const bounds = [0, 1].map((i) => [
  Math.min(...points.map((p) => p[i])),
  Math.max(...points.map((p) => p[i])),
]);
const cutLevels = [coarse, district, stations.map((p) => p[0]), stations.map((p) => p[0])];

function ridge(u) {
  const i = stations.findIndex((p) => p[0] > u);
  if (i <= 0) return i === 0 ? stations[0].slice(1) : stations.at(-1).slice(1);
  const [a, x, h] = stations[i - 1],
    [b, z, k] = stations[i];
  const t = (u - a) / (b - a);
  return [lerp(x, z, t), lerp(h, k, t)];
}

function coastAt(u) {
  const hits = [];
  for (let i = 0; i < points.length; i++) {
    const [a, b] = all(i),
      [x, z] = all(i + 1);
    if (a > u === x > u) continue;
    hits.push(b + ((z - b) * (u - a)) / (x - a));
  }
  return hits.sort((a, b) => a - b);
}

function onCoast(u, v) {
  return points.some(([x, z], i) => {
    const [a, b] = all(i + 1);
    if (
      u < Math.min(x, a) - 0.001 ||
      u > Math.max(x, a) + 0.001 ||
      v < Math.min(z, b) - 0.001 ||
      v > Math.max(z, b) + 0.001
    )
      return false;
    const dx = a - x,
      dz = b - z,
      length = dx * dx + dz * dz;
    const t = clamp(((u - x) * dx + (v - z) * dz) / Math.max(length, 1e-9));
    return Math.hypot(u - x - dx * t, v - z - dz * t) < 0.0001;
  });
}

function topography([u, v], stage) {
  if (Math.hypot(u, v) < 1e-5) return 551;
  if (onCoast(u, v)) return 0;
  if (u <= bounds[0][0] + 1e-6 || u >= bounds[0][1] - 1e-6) return 0;
  const slices = coastAt(u);
  const [ridgeV, crest] = ridge(u);
  for (let j = 0; j + 1 < slices.length; j += 2) {
    const a = slices[j],
      b = slices[j + 1];
    if (v < a - 1e-4 || v > b + 1e-4) continue;
    if (Math.min(v - a, b - v) < 0.001) return 0;
    if (ridgeV < a || ridgeV > b)
      return (
        Math.min(38, crest * 0.31) * Math.pow(clamp((2 * Math.min(v - a, b - v)) / (b - a)), 0.54)
      );
    const fromShore = v < ridgeV ? (v - a) / (ridgeV - a) : (b - v) / (b - ridgeV);
    const across = clamp(fromShore);
    const jagged =
      Math.sin(u * 0.084 + v * 0.069) * 0.43 +
      Math.cos(u * 0.131 - v * 0.034) * 0.26 +
      Math.sin(u * 0.155 + v * 0.17) * 0.31;
    const strata =
      0.25 * Math.sin(v * 0.13 + u * 0.013) + 0.45 * Math.cos((v * 0.055 - u * 0.078) * 1.31);
    const ribs = across * (1 - across) * (28 + stage * 25) * (jagged + strata * 0.77);
    const exponent = v > ridgeV ? 0.56 : 0.63;
    const flutedBase = Math.min(453, crest) * Math.pow(across, exponent);
    const blade = clamp(1 - Math.abs(v - ridgeV) / (23 + 0.022 * crest));
    const pinnacle = Math.max(0, crest - 453) * Math.pow(blade, 0.62);
    const shoulderU = clamp(1 - Math.abs(u + 121) / 92);
    const shoulderV = clamp(1 - Math.abs(v + 91) / 67);
    const buttress = 75 * shoulderU * shoulderV * Math.sin(Math.PI * across);
    const peak = flutedBase + pinnacle + buttress + ribs;
    return Math.max(0, Math.min(550.98, peak));
  }
  return 0;
}

function steps(min, max, step, controls) {
  const ordered = [min, ...controls.filter((x) => x > min && x < max), max].sort((a, b) => a - b);
  const cuts = [];
  for (let i = 0; i < ordered.length - 1; i++) {
    const a = ordered[i],
      b = ordered[i + 1],
      n = Math.max(1, Math.ceil((b - a) / step));
    if (b - a < 0.00001) continue;
    for (let j = 0; j < n; j++) cuts.push(lerp(a, b, j / n));
  }
  cuts.push(max);
  return cuts;
}

function tone(a, b, c, i, k) {
  const x = (a[0] + b[0] + c[0]) / 3,
    z = (a[2] + b[2] + c[2]) / 3,
    y = (a[1] + b[1] + c[1]) / 3;
  const iron = clamp(
    0.39 + 0.28 * Math.sin(x * 0.016 + z * 0.023) + 0.15 * Math.cos(x * 0.051 - z * 0.072),
  );
  const basalt = mix(cold, tuff, iron);
  const seam = clamp(
    0.24 * Math.max(0, Math.cos(y * 0.051 + z * 0.048)) + 0.15 * Math.sin(x * 0.095 - y * 0.061),
  );
  const ledge = clamp(
    0.05 +
      0.19 * Math.max(0, Math.sin(y * 0.071 - z * 0.02)) +
      0.09 * Math.sin(i * 0.17 - k * 0.122),
  );
  const limestone = mix(mix(basalt, dark, seam), tan, ledge);
  const oxide = clamp((1 - y / 220) * (0.11 + 0.5 * Math.max(0, Math.sin(z * 0.031 + x * 0.073))));
  return mix(
    mix(limestone, ferric, oxide),
    green,
    0.09 * Math.max(0, Math.sin(z * 0.037 + x * 0.026)),
  );
}

function addCell(out, polygon, stage, i, j) {
  const contours = polygon.map((r) => r.slice(0, -1));
  const holes = [];
  for (const r of contours.slice(0, -1)) holes.push((holes.at(-1) ?? 0) + r.length);
  const vertices = contours.flat();
  const indices = earcut(vertices.flat(), holes);
  const pts = vertices.map((p) => {
    const [x, z] = world(p);
    const y = topography(p, stage);
    return [x, y, z];
  });
  for (let k = 0; k < indices.length; k += 3) {
    const a = pts[indices[k]],
      b = pts[indices[k + 1]],
      c = pts[indices[k + 2]];
    const orient = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (Math.abs(orient) < 0.00001) continue;
    tri(out, 'basalt', a, ...(orient > 0 ? [b, c] : [c, b]), tone(a, b, c, i, j));
  }
}

function build(out, stage) {
  const intervals = [
    steps(...bounds[0], uByStage[stage], [...cutLevels[stage], 0]),
    steps(...bounds[1], vByStage[stage], [-29, 0, 24, 53, 104, 166]),
  ];
  const [u, v] = intervals;
  for (let i = 1; i < u.length; i++)
    for (let j = 1; j < v.length; j++) {
      const a = u[i - 1],
        b = v[j - 1],
        c = u[i],
        d = v[j];
      const grid = [
        [
          [a, b],
          [c, b],
          [c, d],
          [a, d],
          [a, b],
        ],
      ];
      for (const poly of intersection(outline, grid)) addCell(out, poly, stage, i, j);
    }
  for (let i = 0; i < points.length; i++) {
    const [ax, az] = world(all(i)),
      [bx, bz] = world(all(i + 1));
    const a = [ax, 0, az],
      b = [bx, 0, bz],
      c = [bx, -2.6, bz],
      d = [ax, -2.6, az];
    tri(out, 'marine', a, b, c, wet);
    tri(out, 'marine', a, c, d, wet);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
