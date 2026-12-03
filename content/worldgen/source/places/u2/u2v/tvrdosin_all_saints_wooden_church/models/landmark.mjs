import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  logs: { slot: 'wall', graph: 'wood_log', roughness: 0.94 },
  boards: { slot: 'wall', graph: 'wood_vertical', roughness: 0.95 },
  shingles: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.94 },
  oak: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  closed: { slot: 'door', graph: 'wood_vertical', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
};

const {
  frame: { east, south },
  footprintUV: f,
  gradeGrid,
} = site;
const P = ([u, y, v]) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const ecru = rgb('aea28b'),
  piers = rgb('a7987c'),
  wall = rgb('554b41'),
  oldWood = rgb('50453c');
const dark = rgb('383127'),
  roof = rgb('5b584f'),
  rim = rgb('6b655a'),
  iron = rgb('424640');
const hue = (color, t) => color.map((v) => v * t);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};
const x3 = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
const yAt = ([x, z], y) => [x, y, z];
const rear = [f[4], f[5], f[6], f[7], [1.878, -2.85]];
const nave = rect(-7.05, 2.3, -2.81, 3.29);
const chancel = rect(1.88, 9.31, -2.79, 3.34);
const vestry = [f[4], f[5], [9.03, -2.79], [4.23, -2.79]];
const gallery = rect(f[0][0], f[8][0], f[0][1], f[9][1]);

function local(out) {
  return {
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(P), P(n), uv, c),
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(P), P(n), uv, c),
    addConvexPolygon: (s, r, p, n, uv, c) => out.addConvexPolygon(s, r, p.map(P), P(n), uv, c),
  };
}

function grade(u, v) {
  const { center, values } = gradeGrid;
  const a = u + center,
    b = v + center,
    i = Math.floor(a),
    j = Math.floor(b),
    p = a - i,
    q = b - j;
  return (
    (values[j][i] * (1 - p) + values[j][i + 1] * p) * (1 - q) +
    (values[j + 1][i] * (1 - p) + values[j + 1][i + 1] * p) * q
  );
}

function vertical(out, slot, plan, y0, y1, color) {
  const r = outwardRing(plan);
  for (let j = 0; j < r.length; j++) {
    const a = r[j],
      b = r[(j + 1) % r.length];
    quad4(out, slot, yAt(a, y0), yAt(b, y0), yAt(b, y1), yAt(a, y1), color);
  }
}

function footing(out, ring, y = 0.48) {
  const q = outwardRing(ring);
  for (let j = 0; j < q.length; j++) {
    const a = q[j],
      b = q[(j + 1) % q.length];
    quad4(
      out,
      'stone',
      yAt(a, grade(...a) - 0.24),
      yAt(b, grade(...b) - 0.24),
      yAt(b, y),
      yAt(a, y),
      ecru,
    );
  }
}

function walls(out, plan, y1, level) {
  const ring = outwardRing(plan),
    low = 0.46;
  vertical(out, 'logs', ring, low, y1, wall);
  footing(out, ring);
  if (level < 2) return;
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const rows = Math.ceil((y1 - low) / (level === 3 ? 0.216 : 0.285));
    for (let j = 0; j < rows; j++) {
      const a = low + ((y1 - low) * j) / rows,
        b = low + ((y1 - low) * (j + 1)) / rows;
      const d = 0.019 + 0.018 * Math.sin(j * 1.195 + i * 0.24) ** 2;
      fbox(
        out,
        'logs',
        F,
        -0.034,
        F.length + 0.03,
        a,
        b - 0.004,
        -0.016,
        d,
        hue(wall, 0.975 + 0.045 * Math.sin(i * 7 + j * 1.7)),
      );
      if (level === 3 && j % 3 === 0)
        fbox(out, 'oak', F, -0.123, 0.112, a + 0.014, b - 0.011, 0.018, 0.078, hue(oldWood, 0.92));
    }
  }
}

function aperture(out, F, u, y, w, h, level, entrance = false) {
  const [a, b] = [u - w / 2, u + w / 2];
  fbox(out, 'closed', F, a, b, y, y + h, 0.037, 0.074, entrance ? oldWood : dark);
  if (level === 0) return;
  const p = entrance ? 0.09 : 0.06;
  for (const [l, r] of [
    [a - p, a],
    [b, b + p],
  ])
    fbox(out, 'oak', F, l, r, y, y + h, 0.032, 0.13, oldWood);
  fbox(out, 'oak', F, a - p, b + p, y + h, y + h + p, 0.041, 0.15, oldWood);
  if (!entrance) {
    fbox(out, 'oak', F, a - p, b + p, y - p, y, 0.039, 0.153, oldWood);
  }
  if (level < 2) return;
  if (entrance) {
    for (const h0 of [0.56, 1.25])
      fbox(out, 'iron', F, a + 0.025, b - 0.025, y + h0, y + h0 + 0.034, 0.091, 0.13, iron);
    fbox(out, 'iron', F, b - 0.17, b - 0.11, y + h * 0.43, y + h * 0.52, 0.091, 0.137, iron);
  } else {
    fbox(out, 'oak', F, u - 0.021, u + 0.021, y, y + h, 0.076, 0.123, oldWood);
    fbox(out, 'oak', F, a, b, y + h * 0.63, y + h * 0.63 + 0.037, 0.077, 0.128, oldWood);
  }
}

function roofTile(out, vertices, tintColor) {
  const [a, b, c] = vertices;
  const along = unit(sub(b, a));
  const roughNormal = unit(x3(along, sub(c, a)));
  const n = roughNormal[1] < 0 ? roughNormal.map((x) => -x) : roughNormal;
  const across = x3(n, along);
  const points = roughNormal[1] < 0 ? [...vertices].reverse() : vertices;
  const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0);
  const uv = points.map((p) => [dot(sub(p, a), along), Math.abs(dot(sub(p, a), across))]);
  if (points.length === 4) out.addQuad('shingles', 'metric:uv', points, n, uv, tintColor);
  else out.addTriangle('shingles', 'metric:uv', points, n, uv, tintColor);
}

function hip(out, { span, ridge, eave, extra = 0 }, level) {
  const [a, b, c, d] = span;
  const [l, r] = ridge;
  roofTile(out, [a, b, r, l], roof);
  roofTile(out, [c, d, l, r], hue(roof, 0.94));
  roofTile(out, [d, a, l], hue(roof, 1.05));
  roofTile(out, [b, c, r], hue(roof, 0.97));
  quad4(out, 'oak', ...span.map(([x, , z]) => [x, eave - 0.042, z]), oldWood);
  if (level < 1) return;
  for (const [i, p] of span.entries()) {
    const q = span[(i + 1) % 4];
    beam(out, 'oak', p, q, 0.084, 0.105, rim);
    if (level < 2) continue;
    const to = i < 2 ? r : l;
    for (let j = 0; j <= Math.floor(Math.hypot(...sub(q, p)) / 0.58); j++) {
      const u = lerp(p, q, (j + 0.17) / (Math.hypot(...sub(q, p)) / 0.58 + 1)),
        v = lerp(u, to, 0.067);
      const base = [u[0], eave - 0.098, u[2]];
      beam(out, 'oak', base, [v[0], v[1] - 0.085, v[2]], 0.081, 0.09, oldWood);
    }
  }
  beam(out, 'shingles', l, r, 0.138 + 0.02 * extra, 0.107, rim);
  if (level > 1)
    for (let i = 0; i < 4; i++)
      beam(out, 'shingles', span[i], i === 0 || i === 3 ? l : r, 0.097, 0.092, rim);
}

const plane = (a, b, z0, z1, y) => rect(a, b, z0, z1).map((p) => yAt(p, y));
const baseY = 2.18;
function lowerGallery(out, level) {
  const outer = plane(f[0][0], f[8][0], f[0][1], f[9][1], baseY);
  const inner = plane(-6.94, 2.22, -2.81, 3.28, 3.38);
  // The low roof skirts stop before the higher east range and leave the open shaded bays below.
  for (const j of [0, 2, 3]) {
    const k = (j + 1) % 4;
    roofTile(out, [outer[j], outer[k], inner[k], inner[j]], hue(roof, j === 3 ? 0.965 : 1));
    if (level > 0) beam(out, 'oak', outer[j], outer[k], 0.12, 0.111, rim);
    const a = gallery[j],
      b = gallery[k],
      L = Math.hypot(...sub(b, a));
    const D = wallFace(b, a);
    const stocks = {
      0: [
        [0.04, true],
        [0.34, false],
        [0.62, false],
        [0.92, true],
      ],
      2: [
        [0.04, true],
        [0.27, false],
        [0.54, false],
        [0.78, false],
        [0.95, true],
      ],
      3: [
        [0.038, true],
        [0.386, true],
        [0.69, true],
        [0.958, true],
      ],
    }[j];
    for (const [t, stout] of stocks) {
      const q = lerp(a, b, t),
        y = grade(...q),
        u = D.length * (1 - t);
      const size = stout ? 0.29 : 0.148;
      fbox(
        out,
        'stone',
        D,
        u - size,
        u + size,
        y - 0.18,
        y + (stout ? 1.16 : 0.284),
        -0.4,
        0.075,
        piers,
      );
      beam(
        out,
        'oak',
        yAt(q, y + (stout ? 1.03 : 0.265)),
        yAt(q, baseY + 0.018),
        stout ? 0.212 : 0.151,
        stout ? 0.245 : 0.157,
        oldWood,
      );
      if (level > 1 && !stout && t * L > 1.25) {
        const [x, z] = lerp(q, b, 0.061);
        beam(out, 'oak', yAt(q, 1.63), [x, baseY - 0.045, z], 0.094, 0.103, oldWood);
      }
    }
  }
  const entries = [
    { F: facade([-7.3, 0], [0, 1]), w: 0.78, d: [0.3, 1.3], base: 2.17, peak: 3.4 },
    { F: facade([-2.18, 3.28], [1, 0]), w: 0.73, d: [0.49, 1.76], base: 2.12, peak: 3.22 },
    { F: facade([-3.85, -2.81], [-1, 0]), w: 0.69, d: [0.45, 1.41], base: 2.11, peak: 3.2 },
  ];
  for (const {
    F,
    w,
    d: [d0, d1],
    base,
    peak,
  } of entries) {
    const pp = (x, y, z) => F.P(x, y, z);
    for (const s of [-1, 1]) {
      roofTile(
        out,
        [pp(s * w, base, d0), pp(s * w, base, d1), pp(0, peak, d1), pp(0, peak, d0)],
        rim,
      );
      if (level > 0) beam(out, 'oak', pp(s * w, base, d1), pp(0, peak, d1), 0.091, 0.104, rim);
    }
    beam(out, 'shingles', pp(0, peak, d0), pp(0, peak, d1), 0.128, 0.112, rim);
    if (level > 0) fbox(out, 'stone', F, -0.47, 0.47, 0.054, 0.41, 0.15, 0.7, ecru);
  }
}

function tower(out, level) {
  const cx = -4.66,
    cz = 0.13;
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8 + 0.0625) * 2 * Math.PI;
    return [cx + 0.59 * Math.cos(a), cz + 0.59 * Math.sin(a)];
  });
  vertical(out, 'boards', ring, 8.38, 10.58, oldWood);
  const outline = outwardRing(ring);
  for (const [i, a] of outline.entries()) {
    const F = wallFace(a, outline[(i + 1) % outline.length]);
    if (i % 2 === 0) aperture(out, F, F.length * 0.52, 9.82, 0.17, 0.37, Math.min(level, 2));
    if (level > 1) fbox(out, 'oak', F, 0.033, 0.082, 8.55, 10.51, 0.012, 0.067, oldWood);
  }
  const profile = [
    [10.54, 0.72, 0.72],
    [10.81, 0.59, 0.59],
    [11.22, 0.42, 0.42],
    [11.65, 0.279, 0.279],
    [12.02, 0.19, 0.19],
    [12.33, 0.072, 0.072],
    [12.48, 0.006, 0.006],
  ];
  lathe(out, 'shingles', [cx, cz], profile, [8, 10, 14, 20][level], rim);
  lathe(
    out,
    'iron',
    [cx, cz],
    [
      [12.421, 0.05, 0.05],
      [12.554, 0.112, 0.112],
      [12.64, 0.104, 0.104],
      [12.714, 0.011, 0.011],
    ],
    8,
    iron,
  );
  beam(out, 'iron', [cx, 12.5, cz], [cx, 13.16, cz], 0.039, 0.041, iron);
  beam(out, 'iron', [cx - 0.145, 12.98, cz], [cx + 0.145, 12.98, cz], 0.034, 0.038, iron);
}

export function build(out, level) {
  const O = local(out);
  walls(O, nave, 4.69, level);
  walls(O, chancel, 3.86, level);
  walls(O, vestry, 2.83, level);
  lowerGallery(O, level);
  aperture(O, facade([-7.05, 0], [0, 1]), -0.06, 0.41, 1.01, 1.91, level, true);
  aperture(O, facade([-2.22, 3.29], [1, 0]), -0.02, 0.43, 0.89, 1.83, level, true);
  for (const x of [-3.31, 1.0]) aperture(O, facade([x, 3.29], [1, 0]), 0, 3.57, 0.35, 0.62, level);
  for (const x of [5.31, 7.73]) aperture(O, facade([x, 3.34], [1, 0]), 0, 2.46, 0.394, 0.92, level);
  aperture(O, facade([8.17, -2.79], [-1, 0]), 0, 0.44, 0.72, 1.77, level, true);
  hip(
    O,
    {
      span: plane(-7.55, 2.78, -3.13, 3.65, 4.65),
      ridge: [
        [-4.66, 8.64, 0.15],
        [2.28, 8.64, 0.15],
      ],
      eave: 4.65,
    },
    level,
  );
  hip(
    O,
    {
      span: plane(1.96, 9.71, -3.18, 3.7, 3.81),
      ridge: [
        [3.19, 7.18, 0.11],
        [7.32, 7.18, 0.11],
      ],
      eave: 3.81,
    },
    level,
  );
  const lower = [yAt(rear[0], 2.66), yAt(rear[1], 2.66)];
  roofTile(O, [lower[0], lower[1], [9.19, 4.59, -2.55], [4.22, 4.59, -2.55]], roof);
  if (level > 0) beam(O, 'oak', lower[0], lower[1], 0.14, 0.097, rim);
  tower(O, level);
  // Small chancel cross is subordinate to the timber belfry photographed on the west ridge.
  beam(O, 'iron', [7.31, 7.15, 0.11], [7.31, 7.71, 0.11], 0.031, 0.036, iron);
  beam(O, 'iron', [7.18, 7.53, 0.11], [7.45, 7.53, 0.11], 0.03, 0.04, iron);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
