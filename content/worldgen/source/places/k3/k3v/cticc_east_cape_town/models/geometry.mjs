/**
 * CTICC East on its mapped outline: a stone-clad exhibition block of two hall levels, a glass
 * concourse of the same height toward Heerengracht, the raised meeting block over the entrance,
 * a lower yard strip on the hospital side and the glazed bridge to the first convention centre.
 *
 * Metres. +Z looks northwest to Heerengracht, +X southwest to the traffic circle. Y = 0 is the street.
 */
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { poly, rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6d8c97',
    roughness: 0.3,
    name: 'Clear concourse glazing',
  },
};
const concrete = rgb('b4afa5'),
  buff = rgb('d3bf9c'),
  joint = rgb('a8987c'),
  white = rgb('e6e6e1'),
  roof = rgb('a9aba7'),
  steel = rgb('8f999c'),
  dark = rgb('3c4b52');
const panes = ['6f8f9a', '7b9ba5', '64848f', '86a5ad'].map(rgb);

const LOW = -5;
/** Mapped plan. */
const HALL = { x0: -51.2, x1: 38.7, z0: -46.5, z1: 9 };
const FOYER = { x0: -51, x1: 38.9, z1: 37.6 };
const MEET = { x0: 10.6, x1: 51.3, z0: 21.1, z1: 61.6 };
const YARD = { x0: -47.8, x1: 35.1, z0: -61.8 };
const TOP = 23,
  EAVE = 22,
  CROWN = 24,
  RAISED = 6.5;

/** Glass wall from a to b in plan, with its face toward (-dz, dx), with floor lines and mullions. */
function curtain(out, a, b, y0, y1, bay, floors, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const n = [-along[1], along[0]];
  const at = (t, d, y) => [a[0] + along[0] * t + n[0] * d, y, a[1] + along[1] * t + n[1] * d];
  const count = Math.max(1, Math.round(length / bay));
  const step = length / count;
  const levels = [y0, ...floors.filter((y) => y > y0 + 1 && y < y1 - 1), y1];
  const tiles = detail >= 2;
  for (let j = 0; j < levels.length - 1; j++) {
    for (let i = 0; i < (tiles ? count : 1); i++) {
      const s = tiles ? i * step : 0,
        e = tiles ? s + step : length;
      const color = tiles ? panes[(i * 7 + j * 5 + ((i * j) % 3)) % panes.length] : panes[j % 2];
      quad(
        out,
        'glass',
        [at(s, 0, levels[j]), at(e, 0, levels[j]), at(e, 0, levels[j + 1]), at(s, 0, levels[j + 1])],
        [n[0], 0, n[1]],
        color,
      );
    }
  }
  for (const y of levels.slice(1, -1)) {
    beam(out, 'metal', at(0, 0.12, y), at(length, 0.12, y), 0.24, 0.34, white);
  }
  if (detail < 1) return;
  const every = detail === 1 ? 2 : 1;
  for (let i = 0; i <= count; i += every) {
    const depth = detail >= 2 && i % 2 === 0 ? 0.5 : 0.26;
    const p = at(i * step, depth / 2, y0),
      q = at(i * step, depth / 2, y1);
    // Fin, broad face across the wall.
    const w = 0.07;
    const ring = (c) => [
      [c[0] - along[0] * w - (n[0] * depth) / 2, c[1], c[2] - along[1] * w - (n[1] * depth) / 2],
      [c[0] + along[0] * w - (n[0] * depth) / 2, c[1], c[2] + along[1] * w - (n[1] * depth) / 2],
      [c[0] + along[0] * w + (n[0] * depth) / 2, c[1], c[2] + along[1] * w + (n[1] * depth) / 2],
      [c[0] - along[0] * w + (n[0] * depth) / 2, c[1], c[2] - along[1] * w + (n[1] * depth) / 2],
    ];
    loft(out, 'metal', [ring(p), ring(q)], steel);
  }
}

/** Deep-set opening in a stone end wall. `side` is -1 or +1 for the face at x. */
function puncture(out, x, side, z, y, w, h) {
  const f = (d0, d1) => (side > 0 ? [x + d0, x + d1] : [x - d1, x - d0]);
  const [g0, g1] = f(-0.2, 0.08);
  box(out, 'glass', [g0, y, z - w / 2], [g1, y + h, z + w / 2], dark);
  const [r0, r1] = f(-0.2, 0.42);
  const t = 0.28;
  box(out, 'metal', [r0, y - t, z - w / 2 - t], [r1, y, z + w / 2 + t], white);
  box(out, 'metal', [r0, y + h, z - w / 2 - t], [r1, y + h + t, z + w / 2 + t], white);
  box(out, 'metal', [r0, y, z - w / 2 - t], [r1, y + h, z - w / 2], white);
  box(out, 'metal', [r0, y, z + w / 2], [r1, y + h, z + w / 2 + t], white);
}

function hall(out, detail) {
  const { x0, x1, z0, z1 } = HALL;
  box(out, 'stone', [x0, LOW, z0], [x1, EAVE, z1], buff);
  // Shallow round roof behind the parapet, highest along the middle.
  const n = [4, 6, 10, 14][detail];
  const mid = (z0 + z1) / 2,
    half = (z1 - z0) / 2 - 1.2;
  const point = (i) => {
    const u = -1 + (2 * i) / n;
    return [mid + u * half, EAVE - 0.35 + (CROWN - EAVE + 0.35) * (1 - u * u)];
  };
  const section = (x) => {
    const ring = [];
    for (let i = 0; i <= n; i++) {
      const [z, y] = point(i);
      ring.push([x, y, z]);
    }
    return ring;
  };
  loft(out, 'roof', [section(x0 + 1.2), section(x1 - 1.2)], roof);
  if (detail >= 1) {
    // Parapet and the floor line between the two hall levels.
    for (const [x, s] of [
      [x0, -1],
      [x1, 1],
    ]) {
      const [a, b] = s > 0 ? [x - 0.3, x + 0.09] : [x - 0.09, x + 0.3];
      box(out, 'stone', [a, 11.3, z0], [b, 11.65, z1], joint);
      const [c, d] = s > 0 ? [x - 0.6, x + 0.18] : [x - 0.18, x + 0.6];
      box(out, 'stone', [c, EAVE - 0.5, z0 - 0.18], [d, EAVE + 0.5, z1], joint);
    }
    box(out, 'stone', [x0, EAVE - 0.5, z0 - 0.18], [x1, EAVE + 0.5, z0 + 0.6], joint);
  }
  const rows = [
    [-40, 14.2, 2.2, 4.8],
    [-33.5, 13.4, 1.4, 3],
    [-26, 15, 3, 3.4],
    [-17, 13.4, 1.4, 5.6],
    [-9.5, 14.6, 2.2, 2.6],
    [-1.5, 13.6, 3, 4.6],
    [-36.5, 4.2, 3, 3],
    [-28.5, 3, 1.4, 5.2],
    [-20.5, 4.6, 2.2, 3.4],
    [-12.5, 3.4, 3, 4.8],
    [-4, 4.4, 1.4, 3],
  ];
  if (detail >= 1) {
    rows.forEach(([z, y, w, h], i) => {
      puncture(out, x0, -1, z, y, w, h);
      puncture(out, x1, 1, rows[rows.length - 1 - i][0], y, w, h);
    });
  } else {
    for (const [z, y, w, h] of rows.filter((_, i) => i % 2 === 0)) {
      box(out, 'glass', [x0 - 0.2, y, z - w], [x0 + 0.1, y + h, z + w], dark);
      box(out, 'glass', [x1 - 0.1, y, z - w], [x1 + 0.2, y + h, z + w], dark);
    }
  }
  // Yard strip toward the hospital, lower, with doors for lorries.
  box(out, 'stone', [YARD.x0, LOW, YARD.z0], [YARD.x1, 14, z0 + 0.4], joint);
  box(out, 'roof', [YARD.x0 - 0.15, 13.9, YARD.z0 - 0.15], [YARD.x1 + 0.15, 14.5, z0], roof);
  if (detail >= 1) {
    for (let i = 0; i < 9; i++) {
      const x = YARD.x0 + 5.4 + i * 9;
      box(out, 'metal', [x - 2.4, 0.2, YARD.z0 - 0.12], [x + 2.4, 5, YARD.z0 + 0.1], steel);
      if (detail >= 2) {
        for (let k = 0; k < 4; k++) {
          box(
            out,
            'metal',
            [x - 3, 7.4 + k * 1.2, YARD.z0 - 0.3],
            [x + 3, 7.9 + k * 1.2, YARD.z0 + 0.1],
            dark,
          );
        }
      }
    }
  }
}

function concourse(out, detail) {
  const { x0, x1, z1 } = FOYER;
  const floors = [6.5, 12, 17.5];
  const bay = 3;
  // Wall northwest, its northeast end and the short southwest return.
  curtain(out, [x0, z1], [MEET.x0, z1], 0.5, TOP - 0.6, bay, floors, detail);
  curtain(out, [x0, HALL.z1], [x0, z1], 0.5, TOP - 0.6, bay, floors, detail);
  curtain(out, [x1, MEET.z0], [x1, HALL.z1], 0.5, TOP - 0.6, bay, floors, detail);
  box(out, 'base', [x0 - 0.3, LOW, HALL.z1 - 1], [x1, 0.5, z1 + 0.3], concrete);
  poly(
    out,
    'metal',
    [
      [x0 - 1, HALL.z1],
      [x1 + 1, HALL.z1],
      [x1 + 1, MEET.z0 - 0.2],
      [MEET.x0, MEET.z0 - 0.2],
      [MEET.x0, z1 + 1],
      [x0 - 1, z1 + 1],
    ],
    TOP - 0.6,
    TOP,
    white,
  );
  // Meeting block: three glazed floors on columns above the entrance.
  const m = MEET;
  curtain(out, [m.x0, m.z1], [m.x1, m.z1], RAISED, TOP - 0.6, bay, floors, detail);
  curtain(out, [m.x0, z1], [m.x0, m.z1], RAISED, TOP - 0.6, bay, floors, detail);
  curtain(out, [m.x1, m.z1], [m.x1, m.z0], RAISED, TOP - 0.6, bay, floors, detail);
  box(out, 'metal', [m.x0 - 0.5, RAISED - 0.8, m.z0 - 0.5], [m.x1 + 0.5, RAISED, m.z1 + 0.5], white);
  box(out, 'metal', [m.x0 - 1, TOP - 0.6, m.z0 - 1], [m.x1 + 1, TOP, m.z1 + 1], white);
  box(out, 'roof', [m.x0 + 1, TOP - 0.2, m.z0 + 1], [m.x1 - 1, TOP + 0.12, m.z1 - 1], roof);
  box(out, 'roof', [x0 + 1, TOP - 0.2, HALL.z1 + 0.6], [x1 - 0.4, TOP + 0.12, m.z0 - 1.6], roof);
  box(out, 'roof', [x0 + 1, TOP - 0.2, m.z0 - 1.6], [m.x0 - 1.6, TOP + 0.12, z1 - 1], roof);
  // South wall of the raised block where it stands clear of the concourse.
  box(out, 'metal', [x1, RAISED, m.z0], [m.x1 - 0.06, TOP - 0.6, m.z0 + 0.5], steel);
  // Set-back entrance under the block.
  const e = { x0: m.x0 + 0.4, x1: m.x1 - 5, z1: m.z1 - 7 };
  curtain(out, [e.x0, e.z1], [e.x1, e.z1], 0.4, RAISED - 0.8, bay, [3.2], detail);
  curtain(out, [e.x0, z1], [e.x0, e.z1], 0.4, RAISED - 0.8, bay, [3.2], detail);
  curtain(out, [e.x1, e.z1], [e.x1, m.z0], 0.4, RAISED - 0.8, bay, [3.2], detail);
  box(out, 'base', [m.x0 - 0.5, LOW, m.z0], [m.x1 + 0.5, 0.4, m.z1 + 0.5], concrete);
  const columns = [];
  for (let i = 0; i <= 5; i++) columns.push([m.x0 + 0.8 + i * ((m.x1 - m.x0 - 1.6) / 5), m.z1 - 0.8]);
  for (let i = 1; i <= 3; i++) columns.push([m.x1 - 0.8, m.z1 - 0.8 - i * 9.6]);
  for (const [x, z] of columns.filter((_, i) => detail > 0 || i % 2 === 0)) {
    box(out, 'base', [x - 0.4, 0.3, z - 0.4], [x + 0.4, RAISED - 0.7, z + 0.4], white);
  }
}

/** Left and right edge of the mapped bridge, from the meeting block to the first centre. */
const BRIDGE = [
  [43.4, 61.4, 47, 61.4],
  [43.6, 65.2, 48.8, 64.4],
  [46.2, 70.4, 51, 68.8],
  [48.2, 76.2, 53.1, 75.2],
  [49, 81.5, 54, 81.2],
  [49, 87, 54, 87.1],
  [48, 93, 53.1, 94],
  [46.2, 98, 51, 100],
  [43.9, 102.6, 48.7, 104],
  [43.3, 109.3, 47.2, 109.5],
];
function bridge(out, detail) {
  const stops = detail === 0 ? BRIDGE.filter((_, i) => i % 3 === 0) : BRIDGE;
  const slab = (y0, y1, grow, color, slot) => {
    loft(
      out,
      slot,
      stops.map(([a, b, c, d]) => {
        const w = Math.hypot(c - a, d - b);
        const g = [((c - a) / w) * grow, ((d - b) / w) * grow];
        return [
          [a - g[0], y0, b - g[1]],
          [c + g[0], y0, d + g[1]],
          [c + g[0], y1, d + g[1]],
          [a - g[0], y1, b - g[1]],
        ];
      }),
      color,
    );
  };
  slab(RAISED - 0.75, RAISED, 0.25, white, 'metal');
  slab(RAISED, RAISED + 3.3, 0, panes[1], 'glass');
  slab(RAISED + 3.3, RAISED + 3.75, 0.25, white, 'metal');
  if (detail >= 1) {
    const cuts = detail === 1 ? 1 : 3;
    for (let i = 0; i < stops.length - 1; i++) {
      for (let k = 0; k < cuts; k++) {
        const t = k / cuts;
        const p = stops[i].map((v, j) => v + (stops[i + 1][j] - v) * t);
        for (const [x, z, s] of [
          [p[0], p[1], -1],
          [p[2], p[3], 1],
        ]) {
          box(
            out,
            'metal',
            [x - 0.1 + s * 0.06, RAISED - 0.1, z - 0.1],
            [x + 0.1 + s * 0.06, RAISED + 3.4, z + 0.1],
            steel,
          );
        }
      }
    }
  }
}

function build(out, detail) {
  hall(out, detail);
  concourse(out, detail);
  bridge(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: LOW, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: LOW });
export const buildStreet = outward((out) => build(out, 2), { grade: LOW });
export const buildCloseup = outward((out) => build(out, 3), { grade: LOW });
