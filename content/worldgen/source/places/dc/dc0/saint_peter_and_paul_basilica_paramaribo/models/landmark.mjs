import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  siding: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.83 },
  spire: { slot: 'roof', graph: 'slate', roughness: 0.94 },
};

const { axis, front, dim } = site;
const { nave, crossing, towers, apse, service } = dim;
const { front: west, end: east, sideA: a, sideB: b } = nave;
const center = (a + b) * 0.5;
const y0 = 1.04;
const ochre = rgb('e2b672'),
  pale = rgb('ebc582'),
  slate = rgb('536069');
const trim = rgb('4b626c'),
  soft = rgb('73838a'),
  dark = rgb('243640');
const cool = rgb('566970'),
  glass = rgb('4d636a'),
  white = rgb('e4d4aa');
const gray = rgb('8d8781'),
  gold = rgb('a79057'),
  wood = rgb('5b5145');
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(XZ(a), XZ(b));
const tint = (c, s) => c.map((x) => x * s);
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const prism = (out, slot, p, y0, y1, c) => extrude(out, slot, p.map(XZ), y0, y1, c);
const box = (out, slot, u0, u1, v0, v1, y0, y1, c) =>
  prism(out, slot, rect(u0, u1, v0, v1), y0, y1, c);
const relief = (out, slot, f, m, y, w, h, d, c, d0 = 0.004) =>
  fbox(out, slot, f, m - w * 0.5, m + w * 0.5, y, y + h, d0, d, c);
const faceStrip = (out, slot, f, a, b, y0, y1, d, c) =>
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), c);

function ring(out, slot, rows, u, v, n, c, phase = Math.PI / 8) {
  const loops = rows.map(([y, r]) =>
    outwardRing(
      Array.from({ length: n }, (_, i) => {
        const a = phase + (i * Math.PI * 2) / n;
        return XZ([u + r * Math.cos(a), v + r * Math.sin(a)]);
      }),
    ).map(([x, z]) => [x, y, z]),
  );
  for (let j = 1; j < loops.length; j++) {
    const a = loops[j - 1],
      b = loops[j];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad4(
        out,
        slot,
        a[i],
        a[k],
        b[k],
        b[i],
        tint(c, 0.96 + 0.082 * Math.cos(i * 1.69 + j * 0.38)),
      );
    }
  }
  fan(out, slot, loops.at(-1), c);
  fan(out, slot, loops[0].toReversed(), tint(c, 0.94));
}
function namedDoor(out, f, m, w, y, h, level) {
  opening(out, f, m, y, w, h, {
    head: 'round',
    glassSlot: 'trim',
    glass: wood,
    frameSlot: 'trim',
    frame: trim,
    frameWidth: level < 1 ? 0 : 0.163,
    frameDepth: 0.216,
    d: 0.093,
    sill: false,
  });
  if (level < 2) return;
  for (const s of [-1, 1]) {
    const x = m + s * w * 0.215;
    for (const offset of [0.43, 1.41, 2.3]) {
      if (offset > h - w * 0.5 - 0.24) continue;
      relief(out, 'trim', f, x, y + offset, w * 0.318, 0.62, 0.121, tint(wood, 1.13), 0.091);
      relief(out, 'trim', f, x, y + offset + 0.044, w * 0.271, 0.54, 0.134, wood, 0.119);
    }
  }
}
function shutter(out, f, m, y, w, h, level, vent = false) {
  opening(out, f, m, y, w, h, {
    head: 'round',
    d: 0.045,
    glassSlot: vent ? 'trim' : 'glass',
    glass: vent ? dark : glass,
    frameSlot: 'trim',
    frame: trim,
    frameWidth: level < 2 ? 0 : 0.127,
    frameDepth: 0.164,
    sill: level > 0,
  });
  if (level < 2) return;
  if (!vent) {
    relief(out, 'trim', f, m, y + 0.035, 0.061, h - 0.055, 0.072, soft);
    for (const d of [0.235, 0.49])
      faceStrip(
        out,
        'trim',
        f,
        m - w * 0.45,
        m + w * 0.45,
        y + h * d,
        y + h * d + 0.038,
        0.087,
        soft,
      );
    return;
  }
  const n = level === 2 ? 8 : 13;
  for (let i = 0; i < n; i++) {
    const t = y + 0.08 + ((h - w * 0.55 - 0.08) * i) / n;
    faceStrip(
      out,
      'trim',
      f,
      m - w * 0.473,
      m + w * 0.473,
      t,
      t + 0.041,
      0.093,
      tint(slate, 0.69 + 0.07 * Math.cos(i * 0.6)),
    );
  }
}

function rose(out, f, m, y, r, level) {
  const n = [9, 16, 36, 54][level];
  const P = (theta, r, d) => f.P(m + r * Math.cos(theta), y + r * Math.sin(theta), d);
  const disk = (d, r) => Array.from({ length: n }, (_, i) => P((i * Math.PI * 2) / n, r, d));
  fan(out, 'trim', disk(0.104, r + 0.2), trim);
  fan(out, 'glass', disk(0.13, r), dark);
  if (level === 0) return;
  for (const [r0, r1, d, c] of [
    [r * 0.891, r * 0.987, 0.154, white],
    [r * 0.59, r * 0.62, 0.163, soft],
    [r * 0.231, r * 0.269, 0.177, white],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n,
        b = ((i + 1) * Math.PI * 2) / n;
      quad4(out, 'trim', P(a, r1, d), P(b, r1, d), P(b, r0, d), P(a, r0, d), c);
    }
  }
  const sectors = level === 1 ? 10 : 16;
  for (let i = 0; i < sectors; i++) {
    const a = (i * Math.PI * 2) / sectors;
    quad4(
      out,
      'trim',
      P(a - 0.081, r * 0.232, 0.182),
      P(a - 0.023, r * 0.91, 0.184),
      P(a + 0.024, r * 0.91, 0.184),
      P(a + 0.081, r * 0.232, 0.182),
      white,
    );
    if (level < 2) continue;
    for (const s of [-1, 1])
      tri(
        out,
        'trim',
        P(a, r * 0.36, 0.192),
        P(a + s * 0.118, r * 0.676, 0.194),
        P(a, r * 0.57, 0.197),
        soft,
      );
  }
}

function toothBand(out, f, y, depth, level, scale = 1) {
  fbox(out, 'trim', f, 0, f.length, y + 0.16, y + 0.37, 0.012, depth, trim);
  if (level < 1) return;
  const n = Math.floor(f.length / ((level === 1 ? 0.59 : 0.32) * scale));
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * f.length) / n;
    if (level === 1) {
      faceStrip(out, 'trim', f, x - 0.065 * scale, x + 0.065 * scale, y, y + 0.205, 0.046, trim);
    } else {
      relief(out, 'trim', f, x, y, 0.094 * scale, 0.21, depth * 0.76, trim);
    }
  }
}

function hipNave(out, level) {
  box(out, 'stone', west, east, a, b, -2.22, y0, gray);
  box(out, 'siding', west, east, a, b, y0, 9.27, ochre);
  const ca = center - 5.05,
    cb = center + 5.05,
    eave = 19.2,
    ridge = 24.0;
  box(out, 'siding', west + 0.01, east, ca, cb, 9.25, eave, ochre);
  box(out, 'trim', west - 0.07, east + 0.09, ca - 0.13, cb + 0.13, eave - 0.25, eave + 0.025, trim);
  const A = W(west, eave, ca - 0.27),
    B = W(west, eave, cb + 0.28),
    C = W(east + 0.21, eave, cb + 0.28),
    D = W(east + 0.21, eave, ca - 0.27);
  const P = W(west, ridge, center),
    Q = W(east - 3.04, ridge, center);
  quad4(out, 'roof', A, P, Q, D, slate);
  quad4(out, 'roof', B, C, Q, P, tint(slate, 0.95));
  tri(out, 'roof', D, Q, C, tint(slate, 0.87));
  for (const z of [a, b]) {
    const inner = z === a ? ca : cb;
    const p = [
      W(west - 0.19, 9.3, z),
      W(west - 0.13, 11.63, inner),
      W(east + 0.13, 11.63, inner),
      W(east + 0.18, 9.3, z),
    ];
    if (z === b) p.reverse();
    quad4(out, 'roof', ...p, tint(slate, z === b ? 0.96 : 1.04));
    const f = z === a ? F([east, z], [west, z]) : F([west, z], [east, z]);
    fbox(out, 'trim', f, 0, f.length, 8.98, 9.31, 0.012, 0.21, trim);
    const warp = z === a ? crossing.northSide : crossing.southSide;
    for (let i = 0; i < 10; i++) {
      const m = ((i + 0.54) * f.length) / 10;
      const u = z === a ? east - m : west + m;
      if (u < west + 5.24 || (u > warp.from - 0.54 && u < warp.to + 0.54)) continue;
      shutter(out, f, m, 2.11, 1.54, 5.12, level === 2 ? 1 : level);
      if (level > 1) {
        relief(out, 'trim', f, m - 1.44, 1.31, 0.162, 7.61, 0.12, trim);
        toothBandSmall(out, f, m, 8.19);
      }
    }
    const f2 = z === a ? F([east, ca], [west, ca]) : F([west, cb], [east, cb]);
    if (level > 0) {
      for (let i = 0; i < 9; i++) {
        const m = ((i + 0.52) * f2.length) / 9;
        const u = z === a ? east - m : west + m;
        if (u < west + 5.4 || (u > warp.from - 0.54 && u < warp.to + 0.54)) continue;
        shutter(out, f2, m, 13.2, 1.29, 3.28, level < 3 ? 1 : level, true);
      }
    }
  }
}
function toothBandSmall(out, f, m, y) {
  for (const u of [-0.45, -0.15, 0.15, 0.45])
    relief(out, 'trim', f, m + u, y, 0.087, 0.205, 0.13, trim);
}

function transept(out, plan, z, level) {
  const { from: u0, to: u1, outer } = plan;
  const left = Math.min(z, outer),
    right = Math.max(z, outer);
  const c = (u0 + u1) * 0.5,
    h = 19.29,
    peak = 23.06;
  const near = z === a ? center - 0.13 : center + 0.13;
  box(out, 'siding', u0, u1, left, right, -2.02, h, ochre);
  box(out, 'stone', u0, u1, left, right, -2.1, 1.06, gray);
  box(out, 'trim', u0 - 0.13, u1 + 0.13, left - 0.13, right + 0.13, h - 0.48, h - 0.013, trim);
  const early = W(u0 - 0.15, h, outer),
    later = W(u1 + 0.15, h, outer),
    top = W(c, peak, outer);
  const E = W(u0 - 0.15, h, near),
    L = W(u1 + 0.15, h, near),
    P = W(c, peak, near);
  const nearSide = z === a;
  const front = nearSide ? F([u1, outer], [u0, outer]) : F([u0, outer], [u1, outer]);
  const f = front;
  const face = nearSide ? [later, early, top] : [early, later, top];
  tri(out, 'siding', ...face, pale);
  const face1 = [early, top, P, E],
    face2 = [top, later, L, P];
  if (nearSide) {
    face1.reverse();
    face2.reverse();
  }
  quad4(out, 'roof', ...face1, slate);
  quad4(out, 'roof', ...face2, tint(slate, 0.91));
  rose(out, f, f.length * 0.5, 15.58, 1.19, level);
  for (const side of [-1, 1]) {
    const m = f.length * (0.5 + side * 0.23);
    shutter(out, f, m, 3.03, 1.68, 6.05, level);
    if (level > 0) relief(out, 'trim', f, m - 1.16, 1.34, 0.157, h - 0.41, 0.08, trim);
  }
  if (level > 0) toothBand(out, f, 18.56, 0.121, level, 1.35);
}

function rearVolumes(out, level) {
  const cy = (apse[2][1] + apse[3][1]) * 0.5;
  const dx = service.reduce((sum, p) => sum + p[0], 0) / service.length;
  const dz = service.reduce((sum, p) => sum + p[1], 0) / service.length;
  prism(out, 'siding', apse, -2.2, 13.62, ochre);
  prism(out, 'stone', apse, -2.22, 1.12, gray);
  prism(out, 'trim', apse, 13.5, 13.74, trim);
  const p = outwardRing(apse.map(XZ));
  const ridge = W(east + 0.65, 18.3, cy);
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [a, b] = p[(i + 1) % p.length];
    tri(
      out,
      'roof',
      [x, 13.73, z],
      [a, 13.73, b],
      ridge,
      tint(slate, 0.87 + 0.101 * Math.cos(i * 1.24)),
    );
    if (level > 0) {
      const f = wallFace(p[i], p[(i + 1) % p.length]);
      if (f.length > 2.18) shutter(out, f, f.length * 0.5, 3.46, 1.2, 4.65, level, false);
    }
  }
  prism(out, 'stone', service, -2.84, 0.44, gray);
  prism(out, 'siding', service, 0.42, 5.49, tint(ochre, 0.95));
  const svc = outwardRing(service.map(XZ));
  for (let i = 0; i < svc.length; i++) {
    const [x, z] = svc[i],
      [a, b] = svc[(i + 1) % svc.length];
    const ridge = W(dx, 7.92, dz);
    const f = wallFace(svc[i], svc[(i + 1) % svc.length]);
    tri(out, 'roof', [x, 5.486, z], [a, 5.486, b], ridge, tint(slate, 0.93));
    if (level > 0) shutter(out, f, f.length * 0.5, 1.34, 1.08, 2.4, level, false);
  }
}

function cross(out, u, v, y, size, level) {
  const t = 0.053 * size;
  box(out, 'roof', u - t, u + t, v - t, v + t, y, y + size, gold);
  box(
    out,
    'roof',
    u - t,
    u + t,
    v - 0.29 * size,
    v + 0.29 * size,
    y + 0.59 * size,
    y + 0.68 * size,
    gold,
  );
  if (level > 0)
    box(
      out,
      'roof',
      u - 0.29 * size,
      u + 0.29 * size,
      v - t,
      v + t,
      y + 0.585 * size,
      y + 0.675 * size,
      gold,
    );
}

function centralFront(out, level) {
  const L = towers[0].sideB - 0.16,
    R = towers[1].sideA + 0.16,
    y = 24.05,
    base = 18.97;
  const f = F([west - 0.061, L], [west - 0.061, R]),
    m = f.length * 0.5;
  const P = (u, y, d) => f.P(u, y, d);
  tri(out, 'siding', P(0, base, 0.006), P(f.length, base, 0.006), P(m, y, 0.006), pale);
  for (const s of [-1, 1]) {
    const x = m + s * f.length * 0.5;
    const pts = [
      P(x, base - 0.06, 0.116),
      P(m, y + 0.02, 0.116),
      P(m, y - 0.27, 0.116),
      P(x, base - 0.35, 0.116),
    ];
    if (s < 0) pts.reverse();
    quad4(out, 'trim', ...pts, trim);
  }
  if (level > 0) {
    for (const s of [-1, 1]) {
      const x = m + s * 1.15;
      shutter(out, f, x, 19.15, 0.52, 1.63, 0, true);
    }
  }
  rose(out, f, m, 14.35, 1.92, level);
  fbox(out, 'trim', f, 0, f.length, 10.8, 11.06, 0.02, 0.144, trim);
  for (const s of [-1, 1]) {
    shutter(out, f, m + s * 2.27, 7.03, 0.72, 2.04, level === 0 ? 0 : 1, true);
  }
  namedDoor(out, f, m, 2.81, y0 + 0.018, 4.97, level);
  box(out, 'stone', west - 1.67, west + 0.08, L + 0.41, R - 0.41, 0.33, 0.76, gray);
  box(out, 'stone', west - 1.16, west + 0.08, L + 0.4, R - 0.4, 0.74, 0.96, tint(gray, 1.1));
  box(out, 'trim', west - 0.86, west + 0.06, center - 2.23, center + 2.23, 5.57, 5.84, trim);
  const a = P(m - 2.21, 5.79, 0.87),
    b = P(m + 2.21, 5.79, 0.87),
    c = P(m, 7.34, 0.87);
  tri(out, 'siding', a, b, c, ochre);
  const lip = 0.918;
  quad4(
    out,
    'trim',
    P(m - 2.04, 5.75, lip),
    P(m, 7.22, lip),
    P(m, 7.43, lip),
    P(m - 2.31, 5.76, lip),
    trim,
  );
  quad4(
    out,
    'trim',
    P(m + 2.04, 5.75, lip),
    P(m + 2.31, 5.76, lip),
    P(m, 7.43, lip),
    P(m, 7.22, lip),
    trim,
  );
  if (level > 0) {
    for (const x of [m - 0.68, m, m + 0.68]) shutter(out, f, x, 7.65, 0.36, 1.24, 0, true);
    for (const x of [m - 1.63, m + 1.63]) relief(out, 'trim', f, x, 1.077, 0.19, 4.49, 0.121, trim);
    fbox(out, 'trim', f, m - 2.29, m + 2.29, 5.52, 5.7, 0.027, 0.91, trim);
  }
  quad4(out, 'roof', a, c, P(m, 7.34, -0.07), P(m - 2.21, 5.79, -0.07), soft);
  quad4(out, 'roof', c, b, P(m + 2.21, 5.79, -0.07), P(m, 7.34, -0.07), slate);
}

function frontTower(out, p, level) {
  const { front: u, sideA: a, sideB: b } = p;
  const end = u + 5.49,
    v = (a + b) * 0.5,
    x = (u + end) * 0.5,
    top = 31.25;
  box(out, 'stone', u, end, a, b, -1.88, y0, gray);
  box(out, 'siding', u, end, a, b, y0, top, ochre);
  const f = F([u, a], [u, b]);
  namedDoor(out, f, f.length * 0.5, 2.25, y0 + 0.018, 4.6, level);
  const planes = [f, F([end, b], [end, a]), F([u, b], [end, b]), F([end, a], [u, a])];
  for (const [index, f] of planes.entries()) {
    const m = f.length * 0.5;
    for (const y of [6.51, 16.35, 24.52, 30.35]) {
      if (level > 0 || index === 0) toothBand(out, f, y, 0.23, level);
    }
    if (index === 0) {
      shutter(out, f, m, 8.3, 1.56, 6.37, level, true);
    } else if (level > 0) {
      shutter(out, f, m, 8.55, 1.43, 5.97, level === 1 ? 0 : level, true);
    }
    if (level > 0 || index === 0) {
      const mode = level === 1 && index > 0 ? 0 : level;
      for (const i of [-1, 1]) {
        shutter(out, f, m + i * 0.91, 17.73, 0.94, 4.86, mode, true);
        shutter(out, f, m + i * 0.9, 25.81, 0.94, 3.96, mode, true);
      }
    }
    for (const x of [0.2, f.length - 0.2]) {
      if (level === 0) {
        faceStrip(out, 'trim', f, x - 0.186, x + 0.186, 1.04, top, 0.049, trim);
      } else {
        relief(out, 'trim', f, x, 1.04, 0.328, top - 1.02, 0.168, trim);
      }
    }
  }
  box(out, 'trim', u - 0.18, end + 0.18, a - 0.18, b + 0.18, top - 0.36, top + 0.17, trim);
  box(out, 'trim', u - 0.105, end + 0.105, a - 0.108, b + 0.108, top + 0.14, top + 0.34, soft);
  const upper = top + 0.316;
  ring(
    out,
    'spire',
    [
      [upper, 1.71],
      [upper + 1.84, 1.39],
      [42.78, 0.094],
    ],
    x,
    v,
    8,
    soft,
  );
  cross(out, x, v, 42.7, 1.35, level);
  if (level < 1) return;
  for (const U of [u + 0.47, end - 0.47]) {
    for (const V of [a + 0.43, b - 0.43]) {
      box(out, 'trim', U - 0.19, U + 0.19, V - 0.19, V + 0.19, upper - 0.08, upper + 1.05, trim);
      ring(
        out,
        'spire',
        [
          [upper + 0.88, 0.35],
          [upper + 1.3, 0.31],
          [upper + 2.22, 0.034],
        ],
        U,
        V,
        level === 1 ? 5 : 8,
        tint(pale, 0.88),
      );
    }
  }
  if (level > 1) {
    for (const i of [0, 1, 2, 3]) {
      const a = i * Math.PI * 0.5,
        q = x + 1.38 * Math.cos(a),
        z = v + 1.38 * Math.sin(a);
      ring(
        out,
        'trim',
        [
          [upper - 0.04, 0.54],
          [upper + 1.05, 0.49],
          [upper + 2.54, 0.023],
        ],
        q,
        z,
        7,
        trim,
        Math.PI / 6,
      );
      ring(
        out,
        'spire',
        [
          [upper + 0.39, 0.45],
          [upper + 0.94, 0.41],
          [upper + 2.41, 0.026],
        ],
        q,
        z,
        7,
        tint(pale, 0.93),
        Math.PI / 6,
      );
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  hipNave(out, level);
  transept(out, crossing.northSide, a, level);
  transept(out, crossing.southSide, b, level);
  rearVolumes(out, level);
  centralFront(out, level);
  for (const p of towers) frontTower(out, p, level);
}
export const buildSkyline = layered(function buildSkyline(out) {
  build(out, 0);
});
export const buildDistrict = layered(function buildDistrict(out) {
  build(out, 1);
});
export const buildStreet = layered(function buildStreet(out) {
  build(out, 2);
});
export const buildCloseup = layered(function buildCloseup(out) {
  build(out, 3);
});
export const buildMaster = buildCloseup;
