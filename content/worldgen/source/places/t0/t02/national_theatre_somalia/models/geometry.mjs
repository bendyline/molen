/**
 * National Theatre of Somalia as rebuilt (photograph of December 2023): a white auditorium box
 * raised on ochre columns, its seating rake showing as a sloping parapet on both flanks, a tall
 * field of vertical fins on the front board, pierced screens under a flat roof, the stage tower
 * behind, and a pale blue forecourt canopy over a striped fence.
 *
 * Meters. +X runs along the front (to the right for someone facing it), +Z is the forecourt side.
 * The origin is the middle of the mapped auditorium block, at forecourt level.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.88, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.05 },
  screen: { graph: 'terracotta_screen', slot: 'window', roughness: 0.86, metallic: 0 },
};

const white = [0.86, 0.86, 0.84],
  soffit = [0.7, 0.68, 0.62],
  shade = [0.44, 0.49, 0.54],
  grille = [0.4, 0.46, 0.53],
  ochre = [0.72, 0.47, 0.09],
  sky = [0.45, 0.66, 0.76],
  slate = [0.2, 0.43, 0.55],
  teal = [0.05, 0.24, 0.28],
  letter = [0.1, 0.24, 0.52],
  cream = [0.76, 0.7, 0.55],
  dark = [0.09, 0.1, 0.11],
  roofGrey = [0.62, 0.62, 0.6],
  concrete = [0.55, 0.53, 0.49];

const HALF = 15.65,
  FRONT = 14.4,
  BACK = -14.4,
  TOP = 13.2,
  BOARD = 5.6,
  RAKE = 0.23,
  BEND = FRONT - 3.15,
  WINDOW = 13.2;
/** Underside and top edge of the raked parapet: level behind the front board, then falling. */
const under = (z) => 6.35 - Math.max(0, BEND - z) * RAKE;
const sill = (z) => under(z) + 1.52;

function face(out, slot, points, toward, color) {
  const edge = (a, b) => b.map((v, i) => v - a[i]);
  const n = normalize(cross(edge(points[0], points[1]), edge(points[0], points[2])));
  const same = n.reduce((sum, v, i) => sum + v * toward[i], 0) > 0;
  const ring = same ? points : points.toReversed();
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    ring,
    same ? n : n.map((v) => -v),
    (p) => [p[0], p[2]],
    color,
  );
}

/** A sheet of constant thickness in x, its outline given in z and y. */
function profileSheet(out, slot, x0, x1, outline, color) {
  face(
    out,
    slot,
    outline.map(([z, y]) => [x0, y, z]),
    [-1, 0, 0],
    color,
  );
  face(
    out,
    slot,
    outline.map(([z, y]) => [x1, y, z]),
    [1, 0, 0],
    color,
  );
  const middle = [0, 1].map((k) => outline.reduce((sum, p) => sum + p[k], 0) / outline.length);
  outline.forEach(([z, y], i) => {
    const [w, v] = outline[(i + 1) % outline.length];
    const toward = [0, (y + v) / 2 - middle[1], (z + w) / 2 - middle[0]];
    let normal = [0, w - z, y - v];
    if (normal[1] * toward[1] + normal[2] * toward[2] < 0) normal = normal.map((q) => -q);
    face(
      out,
      slot,
      [
        [x0, y, z],
        [x1, y, z],
        [x1, v, w],
        [x0, v, w],
      ],
      normal,
      color,
    );
  });
}

const FONT = {
  A: [14, 17, 17, 31, 17, 17, 17],
  E: [31, 16, 16, 30, 16, 16, 31],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  X: [17, 17, 10, 4, 10, 17, 17],
};

/** Raised letters as runs of a five by seven raster. */
function lettering(out, text, x0, x1, y0, height, z) {
  const unit = (x1 - x0) / (text.length * 6 - 1),
    rise = height / 7;
  [...text].forEach((sign, i) => {
    (FONT[sign] ?? []).forEach((row, r) => {
      for (let c = 0; c < 5; c++) {
        if (!(row & (16 >> c))) continue;
        let end = c;
        while (end < 4 && row & (16 >> (end + 1))) end++;
        const a = x0 + unit * (i * 6 + c),
          b = x0 + unit * (i * 6 + end + 1),
          y = y0 + rise * (6 - r);
        face(
          out,
          'trim',
          [
            [a, y, z],
            [b, y, z],
            [b, y + rise, z],
            [a, y + rise, z],
          ],
          [0, 0, 1],
          letter,
        );
        c = end;
      }
    });
  });
}

function auditorium(out, detail) {
  // Plinth and the enclosed ground floor under the rake, set back behind the open foyer.
  box(out, 'base', [-HALF + 0.3, -4.2, BACK], [HALF - 0.3, 0.12, FRONT - 1.4], concrete);
  const wallTop = under(3.6) + 0.3;
  box(out, 'wall', [-12.6, 0.1, BACK], [12.6, wallTop, 3.6], white);
  for (const x of [-9.4, -4.7, 0, 4.7, 9.4])
    box(out, 'trim', [x - 1.5, 0.12, 3.5], [x + 1.5, 2.9, 3.68], dark);
  if (detail)
    for (const side of [-1, 1])
      for (const z of [-1.4, -6.2, -11])
        box(
          out,
          'trim',
          [side * 12.62 - 0.08, 0.7, z - 1.1],
          [side * 12.62 + 0.08, Math.min(2.5, under(z) - 0.35), z + 1.1],
          dark,
        );
  // Raked floor slab and the parapets that carry its line on the flanks.
  const steps = [FRONT - 0.4, BEND, BACK];
  for (let i = 0; i < 2; i++) {
    const [a, b] = [steps[i], steps[i + 1]];
    face(
      out,
      'wall',
      [
        [-HALF, under(a), a],
        [HALF, under(a), a],
        [HALF, under(b), b],
        [-HALF, under(b), b],
      ],
      [0, -1, 0],
      soffit,
    );
    for (const side of [-1, 1]) {
      const x = side * HALF,
        inner = side * WINDOW;
      profileSheet(
        out,
        'wall',
        Math.min(x, x - side * 0.24),
        Math.max(x, x - side * 0.24),
        [
          [a, under(a)],
          [a, sill(a)],
          [b, sill(b)],
          [b, under(b)],
        ],
        white,
      );
      // Ledge between the parapet and the screens.
      face(
        out,
        'wall',
        [
          [x - side * 0.2, sill(a) - 0.06, a],
          [inner, sill(a) - 0.06, a],
          [inner, sill(b) - 0.06, b],
          [x - side * 0.2, sill(b) - 0.06, b],
        ],
        [0, 1, 0],
        soffit,
      );
      // Pierced screens under the roof.
      face(
        out,
        'screen',
        [
          [inner, sill(a) - 0.1, a],
          [inner, sill(b) - 0.1, b],
          [inner, TOP - 0.42, b],
          [inner, TOP - 0.42, a],
        ],
        [side, 0, 0],
        grille,
      );
    }
  }
  // Rear wall beside the stage tower.
  box(out, 'wall', [-WINDOW, 0.1, BACK - 0.02], [WINDOW, TOP - 0.3, BACK + 0.3], white);
  box(
    out,
    'wall',
    [-HALF + 0.02, 0.1, BACK - 0.02],
    [HALF - 0.02, sill(BACK) - 0.05, BACK + 0.3],
    white,
  );
  // Mullions between the screens, and a pale head rail.
  for (const side of [-1, 1]) {
    const x = side * (WINDOW + 0.12);
    for (let i = 0; i < 6; i++) {
      const z = FRONT - 3.97 - i * 4.72;
      if (z < BACK) continue;
      box(out, 'wall', [x - 0.16, sill(z) - 0.1, z - 0.2], [x + 0.16, TOP - 0.4, z + 0.2], white);
    }
    if (detail) {
      box(out, 'wall', [x - 0.1, TOP - 0.85, BACK], [x + 0.1, TOP - 0.4, FRONT - 0.5], white);
      if (detail > 1)
        for (let i = 0; i < 6; i++) {
          // Rows of blocks give the screens their grain.
          const a = i ? FRONT - 3.97 - (i - 1) * 4.72 - 0.2 : FRONT - 0.5,
            b = Math.max(BACK, FRONT - 3.97 - i * 4.72 + 0.2);
          if (a - b < 0.5) continue;
          for (let y = TOP - 1.3; y > sill(b) + 0.1; y -= 0.55) {
            // A row stops where the falling parapet covers it.
            const reach = y - 0.1 > sill(a) ? a : BEND - (sill(BEND) - (y - 0.1)) / RAKE;
            if (reach - b < 0.4) continue;
            box(
              out,
              'wall',
              [side * (WINDOW + 0.06) - 0.05, y - 0.09, b],
              [side * (WINDOW + 0.06) + 0.05, y + 0.09, Math.min(a, reach)],
              [0.55, 0.6, 0.65],
            );
          }
        }
    }
  }
  // Flat roof with wide eaves, and the wall over the stage opening.
  box(out, 'wall', [-HALF, TOP - 0.42, BACK], [HALF, TOP - 0.05, FRONT - 0.45], white);
  box(
    out,
    'roof',
    [-HALF + 0.35, TOP - 0.06, BACK + 0.2],
    [HALF - 0.35, TOP + 0.02, FRONT - 0.5],
    roofGrey,
  );
  if (detail > 1)
    for (let i = 1; i < 14; i++) {
      const z = BACK + (i * (FRONT - BACK)) / 14;
      for (const side of [-1, 1])
        box(
          out,
          'wall',
          [Math.min(side * HALF, side * WINDOW), TOP - 0.47, z - 0.05],
          [Math.max(side * HALF, side * WINDOW), TOP - 0.41, z + 0.05],
          [0.45, 0.43, 0.39],
        );
    }
}

function front(out, detail) {
  box(out, 'wall', [-HALF, BOARD, FRONT - 0.5], [HALF, TOP, FRONT], white);
  // The field of fins on the board.
  const left = -HALF + 2.72,
    right = HALF - 2.72;
  box(out, 'trim', [left, 7.62, FRONT - 0.02], [right, TOP + 0.05, FRONT + 0.06], shade);
  const count = detail > 1 ? 60 : detail ? 30 : 13,
    pitch = (right - left) / count,
    half = detail > 1 ? 0.075 : detail ? 0.17 : 0.4;
  for (let i = 0; i <= count; i++) {
    const x = left + i * pitch;
    box(out, 'trim', [x - half, 7.5, FRONT + 0.04], [x + half, TOP + 0.36, FRONT + 0.34], white);
  }
  // Three sign boards under the fins.
  for (const [a, b] of [
    [-12.4, -1.9],
    [-1, 4.1],
    [4.7, 12.6],
  ])
    box(out, 'wall', [a, 5.95, FRONT - 0.02], [b, 7.1, FRONT + 0.22], [0.8, 0.82, 0.83]);
  if (detail > 1) {
    lettering(out, 'THE NATIONAL THEATRE', -12.15, -2.15, 6.16, 0.74, FRONT + 0.25);
    lettering(out, 'MASRAXA QARANKA', 4.95, 12.35, 6.16, 0.74, FRONT + 0.25);
  } else if (detail) {
    box(out, 'trim', [-12.1, 6.3, FRONT + 0.2], [-2.2, 6.76, FRONT + 0.26], letter);
    box(out, 'trim', [5, 6.3, FRONT + 0.2], [12.3, 6.76, FRONT + 0.26], letter);
  }
  // Ochre columns of the open foyer, two rows.
  for (const [row, z] of [10.7, 6.6].entries()) {
    if (row && !detail) continue;
    for (let i = 0; i < 8; i++) {
      const x = -13.4 + (i * 26.8) / 7;
      tube(
        out,
        'wall',
        [x, 0.05, z],
        [x, under(z) + 0.05, z],
        0.27,
        ochre,
        detail > 1 ? 12 : detail ? 7 : 4,
      );
    }
  }
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const x = -13.4 + (i * 26.8) / 7;
      for (const [a, b] of [
        [FRONT - 1.4, BEND],
        [BEND, 3.6],
      ])
        profileSheet(
          out,
          'wall',
          x - 0.13,
          x + 0.13,
          [
            [a, under(a) + 0.05],
            [b, under(b) + 0.05],
            [b, under(b) - 0.3],
            [a, under(a) - 0.3],
          ],
          soffit,
        );
    }
  if (detail)
    for (const x of [-7.6, 0.4, 7.2, 13.1])
      tube(
        out,
        'trim',
        [x, TOP, FRONT - 1.6],
        [x, TOP + 1.9, FRONT - 1.6],
        0.05,
        [0.4, 0.42, 0.44],
        4,
      );
}

function stage(out, detail) {
  const [x0, x1, z0, z1, top] = [-13.3, 9.5, -30, BACK + 0.02, 21.7];
  box(out, 'base', [x0 - 0.15, -4.2, z0 - 0.15], [x1 + 0.15, 0.4, z1], concrete);
  box(out, 'wall', [x0, 0.3, z0], [x1, top - 0.6, z1 - 0.1], white);
  // Parapet around the tower roof.
  const lid = [
    [
      [x0, top - 0.7, z0],
      [x1, top, z0 + 0.3],
    ],
    [
      [x0, top - 0.7, z1 - 0.4],
      [x1, top, z1 - 0.1],
    ],
    [
      [x0, top - 0.7, z0 + 0.3],
      [x0 + 0.3, top, z1 - 0.4],
    ],
    [
      [x1 - 0.3, top - 0.7, z0 + 0.3],
      [x1, top, z1 - 0.4],
    ],
  ];
  for (const [lo, hi] of lid) box(out, 'wall', lo, hi, white);
  box(out, 'roof', [x0 + 0.3, top - 0.65, z0 + 0.3], [x1 - 0.3, top - 0.55, z1 - 0.4], roofGrey);
  if (detail) {
    for (const x of [-8.6, -1.9, 4.8])
      box(out, 'trim', [x - 0.7, 2.6, z0 - 0.06], [x + 0.7, 4.2, z0 + 0.1], shade);
    box(out, 'trim', [-3.6, 0.35, z0 - 0.07], [-0.2, 3.1, z0 + 0.1], slate);
    for (const x of [x0, x1])
      box(out, 'trim', [x - 0.06, 3.2, -24.6], [x + 0.06, 4.6, -21.4], shade);
  }
}

function forecourt(out, detail) {
  const edge = 13.4,
    y = 3.4;
  // Canopy: straight along the front, then an open gallery running back on the left, a step up
  // where the ground rises.
  const upper = y + 1.7;
  const roofs = [
    [
      [-38.6, y - 0.32, 9.2],
      [15.9, y, edge],
    ],
    [
      [-38.6, upper - 0.32, -13.8],
      [-30.2, upper, 10.4],
    ],
  ];
  for (const [lo, hi] of roofs) box(out, 'wall', lo, hi, white);
  box(out, 'trim', [-38.7, y - 0.36, edge], [16, y + 0.1, edge + 0.12], sky);
  box(out, 'trim', [-38.75, upper - 0.36, -13.9], [-38.6, upper + 0.1, 10.5], sky);
  box(out, 'trim', [-38.75, upper - 0.36, 10.4], [-30.1, upper + 0.1, 10.52], sky);
  box(out, 'trim', [15.88, y - 0.36, 9.2], [16.02, y + 0.1, edge], sky);
  const post = (x, z, head) =>
    box(out, 'wall', [x - 0.14, -1.6, z - 0.14], [x + 0.14, head - 0.3, z + 0.14], cream);
  for (let x = -37.6; x < -17; x += detail ? 4 : 10) post(x, 9.9, x < -30 ? upper : y);
  for (let z = 6; z > -14; z -= detail ? 4.5 : 9) {
    post(-31, z, upper);
    post(-37.8, z, upper);
  }
  // Fence of upright slats on a low blue wall, with the three gates.
  const z = 12.7,
    gates = [
      [-7.2, -4.7],
      [-3.8, -1.3],
      [-0.4, 2.1],
    ];
  box(out, 'base', [-38.2, -2.4, z - 0.16], [15.6, 0.34, z + 0.16], [0.62, 0.7, 0.72]);
  box(out, 'trim', [-38.1, 0.34, z - 0.05], [gates[0][0], 2.42, z + 0.05], sky);
  box(out, 'trim', [gates[2][1], 0.34, z - 0.05], [13.6, 2.42, z + 0.05], sky);
  box(out, 'wall', [13.6, 0.3, z - 0.12], [15.6, y - 0.3, z + 0.12], white);
  for (const [a, b] of gates) box(out, 'trim', [a, 0.34, z - 0.04], [b, 2.7, z + 0.04], dark);
  for (const [a, b] of [
    [-4.7, -3.8],
    [-1.3, -0.4],
  ])
    box(out, 'trim', [a, 0.34, z - 0.08], [b, 2.75, z + 0.1], teal);
  if (detail) {
    box(out, 'trim', [-8.4, 2.7, z - 0.02], [2.3, y - 0.3, z + 0.12], teal);
    box(out, 'trim', [-13, 0.55, z + 0.04], [-8, 2.6, z + 0.12], teal);
    box(out, 'trim', [2.8, 0.55, z + 0.04], [6.4, 2.4, z + 0.12], teal);
    const step = detail > 1 ? 0.62 : 1.9;
    for (let x = -37.8; x < 13.4; x += step) {
      if (x > -13.3 && x < 6.7) continue;
      box(out, 'trim', [x - step * 0.2, 0.36, z], [x + step * 0.2, 2.4, z + 0.1], slate);
    }
  }
}

function theatre(out, detail) {
  auditorium(out, detail);
  front(out, detail);
  stage(out, detail);
  forecourt(out, detail);
}

const over = ['base', 'wall', 'roof', 'screen', 'trim'];
const level = (detail, maxTriangles) =>
  layered(
    outward((out) => theatre(out, detail), { maxTriangles }),
    { over },
  );
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildMaster = level(2, 16000);
