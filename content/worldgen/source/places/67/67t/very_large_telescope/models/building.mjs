/**
 * The Very Large Telescope of the European Southern Observatory on Cerro Paranal, Chile (1998-2006): the summit cut off level at
 * 2635 m, four Unit Telescopes in rotating metal enclosures 29 m high, shown closed as by day, four small Auxiliary Telescopes
 * in white shells on rails, the paved tracks and stations of the interferometer with its laboratory, the VLT Survey Telescope at the
 * north end and the control building on the terrace below the edge.
 *
 * Frame (footprint.json): +X east, -Z north, Y = 0 the levelled summit (2635 m); paving stands 0.3-0.5 m higher.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  tower,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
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
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });
export const surfaces = {
  metal: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.5 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const SILVER = rgb('b3b4b2'),
  SHEET = rgb('c4c5c3'),
  ROOF = rgb('c3c7cb'),
  DOOR = rgb('a5a7a7');
const DRUM = rgb('d0cfca'),
  FIN = rgb('a9a9a6'),
  SHELL = rgb('e6e6e3'),
  CART = rgb('c9ccce'),
  WALL = rgb('dcdad4');
const SLAB = rgb('aeaca6'),
  TRACK = rgb('b9b7b1'),
  PAD = rgb('c3c1bb'),
  CURB = rgb('c9c7c0'),
  LID = rgb('8f8d88');
const BLUE = rgb('27455c'),
  GAP = rgb('23262a'),
  LOUVRE = rgb('5e6468'),
  GLASS = rgb('2c3a46'),
  YELLOW = rgb('b98a1c'),
  RED = rgb('9b3527');

// ------------------------------------------------------------------------------------ the telescopes

/** Plan of the rotating part, front to back on the +X side: the flat front, its chamfer, then facets on a circle. */
const HALF = [
  [9, 12.6],
  [12.6, 7.4],
  [13.7, 1.4],
  [13.4, -4.4],
  [11, -9],
  [6.8, -12.3],
  [0, -13.7],
];
/** Height of the roof over depth: the slope behind the front, the ridge, the gentle fall to the back. */
const roofAt = (z) => (z > 1.4 ? 28.4 - ((z - 1.4) / 11.2) * 5.4 : 28.4 - ((1.4 - z) / 15.1) * 1.8);

/** One Unit Telescope enclosure with its front (the closed slit doors) toward +Z. */
function enclosure(out, detail, { legs = true } = {}) {
  const half = detail > 0 ? HALF : [HALF[0], HALF[2], HALF[4], HALF[6]];
  const plan = [...half.slice(0, -1), half.at(-1), ...half.slice(0, -1).map(([x, z]) => [-x, z]).reverse()];
  const LOW = 11.4;
  plan.forEach((p, i) => {
    const q = plan[(i + 1) % plan.length];
    const mid = [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2 + 0.01];
    face(out, 'metal', [[p[0], LOW, p[1]], [q[0], LOW, q[1]], [q[0], roofAt(q[1]), q[1]], [p[0], roofAt(p[1]), p[1]]], mid, i % 2 ? SILVER : SHEET);
  });
  // The roof: a slope and a gentle fall, meeting at the ridge.
  const at = ([x, z]) => [x, roofAt(z), z];
  const w = half.find(([, z]) => Math.abs(z - 1.4) < 0.01)[0];
  const front = half.filter(([, z]) => z > 1.41),
    back = half.filter(([, z]) => z < 1.39 && z > -13.6);
  const mirror = (l) => l.map(([x, z]) => [-x, z]).reverse();
  face(out, 'metal', [...front, [w, 1.4], [-w, 1.4], ...mirror(front)].map(at), UP, ROOF);
  face(out, 'metal', [[w, 1.4], ...back, [0, -13.7], ...mirror(back), [-w, 1.4]].map(at), UP, SHEET);
  // The underside where the box hangs over the drum.
  if (detail > 0) cap(out, 'metal', plan, LOW, FIN, { down: true });
  // The drum with its girder.
  const n = pick(detail, 8, 12, 24, 36);
  lathe(out, 'white', [0, 0], [[legs ? 4.2 : -0.6, 12.9, 12.9], [10.2, 12.9, 12.9]], n, DRUM, { capTop: false });
  if (detail > 1) lathe(out, 'dark', [0, 0], [[10.2, 12.6, 12.6], [LOW, 12.6, 12.6]], n, GAP, { capTop: false });
  else lathe(out, 'white', [0, 0], [[10.2, 12.9, 12.9], [LOW, 12.9, 12.9]], n, DRUM, { capTop: false });
  if (detail > 1) lathe(out, 'white', [0, 0], [[10.2, 12.9, 12.9], [10.2, 12.5, 12.5]], n, DRUM, { capTop: false });
  // The doors: two leaves drawn together over the slit, up the front and over the roof.
  const d = 4.7,
    lift = 1.1;
  const path = [[13.6, LOW - 0.1], [13.6, roofAt(12.6) + 1.3], [1.4, 28.4 + lift], [-5.6, roofAt(-5.6) + lift]];
  for (let i = 0; i + 1 < path.length; i++) {
    const [z, y] = path[i],
      [Z, Y] = path[i + 1];
    face(out, 'metal', [[-d, y, z], [d, y, z], [d, Y, Z], [-d, Y, Z]], [0, Z - z ? Math.abs(Z - z) : 0, Z - z ? 0 : 1], i ? ROOF : DOOR);
  }
  const [ez, ey] = path[3];
  face(out, 'metal', [[-d, ey - lift, ez], [d, ey - lift, ez], [d, ey, ez], [-d, ey, ez]], [0, 0, -1], SHEET);
  for (const s of [-1, 1]) {
    face(out, 'metal', [[s * d, LOW - 0.1, 12.6], [s * d, LOW - 0.1, 13.6], [s * d, path[1][1], 13.6], [s * d, roofAt(12.6), 12.6]], [s, 0, 0], DOOR);
    face(out, 'metal', [[s * d, roofAt(12.6), 12.6], [s * d, path[1][1], 13.6], [s * d, path[2][1], 1.4], [s * d, 28.4, 1.4]], [s, 0, 0], SILVER);
    face(out, 'metal', [[s * d, 28.4, 1.4], [s * d, path[2][1], 1.4], [s * d, ey, ez], [s * d, ey - lift, ez]], [s, 0, 0], SILVER);
  }
  if (detail < 1) return;
  if (detail > 1) {
    // Joints: one round the box at half height, upright ones on the drum.
    for (let i = 0; i < plan.length; i++) {
      const p = plan[i],
        q = plan[(i + 1) % plan.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const G = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
      const K = G.normal[0] * p[0] + G.normal[1] * p[1] > 0 ? G : facade(q, [(p[0] - q[0]) / l, (p[1] - q[1]) / l]);
      flat(out, 'dark', K, 0, l, 17.4, 17.6, 0.05, LOUVRE);
    }
    if (detail > 2)
      for (const G of faces([0, 0], 12.9, 36)) flat(out, 'dark', G, -0.06, 0.06, legs ? 4.3 : 0.4, 10.1, 0.05, LOUVRE);
  }
  // The girder the doors run on, and the seam between them.
  const F = facade([0, 12.6], [1, 0]);
  stud(out, 'dark', F, -10.4, 10.4, LOW - 1, LOW - 0.1, -1.5, 1.35, BLUE, { bottom: true });
  if (detail > 1) flat(out, 'dark', F, -0.12, 0.12, LOW + 0.2, path[1][1] - 0.1, 1.08, GAP);
  if (detail > 1) {
    // Louvred windows on both flanks, in two rows.
    for (const s of [-1, 1])
      for (const [a, b] of [[HALF[2], HALF[3]], [HALF[3], HALF[4]]]) {
        const [p, q] = s > 0 ? [a, b] : [b, a];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const G = facade([s * p[0], p[1]], [(s * (q[0] - p[0])) / l, (q[1] - p[1]) / l]);
        for (const y of [14.2, 19.6])
          for (const k of [0.27, 0.73])
            for (const up of detail > 2 ? [0, 1.35] : [0]) flat(out, 'dark', G, l * k - 1, l * k + 1, y + up, y + up + (detail > 2 ? 1.05 : 2.4), 0.08, LOUVRE);
      }
    // The rails of the doors on the roof.
    for (const s of [-1, 1])
      for (const [z, L] of [[7.4, 4], [-3.4, 4.6]]) {
        const y = roofAt(z);
        stud(out, 'dark', facade([s * (d + L / 2 + 0.1), z], [1, 0]), -L / 2, L / 2, y - 0.2, y + 0.45, -0.2, 0.2, GAP);
      }
  }
  if (!legs) return;
  // The open foot: fins round a recessed wall, the blue skirt, the entrance block.
  lathe(out, 'dark', [0, 0], [[-0.6, 10.9, 10.9], [4.2, 10.9, 10.9]], pick(detail, 8, 12, 16, 24), GAP, { capTop: false });
  if (detail > 1) lathe(out, 'white', [0, 0], [[4.2, 10.9, 10.9], [4.2, 12.9, 12.9]], n, FIN, { capTop: false });
  if (detail > 0) lathe(out, 'dark', [0, 0], [[-0.6, 13.2, 13.2], [0.5, 13.2, 13.2], [1.5, 10.9, 10.9]], n, BLUE, { capTop: false });
  if (detail < 2) return;
  for (const i of range(16)) {
    const a = ((i + 0.5) / 16) * 2 * Math.PI,
      c = Math.cos(a),
      s = Math.sin(a);
    if (a > 5.1 && a < 5.9) continue;
    const G = facade([c * 13 + s * 0.3, s * 13 - c * 0.3], [-s, c]);
    const G2 = facade([c * 13 + s * 0.3, s * 13 - c * 0.3], [s, -c]);
    const Q = G.normal[0] * c + G.normal[1] * s > 0 ? [G, 0, 0.6] : [G2, -0.6, 0];
    stud(out, 'white', Q[0], Q[1], Q[2], 0.2, 4.2, -2, 0.02, FIN, { top: false });
  }
  const E = facade([12.9 * Math.cos(5.5), 12.9 * Math.sin(5.5)], [Math.sin(5.5), -Math.cos(5.5)]);
  const E2 = E.normal[0] * Math.cos(5.5) + E.normal[1] * Math.sin(5.5) > 0 ? E : facade([12.9 * Math.cos(5.5), 12.9 * Math.sin(5.5)], [-Math.sin(5.5), Math.cos(5.5)]);
  stud(out, 'white', E2, -4.4, 4.4, -0.6, 5, -3, 0.5, DRUM);
  flat(out, 'dark', E2, -2.4, 1.2, 0.35, 4, 0.58, BLUE);
}

/** An Auxiliary Telescope: a white shell of 1.8 m optics on its transporter. */
function auxiliary(out, [x, z], turn, y, detail) {
  const o = placed(out, { x, y, z, turn });
  const n = pick(detail, 5, 8, 12, 20);
  const shell = [[1.3, 1.5], [1.9, 1.85], [3, 2.15], [4, 2.25], [5, 1.95], [5.7, 1.35], [6.1, 0.55]];
  turned(o, 'white', [0, 0], detail > 1 ? shell : [shell[0], shell[3], shell[5]], n, SHELL, { capTop: true });
  block(o, 'white', -2.1, -1.5, 2.1, 1.5, 0, 1.5, CART);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    block(o, 'white', s * 2.5 - 0.35, -1.2, s * 2.5 + 0.35, 1.2, 0, 2.5, SHELL);
    if (detail > 2) block(o, 'dark', s * 1.1 - 0.4, 1.5, s * 1.1 + 0.4, 1.62, 0.3, 1.2, GAP);
  }
  if (detail > 2) turned(o, 'dark', [0, 0], [[4.02, 2.2], [4.02, 2.32], [4.2, 2.3]], n, LOUVRE);
}

// ------------------------------------------------------------------------------------ paving

/** The apron between the telescopes, as mapped (its bays round the enclosures drawn straighter). */
const APRON = [
  [29.9, -90.4], [40.6, -98.5], [43.8, -93.7], [46.1, -90.1], [50.4, -87.9], [58.9, -58.8], [78.7, -44.9], [83.1, -41.6], [78.9, -36.2], [73.9, -40], [64.9, -43.6], [55.2, -41],
  [51.9, -34], [44.2, -30.2], [39.6, -24.8], [33.5, -32.1], [31.9, -32.8], [30.3, -32.3], [30.4, -30.2], [39.5, -2.5], [40.9, -1], [44.1, -0.7], [61.5, -6.1], [64.5, 2.4], [46.8, 7.5], [44.7, 9.3],
  [44.4, 11.6], [50, 26.4], [40.9, 29.2], [39.6, 26], [25.3, 30.4], [17.9, 9.3], [9.4, 12.3], [-0.8, 15.7], [1.1, 21.3], [-10.3, 25], [-8.3, 30.8], [-39, 40.6], [-43.4, 34], [-50.9, 29.6], [-59.2, 30.2], [-59.4, 28.3],
  [-45.4, 0], [-45.2, -4.1], [-40.4, -12], [-31.6, -15.2], [-26.3, -13.8], [-14.6, -35.4], [-14.7, -41.6], [-9.9, -49.6], [5.6, -67.9], [11.2, -69.1], [9.8, -73.8], [17.8, -80.5], [19.6, -74.2], [26.9, -82.8],
];
/** Tracks of the auxiliary telescopes: from, to, width. */
const TRACKS = [
  [[76, 39.5], [-60.4, 87], 9.5, 0.42],
  [[84, 20.8], [-65.1, 69.9], 5.4, 0.36],
  [[49.4, 84.6], [36.6, 50.2], 5, 0.48],
  [[-13.4, 56.6], [-17, 72], 4.6, 0.48],
  [[25.2, 41], [31, 57], 4.6, 0.48],
  [[70.9, 91.2], [13.5, -71.4], 5.2, 0.54],
  [[-36.3, 127.4], [-55, 74], 5.4, 0.48],
  [[-13.8, 119.3], [-32.8, 64], 5, 0.48],
  [[20.8, 121.9], [-12.1, 32], 5, 0.54],
  [[-34, 110.6], [-47.6, 73], 5.4, 0.54],
  [[-56.1, 98.6], [-63.4, 78.6], 5.4, 0.54],
];
/** A slab along a line: its top and its four edges. */
function slab(out, [x, z], [X, Z], w, y, color, detail, low = -0.8) {
  const l = Math.hypot(X - x, Z - z),
    u = [(X - x) / l, (Z - z) / l];
  const F = facade([x, z], u);
  const P = (a, h, d) => F.P(a, h, d);
  face(out, 'paving', [P(0, y, -w / 2), P(l, y, -w / 2), P(l, y, w / 2), P(0, y, w / 2)], UP, color);
  if (detail < 2) return;
  for (const [a, b] of [[[0, w / 2], [l, w / 2]], [[l, -w / 2], [0, -w / 2]], [[l, w / 2], [l, -w / 2]], [[0, -w / 2], [0, w / 2]]]) {
    const m = P((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2),
      c = P(l / 2, 0, 0);
    face(out, 'paving', [P(a[0], low, a[1]), P(b[0], low, b[1]), P(b[0], y, b[1]), P(a[0], y, a[1])], [m[0] - c[0], 0, m[2] - c[2]], color);
  }
}
/** Unit vectors along and across the main track. */
const ALONG = [0.9443, -0.329],
  ACROSS = [0.329, 0.9443];
const on = (s, t) => [76 - ALONG[0] * s + ACROSS[0] * t, 39.5 - ALONG[1] * s + ACROSS[1] * t];

function paving(out, detail) {
  cap(out, 'paving', APRON, 0.3, SLAB);
  if (detail > 1) sweep(out, 'paving', outwardRing(APRON), [[0, -0.8], [0, 0.3]], SLAB);
  for (const [a, b, w, y] of TRACKS) slab(out, a, b, w, y, w > 9 ? PAD : TRACK, detail);
  // Station pads at the ends of the tracks.
  const pads = [[70.9, 91.2, 11, 9], [49.4, 84.6, 11, 7], [20.8, 121.9, 13, 9], [-13.8, 119.3, 12, 7], [63.6, 70.6, 10, 6], [-22.6, 96, 10, 6]];
  for (const [x, z, w, l] of detail > 0 ? pads : []) slab(out, [x + ACROSS[0] * 3, z + ACROSS[1] * 3], [x - ACROSS[0] * (l - 3), z - ACROSS[1] * (l - 3)], w, 0.6, PAD, detail);
  if (detail < 2) return;
  // Rings round the enclosures on gravel.
  for (const [x, z] of [[-54.2, 44], [52.8, -19.4]]) lathe(out, 'paving', [x, z], [[-0.6, 14.9, 14.9], [0.5, 14.9, 14.9], [0.5, 14.1, 14.1]], detail > 2 ? 36 : 20, CURB, { capTop: false });
  // The lids of the stations.
  const lids = [];
  for (const s of [6, 14, 22, 38, 50, 62, 80, 88, 96, 104, 112, 120, 128, 136]) lids.push([...on(s, s % 4 ? 2.2 : -2.2), 0.42]);
  for (const [x, z] of [[-36.9, 125.7], [-42.6, 109.6], [-47.6, 95.2], [-34.6, 108.9], [-38, 99.6], [-13.8, 119.3], [-22.6, 96], [63.6, 70.6], [-3.6, 55.2]]) lids.push([x, z, 0.6]);
  for (const [x, z, y] of lids) lathe(out, 'dark', [x, z], [[y - 0.1, 1.15, 1.15], [y + 0.09, 1.15, 1.15]], detail > 2 ? 12 : 6, LID, { capTop: true });
}

// ------------------------------------------------------------------------------------ the buildings

const LAB = [[-0.8, 15.7], [9.4, 12.3], [15.6, 30.6], [19.8, 29.1], [22.5, 36.9], [-3.3, 45.5], [-8.3, 30.8], [-10.3, 25], [1.1, 21.3]];
const CONTROL = [[-102.4, 78.5], [-102.1, 103.1], [-99.9, 106.5], [-96.7, 111.9], [-93.1, 115.4], [-67.2, 135], [-60.8, 125.9], [-83.2, 105.4], [-86.9, 101.8], [-88.1, 98.6], [-88.3, 78.3]];

function laboratory(out, detail) {
  const ring = outwardRing(LAB);
  extrude(out, 'white', ring, -0.8, 4.6, WALL);
  cap(out, 'metal', ring, detail > 1 ? 4.3 : 4.6, ROOF);
  if (detail < 2) return;
  sweep(out, 'white', ring, [[0, 4.6], [-0.4, 4.6], [-0.4, 4.3]], WALL);
  // The sunken light court of the roof and the plant on it.
  const o = placed(out, { x: 5, z: 26, turn: 18.4 });
  block(o, 'dark', -7.4, 5.5, 8.4, 5.9, 4.3, 4.75, LOUVRE);
  block(o, 'white', -4.6, 9, -1, 11.6, 4.3, 5.8, WALL);
  block(o, 'white', 3, 8.4, 5, 10, 4.3, 5.5, WALL);
}

function control(out, detail) {
  const ring = outwardRing(CONTROL);
  extrude(out, 'white', ring, -11, 3.2, WALL);
  cap(out, 'metal', ring, detail > 1 ? 2.8 : 3.2, ROOF);
  if (detail < 1) return;
  if (detail > 1) sweep(out, 'white', ring, [[0, 3.2], [-0.4, 3.2], [-0.4, 2.8]], WALL);
  // Bands of windows on the ocean side and the south end.
  for (let i = 0; i < 6; i++) {
    const p = CONTROL[i],
      q = CONTROL[i + 1];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let F = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
    const mid = [(p[0] + q[0]) / 2 + 78, (p[1] + q[1]) / 2 - 104];
    let sign = 1;
    if (F.normal[0] * mid[0] + F.normal[1] * mid[1] < 0) {
      F = facade(q, [(p[0] - q[0]) / l, (p[1] - q[1]) / l]);
      sign = -1;
    }
    if (l < 3 && detail < 2) continue;
    const m = Math.max(1, Math.round(l / 3.2));
    for (const y of [-5.6, -1.4]) {
      if (detail === 1) flat(out, 'dark', F, 0.6, l - 0.6, y, y + 1.5, 0.12, GLASS);
      else for (const k of range(m)) flat(out, 'dark', F, (l * (k + 0.16)) / m, (l * (k + 0.84)) / m, y, y + 1.5, 0.08, GLASS);
    }
    if (sign && detail > 2 && l > 6) flat(out, 'dark', F, l * 0.45, l * 0.45 + 2.2, -8, -5.8 - 0.1, 0.08, BLUE);
  }
}

/** The weather mast, the crane at the third telescope, huts. */
function yard(out, detail) {
  const tower = (x, z, h, r, n) => {
    for (const i of range(n)) lathe(out, i % 2 ? 'white' : 'dark', [x, z], [[(h * i) / n - (i ? 0 : 0.8), r, r], [(h * (i + 1)) / n, r, r]], 4, i % 2 ? SHELL : RED, { capTop: i === n - 1 });
  };
  tower(46.2, -115, 28, pick(detail, 0.6, 0.6, 0.5, 0.45), pick(detail, 1, 3, 7, 7));
  if (detail < 1) return;
  for (const [x, z, w, d, h] of [[75.9, -114.6, 6.4, 3.2, 2.8], [58.4, -119.3, 3.4, 3.4, 2.6], [31.7, -117.2, 3.4, 2.4, 2.6], [86.5, -100.2, 2.8, 2.8, 3]]) block(out, 'white', x - w / 2, z - d / 2, x + w / 2, z + d / 2, -2.4, h, SHELL);
  for (const [x, z, w, d, h] of [[-105, 71.6, 3.6, 3.6, 2.8], [-98, 65.2, 7.2, 9.6, 3]]) block(placed(out, { x, z, turn: 45 }), 'white', -w / 2, -d / 2, w / 2, d / 2, -3, h, WALL);
  const o = placed(out, { x: 21, z: -46, turn: 20 });
  for (const s of [-1, 1]) for (const k of [-1, 1]) block(o, 'dark', s * 5 - 0.35, k * 2.2 - 0.35, s * 5 + 0.35, k * 2.2 + 0.35, 0, 6.6, YELLOW, { top: false });
  for (const k of [-1, 1]) block(o, 'dark', -5.6, k * 2.2 - 0.45, 5.6, k * 2.2 + 0.45, 6.6, 7.6, YELLOW, { bottom: true });
  block(o, 'dark', -0.9, -1.75, 0.9, 1.75, 6.7, 7.5, YELLOW, { bottom: true });
}

// ------------------------------------------------------------------------------------ the whole

/** The four Unit Telescopes: Antu, Kueyen, Melipal, Yepun, and the way each is turned. */
const UNITS = [
  [-54.2, 44, 45],
  [-31.9, -0.9, -5],
  [-1.2, -38.6, 40],
  [52.8, -19.4, -35],
];
const SMALL = [
  [49.4, 84.6, 0.6],
  [-32.1, 68.9, 0.48],
  [26.4, 47.3, 0.48],
  [20.9, 121.9, 0.6],
];

function whole(out, detail) {
  for (const [x, z, turn] of UNITS) enclosure(placed(out, { x, y: 0.3, z, turn }), detail);
  // The survey telescope is a sister of the big ones at little more than half their size, on a closed drum.
  const s = 0.575;
  const v = placed(out, { x: 52, y: 0.2, z: -96.8, turn: -40 });
  enclosure(scaled(v, s), detail === 3 ? 2 : detail, { legs: false });
  SMALL.forEach(([x, z, y], i) => auxiliary(out, [x, z], 18 + i * 47, y, detail));
  paving(out, detail);
  laboratory(out, detail);
  control(out, detail);
  yard(out, detail);
}
/** Draws at another size about the origin. */
function scaled(out, k) {
  const q = (p) => p.map((v) => v * k),
    m = (l) => l.map(q);
  return {
    addQuad: (slot, ref, p, n, uv, color) => out.addQuad(slot, ref, m(p), n, uv, color),
    addTriangle: (slot, ref, p, n, uv, color) => out.addTriangle(slot, ref, m(p), n, uv, color),
    addConvexPolygon: (slot, ref, p, n, uv, color) => out.addConvexPolygon(slot, ref, m(p), n, uv, color),
    addCap: (slot, ref, outer, holes, height, n, uv, color) => out.addCap(slot, ref, m(outer), holes.map(m), (p) => height([p[0] / k, p[1] / k]) * k, n, uv, color),
  };
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['dark', 'white', 'metal', 'paving'];
const level = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over });
export const buildSkyline = level(raw.skyline, 1000);
export const buildDistrict = level(raw.district, 4000);
export const buildStreet = level(raw.street, 16000);
export const buildCloseup = level(raw.closeup, 64000);
