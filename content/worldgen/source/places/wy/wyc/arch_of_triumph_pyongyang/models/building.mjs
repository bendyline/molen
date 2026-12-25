/**
 * The Arch of Triumph in Pyongyang (1982): white granite, 60 m high and 50 m wide, over the road at the foot of Moran
 * Hill. Four piers with pairs of flat pilasters on broad plinths, a tall vault on every side framed by a band of carved
 * flowers, a cornice that steps round the piers, and over it an attic with corner posts, brackets and rafters in the
 * manner of a Korean hall under three stepped flat roofs.
 *
 * Frame (footprint.json): origin in the middle of the crossing on the ground, +X east, +Z south; the road runs along Z.
 * The arch is the same on opposite sides, so most parts are drawn for one side and set round the four walls: `WALL[0]`
 * looks south, `WALL[1]` east, then north and west; the wide sides are 0 and 2. One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 *
 * The bronze groups in the niches, the bronze plaques, the carved text and the carved mountain are works in copyright
 * and are left out: the niches hold their empty stands and the panels are plain.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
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
/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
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
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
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

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.85 },
  bronze: { slot: 'door', graph: 'metal_painted', roughness: 0.55, metallic: 0.35 },
};
const STONE = rgb('c9ccc9'),
  LIGHT = rgb('d5d7d3'),
  CARVED = rgb('b4b7b3'),
  JOINT = rgb('a3a7a4'),
  SOFFIT = rgb('d2d1c8'),
  BRONZE = rgb('4c423a'),
  GOLD = rgb('b58a49');

/** Half the wall planes; the wide sides lie at 16.8 m, the narrow ones at 23.6 m. */
const [WX, WZ] = [23.6, 16.8];
const WALL = sides(0, 0, WX, WZ);
/** The openings: half the width, height where the round begins. The wide vault runs through; the narrow ones stop. */
const OPEN = [[9.1, 17.7, 11], [6.4, 20.4, 8]];
const DOOR = [5.2, 13.4]; // from the narrow sides into the road
const INNER = 17; // where the narrow vaults end
/** Pilasters along the wide and the narrow walls. */
const PIL = [[12.2, 16.2, 1.25], [9.9, 13.7, 1.2]];
const FOOT = [2.8, 4.2],
  HEAD = 27.9;
const ROOF = [[32.4, 24.2, 43.9, 47.2], [25.1, 20.9, 51, 54.1], [21.4, 17.3, 56.5, 60]];

/** The four quarters: calls `draw` with a box maker that takes positive numbers. */
function quarters(out, draw) {
  for (const s of [1, -1])
    for (const t of [1, -1]) draw((slot, x0, z0, x1, z1, y, Y, color, o) => block(out, slot, Math.min(s * x0, s * x1), Math.min(t * z0, t * z1), Math.max(s * x0, s * x1), Math.max(t * z0, t * z1), y, Y, color, o));
}
/** Both halves of a wall. */
const mirror = (draw) => [-1, 1].forEach((s) => draw((a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], s));

/** A square roof slab whose edge leans out a little, with its underside. */
function slab(out, detail, [hx, hz, y, Y], neck) {
  const ring = outwardRing(rect(-hx, -hz, hx, hz));
  const lean = 0.28;
  sweep(out, 'trim', ring, [[-lean, y], [-lean, y + 0.4], [0, Y]], STONE);
  cap(out, 'stone', offset(ring, 0), Y, CARVED);
  cap(out, 'trim', offset(ring, -lean), y, SOFFIT, { holes: neck ? [rect(-neck[0], -neck[1], neck[0], neck[1])] : [], down: true });
  if (detail < 2) return;
  // A light fillet along the foot of the edge, and the joints of its slabs.
  sweep(out, 'trim', ring, [[-lean, y - 0.02], [0.02, y - 0.02], [0.04, y + 0.36], [-lean, y + 0.36]], LIGHT);
  for (const F of sides(0, 0, hx, hz)) {
    const half = Math.abs(F.normal[0]) > 0.5 ? hz : hx;
    const n = Math.round((half * 2) / (detail === 3 ? 2.05 : 4.1));
    for (let i = 1; i < n; i++) {
      const u = -half + (2 * half * i) / n;
      quad4(out, 'trim', F.P(u - 0.06, y + 0.42, 0.06 - lean), F.P(u + 0.06, y + 0.42, 0.06 - lean), F.P(u + 0.06, Y - 0.02, 0.05), F.P(u - 0.06, Y - 0.02, 0.05), JOINT);
    }
  }
}

function roofs(out, detail) {
  const [low, mid, high] = ROOF;
  slab(out, detail, low, detail > 1 ? [28.7, 20.5] : null);
  slab(out, detail, mid, null);
  slab(out, detail, high, null);
  for (const [hx, hz, y, Y] of [[19.2, 15.2, low[3], mid[2]], [15.6, 11.6, mid[3], high[2]]]) {
    block(out, 'stone', -hx, -hz, hx, hz, y - 0.1, Y, CARVED, { top: false });
    if (detail < 2) continue;
    sides(0, 0, hx, hz).forEach((F, k) => {
      const half = k % 2 ? hz : hx,
        n = Math.round((half * 2) / 4.4);
      for (const i of range(n + 1)) {
        const u = -half + (2 * half * i) / n;
        stud(out, 'trim', F, Math.max(-half, u - 0.55), Math.min(half, u + 0.55), y - 0.1, Y, 0, 0.5, STONE, { top: false });
      }
      stud(out, 'trim', F, -half - 0.6, half + 0.6, Y - 0.55, Y, 0, 0.6, STONE, { top: false, bottom: true });
    });
  }
  if (detail < 2) return;
  // The raised field of the great soffit and its rafters, which run square to the edge as far as the hips.
  const [y, Y] = [low[2], 44.75];
  const field = outwardRing(rect(-28.7, -20.5, 28.7, 20.5));
  wallRun(out, 'trim', [...field, field[0]].reverse(), y, Y, SOFFIT);
  cap(out, 'trim', field, Y, CARVED, { down: true });
  const step = detail === 3 ? 1.4 : 2.8;
  WALL.forEach((F, k) => {
    const [half, reach, far] = k % 2 ? [WZ, 20.5, 28.7 - WX] : [WX, 28.7, 20.5 - WZ];
    const n = Math.floor((reach - 0.6) / step);
    for (let i = -n; i <= n; i++) {
      const u = i * step,
        from = Math.max(0, ((Math.abs(u) - half) / (reach - half)) * far);
      stud(out, 'trim', F, u - 0.27, u + 0.27, y + 0.08, Y, from, far, STONE, { bottom: true, top: false, ends: detail > 2 });
    }
  });
  // Hip beams over the corners.
  for (const s of [1, -1]) for (const t of [1, -1]) strut(out, 'trim', [s * (WX - 0.8), Y - 0.35, t * (WZ - 0.8)], [s * 28.5, Y - 0.4, t * 20.3], 0.8, STONE);
}

/** One set of brackets on a wall: arms across and arms outward, each longer than the one below. */
function bracket(out, F, u, d, detail) {
  if (detail === 2) {
    stud(out, 'trim', F, u - 0.9, u + 0.9, 42, 42.9, d - 0.6, d + 1, CARVED, { bottom: true });
    stud(out, 'trim', F, u - 0.35, u + 0.35, 42.9, 44, d - 0.6, d + 2.6, CARVED, { bottom: true });
    return;
  }
  for (const [w, y, Y, from, to] of [[0.5, 41.4, 42, -0.6, 0.6], [1.1, 42, 42.45, 0, 0.75], [0.3, 42.3, 42.85, -0.6, 1.9], [1.35, 42.85, 43.3, 0.9, 1.5], [0.3, 43.15, 43.7, -0.6, 3], [1.2, 43.7, 44.1, 2, 2.6]]) stud(out, 'trim', F, u - w, u + w, y, Y, d + from, d + to, CARVED, { bottom: true });
}

/** A carved flower: a low six-sided boss. */
function flower(out, F, u, y, d, r, color = LIGHT) {
  const at = (i) => F.P(u + r * Math.cos((i * Math.PI) / 3), y + r * Math.sin((i * Math.PI) / 3), d);
  for (const i of range(6)) face(out, 'trim', [at(i), at(i + 1), F.P(u, y, d + r * 0.45)], out3(F), color);
}

/** The carved band round an opening: jambs and round, two raised borders and a row of flowers. */
function frame(out, F, [half, spring, outer], detail) {
  const steps = pick(detail, 4, 5, 8, 14);
  const line = (r) => arch(0, r, -1.2, spring, r, steps);
  const lift = detail === 1 ? 0.45 : 0.35;
  const [a, b] = [line(half), line(outer)];
  const bed = detail > 1 ? 0.2 : 0;
  reveal(out, 'trim', F, line(half + bed), line(outer - bed), lift, lift, CARVED);
  reveal(out, 'trim', F, a, a, lift, 0, STONE);
  reveal(out, 'trim', F, b, b, 0, lift, STONE);
  if (detail < 2) return;
  for (const [r, R] of [[half, half + 0.24], [outer - 0.24, outer]]) {
    const [p, q] = [line(r), line(R)];
    reveal(out, 'trim', F, p, q, lift + 0.14, lift + 0.14, LIGHT);
    reveal(out, 'trim', F, p, p, lift + 0.14, lift, LIGHT);
    reveal(out, 'trim', F, q, q, lift, lift + 0.14, LIGHT);
  }
  if (detail < 3) return;
  const mid = (half + outer) / 2,
    r = (outer - half) * 0.32,
    gap = r * 2.35;
  const up = Math.floor((spring - 0.4) / gap);
  for (const i of range(up)) for (const s of [-1, 1]) flower(out, F, s * mid, spring - gap * (i + 0.5), lift, r);
  const n = Math.round((Math.PI * mid) / gap);
  for (const i of range(n)) {
    const t = (Math.PI * (i + 0.5)) / n;
    flower(out, F, mid * Math.cos(t), spring + mid * Math.sin(t), lift, r);
  }
}

/** The piers with their vaults. */
function body(out, detail) {
  const top = 30.2,
    steps = pick(detail, 4, 5, 8, 14);
  // The wide sides and the vault over the road.
  const main = arch(0, OPEN[0][0], -1.2, OPEN[0][1], OPEN[0][0], steps),
    side = arch(0, OPEN[1][0], -1.2, OPEN[1][1], OPEN[1][0], steps);
  for (const F of [WALL[0], WALL[2]]) pierced(out, 'stone', F, -WX, WX, -1.2, top, main, 0, STONE);
  reveal(out, 'stone', WALL[0], main.slice(1, -1), main.slice(1, -1), 0, -2 * WZ, STONE);
  const hole = [[-DOOR[0], -1.2], [-DOOR[0], DOOR[1]], [DOOR[0], DOOR[1]], [DOOR[0], -1.2]];
  for (const k of [1, 3]) {
    const F = WALL[k];
    pierced(out, 'stone', F, -WZ, WZ, -1.2, top, side, 0, STONE);
    const back = INNER - WX,
      road = OPEN[0][0] - WX;
    reveal(out, 'stone', F, side, side, 0, back, STONE);
    // The wall at the end of the vault, and the straight passage behind it.
    const end = arch(0, OPEN[1][0], -1.2, OPEN[1][1], OPEN[1][0], steps).slice(1, -1);
    flat(out, 'stone', F, -OPEN[1][0], -DOOR[0], -1.2, OPEN[1][1], back, STONE);
    flat(out, 'stone', F, DOOR[0], OPEN[1][0], -1.2, OPEN[1][1], back, STONE);
    flat(out, 'stone', F, -DOOR[0], DOOR[0], DOOR[1], OPEN[1][1], back, STONE);
    pane(out, 'stone', F, end, back, STONE);
    reveal(out, 'stone', F, hole, hole, back, road, STONE);
    // The wall along the road, seen from the road.
    const G = facade([Math.sign(F.normal[0]) * OPEN[0][0], 0], [0, Math.sign(F.normal[0])]);
    pierced(out, 'stone', G, -WZ, WZ, -1.2, OPEN[0][1], hole, 0, STONE);
    if (detail < 2) continue;
    // A carved moulding where the vault begins, a frame round the passage, small doors at its sides.
    stud(out, 'trim', G, -WZ, WZ, OPEN[0][1] - 1.1, OPEN[0][1] - 0.1, 0, 0.3, CARVED, { bottom: true });
    stud(out, 'trim', G, -WZ, WZ, OPEN[0][1] - 0.35, OPEN[0][1] - 0.05, 0.3, 0.5, LIGHT, { bottom: true });
    stud(out, 'trim', G, -DOOR[0] - 0.7, DOOR[0] + 0.7, DOOR[1], DOOR[1] + 0.9, 0, 0.22, LIGHT, { bottom: true });
    mirror((h) => {
      const [a, b] = h(DOOR[0], DOOR[0] + 0.7);
      stud(out, 'trim', G, a, b, -1.2, DOOR[1], 0, 0.22, LIGHT, { top: false });
      const [c, e] = h(9, 10.3);
      flat(out, 'bronze', G, c, e, 0.4, 3.1, 0.1, BRONZE);
      courses3(out, G, h(DOOR[0] + 0.8, WZ - 0.3), 3.3, 16.4, detail);
    });
    // Its floor, two steps over the road.
    const s = Math.sign(F.normal[0]);
    for (const [near, far, y] of [[9.2, 24, 0.5], [8.55, 9.2, 0.34]]) block(out, 'trim', Math.min(s * near, s * far), -DOOR[0], Math.max(s * near, s * far), DOOR[0], -1.2, y, LIGHT);
    for (const w of [-1, 1]) block(out, 'trim', Math.min(s * (INNER - 0.2), s * 24), Math.min(w * (DOOR[0] - 0.05), w * OPEN[1][0]), Math.max(s * (INNER - 0.2), s * 24), Math.max(w * (DOOR[0] - 0.05), w * OPEN[1][0]), -1.2, 0.5, LIGHT);
  }
  if (detail > 1)
    // Ornamented ribs under the vault near its two mouths.
    for (const s of [1, -1]) {
      const rib = arch(0, OPEN[0][0] - 0.22, 0, OPEN[0][1], OPEN[0][0] - 0.22, steps).slice(1, -1);
      const [near, far] = [-1.6, -3.6];
      const F = WALL[s > 0 ? 0 : 2];
      reveal(out, 'trim', F, rib, rib, near, far, CARVED);
      const wall = main.slice(1, -1);
      reveal(out, 'trim', F, rib, wall, near, near, LIGHT);
      reveal(out, 'trim', F, wall, rib, far, far, LIGHT);
    }
  if (detail > 0) WALL.forEach((F, k) => frame(out, F, OPEN[k % 2], detail));
}

/** Joints between the courses of a wall, close by only. */
function courses3(out, F, [a, b], y, Y, detail) {
  if (detail === 3) for (let h = y; h < Y; h += 1.375) flat(out, 'stone', F, a, b, h - 0.045, h + 0.045, 0.04, JOINT);
}

/** Pilasters, plinths and the cornice round the four piers. */
function piers(out, detail) {
  quarters(out, (box) => {
    box('stone', 11.4, 9, 28.5, 20.9, -1.2, FOOT[0], detail > 1 ? LIGHT : STONE);
    const corner = [21.1, 14.3, 24.8, 18.05],
      grow = (d, y, Y, color, o) => box('trim', corner[0] - d, corner[1] - d, corner[2] + d, corner[3] + d, y, Y, color, o);
    box('stone', ...corner, FOOT[0], HEAD, STONE, { top: false });
    if (detail > 1) grow(0.38, FOOT[0], FOOT[1], LIGHT);
    if (detail > 0) grow(0.4, detail > 1 ? HEAD + 0.7 : HEAD, 30.2, LIGHT, { top: false, bottom: true });
    if (detail > 1) grow(0.12, HEAD, HEAD + 0.7, CARVED, { top: false, bottom: true });
    // The cornice stands out round each pier.
    if (detail > 1) box('trim', 11.3, 9, 25.7, 18.9, 30.1, 30.8, STONE, { top: false, bottom: true });
    box('trim', 10.6, 8.3, 26.4, 19.6, detail > 1 ? 30.8 : 30.2, 33.2, LIGHT, { bottom: true });
  });
  WALL.forEach((F, k) => {
    const [a, b, d] = PIL[k % 2],
      wide = k % 2 === 0;
    if (detail > 0)
      mirror((h) => {
        const [u, v] = h(a, b);
        stud(out, 'stone', F, u, v, FOOT[0], HEAD, 0, d, STONE, { top: false });
        if (detail > 1) stud(out, 'trim', F, u - 0.38, v + 0.38, FOOT[0], FOOT[1], 0, d + 0.38, LIGHT);
        stud(out, 'trim', F, u - 0.4, v + 0.4, detail > 1 ? HEAD + 0.7 : HEAD, 30.2, 0, d + 0.4, LIGHT, { top: false, bottom: true });
        if (detail > 1) stud(out, 'trim', F, u - 0.12, v + 0.12, HEAD, HEAD + 0.7, 0, d + 0.12, CARVED, { top: false, bottom: true });
        if (detail < 3) return;
        for (const span of wide ? [[11.05, 12.1], [16.3, 21]] : [[8.05, 9.8]]) courses3(out, F, h(...span), FOOT[1] + 1.375, 29.4, detail);
        // Joints between the courses of the pilasters.
        const [c, e] = h(...(wide ? [21.1, 24.8] : [14.3, 18.05]));
        for (const i of range(8)) {
          const y = FOOT[1] + 2.75 * (i + 1);
          if (y > HEAD - 0.6) continue;
          flat(out, 'stone', F, u, v, y - 0.055, y + 0.055, d + 0.05, JOINT);
          flat(out, 'stone', F, c, e, y - 0.055, y + 0.055, d + 0.05, JOINT);
        }
      });
    // The cornice between the piers.
    const half = wide ? 10.8 : 8.5;
    stud(out, 'trim', F, -half, half, 30.2, 33, 0, 0.75, LIGHT, { bottom: true, ends: false });
    if (detail > 1) stud(out, 'trim', F, -half, half, 29.5, 30.2, 0, 0.35, STONE, { bottom: true, ends: false, top: false });
    if (detail < 2) return;
    // Its carved bands.
    const [out0, from, to] = wide ? [19.6 - WZ, 10.6, 26.4] : [26.4 - WX, 8.3, 19.6];
    const band = (p, q, y, Y, at) => {
      flat(out, 'trim', F, p, q, y, Y, at + 0.06, CARVED);
      if (detail < 3) return;
      const n = Math.round((q - p) / 1.55);
      for (const i of range(n)) flower(out, F, p + ((q - p) * (i + 0.5)) / n, (y + Y) / 2, at + 0.06, 0.52);
    };
    band(-half + 0.5, half - 0.5, 30.9, 32.5, 0.75);
    mirror((h) => band(...h(from + 0.35, to - 0.35), 31.3, 32.75, out0));
    if (!wide) return;
    // Niches of the wide sides: a drawn arch, the years, the empty stands of the bronzes.
    mirror((h, s) => {
      const [p, q] = h(16.2, 21.1),
        m = (p + q) / 2;
      stud(out, 'bronze', F, m - 2, m + 2, FOOT[0], FOOT[0] + 1.3, 0, 1.6, BRONZE);
      const ringAt = (r) => arch(m, r, 5, 18.2, r, detail === 3 ? 8 : 4);
      reveal(out, 'trim', F, ringAt(2.2), ringAt(2.42), 0.08, 0.08, LIGHT);
      year(out, F, m, 23.2, s < 0 ? '1925' : '1945');
    });
  });
}

/** Digits as strokes on a grid 0..1 wide and 0..2 high. */
const STROKES = {
  1: [[0.2, 1.6, 0.6, 2], [0.6, 2, 0.6, 0]],
  2: [[0.05, 1.6, 0.3, 1.95], [0.3, 1.95, 0.75, 1.95], [0.75, 1.95, 0.95, 1.55], [0.95, 1.55, 0.08, 0.08], [0.08, 0.08, 0.98, 0.08]],
  4: [[0.7, 0, 0.7, 2], [0.7, 2, 0.05, 0.6], [0.05, 0.6, 1, 0.6]],
  5: [[0.95, 1.92, 0.2, 1.92], [0.2, 1.92, 0.12, 1.12], [0.12, 1.12, 0.7, 1.18], [0.7, 1.18, 0.95, 0.65], [0.95, 0.65, 0.65, 0.08], [0.65, 0.08, 0.05, 0.2]],
  9: [[0.92, 1.5, 0.5, 1.95], [0.5, 1.95, 0.08, 1.5], [0.08, 1.5, 0.45, 0.95], [0.45, 0.95, 0.92, 1.5], [0.92, 1.5, 0.75, 0.5], [0.75, 0.5, 0.2, 0.05]],
};
function year(out, F, u, y, text) {
  const size = 0.86,
    w = 0.19;
  [...text].forEach((digit, i) => {
    const left = u + (i - 2) * 1.02 + 0.08;
    for (const [a, b, c, e] of STROKES[digit]) {
      const L = Math.hypot(c - a, e - b),
        [nx, ny] = [(-(e - b) / L) * w, ((c - a) / L) * w],
        [tx, ty] = [((c - a) / L) * w * 0.7, ((e - b) / L) * w * 0.7];
      const P = (px, py) => F.P(left + px * size, y + py * size, 0.2);
      face(out, 'bronze', [P(a - tx + nx, b - ty + ny), P(a - tx - nx, b - ty - ny), P(c + tx - nx, e + ty - ny), P(c + tx + nx, e + ty + ny)], out3(F), GOLD);
    }
  });
}

/** Over the cornice: corner blocks with posts and plaques, panels between them, brackets under the roof. */
function attic(out, detail) {
  cap(out, 'trim', rect(-WX, -WZ, WX, WZ), 33.02, CARVED);
  block(out, 'stone', -22.8, -16.2, 22.8, 16.2, 33, ROOF[0][2] + 0.9, STONE, { top: false });
  quarters(out, (box) => {
    box('stone', 12.2, 9.9, 24.1, 17.3, 33.1, 41.4, STONE);
    if (detail === 0) return;
    // Posts at the corners; the wide sides leave a bay for a plaque.
    for (const [x0, x1, z0, z1] of [[21, 24.6, 14.2, 17.8], [12.2, 15.7, 16.8, 17.8], [23.8, 24.6, 9.9, 13]]) {
      box('stone', x0, z0, x1, z1, 33.1, 41.4, LIGHT);
      if (detail > 1) box('trim', x0 + 0.5, z0 + 0.5, x1 + (x1 > 20 ? 0.4 : -0.5), z1 + (z1 > 17 ? 0.4 : -0.5), 38.6, 40.9, LIGHT, { bottom: true });
    }
  });
  if (detail === 0) return;
  if (detail > 2) WALL.forEach((F, k) => mirror((h, s) => (k % 2 ? [[16.2, 24.6 + 0.4 - WX], [11.2, 24.6 + 0.4 - WX]] : [[23, 18.2 - WZ], [13.9, 18.2 - WZ]]).forEach(([u, d]) => flower(out, F, s * u, 39.75, d, 0.8, CARVED))));
  WALL.forEach((F, k) => {
    const wide = k % 2 === 0;
    const base = wide ? 17.3 - WZ : 24.1 - WX;
    if (wide)
      mirror((h) => {
        const [p, q] = h(15.7, 21);
        flat(out, 'bronze', F, p + 0.15, q - 0.15, 33.6, 38.7, base + 0.12, BRONZE);
        if (detail > 1) stud(out, 'trim', F, p, q, 38.7, 39.1, base, base + 0.3, LIGHT, { bottom: true, ends: false });
      });
    // The panel between the corner blocks, plain, in a double frame.
    const half = wide ? 12.2 : 9.9,
      wall = wide ? 16.2 - WZ : 22.8 - WX;
    stud(out, 'trim', F, -half, half, 38.7, 40.6, wall, wall + 0.6, STONE, { bottom: true, ends: false });
    flat(out, 'trim', F, -half + 1.6, half - 1.6, 33.9, 38, wall + 0.1, LIGHT);
    if (detail > 1) {
      for (const [p, q, y, Y] of [[-half + 1.2, half - 1.2, 33.5, 33.9], [-half + 1.2, half - 1.2, 38, 38.4], [-half + 1.2, -half + 1.6, 33.9, 38], [half - 1.6, half - 1.2, 33.9, 38]]) stud(out, 'trim', F, p, q, y, Y, wall, wall + 0.3, CARVED, { bottom: true });
      const [mid, ends] = wide ? [[-9.4, -4.7, 0, 4.7, 9.4], [13.9, 18.3, 22.6]] : [[-7, -2.35, 2.35, 7], [11.4, 15.8]];
      for (const u of mid) bracket(out, F, u, wall, detail);
      for (const u of ends) for (const s of [-1, 1]) bracket(out, F, s * u, base, detail);
      stud(out, 'trim', F, -half, half, 40.6, 41.4, wall, wall + 0.35, STONE, { ends: false, bottom: true });
    }
  });
}

function build(out, detail) {
  body(out, detail);
  piers(out, detail);
  attic(out, detail);
  roofs(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: Object.keys(surfaces) });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
