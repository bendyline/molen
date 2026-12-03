import { readFileSync } from 'node:fs';
import {
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const surface = (slot, graph) => ({ slot, graph, tint: 'multiply' });
export const surfaces = {
  stone: surface('foundation', 'stone_limestone_weathered'),
  iron: surface('trim', 'metal_painted'),
  rail: surface('roof', 'metal_painted'),
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.44, metallic: 0.05 },
};
const tone = {
  stone: rgb('b1aaa0'),
  sill: rgb('ccc6b6'),
  iron: rgb('dfdfd2'),
  raised: rgb('eae9dd'),
  glass: ['768589', '748782', '7c898b', '7a8788', '76867e', '82908d', '85918c', '748480'].map(rgb),
  door: rgb('596969'),
  vent: rgb('788182'),
};
const { longitudinal, pondFront } = site.axes;
const { naveStations, wingStations, centralWidth, wingWidth, foundationBottom, sillElevation } =
  site.fit;
const [westEnd, westCap, eastCap, eastEnd] = wingStations;
const [naveWest, naveEast] = naveStations;
const center = (naveEast + naveWest) * 0.5;
const naveHalf = (naveEast - naveWest) * 0.5;
const centralHeight = site.roofDimensionsM.main;
const wingHeight = site.roofDimensionsM.wing;
const lowerRidge = wingHeight - 0.59;
const p = ([u, y, v]) => [
  u * longitudinal[0] + v * pondFront[0],
  y,
  u * longitudinal[1] + v * pondFront[1],
];
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const units = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((n) => n / length);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const difference = (a, b) => a.map((n, i) => n - b[i]);
const lerp = (a, b, t) => a + (b - a) * t;
const steps = (a, b, count) => Array.from({ length: count + 1 }, (_, i) => lerp(a, b, i / count));

function outward(points, expect) {
  const [a, b, c] = points;
  const n = cross(difference(b, a), difference(c, a));
  return n.reduce((sum, value, i) => sum + value * expect[i], 0) > 0 ? points : points.toReversed();
}
function surfaceFace(out, slot, points, normal, color) {
  // The pond-facing basis is reflected relative to the model's east/south axes.
  const world = outward(points, normal).toReversed().map(p);
  if (world.length === 3) tri(out, slot, ...world, color);
  else quad4(out, slot, ...world, color);
}
function bias(points, n, amount) {
  return points.map((point) => point.map((v, i) => v + n[i] * amount));
}
function band(out, slot, points, n, offset, amount, edge, color) {
  const [a, b, c, d] = points;
  const dir = edge === 'longitudinal' ? [a, b, d, c] : [a, d, b, c];
  const [x, y, w, z] = dir;
  const width = Math.max(0.004, Math.hypot(...difference(w, x)));
  const t = Math.min(0.52, amount / width);
  const shape = [x, y, mix(y, z, t), mix(x, w, t)];
  surfaceFace(out, slot, bias(shape, n, offset), n, color);
}
function pane(out, points, n, column, row, tier, frameX = true, frameY = true) {
  const color = tone.glass[(column * 3 + row * 5 + ((column + row) % 3)) % tone.glass.length];
  surfaceFace(out, 'glazing', points, n, color);
  const size = [0.155, 0.115, 0.071, 0.052][tier];
  if (frameX) band(out, 'iron', points, n, 0.027, size, 'circumferential', tone.iron);
  if (frameY) band(out, 'rail', points, n, 0.042, size * 0.76, 'longitudinal', tone.raised);
  if (tier >= 2) {
    const [a, b, c, d] = points;
    const vertical = tier === 2 ? [0.5] : [0.25, 0.5, 0.75];
    for (const u of vertical)
      band(
        out,
        'iron',
        [mix(a, b, u), b, c, mix(d, c, u)],
        n,
        0.037,
        0.023,
        'circumferential',
        tone.iron,
      );
    band(
      out,
      'rail',
      [mix(a, d, 0.5), mix(b, c, 0.5), c, d],
      n,
      0.053,
      0.017,
      'longitudinal',
      tone.raised,
    );
  }
}

// Each row is a quarter of a rounded rectangle at a measured roof station height.
function roundedOutline(uSize, vSize, radius, sideDiv, arcDiv) {
  const result = [];
  for (const [i, [sx, sz]] of [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].entries()) {
    const corner = [sx * (uSize - radius), sz * (vSize - radius)];
    for (let j = 0; j < arcDiv; j++) {
      const a = (i + j / arcDiv) * Math.PI * 0.5;
      result.push([corner[0] + radius * Math.cos(a), corner[1] + radius * Math.sin(a)]);
    }
    const startAngle = (i + 1) * Math.PI * 0.5;
    const a = [
      corner[0] + radius * Math.cos(startAngle),
      corner[1] + radius * Math.sin(startAngle),
    ];
    const b = i % 2 === 0 ? [-a[0], a[1]] : [a[0], -a[1]];
    const count = i % 2 === 0 ? sideDiv : Math.max(1, Math.round(sideDiv * 0.38));
    for (let k = 0; k < count; k++) result.push(mix(a, b, k / count));
  }
  return result;
}
function roofRing(u, v, corner, y, detail, corners) {
  return roundedOutline(u, v, corner, detail, corners).map(([a, b]) => [a + center, y, b]);
}
function nave(out, tier) {
  const sides = [3, 5, 10, 16][tier],
    corners = [1, 2, 3, 4][tier];
  const levels = [
    [sillElevation, naveHalf, centralWidth * 0.5, 0.18],
    [2.2, naveHalf, centralWidth * 0.5 - 0.04, 0.28],
    [4.35, naveHalf - 0.035, centralWidth * 0.5 - 0.38, 0.54],
    [6.6, naveHalf - 0.085, 14, 0.73],
    [8.44, naveHalf - 0.13, 11.65, 0.76],
    [lowerRidge, naveHalf - 0.19, 8.27, 0.68],
    [10.63, naveHalf - 0.22, 8.25, 1.1],
    [13.25, 20.4, 8.02, 2.0],
    [15.83, 19.05, 7.49, 2.9],
    [17.87, 16.38, 6.38, 3.5],
    [19.32, 12.67, 4.32, 2.58],
    [centralHeight - 0.61, 9.0, 1.9, 1.52],
    [centralHeight, 8.88, 1.72, 1.4],
  ];
  const selected =
    tier === 0
      ? [0, 2, 4, 5, 7, 9, 11, 12]
      : tier === 1
        ? [0, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12]
        : levels.map((_, i) => i);
  const rows = selected.map((i) => {
    const [y, u, v, r] = levels[i];
    return roofRing(u, v, r, y, sides, corners);
  });
  for (let j = 1; j < rows.length; j++) {
    const lower = rows[j - 1],
      upper = rows[j];
    for (let i = 0; i < lower.length; i++) {
      const k = (i + 1) % lower.length;
      const q = [lower[i], lower[k], upper[k], upper[i]];
      const radial = units([
        lower[i][0] + lower[k][0] - 2 * center,
        j > 1 ? 0.4 : 0.02,
        lower[i][2] + lower[k][2],
      ]);
      pane(out, q, radial, i, j, tier, tier > 0 || i % 2 === 0, tier > 0 || j === 2 || j === 5);
    }
  }
  const rim = rows.at(-1),
    crest = [center, centralHeight, 0];
  for (const [i, a] of rim.entries())
    surfaceFace(out, 'glazing', [a, rim[(i + 1) % rim.length], crest], [0, 1, 0], tone.vent);
}

function wing(out, tier, sign) {
  const cap = sign > 0 ? eastCap : westCap;
  const tip = sign > 0 ? eastEnd : westEnd;
  const start = (sign > 0 ? naveEast : naveWest) - sign * 0.12;
  const line = [
    ...steps(start, cap, [3, 6, 14, 24][tier]),
    ...steps(cap, tip, [3, 6, 8, 12][tier]).slice(1),
  ];
  const samples = [7, 12, 20, 28][tier];
  const width = wingWidth * 0.5;
  const sample = (u, angle) => {
    const s = Math.max(0, (u - cap) / (tip - cap));
    const envelope = Math.sqrt(Math.max(0.00072, 1 - s * s));
    const y = sillElevation + (lowerRidge - sillElevation) * Math.sin(angle) * envelope;
    return [u, y, Math.cos(angle) * width * envelope];
  };
  const angles = steps(0, Math.PI, samples);
  for (let i = 1; i < line.length; i++)
    for (let j = 1; j < angles.length; j++) {
      const a = line[i - 1],
        b = line[i],
        ang = angles[j - 1],
        next = angles[j];
      const q = [sample(a, ang), sample(b, ang), sample(b, next), sample(a, next)];
      const mid = (ang + next) * 0.5,
        ext = Math.max(0, ((a + b) * 0.5 - cap) / (tip - cap));
      const n = units([ext * sign, Math.sin(mid), Math.cos(mid)]);
      pane(out, q, n, i, j, tier, true, tier > 0 || j % 3 === 0);
    }
  const end = angles.map((a) => sample(tip, a)),
    foot = [tip, sillElevation, 0];
  for (let j = 1; j < end.length; j++)
    surfaceFace(out, 'glazing', [end[j - 1], end[j], foot], [sign, 0, 0], tone.vent);
  const row = steps(start, cap + sign * 1.4, [2, 4, 8, 12][tier]);
  const half = 1.71,
    h = lowerRidge - 0.46;
  for (let i = 1; i < row.length; i++) {
    const a = row[i - 1],
      b = row[i];
    for (const d of [-1, 1]) {
      const q = [
        [a, h, d * half],
        [b, h, d * half],
        [b, wingHeight, d * half * 0.88],
        [a, wingHeight, d * half * 0.88],
      ];
      pane(out, q, [0, 0.15, d], i, 4, tier, true, true);
    }
    surfaceFace(
      out,
      'glazing',
      [
        [a, wingHeight, -1.5],
        [b, wingHeight, -1.5],
        [b, wingHeight, 1.5],
        [a, wingHeight, 1.5],
      ],
      [0, 1, 0],
      tone.vent,
    );
  }
  const endRidge = row.at(-1);
  surfaceFace(
    out,
    'glazing',
    [
      [endRidge, h, -half],
      [endRidge, h, half],
      [endRidge, wingHeight, 1.5],
      [endRidge, wingHeight, -1.5],
    ],
    [sign, 0, 0],
    tone.vent,
  );
}

function portal(out, tier, sign) {
  // Shallow barrel hood and glazed arched head on each long-side entrance.
  const centerU = -0.78,
    radius = 1.94,
    base = sillElevation,
    y = 5.15;
  const v = (centralWidth * 0.5 + 0.18) * sign;
  const inner = v - sign * 1.18;
  const outer = v + sign * 0.39;
  const angles = steps(0, Math.PI, [5, 7, 12, 16][tier]);
  const arch = (a, dist, r = radius) => [centerU + Math.cos(a) * r, y + Math.sin(a) * r, dist];
  const facePoints = angles.map((a) => arch(a, outer));
  const n = [0, 0, sign];
  surfaceFace(
    out,
    'glazing',
    [
      [centerU - radius, base, outer],
      [centerU + radius, base, outer],
      [centerU + radius, y, outer],
      [centerU - radius, y, outer],
    ],
    n,
    tone.door,
  );
  for (let i = 1; i < angles.length; i++) {
    const a = angles[i - 1],
      b = angles[i];
    surfaceFace(
      out,
      'glazing',
      [facePoints[i - 1], facePoints[i], [centerU, y, outer]],
      n,
      tone.door,
    );
    surfaceFace(
      out,
      'glazing',
      [arch(a, inner), arch(a, outer), arch(b, outer), arch(b, inner)],
      [Math.cos((a + b) / 2), Math.sin((a + b) / 2), 0],
      tone.glass[i % tone.glass.length],
    );
    surfaceFace(
      out,
      'iron',
      [
        arch(a, outer + sign * 0.022),
        arch(b, outer + sign * 0.022),
        arch(b, outer + sign * 0.022, radius + 0.11),
        arch(a, outer + sign * 0.022, radius + 0.11),
      ],
      n,
      tone.raised,
    );
  }
  const postCount = [3, 4, 6, 8][tier];
  for (const at of steps(centerU - radius, centerU + radius, postCount)) {
    const tip = y + Math.sqrt(Math.max(0, radius * radius - (at - centerU) * (at - centerU)));
    if (tier === 0) {
      const d = outer + sign * 0.05;
      surfaceFace(
        out,
        'iron',
        [
          [at - 0.055, base, d],
          [at + 0.055, base, d],
          [at + 0.055, tip, d],
          [at - 0.055, tip, d],
        ],
        n,
        tone.raised,
      );
    } else
      tube(
        out,
        'iron',
        p([at, base, outer + sign * 0.042]),
        p([at, tip, outer + sign * 0.042]),
        tier > 1 ? 0.047 : 0.065,
        tone.raised,
        4,
      );
  }
  for (const h of tier === 0 ? [] : [base + 0.29, base + 2.22, base + 4.27, y]) {
    tube(
      out,
      'iron',
      p([centerU - radius, h, outer + sign * 0.045]),
      p([centerU + radius, h, outer + sign * 0.045]),
      0.055,
      tone.raised,
      4,
    );
  }
  for (const d of [-1, 1]) {
    const u = centerU + d * radius;
    surfaceFace(
      out,
      'glazing',
      [
        [u, base, inner],
        [u, base, outer],
        [u, y, outer],
        [u, y, inner],
      ],
      [d, 0, 0],
      tone.door,
    );
  }
}
function build(out, tier) {
  extrude(out, 'stone', site.outline, foundationBottom, sillElevation - 0.055, tone.stone, {
    top: false,
  });
  extrude(out, 'stone', site.outline, sillElevation - 0.055, sillElevation + 0.045, tone.sill, {
    top: false,
  });
  nave(out, tier);
  wing(out, tier, -1);
  wing(out, tier, 1);
  for (const side of [-1, 1]) portal(out, tier, side);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
