/** Pyramid of the Moon: three sloping stages, ruined crown, front platform, and the platforms round its plaza. */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';

const p = JSON.parse(
    fs.readFileSync(
      new URL(
        '../../../content/worldgen/source/places/9g/9g9/pyramid_of_the_moon/plan-controls.json',
        import.meta.url,
      ),
    ),
  ),
  P = p.parameters,
  FOOT = P.foundation,
  ref = 'palette:#ffffff',
  C = {
    rubble: rgb('776e62'),
    band: rgb('8f8576'),
    panel: rgb('746a5e'),
    tread: rgb('817869'),
    earth: rgb('a99c74'),
  },
  surfaces = {
    rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99, metallic: 0 },
    band: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.98, metallic: 0 },
    panel: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99, metallic: 0 },
    tread: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.98, metallic: 0 },
    earth: { slot: 'foundation', graph: 'gravel', roughness: 1, metallic: 0 },
  };

function T(o, s, q, n, col = C[s]) {
  q = q.map((v) => v.map(Math.fround));
  const cr = cross(
    q[1].map((v, k) => v - q[0][k]),
    q[2].map((v, k) => v - q[0][k]),
  );
  if (Math.hypot(...cr) < 1e-6) return;
  if (n && cr.reduce((a, v, k) => a + v * n[k], 0) < 0) [q[1], q[2]] = [q[2], q[1]];
  const N = normalFor(...q);
  o.addTriangle(
    s,
    ref,
    q,
    N,
    q.map((v) =>
      Math.abs(N[1]) > 0.9 ? [v[0], v[2]] : [Math.abs(N[0]) > 0.7 ? v[2] : v[0], v[1]],
    ),
    col,
  );
}
function Q(o, s, q, n, col = C[s]) {
  T(o, s, q.slice(0, 3), n, col);
  T(o, s, [q[0], q[2], q[3]], n, col);
}
function cap(o, s, r, y, col = C[s]) {
  const ix = earcut(r.flat());
  for (let i = 0; i < ix.length; i += 3)
    T(
      o,
      s,
      ix.slice(i, i + 3).map((k) => [r[k][0], y, r[k][1]]),
      [0, 1, 0],
      col,
    );
}
const mix = (a, b, t) => a + (b - a) * t,
  UP = [0, 1, 0];
/** Rectangle [west, north, east, south] as a ring, its corners rounded with `steps` chords each. */
function ring([x0, z0, x1, z1], radius = 0, steps = 0) {
  if (!steps || !radius)
    return [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ];
  const out = [];
  for (const [cx, cz, from] of [
    [x0 + radius, z0 + radius, Math.PI],
    [x1 - radius, z0 + radius, 1.5 * Math.PI],
    [x1 - radius, z1 - radius, 0],
    [x0 + radius, z1 - radius, 0.5 * Math.PI],
  ])
    for (let i = 0; i <= steps; i++) {
      const a = from + (i * Math.PI) / 2 / steps;
      out.push([cx + Math.cos(a) * radius, cz + Math.sin(a) * radius]);
    }
  return out;
}
/** Strip between two points of the lower and two of the upper edge, in cells, with a rough surface. */
function face(o, s, a, b, c, d, n, cell, rough) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]),
    H = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]),
    columns = cell ? Math.max(1, Math.round(L / cell)) : 1,
    rows = cell ? Math.max(1, Math.round(H / cell)) : 1,
    at = (u, t) => {
      const q = [0, 1, 2].map((k) => mix(mix(a[k], b[k], u), mix(d[k], c[k], u), t));
      if (!rough || u <= 0 || u >= 1 || t <= 0 || t >= 1) return q;
      const w =
        rough *
        (Math.sin(q[0] * 1.31 + q[1] * 2.17) +
          Math.sin(q[2] * 1.73 - q[1] * 1.09) +
          Math.sin((q[0] + q[2]) * 0.47 + q[1] * 0.61));
      return q.map((v, k) => v + n[k] * w);
    };
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++)
      Q(
        o,
        s,
        [
          at(i / columns, j / rows),
          at((i + 1) / columns, j / rows),
          at((i + 1) / columns, (j + 1) / rows),
          at(i / columns, (j + 1) / rows),
        ],
        n,
      );
}
const heightAt = (y, q) => (typeof y === 'function' ? y(q) : y);
/** Height over a rectangle from its corners: northwest, northeast, southeast, southwest. */
const over =
  ([x0, z0, x1, z1], [nw, ne, se, sw]) =>
  ([x, z]) => {
    const u = Math.min(1, Math.max(0, (x - x0) / (x1 - x0))),
      v = Math.min(1, Math.max(0, (z - z0) / (z1 - z0)));
    return mix(mix(nw, ne, u), mix(sw, se, u), v);
  };
/** Sloping or level band between two rings with the same number of points. */
function between(o, s, A, y0, B, y1, { cell = 0, rough = 0, skip } = {}) {
  for (let i = 0; i < A.length; i++) {
    const j = (i + 1) % A.length;
    if (skip?.(i)) continue;
    const e = [A[j][0] - A[i][0], A[j][1] - A[i][1]],
      f = [B[j][0] - B[i][0], B[j][1] - B[i][1]],
      g = Math.hypot(...e) > 1e-4 ? e : f,
      l = Math.hypot(...g) || 1,
      out = [g[1] / l, -g[0] / l],
      run = (A[i][0] - B[i][0]) * out[0] + (A[i][1] - B[i][1]) * out[1],
      rise = heightAt(y1, B[i]) - heightAt(y0, A[i]),
      m = Math.hypot(rise, run),
      n = m < 1e-6 ? UP : [(out[0] * rise) / m, run / m, (out[1] * rise) / m],
      at = (q, y) => [q[0], heightAt(y, q), q[1]];
    face(o, s, at(A[i], y0), at(A[j], y0), at(B[j], y1), at(B[i], y1), n, cell, rough);
  }
}
/** The same slope carried on to a lower level, for the part below the ground. */
const extend = (lower, upper, y0, y1, y) =>
  lower.map((v, k) => v + ((upper[k] - v) * (y - y0)) / (y1 - y0));

function pyramid(o, d) {
  const cell = [0, 0, 9, 4.5][d],
    rough = [0, 0, 0.09, 0.11][d],
    steps = d === 3 ? 2 : 1,
    R = d === 3 ? 2 : 1.6;
  P.tiers.forEach((t, i) => {
    // The ruined foot is rounder than the edges above it.
    const lower = i
        ? ring(t.lower, R, steps)
        : ring(extend(t.lower, t.upper, 0, 12, FOOT), 5, steps),
      upper = ring(t.upper, R, steps),
      top = over(t.upper, t.top),
      next = P.tiers[i + 1]?.lower ?? P.crown[0].rect,
      nextRadius = P.tiers[i + 1] ? R : P.crown[0].radius;
    between(o, 'rubble', lower, i ? over(P.tiers[i - 1].upper, t.base) : FOOT, upper, top, {
      cell,
      rough,
    });
    between(o, 'tread', upper, top, ring(next, nextRadius, steps), top);
  });
  for (const t of P.projections) {
    const y0 = t.base || FOOT,
      A = ring(t.base ? t.lower : extend(t.lower, t.upper, t.base, t.top, FOOT)),
      B = ring(t.upper);
    between(o, 'rubble', A, y0, B, t.top, { cell, rough, skip: (i) => i === 0 });
    cap(o, 'band', B, t.top);
  }
  const crown = d ? P.crown : [P.crown[0], P.crown[3], P.crown[4], P.crown[5]],
    rings = crown.map((r) => ring(r.rect, r.radius, [0, 1, 1, 2][d] || 0));
  const last = P.tiers.at(-1),
    summit = over(last.upper, last.top);
  for (let i = 1; i < crown.length; i++)
    between(o, 'rubble', rings[i - 1], i > 1 ? crown[i - 1].y : summit, rings[i], crown[i].y, {
      cell: cell && cell * 0.8,
      rough: rough * 1.7,
    });
  cap(o, 'rubble', rings.at(-1), crown.at(-1).y);
  if (d > 1)
    for (const x of [-9, 8.4])
      slab(o, 'rubble', [x, 37.9, -7], [x * 0.93, 42.3, -14.6], 1.1, 0.55, 0.5);
  earthSlope(o, d);
}
/** Grass-covered earth against the back of the first stage, down to the ground around it. */
function earthSlope(o, d) {
  const S = d ? P.earthSlope : P.earthSlope.filter((_, i) => i !== 3 && i !== 7 && i !== 11);
  for (let i = 1; i < S.length; i++) {
    const [a, b] = [S[i - 1], S[i]],
      up = [a.slice(0, 3), b.slice(0, 3)],
      low = [a.slice(3), b.slice(3)],
      out = [
        low[0][0] + low[1][0] - up[0][0] - up[1][0],
        low[0][2] + low[1][2] - up[0][2] - up[1][2],
      ],
      l = Math.hypot(...out),
      n = [(out[0] / l) * 0.45, 0.89, (out[1] / l) * 0.45];
    face(o, 'earth', low[0], low[1], up[1], up[0], n, [0, 0, 14, 7][d], [0, 0, 0.16, 0.2][d]);
  }
}
/** Sloping slab between two points on its lower center line. */
function slab(o, s, a, b, width, height, depth) {
  const v = [b[0] - a[0], b[2] - a[2]],
    L = Math.hypot(...v),
    u = [v[0] / L, v[1] / L],
    n = [-u[1], u[0]],
    at = (q, side, y) => [q[0] + n[0] * side, q[1] + y, q[2] + n[1] * side],
    w = width / 2;
  Q(o, s, [at(a, -w, height), at(b, -w, height), at(b, w, height), at(a, w, height)], UP);
  for (const k of [-1, 1])
    Q(
      o,
      s,
      [at(a, k * w, -depth), at(b, k * w, -depth), at(b, k * w, height), at(a, k * w, height)],
      [n[0] * k, 0, n[1] * k],
    );
  Q(
    o,
    s,
    [at(a, -w, -depth), at(a, w, -depth), at(a, w, height), at(a, -w, height)],
    [-u[0], 0, -u[1]],
  );
  Q(
    o,
    s,
    [at(b, -w, -depth), at(b, w, -depth), at(b, w, height), at(b, -w, height)],
    [u[0], 0, u[1]],
  );
}
/** One body of a platform: a short slope, an upright recessed panel with its cornice, and the ledge. */
function body(o, d, A, B, y0, y1, rise, first, skip) {
  const foot = first ? y0 : y0 + rise;
  if (!d) {
    between(o, 'panel', A, y0, A, y1, { skip });
    if (B) between(o, 'band', A, y1, B, y1, { skip });
    return;
  }
  const lip = d > 1 ? 0.14 : 0,
    bandHeight = Math.min(0.34, (y1 - y0) * 0.16),
    panel = lip ? insetRing(A, lip) : A;
  between(o, 'panel', panel, foot, panel, y1 - (lip ? bandHeight : 0), { skip });
  if (lip) {
    for (let i = 0; i < A.length; i++) {
      if (skip?.(i)) continue;
      const j = (i + 1) % A.length;
      Q(
        o,
        'panel',
        [
          at3(panel[i], y1 - bandHeight),
          at3(panel[j], y1 - bandHeight),
          at3(A[j], y1 - bandHeight),
          at3(A[i], y1 - bandHeight),
        ],
        [0, -1, 0],
      );
    }
    between(o, 'band', A, y1 - bandHeight, A, y1, { skip });
  }
  if (!B) return;
  // level ledge, then the short slope up to the foot of the next panel
  const middle = A.map((q, i) => q.map((v, k) => mix(v, B[i][k], 0.4))),
    next = lip ? insetRing(B, lip) : B;
  between(o, 'band', A, y1, middle, y1, { skip });
  between(o, 'band', middle, y1, next, y1 + rise, { skip });
}
const at3 = (q, y) => [q[0], y, q[1]];
/** Moves the four sides of a rectangular ring inward. */
function insetRing(r, by) {
  const [a, , c] = r;
  return ring([a[0] + by, a[1] + by, c[0] - by, c[1] - by]);
}
function stepped(o, d, rings, y0, y1, foot, skip) {
  const n = rings.length,
    h = (y1 - y0) / n,
    rise = Math.min(0.95, h * 0.3);
  rings.forEach((r, i) => {
    body(o, d, r, rings[i + 1], i ? y0 + i * h : foot, y0 + (i + 1) * h, rise, i === 0, skip);
  });
  cap(o, 'band', rings.at(-1), y1);
}
/** Straight flight with a plain sloping slab on each side; the sides go down to `base`. */
function flight(o, d, { foot, top, y, clear, side, count, bands = 0, base }) {
  const v = [top[0] - foot[0], top[1] - foot[1]],
    L = Math.hypot(...v),
    u = [v[0] / L, v[1] / L],
    n = [-u[1], u[0]],
    at = (t, w, h) => [foot[0] + v[0] * t + n[0] * w, h, foot[1] + v[1] * t + n[1] * w],
    level = (t) => mix(y[0], y[1], t),
    N = [1, Math.max(3, Math.round(count / 6)), Math.ceil(count / 2), count][d],
    half = clear / 2,
    lift = d ? 0.42 : 0.1;
  if (!d)
    Q(
      o,
      'tread',
      [at(0, -half, y[0]), at(0, half, y[0]), at(1, half, y[1]), at(1, -half, y[1])],
      UP,
    );
  else
    for (let j = 0; j < N; j++) {
      const t = j / N,
        q = (j + 1) / N;
      Q(
        o,
        'tread',
        [
          at(t, -half, level(t)),
          at(t, half, level(t)),
          at(t, half, level(q)),
          at(t, -half, level(q)),
        ],
        [-u[0], 0, -u[1]],
      );
      Q(
        o,
        'tread',
        [
          at(t, -half, level(q)),
          at(t, half, level(q)),
          at(q, half, level(q)),
          at(q, -half, level(q)),
        ],
        UP,
      );
    }
  const step = d ? (y[1] - y[0]) / N : 0;
  for (const k of [-1, 1]) {
    const inner = k * half,
      outer = k * (half + side),
      a = y[0] + step + lift,
      b = y[1] + lift,
      out = [n[0] * k, 0, n[1] * k];
    Q(o, 'band', [at(0, inner, a), at(0, outer, a), at(1, outer, b), at(1, inner, b)], UP);
    Q(o, 'rubble', [at(0, outer, base), at(1, outer, base), at(1, outer, b), at(0, outer, a)], out);
    Q(
      o,
      'band',
      [at(0, inner, base), at(0, outer, base), at(0, outer, a), at(0, inner, a)],
      [-u[0], 0, -u[1]],
    );
    if (!d) continue;
    Q(
      o,
      'band',
      [at(0, inner, y[0] - 0.1), at(1, inner, y[1] - 0.1), at(1, inner, b), at(0, inner, a)],
      [-out[0], 0, -out[2]],
    );
    Q(
      o,
      'band',
      [at(1, inner, y[1] - 0.1), at(1, outer, y[1] - 0.1), at(1, outer, b), at(1, inner, b)],
      [u[0], 0, u[1]],
    );
    if (d > 1)
      for (let i = 1; i <= bands; i++) {
        const t = (i - 0.35) / bands,
          m = at(t, k * (half + side / 2), mix(a, b, t)),
          e = at(t + 0.45 / L, k * (half + side / 2), mix(a, b, t + 0.45 / L));
        slab(o, 'panel', m, e, side + 0.24, 0.13, 0.2);
      }
  }
}
function frontPlatform(o, d) {
  const { top, back, rings } = P.platform,
    open = (i) => i === 0;
  stepped(
    o,
    d,
    rings.map(([x0, x1, z]) => ring([x0, back, x1, z])),
    0,
    top,
    FOOT,
    open,
  );
  for (const s of P.stairs)
    flight(o, d, { ...s, base: s.y[0] - (s.name === 'front' ? -FOOT : 0.4) });
}
function plaza(o, d) {
  for (const b of p.plaza.platforms) {
    const foot = b.ground + FOOT,
      [w, n, e, s] = b.step,
      [x0, z0, x1, z1] = b.rect,
      count = d ? b.bodies : Math.min(2, b.bodies),
      stride = d || b.bodies < 2 ? 1 : (b.bodies - 1) / (count - 1),
      rings = Array.from({ length: count }, (_, i) =>
        ring([x0 + w * i * stride, z0 + n * i * stride, x1 - e * i * stride, z1 - s * i * stride]),
      );
    stepped(o, d, rings, b.ground, b.top, foot);
    for (const f of [b.stair, ...(b.stairs ?? [])])
      if (f)
        flight(o, d, {
          foot: f.foot,
          top: f.top,
          y: [b.ground, b.top],
          clear: f.width * 0.74,
          side: f.width * 0.13,
          count: Math.round((b.top - b.ground) / 0.31),
          base: foot,
        });
    if (b.slopeFrom) roughBack(o, d, b, rings);
    if (b.mound) {
      const top = b.rect.map(
          (v, i) => v + [w, n, -e, -s][i] * (b.bodies - 1) + [1.2, 1.2, -1.2, -1.2][i],
        ),
        lift = (r, k) => [r[0] + k, r[1] + k, r[2] - k, r[3] - k];
      between(o, 'rubble', ring(top), b.top, ring(lift(top, 3)), b.top + b.mound, {
        cell: [0, 0, 6, 3][d],
        rough: [0, 0, 0.06, 0.09][d],
      });
      cap(o, 'rubble', ring(lift(top, 3)), b.top + b.mound);
    }
    if (b.rooms && d) rooms(o, b);
    if (b.enclosure && d) enclosure(o, b);
  }
}
/** The plaza side of this platform is stepped, its back half one plain rubble slope. */
function roughBack(o, d, b, rings) {
  const first = b.ground + (b.top - b.ground) / b.bodies,
    low = [rings[0][0][0] + 0.05, b.slopeFrom, rings[0][2][0] - 0.05, rings[0][2][1] - 0.05],
    r = rings.at(-1),
    high = [r[0][0] - 1, b.slopeFrom, r[2][0] + 1, r[2][1] + 1],
    A = ring(low),
    B = ring(high);
  between(o, 'rubble', A, first, B, b.top + 0.06, {
    cell: [0, 0, 6, 3.5][d],
    rough: [0, 0, 0.05, 0.07][d],
    skip: (i) => i === 0,
  });
  T(o, 'rubble', [at3(A[0], first), at3(B[0], first), at3(B[0], b.top + 0.06)], [0, 0, -1]);
  T(o, 'rubble', [at3(A[1], first), at3(B[1], first), at3(B[1], b.top + 0.06)], [0, 0, -1]);
  cap(o, 'band', B, b.top + 0.06);
}
function box(o, s, [x0, z0, x1, z1], y0, y1, top = s) {
  const r = ring([x0, z0, x1, z1]);
  between(o, s, r, y0, r, y1);
  cap(o, top, r, y1);
}
/** Low rooms with broken cross walls before the south side of the northwest platform. */
function rooms(o, b) {
  const [x0, z0, x1, z1] = b.rooms,
    y = b.ground,
    count = 7,
    pitch = (x1 - x0 - 0.8) / (count - 1);
  box(o, 'band', [x0 - 0.6, z0 - 0.2, x1 + 0.6, z1], y + FOOT, y + 0.3);
  for (let i = 0; i < count; i++) {
    const x = x0 + i * pitch;
    // the top of each cross wall falls toward the plaza, as the roofless walls do
    const high = y + 3,
      low = y + 1.5 + 0.5 * Math.sin(i * 2.3),
      z = z1 - 0.7;
    for (const [side, n] of [
      [x, -1],
      [x + 0.8, 1],
    ])
      Q(
        o,
        'panel',
        [
          [side, y, z0 - 0.3],
          [side, y, z],
          [side, low, z],
          [side, high, z0 - 0.3],
        ],
        [n, 0, 0],
      );
    Q(
      o,
      'band',
      [
        [x, high, z0 - 0.3],
        [x + 0.8, high, z0 - 0.3],
        [x + 0.8, low, z],
        [x, low, z],
      ],
      UP,
    );
    Q(
      o,
      'band',
      [
        [x, y, z],
        [x + 0.8, y, z],
        [x + 0.8, low, z],
        [x, low, z],
      ],
      [0, 0, 1],
    );
  }
}
/** Structure A: low walls round a sunk floor with a few altars. */
function enclosure(o, b) {
  const [x0, z0, x1, z1] = b.rect,
    y = b.top;
  for (const r of [
    [x0 + 0.5, z0 + 0.5, x1 - 0.5, z0 + 1.7],
    [x0 + 0.5, z1 - 1.7, x1 - 0.5, z1 - 0.5],
    [x0 + 0.5, z0 + 1.7, x0 + 1.7, z1 - 1.7],
    [x1 - 1.7, z0 + 1.7, x1 - 0.5, z1 - 1.7],
  ])
    box(o, 'rubble', r, y, y + 0.55);
  for (const [x, z] of [
    [-3.6, 94.6],
    [1.5, 94.6],
    [6.6, 94.6],
    [-3.6, 101.8],
    [6.6, 101.8],
    [1.5, 98.4],
  ])
    box(o, 'rubble', [x - 1, z - 0.9, x + 1, z + 0.9], y, y + 0.7);
}
function build(o, _f, d = 3) {
  pyramid(o, d);
  frontPlatform(o, d);
  plaza(o, d);
}
export const pyramidOfTheMoonSkyline = (o, f) => build(o, f, 0),
  pyramidOfTheMoonDistrict = (o, f) => build(o, f, 1),
  pyramidOfTheMoonStreet = (o, f) => build(o, f, 2),
  pyramidOfTheMoonCloseup = (o, f) => build(o, f, 3);
export const pyramidOfTheMoonModel = {
  id: 'pyramid_of_the_moon',
  key: 'pyramid_of_the_moon',
  cell: '9g/9g9',
  recipe: 'structure-pyramid-of-the-moon.mjs',
  title: 'Pyramid of the Moon',
  category: 'archaeological',
  progressLedger: 'qualla-002.PROGRESS.md',
  build,
  surfaces,
  brief: p.authoringDirection,
  camera: [190, 150, 330],
  lookAt: [0, 6, 70],
  portableGroundY: -0.06,
  mediumFiContext: { scale: 1.15, groundY: -0.06 },
  qaCameras: [
    {
      name: 'whole-native-pyramid-front-platform-and-open-worn-summit',
      position: [150, 95, 230],
      lookAt: [0, 14, 30],
      reviewLod: 'skyline',
    },
    {
      name: 'four-talud-tablero-platform-bodies-and-real-central-stair',
      position: [48, 26, 128],
      lookAt: [2, 9, 60],
    },
    {
      name: 'upper-stair-flights-landings-and-receding-main-terraces',
      position: [58, 52, 74],
      lookAt: [4, 26, 4],
    },
    {
      name: 'rear-native-notch-battered-tiers-and-open-crown',
      position: [-132, 80, -150],
      lookAt: [-3, 16, -31],
    },
    {
      name: 'plaza-platforms-and-altars-from-the-south',
      position: [60, 46, 345],
      lookAt: [0, 4, 140],
    },
    {
      name: 'west-platforms-with-stairs-toward-the-plaza',
      position: [-4, 9, 205],
      lookAt: [-80, 3, 150],
    },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'proposal',
  groundContactBasis: `${p.geometryBasis} Model zero is the paving before the front stairs. The plaza falls about 3 m to the south, and every platform stands on its own ground level.`,
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-pyramid-of-the-moon.mjs',
    level: 'skyline',
    export: 'pyramidOfTheMoonSkyline',
    errorMeters: 0.8,
    surfaces,
    authoredLevels: {
      district: { export: 'pyramidOfTheMoonDistrict', errorMeters: 0.4, surfaces },
      street: { export: 'pyramidOfTheMoonStreet', errorMeters: 0.2, surfaces },
      closeup: { export: 'pyramidOfTheMoonCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: [
    p.geometryBasis,
    'Heights are read from a 5 m grid, so edges and berms between the stages can be off by 1 to 2 m. Stair counts, the bands on the side slabs of the front stairs, the shape of the ruined crown and the broken walls of the low rooms are estimates from photographs.',
    'The backs of the platforms round the plaza are stepped like their fronts; at the real place earth and grass cover part of them. The Palace of Quetzalpapalotl and the ruins along the Avenue of the Dead south of the plaza are not modeled.',
    'No temple on the summit, no colored stucco, interiors, tunnels or earlier building phases. No photograph is used as a texture.',
    'Terrain Tiles field of 256 m with 2 m steps, frozen before the first version of the model, stays in the bundle as a record; it holds the pyramid itself as a hill. The placement removes the mapped pyramid (way 148480246), the mapped parts of its front platform and the mapped buildings round the plaza that the model shows.',
  ],
};
