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
  red: 'af7160',
  redLight: 'bc886f',
  redDark: '885345',
  roof: 'b4b7a4',
  roofDark: '7c8176',
  plaster: 'eddbb8',
  rock: 'c9b58e',
  rockLight: 'd6c49e',
  dark: '292920',
  bronze: '9c9878',
  paving: 'bfb8a2',
});
const levels = [
  { y: 5.9, width: 21.5, z: 0, depth: 4.5, floor: 0.45 },
  { y: 13.0, width: 18.9, z: -2.0, depth: 3.7, floor: 7.1 },
  { y: 19.3, width: 17.6, z: -2.8, depth: 3.5, floor: 14.2 },
  { y: 24.2, width: 16.2, z: -3.6, depth: 3.2, floor: 20.4, balcony: true },
  { y: 27.9, width: 15.1, z: -4.25, depth: 3.1, floor: 25.2 },
  { y: 30.8, width: 14.0, z: -4.9, depth: 2.9, floor: 28.8, balcony: true },
  { y: 33.1, width: 13.4, z: -5.4, depth: 2.8, floor: 31.6, balcony: true },
];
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
  return [x, level.y + 1.35 * t * t + corner * (1 - t * 0.42), level.z - level.depth * t];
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
function gallery(out, level, index, lod) {
  const half = level.width / 2 - 1.1,
    z = level.z - 1.05,
    back = level.z - level.depth + 0.15,
    top = level.y - 0.22,
    bottom = level.floor;
  const count = lod === 0 ? 4 : 6,
    xs = Array.from({ length: count }, (_, i) => -half + (i * 2 * half) / (count - 1));
  // Plastered cave face behind the open galleries; its central openings remain distinct.
  const opening =
    index === 0
      ? [0, 0.45, 2.4, 3.5]
      : index === 1
        ? [0, 8.8, 2.4, 2.5]
        : index === 2
          ? [0, 16, 1.1, 2.3]
          : index === 3
            ? [0, 20.6, 1.5, 2.8]
            : null;
  if (opening) {
    const [x, y, w, h] = opening;
    panel(out, 'plaster', -half - 0.4, x - w / 2, bottom, top, back, p.plaster);
    panel(out, 'plaster', x + w / 2, half + 0.4, bottom, top, back, p.plaster);
    panel(out, 'plaster', x - w / 2, x + w / 2, bottom, y, back, p.plaster);
    panel(out, 'plaster', x - w / 2, x + w / 2, y + h, top, back, p.plaster);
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
  } else panel(out, 'plaster', -half - 0.4, half + 0.4, bottom, top, back, p.plaster);
  for (const x of xs) column(out, x, bottom, top, z, index === 0 ? 0.19 : 0.14, lod);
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
      if (lod >= 2) {
        box(
          out,
          'timber',
          [x - 0.36, top + 0.03, z - 0.44],
          [x + 0.36, top + 0.17, z + 0.44],
          p.redLight,
        );
        box(
          out,
          'timber',
          [x - 0.52, top + 0.19, z - 0.24],
          [x + 0.52, top + 0.32, z + 0.24],
          p.redDark,
        );
        beam(out, 'timber', [x, top - 0.1, z], [x, top + 0.35, z + 0.68], 0.14, 0.13, p.red);
      }
    }
    if (index === 0) {
      for (let i = 0; i < 5; i++) {
        const x = -half + i * half * 0.4;
        panel(out, 'timber', x + 0.12, x + half * 0.4 - 0.12, 3.6, 4.5, back + 0.03, p.redDark);
        if (lod >= 2)
          for (let j = 1; j < 5; j++)
            box(
              out,
              'timber',
              [x + j * half * 0.08, 3.62, back + 0.02],
              [x + j * half * 0.08 + 0.045, 4.45, back + 0.07],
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
    for (const y of [8.8, 9.5, 10.9])
      beam(out, 'timber', [-1.2, y, back + 0.1], [1.2, y, back + 0.1], 0.065, 0.065, p.redDark);
    for (let x = -1.05; x <= 1.1; x += 0.26)
      beam(out, 'timber', [x, 9.1, back + 0.1], [x, 10.9, back + 0.1], 0.045, 0.045, p.red);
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
const shoulderSteps = [
  [-0.6, 10.6, -4.35],
  [5.68, 10.3, -4.35],
  [7.1, 10.1, -5.55],
  [12.78, 9.7, -5.55],
  [14.2, 9.5, -6.15],
  [19.08, 9.1, -6.15],
  [20.4, 8.9, -6.65],
  [23.98, 8.5, -6.65],
  [25.2, 8.2, -7.2],
  [27.68, 8.0, -7.2],
  [28.8, 7.7, -7.65],
  [30.58, 7.45, -7.65],
  [31.6, 7.2, -8.05],
  [32.88, 7.0, -8.05],
  [34.1, 6.9, -8.9],
];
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
      foot = [back[0], -0.6, back[2]];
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
    face(out, 'rock', [foot, [side * 6.9, 34.1, -8.9], back], [side, 0, 0], p.rock);
  }
  for (let i = 1; i < rear.length; i++) {
    const a = rear[i - 1],
      b = rear[i],
      u = (i - 1) / (rear.length - 1),
      v = i / (rear.length - 1);
    face(
      out,
      'rock',
      [[-6.9 + 13.8 * u, 34.1, -8.9], [-6.9 + 13.8 * v, 34.1, -8.9], b, a],
      up,
      p.rockLight,
    );
    face(out, 'rock', [[a[0], -0.6, a[2]], [b[0], -0.6, b[2]], b, a], [0, 0, -1], p.rock);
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
  box(out, 'rock', [-10.6, -0.6, -5.32], [10.6, 0.45, -0.07], p.paving);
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
        [a, -0.6, backZ],
        [a, -0.6, frontZ],
      ],
      [-side, 0, 0],
      p.plaster,
    );
    face(
      out,
      'rock',
      [
        [b, -0.6, frontZ],
        [b, -0.6, backZ],
        [b, 3.4, backZ],
        [b, 0.45, frontZ],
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
  // Fine bronze finial above the visible seventh roof band; the site name is retained verbatim.
  const top = levels.at(-1),
    z = top.z - top.depth * 0.8;
  if (lod === 0)
    face(
      out,
      'metal',
      [
        [-0.08, 34.1, z],
        [0.08, 34.1, z],
        [0, 35.2, z],
      ],
      front,
      p.bronze,
    );
  else {
    for (let i = 0; i < 5; i++)
      sphere(
        out,
        'metal',
        [0, 34.2 + i * 0.19, z],
        [0.17 - i * 0.025, 0.13, 0.17 - i * 0.025],
        p.bronze,
        lod === 1 ? 6 : 10,
        4,
      );
    beam(out, 'metal', [0, 34.1, z], [0, 35.3, z], 0.055, 0.055, p.bronze);
  }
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
