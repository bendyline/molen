import { readFileSync } from 'node:fs';
import {
  block,
  closed,
  face,
  mix,
  pairs,
  palette,
  ring,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  tuff: surface('wall', 'stone_sandstone_raw', 0.9),
  trim: surface('trim', 'stone_sandstone_raw', 0.83),
  basalt: surface('trim', 'stone_basalt_raw', 0.9),
  rubble: surface('foundation', 'stone_limestone_weathered', 0.96),
  metal: surface('roof', 'metal_corrugated', 0.81, 0.27),
  mural: surface('wall', 'plaster_lime', 0.93),
  iron: surface('trim', 'metal_painted', 0.78, 0.21),
};
const C = palette({
  wall: 'a1826e',
  sienna: '996d59',
  golden: 'ad957b',
  charcoal: '77746e',
  shadow: '685447',
  carved: 'b88e6e',
  light: 'c4a689',
  soil: '887c69',
  stone: 'a19582',
  dark: '443b34',
  sheet: '767777',
  zinc: '969594',
  frame: '734e49',
  plaster: 'b79a7d',
  red: '9d6b58',
  sky: '75828a',
});
const {
  axis: [U, V],
  locations,
} = JSON.parse(readFileSync(new URL('../tigran-plan.json', import.meta.url), 'utf8'));
const W = 7.1,
  D = 4.85,
  BASE = 2.1,
  EAVE = 8.38,
  RIDGE = 12.35,
  THRESHOLD = 2.48;
const SAMPLES = [3, 6, 11, 17];
const pos = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function turn(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(pos), pos(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(pos), pos(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(pos), pos(n), u, c);
    },
  };
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const tone = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const noise = (a, b, c = 0) =>
  ((((a * 173 + b * 907 + c * 337 + a * b * 71 + 293) % 1021) + 1021) % 1021) / 1021;
const grade = (x, z) => {
  const x0 = clamp((x + 8.117) / 16.231, 0, 1),
    z0 = clamp((z + 5.486) / 10.972, 0, 1);
  const corner = (i) => locations['corner' + i][2];
  const g = mix(mix(corner(6), corner(7), x0), mix(corner(1), corner(0), x0), z0);
  if (x >= -8.117) return g;
  return mix(g, locations.corner3[2] + clamp(-z / 8, 0, 1) * 0.37, clamp((-x - 8.117) / 3.9, 0, 1));
};
function wallPlane(key, offset = 0) {
  const long = key === 'n' || key === 's';
  const sign = key === 's' || key === 'e' ? 1 : -1;
  const fixed = (long ? D : W) + offset;
  return {
    key,
    long,
    half: long ? W : D,
    normal: long ? [0, 0, sign] : [sign, 0, 0],
    p(u, y, d = 0) {
      return long ? [u, y, sign * (fixed + d)] : [sign * (fixed + d), y, u];
    },
  };
}
function filled(out, slot, outer, holes, point, normal, color) {
  const points = outer.concat(...holes);
  let next = outer.length;
  const starts = holes.map((hole) => {
    const i = next;
    next += hole.length;
    return i;
  });
  const t = earcut(points.flat(), starts);
  for (let i = 0; i < t.length; i += 3) {
    const ps = t.slice(i, i + 3).map((k) => points[k]);
    const [[a, b], [c, d], [e, f]] = ps;
    if (Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 1e-8)
      face(out, slot, ps.map(point), normal, color);
  }
}
const inPoly = ([x, y], p) => {
  let inside = false;
  for (const [[a, b], [c, d]] of pairs(closed(p)))
    if (b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b)) inside = !inside;
  return inside;
};
function panel(out, slot, w, a, b, y, h, d, color) {
  face(out, slot, [w.p(a, y, d), w.p(b, y, d), w.p(b, h, d), w.p(a, h, d)], w.normal, color);
}
function arch(c, k, r, h, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI * i) / n;
    return [c - r * Math.cos(t), k + h * Math.sin(t)];
  });
}
function hole(q, n) {
  if (q.circle)
    return Array.from({ length: n * 2 }, (_, i) => {
      const t = (Math.PI * i) / n;
      return [q.c + q.r * Math.cos(t), q.k + q.r * Math.sin(t)];
    });
  const path = q.h
    ? arch(q.c, q.k, q.r, q.h, n)
    : [
        [q.c - q.r, q.k],
        [q.c + q.r, q.k],
      ];
  return [[q.c - q.r, q.b], ...path, [q.c + q.r, q.b]];
}
function jamb(out, w, points, depth, color = C.shadow) {
  for (const [[a, b], [c, d]] of pairs(closed(points))) {
    const du = c - a,
      dy = d - b;
    const aim = w.long ? [dy, -du, 0] : [0, du, -dy];
    face(out, 'trim', [w.p(a, b), w.p(c, d), w.p(c, d, -depth), w.p(a, b, -depth)], aim, color);
  }
}
function band(out, w, c, k, r, h, bump, depth, lod, ornate) {
  const count = SAMPLES[lod];
  const a = arch(c, k, r, h, count),
    b = arch(c, k, r + bump, h + bump, count);
  for (let i = 0; i < count; i++) {
    const tint = tone(C.carved, C.light, noise(i, Math.round(c * 13), 4) * (ornate ? 0.42 : 0.18));
    face(
      out,
      'trim',
      [w.p(...b[i], depth), w.p(...b[i + 1], depth), w.p(...a[i + 1], depth), w.p(...a[i], depth)],
      w.normal,
      tint,
    );
    if (ornate && lod >= 2) {
      const mid = (p, q) => [mix(p[0], q[0], 0.5), mix(p[1], q[1], 0.5)];
      const m = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)];
      const A = mid(a[i], b[i]),
        B = mid(a[i + 1], b[i + 1]),
        G = mid(a[i], a[i + 1]),
        H = mid(b[i], b[i + 1]),
        M = mid(G, H);
      face(
        out,
        'basalt',
        [
          w.p(...m(A, M, 0.29), depth + 0.014),
          w.p(...m(H, M, 0.3), depth + 0.014),
          w.p(...m(B, M, 0.29), depth + 0.014),
          w.p(...m(G, M, 0.3), depth + 0.014),
        ],
        w.normal,
        tone(C.charcoal, C.carved, 0.18),
      );
    }
  }
}
function shaft(out, w, u, b, t, r, lod) {
  if (lod === 0) {
    panel(out, 'trim', w, u - r, u + r, b, t, r * 0.62, C.carved);
    return;
  }
  const n = lod === 1 ? 3 : 6;
  const p = (alpha, y) => w.p(u + r * Math.sin(alpha), y, 0.04 + r * Math.cos(alpha));
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / n,
      q = -Math.PI / 2 + (Math.PI * (i + 1)) / n;
    face(out, 'trim', [p(a, b), p(q, b), p(q, t), p(a, t)], w.normal, C.carved);
  }
  for (const y of [b, t])
    panel(out, 'trim', w, u - r * 1.48, u + r * 1.48, y - 0.067, y + 0.066, r * 0.91, C.light);
}
function trimCircle(out, w, q, n, layer = 0.08) {
  const i = hole(q, n),
    o = hole({ ...q, r: q.r + 0.095 }, n);
  for (let j = 0; j < i.length; j++) {
    const k = (j + 1) % i.length;
    face(
      out,
      'trim',
      [w.p(...o[j], layer), w.p(...o[k], layer), w.p(...i[k], layer), w.p(...i[j], layer)],
      w.normal,
      C.light,
    );
  }
}
const door = { c: 0, b: THRESHOLD, r: 0.64, k: 4.46, h: 0.68, door: true };
const slim = (c, b, k, r = 0.125, h = 0.1) => ({ c, b, k, r, h });
const circ = (c, k) => ({ c, k, r: 0.145, circle: true });
function openings(key) {
  if (key === 'w') return [door, slim(0, 6.36, 7.46, 0.163, 0.18)];
  if (key === 'e')
    return [
      slim(0, 5.93, 7.36, 0.18, 0.2),
      ...[-3.37, 3.37].flatMap((c) => [slim(c, 3.1, 3.63), slim(c, 5.98, 6.4)]),
      ...[-1.82, 1.82].map((c) => ({ ...slim(c, 2.58, 6.64, 0.63, 0.6), niche: true })),
    ];
  if (key === 's') return [slim(0, 8.68, 9.89, 0.19, 0.16), circ(-3.49, 5.42), circ(2.05, 5.42)];
  return [slim(0, 8.62, 9.99, 0.17, 0.18), circ(-2.1, 5.45), circ(3.5, 5.45)];
}
function niche(out, w, q, lod) {
  const p = arch(q.c, q.k, q.r, q.h, SAMPLES[lod]);
  const edges = [
    [-q.r, 0],
    [-q.r * 0.59, -0.41],
    [0, -0.69],
    [q.r * 0.59, -0.41],
    [q.r, 0],
  ];
  for (const [[x, a], [y, b]] of pairs(edges))
    face(
      out,
      'tuff',
      [w.p(q.c + x, q.b, a), w.p(q.c + y, q.b, b), w.p(q.c + y, q.k, b), w.p(q.c + x, q.k, a)],
      w.normal,
      tone(C.shadow, C.sienna, noise(Math.round(x * 100), 11) * 0.38),
    );
  for (const [a, b] of pairs(p))
    face(out, 'trim', [w.p(...a), w.p(...b), w.p(q.c, q.k, -0.69)], w.normal, C.carved);
  face(
    out,
    'rubble',
    [w.p(q.c - q.r, q.b), w.p(q.c + q.r, q.b), w.p(q.c, q.b, -0.69)],
    up,
    C.stone,
  );
}
function masonry(out, w, outline, holes, lod) {
  const h = lod === 1 ? 0.56 : lod === 2 ? 0.46 : 0.35;
  const width = lod === 1 ? 0.95 : lod === 2 ? 0.73 : 0.61;
  for (let y = 0; BASE + y * h < RIDGE - 0.1; y++) {
    const lo = BASE + 0.023 + y * h,
      hi = lo + h * 0.952;
    for (let j = 0; j * width < 2 * w.half; j++) {
      const l = -w.half + j * width + (y % 2) * width * 0.48 + noise(j, y, 2) * 0.086,
        r = l + width * 0.951;
      const checks = [
        [l, lo],
        [r, lo],
        [r, hi],
        [l, hi],
        [(l + r) * 0.5, (lo + hi) * 0.5],
      ];
      if (
        !checks.every((q) => inPoly(q, outline)) ||
        holes.some(
          (p) =>
            checks.some((q) => inPoly(q, p)) ||
            p.some(([x, z]) => x > l && x < r && z > lo && z < hi),
        )
      )
        continue;
      const seed = noise(j, y, w.key.charCodeAt(0));
      if (seed < 0.65 && lod === 1) continue;
      const color =
        seed < 0.18 ? C.charcoal : seed > 0.72 ? C.sienna : seed > 0.45 ? C.golden : C.wall;
      panel(
        out,
        seed < 0.18 ? 'basalt' : 'tuff',
        w,
        l,
        r,
        lo,
        hi,
        0.015,
        tone(color, C.light, noise(j, y, 5) * 0.21),
      );
    }
  }
}
function blinds(out, w, lod) {
  const bays = w.long ? 10 : 5;
  const limits = w.long ? null : [-D + 0.13, -2.9, -1.15, 1.15, 2.9, D - 0.13];
  const edge = (i) => (limits ? limits[i] : mix(-w.half + 0.115, w.half - 0.115, i / bays));
  for (let i = 0; i < bays; i++) {
    const a = edge(i),
      b = edge(i + 1),
      c = (a + b) * 0.5,
      r = (b - a) * 0.5 - 0.045;
    const k = w.long ? 6.94 : Math.abs(c) < 0.1 ? 7.7 : 6.8,
      h = w.long ? 0.71 : i === 2 ? 1.2 : 0.86;
    band(out, w, c, k, r, h, 0.105, 0.084, lod, true);
    const shaftAt = (x) => {
      shaft(out, w, x - 0.052, BASE + 0.39, k, 0.035, lod);
      if (lod >= 2) shaft(out, w, x + 0.055, BASE + 0.39, k, 0.033, lod);
    };
    if (i === 0) shaftAt(a);
    shaftAt(b);
    if (lod >= 2 && i % 2 === 0) {
      const y = k + h + 0.19,
        x = b - 0.12;
      if (y > EAVE - 0.08 && Math.abs(x) > 1.8) continue;
      for (let j = 0; j < 3; j++) {
        const v = x + (j - 1) * 0.072;
        const petal = [
          [v, y],
          [v + 0.061, y + 0.078],
          [v + 0.032, y + 0.162],
          [v - 0.031, y + 0.086],
        ];
        face(
          out,
          'trim',
          petal.map(([u, t]) => w.p(u, t, 0.037)),
          w.normal,
          C.carved,
        );
      }
    }
  }
}
function facade(out, w, lod) {
  const g = w.long ? 2.86 : 2.56;
  const p = [
    [-w.half, BASE],
    [w.half, BASE],
    [w.half, EAVE],
    [w.long ? 3.63 : w.half, EAVE],
    [g, 9.69],
    [0, RIDGE],
    [-g, 9.69],
    [w.long ? -3.63 : -w.half, EAVE],
    [-w.half, EAVE],
  ];
  const use = openings(w.key).filter((q) => lod > 0 || q.door || q.niche || q.c === 0);
  const o = use.map((q) => hole(q, SAMPLES[lod]));
  filled(out, 'tuff', p, o, ([x, y]) => w.p(x, y), w.normal, C.wall);
  if (lod > 0)
    filled(
      out,
      'tuff',
      p,
      use.filter((q) => !q.niche).map((q) => hole(q, SAMPLES[lod])),
      ([x, y]) => w.p(x, y, -0.75),
      w.normal.map((n) => -n),
      C.shadow,
    );
  for (const [i, q] of use.entries()) {
    if (q.niche) {
      niche(out, w, q, lod);
      continue;
    }
    if (lod > 0 || q.door) jamb(out, w, o[i], 0.75);
    if (q.circle) {
      if (lod > 0) trimCircle(out, w, q, SAMPLES[lod]);
      continue;
    }
    if (q.door) {
      for (let k = 0; k < (lod === 0 ? 1 : 3); k++) {
        const d = 0.124 * k;
        band(out, w, 0, q.k, q.r + d, q.h + d, 0.097, 0.15 - 0.032 * k, lod, true);
        shaft(out, w, -q.r - d, q.b, q.k, 0.063, lod);
        shaft(out, w, q.r + d, q.b, q.k, 0.063, lod);
      }
      continue;
    }
    if (lod > 0) {
      panel(out, 'trim', w, q.c - q.r - 0.05, q.c + q.r + 0.05, q.b - 0.09, q.b, 0.055, C.light);
      band(out, w, q.c, q.k, q.r, q.h, 0.075, 0.069, lod, false);
    }
  }
  if (lod === 0) {
    for (let i = 0; i < (w.long ? 5 : 3); i++) {
      const ds = (w.half * 2) / (w.long ? 5 : 3);
      band(out, w, -w.half + (i + 0.5) * ds, 6.9, ds * 0.46, 0.66, 0.071, 0.1, lod, false);
    }
  } else blinds(out, w, lod);
  if (lod > 0) masonry(out, w, p, o, lod);
}
function plinth(out, lod) {
  for (const key of ['w', 'e', 's', 'n']) {
    for (let j = 0; j < (lod === 0 ? 1 : 3); j++) {
      const off = 0.257 - j * 0.071,
        w = wallPlane(key, off),
        H = w.half + off,
        top = BASE + j * 0.098;
      const each = lod === 0 ? 2 : lod === 1 ? 4 : 9;
      for (let i = 0; i < each; i++) {
        const a = mix(-H, H, i / each),
          b = mix(-H, H, (i + 1) / each);
        const p = w.p(a, top),
          q = w.p(b, top),
          low = (P) => Math.min(top - 0.079, grade(P[0], P[2]) - 0.49);
        face(
          out,
          'rubble',
          [w.p(a, low(p)), w.p(b, low(q)), q, p],
          w.normal,
          tone(C.soil, C.stone, noise(i, j, 4) * 0.53),
        );
        if (lod > 0)
          face(out, 'trim', [p, q, w.p(b, top, -0.081), w.p(a, top, -0.081)], up, C.stone);
      }
    }
    if (key !== 'w') continue;
    const w = wallPlane(key);
    const n = lod === 0 ? 1 : 4;
    for (let i = 0; i < n; i++) {
      const a = (1.1 * (n - i)) / n,
        b = (1.1 * (n - i - 1)) / n,
        y = mix(2.16, THRESHOLD, (i + 1) / n),
        h = 1.0 - i * 0.06;
      face(out, 'rubble', [w.p(-h, y, a), w.p(h, y, a), w.p(h, y, b), w.p(-h, y, b)], up, C.stone);
      face(
        out,
        'rubble',
        [
          w.p(-h, y, a),
          w.p(h, y, a),
          w.p(h, Math.min(y - 0.11, 2.03), a),
          w.p(-h, Math.min(y - 0.11, 2.03), a),
        ],
        w.normal,
        C.soil,
      );
    }
  }
}
function roofPanel(out, a, b, c, d, lod, color = C.sheet) {
  face(out, 'metal', [a, b, c, d], up, color);
  if (lod === 0) return;
  const n = lod === 1 ? 6 : lod === 2 ? 14 : 23;
  const p = (u, v, h) =>
    a.map((x, i) => mix(mix(x, b[i], u), mix(d[i], c[i], u), v) + (i === 1 ? h : 0));
  for (let i = 0; i < n; i++) {
    if (lod > 1 && noise(i, 28) < 0.19) continue;
    const u = (i + 0.06) / n,
      v = (i + 0.118) / n;
    face(
      out,
      'metal',
      [p(u, 0, 0.035), p(v, 0, 0.034), p(v, 1, 0.026), p(u, 1, 0.03)],
      up,
      tone(C.zinc, C.sheet, noise(i, 23) * 0.57),
    );
  }
}
function roofs(out) {
  const xBreak = [0, 2.86, 3.63, W + 0.082];
  const zBreak = [0, 2.56, D + 0.084];
  const xHeights = [RIDGE + 0.04, 9.7, EAVE + 0.026, EAVE + 0.026];
  const zHeights = [RIDGE + 0.041, 9.69, EAVE + 0.029];
  function clip(ps, which) {
    const result = [];
    for (const [a, b] of pairs(closed(ps))) {
      const da = (a.a - a.b) * which,
        db = (b.a - b.b) * which;
      if (da >= -1e-9) result.push(a);
      if ((da > 1e-9 && db < -1e-9) || (da < -1e-9 && db > 1e-9)) {
        const t = da / (da - db);
        result.push({
          x: mix(a.x, b.x, t),
          z: mix(a.z, b.z, t),
          a: mix(a.a, b.a, t),
          b: mix(a.b, b.b, t),
        });
      }
    }
    return result;
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      for (let i = 0; i < xBreak.length - 1; i++)
        for (let j = 0; j < zBreak.length - 1; j++) {
          const P = [
            [i, j],
            [i + 1, j],
            [i + 1, j + 1],
            [i, j + 1],
          ].map(([ix, iz]) => ({
            x: sx * xBreak[ix],
            z: sz * zBreak[iz],
            a: xHeights[ix],
            b: zHeights[iz],
          }));
          for (const dir of [1, -1]) {
            const ps = clip(P, dir).map(({ x, z, a, b }) => [x, dir === 1 ? a : b, z]);
            if (ps.length < 3) continue;
            const [a, b, c] = ps;
            if (Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) > 1e-7)
              face(out, 'metal', ps, up, tone(C.sheet, C.zinc, noise(i, j, 31) * 0.2));
          }
        }
    }
}

const cylinder = (i, n, r, y) => [
  r * Math.cos((2 * Math.PI * i) / n),
  y,
  r * Math.sin((2 * Math.PI * i) / n),
];
function drum(out, lod) {
  const n = 16,
    r = 3.03,
    lo = 11.64,
    hi = 18.99;
  ring(
    out,
    'trim',
    [0, 0],
    [
      [lo, r + 0.07],
      [lo + 0.12, r + 0.11],
      [lo + 0.28, r + 0.1],
      [lo + 0.41, r],
    ],
    n,
    C.carved,
  );
  ring(
    out,
    'trim',
    [0, 0],
    [
      [hi - 0.46, r],
      [hi - 0.39, r + 0.075],
      [hi - 0.28, r + 0.075],
      [hi - 0.18, r + 0.02],
      [hi - 0.06, r + 0.17],
    ],
    n,
    C.light,
  );
  for (let i = 0; i < n; i++) {
    const a = cylinder(i, n, r, 0),
      b = cylinder(i + 1, n, r, 0);
    const center = ((i + 0.5) * 2 * Math.PI) / n,
      normal = [Math.cos(center), 0, Math.sin(center)];
    const width = Math.hypot(...b.map((v, j) => v - a[j]));
    const p = (x, y, d = 0) => [
      mix(a[0], b[0], x / width + 0.5) + d * normal[0],
      y,
      mix(a[2], b[2], x / width + 0.5) + d * normal[2],
    ];
    face(
      out,
      'tuff',
      [p(-width / 2, 8.63), p(width / 2, 8.63), p(width / 2, lo + 0.43), p(-width / 2, lo + 0.43)],
      normal,
      C.wall,
    );
    const w = { p, normal, long: true },
      half = width * 0.5;
    const opening = { c: 0, b: 13.74, k: 15.03, r: 0.155, h: 0.16 };
    const cuts = i % 4 === 1 ? (lod === 0 ? [] : [hole(opening, SAMPLES[lod])]) : [];
    filled(
      out,
      'tuff',
      [
        [-half, lo + 0.4],
        [half, lo + 0.4],
        [half, hi - 0.1],
        [-half, hi - 0.1],
      ],
      cuts,
      ([x, y]) => p(x, y),
      normal,
      tone(C.wall, C.sienna, noise(i, 42) * 0.37),
    );
    if (cuts.length) {
      jamb(out, w, cuts[0], 0.315);
      filled(out, 'basalt', cuts[0], [], ([x, y]) => p(x, y, -0.314), normal, C.dark);
      band(out, w, 0, opening.k, opening.r, opening.h, 0.064, 0.057, lod, false);
    }
    band(out, w, 0, 16.48, half - 0.07, 0.88, 0.117, 0.123, lod, lod > 1);
    shaft(out, w, -half + 0.048, 12.08, 16.44, lod === 0 ? 0.041 : 0.075, lod);
    if (lod >= 2) {
      for (let j = 0; j < 20; j++) {
        const h = lo + 0.49 + j * 0.34;
        for (let part = 0; part < 3; part++) {
          const x = -half + 0.02 + part * (width / 3) + ((j + part) % 2) * 0.073,
            y = Math.min(half - 0.031, x + width * 0.28);
          if (h >= opening.b - 0.35 && h < opening.k + 0.4 && cuts.length && x < 0.21 && y > -0.21)
            continue;
          const seed = noise(i, j, part);
          panel(
            out,
            seed < 0.2 ? 'basalt' : 'tuff',
            w,
            x,
            y,
            h,
            h + 0.309,
            0.013,
            tone(seed < 0.2 ? C.charcoal : seed > 0.58 ? C.sienna : C.wall, C.light, seed * 0.24),
          );
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const a = cylinder(i, n, r + 0.169, hi - 0.058),
      b = cylinder(i + 1, n, r + 0.169, hi - 0.058);
    const at = (i) => cylinder(i, n, 0.74, 21.42 + (i % 3) * 0.035);
    roofPanel(
      out,
      a,
      b,
      at(i + 1),
      at(i),
      lod > 0 ? 1 : 0,
      tone(C.sheet, C.zinc, noise(i, 77) * 0.27),
    );
  }
  const vertices = Array.from({ length: n }, (_, i) =>
    cylinder(i, n, 0.74, 21.43 + (i % 3) * 0.033),
  );
  for (const [a, b] of pairs(closed(vertices)))
    face(out, 'metal', [a, b, [0, 21.51, 0]], up, C.sheet);
}
function porch(out, lod) {
  // Only joined and photographed stones from the west porch and north chapel.
  const minX = -11.8,
    maxX = -4.57,
    minZ = -8.2,
    maxZ = -5.025,
    foundation = 3.06;
  const profile = [
    [minX, minZ],
    [maxX, minZ],
    [maxX, maxZ],
    [minX, maxZ],
  ];
  for (const [[a, b], [c, d]] of pairs(closed(profile))) {
    const n = [d - b, 0, a - c];
    const y = (x) => mix(6.23, 7.67, clamp((x - minX) / (maxX - minX), 0, 1));
    const o = [a, grade(a, b) - 0.45, b],
      p = [c, grade(c, d) - 0.45, d],
      q = [c, y(c), d],
      r = [a, y(a), b];
    if (a === minX && c === minX) {
      const wall = {
        key: 'w',
        long: false,
        normal: [-1, 0, 0],
        p: (z, y, t = 0) => [minX - t, y, z],
      };
      const P = [
        [d, grade(c, d) - 0.45],
        [b, grade(a, b) - 0.45],
        [b, y(a)],
        [d, y(c)],
      ];
      const opening = { c: -6.6, b: 3.38, k: 5.0, r: 0.61, h: 0.65 };
      const h = hole(opening, SAMPLES[lod]);
      filled(out, 'tuff', P, [h], ([u, Y]) => wall.p(u, Y), wall.normal, C.wall);
      jamb(out, wall, h, 0.48);
      filled(out, 'tuff', h, [], ([u, Y]) => wall.p(u, Y, -0.48), wall.normal, C.dark);
      band(out, wall, opening.c, opening.k, opening.r, opening.h, 0.097, 0.084, lod, true);
      if (lod > 0) masonry(out, wall, P, [h], lod);
    } else face(out, 'tuff', [o, p, q, r], n, tone(C.wall, C.sienna, 0.18));
  }
  roofPanel(
    out,
    [minX, 6.26, minZ],
    [maxX, 7.69, minZ],
    [maxX, 7.77, maxZ],
    [minX, 6.31, maxZ],
    lod,
  );
  block(out, 'rubble', -11.7, foundation - 0.29, -5.77, 1.22, 3.04, 0.73, C.stone);
  block(out, 'tuff', -11.76, foundation - 0.12, -5.97, 1.04, 2.97, 0.94, C.wall);
  block(out, 'rubble', -11.67, 5.83, -5.69, 0.94, 0.37, 0.55, C.carved);
  const lowWall = { key: 'w', normal: [-1, 0, 0], p: (z, y, d = 0) => [-11.74 - d, y, z] };
  if (lod > 0)
    for (let row = 0; row < 8; row++)
      for (let col = 0; col < 2; col++) {
        const z = -5.8 + col * 0.33 + 0.1 * (row % 2),
          y = 3.22 + row * 0.33;
        panel(
          out,
          'trim',
          lowWall,
          z,
          z + 0.345,
          y,
          y + 0.31,
          0.035,
          tone(C.wall, C.charcoal, noise(col, row, 43) * 0.48),
        );
      }
  const w = { normal: [-1, 0, 0], long: false, p: (z, y, d = 0) => [-11.61 - d, y, z] };
  const open = -4.07,
    r = 0.99,
    k = 5.66;
  band(out, w, open, k, r, 1.05, 0.25, 0.123, lod, true);
  for (const v of [-1, 1]) shaft(out, w, open + v * r, 3.14, k, 0.137, lod);
  if (lod > 0) {
    const archPath = arch(open, k, r + 0.26, 1.31, SAMPLES[lod]);
    for (const [a, b] of pairs(archPath))
      face(
        out,
        'rubble',
        [w.p(...a, 0.11), w.p(...b, 0.11), w.p(...b, -0.38), w.p(...a, -0.38)],
        up,
        C.stone,
      );
  }
  const cover = -7.23;
  const a = [cover, 8.22, -3.98],
    b = [cover, 8.22, 4.45],
    c = [-8.87, 7.98, 4.34],
    d = [-8.87, 7.98, -3.98];
  roofPanel(out, a, b, c, d, lod, tone(C.frame, C.sheet, 0.42));
  const refs = [-3.91, 4.3];
  for (const z of refs) {
    const lower = grade(-8.82, z) - 0.17;
    block(out, 'iron', -8.88, lower, z - 0.063, 0.12, 7.98 - lower, 0.126, C.frame);
  }
  block(out, 'iron', -8.92, 7.9, -3.99, 0.125, 0.13, 8.35, C.frame);
  if (lod < 2) return;
  const west = wallPlane('w');
  for (let i = 0; i < 47; i++) {
    const z = -3.87 + noise(i, 61) * 7.74,
      y = 3.4 + noise(i, 37) * 4.18;
    if ((Math.abs(z) < 0.84 && y < 5.26) || (y > 7.1 && Math.abs(z) < 0.34)) continue;
    const w = 0.11 + noise(i, 8) * 0.26,
      h = 0.13 + noise(i, 9) * 0.36;
    const z0 = z - w * 0.75,
      z1 = z + w;
    face(
      out,
      'mural',
      [
        [z0, y],
        [z - 0.07, y + h],
        [z1, y + h * 0.69],
        [z1 - 0.05, y - 0.07],
      ].map(([a, b]) => west.p(a, b, 0.032)),
      west.normal,
      tone(C.plaster, i % 3 === 0 ? C.sky : C.red, noise(i, 78) * 0.62),
    );
  }
}
function build(target, lod) {
  const out = turn(target);
  plinth(out, lod);
  block(out, 'rubble', -W + 0.21, 2.19, -D + 0.66, 2 * W - 0.42, 0.188, 2 * D - 1.32, C.stone);
  for (const key of ['n', 'w', 's', 'e']) facade(out, wallPlane(key), lod);
  roofs(out);
  drum(out, lod);
  porch(out, lod);
}
export const buildMaster = outward((out) => build(out, 3), { grade: -3 });
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
