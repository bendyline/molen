import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { east, south } = site.axes;
const { plan, entryPlan, base } = site;
const lime = 'lime',
  stone = 'stone',
  roof = 'roof',
  wood = 'wood',
  glass = 'glass';
const c = palette({
  red: 'b7726b',
  redLight: 'cc8275',
  redSide: 'b16c63',
  redRear: 'ad6961',
  redFine: 'bc6f5f',
  cream: 'ece0c6',
  ivory: 'f3e8ce',
  yellow: 'dfcea9',
  bevel: 'c8bb9e',
  woodStone: '9f9788',
  gray: '97948c',
  grayBase: '827f79',
  grayDark: '6e6c66',
  sill: 'aaa598',
  shadow: '524c42',
  tile: 'c4a786',
  tileSun: 'dfbf99',
  tileRidge: 'ab866b',
  lead: '777477',
  glass: '535f6f',
  glassDeep: '425062',
  glassLight: '697689',
  glassWarm: '716957',
  walnut: '795743',
  walnutDeep: '5b4236',
  walnutLight: '966e52',
  iron: '574d43',
  ochre: 'ae9570',
});
export const surfaces = {
  lime: surface('wall', 'plaster_lime', 0.94),
  stone: surface('trim', 'stone_sandstone_raw', 0.92),
  roof: surface('roof', 'tile_ceramic', 0.91),
  wood: surface('trim', 'wood_plain', 0.86),
  glass: surface('trim', 'metal_painted', 0.59, 0.13),
};

const up = [0, 1, 0],
  down = [0, -1, 0],
  back = [0, 0, -1];
const eave = 6.78,
  ridge = 8.86,
  pediment = 9.42,
  dado = 0.6;
const world = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const block = (out, slot, x, X, z, Z, y, Y, color) => box(out, slot, [x, y, z], [X, Y, Z], color);
const walls = pairs(closed(plan)).map(([a, b]) => edge(a, b, areaSign(plan)));
const rectangle = (a, b, y, Y) => [
  [a, y],
  [b, y],
  [b, Y],
  [a, Y],
];
const surfaceFace = (out, slot, w, a, b, y, Y, d, color) =>
  face(out, slot, [w.p(a, y, d), w.p(b, y, d), w.p(b, Y, d), w.p(a, Y, d)], w.normal, color);

function flat(out, slot, w, outer, holes, d, color) {
  const all = [...outer, ...holes.flat()];
  const starts = holes.map(
    (_, i) => outer.length + holes.slice(0, i).reduce((s, a) => s + a.length, 0),
  );
  const indices = earcut(all.flat(), starts);
  for (let i = 0; i < indices.length; i += 3)
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((k) => w.p(...all[k], d)),
      w.normal,
      color,
    );
}

function reveal(out, slot, w, ring, d, D, color) {
  const origin = w.p(0, 0);
  for (const [a, b] of pairs(closed(ring))) {
    const toward = w.p(a[1] - b[1], b[0] - a[0]);
    face(
      out,
      slot,
      [w.p(...a, d), w.p(...b, d), w.p(...b, D), w.p(...a, D)],
      toward.map((n, i) => n - origin[i]),
      color,
    );
  }
}

function pointed(u, r, y, spring, head, n) {
  const wing = (side, t) => [
    u + side * r * Math.cos(Math.PI * t * 0.5),
    spring + head * (0.38 * t + 0.62 * Math.sin(Math.PI * t * 0.5)),
  ];
  return [
    [u - r, y],
    [u + r, y],
    ...Array.from({ length: n + 1 }, (_, i) => wing(1, i / n)),
    ...Array.from({ length: n }, (_, i) => wing(-1, 1 - (i + 1) / n)),
  ];
}

function rounded(u, r, y, spring, head, n) {
  return [
    [u - r, y],
    [u + r, y],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const theta = (i * Math.PI) / n;
      return [u + r * Math.cos(theta), spring + head * Math.sin(theta)];
    }),
  ];
}

function circle(u, y, r, n) {
  return Array.from({ length: n }, (_, i) => {
    const theta = (i * Math.PI * 2) / n;
    return [u + r * Math.cos(theta), y + r * Math.sin(theta)];
  });
}

function stoneRing(out, w, outside, inside, lod, d = 0.054) {
  flat(out, stone, w, outside, [inside], d, c.cream);
  if (lod > 0) reveal(out, stone, w, inside, d, -0.245, c.bevel);
  if (lod > 1) reveal(out, stone, w, [...outside].reverse(), d, 0.003, c.yellow);
}

function lancet(out, w, u, lod, hole) {
  const y = 3.83,
    spring = 5.24,
    head = 0.89,
    r = 0.618;
  const n = lod === 0 ? 4 : lod === 1 ? 7 : 13;
  stoneRing(out, w, pointed(u, r + 0.208, y - 0.181, spring, head + 0.243, n), hole, lod);
  flat(out, glass, w, hole, [], -0.278, c.glass);
  if (lod === 0) return;
  const inside = pointed(u, r - 0.058, y + 0.071, spring - 0.042, head - 0.11, n);
  flat(out, wood, w, hole, [inside], -0.252, c.walnut);
  surfaceFace(
    out,
    wood,
    w,
    u - 0.042,
    u + 0.042,
    y + 0.073,
    spring + head - 0.1,
    -0.243,
    c.walnutDeep,
  );
  for (const level of [y + 0.59, y + 1.18])
    surfaceFace(
      out,
      wood,
      w,
      u - r + 0.044,
      u + r - 0.044,
      level,
      level + 0.039,
      -0.236,
      c.walnutDeep,
    );
  if (lod > 1) {
    surfaceFace(out, glass, w, u - r + 0.14, u - 0.072, y + 0.15, y + 0.55, -0.257, c.glassDeep);
    surfaceFace(out, glass, w, u + 0.072, u + r - 0.132, y + 0.69, y + 1.15, -0.257, c.glassLight);
    surfaceFace(out, stone, w, u - r - 0.222, u + r + 0.222, y - 0.185, y - 0.09, 0.104, c.ivory);
    const top = w.p(u, spring + head - 0.154, -0.237);
    for (const s of [-1, 1])
      beam(out, wood, w.p(u + s * 0.49, spring - 0.14, -0.237), top, 0.038, 0.03, c.walnutDeep);
  }
}

function pilaster(out, w, u, width, lod) {
  const a = Math.max(0, u - width * 0.5),
    b = Math.min(w.length, u + width * 0.5);
  surfaceFace(out, lime, w, a, b, dado, eave - 0.22, 0.066, c.cream);
  surfaceFace(out, stone, w, a - 0.012, b + 0.016, dado, dado + 0.098, 0.087, c.woodStone);
  surfaceFace(out, lime, w, a - 0.044, b + 0.043, eave - 0.52, eave - 0.36, 0.103, c.ivory);
  if (lod > 1) {
    surfaceFace(out, stone, w, a - 0.02, b + 0.019, dado + 0.1, dado + 0.155, 0.084, c.ivory);
    surfaceFace(out, stone, w, a - 0.052, b + 0.052, eave - 0.36, eave - 0.306, 0.132, c.yellow);
  }
}

function wallFinish(out, w, lod) {
  surfaceFace(out, stone, w, 0, w.length, base, dado, 0, c.grayBase);
  surfaceFace(out, stone, w, 0, w.length, dado - 0.18, dado - 0.013, 0.062, c.sill);
  surfaceFace(out, lime, w, 0, w.length, eave - 0.186, eave, 0.122, c.ivory);
  surfaceFace(out, stone, w, 0, w.length, eave - 0.263, eave - 0.181, 0.08, c.yellow);
  if (lod > 1)
    for (let u = 0.22; u < w.length - 0.18; u += 0.34)
      surfaceFace(out, stone, w, u - 0.045, u + 0.045, eave - 0.209, eave - 0.119, 0.144, c.bevel);
}

function sideWalls(out, lod) {
  for (const index of [0, 2]) {
    const w = walls[index];
    const n = lod === 0 ? 4 : lod === 1 ? 7 : 13;
    const centers = [w.length * 0.336, w.length * 0.691];
    const holes = centers.map((u) => pointed(u, 0.618, 3.83, 5.24, 0.89, n));
    flat(
      out,
      lime,
      w,
      rectangle(0, w.length, dado, eave),
      holes,
      0,
      index === 0 ? c.red : c.redSide,
    );
    wallFinish(out, w, lod);
    for (const [i, u] of centers.entries()) lancet(out, w, u, lod, holes[i]);
    for (const t of [0, 0.14, 0.484, 0.585, 0.845, 1])
      pilaster(out, w, t * w.length, t === 0 || t === 1 ? 0.77 : 0.53, lod);
    if (lod > 1)
      for (const t of [0, 1]) {
        const u = t ? w.length - 0.12 : 0.11;
        beam(
          out,
          wood,
          w.p(u, dado + 0.06, 0.164),
          w.p(u, eave + 0.1, 0.164),
          0.072,
          0.069,
          c.lead,
        );
      }
  }
}

function oculus(out, w, u, lod, opening) {
  const y = 5.18,
    r = 0.738;
  const n = opening.length;
  const outer = circle(u, y, 0.945, n);
  stoneRing(out, w, outer, opening, lod, 0.129);
  flat(out, glass, w, opening, [], -0.29, c.glassDeep);
  if (lod === 0) return;
  const bevel = circle(u, y, 0.628, n);
  flat(out, stone, w, opening, [bevel], -0.21, c.bevel);
  for (const [i, [dx, dy]] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ].entries()) {
    const ring = circle(u + dx * 0.292, y + dy * 0.292, 0.265, lod === 3 ? 20 : 12);
    flat(out, glass, w, ring, [], -0.265, i % 2 ? c.glassWarm : c.glass);
    if (lod > 1)
      for (const [a, b] of pairs(closed(ring)))
        beam(out, stone, w.p(...a, -0.223), w.p(...b, -0.223), 0.037, 0.031, c.woodStone);
  }
  flat(out, stone, w, circle(u, y, 0.106, lod === 3 ? 16 : 8), [], -0.175, c.woodStone);
  surfaceFace(
    out,
    wood,
    w,
    u - 0.023,
    u + 0.023,
    y - r + 0.107,
    y + r - 0.107,
    -0.252,
    c.walnutDeep,
  );
  surfaceFace(out, wood, w, u - r + 0.11, u + r - 0.11, y - 0.021, y + 0.021, -0.243, c.walnutDeep);
}

function portal(out, w, u, lod, opening) {
  const y = 0.228,
    top = 2.79,
    r = 1.052;
  const n = lod === 0 ? 6 : lod === 1 ? 10 : 17;
  stoneRing(out, w, rounded(u, r + 0.247, y - 0.063, top, 0.953, n), opening, lod, 0.194);
  flat(out, wood, w, opening, [], -0.284, c.walnut);
  const lunette = rounded(u, r - 0.045, top - 0.054, top, 0.663, n);
  flat(out, stone, w, lunette, [], -0.231, c.ivory);
  if (lod === 0) return;
  surfaceFace(
    out,
    stone,
    w,
    u - r + 0.022,
    u + r - 0.029,
    top - 0.11,
    top + 0.024,
    -0.207,
    c.yellow,
  );
  surfaceFace(out, wood, w, u - 0.034, u + 0.034, y + 0.028, top - 0.16, -0.21, c.walnutDeep);
  for (const sign of [-1, 1]) {
    const x = u + sign * 0.497;
    for (const [low, hi] of [
      [0.5, 1.155],
      [1.37, 2.55],
    ]) {
      surfaceFace(out, wood, w, x - 0.365, x + 0.369, low, hi, -0.213, c.walnutLight);
      surfaceFace(
        out,
        wood,
        w,
        x - 0.289,
        x + 0.297,
        low + 0.077,
        hi - 0.079,
        -0.181,
        c.walnutDeep,
      );
      if (lod > 1)
        surfaceFace(out, wood, w, x - 0.253, x + 0.26, low + 0.113, hi - 0.117, -0.166, c.walnut);
    }
    surfaceFace(
      out,
      glass,
      w,
      u + sign * 0.123 - 0.024,
      u + sign * 0.123 + 0.024,
      1.16,
      1.289,
      -0.137,
      c.iron,
    );
  }
  if (lod > 1) {
    const shield = [
      [u - 0.156, top + 0.39],
      [u + 0.156, top + 0.39],
      [u + 0.144, top + 0.209],
      [u, top + 0.137],
      [u - 0.136, top + 0.209],
    ];
    flat(out, stone, w, shield, [], -0.179, c.ochre);
    for (const [dx, dy] of [
      [-0.067, 0.325],
      [0.066, 0.325],
      [0, 0.239],
    ])
      flat(out, lime, w, circle(u + dx, top + dy, 0.033, 8), [], -0.159, c.redFine);
  }
}

function principalFace(out, lod) {
  const w = walls[1],
    u = w.length * 0.5;
  const n = lod === 0 ? 6 : lod === 1 ? 10 : 17;
  const door = rounded(u, 1.052, 0.228, 2.79, 0.717, n);
  const round = circle(u, 5.18, 0.738, lod === 0 ? 12 : lod === 1 ? 20 : 32);
  flat(out, lime, w, rectangle(0, w.length, base, eave), [door, round], 0, c.redLight);
  // Leave the base wall clear around the cut door, adding the stone band to either side.
  for (const [a, b] of [
    [0, u - 1.054],
    [u + 1.053, w.length],
  ]) {
    surfaceFace(out, stone, w, a, b, base, dado, 0.041, c.gray);
    surfaceFace(out, stone, w, a, b, dado - 0.154, dado - 0.017, 0.073, c.sill);
  }
  surfaceFace(out, stone, w, u - 1.054, u + 1.053, base, 0.227, 0.042, c.grayBase);
  surfaceFace(out, lime, w, 0, w.length, eave - 0.204, eave, 0.192, c.ivory);
  surfaceFace(out, stone, w, 0, w.length, eave - 0.35, eave - 0.197, 0.136, c.yellow);
  for (const v of [0, w.length]) pilaster(out, w, v, 1.08, lod);
  const niche = pointed(u, 1.624, 3.923, 5.11, 1.482, n);
  const inner = pointed(u, 1.421, 4.105, 5.113, 1.274, n);
  flat(out, stone, w, niche, [inner], 0.091, c.cream);
  if (lod > 0) reveal(out, stone, w, inner, 0.091, 0.013, c.bevel);
  oculus(out, w, u, lod, round);
  portal(out, w, u, lod, door);
  for (const side of [-1, 1]) {
    const a = u + side * 1.622;
    surfaceFace(out, stone, w, a - 0.108, a + 0.108, dado, 3.982, 0.129, c.yellow);
    surfaceFace(out, lime, w, a - 0.076, a + 0.077, dado + 0.079, 4.082, 0.165, c.ivory);
    surfaceFace(out, stone, w, a - 0.177, a + 0.177, 3.91, 4.103, 0.192, c.cream);
  }
  surfaceFace(out, stone, w, u - 1.66, u + 1.662, 3.894, 4.012, 0.152, c.ivory);
  for (const [x, Z, y, Y] of [
    [1.23, entryPlan[1] + 0.74, -0.028, 0.106],
    [1.14, entryPlan[1] + 0.412, 0.097, 0.231],
  ])
    block(out, stone, entryPlan[0] - x, entryPlan[0] + x, entryPlan[1] - 0.19, Z, y, Y, c.sill);
}

function rearWall(out, lod) {
  const w = walls[3];
  surfaceFace(out, lime, w, 0, w.length, dado, eave, 0, c.redRear);
  wallFinish(out, w, lod);
  for (const u of [0, w.length]) pilaster(out, w, u, 0.84, lod);
}

function clayRibs(out, west, east, forward, reverse) {
  const course = (x, z, lift) => [
    x,
    mix(ridge, eave + 0.116, Math.abs(x) / (x < 0 ? -west : east)) + lift,
    z,
  ];
  const profile = [
    [-0.078, 0.003],
    [-0.035, 0.047],
    [0.034, 0.046],
    [0.08, 0.003],
  ];
  const spacing = (forward - reverse) / 35;
  for (let i = 0; i < 35; i++) {
    const z = reverse + spacing * (i + 0.5);
    for (const side of [west, east]) {
      for (const [p, q] of pairs(profile)) {
        const sections = [
          [side, 0],
          [side * 0.77, 0.003],
          [side * 0.51, 0.003],
          [side * 0.26, 0.002],
          [side * 0.018, 0],
        ];
        for (const [[a, liftA], [b, liftB]] of pairs(sections))
          face(
            out,
            roof,
            [
              course(a, z + p[0], p[1] + liftA),
              course(b, z + p[0], p[1] + liftB),
              course(b, z + q[0], q[1] + liftB),
              course(a, z + q[0], q[1] + liftA),
            ],
            up,
            side < 0 ? c.tileSun : c.tile,
          );
      }
    }
  }
}

function roofscape(out, lod) {
  const frontZ = entryPlan[1],
    rearZ = site.rearPlan[1];
  const xL = Math.min(...plan.map((p) => p[0])) - 0.28,
    xR = Math.max(...plan.map((p) => p[0])) + 0.3;
  const forward = frontZ - 0.03,
    reverse = rearZ - 0.25;
  const endA = [0, ridge, forward],
    endB = [0, ridge, reverse];
  const rim = [
    [xL, eave + 0.116, reverse],
    [xL, eave + 0.116, forward],
    [xR, eave + 0.116, forward],
    [xR, eave + 0.116, reverse],
  ];
  const [a, b, c1, d] = rim;
  face(out, roof, [a, b, endA, endB], up, c.tileSun);
  face(out, roof, [endB, endA, c1, d], up, c.tile);
  if (lod === 3) clayRibs(out, xL, xR, forward, reverse);
  const soffit = rim.map(([x, , z]) => [x, eave - 0.023, z]);
  face(out, wood, soffit, down, c.shadow);
  for (const [i, [A, B]] of pairs(closed(rim)).entries()) {
    const C = soffit[i],
      D = soffit[(i + 1) % soffit.length];
    face(out, stone, [C, D, B, A], [C[2] - D[2], 0, D[0] - C[0]], c.yellow);
  }
  if (lod > 0) beam(out, roof, endA, endB, 0.18, 0.15, c.tileRidge);
  const x = Math.abs(plan[0][0]);
  const rearLeft = mix(ridge, eave + 0.116, x / -xL);
  const rearRight = mix(ridge, eave + 0.116, x / xR);
  const rearFace = [
    [-x, eave - 0.021, rearZ - 0.027],
    [x, eave - 0.021, rearZ - 0.027],
    [x, rearRight + 0.006, rearZ - 0.027],
    [0, ridge + 0.006, rearZ - 0.027],
    [-x, rearLeft + 0.006, rearZ - 0.027],
  ];
  face(out, lime, rearFace, back, c.redRear);
  for (const [start, end] of [
    [a, endB],
    [endB, d],
  ])
    beam(
      out,
      stone,
      [start[0], start[1] - 0.026, reverse + 0.013],
      [end[0], end[1] - 0.026, reverse + 0.013],
      0.118,
      0.085,
      c.woodStone,
    );
  const outward = frontZ + 0.105;
  const f = walls[1],
    u = f.length * 0.5;
  const pedimentProfile = [
    [0, eave],
    [f.length, eave],
    [u, pediment],
  ];
  flat(out, lime, f, pedimentProfile, [], 0.111, c.redLight);
  face(
    out,
    lime,
    pedimentProfile.map((p) => f.p(...p, -0.29)),
    back,
    c.redRear,
  );
  reveal(out, stone, f, [...pedimentProfile].reverse(), 0.111, -0.29, c.yellow);
  const A = [-x - 0.09, eave - 0.02, outward + 0.142],
    B = [0, pediment + 0.072, outward + 0.142],
    C = [x + 0.082, eave - 0.019, outward + 0.142];
  for (const [a, b] of [
    [A, B],
    [B, C],
  ]) {
    beam(out, stone, a, b, 0.186, 0.292, c.cream);
    beam(
      out,
      glass,
      [a[0], a[1] + 0.115, a[2] - 0.017],
      [b[0], b[1] + 0.115, b[2] - 0.017],
      0.115,
      0.34,
      c.lead,
    );
  }
  // The painted disc near the peak is a shallow ornament rather than a second window.
  const n = lod === 0 ? 12 : lod === 1 ? 18 : 32,
    y = 7.994;
  flat(out, lime, f, circle(u, y, 0.646, n), [], 0.124, c.ivory);
  flat(out, lime, f, circle(u, y, 0.493, n), [], 0.139, c.yellow);
  flat(out, lime, f, circle(u, y, 0.113, lod > 1 ? 16 : 8), [], 0.158, c.ochre);
  const crossZ = outward + 0.029;
  beam(
    out,
    glass,
    [0, pediment + 0.17, crossZ],
    [0, pediment + 0.817, crossZ],
    0.063,
    0.05,
    c.iron,
  );
  beam(
    out,
    glass,
    [-0.196, pediment + 0.606, crossZ],
    [0.196, pediment + 0.606, crossZ],
    0.052,
    0.045,
    c.iron,
  );
  block(
    out,
    glass,
    -0.092,
    0.092,
    crossZ - 0.12,
    crossZ + 0.22,
    pediment + 0.041,
    pediment + 0.174,
    c.lead,
  );
}

function build(out, lod) {
  const local = {
    addConvexPolygon: (s, r, p, n, uv, c) =>
      out.addConvexPolygon(s, r, p.map(world), world(n), uv, c),
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(world), world(n), uv, c),
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(world), world(n), uv, c),
  };
  sideWalls(local, lod);
  principalFace(local, lod);
  rearWall(local, lod);
  roofscape(local, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
