/** The interlocking Q1 office blocks and the glazed courtyard along the campus axis. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.84, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'wall', roughness: 0.41, metallic: 0.31 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.75, metallic: 0.05 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.21,
    metallic: 0.08,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.66],
  },
};

const silver = [0.593, 0.635, 0.641];
const darkSteel = [0.176, 0.246, 0.27];
const concrete = [0.61, 0.619, 0.597];
const glass = [0.32, 0.495, 0.568];
const roof = [0.395, 0.439, 0.451];
const tint = (color, gain) => color.map((channel) => channel * gain);
const face = (out, slot, points, color) =>
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);

function metalFacade(out, a, b, bottom, top, tier, seed) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const point = (t, y, offset = 0) => [
    a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * offset) / length,
    y,
    a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * offset) / length,
  ];
  const grid = tier === 'master' ? 1.32 : tier === 'district' ? 2.7 : 6.4;
  const bays = Math.max(2, Math.round(length / grid));
  const rows = Math.max(2, Math.round((top - bottom) / (tier === 'skyline' ? 9.4 : 3.45)));
  const panel = (a, b, y0, y1, slot, shade, offset = 0) =>
    face(
      out,
      slot,
      [point(a, y0, offset), point(b, y0, offset), point(b, y1, offset), point(a, y1, offset)],
      shade,
    );
  for (let row = 0; row < rows; row++) {
    const y0 = bottom + ((top - bottom) * row) / rows;
    const y1 = bottom + ((top - bottom) * (row + 1)) / rows;
    const band = (y1 - y0) * (tier === 'skyline' ? 0.13 : 0.2);
    panel(0, 1, y0, y0 + band, 'metal', tint(silver, 0.75 + (row % 3) * 0.07), 0.18);
    for (let column = 0; column < bays; column++) {
      const a = column / bays;
      const b = (column + 1) / bays;
      const change = (column * 13 + row * 7 + seed) % 19;
      panel(a, b, y0 + band, y1, 'metal', tint(darkSteel, 0.7 + change * 0.018));
      const width = tier === 'skyline' ? 0.7 : 0.59 + (change % 7) * 0.045;
      panel(
        a,
        b - (1 - width) / bays,
        y0 + band,
        y1,
        'metal',
        tint(silver, 0.68 + change * 0.024),
        0.21,
      );
      if (tier !== 'master') continue;
      panel(
        a + (width * 0.16) / bays,
        a + (width * 0.21) / bays,
        y0 + band,
        y1,
        'metal',
        tint(silver, 1.03),
        0.24,
      );
      panel(
        a + (width * 0.53) / bays,
        a + (width * 0.57) / bays,
        y0 + band,
        y1,
        'metal',
        tint(silver, 0.5),
        0.245,
      );
    }
  }
}

function cuboidTop(out, rectangle, bottom, top) {
  const [x0, z0, x1, z1] = rectangle;
  face(
    out,
    'roof',
    [
      [x0, top, z1],
      [x1, top, z1],
      [x1, top, z0],
      [x0, top, z0],
    ],
    roof,
  );
  face(
    out,
    'base',
    [
      [x0, bottom, z0],
      [x1, bottom, z0],
      [x1, bottom, z1],
      [x0, bottom, z1],
    ],
    darkSteel,
  );
}

function officeBlocks(out, tier) {
  const walls = [
    { r: [-25, -25, -12.8, 25], y: [3.9, 42], mask: [1, 3] },
    { r: [12.8, -25, 25, 25], y: [7.3, 50], mask: [1, 3] },
    { r: [-12.8, -25, 12.8, 25], y: [3.9, 13.9], mask: [1, 3] },
    { r: [-12.8, -25, 12.8, 25], y: [42, 50], mask: [1, 3] },
  ];
  for (const [idx, { r, y, mask }] of walls.entries()) {
    cuboidTop(out, r, ...y);
    const [x0, z0, x1, z1] = r;
    const plan = [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ];
    // The top link stands clear above the lower block, so its long side there is an outside wall.
    for (const side of idx < 2 ? [0, 1, 2, 3] : idx === 3 ? [0, 2, 3] : [0, 2]) {
      if (mask.includes(side) && ((idx === 0 && side === 1) || (idx === 1 && side === 3))) {
        const a = plan[side],
          b = plan[(side + 1) % 4];
        const points = [
          [a[0], y[0], a[1]],
          [b[0], y[0], b[1]],
          [b[0], y[1], b[1]],
          [a[0], y[1], a[1]],
        ];
        face(out, 'metal', points, tint(silver, 0.69));
        continue;
      }
      metalFacade(out, plan[side], plan[(side + 1) % 4], ...y, tier, idx * 3 + side);
    }
  }
  box(out, 'base', [-26, -1.8, -26], [26, 0.24, 27], concrete);
  box(out, 'metal', [-21, 0.24, -21], [21, 3.88, 21], tint(darkSteel, 0.9));
  for (const x of [-20.8, 19.7])
    for (const z of [-20.5, 20.5]) {
      box(out, 'base', [x - 0.58, 0.24, z - 0.6], [x + 0.58, 7.4, z + 0.6], tint(concrete, 0.83));
    }
}

function atrium(out, tier) {
  const w = 12.8,
    y0 = 13.9,
    y1 = 42;
  for (const side of [1, -1]) {
    const z = side * 23.96;
    const pane = (a, b, bottom, top, slot, shade, epsilon = 0) => {
      const p = [
        [a, bottom, z + epsilon * side],
        [b, bottom, z + epsilon * side],
        [b, top, z + epsilon * side],
        [a, top, z + epsilon * side],
      ];
      face(out, slot, side === 1 ? p : p.reverse(), shade);
    };
    if (tier === 'skyline') {
      pane(-w, w, y0, y1, 'glass', tint(glass, 0.69));
      continue;
    }
    const columns = tier === 'master' ? 12 : 6;
    const rows = tier === 'master' ? 8 : 4;
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < rows; j++) {
        const a = (2 * w * i) / columns - w,
          b = (2 * w * (i + 1)) / columns - w;
        const bottom = y0 + ((y1 - y0) * j) / rows,
          top = y0 + ((y1 - y0) * (j + 1)) / rows;
        pane(a, b, bottom, top, 'glass', tint(glass, 0.945 + ((i * 5 + j * 3) % 9) * 0.013));
      }
    for (let i = 1; i < columns; i++) {
      const x = (2 * w * i) / columns - w;
      pane(x - 0.025, x + 0.025, y0, y1, 'metal', tint(silver, 0.64), 0.06);
    }
    for (let j = 1; j < rows; j++) {
      const y = y0 + ((y1 - y0) * j) / rows;
      pane(-w, w, y - 0.024, y + 0.024, 'metal', tint(silver, 0.7), 0.06);
    }
    for (const x of [-12.5, 12.5]) {
      pane(x - 0.16, x + 0.16, y0, y1, 'metal', tint(silver, 0.86), 0.12);
    }
  }
  for (const [y, z] of [
    [18.8, -10],
    [27.3, 1.8],
    [35.8, 11.5],
  ]) {
    box(out, 'base', [-12.79, y, z - 1.33], [12.79, y + 0.5, z + 1.33], tint(concrete, 0.75));
    if (tier === 'skyline') continue;
    box(out, 'metal', [-12.79, y + 1.42, z - 1.33], [12.79, y + 1.48, z - 1.26], silver);
    box(out, 'metal', [-12.79, y + 1.42, z + 1.26], [12.79, y + 1.48, z + 1.33], silver);
  }
  box(out, 'metal', [-12.72, 0.24, 20.76], [12.72, 3.77, 22.1], tint(darkSteel, 0.75));
  const count = tier === 'skyline' ? 3 : 9;
  for (let i = 0; i < count; i++) {
    const a = -9.4 + (18.8 * i) / count,
      b = -9.4 + (18.8 * (i + 1)) / count;
    const points = [
      [a, 0.24, 22.17],
      [b - 0.08, 0.24, 22.17],
      [b - 0.08, 3.75, 22.17],
      [a, 3.75, 22.17],
    ];
    face(out, 'glass', points, tint(glass, 0.53 + (i % 4) * 0.07));
  }
}

function q1(out, tier) {
  officeBlocks(out, tier);
  atrium(out, tier);
}
export const buildMaster = outward((out) => q1(out, 'master'), { open: ['glass'], maxTriangles: 16000 });
export const buildDistrict = outward((out) => q1(out, 'district'), { open: ['glass'], maxTriangles: 4000 });
export const buildSkyline = outward((out) => q1(out, 'skyline'), { open: ['glass'], maxTriangles: 1000 });
