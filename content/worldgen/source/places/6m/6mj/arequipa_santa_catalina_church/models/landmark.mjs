import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };

export const surfaces = {
  wall: surface('wall', 'stone_limestone_raw', 0.96),
  stone: surface('foundation', 'stone_ashlar', 0.93),
  roof: surface('roof', 'concrete_plain', 0.96),
  wood: surface('door', 'wood_plain', 0.92),
  iron: surface('trim', 'metal_painted', 0.84, 0.24),
};
const p = palette({
  wall: 'b5a68f',
  buff: 'beb09a',
  pale: 'cabca3',
  gray: '95897a',
  stone: 'd2c2a8',
  roof: 'b6aa94',
  mortar: '9e907d',
  plinth: '8d7b61',
  wood: '5d4833',
  panel: '594232',
  shade: '4a3f31',
  iron: '45423a',
  bell: '716249',
});
const [U, V] = plan.axis;
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const map = (o) => ({
  addTriangle: (s, r, q, n, u, c) => o.addTriangle(s, r, q.map(world), world(n), u, c),
  addQuad: (s, r, q, n, u, c) => o.addQuad(s, r, q.map(world), world(n), u, c),
  addConvexPolygon: (s, r, q, n, u, c) => o.addConvexPolygon(s, r, q.map(world), world(n), u, c),
});
const low = plan.lowestRoofBase;
const pairs = (q) => q.map((a, i) => [a, q[(i + 1) % q.length]]);
const reverse = (w) => ({ p: w.p, normal: w.normal.map((v) => -v) });
const rect = (a, b, y, h) => [
  [a, y],
  [b, y],
  [b, h],
  [a, h],
];
const shade = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const H = (i, j) => ((i * i * 691 + 53 * i + j * j * 887 + 67 * j + 91) % 2801) / 2800;
const arch = (x, r, b, s, h, n) => [
  [x - r, b],
  [x + r, b],
  ...Array.from({ length: n + 1 }, (_, i) => [
    x + r * Math.cos((i * Math.PI) / n),
    s + h * Math.sin((i * Math.PI) / n),
  ]),
];
function plane(o, k, w, a, b, y, h, d, c) {
  face(o, k, [w.p(a, y, d), w.p(b, y, d), w.p(b, h, d), w.p(a, h, d)], w.normal, c);
}
function polygon(o, k, w, outer, d, c, holes = []) {
  const pts = [...outer, ...holes.flat()];
  let mark = outer.length;
  const idx = earcut(
    pts.flat(),
    holes.map((q) => {
      const i = mark;
      mark += q.length;
      return i;
    }),
  );
  for (let i = 0; i < idx.length; i += 3)
    face(
      o,
      k,
      idx.slice(i, i + 3).map((j) => w.p(...pts[j], d)),
      w.normal,
      c,
    );
}
function ribbon(o, k, w, q, r, d, c) {
  for (let i = 0; i < q.length; i++) {
    const j = (i + 1) % q.length;
    const pts = [q[i], q[j], r[j], r[i]];
    if (Math.abs(pairs(pts).reduce((a, [[x, y], [v, z]]) => a + x * z - y * v, 0)) < 1e-7) continue;
    face(
      o,
      k,
      pts.map((x) => w.p(...x, d)),
      w.normal,
      c,
    );
  }
}
function hollowEnds(o, k, w, poly, d0, d1, c, recess = true) {
  const m = poly.reduce((a, b) => a.map((v, i) => v + b[i] / poly.length), [0, 0]);
  for (const [a, b] of pairs(poly)) {
    const mid = w.p(mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5));
    const normal = w.p(...m).map((v, i) => (v - mid[i]) * (recess ? 1 : -1));
    face(o, k, [w.p(...a, d0), w.p(...b, d0), w.p(...b, d1), w.p(...a, d1)], normal, c);
  }
}
function prism(o, k, w, a, b, y, h, front, back, col) {
  const ring = [
    [a, front],
    [b, front],
    [b, back],
    [a, back],
  ].map(([q, d]) => {
    const [x, , z] = w.p(q, 0, d);
    return [x, z];
  });
  const s = areaSign(ring);
  for (const [a, b] of pairs(ring)) {
    const w = edge(a, b, s);
    plane(o, k, w, 0, w.length, y, h, 0, col);
  }
  cap(o, k, ring, h, col);
}
function ashlar(o, w, y, h, level, seed, avoid = () => false) {
  if (level < 2) return;
  const rows = Math.ceil((h - y) / (level === 3 ? 0.48 : 0.84));
  const count = Math.ceil(w.length / (level === 3 ? 0.69 : 1.05));
  for (let j = 0; j < rows; j++) {
    const low = mix(y, h, j / rows) + 0.014,
      high = mix(y, h, (j + 1) / rows) - 0.015;
    for (let i = 0; i < count; i++) {
      const l = (q) =>
        q === 0 || q === count ? q : q + (H(q, j + seed) - 0.5) * 0.66 + ((j % 2) - 0.5) * 0.23;
      const a = (w.length * l(i)) / count + 0.018,
        b = (w.length * l(i + 1)) / count - 0.017;
      if (avoid(a, b, low, high)) continue;
      const value = H(i + seed, j);
      const c = shade(p.wall, value > 0.56 ? p.stone : p.gray, Math.abs(value - 0.56) * 0.59);
      const drift = 0.009 + 0.012 * H(i + 11, j + seed + 3);
      plane(o, 'wall', w, a, b, low, high, drift, c);
    }
  }
}
function trim(o, w, a, b, y, depth, scale, level) {
  const profile =
    level < 2
      ? [[0, 0.31, 0.22]]
      : [
          [0, 0.16, 0.2],
          [0.14, 0.15, 0.33],
          [0.29, 0.07, 0.43],
          [0.36, 0.13, 0.39],
        ];
  for (const [h, h0, reach] of profile) {
    prism(
      o,
      'stone',
      w,
      a,
      b,
      y + h * scale,
      y + (h + h0) * scale,
      depth + reach * scale,
      depth - 0.085,
      p.stone,
    );
  }
}
function archRing(o, w, x, r, y, s, h, thickness, depth, level) {
  const n = [7, 11, 17, 23][level];
  const shape = arch(x, r, y, s, h, n);
  const outer = arch(x, r + thickness, y - 0.035, s, h + thickness, n);
  ribbon(o, 'stone', w, shape, outer, depth, p.stone);
  hollowEnds(o, 'stone', w, outer, depth, 0.012, p.gray, false);
  const at = (a, b) => w.p(x + (r + b) * Math.cos(a), s + (h + b) * Math.sin(a), depth + 0.012);
  if (level >= 2)
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.07) * Math.PI) / n,
        b = ((i + 0.91) * Math.PI) / n;
      face(
        o,
        'stone',
        [at(a, 0), at(b, 0), at(b, thickness), at(a, thickness)],
        w.normal,
        shade(p.buff, p.stone, 0.38 + 0.56 * H(i + 13, 12)),
      );
    }
  return shape;
}
function opening(o, w, x, y, r, s, h, level, { door = false, deep = 0.52, framed = true } = {}) {
  const inner = framed
    ? archRing(o, w, x, r, y, s, h, door ? 0.235 : 0.125, 0.051, level)
    : arch(x, r, y, s, h, [7, 11, 17, 23][level]);
  hollowEnds(o, 'wall', w, inner, 0.054, -deep, p.buff);
  if (door) {
    polygon(o, 'wood', w, inner, -deep, p.wood);
    if (level > 0) {
      plane(o, 'wood', w, x - 0.039, x + 0.039, y + 0.024, s + h - 0.025, -deep + 0.016, p.panel);
      for (let i = -5; i <= 5; i++) {
        const q = x + (i * r) / 6;
        const ty = s + h * Math.sqrt(1 - ((q - x) / r) ** 2) - 0.062;
        plane(o, 'wood', w, q - 0.011, q + 0.011, y + 0.023, ty, -deep + 0.015, p.panel);
      }
      for (const side of [-1, 1]) {
        const q = x + side * 0.34;
        tube(
          o,
          'iron',
          w.p(q, s * 0.53, -deep + 0.06),
          w.p(q, s * 0.53 + 0.24, -deep + 0.06),
          0.025,
          p.bell,
          6,
        );
      }
    }
    return;
  }
  polygon(o, 'wall', w, inner, -deep, p.shade);
  if (level === 0) return;
  const count = [0, 5, 9, 13][level];
  for (let i = 0; i < count; i++) {
    const x0 = x + r * ((2 * (i + 1)) / (count + 1) - 1);
    const dy = Math.sqrt(Math.max(0, 1 - ((x0 - x) / r) ** 2));
    tube(
      o,
      'iron',
      w.p(x0, y + 0.045, -deep + 0.12),
      w.p(x0, s + dy * h - 0.06, -deep + 0.12),
      0.015,
      p.iron,
      4,
    );
  }
}
function barrel(o, ring, base, rise, level) {
  const n = [6, 9, 14, 22][level];
  const at = (near, i) => {
    const left = near ? ring[0] : ring[3],
      right = near ? ring[1] : ring[2];
    const a = (Math.PI * i) / n,
      t = (1 - Math.cos(a)) * 0.5;
    return [mix(left[0], right[0], t), base + rise * Math.sin(a), mix(left[1], right[1], t)];
  };
  for (let i = 0; i < n; i++) {
    const nrm = [-Math.cos((Math.PI * (i + 0.5)) / n), 0.78, 0];
    face(
      o,
      'roof',
      [at(true, i), at(false, i), at(false, i + 1), at(true, i + 1)],
      nrm,
      shade(p.roof, p.buff, 0.42 + 0.37 * H(i, 26)),
    );
  }
  for (const near of [true, false]) {
    const nrm = [0, 0, near ? -1 : 1];
    const c = at(near, 0);
    for (let j = 1; j < n; j++) face(o, 'wall', [c, at(near, j), at(near, j + 1)], nrm, p.wall);
  }
}
function buttress(o, w, x, level, depth = 0.45) {
  const foot = 0.93,
    shoulder = 0.53,
    crown = 0.44;
  const profile = [
    [x - foot, low],
    [x + foot, low],
    [x + shoulder, 9.49],
    [x + crown, 9.96],
    [x - crown, 9.96],
    [x - shoulder, 9.49],
  ];
  const reach = (y) => mix(depth + 0.24, Math.max(0.2, depth * 0.52), (y - low) / (9.96 - low));
  const at = ([u, y], lift = 0) => w.p(u, y, reach(y) + lift);
  for (let i = 1; i < profile.length - 1; i++) {
    face(o, 'wall', [at(profile[0]), at(profile[i]), at(profile[i + 1])], w.normal, p.buff);
  }
  for (const [a, b] of pairs(profile)) {
    const u = (a[0] + b[0]) * 0.5,
      y = (a[1] + b[1]) * 0.5;
    const normal = w.p(u, y).map((q, i) => q - w.p(x, 4.4)[i]);
    face(o, 'wall', [w.p(...a), w.p(...b), at(b), at(a)], normal, p.wall);
  }
  if (level < 2) return;
  for (let j = 0; j < 18; j++) {
    const a = mix(0.24, 9.35, j / 18),
      b = a + 0.44;
    const width = (y) => mix(foot, shoulder, (y - low) / (9.49 - low)) - 0.029;
    const A = width(a),
      B = width(b);
    face(
      o,
      'wall',
      [at([x - A, a], 0.01), at([x + A, a], 0.01), at([x + B, b], 0.01), at([x - B, b], 0.01)],
      w.normal,
      shade(p.wall, p.stone, 0.28 + 0.37 * H(j, 37)),
    );
  }
  prism(
    o,
    'stone',
    w,
    x - crown - 0.04,
    x + crown + 0.04,
    9.83,
    10.04,
    reach(9.83) + 0.043,
    -0.025,
    p.stone,
  );
}
function wallBand(o, w, a, b, y) {
  plane(o, 'wall', w, a, b, low, y, 0.005, p.plinth);
  plane(o, 'wall', w, a, b, y, y + 0.24, 0.007, shade(p.plinth, p.wall, 0.4));
}
function nave(o, level) {
  const r = plan.nave,
    sign = areaSign(r),
    roof = 9.42;
  for (const [i, [a, b]] of pairs(r).entries()) {
    const w = edge(a, b, sign);
    if (i !== 1) {
      plane(o, 'wall', w, 0, w.length, low, roof, 0, p.wall);
      if (level >= 2) ashlar(o, w, low, roof, level, 31 + i * 7);
      continue;
    }
    const main = w.length * 0.29;
    if (level === 0) {
      plane(o, 'wall', w, 0, w.length, low, roof, 0, p.wall);
      polygon(o, 'wood', w, arch(main, 1.28, 0.03, 3.22, 1.24, 6), 0.03, p.wood);
      for (const x of [main - 4.35, main + 4.13, main + 10.6]) {
        prism(o, 'wall', w, x - 0.63, x + 0.63, low, 9.93, 0.45, 0, p.buff);
      }
      continue;
    }
    const tower = w.length - 3.12;
    const apertures = [
      { x: main, r: 1.19, y: 0.06, s: 3.21, h: 1.2, door: true, deep: 0.48 },
      { x: main + 0.115, r: 0.63, y: 6.95, s: 8.12, h: 0.7, deep: 0.6 },
      { x: 3.25, r: 0.57, y: 6.87, s: 8.02, h: 0.64, deep: 0.59 },
    ];
    const openingForArch = (v) => arch(v.x, v.r, v.y, v.s, v.h, [7, 11, 17, 23][level]);
    polygon(
      o,
      'wall',
      w,
      rect(0, w.length, low, roof),
      0,
      level >= 2 ? p.mortar : p.wall,
      apertures.map(openingForArch),
    );
    ashlar(o, w, low, roof, level, 43, (a, b, l, h) =>
      apertures.some(
        (v) =>
          a < v.x + v.r + 0.27 && b > v.x - v.r - 0.27 && l < v.s + v.h + 0.28 && h > v.y - 0.11,
      ),
    );
    const chest = main - 1.36;
    wallBand(o, w, 0, chest, 1.02);
    wallBand(o, w, main + 1.36, w.length, 0.92);
    for (const v of apertures) opening(o, w, v.x, v.y, v.r, v.s, v.h, level, v);
    for (const mark of [main - 1.64, main + 1.64]) {
      prism(o, 'stone', w, mark - 0.15, mark + 0.15, 0.095, 0.35, 0.26, -0.025, p.stone);
      prism(o, 'stone', w, mark - 0.14, mark + 0.14, 0.35, 4.17, 0.2, -0.03, p.stone);
      prism(o, 'stone', w, mark - 0.21, mark + 0.21, 4.12, 4.42, 0.28, -0.04, p.stone);
    }
    trim(o, w, main - 2.02, main + 2.02, 4.55, 0.031, 0.94, level);
    for (const [x, reach] of [
      [main - 4.35, 0.53],
      [main + 4.13, 0.53],
      [main + 10.6, 0.39],
    ])
      buttress(o, w, x, level, reach);
    if (level >= 1) {
      prism(o, 'stone', w, main - 1.47, main + 1.47, low, 0.068, 0.46, -0.024, p.gray);
      const end = w.length - 5.69;
      prism(o, 'wall', w, 0, end, 9.28, 9.58, 0.036, -0.31, p.buff);
      trim(o, w, tower - 2.02, tower + 2.02, 9.08, 0.057, 0.46, level);
    }
  }
  barrel(o, r, roof, 1.23, level);
}
function block(o, r, y, h, k, c, level, seed = 59) {
  const sign = areaSign(r);
  for (const [i, [a, b]] of pairs(r).entries()) {
    const w = edge(a, b, sign);
    plane(o, k, w, 0, w.length, y, h, 0, c);
    if (level >= 2 && k === 'wall') ashlar(o, w, y, h, level, seed + i * 6);
  }
}
const ringAround = (x, z, hx, hz) => [
  [x - hx, z - hz],
  [x + hx, z - hz],
  [x + hx, z + hz],
  [x - hx, z + hz],
];
function sanctuary(o, level) {
  const r = plan.sanctuary;
  block(o, r, low, 10.17, 'wall', p.wall, level);
  cap(o, 'roof', r, 10.17, p.roof);
  const x = -0.283,
    z = -22.22;
  const drum = [
    [x - 3.8, z - 5.24],
    [x + 3.8, z - 5.24],
    [x + 5.12, z - 3.74],
    [x + 5.12, z + 3.74],
    [x + 3.8, z + 5.24],
    [x - 3.8, z + 5.24],
    [x - 5.12, z + 3.74],
    [x - 5.12, z - 3.74],
  ];
  const s = areaSign(drum);
  for (const [i, [a, b]] of pairs(drum).entries()) {
    const w = edge(a, b, s),
      y = 11.56,
      h = 14.08;
    const apert = level > 0 && [0, 2, 4, 6].includes(i) && w.length > 5.6;
    const holes = apert
      ? [arch(w.length * 0.5, 0.45, 11.87, 12.64, 0.49, [7, 11, 17, 23][level])]
      : [];
    polygon(o, 'stone', w, rect(0, w.length, y, h), 0, p.buff, holes);
    if (apert)
      opening(o, w, w.length * 0.5, 11.87, 0.45, 12.64, 0.49, level, { deep: 0.47, framed: false });
    if (level > 0) trim(o, w, 0, w.length, 11.35, 0.018, 0.62, level);
    if (level >= 1) trim(o, w, 0, w.length, 13.84, -0.011, 0.48, level);
  }
  const base = drum.map(([a, b]) => [x + (a - x) * 1.057, z + (b - z) * 1.052]);
  block(o, base, 10.07, 11.56, 'stone', p.pale, level);
  cap(o, 'stone', base, 11.56, p.buff);
  cap(o, 'stone', drum, 14.047, p.pale);
  const segments = [9, 16, 26, 42][level];
  const ribs = [4, 7, 12, 19][level];
  const dome = (j, i, raised = 0) => {
    const t = (j / ribs) * Math.PI * 0.5,
      a = ((i + (j % 2) * 0.5) / segments) * Math.PI * 2;
    return [
      x + (5.11 * Math.cos(t) + raised) * Math.cos(a),
      14.04 + 4.23 * Math.sin(t) + raised,
      z + (5.21 * Math.cos(t) + raised) * Math.sin(a),
    ];
  };
  for (let j = 0; j < ribs; j++)
    for (let i = 0; i < segments; i++) {
      const a = (Math.PI * 2 * (i + 0.5)) / segments;
      const n = [Math.cos(a), 0.4 + j / ribs, Math.sin(a)];
      const color = shade(p.roof, p.pale, 0.24 + 0.67 * H(i + 57, j + 6));
      const [a0, a1, b1, b0] = [dome(j, i), dome(j, i + 1), dome(j + 1, i + 1), dome(j + 1, i)];
      if (j + 1 === ribs) face(o, 'stone', [a0, a1, b0], n, color);
      else {
        face(o, 'stone', [a0, a1, b1], n, color);
        face(o, 'stone', [a0, b1, b0], n, color);
      }
    }
  lathe(
    o,
    'stone',
    [x, z],
    [
      [18.21, 0.42, 0.42],
      [18.35, 0.44, 0.44],
      [18.49, 0.35, 0.35],
      [18.62, 0.48, 0.48],
      [18.69, 0.39, 0.39],
    ],
    [8, 12, 16, 22][level],
    p.pale,
  );
  cap(o, 'stone', ringAround(x, z, 0.29, 0.29), 18.689, p.stone);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = [x + sx * 4.37, z + sz * 4.19];
      const r = ringAround(...c, 0.72, 0.66);
      block(o, r, 10.77, 13.22, 'stone', p.pale, level);
      lathe(
        o,
        'stone',
        c,
        [
          [13.19, 1.02, 0.95],
          [13.36, 0.97, 0.91],
          [13.71, 0.56, 0.54],
          [14.05, 0.25, 0.25],
          [14.23, 0.23, 0.23],
        ],
        level > 1 ? 8 : 4,
        p.pale,
        { rotation: Math.PI / 4 },
      );
      lathe(
        o,
        'stone',
        c,
        [
          [14.12, 0.22, 0.22],
          [14.39, 0.21, 0.21],
          [14.55, 0.11, 0.11],
          [14.68, 0.016, 0.016],
        ],
        level > 1 ? 8 : 4,
        p.stone,
      );
    }
}
function tower(o, level) {
  const x = 2.66,
    z = 26.25;
  const base = ringAround(x, z, 2.54, 2.86);
  block(o, base, low, 10.45, 'wall', shade(p.wall, p.gray, 0.24), level, 66);
  const r = ringAround(x, z, 2.29, 2.58),
    s = areaSign(r);
  for (const [i, [a, b]] of pairs(r).entries()) {
    const w = edge(a, b, s),
      x = w.length * 0.5;
    const shape = arch(x, 0.96, 12.32, 14.56, 1.01, [7, 11, 17, 23][level]);
    const panel = rect(0, w.length, 10.36, 16.18);
    polygon(o, 'stone', w, panel, 0, p.buff, [shape]);
    if (level === 0) {
      polygon(o, 'stone', w, shape, -0.39, p.shade);
      continue;
    }
    polygon(o, 'stone', reverse(w), panel, -0.42, p.gray, [shape]);
    hollowEnds(o, 'stone', w, shape, 0, -0.42, p.gray);
    archRing(o, w, x, 0.96, 12.32, 14.56, 1.01, 0.14, 0.045, level);
    trim(o, w, 0, w.length, 10.11, 0.075, 1.62, level);
    trim(o, w, 0, w.length, 15.88, 0.036, 1.17, level);
    if (level > 0) {
      const bars = [0, 5, 10, 14][level];
      for (let j = 1; j <= bars; j++) {
        const a = (2 * j) / (bars + 1) - 1;
        tube(
          o,
          'iron',
          w.p(x + 0.94 * a, 12.38, -0.22),
          w.p(x + 0.94 * a, 14.55 + Math.sqrt(1 - a * a) * 0.94, -0.22),
          0.023,
          p.iron,
          4,
        );
      }
    }
    if (i % 2 === 0 && level > 1)
      for (const u of [0.22, w.length - 0.21]) {
        prism(o, 'stone', w, u - 0.12, u + 0.12, 11.03, 15.79, 0.18, -0.035, p.pale);
      }
  }
  cap(o, 'stone', r, 16.33, p.stone);
  lathe(
    o,
    'stone',
    [x, z],
    [
      [16.29, 3.32, 3.74],
      [16.55, 3.05, 3.43],
      [16.81, 2.86, 3.22],
      [17.19, 2.47, 2.7],
      [17.48, 0.63, 0.62],
      [17.63, 0.42, 0.42],
    ],
    4,
    p.pale,
    { rotation: Math.PI / 4 },
  );
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      lathe(
        o,
        'stone',
        [x + 1.9 * sx, z + 2.02 * sz],
        [
          [16.46, 0.405, 0.405],
          [16.82, 0.35, 0.35],
          [17.05, 0.22, 0.22],
          [17.32, 0.045, 0.045],
        ],
        level > 1 ? 8 : 4,
        p.stone,
        { rotation: Math.PI / 4 },
      );
    }
  tube(o, 'iron', [x, 17.56, z], [x, 19.31, z], 0.038, p.iron, 4);
  tube(o, 'iron', [x - 0.51, 18.74, z], [x + 0.51, 18.74, z], 0.033, p.iron, 4);
  if (level > 0) {
    lathe(
      o,
      'iron',
      [x, z],
      [
        [12.91, 0.55, 0.55],
        [13.06, 0.58, 0.58],
        [13.22, 0.42, 0.42],
        [13.72, 0.32, 0.32],
        [14.05, 0.15, 0.15],
      ],
      [5, 8, 12, 16][level],
      p.bell,
    );
    tube(o, 'iron', [x, 14.03, z], [x, 14.78, z], 0.052, p.iron, 6);
    tube(o, 'iron', [x - 1.22, 14.7, z], [x + 1.22, 14.7, z], 0.078, p.iron, 6);
  }
}
function build(d, level) {
  const o = map(d);
  block(o, plan.junction, low, 8.56, 'wall', p.buff, level, 61);
  barrel(o, plan.junction, 8.56, 0.63, level);
  nave(o, level);
  sanctuary(o, level);
  tower(o, level);
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
