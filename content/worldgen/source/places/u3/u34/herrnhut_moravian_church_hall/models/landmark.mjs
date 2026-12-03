import {
  beam,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  block,
  edge,
  face,
  mix,
  palette,
  panel,
  rect,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  cut: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.81 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.69 },
  painted: { slot: 'door', graph: 'metal_painted', roughness: 0.79 },
};
const c = palette({
  white: 'e9e7de',
  side: 'e4e2da',
  shadow: 'cccfc8',
  cornice: 'dadbd2',
  trim: 'f2f1e9',
  base: '93938a',
  sill: 'aba69b',
  glass: '46565b',
  deep: '303b3e',
  whiteOak: 'dce1de',
  tile: 'b36349',
  tileUpper: 'ad614b',
  tileShade: 'ac5b42',
  slate: '50545a',
  copper: '6a9990',
  copperShade: '55847e',
  black: '30332e',
  gold: 'c3a45b',
  wale: '969b99',
});
const {
  plan,
  base,
  grade,
  axes: { along, cross },
} = site;
const sign = areaSign(plan);
const eave = 9.13;
const wingEave = 5.98;
const mainLeft = [plan[8][0], plan[0][1]];
const main = [mainLeft, plan[1], plan[2], plan[3]];
const northWing = [plan[0], mainLeft, plan[8], plan[9]];
const street = edge(plan[1], plan[2], sign);
const courtyard = edge(plan[7], plan[8], sign);
const transform = ([x, y, z]) => [x * along[0] + z * cross[0], y, x * along[1] + z * cross[1]];
const orient = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((key) => [
      key,
      (slot, ref, points, normal, uv, tint) =>
        out[key](slot, ref, points.map(transform), transform(normal), uv, tint),
    ]),
  );

function filled(out, w, slot, shape, d, tint) {
  const triangles = earcut(shape.flat());
  for (let i = 0; i < triangles.length; i += 3)
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((j) => w.p(...shape[j], d)),
      w.normal,
      tint,
    );
}
function head(x, y, w, r, steps) {
  const h = w / 2;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / steps);
    return [x + h * Math.cos(a), y + r * Math.sin(a)];
  });
}
function window(
  out,
  w,
  x,
  wide,
  low,
  high,
  lod,
  { curve = 0.25, tint = c.glass, glassOnly = false } = {},
) {
  const spring = high - curve,
    steps = [2, 4, 8, 8][lod],
    half = wide / 2;
  const shape = (width, foot, cap, arch) => [
    [x - width / 2, foot],
    ...head(x, cap, width, arch, steps),
    [x + width / 2, foot],
  ];
  filled(
    out,
    w,
    'cut',
    shape(wide + 0.21, low - 0.09, spring + 0.041, curve + 0.065),
    0.029,
    c.trim,
  );
  filled(out, w, 'painted', shape(wide, low, spring, curve), 0.046, tint);
  const lines = lod === 0 ? 1 : lod === 1 ? 2 : 3;
  for (let i = 1; i <= lines; i++) {
    const u = x + wide * (i / (lines + 1) - 0.5);
    panel(out, 'cut', w, u - 0.029, u + 0.029, low, spring + 0.025, 0.058, c.whiteOak);
  }
  if (lod === 0) return;
  const bars = lod === 1 ? 2 : lod === 2 ? 4 : 6;
  for (let i = 1; i <= bars; i++) {
    const h = mix(low, spring, i / (bars + 1));
    panel(out, 'cut', w, x - half, x + half, h - 0.024, h + 0.024, 0.063, c.trim);
  }
  if (!glassOnly)
    panel(out, 'cut', w, x - half - 0.17, x + half + 0.17, low - 0.14, low - 0.027, 0.113, c.sill);
}
function wrap(out, lower, upper, slot, tint) {
  const feet = lower.map(([x, , z]) => [x, z]);
  const turn = areaSign(feet);
  for (const [i, a] of lower.entries()) {
    const j = (i + 1) % lower.length;
    face(out, slot, [a, lower[j], upper[j], upper[i]], edge(feet[i], feet[j], turn).normal, tint);
  }
}
function rectangularRoof(out, ground, y, top, axis) {
  const center = [0, 1].map((i) => ground.reduce((s, p) => s + p[i], 0) / ground.length);
  const limits = [0, 1].map((i) => [
    Math.min(...ground.map((p) => p[i])),
    Math.max(...ground.map((p) => p[i])),
  ]);
  const ridge = (p) =>
    at(
      center.map((v, i) =>
        i === axis ? v + Math.sign(p[i] - v) * (limits[i][1] - limits[i][0]) * 0.315 : v,
      ),
      top,
    );
  for (const [i, a] of ground.entries()) {
    const b = ground[(i + 1) % ground.length],
      r = ridge(a),
      s = ridge(b);
    const points = r.every((v, j) => v === s[j])
      ? [at(a, y), at(b, y), r]
      : [at(a, y), at(b, y), s, r];
    face(out, 'roof', points, up, i % 2 ? c.tile : c.tileShade);
  }
}
function wallSkin(out, lod) {
  for (const [i, a] of plan.entries()) {
    const j = (i + 1) % plan.length,
      b = plan[j],
      w = edge(a, b, sign),
      s = w.length;
    const wallTop = i === 1 || i === 7 ? eave : wingEave;
    face(
      out,
      'lime',
      [w.p(0, base), w.p(s, base), w.p(s, wallTop), w.p(0, wallTop)],
      w.normal,
      c.white,
    );
    face(
      out,
      'cut',
      [
        w.p(0, base, 0.013),
        w.p(s, base, 0.013),
        w.p(s, grade[j] + 0.28, 0.013),
        w.p(0, grade[i] + 0.28, 0.013),
      ],
      w.normal,
      c.base,
    );
    if (s < 1.25) continue;
    panel(out, 'cut', w, 0.012, s - 0.012, wallTop - 0.26, wallTop - 0.105, 0.069, c.cornice);
    if (i === 1 || i === 7) continue;
    const count = Math.max(1, Math.round(s / 4.2));
    for (let k = 0; k < count; k++) {
      if (lod === 0 && k % 2) continue;
      const u = (s * (k + 0.5)) / count;
      if (lod > 0) window(out, w, u, 0.9, 0.78, 2.33, lod, { curve: 0.115 });
      window(out, w, u, 0.92, 3.49, 5.31, lod, { curve: 0.12 });
    }
  }
  for (const [a, b] of [
    [mainLeft, plan[1]],
    [plan[2], plan[3]],
  ]) {
    const w = edge(a, b, sign);
    panel(out, 'lime', w, 0, w.length, wingEave - 0.02, eave, 0, c.side);
    const exposed = w.length;
    for (let k = 0; k < 3; k++) {
      const u = (exposed * (k + 0.5)) / 3;
      if (lod === 0 && k !== 1) continue;
      window(out, w, u, 1.28, wingEave + 0.18, 8.22, lod, { curve: 0.19 });
    }
  }
  const wc = edge(plan[3], plan[7], sign),
    wn = edge(plan[8], mainLeft, sign);
  for (const w of [wc, wn]) panel(out, 'lime', w, 0, w.length, wingEave - 0.07, eave, 0, c.side);
  for (const t of [0.093, 0.229, 0.365, 0.5, 0.635, 0.771, 0.907]) {
    const u = street.length * t;
    if (lod === 0 && Math.abs(t - 0.5) < 0.07) continue;
    window(out, street, u, 1.91, 2.36, 7.27, lod, { curve: 0.47 });
  }
  for (const t of [0.125, 0.375, 0.625, 0.875])
    window(out, courtyard, courtyard.length * t, 1.58, 0.99, 7.02, lod, { curve: 0.22 });
  if (lod > 0) {
    for (const w of [street, courtyard])
      panel(out, 'cut', w, 0.012, w.length - 0.012, eave - 0.54, eave - 0.301, 0.084, c.cornice);
  }
}
function porch(out, lod) {
  const x = street.length / 2,
    d = 1.56;
  const p = (u, y, s) => street.p(x + u, y, s);
  const ring = [
    [-3.18, 0],
    [3.18, 0],
    [3.18, d],
    [-3.18, d],
  ];
  const houseFace = [
    [-3.18, d],
    [3.18, d],
  ].map(([u, s]) => {
    const [x, , z] = p(u, 0, s);
    return [x, z];
  });
  for (let i = 1; i < 4; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 4];
    const outward = i === 2 ? street.normal : i === 1 ? [0, 0, 1] : [0, 0, -1];
    face(
      out,
      'lime',
      [p(a[0], base, a[1]), p(b[0], base, b[1]), p(b[0], 3.19, b[1]), p(a[0], 3.19, a[1])],
      outward,
      c.side,
    );
  }
  const w = edge(houseFace[0], houseFace[1], sign);
  for (const k of [0.262, 0.738]) {
    const u = w.length * k;
    window(out, w, u, 1.77, 0.21, 2.63, lod, { curve: 0.29, tint: c.deep, glassOnly: true });
    panel(out, 'painted', w, u - 0.875, u + 0.875, 0.22, 2.15, 0.071, c.whiteOak);
    if (lod > 0) {
      panel(out, 'cut', w, u - 0.024, u + 0.024, 0.22, 2.15, 0.093, c.sill);
      panel(out, 'cut', w, u - 0.94, u + 0.94, 0.1, 0.213, 0.14, c.base);
    }
  }
  const roof = [
    [-3.29, -0.04],
    [3.29, -0.04],
    [3.29, d + 0.15],
    [-3.29, d + 0.15],
  ];
  const raised = [
    [-3.01, -0.02],
    [3.01, -0.02],
    [2.95, 0.84],
    [-2.95, 0.84],
  ];
  wrap(
    out,
    roof.map(([u, z]) => p(u, 3.19, z)),
    raised.map(([u, z]) => p(u, 3.68, z)),
    'slate',
    c.slate,
  );
  face(
    out,
    'slate',
    raised.map(([u, z]) => p(u, 3.68, z)),
    up,
    c.slate,
  );
}
function dormer(out, w, u, bottom, d, wide, tall, lod, reach = 2.19, fall = 0.43) {
  const p = (offset, y, depth) => w.p(u + offset, y, depth),
    half = wide / 2;
  const high = bottom + tall,
    ridge = high + 0.37;
  const wFace = { normal: w.normal, p: (v, y, q = 0) => p(v, y, d + q) };
  filled(
    out,
    wFace,
    'lime',
    [
      [-half, bottom],
      [-half, high],
      [0, ridge],
      [half, high],
      [half, bottom],
    ],
    0,
    c.side,
  );
  for (const s of [-1, 1]) {
    const x = s * half;
    const norm = w.normal[0] > 0 ? [0, 0, s] : [0, 0, -s];
    face(
      out,
      'lime',
      [p(x, bottom, d), p(x, high, d), p(x, high - fall, d - reach), p(x, bottom + 0.16, d - 0.14)],
      norm,
      c.side,
    );
    face(
      out,
      'roof',
      [
        p(x + s * 0.12, high - 0.014, d + 0.1),
        p(0, ridge + 0.075, d + 0.1),
        p(0, ridge + 0.075 - fall, d - reach),
        p(x + s * 0.12, high - 0.014 - fall, d - reach),
      ],
      up,
      c.tileShade,
    );
  }
  if (lod === 0) {
    panel(
      out,
      'painted',
      wFace,
      -wide * 0.3,
      wide * 0.3,
      bottom + 0.098,
      high - 0.11,
      0.033,
      c.glass,
    );
    panel(out, 'cut', wFace, -0.026, 0.026, bottom + 0.098, high - 0.11, 0.044, c.trim);
  } else
    window(out, wFace, 0, wide * 0.68, bottom + 0.09, high - 0.102, lod, {
      curve: 0.08,
      glassOnly: true,
    });
  if (lod > 1) {
    for (const s of [-1, 1])
      face(
        out,
        'cut',
        [
          p(s * half, high - 0.041, d + 0.023),
          p(0, ridge - 0.111, d + 0.023),
          p(0, ridge - 0.015, d + 0.023),
          p(s * half, high + 0.051, d + 0.023),
        ],
        w.normal,
        c.trim,
      );
  }
}
function roofs(out, lod) {
  const ridgeX = (main[0][0] + main[1][0]) * 0.5;
  const meanZ = (main[0][1] + main[2][1]) * 0.5;
  const mansard = (h, shrinkX, shrinkZ) =>
    main.map(([x, z]) => [mix(x, ridgeX, shrinkX), h, mix(z, meanZ, shrinkZ)]);
  const low = mansard(eave - 0.055, -0.016, -0.009);
  const high = mansard(13.87, 0.266, 0.104);
  const ridge = mansard(16.07, 1, 0.37);
  wrap(out, low, high, 'roof', c.tile);
  wrap(
    out,
    high,
    high.map((p) => [p[0], p[1] + 0.081, p[2]]),
    'cut',
    c.cornice,
  );
  for (const [i, p] of high.entries()) {
    const j = (i + 1) % high.length;
    face(
      out,
      'roof',
      ridge[i][2] === ridge[j][2] || Math.abs(ridge[i][2] - ridge[j][2]) < 0.09
        ? [p, high[j], ridge[i]]
        : [p, high[j], ridge[j], ridge[i]],
      up,
      c.tileUpper,
    );
  }
  rectangularRoof(out, northWing, wingEave - 0.03, 9.62, 0);
  rectangularRoof(out, [plan[4], plan[5], plan[6], plan[7]], wingEave - 0.03, 9.41, 0);
  if (lod > 0) {
    const n0 = edge(plan[8], plan[9], sign),
      s0 = edge(plan[6], plan[7], sign);
    for (const w of [n0, s0])
      for (const t of [0.23, 0.52, 0.81])
        dormer(out, w, w.length * t, 6.84, -0.72, 1.36, 1.26, lod);
  }
  for (const t of [0.12, 0.31, 0.5, 0.69, 0.88])
    dormer(out, street, street.length * t, 10.1, -0.37, 1.74, 2.39, lod);
  for (const t of [0.08, 0.46, 0.84])
    dormer(out, courtyard, courtyard.length * t, 10.1, -0.33, 1.64, 2.39, lod);
  for (const t of [0.32, 0.5, 0.68]) {
    dormer(out, street, street.length * t, 14.17, -3.25, 1.28, 1.11, lod, 2.81, 0.92);
    const whole = edge(plan[3], mainLeft, sign);
    dormer(out, whole, whole.length * t, 14.17, -3.25, 1.22, 1.1, lod, 2.81, 0.92);
  }
  if (lod > 1) {
    for (const [x, z, y] of [
      [-22.46, -11.0, 8.98],
      [-22.83, 13.4, 8.68],
    ]) {
      block(out, 'roof', x - 0.27, y, z - 0.33, 0.57, 1.31, 0.66, c.tileShade);
      block(out, 'cut', x - 0.32, y + 1.28, z - 0.37, 0.67, 0.12, 0.75, c.sill);
    }
  }
}
function clock(out, w, u, y, lod) {
  const n = lod > 1 ? 20 : 12;
  const disk = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [u + 0.44 * Math.cos(a), y + 0.44 * Math.sin(a)];
  });
  filled(out, w, 'painted', disk, 0.053, c.black);
  if (lod === 0) return;
  const points = lod === 1 ? 4 : 12;
  for (let i = 0; i < points; i++) {
    const a = (2 * Math.PI * i) / points;
    const mark = (f) => w.p(u + f * Math.cos(a), y + f * Math.sin(a), 0.073);
    beam(out, 'painted', mark(0.32), mark(0.395), 0.024, 0.025, c.gold);
  }
  for (const [x, z] of [
    [0.091, 0.255],
    [-0.212, 0.105],
  ])
    beam(out, 'painted', w.p(u, y, 0.077), w.p(u + x, y + z, 0.077), 0.041, 0.044, c.gold);
}
function bellTower(out, lod) {
  const ring = (y, r, n = 8) => radialRing(y, r, r, n, [0, 0], Math.PI / n);
  const shell = (levels, slot, tint) => {
    levels.slice(1).forEach(([y, r], i) => {
      wrap(out, ring(...levels[i]), ring(y, r), slot, tint);
    });
  };
  const plinth = [
    [15.67, 1.56],
    [16.29, 1.56],
    [16.41, 1.67],
    [16.67, 1.67],
    [16.71, 1.52],
    [17.49, 1.52],
    [17.65, 1.71],
    [17.87, 1.71],
    [17.98, 1.47],
  ];
  shell(lod === 0 ? [plinth[0], plinth[4], plinth[6], plinth[8]] : plinth, 'lime', c.white);
  const foot = ring(17.98, 1.43),
    points = foot.map(([x, , z]) => [x, z]);
  for (const [i, a] of points.entries()) {
    const b = points[(i + 1) % points.length],
      w = edge(a, b, areaSign(points));
    const half = w.length / 2;
    if (i % 2 === 1) {
      panel(out, 'lime', w, 0, w.length, 17.96, 23.01, 0, c.side);
      if (lod > 0) panel(out, 'cut', w, half - 0.067, half + 0.067, 18.15, 22.92, 0.055, c.trim);
      continue;
    }
    panel(out, 'lime', w, 0, w.length, 17.96, 18.46, 0, c.white);
    panel(out, 'lime', w, 0, 0.155, 18.46, 21.72, 0, c.white);
    panel(out, 'lime', w, w.length - 0.155, w.length, 18.46, 21.72, 0, c.white);
    const arch = head(half, 21.32, w.length - 0.308, 0.39, lod > 0 ? 7 : 4);
    filled(out, w, 'lime', [[0, 21.72], [w.length, 21.72], ...arch.toReversed()], 0, c.white);
    panel(out, 'lime', w, 0, w.length, 21.72, 23.013, 0, c.white);
    if (lod > 0 || i === 0 || i === 4) clock(out, w, half, 22.3, lod);
    if (lod > 0) {
      panel(out, 'cut', w, half - 0.385, half + 0.385, 18.23, 18.41, 0.057, c.trim);
      for (const t of [0.18, 0.38, 0.62, 0.82]) {
        const u = mix(0.16, w.length - 0.16, t);
        panel(out, 'painted', w, u - 0.018, u + 0.018, 18.52, 19.11, 0.043, c.wale);
      }
    }
  }
  shell(
    [
      [22.88, 1.43],
      [23.0, 1.54],
      [23.18, 1.57],
      [23.22, 1.3],
    ],
    'cut',
    c.cornice,
  );
  const n = [8, 12, 16, 20][lod];
  const dome = [
    [23.2, 1.07],
    [23.38, 1.1],
    [23.63, 1.03],
    [23.84, 0.77],
    [24.03, 0.37],
    [24.11, 0.145],
    [24.42, 0.097],
  ];
  const green = lod === 0 ? [dome[0], dome[1], dome[3], dome[5], dome[6]] : dome;
  green.slice(1).forEach(([h, r], i) => {
    wrap(out, ring(...green[i], n), ring(h, r, n), 'copper', i % 2 ? c.copper : c.copperShade);
  });
  if (lod > 0) {
    const bell = [
      [19.59, 0.45],
      [19.71, 0.52],
      [19.87, 0.35],
      [20.37, 0.25],
      [20.55, 0.18],
    ];
    shell(bell, 'painted', c.deep);
    beam(out, 'painted', [0, 20.5, 0], [0, 21.64, 0], 0.079, 0.079, c.black);
  }
  beam(out, 'painted', [0, 24.38, 0], [0, 25.88, 0], 0.062, 0.062, c.gold);
  shell(
    [
      [24.87, 0.057],
      [24.99, 0.14],
      [25.09, 0.175],
      [25.24, 0.14],
      [25.36, 0.057],
    ],
    'painted',
    c.gold,
  );
  if (lod > 0) {
    beam(out, 'painted', [-0.24, 25.63, 0], [0.83, 25.66, 0], 0.059, 0.059, c.gold);
    face(
      out,
      'painted',
      [
        [0.035, 25.67, 0],
        [0.8, 25.88, 0],
        [0.635, 25.58, 0],
        [0.028, 25.46, 0],
      ],
      [0, 0, 1],
      c.gold,
    );
    face(
      out,
      'painted',
      [
        [0.035, 25.67, 0.008],
        [0.8, 25.88, 0.008],
        [0.635, 25.58, 0.008],
        [0.028, 25.46, 0.008],
      ],
      [0, 0, -1],
      c.gold,
    );
  }
}
function build(out, lod) {
  const o = orient(out);
  wallSkin(o, lod);
  roofs(o, lod);
  porch(o, lod);
  bellTower(o, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
