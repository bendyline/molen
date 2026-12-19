import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  voussoir: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  crest: { slot: 'trim', graph: 'concrete_plain', roughness: 0.87 },
  gate: { slot: 'door', graph: 'metal_painted', roughness: 0.8 },
  water: {
    slot: 'window',
    name: 'Upper acequia water',
    localRef: 'palette:#ffffff',
    roughness: 0.29,
  },
};

const rock = rgb('beb6a6');
const arch = rgb('b2a88f');
const shelteredRock = rgb('827966');
const mortar = rgb('b3aa9a');
const repair = rgb('c9c5b8');
const water = rgb('344a4b');
const gate = rgb('5e5043');
const floor = plan.channelFloorY;
const waterHeight = plan.channelWaterY;
const outer = 1.15;
const inner = 0.59;
const spanSpring = 1.04;
const mix = (a, b, t) => a + (b - a) * t;
const shade = (c, k) => c.map((v) => v * k);
const noise = (a, b) => ((a * a * 79 + b * b * 131 + a * 27 + b * 33 + 1613) % 2027) / 2026;

function atGrade(records, x) {
  const i = Math.min(records.length - 2, Math.max(0, records.findIndex(([next]) => x < next) - 1));
  const [[left, l], [right, r]] =
    x >= records.at(-1)[0] ? records.slice(-2) : records.slice(i, i + 2);
  return mix(l, r, (x - left) / (right - left));
}

const bendNodes = plan.axis.filter(
  ([x]) => x !== -17.4 && x !== -6.5 && x !== 10.7 && x !== 22 && x !== 23,
);

function channelCenter(x) {
  if (x >= -6 && x <= 10) return atGrade(plan.axis, x);
  const first = Math.min(
    bendNodes.length - 2,
    Math.max(0, bendNodes.findIndex(([next]) => x < next) - 1),
  );
  const k = x >= bendNodes.at(-1)[0] ? bendNodes.length - 2 : first;
  const [a, za] = bendNodes[k];
  const [b, zb] = bendNodes[k + 1];
  const [lower, z0] = bendNodes[Math.max(0, k - 1)];
  const [upper, z1] = bendNodes[Math.min(bendNodes.length - 1, k + 2)];
  const t = (x - a) / (b - a);
  const s = 1 - t;
  const m0 = ((zb - z0) / (b - lower)) * (b - a);
  const m1 = ((z1 - za) / (upper - a)) * (b - a);
  return za * (1 + 2 * t) * s * s + m0 * t * s * s + zb * t * t * (3 - 2 * t) - m1 * t * t * s;
}

function point(x, y, across) {
  return [x, y, channelCenter(x) + across];
}

function quad(out, slot, a, b, c, d, color, reverse = false) {
  if (reverse) {
    tri(out, slot, a, c, b, color);
    tri(out, slot, a, d, c, color);
  } else {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  }
}

function face(out, slot, x0, x1, y0, y1, upper0, upper1, z0, z1, color, north) {
  quad(
    out,
    slot,
    point(x0, y0, z0),
    point(x1, y1, z1),
    point(x1, upper1, z1),
    point(x0, upper0, z0),
    color,
    north,
  );
}

function cap(out, slot, x0, x1, y0, y1, z0, z1, z2, z3, color, below = false) {
  quad(
    out,
    slot,
    point(x0, y0, z0),
    point(x0, y0, z1),
    point(x1, y1, z3),
    point(x1, y1, z2),
    color,
    below,
  );
}

function top(x) {
  return 4.27 - 0.36 * Math.min(1, Math.abs(x + 2) / 30);
}

function intervals(x0, x1, step) {
  const divisions = Math.max(1, Math.ceil((x1 - x0) / step));
  return Array.from({ length: divisions + 1 }, (_, i) => mix(x0, x1, i / divisions));
}

function lining(out, level) {
  const stations = plan.axis.flatMap(([x], i) =>
    i === 0 ? [x] : intervals(plan.axis[i - 1][0], x, [10, 5, 2.6, 1.7][level]).slice(1),
  );
  for (let i = 1; i < stations.length; i++) {
    const x0 = stations[i - 1];
    const x1 = stations[i];
    const a = top(x0);
    const b = top(x1);
    for (const side of [-1, 1]) {
      const os = side * outer;
      const is = side * inner;
      const border = side * (inner + 0.105);
      const insideTint = shade(mortar, 0.86 + 0.13 * noise(i, side + 8));
      face(out, 'rubble', x0, x1, floor, floor, a - 0.013, b - 0.013, os, os, rock, side < 0);
      face(out, 'rubble', x0, x1, floor, floor, a - 0.074, b - 0.074, is, is, insideTint, side > 0);
      face(out, 'crest', x0, x1, a - 0.074, b - 0.074, a, b, is, is, repair, side > 0);
      cap(
        out,
        'crest',
        x0,
        x1,
        a,
        b,
        Math.min(is, border),
        Math.max(is, border),
        Math.min(is, border),
        Math.max(is, border),
        repair,
      );
      cap(
        out,
        'rubble',
        x0,
        x1,
        a - 0.013,
        b - 0.013,
        Math.min(os, border),
        Math.max(os, border),
        Math.min(os, border),
        Math.max(os, border),
        shade(rock, 0.96 + 0.12 * noise(i, side + 51)),
      );
      if (level > 1) {
        face(
          out,
          'rubble',
          x0,
          x1,
          waterHeight - 0.015,
          waterHeight - 0.015,
          waterHeight + 0.1,
          waterHeight + 0.1,
          is - side * 0.006,
          is - side * 0.006,
          shade(rgb('737558'), 0.81 + 0.16 * noise(i, 62)),
          side > 0,
        );
      }
    }
    cap(out, 'crest', x0, x1, floor, floor, -inner, inner, -inner, inner, shelteredRock);
    cap(
      out,
      'water',
      x0,
      x1,
      waterHeight,
      waterHeight,
      -inner + 0.006,
      inner - 0.006,
      -inner + 0.006,
      inner - 0.006,
      shade(water, 0.93 + 0.1 * noise(Math.round(x0 * 7), 3)),
    );
  }
  for (const [x, endsEast] of [
    [plan.extent[0], false],
    [plan.extent[1], true],
  ]) {
    for (const side of [-1, 1]) {
      const a = Math.min(side * inner, side * outer);
      const b = Math.max(side * inner, side * outer);
      quad(
        out,
        'rubble',
        point(x, floor, a),
        point(x, top(x), a),
        point(x, top(x), b),
        point(x, floor, b),
        rock,
        !endsEast,
      );
    }
  }
}

function spanCurve(x, a, b) {
  const t = (2 * x - a - b) / (b - a);
  return spanSpring + (b - a) * 0.5 * Math.sqrt(Math.max(0, 1 - t * t));
}

function masonryFace(out, a, b, low, high, z, level, i) {
  const bands = [1, 2, 4, 8][level];
  const bounds = Math.max(a[1], b[1]);
  for (let j = 0; j < bands; j++) {
    const t0 = j / bands;
    const t1 = (j + 1) / bands;
    const color = shade(rock, 0.89 + 0.18 * noise(i, j + 27));
    face(
      out,
      'rubble',
      a[0],
      b[0],
      mix(a[1], low, t0),
      mix(b[1], low, t0),
      mix(a[1], high, t1),
      mix(b[1], high, t1),
      z,
      z,
      color,
      z < 0,
    );
  }
  if (level !== 3 || bounds > floor - 0.7) return;
  for (let j = 0; j < 3; j++) {
    const width = b[0] - a[0];
    const x0 = a[0] + width * (0.13 + 0.26 * noise(i + 17, j));
    const x1 = Math.min(b[0] - width * 0.07, x0 + width * (0.38 + 0.23 * noise(i + 26, j)));
    const y = mix(bounds + 0.1, floor - 0.11, (j + 0.13) / 3);
    const d = 0.043 + 0.024 * noise(i, j + 79);
    const color = shade(rock, 0.75 + 0.38 * noise(i + 18, j));
    const e = z + Math.sign(z) * 0.014;
    const bevel = (x1 - x0) * 0.18;
    const n = Math.sign(z) * (0.014 + 0.015 * noise(i + 37, j));
    const silhouette = [
      point(x0, y + 0.039, e),
      point(x0 + bevel, y + 0.008, e),
      point(x1 - 0.42 * bevel, y + 0.018, e),
      point(x1, y + d * 1.26, e),
      point(x1 - bevel, y + 2 * d + 0.01, e),
      point(x0 + 0.32 * bevel, y + 1.84 * d, e),
    ];
    const center = point((x0 + x1) * 0.5, y + d, e + n);
    for (let k = 0; k < silhouette.length; k++) {
      const p = silhouette[k],
        q = silhouette[(k + 1) % silhouette.length];
      if (z < 0) tri(out, 'rubble', center, q, p, color);
      else tri(out, 'rubble', center, p, q, color);
    }
  }
}

function abutment(out, from, to, level) {
  const sequence = [
    ...new Set([
      ...intervals(from, to, [6.5, 2.9, 1.25, 0.63][level]),
      ...plan.axis.filter(([x]) => x > from && x < to).map(([x]) => x),
    ]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < sequence.length; i++) {
    const x0 = sequence[i - 1];
    const x1 = sequence[i];
    const lo = (x) =>
      Math.min(floor - 0.04, Math.abs(x) < 7 ? plan.bedY : atGrade(plan.abutmentBase, x));
    for (const z of [-outer, outer])
      masonryFace(out, [x0, lo(x0)], [x1, lo(x1)], floor, floor, z, level, i + 111);
  }
}

function archOpening(out, left, right, bay, level) {
  const n = [7, 13, 23, 38][level];
  const stations = Array.from({ length: n + 1 }, (_, i) =>
    mix(left, right, (1 - Math.cos((i * Math.PI) / n)) * 0.5),
  );
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1];
    const b = stations[i];
    const ga = spanCurve(a, left, right);
    const gb = spanCurve(b, left, right);
    const fa = Math.min(floor - 0.027, ga + 0.29);
    const fb = Math.min(floor - 0.027, gb + 0.29);
    for (const z of [-outer, outer]) {
      face(out, 'rubble', a, b, fa, fb, floor, floor, z, z, rock, z < 0);
      face(
        out,
        'voussoir',
        a,
        b,
        ga,
        gb,
        fa,
        fb,
        z,
        z,
        shade(arch, 0.83 + 0.22 * noise(i, bay + 12)),
        z < 0,
      );
      if (level > 0 && i > 1 && i < n) {
        const e = z + Math.sign(z) * 0.011;
        face(
          out,
          'rubble',
          a + (b - a) * 0.035,
          a + (b - a) * 0.095,
          ga + 0.02,
          ga + 0.02,
          fa - 0.012,
          fa - 0.012,
          e,
          e,
          shelteredRock,
          z < 0,
        );
      }
    }
    cap(
      out,
      'voussoir',
      a,
      b,
      ga,
      gb,
      -outer,
      outer,
      -outer,
      outer,
      shade(shelteredRock, 0.89 + 0.15 * noise(i, bay + 37)),
      true,
    );
  }
  for (const [x, reverse] of [
    [left, false],
    [right, true],
  ]) {
    quad(
      out,
      'voussoir',
      point(x, plan.bedY, -outer),
      point(x, spanSpring, -outer),
      point(x, spanSpring, outer),
      point(x, plan.bedY, outer),
      shelteredRock,
      reverse,
    );
  }
}

function taperedMasonry(out, polygon, lower, upper, index, level) {
  for (let i = 0; i < polygon.length; i++) {
    const p = polygon[i];
    const q = polygon[(i + 1) % polygon.length];
    const bands = [1, 3, 5, 8][level];
    for (let j = 0; j < bands; j++) {
      const a = mix(lower, upper, j / bands);
      const b = mix(lower, upper, (j + 1) / bands);
      quad(
        out,
        'rubble',
        point(p[0], a, p[1]),
        point(q[0], a, q[1]),
        point(q[0], b, q[1]),
        point(p[0], b, p[1]),
        shade(rock, 0.73 + 0.23 * noise(i + index, j + 43)),
        true,
      );
    }
    if (i > 0 && i < polygon.length - 1)
      tri(
        out,
        'rubble',
        point(polygon[0][0], upper, polygon[0][1]),
        point(q[0], upper, q[1]),
        point(p[0], upper, p[1]),
        rock,
      );
  }
}

function controls(out, level) {
  const x = -11.0;
  const l = x - 0.087;
  const r = x + 0.087;
  cap(out, 'gate', l, r, 3.59, 3.59, -0.71, 0.71, -0.71, 0.71, gate);
  face(out, 'gate', l, r, 3.47, 3.47, 3.59, 3.59, -0.71, -0.71, gate, true);
  face(out, 'gate', l, r, 3.47, 3.47, 3.59, 3.59, 0.71, 0.71, gate, false);
  for (const z of [-0.42, 0.42]) {
    const half = level > 1 ? 0.041 : 0.055;
    face(
      out,
      'gate',
      x - half,
      x + half,
      waterHeight,
      waterHeight,
      3.57,
      3.57,
      z - half,
      z - half,
      gate,
      true,
    );
    face(
      out,
      'gate',
      x - half,
      x + half,
      waterHeight,
      waterHeight,
      3.57,
      3.57,
      z + half,
      z + half,
      gate,
      false,
    );
  }
}

function build(out, level) {
  const [west, east] = plan.extent;
  const [[a, b], [c, d]] = plan.archMouths;
  abutment(out, west, a, level);
  abutment(out, b, c, level);
  abutment(out, d, east, level);
  archOpening(out, a, b, 0, level);
  archOpening(out, c, d, 1, level);
  taperedMasonry(
    out,
    [
      [0, -2.56],
      [1.18, -1.12],
      [1.05, 1.12],
      [0.07, 2.36],
      [-1.24, 1.14],
      [-1.28, -1.12],
    ],
    plan.bedY,
    2.48,
    6,
    level,
  );
  taperedMasonry(
    out,
    [
      [-7.17, -2.36],
      [-5.06, -1.66],
      [-5.0, -1.08],
      [-8.37, -1.08],
    ],
    plan.bedY,
    2.74,
    19,
    level,
  );
  lining(out, level);
  if (level > 0) controls(out, level);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
