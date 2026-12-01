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
  base: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  logs: { slot: 'wall', graph: 'wood_log', roughness: 0.9 },
  boards: { slot: 'wall', graph: 'wood_vertical', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.94 },
  fascia: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
  shutter: { slot: 'door', graph: 'wood_vertical', roughness: 0.93 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
};

const {
  frame: { east, south },
  footprintUV,
  gradeGrid,
} = site;
const P = ([u, y, v]) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const tan = rgb('ad9f88'),
  stone = rgb('b3a891'),
  lightStone = rgb('bdaf97');
const timber = rgb('534338'),
  boards = rgb('5d493b'),
  trim = rgb('4b3c31');
const greyRoof = rgb('59534a'),
  eave = rgb('685e51'),
  cap = rgb('644f45');
const iron = rgb('373a36'),
  dark = rgb('292821'),
  door = rgb('4f4034');
const tint = (rgb, f) => rgb.map((x) => x * f);
const mix = (x, y, k) => x + (y - x) * k;
const lerp = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const volume = (cx, cz, rx, rz) => rect(cx - rx, cx + rx, cz - rz, cz + rz);
const point = ([x, z], y) => [x, y, z];
const norm = (q) => {
  const b = Math.hypot(...q);
  return q.map((n) => n / b);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const diff = (a, b) => a.map((v, i) => v - b[i]);

function frame(out) {
  const orient = ([x, y, z]) => P([x, y, z]);
  return {
    addTriangle: (slot, ref, p, n, uv, c) => out.addTriangle(slot, ref, p.map(P), orient(n), uv, c),
    addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(P), orient(n), uv, c),
    addConvexPolygon: (slot, ref, p, n, uv, c) =>
      out.addConvexPolygon(slot, ref, p.map(P), orient(n), (p) => uv(p), c),
  };
}

function wallRing(out, slot, ring, low, high, color) {
  const R = outwardRing(ring);
  for (let j = 0; j < R.length; j++) {
    const a = R[j],
      b = R[(j + 1) % R.length];
    quad4(out, slot, point(a, low), point(b, low), point(b, high), point(a, high), color);
  }
}

function grade(x, z) {
  const { spacing, center, values } = gradeGrid;
  const u = x / spacing + center,
    v = z / spacing + center,
    i = Math.floor(u),
    j = Math.floor(v);
  return mix(
    mix(values[j][i], values[j][i + 1], u - i),
    mix(values[j + 1][i], values[j + 1][i + 1], u - i),
    v - j,
  );
}

function foundation(out, level) {
  const ring = outwardRing(footprintUV);
  for (let j = 0; j < ring.length; j++) {
    const a = ring[j],
      b = ring[(j + 1) % ring.length];
    const count = level < 2 ? 1 : Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.02);
    for (let k = 0; k < count; k++) {
      const p = lerp(a, b, k / count),
        q = lerp(a, b, (k + 1) / count);
      const lowA = Math.min(0.012, grade(...p) - 0.19),
        lowB = Math.min(0.012, grade(...q) - 0.19),
        top = 0.51;
      quad4(
        out,
        'base',
        point(p, lowA),
        point(q, lowB),
        point(q, top),
        point(p, top),
        tint(stone, 1 - 0.045 * Math.sin((j * 13 + k) * 1.7)),
      );
      if (level < 2) continue;
      const w = wallFace(p, q);
      for (let i = 0; i < 2; i++) {
        const u = ((i + 0.15 + (Math.sin(j * 3 + k * 0.95) + 1) * 0.09) * w.length) / 2;
        fbox(
          out,
          'base',
          w,
          u,
          Math.min(w.length - 0.005, u + 0.2 + 0.12 * (k % 2)),
          0.13 + (k % 3) * 0.073,
          0.268 + (k % 3) * 0.073,
          0.005,
          0.036,
          i === 0 ? tan : lightStone,
        );
      }
    }
  }
}

const towerCenter = [-7.54, 0.06];
const towerBottom = [
  footprintUV[0],
  footprintUV[1],
  [-4.2, -4.046],
  [-4.22, 4.07],
  footprintUV[9],
  footprintUV[10],
];
const nave = [
  [-4.62, -4.044],
  [5.638, -4.045],
  [5.638, 4.32],
  [-4.55, 4.064],
];
const choir = [
  [4.41, -2.06],
  footprintUV[3],
  footprintUV[4],
  footprintUV[5],
  footprintUV[6],
  footprintUV[7],
  [4.41, 3.078],
];
const vestry = [[4.85, -4.044], footprintUV[2], footprintUV[3], [4.84, -2.01]];
const crownBase = volume(...towerCenter, 2.18, 2.06);
const skirtEave = volume(...towerCenter, 3.52, 4.44);
const skirtShoulder = volume(...towerCenter, 2.24, 2.09);

function segmentedLogs(out, ring, low, high, level, withWindows = false) {
  wallRing(out, 'logs', ring, low, high, tint(timber, 0.89));
  if (level < 2) {
    return;
  }
  const R = outwardRing(ring);
  for (let j = 0; j < R.length; j++) {
    const f = wallFace(R[j], R[(j + 1) % R.length]);
    const rows = Math.ceil((high - low) / (level === 2 ? 0.288 : 0.223));
    for (let k = 0; k < rows; k++) {
      const y0 = mix(low, high, k / rows),
        y1 = mix(low, high, (k + 1) / rows);
      const knot = 1 + 0.065 * Math.sin(31 * k + j * 3.2);
      const width = f.length,
        shade = tint(timber, knot);
      fbox(
        out,
        'logs',
        f,
        -0.015,
        width + 0.015,
        y0,
        y1 - 0.005,
        -0.035,
        0.035 + 0.011 * (k % 3),
        shade,
      );
      if (level === 3 && k % 3 === 2) {
        for (const s of [-0.01, width + 0.01])
          fbox(out, 'logs', f, s - 0.09, s + 0.09, y0 + 0.031, y1 - 0.026, 0.035, 0.1, shade);
      }
    }
    if (withWindows && j % 2 === 0 && f.length > 2.2)
      window(out, f, f.length * 0.53, 3.41, 0.42, 0.94, level);
  }
}

function window(out, D, x, b, w, h, level, kind = 'window') {
  const pad = level > 1 ? 0.085 : 0.06;
  const [a, c] = [x - w / 2, x + w / 2];
  fbox(out, 'shutter', D, a, c, b, b + h, 0.054, 0.088, kind === 'door' ? door : dark);
  if (level === 0) return;
  fbox(out, 'fascia', D, a - pad - 0.027, c + pad + 0.027, b - pad, b, 0.053, 0.158, trim);
  fbox(
    out,
    'fascia',
    D,
    a - pad - 0.016,
    c + pad + 0.021,
    b + h,
    b + h + pad,
    0.05,
    0.128,
    tint(boards, 1.12),
  );
  for (const [u, v] of [
    [a - pad, a],
    [c, c + pad],
  ])
    fbox(out, 'fascia', D, u, v, b, b + h, 0.053, 0.139, tint(boards, 1.15));
  if (level < 2) return;
  if (kind === 'door') {
    for (const y of [b + h * 0.25, b + h * 0.74])
      fbox(out, 'iron', D, a + 0.03, c - 0.017, y, y + 0.035, 0.113, 0.131, iron);
    fbox(out, 'iron', D, c - 0.164, c - 0.126, b + h * 0.49, b + h * 0.59, 0.112, 0.163, iron);
  } else {
    fbox(out, 'fascia', D, x - 0.025, x + 0.025, b + 0.01, b + h - 0.01, 0.116, 0.125, trim);
    fbox(
      out,
      'fascia',
      D,
      a + 0.009,
      c - 0.009,
      b + h * 0.55,
      b + h * 0.55 + 0.046,
      0.116,
      0.125,
      trim,
    );
  }
}

function quadRoof(out, a, b, c, d, color) {
  const n = norm(cross(diff(b, a), diff(c, a)));
  const u = Math.hypot(...diff(b, a));
  const v0 = Math.hypot(...diff(d, a)),
    v1 = Math.hypot(...diff(c, b));
  out.addQuad(
    'roof',
    'metric:uv',
    [a, b, c, d],
    n,
    [
      [0, 0],
      [u, 0],
      [u, v1],
      [0, v0],
    ],
    color,
  );
}

function roofBand(out, a, b, y0, y1, level, tone = greyRoof) {
  const outer = outwardRing(a),
    inner = outwardRing(b);
  // The same planar shape order is retained along both sides of the slope.
  for (let j = 0; j < outer.length; j++) {
    const k = (j + 1) % outer.length;
    const p = point(outer[j], y0),
      q = point(outer[k], y0),
      r = point(inner[k], y1),
      s = point(inner[j], y1);
    quadRoof(out, p, q, r, s, tint(tone, 0.95 + 0.055 * Math.sin(j * 1.79)));
    if (level === 0) continue;
    beam(out, 'fascia', p, q, level === 1 ? 0.058 : 0.078, 0.1, eave);
    if (level < 2) continue;
    for (let i = 0; i < Math.floor(Math.hypot(...diff(q, p)) / 0.54); i++) {
      const t = (i * 0.54) / Math.hypot(...diff(q, p)),
        u = lerp(p, q, t),
        v = lerp(u, lerp(s, r, t), 0.07);
      const tail = u.slice();
      tail[1] -= 0.065;
      beam(out, 'fascia', tail, v, 0.087, 0.077, trim);
    }
  }
}

function tower(out, level) {
  wallRing(out, 'boards', towerBottom, 0.51, 2.6, boards);
  roofBand(out, skirtEave, skirtShoulder, 2.32, 10.77, level);
  wallRing(out, 'boards', crownBase, 10.62, 14.86, boards);
  const bell = outwardRing(crownBase);
  for (let j = 0; j < 4; j++) {
    const F = wallFace(bell[j], bell[(j + 1) % bell.length]);
    window(out, F, F.length * 0.35, 12.46, 0.34, 1.03, level);
    if (level > 0) {
      fbox(out, 'fascia', F, 0, F.length, 10.74, 10.92, -0.021, 0.095, trim);
      fbox(out, 'fascia', F, 0, F.length, 14.52, 14.68, -0.02, 0.081, trim);
    }
    if (level > 1) {
      for (const x of [0.054, F.length - 0.064])
        fbox(out, 'fascia', F, x - 0.047, x + 0.047, 10.9, 14.57, 0.001, 0.072, trim);
      for (const y of [12.57, 12.74, 12.91, 13.08, 13.25, 13.41])
        fbox(
          out,
          'fascia',
          F,
          F.length * 0.35 - 0.156,
          F.length * 0.35 + 0.155,
          y,
          y + 0.032,
          0.085,
          0.114,
          trim,
        );
    }
  }
  const west = facade([towerCenter[0] - 3.0, 0], [0, 1]);
  window(out, west, 0.81, 0.51, 1.0, 1.93, level, 'door');
  const base = volume(...towerCenter, 2.39, 2.27),
    s1 = volume(...towerCenter, 1.56, 1.49),
    s2 = volume(...towerCenter, 0.76, 0.73),
    s3 = volume(...towerCenter, 0.45, 0.43);
  roofBand(out, base, s1, 14.81, 15.97, Math.min(level, 1));
  const underside = outwardRing(base)
    .reverse()
    .map((p) => point(p, 14.811));
  for (const [i, p] of underside.entries()) {
    tri(out, 'fascia', point(towerCenter, 14.811), p, underside[(i + 1) % underside.length], trim);
  }
  roofBand(out, s1, s2, 15.97, 17.29, 0);
  roofBand(out, s2, s3, 17.29, 18.56, 0);
  const [cx, cz] = towerCenter;
  lathe(
    out,
    'fascia',
    towerCenter,
    [
      [18.49, 0.435, 0.435],
      [18.68, 0.52, 0.52],
      [18.83, 0.46, 0.46],
      [19.05, 0.32, 0.32],
    ],
    8,
    trim,
  );
  lathe(
    out,
    'roof',
    towerCenter,
    [
      [18.97, 0.32, 0.32],
      [19.08, 0.49, 0.49],
      [19.37, 0.54, 0.54],
      [19.74, 0.43, 0.43],
      [20.03, 0.24, 0.24],
      [20.28, 0.12, 0.12],
      [20.43, 0.065, 0.065],
    ],
    [8, 10, 14, 20][level],
    cap,
  );
  lathe(
    out,
    'iron',
    towerCenter,
    [
      [20.35, 0.063, 0.063],
      [20.6, 0.053, 0.053],
      [20.63, 0.007, 0.007],
    ],
    6,
    iron,
  );
  beam(out, 'iron', [cx, 20.38, cz], [cx, 21.69, cz], 0.062, 0.059, iron);
  beam(out, 'iron', [cx - 0.32, 21.32, cz], [cx + 0.32, 21.32, cz], 0.057, 0.043, iron);
  if (level > 1)
    beam(out, 'iron', [cx - 0.19, 20.98, cz], [cx + 0.19, 21.08, cz], 0.043, 0.041, iron);
}

function naveRoof(out, level) {
  const x0 = -5.28,
    x1 = 6.15,
    z0 = -4.54,
    z1 = 4.8,
    ridge = 0.02;
  const low = 4.79,
    mid = 5.52,
    high = 10.92;
  for (const side of [-1, 1]) {
    const z = side < 0 ? z0 : z1;
    const e =
      side > 0
        ? [
            [x0, low, z],
            [x1, low, z],
          ]
        : [
            [x1, low, z],
            [x0, low, z],
          ];
    const h = e.map(([x]) => [x, mid, z * 0.838]);
    const peak = h.map(([x]) => [x, high, ridge]);
    quadRoof(out, e[0], e[1], h[1], h[0], eave);
    quadRoof(out, h[0], h[1], peak[1], peak[0], greyRoof);
    beam(out, 'fascia', e[0], e[1], 0.15, 0.104, trim);
    for (const i of [0, 1]) beam(out, 'fascia', e[i], h[i], 0.1, 0.093, trim);
    if (level < 2) continue;
    for (let x = -4.9; x <= x1; x += 0.64) {
      beam(out, 'fascia', [x, low - 0.09, z * 0.99], [x, mid - 0.025, z * 0.84], 0.083, 0.11, trim);
    }
  }
  const back = [
    [x1, low, z1],
    [x1, low, z0],
    [x1, high, ridge],
  ];
  tri(out, 'boards', ...back, boards);
  beam(out, 'roof', [x0, high + 0.029, ridge], [x1, high + 0.029, ridge], 0.174, 0.113, eave);
}

function choirRoof(out, level) {
  const M = outwardRing(choir);
  const centroid = [8.31, 0.39];
  const inset = (k) => M.map((p) => lerp(centroid, p, k));
  const outer = inset(1.137),
    mid = inset(1.015),
    tall = inset(0.97),
    apex = inset(0.062);
  roofBand(out, outer, mid, 2.71, 4.41, level);
  wallRing(out, 'boards', M, 4.12, 6.21, boards);
  roofBand(out, mid, tall, 5.75, 6.27, level);
  roofBand(out, tall, apex, 6.27, 10.02, level);
  const ends = outwardRing(apex);
  for (let j = 0; j < ends.length; j++)
    tri(
      out,
      'roof',
      point(ends[j], 10.02),
      point(ends[(j + 1) % ends.length], 10.02),
      [8.31, 10.3, 0.39],
      greyRoof,
    );
  for (let j = 0; j < M.length; j++) {
    const F = wallFace(M[j], M[(j + 1) % M.length]);
    if (F.length > 1.31 && F.normal[0] > 0.3) window(out, F, F.length / 2, 4.49, 0.69, 1.26, level);
  }
}

function sacristy(out, level) {
  wallRing(out, 'logs', vestry, 0.51, 3.32, timber);
  const west = 4.64,
    east = 9.95,
    front = -4.28,
    back = -1.79;
  quadRoof(
    out,
    [east, 2.88, front],
    [west, 2.88, front],
    [west, 4.84, back],
    [east, 4.84, back],
    greyRoof,
  );
  const frontWall = facade([4.82, -4.044], [-1, 0]);
  window(out, frontWall, -3.76, 0.6, 0.82, 1.96, level, 'door');
  if (level > 0) {
    const D = facade([0, 0], [-1, 0]);
    fbox(out, 'base', D, -9.02, -8.18, 0.045, 0.273, 4.06, 4.49, tan);
    fbox(out, 'base', D, -9.02, -8.18, 0.265, 0.505, 4.06, 4.28, lightStone);
  }
}

export function build(out, level) {
  out = frame(out);
  foundation(out, level);
  tower(out, level);
  segmentedLogs(out, nave, 0.51, 4.82, level);
  segmentedLogs(out, choir, 0.51, 3.28, level);
  const north = facade([0, -4.044], [-1, 0]);
  const south = facade([0, 4.25], [1, 0]);
  if (level > 0) {
    for (const x of [-1.55, 2.33]) window(out, south, x, 3.31, 0.55, 0.98, level);
    window(out, north, -1.55, 3.42, 0.48, 0.96, level);
  }
  naveRoof(out, level);
  choirRoof(out, level);
  sacristy(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
