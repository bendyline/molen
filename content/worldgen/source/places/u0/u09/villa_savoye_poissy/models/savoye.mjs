import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  green: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  terrace: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  window: { slot: 'window', graph: 'window_punched', roughness: 0.78 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  clear: {
    slot: 'window',
    localRef: 'palette:#8fa4a3',
    name: 'Villa Savoye curved entrance glass',
    baseColorFactor: [0.68, 0.78, 0.75, 0.58],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.21,
  },
};
const c = {
  white: rgb('f0eee5'),
  a: rgb('e3e0d4'),
  shade: rgb('d2d0c3'),
  sill: rgb('afae9e'),
  dark: rgb('254c44'),
  green: rgb('285c50'),
  grass: rgb('687a56'),
  roof: rgb('888476'),
  tile: rgb('b4ae9d'),
  darkMetal: rgb('4c5653'),
  steel: rgb('7f8b83'),
  blue: rgb('586a71'),
  clear: rgb('8aa6a0'),
  stone: rgb('9b967e'),
};
const { u, v } = site.axes;
const ring = site.plan.main;
const P = ([x, z]) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const W = ([x, z], y) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
const walls = ring.map((p, i) => wallFace(P(ring[(i + 1) % ring.length]), P(p)));
const uv = [
  [0.35, 0.35],
  [0.68, 0.35],
  [0.68, 0.68],
  [0.35, 0.68],
];
const lower = 2.73,
  first = 2.98,
  band = 3.86,
  lintel = 4.89,
  roof = 5.86;
function face(out, f, a, b, lo, hi, d, slot, tint) {
  if (b - a < 0.003 || hi - lo < 0.003) return;
  const p = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  if (slot === 'window') out.addQuad(slot, 'metric:uv', p, [f.normal[0], 0, f.normal[1]], uv, tint);
  else quad4(out, slot, ...p, tint);
}
function cap(out, ring, y, up, slot, tint) {
  const idx = earcut(ring.flat());
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, d] = idx.slice(i, i + 3).map((j) => ring[j]),
      cross = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    if (Math.abs(cross) > 0.0001)
      tri(out, slot, W(a, y), W(cross < 0 === up ? b : d, y), W(cross < 0 === up ? d : b, y), tint);
  }
}
function slab(out, points, lo, hi, slot, tone) {
  cap(out, points, lo, false, slot, tone);
  cap(out, points, hi, true, slot, tone);
  for (let i = 0; i < points.length; i++) {
    const f = wallFace(P(points[(i + 1) % points.length]), P(points[i]));
    face(out, f, 0, f.length, lo, hi, 0, slot, tone);
  }
}
function box(out, a, b, d, e, lo, hi, slot, color) {
  slab(out, rect(a, b, d, e), lo, hi, slot, color);
}
function column(out, x, z, lo, hi, r, n) {
  const q = Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((2 * Math.PI * i) / n),
    z + r * Math.sin((2 * Math.PI * i) / n),
  ]);
  for (let i = 0; i < q.length; i++) {
    const f = wallFace(P(q[(i + 1) % q.length]), P(q[i]));
    face(out, f, 0, f.length, lo, hi, 0, 'plaster', c.white);
  }
}
function rails(out, f, s, e, lo, hi, d, detail) {
  fbox(out, 'metal', f, s, e, hi - 0.022, hi + 0.024, d - 0.023, d + 0.023, c.steel);
  if (detail < 2) return;
  for (let j = 1; j < 3; j++) {
    const y = lo + ((hi - lo) * j) / 3;
    fbox(out, 'metal', f, s, e, y - 0.016, y + 0.016, d - 0.012, d + 0.012, c.steel);
  }
  const n = Math.ceil((e - s) / 1.45);
  for (let i = 0; i <= n; i++) {
    const x = s + ((e - s) * i) / n;
    fbox(out, 'metal', f, x - 0.023, x + 0.023, lo, hi, d - 0.025, d + 0.025, c.steel);
  }
}
function glaze(out, f, a, b, y0, y1, d, detail, clear = false, mesh = 1) {
  const n = detail === 0 ? 1 : Math.max(1, Math.round((b - a) / mesh));
  const slot = clear ? 'clear' : 'window';
  face(out, f, a, b, y0, y1, d, slot, clear ? c.clear : c.blue);
  for (let k = 0; k <= n; k++) {
    const t = a + ((b - a) * k) / n;
    if (detail > 0) fbox(out, 'metal', f, t - 0.022, t + 0.022, y0, y1, d, d + 0.036, c.darkMetal);
  }
  if (detail > 0)
    for (const h of [y0, y1])
      fbox(out, 'metal', f, a, b, h - 0.021, h + 0.021, d, d + 0.036, c.darkMetal);
}
function ribbon(out, f, detail, open) {
  const lo = 0.9,
    hi = f.length - 0.9;
  for (const [a, b, y0, y1] of [
    [0, f.length, first, band],
    [0, f.length, lintel, roof],
    [0, lo, band, lintel],
    [hi, f.length, band, lintel],
  ]) {
    face(out, f, a, b, y0, y1, 0, 'plaster', c.white);
  }
  if (!open) glaze(out, f, lo, hi, band, lintel, -0.21, detail, false, 1.38);
  else {
    const split = lo + (hi - lo) * open.fraction;
    if (open.fromFront) glaze(out, f, split, hi, band, lintel, -0.21, detail);
    else glaze(out, f, lo, split, band, lintel, -0.21, detail);
    const [f0, f1] = open.fromFront ? [lo, split] : [split, hi];
    for (let p = f0 + 0.18; p < f1; p += detail < 2 ? 3.7 : 2.2)
      fbox(out, 'plaster', f, p, p + 0.115, band, lintel, -0.25, -0.1, c.a);
  }
  if (detail > 0) {
    fbox(out, 'plaster', f, lo, hi, band - 0.019, band + 0.025, -0.19, 0.025, c.shade);
    fbox(out, 'plaster', f, lo, hi, lintel - 0.017, lintel + 0.02, -0.18, 0.022, c.shade);
  }
}
function enclosure(out, detail) {
  slab(out, ring, lower - 0.1, first, 'plaster', c.white);
  for (let i = 0; i < walls.length; i++) {
    const open =
      i === 2
        ? { fromFront: true, fraction: 0.51 }
        : i === 3
          ? { fromFront: false, fraction: 0.52 }
          : null;
    ribbon(out, walls[i], detail, open);
  }
  box(out, -9.15, 9.15, -10.54, 0.36, roof - 0.19, roof, 'terrace', c.roof);
  box(out, 0.72, 9.12, 0.35, 10.56, roof - 0.19, roof, 'terrace', c.roof);
  const f = wallFace(P([0.72, 10.1]), P([0.72, 0.2]));
  face(out, f, 0, f.length, first, roof - 0.19, 0, 'plaster', c.a);
  glaze(out, f, 0.2, f.length - 0.24, first + 0.07, roof - 0.22, 0.06, detail, false, 2.3);
  const k = wallFace(P([-9, 0.36]), P([0.72, 0.36]));
  face(out, k, 0, k.length, first + 0.045, roof - 0.19, 0, 'plaster', c.white);
  glaze(out, k, 0.32, k.length - 0.2, first + 0.12, roof - 0.25, 0.02, detail, true, 1.7);
  const nf = wallFace(P([-8.68, 10.2]), P([0.72, 10.2]));
  face(out, nf, 0, nf.length, first, band, -0.11, 'plaster', c.a);
}
function groundHouse(out, detail) {
  const n = [7, 13, 22, 30][detail],
    rx = 5.88,
    rz = 5.38,
    zc = 1.2;
  const curve = Array.from({ length: n + 1 }, (_, i) => [
    rx * Math.cos((Math.PI * i) / n),
    zc + rz * Math.sin((Math.PI * i) / n),
  ]);
  const walls = [...curve, [-5.88, -6.75], [5.88, -6.75]];
  for (let i = 0; i < walls.length; i++) {
    const f = wallFace(P(walls[(i + 1) % walls.length]), P(walls[i]));
    if (i < n) {
      face(out, f, 0, f.length, -0.5, 0.155, 0, 'green', c.dark);
      face(out, f, 0, f.length, 2.3, lower, 0, 'green', c.green);
      glaze(out, f, 0, f.length, 0.155, 2.3, -0.02, 0, true);
      if (detail >= 1) fbox(out, 'metal', f, 0, 0.041, 0.145, 2.31, -0.065, 0.026, c.darkMetal);
      if (detail >= 2 && i >= Math.floor(n * 0.41) && i <= Math.floor(n * 0.58)) {
        fbox(out, 'metal', f, 0, f.length, 0.93, 0.969, -0.065, 0.022, c.steel);
      }
    } else {
      face(out, f, 0, f.length, -0.5, lower, 0, 'green', i === n + 1 ? c.dark : c.green);
      if (i !== n + 1) {
        const a = f.length * 0.22,
          b = f.length * 0.76;
        glaze(out, f, a, b, 0.87, 1.83, 0.011, detail, false, 1.3);
        if (detail >= 2)
          for (const y of [1.04, 1.29, 1.54])
            fbox(out, 'metal', f, a, b, y - 0.013, y + 0.014, 0.015, 0.048, c.steel);
      }
    }
  }
  for (const x of [-8.25, -4.13, 0, 4.13, 8.25])
    for (const z of [-9.35, -4.69, 0, 4.69, 9.35]) {
      if (Math.abs(x) < 7.5 && Math.abs(z) < 7.0 && !((x === 0 || x === 4.13) && z === 4.69))
        continue;
      column(out, x, z, -0.71, lower, 0.137, [8, 10, 16, 22][detail]);
    }
  box(out, -1.34, 1.2, -0.43, 1.1, 0.08, 0.113, 'slab', c.stone);
}
function ramp(out, detail) {
  const near = 7.7,
    far = 0.37,
    left = -1.59,
    right = 0.747;
  box(out, left, right, 0.324, 0.4, roof - 0.06, roof + 0.026, 'slab', c.tile);
  const s0 = [
    W([left, near], first + 0.06),
    W([right, near], first + 0.06),
    W([right, far], roof + 0.031),
    W([left, far], roof + 0.031),
  ];
  quad4(out, 'slab', s0[0], s0[1], s0[2], s0[3], c.tile);
  for (const [i, j] of [
    [0, 3],
    [2, 1],
  ]) {
    const a = s0[i],
      b = s0[j],
      drop = (p) => [p[0], p[1] - 0.24, p[2]];
    quad4(out, 'plaster', a, b, drop(b), drop(a), c.a);
    quad4(out, 'plaster', b, a, [a[0], a[1] + 0.39, a[2]], [b[0], b[1] + 0.39, b[2]], c.white);
    if (detail >= 2) {
      const f = wallFace([a[0], a[2]], [b[0], b[2]]);
      const n = 5;
      for (let k = 0; k <= n; k++) {
        const x = (f.length * k) / n,
          y = a[1] + ((b[1] - a[1]) * k) / n;
        fbox(out, 'metal', f, x - 0.022, x + 0.022, y + 0.38, y + 0.93, -0.035, 0.013, c.steel);
      }
      const h = 1.03,
        p = (v, t) => [v[0], v[1] + t, v[2]];
      quad4(out, 'metal', p(a, h - 0.039), p(b, h - 0.039), p(b, h), p(a, h), c.steel);
      quad4(out, 'metal', p(b, h - 0.039), p(a, h - 0.039), p(a, h), p(b, h), c.steel);
    }
  }
}
function solarium(out, detail) {
  const n = [18, 30, 48, 68][detail],
    cx = -3.32,
    cz = -4.45,
    r = 3.08,
    dr = 0.18,
    angle0 = -2.41,
    angle1 = 1.42;
  const arc = (i, delta) => {
    const t = angle0 + ((angle1 - angle0) * i) / n;
    return [cx + (r + delta) * Math.cos(t), cz + (r + delta) * Math.sin(t)];
  };
  for (let i = 0; i < n; i++) {
    const a = arc(i, 0),
      b = arc(i + 1, 0),
      d = arc(i, dr),
      e = arc(i + 1, dr);
    const start = roof - 0.053,
      point = (t) => roof + 2.3 + 0.16 * Math.sin((Math.PI * t) / n);
    const h = point(i),
      y = point(i + 1);
    quad4(out, 'plaster', W(a, start), W(b, start), W(b, y), W(a, h), c.a);
    quad4(out, 'plaster', W(e, start), W(d, start), W(d, h), W(e, y), c.white);
    quad4(out, 'plaster', W(a, h), W(b, y), W(e, y), W(d, h), c.white);
  }
  const end = arc(n, 0),
    outside = arc(n, dr),
    start = arc(0, 0),
    startOut = arc(0, dr);
  quad4(
    out,
    'plaster',
    W(outside, roof),
    W(end, roof),
    W(end, roof + 2.3),
    W(outside, roof + 2.3),
    c.white,
  );
  quad4(
    out,
    'plaster',
    W(start, roof),
    W(startOut, roof),
    W(startOut, roof + 2.3),
    W(start, roof + 2.3),
    c.white,
  );
  const f = wallFace(P([7.8, -7.2]), P([-0.3, -7.2]));
  for (const [a, b, l, h] of [
    [0, 1.08, roof, roof + 2.21],
    [1.08, 3.66, roof, roof + 0.62],
    [1.08, 3.66, roof + 1.89, roof + 2.21],
    [3.66, f.length, roof, roof + 2.21],
  ])
    fbox(out, 'plaster', f, a, b, l, h, -0.17, 0.09, c.white, { bottom: true });
  if (detail >= 1) rails(out, f, 0.32, f.length - 0.33, roof + 0.02, roof + 0.96, 0.79, detail);
}
function garden(out, detail) {
  for (const z of [2.55, 8.48]) {
    const f = wallFace(P([-8.85, z]), P([-5.84, z]));
    fbox(out, 'slab', f, 0, f.length, first, first + 0.29, 0.06, 1.1, c.shade);
    fbox(
      out,
      'terrace',
      f,
      0.08,
      f.length - 0.08,
      first + 0.29,
      first + 0.302,
      0.13,
      1.02,
      c.grass,
    );
  }
  if (detail > 1) {
    for (const x of [-7.5, -6.4, -5.3, -4.2, -3.1, -2])
      box(out, x, x + 0.015, 1.25, 8.91, first, first + 0.005, 'terrace', c.sill);
    const f = wallFace(P([-0.46, 8.75]), P([-4.61, 8.75]));
    fbox(out, 'plaster', f, 0.6, 2.84, first + 0.5, first + 0.566, -0.91, -0.02, c.shade);
    for (const x of [0.83, 2.63])
      fbox(out, 'metal', f, x, x + 0.043, first + 0.011, first + 0.507, -0.42, -0.36, c.darkMetal);
  }
}
function build(out, detail) {
  groundHouse(out, detail);
  enclosure(out, detail);
  ramp(out, detail);
  solarium(out, detail);
  garden(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { open: ['clear'] });
export const buildDistrict = outward((out) => build(out, 1), { open: ['clear'] });
export const buildStreet = outward((out) => build(out, 2), { open: ['clear'] });
export const buildCloseup = outward((out) => build(out, 3), { open: ['clear'] });
export const buildMaster = buildCloseup;
