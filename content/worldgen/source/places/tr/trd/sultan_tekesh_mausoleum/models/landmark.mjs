import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.94),
  carved: surface('trim', 'brick_stack', 0.93),
  roof: surface('roof', 'brick_longformat', 0.95),
  tile: surface('roof', 'brick_glazed', 0.81, 0.025),
  foot: surface('foundation', 'stone_limestone_raw', 0.98),
  shadow: {
    slot: 'window',
    localRef: 'color:#4f4033',
    name: 'Recessed tomb interior',
    roughness: 1,
  },
  door: {
    slot: 'door',
    localRef: 'color:#514536',
    name: 'Dark wooden portal door',
    roughness: 0.94,
  },
};
const C = palette({
  sand: 'c5aa8e',
  pale: 'ceba9c',
  warm: 'bb9777',
  dark: '8d705b',
  brown: 'aa886b',
  ring: 'a17e60',
  stone: 'b6a58e',
  shadow: '6b5240',
  blue: '53a8ab',
  teal: '488d8c',
  softblue: '77b8b2',
  agedblue: '679c91',
});
const {
  axis: [U, V],
  wallHalfWidth: W,
  mainWallNorth: N,
  mainWallSouth: S,
  drumCenterZ: D,
  portalFace: P,
  portalFloor: F,
  height: HEIGHT,
} = JSON.parse(readFileSync(new URL('../tekesh-plan.json', import.meta.url), 'utf8'));
const TAU = Math.PI * 2,
  shade = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const noise = (i, j) => ((((i * 433 + j * 719 + i * j * 47 + 991) % 1429) + 1429) % 1429) / 1429;
const xf = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function rotate(out) {
  return {
    addTriangle(slot, ref, p, n, u, c) {
      out.addTriangle(slot, ref, p.map(xf), xf(n), u, c);
    },
    addQuad(slot, ref, p, n, u, c) {
      out.addQuad(slot, ref, p.map(xf), xf(n), u, c);
    },
    addConvexPolygon(slot, ref, p, n, u, c) {
      out.addConvexPolygon(slot, ref, p.map(xf), xf(n), u, c);
    },
  };
}
const pairs = (rows) => rows.slice(1).map((p, i) => [rows[i], p]);
const closed = (rows) => [...rows, rows[0]];
const cap = (out, key, p, n, c) => face(out, key, p, n, c);
function cutFace(out, key, outline, openings, to, n, color) {
  const all = outline.concat(...openings),
    holes = [];
  let at = outline.length;
  for (const opening of openings) {
    holes.push(at);
    at += opening.length;
  }
  const indices = earcut(all.flat(), holes);
  for (let i = 0; i < indices.length; i += 3)
    cap(
      out,
      key,
      indices.slice(i, i + 3).map((ix) => to(all[ix])),
      n,
      color,
    );
}
const arch = (x, bottom, spring, tip, r, segs) => {
  const y = (t) =>
    mix(spring, tip, (1 - Math.pow(Math.abs(t), 1.08)) * Math.pow(1 - Math.abs(t) * 0.32, 0.72));
  return [
    [x - r, bottom],
    [x + r, bottom],
    ...Array.from({ length: 2 * segs + 1 }, (_, i) => {
      const t = 1 - i / segs;
      return [x + t * r, y(t)];
    }),
  ];
};
const wallRect = (u1, u2, low, high) => [
  [u1, low],
  [u2, low],
  [u2, high],
  [u1, high],
];
const north = [0, 0, -1],
  south = [0, 0, 1];
function openingLining(out, shape, front, rear, normal, key = 'carved') {
  const p = shape.map(front),
    q = shape.map(rear);
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length;
    cap(out, key, [p[i], p[j], q[j], q[i]], normal(i, p, q), C.shadow);
  }
}
function lateralWall(out, side, lod) {
  const outer = wallRect(N, S, -0.65, 9.45);
  const opening = arch(1.5, -0.56, 2.92, 4.76, 1.7, [2, 4, 8, 12][lod]);
  const surface = ([u, y]) => [side * W, y, u];
  const rear = ([u, y]) => [side * (W - 0.88), y, u];
  cutFace(out, 'wall', outer, [opening], surface, [side, 0, 0], C.sand);
  cutFace(out, 'shadow', opening, [], rear, [side, 0, 0], C.shadow);
  openingLining(out, opening, surface, rear, (i) => (i === 0 ? up : [0, 0.18, i < 3 ? -1 : 1]));
  if (lod > 0) {
    const b = arch(1.5, -0.58, 2.92, 4.99, 1.91, [2, 4, 8, 12][lod]);
    for (let j = 2; j < opening.length - 1; j++)
      cap(
        out,
        'carved',
        [b[j], b[j + 1], opening[j + 1], opening[j]].map(([u, y]) => [side * (W + 0.045), y, u]),
        [side, 0, 0],
        C.brown,
      );
  }
}
function waist(out, lod) {
  lateralWall(out, -1, lod);
  lateralWall(out, 1, lod);
  for (const z of [N, S]) {
    const n = z === N ? north : south;
    cap(
      out,
      'wall',
      [
        [-W, -0.65, z],
        [W, -0.65, z],
        [W, 9.45, z],
        [-W, 9.45, z],
      ],
      n,
      C.sand,
    );
  }
  const corners = (w, n, s) => [
    [-w, n],
    [w, n],
    [w, s],
    [-w, s],
  ];
  const ring0 = corners(W, N, S),
    ring1 = corners(8.65, N + 0.65, S - 0.65);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const lift = ([x, z], y) => [x, y, z];
    cap(
      out,
      'wall',
      [lift(ring0[i], 9.45), lift(ring1[i], 10.42), lift(ring1[j], 10.42), lift(ring0[j], 9.45)],
      up,
      C.pale,
    );
  }
  cap(
    out,
    'wall',
    ring1.map(([x, z]) => [x, 10.42, z]),
    up,
    C.sand,
  );
}
function blindArcade(out, lod, y, depth) {
  const offsets = [-6.03, 2.54];
  for (const left of offsets) {
    for (let i = 0; i < 5; i++) {
      const x = left + (i + 0.5) * 0.7;
      const a = arch(x, y, y + 0.31, y + 0.61, 0.27, [2, 2, 4, 5][lod]);
      cutFace(out, 'carved', a, [], ([x, y]) => [x, y, depth], north, shade(C.dark, C.warm, i / 7));
    }
  }
}
function portal(out, lod) {
  const half = 6.35,
    top = 15.05,
    back = N - 0.08,
    spring = 7.34;
  const silhouette = wallRect(-half, half, -0.65, top);
  const opening = arch(0, F, spring, 13.75, 2.56, [3, 5, 9, 13][lod]);
  const front = ([x, y]) => [x, y, P];
  const portalIn = ([x, y]) => [x, y, P + 4.04];
  cutFace(out, 'wall', silhouette, [opening], front, north, C.pale);
  cutFace(out, 'wall', silhouette, [], ([x, y]) => [x, y, back], south, C.sand);
  openingLining(out, opening, front, portalIn, (i, p) => {
    if (i === 0) return up;
    const [x, y] = p[i];
    return [-Math.sign(x), y > spring ? -0.65 : 0, -0.08];
  });
  const innerDoor = arch(0, F, F + 3.4, F + 4.04, 0.84, [2, 3, 6, 8][lod]);
  cutFace(out, 'carved', opening, [innerDoor], portalIn, north, C.brown);
  cutFace(out, 'door', innerDoor, [], ([x, y]) => [x, y, P + 4.115], north, C.shadow);
  cap(
    out,
    'foot',
    [
      [-2.55, F, P],
      [2.55, F, P],
      [2.55, F, back],
      [-2.55, F, back],
    ],
    up,
    C.stone,
  );
  for (const side of [-1, 1]) {
    const x = side * half;
    cap(
      out,
      'wall',
      [
        [x, -0.65, P],
        [x, -0.65, back],
        [x, top, back],
        [x, top, P],
      ],
      [side, 0, 0],
      C.sand,
    );
  }
  cap(
    out,
    'wall',
    [
      [-half, top, P],
      [half, top, P],
      [half, top, back],
      [-half, top, back],
    ],
    up,
    C.pale,
  );
  if (lod > 0) {
    blindArcade(out, lod, 7.1, P - 0.027);
    blindArcade(out, lod, 6.44, P - 0.028);
    const normal = [0, 0, -1];
    for (const side of [-1, 1]) {
      const x = side * 2.62;
      block(out, 'carved', x - 0.05, F, P - 0.036, 0.1, 7.2, 0.055, C.warm);
    }
    const a = arch(0, F, spring, 14.17, 2.86, [3, 5, 9, 13][lod]);
    for (let i = 2; i < opening.length - 1; i++) {
      const offset = ([x, y]) => [x, y, P - 0.05];
      cap(
        out,
        'carved',
        [a[i], a[i + 1], opening[i + 1], opening[i]].map(offset),
        normal,
        shade(C.sand, C.brown, noise(i, 3) * 0.51),
      );
    }
  }
  if (lod >= 2) {
    const tiers = lod === 3 ? 10 : 7;
    for (let row = 0; row < tiers; row++) {
      const f = row / tiers,
        y = 6.88 + f * 6.15;
      const width = 2.18 * Math.pow(1 - f, 0.64),
        count = Math.max(3, Math.floor(width * 4.1));
      for (let i = 0; i < count; i++) {
        const x = (((i + 0.5) / count) * 2 - 1) * width,
          z = P + 3.99 - Math.pow(Math.abs(x) / 2.2, 1.8) * 1.42 - f * 0.57;
        const r = (width / count) * 0.9,
          dy = 0.43;
        const upper = [x, y + dy, z + 0.026],
          tip = [x, y - 0.062, z - 0.248],
          bottom = [x, y - 0.41, z + 0.018];
        const left = [x - r, y, z],
          right = [x + r, y, z];
        for (const [a, b, c] of [
          [left, upper, tip],
          [upper, right, tip],
          [right, bottom, tip],
          [bottom, left, tip],
        ])
          cap(out, 'carved', [a, b, c], north, shade(C.sand, C.dark, noise(i, row) * 0.61));
        for (const [a, b] of pairs(closed([left, upper, right, bottom]))) {
          const back = (p) => [p[0], p[1], P + 4.069];
          cap(
            out,
            'carved',
            [a, b, back(b), back(a)],
            [Math.sign(a[0] + b[0] - 2 * x), Math.sign(a[1] + b[1] - 2 * y), 0],
            C.brown,
          );
        }
      }
    }
  }
}
function radial(a, y, r) {
  return [r * Math.cos(a), y, D + r * Math.sin(a)];
}
function strip(out, key, a, b, low, high, r0, r1, color) {
  const m = (a + b) / 2,
    slope = (r0 - r1) / (high - low),
    norm = Math.hypot(1, slope),
    d = [Math.cos(m) / norm, slope / norm, Math.sin(m) / norm];
  out.addQuad(
    key,
    'metric:uv',
    [radial(a, low, r0), radial(a, high, r1), radial(b, high, r1), radial(b, low, r0)],
    d,
    [
      [a * r0, low],
      [a * r1, high],
      [b * r1, high],
      [b * r0, low],
    ],
    color,
  );
}
function drum(out, lod) {
  const count = 24;
  for (let i = 0; i < count; i++) {
    const a = (i * TAU) / count,
      b = ((i + 1) * TAU) / count,
      mid = (a + b) / 2;
    const low = 10.42,
      top = 18.06,
      rad = 7.38;
    const color = shade(C.sand, C.dark, noise(i, 21) * 0.36);
    const radius = (y) => mix(rad, rad - 0.05, (y - low) / (top - low));
    if (i % 3 === 1) {
      const s = 0.034,
        f = 12.8,
        t = 16.57;
      strip(out, 'wall', a, b, low, f, rad, radius(f), color);
      strip(out, 'wall', a, b, t, top, radius(t), radius(top), color);
      strip(out, 'wall', a, mid - s, f, t, radius(f), radius(t), color);
      strip(out, 'wall', mid + s, b, f, t, radius(f), radius(t), color);
      strip(out, 'shadow', mid - s, mid + s, f, t, radius(f) - 0.47, radius(t) - 0.47, C.shadow);
      for (const edge of [mid - s, mid + s]) {
        const direction = edge === mid - s ? 1 : -1;
        cap(
          out,
          'carved',
          [
            radial(edge, f, radius(f)),
            radial(edge, t, radius(t)),
            radial(edge, t, radius(t) - 0.47),
            radial(edge, f, radius(f) - 0.47),
          ],
          [-Math.sin(mid) * direction, 0, Math.cos(mid) * direction],
          C.brown,
        );
      }
      if (lod > 0)
        strip(out, 'carved', mid - s, mid + s, t - 0.32, t, rad + 0.042, rad + 0.04, C.warm);
    } else {
      strip(out, 'wall', a, b, low, top, rad, radius(top), color);
    }
    const rib = 0.0145;
    strip(out, 'carved', a - rib, a + rib, low, top, rad + 0.22, rad + 0.18, C.warm);
    if (lod > 0)
      for (const offset of [-rib, rib])
        cap(
          out,
          'carved',
          [
            radial(a + offset, low, rad - 0.02),
            radial(a + offset, top, rad - 0.065),
            radial(a + offset, top, rad + 0.18),
            radial(a + offset, low, rad + 0.22),
          ],
          [-Math.sin(a) * Math.sign(offset), 0, Math.cos(a) * Math.sign(offset)],
          C.brown,
        );
    if (lod > 0) {
      for (const f of [11.15, 17.44, 17.86])
        strip(out, 'carved', a, b, f, f + 0.116, radius(f) + 0.105, radius(f) + 0.105, C.sand);
    }
  }
}
function dome(out, lod) {
  const rings = [
    [18.06, 7.42],
    [18.28, 7.56],
    [18.48, 7.49],
    [19.18, 7.23],
    [20.22, 6.71],
    [20.63, 6.48],
    [21.05, 6.25],
    [21.45, 6.03],
    [21.89, 5.77],
    [22.29, 5.49],
    [22.65, 5.23],
    [23.18, 4.93],
    [23.99, 4.46],
    [25.75, 3.22],
    [27.31, 2.21],
    [29.42, 0.69],
    [HEIGHT, 0.54],
  ];
  const bands = lod === 0 ? [rings[0], rings[2], rings[4], rings[10], rings.at(-1)] : rings;
  const sectors = [24, 36, 60, 96][lod];
  for (let row = 1; row < bands.length; row++) {
    const [low, r0] = bands[row - 1],
      [high, r1] = bands[row],
      blue = low >= (lod === 0 ? 22.65 : 23.18),
      blend = Math.min(1, Math.max(0, (low - 20.58) / 2.8));
    for (let i = 0; i < sectors; i++) {
      const a = (i * TAU) / sectors,
        b = ((i + 1) * TAU) / sectors,
        n = noise(i + 4, row + 5);
      const key = blue || n < blend ? 'tile' : 'roof';
      const color =
        key === 'tile' ? shade(C.blue, C.softblue, n * 0.62) : shade(C.brown, C.pale, n * 0.44);
      strip(out, key, a, b, low, high, r0, r1, color);
    }
  }
  const rim = Array.from({ length: sectors }, (_, i) => radial((i * TAU) / sectors, HEIGHT, 0.54));
  for (const [a, b] of pairs(closed(rim))) cap(out, 'roof', [[0, HEIGHT, D], a, b], up, C.brown);
  if (lod > 1) {
    for (let i = 0; i < 32; i++) {
      const a = (i * TAU) / 32,
        r = 0.082;
      const outside = [
        [a - r, 19.66, 7.025],
        [a, 20.11, 6.806],
        [a + r, 19.66, 7.025],
        [a, 19.28, 7.225],
      ];
      const inside = outside.map(([x, y, k], j) => [
        mix(x, a, 0.37),
        mix(y, 19.68, 0.34),
        k - (j === 1 ? 0.02 : 0),
      ]);
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4;
        cap(
          out,
          'tile',
          [outside[j], outside[k], inside[k], inside[j]].map(([x, y, r]) => radial(x, y, r + 0.08)),
          [Math.cos(a), 0.33, Math.sin(a)],
          shade(C.teal, C.agedblue, noise(i, j) * 0.61),
        );
      }
    }
  }
}
function foundation(out, lod) {
  const width = 13.4,
    front = P - 0.58,
    platform = F - 0.105;
  block(out, 'foot', -width / 2, -0.43, front, width, platform + 0.43, 2.0, C.stone);
  if (lod > 0) {
    block(out, 'foot', -1.5, platform - 0.12, front - 0.52, 3, 0.22, 0.58, C.pale);
    block(out, 'foot', -1.63, platform - 0.2, front - 0.83, 3.26, 0.2, 0.31, C.stone);
  }
}
function build(builder, lod) {
  const out = rotate(builder);
  waist(out, lod);
  portal(out, lod);
  drum(out, lod);
  dome(out, lod);
  foundation(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
