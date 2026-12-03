import { createRequire } from 'node:module';
import {
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const worldgenRequire = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = worldgenRequire('earcut');
export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  footing: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.91 },
};
const {
  axis,
  front,
  shape: {
    outlineUv,
    stockFoundation,
    wallTop,
    northEntry,
    edgeGround,
    nave,
    westwork,
    transept,
    choir,
    turret,
  },
} = site;
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const P = (u, y, v) => {
  const [x, z] = X([u, v]);
  return [x, y, z];
};
const wall = rgb('b5a181'),
  amber = rgb('b3a084'),
  buff = rgb('bca78a'),
  warm = rgb('c3ae8e'),
  pale = rgb('cbb89c');
const base = rgb('99876b'),
  block = rgb('998972'),
  shaded = rgb('9a8b74'),
  lichen = rgb('a1967a');
const slate = rgb('988675'),
  clay = rgb('9b6e52'),
  tile = rgb('987757'),
  shadow = rgb('685a4b');
const iron = rgb('5b5a50'),
  wood = rgb('4f4034'),
  lead = rgb('51594f');
const stained = rgb('424a49'),
  inky = rgb('323739');
const glassTones = [
  '40433e',
  '374745',
  '4d4a4a',
  '505047',
  '514645',
  '3b4b4b',
  '4d4f4b',
  '434241',
].map(rgb);
const stoneTones = ['b6a184', 'b0a184', 'b6a084', 'af9b7e', 'baab8f', 'aa987d', 'b5a488'].map(rgb);
function quad(out, s, points, c) {
  quad4(out, s, ...points, c);
}
function plane(out, slot, F, l, r, a, b, d, tone) {
  if (r - l > 1e-5 && b - a > 1e-5)
    quad(out, slot, [F.P(l, a, d), F.P(r, a, d), F.P(r, b, d), F.P(l, b, d)], tone);
}
function box(out, slot, l, r, a, b, f, g, c, bottom = false) {
  fbox(out, slot, { P }, l, r, a, b, f, g, c, { bottom });
}
function direct(out, slot, ring, y, c) {
  const world = ring.map(X),
    indices = earcut(world.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [p, q, r] = indices.slice(i, i + 3).map((k) => world[k]);
    const side = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]);
    tri(out, slot, ...(side > 0 ? [p, q, r] : [p, r, q]).map(([x, z]) => [x, y, z]), c);
  }
}
const originalLength = outlineUv.length;
function skylineOutline() {
  const landmarks = new Set([0, 16, 17, 18, 48, 76, 108, 124, originalLength - 1]);
  const marks = [...landmarks].sort((a, b) => a - b);
  function refine(i, j) {
    const a = outlineUv[i],
      b = outlineUv[j];
    const [x, y] = [b[0] - a[0], b[1] - a[1]];
    const d = Math.hypot(x, y);
    let far = 1.18,
      best = 0;
    for (let k = i + 1; k < j; k++) {
      const p = outlineUv[k];
      const e = Math.abs((p[0] - a[0]) * y - (p[1] - a[1]) * x) / d;
      if (e > far) {
        far = e;
        best = k;
      }
    }
    if (!best) return;
    landmarks.add(best);
    refine(i, best);
    refine(best, j);
  }
  for (let i = 1; i < marks.length; i++) refine(marks[i - 1], marks[i]);
  return [...landmarks].sort((a, b) => b - a);
}
const skylineEdges = skylineOutline();
const fullEdges = Array.from({ length: originalLength }, (_, i) => originalLength - 1 - i);
function plinth(out, F, a, b, c) {
  quad(
    out,
    'footing',
    [
      F.P(0, stockFoundation, 0),
      F.P(F.length, stockFoundation, 0),
      F.P(F.length, b, 0),
      F.P(0, a, 0),
    ],
    base,
  );
  quad(
    out,
    'rubble',
    [F.P(0, a, 0), F.P(F.length, b, 0), F.P(F.length, wallTop, 0), F.P(0, wallTop, 0)],
    c,
  );
}
function lowShell(out, level) {
  const order = level === 0 ? skylineEdges : fullEdges;
  for (const [i, at] of order.entries()) {
    const next = order[(i + 1) % order.length];
    const F = wallFace(X(outlineUv[at]), X(outlineUv[next]));
    if (at === 17 || at === 18 || F.length < 0.015) continue;
    plinth(out, F, edgeGround[at] + 0.748, edgeGround[next] + 0.748, stoneTones[at % 7]);
    const [u, v] = outlineUv[at];
    if (level > 0 && F.length > 2.86 && (v < 7.8 || u > 6.6 || u < -12.5)) {
      const n = F.length > 7 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        const k = (F.length * (j + 0.5)) / n;
        lancet(
          out,
          F,
          k,
          Math.max(1.386, Math.min(4.128, edgeGround[at] + 2.654)),
          Math.min(1.299, F.length * 0.264),
          3.291,
          level,
        );
      }
    }
  }
  // The native north entry splits a straight wall segment into two mapped edges.
  const [a, b] = [outlineUv[18], outlineUv[16]].map(X);
  const F = wallFace(a, b),
    u = F.length * 0.5,
    radius = 1.194;
  const low = northEntry.sill,
    spring = low + 2.244,
    n = [3, 6, 9, 12][level];
  const arch = pointedArch(radius, 1.207, n).map(([p, y]) => [u + p, spring + y]);
  plane(out, 'rubble', F, 0, u - radius, stockFoundation, wallTop, 0, wall);
  plane(out, 'rubble', F, u + radius, F.length, stockFoundation, wallTop, 0, wall);
  plane(out, 'footing', F, u - radius, u + radius, stockFoundation, low, 0, base);
  for (let j = 0; j + 1 < arch.length; j++) {
    const [p, q] = arch.slice(j, j + 2);
    quad(
      out,
      'rubble',
      [F.P(p[0], p[1], 0), F.P(q[0], q[1], 0), F.P(q[0], wallTop, 0), F.P(p[0], wallTop, 0)],
      wall,
    );
    quad(
      out,
      'ashlar',
      [F.P(p[0], p[1], 0), F.P(p[0], p[1], -0.383), F.P(q[0], q[1], -0.383), F.P(q[0], q[1], 0)],
      amber,
    );
  }
  const inboard = arch.map(([u, y]) => F.P(u, y, -0.383));
  fan(
    out,
    'dark',
    [F.P(u - radius, low, -0.383), F.P(u + radius, low, -0.383), ...inboard.toReversed()],
    wood,
  );
  for (const s of [-1, 1]) {
    const x = u + s * radius,
      y = x + s * 0.193;
    const [l, r] = [x, y].sort((a, b) => a - b);
    plane(out, 'ashlar', F, l, r, low, spring, 0.061, warm);
    const q = x - s * 0.01;
    const setback = -0.38;
    const jamb = [
      [q, low, 0],
      [q, low, setback],
      [q, spring, setback],
      [q, spring, 0],
    ].map((p) => F.P(...p));
    quad(out, 'ashlar', s > 0 ? jamb.toReversed() : jamb, warm);
  }
  fbox(
    out,
    'footing',
    F,
    u - radius - 0.112,
    u + radius + 0.113,
    low - 0.274,
    low,
    0,
    0.329,
    block,
    { bottom: true },
  );
  direct(
    out,
    'roof',
    order.map((i) => outlineUv[i]),
    wallTop,
    tile,
  );
}

function lancet(out, F, u, a, width, height, level) {
  if (level === 0) return;
  if (level === 1) {
    const top = a + height,
      half = width * 0.5;
    for (const [l, b, h, d, c] of [
      [half + 0.095, a - 0.067, top + 0.098, 0.026, pale],
      [half, a, top, 0.051, stained],
    ]) {
      fan(
        out,
        d === 0.026 ? 'ashlar' : 'dark',
        [
          F.P(u - l, b, d),
          F.P(u + l, b, d),
          F.P(u + l, h - 0.611, d),
          F.P(u, h, d),
          F.P(u - l, h - 0.611, d),
        ],
        c,
      );
    }
    return;
  }
  const d = 0.028;
  opening(out, F, u, a, width, height, {
    head: 'pointed',
    rise: width * 0.64,
    frameSlot: 'ashlar',
    frame: pale,
    frameWidth: 0.101,
    frameDepth: 0.083,
    glassSlot: 'dark',
    glass: stained,
    d,
    mullions: level > 1 ? 1 : 0,
    mullionColor: buff,
    transoms: level === 3 ? 1 : 0,
  });
}
function belt(out, slot, a, b, y0, h, c) {
  box(out, slot, a.u0 - b, a.u1 + b, y0, y0 + h, a.v0 - b, a.v1 + b, c, true);
}
function naveAndWestwork(out, level) {
  const N = nave,
    W = westwork,
    mid = (N.u0 + N.u1) * 0.5;
  box(out, 'rubble', N.u0, N.u1, wallTop - 0.08, N.top, N.v0, N.v1, wall);
  belt(out, 'ashlar', N, 0.103, N.top - 0.189, 0.22, warm);
  gableRoof(out, 'roof', X([mid, N.v1]), X([mid, N.v0]), N.u1 - N.u0, N.top, N.ridge, clay, {
    overhang: 0.147,
    endSlot: 'rubble',
    endColor: wall,
  });
  box(out, 'rubble', W.u0, W.u1, wallTop - 0.02, W.top, W.v0, W.v1, buff);
  belt(out, 'ashlar', W, 0.099, W.top - 0.346, 0.316, amber);
  const towers = [
    { u0: W.u0, u1: W.u0 + 2.752, v0: W.v0, v1: W.v1, y: W.top + 0.653 },
    { u0: W.u1 - 2.741, u1: W.u1, v0: W.v0, v1: W.v1, y: W.top - 0.01 },
  ];
  for (const t of towers) {
    box(out, 'rubble', t.u0, t.u1, W.top - 0.72, t.y + 0.381, t.v0, t.v1, warm);
    const cap = t.y + 0.351;
    for (const [a, b] of [
      [t.u0, t.u0 + 0.489],
      [(t.u0 + t.u1) * 0.5 - 0.192, (t.u0 + t.u1) * 0.5 + 0.209],
      [t.u1 - 0.49, t.u1],
    ]) {
      box(out, 'ashlar', a, b, cap, cap + 0.753, t.v1 - 0.372, t.v1 + 0.049, pale);
      if (level > 0) box(out, 'ashlar', a, b, cap, cap + 0.718, t.v0 - 0.045, t.v0 + 0.423, pale);
    }
    for (const k of [-0.741, 0.782]) {
      const v = (t.v0 + t.v1) * 0.5 + k;
      box(out, 'ashlar', t.u0 - 0.038, t.u0 + 0.411, cap, cap + 0.698, v - 0.213, v + 0.213, pale);
      box(out, 'ashlar', t.u1 - 0.401, t.u1 + 0.039, cap, cap + 0.697, v - 0.213, v + 0.213, pale);
    }
  }
  const west = { P: (u, y, d) => P(u, y, W.v1 + d) };
  if (level > 0) {
    for (const u of [-10.26, -0.683]) lancet(out, west, u, 12.021, 0.526, 2.315, level);
    for (const i of [-1, 1]) {
      const S =
        i < 0 ? { P: (u, y, d) => P(N.u0 - d, y, u) } : { P: (u, y, d) => P(N.u1 + d, y, -u) };
      for (const d of [9.41, 14.265, 19.16, 24.361, 27.713])
        lancet(out, S, d * -i, 9.907, 0.81, 2.262, level);
    }
  }
}

function line(out, F, a, b, width, d, c) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    size = Math.hypot(dx, dy);
  const u = (dy * width) / (2 * size),
    y = (-dx * width) / (2 * size);
  quad(
    out,
    'ashlar',
    [
      F.P(a[0] + u, a[1] + y, d),
      F.P(b[0] + u, b[1] + y, d),
      F.P(b[0] - u, b[1] - y, d),
      F.P(a[0] - u, a[1] - y, d),
    ],
    c,
  );
}
function circle(out, slot, F, cx, y, r, n, d, t) {
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * i) / n;
      return F.P(cx + r * Math.cos(a), y + r * Math.sin(a), d);
    }),
    t,
  );
}
function rose(out, F, level) {
  const { roseHeight: y, roseRadius: r } = transept;
  const slices = [12, 20, 32, 48][level],
    petals = [0, 12, 16, 16][level];
  const point = (a, k, z) => F.P(k * Math.cos(a), y + k * Math.sin(a), z);
  circle(out, 'ashlar', F, 0, y, r + 0.237, slices, 0.029, warm);
  circle(out, 'dark', F, 0, y, r - 0.129, slices, 0.052, inky);
  if (level === 0) return;
  const angle = (i) => (i * Math.PI * 2) / petals;
  for (let j = 0; j < petals; j++) {
    const t = angle(j),
      k = angle(j + 1),
      m = (t + k) / 2;
    const top = (a, b) => [Math.cos(a) * b, y + Math.sin(a) * b];
    tri(
      out,
      'dark',
      point(t, r * 0.43, 0.057),
      point(k, r * 0.43, 0.057),
      point(m, r * 0.886, 0.057),
      glassTones[j % 8],
    );
    line(out, F, top(t, r * 0.137), top(t, r * 0.896), 0.076, 0.113, warm);
    line(out, F, top(t, r * 0.472), top(m, r * 0.798), 0.067, 0.113, pale);
    line(out, F, top(m, r * 0.798), top(k, r * 0.472), 0.067, 0.113, pale);
    if (level > 1) {
      line(out, F, top(t, r * 0.776), top(m, r * 0.94), 0.062, 0.112, warm);
      line(out, F, top(m, r * 0.94), top(k, r * 0.776), 0.062, 0.112, warm);
    }
  }
  circle(out, 'ashlar', F, 0, y, r * 0.159, level > 1 ? 24 : 14, 0.119, pale);
  circle(out, 'dark', F, 0, y, r * 0.073, level > 1 ? 16 : 8, 0.128, stained);
  for (const at of [r * 0.431, r * 0.914]) {
    for (let j = 0; j < petals; j++) {
      const a = angle(j),
        b = angle(j + 1);
      line(
        out,
        F,
        [at * Math.cos(a), y + at * Math.sin(a)],
        [at * Math.cos(b), y + at * Math.sin(b)],
        0.103,
        0.121,
        pale,
      );
    }
  }
}

function buttress(out, u, v, y, h, level, side) {
  const d = side * 0.703;
  const [a, b] = [u - 0.593, u + 0.593].sort((a, b) => a - b);
  box(out, 'rubble', a, b, y, y + h * 0.585, v - 0.443, v + 0.458, warm);
  box(out, 'rubble', a + 0.117, b - 0.118, y + h * 0.579, y + h * 0.9, v - 0.337, v + 0.353, buff);
  box(out, 'ashlar', a + 0.164, b - 0.158, y + h * 0.897, y + h, v - 0.264, v + 0.261, pale);
  if (level > 0) {
    box(
      out,
      'ashlar',
      a - 0.085,
      b + 0.088,
      y + h * 0.51,
      y + h * 0.561,
      v - 0.501,
      v + 0.509,
      amber,
    );
    box(
      out,
      'ashlar',
      a + 0.079,
      b - 0.08,
      y + h * 0.855,
      y + h * 0.912,
      v - 0.354,
      v + 0.364,
      pale,
    );
    spire(out, 'ashlar', X([u, v - d * 0.161]), 0.383, 4, y + h - 0.021, 0.723, warm, {
      rotation: Math.PI * 0.25,
    });
  }
}

function gothic(out, level) {
  const T = transept,
    mid = (T.v0 + T.v1) * 0.5;
  box(out, 'rubble', T.u0, T.u1, wallTop - 0.09, T.top, T.v0, T.v1, wall);
  belt(out, 'ashlar', T, 0.078, T.top - 0.228, 0.253, warm);
  gableRoof(
    out,
    'roof',
    X([T.u0, mid]),
    X([T.u1, mid]),
    T.v1 - T.v0,
    T.top - 0.037,
    T.ridge,
    slate,
    { overhang: 0.088, endSlot: 'rubble', endColor: wall },
  );
  for (const sign of [-1, 1]) {
    const u = sign < 0 ? T.u0 : T.u1;
    const f = { P: (x, y, d) => P(u + sign * d, y, mid - sign * x) };
    rose(out, f, level);
    const columns = level === 0 ? 2 : 7;
    for (let i = 0; i < columns; i++) {
      const v = T.v0 + 0.335 + ((T.v1 - T.v0 - 0.67) * i) / (columns - 1);
      box(
        out,
        'ashlar',
        u - 0.186,
        u + 0.186,
        T.top - 0.027,
        T.top + 0.673,
        v - 0.158,
        v + 0.158,
        pale,
      );
    }
    box(
      out,
      'ashlar',
      u - 0.189,
      u + 0.189,
      T.top + 0.628,
      T.top + 0.806,
      T.v0 + 0.173,
      T.v1 - 0.148,
      pale,
    );
    for (const v of [T.v0 + 0.585, T.v1 - 0.492]) {
      buttress(out, u + sign * 0.091, v, 8.624, 13.041, level, sign);
    }
    if (level > 0) {
      for (const v of [T.v0 + 1.065, T.v1 - 1.065]) {
        const shoulder = { P: (x, y, d) => P(u + sign * d, y, v - sign * x) };
        for (const x of [-0.247, 0.248]) lancet(out, shoulder, x, 10.529, 0.432, 8.701, level);
      }
      plane(out, 'ashlar', f, -4.223, 4.223, 10.674, 10.852, 0.058, pale);
    }
  }
  if (level > 0)
    for (const u of [-16.733, -10.51, 8.771, 16.275]) {
      const F = { P: (u0, y, d) => P(u + u0, y, T.v1 + d) };
      const east = { P: (u0, y, d) => P(u - u0, y, T.v0 - d) };
      lancet(out, F, 0, 10.403, 1.472, 7.616, level);
      lancet(out, east, 0, 10.592, 1.773, 8.016, level);
    }
  if (level > 0)
    for (const u of [-18.552, -13.239, 11.597, 18.795]) {
      box(out, 'rubble', u - 0.449, u + 0.451, 8.625, 13.529, T.v0 - 1.062, T.v0 + 0.071, warm);
      box(out, 'rubble', u - 0.317, u + 0.32, 13.481, 19.811, T.v0 - 0.772, T.v0 + 0.116, buff);
      box(out, 'ashlar', u - 0.307, u + 0.307, 19.758, 20.642, T.v0 - 0.673, T.v0 + 0.128, pale);
      spire(out, 'ashlar', X([u, T.v0 - 0.255]), 0.441, 4, 20.619, 1.037, warm, {
        rotation: Math.PI * 0.25,
      });
    }
}

function eastChoir(out, level) {
  const h = choir.top,
    roof = choir.roofHeight,
    ring = choir.outline;
  const xz = outwardRing(ring.map(X)),
    tip = P(-0.947, roof, -17.91);
  for (let i = 0; i < xz.length; i++) {
    const a = xz[i],
      b = xz[(i + 1) % xz.length],
      F = wallFace(a, b);
    plane(out, 'rubble', F, 0, F.length, wallTop - 0.047, h, 0, warm);
    tri(out, 'roof', F.P(0, h, 0), F.P(F.length, h, 0), tip, slate);
    if (level > 0) {
      const c = F.length * 0.5;
      if (F.length > 3.1)
        lancet(out, F, c, 10.426, Math.min(2.069, F.length * 0.447), 7.244, level);
      fbox(out, 'ashlar', F, 0.016, 0.321, 8.669, h + 0.576, -0.105, 0.616, pale, {
        bottom: false,
      });
      spire(
        out,
        'ashlar',
        F.P(0.122, 0, 0.112).filter((_, i) => i !== 1),
        0.301,
        4,
        h + 0.528,
        1.162,
        warm,
      );
    }
  }
}

function spireTower(out, level) {
  const { u, v, radius: r, base: y, spireBase: a, spireTop: b, tip: c } = turret,
    center = X([u, v]);
  const n = level === 0 ? 6 : 8;
  const stages = [
    [y, r * 1.075, r * 1.075],
    [y + 2.716, r * 0.984, r * 0.984],
    [a - 1.278, r * 0.87, r * 0.87],
    [a - 0.216, r * 0.92, r * 0.92],
    [a, r * 0.891, r * 0.891],
  ];
  lathe(out, 'rubble', center, stages, n, buff, { capTop: true, rotation: Math.PI / 8 });
  lathe(
    out,
    'ashlar',
    center,
    [
      [a - 0.082, r * 0.99, r * 0.99],
      [a + 0.238, r * 0.94, r * 0.94],
      [a + 1.377, r * 0.751, r * 0.751],
      [b - 0.244, 0.146, 0.146],
      [b, 0.057, 0.057],
    ],
    n,
    pale,
    { rotation: Math.PI / 8 },
  );
  if (level > 0) {
    for (let i = 0; i < n; i++) {
      const t = (Math.PI * 2 * i) / n,
        du = Math.cos(t) * r * 0.776,
        dv = Math.sin(t) * r * 0.776;
      const pre = P(u + du, 0, v + dv);
      lathe(
        out,
        'ashlar',
        [pre[0], pre[2]],
        [
          [a - 0.817, 0.172, 0.172],
          [a - 0.209, 0.166, 0.166],
          [a + 0.457, 0.103, 0.103],
          [a + 0.557, 0.037, 0.037],
        ],
        4,
        warm,
      );
    }
  }
  box(out, 'metal', u - 0.037, u + 0.037, b - 0.026, c, v - 0.038, v + 0.038, lead);
  box(out, 'metal', u - 0.277, u + 0.277, c - 0.197, c - 0.14, v - 0.037, v + 0.037, iron);
}
function build(out, level) {
  lowShell(out, level);
  naveAndWestwork(out, level);
  gothic(out, level);
  eastChoir(out, level);
  spireTower(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
