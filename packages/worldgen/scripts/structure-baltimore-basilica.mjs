/**
 * Baltimore Basilica: church and dome with Ionic portico, two bell towers and the connected rear wing.
 * Heights, tower and dome profiles follow the 2014 laser survey (USGS 3DEP, public domain); the west
 * front is measured in a photograph of 2014 whose camera was found from those heights.
 */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';
import { layered } from './layered-faces.mjs';
import { outward } from './outward-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['roof', 'stone', 'trim'];

const dir = new URL(
    '../../../content/worldgen/source/places/dq/dqc/baltimore_basilica/',
    import.meta.url,
  ),
  p = JSON.parse(fs.readFileSync(new URL('plan-controls.json', dir))),
  g = JSON.parse(fs.readFileSync(new URL('terrain-grid.json', dir))),
  ref = 'palette:#ffffff',
  C = {
    stone: rgb('9c9a92'),
    trim: rgb('dcd8c9'),
    roof: rgb('737c77'),
    copper: rgb('5b4c43'),
    gold: rgb('b6a05d'),
    glass: rgb('4b6363'),
  },
  LEAD = rgb('a3a6a7'),
  DOOR = rgb('3a2a22'),
  IRON = rgb('3a3b39'),
  surfaces = {
    stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97, metallic: 0 },
    trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.95, metallic: 0 },
    roof: { slot: 'roof', graph: 'slate', roughness: 0.93, metallic: 0 },
    copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.67, metallic: 0.55 },
    gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.75 },
    glass: { slot: 'window', localRef: 'palette:#feffff', roughness: 0.39, metallic: 0.05 },
  };
// Heights are metres over the walk before the west front. Every wall and step goes down to FOOT,
// 0.7 m below the lowest ground at the rear wing, where the hillside lies 2.9 m below that walk.
const FOOT = -3.6,
  FLOOR = 1.45,
  // Gray granite up to the band, pale stone above it, a parapet around the sunken flat roof.
  BAND = 11.9,
  TOP = 15.1,
  // Middle of the portico and of the nave in the mapped frame; the anchor lies on the mapped dome.
  AXIS = 1.65;
export function baltimoreBasilicaGround(x, z) {
  const u = Math.max(0, Math.min(127.9999, (x - g.origin[0]) / g.stepMeters)),
    v = Math.max(0, Math.min(127.9999, (z - g.origin[1]) / g.stepMeters)),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j;
  return (
    (g.heightsMeters[j][i] * (1 - a) + g.heightsMeters[j][i + 1] * a) * (1 - b) +
    (g.heightsMeters[j + 1][i] * (1 - a) + g.heightsMeters[j + 1][i + 1] * a) * b -
    g.modelDatumElevationMeters
  );
}
function T(o, s, q, n, col = C[s]) {
  q = q.map((v) => v.map(Math.fround));
  const cr = cross(
    q[1].map((v, k) => v - q[0][k]),
    q[2].map((v, k) => v - q[0][k]),
  );
  if (Math.hypot(...cr) < 1e-8) return;
  if (n && cr.reduce((a, v, k) => a + v * n[k], 0) < 0) [q[1], q[2]] = [q[2], q[1]];
  const N = normalFor(...q);
  o.addTriangle(
    s,
    ref,
    q,
    N,
    q.map((v) =>
      Math.abs(N[1]) > 0.65 ? [v[0], v[2]] : [Math.abs(N[0]) > 0.65 ? v[2] : v[0], v[1]],
    ),
    col,
  );
}
function Q(o, s, q, n, col = C[s]) {
  T(o, s, q.slice(0, 3), n, col);
  T(o, s, [q[0], q[2], q[3]], n, col);
}
function axial(o, s, a, b, r, n = 6, r1 = r, col = C[s]) {
  const v = b.map((v, k) => v - a[k]),
    l = Math.hypot(...v),
    axis = v.map((v) => v / l),
    u0 = cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]),
    u = u0.map((v) => v / Math.hypot(...u0)),
    vv = cross(axis, u),
    R = (c, r) =>
      Array.from({ length: n }, (_, i) => {
        const t = (i * 2 * Math.PI) / n;
        return c.map((v, k) => v + r * (Math.cos(t) * u[k] + Math.sin(t) * vv[k]));
      }),
    B = R(a, r),
    D = R(b, r1);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    Q(
      o,
      s,
      [B[i], B[j], D[j], D[i]],
      B[i].map((v, k) => v - a[k]),
      col,
    );
    T(
      o,
      s,
      [a, B[j], B[i]],
      axis.map((v) => -v),
      col,
    );
    T(o, s, [b, D[i], D[j]], axis, col);
  }
}
function box(o, s, x, y, z, w, h, l, col = C[s]) {
  const A = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => [x + (i * w) / 2, y, z + (j * l) / 2]),
    B = A.map((v) => [v[0], y + h, v[2]]);
  Q(o, s, [...A].reverse(), [0, -1, 0], col);
  Q(o, s, B, [0, 1, 0], col);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    Q(o, s, [A[i], A[j], B[j], B[i]], [A[j][2] - A[i][2], 0, A[i][0] - A[j][0]], col);
  }
}
const area = (P) =>
    P.reduce((s, a, i) => {
      const b = P[(i + 1) % P.length];
      return s + a[0] * b[1] - b[0] * a[1];
    }, 0) / 2,
  ccw = (P) => (area(P) > 0 ? P : [...P].reverse());
function triangles(P) {
  const ix = P.map((_, i) => i),
    out = [],
    side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
    inside = (q, a, b, c) =>
      side(a, b, q) >= -1e-8 && side(b, c, q) >= -1e-8 && side(c, a, q) >= -1e-8;
  let attempts = 0;
  while (ix.length > 3 && attempts++ < P.length * P.length) {
    let cut = false;
    for (let k = 0; k < ix.length; k++) {
      const a = ix[(k + ix.length - 1) % ix.length],
        b = ix[k],
        c = ix[(k + 1) % ix.length];
      if (side(P[a], P[b], P[c]) < 1e-8) continue;
      if (ix.some((i) => i !== a && i !== b && i !== c && inside(P[i], P[a], P[b], P[c]))) continue;
      out.push([P[a], P[b], P[c]]);
      ix.splice(k, 1);
      cut = true;
      break;
    }
    if (!cut) {
      const k = ix.findIndex(
        (b, k) =>
          Math.abs(side(P[ix[(k + ix.length - 1) % ix.length]], P[b], P[ix[(k + 1) % ix.length]])) <
          1e-6,
      );
      if (k < 0) throw Error('Native polygon cannot triangulate');
      ix.splice(k, 1);
    }
  }
  if (ix.length === 3) out.push(ix.map((i) => P[i]));
  return out;
}
function face(o, s, P, Y, n, col = C[s]) {
  for (const q of triangles(ccw(P)))
    T(
      o,
      s,
      q.map((v) => [v[0], typeof Y === 'function' ? Y(v) : Y, v[1]]),
      n,
      col,
    );
}
/** The outline moved inwards by `t`, corners mitred. The outline runs with its area positive. */
function inset(P, t) {
  const normal = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
  };
  return P.map((b, i) => {
    const u = normal(P[(i + P.length - 1) % P.length], b),
      v = normal(b, P[(i + 1) % P.length]),
      s = Math.max(0.3, 1 + u[0] * v[0] + u[1] * v[1]);
    return [b[0] + (t * (u[0] + v[0])) / s, b[1] + (t * (u[1] + v[1])) / s];
  });
}
const clean = (P) =>
  P.filter((a, i) => {
    const b = P[(i + 1) % P.length];
    return Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.02;
  });
function clip(P, key, value, sign) {
  const R = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length],
      da = (a[key] - value) * sign,
      db = (b[key] - value) * sign;
    if (da >= -1e-8) R.push(a);
    if (da * db < 0) {
      const f = da / (da - db);
      R.push(a.map((v, k) => v + (b[k] - v) * f));
    }
  }
  return R;
}
function simplify(P, eps) {
  P = [...P];
  let changed = true;
  while (changed && P.length > 6) {
    changed = false;
    for (let i = 0; i < P.length; i++) {
      const a = P[(i + P.length - 1) % P.length],
        b = P[i],
        c = P[(i + 1) % P.length],
        L = Math.hypot(c[0] - a[0], c[1] - a[1]),
        d = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / L;
      if (d < eps) {
        P.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  return P;
}
function lathe(o, s, x, z, profile, n, { flute = 0, turn = 0, base = 0, col = C[s] } = {}) {
  const Y = (y) => base + y;
  for (let k = 0; k < n; k++) {
    const a = turn + (k * Math.PI * 2) / n,
      b = turn + ((k + 1) * Math.PI * 2) / n,
      P = (q, t) => [
        x + Math.cos(t) * (q[1] - flute * (0.5 + 0.5 * Math.cos(t * 20))),
        Y(q[0]),
        z + Math.sin(t) * (q[1] - flute * (0.5 + 0.5 * Math.cos(t * 20))),
      ];
    for (let j = 1; j < profile.length; j++)
      Q(
        o,
        s,
        [P(profile[j - 1], a), P(profile[j - 1], b), P(profile[j], b), P(profile[j], a)],
        [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
        col,
      );
    const lo = profile[0],
      hi = profile.at(-1);
    T(o, s, [[x, Y(lo[0]), z], P(lo, b), P(lo, a)], [0, -1, 0], col);
    T(o, s, [[x, Y(hi[0]), z], P(hi, a), P(hi, b)], [0, 1, 0], col);
  }
}
/** Points and flat panels on one wall: x along it, y up, `out` metres in front of it. */
function onWall(o, { a, u, n }) {
  const N = [n[0], 0, n[1]],
    V = (x, y, out = 0) => [a[0] + u[0] * x + n[0] * out, y, a[1] + u[1] * x + n[1] * out],
    rect = (s, x0, x1, y0, y1, out = 0, col = C[s]) =>
      Q(o, s, [V(x0, y0, out), V(x1, y0, out), V(x1, y1, out), V(x0, y1, out)], N, col);
  return { N, V, rect };
}
/** One bay of the granite wall with a tall window in an arched recess and a pale panel over it. */
function archedBay(o, F, x0, x1, d, { half = 1.5, spring = 5.7, band = BAND, door = false } = {}) {
  const { N, V, rect } = onWall(o, F),
    L = x1 - x0,
    c = (x0 + x1) / 2,
    steps = [2, 3, 6, 12][d],
    glass = half * 0.63,
    sill = FLOOR + (door ? 0 : 1.15),
    col = door ? DOOR : C.glass,
    ring = (r) =>
      Array.from({ length: steps + 1 }, (_, k) => {
        const t = Math.PI * (1 - k / steps);
        return [c + Math.cos(t) * r, spring + Math.sin(t) * r];
      }),
    arched = (s, r, y, out, tint = C[s]) => {
      rect(s, c - r, c + r, y, spring, out, tint);
      const A = ring(r);
      for (let k = 0; k < steps; k++)
        T(o, s, [V(c, spring, out), V(...A[k], out), V(...A[k + 1], out)], N, tint);
    };
  if (d === 1) rect('stone', x0, x1, FLOOR, band);
  if (d === 0) {
    rect(door ? 'copper' : 'glass', c - glass, c + glass, sill, spring + glass * 0.7, 0.06, col);
    return;
  }
  let face = 0;
  if (d > 1) {
    const A = ring(half);
    face = -0.4;
    rect('stone', x0, c - half, FLOOR, band);
    rect('stone', c + half, x1, FLOOR, band);
    for (let k = 0; k < steps; k++) {
      const [p, q] = [A[k], A[k + 1]];
      Q(o, 'stone', [V(...p), V(...q), V(q[0], band), V(p[0], band)], N);
      const inward = [c - (p[0] + q[0]) / 2, spring - (p[1] + q[1]) / 2];
      Q(
        o,
        'stone',
        [V(...p), V(...q), V(...q, face), V(...p, face)],
        [F.u[0] * inward[0], inward[1], F.u[1] * inward[0]],
      );
    }
    for (const sign of [-1, 1]) {
      const x = c + sign * half;
      Q(
        o,
        'stone',
        [V(x, FLOOR), V(x, spring), V(x, spring, face), V(x, FLOOR, face)],
        [-sign * F.u[0], 0, -sign * F.u[1]],
      );
    }
    Q(
      o,
      'stone',
      [V(c - half, FLOOR), V(c + half, FLOOR), V(c + half, FLOOR, face), V(c - half, FLOOR, face)],
      [0, 1, 0],
    );
    arched('stone', half, FLOOR, face);
  }
  arched('trim', glass + 0.14, FLOOR, face + 0.06);
  arched(door ? 'copper' : 'glass', glass, sill, face + 0.12, col);
  if (d > 1 && !door) {
    for (const x of [-glass / 3, glass / 3])
      rect('trim', c + x - 0.045, c + x + 0.045, sill, spring + glass * 0.9, face + 0.16);
    for (let k = 1; k < 4; k++) {
      const y = sill + ((spring - sill) * k) / 3;
      rect('trim', c - glass, c + glass, y - 0.045, y + 0.045, face + 0.18);
    }
    if (d > 2)
      for (let k = 0; k < 12; k++) {
        const y = sill + ((spring - sill) * (k + 0.5)) / 12;
        rect('trim', c - glass, c + glass, y - 0.015, y + 0.015, face + 0.15);
      }
  }
  if (band === BAND) {
    const w = (L > 9 ? L * 0.62 : Math.min(2.6, L * 0.6)) / 2;
    rect('trim', c - w, c + w, 8.75, 10.65, 0.05);
    if (d > 1) rect('trim', c - w + 0.2, c + w - 0.2, 8.95, 10.45, 0.09);
  }
}
/**
 * One closed part of the building over its outline: granite wall, pale band, cornice and a flat roof
 * behind a parapet. `hidden` edges lie against a taller part and get no wall.
 */
function mass(o, P, d, { top, band, sunk = 0.8, bays = null, hidden = () => false }) {
  // From far away the narrow bands of the low parts would only flicker.
  if (d === 0 && top < TOP) band = top;
  P = simplify(clean(ccw(P)), [0.5, 0.15, 0.03, 0][d]);
  const flat = d === 0,
    inner = flat ? P : inset(P, 0.45),
    eave = inset(P, -0.35);
  face(o, 'roof', inner, flat ? top : top - sunk, [0, 1, 0]);
  for (let k = 0; k < P.length; k++) {
    const j = (k + 1) % P.length,
      a = P[k],
      b = P[j],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      F = { a, u, n: [u[1], -u[0]] },
      { N, rect } = onWall(o, F);
    if (!flat) {
      const at = (q, y) => [q[0], y, q[1]];
      Q(o, 'trim', [at(a, top), at(b, top), at(inner[j], top), at(inner[k], top)], [0, 1, 0]);
      Q(
        o,
        'trim',
        [at(inner[k], top - sunk), at(inner[j], top - sunk), at(inner[j], top), at(inner[k], top)],
        N.map((v) => -v),
      );
    }
    if (hidden(a, b)) continue;
    rect('stone', 0, L, FOOT, flat ? band : FLOOR);
    rect('trim', 0, L, band, top);
    const kind = bays?.(a, b, L);
    if (kind) {
      const count = Math.max(1, Math.floor(L / 6));
      for (let i = 0; i < count; i++)
        archedBay(o, F, (L * i) / count, (L * (i + 1)) / count, d, { band, ...kind });
    } else if (!flat) rect('stone', 0, L, FLOOR, band);
    if (!flat) {
      const low = top - 1.05,
        high = top - 0.55,
        at = (q, y) => [q[0], y, q[1]],
        [A, B] = [eave[k], eave[j]];
      Q(o, 'trim', [at(A, low), at(B, low), at(B, high), at(A, high)], N);
      Q(o, 'trim', [at(a, low), at(b, low), at(B, low), at(A, low)], [0, -1, 0]);
      Q(o, 'trim', [at(a, high), at(b, high), at(B, high), at(A, high)], [0, 1, 0]);
    }
  }
}
/** A roof with a short ridge along x or z that slopes to all four sides of a rectangle. */
function hipped(o, x0, x1, z0, z1, y, ridge) {
  const [a, b] = ridge,
    q = [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ];
  if (a[0] === b[0]) {
    T(o, 'roof', [q[0], q[1], a], [0, 1, -1]);
    T(o, 'roof', [q[2], q[3], b], [0, 1, 1]);
    Q(o, 'roof', [q[3], q[0], a, b], [-1, 1, 0]);
    Q(o, 'roof', [q[1], q[2], b, a], [1, 1, 0]);
    return;
  }
  T(o, 'roof', [q[3], q[0], a], [-1, 1, 0]);
  T(o, 'roof', [q[1], q[2], b], [1, 1, 0]);
  Q(o, 'roof', [q[0], q[1], b, a], [0, 1, -1]);
  Q(o, 'roof', [q[2], q[3], a, b], [0, 1, 1]);
}
/** A straight gabled roof along z with pale gable ends and upright sides down to `foot`. */
function saddle(o, half, z0, z1, foot, eave, ridge) {
  const at = (x, y, z) => [AXIS + x, y, z];
  for (const sign of [-1, 1]) {
    const x = sign * half;
    Q(o, 'roof', [at(x, eave, z0), at(x, eave, z1), at(0, ridge, z1), at(0, ridge, z0)], [0, 1, 0]);
    if (eave > foot)
      Q(
        o,
        'trim',
        [at(x, foot, z0), at(x, foot, z1), at(x, eave, z1), at(x, eave, z0)],
        [sign, 0, 0],
      );
  }
  for (const [z, sign] of [
    [z0, -1],
    [z1, 1],
  ]) {
    T(o, 'trim', [at(-half, eave, z), at(half, eave, z), at(0, ridge, z)], [0, 0, sign]);
    if (eave > foot)
      Q(
        o,
        'trim',
        [at(-half, foot, z), at(half, foot, z), at(half, eave, z), at(-half, eave, z)],
        [0, 0, sign],
      );
  }
}
/** Rows of sash windows: middle x, sill, head and width of each. */
function sashes(o, F, list, d) {
  const { rect } = onWall(o, F);
  for (const [x, y0, y1, w] of list) {
    if (d > 1) {
      rect('trim', x - w / 2 - 0.1, x + w / 2 + 0.1, y0 - 0.14, y1 + 0.1, 0.06);
      rect('trim', x - w / 2, x + w / 2, (y0 + y1) / 2 - 0.04, (y0 + y1) / 2 + 0.04, 0.15);
      for (const k of d > 2 ? [-1, 1] : [])
        rect('trim', x + (k * w) / 6 - 0.02, x + (k * w) / 6 + 0.02, y0, y1, 0.14);
    }
    rect('glass', x - w / 2, x + w / 2, y0, y1, 0.11);
  }
}
/** Windows, door, oriel and chimneys of the house at the east end, on Charles Street. */
function rectory(o, d) {
  if (d > 0)
    // The laser survey finds four chimneys around the middle of the roof.
    for (const x of [-0.7, 3.5])
      for (const z of [-38.7, -33.3]) box(o, 'stone', x, 13, z, 1, 3.15, 1.7);
  if (d === 0) return;
  const cellar = [-2.6, -1.2],
    first = [0.2, 2.75],
    second = [4.8, 6.9],
    third = [8.3, 9.9],
    street = { a: [-7.29, -43.41], u: [0.99983, 0.0187], n: [0.0187, -0.99983] },
    middle = 8.85;
  sashes(
    o,
    street,
    [
      ...[-5.2, 5.2].flatMap((x) =>
        [cellar, first, second, third].map((y) => [middle + x, ...y, 1.1]),
      ),
      [middle, ...third, 1.9],
    ],
    d,
  );
  const { rect } = onWall(o, street);
  rect('trim', middle - 1.15, middle + 1.15, -2.4, 2.9, 0.07);
  rect('copper', middle - 0.85, middle + 0.85, -2.2, 2.6, 0.13, DOOR);
  const [x, , z] = onWall(o, street).V(middle, 0, 0.55);
  box(o, 'trim', x, 3.3, z, 3.2, 4.3, 1.1);
  box(o, 'copper', x, 7.6, z, 3.7, 0.3, 1.5, LEAD);
  if (d > 1)
    sashes(
      o,
      { a: [x - 1.6, z - 0.55], u: [1, 0], n: [0, -1] },
      [
        [0.75, 4.5, 6.8, 0.9],
        [2.45, 4.5, 6.8, 0.9],
      ],
      d,
    );
  // The side parts have two floors over the cellar; the street side of the northern one is hidden
  // by trees in the photograph and is taken to match the southern one.
  const low = [cellar, [0.5, 2.3], [4.4, 6.2]],
    bays = (at) => at.flatMap((q) => low.map((y) => [q, ...y, 1]));
  for (const F of [
    { a: [11.99, -41.45], u: [1, 0], n: [0, -1], at: [2, 6] },
    { a: [-16.6, -41.6], u: [0.9998, 0.02], n: [0.02, -0.9998], at: [2, 5.8] },
    { a: [20.13, -41.42], u: [0, 1], n: [1, 0], at: [3, 8.2] },
    { a: [-16.72, -30.04], u: [0, -1], n: [-1, 0], at: [3.2, 8.4] },
  ])
    sashes(o, F, bays(F.at), d);
  if (d > 1)
    for (const F of [
      { a: [10.45, -43.08], u: [0, 1], n: [1, 0] },
      { a: [-7.4, -38.64], u: [0, -1], n: [-1, 0] },
    ])
      sashes(
        o,
        F,
        [
          [2.2, ...second, 1],
          [2.2, ...third, 1],
        ],
        d,
      );
}
const WEST = 35.28,
  APSE = -23.45,
  REAR = -28.19,
  SIDE = [-7.5, 10.6];
function house(o, d) {
  const P = p.outline,
    turn = P.findIndex((q) => Math.hypot(q[0] + 16.38, q[1] + 1.41) < 0.05),
    corner = [-10.34, -1.41];
  if (turn < 0) throw Error('Baltimore outline: transept corner not found');
  // The low north chapel fills the corner between choir and transept; the rest is the church itself.
  const chapel = [...P.slice(0, 4), corner, ...P.slice(turn + 1)],
    body = [...P.slice(3, turn + 1), corner],
    on = (k, v) => (a, b) => Math.abs(a[k] - v) < 0.06 && Math.abs(b[k] - v) < 0.06;
  mass(o, clip(clip(body, 1, APSE, 1), 1, WEST, -1), d, {
    top: TOP,
    band: BAND,
    bays: (a, b, L) => {
      // The curved end wall, the portico wall and the walls against the chapel have no such bays.
      if (
        L < 4 ||
        Math.min(a[1], b[1]) < -20.6 ||
        on(1, WEST)(a, b) ||
        on(0, -10.34)(a, b) ||
        on(1, -1.41)(a, b)
      )
        return null;
      const side = Math.min(Math.abs(a[0] - AXIS), Math.abs(b[0] - AXIS)) > 16;
      return side ? { half: 1.9, spring: 5.2, door: true } : {};
    },
  });
  mass(o, chapel, d, {
    top: 9.5,
    band: 8.2,
    sunk: 0.35,
    bays: (_a, _b, L) => (L > 9 ? { half: 1.15, spring: 5.2 } : null),
    hidden: (a, b) => on(0, -10.34)(a, b) || on(1, -1.41)(a, b) || on(1, -1.42)(a, b),
  });
  // A low passage joins the apse to the rear wing.
  const link = [
      [-0.44, REAR],
      [4.06, REAR],
      [4.06, APSE],
      [-0.44, APSE],
    ],
    rear = clip(body, 1, -27.6, -1);
  mass(o, link, d, {
    top: 2.6,
    band: 2.2,
    sunk: 0.1,
    hidden: (a, b) => on(1, APSE)(a, b) || on(1, REAR)(a, b),
  });
  const middle = clip(clip(clip(rear, 1, REAR, -1), 0, SIDE[0], 1), 0, SIDE[1], -1);
  mass(o, middle, d, { top: 11.8, band: 10.9, sunk: 0.05 });
  hipped(o, -6.9, 10.1, -42.8, -28.6, 11.7, [
    [-0.9, 15.05, -35.8],
    [4.1, 15.05, -35.8],
  ]);
  for (const [k, sign, x0, x1] of [
    [0, -1, -16.3, -9.2],
    [1, 1, 12.3, 19.7],
  ]) {
    mass(o, clip(rear, 0, SIDE[k], sign), d, {
      top: 8.3,
      band: 7.6,
      sunk: 0.05,
      hidden: on(0, SIDE[k]),
    });
    const x = (x0 + x1) / 2;
    hipped(o, x0, x1, -41, -30.4, 8.2, [
      [x, 9.9, -36.6],
      [x, 9.9, -34.8],
    ]);
  }
  rectory(o, d);
  // Low roofs over nave and choir; the round dome covers the crossing between them.
  saddle(o, 6.4, 14, 31.3, 14.3, 14.35, 16.55);
  saddle(o, 6.4, -17, -5.4, 14.3, 14.35, 16.55);
  if (d > 1)
    // Slit windows light the stairs beside the portico.
    for (const [a, u, n] of [
      [
        [13.79, WEST],
        [-1, 0],
        [0, 1],
      ],
      [
        [-8.4, WEST],
        [-1, 0],
        [0, 1],
      ],
      [
        [13.8, 33.4],
        [0, 1],
        [1, 0],
      ],
      [
        [-10.36, 33.4],
        [0, -1],
        [-1, 0],
      ],
    ]) {
      const { rect } = onWall(o, { a, u, n });
      for (const y of [2.6, 5.9, 9.8]) rect('glass', 0.85, 1.05, y, y + 1.1, 0.03, IRON);
    }
}
function spiral(o, x, y, z, sign, d) {
  let prev = null;
  const N = d === 3 ? 18 : 9;
  for (let k = 0; k <= N; k++) {
    const t = (k / N) * Math.PI * 3.4,
      r = 0.25 * (1 - k / N) + 0.05,
      q = [x + sign * Math.cos(t) * r, y + Math.sin(t) * r, z];
    if (prev) axial(o, 'trim', prev, q, 0.045, 5);
    prev = q;
  }
}
const COLUMN = 10.77,
  PITCH = 3.59;
/** Six columns in front and two more behind the outer pair on each side. */
export const baltimoreBasilicaColumns = [
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ x: AXIS + (i - 2.5) * PITCH, z: 41.95 })),
  ...[0, 1, 4, 5].map((i) => ({ x: AXIS + (i - 2.5) * PITCH, z: 38.6 })),
];
function portico(o, d) {
  const front = 42.75,
    head = FLOOR + COLUMN,
    half = 10.3,
    ridge = 17.8,
    eave = 14.62;
  // The floor rests on a solid stone base, as the open sides show it; blocks close the steps.
  box(o, 'trim', AXIS, FOOT, (WEST + front) / 2, 20, FLOOR - FOOT, front - WEST);
  for (const sign of d === 0 ? [] : [-1, 1])
    box(o, 'trim', AXIS + sign * 8.9, FOOT, front + 1, 1.7, FLOOR - FOOT, 2);
  if (d === 0) {
    // From far away the steps are one slope that runs into the ground.
    const at = (sign, y, z) => [AXIS + sign * 8.05, y, front + z],
      low = -0.6,
      run = 2.65 * (1 - low / FLOOR);
    Q(o, 'trim', [at(-1, FLOOR, 0), at(1, FLOOR, 0), at(1, low, run), at(-1, low, run)], [0, 1, 1]);
    for (const sign of [-1, 1])
      T(o, 'trim', [at(sign, FLOOR, 0), at(sign, low, 0), at(sign, low, run)], [sign, 0, 0]);
  }
  const steps = [0, 4, 8, 8][d],
    tread = 2.65 / steps;
  for (let k = 1; k <= steps; k++)
    box(
      o,
      'trim',
      AXIS,
      FOOT,
      front + (k - 0.5) * tread,
      16.1,
      FLOOR * (1 - k / (steps + 1)) - FOOT,
      tread,
    );
  const profile = [
    [
      [0, 0.65],
      [COLUMN, 0.52],
    ],
    [
      [0, 0.72],
      [0.4, 0.62],
      [COLUMN - 0.6, 0.48],
      [COLUMN, 0.7],
    ],
    [
      [0, 0.8],
      [0.15, 0.8],
      [0.25, 0.68],
      [0.42, 0.7],
      [0.55, 0.61],
      [COLUMN - 0.8, 0.5],
      [COLUMN - 0.62, 0.62],
      [COLUMN - 0.16, 0.64],
      [COLUMN - 0.14, 0.8],
      [COLUMN, 0.8],
    ],
  ][Math.min(d, 2)];
  for (const q of baltimoreBasilicaColumns) {
    lathe(o, 'trim', q.x, q.z, profile, [4, 6, 14, 60][d], {
      base: FLOOR,
      flute: d === 3 ? 0.027 : 0,
    });
    if (d < 2) continue;
    // A scroll rolls from front to back on either side of each capital.
    for (const sign of [-1, 1]) {
      const at = (z) => [q.x + sign * 0.56, head - 0.46, q.z + z];
      axial(o, 'trim', at(0.58), at(-0.58), 0.31, d === 3 ? 20 : 8);
      if (d === 3) for (const z of [0.6, -0.6]) spiral(o, ...at(z), sign, d);
    }
  }
  // Beam and flat ceiling over the columns, then the cornice and the open gable.
  box(o, 'trim', AXIS, head, (WEST + 42.6) / 2, 19.3, 14.08 - head, 42.6 - WEST);
  box(o, 'trim', AXIS, 14.08, (WEST + 43.35) / 2, half * 2, eave - 14.08, 43.35 - WEST);
  const at = (x, y, z) => [AXIS + x, y, z],
    slope = (ridge - eave) / half,
    deep = d === 0 ? 43.35 : 42.75,
    low = 0.45,
    foot = half - low / slope;
  T(o, 'trim', [at(-half, eave, deep), at(half, eave, deep), at(0, ridge, deep)], [0, 0, 1]);
  T(o, 'trim', [at(-half, eave, WEST), at(half, eave, WEST), at(0, ridge, WEST)], [0, 0, -1]);
  for (const sign of [-1, 1]) {
    const x = sign * half;
    Q(
      o,
      'roof',
      [at(x, eave, WEST), at(x, eave, 43.35), at(0, ridge, 43.35), at(0, ridge, WEST)],
      [0, 1, 0],
    );
    if (d > 0) {
      Q(
        o,
        'trim',
        [
          at(x, eave, 43.35),
          at(sign * foot, eave, 43.35),
          at(0, ridge - low, 43.35),
          at(0, ridge, 43.35),
        ],
        [0, 0, 1],
      );
      Q(
        o,
        'trim',
        [
          at(sign * foot, eave, 43.35),
          at(0, ridge - low, 43.35),
          at(0, ridge - low, deep),
          at(sign * foot, eave, deep),
        ],
        [0, -1, 0],
      );
    }
  }
  // The gable roof runs on between the towers until it meets the lower roof of the nave.
  saddle(o, 5.2, 31.3, WEST - 0.02, 14.3, ridge - 5.2 * slope, ridge);
  if (d === 0) {
    const { rect } = onWall(o, { a: [AXIS, WEST], u: [1, 0], n: [0, 1] });
    rect('copper', -1.05, 1.05, FLOOR, 5.8, 0.08, DOOR);
    return;
  }
  const { rect } = onWall(o, { a: [AXIS, WEST], u: [1, 0], n: [0, 1] });
  // Tall middle door and two lower ones in pale frames, plain panels over them.
  for (const [x, w, h] of [
    [0, 2.1, 4.35],
    [-3.05, 1.4, 2.4],
    [3.05, 1.4, 2.4],
  ]) {
    rect('trim', x - w / 2 - 0.28, x + w / 2 + 0.28, FLOOR, FLOOR + h + 0.32, 0.08);
    rect('copper', x - w / 2, x + w / 2, FLOOR, FLOOR + h, 0.14, DOOR);
  }
  for (const [x0, x1] of [
    [-3.05, 3.05],
    [6.5, 7.7],
    [-7.7, -6.5],
  ])
    rect('trim', x0, x1, 9, 10.9, 0.06);
  for (const x of [-2.5, -1.5, 1.5, 2.5]) {
    const X = AXIS + x * PITCH;
    box(o, 'trim', X, FLOOR, WEST + 0.17, 1.1, COLUMN, 0.34);
    if (d > 1) {
      box(o, 'trim', X, FLOOR, WEST + 0.23, 1.3, 0.35, 0.46);
      box(o, 'trim', X, head - 0.6, WEST + 0.23, 1.3, 0.6, 0.46);
    }
  }
  if (d > 1)
    // Dark iron handrails on two posts each; their number and places are estimates after photographs.
    for (const x of [-6.6, -2, 2, 6.6]) {
      const X = AXIS + x;
      axial(o, 'gold', [X, 1.05, 45.3], [X, FLOOR + 0.95, 42.6], 0.035, 4, 0.035, IRON);
      box(o, 'gold', X, 0, 45.3, 0.06, 1.05, 0.06, IRON);
      box(o, 'gold', X, FLOOR, 42.6, 0.06, 0.95, 0.06, IRON);
    }
}
/** Bell tower: square base, lead cone, eight round arches, onion roof and gilded cross. */
function belfry(o, x, z, d) {
  const R = 2.5,
    r = 2.1,
    w = 1.2,
    [sill, spring, crown, rim] = [22, 24.15, 26, 27.45],
    sides = [8, 10, 20, 40][d];
  box(o, 'trim', x, 13.6, z, 5.8, d === 0 ? 5.65 : 4.95, 5.8);
  if (d > 0) box(o, 'trim', x, 18.55, z, 6.5, 0.7, 6.5);
  box(o, 'copper', x, 19.25, z, 5.6, 0.85, 5.6, LEAD);
  lathe(
    o,
    'copper',
    x,
    z,
    d === 0
      ? [
          [20.1, 2.78],
          [sill, 2.58],
        ]
      : [
          [20.1, 2.78],
          [21.8, 2.58],
          [sill, 2.58],
        ],
    d === 0 ? 8 : sides,
    { col: LEAD, turn: d === 0 ? Math.PI / 8 : 0 },
  );
  const at = (t, y, q) => [x + Math.sin(t) * q, y, z + Math.cos(t) * q],
    turned = (t) => [Math.sin(t), 0, Math.cos(t)];
  if (d === 0) {
    lathe(
      o,
      'trim',
      x,
      z,
      [
        [sill, 2.58],
        [rim, 2.58],
      ],
      8,
      { turn: Math.PI / 8 },
    );
    for (let k = 0; k < 8; k++) {
      const t = (k * Math.PI) / 4,
        a = Math.asin(0.6 / R);
      Q(
        o,
        'glass',
        [
          at(t - a, 22.2, 2.55),
          at(t + a, 22.2, 2.55),
          at(t + a, 24.6, 2.55),
          at(t - a, 24.6, 2.55),
        ],
        turned(t),
        IRON,
      );
    }
  } else {
    const N = [0, 2, 6, 12][d],
      pier = [0, 1, 2, 4][d],
      half = Math.asin(w / 2 / R);
    for (let k = 0; k < 8; k++) {
      const t = (k * Math.PI) / 4,
        // Arch line on the round wall: angle from the middle of the bay and height.
        A = Array.from({ length: N + 1 }, (_, i) => {
          const f = Math.PI * (1 - i / N);
          return [t + Math.asin(((Math.cos(f) * w) / 2 / R) * 1), spring + (Math.sin(f) * w) / 2];
        });
      for (let i = 0; i < N; i++) {
        const [a, ya] = A[i],
          [b, yb] = A[i + 1],
          m = turned((a + b) / 2);
        Q(o, 'trim', [at(a, ya, R), at(b, yb, R), at(b, crown, R), at(a, crown, R)], m);
        Q(
          o,
          'trim',
          [at(a, ya, r), at(b, yb, r), at(b, crown, r), at(a, crown, r)],
          m.map((v) => -v),
        );
        Q(o, 'trim', [at(a, ya, R), at(b, yb, R), at(b, yb, r), at(a, ya, r)], [0, -1, 0]);
      }
      const from = t + half,
        span = Math.PI / 4 - 2 * half;
      for (let i = 0; i < pier; i++) {
        const a = from + (span * i) / pier,
          b = from + (span * (i + 1)) / pier,
          m = turned((a + b) / 2);
        Q(o, 'trim', [at(a, sill, R), at(b, sill, R), at(b, crown, R), at(a, crown, R)], m);
        Q(
          o,
          'trim',
          [at(a, sill, r), at(b, sill, r), at(b, crown, r), at(a, crown, r)],
          m.map((v) => -v),
        );
      }
      for (const [a, sign] of [
        [from, -1],
        [from + span, 1],
      ])
        Q(
          o,
          'trim',
          [at(a, sill, R), at(a, sill, r), at(a, spring, r), at(a, spring, R)],
          [sign * Math.cos(a), 0, -sign * Math.sin(a)],
        );
      if (d > 1) {
        const a = Math.asin(0.38 / R);
        for (const [s, y0, y1, out, col] of [
          ['trim', 26.05, 26.6, 0.06, rgb('b9b4a4')],
          ['trim', 26.05, 26.45, 0.1, C.trim],
        ]) {
          const q = R + out,
            e = out > 0.08 ? a * 0.62 : a;
          Q(
            o,
            s,
            [at(t - e, y0, q), at(t + e, y0, q), at(t + e, y1, q), at(t - e, y1, q)],
            turned(t),
            col,
          );
        }
      }
    }
    lathe(
      o,
      'trim',
      x,
      z,
      [
        [crown, d === 1 ? 2.6 : R],
        [rim, d === 1 ? 2.6 : R],
      ],
      d === 1 ? 16 : sides,
    );
  }
  lathe(
    o,
    'copper',
    x,
    z,
    d === 0
      ? [
          [rim, 3],
          [29.5, 2.5],
          [30.8, 1.6],
          [31.7, 0.35],
          [37, 0.1],
        ]
      : [
          [rim, 2.85],
          [27.6, 2.85],
          [28.15, 2.5],
          [28.7, 2.32],
          [29.1, 2.38],
          [29.6, 2.42],
          [30.2, 2.2],
          [30.7, 1.75],
          [31.1, 1.1],
          [31.45, 0.5],
          [31.8, 0.26],
          [32.3, 0.2],
          [32.45, 0.34],
          [32.65, 0.2],
          [33.1, 0.42],
          [33.6, 0.38],
          [34.6, 0.24],
          [37, 0.07],
        ].filter((_, k) => d > 1 || ![1, 5, 11, 12, 13, 15].includes(k)),
    [6, 8, 20, 40][d],
  );
  box(o, 'gold', x, 36.9, z, 0.1, 2.2, 0.1);
  if (d > 0) box(o, 'gold', x, 38.3, z, 1, 0.1, 0.1);
}
function dome(o, d) {
  const [x, z] = [1.45, 4.35],
    n = [10, 20, 40, 64][d],
    round = 1 / Math.cos(Math.PI / 8);
  lathe(
    o,
    'trim',
    x,
    z,
    [
      [14.2, 11.3 * round],
      [18.75, 11.3 * round],
      [18.9, 11.7 * round],
      [19.35, 11.7 * round],
    ].filter((_, k) => d > 0 || k % 3 === 0),
    8,
    { turn: Math.PI / 8 },
  );
  // The lower third of the shell goes up in low steps, the upper part is smooth.
  const shell = [
    [19.35, 11.6],
    [20, 11.15],
    [20.1, 10.9],
    [21.05, 10.4],
    [21.15, 10.15],
    [22.3, 9.55],
    [22.4, 9.3],
    [23.5, 8.8],
    [24.4, 8],
    [25.2, 7.2],
    [25.9, 6.4],
    [26.5, 5.6],
    [27, 4.8],
    [27.45, 3.6],
    [27.75, 2.5],
    [28, 1.4],
  ];
  lathe(
    o,
    'roof',
    x,
    z,
    d > 1
      ? shell
      : shell.filter((_, k) =>
          [
            [0, 5, 10, 13, 15],
            [0, 3, 7, 10, 12, 15],
          ][d].includes(k),
        ),
    n,
  );
  if (d > 1)
    for (let k = 0; k < 24; k++) {
      const t = (k * Math.PI) / 12,
        u = [Math.cos(t), Math.sin(t)],
        v = [-u[1], u[0]],
        P = (r, y, w) => [x + u[0] * r + v[0] * w, y, z + u[1] * r + v[1] * w];
      Q(
        o,
        'glass',
        [P(4.55, 27.24, -0.23), P(4.55, 27.24, 0.23), P(2.5, 27.88, 0.16), P(2.5, 27.88, -0.16)],
        [u[0], 1, u[1]],
      );
      if (d > 1)
        for (const s of [-1, 1])
          axial(o, 'copper', P(4.55, 27.28, s * 0.26), P(2.5, 27.92, s * 0.18), 0.055, 4);
    }
  lathe(
    o,
    'copper',
    x,
    z,
    [
      [27.9, 1.2],
      [28.5, 1.2],
      [28.95, 0.9],
      [29.35, 0.35],
    ].filter((_, k) => d > 0 || k % 3 === 0),
    [5, 8, 12, 20][d],
  );
  box(o, 'gold', x, 29.2, z, 0.14, 3.5, 0.14);
  if (d > 0) box(o, 'gold', x, 31.8, z, 1.4, 0.14, 0.14);
}
function build(o, _f, d = 3) {
  house(o, d);
  portico(o, d);
  for (const sign of [-1, 1]) belfry(o, AXIS + sign * 8.95, 28.2, d);
  dome(o, d);
}
export const baltimoreBasilicaSkyline = layered(
    outward((o, f) => build(o, f, 0), {
      grade: -4,
      maxTriangles: 1000,
    }),
    { over: LAYERS },
  ),
  baltimoreBasilicaDistrict = layered(
    outward((o, f) => build(o, f, 1), { grade: -4, maxTriangles: 4000 }),
    { over: LAYERS },
  ),
  baltimoreBasilicaStreet = layered(
    outward((o, f) => build(o, f, 2), { grade: -4, maxTriangles: 16000 }),
    { over: LAYERS },
  ),
  baltimoreBasilicaCloseup = layered(
    outward((o, f) => build(o, f, 3), { grade: -4 }),
    { over: LAYERS },
  );
export const baltimoreBasilicaModel = {
  id: 'baltimore_basilica',
  key: 'baltimore_basilica',
  cell: 'dq/dqc',
  recipe: 'structure-baltimore-basilica.mjs',
  title: 'Baltimore Basilica',
  category: 'religious-building',
  progressLedger: 'qualla-002.PROGRESS.md',
  build: layered(outward(build, { grade: -4 }), { over: LAYERS }),
  surfaces,
  brief: p.authoringDirection,
  camera: [94, 67, 115],
  lookAt: [0, 15, 0],
  mediumFiContext: { scale: 1.6 },
  qaCameras: [
    {
      name: 'whole-native-church-portico-twin-spires-central-dome-and-rear-wings',
      position: [94, 67, 115],
      lookAt: [0, 15, 0],
      reviewLod: 'skyline',
    },
    {
      name: 'six-ionic-columns-open-portico-pediment-volutes-and-entry-stair',
      position: [15, 12, 60],
      lookAt: [1.65, 7, 39],
    },
    {
      name: 'open-round-arched-belfry-copper-onion-cupola-needle-and-cross',
      position: [27, 31, 44],
      lookAt: [10.6, 26.5, 28.2],
    },
    {
      name: 'stepped-central-dome-drum-radial-crown-skylights-and-arched-nave',
      position: [29, 35, -19],
      lookAt: [1.45, 21, 4.35],
    },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'proposal',
  groundContactBasis: `${p.geometryBasis} ${p.baseDecision}`,
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-baltimore-basilica.mjs',
    level: 'skyline',
    export: 'baltimoreBasilicaSkyline',
    errorMeters: 1.4,
    surfaces,
    authoredLevels: {
      district: { export: 'baltimoreBasilicaDistrict', errorMeters: 0.7, surfaces },
      street: { export: 'baltimoreBasilicaStreet', errorMeters: 0.2, surfaces },
      closeup: { export: 'baltimoreBasilicaCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: [
    'Plan and direction follow the mapped outline (OpenStreetMap way 337697161, ODbL). The laser survey lies about 0.7 m north of it. The mapped dome lies about 4.5 m too far east; the dome stands where the survey finds it.',
    'Heights of walls, roofs, towers, dome and rear wing are read from the 2014 laser survey (USGS 3DEP, public domain) to about 0.3 m. Portico, doors, panels and tower openings are measured in open photographs to about 0.3 m.',
    'The windows of the north chapel and the south entrance arch are estimates after one photograph. The house at the east end is drawn after one photograph of 2014 taken from Charles Street and has plain walls toward the church. Small moldings, tooth cornices, clock faces, lamps, rain pipes, statues, fence and interiors are left out.',
    'The floor lies 1.45 m over the walk before the steps. The foundation goes down 3.6 m below that walk, because the ground falls 2.9 m to the rear wing; the placement record replaces the mapped building.',
    'Four levels keep the whole church, the open portico, both open bell towers and the dome. Farther levels leave out window bars, capital scrolls, wall recesses and small steps.',
  ],
};
