import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.86 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  paint: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Clock faces and slate recesses',
    roughness: 0.7,
  },
};
const sand = rgb('a79a81'),
  ochre = rgb('c5ac74'),
  pale = rgb('d3ccb1'),
  white = rgb('ded6be'),
  green = rgb('5d7666'),
  blue = rgb('63918d'),
  black = rgb('524f48');
function ring(out, slot, steps, color, n = 8) {
  loft(
    out,
    slot,
    steps.map(([y, r]) => radialRing(y, r, r, n)),
    color,
  );
}
function flatpoint(angle, u, y, r) {
  return [Math.cos(angle) * r - Math.sin(angle) * u, y, Math.sin(angle) * r + Math.cos(angle) * u];
}
function panel(out, part, points, c) {
  const exterior = [...points].reverse();
  quad(out, part, exterior, normalFor(...exterior), c);
}
function faceDetails(out, detail) {
  const face = 3.43 * Math.cos(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4;
    const P = (u, y, r = face + 0.03) => flatpoint(a, u, y, r);
    for (const y of [6, 10.41, 14.72]) {
      const w = y < 7 ? 0.54 : 0.46;
      panel(out, 'paint', [P(-w, y), P(w, y), P(w, y + 1.96), P(-w, y + 1.96)], black);
      if (detail) {
        const shape = Array.from({ length: 7 }, (_, j) => {
          const t = (j * Math.PI) / 6;
          return P(w * Math.cos(t), y + 1.74 + w * Math.sin(t), face + 0.13);
        });
        beamPath(out, 'trim', shape, 0.2, 0.16, pale);
        for (const x of [-w, w])
          beam(out, 'trim', P(x, y, face + 0.13), P(x, y + 1.76, face + 0.13), 0.17, 0.16, pale);
      }
    }
    if (i % 2 === 0) {
      const clockY = 17.12;
      const n = detail ? 16 : 8;
      const outline = Array.from({ length: n }, (_, j) => {
        const t = (j * Math.PI * 2) / n;
        return P(0.91 * Math.cos(t), clockY + 0.91 * Math.sin(t), face + 0.15);
      });
      beamPath(out, 'paint', outline, detail ? 0.073 : 0.11, detail ? 0.078 : 0.1, white, true);
      out.addTriangle(
        'paint',
        'palette:#ffffff',
        [outline[1], outline[0], P(0, clockY, face + 0.15)],
        normalFor(outline[1], outline[0], P(0, clockY, face + 0.15)),
        [
          [0, 0],
          [1, 0],
          [0.5, 1],
        ],
        white,
      );
      for (let j = 1; j < n; j++) {
        const next = (j + 1) % n;
        const p = P(0, clockY, face + 0.15);
        out.addTriangle(
          'paint',
          'palette:#ffffff',
          [outline[next], outline[j], p],
          normalFor(outline[next], outline[j], p),
          [
            [0, 0],
            [1, 0],
            [0.5, 1],
          ],
          white,
        );
      }
      beam(
        out,
        'paint',
        P(0, clockY, face + 0.21),
        P(0.37, clockY + 0.42, face + 0.21),
        0.076,
        0.074,
        black,
      );
      beam(
        out,
        'paint',
        P(0, clockY, face + 0.21),
        P(-0.39, clockY + 0.25, face + 0.21),
        0.081,
        0.077,
        black,
      );
    }
    if (detail > 1)
      for (const u of [-0.97, -0.65, -0.33, 0, 0.33, 0.65, 0.97])
        beam(out, 'tile', P(u, 13.06, face + 0.15), P(u, 13.34, face + 0.15), 0.16, 0.13, blue);
  }
}
function build(out, detail) {
  ring(
    out,
    'base',
    [
      [-0.24, 4.87],
      [0.28, 4.87],
      [0.56, 4.43],
      [0.85, 4.43],
      [1.04, 3.66],
    ],
    sand,
  );
  ring(
    out,
    'wall',
    [
      [0.94, 3.45],
      [18.2, 3.43],
    ],
    ochre,
  );
  for (const y of [1.43, 4.92, 9.51, 13.02, 18.03])
    ring(
      out,
      'trim',
      [
        [y - 0.075, 3.48],
        [y, 3.72],
        [y + 0.38, 3.72],
        [y + 0.48, 3.46],
      ],
      pale,
    );
  ring(
    out,
    'wall',
    [
      [18.2, 3.31],
      [19.45, 3.03],
    ],
    ochre,
  );
  ring(
    out,
    'tile',
    [
      [19.22, 3.11],
      [19.61, 3.03],
      [20.55, 2.77],
      [21.37, 2.11],
      [22.28, 1.23],
      [22.65, 0.46],
    ],
    green,
    detail ? 16 : 8,
  );
  ring(
    out,
    'trim',
    [
      [22.6, 0.34],
      [22.82, 0.32],
      [23, 0.13],
    ],
    white,
  );
  faceDetails(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
