import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.91 },
  glazed: { slot: 'wall', graph: 'brick_glazed', roughness: 0.75 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.72 },
  paint: { slot: 'door', graph: 'metal_painted', roughness: 0.77 },
};
const c = palette({
  red: '8c574e',
  russet: '98594f',
  brown: '876052',
  glaze: '544a48',
  glazeDark: '403b3b',
  lime: 'e1dcd1',
  limeDeep: 'cbd0ce',
  sand: 'c3af8d',
  sandShadow: '9d8667',
  sandLight: 'd0bda3',
  patina: '7db9b0',
  patinaDark: '6da197',
  sill: '7f8175',
  glass: '445963',
  shadow: '39464a',
  white: 'dfded3',
  iron: '414748',
  rail: '686e69',
  gold: 'c4a44c',
  goldShade: 'a67e33',
  goldLight: 'e2c976',
  blue: '384b70',
  paper: 'ccc7ad',
  oak: '50504c',
});
const {
  axes: { along, cross },
  plan,
  corners,
  base,
  grade,
} = site;
const shaft = corners.map((i) => plan[i]);
const sign = areaSign(shaft);
const [north, east, south, west] = shaft.map((p, i) => edge(p, shaft[(i + 1) % 4], sign));
const transform = ([x, y, z]) => [x * along[0] + z * cross[0], y, x * along[1] + z * cross[1]];
const orient = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((key) => [
      key,
      (slot, ref, vertices, normal, uv, tint) => {
        const axis = Math.abs(normal[0]) > 0.5 ? cross : along;
        const texture =
          slot === 'brick' ? ([x, y, z]) => [(x * axis[0] + z * axis[1]) * 0.62, y] : uv;
        out[key](slot, ref, vertices.map(transform), transform(normal), texture, tint);
      },
    ]),
  );
const crownBase = 33.5;

function fill(out, slot, w, outer, depth, tint, hole) {
  const points = hole ? [...outer, ...hole] : outer;
  const triangles = earcut(points.flat(), hole ? [outer.length] : undefined);
  for (let i = 0; i < triangles.length; i += 3)
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((j) => w.p(...points[j], depth)),
      w.normal,
      tint,
    );
}
function window(
  out,
  w,
  u,
  y,
  width,
  height,
  lod,
  { d = 0.05, reveal = true, rows = 3, columns = 3 } = {},
) {
  const a = u - width / 2,
    b = u + width / 2;
  if (lod === 0) {
    panel(out, 'paint', w, a, b, y, y + height, d, c.glass);
    if (width > 1.05)
      panel(out, 'stone', w, a - 0.034, b + 0.034, y - 0.044, y + 0.04, d + 0.009, c.white);
    return;
  }
  if (reveal)
    panel(
      out,
      'stone',
      w,
      a - 0.06,
      b + 0.06,
      y - 0.046,
      y + height + 0.065,
      d - 0.017,
      c.sandShadow,
    );
  panel(out, 'paint', w, a, b, y, y + height, d, c.glass);
  panel(out, 'stone', w, a - 0.03, b + 0.03, y - 0.047, y + 0.034, d + 0.009, c.white);
  panel(
    out,
    'stone',
    w,
    a - 0.024,
    b + 0.024,
    y + height - 0.04,
    y + height + 0.029,
    d + 0.009,
    c.white,
  );
  for (const x of [a, b])
    panel(out, 'stone', w, x - 0.029, x + 0.029, y, y + height, d + 0.009, c.white);
  for (let i = 1; i < columns; i++) {
    const x = mix(a, b, i / columns);
    panel(out, 'stone', w, x - 0.019, x + 0.019, y, y + height, d + 0.021, c.white);
  }
  if (lod < 2) return;
  for (let i = 1; i < rows; i++) {
    const yy = y + (height * i) / rows;
    panel(out, 'stone', w, a, b, yy - 0.018, yy + 0.018, d + 0.027, c.white);
  }
}
function rail(out, w, u, y, width, d, lod) {
  const a = u - width / 2,
    b = u + width / 2;
  const p = (x, h, depth) => w.p(x, y + h, depth);
  face(
    out,
    'glazed',
    [p(a, -0.21, 0), p(b, -0.21, 0), p(b, -0.21, d), p(a, -0.21, d)],
    up,
    c.glaze,
  );
  face(
    out,
    'glazed',
    [p(a, -0.37, d), p(b, -0.37, d), p(b, -0.21, d), p(a, -0.21, d)],
    w.normal,
    c.glazeDark,
  );
  if (lod === 0) return;
  beam(out, 'paint', p(a, 0.67, d), p(b, 0.67, d), 0.054, 0.054, c.rail);
  beam(out, 'paint', p(a, -0.14, d), p(b, -0.14, d), 0.044, 0.044, c.rail);
  const count = lod === 1 ? 3 : 7;
  for (let k = 0; k < count; k++) {
    const u = mix(a, b, k / (count - 1));
    const w0 = lod === 1 ? 0.046 : 0.028;
    panel(out, 'paint', w, u - w0, u + w0, y - 0.11, y + 0.67, d, c.rail);
  }
  for (const x of [a, b]) beam(out, 'paint', p(x, 0.67, 0), p(x, 0.67, d), 0.049, 0.049, c.rail);
}
function footing(out, lod) {
  for (const [i, a] of plan.entries()) {
    const j = (i + 1) % plan.length,
      b = plan[j],
      w = edge(a, b, sign);
    face(out, 'plaster', [at(a, base), at(b, base), at(b, 2.15), at(a, 2.15)], w.normal, c.lime);
    face(
      out,
      'stone',
      [
        w.p(0, base, 0.012),
        w.p(w.length, base, 0.012),
        w.p(w.length, grade[j] + 0.23, 0.012),
        w.p(0, grade[i] + 0.23, 0.012),
      ],
      w.normal,
      c.limeDeep,
    );
    panel(out, 'copper', w, 0, w.length, 2.13, 2.26, 0.066, c.patinaDark);
  }
  for (const [i, w] of [north, east, south, west].entries()) {
    panel(
      out,
      'brick',
      w,
      0,
      w.length,
      2.21,
      crownBase + 0.064,
      0,
      i === 1 ? c.brown : i === 2 ? c.russet : c.red,
    );
  }
  const u = west.length * 0.58;
  panel(out, 'paint', west, u - 1.59, u + 1.59, 0.17, 2.69, 0.042, c.oak);
  for (const x of [u - 1.73, u + 1.73]) {
    panel(out, 'stone', west, x - 0.15, x + 0.15, 0.15, 2.98, 0.08, c.sandLight);
    panel(out, 'stone', west, x - 0.185, x + 0.185, 2.68, 2.96, 0.092, c.sand);
  }
  panel(out, 'stone', west, u - 1.92, u + 1.92, 2.65, 2.96, 0.12, c.sandLight);
  panel(out, 'stone', west, u - 1.8, u + 1.8, -0.04, 0.2, 0.18, c.sill);
  for (const [i, y] of [-0.24, -0.09, 0.064].entries()) {
    const x = u - 1.81 + i * 0.058,
      z = u + 1.81 - i * 0.058,
      d = 0.14 + (3 - i) * 0.218;
    face(
      out,
      'stone',
      [west.p(x, y, 0.115), west.p(z, y, 0.115), west.p(z, y, d), west.p(x, y, d)],
      up,
      c.sill,
    );
    panel(out, 'stone', west, x, z, y - 0.151, y, d, c.limeDeep);
  }
  if (lod > 0) {
    for (const t of [-0.48, 0, 0.48])
      panel(out, 'paint', west, u + t - 0.028, u + t + 0.028, 0.17, 2.65, 0.081, c.shadow);
    panel(out, 'paint', west, u - 1.52, u + 1.52, 2.2, 2.27, 0.084, c.shadow);
  }
  const reliefU = west.length * 0.51,
    reliefLow = 4.72;
  panel(
    out,
    'stone',
    west,
    reliefU - 2.53,
    reliefU + 2.53,
    reliefLow,
    reliefLow + 4.08,
    0.03,
    c.sand,
  );
  panel(
    out,
    'copper',
    west,
    reliefU - 2.61,
    reliefU + 2.61,
    reliefLow + 4.02,
    reliefLow + 4.17,
    0.11,
    c.patina,
  );
  if (lod > 0)
    for (const [i, t] of [-1.83, -0.65, 0.65, 1.83].entries()) {
      const s = reliefU + t;
      panel(
        out,
        'stone',
        west,
        s - 0.32,
        s + 0.32,
        reliefLow + 1.8,
        reliefLow + 3.15,
        0.075,
        i % 2 ? c.sandShadow : c.sandLight,
      );
      panel(
        out,
        'stone',
        west,
        s - 0.18,
        s + 0.18,
        reliefLow + 3.05,
        reliefLow + 3.55,
        0.098,
        c.sandLight,
      );
      panel(
        out,
        'stone',
        west,
        s - 0.44,
        s + 0.44,
        reliefLow + 1.54,
        reliefLow + 1.8,
        0.099,
        c.sandShadow,
      );
      if (lod > 1)
        for (const j of [0, 1, 2, 3])
          panel(
            out,
            'stone',
            west,
            s - 0.35,
            s + 0.35,
            reliefLow + 0.55 + j * 0.18,
            reliefLow + 0.6 + j * 0.18,
            0.062,
            c.sandShadow,
          );
    }
}
function band(out, w, u0, u1, y, lod, count) {
  panel(out, 'stone', w, u0, u1, y, y + 1.42, 0.025, c.sand);
  panel(
    out,
    'stone',
    w,
    u0 - 0.07,
    Math.min(u1 + 0.07, w.length + 0.017),
    y - 0.11,
    y + 0.08,
    0.12,
    c.sandShadow,
  );
  panel(
    out,
    'stone',
    w,
    u0 - 0.11,
    Math.min(u1 + 0.08, w.length + 0.016),
    y + 1.4,
    y + 1.54,
    0.13,
    c.sandShadow,
  );
  panel(
    out,
    'copper',
    w,
    u0 - 0.12,
    Math.min(u1 + 0.1, w.length + 0.021),
    y + 1.53,
    y + 1.6,
    0.145,
    c.patinaDark,
  );
  for (let i = 0; i < count; i++)
    window(
      out,
      w,
      mix(u0, u1, (i + 0.5) / count),
      y + 0.18,
      Math.min(0.88, ((u1 - u0) * 0.71) / count),
      1.02,
      lod,
      { d: 0.062, rows: 4, columns: 4 },
    );
}
function brickTower(out, lod) {
  const lo = 17.48,
    hi = 26.3;
  band(out, west, 0, west.length * 0.82, lo, lod, 6);
  band(out, south, south.length * 0.07, south.length, lo, lod, 4);
  band(out, east, 0, east.length, lo, lod, 7);
  band(out, north, north.length * 0.54, north.length, lo, lod, 3);
  band(out, west, 0, west.length * 0.74, hi, lod, 5);
  band(out, south, south.length * 0.17, south.length, hi, lod, 3);
  band(out, east, east.length * 0.27, east.length, hi, lod, 5);
  band(out, north, 0, north.length * 0.67, hi, lod, 4);
  const sideSlots = [
    [east, 0.23, [6.17, 10.6, 14.9, 20.1, 23.3, 29.2]],
    [south, 0.5, [5.9, 9.18, 12.37, 22.8]],
    [north, 0.61, [7.42, 13.1, 23.22, 28.43]],
    [west, 0.91, [14.22, 23.6]],
  ];
  for (const [w, t, ys] of sideSlots)
    for (const [i, y] of ys.entries()) {
      if (lod === 0 && i % 2 === 1) continue;
      window(out, w, w.length * t, y, 0.58, 0.68, lod, { columns: 2 });
      if (lod > 1 && w === south && y < 13)
        window(out, w, w.length * t + 0.83, y, 0.48, 0.65, lod, { columns: 2 });
    }
}
function digit(out, w, cx, cy, mark, size) {
  const strokes = {
    0: [0, 1, 2, 3, 4, 5],
    1: [1, 2],
    2: [0, 1, 6, 4, 3],
    3: [0, 1, 6, 2, 3],
    4: [5, 6, 1, 2],
    5: [0, 5, 6, 2, 3],
    6: [0, 5, 6, 4, 2, 3],
    7: [0, 1, 2],
    8: [0, 1, 2, 3, 4, 5, 6],
    9: [0, 1, 2, 3, 5, 6],
  };
  const points = [
    [-0.33, 0.5],
    [0.33, 0.5],
    [0.33, 0],
    [0.33, -0.5],
    [-0.33, -0.5],
    [-0.33, 0],
  ];
  const pairs = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 0],
    [5, 2],
  ];
  const shapes = String(mark).split('').map(Number);
  for (const [i, digit] of shapes.entries())
    for (const j of strokes[digit]) {
      const x = cx + (i - (shapes.length - 1) * 0.5) * size * 0.82;
      const [start, end] = pairs[j].map((k) =>
        w.p(x + points[k][0] * size, cy + points[k][1] * size, 0.083),
      );
      beam(out, 'paint', start, end, size * 0.105, 0.041, c.iron);
    }
}
function clockAndSundial(out, lod) {
  const w = north,
    u = w.length * 0.5,
    y = 31.29,
    r = 1.92;
  panel(out, 'paint', w, u - 2.55, u + 2.55, 28.64, 33.86, 0.042, c.gold);
  const dialSides = lod < 2 ? 12 : 24;
  const dial = Array.from({ length: dialSides }, (_, i) => {
    const a = (2 * Math.PI * i) / dialSides;
    return [u + 2.01 * Math.cos(a), y + 2.01 * Math.sin(a)];
  });
  fill(out, 'paint', w, dial, 0.061, c.goldLight);
  panel(out, 'copper', w, u - 2.64, u + 2.64, 33.86, 34.05, 0.13, c.patina);
  panel(out, 'paint', w, u - 1.91, u + 1.91, 29.06, 29.84, 0.069, c.goldShade);
  if (lod > 0)
    for (const t of [-2.16, 2.16])
      panel(out, 'paint', w, u + t - 0.105, u + t + 0.105, 29.0, 33.63, 0.095, c.goldLight);
  for (const [dx, dy] of [
    [-1.45, -0.1],
    [0.2, -1.23],
  ])
    if (lod === 0)
      fill(
        out,
        'paint',
        w,
        [
          [u - 0.055, y],
          [u + 0.055, y],
          [u + dx + 0.055, y + dy],
          [u + dx - 0.055, y + dy],
        ],
        0.104,
        c.iron,
      );
    else beam(out, 'paint', w.p(u, y, 0.104), w.p(u + dx, y + dy, 0.104), 0.095, 0.062, c.iron);
  const count = lod === 0 ? 4 : 12;
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count,
      marks = [1.83, 1.98].map((radius) =>
        w.p(u + radius * Math.sin(a), y + radius * Math.cos(a), 0.092),
      );
    if (lod > 1)
      digit(out, w, u + (r - 0.27) * Math.sin(a), y + (r - 0.27) * Math.cos(a), i || 12, 0.31);
    else if (lod > 0) beam(out, 'paint', ...marks, 0.092, 0.045, c.iron);
    else {
      const x = u + r * Math.sin(a),
        t = y + r * Math.cos(a);
      panel(out, 'paint', w, x - 0.05, x + 0.05, t - 0.05, t + 0.05, 0.089, c.iron);
    }
  }
  const sw = south,
    su = sw.length * 0.6,
    sy = 15.28,
    half = 1.43;
  panel(out, 'paint', sw, su - half - 0.36, su + half + 0.36, sy - 1.85, sy + 1.85, 0.038, c.blue);
  panel(out, 'stone', sw, su - half, su + half, sy - 1.55, sy + 1.52, 0.051, c.paper);
  if (lod > 0) {
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const y = sy + mix(-1.47, 1.47, j / 3),
          z = su + s * 1.61;
        fill(
          out,
          'paint',
          sw,
          [
            [z - 0.076, y],
            [z, y - 0.076],
            [z + 0.076, y],
            [z, y + 0.076],
          ],
          0.058,
          c.gold,
        );
      }
    for (let j = 0; j < 11; j++) {
      const u = mix(su - 1.27, su + 1.27, j / 10);
      beam(
        out,
        'paint',
        sw.p(su, sy + 0.86, 0.061),
        sw.p(u, sy - 1.29, 0.061),
        0.03,
        0.026,
        c.goldShade,
      );
    }
    beam(out, 'paint', sw.p(su, sy + 0.75, 0.074), sw.p(su, sy + 0.19, 0.56), 0.063, 0.064, c.iron);
  }
  window(out, sw, su, sy - 2.67, 0.71, 0.62, lod, { columns: 3, d: 0.055 });
}
function arch(u, spring, r, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [u + r * Math.cos(a), spring + r * Math.sin(a)];
  });
}
function arches(out, lod) {
  const bayCount = 5;
  const n = [6, 10, 16, 22][lod];
  const heights = site.crownHeights;
  const width = (east.length + west.length) / 2 / bayCount;
  const radius = width * 0.495;
  // Equal-length east and west projections keep each barrel independently closed at both gables.
  const walls = [
    east,
    { normal: west.normal, p: (u, y, d = 0) => west.p(west.length - u, y, d), length: west.length },
  ];
  for (const [i, top] of heights.entries()) {
    const spring = top - radius;
    const frontProfile = arch((i + 0.5) * width, spring, radius, n);
    for (const [side, w] of walls.entries()) {
      const u = ((i + 0.5) * w.length) / bayCount;
      const r = (w.length / bayCount) * 0.499,
        opening = r * 0.59;
      const frame = arch(u, top - r, r, n);
      const inset = arch(u, top - r, opening, n);
      const lip = [...frame, [u - r, crownBase], [u + r, crownBase]];
      const cavity = [...inset, [u - opening, 37.22], [u + opening, 37.22]];
      fill(out, 'glazed', w, lip, 0, side ? c.glazeDark : c.glaze, cavity);
      fill(out, 'stone', w, cavity, -0.37, side ? c.sandShadow : c.sand);
      for (const [j, a] of cavity.entries()) {
        const b = cavity[(j + 1) % cavity.length];
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
        const v = w.p(0.1, 0, 0),
          q = w.p(0, 0, 0);
        const target = [(q[0] - v[0]) * dy, dx, (q[2] - v[2]) * dy];
        face(
          out,
          'stone',
          [w.p(...a, 0), w.p(...b, 0), w.p(...b, -0.37), w.p(...a, -0.37)],
          target,
          c.sandShadow,
        );
      }
      if (lod > 0) {
        panel(
          out,
          'paint',
          w,
          u - opening * 0.68,
          u + opening * 0.68,
          top - r - 0.73,
          top - r - 0.13,
          -0.31,
          c.shadow,
        );
      }
      panel(out, 'copper', w, u - opening - 0.06, u + opening + 0.06, 37.1, 37.34, 0.091, c.patina);
      panel(out, 'stone', w, u - opening, u + opening, 35.5, 37.1, 0.043, c.sandLight);
      if (lod > 0)
        for (const j of [-0.78, 0, 0.78])
          panel(
            out,
            'stone',
            w,
            u + opening * j - 0.051,
            u + opening * j + 0.052,
            35.58,
            37.07,
            0.063,
            c.sandShadow,
          );
      window(out, w, u, 34.2, opening * 2, 1.32, lod, { columns: 4, rows: 4, d: 0.052 });
      if (i > 0 && i < 4) rail(out, w, u, 34.16, opening * 1.95, 0.33, lod);
      else panel(out, 'stone', w, u - opening, u + opening, 32.59, 34.13, 0.028, c.sand);
    }
    const edgePoint = (w, [z, y]) => w.p(((z / width) * w.length) / bayCount, y);
    const lowerLeft = [(i + 0.005) * width, crownBase],
      lowerRight = [(i + 0.995) * width, crownBase];
    const physical = [...frontProfile, lowerLeft, lowerRight];
    for (let j = 0; j < physical.length - 1; j++) {
      const a = physical[j],
        b = physical[j + 1];
      const e = [
        edgePoint(walls[0], a),
        edgePoint(walls[0], b),
        edgePoint(walls[1], b),
        edgePoint(walls[1], a),
      ];
      const desired = j < n ? up : j === n ? [0, 0, -1] : [0, -1, 0];
      face(out, j === n + 1 ? 'glazed' : 'copper', e, desired, j % 2 ? c.patina : c.patinaDark);
    }
    const a = physical.at(-1),
      b = physical[0];
    face(
      out,
      'copper',
      [
        edgePoint(walls[0], a),
        edgePoint(walls[0], b),
        edgePoint(walls[1], b),
        edgePoint(walls[1], a),
      ],
      [0, 0, 1],
      c.patinaDark,
    );
  }
  cap(out, 'glazed', shaft, crownBase, c.glaze);
  for (const w of [north, south]) {
    panel(out, 'glazed', w, 0, w.length, crownBase, 36.28, 0, c.glaze);
    panel(out, 'stone', w, w.length * 0.14, w.length * 0.86, 34.05, 35.73, 0.029, c.sand);
    panel(out, 'copper', w, w.length * 0.13, w.length * 0.87, 34.0, 34.14, 0.083, c.patina);
    for (const f of [0.25, 0.5, 0.75])
      window(out, w, w.length * f, 34.22, 1.28, 1.3, lod, { columns: 4, d: 0.062 });
  }
}
function build(out, lod) {
  const o = orient(out);
  footing(o, lod);
  brickTower(o, lod);
  arches(o, lod);
  clockAndSundial(o, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
