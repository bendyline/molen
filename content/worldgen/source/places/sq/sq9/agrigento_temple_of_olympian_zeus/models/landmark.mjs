/** Published five-step basement of the Temple of Olympian Zeus at Agrigento, with generic fallen stone. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.93),
  exposed: surface('wall', 'stone_limestone_weathered', 0.98),
};

const tone = palette({
  warm: 'c3a87d',
  pale: 'd0bd9b',
  honey: 'bfa276',
  buff: 'b6a186',
  dark: 'ac9e89',
  coarse: 'b4a38b',
});
const grade = floorSampler({
  origin: controls.grade.origin,
  stepMeters: controls.grade.spacing,
  heightsMeters: controls.grade.samples,
  modelDatumElevationMeters: 0,
});
const value = (seed, lane) => {
  const a = Math.imul(seed + 33511, 2954047) ^ Math.imul(lane + 817, 18839419);
  return ((Math.imul(a ^ (a >>> 14), 95132643) ^ (a >>> 8)) >>> 0) / 4294967295;
};
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// Platform frame: a runs along the long axis (east-north-east), b across it (south-south-east).
const platform = controls.platform;
const bearing = (platform.axisDegrees * Math.PI) / 180;
const U = [Math.cos(bearing), Math.sin(bearing)],
  V = [-U[1], U[0]];
const halfL = platform.lengthMeters / 2,
  halfW = platform.widthMeters / 2;
const at = (a, b) => [
  platform.centre[0] + a * U[0] + b * V[0],
  platform.centre[1] + a * U[1] + b * V[1],
];
const toFrame = ([x, z]) => {
  const dx = x - platform.centre[0],
    dz = z - platform.centre[1];
  return [dx * U[0] + dz * U[1], dx * V[0] + dz * V[1]];
};
const rise = platform.stepRiseMeters,
  tread = platform.stepTreadMeters,
  steps = platform.steps;
const band = (steps - 1) * tread + platform.stylobateMeters;
const footing = -0.25;
// Cross-section from the outer foot over the five steps to the inner face: [inset, height].
const profile = [[0, footing]];
for (let k = 0; k < steps; k++) {
  profile.push([k * tread, (k + 1) * rise]);
  profile.push([k < steps - 1 ? (k + 1) * tread : band, (k + 1) * rise]);
}
profile.push([band, footing]);

const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const inset = ([sa, sb], d) => [sa * (halfL - d), sb * (halfW - d)];
const edges = corners.map((start, i) => {
  const end = corners[(i + 1) % 4];
  const [a0, b0] = inset(start, 0),
    [a1, b1] = inset(end, 0);
  const length = Math.hypot(a1 - a0, b1 - b0);
  const along = [(a1 - a0) / length, (b1 - b0) / length];
  // Inward normal in the platform frame, then in model x/z.
  const inwardFrame = [-along[1], along[0]];
  const inward = [
    inwardFrame[0] * U[0] + inwardFrame[1] * V[0],
    inwardFrame[0] * U[1] + inwardFrame[1] * V[1],
  ];
  const tangent = [along[0] * U[0] + along[1] * V[0], along[0] * U[1] + along[1] * V[1]];
  return { start, end, length, along, inward, tangent };
});

// Mapped paths stay open: rim intervals and stones are omitted where a path crosses.
const routePoints = controls.routes.flatMap(({ points }) =>
  points.slice(1).flatMap((q, i) => {
    const p = points[i];
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.5));
    return Array.from({ length: n + 1 }, (_, k) => [
      mix(p[0], q[0], k / n),
      mix(p[1], q[1], k / n),
    ]);
  }),
);
const clearance = platform.routeClearanceMeters;
const nearRoute = ([x, z], radius) =>
  routePoints.some(([px, pz]) => Math.hypot(px - x, pz - z) < radius);

// Where a path runs across the rim, the rim is broken along the crossing. A path that follows
// the band for a long way breaks it only where it enters and leaves.
const insetOf = ([a, b]) => Math.min(halfL - Math.abs(a), halfW - Math.abs(b));
const edgeOf = ([a, b]) =>
  halfL - Math.abs(a) < halfW - Math.abs(b)
    ? a > 0
      ? [1, b + halfW]
      : [3, halfW - b]
    : b < 0
      ? [0, a + halfL]
      : [2, halfL - a];
const gaps = [[], [], [], []];
for (const { points } of controls.routes) {
  const dense = points.slice(1).flatMap((q, i) => {
    const p = points[i];
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.25));
    return Array.from({ length: n }, (_, k) =>
      toFrame([mix(p[0], q[0], k / n), mix(p[1], q[1], k / n)]),
    );
  });
  dense.push(toFrame(points.at(-1)));
  const inBand = dense.map((p) => {
    const d = insetOf(p);
    return d >= -clearance && d <= band + clearance;
  });
  for (let i = 0; i < dense.length; ) {
    if (!inBand[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < dense.length && inBand[j + 1]) j++;
    const run = dense.slice(i, j + 1).map(edgeOf);
    const byEdge = [0, 1, 2, 3].map((e) => run.filter(([k]) => k === e).map(([, s]) => s));
    for (const [e, list] of byEdge.entries()) {
      if (!list.length) continue;
      const lo = Math.min(...list),
        hi = Math.max(...list);
      if (hi - lo <= 12) gaps[e].push([lo - clearance, hi + clearance]);
      else {
        const ends = [list[0], list.at(-1)];
        for (const s of ends) gaps[e].push([s - clearance, s + clearance]);
      }
    }
    i = j + 1;
  }
}

function oriented(out, slot, a, b, c, want, color) {
  const n = [
    (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]),
    (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
  ];
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) tri(out, slot, a, c, b, color);
  else tri(out, slot, a, b, c, color);
}

function rim(out, tier) {
  const spacing = [8, 4, 2, 2][tier];
  const counts = edges.map((edge) => Math.max(1, Math.ceil(edge.length / spacing)));
  // Interval j of an edge is kept unless it overlaps a path crossing.
  const keptByEdge = edges.map((edge, e) =>
    Array.from({ length: counts[e] }, (_, j) => {
      const s0 = (edge.length * j) / counts[e],
        s1 = (edge.length * (j + 1)) / counts[e];
      return !gaps[e].some(([lo, hi]) => hi > s0 && lo < s1);
    }),
  );
  for (const [e, edge] of edges.entries()) {
    const n = counts[e],
      kept = keptByEdge[e];
    const before = keptByEdge[(e + 3) % 4].at(-1),
      after = keptByEdge[(e + 1) % 4][0];
    const station = (j) =>
      profile.map(([d, h]) => {
        const p = inset(edge.start, d),
          q = inset(edge.end, d);
        const xz = at(mix(p[0], q[0], j / n), mix(p[1], q[1], j / n));
        return [xz[0], grade(xz) + h, xz[1]];
      });
    const rings = Array.from({ length: n + 1 }, (_, j) => station(j));
    for (let j = 0; j < n; j++) {
      if (!kept[j]) continue;
      const shade = blend(tone.coarse, tone.pale, value(e * 131 + j, 4) * 0.55);
      for (let i = 0; i < profile.length - 1; i++) {
        const [d0, h0] = profile[i],
          [d1, h1] = profile[i + 1];
        const od = -(h1 - h0),
          oh = d1 - d0;
        const len = Math.hypot(od, oh) || 1;
        const want = [(od * edge.inward[0]) / len, oh / len, (od * edge.inward[1]) / len];
        const slot = oh > 0 && (i === profile.length - 3 || (tier >= 2 && (i + j) % 5 === 2))
          ? 'dressed'
          : 'exposed';
        const color = oh > 0 ? blend(shade, tone.honey, 0.18 + 0.1 * value(j, i)) : shade;
        const a = rings[j][i],
          b = rings[j][i + 1],
          c = rings[j + 1][i + 1],
          d = rings[j + 1][i];
        oriented(out, slot, a, b, c, want, color);
        oriented(out, slot, a, c, d, want, color);
      }
      // Close the cross-section where the rim is interrupted.
      for (const [boundary, sign] of [
        [j, -1],
        [j + 1, 1],
      ]) {
        const neighbour = sign < 0 ? j - 1 : j + 1;
        if (neighbour < 0 ? before : neighbour >= n ? after : kept[neighbour]) continue;
        const ring = rings[boundary];
        const want = [sign * edge.tangent[0], 0, sign * edge.tangent[1]];
        const ids = earcut(profile.flat());
        for (let t = 0; t < ids.length; t += 3)
          oriented(out, 'exposed', ring[ids[t]], ring[ids[t + 1]], ring[ids[t + 2]], want, tone.dark);
      }
    }
  }
}

function block(out, tier, slot, center, sizes, base, height, angle, seed, color, loose = false) {
  const [cx, cz] = center,
    [sx, sz] = sizes.map((v) => v * 0.5);
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const clip = (i) => Math.min(sx, sz) * (0.13 + 0.31 * value(seed, i));
  const profile =
    tier < 2
      ? [
          [-sx, -sz],
          [-sx, sz],
          [sx, sz],
          [sx, -sz],
        ]
      : [
          [-sx + clip(0), -sz],
          [-sx, -sz + clip(1)],
          [-sx, sz - clip(2)],
          [-sx + clip(3), sz],
          [sx - clip(4), sz],
          [sx, sz - clip(5)],
          [sx, -sz + clip(6)],
          [sx - clip(7), -sz],
        ];
  const ring = (y, taper, top) =>
    profile.map(([x, z], i) => {
      const lean = loose && top && tier >= 2 ? 0.22 : 0;
      const p = [
        cx + (x * c - z * s) * taper + (value(seed, 26) - 0.5) * sx * lean,
        cz + (x * s + z * c) * taper + (value(seed, 27) - 0.5) * sz * lean,
      ];
      const chipped =
        top && tier >= 2 ? (value(seed, i + 8) - 0.5) * height * (loose ? 0.51 : 0.12) : 0;
      return [p[0], grade(p) + y + chipped, p[1]];
    });
  const taper =
    tier === 0 ? 1 : loose ? mix(0.72, 0.96, value(seed, 18)) : mix(0.94, 1, value(seed, 18));
  loft(out, slot, [ring(base, 1, false), ring(base + height, taper, true)], color);
}

function overturnedDrum(out, tier, center, radius, depth, bearing, seed) {
  const [x, z] = center;
  const n = [6, 10, 16, 24][tier];
  const A = Math.cos(bearing),
    B = Math.sin(bearing);
  const tilt = 0.18 + 0.3 * value(seed, 5);
  const ring = (along, scale, rough) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const serration = rough
        ? 1 + 0.013 * Math.sin(a * 3 + seed) + 0.007 * Math.sin(a * 5 + seed)
        : 1;
      const u = Math.sin(a) * radius * scale * serration,
        w = Math.cos(a) * radius * scale * serration;
      return [
        x + u * A - w * B + along * B * tilt,
        grade([x, z]) + radius * tilt - 0.12 + along + tilt * u,
        z + u * B + w * A - along * A * tilt,
      ];
    });
  const steps =
    tier < 2
      ? [
          [0, 1],
          [depth, 0.89],
        ]
      : [
          [0, 1],
          [depth * 0.14, 0.984],
          [depth * 0.21, 0.95],
          [depth * 0.28, 0.984],
          [depth * 0.71, 0.91],
          [depth, 0.89],
        ];
  loft(
    out,
    'dressed',
    steps.map(([d, r], i) => ring(d, r, i > 0 && tier >= 2)),
    tone.honey,
  );
}

// Generic fallen stone just inside the rim. Seeded positions, not a record of individual blocks.
const perimeter = (d) => 4 * (halfL - d) + 4 * (halfW - d);
function alongInset(distance, d) {
  const a = halfL - d,
    b = halfW - d;
  const legs = [
    [[-a, -b], [a, -b]],
    [[a, -b], [a, b]],
    [[a, b], [-a, b]],
    [[-a, b], [-a, -b]],
  ];
  let left = ((distance % perimeter(d)) + perimeter(d)) % perimeter(d);
  for (const [p, q] of legs) {
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (left <= length) return at(mix(p[0], q[0], left / length), mix(p[1], q[1], left / length));
    left -= length;
  }
  return at(-a, -b);
}

function rubble(out, tier) {
  if (tier === 0) return;
  const { clusters, drums, seed: base } = controls.rubble;
  for (let k = 0; k < clusters; k++) {
    if (tier === 1 && k % 2) continue;
    const seed = base + k * 231;
    const d = band + 1.2 + 5.6 * value(seed, 2);
    const centre = alongInset(((k + 0.5 + 0.6 * (value(seed, 1) - 0.5)) / clusters) * perimeter(d), d);
    if (nearRoute(centre, clearance + 1.6)) continue;
    const count = [0, 3, 6, 8][tier];
    for (let i = 0; i < count; i++) {
      const s = seed + i * 17;
      const angle = (i * 0.381966 + value(s, 3) * 0.21) * Math.PI * 2;
      const reach = 0.3 + 1.9 * Math.sqrt(value(s, 7));
      const p = [centre[0] + Math.cos(angle) * reach, centre[1] + Math.sin(angle) * reach * 0.7];
      if (nearRoute(p, clearance)) continue;
      const width = mix(0.7, 1.8, value(s, 8));
      const depth = width * mix(0.58, 1.08, value(s, 9));
      const height = 0.45 + value(s, 10) * 0.8;
      const tint = blend(tone.dark, tone.pale, value(s, 12));
      block(out, tier, 'exposed', p, [width, depth], -0.18, height, value(s, 11) * Math.PI * 2, s, tint, true);
    }
  }
  for (let k = 0; k < drums; k++) {
    const seed = base + 977 + k * 53;
    const d = band + 2 + 4 * value(seed, 2);
    const centre = alongInset(((k + 0.3 + 0.4 * value(seed, 1)) / drums) * perimeter(d), d);
    if (nearRoute(centre, clearance + 1.8)) continue;
    overturnedDrum(
      out,
      tier,
      centre,
      1.25 + 0.4 * value(seed, 3),
      0.7 + 0.18 * value(seed, 4),
      (value(seed, 6) - 0.5) * 1.2,
      seed,
    );
  }
}

function build(out, tier) {
  rim(out, tier);
  rubble(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
