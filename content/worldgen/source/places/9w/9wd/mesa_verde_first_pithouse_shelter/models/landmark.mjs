import { readFileSync } from 'node:fs';
import {
  areaSign,
  edge,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  roof: surface('roof', 'metal_standing_seam', 0.67, 0.22),
  siding: surface('wall', 'metal_corrugated', 0.83, 0.12),
  steel: surface('trim', 'metal_painted', 0.68, 0.26),
  walkway: surface('foundation', 'concrete_plain', 0.94),
  soil: surface('foundation', 'gravel', 0.985),
  stone: surface('foundation', 'stone_sandstone_raw', 0.985),
  glazing: {
    slot: 'window',
    localRef: 'palette:#e6e5d8',
    name: 'pithouse-skylight-acrylic',
    roughness: 0.62,
    metallic: 0,
    baseColorFactor: [0.72, 0.73, 0.64, 0.65],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
};

const {
  axis: [U, V],
  roof: roofSurvey,
  enclosure: enclosureSurvey,
  floorAccess,
  accessHeight,
} = JSON.parse(readFileSync(new URL('../pithouse-plan.json', import.meta.url), 'utf8'));
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const geometry = (out) => ({
  addConvexPolygon: (slot, ref, points, normal, uv, color) =>
    out.addConvexPolygon(slot, ref, points.map(world), world(normal), uv, color),
});
const roof = roofSurvey.map(([x, z]) => [x, z]);
const pitRim = enclosureSurvey.map(([x, z]) => [x, z]);
const elevation = accessHeight + 0.055;
const colors = palette({
  fascia: 'cbc7b7',
  light: 'eae8db',
  metal: 'c4beb0',
  ribs: 'b6ad99',
  pole: '625a4d',
  frame: 'd6ceb7',
  floor: '77766c',
  curb: 'a99082',
  pale: 'c9b9a4',
  rail: 'bcbaa8',
  topRail: '6e7b79',
  panel: '2e3130',
  dry: 'b49a79',
  clay: 'aa8a68',
  terra: 'c1a588',
  packed: 'c5a88a',
  stone: 'aa9d84',
  basin: '8e735b',
});
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const noise = (a, b, c) =>
  (((Math.imul(a + 205, 106619) ^ Math.imul(b + 189, 231263) ^ Math.imul(c + 341, 850753)) >>> 0) %
    8317) /
  8317;
const to = ([x, z], y) => [x, y, z];
const crown = ([x, z]) => elevation + 3.42 + 0.042 * x - 0.014 * z;
const cyclic = (loop) => loop.map((a, i) => [a, loop[(i + 1) % loop.length]]);
const rect = (l, r, n, s) => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
// Generic skylight grid: three columns at the quarter points of the mapped roof width and four
// evenly spaced rows over its rectangular part; 1.2 by 0.8 m panels.
const skylights = [0, 1, 2, 3]
  .flatMap((k) => [-3.09, 0, 3.09].map((x) => [x, -7.59 + 3.0 * (k + 0.5)]))
  .map(([x, z]) => rect(x - 0.6, x + 0.6, z - 0.4, z + 0.4));

function cap(out, slot, loops, heights, tone, normal = up) {
  const points = loops.flat();
  const offsets = loops
    .slice(0, -1)
    .map((_, i) => loops.slice(0, i + 1).reduce((count, r) => count + r.length, 0));
  const tri = earcut(points.flat(), offsets);
  for (let i = 0; i < tri.length; i += 3) {
    const p = tri.slice(i, i + 3).map((n) => to(points[n], heights(points[n])));
    face(out, slot, p, normal, tone);
  }
}

function roofSheets(out, tier) {
  const holes = skylights;
  cap(out, 'roof', [roof, ...holes], crown, colors.light);
  if (tier > 0)
    cap(out, 'roof', [roof, ...holes], (p) => crown(p) - 0.095, colors.metal, [0, -1, 0]);
  for (const [i, loop] of holes.entries()) {
    cap(
      out,
      'glazing',
      [loop],
      (p) => crown(p) + 0.017,
      blend(colors.light, colors.fascia, (i % 3) * 0.17),
    );
    if (tier > 1) {
      for (const [a, b] of cyclic(loop)) {
        beam(out, 'roof', to(a, crown(a) + 0.028), to(b, crown(b) + 0.028), 0.041, colors.fascia);
      }
    }
  }
  const orientation = areaSign(roof);
  for (const [a, b] of cyclic(roof)) {
    const w = edge(a, b, orientation);
    face(
      out,
      'siding',
      [to(a, crown(a) - 0.145), to(b, crown(b) - 0.145), to(b, crown(b)), to(a, crown(a))],
      w.normal,
      colors.fascia,
    );
  }
}

const unit = (v) => {
  const m = Math.hypot(...v);
  return v.map((x) => x / m);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
function beam(out, slot, a, b, width, shade) {
  const axis = unit(b.map((v, i) => v - a[i]));
  const s = unit(cross(axis, Math.abs(axis[1]) > 0.96 ? [1, 0, 0] : [0, 1, 0]));
  const n = cross(s, axis);
  const shifted = (p, x, y) => p.map((v, i) => v + width * 0.5 * (x * s[i] + y * n[i]));
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [i, [[u0, v0], [u1, v1]]] of cyclic(corners).entries()) {
    const normal = [n.map((x) => -x), s, n, s.map((x) => -x)][i];
    face(
      out,
      slot,
      [shifted(a, u0, v0), shifted(b, u0, v0), shifted(b, u1, v1), shifted(a, u1, v1)],
      normal,
      shade,
    );
  }
  face(
    out,
    slot,
    corners.map(([x, y]) => shifted(a, x, y)),
    axis.map((v) => -v),
    shade,
  );
  face(
    out,
    slot,
    corners.map(([x, y]) => shifted(b, x, y)),
    axis,
    shade,
  );
}

function wallRange(out, w, dy, capY, tier, n, a, b) {
  const low = (u) => dy(u);
  if (tier < 2) {
    face(
      out,
      'siding',
      [w.p(a, low(a)), w.p(b, low(b)), w.p(b, capY(b)), w.p(a, capY(a))],
      w.normal,
      colors.metal,
    );
    return;
  }
  const nParts = Math.max(1, Math.round((b - a) / (tier === 3 ? 0.183 : 0.429)));
  for (let j = 0; j < nParts; j++) {
    const u = mix(a, b, j / nParts),
      v = mix(a, b, (j + 1) / nParts);
    const shade = blend(colors.metal, colors.ribs, 0.11 + noise(n, j, 8) * 0.45);
    face(
      out,
      'siding',
      [
        w.p(u, low(u), -0.017),
        w.p(v, low(v), -0.017),
        w.p(v, capY(v), -0.017),
        w.p(u, capY(u), -0.017),
      ],
      w.normal,
      shade,
    );
    const p = mix(u, v, 0.15);
    face(
      out,
      'siding',
      [
        w.p(u, low(u), -0.011),
        w.p(p, low(p), -0.011),
        w.p(p, capY(p), -0.011),
        w.p(u, capY(u), -0.011),
      ],
      w.normal,
      colors.fascia,
    );
  }
}

function cladding(out, tier) {
  const orientation = areaSign(roof);
  for (const [i, [a, b]] of cyclic(roof).entries()) {
    const w = edge(a, b, orientation);
    const dy = (u) =>
      mix(roofSurvey[i][2], roofSurvey[(i + 1) % roof.length][2], u / w.length) - 0.2;
    const capY = (u) => mix(crown(a), crown(b), u / w.length) - 0.23;
    if (i === 5 || i === 6) continue;
    wallRange(out, w, dy, capY, tier, i, 0, w.length);
    if (tier > 0) {
      face(
        out,
        'siding',
        [
          w.p(0, dy(0), -0.038),
          w.p(w.length, dy(w.length), -0.038),
          w.p(w.length, capY(w.length), -0.038),
          w.p(0, capY(0), -0.038),
        ],
        w.normal.map((v) => -v),
        colors.metal,
      );
      beam(
        out,
        'steel',
        w.p(0.03, dy(0.03), -0.13),
        w.p(0.03, capY(0.03) + 0.13, -0.13),
        0.16,
        colors.pole,
      );
    }
  }
  const a = roof[0],
    b = roof[5];
  const w = edge(b, a, orientation);
  const doorX = floorAccess[0];
  const doorWidth = 1.52,
    doorPos = b[0] - doorX;
  const doorEdges = [doorPos - doorWidth * 0.5, doorPos + doorWidth * 0.5];
  const low = (u) => mix(roofSurvey[5][2], roofSurvey[0][2], u / w.length) - 0.17;
  const high = (u) => mix(crown(b), crown(a), u / w.length) - 0.23;
  wallRange(out, w, low, high, tier, 66, 0, doorEdges[0]);
  wallRange(out, w, low, high, tier, 77, doorEdges[1], w.length);
  wallRange(out, w, () => elevation + 2.21, high, tier, 55, ...doorEdges);
  if (tier > 0) {
    const insideNormal = w.normal.map((v) => -v);
    const bands = [
      [0, doorEdges[0], low],
      [doorEdges[1], w.length, low],
      [doorEdges[0], doorEdges[1], () => elevation + 2.21],
    ];
    for (const [u, v, base] of bands) {
      face(
        out,
        'siding',
        [
          w.p(u, base(u), -0.038),
          w.p(v, base(v), -0.038),
          w.p(v, high(v), -0.038),
          w.p(u, high(u), -0.038),
        ],
        insideNormal,
        colors.metal,
      );
    }
    for (const u of doorEdges) {
      beam(out, 'steel', w.p(u, elevation), w.p(u, elevation + 2.24), 0.102, colors.pole);
    }
    beam(
      out,
      'steel',
      w.p(doorEdges[0], elevation + 2.24),
      w.p(doorEdges[1], elevation + 2.24),
      0.103,
      colors.pole,
    );
  }
}

function joists(out, tier) {
  const positions =
    tier === 3
      ? [-6.65, -5.02, -3.39, -1.76, -0.13, 1.5, 3.13, 4.7, 6.41, 8.01]
      : [-6.55, -3.5, -0.24, 2.95, 5.87, 7.55];
  for (const z of positions) {
    const extent = z <= 4.42 ? 5.88 : (5.88 * (10.35 - z)) / 5.93;
    const left = [-extent, z],
      right = [extent, z];
    const chord = Math.min(crown(left), crown(right)) - 0.51;
    const a = to(left, chord),
      b = to(right, chord);
    beam(out, 'steel', a, b, 0.067, colors.frame);
    beam(
      out,
      'steel',
      to(left, crown(left) - 0.11),
      to(right, crown(right) - 0.11),
      0.076,
      colors.frame,
    );
    const trusses = tier === 3 ? 8 : 4;
    for (let k = 0; k < trusses; k++) {
      const x = mix(-extent, extent, k / trusses),
        x2 = mix(-extent, extent, (k + 1) / trusses);
      beam(out, 'steel', [x, chord, z], [x2, crown([x2, z]) - 0.11, z], 0.048, colors.frame);
    }
  }
}

function bankRing(out, top, bottom, mode, iBase) {
  for (const [i, [a, b]] of cyclic(top).entries()) {
    const a2 = bottom[i],
      b2 = bottom[(i + 1) % top.length];
    const center = (loop) =>
      [0, 2].map((axis) => loop.reduce((sum, p) => sum + p[axis], 0) / loop.length);
    const [x, z] = center(bottom);
    const normal = [x - (a[0] + b[0]) * 0.5, 0.36, z - (a[2] + b[2]) * 0.5];
    const tint = blend(colors[mode], colors.terra, 0.12 + noise(iBase, i, 37) * 0.5);
    face(out, 'soil', [a, b, b2], normal, tint);
    face(out, 'soil', [a, b2, a2], normal, tint);
  }
}

const center = [-0.33, -0.16];
const variedRing = (rx, rz, x, z, n, seed) => {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n,
      r = 0.89 + noise(seed, i, 53) * 0.19;
    return [x + Math.cos(a) * rx * r, z + Math.sin(a) * rz * r];
  });
};
const scaled = (loop, x, z, k) => loop.map((p) => [mix(x, p[0], k), mix(z, p[1], k)]);
const features = [
  [0.04, -0.12, 0.37, 0.35],
  [-1.95, -1.11, 0.164, 0.16],
  [1.02, -2.02, 0.14, 0.17],
  [-1.73, 1.04, 0.139, 0.13],
  [1.39, 1.05, 0.16, 0.14],
  [-0.81, 1.81, 0.125, 0.13],
  [0.6, -1.31, 0.15, 0.14],
];
function archaeology(out, tier) {
  const cutY = elevation - 0.16;
  const angular = tier === 3 ? 24 : tier === 2 ? 17 : 12;
  const main = variedRing(2.58, 2.46, ...center, angular, 73);
  const annexCenter = [0.98, 2.82];
  const annex = variedRing(0.86, 0.69, ...annexCenter, tier === 3 ? 14 : 10, 21);
  const mainFloor = scaled(main, ...center, 0.86);
  const annexFloor = scaled(annex, ...annexCenter, 0.82);
  const mainY = elevation - 0.92,
    annexY = elevation - 0.68;
  cap(out, 'walkway', [roof, pitRim], () => elevation, colors.floor);
  for (const [i, [a, b]] of cyclic(roof).entries()) {
    const w = edge(a, b, areaSign(roof));
    const lowA = Math.min(roofSurvey[i][2] - 0.29, elevation - 0.12);
    const lowB = Math.min(roofSurvey[(i + 1) % roof.length][2] - 0.29, elevation - 0.12);
    face(
      out,
      'walkway',
      [to(a, lowA), to(b, lowB), to(b, elevation), to(a, elevation)],
      w.normal,
      colors.curb,
    );
  }
  cap(out, 'soil', [pitRim, main, annex], () => cutY, colors.dry);
  bankRing(
    out,
    main.map((p) => to(p, cutY)),
    mainFloor.map((p) => to(p, mainY)),
    'clay',
    12,
  );
  bankRing(
    out,
    annex.map((p) => to(p, cutY)),
    annexFloor.map((p) => to(p, annexY)),
    'clay',
    42,
  );
  const holes =
    tier > 1 ? features.map(([x, z, a, b]) => variedRing(a, b, x, z, tier === 3 ? 10 : 7, 31)) : [];
  cap(out, 'soil', [mainFloor, ...holes], () => mainY, colors.packed);
  cap(out, 'soil', [annexFloor], () => annexY, colors.pale);
  for (const [i, loop] of holes.entries()) {
    const [x, z] = features[i];
    const bottom = scaled(loop, x, z, 0.72);
    const y = mainY - (i === 0 ? 0.16 : 0.11);
    bankRing(
      out,
      loop.map((p) => to(p, mainY)),
      bottom.map((p) => to(p, y)),
      'basin',
      i,
    );
    cap(out, 'soil', [bottom], () => y, colors.basin);
  }
  if (tier > 1) {
    const stones = [
      [-0.45, -0.44],
      [-0.33, 0.13],
      [0.39, -0.13],
      [0.2, 0.17],
      [-2.17, 1.93],
      [2.51, -1.15],
      [2.68, -1.29],
      [-3.08, -1.65],
      [-2.76, -1.39],
      [0.69, 3.68],
      [1.32, 3.66],
      [1.48, 3.66],
    ];
    stones.forEach(([x, z], i) => {
      const r = 0.08 + noise(i, 33, 7) * 0.135,
        y = i < 4 ? mainY : cutY;
      const rim = variedRing(r, r * 0.74, x, z, 5, i);
      const peak = [x + 0.028, y + 0.07 + noise(i, 7, 17) * 0.09, z + 0.013];
      for (const [a, b] of cyclic(rim)) {
        face(out, 'stone', [to(a, y), to(b, y), peak], up, colors.stone);
      }
    });
  }
}

function rails(out, tier) {
  for (const [i, [a, b]] of cyclic(pitRim).entries()) {
    const w = edge(a, b, -1);
    face(
      out,
      'walkway',
      [
        to(a, elevation - 0.165),
        to(b, elevation - 0.165),
        to(b, elevation + 0.071),
        to(a, elevation + 0.071),
      ],
      w.normal,
      colors.curb,
    );
    if (tier === 0) continue;
    beam(out, 'steel', to(a, elevation + 0.97), to(b, elevation + 0.97), 0.059, colors.topRail);
    beam(out, 'steel', to(a, elevation + 0.61), to(b, elevation + 0.61), 0.046, colors.rail);
    const n = Math.max(1, Math.round(w.length / (tier === 3 ? 0.83 : 1.45)));
    for (let j = 0; j < n; j++) {
      const u = (j * w.length) / n;
      beam(out, 'steel', w.p(u, elevation + 0.076), w.p(u, elevation + 0.97), 0.046, colors.rail);
      if (tier > 1) {
        const nWires = tier === 3 ? 12 : 5;
        for (let k = 1; k < nWires; k++) {
          const x = ((j + k / nWires) * w.length) / n;
          beam(out, 'steel', w.p(x, elevation + 0.1), w.p(x, elevation + 0.59), 0.008, colors.rail);
        }
      }
    }
    if (tier > 1) {
      for (let j = 1; j < 6; j++) {
        const height = elevation + 0.095 + j * 0.077;
        beam(out, 'steel', to(a, height), to(b, height), 0.009, colors.rail);
      }
    }
    if (tier === 3 && [0, 3, 5].includes(i)) {
      const mid = w.length * 0.35;
      const p = [
        [mid - 0.42, 0.8],
        [mid + 0.42, 0.8],
        [mid + 0.42, 1.15],
        [mid - 0.42, 1.15],
      ];
      face(
        out,
        'steel',
        p.map(([u, y]) => w.p(u, elevation + y, -0.17 - (y - 0.8) * 0.5)),
        w.normal,
        colors.panel,
      );
    }
  }
}

function build(out, tier) {
  const g = geometry(out);
  roofSheets(g, tier);
  cladding(g, tier);
  archaeology(g, tier);
  rails(g, tier);
  if (tier > 1) joists(g, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
