import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../ziggurat-plan.json' with { type: 'json' };

export const surfaces = {
  adobe: { slot: 'wall', graph: 'earth_adobe', roughness: 0.99 },
  core: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  sherds: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.99 },
};

const earth = rgb('b78e5d');
const adobe = rgb('ae8050');

const rock = rgb('b69a75');
const tone = (c, v) => c.map((n) => n * v);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const noise = (i, j) =>
  ((((i * i * 331 + j * 5993 + i * j * 53 + 971) % 10007) + 10007) % 10007) / 10006;
const peak = plan.crownElevation - plan.datum;
const toe = plan.footElevation - plan.datum;
const [a, b, c, d] = plan.outline;

function position(u, v, y) {
  return [
    mix(mix(a[0], b[0], u), mix(d[0], c[0], u), v),
    y,
    mix(mix(a[1], b[1], u), mix(d[1], c[1], u), v),
  ];
}

function grade(u, v) {
  const n = plan.grades.length - 1;
  const x = clamp(u) * n,
    z = clamp(v) * n;
  const i = Math.min(n - 1, Math.floor(x)),
    j = Math.min(n - 1, Math.floor(z));
  const p = plan.grades;
  return mix(mix(p[j][i], p[j][i + 1], x - i), mix(p[j + 1][i], p[j + 1][i + 1], x - i), z - j);
}

const profile = [
  [0, 1],
  [0.195, 0.988],
  [0.29, 0.952],
  [0.395, 0.841],
  [0.54, 0.683],
  [0.665, 0.524],
  [0.77, 0.348],
  [0.9, 0.224],
  [0.99, 0.12],
  [1.11, 0],
];
function heightCurve(r) {
  const index = profile.findIndex(([x]) => r < x);
  if (index < 1) return index === 0 ? 1 : 0;
  const [a, y] = profile[index - 1],
    [b, Y] = profile[index];
  return mix(y, Y, (r - a) / (b - a));
}

function siteHeight(u, v) {
  const base = grade(u, v);
  const edge = Math.min(u, 1 - u, v, 1 - v);
  const wallRidges =
    0.011 * Math.sin(45 * u + 34 * v) +
    0.014 * Math.sin(22 * u - 37 * v) +
    0.019 * Math.sin(13 * u + 21 * v);
  const wall = smooth((edge - 0.033 + wallRidges) / (0.076 + 0.021 * Math.sin(11 * u - 2.6 * v)));
  const ledge =
    wall * (2.97 + 0.81 * v + 0.84 * Math.sin(9.8 * u + 2.6 * v) + 0.49 * Math.sin(21 * u - 8 * v));
  // Crest centred on the mapped quadrangle; spreads are the former per-axis means, applied evenly.
  const x = (u - 0.5) / 0.4425,
    z = (v - 0.5) / 0.419;
  const angle = Math.atan2(z, x);
  let radial = 0.73 * Math.hypot(x, z) + 0.27 * Math.max(Math.abs(x), Math.abs(z));
  radial +=
    0.036 * Math.sin(angle * 5 + 0.8) +
    0.029 * Math.sin(angle * 8 - 0.6) +
    0.014 * Math.sin(angle * 13 + 0.42);
  const moisture = smooth((radial - 0.25) * 2.4) * smooth((1.15 - radial) * 5);
  const flow = angle + 0.077 * Math.sin(radial * 4.1 + angle * 2.85);
  const split = (a) => smooth((0.84 - Math.abs(Math.sin(a))) * 1.55);
  const gullies =
    split(flow * 6.5 + 0.65) * (0.28 + 0.4 * smooth(0.5 + 0.6 * Math.cos(angle - 1.04))) +
    split(flow * 10.5 - 2.7 * radial) * 0.4 +
    0.12 * Math.abs(Math.sin(flow * 19 - 2.9 * radial));
  const ragged =
    0.31 * Math.sin(u * 59 - v * 39) +
    0.21 * Math.sin(u * 73 + 109 * v) +
    0.093 * Math.sin(u * 201 + 71 * v);
  const terrace = ledge * (1 - 0.22 * gullies * wall);
  const mound =
    toe + (peak - toe) * heightCurve(radial) + ragged * moisture - gullies * moisture * 2.08;
  const atCrest = mound - 0.31 * Math.sin(8 * u - 11 * v) * smooth((0.62 - radial) * 2);
  const baseY = Math.max(base + terrace, atCrest);
  return (
    mix(base - 0.22, Math.min(peak + 0.12, baseY), smooth(edge / 0.065)) +
    0.26 * wall * (1 - smooth((radial - 0.7) * 5)) * Math.sin(77 * u + 45 * v)
  );
}

function weatheredCore(out, rank) {
  const size = [18, 39, 64, 92][rank];
  const grid = Array.from({ length: size + 1 }, (_, j) =>
    Array.from({ length: size + 1 }, (_, i) => {
      const u = i / size,
        v = j / size;
      return position(u, v, siteHeight(u, v));
    }),
  );
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const u = (i + 0.5) / size,
        v = (j + 0.5) / size;
      const edge = Math.min(u, v, 1 - u, 1 - v);
      const verts = [grid[j + 1][i], grid[j + 1][i + 1], grid[j][i + 1], grid[j][i]];
      const relief = Math.max(...verts.map((p) => p[1])) - Math.min(...verts.map((p) => p[1]));
      const survivingFace =
        relief * size > 35 &&
        edge > 0.044 &&
        edge < 0.145 &&
        ((v > 0.81 && u > 0.31 && u < 0.88) ||
          (u > 0.84 && v > 0.5 && v < 0.82) ||
          (u < 0.13 && v > 0.34 && v < 0.62));
      const texture = survivingFace ? 'adobe' : 'core';
      const c = survivingFace ? adobe : earth;
      const color = tone(
        c,
        0.96 +
          0.046 * Math.sin(29 * u - 11 * v) +
          0.05 * Math.sin(19 * u + 22 * v) +
          0.028 * noise(i, j),
      );
      if ((i + j) % 2) {
        tri(out, texture, verts[0], verts[1], verts[3], color);
        tri(out, texture, verts[1], verts[2], verts[3], color);
      } else {
        tri(out, texture, verts[0], verts[1], verts[2], color);
        tri(out, texture, verts[0], verts[2], verts[3], color);
      }
    }
}

function weatheredRubble(out, rank) {
  if (rank === 0) return;
  const samples = [0, 42, 116, 235][rank];
  for (let i = 0; i < samples; i++) {
    const side = i % 4;
    const drift = 0.035 + 0.094 * noise(i, 57);
    const q = 0.12 + 0.76 * noise(i, 81);
    const u = side === 0 ? q : side === 1 ? 1 - drift : side === 2 ? q : drift;
    const v = side === 0 ? drift : side === 1 ? q : side === 2 ? 1 - drift : q;
    const du = 0.0025 + 0.006 * noise(i, 11),
      dv = 0.0018 + 0.0039 * noise(i, 43);
    const ring = Array.from({ length: 5 }, (_, j) => {
      const t = (j * Math.PI * 2) / 5;
      const m = 0.86 + 0.21 * noise(i, j + 11);
      const x = u + du * Math.cos(t) * m,
        z = v + dv * Math.sin(t) * m;
      return [x, z, siteHeight(x, z) - 0.061];
    });
    const k = 0.076 + 0.18 * noise(i, 921);
    const top = position(u + 0.0017, v - 0.0009, siteHeight(u, v) + k);
    for (let j = 0; j < 5; j++) {
      const [x, z, y] = ring[j],
        [X, Z, Y] = ring[(j + 1) % 5];
      tri(
        out,
        'sherds',
        position(X, Z, Y),
        position(x, z, y),
        top,
        tone(rock, 0.91 + 0.11 * noise(i, j + 489)),
      );
    }
  }
}

function exposedFragments(out, rank) {
  if (rank < 2) return;
  // Short arranged lengths suggest only the adobe blocks still legible in the eroded toe.
  for (const { u0, u1, v, rows } of [
    { u0: 0.218, u1: 0.402, v: 0.864, rows: 3 },
    { u0: 0.481, u1: 0.678, v: 0.868, rows: 3 },
    { u0: 0.722, u1: 0.827, v: 0.877, rows: 2 },
    { u0: 0.173, u1: 0.248, v: 0.125, rows: 2 },
  ]) {
    const width = u1 - u0,
      steps = Math.ceil(width / 0.017);
    for (let row = 0; row < rows; row++) {
      const d = v + (v > 0.5 ? -1 : 1) * 0.0019 * row;
      for (let i = 0; i < steps; i++) {
        if (noise(i, row + 12) < 0.25) continue;
        const a = u0 + (i * width) / steps + 0.0015 * noise(i, row);
        const b = Math.min(u1, a + 0.0118 + 0.003 * noise(i, row + 19));
        const y = siteHeight((a + b) / 2, d) - 0.28 - 0.14 * row;
        const Y = y + 0.11 + 0.06 * noise(i, row + 134);
        const o = v > 0.5 ? 0.009 : -0.009;
        const x = position(a, d + o, y),
          z = position(b, d + o, y);
        const q = position(a, d + o * 0.65, Y),
          t = position(b, d + o * 0.65, Y);
        if (v > 0.5) quad4(out, 'adobe', x, z, t, q, tone(adobe, 0.92 + 0.15 * noise(i, row + 93)));
        else quad4(out, 'adobe', z, x, q, t, tone(adobe, 0.92 + 0.15 * noise(i, row + 93)));
      }
    }
  }
}

function build(out, rank) {
  weatheredCore(out, rank);
  weatheredRubble(out, rank);
  exposedFragments(out, rank);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
