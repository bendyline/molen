/**
 * The Superdome in New Orleans (Curtis and Davis, 1975; new aluminium skin 2011): a white steel dome 211 m across set down inside
 * a champagne-coloured wall that leans in from the rim to a waist and sweeps out again over a lower ring, on a plaza carried by
 * two parking garages, with stairs and bridges on four sides.
 *
 * Frame (footprint.json): the origin is 1 m from the dome's axis, +X looks to the stairs and the city, -X to the west garage, +Z to
 * the arena. Y = 0 is the ground (0.3 m); the plaza is at Y = 7.6, the rim at 50.7, the crown at 83.5. Plan from the map, every
 * height and the profile from the 2021 airborne laser survey, joints, slots and colors from photographs. One recipe, four levels.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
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
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** The part of a convex polygon in space on the kept side of upright planes [nx, nz, c]: nx x + nz z <= c. */
function clip(points, planes) {
  let p = points;
  for (const [nx, nz, c] of planes) {
    const f = ([x, , z]) => nx * x + nz * z - c,
      q = [];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        u = f(a),
        v = f(b);
      if (u <= 0) q.push(a);
      if (u < -1e-6 !== v < -1e-6 && Math.abs(u - v) > 1e-6 && Math.abs(u) > 1e-6 && Math.abs(v) > 1e-6) q.push(a.map((w, k) => w + ((b[k] - w) * u) / (u - v)));
    });
    p = q;
    if (p.length < 3) return [];
  }
  return p.filter((a, i) => {
    const b = p[(i + 1) % p.length];
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.02;
  });
}
/** A skin between two lines in space with the same stations, looking the way `dir` (or its function of the station) points. */
function skin(out, slot, A, B, dir, color, { planes = null, closed = false } = {}) {
  const n = closed ? A.length : A.length - 1;
  for (const i of range(n)) {
    const j = (i + 1) % A.length,
      d = typeof dir === 'function' ? dir(i) : dir;
    let p = [A[i], A[j], B[j], B[i]].filter((a, k, all) => {
      const b = all[(k + 1) % 4];
      return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.02;
    });
    if (planes) p = clip(p, planes);
    if (p.length < 3) continue;
    const tint = typeof color === 'function' ? color(i) : color;
    if (p.length === 4) {
      // Two triangles, since the four corners are seldom in one plane.
      face(out, slot, [p[0], p[1], p[2]], d, tint);
      face(out, slot, [p[0], p[2], p[3]], d, tint);
    } else face(out, slot, p, d, tint);
  }
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.46 },
  dome: { slot: 'roof', graph: 'membrane', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const SKIN = ['a0948a', '9a8d82', 'a5998e', '9e9186', '988c81', 'a3978c'].map(rgb),
  JOINT = rgb('6f6354'),
  RIM = rgb('b9b0a2'),
  GUTTER = rgb('8f9291');
const WHITE = rgb('e4e8e8'),
  WHITE2 = rgb('d6dbdb');
const ROOF = rgb('8f908c'),
  UNIT = rgb('c9cbc8'),
  DARK = rgb('2b2a28'),
  SLOT = rgb('4b463e');
const PLAZA = rgb('8a7b6d'),
  PAVE = rgb('a69c8e'),
  DECK = rgb('b2a68f'),
  LANE = rgb('9c917d'),
  WALL = rgb('ac9a82'),
  EDGE = rgb('c4b496'),
  STALL = rgb('d9cfb4');

const C = [0.9, 2.1],
  P = 7.6,
  BASE = -1.5;
/** The side wall from the lower ring's roof over the waist to the rim: [radius, height]. */
const PROFILE = [[116.6, 18.6], [115.5, 20.6], [114, 22.6], [112.5, 24.7], [111, 26.7], [109.5, 28.7], [108.3, 30.7], [107.5, 32.8], [107.2, 35], [107.5, 37.4], [108.6, 41], [110.4, 45], [112.6, 49.3], [113.2, 50.7]];
const LOW = [
  [[118.4, 18.6], [108.3, 31], [107.5, 38], [113.2, 50.7]],
  [[116.6, 18.6], [112.5, 24.7], [108.3, 30.7], [107.2, 35], [108.6, 41], [113.2, 50.7]],
];
/** The lower ring: four long bowed sides between cut corners. */
const RING = [[-101, -85], [-96.5, -97], [-90, -100], [-76, -105.7], [-63, -110], [-48, -114], [-27, -117.8], [-12, -119.2], [2, -119.8], [17, -119.4], [32, -118], [53, -114], [75, -107.8], [88, -103], [100.8, -97], [106, -85], [111.2, -71], [117, -50], [120, -35], [122, -21], [123, -6], [123, 5], [122, 23], [120.2, 37], [117.8, 52], [114.2, 66], [109.6, 81], [102, 99.6], [89, 105], [75, 110], [54, 116], [32, 120], [17, 121.2], [3, 121.5], [-11, 121.2], [-26, 120], [-48, 116], [-62, 112.3], [-76, 108], [-95, 100], [-98.5, 94], [-104, 80], [-108.4, 66], [-112, 52], [-114.6, 38], [-116.3, 23], [-117.2, 5], [-117.2, -12], [-115.6, -30], [-112, -50], [-106.6, -71]];

const circle = (r, y, n) => range(n).map((i) => [C[0] + r * Math.cos((2 * Math.PI * i) / n), y, C[1] + r * Math.sin((2 * Math.PI * i) / n)]);
/** Outward (or inward) from the axis, at the middle of panel i of n. */
const radial = (n, up = 0, k = 1) => (i) => [k * Math.cos((2 * Math.PI * (i + 0.5)) / n), up, k * Math.sin((2 * Math.PI * (i + 0.5)) / n)];

function dome(out, detail) {
  const n = pick(detail, 28, 48, 72, 144),
    rings = pick(detail, 5, 8, 12, 20),
    R = 180.7,
    H = 83.5;
  const h = (r) => H - (R - Math.sqrt(R * R - r * r));
  for (const k of range(rings)) {
    const a = 105.6 * (k / rings),
      b = 105.6 * ((k + 1) / rings);
    if (!k) for (const i of range(n)) face(out, 'dome', [[C[0], h(0), C[1]], circle(b, h(b), n)[i], circle(b, h(b), n)[(i + 1) % n]], UP, WHITE);
    else skin(out, 'dome', circle(a, h(a), n), circle(b, h(b), n), UP, WHITE, { closed: true });
  }
  if (!detail) return skin(out, 'dome', circle(105.6, h(105.6), n), circle(113.2, 50.7, n), UP, WHITE2, { closed: true });
  // The gutter behind the rim.
  const m = pick(detail, 0, 48, 72, 144),
    o = { closed: true };
  skin(out, 'dome', circle(105.6, h(105.6), m), circle(106.2, 46.2, m), radial(m), WHITE2, o);
  skin(out, 'metal', circle(106.2, 46.2, m), circle(110.4, 46.2, m), UP, GUTTER, o);
  skin(out, 'metal', circle(110.4, 46.2, m), circle(110.8, 50.7, m), radial(m, 0, -1), RIM, o);
  skin(out, 'metal', circle(110.8, 50.7, m), circle(113.2, 50.7, m), UP, RIM, o);
  if (detail < 2) return;
  // Twelve white housings in a ring on the crown.
  for (const i of range(12)) {
    const a = 30 * i + 15,
      t = placed(out, { x: C[0], y: h(16.5), z: C[1], turn: a });
    block(t, 'dome', 14.4, -1.7, 18.8, 1.7, -0.4, 1.25, WHITE2);
  }
  if (detail < 3) return;
  // Ribs of the gutter and faint seams round the dome.
  for (const i of range(48)) block(placed(out, { x: C[0], y: 0, z: C[1], turn: 7.5 * i }), 'metal', 105.9, -0.2, 111, 0.2, 46.1, 49.6, GUTTER);
}

function skirt(out, detail) {
  const n = pick(detail, 28, 48, 72, 72),
    lines = detail < 2 ? LOW[detail] : detail < 3 ? PROFILE.filter((_, i) => i % 2 === 1 || !i || i === 8) : PROFILE;
  const shade = (i) => SKIN[(i * 7 + ((i * i) % 5)) % 6];
  for (let k = 0; k + 1 < lines.length; k++) {
    const [a, b] = [lines[k], lines[k + 1]],
      up = -(b[0] - a[0]) / (b[1] - a[1]);
    skin(out, 'metal', circle(a[0], a[1], n), circle(b[0], b[1], n), radial(n, up), detail > 1 ? shade : SKIN[0], { closed: true });
  }
  if (detail < 2) return;
  // Standing joints between the panels.
  const w = detail > 2 ? 0.16 : 0.3;
  for (const i of range(n)) {
    const a = (2 * Math.PI * i) / n,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const at = ([r, y], e) => [C[0] + (r + 0.07) * c - e * s, y, C[1] + (r + 0.07) * s + e * c];
    for (let k = 0; k + 1 < lines.length; k++) face(out, 'metal', [at(lines[k], -w / 2), at(lines[k], w / 2), at(lines[k + 1], w / 2), at(lines[k + 1], -w / 2)], [c, -(lines[k + 1][0] - lines[k][0]) / (lines[k + 1][1] - lines[k][1]), s], JOINT);
  }
  // Dark louvres above the foot, on the city side and the west side.
  const rAt = (y) => {
    const k = PROFILE.findIndex(([, Y]) => Y > y);
    const [a, b] = [PROFILE[k - 1], PROFILE[k]];
    return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
  };
  const strip = (i, y, Y, u0, u1) => {
    const p = (u, v) => {
      const a = (2 * Math.PI * (i + u)) / 72,
        r = rAt(v) + 0.12;
      return [C[0] + r * Math.cos(a), v, C[1] + r * Math.sin(a)];
    };
    face(out, 'glass', [p(u0, y), p(u1, y), p(u1, Y), p(u0, Y)], [Math.cos((2 * Math.PI * (i + 0.5)) / 72), 0.7, Math.sin((2 * Math.PI * (i + 0.5)) / 72)], SLOT);
  };
  for (const side of [0, 36]) {
    for (const i of [-6, -5, -2, -1, 0, 1, 4, 5]) strip(side + i, 27.1, 28.6, 0.02, 0.98);
    if (detail > 2) for (const i of [-7, 6]) strip(side + i, 23.6, 23.95, 0.05, 0.95);
  }
}

function lowerRing(out, detail) {
  const path = detail > 1 ? RING : detail ? RING.filter((_, i) => i % 2 === 0 || [1, 27, 39].includes(i)) : [0, 1, 4, 8, 12, 14, 17, 21, 24, 27, 30, 33, 37, 39, 42, 46, 49].map((i) => RING[i]);
  const TOP = 19.45,
    FOOT = 10.3;
  if (detail < 1) {
    extrude(out, 'metal', path, BASE, 18.8, SKIN[1], { topSlot: 'dome', topColor: ROOF });
    return;
  }
  // Metal wall flying over the recessed doors.
  const m = path.length;
  const wall = (i, y) => [path[i % m][0], y, path[i % m][1]];
  const dir = (i) => {
    const [a, b] = [path[i], path[(i + 1) % m]];
    const d = [b[1] - a[1], 0, a[0] - b[0]],
      c = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2];
    return d[0] * c[0] + d[2] * c[2] > 0 ? d : d.map((v) => -v);
  };
  skin(out, 'metal', range(m).map((i) => wall(i, FOOT)), range(m).map((i) => wall(i, TOP)), dir, (i) => (detail > 1 ? SKIN[(i * 5) % 6] : SKIN[1]), { closed: true });
  const inner = offset(path, -0.7, true);
  skin(out, 'metal', range(m).map((i) => wall(i, TOP)), inner.map(([x, z]) => [x, TOP, z]), UP, RIM, { closed: true });
  if (detail > 1) skin(out, 'metal', inner.map(([x, z]) => [x, TOP, z]), inner.map(([x, z]) => [x, 18.7, z]), (i) => dir(i).map((v) => -v), RIM, { closed: true });
  const hole = circle(114, 0, pick(detail, 0, 24, 48, 72)).map(([x, , z]) => [x, z]);
  cap(out, 'dome', inner, detail > 1 ? 18.75 : TOP - 0.02, ROOF, { holes: [hole] });
  // Doors in the shade under the wall.
  const back = offset(path, -4.5, true);
  sweep(out, 'glass', back, [[0, P - 0.4], [0, FOOT + 0.3]], DARK);
  if (detail > 1) skin(out, 'stone', range(m).map((i) => wall(i, FOOT)), back.map(([x, z]) => [x, FOOT, z]), DOWN, LANE, { closed: true });
  if (detail < 2) return;
  // Joints, 4.8 m apart, and the piers under them.
  let run = 0;
  const step = detail > 2 ? 4.8 : 9.6;
  range(m).forEach((i) => {
    const [a, b] = [path[i], path[(i + 1) % m]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      d = dir(i),
      dl = Math.hypot(d[0], d[2]),
      e = [d[0] / dl, d[2] / dl];
    for (let s = step - run; s < l; s += step) {
      const at = (q, y, k) => [a[0] + t[0] * (s + q) + e[0] * k, y, a[1] + t[1] * (s + q) + e[1] * k];
      face(out, 'metal', [at(-0.09, FOOT + 0.05, 0.07), at(0.09, FOOT + 0.05, 0.07), at(0.09, TOP - 0.05, 0.07), at(-0.09, TOP - 0.05, 0.07)], d, JOINT);
      if (detail > 2) {
        const q = [at(-0.5, 0, -2.2), at(0.5, 0, -2.2), at(0.5, 0, -4.6), at(-0.5, 0, -4.6)].map(([x, , z]) => [x, z]);
        extrude(out, 'stone', q, P - 0.3, FOOT + 0.05, EDGE, { top: false });
      }
    }
    run = (run + l) % step;
  });
  // Air handling units in the corners and along the roof.
  const units = [[-88, -88, 45], [-79, -95, 38], [-96, -76, 60], [86, -90, -45], [94, -80, -55], [77, -97, -38], [89, 91, 45], [80, 99, 35], [97, 80, 60], [-84, 90, -45], [-76, 97, -35], [-91, 80, -55]];
  for (const [x, z, a] of units) {
    const t = placed(out, { x, y: 18.7, z, turn: -a });
    block(t, 'dome', -2.8, -1.8, 2.8, 1.8, -0.2, 1.9, UNIT);
    if (detail > 2) block(t, 'dome', -2, -4.2, 1, -2.6, -0.2, 1.2, GUTTER);
  }
}

/** A solid platform with its paving. */
const slab = (out, ring, Y, color, wall = WALL) => extrude(out, 'stone', ring, BASE, Y, wall, { topSlot: 'stone', topColor: color });
const BULGE = [[139, -35], [139, -31], [154.5, -27], [163.4, -20.6], [172, -20.6], [172, 20.6], [167.8, 20.6], [154.8, 29.4], [139, 35]];
const PLAN = [[-107, -126.4], [111, -126.4], [111, -109], [128, -109], [128, -48], [132, -43], [136, -43], [136, -37], ...BULGE, [139, 47], [133, 47], [128, 52], [128, 112], [112, 112], [112, 129], [-107, 129], [-107, 112], [-123.5, 112], [-123.5, 40], [-135, 40], [-135, -37], [-123.5, -37], [-123.5, -109], [-107, -109]];

/** A low wall along an open line of plan points, `w` thick, from below the paving. */
function parapet(out, pts, y, h, w = 0.52, color = EDGE) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [((b[1] - a[1]) / l) * (w / 2), (-(b[0] - a[0]) / l) * (w / 2)];
    const at = (p, k, Y) => [p[0] + n[0] * k, Y, p[1] + n[1] * k];
    const [ya, yb] = [a[2] ?? y, b[2] ?? y];
    for (const k of [1, -1]) face(out, 'stone', [at(a, k, ya - 0.05), at(b, k, yb - 0.05), at(b, k, yb + h), at(a, k, ya + h)], [n[0] * k, 0, n[1] * k], color);
    face(out, 'stone', [at(a, 1, ya + h), at(b, 1, yb + h), at(b, -1, yb + h), at(a, -1, ya + h)], UP, color);
    const t = [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l];
    face(out, 'stone', [at(a, 1, ya - 0.05), at(a, -1, ya - 0.05), at(a, -1, ya + h), at(a, 1, ya + h)], t.map((v) => -v), color);
    face(out, 'stone', [at(b, 1, yb - 0.05), at(b, -1, yb - 0.05), at(b, -1, yb + h), at(b, 1, yb + h)], t, color);
  }
}

function podium(out, detail) {
  if (!detail) {
    extrude(out, 'stone', rect(-107, -126.4, 111, 129), BASE, P, WALL, { topColor: PLAZA });
    slab(out, rect(-220, -130, -106, 129), 6, DECK);
    slab(out, rect(110, -130, 206, 133), 5, DECK);
    slab(out, rect(-123.5, -109, -106, 112), P, PLAZA);
    slab(out, rect(110, -109, 128, 112), P, PLAZA);
    slab(out, rect(127, -31, 172, 31), P, PLAZA);
    return;
  }
  slab(out, PLAN, P, PLAZA);
  // West garage: an upper deck along the street, the main deck and the sunk lane beside the plaza.
  slab(out, rect(-220, -126, -184, 128.6), 7.5, DECK);
  slab(out, rect(-184.2, -126, -133, 128.6), 5.95, DECK);
  slab(out, rect(-220, -130.4, -96, -125.8), 4.4, LANE);
  slab(out, rect(-216, 128.4, -124, 134.8), 4.4, LANE);
  slab(out, rect(-133.2, -112, -122, -36), 4.45, LANE);
  slab(out, rect(-133.2, 39, -122, 115), 4.45, LANE);
  slab(out, rect(-133.2, -126, -106, -112), 5.2, DECK);
  slab(out, rect(-133.2, 111, -106, 128.6), 5.2, DECK);
  // East garage.
  slab(out, rect(137, -126, 174, 128.4), 5.95, DECK);
  slab(out, rect(173.8, -130.4, 206, -20.4), 4.5, DECK);
  slab(out, rect(173.8, 20.4, 206, 133.4), 4.5, DECK);
  slab(out, rect(100.5, -130.4, 177.2, -125.8), 4.4, LANE);
  slab(out, rect(110, 128.2, 174, 133.4), 4.4, LANE);
  slab(out, rect(127, -112, 137.2, -42), 4.45, LANE);
  slab(out, rect(127, 46, 137.2, 115), 4.45, LANE);
  slab(out, rect(110, -126, 137.2, -112), 5.2, DECK);
  slab(out, rect(110, 111, 137.2, 128.4), 5.2, DECK);
  // Service wing of the south side with four cooling towers.
  slab(out, rect(-123.5, 128.6, -78.4, 140.6), 6.2, LANE);
  slab(out, rect(-78.6, 128.6, -8, 134), 4.9, LANE);
  slab(out, rect(8, 128.6, 84, 134.3), 4.9, LANE);
  for (const [x, q] of [[-36, -28.4], [42.4, 49.9]]) {
    const n = pick(detail, 0, 3, 6, 12);
    for (const i of range(n)) slab(out, rect(x, 133.8 + (11 * i) / n, q, 133.8 + (11 * (i + 1)) / n + (i < n - 1 ? 0.05 : 0)), 4.9 * (1 - (i + 0.5) / n), PAVE);
  }
  const sides = pick(detail, 0, 8, 12, 24);
  for (const x of [-117.3, -106.7, -95.8, -85.2]) {
    lathe(out, 'metal', [x, 134.4], [[6, 4.6, 4.6], [10.9, 4.6, 4.6]], sides, UNIT, { capTop: detail < 2 });
    if (detail > 1) {
      const at = (r, y) => range(sides).map((i) => [x + r * Math.cos((2 * Math.PI * i) / sides), y, 134.4 + r * Math.sin((2 * Math.PI * i) / sides)]);
      skin(out, 'metal', at(4.6, 10.9), at(4.2, 10.9), UP, UNIT, { closed: true });
      for (const i of range(sides)) face(out, 'glass', [[x, 10.5, 134.4], at(4.2, 10.5)[i], at(4.2, 10.5)[(i + 1) % sides]], UP, DARK);
      for (const i of range(3)) block(placed(out, { x, y: 0, z: 134.4, turn: 60 * i }), 'metal', -4.1, -0.25, 4.1, 0.25, 10.45, 10.8, GUTTER);
    }
  }
  northRamp(out, detail);
  bridges(out, detail);
  cityStairs(out, detail);
  if (detail < 2) return;
  // Parapets of the plaza and the decks.
  const X = PLAN.length;
  const edge = (a, b) => {
    const r = [];
    for (let i = a; i !== b; i = (i + 1) % X) r.push(PLAN[i]);
    return [...r, PLAN[b]];
  };
  parapet(out, edge(1, 12), P, 1.1);
  parapet(out, edge(14, 21), P, 1.1);
  parapet(out, edge(23, 0), P, 1.1);
  parapet(out, [[-107, -126.2], [-25, -126.2]], P, 1.1);
  parapet(out, [[30, -126.2], [111, -126.2]], P, 1.1);
  parapet(out, [[-107, 128.8], [-8, 128.8]], P, 1.1);
  parapet(out, [[8, 128.8], [84.4, 128.8]], P, 1.1);
  parapet(out, [[102.6, 128.8], [112, 128.8]], P, 1.1);
  parapet(out, [[-184, -126], [-219.8, -126], [-219.8, 128.4], [-184, 128.4]], 7.5, 1);
  parapet(out, [[-184, 128.4], [-124, 128.4]], 5.95, 1.1);
  parapet(out, [[-184, -126], [-107.4, -126]], 5.95, 1.1);
  parapet(out, [[-184, -125], [-184, 128]], 7.5, 0.9);
  parapet(out, [[137, -126], [173.8, -126], [173.8, -23]], 5.95, 0.9);
  parapet(out, [[173.8, 23], [173.8, 128.2], [137, 128.2]], 5.95, 0.9);
  parapet(out, [[177.2, -130.2], [205.8, -130.2], [205.8, -20.6]], 4.5, 1);
  parapet(out, [[205.8, 20.6], [205.8, 133.2], [112, 133.2]], 4.5, 1);
  street(out, detail);
  // Rows of parking places.
  const bay = detail > 2 ? 5.4 : 10.8,
    s = detail > 2 ? 0.2 : 0.35;
  const rows = (x0, x1, z0, z1, y) => {
    for (let z = z0; z <= z1; z += bay) face(out, 'stone', [[x0, y + 0.06, z - s / 2], [x1, y + 0.06, z - s / 2], [x1, y + 0.06, z + s / 2], [x0, y + 0.06, z + s / 2]], UP, STALL);
  };
  for (const x of [-181, -164, -147]) rows(x, x + 10, -118, 120, 5.95);
  rows(-216, -206, -118, 120, 7.5);
  rows(-198, -188, -118, 120, 7.5);
  for (const [a, b] of [[-118, -46], [46, 120]]) {
    rows(140.5, 150, a, b, 5.95);
    rows(161, 171, a, b, 5.95);
    rows(177, 182, a, b, 4.5);
    rows(188, 198, a, b, 4.5);
  }
}

/** Dark bays under the garages' outer walls. */
function street(out, detail) {
  const runs = [[facade([-220, 0], [0, 1]), -130, 128, 2.7], [facade([0, -130.4], [-1, 0]), 97, 219, 2.7], [facade([0, -130.4], [-1, 0]), -205, -101, 2.7], [facade([0, 133.4], [1, 0]), 113, 205, 2.7], [facade([0, 134.8], [1, 0]), -215, -125, 2.7], [facade([0, 134.3], [1, 0]), 51, 84, 3.2], [facade([0, 134], [1, 0]), -77, -37, 3.2], [facade([0, -126.4], [-1, 0]), -99, -31, 5.2], [facade([0, -126.4], [-1, 0]), 26, 94, 5.2], [facade([206, 0], [0, -1]), -108, -24, 2.7], [facade([206, 0], [0, -1]), 24, 108, 2.7]];
  const w = detail > 2 ? 9 : 18;
  for (const [F, a, b, top] of runs) {
    const n = Math.max(1, Math.round((b - a) / w)),
      s = (b - a) / n;
    for (const i of range(n)) flat(out, 'glass', F, a + i * s + 0.5, a + (i + 1) * s - 0.5, 0.35, top, 0.1, i % 3 ? DARK : SLOT);
  }
}

/** The north stair down to Poydras Street, with a ramp to either side. */
function northRamp(out, detail) {
  const n = pick(detail, 0, 1, 4, 12);
  const [a, b] = [-126, -151];
  for (const i of range(n)) {
    const [u, v] = [i / n, (i + 1) / n],
      z0 = a + (b - a) * u,
      z1 = a + (b - a) * v - (i < n - 1 ? 0.02 : 0);
    const wL = (q) => -25 + 7 * q,
      wR = (q) => 29.5 - 7.5 * q;
    slab(out, [[wL(u), z0], [wR(u), z0], [wR(v), z1], [wL(v), z1]], P - 1.95 * (u + v) * 0.5, PAVE);
  }
  // The long ramp along the street, highest in the middle.
  const F = [[-66, -0.5], [2, 6.35], [70, -0.5]];
  for (const i of [0, 1]) {
    const [[x0, y0], [x1, y1]] = [F[i], F[i + 1]];
    face(out, 'stone', [[x0, y0, -150.8], [x1, y1, -150.8], [x1, y1, -160], [x0, y0, -160]], UP, PAVE);
    for (const [z, k] of [[-160, -1], [-150.8, 1]]) face(out, 'stone', [[x0, BASE, z], [x1, BASE, z], [x1, y1, z], [x0, y0, z]], [0, 0, k], WALL);
    if (detail > 1) parapet(out, [[x0 * 0.94, -159.8, y0 + 0.4], [x1, -159.8, y1]], 0, 1);
  }
  if (detail > 1) {
    parapet(out, [[-62, -151, -0.1], [-18, -151, 4.35]], 0, 1);
    parapet(out, [[22, -151, 4.35], [66, -151, -0.1]], 0, 1);
    parapet(out, [[-24.8, -126.2, P], [-17.8, -151, 5.65]], 0, 1);
    parapet(out, [[29.3, -126.2, P], [21.8, -151, 5.65]], 0, 1);
  }
}

/** Two bridges over the street to the arena's terrace. */
function bridges(out, detail) {
  const deck = (ring, y, Y, color = PAVE) => extrude(out, 'stone', ring, y, Y, EDGE, { bottom: true, topColor: color });
  const A = [[-7.9, 128.6], [7.8, 128.6], [7.6, 169.4], [-7.8, 169.6]],
    B = [[84.6, 128.6], [102, 128.6], [76.1, 168.8], [67.9, 184.6], [62.2, 177.8], [56.5, 172]];
  const T = [[-16.6, 169.8], [-7.8, 169.5], [7.6, 168.8], [20.7, 171.2], [56.5, 172], [62.2, 177.8], [67.9, 184.6], [87.1, 217.8], [86.9, 225.5], [71.1, 197.3], [46.7, 190.5], [14.8, 181.5], [-10.2, 174.5], [-14.6, 172.7]];
  deck(A, 6.4, 7.9);
  deck(B, 6.4, 7.9);
  deck(T, 6.6, 8.4);
  // The arena's glass lobby on the terrace.
  extrude(out, 'glass', [[15.4, 182.4], [19.7, 178.4], [33.9, 178.7], [45.6, 186.6], [46.9, 190.6]], 8.3, 12.8, rgb('5d7a80'), { topSlot: 'dome', topColor: UNIT });
  const post = (x, z, r = 0.9) => block(out, 'stone', x - r, z - r, x + r, z + r, BASE, 6.7, EDGE, { top: false });
  for (const [x, z] of [[-5, 146], [5, 146], [-5, 166], [5, 166], [80, 147], [70, 163], [87, 147], [76, 163], [30, 174], [48, 176], [-8, 171.8], [66, 186], [78, 206], [84, 218]]) post(x, z);
  if (detail < 2) return;
  parapet(out, [[-7.7, 128.6], [-7.6, 169.4], [-16.4, 169.9]], 7.9, 1.2);
  parapet(out, [[7.6, 128.6], [7.4, 169], [20.7, 171.4], [56.6, 172.2], [84.8, 128.6]], 7.9, 1.2);
  parapet(out, [[101.8, 128.6], [76, 168.6], [68, 184.8], [87, 217.8]], 7.9, 1.2);
}

/** The broad stairs and the two ramps on the city side. */
function cityStairs(out, detail) {
  const flight = (x0, x1, Y, y, n) => {
    for (const i of range(n)) slab(out, rect(x0 + ((x1 - x0) * i) / n, -13.4, x0 + ((x1 - x0) * (i + 1)) / n + (i < n - 1 ? 0.02 : 0), 14.6), Y + ((y - Y) * (i + 0.5)) / n, PAVE);
  };
  const n = pick(detail, 0, 2, 5, 14);
  flight(171.9, 180, P, 4.95, n);
  slab(out, rect(179.9, -13.4, 196.1, 14.6), 4.95, PAVE);
  flight(196, 201.1, 4.95, 3.2, n);
  slab(out, rect(201, -13.4, 204.1, 14.6), 3.2, PAVE);
  flight(204, 213.4, 3.2, 0, n);
  slab(out, rect(171.8, -4.5, 180.4, 6.6), P, PAVE);
  if (detail > 1) {
    parapet(out, [[172, -4.3], [180.2, -4.3], [180.2, 6.4], [172, 6.4]], P, 1.1);
    flat(out, 'glass', facade([180.4, 0], [0, -1]), -5.6, 3.6, 5.6, 7.3, 0.08, SLOT);
  }
  for (const [s, zi, zo] of [[1, 14.6, 20.6], [-1, -13.4, -20.6]]) {
    const [z0, z1] = [Math.min(zi, zo), Math.max(zi, zo)];
    const quad = (x0, y0, x1, y1) => {
      face(out, 'stone', [[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], UP, PAVE);
      for (const [z, k] of [[z0, -1], [z1, 1]]) face(out, 'stone', [[x0, BASE, z], [x1, BASE, z], [x1, y1, z], [x0, y0, z]], [0, 0, k], WALL);
    };
    quad(171.9, 7.4, 205.6, 5.5);
    slab(out, rect(205.5, z0, 210.4, z1), 5.5, PAVE);
    const L = [Math.max(20.4 * 1, 0) * s, 107 * s];
    face(out, 'stone', [[205.7, 5.5, L[0]], [210.4, 5.5, L[0]], [210.4, -0.4, L[1]], [205.7, -0.4, L[1]]], UP, PAVE);
    for (const [x, k] of [[205.7, -1], [210.4, 1]]) face(out, 'stone', [[x, BASE, L[0]], [x, BASE, L[1]], [x, -0.4, L[1]], [x, 5.5, L[0]]], [k, 0, 0], WALL);
    if (detail > 1) {
      parapet(out, [[172, zi, 7.4], [205.6, zi, 5.5], [210.2, zi, 5.5], [210.2, L[0], 5.5], [210.2, L[1] * 0.97, -0.2]], 0, 1.15);
      parapet(out, [[172, zo, 7.4], [205.6, zo, 5.5]], 0, 1.15);
    }
  }
}

function build(out, detail) {
  dome(out, detail);
  skirt(out, detail);
  lowerRing(out, detail);
  podium(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
