import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_weatherboard', roughness: 0.94 },
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  stoneTrim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.82 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.68 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85, metallic: 0.12 },
};
const c = {
  wall: rgb('ece5ca'),
  trim: rgb('d1d2c5'),
  sill: rgb('bdb298'),
  base: rgb('8a857c'),
  stone: rgb('807b73'),
  mortar: rgb('aaa296'),
  roof: rgb('7b9b9d'),
  door: rgb('659cb5'),
  window: rgb('354a4d'),
  shadow: rgb('352f28'),
  clock: rgb('eeece4'),
  iron: rgb('3a3833'),
  copper: rgb('ad915f'),
};
const foundation = -0.51;
const wall = (origin, axis, normal) => ({
  at: (x, y, d = 0) => [
    origin[0] + x * axis[0] + d * normal[0],
    y,
    origin[1] + x * axis[1] + d * normal[1],
  ],
  norm: [normal[0], 0, normal[1]],
});
function face(out, slot, points, color, normal) {
  if (normalFor(...points).reduce((sum, v, i) => sum + v * normal[i], 0) < 0) points.reverse();
  if (points.length === 4) quad(out, slot, points, normalFor(...points), color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
}
function panel(out, w, slot, a, b, lo, hi, d, col) {
  face(out, slot, [w.at(a, lo, d), w.at(b, lo, d), w.at(b, hi, d), w.at(a, hi, d)], col, w.norm);
}
const rail = (out, w, slot, a, b, y, d, h, width, col) =>
  beam(out, slot, w.at(a, y, d), w.at(b, y, d), h, width, col);
const railPost = (out, w, slot, x, y0, y1, d, wid, width, col) =>
  beam(out, slot, w.at(x, y0, d), w.at(x, y1, d), wid, width, col);
function casing(out, w, x, y, width, spring, tip, detail, door = false) {
  const a = x - width / 2,
    b = x + width / 2,
    d = 0.038,
    fill = door ? 'wood' : 'glass',
    color = door ? c.door : c.window;
  const collar = detail >= 2 ? 0.12 : 0.081;
  panel(out, w, 'wood', a - collar, b + collar, y - 0.065, spring + 0.035, d - 0.018, c.trim);
  panel(out, w, fill, a, b, y, spring, d + 0.013, color);
  const t = w.at(x, tip, d + 0.013),
    l = w.at(a, spring, d + 0.013),
    r = w.at(b, spring, d + 0.013);
  face(out, fill, [l, t, r], color, w.norm);
  for (const u of [a, b])
    beam(out, 'wood', w.at(u, spring, d + 0.058), w.at(x, tip, d + 0.058), collar, 0.094, c.trim);
  if (detail >= 1) railPost(out, w, 'wood', x, y, spring, d + 0.077, 0.061, 0.04, c.trim);
  if (detail >= 2)
    for (const fraction of [0.25, 0.54, 0.78])
      rail(out, w, 'wood', a, b, y + (spring - y) * fraction, d + 0.071, 0.041, 0.037, c.trim);
}
function range(out, { x0, x1, z0, z1, y, ridge, across = false, windows = 0 }, detail) {
  const n = wall([0, z1], [1, 0], [0, 1]),
    s = wall([0, z0], [1, 0], [0, -1]),
    l = wall([x0, 0], [0, 1], [-1, 0]),
    r = wall([x1, 0], [0, 1], [1, 0]);
  box(out, 'stone', [x0, foundation, z0], [x1, 1.72, z1], c.base);
  box(out, 'timber', [x0, 1.72, z0], [x1, y, z1], c.wall);
  const a = x0 - 0.19,
    b = x1 + 0.19,
    f = z0 - 0.22,
    g = z1 + 0.22;
  if (across) {
    const m = (z0 + z1) / 2;
    face(
      out,
      'roof',
      [
        [a, y, f],
        [b, y, f],
        [b, ridge, m],
        [a, ridge, m],
      ],
      c.roof,
      [0, 1, 0],
    );
    face(
      out,
      'roof',
      [
        [a, ridge, m],
        [b, ridge, m],
        [b, y, g],
        [a, y, g],
      ],
      c.roof,
      [0, 1, 0],
    );
    face(out, 'timber', [l.at(z0, y), l.at(m, ridge), l.at(z1, y)], c.wall, l.norm);
    face(out, 'timber', [r.at(z0, y), r.at(m, ridge), r.at(z1, y)], c.wall, r.norm);
  } else {
    const m = (x0 + x1) / 2;
    face(
      out,
      'roof',
      [
        [a, y, f],
        [m, ridge, f],
        [m, ridge, g],
        [a, y, g],
      ],
      c.roof,
      [0, 1, 0],
    );
    face(
      out,
      'roof',
      [
        [m, ridge, f],
        [b, y, f],
        [b, y, g],
        [m, ridge, g],
      ],
      c.roof,
      [0, 1, 0],
    );
    for (const w of [n, s])
      face(out, 'timber', [w.at(x0, y), w.at(m, ridge), w.at(x1, y)], c.wall, w.norm);
  }
  if (windows)
    for (const w of [l, r])
      for (let i = 0; i < windows; i++) {
        const x = z0 + ((z1 - z0) * (i + 0.55)) / windows;
        casing(out, w, x, 2.33, 0.78, 4.03, 4.44, detail);
      }
  if (detail >= 1)
    for (const [w, a, b] of [
      [l, z0, z1],
      [r, z0, z1],
      [n, x0, x1],
      [s, x0, x1],
    ]) {
      rail(out, w, 'wood', a, b, 1.74, 0.034, 0.1, 0.123, c.sill);
      rail(out, w, 'wood', a, b, y + 0.016, 0.071, 0.11, 0.19, c.trim);
      for (const x of [a + 0.062, b - 0.062])
        railPost(out, w, 'wood', x, 1.7, y, 0.057, 0.13, 0.11, c.trim);
    }
}
function clock(out, w, detail) {
  const radius = detail === 0 ? 0.79 : 0.86,
    n = detail <= 1 ? 8 : 24;
  const point = (i) =>
    w.at(
      radius * Math.cos((Math.PI * 2 * i) / n),
      14.64 + radius * Math.sin((Math.PI * 2 * i) / n),
      0.145,
    );
  for (let i = 0; i < n; i++)
    face(out, 'wood', [w.at(0, 14.64, 0.145), point(i), point(i + 1)], c.clock, w.norm);
  if (detail >= 1) {
    beam(out, 'iron', w.at(0, 14.64, 0.18), w.at(0.31, 14.96, 0.18), 0.035, 0.028, c.iron);
    beam(out, 'iron', w.at(0, 14.64, 0.18), w.at(-0.17, 15.23, 0.18), 0.037, 0.028, c.iron);
    if (detail >= 2)
      for (let i = 0; i < 12; i++) {
        const t = (i * Math.PI) / 6;
        beam(
          out,
          'iron',
          w.at(0.63 * Math.cos(t), 14.64 + 0.63 * Math.sin(t), 0.186),
          w.at(0.75 * Math.cos(t), 14.64 + 0.75 * Math.sin(t), 0.186),
          0.031,
          0.027,
          c.iron,
        );
      }
  }
}
function tower(out, detail) {
  const midZ = 9.15,
    midX = 0.69,
    h = 2.23;
  const foot = [midX - h, foundation, midZ - h],
    head = [midX + h, 21.42, midZ + h];
  box(out, 'stone', foot, head, c.stone);
  for (const [height, over] of [
    [0.3, 0.13],
    [6.96, 0.06],
    [12.34, 0.08],
    [17.03, 0.09],
    [20.75, 0.14],
    [21.45, 0.25],
    [22.18, 0.19],
  ]) {
    box(
      out,
      'stoneTrim',
      [midX - h - over, height - 0.088, midZ - h - over],
      [midX + h + over, height + 0.088, midZ + h + over],
      c.mortar,
    );
  }
  const sides = [
    wall([midX, midZ + h], [1, 0], [0, 1]),
    wall([midX, midZ - h], [1, 0], [0, -1]),
    wall([midX - h, midZ], [0, 1], [-1, 0]),
    wall([midX + h, midZ], [0, 1], [1, 0]),
  ];
  for (const [i, w] of sides.entries()) {
    if (i === 0) casing(out, w, 0, 0.3, 1.24, 2.65, 3.14, detail, true);
    clock(out, w, detail);
    for (const y of [8.55, 18.14])
      for (const x of [-0.61, 0.61]) {
        panel(out, w, 'stone', x - 0.37, x + 0.37, y, y + 1.83, 0.04, c.shadow);
        face(
          out,
          'stone',
          [
            w.at(x - 0.37, y + 1.83, 0.041),
            w.at(x, y + 2.29, 0.041),
            w.at(x + 0.37, y + 1.83, 0.041),
          ],
          c.shadow,
          w.norm,
        );
        if (detail >= 2)
          for (let j = 0; j < 4; j++)
            rail(
              out,
              w,
              'wood',
              x - 0.32,
              x + 0.32,
              y + 0.22 + j * 0.34,
              0.052,
              0.074,
              0.069,
              c.iron,
            );
      }
    if (detail >= 1)
      for (const x of [-2.08, 2.08])
        railPost(out, w, 'stoneTrim', x, 0.51, 21.4, 0.091, 0.2, 0.21, c.mortar);
    if (detail >= 2)
      for (let j = 0; j < 6; j++)
        panel(
          out,
          w,
          'stoneTrim',
          -1.86 + j * 0.65,
          -1.6 + j * 0.65,
          21.45,
          22.31,
          0.079,
          c.mortar,
        );
  }
  if (detail === 3) {
    for (const w of sides) {
      for (let row = 0; row < 4; row++)
        for (let j = 0; j < 7; j++) {
          const x = -1.95 + j * 0.57 + (row % 2) * 0.087,
            y = 4.18 + row * 0.53 + 0.045 * (j % 3);
          if (Math.abs(x) > 0.64 || y > 5.02)
            panel(out, w, 'stoneTrim', x, x + 0.3 + 0.038 * (j % 3), y, y + 0.16, 0.014, c.mortar);
        }
      for (const y of [12.43, 16.94, 20.54])
        for (let j = 0; j < 10; j++) {
          const x = -2.14 + j * 0.44;
          panel(out, w, 'stoneTrim', x, x + 0.18, y, y + 0.21, 0.098, c.mortar);
        }
    }
  }
  const square = (r, y) => [
    [midX - r, y, midZ - r],
    [midX - r, y, midZ + r],
    [midX + r, y, midZ + r],
    [midX + r, y, midZ - r],
  ];
  loft(out, 'roof', [square(1.19, 21.41), square(0.12, 23.54)], c.copper);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = midX + sx * 2.07,
        z = midZ + sz * 2.07;
      if (detail >= 1)
        lathe(
          out,
          'stoneTrim',
          [x, z],
          [
            [21.52, 0.25, 0.25],
            [22.05, 0.25, 0.25],
            [22.33, 0.15, 0.15],
            [22.7, 0.05, 0.05],
          ],
          detail >= 2 ? 7 : 5,
          c.mortar,
        );
      else
        box(out, 'stoneTrim', [x - 0.14, 21.48, z - 0.14], [x + 0.14, 22.29, z + 0.14], c.mortar);
    }
  beam(out, 'iron', [midX, 23.51, midZ], [midX, 24.28, midZ], 0.081, 0.089, c.iron);
  beam(out, 'iron', [midX - 0.3, 24.01, midZ], [midX + 0.3, 24.01, midZ], 0.069, 0.066, c.iron);
}
function build(out, detail) {
  range(
    out,
    { x0: -5.55, x1: 5.34, z0: -11.66, z1: 8.8, y: 6.48, ridge: 9.02, windows: 4 },
    detail,
  );
  range(
    out,
    { x0: 5.32, x1: 8.22, z0: -8.19, z1: 1.4, y: 5.15, ridge: 6.73, across: true, windows: 2 },
    detail,
  );
  range(
    out,
    { x0: -9.37, x1: -5.54, z0: -9.1, z1: 1.69, y: 5.14, ridge: 7.05, across: true, windows: 2 },
    detail,
  );
  range(out, { x0: -5.12, x1: 6.53, z0: 1.55, z1: 11.18, y: 4.34, ridge: 6.95 }, detail);
  tower(out, detail);
  if (detail >= 2) {
    const w = wall([0.69, 11.37], [1, 0], [0, 1]);
    rail(out, w, 'stoneTrim', -1.02, 1.02, 0.22, 0.17, 0.28, 0.33, c.base);
    rail(out, w, 'stoneTrim', -1.14, 1.14, 0.062, 0.32, 0.18, 0.33, c.base);
  }
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
