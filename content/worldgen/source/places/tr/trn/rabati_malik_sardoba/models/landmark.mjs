import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  masonry: surface('wall', 'brick_longformat', 0.96),
  band: surface('trim', 'brick_stack', 0.94),
  stone: surface('foundation', 'stone_limestone_raw', 0.96),
  weathered: surface('wall', 'stone_limestone_weathered', 0.98),
  metal: surface('trim', 'metal_painted', 0.86, 0.11),
};
const color = palette({
  brick: 'b89b7b',
  old: 'a2856c',
  tan: 'bea186',
  top: 'c3aa8e',
  edge: 'af9275',
  dark: '877460',
  cavity: '70634f',
  worn: 'a39883',
  mortar: 'b9a58c',
  footing: 'a89882',
  light: 'c8b797',
  bit: '8d7c68',
  plaque: '5b6570',
});
const {
  axis: [U, V],
} = JSON.parse(readFileSync(new URL('../sardoba-plan.json', import.meta.url), 'utf8'));
const CX = 0.34;
const W = 3.34;
const portalZ = 15.414;
const rearZ = 5.92;
const high = 8.54;
const bottom = -2.71;
const innerHalf = 1.8;
const rimY = 0.172;
const F = [0, 0, 1],
  B = [0, 0, -1],
  UP = [0, 1, 0];
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const hash = (i, j) => ((((401 * i + 719 * j + 67 * i * j + 737) % 1481) + 1481) % 1481) / 1481;
function rotated(out) {
  const wrap = (k) => (s, r, p, n, u, c) => out[k](s, r, p.map(world), world(n), u, c);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const xy =
  (z) =>
  ([x, y]) => [x, y, z];
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function fill(out, slot, outline, holes, plane, n, c) {
  const coords = outline.concat(...holes);
  let k = outline.length;
  const gaps = holes.map((r) => {
    const i = k;
    k += r.length;
    return i;
  });
  const triangles = earcut(coords.flat(), gaps);
  for (let i = 0; i < triangles.length; i += 3) {
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((j) => plane(coords[j])),
      n,
      c,
    );
  }
}
function arch(cx, w, foot, spring, peak, n) {
  const right = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const v = (1 - u) * (1 - u);
    return [cx + w * (1 - u), mix(spring, peak, mix(Math.sqrt(1 - v), Math.pow(u, 0.63), 0.57))];
  });
  return [
    [cx - w, foot],
    [cx + w, foot],
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [2 * cx - x, y]),
  ];
}
function shoulder(out, a, b, zA, zB, mat, c) {
  for (let i = 1; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const n = [-(a[i][0] + a[j][0] - 2 * CX), -(a[i][1] + a[j][1] - 1.5), -0.1];
    face(
      out,
      mat,
      [xy(zA)(a[i]), xy(zA)(a[j]), xy(zB)(b[j]), xy(zB)(b[i])],
      n,
      tint(c, color.dark, hash(i, 4) * 0.32),
    );
  }
}
function archFrame(out, a, b, z, lod) {
  for (let i = 1; i < a.length; i++) {
    const j = (i + 1) % a.length;
    face(
      out,
      'band',
      [a[i], a[j], b[j], b[i]].map(xy(z)),
      F,
      tint(color.tan, color.old, hash(i, 6) * 0.52),
    );
    if (lod > 1 && i % 2 === 0) {
      const p = [mix(a[i][0], a[j][0], 0.79), mix(a[i][1], a[j][1], 0.79)];
      const q = [mix(b[i][0], b[j][0], 0.79), mix(b[i][1], b[j][1], 0.79)];
      const e = [mix(a[i][0], a[j][0], 0.85), mix(a[i][1], a[j][1], 0.85)];
      const f = [mix(b[i][0], b[j][0], 0.85), mix(b[i][1], b[j][1], 0.85)];
      face(out, 'masonry', [p, e, f, q].map(xy(z + 0.002)), F, color.dark);
    }
  }
}
function arcWall(out, lod) {
  const layers = [
    [-1.4, 9.31],
    [0.15, 9.31],
    [0.2, 9.22],
    [1.11, 9.13],
    [1.19, 9.13],
    [1.25, 8.99],
    [2.12, 8.91],
    [2.21, 8.87],
    [2.28, 8.74],
    [3.15, 8.63],
    [3.29, 8.58],
    [3.35, 8.45],
    [4.13, 8.31],
    [4.22, 8.24],
    [4.32, 8.11],
    [5.01, 7.7],
    [5.12, 7.65],
    [5.26, 7.47],
    [5.84, 6.96],
    [6.45, 6.29],
    [6.92, 5.46],
    [7.43, 4.53],
    [7.82, 3.71],
    [8.17, 2.85],
    [8.53, 1.97],
    [8.77, 1.22],
    [8.86, 0.92],
  ];
  const profile =
    lod === 0
      ? layers.filter((_, i) => [0, 2, 5, 8, 11, 14, 17, 20, 23, 25, 26].includes(i))
      : layers;
  const segments = [11, 33, 74, 108][lod];
  const circle = 2 * Math.PI;
  const at = (a, y, r) => [r * Math.sin(a), y, r * Math.cos(a)];
  const vents = [1.31, 3.16, 4.78];
  const radiusAt = (y) => {
    const j = layers.findIndex(([h]) => h >= y);
    if (j <= 0) return layers[0][1];
    const [[a, r], [b, s]] = layers.slice(j - 1, j + 1);
    return mix(r, s, (y - a) / (b - a));
  };
  // The jambs and arch roots share the shell's exact varying radius.
  // Their dark recess has a closed back distinct from the underground cistern.
  const ventHalf = (y, r) =>
    (0.64 * Math.sqrt(Math.max(0, 1 - ((Math.max(y, 2.04) - 2.04) / 1.095) ** 2))) / r;
  const addYs = lod === 0 ? [3.48] : [0.92, 1.55, 2.04, 2.42, 2.69, 2.87, 3.03, 3.135, 3.48];
  const rows = [...profile.map(([y]) => y), ...addYs].sort((a, b) => a - b);
  for (let j = 0; j < rows.length - 1; j++) {
    const y = rows[j],
      h = rows[j + 1],
      r = radiusAt(y),
      s = radiusAt(h),
      mid = (y + h) / 2;
    const cuts = [{ a: 0, low: 0.233, high: 0.233, open: mid < 3.48 }];
    if (lod > 0)
      for (const a of vents)
        cuts.push({
          a,
          low: ventHalf(y, r),
          high: ventHalf(h, s),
          vent: mid > 0.92 && mid < 3.135,
        });
    const band = h - y < 0.17 && mid < 5.26 && !addYs.includes(y) && !addYs.includes(h);
    function strip(a0, a1, b0, b1, n, key) {
      for (let k = 0; k < n; k++) {
        const t = k / n,
          q = (k + 1) / n;
        const theta = mix(a0, a1, (t + q) / 2);
        const points = [
          at(mix(a0, a1, t), y, r),
          at(mix(a0, a1, q), y, r),
          at(mix(b0, b1, q), h, s),
          at(mix(b0, b1, t), h, s),
        ];
        if (a0 === a1) points.splice(0, 1);
        else if (b0 === b1) points.pop();
        const c = tint(
          mid > 5 ? color.top : color.brick,
          color.old,
          (hash(k, key) * 0.17 + 0.08) * (mid > 5 ? 0.61 : 1),
        );
        face(
          out,
          band ? 'band' : 'masonry',
          points,
          [Math.sin(theta), 0.25, Math.cos(theta)],
          band ? tint(c, color.dark, 0.47) : c,
        );
      }
    }
    for (const [i, cut] of cuts.entries()) {
      const next = cuts[(i + 1) % cuts.length],
        wrap = i + 1 === cuts.length ? circle : 0;
      const a0 = cut.a + cut.low,
        a1 = next.a - next.low + wrap;
      const b0 = cut.a + cut.high,
        b1 = next.a - next.high + wrap;
      const n = Math.max(1, Math.round((segments * (next.a + wrap - cut.a)) / circle));
      strip(a0, a1, b0, b1, n, j * 7 + i);
      if (!cut.open && !cut.vent && cut.low + cut.high > 0.0001)
        strip(
          cut.a - cut.low,
          cut.a + cut.low,
          cut.a - cut.high,
          cut.a + cut.high,
          cut.a === 0 ? 2 : 1,
          j * 5 + i,
        );
      if (!cut.vent) continue;
      const theta = cut.a,
        left = cut.a - cut.low,
        right = cut.a + cut.low;
      const topLeft = cut.a - cut.high,
        topRight = cut.a + cut.high;
      const P = at(left, y, r),
        Q = at(right, y, r),
        R = at(topRight, h, s),
        L = at(topLeft, h, s);
      const a = at(left, y, r - 0.65),
        b = at(right, y, r - 0.65),
        c = at(topRight, h, s - 0.65),
        d = at(topLeft, h, s - 0.65);
      const across = [Math.cos(theta), 0, -Math.sin(theta)];
      const outward = [Math.sin(theta), 0, Math.cos(theta)];
      face(out, 'band', [P, L, d, a], across, color.old);
      face(
        out,
        'band',
        [Q, b, c, R],
        across.map((x) => -x),
        color.old,
      );
      face(
        out,
        'weathered',
        Math.abs(cut.high) < 0.0001 ? [a, b, c] : [a, b, c, d],
        outward,
        color.cavity,
      );
      if (y === 0.92) face(out, 'band', [P, Q, b, a], UP, color.worn);
    }
  }
}
function rotund(out, local, tier, slot, c, proxy) {
  const n = [8, 15, 23, 36][tier];
  const [x, z] = local;
  const point = (a, y, r) => [x + r * Math.sin(a), y, z + r * Math.cos(a)];
  for (let j = 0; j < proxy.length - 1; j++) {
    const [y, r] = proxy[j],
      [h, s] = proxy[j + 1];
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        b = ((i + 1) * 2 * Math.PI) / n,
        m = (a + b) / 2;
      const p = point(a, y, r),
        q = point(b, y, r);
      const points = s < 0.0001 ? [p, q, [x, h, z]] : [p, q, point(b, h, s), point(a, h, s)];
      face(
        out,
        slot,
        points,
        [Math.sin(m), 0.32, Math.cos(m)],
        tint(c, color.old, hash(i, j) * 0.19),
      );
    }
  }
}
function lantern(out, lod) {
  rotund(out, [0, 0], lod, 'band', color.edge, [
    [8.76, 0.94],
    [8.92, 0.94],
    [9.04, 0.83],
  ]);
  const count = lod === 0 ? 4 : 8;
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count;
    const x = 0.63 * Math.sin(a),
      z = 0.63 * Math.cos(a);
    block(out, 'masonry', x - 0.086, 9.02, z - 0.086, 0.172, 0.75, 0.172, color.old);
  }
  rotund(out, [0, 0], lod, 'band', color.edge, [
    [9.74, 0.85],
    [9.83, 0.87],
    [9.89, 0.79],
    [10.02, 0.78],
    [10.23, 0.69],
    [10.43, 0.55],
    [10.65, 0.31],
    [10.72, 0.1],
    [10.73, 0],
  ]);
  if (lod > 1) block(out, 'metal', -0.013, 10.69, -0.013, 0.026, 0.27, 0.026, color.plaque);
  rotund(out, [CX, 8.38], lod, 'masonry', color.old, [
    [8.53, 2.32],
    [8.65, 2.15],
    [8.84, 1.78],
    [8.98, 1.23],
    [9.06, 0.63],
    [9.09, 0],
  ]);
}
function entry(out, lod) {
  const n = [4, 7, 12, 19][lod];
  const shape = rect(CX - W, CX + W, bottom, high);
  const low = arch(CX, innerHalf, bottom, -0.72, 1.29, n);
  const highArch = arch(CX, 1.45, 1.55, 4.17, 6.46, n);
  const outline = [shape[0], low[0], ...low.slice(2).reverse(), low[1], ...shape.slice(1)];
  fill(out, 'masonry', outline, [highArch], xy(portalZ), F, color.brick);
  fill(out, 'masonry', shape, [], xy(rearZ), B, color.old);
  for (const sign of [-1, 1]) {
    const x = CX + sign * W;
    face(
      out,
      'masonry',
      [
        [x, bottom, rearZ],
        [x, bottom, portalZ],
        [x, high, portalZ],
        [x, high, rearZ],
      ],
      [sign, 0, 0],
      color.brick,
    );
  }
  face(
    out,
    'masonry',
    [
      [CX - W, high, rearZ],
      [CX + W, high, rearZ],
      [CX + W, high, portalZ],
      [CX - W, high, portalZ],
    ],
    UP,
    color.top,
  );
  const cap = arch(CX, 1.62, bottom, -1.15, 0.92, n);
  shoulder(out, low, cap, portalZ, 6.08, 'masonry', color.dark);
  fill(out, 'weathered', cap, [], xy(6.06), F, color.cavity);
  const rearArch = arch(CX, 1.18, 1.57, 3.61, 5.78, n);
  const slit = arch(CX, 0.46, 1.7, 2.16, 2.88, n);
  shoulder(out, highArch, rearArch, portalZ, 12.54, 'masonry', color.old);
  fill(out, 'masonry', rearArch, [slit], xy(12.54), F, color.dark);
  shoulder(out, slit, slit, 12.54, 11.55, 'masonry', color.cavity);
  fill(out, 'stone', slit, [], xy(11.53), F, color.bit);
  face(
    out,
    'stone',
    [
      [CX - 1.46, 1.55, portalZ + 0.025],
      [CX + 1.46, 1.55, portalZ + 0.025],
      [CX + 1.18, 1.55, 12.54],
      [CX - 1.18, 1.55, 12.54],
    ],
    UP,
    color.dark,
  );
  archFrame(out, low, arch(CX, 1.99, bottom, -0.61, 1.51, n), portalZ + 0.019, lod);
  archFrame(out, highArch, arch(CX, 1.62, 1.54, 4.23, 6.7, n), portalZ + 0.018, lod);
  for (const [w, y, h, r] of [
    [2.61, 2.56, 7.94, 0.2],
    [1.92, 2.57, 7.14, 0.21],
    [3.25, 8.3, 8.43, 0.093],
  ]) {
    block(out, 'band', CX - w, h - r, portalZ + 0.01, 2 * w, r, 0.067, color.edge);
    if (w > 3) continue;
    for (const x of [CX - w, CX + w - r]) {
      block(out, 'band', x, y, portalZ + 0.011, r, h - y, 0.062, color.edge);
    }
  }
  if (lod > 1) {
    block(out, 'metal', CX - 2.55, 1.51, portalZ + 0.009, 0.51, 0.91, 0.013, color.plaque);
    for (let j = 0; j < 8; j++) {
      block(
        out,
        'stone',
        CX - 2.5,
        1.62 + j * 0.082,
        portalZ + 0.026,
        0.36 + (hash(j, 9) - 0.5) * 0.09,
        0.008,
        0.003,
        color.mortar,
      );
    }
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const x = CX + s * 2.73;
        const a = portalZ - 1.31 - j * 1.45,
          y = 0.31 + j * 1.81;
        block(out, 'band', x - 0.13, y, a, 0.26, 0.063, 0.26, tint(color.edge, color.dark, 0.35));
      }
  }
}
function steps(out, lod) {
  const inner = innerHalf + 0.005,
    start = 6.075,
    end = 19.67;
  for (const sign of [-1, 1]) {
    const x = CX + sign * (inner + 0.18);
    block(out, 'masonry', x - 0.18, bottom, start, 0.36, 3.1, end - start + 0.11, color.brick);
    block(
      out,
      'band',
      x - 0.22,
      0.381,
      portalZ + 0.02,
      0.44,
      0.103,
      end - portalZ + 0.08,
      color.tan,
    );
  }
  const flights = [
    [-2.43, 6.075, 14.5],
    [-2.17, 14.5, 15.11],
    [-1.88, 15.11, 15.74],
    [-1.58, 15.74, 16.33],
    [-1.28, 16.33, 16.92],
    [-0.98, 16.92, 17.5],
    [-0.69, 17.5, 18.06],
    [-0.4, 18.06, 18.59],
    [-0.12, 18.59, 19.13],
    [rimY, 19.13, 19.83],
  ];
  for (const [i, [y, z, e]] of flights.entries()) {
    block(
      out,
      i < 2 ? 'stone' : 'band',
      CX - inner,
      bottom,
      z,
      2 * inner,
      y - bottom,
      e - z,
      tint(color.footing, color.dark, 0.1 * hash(i, 4)),
    );
    if (lod > 0 && i > 0)
      block(out, 'stone', CX - inner, y - 0.035, e - 0.071, 2 * inner, 0.045, 0.083, color.light);
  }
  block(
    out,
    'stone',
    CX - inner - 0.18,
    -0.92,
    19.79,
    2 * inner + 0.36,
    rimY + 0.92,
    0.142,
    color.light,
  );
}
function build(out, lod) {
  out = rotated(out);
  arcWall(out, lod);
  lantern(out, lod);
  entry(out, lod);
  steps(out, lod);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
