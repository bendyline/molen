import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../veresk-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  arch: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  gravel: { slot: 'roof', graph: 'gravel', roughness: 0.99 },
  bedrock: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
};
const sandstone = rgb('aba08a'),
  pale = rgb('b8aa8e'),
  dark = rgb('877d65'),
  gold = rgb('a59c83');
const limestone = rgb('9f9179'),
  black = rgb('4b4c48'),
  rust = rgb('6f6257'),
  wood = rgb('8f8974'),
  gravel = rgb('817970');
const stoneColors = [
  limestone,
  rgb('a69982'),
  rgb('a1957a'),
  rgb('827961'),
  rgb('9e8f75'),
  rgb('9e947f'),
];
const [left, right] = plan.deckExtents,
  halfSpan = plan.archSpan * 0.5;
const radius = (halfSpan * halfSpan + plan.archRise * plan.archRise) / (2 * plan.archRise);
const originY = plan.archCrown - radius;
const arcX = Math.asin(halfSpan / radius);
const deckBottom = -0.72,
  trackHalf = plan.standardGauge * 0.5;
const mix = (a, b, u) => a + (b - a) * u;
const d3 = (a, b) => a.map((v, i) => v - b[i]);
const shifted = (a, d, s) => a.map((v, i) => v + d[i] * s);
const tint = (color, k) => color.map((v) => v * k);
const railSegment = (x) => {
  const line = plan.railPlan;
  let i = 1;
  while (i < line.length - 1 && line[i][0] < x) i++;
  const [a, b] = [line[i - 1], line[i]];
  const slope = (b[1] - a[1]) / (b[0] - a[0]);
  return [a[1] + slope * (x - a[0]), slope];
};
const P = (x, y, v = 0) => [x, y, railSegment(x)[0] + v];
const railPoint = (x, y, side) => P(x, y, side * trackHalf * Math.hypot(1, railSegment(x)[1]));
const archPosition = (a, thickness = 0) => [
  Math.sin(a) * (radius + thickness),
  originY + Math.cos(a) * (radius + thickness),
];
const lowest = -25.25;
const intrados = (x) => originY + Math.sqrt(Math.max(radius * radius - x * x, 0));
const extrados = (x) => {
  if (Math.abs(x) >= halfSpan) return lowest;
  const edge = 1.63 + 1.22 * (x / halfSpan) ** 2;
  return Math.min(deckBottom - 0.06, intrados(x) + edge);
};
const lodes = [
  { curve: 12, open: 3, coping: 0, span: 0, posts: 0, stays: 0 },
  { curve: 24, open: 6, coping: 1, span: 0, posts: 0, stays: 1 },
  { curve: 36, open: 8, coping: 2, span: 2, posts: 3.6, stays: 2 },
  { curve: 60, open: 13, coping: 3, span: 3, posts: 2.15, stays: 3 },
];
const openingCenters = [-49.15, -42.4, -35.65, -28.9, -22.15, 24.05, 30.8, 37.55, 44.3, 51.05];
const openingHalf = 2.43;
const portals = openingCenters.map((x) => ({ x, radius: openingHalf, base: -4.24, span: 1.66 }));
const archLevel = (a, x) =>
  a.base + Math.sqrt(Math.max(0, 1 - ((x - a.x) / a.radius) ** 2)) * a.span;
const rnd = (i, offset = 0) => ((i * 137 + offset * 367 + 229) % 1009) / 1008;

function beam(out, slot, a, b, w, h, color) {
  const forward = normalize(d3(b, a));
  const axis = Math.abs(forward[1]) < 0.92 ? [0, 1, 0] : [0, 0, 1];
  const sideways = normalize(cross(axis, forward)),
    up = cross(forward, sideways);
  const A = [-1, 1].flatMap((i) =>
    [-1, 1].map((j) => shifted(shifted(a, sideways, (i * w) / 2), up, (j * h) / 2)),
  );
  const B = [-1, 1].flatMap((i) =>
    [-1, 1].map((j) => shifted(shifted(b, sideways, (i * w) / 2), up, (j * h) / 2)),
  );
  for (const [i, j] of [
    [0, 2],
    [2, 3],
    [3, 1],
    [1, 0],
  ])
    quad4(out, slot, A[i], A[j], B[j], B[i], color);
}
const stations = (config) => {
  const sorted = Array.from({ length: config.curve + 1 }, (_, i) =>
    mix(left, right, i / config.curve),
  );
  sorted.push(-halfSpan, halfSpan, ...plan.railPlan.map((p) => p[0]));
  for (const a of portals)
    for (let i = 0; i <= config.open; i++)
      sorted.push(mix(a.x - a.radius, a.x + a.radius, i / config.open));
  return sorted.sort((a, b) => a - b).filter((a, i, L) => i === 0 || a - L[i - 1] > 0.00008);
};
function crossBand(out, slot, x0, x1, y0, y1, Y0, Y1, half, color, closed = false) {
  const lowA = P(x0, y0, -half),
    lowB = P(x1, y1, -half),
    highA = P(x0, Y0, -half),
    highB = P(x1, Y1, -half);
  const lowC = P(x0, y0, half),
    lowD = P(x1, y1, half),
    highC = P(x0, Y0, half),
    highD = P(x1, Y1, half);
  quad4(out, slot, lowB, lowA, highA, highB, color);
  quad4(out, slot, lowC, lowD, highD, highC, color);
  if (closed) {
    quad4(out, slot, highA, highC, highD, highB, color);
    quad4(out, slot, lowA, lowB, lowD, lowC, color);
  }
}
function barrel(out, config) {
  const steps = config.curve + 2;
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps,
      t1 = (i + 1) / steps;
    const a = mix(-arcX, arcX, t0),
      b = mix(-arcX, arcX, t1);
    const scale0 = a / arcX,
      scale1 = b / arcX;
    const thickness = (f) => 1.61 + 1.16 * f * f;
    const [x, y] = archPosition(a),
      [X, Y] = archPosition(b);
    const [u, v] = archPosition(a, thickness(scale0)),
      [U, V] = archPosition(b, thickness(scale1));
    const h = 0.5 * mix(4.4, 6.0, scale0 * scale0),
      j = 0.5 * mix(4.4, 6.0, scale1 * scale1);
    const color = tint(pale, 0.92 + rnd(i) * 0.135);
    quad4(out, 'arch', P(x, y, h), P(X, Y, j), P(U, V, j), P(u, v, h), color);
    quad4(out, 'arch', P(X, Y, -j), P(x, y, -h), P(u, v, -h), P(U, V, -j), color);
    quad4(out, 'masonry', P(x, y, -h), P(X, Y, -j), P(X, Y, j), P(x, y, h), dark);
    if (config.coping >= 2) {
      for (const s of [-1, 1])
        quad4(
          out,
          'arch',
          P(x, y + 0.11, s * (h + 0.041)),
          P(X, Y + 0.11, s * (j + 0.041)),
          P(X, Y + 0.32, s * (j + 0.041)),
          P(x, y + 0.32, s * (h + 0.041)),
          tint(pale, 0.95 + rnd(i, 1) * 0.07),
        );
    }
  }
}
function spandrels(out, config) {
  const xx = stations(config),
    width = 2.22;
  for (let i = 1; i < xx.length; i++) {
    const a = xx[i - 1],
      b = xx[i],
      x = (a + b) * 0.5;
    const opening = portals.find((p) => Math.abs(x - p.x) < p.radius);
    if (!opening) {
      crossBand(
        out,
        'masonry',
        a,
        b,
        extrados(a),
        extrados(b),
        deckBottom,
        deckBottom,
        width,
        tint(sandstone, 0.95 + rnd(i, 3) * 0.083),
      );
    } else {
      const lo = archLevel(opening, a),
        hi = archLevel(opening, b);
      crossBand(out, 'masonry', a, b, lo, hi, deckBottom, deckBottom, width, sandstone);
      quad4(
        out,
        'masonry',
        P(a, lo, -width),
        P(b, hi, -width),
        P(b, hi, width),
        P(a, lo, width),
        dark,
      );
      if (config.coping >= 1) {
        quad4(
          out,
          'arch',
          P(a, lo, width + 0.025),
          P(b, hi, width + 0.025),
          P(b, hi + 0.36, width + 0.025),
          P(a, lo + 0.36, width + 0.025),
          gold,
        );
        quad4(
          out,
          'arch',
          P(b, hi, -width - 0.025),
          P(a, lo, -width - 0.025),
          P(a, lo + 0.36, -width - 0.025),
          P(b, hi + 0.36, -width - 0.025),
          gold,
        );
      }
    }
    crossBand(out, 'arch', a, b, deckBottom, deckBottom, -0.15, -0.15, 2.7, pale);
    quad4(
      out,
      'gravel',
      P(a, -0.14, -2.7),
      P(a, -0.14, 2.7),
      P(b, -0.14, 2.7),
      P(b, -0.14, -2.7),
      gravel,
    );
    if (config.coping >= 1) {
      crossBand(out, 'arch', a, b, -0.32, -0.32, -0.15, -0.15, 2.77, pale);
      crossBand(out, 'rail', a, b, 0.86, 0.86, 0.918, 0.918, 2.56, black);
    }
    if (config.span) {
      for (const side of [-1, 1]) {
        beam(out, 'rail', railPoint(a, 0.09, side), railPoint(b, 0.09, side), 0.064, 0.12, rust);
        beam(out, 'rail', railPoint(a, 0.14, side), railPoint(b, 0.14, side), 0.075, 0.052, black);
      }
    }
  }
  for (const { x, radius } of portals)
    for (const side of [-1, 1]) {
      const s = x + side * radius,
        y = extrados(s),
        top = archLevel({ x, radius, base: -4.24, span: 1.66 }, s);
      if (y >= top) continue;
      const p = P(s, y, -width),
        q = P(s, y, width),
        a = P(s, top, -width),
        b = P(s, top, width);
      quad4(out, 'masonry', ...(side < 0 ? [q, p, a, b] : [p, q, b, a]), dark);
    }
  if (config.posts) {
    for (let x = left + 0.52; x < right - 0.51; x += config.posts)
      for (const side of [-1, 1]) {
        beam(out, 'rail', P(x, -0.14, side * 2.57), P(x, 0.924, side * 2.57), 0.043, 0.053, black);
        if (config.coping >= 3)
          beam(
            out,
            'rail',
            P(x, 0.478, side * 2.57),
            P(Math.min(x + config.posts, right), 0.478, side * 2.57),
            0.036,
            0.039,
            black,
          );
      }
    for (let x = left + 0.31; x < right; x += config.span === 3 ? 0.68 : 1.29)
      beam(
        out,
        'timber',
        P(x, -0.04, -1.27),
        P(x, -0.04, 1.27),
        0.19,
        0.13,
        tint(wood, 0.79 + rnd(Math.floor(x - left)) * 0.29),
      );
  }
}
function abutment(out, west) {
  const role = west
    ? [
        { x: -47.8, y: -27.4 },
        { x: -40.0, y: -28.1 },
        { x: -33.0, y: -29.6 },
      ]
    : [
        { x: 32.1, y: -40.7 },
        { x: 46.8, y: -51.15 },
        { x: 54.1, y: -47.25 },
        { x: right, y: -43.25 },
      ];
  const top = (x) => (Math.abs(x) < 36 ? -22.35 : -24.62);
  for (let i = 1; i < role.length; i++) {
    const a = role[i - 1],
      b = role[i];
    crossBand(
      out,
      'masonry',
      a.x,
      b.x,
      a.y,
      b.y,
      top(a.x),
      top(b.x),
      3.01,
      tint(limestone, 0.94 + rnd(i) * 0.14),
      true,
    );
  }
  for (const p of [role[0], role.at(-1)]) {
    const [lo, hi] = [p.y, top(p.x)];
    const a = P(p.x, lo, -3.01),
      b = P(p.x, lo, 3.01),
      c = P(p.x, hi, 3.01),
      d = P(p.x, hi, -3.01);
    quad4(out, 'masonry', a, b, c, d, stoneColors[west ? 0 : 2]);
  }
}
function falsework(out, config) {
  if (!config.stays) return;
  const baseX = [-25.4, -14.8, 13.35, 24.25],
    height = [-39.9, -45.5, -63.2, -58.5],
    frames = [-2.05, 2.05];
  const capY = -23.99;
  for (const z of frames) {
    const timber = 0.32;
    beam(out, 'timber', P(-27.5, capY, z), P(26.1, capY, z), 0.52, 0.51, wood);
    for (const [i, x] of baseX.entries()) {
      beam(
        out,
        'timber',
        P(x, height[i], z),
        P(x, capY, z),
        timber,
        0.38,
        tint(wood, 0.93 + i * 0.035),
      );
    }
    for (const [a, b] of [
      [0, 1],
      [2, 3],
    ]) {
      const low = Math.max(height[a], height[b]) + 1.15;
      const step = (y, next) => {
        beam(out, 'timber', P(baseX[a], y, z), P(baseX[b], y, z), 0.24, 0.29, tint(wood, 0.94));
        beam(out, 'timber', P(baseX[a], y, z), P(baseX[b], next, z), 0.25, 0.28, wood);
        if (config.stays >= 2)
          beam(
            out,
            'timber',
            P(baseX[b], y, z),
            P(baseX[a], next, z),
            0.22,
            0.24,
            tint(wood, 0.88),
          );
      };
      const sections = config.stays === 1 ? 1 : a === 0 ? 3 : 4;
      for (let i = 0; i < sections; i++) {
        const y = mix(low, capY, i / sections),
          u = mix(low, capY, (i + 1) / sections);
        step(y, u);
      }
    }
  }
  if (config.stays >= 2) {
    for (const x of baseX)
      beam(out, 'timber', P(x, capY, -2.05), P(x, capY, 2.05), 0.28, 0.29, wood);
  }
}

function sandstoneBench(out, index) {
  const small = index === 0;
  const rows = small ? [0, 2, 4, 6, 8, 11] : plan.northeastBench.map((_, i) => i);
  const columns = small ? [0, 2, 4, 6, 8] : plan.northeastBench[0].map((_, i) => i);
  const rock = plan.northeastBench;
  for (let i = 1; i < rows.length; i++)
    for (let j = 1; j < columns.length; j++) {
      const [a, b, c, d] = [
        [i - 1, j - 1],
        [i - 1, j],
        [i, j],
        [i, j - 1],
      ].map(([u, v]) => rock[rows[u]][columns[v]]);
      const color = tint(
        stoneColors[(i * 31 + j * 17) % stoneColors.length],
        0.91 + rnd(i, j) * 0.12,
      );
      tri(out, 'bedrock', a, b, c, color);
      tri(out, 'bedrock', a, c, d, tint(color, 0.98 + rnd(j, i) * 0.05));
    }
}
function northRail(out, config) {
  const route = plan.approachProfile;
  for (let i = 1; i < route.length; i++) {
    const [a, h, u] = route[i - 1],
      [b, k, v] = route[i];
    const f = (x, y, z, side) => [x, y, z + side];
    const half = 1.78;
    const station = (t, z, lift) => [mix(a, b, t), mix(h, k, t) + lift, mix(u, v, t) + z];
    quad4(
      out,
      'gravel',
      f(a, h - 0.2, u, -half),
      f(a, h - 0.2, u, half),
      f(b, k - 0.2, v, half),
      f(b, k - 0.2, v, -half),
      gravel,
    );
    quad4(
      out,
      'gravel',
      f(a, h - 0.39, u, -half),
      f(a, h - 0.2, u, -half),
      f(b, k - 0.2, v, -half),
      f(b, k - 0.39, v, -half),
      gravel,
    );
    quad4(
      out,
      'gravel',
      f(a, h - 0.2, u, half),
      f(a, h - 0.39, u, half),
      f(b, k - 0.39, v, half),
      f(b, k - 0.2, v, half),
      gravel,
    );
    if (config.span) {
      const offset = trackHalf * Math.hypot(1, (v - u) / (b - a));
      for (const side of [-1, 1]) {
        beam(
          out,
          'rail',
          station(0, side * offset, 0.03),
          station(1, side * offset, 0.03),
          0.064,
          0.12,
          rust,
        );
        beam(
          out,
          'rail',
          station(0, side * offset, 0.08),
          station(1, side * offset, 0.08),
          0.075,
          0.052,
          black,
        );
      }
      const ties = Math.floor((b - a) / (config.span === 3 ? 0.68 : 1.29));
      for (let t = 0; t < ties; t++) {
        const along = (t + 0.5) / ties;
        beam(
          out,
          'timber',
          station(along, -1.27, -0.1),
          station(along, 1.27, -0.1),
          0.19,
          0.13,
          wood,
        );
      }
    }
  }
}
function build(out, index) {
  const config = lodes[index];
  sandstoneBench(out, index);
  barrel(out, config);
  spandrels(out, config);
  abutment(out, true);
  abutment(out, false);
  falsework(out, config);
  northRail(out, config);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['bedrock'], grade: -64, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['bedrock'], grade: -64, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['bedrock'], grade: -64 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['bedrock'], grade: -64 });
export const buildMaster = buildCloseup;
