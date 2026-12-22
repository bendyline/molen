import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.56, metalness: 0.44 },
  sleeve: { slot: 'foundation', graph: 'metal_stainless', roughness: 0.72, metalness: 0.35 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
};
const [gray, zinc, collar, iron, wood, aged, endgrain, paleGranite, darkGranite] = [
  '929d9d',
  'aab5b6',
  '6e706b',
  '645748',
  'ac8859',
  '927753',
  'a28560',
  'aea99b',
  '989487',
].map(rgb);
const { stations } = site;
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const scale = (a, s) => a.map((x) => x * s);
const mix = (a, b, t) => add(a, scale(sub(b, a), t));
const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
const unit = (a) => scale(a, 1 / Math.hypot(...a));
const face = (out, slot, a, b, c, d, tint) => {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
};
const up = [0, 1, 0];

function shaft(out, slot, a, b, radius, sides, tint, capped = false) {
  const axis = unit(sub(b, a));
  const radial = unit(cross(axis, Math.abs(axis[1]) > 0.95 ? [1, 0, 0] : up));
  const along = cross(axis, radial);
  function ring(origin, i) {
    const t = (2 * Math.PI * i) / sides;
    return add(
      origin,
      add(scale(radial, radius * Math.cos(t)), scale(along, radius * Math.sin(t))),
    );
  }
  for (let i = 0; i < sides; i++) {
    const a0 = ring(a, i),
      a1 = ring(a, i + 1),
      b0 = ring(b, i),
      b1 = ring(b, i + 1);
    face(out, slot, a0, a1, b1, b0, tint);
    if (capped) tri(out, slot, b, b0, b1, tint);
  }
}

function tread(out, station, i) {
  const [a, b] = station.sides;
  const [x, z] = station.tangent;
  const slope = i > stations.length - 8 ? 0.31 : 0.84;
  const mean = (a[1] + b[1]) / 2;
  const correct = station.bed[3][1] - mean;
  const ends = [mix(a, b, -0.07), mix(a, b, 1.07)].map((p) => add(p, [0, correct, 0]));
  const corners = [
    [-1, 0],
    [-1, 1],
    [1, 1],
    [1, 0],
  ].map(([p, j]) => {
    const endsAt = ends[j];
    return add(endsAt, [x * p * 0.102, p * 0.102 * slope, z * p * 0.102]);
  });
  const bottom = corners.map((p) => add(p, [0, -0.034, 0]));
  const top = corners.map((p) => add(p, [0, 0.082 + 0.006 * Math.sin(i * 0.82), 0]));
  const tint = mix(wood, aged, 0.17 + 0.47 * (0.5 + 0.5 * Math.sin(i * 1.63)));
  face(out, 'wood', top[0], top[1], top[2], top[3], tint);
  for (let j = 0; j < 4; j++) {
    const n = (j + 1) % 4;
    face(out, 'wood', top[n], top[j], bottom[j], bottom[n], j % 2 === 1 ? endgrain : aged);
  }
}

function railPost(out, foot, level, i) {
  const radius = level === 0 ? 0.058 : level === 1 ? 0.042 : 0.029;
  const cap = add(foot, [0, 1.045, 0]);
  const sides = [3, 5, 7, 10][level];
  shaft(
    out,
    'steel',
    add(foot, [0, -0.3, 0]),
    cap,
    radius,
    sides,
    mix(gray, zinc, 0.52 + 0.25 * Math.sin(i * 1.26)),
    level >= 2,
  );
  if (level >= 2) {
    shaft(
      out,
      'sleeve',
      add(foot, [0, 0.894, 0]),
      add(foot, [0, 0.951, 0]),
      radius * 1.54,
      sides,
      collar,
      true,
    );
    shaft(
      out,
      'sleeve',
      add(foot, [0, -0.026, 0]),
      add(foot, [0, 0.102, 0]),
      radius * 1.47,
      sides,
      iron,
      true,
    );
  }
  if (level >= 3) {
    shaft(out, 'steel', cap, add(cap, [0, 0.028, 0]), radius * 1.24, sides, zinc, true);
  }
}

function exposedGranite(out, level) {
  const points = level === 0 ? [0, 6] : level === 1 ? [0, 2, 3, 4, 6] : [0, 1, 2, 3, 4, 5, 6];
  for (let i = 1; i < stations.length; i++) {
    const before = stations[i - 1].bed,
      after = stations[i].bed;
    for (let j = 1; j < points.length; j++) {
      const l = points[j - 1],
        r = points[j];
      const tint = mix(
        paleGranite,
        darkGranite,
        0.15 + 0.18 * (0.5 + 0.5 * Math.sin(i * 0.84 + j * 0.71)),
      );
      face(out, 'granite', before[l], before[r], after[r], after[l], tint);
    }
    const a = stations[i - 1].apron,
      b = stations[i].apron;
    face(out, 'granite', a[0], before[0], after[0], b[0], paleGranite);
    face(out, 'granite', before[6], a[1], b[1], after[6], paleGranite);
  }
}

function rails(out, level) {
  exposedGranite(out, level);
  const step = [6, 2, 1, 1][level];
  const sequence = stations
    .map((_, i) => i)
    .filter((i) => i % step === 0 || i === stations.length - 1);
  const radius = [0.042, 0.027, 0.016, 0.014][level];
  const sides = [4, 5, 7, 8][level];
  const spans = [1, 1, 2, 4][level];
  for (const [n, i] of sequence.entries()) {
    const stats = stations[i];
    tread(out, stats, i);
    for (let side = 0; side < 2; side++) {
      const foot = stats.sides[side];
      railPost(out, foot, level, i + side);
      if (n === 0) continue;
      const end = add(foot, [0, 0.979, 0]);
      const start = add(stations[sequence[n - 1]].sides[side], [0, 0.979, 0]);
      const point = (t) => add(mix(start, end, t), [0, -0.073 * Math.sin(Math.PI * t), 0]);
      for (let j = 0; j < spans; j++) {
        const t = j / spans;
        shaft(
          out,
          'steel',
          point(t),
          point((j + 1) / spans),
          radius,
          sides,
          mix(gray, zinc, 0.32 + 0.22 * Math.sin(n * 0.47 + side)),
          false,
        );
      }
    }
  }
}

export const buildSkyline = outward((out) => rails(out, 0), { ground: ['granite'], grade: -87, maxTriangles: 1000 });
export const buildDistrict = outward((out) => rails(out, 1), { ground: ['granite'], grade: -87 });
export const buildStreet = outward((out) => rails(out, 2), { ground: ['granite'], grade: -87, maxTriangles: 16000 });
export const buildCloseup = outward((out) => rails(out, 3), { ground: ['granite'], grade: -87 });
export const buildMaster = buildCloseup;
