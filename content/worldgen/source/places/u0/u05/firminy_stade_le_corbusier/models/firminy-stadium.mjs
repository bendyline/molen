import {
  abox,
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
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  canopy: { slot: 'roof', graph: 'concrete_boardformed', roughness: 0.92 },
  track: { slot: 'roof', graph: 'clay_fired', roughness: 0.96 },
  turf: { slot: 'roof', graph: 'plaster_lime', roughness: 0.97 },
  detail: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.7 },
};
const c = {
  concrete: rgb('b8b2a4'),
  edge: rgb('c9c3b4'),
  dark: rgb('7f8078'),
  roof: rgb('c8c2af'),
  canopy: rgb('ada994'),
  mark: rgb('e8e6d7'),
  rail: rgb('747e78'),
  blue: rgb('527385'),
  green: rgb('6f914e'),
  greenLight: rgb('749951'),
  greenDark: rgb('6e914e'),
  red: rgb('b56b53'),
  redDark: rgb('ae644f'),
  glass: rgb('607c83'),
  mat: rgb('53837b'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const rotate = (out) => ({
  addQuad(slot, ref, p, n, uv, color) {
    out.addQuad(slot, ref, p.map(W), W(n), uv, color);
  },
  addTriangle(slot, ref, p, n, uv, color) {
    out.addTriangle(slot, ref, p.map(W), W(n), uv, color);
  },
});
const [cx, cz] = site.trackCenter;
const [inner, outer, straight] = [site.radiusInner, site.radiusOuter, site.straightHalf];
const turfY = 0.085,
  trackY = 0.101,
  whiteY = 0.118;
const west = site.stands;
const seatsFloor = 0.38,
  seatTop = 7.03;
function ground(out, slot, a, b, d, e, color) {
  quad4(
    out,
    slot,
    [a[0], a[1], a[2]],
    [b[0], b[1], b[2]],
    [d[0], d[1], d[2]],
    [e[0], e[1], e[2]],
    color,
  );
}
function polygon(out, slot, ring, y, color) {
  const ids = earcut(ring.flat()),
    p = ([x, z]) => [x, y, z];
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => ring[j]);
    const s = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]);
    if (s < 0) tri(out, slot, p(a), p(b), p(d), color);
    else tri(out, slot, p(a), p(d), p(b), color);
  }
}
function oval(radius, quarters) {
  const a = [];
  for (const [offset, angle] of [
    [straight, 0],
    [-straight, Math.PI],
  ]) {
    for (let i = 0; i <= quarters * 2; i++) {
      const t = angle + i * (Math.PI / (quarters * 2));
      a.push([cx + Math.cos(t) * radius, cz + offset + Math.sin(t) * radius]);
    }
  }
  return a;
}
function level(out, slot, x0, x1, z0, z1, h, tint) {
  ground(out, slot, [x0, h, z0], [x0, h, z1], [x1, h, z1], [x1, h, z0], tint);
}
function band(out, slot, low, high, q, y, color) {
  const a = oval(low, q),
    b = oval(high, q),
    p = ([x, z]) => [x, y, z];
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    ground(out, slot, p(a[i]), p(a[j]), p(b[j]), p(b[i]), color);
  }
}
function line(out, a, b, y, w, tint) {
  const [x, z] = a,
    [X, Z] = b,
    l = Math.hypot(X - x, Z - z),
    rx = ((Z - z) * w) / 2 / l,
    rz = ((x - X) * w) / 2 / l;
  ground(
    out,
    'detail',
    [x - rx, y, z - rz],
    [X - rx, y, Z - rz],
    [X + rx, y, Z + rz],
    [x + rx, y, z + rz],
    tint,
  );
}
function field(out, detail) {
  const q = detail === 0 ? 5 : detail === 1 ? 9 : detail === 2 ? 13 : 18;
  polygon(out, 'turf', oval(inner + 0.035, q), turfY, c.green);
  const lanes = detail === 0 ? 1 : 6;
  for (let i = 0; i < lanes; i++) {
    const a = inner + ((outer - inner) * i) / lanes,
      b = inner + ((outer - inner) * (i + 1)) / lanes;
    band(out, 'track', a, b, q, trackY, i % 3 === 2 ? c.redDark : c.red);
  }
  if (detail === 0) return;
  for (let j = 0; j <= 6; j++) {
    const r = inner + ((outer - inner) * j) / 6,
      w = detail === 1 ? 0.053 : 0.047;
    band(out, 'detail', r - w / 2, r + w / 2, q, whiteY, c.mark);
  }
  const correctX = cx - outer;
  level(out, 'track', correctX - 2.46, correctX + 0.018, cz - 55.68, cz + 50.3, trackY, c.redDark);
  for (const d of [0.029, 1.225, 2.443])
    line(out, [correctX - d, cz - 55.68], [correctX - d, cz + 50.3], whiteY, 0.045, c.mark);
  const result = site.field;
  const fieldLeft = Math.min(...result.map((p) => p[0])),
    fieldRight = Math.max(...result.map((p) => p[0])),
    fieldTop = Math.min(...result.map((p) => p[1])),
    fieldBottom = Math.max(...result.map((p) => p[1]));
  if (detail >= 2) {
    for (let i = 0; i < 14; i++) {
      const z = fieldTop + (i * (fieldBottom - fieldTop)) / 14,
        Z = fieldTop + ((i + 1) * (fieldBottom - fieldTop)) / 14;
      level(
        out,
        'turf',
        fieldLeft,
        fieldRight,
        z,
        Z,
        turfY + 0.013,
        i % 2 ? c.greenDark : c.greenLight,
      );
    }
  }
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ])
    line(out, result[a], result[b], whiteY, 0.116, c.mark);
  line(out, [fieldLeft, cz], [fieldRight, cz], whiteY, 0.111, c.mark);
  const circle = detail === 1 ? 20 : 38;
  for (let i = 0; i < circle; i++) {
    const a = (i * 2 * Math.PI) / circle,
      b = ((i + 1) * 2 * Math.PI) / circle;
    line(
      out,
      [cx + 9.15 * Math.cos(a), cz + 9.15 * Math.sin(a)],
      [cx + 9.15 * Math.cos(b), cz + 9.15 * Math.sin(b)],
      whiteY,
      0.105,
      c.mark,
    );
  }
  for (const z of [fieldTop, fieldBottom]) {
    const sign = z === fieldTop ? 1 : -1;
    for (const [w, length] of [
      [20.16, 16.5],
      [9.16, 5.5],
    ]) {
      line(out, [cx - w, z], [cx - w, z + sign * length], whiteY, 0.106, c.mark);
      line(out, [cx - w, z + sign * length], [cx + w, z + sign * length], whiteY, 0.106, c.mark);
      line(out, [cx + w, z + sign * length], [cx + w, z], whiteY, 0.106, c.mark);
    }
    if (detail >= 2) {
      const w = 3.66,
        h = 2.44;
      for (const x of [cx - w, cx + w])
        abox(out, 'detail', [x - 0.078, turfY, z - 0.07], [x + 0.078, h, z + 0.07], c.mark);
      abox(
        out,
        'detail',
        [cx - w - 0.08, h - 0.106, z - 0.055],
        [cx + w + 0.08, h + 0.025, z + 0.055],
        c.mark,
      );
    }
  }
  if (detail >= 2) {
    for (const z of [cz - 35.1, cz + 34.45]) {
      line(out, [cx - outer - 2.44, z], [cx - inner + 0.02, z], whiteY, 0.092, c.mark);
    }
    for (const [x, z] of [
      [cx - 5.6, cz + 69.7],
      [cx - 13.7, cz + 68.4],
      [cx + 3.09, cz + 67.8],
    ]) {
      abox(out, 'detail', [x - 0.73, turfY, z - 0.44], [x + 0.73, turfY + 0.26, z + 0.44], c.mat);
    }
  }
}
function intersections(poly, x) {
  const zs = [];
  for (let i = 0; i < poly.length; i++) {
    const [a, z] = poly[i],
      [b, Z] = poly[(i + 1) % poly.length];
    if ((a <= x && b > x) || (b <= x && a > x)) zs.push(z + ((Z - z) * (x - a)) / (b - a));
  }
  return [Math.min(...zs), Math.max(...zs)];
}
function raisedTerraces(out, detail) {
  const crest = -69.18,
    toe = -49.74,
    n = detail === 0 ? 6 : detail === 1 ? 13 : detail === 2 ? 22 : 27;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      T = (i + 1) / n,
      a = toe + (crest - toe) * T,
      b = toe + (crest - toe) * t;
    const [rawN, rawS] = intersections(west, (a + b) * 0.5);
    const z = Math.max(-68.0, rawN),
      Z = Math.min(64.0, rawS);
    const y = seatsFloor + (seatTop - seatsFloor) * T;
    if (!(Z - z > 0.19)) continue;
    level(out, 'concrete', a, b, z, Z, y, i % 4 === 0 ? c.edge : c.concrete);
    const prior = i === 0 ? -4.25 : seatsFloor + (seatTop - seatsFloor) * t;
    quad4(
      out,
      'concrete',
      [b, prior, Z],
      [b, prior, z],
      [b, y, z],
      [b, y, Z],
      i % 3 === 2 ? c.dark : c.concrete,
    );
    if (detail >= 1) {
      for (const center of [-45, -28, -12, 7, 24, 40, 52]) {
        if (center - 0.66 < z || center + 0.66 > Z) continue;
        const x = (b + a) * 0.5;
        level(
          out,
          'detail',
          a + 0.019,
          x,
          center - 0.49,
          center + 0.49,
          y + 0.017,
          center === 7 ? c.blue : c.dark,
        );
      }
    }
  }
  level(out, 'concrete', -69.26, -68.4, -34.16, 29.18, seatTop + 0.017, c.edge);
  const bottom = -4.25;
  for (const edge of [west.slice(0, 6), west.slice(10)]) {
    for (const [b, i] of edge.slice(1).map((p, j) => [p, j])) {
      const a = edge[i];
      const f = wallFace(a, b);
      const y =
        seatsFloor + ((Math.min(a[0], b[0]) - toe) / (crest - toe)) * (seatTop - seatsFloor);
      fbox(out, 'concrete', f, 0, f.length, bottom, Math.min(seatTop, y), -0.12, 0, c.dark);
    }
  }
  level(out, 'concrete', crest - 0.51, toe + 0.26, -2.54, -0.91, 0.38, c.concrete);
  const rear = wallFace([-83.56, -34.0], [-82.53, 29.35]);
  fbox(out, 'concrete', rear, 0.08, rear.length - 0.09, -4.1, 7.22, -1.07, 0.23, c.dark);
  const foundation = site.canopy;
  polygon(out, 'concrete', foundation, 7.17, c.edge);
  const front = wallFace(foundation[2], foundation[3]);
  fbox(out, 'concrete', front, 0, front.length, 5.95, 7.17, -1.25, 0.09, c.concrete);
  if (detail >= 1) {
    for (let t = 3.8; t < rear.length - 0.1; t += 8.4) {
      fbox(out, 'concrete', rear, t - 0.21, t + 0.21, 7.17, 8.25, -0.06, 0.12, c.edge);
    }
  }
}
function canopy(out, detail) {
  const a = site.canopy[0],
    b = site.canopy[1],
    backWall = wallFace(a, b);
  const q = (u, y, d) => backWall.P(u, y, d);
  const span = backWall.length,
    side = 0.28,
    lo = 10.17,
    hi = 11.25,
    run = 15.5;
  const near = -0.52,
    far = -run - 0.52;
  const top = [
    q(-side, lo, near),
    q(span + side, lo, near),
    q(span + side, hi, far),
    q(-side, hi, far),
  ];
  quad4(out, 'canopy', ...top, c.roof);
  const underside = top.map(([x, y, z]) => [x, y - 0.33, z]);
  quad4(out, 'canopy', ...underside.toReversed(), c.canopy);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'canopy', top[j], top[i], underside[i], underside[j], c.edge);
  }
  // The slab cantilevers from the raised western deck on its original supports.
  for (const u of [4.7, 15.5, 26.25, 36.9, 47.8, 58.35]) {
    fbox(out, 'concrete', backWall, u - 0.51, u + 0.51, 7.18, lo - 0.28, -2.55, -1.62, c.edge);
    const a = q(u - 0.43, 8.36, -2.54),
      b = q(u - 0.43, 10.6, -7.15),
      d = q(u + 0.43, 10.6, -7.15),
      e = q(u + 0.43, 8.36, -2.54);
    quad4(out, 'canopy', a, b, d, e, c.canopy);
    quad4(out, 'canopy', e, d, b, a, c.canopy);
  }
  if (detail >= 1) {
    for (const d of [-2.97, -6.9, -10.4, -13.53]) {
      const y = lo + (hi - lo) * (-(d + 0.52) / run) - 0.34;
      fbox(out, 'canopy', backWall, 0.1, span - 0.1, y - 0.12, y, d - 0.195, d + 0.085, c.canopy);
    }
    for (const u of [3.41, 14.8, 28.05, 41.22, 55.48, 61.2]) {
      fbox(
        out,
        'detail',
        backWall,
        u - 0.031,
        u + 0.034,
        10.94,
        11.38,
        far - 0.11,
        far + 0.041,
        c.rail,
      );
    }
  }
  if (detail >= 2) {
    const f = wallFace([-83.56, -33.99], [-82.53, 29.35]);
    for (const i of [1, 2, 3, 4, 5]) {
      const a = f.length * 0.135 * i,
        b = a + 4.28;
      const uv = [
        [0.17, 0.21],
        [0.83, 0.21],
        [0.83, 0.82],
        [0.17, 0.82],
      ];
      const points = [
        f.P(a, 5.25, 0.249),
        f.P(b, 5.25, 0.249),
        f.P(b, 6.43, 0.249),
        f.P(a, 6.43, 0.249),
      ];
      out.addQuad('glass', 'metric:uv', points, [f.normal[0], 0, f.normal[1]], uv, c.glass);
    }
  }
}
function build(out, detail) {
  const mesh = rotate(out);
  field(mesh, detail);
  raisedTerraces(mesh, detail);
  canopy(mesh, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['track', 'turf'], grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['track', 'turf'], grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['track', 'turf'], grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['track', 'turf'], grade: -3 });
export const buildMaster = buildCloseup;
