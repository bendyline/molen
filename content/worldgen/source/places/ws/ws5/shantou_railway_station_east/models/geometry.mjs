/** Completed 2024 East Hall shell, curtain walls and public entries from daylight and mapped controls. */
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.28 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-grey station glazing',
    roughness: 0.39,
    metallic: 0.16,
  },
};

const concrete = rgb('bec2c0');
const soffit = rgb('a5aaa8');
const white = rgb('e7e8e3');
const roof = rgb('dbdcd6');
const silver = rgb('bec6c2');
const graphite = rgb('52676b');
const red = rgb('a62e2b');
const paleLanding = rgb('c6c6bd');
const panes = ['516368', '64797c', '5d7478', '697f80'].map(rgb);
const deckY = 9.5;
// Plan controls from OSM way 1316907807 in the model frame (+X north, +Z east).
// The main concourse block lies between the two corners of the mapped track-side recess.
const deckSouth = -125.3;
const deckNorth = 117.3;
const hallCenter = (deckSouth + deckNorth) / 2;
// Generic rule: the roof plan is the mapped outline's east-facade extent and its two long lines.
const roofSouth = -157.7;
const roofNorth = 169.7;
const roofWest = -128.6;
const roofEast = 129.2;
const roofHalf = (roofNorth - roofSouth) / 2;
// End walls stand 6 m inside the deck ends.
const endSouth = deckSouth + 6;
const endNorth = deckNorth - 6;
// Generic rule: two rows of five 20 x 30 m roof lights, at the roof-width thirds and every sixth of the roof length.
const lightPositions = [-2, -1, 0, 1, 2].flatMap((k) =>
  [1, 2].map((row) => [
    hallCenter + (k * roofHalf) / 3,
    roofWest + (row * (roofEast - roofWest)) / 3,
    10,
    15,
  ]),
);

function face(out, slot, points, tint) {
  const [a, b, c] = points;
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}

function panel(out, slot, [a, b, c, d], tint) {
  face(out, slot, [a, b, c], tint);
  face(out, slot, [a, c, d], tint);
}

function roofY(x, z) {
  const bow = Math.max(0, 1 - ((x - hallCenter) / roofHalf) ** 2);
  return 28.85 + bow * (1.5 + 1.9 * Math.max(0, 1 - Math.abs(z - 52) / 68));
}

function cover(out, detail) {
  // A plain rectangle on the mapped outline; the eave band is 15 m deep at its ends.
  const bands = [roofWest, -64, -13, 42, 64, roofEast - 15, roofEast];
  const lengthwise = [8, 14, 22, 32][detail];
  const coordinates = (i, j) => {
    const x = roofSouth + ((roofNorth - roofSouth) * i) / lengthwise;
    const z =
      bands[j] -
      (j === bands.length - 2 ? 23 * Math.max(0, 1 - ((x - hallCenter) / roofHalf) ** 2) : 0);
    return [x, roofY(x, z), z];
  };
  const lower = ([x, y, z]) => [x, y - 1.6, z];
  for (let i = 0; i < lengthwise; i++) {
    for (let j = 0; j < bands.length - 1; j++) {
      const a = coordinates(i, j),
        b = coordinates(i + 1, j);
      const c = coordinates(i + 1, j + 1),
        d = coordinates(i, j + 1);
      panel(out, 'roof', [a, d, c, b], j === bands.length - 2 ? silver : roof);
      if (j === 0 || j === bands.length - 2) {
        const [p, q] = j === 0 ? [b, a] : [d, c];
        panel(out, 'frame', [q, p, lower(p), lower(q)], white);
      }
      if (i === 0 || i === lengthwise - 1) {
        const [p, q] = i === 0 ? [a, d] : [c, b];
        panel(out, 'frame', [q, p, lower(p), lower(q)], white);
        if (detail && j < 4) panel(out, 'frame', [lower(a), lower(b), lower(c), lower(d)], soffit);
      }
    }
    // The street reads a thin white edge and a recessed pale-metal soffit.
    panel(
      out,
      'frame',
      [
        lower(coordinates(i, 4)),
        lower(coordinates(i + 1, 4)),
        lower(coordinates(i + 1, 6)),
        lower(coordinates(i, 6)),
      ],
      soffit,
    );
  }
  for (const [x, z, rx, rz] of lightPositions) {
    const corners = [
      [0, -1],
      [-0.8, -0.27],
      [-1, 0],
      [-0.8, 0.27],
      [0, 1],
      [0.8, 0.27],
      [1, 0],
      [0.8, -0.27],
    ];
    const light = (a, b, margin) => {
      const xx = x + a * (rx + margin),
        zz = z + b * (rz + margin);
      return [xx, roofY(xx, zz) + 0.24 + (margin === 0 ? 0.07 : 0), zz];
    };
    for (const margin of detail ? [0.62, 0] : [0]) {
      const ctr = light(0, 0, margin);
      const ring = corners.map(([a, b]) => light(a, b, margin));
      for (let k = 0; k < ring.length; k++)
        face(
          out,
          margin ? 'frame' : 'glass',
          [ctr, ring[k], ring[(k + 1) % ring.length]],
          margin ? white : graphite,
        );
    }
  }
}

function glazing(out, detail, x0, x1, y0, y1, z, panesCount, direction) {
  const n = [Math.max(2, panesCount / 4), panesCount / 2, panesCount, panesCount][detail];
  const faceZ = z + direction * 0.22;
  const count = Math.ceil(n);
  for (let i = 0; i < count; i++) {
    const a = x0 + ((x1 - x0) * i) / count;
    const b = x0 + ((x1 - x0) * (i + 1)) / count;
    const points = [
      [a, y0, z],
      [b, y0, z],
      [b, y1, z],
      [a, y1, z],
    ];
    panel(out, 'glass', direction > 0 ? points : [...points].reverse(), panes[i % panes.length]);
    if (detail && i > 0) beam(out, 'frame', [a, y0, faceZ], [a, y1, faceZ], 0.2, 0.23, silver);
  }
  for (const y of detail > 1 ? [y0, y0 + (y1 - y0) / 3, y0 + ((y1 - y0) * 2) / 3, y1] : [y0, y1])
    beam(out, 'frame', [x0, y, faceZ], [x1, y, faceZ], 0.21, 0.34, silver);
}

function tideColumns(out, detail) {
  // The published 22 supports: eleven per long side, evenly spaced between the end walls.
  const positions = Array.from({ length: 11 }, (_, i) => endSouth + ((endNorth - endSouth) * i) / 10);
  const indices = detail ? positions.keys() : [0, 2, 4, 6, 8, 10];
  for (const index of indices) {
    const x = positions[index];
    for (const direction of [-1, 1]) {
      const z = direction > 0 ? 96.5 : -92;
      const end = z + direction * (direction > 0 ? 13.5 : 14);
      const base = [x, deckY - 0.06, z];
      const top = [x + 0.21, roofY(x, end) - 1.68, end];
      const path = detail
        ? [base, [x, 18.8, z + direction * 0.9], [x + 0.14, 24.4, z + direction * 4.6], top]
        : [base, [x, 23.5, z + direction * 2.8], top];
      beamPath(out, 'wall', path, detail ? 2.07 : 2.61, 2.32, white);
      if (detail === 3 && index % 3 !== 1) {
        for (const dx of [-0.66, -0.22, 0.22, 0.66])
          beam(
            out,
            'frame',
            [x + dx, deckY + 0.7, z + direction * 1.16],
            [x + dx, 18.8, z + direction * 2.08],
            0.067,
            0.061,
            silver,
          );
      }
    }
  }
}

function sign(out, detail) {
  if (!detail) return;
  const glyphs = [
    [
      [
        [0.05, 0.88],
        [0.2, 0.74],
      ],
      [
        [0.03, 0.59],
        [0.16, 0.48],
      ],
      [
        [0.18, 0.35],
        [0.04, 0.1],
      ],
      [
        [0.29, 0.58],
        [0.29, 0.15],
        [0.92, 0.15],
        [0.92, 0.62],
      ],
      [
        [0.61, 0.94],
        [0.61, 0.16],
      ],
    ],
    [
      [
        [0.24, 0.86],
        [0.39, 0.73],
      ],
      [
        [0.18, 0.63],
        [0.31, 0.5],
      ],
      [
        [0.06, 0.36],
        [0.95, 0.36],
      ],
      [
        [0.64, 0.94],
        [0.6, 0.47],
        [0.53, 0.31],
        [0.35, 0.15],
        [0.11, 0.03],
      ],
      [
        [0.57, 0.32],
        [0.73, 0.16],
        [0.94, 0.05],
      ],
    ],
    [
      [
        [0.14, 0.91],
        [0.23, 0.81],
      ],
      [
        [0.05, 0.72],
        [0.44, 0.72],
      ],
      [
        [0.11, 0.6],
        [0.18, 0.27],
      ],
      [
        [0.36, 0.6],
        [0.27, 0.25],
      ],
      [
        [0.04, 0.21],
        [0.44, 0.32],
      ],
      [
        [0.66, 0.94],
        [0.66, 0.48],
      ],
      [
        [0.66, 0.72],
        [0.97, 0.72],
      ],
      [
        [0.5, 0.47],
        [0.95, 0.47],
        [0.95, 0.07],
        [0.5, 0.07],
        [0.5, 0.47],
      ],
    ],
  ];
  for (const [i, glyph] of glyphs.entries()) {
    const x = hallCenter - 12.3 + i * 10.3;
    const y = roofY(x, 116.5) - 0.03;
    for (const points of glyph)
      beamPath(
        out,
        'frame',
        points.map(([u, v]) => [x + 4.25 * u, y + 4.58 * v, 116.3]),
        0.34,
        0.27,
        red,
      );
    beam(out, 'frame', [x + 2.75, y - 0.68, 115.6], [x + 2.75, y + 2.3, 115.6], 0.15, 0.16, soffit);
  }
}

function station(out, detail) {
  // A station concourse spans the tracks at the drop-off level. The east exit is below it.
  // The deck spans the mapped main block; the 78 m central entrance is centred on it.
  const c = hallCenter;
  box(out, 'wall', [deckSouth, deckY - 1.12, -106.1], [deckNorth, deckY, 121], concrete);
  box(out, 'wall', [deckSouth - 1.5, deckY - 0.58, -19], [deckSouth, deckY, 9], paleLanding);
  box(out, 'wall', [deckNorth, deckY - 0.58, -17], [deckNorth + 2.5, deckY, 11], paleLanding);
  box(out, 'wall', [deckSouth, -4.2, 76], [deckNorth, deckY - 0.1, 109], concrete);
  box(out, 'wall', [c - 39, -2.4, 108.8], [c + 39, 0.58, 129.1], concrete);
  box(out, 'wall', [c - 39, 0.35, 127.9], [c + 39, 0.94, 130.1], paleLanding);
  glazing(out, detail, c - 37.5, c + 37.5, 0.72, 6.2, 109.45, 18, 1);
  box(out, 'wall', [c - 37.6, 6.2, 108.7], [c + 37.6, deckY - 0.19, 109.7], white);
  glazing(out, detail, c - 38, c + 38, deckY + 0.5, 27.85, 103, 22, 1);
  for (const [lo, hi] of [
    [endSouth + 1, c - 38],
    [c + 38, endNorth + 2],
  ])
    glazing(out, detail, lo, hi, deckY + 0.4, 27.6, 78, 15, 1);
  glazing(out, detail, endSouth + 2, endNorth + 2, deckY + 0.65, 27.8, -87, 36, -1);
  for (const end of [endSouth, endNorth]) {
    const wallTop = (z) => roofY(end, z) - 0.49;
    box(out, 'wall', [end - 1, deckY, -84], [end + 1, wallTop(-84), -21], white);
    box(out, 'wall', [end - 1, deckY, 60], [end + 1, wallTop(81), 81], white);
    for (const z of [-17, 20, 55])
      box(out, 'wall', [end - 1.55, deckY + 0.03, z - 1], [end + 1.55, wallTop(z), z + 1], white);
    const wall = [
      [end, deckY + 0.48, -20],
      [end, wallTop(-20), -20],
      [end, wallTop(59), 59],
      [end, deckY + 0.48, 59],
    ];
    panel(out, 'glass', end < 0 ? wall.reverse() : wall, graphite);
    if (detail) {
      const x = end + Math.sign(end) * 0.27;
      for (const z of [-14, -5, 4, 13])
        beam(out, 'frame', [x, deckY + 0.02, z], [x, deckY + 4.75, z], 0.26, 0.27, silver);
      beam(out, 'frame', [x, deckY + 4.75, -14], [x, deckY + 4.75, 13], 0.27, 0.29, white);
    }
  }
  const piers = Array.from({ length: 6 }, (_, i) => deckSouth + 2 + ((deckNorth - deckSouth - 4) * i) / 5);
  for (const x of piers) {
    // These piers are wholly east of the active rail envelope.
    box(out, 'wall', [x - 2, -3.7, 110], [x + 2, deckY - 0.3, 113.5], white);
  }
  cover(out, detail);
  tideColumns(out, detail);
  sign(out, detail);
}
export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildCloseup = (out) => station(out, 3);
