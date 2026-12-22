import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  courtyardFrame,
  footprint,
} from '../../../../../../../../packages/worldgen/scripts/place-courtyard-roof.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  vault: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.65 },
};

const brick = rgb('9e7460'),
  copper = rgb('9e7964'),
  terra = rgb('a2745b'),
  trim = rgb('a29482');
const dark = rgb('50483e'),
  stone = rgb('a9a394'),
  shadow = rgb('696055');
const glass = ['687470', '7e7760', '817264', '6d747c'].map(rgb);
const { floor, length, faces } = site;
const point = courtyardFrame(site);
const xz = ([x, , z]) => [x, z];
const mix = (a, b, t) => a + (b - a) * t;
const pulse = (v) => Math.cos(((v - 1.05) * Math.PI * 2) / 5.72);
const wallTop = (v) => floor + 6.92 + 0.39 * pulse(v);

function edge(side, v) {
  const rows = faces[side],
    i = rows.findIndex(([z]) => z >= v - 1e-7);
  if (i <= 0) return rows[i < 0 ? rows.length - 1 : 0][1];
  const [a, x] = rows[i - 1],
    [b, y] = rows[i],
    t = (v - a) / (b - a);
  return mix(x, y, t * t * (3 - 2 * t));
}

function sheet(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function nave(out, mesh, level) {
  const n = [24, 36, 60, 84][level],
    m = [4, 6, 10, 15][level];
  const roof = (v, t, under = 0) => {
    const w = Math.max(0, Math.min(v, length));
    const u = mix(edge(0, w) - 0.47, edge(1, w) + 0.47, (t + 1) / 2);
    return point(u, wallTop(w) + (1 - t * t) * (1.15 + 0.7 * pulse(w + 0.78)) + 0.19 - under, v);
  };
  const wall = (side, v, h) =>
    point(mix(side === 0 ? -7.57 : 9.07, edge(side, v), h), mix(floor - 1.24, wallTop(v), h), v);
  for (let i = 0; i < n; i++) {
    const a = (i * length) / n,
      b = ((i + 1) * length) / n;
    for (const side of [0, 1]) {
      const order = side === 0 ? [a, b] : [b, a];
      const [p, q] = order;
      sheet(
        out,
        'brick',
        wall(side, p, 0),
        wall(side, q, 0),
        wall(side, q, 1),
        wall(side, p, 1),
        brick,
      );
      if (level < 2 || i < 4 || i > n - 3 || i % 3 !== 0) continue;
      const z = (a + b) / 2,
        vh = 0.61 + ((i * 11 + side * 3) % 7) * 0.043;
      const A = wall(side, p, vh),
        B = wall(side, q, vh);
      const f = wallFace(xz(A), xz(B));
      const u = f.length * 0.49,
        h = wall(side, z, vh)[1];
      fbox(out, 'metal', f, u - 0.12, u + 0.12, h, h + 0.32, -0.12, 0.075, shadow);
      fbox(
        out,
        'glass',
        f,
        u - 0.073,
        u + 0.073,
        h + 0.076,
        h + 0.25,
        0.066,
        0.084,
        glass[(i + side * 2) % glass.length],
      );
    }
    const va = i === 0 ? -0.58 : a,
      vb = i === n - 1 ? length + 0.28 : b;
    for (let j = 0; j < m; j++) {
      const s = (2 * j) / m - 1,
        t = (2 * (j + 1)) / m - 1;
      const A = roof(va, s),
        B = roof(vb, s),
        C = roof(vb, t),
        D = roof(va, t);
      sheet(out, 'vault', A, B, C, D, i % 7 === 0 ? copper : terra);
      if (level >= 1 || i < 3)
        sheet(
          out,
          'brick',
          roof(va, t, 0.2),
          roof(vb, t, 0.2),
          roof(vb, s, 0.2),
          roof(va, s, 0.2),
          copper,
        );
      if (i === 0) quad4(out, 'stone', A, D, roof(va, t, 0.2), roof(va, s, 0.2), trim);
      if (i === n - 1) quad4(out, 'stone', C, B, roof(vb, s, 0.2), roof(vb, t, 0.2), trim);
    }
    for (const s of [-1, 1]) {
      const [p, q] = s < 0 ? [vb, va] : [va, vb];
      quad4(out, 'stone', roof(p, s), roof(q, s), roof(q, s, 0.2), roof(p, s, 0.2), trim);
    }
  }
  const rear = (f) => point(mix(-7.57, 9.07, f), floor - 1.24, length);
  const gable = (f) =>
    point(mix(edge(0, length), edge(1, length), f), roof(length, 2 * f - 1)[1] - 0.2, length);
  for (let i = 0; i < m; i++)
    sheet(out, 'brick', rear(i / m), rear((i + 1) / m), gable((i + 1) / m), gable(i / m), brick);
  extrude(mesh, 'stone', footprint(point, -8.24, 9.33, -1.82, 5.1), floor - 0.77, floor, stone);
}

function porch(out, mesh, level) {
  const screen = wallFace(xz(point(9.68, 0, 2.82)), xz(point(-8.2, 0, 2.82))),
    w = screen.length;
  const y = floor,
    fascia = y + 6.8;
  for (const [lo, hi] of [
    [2.83, 3.28],
    [4.45, 4.81],
    [5.99, 6.82],
  ])
    fbox(out, 'brick', screen, 0, w, y + lo, y + hi, -0.67, 0.09, brick);
  for (const [lo, hi] of [
    [3.28, 4.45],
    [4.81, 5.99],
  ]) {
    const n = level === 0 ? 6 : 11,
      step = w / n,
      gap = level === 0 ? 0.28 : 0.195;
    for (let i = 0; i <= n; i++) {
      const p = i * step;
      fbox(
        out,
        'brick',
        screen,
        Math.max(0, p - step * 0.5 + gap),
        Math.min(w, p + step * 0.5 - gap),
        y + lo,
        y + hi,
        -0.67,
        0.09,
        brick,
      );
      if (level >= 1 && i < n)
        fbox(
          out,
          'glass',
          screen,
          p + step * 0.5 - gap,
          p + step * 0.5 + gap,
          y + lo + 0.06,
          y + hi - 0.06,
          -0.41,
          -0.37,
          glass[(i + 1) % glass.length],
        );
    }
  }
  fbox(out, 'brick', screen, 0.09, w - 0.09, fascia - 0.13, fascia + 0.16, -0.53, 0.16, brick);
  const entry = wallFace(xz(point(8.27, 0, 5.1)), xz(point(-7.66, 0, 5.1)));
  for (const [a, b] of [
    [0, 6.2],
    [9.01, entry.length],
  ])
    fbox(out, 'brick', entry, a, b, y - 0.25, y + 3.45, -0.68, 0.11, brick);
  fbox(out, 'metal', entry, 6.15, 9.08, y, y + 2.92, -0.57, -0.42, dark);
  const cross = entry.length * 0.73;
  fbox(out, 'metal', entry, cross - 0.069, cross + 0.069, y + 0.53, y + 2.57, 0.12, 0.2, dark);
  fbox(out, 'metal', entry, cross - 0.49, cross + 0.49, y + 1.87, y + 2.01, 0.12, 0.2, dark);
  for (const s of [0, 1]) {
    const a = s === 0 ? -7.57 : 9.07,
      b = edge(s, 0),
      k = s === 0 ? -1 : 1;
    const A = point(a, y, 1.5),
      B = point(b, wallTop(0), 0),
      C = point(b - k * 1.32, wallTop(0), 2.97),
      D = point(a - k * 1.49, y, 3.76);
    sheet(out, 'brick', A, B, C, D, brick);
    sheet(out, 'brick', D, C, B, A, brick);
    const outer = point(b - k * 0.19, B[1], 0),
      base = point(a - k * 0.2, y, 1.5);
    if (s === 0) quad4(out, 'stone', A, B, outer, base, trim);
    else quad4(out, 'stone', base, outer, B, A, trim);
  }
  const arch = wallFace(xz(point(9.75, 0, -2.99)), xz(point(6.15, 0, -2.99))),
    mid = arch.length * 0.5;
  const A = arch.P(0, y, -1.8),
    B = arch.P(arch.length, y, -1.8),
    C = arch.P(mid + 0.85, y + 2.94, 0),
    D = arch.P(mid - 0.85, y + 2.94, 0);
  const left = arch.P(mid - 0.64, y, 0.71),
    right = arch.P(mid + 0.64, y, 0.71);
  const rearLeft = arch.P(mid - 0.85, y + 2.93, -1.83),
    rearRight = arch.P(mid + 0.85, y + 2.93, -1.83);
  tri(out, 'brick', left, D, A, brick);
  tri(out, 'brick', B, C, right, brick);
  tri(out, 'brick', A, D, rearLeft, copper);
  tri(out, 'brick', rearRight, C, B, copper);
  quad4(
    out,
    'brick',
    left,
    arch.P(mid - 0.6, y, -0.48),
    arch.P(mid - 0.8, y + 2.86, -0.48),
    D,
    copper,
  );
  quad4(
    out,
    'brick',
    C,
    arch.P(mid + 0.8, y + 2.86, -0.48),
    arch.P(mid + 0.6, y, -0.48),
    right,
    copper,
  );
  quad4(
    out,
    'brick',
    C,
    D,
    arch.P(mid - 0.85, y + 2.93, -1.83),
    arch.P(mid + 0.85, y + 2.93, -1.83),
    copper,
  );
  fbox(out, 'metal', arch, mid - 0.81, mid + 0.81, y, y + 2.89, -0.26, -0.15, dark);
}

function tower(out, level) {
  const {
    center: [x, z],
    radius: r,
    grade: y,
    height: h,
  } = site.tower;
  const n = [9, 13, 17, 20][level],
    rows = [3, 12, 15, 17][level];
  const turn = (Math.PI * 2) / n;
  const p = (a, b, rad = r) => [x + rad * Math.cos(a), y + b, z + rad * Math.sin(a)];
  const segments = (a, b, bottom, top, color) => {
    const i = r - 0.22;
    quad4(out, 'brick', p(b, bottom), p(a, bottom), p(a, top), p(b, top), color);
    quad4(out, 'brick', p(a, bottom, i), p(b, bottom, i), p(b, top, i), p(a, top, i), color);
    quad4(out, 'stone', p(a, top), p(a, top, i), p(b, top, i), p(b, top), trim);
    quad4(out, 'brick', p(a, bottom), p(a, bottom, i), p(a, top, i), p(a, top), color);
    quad4(out, 'brick', p(b, bottom, i), p(b, bottom), p(b, top), p(b, top, i), color);
  };
  for (let i = 0; i < n; i++) {
    const a = i * turn,
      b = a + turn;
    segments(a, a + turn * 0.61, -0.28, h - 0.23, i % 3 === 0 ? copper : brick);
    if (i >= 2 && i <= 5) continue;
    for (let j = 1; j < rows; j++) {
      const v = (h * j) / rows;
      segments(a + turn * 0.61, b, v - 0.086, v + 0.086, copper);
    }
  }
  lathe(
    out,
    'stone',
    [x, z],
    [
      [y - 0.31, r + 0.08, r + 0.08],
      [y + 0.35, r + 0.08, r + 0.08],
    ],
    n,
    stone,
  );
  lathe(
    out,
    'brick',
    [x, z],
    [
      [y + h - 0.48, r, r],
      [y + h - 0.24, r + 0.08, r + 0.08],
      [y + h, r + 0.08, r + 0.08],
    ],
    n,
    copper,
  );
  if (level >= 1) {
    beam(out, 'metal', [x, y + h, z], [x, y + h + 1.1, z], 0.075, 0.075, dark);
    beam(
      out,
      'metal',
      [x - 0.35, y + h + 0.72, z],
      [x + 0.35, y + h + 0.72, z],
      0.059,
      0.059,
      dark,
    );
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  nave(out, mesh, level);
  porch(out, mesh, level);
  tower(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
