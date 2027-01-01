import fs from 'node:fs';
import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const plan = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
const frame = JSON.parse(fs.readFileSync(new URL('../map-frame.json', import.meta.url)));
const d = plan.dimensions;
const {
  outline,
  holes: [courtyard],
} = frame.geometry;
// Brick and slate are what the aerial photograph shows (taking the pale gravel in it as gravel),
// divided by the mean of the shared material they are drawn in (material-means.ts).
const brick = rgb('c3aba5');
const capBrick = rgb('cbb4b0');
const stone = rgb('c6b795');
const frost = rgb('ddd2b8');
const slate = rgb('5e6c80');
const greySlate = rgb('6c727c');
const retaining = rgb('a9a7a2');
const white = rgb('e9e7e0');
const zinc = rgb('8d979d');
const deckWood = rgb('4b4741');
const iron = rgb('3a3430');
const topiary = rgb('46603a');
const gutter = rgb('524c3f');
const glass = rgb('525653');
const shadow = rgb('2d2520');
const metal = rgb('a78941');
const surfaces = {
  masonry: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  slate: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  footing: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.66 },
  gate: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.89 },
};
const block = (out, slot, x0, x1, z0, z1, y0, y1, color) =>
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
function coverCourtyardRanges(out, y) {
  const points = [...outline, ...courtyard];
  const triangles = earcut(points.flat(), [outline.length]);
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles
      .slice(i, i + 3)
      .map((index) => [points[index][0], y, points[index][1]]);
    tri(out, 'slate', a, c, b, slate);
  }
}
function hipRoof(out, base, ridge, eave, top) {
  const [a, b, c, f] = base.map(([x, z]) => [x, eave, z]);
  const [p, q] = ridge.map(([x, z]) => [x, top, z]);
  for (const face of [
    [b, a, p],
    [b, p, q],
    [c, b, q],
    [f, c, q],
    [f, q, p],
    [a, f, p],
  ])
    tri(out, 'slate', ...face, slate);
}
const roofs = [
  {
    base: [
      [-16.65, -19.45],
      [9.55, -20.45],
      [9.55, -10.63],
      [-16.8, -10.58],
    ],
    ridge: [
      [-12, -15.44],
      [7.25, -15.56],
    ],
    eave: 12.25,
    rise: 4.25,
  },
  {
    base: [
      [-16.72, -19.33],
      [-3.04, -19.52],
      [-2.32, 6.68],
      [-10.33, 11.4],
    ],
    ridge: [
      [-10.24, -16.71],
      [-5.58, 6.73],
    ],
    eave: 12.22,
    rise: 4.54,
  },
  {
    base: [
      [9.1, -24.46],
      [21.8, -25.18],
      [22.9, 0.62],
      [11.87, 7.27],
    ],
    ridge: [
      [15.49, -21.45],
      [16.57, 3.45],
    ],
    eave: 12.25,
    rise: 4.71,
  },
  {
    base: [
      [-8, 9.67],
      [22.9, 9.5],
      [22.91, 15.88],
      [-8.02, 15.85],
    ],
    ridge: [
      [-3.19, 12.7],
      [18.98, 12.44],
    ],
    eave: 12.3,
    rise: 4.46,
  },
  {
    base: [
      [-7.53, 10.05],
      [0.66, 9.99],
      [0.78, 20.37],
      [-8.35, 20.1],
    ],
    ridge: [
      [-3.36, 12.37],
      [-3.71, 17.55],
    ],
    eave: 12.65,
    rise: 4.7,
  },
  {
    base: [
      [19.53, 0.75],
      [33.68, -0.28],
      [33.99, 15.84],
      [19.34, 15.88],
    ],
    ridge: [
      [23.41, 7.72],
      [30.15, 7.73],
    ],
    eave: 12.36,
    rise: 5.04,
  },
  {
    base: [
      [0.12, -24.24],
      [7.1, -24.49],
      [7.49, -18.35],
      [0.34, -18.22],
    ],
    ridge: [
      [3.56, -22.62],
      [3.62, -19.6],
    ],
    eave: 12.51,
    rise: 3.03,
  },
];
function roofsAndChimneys(out, lod) {
  for (const roof of roofs) hipRoof(out, roof.base, roof.ridge, roof.eave, roof.eave + roof.rise);
  if (lod > 0) {
    for (const [x, z, y, w] of [
      [-10.2, -15.2, 15.7, 1.16],
      [4.04, -16.4, 15.35, 0.85],
      [19.22, -19.31, 15.35, 0.89],
      [25.55, 8.01, 16.76, 1.12],
      [12.73, 10.78, 15.63, 0.9],
      [19.21, 2.82, 15.15, 0.86],
    ]) {
      block(out, 'masonry', x - w / 2, x + w / 2, z - 0.44, z + 0.44, y - 0.67, y + 1.63, capBrick);
      block(out, 'trim', x - w * 0.6, x + w * 0.6, z - 0.54, z + 0.54, y + 1.6, y + 1.82, gutter);
      if (lod === 3) {
        for (const u of [-0.21, 0.21])
          block(
            out,
            'masonry',
            x + u - 0.12,
            x + u + 0.12,
            z - 0.14,
            z + 0.14,
            y + 1.78,
            y + 2.24,
            capBrick,
          );
      }
    }
  }
}
function sash(out, F, u, y, w, h, lod, { light = false } = {}) {
  // Lighter: one stone panel behind the glass in place of four frame pieces, sill and bars.
  if (light && lod > 1)
    fbox(out, 'trim', F, u - w / 2 - 0.14, u + w / 2 + 0.14, y - 0.16, y + h + 0.14, -0.02, 0.03, stone);
  opening(out, F, u, y, w, h, {
    head: 'flat',
    glassSlot: 'glass',
    frameSlot: 'trim',
    glass,
    frame: stone,
    mullionColor: frost,
    d: light ? 0.05 : 0.036,
    frameWidth: lod > 1 && !light ? 0.13 : 0,
    sill: lod > 1 && !light,
    mullions: lod >= 2 && !light ? 1 : 0,
    transoms: lod >= 2 && !light ? 2 : 0,
  });
}
function rangeWindows(out, ring, inside, lod) {
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % n]);
    if (F.length < 2.55) continue;
    if (!inside && F.length > 25 && F.normal[1] > 0.65) continue;
    const count = Math.max(1, Math.round(F.length / (inside ? 3.65 : 4.4)));
    const spacing = F.length / count;
    if (F.length > 4 && lod > 1)
      fbox(out, 'trim', F, 0, F.length, 11.94, 12.22, -0.055, 0.15, stone);
    const style = { light: inside && lod < 3 };
    for (let bay = 0; bay < count; bay++) {
      const u = (bay + 0.5) * spacing;
      sash(out, F, u, 8.7, 1.06, 1.83, lod, style);
      if (lod > 0) {
        sash(out, F, u, 5.0, 1.14, 2.12, lod, style);
        if (inside || lod > 1) sash(out, F, u, 1.6, 0.94, 1.58, lod, style);
      }
    }
  }
}
function dormer(out, x, z, y, sign, lod) {
  const outer = z + sign * 0.28;
  const inner = z - sign * 1.07;
  block(
    out,
    'trim',
    x - 0.62,
    x + 0.62,
    Math.min(outer, inner),
    Math.max(outer, inner),
    y,
    y + 1.13,
    stone,
  );
  gableRoof(out, 'slate', [x, inner], [x, outer], 1.3, y + 1.1, y + 1.62, slate, {
    overhang: 0.09,
    endSlot: 'trim',
    endColor: stone,
  });
  sash(out, facade([x, outer], [sign, 0]), 0, y + 0.1, 0.62, 0.86, lod);
}
function entrance(out, lod) {
  const entranceZ = 15.67;
  const F = facade([3.61, entranceZ], [1, 0]);
  opening(out, F, 0, d.base - 0.16, 2.65, 3.77, {
    head: 'round',
    glassSlot: 'gate',
    frameSlot: 'trim',
    glass: shadow,
    frame: stone,
    d: 0.14,
    frameWidth: lod > 0 ? 0.24 : 0,
    frameDepth: 0.21,
    sill: false,
  });
  for (const side of [-1, 1]) {
    const x = side * 1.86;
    fbox(out, 'trim', F, x - 0.26, x + 0.26, d.base, 4.92, -0.05, 0.31, stone);
    if (lod > 1) fbox(out, 'trim', F, x - 0.39, x + 0.39, d.base, d.base + 0.36, 0.0, 0.43, stone);
  }
  fbox(out, 'trim', F, -2.08, 2.08, 4.75, 5.11, 0.04, 0.49, stone);
  fbox(out, 'trim', F, -1.25, 1.25, 5.08, 7.54, 0.01, 0.24, stone);
  tri(out, 'trim', F.P(-1.46, 7.48, 0.27), F.P(1.46, 7.48, 0.27), F.P(0, 8.15, 0.27), stone);
  if (lod > 1) {
    fbox(out, 'trim', F, -0.93, 0.93, 5.43, 7.24, 0.21, 0.33, gutter);
    tri(out, 'trim', F.P(-0.56, 6.52, 0.38), F.P(0, 5.58, 0.38), F.P(0.56, 6.52, 0.38), frost);
    fbox(out, 'trim', F, -0.56, 0.56, 6.52, 6.94, 0.3, 0.385, frost);
  }
  for (const x of [8.0, 11.67, 15.33, 19, 22.8, 27.0, 31.3]) {
    sash(out, F, x - 3.61, 8.62, 1.15, 1.91, lod);
    if (lod > 0) sash(out, F, x - 3.61, 4.21, 1.14, 2.17, lod);
    if (lod > 1 && x > 10) sash(out, F, x - 3.61, 1.51, 0.84, 1.22, lod);
  }
  for (const x of [-6.17, -1.33]) {
    const plane = facade([x, 20.14], [1, 0]);
    for (const y of [2.04, 5.38, 8.64])
      if (lod > 0 || y > 8) sash(out, plane, 0, y, 1.1, 1.99, lod);
  }
  if (lod > 0) {
    dormer(out, -3.38, 18.7, 13.45, 1, lod);
    for (const x of [13.25, 17.66, 23.94, 28.34, 31.5]) dormer(out, x, 13.66, 13.09, 1, lod);
    if (lod > 1)
      for (const x of [-12, -6, 12.4, 17.8]) dormer(out, x, x < 0 ? -18.1 : -21.1, 13.28, -1, lod);
  }
}
function keep(out, lod) {
  const k = d.keep;
  const n = [18, 24, 32, 40][lod];
  const c = [k.x, k.z];
  const ring = (y, r, s = n) => radialRing(y, r, r, s, c);
  loft(
    out,
    'masonry',
    [
      ring(10.92, k.radius),
      ring(k.shaftTop - 0.48, k.radius),
      ring(k.shaftTop - 0.35, k.radius + 0.14),
      ring(k.shaftTop + 0.04, k.radius + 0.14),
    ],
    capBrick,
    { cap: false },
  );
  loft(
    out,
    'slate',
    [
      ring(k.shaftTop - 0.01, 5.73),
      ring(k.shaftTop + 0.24, 5.72),
      ring(20.38, 4.76),
      ring(21.75, 3.13),
      ring(23.37, 1.92),
      ring(k.lanternBase, 1.15),
    ],
    slate,
    { cap: false },
  );
  loft(
    out,
    'slate',
    [
      ring(k.lanternBase - 0.14, 1.26, 8),
      ring(k.lanternTop - 0.4, 1.26, 8),
      ring(k.lanternTop - 0.23, 1.43, 8),
      ring(k.lanternTop, 1.45, 8),
      ring(29.04, 0.89, 8),
      ring(k.finial - 0.72, 0.16, 8),
    ],
    slate,
    { cap: false },
  );
  loft(
    out,
    'trim',
    [
      ring(k.finial - 0.73, 0.12, 8),
      ring(k.finial - 0.48, 0.22, 8),
      ring(k.finial - 0.29, 0.12, 8),
      ring(k.finial, 0.035, 8),
    ],
    metal,
    { cap: false },
  );
  if (lod > 0) {
    for (let i = 0; i < 8; i++) {
      const a = (2 * Math.PI * i) / 8;
      const ca = Math.cos(a),
        sa = Math.sin(a);
      const tower = facade([k.x + 5.48 * ca, k.z + 5.48 * sa], [sa, -ca]);
      opening(out, tower, 0, 17.73, 0.39, 0.86, {
        glassSlot: 'glass',
        glass: shadow,
        frameWidth: 0,
        sill: false,
        d: 0.07,
      });
      if (lod > 1) {
        const lantern = facade([k.x + 1.166 * ca, k.z + 1.166 * sa], [sa, -ca]);
        sash(out, lantern, 0, 26.16, 0.38, 1.1, lod);
      }
    }
  }
  if (lod === 3) {
    for (let i = 0; i < 36; i++) {
      const a = (2 * Math.PI * i) / 36;
      const ca = Math.cos(a),
        sa = Math.sin(a);
      const F = facade([k.x + 5.51 * ca, k.z + 5.51 * sa], [sa, -ca]);
      fbox(out, 'masonry', F, -0.12, 0.12, 18.95, 19.13, 0, 0.1, brick);
    }
  }
}
// The outer bailey (Vorburg): three two-storey ranges round a court open to the castle, its gate
// tower, corner turrets, terraces and drawbridge. Plan from OpenStreetMap way 50660190 and its
// neighbours, in this model's frame; heights and openings from the story's photographs.
const V = plan.vorburg;
/** A roof face, turned to face up whichever way its points run. */
function slope(out, points, color, slot = 'slate') {
  const [a, b, c] = points;
  const up =
    (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) >= 0 ? points : [...points].reverse();
  for (let i = 1; i + 1 < up.length; i++) tri(out, slot, up[0], up[i], up[i + 1], color);
}
function baileyRoofs(out) {
  const at = (y) => ([x, z]) => [x, y, z];
  const [o1, o2, o3, o4] = V.roof.outer.map(at(V.eave - 0.12));
  const [i1, i2, i3, i4] = V.roof.inner.map(at(V.eave - 0.12));
  const [r1, r2, r3, r4] = V.roof.ridge.map(at(V.ridge));
  for (const face of [
    [o1, o2, r2, r1],
    [i1, i2, r2, r1],
    [o1, i1, r1],
    [o2, o3, r3, r2],
    [i2, i3, r3, r2],
    [o3, o4, r4, r3],
    [i3, i4, r4, r3],
    [o4, i4, r4],
  ])
    slope(out, face, greySlate);
}
function baileyDormer(out, wall, u, lod) {
  const F = facade([wall.P(0, 0, -0.42)[0], wall.P(0, 0, -0.42)[2]], wall.along);
  const y = V.eave + 0.42;
  fbox(out, 'trim', F, u - 0.55, u + 0.55, y - 0.3, y + 1.06, -1.5, 0, stone);
  const a = F.P(u, 0, -2.2),
    b = F.P(u, 0, 0.02);
  gableRoof(out, 'slate', [a[0], a[2]], [b[0], b[2]], 1.2, y + 1.04, y + 1.66, greySlate, {
    overhang: 0.12,
    endSlot: 'trim',
    endColor: stone,
  });
  sash(out, F, u, y - 0.02, 0.6, 0.92, lod > 2 ? lod : 1);
}
/** A wall's windows in two rows, with its dormers; `skip` [from, to] along it is left blank. */
function baileyWall(out, from, to, dormers, lod, { spacing = 3.7, skip, rows = [1.35, 4.62] } = {}) {
  const F = wallFace(from, to);
  const clear = (u) => !skip || u < skip[0] || u > skip[1];
  const count = Math.max(1, Math.round(F.length / spacing));
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) * F.length) / count;
    if (!clear(u)) continue;
    if (lod > 1) sash(out, F, u, rows[0], 1.0, 1.72, lod, { light: lod < 3 });
    sash(out, F, u, rows[1], 1.0, 1.42, lod, { light: lod < 3 });
  }
  if (lod > 1) {
    const spans = skip
      ? [
          [0, skip[0]],
          [skip[1], F.length],
        ]
      : [[0, F.length]];
    for (const [a, b] of spans)
      fbox(out, 'trim', F, a, b, V.eave - 0.32, V.eave - 0.08, -0.04, 0.2, stone);
  }
  for (const share of dormers) {
    const u = share * F.length;
    if (clear(u)) baileyDormer(out, F, u, lod);
  }
}
const spread = (n, from = 0, to = 1) =>
  Array.from({ length: n }, (_, i) => from + ((i + 0.5) * (to - from)) / n);
function turret(out, [x, z], lod) {
  const n = lod > 1 ? 12 : 8;
  const ring = (y, r) => radialRing(y, r, r, n, [x, z]);
  loft(
    out,
    'masonry',
    [ring(V.eave - 2.9, 0.18), ring(V.eave - 1.5, 0.98), ring(V.eave + 1.7, 0.98)],
    capBrick,
    { cap: false },
  );
  loft(out, 'slate', [ring(V.eave + 1.62, 1.24), ring(V.eave + 4.7, 0.05)], greySlate, {
    cap: false,
  });
}
function gateTower(out, lod) {
  const [x0, x1, z0, z1] = V.gate.box;
  const { eave, bell, lantern, dome, finial } = V.gate;
  const ring = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  extrude(out, 'footing', ring, d.wallFoot, 0.5, retaining, { top: false });
  extrude(out, 'masonry', ring, 0.48, eave, brick, { top: false });
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  const square = (y, k, pad = 0) => [
    [cx - ((x1 - x0) / 2) * k - pad, y, cz - ((z1 - z0) / 2) * k - pad],
    [cx + ((x1 - x0) / 2) * k + pad, y, cz - ((z1 - z0) / 2) * k - pad],
    [cx + ((x1 - x0) / 2) * k + pad, y, cz + ((z1 - z0) / 2) * k + pad],
    [cx - ((x1 - x0) / 2) * k - pad, y, cz + ((z1 - z0) / 2) * k + pad],
  ];
  const stages = [
    square(eave - 0.1, 1, 0.45),
    square(eave + (bell - eave) * 0.42, 0.8),
    square(bell, 0.52),
  ];
  for (let i = 0; i + 1 < stages.length; i++)
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4;
      slope(out, [stages[i][k], stages[i][m], stages[i + 1][m], stages[i + 1][k]], slate);
    }
  slope(out, stages.at(-1), slate);
  const n = lod > 0 ? 8 : 4;
  const round = (y, r) => radialRing(y, r, r, n, [cx, cz]);
  loft(
    out,
    'slate',
    [
      round(bell - 0.05, 1.12),
      round(lantern - 0.3, 0.98),
      round(lantern, 1.5),
      round(lantern + (dome - lantern) * 0.45, 1.42),
      round(dome - 0.35, 0.5),
      round(dome, 0.3),
    ],
    slate,
    { cap: false },
  );
  loft(out, 'trim', [round(dome - 0.05, 0.2), round(dome + 0.5, 0.26), round(finial, 0.03)], metal, {
    cap: false,
  });
  if (lod === 0) return;
  // West front: the arch in its stone surround, the arms above it, the upper window, the clock.
  const F = wallFace([x0, z0], [x0, z1]);
  const mid = F.length / 2;
  opening(out, F, mid, 0.42, 2.7, 3.55, {
    head: 'round',
    glassSlot: 'gate',
    frameSlot: 'trim',
    glass: shadow,
    frame: stone,
    d: 0.12,
    frameWidth: 0.42,
    frameDepth: 0.26,
    sill: false,
  });
  const B = wallFace([x1, z1], [x1, z0]);
  opening(out, B, B.length / 2, 0.42, 2.7, 3.55, {
    head: 'round',
    glassSlot: 'gate',
    frameSlot: 'trim',
    glass: shadow,
    frame: stone,
    d: 0.12,
    frameWidth: 0.3,
    sill: false,
  });
  fbox(out, 'trim', F, 0.7, F.length - 0.7, 4.72, 6.28, -0.03, 0.16, stone);
  sash(out, F, mid, 9.5, 1.2, 1.95, lod);
  sash(out, B, B.length / 2, 9.5, 1.2, 1.95, lod);
  fbox(out, 'trim', F, mid - 0.8, mid + 0.8, eave - 0.1, eave + 2.3, -0.7, 0.2, stone);
  if (lod > 1) {
    sash(out, facade([x0 - 0.2, z0], [0, 1]), mid, eave + 0.45, 0.8, 1.35, 1);
    // The clock hangs in front of the lantern, over the dormer.
    fbox(out, 'trim', F, mid - 0.8, mid + 0.8, bell + 0.35, lantern - 0.1, -3.62, -3.48, metal);
    for (const u of [0.18, F.length - 0.18])
      fbox(out, 'trim', F, u - 0.2, u + 0.2, 0.5, eave - 0.2, -0.03, 0.07, stone);
  }
}
function drawbridge(out) {
  const { x, z, half, head } = V.drawbridge;
  for (const s of [-1, 1])
    block(out, 'gate', x - 0.28, x + 0.28, z + s * half - 0.28, z + s * half + 0.28, 0.2, head, white);
  block(out, 'gate', x - 0.32, x + 0.32, z - half - 0.5, z + half + 0.5, head - 0.62, head, white);
    for (const s of [-1, 1]) {
      const F = facade([x - 2.9, z + s * half + 0.12], [1, 0]);
      const rise = (u) => head + 0.35 + (u - 2.9) * 0.24;
      const q = (u, y, t) => F.P(u, y, t);
      for (const t of [0, -0.24]) {
        const face = [q(0, rise(0) - 0.14, t), q(5.8, rise(5.8) - 0.14, t), q(5.8, rise(5.8) + 0.14, t)];
        const rest = [face[0], face[2], q(0, rise(0) + 0.14, t)];
        for (const [a, b, c] of [face, rest]) t === 0 ? tri(out, 'gate', a, b, c, white) : tri(out, 'gate', a, c, b, white);
      }
      const top = [q(0, rise(0) + 0.14, 0), q(5.8, rise(5.8) + 0.14, 0), q(5.8, rise(5.8) + 0.14, -0.24), q(0, rise(0) + 0.14, -0.24)];
      tri(out, 'gate', top[0], top[1], top[2], white);
      tri(out, 'gate', top[0], top[2], top[3], white);
    }
}
function railing(out, a, b, y, lod) {
  if (lod < 2) return;
  const F = wallFace(a, b);
  fbox(out, 'footing', F, 0, F.length, y - 0.02, y + 0.24, -0.16, 0.16, retaining);
  fbox(out, 'gate', F, 0, F.length, y + 0.94, y + 1.02, -0.04, 0.04, iron);
  const posts = Math.max(1, Math.round(F.length / (lod === 3 ? 0.9 : 2.7)));
  for (let i = 0; i <= posts; i++) {
    const u = (i / posts) * F.length;
    fbox(out, 'gate', F, u - 0.05, u + 0.05, y + 0.2, y + 0.96, -0.05, 0.05, iron);
  }
}
function parasol(out, x, z, size, y) {
  const h = size / 2;
  const corners = [
    [x - h, y, z - h],
    [x + h, y, z - h],
    [x + h, y, z + h],
    [x - h, y, z + h],
  ];
  const apex = [x, y + 0.95, z];
  for (let k = 0; k < 4; k++) {
    const [a, b] = [corners[k], corners[(k + 1) % 4]];
    tri(out, 'gate', b, a, apex, white);
    tri(out, 'gate', a, b, [x, y + 0.02, z], white);
  }
  block(out, 'gate', x - 0.06, x + 0.06, z - 0.06, z + 0.06, y - 2.4, y + 0.1, iron);
}
function guardHut(out, at, lod) {
  const { radius: r, wall, dome } = V.guardHuts;
  const n = lod > 1 ? 12 : 6;
  const ring = (y, k) => radialRing(y, r * k, r * k, n, at);
  loft(out, 'masonry', [ring(d.wallFoot, 1), ring(wall, 1)], brick, { cap: false });
  loft(
    out,
    'gate',
    [ring(wall - 0.05, 1.2), ring(wall + 0.75, 0.98), ring(wall + 1.35, 0.6), ring(dome, 0.06)],
    zinc,
    { cap: false },
  );
}
function vorburg(out, lod) {
  if (lod > 0) extrude(out, 'footing', V.ring, d.wallFoot, 0.5, brick, { top: false });
  extrude(out, 'masonry', V.ring, lod > 0 ? 0.48 : d.wallFoot, V.eave, brick, { top: false });
  baileyRoofs(out);
  gateTower(out, lod);
  if (lod === 0) return; // the skyline level holds 1,000 triangles
  for (const at of V.turrets) turret(out, at, lod);
  for (const [x, z] of V.chimneys) {
    block(out, 'masonry', x - 0.55, x + 0.55, z - 0.45, z + 0.45, V.ridge - 1.5, V.ridge + 1.5, capBrick);
    if (lod > 1)
      block(out, 'trim', x - 0.64, x + 0.64, z - 0.54, z + 0.54, V.ridge + 1.46, V.ridge + 1.64, gutter);
  }
  for (const { ring, foot, top, floor } of V.terraces) {
    extrude(out, 'footing', ring, foot, top, retaining, { top: false });
    const flat = earcut(ring.flat());
    for (let i = 0; i < flat.length; i += 3) {
      const [a, b, c] = flat.slice(i, i + 3).map((k) => [ring[k][0], top, ring[k][1]]);
      slope(out, [a, b, c], rgb(floor), 'trim');
    }
  }
  const [dx0, dx1, dz0, dz1] = V.deck.box;
  block(out, 'gate', dx0, dx1, dz0, dz1, V.deck.top - 0.35, V.deck.top, deckWood);
  drawbridge(out);
  for (const at of V.guardHuts.at) guardHut(out, at, lod);
  const [nw, nwIn, swIn, seIn, neIn, ne, se, sw] = V.ring;
  const gate = V.gate.box;
  baileyWall(out, nw, sw, [...spread(4, 0.02, 0.36), ...spread(5, 0.54, 0.98)], lod, {
    skip: [gate[2] - nw[1] - 0.2, gate[3] - nw[1] + 0.2],
    spacing: 3.6,
  });
  baileyWall(out, sw, se, spread(11, 0.03, 0.97), lod, { spacing: 4.0 });
  baileyWall(out, se, ne, [], lod, { spacing: 5.2 });
  baileyWall(out, neIn, seIn, spread(3, 0.1, 0.9), lod, { spacing: 4.1 });
  baileyWall(out, swIn, nwIn, spread(2, 0.45, 0.95), lod, {
    skip: [swIn[1] - gate[3] - 0.2, swIn[1] - gate[2] + 0.2],
    spacing: 4.1,
  });
  baileyWall(out, seIn, swIn, spread(5, 0.05, 0.95), lod, { spacing: 4.2 });
  for (const [x, z] of V.deck.parasols) parasol(out, x, z, V.deck.parasol, V.deck.top + 2.4);
  for (const [a, b, y] of V.railings) railing(out, a, b, y, lod);
  if (lod === 3)
    for (const [x, z] of V.topiary) {
      block(out, 'gate', x - 0.3, x + 0.3, z - 0.3, z + 0.3, 0.1, 0.6, deckWood);
      loft(
        out,
        'gate',
        [radialRing(0.58, 0.48, 0.48, 6, [x, z]), radialRing(1.9, 0.04, 0.04, 6, [x, z])],
        topiary,
        { cap: false },
      );
    }
}
function build(out, lod) {
  extrude(out, 'footing', outline, d.wallFoot, d.base, brick, { holes: [courtyard], top: false });
  extrude(out, 'masonry', outline, d.base - 0.02, d.mainEave, brick, {
    holes: [courtyard],
    top: false,
  });
  coverCourtyardRanges(out, d.mainEave - 0.012);
  roofsAndChimneys(out, lod);
  keep(out, lod);
  entrance(out, lod);
  vorburg(out, lod);
  if (lod > 0) {
    rangeWindows(out, outwardRing(outline), false, lod);
    rangeWindows(out, outwardRing(courtyard).reverse(), true, lod);
  }
}
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
const recipe = 'anholt-castle-model.mjs';
const camera = [-33, 36, 75];
const lookAt = [5, 9.8, -1];
export const model = {
  id: plan.model,
  key: plan.model,
  cell: plan.cell,
  recipe,
  title: plan.title,
  wikidataId: plan.wikidataId,
  category: 'castle',
  surfaces,
  build: closeup,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'mapped-footprint',
  groundContactBasis: frame.terrainContact.basis,
  brief:
    'Wasserburg Anholt: the Hauptburg, four brick ranges round a courtyard with the circular medieval Dicke Turm, and the outer bailey with its gate tower, drawbridge and terraces.',
  camera,
  lookAt,
  sunDirection: [-22, 35, 26],
  mediumFiContext: {
    scale: 1,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  buildingCutout: {
    outline,
    outlines: [outline, ...V.cutouts],
    minimumCoverage: 0.6,
    basis:
      'Outer ring of the current Hauptburg footprint, whose mapped inner courtyard the model retains, and the outer bailey ranges and low terraces the model rebuilds.',
  },
  embeddedCanonicalGraphs: Object.values(surfaces).flatMap(({ graph }) => graph ?? []),
  recipeDependencies: [
    'place-recipe-kit.mjs',
    'polygon-triangulation.mjs',
    'authored-structure-mesh.mjs',
  ],
  sourceDocuments: plan.requiredSourceDocuments,
  progressLedger: 'qualla-004.PROGRESS.md',
  qaCameras: [
    { name: 'dicke-turm-and-entrance-ranges', position: camera, lookAt },
    { name: 'courtyard-and-four-ranges', position: [29, 70, 38], lookAt: [4, 6, 0] },
    { name: 'slate-roof-and-domed-keep', position: [-42, 27, -65], lookAt: [3, 13, -1] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'anholt-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: 'content/worldgen/source/places/' + plan.cell + '/' + plan.model + '/models/' + recipe,
    level: 'skyline',
    export: 'skyline',
    errorMeters: 1.48,
    surfaces,
    authoredLevels: {
      district: { export: 'district', errorMeters: 0.62, surfaces },
      street: { export: 'street', errorMeters: 0.22, surfaces },
      closeup: { export: 'closeup', errorMeters: 0.07, surfaces },
    },
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original mesh under repository license. © OpenStreetMap contributors. Mapzen open elevation.',
};
