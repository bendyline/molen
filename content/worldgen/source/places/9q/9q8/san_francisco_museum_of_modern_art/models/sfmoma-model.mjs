import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  panel: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91 },
  line: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.91 },
};
const C = {
  brick: rgb('a45f46'),
  panel: rgb('d8d6ca'),
  line: rgb('aaa99e'),
  base: rgb('a6a298'),
  glass: rgb('5b6f75'),
  roof: rgb('a7a795'),
  iron: rgb('4a4a47'),
  deep: rgb('815340'),
  brickTop: rgb('a66a50'),
  light: rgb('e1dfd5'),
  teal: rgb('799390'),
  seam: rgb('b9b7ab'),
};
const G = site.grade,
  F = facade(site.frame.origin, site.frame.axis);
const xy = (u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const project = ([x, z]) => {
  const [a, b] = site.frame.origin;
  return [
    (x - a) * F.along[0] + (z - b) * F.along[1],
    (x - a) * F.normal[0] + (z - b) * F.normal[1],
  ];
};
const box = (out, s, S, a, b, h, k, d, e, c = C[s]) => fbox(out, s, S, a, b, G + h, G + k, d, e, c);
const street = wallFace(site.outline[0], site.outline[1]);
const faces = (r) => outwardRing(r).map((p, i, pts) => wallFace(p, pts[(i + 1) % pts.length]));
const ring = (a, b, c, d) => [xy(a, c), xy(b, c), xy(b, d), xy(a, d)];
function pane(out, S, u, y, w, h, level, color = C.glass) {
  const r = w * 0.5,
    P = (v, k) => S.P(u + v, G + y + k, 0.054);
  if (level >= 2) {
    opening(out, S, u, G + y, w, h, {
      head: 'flat',
      frameSlot: 'line',
      glassSlot: 'glass',
      glass: color,
      frame: C.line,
      frameWidth: 0.11,
      frameDepth: 0.14,
      d: 0.052,
      mullions: w > 4 ? 3 : 1,
      transoms: h > 4 ? 1 : 0,
    });
  } else quad4(out, 'glass', P(-r, 0), P(r, 0), P(r, h), P(-r, h), color);
}
function brickLevels(out, level) {
  for (const [ring, ...holes] of site.podium)
    extrude(out, 'base', ring, site.foundation, G + 7.81, C.base, {
      holes,
      topSlot: 'roof',
      topColor: C.roof,
    });
  extrude(out, 'brick', site.parts[1365384415], site.foundation, G + 13.64, C.brick, {
    topSlot: 'roof',
    topColor: C.deep,
  });
  // The two tall brick shoulder volumes frame the striped oculus and step back from Third Street.
  for (const [a, b, c, d, h] of [
    [2.45, 24.2, -44.59, -10.46, 24.07],
    [39.92, 62.32, -44.53, -10.88, 24.42],
    [7.87, 23.22, -42.9, -19.72, 29.17],
    [40.06, 57.32, -42.89, -20.13, 29.49],
  ]) {
    extrude(out, 'brick', ring(a, b, c, d), G + 13.58, G + h, C.brickTop, {
      topSlot: 'roof',
      topColor: C.deep,
    });
    if (level >= 1)
      box(out, 'brick', F, a - 0.11, b + 0.11, h - 0.48, h - 0.07, d - 0.12, d + 0.14, C.deep);
  }
  for (const id of [1365384412, 1365384413, 1365384414])
    extrude(out, 'brick', site.parts[id], G + 7.78, G + 21.44, C.deep, {
      topSlot: 'roof',
      topColor: C.roof,
    });
  box(out, 'line', street, 23.62, 38.32, 0.24, 13.62, -0.06, 0.082, C.iron);
  pane(out, street, 31.1, 0.23, 9.95, 6.14, level, C.glass);
  pane(out, street, 31.1, 6.65, 8.06, 6.15, level, C.teal);
  for (const u of [8.1, 16.96, 45.24, 53.85, 60.73]) pane(out, street, u, 0.45, 3.31, 3.36, level);
  box(out, 'line', street, 22.9, 39.06, 5.17, 5.59, -0.08, 0.74, C.iron);
  if (level >= 1) {
    for (let h = 6.42; h < 13.34; h += 1.29) {
      for (const [a, b] of [
        [0.3, 23.61],
        [38.31, 65],
      ])
        box(out, 'brick', street, a, b, h, h + 0.13, -0.03, 0.134, C.deep);
    }
    const s = site.parts[1365384415];
    for (const S of faces(s)) {
      if (S.length < 10 || S.normal[0] * street.normal[0] + S.normal[1] * street.normal[1] > 0.87)
        continue;
      for (let u = 4; u < S.length - 2; u += 7.4)
        pane(out, S, u, 1.32, 2.44, 3.01, Math.min(level, 2));
    }
  }
  if (level >= 2) {
    for (const d of [-10.44, -10.85, -19.71, -20.12]) {
      const S = facade(xy(0, d), site.frame.axis);
      const levels = d < -15.0 ? [25.15, 27.04] : [17.66, 20.71];
      for (const [a, b] of d === -10.44 || d === -19.71 ? [[8.75, 21.2]] : [[43.1, 56.31]])
        for (const h of levels) {
          const count = 8;
          for (let i = 0; i < count; i++) {
            const u = a + ((i + 0.5) * (b - a)) / count;
            box(out, 'brick', S, u - 0.078, u + 0.078, h, h + 0.16, 0.013, 0.092, C.deep);
          }
        }
    }
  }
}
function oculus(out, level) {
  const [cx, cz] = site.lantern,
    n = [16, 24, 36, 48][level],
    bands = level === 0 ? 4 : level === 1 ? 6 : 9;
  const T = facade([cx, cz], site.frame.axis);
  const p = (i, r, t, lift = 0) => {
    const a = (i / n) * Math.PI * 2,
      u = r * Math.cos(a),
      d = r * Math.sin(a),
      hy = 31.6 - 0.73 * d;
    return T.P(u, G + 11.96 + (hy - 11.96) * t + lift, d);
  };
  const side = 9.57,
    iris = 7.27;
  extrude(
    out,
    'panel',
    Array.from({ length: n }, (_, i) => {
      const [x, , z] = p(i, side, 0);
      return [x, z];
    }),
    G + 7.8,
    G + 11.96,
    C.panel,
    { top: false },
  );
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < bands; j++) {
      const a = j / bands,
        b = (j + 1) / bands,
        shade = j % 2 === 0 ? C.panel : C.iron;
      quad4(
        out,
        'panel',
        p(i + 1, side, a),
        p(i, side, a),
        p(i, side, b),
        p(i + 1, side, b),
        shade,
      );
    }
    const shade = Math.floor(i / (n / 16)) % 2 === 0 ? C.light : C.iron;
    quad4(
      out,
      'panel',
      p(i + 1, side, 1),
      p(i, side, 1),
      p(i, iris, 1, -0.33),
      p(i + 1, iris, 1, -0.33),
      shade,
    );
    tri(
      out,
      'glass',
      p(i + 1, iris, 1, -0.34),
      p(i, iris, 1, -0.34),
      p(0, 0, 1, -0.34),
      i % 4 === 0 ? C.teal : C.glass,
    );
  }
  // The glass plane retains the diagonal lattice that is visible from the street.
  if (level >= 1) {
    const face = (u, d) => T.P(u, G + 31.32 - 0.73 * d, d);
    const count = level === 1 ? 6 : level === 2 ? 10 : 16;
    for (let i = 1; i < count; i++) {
      const v = ((i / count) * 2 - 1) * (iris - 0.11),
        span = Math.sqrt(iris * iris - v * v) * 0.96;
      const P = (a, b) => face((a - b) * Math.SQRT1_2, (a + b) * Math.SQRT1_2);
      quad4(
        out,
        'line',
        P(-span, v + 0.034),
        P(span, v + 0.034),
        P(span, v - 0.034),
        P(-span, v - 0.034),
        C.line,
      );
      quad4(
        out,
        'line',
        P(v - 0.034, -span),
        P(v - 0.034, span),
        P(v + 0.034, span),
        P(v + 0.034, -span),
        C.line,
      );
    }
  }
}

const layers = [
  { h: 7.75, s: 1 },
  { h: 14.33, s: 1 },
  { h: 23.39, s: 0.99 },
  { h: 26.68, s: 0.985 },
  { h: 31.26, s: 0.987 },
  { h: 35.89, s: 0.95 },
  { h: 36.58, s: 0.94 },
  { h: 39.23, s: 0.926, glass: true },
  { h: 40.78, s: 0.962 },
  { h: 42.37, s: 0.946 },
  { h: 44.56, s: 0.935, glass: true },
  { h: 45.28, s: 0.949 },
  { h: 46.76, s: 0.949 },
  { h: 48.8, s: 0.917, glass: true },
  { h: 49.31, s: 0.911 },
  { h: 52.96, s: 0.902 },
];
function warp(p, H) {
  const [u, d] = p,
    k = Math.min(1, (H.h - 7.75) / 45.21);
  const e = H.h < 13 ? k * 0.08 : 0.39 * k;
  const ripple =
    e * Math.sin(u * 0.095 + H.h * 0.21) + e * 0.44 * Math.sin(u * 0.151 - H.h * 0.115);
  const D = -64.53 + (d + 64.53) * H.s + ripple;
  const U = u + (54.5 - u) * k * 0.024;
  const y = G + H.h - 1.92 * k * Math.cos((u + 9) * 0.026) + 0.39 * k * Math.sin(u * 0.093);
  return F.P(U, y, D);
}

function expansion(out, level) {
  const envelope = outwardRing(site.expansion),
    points = envelope.map(project);
  const courses =
    level === 0 ? layers.filter((_, i) => [0, 2, 5, 7, 8, 10, 11, 13, 15].includes(i)) : layers;
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (length < 0.003) continue;
    const rows =
      level === 0 ? 1 : Math.ceil(length / (level === 1 ? 10.23 : level === 2 ? 6.14 : 4.27));
    const at = (t) => a.map((v, i) => v + (b[i] - v) * t);
    const broad = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) * 1.4;
    for (let j = 0; j < rows; j++) {
      const A = at(j / rows),
        B = at((j + 1) / rows);
      for (let k = 0; k < courses.length - 1; k++) {
        const lo = courses[k],
          hi = courses[k + 1],
          s = hi.glass && broad ? 'glass' : 'panel';
        const color = s === 'glass' ? C.glass : k % 5 === 0 ? C.light : C.panel;
        quad4(out, s, warp(A, lo), warp(B, lo), warp(B, hi), warp(A, hi), color);
      }
      if (level < 1 || !broad) continue;
      // Ribs and window reveals follow the panel envelope at their own heights.
      const S = wallFace(xy(...A), xy(...B));
      const onWall = (p, h, depth) => {
        const next = courses.findIndex((course) => course.h >= h);
        const below = courses[next - 1],
          above = courses[next];
        const t = (h - below.h) / (above.h - below.h);
        const b = warp(p, below),
          a = warp(p, above);
        return [
          b[0] + (a[0] - b[0]) * t + S.normal[0] * depth,
          b[1] + (a[1] - b[1]) * t,
          b[2] + (a[2] - b[2]) * t + S.normal[1] * depth,
        ];
      };
      const n = [0, 4, 9, 13][level];
      for (let j = 0; j < n; j++) {
        const h = 10.98 + (24.19 * (j + 0.55)) / n;
        const upper = h + (j % 3 === 0 ? 0.23 : 0.13);
        quad4(
          out,
          'panel',
          onWall(A, h, 0.083),
          onWall(B, h, 0.083),
          onWall(B, upper, 0.088),
          onWall(A, upper, 0.088),
          j % 3 === 0 ? C.seam : C.light,
        );
      }
      if (S.normal[0] * F.normal[0] + S.normal[1] * F.normal[1] > -0.78) continue;
      for (const [u0, u1, lo, hi] of [
        [16.4, 20.2, 17.21, 19.13],
        [27.29, 32.12, 14.1, 16.89],
        [40.82, 45.17, 25.32, 28.2],
        [52.51, 55.61, 13.67, 29.3],
        [70.12, 74.69, 22.41, 25.21],
        [77.87, 83.5, 16.32, 19.7],
        [94.14, 99.38, 11.9, 16.35],
      ]) {
        const start = Math.max(u0, Math.min(A[0], B[0]));
        const end = Math.min(u1, Math.max(A[0], B[0]));
        if (end - start < 0.03) continue;
        const getPoint = (u) => [u, A[1] + ((B[1] - A[1]) * (u - A[0])) / (B[0] - A[0])];
        const [a, b] = (A[0] < B[0] ? [start, end] : [end, start]).map(getPoint);
        quad4(
          out,
          'glass',
          onWall(a, lo, 0.23),
          onWall(b, lo, 0.23),
          onWall(b, hi, 0.23),
          onWall(a, hi, 0.23),
          C.glass,
        );
      }
    }
  }
  const top = layers.at(-1),
    roof = points.map((p) => {
      const [x, , z] = warp(p, top);
      return [x, z];
    });
  const dx = (u) => (u - ((54.5 * top.h) / 52.96) * 0.024) / 0.976;
  out.addCap(
    'roof',
    '',
    roof,
    [],
    ([x, z]) => warp([dx(project([x, z])[0]), -64.53], top)[1],
    [0, 1, 0],
    (p) => p,
    C.roof,
  );
  if (level >= 1) {
    for (const [u, d, a, b] of [
      [10.23, -60.24, 5.28, 3.2],
      [25.85, -68.81, 4.67, 2.77],
      [57.96, -58.04, 6.31, 2.42],
      [87.83, -59.47, 5.82, 3.2],
    ]) {
      const [x, y, z] = warp([u, d], top);
      const S = facade([x, z], site.frame.axis);
      fbox(out, 'panel', S, -a, a, y - 0.16, y + 1.29, -b, b, C.panel);
      fbox(out, 'roof', S, -a - 0.12, a + 0.12, y + 1.25, y + 1.49, -b - 0.12, b + 0.12, C.roof);
    }
  }
  const S = wallFace(site.outline[19], site.outline[20]);
  pane(out, S, S.length * 0.59, 0.45, 4.8, 4.94, level);
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  brickLevels(out, level);
  expansion(out, level);
  oculus(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
