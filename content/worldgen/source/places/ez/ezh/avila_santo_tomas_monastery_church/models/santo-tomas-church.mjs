import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  shell: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.95 },
  grip: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  lead: { slot: 'window', localRef: 'palette:#bdc6c8', roughness: 0.85 },
  bell: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.81 },
};
const C = {
  stone: rgb('96958e'),
  rock: rgb('a19b8a'),
  pale: rgb('b5b2a7'),
  dress: rgb('c2bdad'),
  shadow: rgb('746f67'),
  clay: rgb('997663'),
  ridge: rgb('876d57'),
  oak: rgb('594733'),
  oakDark: rgb('4f412f'),
  metal: rgb('444849'),
  window: rgb('414d55'),
  stained: rgb('536064'),
  bronze: rgb('574f3f'),
};
const {
  plan,
  points: P,
  axes: { u, v },
} = site;
const fore = P[13][1],
  rear = 24.5,
  base = -2.39;
const right = -P[14][0],
  left = -P[13][0],
  middle = (left + right) * 0.5;
const entry = -0.69;
const F = facade([0, fore], [-1, 0]);
const segments = [4, 7, 12, 20];
function shade(color, i, amp = 0.07) {
  const f = 1 + amp * ((Math.imul(i + 937, 0x5fe452f1) >>> 16) / 32768 - 1);
  return color.map((x) => x * f);
}
function panel(out, key, frame, a, b, y, h, d, color) {
  if (b - a < 0.007 || h - y < 0.007) return;
  quad4(out, key, frame.P(a, y, d), frame.P(b, y, d), frame.P(b, h, d), frame.P(a, h, d), color);
}
function box(out, key, frame, a, b, y, h, d, e, color) {
  fbox(out, key, frame, a, b, y, h, d, e, color, { bottom: true });
}
function polygon(out, key, points, yp, c) {
  const id = earcut(points.flat(), null, 2);
  for (let i = 0; i < id.length; i += 3) {
    const [a, b, d] = id.slice(i, i + 3).map((k) => points[k]);
    const sign = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    if (Math.abs(sign) < 0.00004) continue;
    tri(out, key, yp(a), yp(sign < 0 ? b : d), yp(sign < 0 ? d : b), c);
  }
}
function split(poly, scalar) {
  const ret = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      sa = scalar(a),
      sb = scalar(b);
    if (sa >= 0) ret.push(a);
    if (sa * sb < 0) {
      const w = sa / (sa - sb);
      ret.push(a.map((x, j) => x + w * (b[j] - x)));
    }
  }
  return ret;
}
const slopes = [
  [-11.5, 14.04],
  [-2.21, 19.79],
  [4.7, 15.18],
  [8.97, 13.12],
  [15.9, 11.09],
];
function heightAt(x) {
  const i = slopes.findIndex((p) => p[0] > x);
  if (i === 0) return slopes[0][1];
  const j = i < 0 ? slopes.length - 1 : i;
  const [a, h] = slopes[j - 1],
    [b, k] = slopes[j];
  return h + (k - h) * Math.min(1, (x - a) / (b - a));
}
function eave(out, tier) {
  const roofMap = split(plan, ([, z]) => z - fore - 0.055);
  for (let i = 1; i < slopes.length; i++) {
    const [a] = slopes[i - 1],
      [b] = slopes[i];
    const piece = split(
      split(roofMap, ([x]) => x - a),
      ([x]) => b - x,
    );
    polygon(
      out,
      'tile',
      piece,
      ([x, z]) => [x, heightAt(x), z],
      i === 2 ? C.clay : shade(C.clay, i, 0.09),
    );
  }
  const R = outwardRing(roofMap);
  for (const [i, a] of R.entries()) {
    const b = R[(i + 1) % R.length];
    if (Math.abs(b[1] - a[1]) < 0.001 && Math.abs(a[1] - (fore + 0.055)) < 0.001) continue;
    const ts = [0, 1],
      line = b[0] - a[0];
    for (const [x] of slopes) if ((x - a[0]) * (x - b[0]) < 0) ts.push((x - a[0]) / line);
    ts.sort((a, b) => a - b);
    for (let j = 1; j < ts.length; j++) {
      const p = a.map((x, k) => x + ts[j - 1] * (b[k] - x)),
        q = a.map((x, k) => x + ts[j] * (b[k] - x));
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.012) continue;
      const A = [p[0], base, p[1]],
        B = [q[0], base, q[1]],
        D = [p[0], heightAt(p[0]), p[1]],
        T = [q[0], heightAt(q[0]), q[1]];
      quad4(out, 'shell', A, B, T, D, shade(C.rock, i));
      if (tier > 0) beam(out, 'tile', D, T, 0.17, 0.151, C.ridge);
    }
    const W = wallFace(a, b);
    if (tier === 0 || W.normal[0] < 0.73 || W.length < 3.5) continue;
    const n = Math.max(1, Math.floor(W.length / 7.69));
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) * W.length) / n,
        y = Math.min(heightAt(a[0]), heightAt(b[0])) - 5.19;
      box(out, 'trim', W, t - 0.61, t + 0.61, y - 0.18, y + 3.18, -0.034, 0.106, C.pale);
      const arch = roundArch(0.394, segments[tier]).reverse();
      fan(
        out,
        'lead',
        [[t - 0.394, y], [t + 0.394, y], ...arch.map(([x, r]) => [t + x, y + 2.37 + r])].map((q) =>
          W.P(...q, 0.111),
        ),
        C.window,
      );
      if (tier > 1) {
        box(out, 'trim', W, t - 0.035, t + 0.035, y, y + 2.67, 0.108, 0.14, C.pale);
        box(out, 'trim', W, t - 0.54, t + 0.54, y - 0.13, y + 0.029, 0.083, 0.183, C.dress);
      }
    }
  }
  if (tier === 0) return;
  beam(out, 'tile', [-2.21, 19.82, fore + 0.035], [-2.21, 19.82, rear - 0.37], 0.21, 0.17, C.ridge);
  if (tier < 2) return;
  for (const side of [-1, 1]) {
    const x = side < 0 ? -9.12 : 4.62;
    const n = tier === 3 ? 79 : 32;
    for (let k = 0; k < n; k++) {
      const z = fore + 1.03 + ((rear - fore - 2.3) * (k + 0.5)) / n;
      beam(
        out,
        'tile',
        [-2.21, 19.816, z],
        [x, heightAt(x) + 0.033, z],
        0.039,
        0.04,
        shade(C.clay, k + side * 61, 0.112),
      );
    }
  }
}
function mainHood(out, tier) {
  const width = 4.53,
    d = 0.083,
    spring = 4.88,
    top = 8.77,
    rise = 2.53,
    depth = 0.67;
  const profile = roundArch(width, segments[tier]).map(([x, h]) => [
    middle + x,
    spring + (h * rise) / width,
  ]);
  for (const [a, b] of [
    [left, middle - width],
    [middle + width, right],
  ])
    panel(out, 'trim', F, a, b, base, top, d, C.stone);
  for (let j = 1; j < profile.length; j++) {
    const a = profile[j - 1],
      b = profile[j],
      P = ([x, y], z) => F.P(x, y, z);
    quad4(out, 'trim', P(a, d), P(b, d), F.P(b[0], top, d), F.P(a[0], top, d), C.stone);
    quad4(out, 'trim', P(a, d), P(a, -depth), P(b, -depth), P(b, d), shade(C.shadow, j));
    if (tier > 0) {
      const w = ([x, y], s) => [
        middle + (x - middle) * (1 + s / width),
        spring + (y - spring) * (1 + s / rise),
      ];
      for (const [p, q] of [
        [0.0, 0.109],
        [0.125, 0.197],
        [0.212, 0.277],
      ]) {
        quad4(
          out,
          'trim',
          P(w(a, p), d + 0.04),
          P(w(b, p), d + 0.04),
          P(w(b, q), d + 0.04),
          P(w(a, q), d + 0.04),
          shade(C.pale, j, 0.1),
        );
      }
    }
  }
  for (const [s, x] of [
    [-1, middle - width],
    [1, middle + width],
  ]) {
    const aa = [F.P(x, entry, d), F.P(x, spring, d), F.P(x, spring, -depth), F.P(x, entry, -depth)];
    quad4(out, 'trim', ...(s < 0 ? aa.reverse() : aa), C.shadow);
  }
  const lo = entry - 0.03;
  box(out, 'trim', F, middle - 4.58, middle + 4.58, lo - 0.24, lo, -0.83, 0.125, C.shadow);
  const doorRadius = 1.47,
    sill = 2.5;
  const guarder = roundArch(doorRadius, segments[tier]).map(([h, r]) => [
    middle + h,
    sill + r * 0.206,
  ]);
  for (const [a, b] of [
    [middle - width, middle - doorRadius],
    [middle + doorRadius, middle + width],
  ])
    panel(out, 'trim', F, a, b, entry, top, -depth, C.shadow);
  for (let i = 1; i < guarder.length; i++) {
    const a = guarder[i - 1],
      b = guarder[i];
    quad4(
      out,
      'trim',
      F.P(...a, -depth),
      F.P(...b, -depth),
      F.P(b[0], top, -depth),
      F.P(a[0], top, -depth),
      C.shadow,
    );
  }
  for (let i = 1; i < guarder.length; i++) {
    const a = guarder[i - 1],
      b = guarder[i],
      inside = -depth - 0.286;
    quad4(
      out,
      'trim',
      F.P(...a, -depth),
      F.P(...a, inside),
      F.P(...b, inside),
      F.P(...b, -depth),
      C.shadow,
    );
  }
  for (const side of [-1, 1]) {
    const x = middle + side * doorRadius,
      inside = -depth - 0.286;
    const v = [F.P(x, lo, -depth), F.P(x, sill, -depth), F.P(x, sill, inside), F.P(x, lo, inside)];
    quad4(out, 'trim', ...(side < 0 ? v.reverse() : v), C.shadow);
  }
  const doorOutline = [
    [middle - doorRadius, lo],
    [middle + doorRadius, lo],
    ...guarder.toReversed(),
  ];
  fan(
    out,
    'door',
    doorOutline.map((p) => F.P(...p, -depth - 0.286)),
    C.oak,
  );
  if (tier === 0) return;
  const ogee = [
    [-2.25, entry + 0.07],
    [-2.25, 3.18],
    [-2.04, 4.06],
    [-1.72, 4.58],
    [-1.29, 4.94],
    [-0.75, 5.27],
    [-0.31, 5.63],
    [0, 6.16],
    [0.31, 5.63],
    [0.75, 5.27],
    [1.29, 4.94],
    [1.72, 4.58],
    [2.04, 4.06],
    [2.25, 3.18],
    [2.25, entry + 0.07],
  ];
  for (const [i, off] of (tier === 1 ? [0, 0.14] : [0, 0.125, 0.262, 0.395]).entries()) {
    const p = ([x, y]) =>
      F.P(
        middle + x * (1 + off * 0.34),
        y + (y > 3.1 ? off * 0.58 : 0),
        -depth + 0.075 + i * 0.013,
      );
    for (let j = 1; j < ogee.length; j++)
      beam(
        out,
        'trim',
        p(ogee[j - 1]),
        p(ogee[j]),
        0.047 + i * 0.013,
        0.078,
        shade(C.pale, i, 0.074),
      );
  }
  for (const side of [-1, 1]) {
    const a = middle + side * 1.57;
    box(out, 'trim', F, a - 0.09, a + 0.09, lo, 2.66, -depth - 0.37, -depth + 0.12, C.dress);
    if (tier >= 2)
      for (const delta of [-0.106, 0.103]) {
        box(
          out,
          'trim',
          F,
          a + delta - 0.024,
          a + delta + 0.024,
          lo,
          2.57,
          -depth - 0.145,
          -depth + 0.031,
          C.pale,
        );
      }
  }
  if (tier < 2) return;
  const n = tier === 3 ? 11 : 8;
  const rows = tier === 3 ? 13 : 8;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const x = middle - doorRadius + 0.105 + ((2 * doorRadius - 0.21) * (i + 0.5)) / n,
        y = lo + 0.18 + ((sill - lo - 0.12) * (j + 0.5)) / rows;
      box(
        out,
        'grip',
        F,
        x - 0.016,
        x + 0.016,
        y,
        y + 0.031,
        -depth - 0.288,
        -depth - 0.245,
        C.metal,
      );
    }
  box(
    out,
    'door',
    F,
    middle - 0.025,
    middle + 0.025,
    lo,
    sill + 0.16,
    -depth - 0.281,
    -depth - 0.247,
    C.oakDark,
  );
}
function rose(out, tier) {
  const x = middle,
    y = 11.52,
    lo = 8.77,
    hi = 15.7,
    r = 1.5,
    d = 0.086;
  const count = [8, 14, 24, 40][tier];
  const theta = Array.from({ length: count }, (_, i) => (2 * Math.PI * i) / count);
  for (const [a, b] of [
    [left, lo],
    [right, lo],
    [right, hi],
    [left, hi],
  ]) {
    const v = Math.atan2(b - y, a - x);
    theta.push(v < 0 ? v + 2 * Math.PI : v);
  }
  theta.sort((a, b) => a - b);
  const circle = theta
    .filter((a, i) => i === 0 || Math.abs(theta[i - 1] - a) > 0.00001)
    .map((a) => [Math.cos(a), Math.sin(a)]);
  const q = ([a, b], len, z) => F.P(x + a * len, y + b * len, z);
  const border = 1.97;
  for (let i = 0; i < circle.length; i++) {
    const a = circle[i],
      b = circle[(i + 1) % circle.length];
    const reach = ([xx, yy]) =>
      Math.min(
        xx > 0 ? (right - x) / xx : xx < 0 ? (left - x) / xx : Infinity,
        yy > 0 ? (hi - y) / yy : yy < 0 ? (lo - y) / yy : Infinity,
      );
    quad4(
      out,
      'trim',
      q(a, border, d),
      q(a, reach(a), d),
      q(b, reach(b), d),
      q(b, border, d),
      C.stone,
    );
    const profile = [
      [r, d - 0.015],
      [1.57, d + 0.032],
      [1.69, d + 0.061],
      [1.79, d + 0.076],
      [border, d],
    ];
    for (let j = 1; j < profile.length; j++) {
      const [a0, d0] = profile[j - 1],
        [a1, d1] = profile[j];
      quad4(
        out,
        'trim',
        q(a, a0, d0),
        q(a, a1, d1),
        q(b, a1, d1),
        q(b, a0, d0),
        shade(j >= 3 ? C.pale : C.shadow, i + j, 0.047),
      );
    }
    quad4(
      out,
      'trim',
      q(a, r, d - 0.235),
      q(a, r, d - 0.015),
      q(b, r, d - 0.015),
      q(b, r, d - 0.235),
      C.shadow,
    );
  }
  fan(
    out,
    'lead',
    circle.map((p) => q(p, r, d - 0.235)),
    C.window,
  );
  if (tier === 0) return;
  const n = tier === 3 ? 7 : tier === 2 ? 5 : 3;
  for (let i = -n; i <= n; i++) {
    const h = (i * r) / (n + 1),
      s = Math.sqrt(r * r - h * h) - 0.028;
    box(out, 'grip', F, x + h - 0.012, x + h + 0.012, y - s, y + s, d - 0.23, d - 0.205, C.metal);
    box(out, 'grip', F, x - s, x + s, y + h - 0.012, y + h + 0.012, d - 0.23, d - 0.205, C.metal);
  }
}
function sculptedDetails(out, tier) {
  const x = middle;
  panel(out, 'trim', F, left, right, 15.7, 17.45, 0.073, C.stone);
  const L = F.P(left + 0.63, 17.41, 0.09),
    R = F.P(right - 0.63, 17.41, 0.09),
    A = F.P(x, 20.19, 0.09);
  tri(out, 'trim', L, R, A, C.stone);
  const e = [
    L.map((v, i) => (i === 2 ? v + 0.35 : v)),
    R.map((v, i) => (i === 2 ? v + 0.35 : v)),
    A.map((v, i) => (i === 2 ? v + 0.35 : v)),
  ];
  quad4(out, 'trim', L, A, e[2], e[0], C.shadow);
  quad4(out, 'trim', A, R, e[1], e[2], C.shadow);
  tri(out, 'trim', e[0], e[2], e[1], C.stone);
  const h = [left + 0.63, -slopes[1][0], right - 0.63].sort((a, b) => a - b);
  for (let j = 1; j < h.length; j++) {
    const a = h[j - 1],
      b = h[j],
      z = fore + 0.25;
    quad4(
      out,
      'trim',
      [-a, Math.min(17.42, heightAt(-a) - 0.095), z],
      [-a, 17.44, z],
      [-b, 17.44, z],
      [-b, Math.min(17.42, heightAt(-b) - 0.095), z],
      C.stone,
    );
  }
  quad4(out, 'trim', L, e[0], e[1], R, C.shadow);
  beam(out, 'trim', L, A, 0.15, 0.23, C.pale);
  beam(out, 'trim', A, R, 0.15, 0.23, C.pale);
  for (const [a, b] of [
    [left + 0.45, left + 2.39],
    [right - 2.44, right - 0.44],
  ]) {
    box(out, 'trim', F, a, b, base, 17.88, -0.81, 0.32, C.stone);
    box(out, 'trim', F, a - 0.15, b + 0.15, 17.4, 17.8, -0.93, 0.48, C.pale);
    box(out, 'trim', F, a - 0.11, b + 0.11, 10.93, 11.07, -0.18, 0.37, C.shadow);
    box(out, 'trim', F, a - 0.19, b + 0.19, -0.72, -0.28, -0.74, 0.45, C.pale);
  }
  box(out, 'tile', F, x - 4.67, x + 4.67, 8.78, 8.99, -0.104, 0.392, C.ridge);
  box(out, 'trim', F, x - 1.51, x + 1.51, 14.21, 17.07, 0.074, 0.149, C.pale);
  const shield = [
    [x - 0.81, 16.55],
    [x - 0.77, 15.18],
    [x - 0.43, 14.8],
    [x, 14.61],
    [x + 0.46, 14.83],
    [x + 0.77, 15.22],
    [x + 0.81, 16.55],
  ];
  fan(
    out,
    'trim',
    shield.map((p) => F.P(...p, 0.173)),
    C.dress,
  );
  if (tier === 0) return;
  for (const s of [-1, 1]) {
    const d = s * 1.07;
    const pin = (a, y) => F.P(x + d + s * a, y, 0.22);
    const wing = [
      pin(-0.21, 15.03),
      pin(0.25, 15.21),
      pin(0.29, 16.49),
      pin(-0.1, 16.78),
      pin(-0.31, 16.05),
    ];
    fan(out, 'trim', s > 0 ? wing : wing.reverse(), C.shadow);
    box(out, 'trim', F, x + d - 0.147, x + d + 0.147, 14.68, 16.84, 0.15, 0.285, C.pale);
    const courses = tier === 3 ? 14 : 8;
    for (let j = 0; j < courses; j++) {
      const y = -0.03 + j * 1.201;
      const side = x + s * 5.35;
      const pole = 0.079;
      const P = F.P(side, y, 0.355);
      lathe(
        out,
        'trim',
        [P[0], P[2]],
        [
          [y, 0, 0],
          [y + 0.06, pole, pole],
          [y + 0.14, pole, pole],
          [y + 0.18, 0, 0],
        ],
        tier > 1 ? 8 : 5,
        C.pale,
      );
    }
  }
  const statues = tier === 1 ? 2 : 5;
  for (const s of [-1, 1])
    for (let i = 0; i < statues; i++) {
      const col = i % 3,
        row = Math.floor(i / 3);
      const x0 = x + s * (2.54 + col * 0.672);
      const y = 1.73 + (row ? 1.67 : 0) + col * 0.027;
      const depth = -0.31 + (col === 2 ? 0.16 : 0);
      const anchor = F.P(x0, y, depth);
      box(
        out,
        'trim',
        F,
        x0 - 0.24,
        x0 + 0.24,
        y - 0.086,
        y + 0.081,
        depth - 0.12,
        depth + 0.182,
        C.dress,
      );
      lathe(
        out,
        'trim',
        [anchor[0], anchor[2]],
        [
          [y + 0.051, 0.14, 0.092],
          [y + 0.196, 0.144, 0.102],
          [y + 0.47, 0.09, 0.088],
          [y + 0.62, 0.136, 0.091],
          [y + 0.79, 0.077, 0.065],
          [y + 0.84, 0.064, 0.055],
          [y + 0.891, 0.071, 0.063],
          [y + 0.978, 0.067, 0.057],
          [y + 1.02, 0, 0],
        ],
        tier === 3 ? 10 : 6,
        C.pale,
      );
      if (tier > 1)
        box(
          out,
          'trim',
          F,
          x0 - 0.21,
          x0 + 0.21,
          y + 1.09,
          y + 1.27,
          depth - 0.2,
          depth + 0.202,
          C.pale,
        );
    }
}
function bells(out, tier) {
  const x = right - 1.31,
    y = 17.6,
    width = 0.92,
    t = 20.99,
    depth = 0.63,
    d = 0.043;
  const half = 0.436,
    spring = 19.83;
  box(out, 'trim', F, x - width, x + width, y, 18.41, -depth, 0.16, C.stone);
  for (const [a, b] of [
    [x - width, x - half],
    [x + half, x + width],
  ])
    box(out, 'trim', F, a, b, 18.4, t, -depth, d, C.stone);
  const arc = roundArch(half, segments[tier]);
  for (let i = 1; i < arc.length; i++) {
    const p = ([px, dy], d0) => F.P(x + px, spring + dy, d0),
      a = arc[i - 1],
      b = arc[i];
    quad4(out, 'trim', p(a, d), p(b, d), F.P(x + b[0], t, d), F.P(x + a[0], t, d), C.stone);
    quad4(
      out,
      'trim',
      p(b, -depth),
      p(a, -depth),
      F.P(x + a[0], t, -depth),
      F.P(x + b[0], t, -depth),
      C.stone,
    );
    quad4(out, 'trim', p(a, d), p(a, -depth), p(b, -depth), p(b, d), C.shadow);
  }
  const L = F.P(x - width - 0.13, t, 0.09),
    R = F.P(x + width + 0.13, t, 0.09),
    A = F.P(x, 22.26, 0.09);
  tri(out, 'trim', L, R, A, C.pale);
  const B = F.P(x, 22.24, -depth);
  quad4(out, 'trim', L, A, B, F.P(x - width - 0.13, t, -depth), C.shadow);
  quad4(out, 'trim', A, R, F.P(x + width + 0.13, t, -depth), B, C.shadow);
  tri(out, 'trim', F.P(x - width - 0.13, t, -depth), B, F.P(x + width + 0.13, t, -depth), C.stone);
  const p = F.P(x, 19.1, -0.242);
  if (tier > 0)
    lathe(
      out,
      'bell',
      [p[0], p[2]],
      [
        [19.07, 0.287, 0.282],
        [19.14, 0.256, 0.26],
        [19.43, 0.161, 0.161],
        [19.62, 0.138, 0.143],
        [19.69, 0.057, 0.059],
      ],
      tier > 1 ? 12 : 6,
      C.bronze,
    );
  beam(out, 'grip', F.P(x, 22.217, -0.08), F.P(x, 23.49, -0.08), 0.057, 0.056, C.metal);
  beam(
    out,
    'grip',
    F.P(x - 0.41, 23.13, -0.084),
    F.P(x + 0.41, 23.13, -0.084),
    0.049,
    0.064,
    C.metal,
  );
}
function build(out, tier) {
  const q = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
  const proxy = {
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(q), q(n), uv, c),
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(q), q(n), uv, c),
    addConvexPolygon: (s, r, p, n, uv, c) => out.addConvexPolygon(s, r, p.map(q), q(n), uv, c),
  };
  eave(proxy, tier);
  mainHood(proxy, tier);
  rose(proxy, tier);
  sculptedDetails(proxy, tier);
  bells(proxy, tier);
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
export function buildMaster(out) {
  buildCloseup(out);
}
