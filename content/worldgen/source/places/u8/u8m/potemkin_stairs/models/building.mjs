/**
 * The Potemkin Stairs in Odesa (Primorski Stairs, 1837-1841): 192 steps in ten flights with ten landings,
 * falling 27 m over 142 m from Prymorskyi Boulevard to the port, 12.5 m wide at the top and 21.7 m at the
 * foot; the granite side walls that step down with the flights, their cast-iron lamps, and at the top
 * Martos's bronze Duke of Richelieu (1828) on his pink granite pedestal.
 *
 * Frame (footprint.json): the middle of the stairs is the origin, +Z runs down to the port (northeast).
 * Y = 0 is the pavement at the foot. Flights and landings are the mapped ones; the lower ends of the side
 * walls stand in the slope. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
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
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.3 },
};

const TREAD = rgb('a39a8f'),
  RISER = rgb('867c72'),
  LANDING = rgb('b3b2ae'),
  WALL = rgb('a9abab'),
  COPING = rgb('c2c3c1'),
  JOINT = rgb('949696');
const PINK = rgb('b98a7a'),
  GREY = rgb('8d8a86'),
  BRONZE = rgb('4b574c'),
  IRON = rgb('26292b'),
  LAMP = rgb('dcd9c8');

const [TOP, LEN, PITCH, DROP] = [-60.9, 6.8, 13.5, 2.7];
const FOOT = TOP + PITCH * 9 + LEN;
/** Half the clear width of the steps at z. */
const half = (z) => 6.25 + (4.6 * (Math.max(TOP, z) - TOP)) / (FOOT - TOP);
/** Height of the landing above flight i, and of the walking surface at z. */
const level = (i) => DROP * (10 - i);
const surface = (z) => {
  if (z <= TOP) return level(0);
  if (z >= FOOT) return 0;
  const i = Math.floor((z - TOP) / PITCH);
  return level(i) - DROP * Math.min(1, (z - TOP - i * PITCH) / LEN);
};
const UP3 = [0, 1, 0];

/** The steps themselves: flights as risers and treads, landings between them. */
function flights(out, detail) {
  const n = pick(detail, 1, 1, 6, 19);
  const deck = (a, y, b, Y, color) => face(out, 'stone', [[-half(a), y, a], [half(a), y, a], [half(b), Y, b], [-half(b), Y, b]], UP3, color);
  for (const i of range(10)) {
    const a = TOP + PITCH * i,
      y = level(i);
    if (n === 1) deck(a, y, a + LEN, y - DROP, detail ? TREAD : TREAD);
    else
      for (const k of range(n)) {
        const z = a + (LEN * k) / n,
          Z = a + (LEN * (k + 1)) / n,
          [h, H] = [y - (DROP * k) / n, y - (DROP * (k + 1)) / n];
        face(out, 'stone', [[-half(z), H, z], [half(z), H, z], [half(z), h, z], [-half(z), h, z]], [0, 0, 1], RISER);
        deck(z, H, Z, H, TREAD);
      }
    if (i < 9) deck(a + LEN, y - DROP, a + PITCH, y - DROP, LANDING);
  }
  // Pavement at the head and at the foot.
  block(out, 'stone', -9.5, -69, 9.5, TOP, 24, level(0), LANDING);
  block(out, 'stone', -14.5, FOOT - 0.6, 14.5, 72.4, -1.4, 0.02, LANDING);
}

/** Side walls: a long block beside each landing and three shorter ones beside the flight. */
function walls(out, s, detail) {
  const W = 2;
  const blocks = [];
  if (!detail) for (const i of range(5)) blocks.push([i ? TOP + PITCH * 2 * i - 6 : -63, TOP + PITCH * 2 * (i + 1) - 6, level(2 * i) - 0.4]);
  else
    for (const i of range(10)) {
      const z = TOP + PITCH * i;
      blocks.push([i ? z - PITCH + LEN : -63.2, z + 1.7, level(i) + 0.55]);
      for (const k of [1, 2, 3]) blocks.push([z + 1.7 * k, z + 1.7 * (k + 1), level(i) + 0.55 - (k * DROP) / 4]);
    }
  if (detail) blocks.push([FOOT, FOOT + 1.6, 0.55]);
  const out1 = detail > 1 ? 0.07 : 0;
  for (const [j, [a, b, y]] of blocks.entries()) {
    const [ia, ib, oa, ob] = [half(a), half(b), half(a) + W, half(b) + W];
    const base = Math.min(surface(a), surface(b)) - (a > 40 ? 3.5 : 9),
      low = Math.min(surface(a), surface(b)) - 0.3;
    const P = (x, h, z) => [s * x, h, z];
    face(out, 'stone', [P(oa, base, a), P(ob, base, b), P(ob, y, b), P(oa, y, a)], [s, 0, 0], WALL);
    face(out, 'stone', [P(ia, low, a), P(ib, low, b), P(ib, y, b), P(ia, y, a)], [-s, 0, 0], WALL);
    face(out, 'stone', [P(ia - out1, y, a), P(oa + out1, y, a), P(ob + out1, y, b + out1), P(ib - out1, y, b + out1)], UP3, COPING);
    const next = blocks[j + 1] ? blocks[j + 1][2] - 0.3 : -1.4;
    face(out, 'stone', [P(ib, next, b), P(ob, next, b), P(ob, y, b), P(ib, y, b)], [0, 0, 1], WALL);
    if (!j) face(out, 'stone', [P(ia, y - 5, a), P(oa, y - 5, a), P(oa, y, a), P(ia, y, a)], [0, 0, -1], WALL);
    if (detail < 2) continue;
    // Coping edge, then block joints on both faces.
    const t = 0.14;
    face(out, 'stone', [P(oa + out1, y - t, a), P(ob + out1, y - t, b + out1), P(ob + out1, y, b + out1), P(oa + out1, y, a)], [s, 0, 0], COPING);
    face(out, 'stone', [P(ia - out1, y - t, a), P(ib - out1, y - t, b + out1), P(ib - out1, y, b + out1), P(ia - out1, y, a)], [-s, 0, 0], COPING);
    face(out, 'stone', [P(ib - out1, y - t, b + out1), P(ob + out1, y - t, b + out1), P(ob + out1, y, b + out1), P(ib - out1, y, b + out1)], [0, 0, 1], COPING);
    if (detail < 3) continue;
    face(out, 'stone', [P(oa, y - t, a), P(ob, y - t, b), P(ob + out1, y - t, b + out1), P(oa + out1, y - t, a)], DOWN, WALL);
    face(out, 'stone', [P(ia - out1, y - t, a), P(ib - out1, y - t, b + out1), P(ib, y - t, b), P(ia, y - t, a)], DOWN, WALL);
    for (const h of [1.05, 2.1, 3.15, 4.2, 5.25]) if (y - h > base + 0.3) face(out, 'stone', [P(oa + 0.03, y - h, a), P(ob + 0.03, y - h, b), P(ob + 0.03, y - h + 0.06, b), P(oa + 0.03, y - h + 0.06, a)], [s, 0, 0], JOINT);
    const m = Math.max(1, Math.round((b - a) / 1.75));
    for (const k of range(m)) {
      const z = a + ((b - a) * (k + 0.5)) / m,
        x = half(z) + W + 0.03;
      face(out, 'stone', [P(x, y - 4.2, z - 0.03), P(x, y - 4.2, z + 0.03), P(x, y - t, z + 0.03), P(x, y - t, z - 0.03)], [s, 0, 0], JOINT);
      face(out, 'stone', [P(half(z) - 0.03, low, z - 0.03), P(half(z) - 0.03, low, z + 0.03), P(half(z) - 0.03, y - t, z + 0.03), P(half(z) - 0.03, y - t, z - 0.03)], [-s, 0, 0], JOINT);
      if (m > 1 && k) face(out, 'stone', [P(half(z) + 0.02, y + 0.02, a + ((b - a) * k) / m - 0.03), P(half(z) + W - 0.02, y + 0.02, a + ((b - a) * k) / m - 0.03), P(half(z) + W - 0.02, y + 0.02, a + ((b - a) * k) / m + 0.03), P(half(z) + 0.02, y + 0.02, a + ((b - a) * k) / m + 0.03)], UP3, JOINT);
    }
  }
}

/** A cast-iron lamp on a wall block. */
function lamp(out, at, y, detail) {
  const n = pick(detail, 3, 3, 4, 8);
  if (detail < 2) return turned(out, 'metal', at, [[y, 0.16], [y + 4.6, 0.12]], n, IRON);
  turned(out, 'metal', at, detail > 2 ? [[y, 0.36], [y + 0.2, 0.36], [y + 0.25, 0.22], [y + 1, 0.2], [y + 1.1, 0.13], [y + 3.5, 0.08], [y + 3.55, 0.17], [y + 3.65, 0.17]] : [[y, 0.34], [y + 1.1, 0.16], [y + 3.65, 0.11]], n, IRON, { capTop: true });
  turned(out, 'metal', at, [[y + 3.65, 0.16], [y + 4.3, 0.32]], detail > 2 ? 6 : 4, LAMP, { capBottom: true });
  turned(out, 'metal', at, [[y + 4.3, 0.38], [y + 4.55, 0.12], [y + 4.8, 0.03]], detail > 2 ? 6 : 4, IRON, { capBottom: true });
}

/** The Duke of Richelieu in a toga, right arm stretched toward the sea. */
function duke(out, detail) {
  const at = [0, 0];
  const steps = detail > 1 ? [[2.9, 0], [2.55, 0.3], [2.2, 0.6]] : [[2.8, 0]];
  for (const [r, y] of steps) turned(out, 'stone', at, [[y ? y : -1.5, r], [y + (detail > 1 ? 0.3 : 0.9), r]], detail > 1 ? 8 : 4, GREY, { capTop: true, rotation: Math.PI / 8 });
  const h = 0.85;
  if (detail < 2) {
    block(out, 'stone', -h, -h, h, h, 0.8, 2.9, PINK);
    return turned(out, 'metal', at, [[2.9, 0.42], [5.1, 0.2]], 4, BRONZE, { capTop: true });
  }
  sweep(out, 'stone', rect(-h, -h, h, h), [[0.22, 0.9], [0.22, 1.1], [0.04, 1.25], [0, 1.3], [0, 2.6], [0.16, 2.72], [0.16, 2.86]], PINK);
  cap(out, 'stone', rect(-h - 0.16, -h - 0.16, h + 0.16, h + 0.16), 2.86, PINK);
  if (detail > 2) for (const F of sides(0, 0, h)) flat(out, 'metal', F, -0.55, 0.55, 1.5, 2.4, 0.05, BRONZE);
  const n = detail > 2 ? 10 : 6;
  block(out, 'metal', -0.42, -0.42, 0.42, 0.42, 2.86, 2.98, BRONZE);
  turned(out, 'metal', at, detail > 2 ? [[2.98, 0.36], [3.6, 0.3], [4.05, 0.33], [4.45, 0.35], [4.62, 0.2], [4.68, 0.1]] : [[2.98, 0.36], [4.45, 0.34], [4.68, 0.1]], n, BRONZE);
  turned(out, 'metal', at, [[4.66, 0.09], [4.74, 0.15], [4.9, 0.17], [5.05, 0.13], [5.1, 0.03]], n, BRONZE, { capTop: true });
  strut(out, 'metal', [0.3, 4.45, 0], [0.62, 4.05, 0.28], 0.16, BRONZE);
  strut(out, 'metal', [0.62, 4.05, 0.28], [0.78, 4.12, 0.75], 0.13, BRONZE);
  strut(out, 'metal', [-0.32, 4.45, 0], [-0.42, 3.85, 0.18], 0.17, BRONZE);
  if (detail > 2) {
    // Folds of the toga.
    for (const [x, z, y0, y1] of [[-0.2, 0.31, 3, 4.3], [0.02, 0.36, 3, 4.1], [0.22, 0.3, 3, 4.2], [-0.33, 0.1, 3, 4.2]]) strut(out, 'metal', [x, y0, z], [x * 0.7 - 0.05, y1, z * 0.92], 0.07, BRONZE);
    strut(out, 'metal', [0.28, 4.5, 0.12], [-0.34, 3.7, 0.2], 0.12, BRONZE);
  }
}

function build(out, detail) {
  flights(out, detail);
  for (const s of [-1, 1]) {
    walls(out, s, detail);
    if (!detail) continue;
    for (const i of range(10)) {
      const z = i ? TOP + PITCH * i - 3.2 : TOP - 0.6;
      lamp(out, [s * (half(z) + 1.2), z], level(i) + 0.55, detail);
    }
  }
  duke(placed(out, { x: -2, y: 26.7, z: -78.6, flip: true }), detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['metal', 'stone'] });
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
