import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  rgb,
  pointedArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  face,
  edge,
  cap,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.97 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.28 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.98 },
};
const C = {
  wall: rgb('a9a494'),
  stone: rgb('bcb8a8'),
  trim: rgb('c0baa8'),
  metal: rgb('727a7d'),
  dark: rgb('242a28'),
};
const palette = ['b2ad9d', 'a9a595', 'b9b3a1', 'a1a095', 'b5ac99', 'acaa9d'].map(rgb);
const noise = (a, b) => {
  let n = (Math.imul(a + 29, 73856093) ^ Math.imul(b + 11, 19349663)) >>> 0;
  n = Math.imul(n ^ (n >>> 16), 0x21f0aaad);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967295;
};
const square = (h) => [
  [-h, h],
  [-h, -h],
  [h, -h],
  [h, h],
];
const octagon = (r) =>
  Array.from({ length: 8 }, (_, k) => {
    const a = ((k + 0.5) * Math.PI) / 4;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
function shape(o, d) {
  const r = o.w * 0.64,
    s = o.y + o.h - r,
    arc = pointedArch(o.w / 2, r, d === 0 ? 1 : d === 1 ? 3 : 6);
  return [
    [o.u - o.w / 2, o.y],
    [o.u + o.w / 2, o.y],
    ...arc
      .slice()
      .reverse()
      .map(([u, y]) => [o.u + u, s + y]),
  ];
}
function opening(u, y, w, h) {
  return { u, y, w, h };
}
function wall(out, a, b, low, top, holes, d, seed = 0, taper = false) {
  const e = edge(a, b);
  if (taper) {
    const P = e.p;
    e.p = (u, y, dep = 0) => {
      const q = P(u, y, dep),
        r = 1 + (0.354 / 5.026) * (1 - (y + 0.25) / 1.95);
      return [q[0] * r, q[1], q[2] * r];
    };
  }
  const W = e.length,
    loops = holes.map((o) => shape(o, d)),
    outline = [
      [0, low],
      [W, low],
      [W, top],
      [0, top],
    ],
    all = [...outline, ...loops.flat()],
    starts = loops.map((_, i) => 4 + loops.slice(0, i).reduce((n, p) => n + p.length, 0)),
    indices = earcut(all.flat(), starts, 2);
  for (let i = 0; i < indices.length; i += 3)
    face(
      out,
      'wall',
      indices.slice(i, i + 3).map((k) => e.p(...all[k])),
      e.normal,
      C.wall,
    );
  if (d > 0) {
    const pitch = [0, 1.0, 0.38, 0.24][d],
      mean = [0, 1.65, 0.62, 0.43][d];
    for (let row = 0, y = low + 0.02; y < top - 0.05; y += pitch, row++)
      for (let k = 0, u = -noise(seed, row) * mean; u < W; k++) {
        const span = mean * (0.55 + noise(k + seed, row) * 0.9),
          x0 = Math.max(0.015, u + 0.012),
          x1 = Math.min(W - 0.015, u + span - 0.012),
          y0 = y + 0.016 + pitch * 0.29 * noise(row, k),
          y1 = Math.min(top - 0.022, y + pitch * (0.81 + 0.18 * noise(k, row + seed)));
        if (
          x1 > x0 + 0.07 &&
          y1 > y0 &&
          !holes.some(
            (o) =>
              x0 < o.u + o.w / 2 + 0.22 &&
              x1 > o.u - o.w / 2 - 0.22 &&
              y0 < o.y + o.h + 0.25 &&
              y1 > o.y - 0.12,
          )
        ) {
          const wi = x1 - x0,
            he = y1 - y0,
            pts = [
              [x0 + wi * 0.1, y0],
              [x1 - wi * 0.07, y0 + 0.025],
              [x1, y0 + he * 0.43],
              [x1 - wi * 0.05, y1],
              [x0 + wi * 0.05, y1 - 0.02],
              [x0, y0 + he * 0.47],
            ];
          face(
            out,
            'stone',
            pts.map((p) => e.p(...p, 0.012 + 0.012 * noise(row + 2, k))),
            e.normal,
            palette[Math.floor(noise(k, row + seed) * palette.length)],
          );
        }
        u += span;
      }
  }
  for (let j = 0; j < holes.length; j++) {
    const o = holes[j],
      ring = loops[j],
      depth = d === 0 ? 0.03 : 0.3;
    const ids = earcut(ring.flat());
    for (let i = 0; i < ids.length; i += 3)
      face(
        out,
        'dark',
        ids.slice(i, i + 3).map((k) => e.p(...ring[k], -depth)),
        e.normal,
        C.dark,
      );
    for (let k = 0; k < ring.length; k++) {
      const p = ring[k],
        q = ring[(k + 1) % ring.length];
      const center = e.p(o.u, o.y + o.h / 2),
        mid = e.p((p[0] + q[0]) / 2, (p[1] + q[1]) / 2),
        inward = center.map((v, i) => v - mid[i]);
      face(
        out,
        'trim',
        [e.p(...p), e.p(...q), e.p(...q, -depth), e.p(...p, -depth)],
        inward,
        C.trim,
      );
    }
    if (d > 0) {
      const outer = shape({ ...o, w: o.w + 0.32, h: o.h + 0.17, y: o.y - 0.015 }, d);
      for (let k = 1; k < ring.length; k++) {
        const p = ring[k],
          q = ring[(k + 1) % ring.length],
          P = outer[k],
          Q = outer[(k + 1) % ring.length];
        face(
          out,
          'trim',
          [e.p(...p, 0.025), e.p(...q, 0.025), e.p(...Q, 0.025), e.p(...P, 0.025)],
          e.normal,
          C.trim,
        );
      }
    }
    if (d >= 2) {
      for (let x = o.u - o.w / 2 + 0.1; x < o.u + o.w / 2 - 0.06; x += 0.14) {
        const dx = Math.abs(x - o.u) / (o.w / 2),
          height = o.y + o.h - o.w * 0.64 + o.w * 0.64 * Math.pow(Math.max(0, 1 - dx), 0.65);
        beam(
          out,
          'metal',
          e.p(x, o.y + 0.035, -0.22),
          e.p(x, height - 0.06, -0.22),
          0.018,
          0.018,
          C.metal.map((v) => v * 0.55),
        );
      }
      for (let y = o.y + 0.15; y < o.y + o.h - o.w * 0.62; y += 0.17)
        beam(
          out,
          'metal',
          e.p(o.u - o.w / 2 + 0.04, y, -0.2),
          e.p(o.u + o.w / 2 - 0.04, y, -0.2),
          0.013,
          0.013,
          C.metal.map((v) => v * 0.55),
        );
    }
  }
}
function band(out, ring, y, height, depth) {
  for (let k = 0; k < ring.length; k++) {
    const a = ring[k],
      b = ring[(k + 1) % ring.length],
      e = edge(a, b);
    beam(
      out,
      'trim',
      e.p(0, y + height / 2, depth / 2),
      e.p(e.length, y + height / 2, depth / 2),
      depth,
      height,
      C.trim,
    );
  }
}
function dome(out, d) {
  const N = [16, 24, 40, 64][d],
    M = [4, 7, 12, 18][d],
    R = 4.32,
    y0 = 9.65,
    rise = 2.35,
    point = (i, j) => {
      const a = (i * 2 * Math.PI) / N,
        t = (j * Math.PI) / 2 / M;
      return [
        R * Math.cos(t) * Math.cos(a),
        y0 + rise * Math.sin(t),
        R * Math.cos(t) * Math.sin(a),
      ];
    };
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const p = point(i, j),
        q = point(i + 1, j),
        r = point(i + 1, j + 1),
        s = point(i, j + 1),
        normal = [(p[0] + q[0]) / 2, 1, (p[2] + q[2]) / 2],
        color = C.trim.map((v) => v * (0.95 + 0.07 * noise(i, j)));
      if (j === M - 1) face(out, 'stone', [p, q, [0, 12, 0]], normal, color);
      else face(out, 'stone', [p, q, r, s], normal, color);
      if (d >= 1 && j < M - 1) {
        const off = (j % 2) * 0.5,
          P = (i, j) => {
            const q = point(i, j);
            return [q[0] * 1.002, q[1] + 0.008, q[2] * 1.002];
          };
        face(
          out,
          'stone',
          [
            P(i + off + 0.015, j + 0.035),
            P(i + 1 + off - 0.015, j + 0.035),
            P(i + 1 + off - 0.015, j + 1 - 0.035),
            P(i + off + 0.015, j + 1 - 0.035),
          ],
          normal,
          palette[Math.floor(noise(i + 100, j) * palette.length)].map((v) => v * 1.06),
        );
      }
    }
}
function stairs(out, d) {
  const n = d === 0 ? 7 : 14,
    z0 = 5.05,
    z1 = 9.4,
    y = 1.95,
    W = 2.55;
  box(out, 'metal', [-W / 2, y - 0.13, 4.96], [W / 2, y, 5.48], C.metal);
  for (let i = 0; i < n; i++) {
    const za = z0 + ((z1 - z0) * i) / n,
      zb = z0 + ((z1 - z0) * (i + 1)) / n,
      top = y - ((y - 0.06) * i) / n;
    box(out, 'metal', [-W / 2, top - 0.095, za], [W / 2, top, zb], C.metal);
  }
  for (const x of [-1.32, 1.32]) {
    beam(out, 'metal', [x, -0.1, z1], [x, y, 5.45], 0.12, 0.16, C.metal);
    beam(out, 'metal', [x, 0.99, z1], [x, y + 0.93, 5.25], 0.11, 0.11, C.metal);
    const n = d === 0 ? 2 : 4;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        z = z1 + (5.25 - z1) * t,
        h = -0.1 + (y + 0.1) * t;
      beam(out, 'metal', [x, h, z], [x, h + 0.94, z], 0.085, 0.085, C.metal);
    }
    if (d > 0)
      for (let i = 0; i < 4; i++) {
        const a = i / 4,
          b = (i + 1) / 4,
          z = (a) => z1 + (5.25 - z1) * a,
          h = (a) => 0.06 + (y - 0.06) * a;
        beam(out, 'metal', [x, h(a) + 0.13, z(a)], [x, h(b) + 0.84, z(b)], 0.065, 0.065, C.metal);
        beam(out, 'metal', [x, h(a) + 0.84, z(a)], [x, h(b) + 0.13, z(b)], 0.065, 0.065, C.metal);
      }
  }
}
function drumTint(out) {
  return Object.fromEntries(
    ['addQuad', 'addTriangle', 'addConvexPolygon'].map((method) => [
      method,
      (...args) => {
        if (['wall', 'stone'].includes(args[0]))
          args[args.length - 1] = args.at(-1).map((v) => v * 0.68);
        out[method](...args);
      },
    ]),
  );
}
function build(out, d) {
  const h = 5.026,
    main = square(h),
    upper = square(4.82),
    drum = octagon(4.6);
  // Thickened lower footing stays beneath the plain stock ground; no terrain edits.
  for (let k = 0; k < 4; k++)
    wall(
      out,
      main[k],
      main[(k + 1) % 4],
      -0.25,
      1.7,
      k === 1 ? [opening(5.026, 0.06, 0.9, 1.36)] : [],
      d,
      110 + k,
      true,
    );
  for (let k = 0; k < 4; k++) {
    const a = main[k],
      b = main[(k + 1) % 4],
      L = 10.052,
      front = k === 3,
      oo = front
        ? [
            opening(L / 2, 1.95, 1.28, 2.35),
            opening(2.0, 2.02, 0.93, 1.43),
            opening(L - 2.0, 2.02, 0.93, 1.43),
          ]
        : [opening(L / 2, 1.9, 1.18, 2.45)];
    wall(out, a, b, 1.65, 5.65, oo, d, 9 + k);
  }
  cap(out, 'wall', main, 5.65, C.wall);
  band(out, main, 5.6, 0.12, 0.13);
  for (let k = 0; k < 4; k++)
    wall(
      out,
      upper[k],
      upper[(k + 1) % 4],
      5.64,
      7.05,
      [opening(4.82, 5.94, 0.66, 0.89)],
      d,
      30 + k,
    );
  cap(out, 'wall', upper, 7.05, C.wall);
  for (let k = 0; k < 8; k++) {
    const e = edge(drum[k], drum[(k + 1) % 8]),
      u = e.length / 2;
    wall(
      drumTint(out),
      drum[k],
      drum[(k + 1) % 8],
      7.02,
      9.5,
      [opening(u, 7.25, 0.85, 1.5)],
      d,
      60 + k,
    );
    if (d > 0) {
      const ring = shape(opening(u, 7.16, 2.04, 2.11), d);
      for (let i = 1; i < ring.length - 1; i++) {
        const a = ring[i],
          b = ring[i + 1];
        beam(
          out,
          'wall',
          e.p(...a, 0.06),
          e.p(...b, 0.06),
          0.105,
          0.095,
          C.wall.map((v) => v * 0.85),
        );
      }
    }
  }
  band(out, drum, 9.39, 0.22, 0.18);
  band(out, drum, 9.61, 0.09, 0.06);
  dome(out, d);
  stairs(out, d);
  if (d >= 2) {
    for (let k = 0; k < 4; k++) {
      const e = edge(main[k], main[(k + 1) % 4]);
      for (let j = 0; j < 3; j++) {
        const x = 1.0 + j * 4.0;
        beam(out, 'stone', e.p(x, -0.12, 0.24), e.p(x, 0.52, 0.24), 0.56, 0.48, C.stone);
      }
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
