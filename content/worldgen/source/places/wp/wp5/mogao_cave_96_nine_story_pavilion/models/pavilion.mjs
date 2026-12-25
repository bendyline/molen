import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { readFileSync } from 'node:fs';
import {
  face,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  rock: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.99 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.75, metallic: 0.5 },
};
const attachmentControls = JSON.parse(
  readFileSync(new URL('./attachment-controls.json', import.meta.url)),
);
const p = palette({
  red: '9f594d',
  redLight: 'b0705f',
  redDark: '7d463b',
  roof: 'b6b4a8',
  roofDark: '7c8176',
  plaster: 'eddbb8',
  rock: 'c9b58e',
  rockLight: 'd6c49e',
  dark: '3a2a24',
  lattice: 'c3b08c',
  bronze: '9c9878',
  paving: 'bfb8a2',
});
// Eave heights, roof rises and widths follow the frontal photograph, scaled by the mapped 21.5 m front.
const levels = [
  { y: 5.9, width: 21.5, z: 0, depth: 4.5, floor: 0.45, rise: 2.6, bracket: 1.15 },
  { y: 14.1, width: 20.4, z: -2.0, depth: 3.7, floor: 8.5, rise: 1.2, bracket: 1.4 },
  { y: 19.9, width: 20.2, z: -2.8, depth: 3.5, floor: 15.3, rise: 1.2, bracket: 1.25, balcony: true },
  { y: 25.2, width: 18.6, z: -3.6, depth: 3.2, floor: 21.1, rise: 1.1, bracket: 1.25, balcony: true },
  { y: 28.6, width: 16.4, z: -4.25, depth: 3.1, floor: 26.3, rise: 1.0, bracket: 1.0 },
  { y: 32.3, width: 15.5, z: -4.9, depth: 2.9, floor: 29.6, rise: 0.9, bracket: 1.0, balcony: true },
  { y: 35.0, width: 15.2, z: -5.4, depth: 2.8, floor: 33.2, rise: 1.1, bracket: 0.85 },
];
/** The small tented roof that crowns the front, and the ground the foundation reaches down to. */
const crown = { z: -8.9, eave: 36.1, apex: 38.4, finial: 40.4, radius: 3.9 };
const BURIED = -3.2;
const up = [0, 1, 0],
  front = [0, 0, 1];
function panel(out, slot, x0, x1, y0, y1, z, color) {
  if (x1 > x0 && y1 > y0)
    face(
      out,
      slot,
      [
        [x0, y0, z],
        [x1, y0, z],
        [x1, y1, z],
        [x0, y1, z],
      ],
      front,
      color,
    );
}
function roofPoint(level, u, t) {
  const half = level.width / 2,
    x = u * half,
    corner = Math.pow(Math.abs(u), 6) * (level.y < 10 ? 1.3 : 0.82);
  return [x, level.y + level.rise * (0.55 * t + 0.45 * t * t) + corner * (1 - t * 0.42), level.z - level.depth * t];
}
function roof(out, level, lod) {
  const across = [4, 10, 18, 30][lod],
    depth = [2, 3, 4, 6][lod];
  for (let i = 0; i < across; i++)
    for (let j = 0; j < depth; j++) {
      const a = (i / across) * 2 - 1,
        b = ((i + 1) / across) * 2 - 1,
        t = j / depth,
        v = (j + 1) / depth;
      face(
        out,
        'roof',
        [
          roofPoint(level, a, t),
          roofPoint(level, b, t),
          roofPoint(level, b, v),
          roofPoint(level, a, v),
        ],
        up,
        p.roof,
      );
    }
  // A closed underside and fascias preserve the readable thin projecting roof band.
  const half = level.width / 2;
  for (let i = 0; i < across; i++) {
    const a = (i / across) * 2 - 1,
      b = ((i + 1) / across) * 2 - 1,
      A = roofPoint(level, a, 0),
      B = roofPoint(level, b, 0),
      C = roofPoint(level, b, 1),
      D = roofPoint(level, a, 1);
    face(
      out,
      'timber',
      [
        A.map((v, k) => v - (k === 1 ? 0.16 : 0)),
        B.map((v, k) => v - (k === 1 ? 0.16 : 0)),
        C.map((v, k) => v - (k === 1 ? 0.16 : 0)),
        D.map((v, k) => v - (k === 1 ? 0.16 : 0)),
      ],
      [0, -1, 0],
      p.redDark,
    );
    face(
      out,
      'timber',
      [A, B, B.map((v, k) => v - (k === 1 ? 0.16 : 0)), A.map((v, k) => v - (k === 1 ? 0.16 : 0))],
      front,
      p.red,
    );
  }
  for (const u of [-1, 1]) {
    const A = roofPoint(level, u, 0),
      B = roofPoint(level, u, 1);
    face(
      out,
      'roof',
      [A, B, B.map((v, k) => v - (k === 1 ? 0.16 : 0)), A.map((v, k) => v - (k === 1 ? 0.16 : 0))],
      [u, 0, 0],
      p.roofDark,
    );
  }
  if (lod >= 1) {
    for (let i = 0; i < across; i++)
      beam(
        out,
        'roof',
        roofPoint(level, (i / across) * 2 - 1, 0),
        roofPoint(level, ((i + 1) / across) * 2 - 1, 0),
        0.11,
        0.1,
        p.roofDark,
      );
    for (const u of [-1, 1])
      beam(
        out,
        'roof',
        roofPoint(level, u, 0),
        roofPoint(level, u * 0.98, 0.25),
        0.15,
        0.15,
        p.roofDark,
      );
  }
  if (lod >= 2) {
    const count = Math.round(level.width / (lod === 2 ? 0.48 : 0.23));
    for (let i = 0; i <= count; i++) {
      const u = -1 + (2 * i) / count;
      for (let j = 0; j < depth; j++) {
        const a = roofPoint(level, u, j / depth),
          b = roofPoint(level, u, (j + 1) / depth),
          width = lod === 2 ? 0.045 : 0.065;
        a[1] += 0.025;
        b[1] += 0.025;
        face(
          out,
          'roof',
          [
            [a[0] - width, a[1], a[2]],
            [a[0], a[1] + 0.035, a[2]],
            [b[0], b[1] + 0.035, b[2]],
            [b[0] - width, b[1], b[2]],
          ],
          up,
          p.roofDark,
        );
        face(
          out,
          'roof',
          [
            [a[0], a[1] + 0.035, a[2]],
            [a[0] + width, a[1], a[2]],
            [b[0] + width, b[1], b[2]],
            [b[0], b[1] + 0.035, b[2]],
          ],
          up,
          p.roof,
        );
      }
    }
  }
}
function column(out, x, y0, y1, z, r, lod) {
  if (lod < 2) box(out, 'timber', [x - r, y0, z - r], [x + r, y1, z + r], p.red);
  else tube(out, 'timber', [x, y0, z], [x, y1, z], r, p.red, lod === 2 ? 8 : 12);
}
/** The red bracket band that leans out from the beam to the eave, with its bracket arms up close. */
function brackets(out, level, half, z, top, lod) {
  const low = [top + 0.06, z + 0.15],
    high = [level.y - 0.16, level.z - 0.12],
    back = z - 0.15,
    end = half + 0.15,
    flare = half + 0.75;
  const ring = [
    [-end, low[0], low[1]],
    [end, low[0], low[1]],
    [flare, high[0], high[1]],
    [-flare, high[0], high[1]],
  ];
  face(out, 'timber', ring, front, p.redDark);
  for (const [a, b] of [
    [ring[1], ring[2]],
    [ring[0], ring[3]],
  ])
    face(out, 'timber', [a, b, [a[0], high[0], back], [a[0], low[0], back]], [Math.sign(a[0]), 0, 0], p.redDark);
  face(
    out,
    'timber',
    [
      [-end, low[0], back],
      [end, low[0], back],
      [end, high[0], back],
      [-end, high[0], back],
    ],
    [0, 0, -1],
    p.redDark,
  );
  if (lod < 2) return;
  const count = Math.round((2 * half) / (lod === 2 ? 2.2 : 1.25)),
    at = (t) => [low[0] + (high[0] - low[0]) * t, low[1] + (high[1] - low[1]) * t];
  for (let i = 0; i <= count; i++) {
    const x = -half + (2 * half * i) / count;
    const arms = [
      [0.16, 0.2],
      [0.82, 0.48],
      [0.5, 0.34],
    ];
    for (const [t, w] of lod === 2 ? arms.slice(0, 2) : arms) {
      const [y, d] = at(t);
      box(out, 'timber', [x - w, y - 0.08, d - 0.22], [x + w, y + 0.08, d + 0.14], p.redLight);
    }
  }
}
function gallery(out, level, index, lod) {
  const half = level.width / 2 - 1.45,
    wall = level.width / 2 - 0.7,
    z = level.z - 1.05,
    back = level.z - level.depth + 0.15,
    top = level.y - level.bracket,
    wallTop = level.y - 0.22,
    bottom = level.floor;
  const count = lod === 0 ? 4 : 6,
    xs = Array.from({ length: count }, (_, i) => -half + (i * 2 * half) / (count - 1));
  // Plastered cave face behind the open galleries; its central openings remain distinct.
  const opening =
    index === 0
      ? [0, 0.45, 2.4, 3.5]
      : index === 1
        ? [0, 9.9, 2.8, 2.6]
        : index === 2
          ? [0, 16.5, 1.1, 2]
          : index === 3
            ? [0, 21.1, 1.9, 2.5]
            : index === 5
              ? [0, 29.6, 1.8, 1.5]
              : null;
  if (opening) {
    const [x, y, w, h] = opening;
    panel(out, 'plaster', -wall, x - w / 2, bottom, wallTop, back, p.plaster);
    panel(out, 'plaster', x + w / 2, wall, bottom, wallTop, back, p.plaster);
    panel(out, 'plaster', x - w / 2, x + w / 2, bottom, y, back, p.plaster);
    panel(out, 'plaster', x - w / 2, x + w / 2, y + h, wallTop, back, p.plaster);
    panel(out, 'timber', x - w / 2, x + w / 2, y, y + h, back - 0.25, p.dark);
    for (const side of [-1, 1])
      face(
        out,
        'plaster',
        [
          [x + (side * w) / 2, y, back],
          [x + (side * w) / 2, y + h, back],
          [x + (side * w) / 2, y + h, back - 0.25],
          [x + (side * w) / 2, y, back - 0.25],
        ],
        [-side, 0, 0],
        p.plaster,
      );
    for (const yy of [y, y + h])
      face(
        out,
        'plaster',
        [
          [x - w / 2, yy, back],
          [x + w / 2, yy, back],
          [x + w / 2, yy, back - 0.25],
          [x - w / 2, yy, back - 0.25],
        ],
        [0, yy === y ? 1 : -1, 0],
        p.plaster,
      );
  } else panel(out, 'plaster', -wall, wall, bottom, wallTop, back, p.plaster);
  for (const x of xs) column(out, x, bottom, top, z, index === 0 ? 0.25 : 0.17, lod);
  brackets(out, level, half, z, top, lod);
  box(
    out,
    'timber',
    [-half - 0.15, top - 0.17, z - 0.15],
    [half + 0.15, top + 0.06, z + 0.15],
    p.redDark,
  );
  if (lod >= 1) {
    if (index > 0)
      box(
        out,
        'timber',
        [-half - 0.1, bottom - 0.14, back],
        [half + 0.1, bottom, z + 0.25],
        p.redDark,
      );
    for (const x of xs) {
      if (lod === 1) {
        for (const side of [-1, 1])
          face(
            out,
            'timber',
            [
              [x - 0.05, top - 0.65, z + 0.08],
              [x + 0.05, top - 0.65, z + 0.08],
              [x + side * 0.6 + 0.05, top - 0.12, z + 0.08],
              [x + side * 0.6 - 0.05, top - 0.12, z + 0.08],
            ],
            front,
            p.redLight,
          );
      } else {
        beam(out, 'timber', [x, top - 0.65, z], [x - 0.6, top - 0.12, z], 0.12, 0.12, p.redLight);
        beam(out, 'timber', [x, top - 0.65, z], [x + 0.6, top - 0.12, z], 0.12, 0.12, p.redLight);
      }
    }
    if (index === 0) {
      // Dark red door leaves under a row of pale painted panels fill the bays behind the columns.
      for (let i = 0; i < 5; i++) {
        const x0 = -half + i * half * 0.4 + 0.25,
          x1 = x0 + half * 0.4 - 0.5;
        if (i !== 2) panel(out, 'timber', x0, x1, 0.5, 3.35, back + 0.04, p.redDark);
        for (let j = 0; j < 3; j++) {
          const w = (x1 - x0) / 3;
          if (i === 2) panel(out, 'plaster', x0 + j * w + 0.08, x0 + (j + 1) * w - 0.08, 4.05, 4.65, back + 0.05, p.lattice);
          else panel(out, 'plaster', x0 + j * w + 0.08, x0 + (j + 1) * w - 0.08, 3.5, 4.65, back + 0.05, p.lattice);
        }
        if (lod >= 2 && i !== 2)
          for (let j = 1; j < 4; j++)
            box(
              out,
              'timber',
              [x0 + ((x1 - x0) * j) / 4 - 0.04, 0.55, back + 0.03],
              [x0 + ((x1 - x0) * j) / 4 + 0.04, 3.3, back + 0.1],
              p.redLight,
            );
      }
    }
    if (level.balcony) {
      for (const y of [bottom + 0.17, bottom + 0.95])
        beam(out, 'timber', [-half, y, z + 0.2], [half, y, z + 0.2], 0.09, 0.09, p.redLight);
      const n = Math.floor(level.width / (lod === 1 ? 1.2 : 0.38));
      for (let i = 0; i <= n; i++)
        column(
          out,
          -half + (i * 2 * half) / n,
          bottom + 0.12,
          bottom + 0.96,
          z + 0.2,
          0.035,
          lod < 3 ? 0 : 2,
        );
    }
  }
  if (lod >= 2 && index === 1) {
    // The photographed central timber screen protects the large lower cave opening.
    for (const y of [9.95, 10.9, 12.45])
      beam(out, 'timber', [-1.4, y, back + 0.1], [1.4, y, back + 0.1], 0.065, 0.065, p.redDark);
    for (let x = -1.3; x <= 1.35; x += 0.26)
      beam(out, 'timber', [x, 9.95, back + 0.1], [x, 10.9, back + 0.1], 0.045, 0.045, p.red);
  }
  if (lod >= 2 && (index === 1 || index === 3)) {
    const side = index === 1 ? -1 : 1,
      x = side * (half * 0.5),
      z0 = back + 0.4,
      z1 = z + 0.25,
      y0 = bottom,
      y1 = bottom + 2.0;
    beam(out, 'timber', [x, y0, z1], [x, y1, z0], 0.1, 0.12, p.red);
    beam(out, 'timber', [x + 0.7, y0, z1], [x + 0.7, y1, z0], 0.1, 0.12, p.red);
    for (let i = 0; i < 9; i++) {
      const t = i / 9;
      box(
        out,
        'timber',
        [x, y0 + (y1 - y0) * t, z1 + (z0 - z1) * t - 0.15],
        [x + 0.7, y0 + (y1 - y0) * t + 0.08, z1 + (z0 - z1) * t + 0.13],
        p.redDark,
      );
    }
  }
}
// Broad plaster buttresses keep nearly the full mapped width up to the fifth eave, then step in.
const shoulderSteps = [
  [BURIED, 10.6, -4.35],
  [5.68, 10.6, -4.35],
  [8.5, 10.6, -5.55],
  [13.88, 10.55, -5.55],
  [15.3, 10.5, -6.15],
  [19.68, 10.45, -6.15],
  [21.1, 10.4, -6.65],
  [24.98, 10.35, -6.65],
  [26.3, 10.3, -7.2],
  [28.38, 10.2, -7.2],
  [29.6, 9.8, -7.65],
  [32.08, 9.4, -7.65],
  [33.2, 8.7, -8.05],
  [34.78, 8.6, -8.05],
  [36.1, 8.6, -8.9],
];
const summit = shoulderSteps.at(-1);
function shoulderAt(y) {
  let i = shoulderSteps.findIndex((p) => p[0] >= y);
  if (i < 1) return shoulderSteps[Math.max(0, i < 0 ? shoulderSteps.length - 1 : 0)];
  const a = shoulderSteps[i - 1],
    b = shoulderSteps[i],
    t = (y - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => v + (b[j] - v) * t);
}
function attachment(out, lod) {
  const rear =
    lod === 0 ? attachmentControls.rear.filter((_, i) => i % 2 === 0) : attachmentControls.rear;
  for (const side of [-1, 1]) {
    const back = side < 0 ? rear[0] : rear.at(-1),
      foot = [back[0], BURIED, back[2]];
    for (let i = 1; i < shoulderSteps.length; i++) {
      const [y0, w0, z0] = shoulderSteps[i - 1],
        [y1, w1, z1] = shoulderSteps[i];
      face(out, 'rock', [foot, [side * w0, y0, z0], [side * w1, y1, z1]], [side, 0, 0], p.rock);
      face(
        out,
        'plaster',
        [
          [side * w0, y0, z0],
          [side * w1, y1, z1],
          [side * (w1 - 0.7), y1, z1 - 0.1],
          [side * (w0 - 0.7), y0, z0 - 0.1],
        ],
        front,
        p.plaster,
      );
    }
    face(out, 'rock', [foot, [side * summit[1], summit[0], summit[2]], back], [side, 0, 0], p.rock);
  }
  for (let i = 1; i < rear.length; i++) {
    const a = rear[i - 1],
      b = rear[i],
      u = (i - 1) / (rear.length - 1),
      v = i / (rear.length - 1);
    face(
      out,
      'rock',
      [
        [summit[1] * (2 * u - 1), summit[0], summit[2]],
        [summit[1] * (2 * v - 1), summit[0], summit[2]],
        b,
        a,
      ],
      up,
      p.rockLight,
    );
    face(out, 'rock', [[a[0], BURIED, a[2]], [b[0], BURIED, b[2]], b, a], [0, 0, -1], p.rock);
  }
  for (const level of levels) {
    const y0 = level.floor,
      y1 = level.y - 0.22,
      back = level.z - level.depth + 0.15,
      inside = level.width / 2 - 0.7;
    for (const side of [-1, 1]) {
      const w0 = shoulderAt(y0)[1],
        w1 = shoulderAt(y1)[1];
      face(
        out,
        'plaster',
        [
          [side * inside, y0, back],
          [side * w0, y0, back],
          [side * w1, y1, back],
          [side * inside, y1, back],
        ],
        front,
        p.plaster,
      );
    }
  }
  // The visible sill and gallery apron lie inside the exact mapped building shell.
  box(out, 'rock', [-10.6, BURIED, -4.4], [10.6, 0.45, -0.07], p.paving);
  // Flanking plaster returns close the shallow cut into the stock slope.
  for (const side of [-1, 1]) {
    const a = side * 10.3,
      b = side * 10.6,
      frontZ = -0.07,
      backZ = -5.33;
    face(
      out,
      'plaster',
      [
        [a, 0.45, frontZ],
        [a, 3.4, backZ],
        [a, 0.45, backZ],
      ],
      [-side, 0, 0],
      p.plaster,
    );
    face(
      out,
      'rock',
      [
        [b, 0.45, frontZ],
        [b, 0.45, backZ],
        [b, 3.4, backZ],
      ],
      [side, 0, 0],
      p.rock,
    );
    face(
      out,
      'plaster',
      [
        [a, 0.45, frontZ],
        [b, 0.45, frontZ],
        [b, 3.4, backZ],
        [a, 3.4, backZ],
      ],
      up,
      p.plaster,
    );
  }
}
/** A six-sided tent roof with one corner to the front, upswept corners and a stacked bronze finial. */
function crownRoof(out, lod) {
  const across = [1, 2, 4, 6][lod],
    rows = [2, 3, 4, 6][lod];
  const corner = (k) => {
    const c = [1, 0.5, -0.5, -1, -0.5, 0.5][k % 6],
      d = [0, 0.8660254, 0.8660254, 0, -0.8660254, -0.8660254][k % 6];
    return [crown.radius * d, crown.radius * c];
  };
  const at = (k, u, t) => {
    const a = corner(k),
      b = corner(k + 1),
      e = 2 * u - 1,
      lift = 1.05 * e * e * e * e * (1 - t) * (1 - t),
      pinch = 1 - 0.1 * (1 - e * e) * (1 - t),
      r = (1 - t) * pinch;
    return [
      (a[0] + (b[0] - a[0]) * u) * r,
      crown.eave + (crown.apex - crown.eave) * (0.35 * t + 0.65 * t * t) + lift,
      crown.z + (a[1] + (b[1] - a[1]) * u) * r,
    ];
  };
  const lower = (q) => [q[0], q[1] - 0.16, q[2]];
  for (let k = 0; k < 6; k++) {
    const mid = at(k, 0.5, 0),
      out3 = [mid[0], 3, mid[2] - crown.z];
    for (let i = 0; i < across; i++) {
      const u = i / across,
        v = (i + 1) / across;
      for (let j = 0; j < rows; j++) {
        const s = j / rows,
          t = (j + 1) / rows;
        const ring = [at(k, u, s), at(k, v, s), at(k, v, t)];
        face(out, 'roof', ring, out3, p.roof);
        if (j < rows - 1) face(out, 'roof', [at(k, u, s), at(k, v, t), at(k, u, t)], out3, p.roof);
      }
      const a = at(k, u, 0),
        b = at(k, v, 0),
        center = [0, crown.eave - 0.1, crown.z];
      face(out, 'timber', [a, b, lower(b), lower(a)], [out3[0], 0, out3[2]], p.red);
      if (lod >= 1) face(out, 'timber', [lower(a), lower(b), center], [0, -1, 0], p.redDark);
    }
    if (lod >= 1)
      for (let j = 0; j < rows; j++)
        beam(out, 'roof', at(k, 0, j / rows), at(k, 0, (j + 1) / rows), 0.2, 0.2, p.roofDark);
  }
  // The red drum that carries it stands on the seventh roof.
  tube(out, 'timber', [0, 35.2, crown.z], [0, crown.eave + 0.1, crown.z], 2.5, p.redDark, 6);
  const { apex, finial, z } = crown;
  if (lod === 0) beam(out, 'metal', [0, apex - 0.1, z], [0, finial, z], 0.22, 0.22, p.bronze);
  else {
    for (let i = 0; i < 5; i++)
      sphere(
        out,
        'metal',
        [0, apex + 0.12 + i * 0.36, z],
        [0.27 - i * 0.035, 0.18, 0.27 - i * 0.035],
        p.bronze,
        lod === 1 ? 6 : 10,
        4,
      );
    beam(out, 'metal', [0, apex - 0.1, z], [0, finial, z], 0.08, 0.08, p.bronze);
  }
}
function build(out, lod) {
  attachment(out, lod);
  for (let i = 1; i < levels.length; i++) {
    const low = levels[i - 1],
      high = levels[i],
      y0 = low.y - 0.22,
      y1 = high.floor,
      z0 = low.z - low.depth + 0.15,
      z1 = high.z - high.depth + 0.15,
      w0 = shoulderAt(y0)[1] - 0.5,
      w1 = shoulderAt(y1)[1] - 0.5;
    face(
      out,
      'plaster',
      [
        [-w0, y0, z0],
        [w0, y0, z0],
        [w1, y1, z1],
        [-w1, y1, z1],
      ],
      front,
      p.plaster,
    );
  }
  for (let i = 0; i < levels.length; i++) {
    gallery(out, levels[i], i, lod);
    roof(out, levels[i], lod);
  }
  // Plaster runs on behind the seventh roof up to its head.
  const [headY, headW, headZ] = shoulderSteps.at(-2);
  face(
    out,
    'plaster',
    [
      [-headW, headY, headZ],
      [headW, headY, headZ],
      [summit[1], summit[0], summit[2]],
      [-summit[1], summit[0], summit[2]],
    ],
    front,
    p.plaster,
  );
  // The seventh roof closes against the head of the plaster behind it.
  const last = levels.at(-1),
    steps = lod === 0 ? 1 : 6;
  for (let i = 0; i < steps; i++) {
    const u = -1 + (2 * i) / steps,
      v = -1 + (2 * (i + 1)) / steps;
    face(
      out,
      'plaster',
      [
        roofPoint(last, u, 1),
        roofPoint(last, v, 1),
        [v * summit[1], summit[0], summit[2]],
        [u * summit[1], summit[0], summit[2]],
      ],
      up,
      p.plaster,
    );
  }
  crownRoof(out, lod);
  if (lod >= 1) {
    // A shallow entrance sill follows the pictured paving; detached incense vessels stay separate.
    box(out, 'rock', [-2.1, -0.08, -4.8], [2.1, 0.3, -2.8], p.paving);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['rock'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['rock'], maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['rock'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['rock'] });
export const buildMaster = buildCloseup;
