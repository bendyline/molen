import { readFileSync } from 'node:fs';
import {
  block,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  ring,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'stone_sandstone_raw', 0.91),
  arch: surface('trim', 'stone_sandstone_raw', 0.87),
  dark: surface('trim', 'stone_basalt_raw', 0.94),
  footing: surface('foundation', 'stone_limestone_weathered', 0.97),
  roof: surface('roof', 'metal_corrugated', 0.87, 0.1),
  wood: surface('trim', 'wood_plain', 0.88),
  glazing: {
    slot: 'window',
    localRef: 'color:#393430',
    name: 'dark recessed window',
    roughness: 0.64,
    metallic: 0.04,
  },
};
const C = palette({
  warm: 'a88971',
  ochre: 'aa8c71',
  red: '9b6d52',
  rust: 'ad795c',
  stone: '987d67',
  shadow: '6b5b4c',
  ash: '8b8272',
  dark: '75716b',
  slate: '5a5954',
  tuff: 'b19b80',
  pale: 'bc9b7d',
  core: '9f8d72',
  ground: '8d7e64',
  zinc: '8d8b87',
  frame: '614946',
  wood: '685549',
  glass: '45413b',
});
const {
  axis: [U, V],
  photographedWalls: W,
  minaretCenter: [TX, TZ],
  terrainGrades,
} = JSON.parse(readFileSync(new URL('../menucihr-plan.json', import.meta.url), 'utf8'));
const FLOOR = 1.41,
  EAVE = 8.25,
  SECTIONS = [3, 6, 11, 17];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const tint = (a, b, t) => a.map((c, i) => mix(c, b[i], t));
const noise = (a, b, c = 0) =>
  ((((a * 173 + b * 907 + c * 337 + a * b * 71 + 293) % 1021) + 1021) % 1021) / 1021;
const terrain = (x, z) => {
  const west = clamp((x + 9.43) / 19.87, 0, 1),
    south = clamp((z + 3.64) / 10.04, 0, 1);
  const a = terrainGrades[7][2],
    b = terrainGrades[2][2],
    c = terrainGrades[0][2],
    d = terrainGrades[1][2];
  return mix(mix(a, b, west), mix(c, d, west), south);
};
const roofY = (x, z) => EAVE + 0.023 * x - 0.028 * z;
const turn = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function rotate(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(turn), turn(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(turn), turn(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(turn), turn(n), u, c);
    },
  };
}
function faceFill(out, k, outer, holes, lift, N, color) {
  const points = outer.concat(...holes);
  let h = outer.length;
  const starts = holes.map((r) => {
    const t = h;
    h += r.length;
    return t;
  });
  const tri = earcut(points.flat(), starts);
  for (let i = 0; i < tri.length; i += 3) {
    const p = tri.slice(i, i + 3).map((q) => points[q]);
    const [[a, b], [c, d], [u, v]] = p;
    if (Math.abs((c - a) * (v - b) - (d - b) * (u - a)) > 1e-8) face(out, k, p.map(lift), N, color);
  }
}
const inside = ([x, y], r) => {
  let part = false;
  for (const [[a, b], [c, d]] of pairs(closed(r)))
    if (b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b)) part = !part;
  return part;
};
const panel = (out, k, w, a, b, y, h, d, c) =>
  face(out, k, [w.p(a, y, d), w.p(b, y, d), w.p(b, h, d), w.p(a, h, d)], w.normal, c);
function head(q, n) {
  if (!q.h)
    return [
      [q.x - q.r, q.k],
      [q.x + q.r, q.k],
    ];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI * i) / n;
    const s = q.ogee ? 0.62 * Math.sin(t) + 0.38 * (1 - Math.abs(Math.cos(t))) : Math.sin(t);
    return [q.x - q.r * Math.cos(t), q.k + q.h * s];
  });
}
function opening(q, n) {
  return [[q.x - q.r, q.b], ...head(q, n), [q.x + q.r, q.b]];
}
function arch(out, w, q, lod, d = 0.056, rise = 0.153) {
  const n = SECTIONS[lod],
    i = head(q, n),
    o = head({ ...q, r: q.r + rise, h: q.h + rise }, n);
  for (let j = 0; j < n; j++) {
    const c = j % 3 === 1 ? C.ash : C.dark;
    face(
      out,
      'arch',
      [w.p(...i[j], d), w.p(...i[j + 1], d), w.p(...o[j + 1], d), w.p(...o[j], d)],
      w.normal,
      tint(C.pale, c, noise(j, 19) * 0.28),
    );
  }
}
function recess(out, w, q, lod, depth) {
  const p = opening(q, SECTIONS[lod]);
  for (const [[a, b], [c, d]] of pairs(closed(p))) {
    const dy = d - b,
      dx = c - a;
    const N = [w.normal[2] * dy, -dx, -w.normal[0] * dy];
    face(out, 'arch', [w.p(a, b), w.p(c, d), w.p(c, d, -depth), w.p(a, b, -depth)], N, C.shadow);
  }
  if (q.fill) {
    faceFill(
      out,
      q.fill,
      p,
      [],
      ([u, v]) => w.p(u, v, -depth + 0.03),
      w.normal,
      q.fill === 'wood' ? C.wood : C.glass,
    );
    if (lod > 1) {
      const d = -depth + 0.065;
      panel(out, 'wood', w, q.x - 0.036, q.x + 0.036, q.b + 0.04, q.k, d, C.wood);
      panel(
        out,
        'wood',
        w,
        q.x - q.r,
        q.x + q.r,
        q.b + (q.k - q.b) * 0.52,
        q.b + (q.k - q.b) * 0.52 + 0.038,
        d,
        C.wood,
      );
    }
  }
}
function courses(out, k, w, p, holes, lod, index) {
  const h = lod === 1 ? 0.65 : lod === 2 ? 0.45 : 0.34,
    d = lod === 1 ? 1.03 : lod === 2 ? 0.81 : 0.7;
  const min = Math.min(...p.map((q) => q[1]));
  const max = Math.max(...p.map((q) => q[1]));
  for (let row = 0; min + row * h < max; row++) {
    const y = min + row * h + 0.02,
      t = y + h * 0.984;
    for (let col = 0; col * d < w.length; col++) {
      const a = (col + (row % 2) * 0.45) * d + 0.049 + noise(col, row, 17) * 0.036,
        b = a + d * 0.976;
      const xy = [
        [a, y],
        [b, y],
        [b, t],
        [a, t],
        [(a + b) * 0.5, (y + t) * 0.5],
      ];
      if (
        !xy.every((x) => inside(x, p)) ||
        holes.some(
          (r) =>
            xy.some((x) => inside(x, r)) || r.some(([u, v]) => u > a && u < b && v > y && v < t),
        )
      )
        continue;
      const c = noise(row, col, index);
      if (c < (lod === 1 ? 0.6 : 0.27)) continue;
      const color =
        c < 0.19 ? C.dark : c > 0.75 ? C.rust : c > 0.52 ? C.pale : c > 0.32 ? C.ochre : C.stone;
      panel(
        out,
        c < 0.32 ? 'dark' : k,
        w,
        a,
        b,
        y,
        t,
        0.012,
        tint(color, C.ash, noise(col, row, 24) * 0.22),
      );
    }
  }
}
function walls(out, lod) {
  for (const [[a, b], i] of pairs(closed(W)).map((p, i) => [p, i])) {
    const w = edge(a, b, -1);
    const h0 = roofY(...a) - 0.12,
      h1 = roofY(...b) - 0.12;
    const g0 = Math.min(FLOOR - 0.14, terrain(...a) - 0.38),
      g1 = Math.min(FLOOR - 0.14, terrain(...b) - 0.38);
    const roughProfile = i === 3 || i === 4 || i === 5;
    const top = roughProfile
      ? [
          [w.length, 6.48],
          [w.length * 0.75, 5.78],
          [w.length * 0.62, 6.17],
          [w.length * 0.38, 5.93],
          [w.length * 0.19, 6.64],
          [0, 6.44],
        ]
      : [
          [w.length, h1],
          [0, h0],
        ];
    const bottom = i === 0 ? [g0, g1] : [Math.max(g0, -1), Math.max(g1, -1)];
    const shape = [[0, bottom[0]], [w.length, bottom[1]], ...top];
    const q = [];
    if (i === 0) {
      for (let b = 0; b < 5; b++) {
        const x = 2.26 + b * 3.81;
        q.push({ x, r: 0.83, b: 2.38, k: 5.74, h: 0.82, ogee: b === 2, fill: 'glazing' });
        if (lod > 0) q.push({ x, r: 0.17, b: 7.2, k: 7.58, h: 0 });
        if (lod > 1) q.push({ x: x + 0.45, r: 0.26, b: 0.21, k: 1.11, h: 0.19, fill: 'glazing' });
      }
    }
    if (i === 1) q.push({ x: w.length * 0.4, r: 0.57, b: 2.66, k: 5.79, h: 0.53, fill: 'glazing' });
    if (i === 3)
      q.push({
        x: w.length * 0.53,
        r: 0.65,
        b: FLOOR + 0.025,
        k: 4.17,
        h: 0.69,
        door: true,
        fill: 'wood',
      });
    if (i === 7 && lod > 0)
      q.push({ x: w.length * 0.52, r: 0.41, b: 2.12, k: 4.22, h: 0.47, fill: 'glazing' });
    const holes = q.map((r) => opening(r, SECTIONS[lod]));
    faceFill(
      out,
      'wall',
      shape,
      holes,
      ([u, v]) => w.p(u, v),
      w.normal,
      tint(C.warm, C.red, noise(i, 5) * 0.48),
    );
    if (lod > 0)
      faceFill(
        out,
        'wall',
        shape,
        holes,
        ([u, v]) => w.p(u, v, -0.77),
        w.normal.map((v) => -v),
        C.shadow,
      );
    for (const h of q) {
      if (h.h > 0) arch(out, w, h, lod, 0.065, h.door ? 0.23 : 0.16);
      recess(out, w, h, lod, 0.71);
      if (lod > 0 && h.h > 0) {
        panel(out, 'arch', w, h.x - h.r - 0.108, h.x + h.r + 0.108, h.b - 0.122, h.b, 0.13, C.pale);
        for (const [x, n] of [
          [h.x - h.r, -1],
          [h.x + h.r, 1],
        ])
          panel(
            out,
            'arch',
            w,
            Math.min(x, x + n * 0.12),
            Math.max(x, x + n * 0.12),
            h.b,
            h.k,
            0.081,
            C.ochre,
          );
      }
    }
    if (lod > 0) {
      courses(out, 'wall', w, shape, holes, lod, 77 + i);
      for (const [[x, y], [u, v]] of pairs(top))
        face(
          out,
          'footing',
          [w.p(x, y), w.p(u, v), w.p(u, v, -0.77), w.p(x, y, -0.77)],
          up,
          C.core,
        );
    }
    if (i === 0) {
      for (const y of [1.72, 6.91])
        if (lod > 0) panel(out, 'dark', w, 0, w.length, y, y + 0.12, 0.041, C.dark);
      if (lod >= 2)
        for (let k = 0; k < 20; k++) {
          const x = 0.31 + (k * (w.length - 0.64)) / 20;
          const y = 1.65 + (k % 3) * 0.11;
          panel(out, 'dark', w, x, x + 0.136, y, y + 0.1, 0.026, C.shadow);
        }
    }
    if (i === 3 && lod > 0) {
      const x = w.length * 0.53;
      for (let j = 0; j < 3; j++) {
        const m = 0.76 + j * 0.12,
          h = FLOOR - 0.16 * j,
          d = 0.17 * (j + 1);
        face(
          out,
          'footing',
          [w.p(x - m, h, d), w.p(x + m, h, d), w.p(x + m, h, d - 0.18), w.p(x - m, h, d - 0.18)],
          up,
          C.core,
        );
        panel(out, 'footing', w, x - m, x + m, h - 0.17, h, d, C.core);
      }
    }
  }
}
const SHEET = [
  [-9.7, 6.68],
  [10.68, 6.68],
  [10.66, -3.72],
  [4.0, -3.72],
  [2.68, -6.43],
  [-5.11, -6.39],
  [-8.19, -3.98],
  [-10.03, -3.63],
];
function roof(out, lod) {
  faceFill(out, 'roof', SHEET, [], ([x, z]) => [x, roofY(x, z), z], up, C.zinc);
  for (const [a, b] of pairs(closed(SHEET))) {
    const w = edge(a, b, -1),
      h = (p) => roofY(p[0], p[2]);
    const A = w.p(0, 0),
      B = w.p(w.length, 0);
    face(
      out,
      'wood',
      [
        [A[0], h(A) - 0.172, A[2]],
        [B[0], h(B) - 0.172, B[2]],
        [B[0], h(B), B[2]],
        [A[0], h(A), A[2]],
      ],
      w.normal,
      C.frame,
    );
  }
  if (lod === 0) return;
  for (const x of [-9.4, -7.5, -5.7, -4, -2.1, -0.2, 1.6, 3.3, 5.1, 6.9, 8.7, 10.5]) {
    const l = x < -7.4 ? -3.52 : x < 2.6 ? -6.23 : x < 4.0 ? -4.5 : -3.68;
    const go = (x0, z, y) => [x0, roofY(x, z) + y, z];
    const [a, b, c, d] = [
      go(x - 0.085, l, -0.105),
      go(x + 0.085, l, -0.105),
      go(x + 0.085, 6.51, -0.105),
      go(x - 0.085, 6.51, -0.105),
    ];
    const lower = (v) => [v[0], v[1] - 0.19, v[2]];
    face(out, 'wood', [lower(a), lower(b), lower(c), lower(d)], [0, -1, 0], C.wood);
    for (const [p, q] of pairs(closed([a, b, c, d])))
      face(out, 'wood', [p, q, lower(q), lower(p)], [q[2] - p[2], 0, p[0] - q[0]], C.wood);
  }
  if (lod > 1)
    for (const z of [-3.56, -1.92, -0.37, 1.22, 2.81, 4.31, 6.2]) {
      const x0 = z < -3.12 ? -8.7 : -9.63,
        x1 = z < -3.72 ? 4.22 : 10.6;
      const p = [x0, roofY(x0, z) + 0.026, z],
        q = [x1, roofY(x1, z) + 0.026, z];
      face(
        out,
        'roof',
        [p, q, [q[0], q[1] + 0.006, z + 0.048], [p[0], p[1] + 0.006, z + 0.048]],
        up,
        C.zinc,
      );
    }
}
function rooms(out, lod) {
  if (lod === 0) return;
  for (const x of [-5.21, -0.25, 4.47]) {
    for (const z of [-0.82, 3.25]) {
      ring(
        out,
        'arch',
        [x, z],
        [
          [FLOOR - 0.03, 0.42],
          [FLOOR + 0.23, 0.54],
          [FLOOR + 0.37, 0.381],
          [6.02, 0.386],
          [6.17, 0.482],
          [6.35, 0.57],
        ],
        lod === 1 ? 5 : lod === 2 ? 9 : 13,
        C.red,
      );
    }
  }
  if (lod < 2) return;
  for (const x of [-6.95, -2.48, 2.34])
    for (const z of [1.2, 4.78]) {
      const count = lod === 2 ? 5 : 9;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * i) / count,
          b = (Math.PI * (i + 1)) / count;
        const p = (t, k) => [x + k, 6.18 + 0.95 * Math.sin(t), z + 1.58 * Math.cos(t)];
        face(
          out,
          'arch',
          [p(a, -2.1), p(b, -2.1), p(b, 2.1), p(a, 2.1)],
          [0, -1, 0],
          tint(C.pale, C.dark, noise(i, 17) * 0.49),
        );
      }
    }
}
const angular = (i) => Math.PI / 8 + (i * Math.PI) / 4;
const tower = (i, r, y) => [TX + r * Math.cos(angular(i)), y, TZ + r * Math.sin(angular(i))];
function towerWall(i, r) {
  const A = tower(i, r, 0),
    B = tower(i + 1, r, 0);
  return edge([A[0], A[2]], [B[0], B[2]], 1);
}
function minaret(out, lod) {
  const bottom = terrainGrades[8][2] - 0.34,
    cap = 24.62,
    r = 2.2,
    rs = 2.49;
  for (let i = 0; i < 8; i++) {
    const w = towerWall(i, r),
      n = w.length;
    const outline = [
      [0, 3.0],
      [n, 3.0],
      [n, cap],
      [0, cap],
    ];
    const windows =
      i === 1 || i === 5
        ? [{ x: n * 0.56, r: 0.13, b: 11.6 + i * 0.38, k: 13.0 + i * 0.38, h: 0.1 }]
        : [];
    const holes = windows.map((q) => opening(q, SECTIONS[lod]));
    faceFill(
      out,
      'wall',
      outline,
      holes,
      ([x, y]) => w.p(x, y),
      w.normal,
      tint(C.warm, C.ochre, noise(i, 76) * 0.31),
    );
    const lower = towerWall(i, rs);
    panel(out, 'footing', lower, 0, lower.length, bottom, 2.98, 0, C.core);
    const A = tower(i, rs, 2.98),
      B = tower(i + 1, rs, 2.98),
      D = tower(i, r, 3.26),
      E = tower(i + 1, r, 3.26);
    face(out, 'arch', [A, B, E, D], up, C.ochre);
    for (const q of windows) recess(out, w, { ...q, fill: 'glazing' }, lod, 0.32);
    const ys =
      lod === 0 ? [4.68, 8.6, 15.9, 21.8] : [4.68, 5.42, 8.6, 10.03, 15.9, 17.76, 21.8, 23.74];
    for (const y of ys)
      panel(
        out,
        'dark',
        w,
        0,
        n,
        y,
        y + 0.32,
        0.025,
        tint(C.dark, C.ochre, noise(i, Math.round(y)) * 0.23),
      );
    if (lod > 0) {
      courses(out, 'wall', w, outline, holes, lod, i + 9);
      for (let j = 0; j < (lod === 1 ? 20 : 47); j++) {
        const h = 3.38 + j * (lod === 1 ? 0.98 : 0.418);
        const l = j % 2 === 0 ? 0.23 : 0.14,
          r = n - l;
        if (h > 23.96) continue;
        panel(out, 'dark', w, 0.022, l, h, h + 0.267, 0.027, C.dark);
        panel(out, 'dark', w, r, n - 0.019, h, h + 0.267, 0.027, C.dark);
      }
      if (i === 4 || i === 5) {
        for (let j = 0; j < 7; j++) {
          const x = n * 0.18 + j * n * 0.096,
            y = 20.71 + (j % 2) * 0.07;
          panel(out, 'dark', w, x, x + 0.055, y, y + 0.28 + (j % 3) * 0.032, 0.041, C.dark);
          if (j % 2 === 0)
            panel(out, 'dark', w, x - 0.05, x + 0.12, y + 0.43, y + 0.49, 0.042, C.dark);
        }
      }
    }
    const A0 = tower(i, 2.81, cap + 0.34),
      B0 = tower(i + 1, 2.81, cap + 0.34);
    const A1 = tower(i, 0.41, cap + 1.04),
      B1 = tower(i + 1, 0.41, cap + 1.04);
    face(out, 'roof', [A0, B0, B1, A1], up, tint(C.zinc, C.frame, noise(i, 43) * 0.17));
    face(out, 'roof', [A1, B1, [TX, cap + 1.073, TZ]], up, C.zinc);
    const normal = w.normal;
    face(
      out,
      'wood',
      [A0, B0, [B0[0], B0[1] - 0.16, B0[2]], [A0[0], A0[1] - 0.16, A0[2]]],
      normal,
      C.frame,
    );
    if (lod > 0) {
      const lo = tower(i, 2.21, cap - 0.52),
        hi = tower(i, 2.79, cap + 0.21);
      const px = hi[0] - lo[0],
        pz = hi[2] - lo[2];
      const l = Math.hypot(px, pz),
        ux = (-pz / l) * 0.075,
        uz = (px / l) * 0.075;
      face(
        out,
        'wood',
        [
          [lo[0] + ux, lo[1], lo[2] + uz],
          [hi[0] + ux, hi[1], hi[2] + uz],
          [hi[0] - ux, hi[1], hi[2] - uz],
          [lo[0] - ux, lo[1], lo[2] - uz],
        ],
        up,
        C.frame,
      );
      face(
        out,
        'wood',
        [
          tower(i, 2.12, cap - 0.18),
          tower(i + 1, 2.12, cap - 0.18),
          tower(i + 1, 2.78, cap + 0.18),
          tower(i, 2.78, cap + 0.18),
        ],
        [0, -1, 0],
        C.wood,
      );
    }
  }
}
function build(target, lod) {
  const out = rotate(target);
  walls(out, lod);
  roof(out, lod);
  rooms(out, lod);
  minaret(out, lod);
}
export const buildMaster = outward((out) => build(out, 3), { grade: -3 });
export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
