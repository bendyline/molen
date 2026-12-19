import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, prism, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { facade } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.89 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.83 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.75 },
  glazing: { slot: 'window', localRef: 'palette:#50585a', roughness: 0.5 },
};
const brick = rgb('9b6156');
const stone = rgb('a99a88');
const white = rgb('e5ddca');
const trim = rgb('eee7d6');
const darkRoof = rgb('575962');
const ridge = rgb('444851');
const glass = rgb('58615e');
const wood = rgb('493a32');
const datum = 88.49;
const front = 15.1178;
const center = -0.385;
const ring = facade.map(([x, z]) => [x, z]);
const winding =
  ring.reduce((n, [x, z], i) => {
    const q = ring[(i + 1) % ring.length];
    return n + x * q[1] - z * q[0];
  }, 0) > 0
    ? 1
    : -1;
const rearFall = (z) => Math.min(0, (z + 8) * 0.052);

function edgeStrip(out, slot, p, q, bottom, top, normal, tint) {
  quad(
    out,
    slot,
    [
      [p[0], bottom[0], p[1]],
      [q[0], bottom[1], q[1]],
      [q[0], top[1], q[1]],
      [p[0], top[0], p[1]],
    ],
    normal,
    tint,
  );
}
function wingWall(out, tier) {
  for (const [i, p] of ring.entries()) {
    const j = (i + 1) % ring.length,
      q = ring[j];
    const dx = q[0] - p[0],
      dz = q[1] - p[1],
      length = Math.hypot(dx, dz);
    const normal = [(winding * dz) / length, 0, (-winding * dx) / length];
    const pAt = (t, d = 0) => [p[0] + dx * t + d * normal[0], p[1] + dz * t + d * normal[2]];
    const bottom = [facade[i][2] - datum - 0.7, facade[j][2] - datum - 0.7];
    const base = [0.56 + rearFall(p[1]), 0.56 + rearFall(q[1])];
    edgeStrip(out, 'stone', p, q, bottom, base, normal, stone);
    if (Math.max(p[1], q[1]) >= 15.05 && Math.min(p[1], q[1]) > 9.37) continue;
    const h = [8.8 + rearFall(p[1]) * 0.3, 8.8 + rearFall(q[1]) * 0.3];
    edgeStrip(out, 'brick', p, q, base, h, normal, brick);
    edgeStrip(
      out,
      'trim',
      pAt(0, 0.1),
      pAt(1, 0.1),
      h.map((y) => y - 0.47),
      h.map((y) => y + 0.1),
      normal,
      white,
    );
    if (length < 2.2) continue;
    const band = (t) => base[0] * (1 - t) + base[1] * t;
    if (tier || length > 15)
      edgeStrip(
        out,
        'trim',
        pAt(0, 0.064),
        pAt(1, 0.064),
        base.map((y) => y + 3.48),
        base.map((y) => y + 3.72),
        normal,
        white,
      );
    const bays = Math.max(1, Math.floor(length / (tier ? 3.6 : 6.6)));
    const frameWidth = Math.min(0.46, (length / (bays + 1)) * 0.31) / length;
    for (let bay = 0; bay < bays; bay++) {
      const mid = (bay + 1) / (bays + 1),
        y = band(mid);
      const panel = (slot, lo, hi, a, b, inset, tint) =>
        edgeStrip(
          out,
          slot,
          pAt(mid - a, inset),
          pAt(mid + b, inset),
          [lo, lo],
          [hi, hi],
          normal,
          tint,
        );
      const r = frameWidth * 1.35;
      for (const [rise, height] of [
        [0.82, 2.26],
        [4.15, 2.35],
      ]) {
        const footing = y + rise;
        panel('trim', footing - 0.09, footing + height, r * 1.2, r * 1.2, 0.105, white);
        panel('glazing', footing + 0.1, footing + height - 0.42, r * 0.78, r * 0.78, 0.122, glass);
        if (tier) {
          const top = footing + height - 0.42;
          const n = tier === 2 ? 8 : 4;
          for (let k = 0; k < n; k++) {
            const a = (Math.PI * k) / n,
              b = (Math.PI * (k + 1)) / n;
            const p0 = pAt(mid + Math.cos(a) * r * 0.78, 0.122),
              p1 = pAt(mid + Math.cos(b) * r * 0.78, 0.122),
              p2 = pAt(mid, 0.122);
            out.addTriangle(
              'glazing',
              'palette:#ffffff',
              [
                [p0[0], top + Math.sin(a) * 0.34, p0[1]],
                [p1[0], top + Math.sin(b) * 0.34, p1[1]],
                [p2[0], top, p2[1]],
              ],
              normal,
              [
                [0, 0],
                [1, 0],
                [0.5, 1],
              ],
              glass,
            );
          }
          panel('trim', footing - 0.2, footing - 0.08, r * 1.45, r * 1.45, 0.19, trim);
          if (tier === 2)
            panel(
              'wood',
              footing + 0.12,
              footing + height - 0.45,
              0.024 / length,
              0.024 / length,
              0.156,
              wood,
            );
        }
      }
      if (tier) {
        const split = Math.min(mid + 3 / (length * (tier === 2 ? 4 : 5)), 0.97);
        const pilaster = 0.2 / length;
        edgeStrip(
          out,
          'trim',
          pAt(split - pilaster, 0.115),
          pAt(split + pilaster, 0.115),
          [y + 0.11, y + 0.11],
          h.map((n) => n - 0.36),
          normal,
          white,
        );
      }
    }
  }
}
function mansard(out, outline, y0, middle, top, capSize) {
  const mx = outline.reduce((v, [x]) => v + x / outline.length, 0);
  const mz = outline.reduce((v, [, z]) => v + z / outline.length, 0);
  const contour = (y, k) => outline.map(([x, z]) => [mx + (x - mx) * k, y, mz + (z - mz) * k]);
  loft(
    out,
    'roof',
    [contour(y0, 0.996), contour(y0 + 0.15, 1), contour(middle, 0.81), contour(top, capSize)],
    darkRoof,
  );
  loft(
    out,
    'roof',
    [contour(top - 0.024, capSize + 0.005), contour(top + 0.08, capSize + 0.005)],
    ridge,
  );
}
function roof(out, tier) {
  const south = [
    [8.45, -14.35],
    [31.65, -37.4],
    [47.04, -22.25],
    [13.6, 9.81],
  ];
  const north = [
    [-13.36, 9.74],
    [-46.57, -22.12],
    [-31.43, -38.15],
    [-8.65, -14.52],
  ];
  mansard(out, south, 8.23, 11.21, 12.23, 0.51);
  mansard(out, north, 8.23, 11.21, 12.23, 0.51);
  mansard(
    out,
    [
      [-12.4, -15.44],
      [11.12, -15.44],
      [11.12, 10.0],
      [-12.4, 10.0],
    ],
    8.75,
    11.82,
    12.67,
    0.61,
  );
  const tower = [
    [center - 4.66, 2.12],
    [center + 4.66, 2.12],
    [center + 4.66, 13.58],
    [center - 4.66, 13.58],
  ];
  mansard(out, tower, 10.1, 13.93, 14.97, 0.59);
  if (tier)
    for (const side of [-1, 1])
      for (const along of [0.2, 0.4, 0.6, 0.8]) {
        // On the lower slope over the street front, square to the wing's own eave.
        const eave = south[3].map((v, i) => v + (south[2][i] - v) * along);
        const run = [0.722, -0.692];
        const at = (u, d) => [
          side * (eave[0] + run[0] * u + run[1] * d),
          eave[1] + run[1] * u - run[0] * d,
        ];
        const slab = (slot, half, front, back, low, high, tint) => {
          const plan = [at(-half, back), at(half, back), at(half, front), at(-half, front)];
          prism(out, slot, side > 0 ? plan : plan.reverse(), low, high, tint);
        };
        slab('trim', 0.68, 0.12, 1.5, 8.95, 10.1, white);
        slab('glazing', 0.4, 0.07, 0.14, 9.13, 9.78, glass);
        slab('roof', 0.77, 0.02, 1.6, 10.06, 10.23, darkRoof);
      }
}
function column(out, x, bottom, height, r, sides) {
  const contour = (y, w) => radialRing(y, w, w, sides, [x, front - 0.86]);
  loft(
    out,
    'trim',
    [
      contour(bottom, r * 1.22),
      contour(bottom + 0.23, r),
      contour(bottom + height - 0.23, r * 0.79),
      contour(bottom + height, r * 1.25),
    ],
    trim,
  );
}
function portico(out, tier) {
  const x0 = -4.4,
    x1 = 3.61;
  box(out, 'stone', [x0, 0.03, 9.41], [x1, 0.65, 15.08], stone);
  box(out, 'brick', [x0 - 0.15, 0.56, 8.7], [x1 + 0.15, 9.88, 9.68], brick);
  for (const x of [-2.78, center, 2.04])
    for (const [y, h] of [
      [0.68, 2.83],
      [4.89, 2.42],
    ]) {
      box(out, 'trim', [x - 0.87, y, 9.67], [x + 0.87, y + h, 9.82], white);
      box(out, 'wood', [x - 0.67, y + 0.12, 9.82], [x + 0.67, y + h - 0.25, 9.92], wood);
    }
  const w = 3.85;
  for (let i = 0; i < 4; i++) {
    const y = 0.65 - i * 0.155,
      z = front - 0.16 + i * 0.41;
    box(out, 'stone', [center - w, -1.03, z - 0.08], [center + w, y, z + 0.43], stone);
  }
  for (const x of [-3.92, -1.52, 0.87, 3.18]) {
    if (tier) {
      column(out, x, 0.67, 3.47, 0.26, tier === 2 ? 10 : 6);
      column(out, x, 4.62, 3.75, 0.22, tier === 2 ? 10 : 6);
    } else {
      box(out, 'trim', [x - 0.24, 0.67, front - 1.1], [x + 0.24, 4.14, front - 0.62], trim);
      box(out, 'trim', [x - 0.2, 4.62, front - 1.06], [x + 0.2, 8.37, front - 0.66], trim);
    }
    if (tier > 1)
      for (const side of [-1, 1])
        box(
          out,
          'trim',
          [x + side * 0.13 - 0.1, 8.19, front - 1.1],
          [x + side * 0.13 + 0.1, 8.4, front - 0.66],
          white,
        );
  }
  box(out, 'trim', [x0 - 0.12, 4.12, 9.48], [x1 + 0.16, 4.6, front + 0.02], white);
  box(out, 'trim', [x0 - 0.16, 8.36, 9.43], [x1 + 0.19, 8.91, front + 0.07], white);
  box(out, 'trim', [x0 - 0.25, 8.92, 9.37], [x1 + 0.25, 9.13, front + 0.13], trim);
  const n = tier === 2 ? 26 : 12;
  const a0 = [x0 - 0.12, 9.08, front - 0.16];
  const r = (x1 - x0 + 0.27) * 0.5;
  for (let i = 0; i < n; i++) {
    const point = (angle, scale, d) => [
      center + Math.cos(angle) * r * scale,
      9.11 + Math.sin(angle) * 1.83 * scale,
      front + d,
    ];
    const a = point((Math.PI * i) / n, 1, 0.12),
      b = point((Math.PI * (i + 1)) / n, 1, 0.12);
    const c = [center, a0[1], front + 0.12];
    out.addTriangle(
      'trim',
      'palette:#ffffff',
      [a, b, c],
      [0, 0, 1],
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      white,
    );
    quad(
      out,
      'trim',
      [a, b, point((Math.PI * (i + 1)) / n, 0.93, 0.24), point((Math.PI * i) / n, 0.93, 0.24)],
      [0, 0, 1],
      trim,
    );
  }
  if (tier) {
    for (let i = 0; i < 16; i++) {
      const x = x0 + 0.26 + i * 0.49;
      box(out, 'trim', [x - 0.063, 4.61, front - 0.44], [x + 0.063, 5.16, front - 0.25], white);
    }
    box(out, 'trim', [x0 + 0.15, 5.12, front - 0.52], [x1 - 0.17, 5.26, front - 0.18], trim);
  }
}
function solidFloor(out) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const ps = indices.slice(i, i + 3).map((n) => ring[n]);
    out.addTriangle(
      'stone',
      'palette:#ffffff',
      ps.map(([x, z]) => [x, 0.54 + rearFall(z), z]),
      [0, 1, 0],
      ps,
      stone,
    );
  }
}
function build(out, tier) {
  solidFloor(out);
  wingWall(out, tier);
  roof(out, tier);
  portico(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = buildStreet;
