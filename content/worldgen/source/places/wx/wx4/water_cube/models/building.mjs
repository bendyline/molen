/**
 * The National Aquatics Center in Beijing (PTW, CSCEC, Arup, 2008), the Water Cube: a box of 177 x 177 m and
 * 31 m high whose walls and roof are inflated ETFE cushions between dark steel joints. The steel frame is a slice
 * through a Weaire-Phelan foam, so the recipe makes the same foam: it lays out the eight points of that lattice's
 * cell, turns it, and takes the section of its Voronoi cells with each wall and the roof. The cushions meet round
 * the corners as the real ones do. A low stone foot runs round it, and one flat canopy turns the southeast corner
 * over the doors on the plaza side.
 *
 * Frame (footprint.json): the origin is the middle of the mapped square, +X runs east to the plaza of the Olympic
 * Green and +Z south. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const UP = [0, 1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
export const surfaces = {
  film: { slot: 'wall', graph: 'etfe_film', roughness: 0.42 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.2 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const HALF = 88.5,
  TOP = 31,
  FOOT = 1.2;
const JOINT = ['7590b2', '6f8aac', '64809f', '55708f'].map(rgb),
  EDGE = rgb('8794a3'),
  STONE = rgb('b7b9b6'),
  WHITE = rgb('dfe2e1'),
  BLUE = rgb('2a97c9'),
  DARK = rgb('33424e');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Wall and roof film from the shaded rim of a cushion to its crown. */
const WALL = ['7fa8d9', '98bce6', 'adcdf0', 'c0daf5'].map(rgb),
  ROOF = ['93b2d3', 'a9c4e0', 'bbd1e8', 'cadcef'].map(rgb);

/** The points whose Voronoi cells make the foam: two centers and six on the faces, per cubic cell. */
const POINTS = [[0, 0, 0], [0.5, 0.5, 0.5], [0.25, 0.5, 0], [0.75, 0.5, 0], [0, 0.25, 0.5], [0, 0.75, 0.5], [0.5, 0, 0.25], [0.5, 0, 0.75]];

/** The lattice's turn: about X, then about Y. */
const C1 = Math.cos(0.62),
  S1 = Math.sin(0.62),
  C2 = Math.cos(0.41),
  S2 = Math.sin(0.41);
const spin = ([x, y, z]) => {
  const [v, w] = [y * C1 - z * S1, y * S1 + z * C1];
  return [x * C2 + w * S2, v, -x * S2 + w * C2];
};
const unspin = ([x, y, z]) => {
  const [u, w] = [x * C2 - z * S2, x * S2 + z * C2];
  return [u, y * C1 + w * S1, -y * S1 + w * C1];
};

/**
 * The section of the foam with one flat panel: polygons in its (u, v), counterclockwise. `at(u, v)` is a point of
 * the plane, `n` its normal, `size` the edge of the cubic cell.
 */
function section(at, n, [u0, v0, u1, v1], size) {
  const o = at(0, 0),
    U = at(1, 0).map((v, i) => v - o[i]),
    V = at(0, 1).map((v, i) => v - o[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // The lattice cells the panel can touch.
  const corners = [];
  for (const u of [u0, u1]) for (const v of [v0, v1]) for (const d of [-size, size]) corners.push(unspin(at(u, v).map((x, i) => x + n[i] * d)));
  const lo = [0, 1, 2].map((i) => Math.floor(Math.min(...corners.map((c) => c[i])) / size) - 1),
    hi = [0, 1, 2].map((i) => Math.ceil(Math.max(...corners.map((c) => c[i])) / size) + 1);
  const sites = [];
  for (let i = lo[0]; i <= hi[0]; i++)
    for (let j = lo[1]; j <= hi[1]; j++)
      for (let k = lo[2]; k <= hi[2]; k++)
        for (const p of POINTS) {
          const s = spin([(i + p[0]) * size, (j + p[1]) * size, (k + p[2]) * size]).map((v, a) => v - o[a]);
          const w = dot(s, n);
          if (Math.abs(w) > size) continue;
          const u = dot(s, U),
            v = dot(s, V);
          if (u < u0 - size || u > u1 + size || v < v0 - size || v > v1 + size) continue;
          sites.push([u, v, w]);
        }
  const grid = new Map(),
    key = (a, b) => `${Math.floor(a / size)}:${Math.floor(b / size)}`;
  for (const s of sites) {
    const k = key(s[0], s[1]);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(s);
  }
  const cells = [];
  for (const s of sites) {
    if (Math.abs(s[2]) > size * 0.45) continue;
    let poly = [[Math.max(u0, s[0] - size), Math.max(v0, s[1] - size)], [Math.min(u1, s[0] + size), Math.max(v0, s[1] - size)], [Math.min(u1, s[0] + size), Math.min(v1, s[1] + size)], [Math.max(u0, s[0] - size), Math.min(v1, s[1] + size)]];
    if (poly[0][0] >= poly[1][0] || poly[0][1] >= poly[3][1]) continue;
    for (let a = -1; a <= 1 && poly.length; a++)
      for (let b = -1; b <= 1 && poly.length; b++)
        for (const t of grid.get(key(s[0] + a * size, s[1] + b * size)) ?? []) {
          if (t === s) continue;
          // Nearer to s than to t: a half plane of the panel.
          const [p, q] = [2 * (t[0] - s[0]), 2 * (t[1] - s[1])];
          const c = dot(t, t) - dot(s, s);
          const side = poly.map(([u, v]) => c - p * u - q * v);
          if (side.every((x) => x >= -1e-9)) continue;
          const next = [];
          for (let i = 0; i < poly.length; i++) {
            const j = (i + 1) % poly.length;
            if (side[i] >= 0) next.push(poly[i]);
            if (side[i] >= 0 !== side[j] >= 0) {
              const f = side[i] / (side[i] - side[j]);
              next.push([poly[i][0] + (poly[j][0] - poly[i][0]) * f, poly[i][1] + (poly[j][1] - poly[i][1]) * f]);
            }
          }
          poly = next;
          if (poly.length < 3) break;
        }
    if (poly.length > 2) cells.push(poly);
  }
  return cells;
}

const area = (p) => p.reduce((a, [x, y], i) => a + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0) / 2;

/** The polygon moved in from its edges by `d`, with edges shorter than `least` left out; null when nothing is left. */
function inner(poly, d, least) {
  let p = poly;
  for (let i = 0; i < p.length && p.length > 3; ) {
    const j = (i + 1) % p.length;
    if (Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]) < least) {
      const m = [(p[i][0] + p[j][0]) / 2, (p[i][1] + p[j][1]) / 2];
      p = p.map((q, k) => (k === i ? m : q)).filter((_, k) => k !== j);
      i = 0;
    } else i++;
  }
  const lines = p.map((a, i) => {
    const b = p[(i + 1) % p.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / l,
      ny = (b[0] - a[0]) / l;
    return [nx, ny, nx * a[0] + ny * a[1] + d];
  });
  const q = lines.map((m, i) => {
    const l = lines[(i + lines.length - 1) % lines.length];
    const D = l[0] * m[1] - l[1] * m[0];
    return Math.abs(D) < 0.02 ? null : [(l[2] * m[1] - m[2] * l[1]) / D, (l[0] * m[2] - m[0] * l[2]) / D];
  }).filter(Boolean);
  if (q.length < 3 || q.some(([u, v]) => lines.some(([a, b, c]) => a * u + b * v < c - 0.01)) || area(q) < 0.6) return null;
  return q;
}

/** One panel of cushions. */
function foam(out, slot, at, n, box, detail, tints, size) {
  const width = pick(detail, 0.5, 0.4, 0.26, 0.15);
  const P = ([u, v], d) => at(u, v).map((x, i) => x + n[i] * d);
  section(at, n, box, size).forEach((cell, index) => {
    const rim = inner(cell, width, pick(detail, 2.4, 1.6, 0.9, 0.5));
    if (!rim) return;
    const a = area(rim);
    if (a < pick(detail, 12, 5, 2.5, 0.8)) return;
    const c = rim.reduce((s, q) => [s[0] + q[0] / rim.length, s[1] + q[1] / rim.length], [0, 0]);
    // Cushions differ a little: each has its own share of light.
    const k = (((index * 37) % 17) / 16 - 0.5) * 0.36;
    const tone = (t) => {
      const s = Math.min(2.999, Math.max(0, t * 3 + k * 1.6)),
        i = Math.floor(s);
      return mix(tints[i], tints[i + 1], s - i);
    };
    if (detail < 2) return face(out, slot, rim.map((q) => P(q, pick(detail, 0.35, 0.2))), n, tone(0.52));
    const rise = 0.09 * Math.sqrt(a);
    const ringAt = (t, h) => rim.map((q) => P([c[0] + (q[0] - c[0]) * t, c[1] + (q[1] - c[1]) * t], h * rise));
    const steps = detail === 3 ? [[1, 0], [0.8, 0.38], [0.48, 0.78]] : [[1, 0]];
    const rings = steps.map(([t, h]) => ringAt(t, h));
    const top = P(c, rise);
    const m = rim.length;
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m;
      for (let r = 0; r + 1 < rings.length; r++) face(out, slot, [rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]], n, tone(pick(r, 0.3, 0.55)));
      face(out, slot, [rings.at(-1)[i], rings.at(-1)[j], top], n, tone(detail === 3 ? 0.72 : 0.52));
    }
  });
}

const SIDES = [facade([0, HALF], [1, 0]), facade([HALF, 0], [0, -1]), facade([0, -HALF], [-1, 0]), facade([-HALF, 0], [0, 1])];

/** The canopy round the southeast corner: a blue fascia on white piers, glass doors set back under it. */
function canopy(out, detail) {
  const D = 6,
    low = 3.5,
    high = 5.7;
  // Its plan: along the south wall, round the corner, along the east wall.
  const plan = [[2, HALF], [2, HALF + D], [HALF + D, HALF + D], [HALF + D, -4], [HALF, -4], [HALF, HALF]];
  if (detail < 2) {
    extrude(out, 'steel', plan, low, high, BLUE, { bottom: detail > 0, topColor: WHITE });
    const back = [[4, HALF], [4, HALF + 2.5], [HALF + 2.5, HALF + 2.5], [HALF + 2.5, -2], [HALF, -2], [HALF, HALF]];
    extrude(out, 'glass', back, -1.2, low + 0.1, DARK, { top: false });
    return;
  }
  extrude(out, 'steel', plan, low, high, BLUE, { bottom: true, topColor: WHITE });
  const back = [[4, HALF], [4, HALF + 2.2], [HALF + 2.2, HALF + 2.2], [HALF + 2.2, -2], [HALF, -2], [HALF, HALF]];
  extrude(out, 'glass', back, -1.2, low + 0.1, DARK, { top: false });
  // The low step they stand on.
  extrude(out, 'stone', [[1, HALF], [1, HALF + D + 1.4], [HALF + D + 1.4, HALF + D + 1.4], [HALF + D + 1.4, -5], [HALF, -5], [HALF, HALF]], -1.2, 0.32, STONE);
  const F = facade([0, HALF + 2.2], [1, 0]),
    E = facade([HALF + 2.2, 0], [0, -1]);
  const step = pick(detail, 0, 0, 8.6, 8.6);
  for (let u = 4.6; u < HALF + 4; u += step) {
    stud(out, 'steel', F, u, u + 1.5, 0.3, low + 0.05, 0, 3.3, WHITE);
    if (detail === 3) for (const k of [2.9, 4.7, 6.5]) if (u + k < HALF + 2) stud(out, 'steel', F, u + k - 0.08, u + k + 0.08, 0.3, low + 0.05, 0, 0.14, WHITE);
  }
  for (let u = -HALF - 2.1; u < 0; u += step) {
    stud(out, 'steel', E, u, u + 1.5, 0.3, low + 0.05, 0, 3.3, WHITE);
    if (detail === 3) for (const k of [2.9, 4.7, 6.5]) if (u + k < 1.8) stud(out, 'steel', E, u + k - 0.08, u + k + 0.08, 0.3, low + 0.05, 0, 0.14, WHITE);
  }
}

function build(out, detail) {
  const size = pick(detail, 27, 14, 13.4, 13.4),
    over = pick(detail, 0, 26, 13.4, 13.4);
  // The box in the color of the joints; the cushions stand on it.
  block(out, 'steel', -HALF, -HALF, HALF, HALF, -1.2, TOP, JOINT[detail], { topSlot: detail ? 'steel' : 'film', topColor: detail ? JOINT[detail] : ROOF[1] });
  for (const F of SIDES) foam(out, 'film', (u, y) => F.P(u, y, 0), out3(F), [-HALF + 0.3, FOOT, HALF - 0.3, TOP - 0.4], detail, WALL, size);
  if (over) foam(out, 'film', (u, v) => [u, TOP, -v], UP, [-HALF + 1.2, -HALF + 1.2, HALF - 1.2, HALF - 1.2], detail, ROOF, over);
  // Edge trims along the eaves and up the corners.
  if (detail > 0) {
    const w = pick(detail, 0, 0.7, 0.5, 0.45);
    for (const F of SIDES) {
      stud(out, 'steel', F, -HALF - 0.25, HALF + 0.25, TOP - 0.4, TOP + 0.35, -w - 0.4, 0.25, EDGE, { bottom: detail > 1 });
      quad4(out, 'steel', F.P(HALF + 0.25, TOP - 0.4, -w - 0.4), F.P(-HALF - 0.25, TOP - 0.4, -w - 0.4), F.P(-HALF - 0.25, TOP + 0.35, -w - 0.4), F.P(HALF + 0.25, TOP + 0.35, -w - 0.4), EDGE);
      flat(out, 'steel', F, HALF - 0.45, HALF + 0.2, FOOT, TOP - 0.4, 0.2, EDGE);
      flat(out, 'steel', F, -HALF - 0.2, -HALF + 0.45, FOOT, TOP - 0.4, 0.2, EDGE);
    }
  }
  // The stone foot.
  const f = 0.9;
  if (detail > 0) sweep(out, 'stone', rect(-HALF, -HALF, HALF, HALF), [[f, -1.2], [f, FOOT - 0.1], [0.02, FOOT]], STONE);
  canopy(out, detail);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['steel', 'stone', 'glass', 'film'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
