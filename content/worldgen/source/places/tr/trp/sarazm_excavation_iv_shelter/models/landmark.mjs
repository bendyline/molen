import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: surface('roof', 'metal_corrugated', 0.71, 0.15),
  steel: surface('trim', 'metal_painted', 0.74, 0.14),
  foot: surface('foundation', 'concrete_plain', 0.88),
  ground: surface('foundation', 'earth_rammed', 0.97),
  adobe: surface('wall', 'earth_adobe', 0.94),
  brick: surface('trim', 'brick_stack', 0.95),
  gravel: surface('foundation', 'gravel', 0.97),
};
const C = palette({
  roof: 'b0ac9a',
  shadowRoof: 'b3a48a',
  steel: 'bdaf97',
  truss: 'c1b7a6',
  end: '9b9989',
  concrete: 'b9b6ab',
  earth: 'aca295',
  dust: 'a39983',
  gravel: 'a69d8b',
  adobe: 'beb6a8',
  low: 'a49b8d',
  brick: 'bfb5a3',
  brick2: 'c5bbaa',
  shadow: '6d6458',
  floor: 'aba090',
  upper: 'b2a489',
  lime: 'cfbfa1',
});
const {
  axis: [U, V],
  roof,
  opening,
  openingRim,
  reportedP4InModel: burial,
  legs,
} = JSON.parse(readFileSync(new URL('../sarazm-plan.json', import.meta.url), 'utf8'));
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];
const [wx, wz] = U,
  [vx, vz] = V;
const world = ([x, y, z]) => [x * wx + z * vx, y, x * wz + z * vz];
const seq = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const shade = (a, b, f) => a.map((m, i) => mix(m, b[i], f));
const random = (a, b) => ((a * 167 + b * 613 + 71 * a * b + 748) % 2393) / 2393;
const corners = {
  west: opening[0][0],
  east: opening[2][0],
  north: opening[1][1],
  south: opening[0][1],
};
const ease = (w) => Math.max(0, Math.min(1, w));
function sample(edge, t) {
  const x = Math.min(11.999999, Math.max(0, t * 12)),
    i = Math.floor(x);
  return mix(openingRim[edge][i].y, openingRim[edge][i + 1].y, x - i);
}
function grade(x, z) {
  const s = ease((x - corners.west) / (corners.east - corners.west));
  const t = ease((z - corners.north) / (corners.south - corners.north));
  const along = mix(sample(0, 1 - t), sample(2, t), s);
  const across = mix(sample(1, s), sample(3, 1 - s), t);
  const cornersGrade = mix(
    mix(sample(1, 0), sample(1, 1), s),
    mix(sample(3, 1), sample(3, 0), s),
    t,
  );
  return along + across - cornersGrade;
}
const bed = (x, z) => grade(x, z) - 0.9 + 0.055 * Math.sin(x * 0.58) * Math.cos(z * 0.71);
const top = (x, z) => 4.58 + grade(x, z) * 0.36;
const ridge = (x, z) => top(x, z) + 0.59 * (1 - Math.min(1, Math.abs(z) / 15.75));

function target(out) {
  const f = (k) => (s, n, p, norm, uv, c) => out[k](s, n, p.map(world), world(norm), uv, c);
  return {
    addTriangle: f('addTriangle'),
    addQuad: f('addQuad'),
    addConvexPolygon: f('addConvexPolygon'),
  };
}
const strip = (out, slot, a, b, d, c) => beam(out, slot, a, b, d, d, c);

function roofSkin(out, lod) {
  const start = roof[0],
    end = roof[3],
    back = roof[1],
    far = roof[2];
  const number = [1, 4, 8, 16][lod];
  const edge = (t, w) => [
    mix(mix(start[0], end[0], t), mix(back[0], far[0], t), w),
    mix(mix(start[1], end[1], t), mix(back[1], far[1], t), w),
  ];
  const p = (t, w, raise = 0) => {
    const [x, z] = edge(t, w);
    return [x, ridge(x, z) + raise, z];
  };
  for (let i = 0; i < number; i++)
    for (const [a, b] of [
      [0, 0.5],
      [0.5, 1],
    ]) {
      const s = i / number,
        t = (i + 1) / number;
      face(
        out,
        'roof',
        [p(s, a, 0.04), p(t, a, 0.04), p(t, b, 0.04), p(s, b, 0.04)],
        UP,
        shade(C.roof, C.end, (i % 4) * 0.035),
      );
      face(
        out,
        'roof',
        [p(s, a, -0.035), p(t, a, -0.035), p(t, b, -0.035), p(s, b, -0.035)],
        DOWN,
        C.shadowRoof,
      );
      if (lod > 0) strip(out, 'steel', p(s, 0.5, 0.06), p(t, 0.5, 0.06), 0.074, C.end);
      if (lod > 1) strip(out, 'steel', p(t, a, 0.044), p(t, b, 0.044), 0.046, C.truss);
    }
  for (const [a, b, c, d] of [
    [0, 0, 1, 0],
    [0, 1, 1, 1],
    [0, 0, 0, 0.5],
    [0, 0.5, 0, 1],
    [1, 0, 1, 0.5],
    [1, 0.5, 1, 1],
  ])
    strip(out, 'steel', p(a, b, -0.058), p(c, d, -0.058), lod === 0 ? 0.14 : 0.101, C.truss);
}

function lattice(out, lod) {
  const inner = [
    [-14.68, 14.8],
    [-14.66, -14.78],
    [14.62, -14.77],
    [14.61, 14.79],
  ];
  const x = seq(-14.63, 14.63, [3, 5, 8, 10][lod]);
  const z = seq(-14.77, 14.77, [3, 5, 8, 10][lod]);
  const high = (x, z) => [x, ridge(x, z) - 0.107, z];
  const low = (x, z) => [x, top(x, z) - 1.085, z];
  const visible = (i, j, max) => lod !== 0 || i === 0 || i === max || j === 0 || j === max;
  const w = lod === 0 ? 0.102 : lod === 1 ? 0.074 : 0.055;
  for (let i = 0; i < x.length; i++)
    for (let j = 0; j < z.length; j++) {
      if (i && visible(i, j, x.length - 1)) {
        strip(out, 'steel', high(x[i - 1], z[j]), high(x[i], z[j]), w, C.steel);
        if (lod > 0 || i % 2 === 0) {
          strip(out, 'steel', low(x[i - 1], z[j]), low(x[i], z[j]), w, C.truss);
          strip(out, 'steel', high(x[i - 1], z[j]), low(x[i], z[j]), w * 0.79, C.truss);
        }
      }
      if (j && visible(i, j, z.length - 1)) {
        strip(out, 'steel', high(x[i], z[j - 1]), high(x[i], z[j]), w, C.steel);
        if (lod > 0 || j % 2 === 0) {
          strip(out, 'steel', low(x[i], z[j - 1]), low(x[i], z[j]), w, C.truss);
          strip(out, 'steel', low(x[i], z[j - 1]), high(x[i], z[j]), w * 0.79, C.truss);
        }
      }
      if (lod > 1 && j && i) {
        strip(out, 'steel', low(x[i - 1], z[j - 1]), high(x[i], z[j]), w * 0.83, C.truss);
        if (lod > 2)
          strip(out, 'steel', high(x[i - 1], z[j]), low(x[i], z[j - 1]), w * 0.81, C.steel);
      }
    }
  for (let i = 0; i < inner.length; i++) {
    const [x, z] = inner[i],
      [u, v] = inner[(i + 1) % inner.length];
    strip(out, 'steel', low(x, z), low(u, v), 0.11, C.end);
  }
  for (const {
    point: [x, z],
    grade: g,
  } of legs) {
    const h = top(x, z) - 2.4;
    const [u, v] = [Math.sign(x), Math.sign(z)];
    block(out, 'foot', x - 0.21, g - 0.25, z - 0.21, 0.42, h - g + 0.26, 0.42, C.concrete);
    const anchor = [x, h - 0.041, z];
    for (const [a, b] of [
      [-2.8 * u, 0],
      [0, -2.42 * v],
      [0.86 * u, 0.83 * v],
    ]) {
      strip(out, 'steel', anchor, low(x + a, z + b), lod === 0 ? 0.139 : 0.105, C.truss);
    }
    if (lod > 1) {
      block(out, 'steel', x - 0.27, h - 0.065, z - 0.25, 0.54, 0.13, 0.5, C.end);
      for (const a of [-0.205, 0.205])
        for (const b of [-0.205, 0.205])
          block(out, 'steel', x + a - 0.03, h + 0.045, z + b - 0.03, 0.06, 0.075, 0.06, C.steel);
    }
  }
}

function floor(out, lod) {
  const n = [2, 5, 8, 12][lod];
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++) {
      const x = mix(corners.west, corners.east, col / n),
        u = mix(corners.west, corners.east, (col + 1) / n);
      const z = mix(corners.north, corners.south, row / n),
        v = mix(corners.north, corners.south, (row + 1) / n);
      const point = (x, z) => [x, bed(x, z), z];
      face(
        out,
        'gravel',
        [point(x, z), point(u, z), point(u, v), point(x, v)],
        UP,
        shade(C.earth, C.floor, random(row, col) * 0.6),
      );
    }
  for (let e = 0; e < openingRim.length; e++) {
    const nodes = openingRim[e];
    const [edgeStart] = nodes;
    const edgeEnd = nodes.at(-1);
    const [nx, nz] = [edgeEnd.point[1] - edgeStart.point[1], edgeStart.point[0] - edgeEnd.point[0]];
    const l = Math.hypot(nx, nz);
    const iX = nx / l,
      iZ = nz / l;
    const pts =
      lod === 0
        ? nodes.filter((_, i) => i % 4 === 0)
        : lod === 1
          ? nodes.filter((_, i) => i % 2 === 0)
          : nodes;
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j],
        b = pts[j + 1];
      const p = (n, h, d = 0) => [n.point[0] + d * iX, h, n.point[1] + d * iZ];
      const a0 = bed(...a.point) - 0.14,
        b0 = bed(...b.point) - 0.14;
      const a1 = a.y + 0.024,
        b1 = b.y + 0.024;
      face(
        out,
        'adobe',
        [p(a, a0), p(b, b0), p(b, b1), p(a, a1)],
        [-iX, 0, -iZ],
        shade(C.low, C.adobe, random(e, j) * 0.45),
      );
      face(
        out,
        'gravel',
        [p(a, a1), p(b, b1), p(b, b.y + 0.096, 0.4), p(a, a.y + 0.096, 0.4)],
        UP,
        C.gravel,
      );
      if (lod > 1) {
        const len = Math.hypot(a.point[0] - b.point[0], a.point[1] - b.point[1]);
        const count = Math.floor(len / 0.4);
        for (let k = 0; k < count; k++) {
          const f = (k + 0.5) / count,
            u = f - 0.019,
            v = f + 0.019;
          const q = (t, y) => [
            mix(a.point[0], b.point[0], t) - 0.008 * iX,
            y,
            mix(a.point[1], b.point[1], t) - 0.008 * iZ,
          ];
          const h = mix(a1, b1, f);
          face(
            out,
            'brick',
            [q(u, h - 0.265), q(v, h - 0.265), q(v, h - 0.012), q(u, h - 0.012)],
            [-iX, 0, -iZ],
            C.dust,
          );
        }
      }
    }
  }
}

/** Low conservation brickwork stops at the height and rough break shown in the photograph. */
function ruinline(out, a, b, thickness, height, lod, seed, ring = false) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz);
  const nx = dz / len,
    nz = -dx / len;
  const rounds = ring ? 1 : Math.ceil(len / [8, 3.15, 1.79, 0.98][lod]);
  const strips = seq(0, 1, rounds);
  const wall = ring ? 'adobe' : 'ground';
  const tip = (t, s, upper) => {
    const x = mix(a[0], b[0], t) + nx * s,
      z = mix(a[1], b[1], t) + nz * s;
    const drift = ring ? 0 : (random(seed, Math.round(t * 23)) - 0.4) * 0.104;
    return [x, bed(x, z) + (upper ? height + drift : -0.091), z];
  };
  for (let i = 0; i < rounds; i++) {
    const a = strips[i],
      b = strips[i + 1],
      r = thickness * 0.5;
    const l0 = tip(a, r, false),
      r0 = tip(b, r, false),
      l1 = tip(a, r, true),
      r1 = tip(b, r, true);
    const q0 = tip(a, -r, false),
      s0 = tip(b, -r, false),
      q1 = tip(a, -r, true),
      s1 = tip(b, -r, true);
    face(
      out,
      wall,
      [l0, r0, r1, l1],
      [nx, 0, nz],
      shade(C.low, C.adobe, random(i, seed) * 0.6 + 0.18),
    );
    face(
      out,
      wall,
      [q0, s0, s1, q1],
      [-nx, 0, -nz],
      shade(C.low, C.adobe, random(seed, i) * 0.55 + 0.18),
    );
    face(out, 'brick', [l1, r1, s1, q1], UP, shade(C.brick, C.brick2, random(seed, 2 + i)));
    if (i === 0) face(out, 'adobe', [l0, l1, q1, q0], [-dx, 0, -dz], C.low);
    if (i === rounds - 1) face(out, 'adobe', [r0, r1, s1, s0], [dx, 0, dz], C.low);
  }
}

const preserved = [
  [[-11, -9.85], [11.44, -9.85], 0.52, 0.5],
  [[11.44, -9.85], [11.44, 10.54], 0.62, 0.63],
  [[-11.15, 10.48], [11.44, 10.48], 0.69, 0.73],
  [[-11.15, 10.48], [-11.15, -8.15], 0.55, 0.63],
  [[-0.6, 4.8], [-10.64, 4.8], 0.61, 0.77],
  [[-10.12, 4.82], [-10.12, 10.41], 0.6, 0.74],
  [[-5.7, 4.92], [-5.7, 10.48], 0.6, 0.67],
  [[1.45, 4.27], [9.57, 4.27], 0.53, 0.71],
  [[3.22, 4.27], [3.22, 10.2], 0.57, 0.71],
  [[9.22, 4.27], [9.22, 10.34], 0.6, 0.6],
  [[2.33, -9.65], [2.33, -5.93], 0.53, 0.62],
  [[2.33, -5.94], [10.96, -5.94], 0.61, 0.57],
  [[9.92, -5.86], [9.92, -1.22], 0.65, 0.61],
  [[6.42, -4.97], [6.42, 3.87], 0.52, 0.56],
  [[6.42, -1.25], [11.22, -1.25], 0.56, 0.58],
  [[-9.13, -6.56], [-4.26, -6.56], 0.38, 0.24],
  [[-10.45, 2.7], [-7.26, 2.7], 0.53, 0.37],
];
function ruins(out, lod) {
  for (const [i, [a, b, w, h]] of preserved.entries()) {
    if (lod === 0 && i > 7) continue;
    ruinline(out, a, b, w, h, lod, i);
  }
  const [x, z] = burial;
  for (const [i, [radius, segmentStart, segmentEnd, h]] of [
    [6.67, 31, 323, 0.61],
    [4.25, 23, 316, 0.5],
  ].entries()) {
    const arc = seq(segmentStart, segmentEnd, [8, 16, 28, 44][lod]);
    const point = (t) => {
      const a = (t * Math.PI) / 180;
      return [x + radius * Math.cos(a), z + radius * Math.sin(a)];
    };
    for (let j = 0; j < arc.length - 1; j++)
      ruinline(
        out,
        point(arc[j]),
        point(arc[j + 1]),
        i === 0 ? 0.63 : 0.57,
        h,
        lod,
        i + j + 41,
        true,
      );
  }
}

function build(output, lod) {
  const out = target(output);
  roofSkin(out, lod);
  lattice(out, lod);
  floor(out, lod);
  ruins(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['gravel'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['gravel'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['gravel'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['gravel'] });
export const buildMaster = buildCloseup;
