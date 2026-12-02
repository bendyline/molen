/** Freestanding triple rectangular portal at the north end of Black Star Square. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.16 },
};
const pale = rgb('d7c6a6'),
  tint = rgb('cdbb9d'),
  plinth = rgb('b8a88b');
const black = rgb('2b2b27'),
  stroke = rgb('665c4b');
function profile(x, y, z, halfX, halfZ) {
  return [
    [x - halfX, y, z - halfZ],
    [x - halfX, y, z + halfZ],
    [x + halfX, y, z + halfZ],
    [x + halfX, y, z - halfZ],
  ];
}
function star(out, faceDepth) {
  const ring = [];
  const y = 10.48;
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * i) / 5,
      r = i % 2 ? 0.695 : 1.52;
    ring.push([r * Math.sin(angle), y + r * Math.cos(angle)]);
  }
  for (let i = 0; i < 10; i++) {
    const next = (i + 1) % 10;
    const point = (n, z) => [...ring[n], z];
    out.addTriangle(
      'metal',
      'palette:#ffffff',
      [[0, y, faceDepth], point(next, faceDepth), point(i, faceDepth)],
      [0, 0, 1],
      [
        [0, 0],
        [0, 1],
        [1, 0],
      ],
      black,
    );
    out.addTriangle(
      'metal',
      'palette:#ffffff',
      [[0, y, -faceDepth], point(i, -faceDepth), point(next, -faceDepth)],
      [0, 0, -1],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      black,
    );
    const points = [
      point(i, -faceDepth),
      point(i, faceDepth),
      point(next, faceDepth),
      point(next, -faceDepth),
    ];
    quad(out, 'metal', points, normalFor(...points), black);
  }
}
const alphabet = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.43, 0.78, 0.43],
  ],
  C: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  D: [
    [0, 0, 0, 1],
    [0, 1, 0.65, 1],
    [0.65, 1, 1, 0.72],
    [1, 0.72, 1, 0.28],
    [1, 0.28, 0.65, 0],
    [0.65, 0, 0, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.74, 0.5],
    [0, 0, 1, 0],
  ],
  F: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.53, 0.7, 0.53],
  ],
  I: [[0.5, 0, 0.5, 1]],
  J: [
    [1, 1, 1, 0],
    [1, 0, 0, 0],
    [0, 0, 0, 0.28],
  ],
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.45],
    [0.5, 0.45, 1, 1],
    [1, 1, 1, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  O: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.52],
    [1, 0.52, 0, 0.52],
    [0, 0.52, 1, 0],
  ],
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.51],
    [0, 0.51, 1, 0.51],
    [1, 0.51, 1, 0],
    [1, 0, 0, 0],
  ],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  U: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
  ],
  1: [
    [0.26, 0.8, 0.53, 1],
    [0.53, 1, 0.53, 0],
    [0.12, 0, 0.94, 0],
  ],
  5: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.52],
    [0, 0.52, 1, 0.52],
    [1, 0.52, 1, 0],
    [1, 0, 0, 0],
  ],
  7: [
    [0, 1, 1, 1],
    [1, 1, 0.27, 0],
  ],
  9: [
    [1, 0, 1, 1],
    [1, 1, 0, 1],
    [0, 1, 0, 0.52],
    [0, 0.52, 1, 0.52],
  ],
};
function inscription(out, text, y, w, h, z, sign) {
  const start = -0.5 * w * 1.29 * text.length + 0.14 * w;
  for (const [i, char] of [...text].entries()) {
    const x = start + i * 1.29 * w;
    for (const [a, b, c, d] of alphabet[char] ?? []) {
      beam(
        out,
        'metal',
        [sign * (x + a * w), y + b * h, z],
        [sign * (x + c * w), y + d * h, z],
        0.038,
        0.018,
        stroke,
      );
    }
  }
}
// The inner pier pads define the open ceremonial driveway through the main portal.
const approachSideBounds = [
  [-12.15, -3.36],
  [3.36, 12.15],
];
// The southern base follows four corner samples of the retained viewer elevation.
// Carry the outer fascia below the sampled surface while keeping the cap and driveway fixed.
const southFooting = [
  [3.36, -0.52, -4.32],
  [3.36, -0.78, 4.32],
  [12.15, -2.15, 4.32],
  [12.15, -1.9, -4.32],
];
function gate(out, detail) {
  box(out, 'trim', [-12.15, -0.29, -4.32], [-3.36, 0.22, 4.32], plinth);
  loft(out, 'trim', [southFooting, southFooting.map(([x, , z]) => [x, 0.22, z])], plinth);
  for (const [x, w] of [
    [-10.13, 1.15],
    [-4.83, 1.18],
    [4.83, 1.18],
    [10.13, 1.15],
  ]) {
    loft(
      out,
      'concrete',
      [
        profile(x, 0.16, 0, w + 0.29, 2.87),
        profile(x, 1.0, 0, w + 0.2, 2.74),
        profile(x, 6.61, 0, w, 2.54),
        profile(x, 7.18, 0, w + 0.03, 2.57),
      ],
      pale,
    );
    if (detail) {
      for (const sign of [-1, 1])
        box(
          out,
          'trim',
          [x - 0.74, 0.85, sign * 2.73 - 0.08],
          [x + 0.74, 6.05, sign * 2.73 + 0.08],
          tint,
        );
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 7.37;
    box(out, 'concrete', [x - 2.91, 5.3, -2.58], [x + 2.91, 7.24, 2.58], pale);
    if (detail) {
      const steps = [0, 2, 4, 5][detail];
      for (let i = 0; i < steps; i++) {
        const extent = 4.14 - 0.23 * i;
        for (const [minX, maxX] of approachSideBounds) {
          box(
            out,
            'trim',
            [Math.max(minX, -11.44), 0.19 + 0.11 * i, sign * extent - 0.31],
            [Math.min(maxX, 11.44), 0.3 + 0.11 * i, sign * extent + 0.3],
            plinth,
          );
        }
      }
    }
  }
  box(out, 'concrete', [-11.36, 6.56, -2.72], [11.36, 8.88, 2.72], pale);
  box(out, 'trim', [-11.61, 8.63, -2.87], [11.61, 8.94, 2.87], tint);
  loft(out, 'concrete', [profile(0, 8.94, 0, 10.93, 2.7), profile(0, 9.23, 0, 9.13, 2.24)], pale);
  box(out, 'trim', [-1.19, 9.09, -0.55], [1.19, 9.37, 0.55], tint);
  star(out, detail ? 0.092 : 0.072);
  if (detail >= 2) {
    for (const sign of [-1, 1]) {
      inscription(out, 'AD 1957', 8.06, 0.32, 0.44, sign * 2.735, sign);
      inscription(out, 'FREEDOM AND JUSTICE', 7.34, 0.29, 0.34, sign * 2.735, sign);
    }
  }
}
export const buildSkyline = (out) => gate(out, 0);
export const buildDistrict = (out) => gate(out, 1);
export const buildStreet = (out) => gate(out, 2);
export const buildCloseup = (out) => gate(out, 3);
