import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.89, metallic: 0 },
  foundation: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.94, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.73, metallic: 0.18 },
  steel: { graph: 'metal_stainless_beadblasted', slot: 'trim', roughness: 0.61, metallic: 0.41 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark blue-green pavilion glazing',
    slot: 'window',
    roughness: 0.39,
    metallic: 0.12,
  },
};

const ivory = [0.84, 0.81, 0.73];
const plaster = [0.78, 0.75, 0.67];
const foundation = [0.66, 0.63, 0.54];
const roof = [0.72, 0.72, 0.67];
const steel = [0.56, 0.58, 0.56];
const screen = [0.6, 0.56, 0.47];
const pane = [0.26, 0.34, 0.34];

// Local Z distances below are measured from the south arrival node.
// The mesh origin is 147 m farther into the site.
const pavilions = [
  [-80, -12, -290, -239, 26.5],
  [17, 89, -288, -232, 28.4],
  [-71, -14, -188, -132, 30.5],
  [29, 97, -183, -153, 28.6],
  [-69, -11, -103, -42, 27.9],
  [21, 102, -91, -38, 28.1],
  [-117, -80, -101, -78, 20.8],
  [72, 107, -132, -102, 21.7],
];
// Centerline sampled at ten 20 m stations between arrival and the north galleries.
const spine = [
  [4, -46, 25.7],
  [1, -66, 26.3],
  [0, -86, 27.1],
  [4, -106, 28.5],
  [11, -126, 29.3],
  [12, -146, 29.8],
  [9, -166, 29.1],
  [3, -186, 28.1],
  [0, -206, 26.7],
  [-2, -226, 26.1],
  [2, -246, 25.4],
];

function panel(out, slot, vertices, facing, tint) {
  const normal = normalFor(...vertices.slice(0, 3));
  const order =
    normal.reduce((sum, n, i) => sum + n * facing[i], 0) > 0 ? vertices : vertices.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), tint);
}

function pavilion(out, info, index, detail) {
  const [x0, x1, z0, z1, h] = info;
  const innerX = index % 2 ? x0 : x1;
  const facing = index % 2 ? -1 : 1;
  box(out, 'foundation', [x0 - 0.35, 0, z0 - 0.35], [x1 + 0.35, 6.05, z1 + 0.35], foundation);
  box(out, 'wall', [x0, 6.05, z0], [x1, h - 0.84, z1], index % 3 === 0 ? ivory : plaster);
  box(out, 'roof', [x0 - 0.55, h - 0.85, z0 - 0.55], [x1 + 0.55, h, z1 + 0.55], roof);
  if (index < 6 && index !== 3 && (detail || index === 2)) {
    box(out, 'wall', [x0 + 8, h, z0 + 9], [x1 - 10, h + 2.8 + index * 0.13, z1 - 9], ivory);
    if (detail)
      box(
        out,
        'roof',
        [x0 + 7.7, h + 2.76 + index * 0.13, z0 + 8.7],
        [x1 - 9.7, h + 3.14 + index * 0.13, z1 - 8.7],
        roof,
      );
  }
  const x = innerX + facing * 0.022;
  const windowHeight = h * 0.64;
  panel(
    out,
    'glass',
    [
      [x, index < 6 ? 6.28 : 10.61, z0 + 6],
      [x, index < 6 ? 6.28 : 10.61, z1 - 6],
      [x, windowHeight, z1 - 6],
      [x, windowHeight, z0 + 6],
    ],
    [facing, 0, 0],
    pane,
  );
  const frontMin = x0 + 7.5,
    frontMax = x1 - 9,
    frontZ = z1 + 0.035;
  panel(
    out,
    'glass',
    [
      [frontMin, 11.23, frontZ],
      [frontMax, 11.23, frontZ],
      [frontMax, 14.87, frontZ],
      [frontMin, 14.87, frontZ],
    ],
    [0, 0, 1],
    pane,
  );
  if (!detail) return;
  const count = detail > 1 ? 13 : 7;
  for (let i = 0; i <= count; i++) {
    const z = z0 + 5.85 + ((z1 - z0 - 11.7) * i) / count;
    box(
      out,
      'steel',
      [x - 0.22, index < 6 ? 6.23 : 10.58, z - 0.15],
      [x + 0.22, windowHeight + 0.22, z + 0.15],
      screen,
    );
  }
  const returnZ = z1 - 2.2;
  if (index < 6) {
    box(out, 'glass', [x0 + 7, h - 7.45, z0 - 0.07], [x1 - 7, h - 4.14, z0 + 0.07], pane);
    const end = index % 2 ? x1 : x0;
    box(out, 'glass', [end - 0.07, h - 7.44, z0 + 5], [end + 0.07, h - 4.16, z1 - 5], pane);
    if (detail > 1)
      for (let xx = x0 + 10; xx < x1 - 7; xx += 3.2)
        box(
          out,
          'steel',
          [xx - 0.08, h - 7.51, z0 - 0.16],
          [xx + 0.08, h - 4.06, z0 + 0.09],
          screen,
        );
  }
  box(
    out,
    'wall',
    [innerX - 3.15, windowHeight + 0.12, returnZ],
    [innerX + 3.15, windowHeight + 1.08, z1 + 1.77],
    ivory,
  );
}

function canopy(out, detail) {
  const rail = (i, side) => {
    const [x, z, y] = spine[i];
    const halfWidth = 18.9 + 5.6 * Math.cos(i * 0.79);
    return [x + side * halfWidth, y - (side ? 2.95 : 0), z];
  };
  for (let i = 0; i < spine.length - 1; i++) {
    const a = rail(i, -1),
      b = rail(i, 0),
      c = rail(i, 1);
    const d = rail(i + 1, -1),
      e = rail(i + 1, 0),
      f = rail(i + 1, 1);
    {
      panel(out, 'roof', [a, d, e, b], [0, 1, 0], roof);
      panel(out, 'roof', [b, e, f, c], [0, 1, 0], roof);
      const below = ([x, y, z]) => [x, y - 0.19, z];
      panel(out, 'roof', [a, d, e, b].map(below), [0, -1, 0], ivory);
      panel(out, 'roof', [b, e, f, c].map(below), [0, -1, 0], ivory);
      if (detail && i === 0) {
        for (const [s, t] of [
          [a, b],
          [b, c],
        ])
          panel(out, 'roof', [s, t, below(t), below(s)], [0, 0, 1], ivory);
      }
      if (detail && i === spine.length - 2) {
        for (const [s, t] of [
          [d, e],
          [e, f],
        ])
          panel(out, 'roof', [s, t, below(t), below(s)], [0, 0, -1], ivory);
      }
    }
    const members = detail
      ? [
          [a, d],
          [b, e],
          [c, f],
          [a, c],
          [a, e],
          [c, e],
        ]
      : [
          [a, d],
          [c, f],
        ];
    for (const [from, to] of members) {
      tube(out, 'steel', from, to, detail ? 0.36 : 0.61, steel, 4);
    }
    if (detail > 1) {
      tube(out, 'steel', b, d, 0.21, steel, 4);
      tube(out, 'steel', b, f, 0.21, steel, 4);
    }
    if ([0, 2, 5, 8, 9].includes(i)) {
      const bearing = b[1] - (2.95 * 6) / (c[0] - b[0]) + 0.06;
      const [x, y, z] = [b[0] - 6, bearing, b[2]];
      const [u, v] = [b[0] + 6, bearing];
      tube(out, 'steel', [x, 0, z], [x, y, z], 0.54, steel, detail ? 8 : 4);
      tube(out, 'steel', [u, 0, z], [u, v, z], 0.54, steel, detail ? 8 : 4);
    }
  }
}

function architecture(builder, detail) {
  const shift = ([x, y, z]) => [x, y, z + 147];
  const out = {
    addQuad(slot, ref, points, ...args) {
      builder.addQuad(slot, ref, points.map(shift), ...args);
    },
    addTriangle(slot, ref, points, ...args) {
      builder.addTriangle(slot, ref, points.map(shift), ...args);
    },
    addConvexPolygon(slot, ref, points, ...args) {
      builder.addConvexPolygon(slot, ref, points.map(shift), ...args);
    },
  };

  for (const [i, info] of pavilions.entries()) pavilion(out, info, i, detail);
  for (const [z, l, r] of [
    [-244, -13, 18],
    [-164, -15, 30],
    [-71, -12, 22],
  ]) {
    box(out, 'steel', [l, 14.3, z - 2.96], [r, 14.76, z + 2.96], screen);
    box(out, 'glass', [l, 14.71, z - 2.83], [r, 18.91, z + 2.83], pane);
    box(out, 'roof', [l, 18.81, z - 2.97], [r, 19.31, z + 2.97], roof);
    if (detail)
      for (let x = l + 2; x < r; x += 3.43)
        box(out, 'steel', [x - 0.08, 14.69, z - 2.92], [x + 0.08, 19.08, z + 2.92], steel);
  }
  canopy(out, detail);
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
