import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93 },
  wall: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.88 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.69, metallic: 0.31 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.65, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.23 },
};
const dark = rgb('566f80'),
  pale = rgb('90a9ae'),
  gray = rgb('abaeb0');
const aluminum = rgb('b9c0c0'),
  standing = rgb('8a9996'),
  white = rgb('c3c8c6');
const foundation = rgb('a5a8a6'),
  brickRed = rgb('9b7c73');
// Named retained W55052954 outline, looking down in the model X/Z frame.
const outline = [
  [-41.30066, 21.86239],
  [-27.51154, -34.50366],
  [38.53108, -16.60199],
  [36.11194, -5.95776],
  [40.70831, -6.19968],
  [39.98257, 0.57393],
  [38.53108, 5.41221],
  [37.56342, 10.2505],
  [33.20896, 23.79771],
  [24.25813, 31.05514],
  [11.9205, 35.16768],
];

function face(out, slot, points, wanted, tint) {
  const normal = normalFor(...points.slice(0, 3));
  if (normal.reduce((a, n, i) => a + n * wanted[i], 0) < 0) points.reverse();
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function eave([x, z]) {
  return 15.1 + 1.8 * Math.cos((x - 5) * 0.052) + 1.0 * Math.sin(z * 0.043);
}

function facade(out, tier) {
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    const normal = [dz / length, 0, -dx / length];
    const at = (t, y, inset = 0) => [
      a[0] + t * dx + normal[0] * inset,
      y,
      a[1] + t * dz + normal[2] * inset,
    ];
    const band = (slot, y0, y1, tint) =>
      face(out, slot, [at(0, y0), at(1, y0), at(1, y1), at(0, y1)], normal, tint);
    band('base', -5.6, 0.26, foundation);
    const front = i >= 3 || i === 0;
    const sill = front ? 2.62 : 3.9;
    const middle = front ? 7.02 : 6.48;
    band(front ? 'glass' : 'wall', 0.26, sill, front ? dark : brickRed);
    band('trim', sill, sill + 0.23, white);
    band(front ? 'glass' : 'wall', sill + 0.23, middle, front ? pale : gray);
    band('trim', middle, middle + 0.26, aluminum);
    band(front ? 'glass' : 'wall', middle + 0.26, 11.22, front ? dark : gray);
    face(
      out,
      'roof',
      [at(0, 11.22), at(1, 11.22), at(1, eave(b)), at(0, eave(a))],
      normal,
      aluminum,
    );
    if (tier >= 1) {
      const sections = Math.ceil(length / (tier === 1 ? 7 : tier === 2 ? 3.8 : 2.95));
      for (let j = 1; j < sections; j++) {
        const t = j / sections;
        beam(out, 'trim', at(t, 0.21, 0.045), at(t, 11.21, 0.045), 0.1, 0.12, white);
      }
    }
  }
}

function bodyRoof(out) {
  const triangles = earcut(outline.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((index) => {
      const p = outline[index];
      return [p[0], eave(p), p[1]];
    });
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      normalFor(...points),
      points.map(([x, , z]) => [x, z]),
      standing,
    );
  }
}
function tower(out, tier) {
  loft(
    out,
    'wall',
    [
      [
        [-22, 13, -24],
        [9, 13, -24],
        [9, 13, 7],
        [-22, 13, 7],
      ],
      [
        [-22, 23, -24],
        [9, 23, -24],
        [9, 23, 7],
        [-22, 23, 7],
      ],
      [
        [-21, 31, -24],
        [8.4, 28.5, -24],
        [7.4, 26.4, 6],
        [-20.2, 28.5, 6],
      ],
    ].map((ring) => ring.toReversed()),
    gray,
  );
  loft(
    out,
    'roof',
    [
      [
        [-16, 28.9, -22],
        [3, 28.4, -22],
        [3, 27, -12],
        [-16, 27, -12],
      ],
      [
        [-15.1, 34.1, -21.2],
        [2.05, 32.5, -21.2],
        [2.05, 30.9, -13],
        [-15.1, 32.3, -13],
      ],
    ].map((ring) => ring.toReversed()),
    aluminum,
  );
  if (tier >= 1) {
    for (let i = 0; i < 7; i++) {
      const x = -19.2 + i * 3.85;
      box(out, 'trim', [x, 17.2, -24.06], [x + 0.113, 26.7, -23.7], white);
    }
  }
}
const thresholdSamples = [
  [25.5, 0.001],
  [28, -0.1189],
  [30.5, -0.2574],
  [33, -0.3273],
  [35.5, -0.3032],
];
function entrance(out, tier) {
  const a = outline.at(-1),
    b = outline[0];
  const delta = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...delta);
  const t = delta.map((v) => v / length);
  const n = [t[1], 0, -t[0]];
  const at = (u, y, d) => [a[0] + u * t[0] + d * n[0], y, a[1] + u * t[1] + d * n[2]];
  if (tier >= 1) {
    // The landing is one stair run deep. Carry the metal hood over the full run.
    for (const y of [3.46, 3.67]) {
      face(
        out,
        'roof',
        [at(24, y, 0), at(36.8, y, 0), at(36.8, y, 3.1), at(24, y, 3.1)],
        [0, y > 3.5 ? 1 : -1, 0],
        white,
      );
    }
    face(
      out,
      'trim',
      [at(24, 3.46, 3.1), at(36.8, 3.46, 3.1), at(36.8, 3.67, 3.1), at(24, 3.67, 3.1)],
      n,
      aluminum,
    );
    for (const u of [24, 36.8]) {
      face(
        out,
        'trim',
        [at(u, 3.46, 0), at(u, 3.46, 3.1), at(u, 3.67, 3.1), at(u, 3.67, 0)],
        t.map((v) => (u > 30 ? v : -v)),
        aluminum,
      );
      beam(out, 'trim', at(u, 3.55, 2.9), at(u, 5.2, 0), 0.13, 0.13, white);
    }
  }
  for (let i = 1; i < thresholdSamples.length; i++) {
    const [x0, y0] = thresholdSamples[i - 1],
      [x1, y1] = thresholdSamples[i];
    for (const [d0, d1, offset] of [
      [1.9, 2.8, 0],
      [1.0, 1.9, 0.165],
      [0.018, 1.0, 0.33],
    ]) {
      const front = [at(x0, y0 + offset, d1), at(x1, y1 + offset, d1)];
      const rear = [at(x0, y0 + offset, d0), at(x1, y1 + offset, d0)];
      face(out, 'base', [front[0], front[1], rear[1], rear[0]], [0, 1, 0], white);
      face(
        out,
        'base',
        [at(x0, y0 + offset - 0.165, d1), at(x1, y1 + offset - 0.165, d1), front[1], front[0]],
        n,
        foundation,
      );
    }
    const yTop = 3.4;
    face(
      out,
      'glass',
      [
        at(x0 + 0.055, y0 + 0.33, 0.056),
        at(x1 - 0.055, y1 + 0.33, 0.056),
        at(x1 - 0.055, yTop, 0.056),
        at(x0 + 0.055, yTop, 0.056),
      ],
      n,
      pale,
    );
    if (tier >= 1)
      beam(out, 'trim', at(x0, y0 + 0.33, 0.12), at(x0, yTop, 0.12), 0.14, 0.14, white);
  }
}
function build(out, tier) {
  facade(out, tier);
  bodyRoof(out);
  entrance(out, tier);
  tower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
