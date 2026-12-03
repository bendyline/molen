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
  trim: surface('trim', 'brick_stack', 0.95),
  dome: surface('roof', 'brick_longformat', 0.96),
  plinth: surface('foundation', 'stone_limestone_raw', 0.95),
  grille: surface('window', 'stone_limestone_raw', 0.95),
  beam: { slot: 'trim', localRef: 'color:#6a5140', name: 'Retained timber peg', roughness: 0.99 },
  passage: { slot: 'door', localRef: 'color:#51443a', name: 'Recessed tomb doorway', roughness: 1 },
};
const C = palette({
  clay: 'ac8870',
  earth: '997661',
  mortar: 'bf9e86',
  restored: 'b5977d',
  pale: 'cba992',
  dusk: '886752',
  shadow: '775947',
  cap: 'c5a38b',
  dome: 'bea28c',
  tooth: '9b7660',
  grille: 'dcccbb',
  stone: 'bab2a1',
});
const {
  axis: [U, V],
  lowerStep,
  upperStep: threshold,
} = JSON.parse(readFileSync(new URL('../ali-plan.json', import.meta.url), 'utf8'));
const F = [0, 0, 1],
  B = [0, 0, -1],
  TAU = Math.PI * 2,
  floor = -1.1;
const shade = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const noise = (i, j) => ((((i * 401 + j * 719 + i * j * 67 + 737) % 1481) + 1481) % 1481) / 1481;
const pos = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function rotated(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(pos), pos(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(pos), pos(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(pos), pos(n), u, c);
    },
  };
}
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function fill(out, key, outline, holes, project, n, color) {
  const points = outline.concat(...holes);
  let cursor = outline.length;
  const offsets = holes.map((h) => {
    const start = cursor;
    cursor += h.length;
    return start;
  });
  const indices = earcut(points.flat(), offsets);
  for (let i = 0; i < indices.length; i += 3) {
    face(
      out,
      key,
      indices.slice(i, i + 3).map((j) => project(points[j])),
      n,
      color,
    );
  }
}
function arch(bl, spring, peak, width, n) {
  const right = Array.from({ length: n + 1 }, (_, i) => {
    const f = i / n;
    return [width * (1 - f), mix(spring, peak, Math.sin(f * Math.PI * 0.5))];
  });
  return [
    [-width, bl],
    [width, bl],
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}
function reveal(out, key, ring, a, b, guide, color) {
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    face(out, key, [a(p), a(q), b(q), b(p)], guide(p, q, i), color);
  }
}
function border(out, key, a, b, toPlane, n, c) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    face(out, key, [a[i], a[j], b[j], b[i]].map(toPlane), n, c);
  }
}
const hall = [
  [-5.06, 6.9],
  [-7.82, 3.95],
  [-7.91, -2.05],
  [-4.96, -5.4],
  [4.95, -5.4],
  [7.92, -2.19],
  [7.87, 4.02],
  [5.05, 6.9],
];
const chamber = [
  [-4.01, -4.8],
  [-5.65, -6.06],
  [-5.86, -9.52],
  [-4.4, -11.84],
  [4.4, -11.84],
  [5.86, -9.72],
  [5.7, -6.08],
  [3.96, -4.8],
];
function panelWall(out, polygon, height, lod, rear) {
  const segmentCount = [2, 4, 7, 10][lod];
  const onRoof = ([x, z]) => [x, height, z];
  fill(out, 'wall', polygon, [], onRoof, up, rear ? C.earth : C.restored);
  for (let i = 1; i < polygon.length - 2; i++) {
    if (i === 3 && !rear) continue;
    const [x, z] = polygon[i],
      [q, r] = polygon[i + 1],
      w = Math.hypot(q - x, r - z);
    const ux = (q - x) / w,
      uz = (r - z) / w;
    const n = [uz, 0, -ux];
    const plane =
      (d) =>
      ([s, y]) => [x + ux * (s + w / 2) + n[0] * d, y, z + uz * (s + w / 2) + n[2] * d];
    const color = shade(C.clay, C.earth, 0.3 + 0.44 * noise(i, rear ? 20 : 7));
    const portHalf = Math.min(w * 0.29, rear ? 1.24 : 1.42);
    const inset = arch(rear ? 0.76 : 0.56, height - 2.65, height - 0.93, portHalf, segmentCount);
    fill(out, 'wall', rect(-w / 2, w / 2, floor, height), [inset], plane(0), n, color);
    fill(out, 'wall', inset, [], plane(-0.22), n, shade(C.dusk, C.earth, 0.38));
    const inward = (a, b, j) =>
      j === 0
        ? up
        : [
            -Math.sign(a[0] * 0.55 + b[0] * 0.45) * ux,
            -0.25,
            -Math.sign(a[0] * 0.55 + b[0] * 0.45) * uz,
          ];
    reveal(out, 'trim', inset, plane(0), plane(-0.22), inward, C.dusk);
    const order = arch(
      rear ? 0.68 : 0.48,
      height - 2.63,
      height - 0.79,
      portHalf + 0.12,
      segmentCount,
    );
    border(out, 'trim', inset, order, plane(0.027), n, C.earth);
    if (lod) {
      const depth = 0.115,
        rise = 0.114;
      for (const [low, high, projection] of [
        [height - 0.89, height - 0.77, 0.058],
        [height - 0.37, height - 0.26, depth],
        [height - 0.21, height - 0.09, 0.154],
      ]) {
        const band = rect(-w / 2, w / 2, low, high);
        fill(out, 'trim', band, [], plane(projection), n, shade(C.earth, C.cap, projection * 2.1));
        face(
          out,
          'trim',
          [
            plane(0)([-w / 2, low + rise]),
            plane(0)([w / 2, low + rise]),
            plane(projection)([w / 2, low + rise]),
            plane(projection)([-w / 2, low + rise]),
          ],
          up,
          C.mortar,
        );
      }
    }
    if (lod > 1) {
      const surround = rect(-portHalf - 0.42, portHalf + 0.42, 0.43, height - 0.54);
      const inner = rect(-portHalf - 0.34, portHalf + 0.34, 0.5, height - 0.63);
      border(out, 'trim', surround, inner, plane(0.052), n, C.restored);
      for (let j = 0; j < Math.round(w * 3); j++) {
        const a = -w / 2 + (j + 0.12) / 3;
        if (a + 0.235 > w / 2) break;
        const section = rect(a, a + 0.235, height - 0.72, height - 0.59);
        fill(
          out,
          'trim',
          section,
          [],
          plane(0.062 + noise(i, j) * 0.04),
          n,
          shade(C.earth, C.mortar, noise(i, j) * 0.7),
        );
      }
    }
  }
  const ends = [
    [polygon[0], polygon[1]],
    [polygon.at(-2), polygon.at(-1)],
  ];
  for (const [[x, z], [q, r]] of ends) {
    const n = [r - z, 0, x - q];
    face(
      out,
      'wall',
      [
        [x, floor, z],
        [q, floor, r],
        [q, height, r],
        [x, height, z],
      ],
      n,
      C.clay,
    );
  }
  if (!rear) {
    for (const [a, b, z] of [
      [-5.06, -4.72, 6.9],
      [4.72, 5.05, 6.9],
    ]) {
      face(
        out,
        'wall',
        rect(a, b, floor, height).map(([x, y]) => [x, y, z]),
        F,
        C.clay,
      );
    }
    for (const [a, b, y] of [
      [-4.96, -4.5, floor],
      [-4.5, 4.5, 6.9],
      [4.5, 4.95, floor],
    ]) {
      face(
        out,
        'wall',
        rect(a, b, y, height).map(([x, t]) => [x, t, -5.4]),
        B,
        C.clay,
      );
    }
  }
}

function cupola(out, z, base, radius, height, drum, lod) {
  const count = [10, 24, 36, 54][lod],
    rings = [4, 8, 13, 20][lod];
  const r = (t) => radius * Math.pow(1 - Math.min(0.9996, t) * Math.min(0.9996, t), 0.72);
  const point = (a, t, depth = 0) => [
    (r(t) + depth) * Math.cos(a),
    base + drum + t * height,
    z + (r(t) + depth) * Math.sin(a),
  ];
  for (let i = 0; i < count; i++) {
    const a = (i * TAU) / count,
      b = ((i + 1) * TAU) / count,
      m = (a + b) / 2,
      n = [Math.cos(m), 0, Math.sin(m)];
    if (drum > 0.35) {
      for (const [y0, y1, bias] of [
        [0, drum - 0.11, 0.035],
        [drum - 0.11, drum + 0.014, 0.084],
      ]) {
        const p = (f, y) => [
          (radius + bias) * Math.cos(f),
          base + y,
          z + (radius + bias) * Math.sin(f),
        ];
        face(
          out,
          'wall',
          [p(a, y0), p(b, y0), p(b, y1), p(a, y1)],
          n,
          shade(C.earth, C.mortar, bias * 3),
        );
      }
    }
    for (let row = 0; row < rings; row++) {
      const l = row / rings,
        h = (row + 1) / rings,
        v0 = r(l),
        v1 = r(h),
        slope = ((v0 - v1) * rings) / height,
        len = Math.hypot(1, slope);
      out.addQuad(
        'dome',
        'metric:uv',
        [point(a, l), point(a, h), point(b, h), point(b, l)],
        [n[0] / len, slope / len, n[2] / len],
        [
          [a * v0, base + l * height],
          [a * v1, base + h * height],
          [b * v1, base + h * height],
          [b * v0, base + l * height],
        ],
        shade(C.dome, C.cap, 0.11 + noise(i, row) * 0.28),
      );
    }
  }
  face(
    out,
    'dome',
    Array.from({ length: count }, (_, i) => point((i * TAU) / count, 1)),
    up,
    C.cap,
  );
  if (drum > 0.35) {
    for (const a of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
      const n = [Math.cos(a), 0, Math.sin(a)],
        du = [-n[2], 0, n[0]];
      const plane =
        (d) =>
        ([u, y]) => [
          (radius + d) * n[0] + du[0] * u,
          base + y,
          z + (radius + d) * n[2] + du[2] * u,
        ];
      const lower = drum * 0.31,
        upper = drum * 0.82;
      const hole = arch(lower, drum * 0.67, upper, 0.32, [2, 3, 5, 6][lod]);
      fill(out, 'passage', hole, [], plane(0.112), n, C.shadow);
      const rim = arch(lower - 0.055, drum * 0.665, upper + 0.058, 0.379, [2, 3, 5, 6][lod]);
      border(out, 'trim', hole, rim, plane(0.137), n, C.restored);
      if (lod > 1) {
        for (let j = 0; j < 5; j++)
          for (let k = 0; k < 4; k++) {
            const u = -0.25 + j * 0.125,
              y = lower + 0.051 + k * 0.118;
            face(
              out,
              'grille',
              [
                [u - 0.041, y],
                [u, y + 0.051],
                [u + 0.041, y],
                [u, y - 0.051],
              ].map(plane(0.148)),
              n,
              C.grille,
            );
          }
      }
    }
  }
  if (!lod) return;
  const levels =
    drum > 0.35 ? [0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.84] : [0.16, 0.3, 0.45, 0.6, 0.73];
  for (const [j, t] of levels.entries()) {
    const step = Math.round(r(t) * [0, 3.1, 5.2, 6.8][lod]);
    for (let i = 0; i < step; i++) {
      const a = ((i + (j % 2) * 0.5) * TAU) / step,
        w = (0.091 + 0.04 * noise(i, j)) / r(t);
      const lo = point(a - w, t - 0.014, -0.025),
        ro = point(a + w, t - 0.014, -0.025),
        lt = point(a - w, t + 0.012, 0.105),
        rt = point(a + w, t + 0.012, 0.105),
        lb = point(a - w, t - 0.009, 0.126),
        rb = point(a + w, t - 0.009, 0.126);
      face(
        out,
        'trim',
        [lb, rb, rt, lt],
        [Math.cos(a), 0, Math.sin(a)],
        shade(C.tooth, C.dusk, noise(j, i) * 0.67),
      );
      face(out, 'trim', [lo, ro, rb, lb], [0, -1, 0], C.shadow);
      if (lod > 1)
        face(
          out,
          'trim',
          [lt, rt, point(a + w, t + 0.022, -0.029), point(a - w, t + 0.022, -0.029)],
          up,
          C.cap,
        );
    }
  }
}

function portal(out, lod) {
  const half = 4.72,
    Z = 11.88,
    back = 7.16,
    H = 13.54,
    n = [3, 5, 9, 14][lod];
  const z = (y) => Z + 0.014 * Math.max(0, y);
  const plane =
    (d) =>
    ([x, y]) => [x, y, z(y) + d];
  const front = plane(0),
    deep = ([x, y]) => [x, y, back],
    leaf = ([x, y]) => [x, y, back - 0.22];
  const mouth = arch(threshold, 6.55, 9.91, 2.59, n);
  const neck = arch(threshold + 0.014, 6.28, 9.3, 2.32, n);
  fill(out, 'wall', rect(-half, half, floor, H), [mouth], front, F, C.clay);
  reveal(
    out,
    'trim',
    mouth,
    front,
    deep,
    (a, b, i) => (i === 0 ? up : [-Math.sign(a[0] + b[0]), -0.25, 0]),
    C.dusk,
  );
  border(out, 'trim', mouth, neck, deep, F, C.restored);
  const door = rect(-1.29, 1.29, threshold + 0.025, 3.38);
  fill(out, 'wall', neck, [door], deep, F, C.earth);
  reveal(
    out,
    'trim',
    door,
    deep,
    leaf,
    (_a, _b, i) => [up, [-1, 0, 0], [0, -1, 0], [1, 0, 0]][i],
    C.dusk,
  );
  fill(out, 'passage', door, [], leaf, F, C.shadow);
  const outer = arch(threshold - 0.12, 6.59, 10.16, 2.81, n);
  border(out, 'trim', mouth, outer, plane(0.033), F, C.restored);
  for (const s of [-1, 1]) {
    face(
      out,
      'wall',
      [
        [s * half, floor, back - 0.31],
        [s * half, floor, z(floor)],
        [s * half, H, z(H)],
        [s * half, H, back - 0.31],
      ],
      [s, 0, 0],
      C.clay,
    );
    const side = (y0, y1, z0, z1) => [
      [s * (half + 0.011), y0, z0],
      [s * (half + 0.011), y0, z1],
      [s * (half + 0.011), y1, z1],
      [s * (half + 0.011), y1, z0],
    ];
    face(out, 'trim', side(2.6, 12.93, 10.78, 11.18), [s, 0, 0], C.earth);
    if (lod > 1)
      for (let j = 0; j < 3; j++) {
        const y = 7.23 + j * 1.92;
        block(
          out,
          'beam',
          s * half - (s < 0 ? 0.35 : 0),
          y,
          9.64 + noise(j, 21) * 0.36,
          0.36,
          0.136,
          0.139,
          C.shadow,
        );
      }
  }
  face(
    out,
    'wall',
    [[-half, H, back - 0.31], [half, H, back - 0.31], front([half, H]), front([-half, H])],
    up,
    C.earth,
  );
  face(
    out,
    'wall',
    [
      [-half, 8.17, back - 0.31],
      [half, 8.17, back - 0.31],
      [half, H, back - 0.31],
      [-half, H, back - 0.31],
    ],
    B,
    C.earth,
  );
  const trims = lod ? 3 : 1;
  for (let i = 0; i < trims; i++) {
    const innerX = 3.02 + i * 0.49,
      y = 10.45 + i * 1.19;
    const outline = rect(-innerX - 0.12, innerX + 0.12, threshold - 0.02, y + 0.14);
    const inner = rect(-innerX, innerX, threshold - 0.01, y);
    border(
      out,
      'trim',
      outline,
      inner,
      plane(0.053 + i * 0.009),
      F,
      shade(C.earth, C.restored, 0.21 + i * 0.19),
    );
  }
  const crown = lod === 0 ? 6 : lod === 1 ? 15 : 34;
  for (let i = 0; i < crown; i++) {
    const x = -half + (i * 2 * half) / crown + 0.018,
      w = (2 * half) / crown - 0.033;
    const hh = 0.05 + noise(i, 14) * 0.21;
    block(
      out,
      'trim',
      x,
      H - 0.09,
      11.92,
      w,
      hh + 0.08,
      0.19,
      shade(C.earth, C.mortar, noise(i, 15) * 0.68),
    );
  }
  if (lod > 1)
    for (const [x, y] of [
      [-3.42, 7.82],
      [3.28, 10.1],
      [-2.91, 11.14],
      [1.08, 11.04],
      [2.93, 11.3],
      [-0.81, 11.11],
    ]) {
      block(out, 'beam', x, y, z(y) - 0.025, 0.137, 0.134, 0.212, C.shadow);
    }
  block(out, 'plinth', -2.8, floor, 11.85, 5.6, lowerStep - floor, 1.14, C.stone);
  block(out, 'plinth', -2.73, lowerStep, back - 0.23, 5.46, threshold - lowerStep, 5.21, C.stone);
}

function ruinedNorthReturn(out, lod) {
  const z = -11.78,
    bottom = 6.78;
  const slop = [
    [-4.36, bottom],
    [4.4, bottom],
    [4.4, 10.68],
    [3.88, 10.65],
    [2.85, 10.33],
    [2.1, 10.12],
    [1.77, 9.65],
    [0.15, 9.31],
    [-1.22, 8.95],
    [-2.07, 8.7],
    [-2.23, 8.42],
    [-3.21, 8.31],
    [-4.36, 7.75],
  ];
  const outer = ([x, y]) => [x, y, z],
    inner = ([x, y]) => [x, y, z + 0.63];
  fill(out, 'wall', slop, [], outer, B, C.clay);
  fill(out, 'wall', slop, [], inner, F, C.restored);
  reveal(out, 'wall', slop, outer, inner, (_a, _b, j) => (j === 0 ? [0, -1, 0] : up), C.clay);
  if (lod > 1) {
    for (let i = 0; i < 8; i++) {
      const x = -4.28 + i * 1.02,
        y = 7.53 + i * 0.357;
      block(out, 'trim', x, y, z - 0.066, 0.42 + noise(i, 72) * 0.16, 0.12, 0.139, C.earth);
    }
  }
}
function build(builder, lod) {
  const out = rotated(builder);
  panelWall(out, hall, 8.23, lod, false);
  panelWall(out, chamber, 6.92, lod, true);
  cupola(out, 0.29, 8.23, 4.75, 5.42, 1.97, lod);
  cupola(out, -8.11, 6.92, 3.54, 3.8, 0.03, lod);
  ruinedNorthReturn(out, lod);
  portal(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
