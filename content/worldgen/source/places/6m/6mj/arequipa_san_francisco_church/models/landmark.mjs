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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'stone_limestone_raw', 0.95),
  stone: surface('foundation', 'stone_ashlar', 0.91),
  brick: surface('trim', 'brick_flemish', 0.93),
  roof: surface('roof', 'concrete_plain', 0.97),
  wood: surface('door', 'wood_plain', 0.9),
  iron: surface('trim', 'metal_painted', 0.8, 0.24),
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Recessed entrance glazing',
    roughness: 0.62,
  },
};
const p = palette({
  wall: 'd8cdbf',
  buff: 'd0c3ac',
  gray: 'b3aba0',
  stone: 'dfd5c4',
  roof: 'c0b6a6',
  brick: 'ad7153',
  brickWarm: 'bc7955',
  brickDark: '915b46',
  joint: 'c9b099',
  wood: '725538',
  panel: '81613e',
  glass: '354650',
  shade: '3d3c34',
  iron: '3a362e',
  bell: '61543e',
});
const [U, V] = plan.axis,
  rim = plan.outline;
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const map = (o) => ({
  addTriangle: (s, r, q, n, u, c) => o.addTriangle(s, r, q.map(world), world(n), u, c),
  addQuad: (s, r, q, n, u, c) => o.addQuad(s, r, q.map(world), world(n), u, c),
  addConvexPolygon: (s, r, q, n, u, c) => o.addConvexPolygon(s, r, q.map(world), world(n), u, c),
});
const low = -0.57,
  wallHeight = 12.69,
  roofHeight = 12.47;
const pairs = (q) => q.map((a, i) => [a, q[(i + 1) % q.length]]);
const sign = areaSign(rim);
const front = edge(rim[0], rim[1], sign);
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
function trim(o, k, w, a, b, y, d, f, lod, tint = p.stone) {
  const section =
    lod < 2
      ? [[0, 0.19, 0.12]]
      : [
          [0, 0.23, 0.14],
          [0.23, 0.1, 0.22],
          [0.33, 0.053, 0.27],
          [0.383, 0.12, 0.32],
        ];
  for (const [h, dh, delta] of section)
    prism(o, k, w, a, b, y + h * f, y + (h + dh) * f, d + delta * f, d - 0.13, tint);
  if (k === 'brick' && lod === 3) {
    const n = Math.ceil((b - a) / 0.205);
    for (let i = 0; i < n; i++) {
      const x = mix(a, b, (i + 0.5) / n);
      plane(
        o,
        'brick',
        w,
        x - 0.057,
        x + 0.057,
        y + 0.23 * f,
        y + 0.28 * f,
        d + 0.228 * f,
        shade(p.brickDark, p.brickWarm, H(i, 6)),
      );
    }
  }
}
function archRing(o, k, w, x, r, b, s, h, width, lod, d, c) {
  const n = [7, 11, 17, 25][lod];
  const shape = arch(x, r, b, s, h, n);
  const surround = arch(x, r + width, b - 0.04, s, h + width, n);
  ribbon(o, k, w, shape, surround, d, c);
  hollowEnds(o, k, w, surround, d, 0.003, p.gray, false);
  if (k === 'brick' && lod >= 2) {
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.1) * Math.PI) / n;
      const z = ((i + 0.88) * Math.PI) / n;
      const A = (r, w0, angle) =>
        w.p(x + (r + w0) * Math.cos(angle), s + (h + w0) * Math.sin(angle), d + 0.026);
      face(
        o,
        'brick',
        [A(r, 0, a), A(r, 0, z), A(r, width, z), A(r, width, a)],
        w.normal,
        shade(p.brickDark, p.brickWarm, 0.41 + 0.56 * H(i, 13)),
      );
    }
  }
  return shape;
}
function frontDoor(o, w, x, level) {
  const r = 1.47,
    b = 0.14,
    s = 2.82,
    h = 1.29,
    d = 0.19;
  const inner = archRing(o, 'brick', w, x, r, b, s, h, 0.34, level, d, p.brick);
  const shadow = -0.462;
  hollowEnds(o, 'brick', w, inner, d, shadow, p.brickDark);
  polygon(o, 'wood', w, inner, shadow, p.wood);
  const n = [7, 11, 17, 25][level];
  const pane = arch(x, r - 0.075, 1.81, s, h - 0.076, n);
  polygon(o, 'glass', w, pane, shadow + 0.016, p.glass);
  if (level === 0) return;
  for (let i = -3; i <= 3; i++) {
    const u = x + 0.36 * i;
    const top =
      s + (h - 0.1) * Math.sqrt(Math.max(0, 1 - ((u - x) / (r - 0.075)) * ((u - x) / (r - 0.075))));
    plane(o, 'wood', w, u - 0.032, u + 0.032, 1.81, top - 0.02, shadow + 0.052, p.wood);
  }
  for (const y of [2.07, 2.64, 3.18, 3.69]) {
    const f =
      y < s ? 1 : Math.sqrt(Math.max(0, 1 - ((y - s) / (h - 0.076)) * ((y - s) / (h - 0.076))));
    plane(
      o,
      'wood',
      w,
      x - (r - 0.087) * f,
      x + (r - 0.087) * f,
      y - 0.025,
      y + 0.021,
      shadow + 0.056,
      p.wood,
    );
  }
  for (let i = 0; i < 6; i++) {
    const a = mix(x - r + 0.078, x + r - 0.08, i / 6);
    const z = mix(x - r + 0.078, x + r - 0.08, (i + 1) / 6) - 0.035;
    plane(
      o,
      'wood',
      w,
      a,
      z,
      0.31,
      1.64,
      shadow + 0.042,
      shade(p.wood, p.panel, 0.46 + 0.34 * H(i, 4)),
    );
  }
}
function niche(o, w, x, level) {
  const n = [7, 11, 17, 25][level],
    a = arch(x, 0.38, 1.16, 2.55, 0.35, n);
  const b = arch(x, 0.53, 1.05, 2.59, 0.51, n);
  ribbon(o, 'brick', w, a, b, 0.218, p.brick);
  hollowEnds(o, 'brick', w, a, 0.218, 0.069, p.brickDark);
  polygon(o, 'brick', w, a, 0.057, p.brickDark);
  prism(o, 'brick', w, x - 0.62, x + 0.62, 1.05, 1.22, 0.28, -0.015, p.brick);
  const tr = [
    [x - 0.55, 3.24],
    [x + 0.55, 3.24],
    [x, 3.82],
  ];
  const trMore = tr.map(([a, b]) => [mix(x, a, 1.12), mix(3.4, b, 1.18)]);
  ribbon(o, 'brick', w, tr, trMore, 0.185, p.brickWarm);
  if (level > 1) {
    plane(o, 'brick', w, x - 0.043, x + 0.043, 3.52, 4.01, 0.239, p.brickWarm);
    plane(o, 'brick', w, x - 0.15, x + 0.15, 3.84, 3.91, 0.24, p.brickWarm);
  }
}
function fenestration(o, w, q, x, level) {
  const outer = rect(x - 0.71, x + 0.71, 7.48, 9.79);
  ribbon(o, 'brick', w, q, outer, 0.093, p.brickWarm);
  hollowEnds(o, 'brick', w, q, 0.093, -0.33, p.brickDark);
  polygon(o, 'glass', w, q, -0.32, p.shade);
  if (level > 0) {
    trim(o, 'brick', w, x - 0.81, x + 0.81, 7.37, 0.09, 0.5, level, p.brick);
    for (const h of [8.17, 8.76, 9.38])
      plane(o, 'iron', w, x - 0.51, x + 0.51, h - 0.019, h + 0.021, -0.224, p.iron);
    for (let i = -2; i <= 2; i++)
      plane(o, 'iron', w, x + i * 0.18 - 0.022, x + i * 0.18 + 0.022, 7.65, 9.61, -0.216, p.iron);
  }
}
function facade(o, level) {
  const w = front,
    x = w.length * 0.5,
    n = [7, 11, 17, 25][level];
  const q = arch(x, 1.47, 0.14, 2.82, 1.29, n);
  const upper = [x - 2.45, x + 2.45].map((v) => rect(v - 0.52, v + 0.52, 7.66, 9.63));
  polygon(o, 'wall', w, rect(0, w.length, low, wallHeight), 0, p.wall, [q, ...upper]);
  ashlar(
    o,
    w,
    low,
    wallHeight,
    level,
    40,
    (a, b, l, h) =>
      (a < x + 4.45 && b > x - 4.45 && l < 4.96 && h > 0.16) ||
      upper.some((win) => a < win[1][0] + 0.19 && b > win[0][0] - 0.19 && l < 9.91 && h > 7.31),
  );
  polygon(o, 'brick', w, rect(x - 4.04, x + 4.04, 0.045, 4.77), 0.032, p.brick, [q]);
  frontDoor(o, w, x, level);
  for (const [i, dx] of [-2.45, 2.45].entries()) fenestration(o, w, upper[i], x + dx, level);
  const span = 3.91;
  for (const dx of [-span, -2.2, 2.2, span]) {
    const q = x + dx;
    const thick = dx === -span || dx === span ? 0.187 : 0.156;
    prism(o, 'brick', w, q - thick, q + thick, 0.31, 4.89, 0.22, -0.09, p.brick);
    trim(o, 'brick', w, q - thick * 1.48, q + thick * 1.48, 4.53, 0.233, 0.49, level, p.brickWarm);
    trim(o, 'brick', w, q - thick * 1.66, q + thick * 1.66, 0.17, 0.186, 0.63, level, p.brick);
  }
  trim(o, 'brick', w, x - span - 0.4, x + span + 0.4, 4.72, 0.263, 1.18, level, p.brick);
  trim(o, 'brick', w, x - span - 0.19, x + span + 0.19, 0.37, 0.184, 0.72, level, p.brick);
  for (const side of [-1, 1]) niche(o, w, x + side * 2.98, level);
  const ped = [
    [x - 2.75, 5.35],
    [x + 2.75, 5.35],
    [x, 7.34],
  ];
  const outer = ped.map(([a, b]) => [mix(x, a, 1.061), mix(5.42, b, 1.077)]);
  polygon(o, 'wall', w, ped, 0.177, p.wall);
  ribbon(o, 'brick', w, ped, outer, 0.207, p.brickWarm);
  hollowEnds(o, 'brick', w, outer, 0.21, 0.03, p.brickDark, false);
  const crest = [
    [-0.012, 12.69],
    [0.86, 13.14],
    [2.29, 13.27],
    [4.51, 13.12],
    [6.5, 13.92],
    [8.49, 13.14],
    [10.63, 13.27],
    [12.1, 13.14],
    [w.length + 0.025, 12.69],
  ];
  polygon(o, 'wall', w, crest, 0.044, p.wall);
  const trimline = crest.map(([a, b]) => [a, b + 0.13]);
  for (let i = 1; i < crest.length; i++) {
    const cursor = crest[i - 1],
      end = crest[i];
    face(
      o,
      'brick',
      [
        w.p(...cursor, 0.12),
        w.p(...end, 0.12),
        w.p(...trimline[i], 0.12),
        w.p(...trimline[i - 1], 0.12),
      ],
      w.normal,
      p.brick,
    );
  }
}
function nave(o, level) {
  for (const [[a, b], i] of pairs(rim).map((e, i) => [e, i])) {
    if (i === 0) continue;
    const w = edge(a, b, sign);
    if (i === 3) {
      const doorX = w.length * 0.6;
      const q = arch(doorX, 0.965, 1.1, 3.18, 1.0, [7, 11, 17, 25][level]);
      polygon(o, 'wall', w, rect(0, w.length, low, wallHeight), 0, p.buff, [q]);
      ashlar(
        o,
        w,
        low,
        wallHeight,
        level,
        23,
        (a, b, l, h) => a < doorX + 1.31 && b > doorX - 1.31 && l < 4.39 && h > 1.04,
      );
      const h = archRing(o, 'stone', w, doorX, 0.965, 1.1, 3.18, 1.0, 0.192, level, 0.13, p.stone);
      hollowEnds(o, 'stone', w, h, 0.13, -0.46, p.gray);
      polygon(o, 'wood', w, h, -0.449, p.wood);
      if (level > 0) trim(o, 'stone', w, doorX - 1.55, doorX + 1.55, 5.06, 0.054, 0.62, level);
      if (level > 1) {
        for (const u of [doorX - 3.1, doorX + 3.1])
          prism(o, 'stone', w, u - 0.31, u + 0.31, 1.0, 10.57, 0.41, -0.061, p.stone);
      }
    } else {
      plane(o, 'wall', w, 0, w.length, low, wallHeight, 0, i === 1 ? p.wall : p.buff);
      ashlar(o, w, low, wallHeight, level, 19 + i * 17);
    }
    if (level > 0 && w.length > 3)
      trim(o, 'stone', w, 0, w.length, 12.3, 0.015, 0.61, Math.min(1, level), p.stone);
  }
  cap(o, 'roof', rim, roofHeight, p.roof);
  const n = [3, 5, 8, 13][level];
  for (let i = 0; i < n; i++) {
    const at = (j, z) => [
      0.85 + 5.99 * Math.cos((Math.PI * j) / n),
      roofHeight + 0.88 * Math.sin((Math.PI * j) / n),
      z,
    ];
    face(
      o,
      'roof',
      [at(i, -18.9), at(i + 1, -18.9), at(i + 1, 16.92), at(i, 16.92)],
      [0, 1, 0],
      p.roof,
    );
  }
}
function bellTower(o, level) {
  const x = -8.98,
    z = 11.18;
  const ring = [
      [-12.3, 7.87],
      [-5.68, 7.87],
      [-5.68, 14.52],
      [-12.3, 14.52],
    ],
    s = areaSign(ring);
  for (const [i, [a, b]] of pairs(ring).entries()) {
    const w = edge(a, b, s);
    plane(o, 'stone', w, 0, w.length, 12.5, 14.77, 0, p.stone);
    if (level > 0) {
      trim(o, 'stone', w, 0, w.length, 14.3, 0, 0.76, Math.min(2, level));
      trim(o, 'stone', w, 0, w.length, 19.89, 0.048, 1.02, Math.min(2, level));
    }
    const n = [5, 8, 13, 20][level];
    const cx = w.length * 0.5;
    const d = arch(cx, 1.17, 15.21, 17.97, 1.31, n);
    const panel = rect(0, w.length, 14.76, 20.35);
    polygon(o, 'stone', w, panel, 0, p.stone, level === 0 && i % 2 === 0 ? [] : [d]);
    if (level === 0 && i % 2 === 0) continue;
    polygon(o, 'stone', reverse(w), panel, -0.413, p.buff, [d]);
    hollowEnds(o, 'wall', w, d, 0, -0.413, p.gray);
    ribbon(o, 'wall', w, d, arch(cx, 1.32, 15.11, 17.97, 1.46, n), 0.034, p.stone);
  }
  cap(o, 'stone', ring, 20.34, p.stone);
  lathe(
    o,
    'roof',
    [x, z],
    [
      [20.34, 4.16, 4.16],
      [20.61, 3.86, 3.86],
      [20.83, 3.68, 3.68],
      [21.17, 0.49, 0.49],
    ],
    4,
    p.roof,
    { rotation: Math.PI / 4 },
  );
  lathe(
    o,
    'iron',
    [x, z],
    [
      [21.16, 0.21, 0.21],
      [21.49, 0.15, 0.15],
      [21.67, 0.068, 0.068],
    ],
    level === 0 ? 5 : 8,
    p.iron,
  );
  if (level === 0) return;
  lathe(
    o,
    'iron',
    [x, z],
    [
      [16.06, 0.65, 0.65],
      [16.2, 0.59, 0.59],
      [16.42, 0.43, 0.43],
      [17.07, 0.32, 0.32],
      [17.23, 0.16, 0.16],
    ],
    [5, 8, 12, 18][level],
    p.bell,
  );
  tube(o, 'iron', [x, 16.21, z], [x, 15.88, z], 0.07, p.bell, 6);
  tube(o, 'iron', [x, 17.19, z], [x, 17.51, z], 0.079, p.bell, 6);
  tube(o, 'iron', [x - 1.12, 17.5, z], [x + 1.12, 17.5, z], 0.065, p.iron, 6);
}
function paving(o, level) {
  const w = front;
  prism(o, 'stone', w, 0.14, w.length - 0.14, low, 0.13, 0.68, 0.004, p.gray);
  if (level > 0) prism(o, 'stone', w, 0.14, w.length - 0.14, low, -0.02, 1.06, 0.66, p.gray);
  if (level < 2) return;
  for (const [a, b] of [
    [0.22, w.length * 0.5 - 1.86],
    [w.length * 0.5 + 1.86, w.length - 0.2],
  ]) {
    const d = 1.008;
    for (const y of [0.27, 1.66]) tube(o, 'iron', w.p(a, y, d), w.p(b, y, d), 0.035, p.iron, 4);
    const n = Math.ceil((b - a) / (level === 3 ? 0.17 : 0.27));
    for (let i = 0; i <= n; i++) {
      const x = mix(a, b, i / n);
      tube(
        o,
        'iron',
        w.p(x, 0.09, d),
        w.p(x, 1.83 + (i % 6 === 0 ? 0.09 : 0), d),
        i % 6 === 0 ? 0.029 : 0.017,
        p.iron,
        4,
      );
    }
  }
}
function build(d, level) {
  const o = map(d);
  nave(o, level);
  facade(o, level);
  bellTower(o, level);
  paving(o, level);
}
export const buildSkyline = outward((o) => build(o, 0));
export const buildDistrict = outward((o) => build(o, 1));
export const buildStreet = outward((o) => build(o, 2));
export const buildCloseup = outward((o) => build(o, 3));
export const buildMaster = buildCloseup;
