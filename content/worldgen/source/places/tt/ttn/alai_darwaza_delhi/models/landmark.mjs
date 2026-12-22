import {
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.93 },
  relief: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.91 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.84 },
  dome: { slot: 'roof', graph: 'stone_limestone_raw', roughness: 0.91 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
};

const { east, south } = site.axes;
const red = rgb('a06349'),
  warm = rgb('a97458'),
  light = rgb('d4c6a8'),
  carve = rgb('875039');
const cocoa = rgb('634537'),
  floor = rgb('b19475'),
  dome = rgb('aa8971'),
  aged = rgb('bca589');
const mul = (col, t) => col.map((c) => Math.min(0.99, c * t));
const tint = (i, j = 0) => 0.93 + ((i * 23 + j * 17 + 381) % 15) / 100;
const mix = (a, b, t) => a + (b - a) * t;
const at = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = ([x, z]) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const ring = (w, e, n, s) => [
  [w, n],
  [w, s],
  [e, s],
  [e, n],
];
const facade = (a, b) => wallFace(xz(a), xz(b));
const face = (out, slot, f, a, b, lo, hi, d, color, inside = false) => {
  const q = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  if (inside) q.reverse();
  quad4(out, slot, ...q, color);
};

function band(out, slot, f, a, b, y, h, d, level, color) {
  if (level < 2) face(out, slot, f, a, b, y, y + h, Math.min(0.052, d), color);
  else fbox(out, slot, f, a, b, y, y + h, -0.033, d, color);
}

function outline(q, level) {
  const half = q.w / 2;
  const rise = q.round ? half : half * 1.27;
  return {
    spring: q.y + q.h - rise,
    path: q.round
      ? roundArch(half, level >= 2 ? 12 : 6)
      : pointedArch(half, rise, [3, 4, 7, 11][level]),
  };
}

const opening = (u, y, w, h, depth, round = false, main = false) => ({
  u,
  y,
  w,
  h,
  depth,
  round,
  main,
});
function cut(out, f, q, level) {
  const { u, y, w, h, depth, main } = q,
    { spring, path } = outline(q, level),
    a = u - w / 2,
    b = u + w / 2;
  const pix = ([x, z], d) => f.P(u + x, spring + z, d);
  for (let j = 1; j < path.length; j++) {
    const p = path[j - 1],
      q = path[j];
    const top = y + h + 0.006;
    quad4(
      out,
      'sandstone',
      pix(p, 0),
      pix(q, 0),
      f.P(u + q[0], top),
      f.P(u + p[0], top),
      mul(warm, tint(j)),
    );
    if (main)
      quad4(
        out,
        'sandstone',
        f.P(u + p[0], top, -depth),
        f.P(u + q[0], top, -depth),
        pix(q, -depth),
        pix(p, -depth),
        mul(cocoa, tint(j)),
      );
    quad4(
      out,
      'relief',
      pix(p, -depth),
      pix(q, -depth),
      pix(q, 0),
      pix(p, 0),
      mul(red, tint(j) * 0.87),
    );
  }
  const bl = main && !q.round ? 0.86 : 1;
  for (const [x, s] of [
    [a, -1],
    [b, 1],
  ]) {
    const fl = u + (x - u) * bl;
    const pts = [f.P(x, spring), f.P(fl, y), f.P(fl, y, -depth), f.P(x, spring, -depth)];
    if (s > 0) pts.reverse();
    quad4(out, 'relief', ...pts, mul(red, s > 0 ? 0.83 : 0.95));
    if (bl < 1) {
      const shim = [f.P(x, y), f.P(fl, y), f.P(x, spring), f.P(x, spring)];
      const back = [f.P(x, y, -depth), f.P(fl, y, -depth), f.P(x, spring, -depth)];
      if (s > 0) {
        shim.reverse();
        back.reverse();
      }
      const [A, B, C, D] = shim;
      if (s > 0) tri(out, 'sandstone', B, C, D, red);
      else tri(out, 'sandstone', A, B, C, red);
      tri(out, 'sandstone', ...back.toReversed(), cocoa);
    }
  }
  if (!main) quad4(out, 'relief', f.P(a, y), f.P(b, y), f.P(b, y, -depth), f.P(a, y, -depth), warm);
}

function body(out, f, holes, level, bottom, top, depth, adjoiningDepth) {
  const l = adjoiningDepth - 0.015,
    r = f.length - adjoiningDepth + 0.015;
  const breaks = [
    ...new Set([0, l, r, f.length, ...holes.flatMap((q) => [q.u - q.w / 2, q.u + q.w / 2])]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < breaks.length; i++) {
    const [a, b] = [breaks[i - 1], breaks[i]];
    const q = holes.find((x) => x.u - x.w / 2 < b - 0.0001 && x.u + x.w / 2 > a + 0.0001);
    const color = mul(warm, tint(i));
    if (q) {
      if (q.y - bottom > 0.0001) face(out, 'sandstone', f, a, b, bottom, q.y, 0, color);
      face(out, 'sandstone', f, a, b, q.y + q.h + 0.006, top, 0, color);
    } else face(out, 'sandstone', f, a, b, bottom, top, 0, color);
    if (a >= l - 1e-8 && b <= r + 1e-8) {
      const main = q?.main;
      const color = mul(cocoa, tint(i) * 1.06);
      if (main) face(out, 'sandstone', f, a, b, q.y + q.h + 0.006, top, -depth, color, true);
      else face(out, 'sandstone', f, a, b, 0.01, top, -depth, color, true);
    }
  }
  for (const q of holes) cut(out, f, q, level);
}

function border(out, f, q, level, pale = true) {
  const { u, y, w, h } = q,
    { spring, path } = outline(q, level);
  const half = w / 2,
    depth = 0.101;
  const width = q.main ? 0.265 : 0.148;
  const slot = pale ? 'marble' : 'relief',
    mainColor = pale ? light : mul(carve, 1.11);
  const P = ([u1, v], factor, d) => f.P(u + u1 * factor, spring + v * factor, d);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const inner = 1 + 0.023 / half,
      outer = 1 + width / half;
    quad4(
      out,
      slot,
      P(a, inner, depth),
      P(b, inner, depth),
      P(b, outer, depth + 0.043),
      P(a, outer, depth + 0.043),
      mul(mainColor, tint(i)),
    );
    if (level >= 2) {
      quad4(
        out,
        'relief',
        P(a, outer, depth + 0.043),
        P(b, outer, depth + 0.043),
        P(b, outer + 0.107 / half, depth + 0.072),
        P(a, outer + 0.107 / half, depth + 0.072),
        mul(red, tint(i) * 1.08),
      );
      if (q.main && i % 2 === 0 && !q.round) {
        const a1 = [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5)];
        tri(
          out,
          'marble',
          P(a, 0.993, depth - 0.019),
          P(b, 0.993, depth - 0.019),
          P(a1, 0.907, depth - 0.075),
          mul(light, 0.96),
        );
      }
    }
  }
  const taper = q.main && !q.round ? 0.86 : 1;
  for (const dir of [-1, 1]) {
    const p = u + dir * (half + width * 0.53),
      foot = u + dir * (half * taper + width * 0.53);
    quad4(
      out,
      slot,
      f.P(foot - width / 2, y, depth),
      f.P(foot + width / 2, y, depth),
      f.P(p + width / 2, spring, depth + 0.044),
      f.P(p - width / 2, spring, depth + 0.044),
      mainColor,
    );
    if (level >= 2) {
      for (const Y of [y + 0.065, spring - 0.08]) {
        band(
          out,
          slot,
          f,
          p - width * 0.75,
          p + width * 0.75,
          Y,
          0.1,
          depth + 0.13,
          level,
          mainColor,
        );
      }
    }
  }
  if (level >= 1 && !q.round) {
    const a = u - half - width - 0.12,
      b = u + half + width + 0.12;
    const Y = y + h + width + 0.19;
    const v = q.main ? 0.17 : 0.074;
    band(out, 'marble', f, a, b, Y, v, 0.11, level, light);
    face(out, 'marble', f, a, a + v, y - 0.09, Y + v, 0.105, light);
    face(out, 'marble', f, b - v, b, y - 0.09, Y + v, 0.105, light);
  }
}

function lozengeRing(out, f, u, y, r, d, slot, col, level) {
  const n = level === 3 ? 12 : 8;
  const point = (i, inner) => {
    const a = (i * Math.PI * 2) / n,
      r1 = inner ? r * 0.55 : r;
    return f.P(u + r1 * Math.cos(a), y + r1 * Math.sin(a), d);
  };
  for (let j = 0; j < n; j++) {
    quad4(
      out,
      slot,
      point(j, false),
      point(j + 1, false),
      point(j + 1, true),
      point(j, true),
      mul(col, tint(j)),
    );
  }
}

function lace(out, f, o, level) {
  const { spring, path } = outline(o, level),
    x = o.u,
    h = o.h,
    w = o.w,
    y = o.y;
  const d = -o.depth + 0.21;
  if (level === 1) {
    for (let j = 0; j < 6; j++) {
      const u = x + (j - 2.5) * w * 0.152;
      face(out, 'marble', f, u - 0.034, u + 0.034, y + 0.045, spring, d, mul(light, 0.85));
    }
    for (let j = 1; j < 7; j++) {
      const yy = y + ((spring - y) * j) / 7;
      face(out, 'marble', f, x - w * 0.47, x + w * 0.47, yy - 0.034, yy + 0.034, d - 0.005, light);
    }
    return;
  }
  const step = level === 3 ? 0.166 : 0.285,
    n = Math.floor(w / step);
  const topMesh = (u) => {
    const local = Math.abs(u - x),
      half = w / 2;
    return local >= half - 0.03
      ? spring
      : spring + (h - (spring - y)) * (1 - (local / half) * 0.98);
  };
  for (let j = 0; j < Math.floor(h / step); j++) {
    const yy = y + 0.12 + j * step;
    for (let i = 0; i < n; i++) {
      const u = x + (i - (n - 1) / 2) * step + (j % 2 ? 0.035 : 0);
      const r = step * 0.57;
      if (yy + r > topMesh(u) || Math.abs(u - x) + r > w * 0.495) continue;
      lozengeRing(out, f, u, yy, r, d, 'marble', light, 2);
    }
  }
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const P = ([u, v], s) => f.P(x + u * s, spring + v * s, d);
    quad4(out, 'marble', P(a, 0.91), P(b, 0.91), P(b, 1), P(a, 1), light);
  }
}

function carvedStrip(out, f, l, r, y, level, width = 0.2) {
  if (level < 2) return;
  const count = Math.max(1, Math.floor((r - l) / (level === 3 ? 0.29 : 0.54)));
  for (let j = 0; j < count; j++) {
    const u = mix(l, r, (j + 0.5) / count),
      w = ((r - l) / count) * 0.4;
    const P = (du, dy) => f.P(u + w * du, y + width * dy, 0.092);
    quad4(out, 'relief', P(-1, 0), P(0, -0.36), P(1, 0), P(0, 0.36), mul(carve, tint(j)));
    if (level === 3 && j % 2 === 0)
      tri(out, 'marble', P(-0.4, 0.16), P(0.4, 0.16), P(0, 0.4), mul(light, 0.84));
  }
}

function decorativePanels(out, f, q, holes, level) {
  if (level === 0) return;
  const m = f.length / 2;
  for (const s of [-1, 1]) {
    for (const x of [4.01, 6.2]) {
      const u = m + s * x,
        w = x > 5 ? 1.41 : 1.62,
        a = u - w / 2,
        b = u + w / 2;
      const lo = 5.42,
        hi = x > 5 ? 8.76 : 9.54;
      face(out, 'relief', f, a, b, lo, hi, 0.048, mul(red, 1.044));
      for (const k of [a, b - 0.102]) face(out, 'marble', f, k, k + 0.102, lo, hi, 0.079, light);
      face(out, 'marble', f, a, b, lo, lo + 0.112, 0.079, light);
      face(out, 'marble', f, a + 0.23, b - 0.23, hi - 0.126, hi, 0.079, light);
      const y = lo + (hi - lo) * 0.53;
      face(out, 'marble', f, u - 0.239, u + 0.239, y - 0.53, y + 0.56, 0.086, light);
      if (level >= 2) {
        lozengeRing(out, f, u, y + 0.02, 0.195, 0.11, 'relief', red, level);
        if (level === 3) lozengeRing(out, f, u, y + 0.36, 0.097, 0.117, 'relief', carve, 2);
      }
    }
  }
  for (const h of holes) {
    if (!h.main) {
      lace(out, f, h, level);
      border(out, f, h, level);
      if (level >= 2)
        carvedStrip(out, f, h.u - h.w * 0.51, h.u + h.w * 0.51, h.y + h.h + 0.44, level, 0.17);
    }
  }
  for (const y of [-0.64, -0.39, 0.38, 4.93, 10.33]) {
    const lo = y + 0.08;
    const trimClearance = q.w / 2 + 0.36;
    const runs =
      y > 0 && y < q.h
        ? [
            [0.08, q.u - trimClearance],
            [q.u + trimClearance, f.length - 0.08],
          ]
        : [[0.08, f.length - 0.08]];
    for (const [start, end] of runs) {
      band(
        out,
        y === 0.38 ? 'marble' : 'relief',
        f,
        start,
        end,
        y,
        0.14,
        0.129,
        level,
        y === 0.38 ? light : red,
      );
      if (y > 0) carvedStrip(out, f, start + 0.11, end - 0.11, lo, level, 0.17);
    }
  }
  if (level >= 2) {
    const k = q.w / 2 + 0.52;
    for (const u of [m - k, m + k]) {
      fbox(out, 'marble', f, u - 0.091, u + 0.091, 0.37, 9.74, 0.021, 0.136, light);
      band(out, 'relief', f, u - 0.15, u + 0.15, 9.68, 0.09, 0.16, level, red);
    }
  }
}

function steps(out, f, q, grade, level) {
  const rise = -grade,
    depth = rise > 1.6 ? 2.18 : rise > 0.5 ? 1.2 : 0.55;
  const n = level < 2 ? Math.max(1, Math.ceil(rise / 0.41)) : Math.max(1, Math.ceil(rise / 0.179));
  for (let i = 0; i < n; i++) {
    const d0 = depth * (1 - (i + 1) / n),
      d1 = depth * (1 - i / n),
      y = mix(grade, -0.009, (i + 1) / n);
    const w = q.w * 0.52 + 0.18;
    fbox(out, 'foundation', f, q.u - w, q.u + w, grade - 0.21, y, d0, d1, mul(floor, tint(i)));
  }
}

function gateway(out, level) {
  const [x0, x1, z0, z1] = site.controls.outer;
  const outer = ring(x0, x1, z0, z1),
    roofY = 10.98;
  const grades = [
    site.controls.westApproachGrade,
    site.controls.southApproachGrade,
    site.controls.eastApproachGrade,
    site.controls.northApproachGrade,
  ];
  for (let j = 0; j < 4; j++) {
    const f = facade(outer[j], outer[(j + 1) % 4]),
      m = f.length / 2;
    const north = j === 3;
    const [depth, adjoiningDepth] =
      j % 2 === 0
        ? [(x1 - x0 - 10.6) / 2, (z1 - z0 - 10.6) / 2]
        : [(z1 - z0 - 10.6) / 2, (x1 - x0 - 10.6) / 2];
    const gate = opening(m, 0.003, north ? 4.18 : 4.43, north ? 6.91 : 8.26, depth, north, true);
    const holes = [gate];
    if (level >= 1 && !north) {
      for (const side of [-1, 1])
        for (const d of [3.98, 6.16]) {
          holes.push(
            opening(m + side * d, 0.62, d < 4 ? 1.26 : 1.12, d < 4 ? 3.76 : 3.46, 0.79, false),
          );
        }
    }
    body(out, f, holes, level, -2.85, roofY, depth, adjoiningDepth);
    if (level > 0) border(out, f, gate, level, !north);
    if (!north) decorativePanels(out, f, gate, holes, level);
    if (north && level > 0) {
      for (const s of [-1, 1]) {
        const u = m + s * 4.49;
        face(out, 'relief', f, u - 1.33, u + 1.33, 1.41, 5.12, 0.042, mul(red, 0.88));
        for (const y of [1.4, 4.97])
          band(out, 'relief', f, u - 1.36, u + 1.36, y, 0.162, 0.12, level, warm);
      }
    }
    band(out, 'relief', f, 0, f.length, roofY - 0.24, 0.27, 0.258, level, mul(aged, 0.92));
    if (level >= 1) {
      band(out, 'foundation', f, -0.06, f.length + 0.06, roofY + 0.018, 0.186, 0.29, level, warm);
    }
    steps(out, f, gate, grades[j], level);
  }
  const interior = [(x0 + x1) / 2, (z0 + z1) / 2];
  const [, Y] = at(interior[0], 0.012, interior[1]);
  fan(
    out,
    'foundation',
    outer.map(([x, z]) => at(x, Y, z)),
    floor,
  );
}

function roof(out, level) {
  const [x0, x1, z0, z1] = site.controls.outer,
    mid = [(x0 + x1) / 2, (z0 + z1) / 2],
    c = xz(mid);
  const radius = 5.63,
    Y = 10.98,
    n = [16, 22, 34, 52][level];
  const layers =
    level < 2
      ? [
          [0, 1],
          [0.67, 0.89],
          [1.53, 0.724],
          [2.21, 0.52],
          [2.9, 0.195],
          [3.05, 0.13],
        ]
      : [
          [0, 1],
          [0.42, 0.965],
          [0.94, 0.892],
          [1.42, 0.805],
          [1.95, 0.665],
          [2.35, 0.504],
          [2.72, 0.325],
          [2.96, 0.149],
          [3.08, 0.118],
        ];
  lathe(
    out,
    'dome',
    c,
    layers.map(([d, r]) => [Y + d, radius * r, radius * r]),
    n,
    dome,
  );
  const points = ring(x0 - 0.22, x1 + 0.22, z0 - 0.24, z1 + 0.21);
  const anglePerCorner = Math.PI / 2;
  // Join the flat roof margin to the domed opening while keeping the chamber open below.
  for (let j = 0; j < 4; j++) {
    const A = j * anglePerCorner - Math.PI * 0.75,
      B = A + anglePerCorner;
    const a = points[(4 - j) % 4],
      b = points[(3 - j + 4) % 4];
    const N = level <= 1 ? 4 : 8;
    for (let i = 0; i < N; i++) {
      const t = i / N,
        u = (i + 1) / N;
      const P = (r) => at(mix(a[0], b[0], r), Y, mix(a[1], b[1], r));
      const Q = (r) =>
        at(
          mid[0] + radius * 0.995 * Math.cos(mix(A, B, r)),
          Y,
          mid[1] + radius * 0.995 * Math.sin(mix(A, B, r)),
        );
      const aa = P(t),
        bb = P(u),
        cc = Q(u),
        dd = Q(t);
      const dir = (bb[0] - aa[0]) * (dd[2] - aa[2]) - (bb[2] - aa[2]) * (dd[0] - aa[0]);
      if (dir > 0) quad4(out, 'dome', dd, cc, bb, aa, aged);
      else quad4(out, 'dome', aa, bb, cc, dd, aged);
    }
  }
  const innerR = 5.31;
  const inside = layers.map(([h, r]) => [h + 0.03, r]).toReversed();
  for (let k = 1; k < inside.length; k++) {
    const [ya, ra] = inside[k - 1],
      [yb, rb] = inside[k];
    for (let j = 0; j < n; j++) {
      const u = (j * Math.PI * 2) / n,
        v = ((j + 1) * Math.PI * 2) / n;
      const P = (a, h, R) =>
        at(mid[0] + innerR * R * Math.cos(a), Y - 0.46 + h, mid[1] + innerR * R * Math.sin(a));
      quad4(
        out,
        'sandstone',
        P(v, ya, ra),
        P(v, yb, rb),
        P(u, yb, rb),
        P(u, ya, ra),
        mul(cocoa, tint(j)),
      );
    }
  }
  fan(
    out,
    'sandstone',
    Array.from({ length: n }, (_, i) => {
      const a = (i * Math.PI * 2) / n,
        r = innerR * inside[0][1];
      return at(mid[0] + r * Math.cos(a), Y - 0.46 + inside[0][0], mid[1] + r * Math.sin(a));
    }),
    mul(cocoa, 1.08),
  );
  const capY = 14.3;
  lathe(
    out,
    'marble',
    c,
    [
      [capY - 0.62, 0.704, 0.704],
      [capY - 0.47, 0.647, 0.647],
      [capY - 0.27, 0.419, 0.419],
      [capY - 0.17, 0.317, 0.317],
    ],
    n,
    light,
  );
  lathe(
    out,
    'relief',
    c,
    [
      [capY - 0.185, 0.32, 0.32],
      [capY - 0.045, 0.34, 0.34],
      [capY, 0.23, 0.23],
    ],
    n,
    mul(red, 0.84),
  );
}

function build(out, level) {
  gateway(out, level);
  roof(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
