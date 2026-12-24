/**
 * Basilica of the Annunciation, Nazareth (Giovanni Muzio, 1960-1969): a long flat-roofed hall of cream limestone
 * with bands of pink stone, an octagonal drum with an open gallery and a steep lead roof over the grotto, a hollow
 * western front between two round corner towers, the Marian front on the south side, the canopied baptistery on the
 * upper terrace to the north and the arcaded walk round the lower court.
 *
 * Frame (footprint.json): the origin lies under the dome, +Z runs west out of the main front, +X south. Y = 0 is
 * the lower court (west and south); the terrace to the north lies 6.5 m higher. Levels: 0 skyline … 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.25 },
  tile: { slot: 'foundation', graph: 'tile_flat', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
};
const STONE = rgb('e4d9c6'),
  LIGHT = rgb('efe7d8'),
  PINK = rgb('d9b299'),
  SHADE = rgb('c4b7a1'),
  FLAT = rgb('a98d79'),
  LEAD = rgb('57555a'),
  LEAD_2 = rgb('46454b'),
  DARK = rgb('2e3236'),
  DOOR = rgb('4b3a2f'),
  CLAY = rgb('b0674a'),
  RED = rgb('742d2b'),
  WHITE = rgb('ece5d6');
const FOOT = -6,
  T = 6.5,
  TOP = 21.3,
  N = -13.1,
  S = 12.5,
  W = 33.4,
  E = -23.4,
  DOME = [-0.3, 1.2];

/** A tall narrow window under a blunt gable; `hood` lights its frame. */
function slit(out, F, u, half, low, top, detail, { color = DARK, frame = 0.13 } = {}) {
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, top, 0.14, color);
  const o = [[u - half, low], [u - half, top - half], [u, top], [u + half, top - half], [u + half, low]];
  pane(out, 'glass', F, o, detail === 3 ? 0.05 : 0.1, color);
  if (detail < 3 || !frame) return;
  const w = [[u - half - frame, low - frame], [u - half - frame, top - half + frame * 0.5], [u, top + frame * 1.4], [u + half + frame, top - half + frame * 0.5], [u + half + frame, low - frame]];
  reveal(out, 'stone', F, w, o, 0.13, 0.13, LIGHT);
  reveal(out, 'stone', F, w, w, 0, 0.13, LIGHT);
  reveal(out, 'stone', F, o, o, 0.13, 0.05, SHADE);
}

/** The pink courses across a wall, left out over `gaps` [from, to, low, high]. */
function bands(out, F, a, b, ys, detail, gaps = []) {
  if (detail < 1) return;
  for (const y of ys) {
    let free = [[a, b]];
    for (const [p, q, low, high] of gaps) if (y + 0.4 > low && y < high) free = free.flatMap(([c, d]) => [[c, Math.min(d, p)], [Math.max(c, q), d]]).filter(([c, d]) => d - c > 0.2);
    for (const [c, d] of free) flat(out, 'stone', F, c, d, y, y + (detail === 1 ? 0.6 : 0.42), detail === 3 ? 0.05 : 0.11, PINK);
  }
}

/** The hall: four walls, coping, flat roof, windows, portals of the upper church. */
function hall(out, detail) {
  const north = facade([N, 0], [0, 1]),
    south = facade([S, 0], [0, -1]),
    west = facade([0, W], [1, 0]),
    east = facade([0, E], [-1, 0]);
  flat(out, 'stone', north, E, W, FOOT, TOP, 0, STONE);
  flat(out, 'stone', south, -W, -E, FOOT, TOP, 0, STONE);
  flat(out, 'stone', west, N, S, FOOT, TOP, 0, STONE);
  flat(out, 'stone', east, -S, -N, FOOT, TOP, 0, STONE);
  const roof = TOP - 0.7;
  if (detail < 2) quad4(out, 'tile', [N, TOP, W], [S, TOP, W], [S, TOP, E], [N, TOP, E], FLAT);
  else {
    // the parapet with its coping and the roof within
    const ring0 = rect(N, E, S, W),
      ring1 = rect(N + 0.5, E + 0.5, S - 0.5, W - 0.5);
    cap(out, 'stone', ring0, TOP, LIGHT, { holes: [ring1] });
    cap(out, 'tile', ring1, roof, FLAT);
    for (const [F, a, b] of [[north, E, W], [south, -W, -E], [west, N, S], [east, -S, -N]]) stud(out, 'stone', F, a - 0.2, b + 0.2, TOP - 0.45, TOP + 0.06, 0, 0.22, LIGHT, { bottom: detail === 3 });
    wallRun(out, 'stone', [[N + 0.5, W - 0.5], [N + 0.5, E + 0.5]].map((p) => p), roof, TOP, SHADE);
    wallRun(out, 'stone', [[N + 0.5, E + 0.5], [S - 0.5, E + 0.5]].reverse(), roof, TOP, SHADE);
    wallRun(out, 'stone', [[S - 0.5, E + 0.5], [S - 0.5, W - 0.5]].map((p) => p), roof, TOP, SHADE);
    wallRun(out, 'stone', [[S - 0.5, W - 0.5], [N + 0.5, W - 0.5]].reverse(), roof, TOP, SHADE);
  }
  if (detail === 3) for (const x of [-6, 6]) for (const z of [17.5, 21.5, 25.5]) block(out, 'glass', x - 1.6, z - 0.5, x + 1.6, z + 0.5, roof, roof + 0.4, DARK);
  // courses and windows
  const rows = detail === 1 ? [4.4, 11] : [1.4, 4.4, 7.4, 9.6, 11.8, 14, 18.2];
  bands(out, north, E, W, rows.filter((y) => y > T), detail, [[-5.2, -0.6, 0, 14], [18.8, 23.4, 0, 14]]);
  bands(out, south, -W, -E, rows, detail, [[-11, 8, 0, 14.2]]);
  bands(out, west, N, S, rows.filter((y) => y > 13), detail);
  bands(out, east, -S, -N, rows, detail);
  const at = [...range(8).map((i) => 1.9 + i * 2.35), ...range(7).map((i) => 23 + i * 4.65)];
  if (detail) for (const d of at) for (const [F, u] of [[north, W - d], [south, d - W]]) slit(out, F, u, 0.36, 14.7, 17, detail);
  if (detail > 1) for (const u of [-9, -4.4, 4.4, 9]) slit(out, west, u, 0.36, 15.2, 17.4, detail);
  // the two doors on the terrace, under steep little gables
  for (const u of [-2.9, 21.1]) {
    if (detail < 2) {
      if (detail) pane(out, 'glass', north, [[u - 1.2, T], [u - 1.2, T + 3.8], [u, T + 4.8], [u + 1.2, T + 3.8], [u + 1.2, T]], 0.14, DOOR);
      continue;
    }
    const o = [[u - 1.2, T], [u - 1.2, T + 3.9], [u, T + 4.7], [u + 1.2, T + 3.9], [u + 1.2, T]],
      w = [[u - 1.75, T], [u - 1.75, T + 4.9], [u, T + 6.7], [u + 1.75, T + 4.9], [u + 1.75, T]];
    pane(out, 'glass', north, o, 0.06, DOOR);
    reveal(out, 'stone', north, w, o, 0.55, 0.55, LIGHT);
    reveal(out, 'stone', north, w, w, 0, 0.55, LIGHT);
    reveal(out, 'stone', north, o, o, 0.55, 0.06, SHADE);
    for (const s of [-1, 1]) {
      const [a, b] = [[u + s * 2.3, T + 4.6], [u, T + 7]];
      const q = (p, y, d) => north.P(p[0], p[1] + y, d);
      face(out, 'lead', [q(a, 0.18, 0), q(a, 0.18, 1.2), q(b, 0.18, 1.2), q(b, 0.18, 0)], [0, 1, 0], LEAD);
      face(out, 'lead', [q(a, 0, 0), q(a, 0, 1.2), q(b, 0, 1.2), q(b, 0, 0)], [0, -1, 0], LEAD_2);
      face(out, 'lead', [q(a, 0, 1.2), q(a, 0.18, 1.2), q(b, 0.18, 1.2), q(b, 0, 1.2)], out3(north), LEAD_2);
    }
  }
}

/** A ring of `n` posts round a centre with something between them; angles start at `turn`. */
const spokes = (n, turn = 0) => range(n).map((i) => (Math.PI * 2 * (i + turn)) / n);

/** Drum, gallery, lead roof and the two lanterns. */
function dome(out, detail) {
  const [cx, cz] = DOME;
  const turn = Math.PI / 8;
  const R = 12.4;
  lathe(out, 'stone', DOME, [[TOP - 0.7, R, R], [28.6, R, R]], 8, STONE, { capTop: false, capBottom: false, rotation: turn });
  for (const F of detail ? faces(DOME, R, 8, turn) : []) {
    for (const u of [-1.55, 1.55])
      if (detail === 3) {
        flat(out, 'glass', F, u - 0.55, u + 0.55, 22.6, 25.9, 0.05, DARK);
        for (const [a, b, y, Y] of [[u - 0.75, u - 0.55, 22.4, 26.1], [u + 0.55, u + 0.75, 22.4, 26.1], [u - 0.55, u + 0.55, 25.9, 26.1], [u - 0.55, u + 0.55, 22.4, 22.6]]) flat(out, 'stone', F, a, b, y, Y, 0.12, LIGHT);
      } else flat(out, 'glass', F, u - 0.6, u + 0.6, 22.5, 26, 0.12, DARK);
  }
  // the corbelled ring that carries the gallery
  const n = pick(detail, 10, 16, 24, 40);
  lathe(out, 'stone', DOME, detail > 1 ? [[27.4, 11.3, 11.3], [28.6, 12, 12], [29.4, 12, 12], [30.1, 12.35, 12.35], [30.7, 12.35, 12.35]] : [[27.8, 11.4, 11.4], [28.8, 12.1, 12.1], [30.7, 12.35, 12.35]], n, LIGHT, { capTop: true, capBottom: false });
  if (detail > 1) cap(out, 'stone', spokes(8, 0.5).map((a) => [cx + R * Math.cos(a), cz + R * Math.sin(a)]), 28.6, LIGHT);
  if (detail === 0) lathe(out, 'glass', DOME, [[30.7, 11.6, 11.6], [34.2, 11.6, 11.6]], n, DARK, { capTop: false, capBottom: false });
  else {
    lathe(out, 'glass', DOME, [[30.6, 10.6, 10.6], [35, 10.6, 10.6]], pick(detail, 12, 16, 24, 24), DARK, { capTop: false, capBottom: false });
    const m = pick(detail, 0, 20, 40, 40);
    for (const F of faces(DOME, 11.75, m)) {
      const w = pick(detail, 0, 0.42, 0.24, 0.2);
      if (detail === 1) flat(out, 'concrete', F, -w, w, 30.7, 34.4, 0, WHITE);
      else stud(out, 'concrete', F, -w, w, 30.7, 34, -0.45, 0, WHITE, { top: false });
      if (detail < 3) continue;
      // each post forks to carry the folded crown
      const L = F.half * 2;
      for (const s of [-1, 1]) {
        const [a, b] = [[s * 0.02, 33.6], [(s * L) / 2, 35.2]];
        const q = (p, y, d) => F.P(p[0], p[1] + y, d);
        face(out, 'concrete', [q(a, 0, 0.02), q(a, 0.42, 0.02), q(b, 0.42, 0.02), q(b, 0, 0.02)], out3(F), WHITE);
        face(out, 'concrete', [q(a, 0, 0.02), q(a, 0, -0.3), q(b, 0, -0.3), q(b, 0, 0.02)], [0, -1, 0], SHADE);
        face(out, 'concrete', [q(a, 0.42, 0.02), q(a, 0.42, -0.3), q(b, 0.42, -0.3), q(b, 0.42, 0.02)], [0, 1, 0], WHITE);
      }
    }
  }
  // the crown: a folded parapet up close
  const m = detail === 3 ? 80 : pick(detail, 10, 20, 40),
    rad = (i, k) => (detail === 3 ? (i % 2 ? 12.15 : 11.8) : 12) + k;
  const low = detail === 3 ? 35 : 34.2,
    high = (i) => (detail === 3 ? (i % 2 ? 36.5 : 36.1) : 36.3);
  const p = (i, r, y) => [cx + r * Math.cos((Math.PI * 2 * i) / m), y, cz + r * Math.sin((Math.PI * 2 * i) / m)];
  for (const i of range(m)) {
    const j = i + 1,
      dir = [Math.cos((Math.PI * (2 * i + 1)) / m), 0, Math.sin((Math.PI * (2 * i + 1)) / m)];
    face(out, 'concrete', [p(i, rad(i, 0), low), p(j, rad(j, 0), low), p(j, rad(j, 0.1), high(j)), p(i, rad(i, 0.1), high(i))], dir, WHITE);
    face(out, 'concrete', [p(i, rad(i, -0.35), low), p(j, rad(j, -0.35), low), p(j, rad(j, -0.25), high(j)), p(i, rad(i, -0.25), high(i))], dir.map((v) => -v), SHADE);
    face(out, 'concrete', [p(i, rad(i, -0.25), high(i)), p(j, rad(j, -0.25), high(j)), p(j, rad(j, 0.1), high(j)), p(i, rad(i, 0.1), high(i))], [0, 1, 0], WHITE);
    if (detail) face(out, 'concrete', [p(i, rad(i, -0.35), low), p(j, rad(j, -0.35), low), p(j, rad(j, 0), low), p(i, rad(i, 0), low)], [0, -1, 0], SHADE);
  }
  // the roof, hollow in outline
  lathe(out, 'lead', DOME, detail ? [[34.9, 11.4, 11.4], [35.2, 9.7, 9.7], [38.4, 7.7, 7.7], [42, 5.35, 5.35], [45.8, 3.1, 3.1]] : [[34.9, 11.6, 11.6], [35.2, 9.7, 9.7], [45.8, 3.1, 3.1]], pick(detail, 10, 16, 24, 32), LEAD, { capTop: false, capBottom: false });
  // the open lantern and the little one on top
  const k = pick(detail, 6, 10, 16, 16);
  lathe(out, 'stone', DOME, [[45.5, 3.15, 3.15], [45.8, 3.5, 3.5], [46.3, 3.5, 3.5]], k, LIGHT, { capTop: true, capBottom: false });
  lathe(out, 'glass', DOME, [[46.3, detail ? 2.7 : 3.2, detail ? 2.7 : 3.2], [49.7, detail ? 2.7 : 3.2, detail ? 2.7 : 3.2]], k, DARK, { capTop: false, capBottom: false });
  lathe(out, 'stone', DOME, [[49.4, 3.3, 3.3], [49.7, 3.75, 3.75], [50.4, 3.75, 3.75]], k, LIGHT, { capTop: false, capBottom: detail === 3 });
  lathe(out, 'lead', DOME, [[50.4, 3.75, 3.75], [51.1, 1.5, 1.5], [52.2, 1.15, 1.15]], k, LEAD_2, { capTop: false, capBottom: false });
  if (detail)
    for (const F of faces(DOME, 3.4, detail === 1 ? 8 : 16)) detail === 1 ? flat(out, 'concrete', F, -0.35, 0.35, 46.3, 49.5, 0, WHITE) : stud(out, 'concrete', F, -0.17, 0.17, 46.3, 49.5, -0.4, 0, WHITE, { top: false });
  if (detail) lathe(out, 'stone', DOME, [[52.2, 1.5, 1.5], [52.45, 1.5, 1.5]], 8, WHITE, { capTop: true, capBottom: detail === 3 });
  lathe(out, 'glass', DOME, [[detail ? 52.45 : 52, 0.95, 0.95], [54, 0.95, 0.95]], detail ? 8 : 5, rgb('aeb9bd'), { capTop: false, capBottom: false });
  lathe(out, 'lead', DOME, [[54, 1.25, 1.25], [54.4, 0.9, 0.9], [55.2, 0.12, 0.12]], detail ? 8 : 5, LEAD_2, { capTop: true, capBottom: detail > 1 });
  if (detail > 1) {
    block(out, 'lead', cx - 0.09, cz - 0.09, cx + 0.09, cz + 0.09, 55, 57, LEAD_2);
    block(out, 'lead', cx - 0.09, cz - 0.55, cx + 0.09, cz + 0.55, 56.1, 56.3, LEAD_2, { bottom: true });
  }
}

/** The chancel's low pyramid roof behind its arcaded parapet, the apse and the bell frame. */
function chancel(out, detail) {
  const y = TOP;
  // the apse
  const ring = [[-7.2, E + 0.1], [2.9, E + 0.1], [2.9, -29.2], [-7.2, -29.2]];
  for (const [F, a, b] of [[facade([-2.15, -29.2], [-1, 0]), -5.05, 5.05], [facade([-7.2, 0], [0, 1]), -29.2, E], [facade([2.9, 0], [0, -1]), -E, 29.2]]) {
    flat(out, 'stone', F, a, b, FOOT, y, 0, STONE);
    bands(out, F, a, b, detail === 1 ? [4.4, 11] : [1.4, 4.4, 7.4, 9.6, 11.8, 14, 18.2], detail);
  }
  cap(out, 'stone', ring, y, LIGHT);
  const at = [-2.1, -20.6];
  if (detail > 1) {
    const r = rect(-7.4, -25.8, 3.2, -15.4);
    sweep(out, 'concrete', r, [[0, y - 0.8], [0, y + 0.4], [-0.3, y + 0.4]], WHITE);
    for (const F of [facade([-2.1, -15.4], [1, 0]), facade([-2.1, -25.8], [-1, 0]), facade([3.2, -20.6], [0, -1]), facade([-7.4, -20.6], [0, 1])]) {
      for (const i of range(detail === 3 ? 13 : 7)) {
        const u = -5.1 + (10.2 * i) / (detail === 3 ? 12 : 6);
        stud(out, 'concrete', F, u - 0.12, u + 0.12, y + 0.4, y + 1.5, -0.3, 0, WHITE, { top: false });
      }
      stud(out, 'concrete', F, -5.3, 5.3, y + 1.5, y + 1.8, -0.35, 0.05, WHITE, { bottom: detail === 3 });
      quad4(out, 'concrete', F.P(5.3, y + 1.5, -0.35), F.P(-5.3, y + 1.5, -0.35), F.P(-5.3, y + 1.8, -0.35), F.P(5.3, y + 1.8, -0.35), SHADE);
    }
  }
  lathe(out, 'lead', at, [[y - 0.7, 6.4, 6.4], [y + 1.4, 6.4, 6.4], [y + 5.2, 0.25, 0.25]], pick(detail, 4, 8, 8, 8), LEAD, { capTop: true, capBottom: false, rotation: detail ? Math.PI / 8 : Math.PI / 4 });
  if (detail > 1) {
    block(out, 'lead', at[0] - 0.07, at[1] - 0.07, at[0] + 0.07, at[1] + 0.07, y + 5.1, y + 6.9, LEAD_2);
    block(out, 'lead', at[0] - 0.07, at[1] - 0.5, at[0] + 0.07, at[1] + 0.5, y + 6.2, y + 6.35, LEAD_2, { bottom: true });
  }
  // the block at the southeast corner with the bells in their red frame
  block(out, 'stone', 7.6, E - 0.5, S + 0.35, E + 5, detail ? FOOT : y - 1, y + 2.3, STONE, { topColor: LIGHT });
  const c = [10.2, E + 2.2],
    b = y + 2.3;
  if (detail < 2) return void lathe(out, 'lead', c, [[b, 1.9, 1.9], [b + 4.6, 0.2, 0.2]], 4, RED, { capTop: true, capBottom: false, rotation: Math.PI / 4 });
  const w = detail === 3 ? 0.16 : 0.24;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    strut(out, 'lead', [c[0] + sx * 1.9, b - 0.05, c[1] + sz * 1.9], [c[0], b + 4.7, c[1]], w, RED);
    const p = (t, k) => [c[0] + k[0] * 1.9 * (1 - t), b + 4.7 * t, c[1] + k[1] * 1.9 * (1 - t)];
    const next = { '-1,-1': [1, -1], '1,-1': [1, 1], '1,1': [-1, 1], '-1,1': [-1, -1] }[`${sx},${sz}`];
    for (const t of [0.28, 0.58]) strut(out, 'lead', p(t, [sx, sz]), p(t, next), w * 0.8, RED);
    if (detail === 3) lathe(out, 'lead', [c[0] + ((sx + next[0]) / 2) * 1.2, c[1] + ((sz + next[1]) / 2) * 1.2], [[b + 0.35, 0.52, 0.52], [b + 0.5, 0.42, 0.42], [b + 1, 0.3, 0.3], [b + 1.25, 0.08, 0.08]], 8, LEAD_2, { capTop: true, capBottom: true });
  }
}

/** The hollow western front: five flats between the towers under a gable of small columns. */
const BEND = [[-9.5, 39.5], [-6.6, 37.7], [-3.2, 36.4], [3.2, 36.4], [6.6, 37.7], [9.5, 39.5]];
const gable = (x) => 18.1 - (3.7 * Math.abs(x)) / 9.5;
function front(out, detail) {
  for (const i of range(5)) {
    const [a, b] = [BEND[i], BEND[i + 1]];
    const L = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])),
      F = facade(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]);
    const X = (u) => a[0] + ((b[0] - a[0]) * u) / L,
      mid = i === 2;
    // the wall, up to the gable
    const top = mid ? [[0, gable(a[0])], [L / 2, gable(0)], [L, gable(b[0])]] : [[0, gable(a[0])], [L, gable(b[0])]];
    const door = i === 0 || i === 4 ? null : mid ? { half: 1.95, spring: 6.4, top: 7.6, frame: 0.85, high: 8.8 } : { half: 1.2, spring: 3.9, top: 4.5, frame: 0.45, high: 5.3 };
    const u0 = L / 2;
    if (!door || detail < 2) face(out, 'stone', [[0, FOOT], [L, FOOT], ...top.slice().reverse()].map(([u, y]) => F.P(u, y, 0)), out3(F), STONE);
    if (door && detail) {
      const { half: h, spring, top: t, frame: f, high } = door;
      const o = [[u0 - h, 0.02], [u0 - h * 0.92, spring], [u0 - h * 0.45, t], [u0 + h * 0.45, t], [u0 + h * 0.92, spring], [u0 + h, 0.02]];
      if (detail === 1) {
        flat(out, 'stone', F, u0 - h - f, u0 + h + f, 0, high, 0.12, PINK);
        flat(out, 'glass', F, u0 - h, u0 + h, 0, t, 0.24, DOOR);
      } else {
        const deep = -1.1;
        // the wall round the door case, the case itself and the door at its back
        const [p, q] = [u0 - h - f, u0 + h + f];
        flat(out, 'stone', F, 0, p, FOOT, high, 0, STONE);
        flat(out, 'stone', F, q, L, FOOT, high, 0, STONE);
        flat(out, 'stone', F, p, q, FOOT, 0, 0, STONE);
        face(out, 'stone', [[0, high], [L, high], ...top.slice().reverse()].map(([u, y]) => F.P(u, y, 0)), out3(F), STONE);
        const w = [[p, 0.02], [p, spring], [p, high], [q, high], [q, spring], [q, 0.02]];
        reveal(out, 'stone', F, w, o, mid ? 0.35 : 0.15, mid ? 0.35 : 0.15, PINK);
        reveal(out, 'stone', F, w, w, 0, mid ? 0.35 : 0.15, PINK);
        reveal(out, 'stone', F, o, o, mid ? 0.35 : 0.15, deep, PINK);
        pane(out, 'glass', F, o, deep, DOOR);
        if (mid) stud(out, 'lead', F, p - 0.3, q + 0.3, high, high + 0.18, 0, 0.7, LEAD_2, { bottom: true });
      }
    }
    // courses of pink stone, following the hollow
    const case_ = door ? [[u0 - door.half - door.frame - 0.05, u0 + door.half + door.frame + 0.05, -1, door.high + 0.2]] : [];
    if (mid) case_.push([u0 - 2.1, u0 + 2.1, 9, 17]);
    bands(out, F, 0, L, detail === 1 ? [5.6, 9] : [1.7, 5.5, 8.9, 11.3, 13.5], detail, case_);
    if (!detail) continue;
    if (mid) {
      if (detail === 1) {
        flat(out, 'glass', F, u0 - 1.7, u0 + 1.7, 9.4, 12.6, 0.14, DARK);
        flat(out, 'glass', F, u0 - 1, u0 + 1, 13, 15.6, 0.14, DARK);
      } else {
        for (const k of range(5)) slit(out, F, u0 + (k - 2) * 0.76, 0.24, 9.4, 12.7, detail, { frame: 0 });
        for (const [y, n] of [[13, 5], [13.95, 4], [14.9, 3], [15.8, 1]]) for (const k of range(n)) slit(out, F, u0 + (k - (n - 1) / 2) * 0.76, 0.22, y, y + 0.7, detail, { frame: 0 });
      }
    } else if (!door && detail > 1) {
      for (const k of range(4)) for (const [y, Y] of [[2.9, 4.7], [6, 7.6]]) slit(out, F, u0 + (k - 1.5) * 0.72, 0.21, y, Y, detail, { frame: 0 });
    } else if (door && detail > 1) {
      const v = i === 1 ? u0 - 0.5 : u0 + 0.5;
      for (const [y, n] of [[9.8, 3], [11.05, 2], [12.2, 1]]) for (const k of range(n)) slit(out, F, v + (k - (n - 1) / 2) * 0.72, 0.21, y, y + 0.95, detail, { frame: 0 });
      flat(out, 'glass', F, u0 - 0.4, u0 + 0.4, 6.4, 7.6, 0.06, DARK);
    }
    // back of the wall, its sloping top, and the row of small columns with a coping
    const wall = (y, d) => top.map(([u, h]) => F.P(u, h + y, d));
    const strip = (y0, d0, y1, d1, dir, color, slot = 'stone') => {
      const [p, q] = [wall(y0, d0), wall(y1, d1)];
      for (const j of range(p.length - 1)) face(out, slot, [p[j], p[j + 1], q[j + 1], q[j]], dir, color);
    };
    strip(0, 0, 0, -0.9, [0, 1, 0], LIGHT);
    const inn = out3(F, -1);
    face(out, 'stone', [[0, 13.6], [L, 13.6], ...top.slice().reverse()].map(([u, y]) => F.P(u, y, -0.9)), inn, SHADE);
    if (detail < 2) {
      strip(0, -0.2, 2.1, -0.2, out3(F), detail ? SHADE : LIGHT, 'concrete');
      strip(0, -0.6, 2.1, -0.6, inn, SHADE, 'concrete');
      strip(2.1, -0.2, 2.1, -0.6, [0, 1, 0], LIGHT, 'concrete');
      if (detail) strip(1.7, -0.14, 2.15, -0.14, out3(F), LIGHT, 'concrete');
      continue;
    }
    const n = Math.round(L / (detail === 3 ? 0.62 : 0.95));
    for (const j of range(n)) {
      const u = (L * (j + 0.5)) / n,
        h = gable(X(u));
      stud(out, 'concrete', F, u - 0.1, u + 0.1, h - 0.1, h + 1.75, -0.55, -0.2, WHITE, { top: false });
      quad4(out, 'concrete', F.P(u + 0.1, h, -0.55), F.P(u - 0.1, h, -0.55), F.P(u - 0.1, h + 1.75, -0.55), F.P(u + 0.1, h + 1.75, -0.55), SHADE);
    }
    strip(1.7, 0, 2.15, 0, out3(F), WHITE, 'concrete');
    strip(1.7, -0.75, 2.15, -0.75, inn, WHITE, 'concrete');
    strip(2.15, 0, 2.15, -0.75, [0, 1, 0], WHITE, 'concrete');
    strip(1.7, 0, 1.7, -0.75, [0, -1, 0], SHADE, 'concrete');
  }
  // the roof of the porch behind the front
  cap(out, 'tile', [...BEND, [9.5, W - 0.1], [-9.5, W - 0.1]], 13.7, FLAT);
  // the round towers under pointed caps
  for (const s of [-1, 1]) {
    const c = [s * 11.6 + 0.1, 36.3],
      n = pick(detail, 6, 10, 16, 24);
    lathe(out, 'stone', c, [[FOOT, 3.6, 3.6], [13.4, 3.5, 3.5]], n, STONE, { capTop: false, capBottom: false });
    if (detail > 1) for (const y of [1.7, 5.5, 8.9, 11.3]) lathe(out, 'stone', c, [[y, detail === 3 ? 3.65 : 3.71, detail === 3 ? 3.65 : 3.71], [y + 0.42, detail === 3 ? 3.65 : 3.71, detail === 3 ? 3.65 : 3.71]], n, PINK, { capTop: false, capBottom: false });
    lathe(out, 'stone', c, [[13.3, 3.6, 3.6], [13.5, 3.8, 3.8], [14, 3.8, 3.8]], n, LIGHT, { capTop: true, capBottom: detail === 3 });
    lathe(out, 'lead', c, [[14, 3.1, 3.1], [15.2, 2.5, 2.5], [18.4, 0.14, 0.14]], pick(detail, 6, 8, 8, 8), LEAD, { capTop: true, capBottom: false });
    if (detail > 1) {
      lathe(out, 'lead', c, [[18.3, 0.08, 0.08], [18.8, 0.26, 0.26], [19.3, 0.05, 0.05], [20.2, 0.05, 0.05]], 6, LEAD_2, { capTop: true, capBottom: false });
      const F = facade([c[0], c[1] + 3.6], [1, 0]);
      for (const y of [3.4, 9.4]) slit(out, F, s * 0.6, 0.2, y, y + 1.4, detail, { frame: 0 });
      const G = facade([c[0] + s * 3.62, c[1]], [0, -s]);
      for (const y of [3.4, 9.4]) slit(out, G, 0, 0.2, y, y + 1.4, detail, { frame: 0 });
    }
  }
}

/** The Marian front on the south side: a lower screen with the balcony window above a gabled door. */
function marian(out, detail) {
  const x = 14.9,
    z0 = -7.9,
    z1 = 10.9,
    H = 13.6,
    mid = 1.5;
  const F = facade([x, mid], [0, -1]),
    h = (z1 - z0) / 2;
  const top = detail > 1 ? [[-h, H], [-1.5, H], [0, H + 1.2], [1.5, H], [h, H]] : [[-h, H], [h, H]];
  face(out, 'stone', [[-h, FOOT], [h, FOOT], ...top.slice().reverse()].map(([u, y]) => F.P(u, y, 0)), out3(F), STONE);
  for (const s of [-1, 1]) {
    // canted ends
    const p = [x, mid - s * h],
      q = [S - 0.2, mid - s * (h + 0.9)];
    face(out, 'stone', [[...p], [...q]].flatMap(([a, c], i) => (i ? [[a, H, c], [a, FOOT, c]] : [[a, FOOT, c], [a, H, c]])), [0.2, 0, -s], STONE);
    face(out, 'stone', [[p[0], H, p[1]], [q[0], H, q[1]], [S - 0.2, H, mid], [p[0], H, mid]], [0, 1, 0], LIGHT);
  }
  if (detail > 1) {
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4]].map(([i, j]) => [top[i], top[j]])) {
      const q = (p, y, d) => F.P(p[0], p[1] + y, d);
      face(out, 'stone', [q(a, -0.3, 0.3), q(b, -0.3, 0.3), q(b, 0.1, 0.3), q(a, 0.1, 0.3)], out3(F), LIGHT);
      face(out, 'stone', [q(a, 0.1, 0.3), q(b, 0.1, 0.3), q(b, 0.1, -0.4), q(a, 0.1, -0.4)], [0, 1, 0], LIGHT);
      face(out, 'stone', [q(a, -0.3, 0.3), q(b, -0.3, 0.3), q(b, -0.3, 0), q(a, -0.3, 0)], [0, -1, 0], SHADE);
    }
    face(out, 'stone', [top[1], top[2], top[3]].map(([u, y]) => F.P(u, y + 0.1, -0.4)), out3(F, -1), SHADE);
  }
  bands(out, F, -h, h, detail === 1 ? [4.4, 9] : [0.9, 3.4, 5.9, 8.4, 10.9], detail, [[-1.7, 1.7, 7.6, 13], [-2.9, 2.9, -1, 7.4]]);
  if (!detail) return;
  if (detail === 1) {
    flat(out, 'glass', F, -0.95, 0.95, 8.8, 12.6, 0.14, DARK);
    pane(out, 'glass', F, [[-1.7, 0], [-1.7, 2.6], [0, 4.4], [1.7, 2.6], [1.7, 0]], 0.14, DOOR);
    return;
  }
  // the balcony window
  const o = [[-0.95, 8.6], [-0.95, 12], [0, 12.9], [0.95, 12], [0.95, 8.6]],
    w = [[-1.5, 8.3], [-1.5, 12.3], [0, 13.7], [1.5, 12.3], [1.5, 8.3]];
  pane(out, 'glass', F, o, 0.06, DARK);
  reveal(out, 'stone', F, w, o, 0.35, 0.35, PINK);
  reveal(out, 'stone', F, w, w, 0, 0.35, PINK);
  reveal(out, 'stone', F, o, o, 0.35, 0.06, SHADE);
  stud(out, 'stone', F, -1.5, 1.5, 8, 8.4, 0, 1.2, PINK, { bottom: true });
  for (const i of range(detail === 3 ? 13 : 5)) {
    const u = -1.4 + (2.8 * i) / (detail === 3 ? 12 : 4);
    stud(out, 'lead', F, u - 0.03, u + 0.03, 8.4, 9.5, 1.06, 1.12, LEAD_2, { top: false });
  }
  stud(out, 'lead', F, -1.45, 1.45, 9.5, 9.58, 1.02, 1.16, LEAD_2, { bottom: true });
  // two small windows and the empty niche between them
  for (const s of [-1, 1]) flat(out, 'glass', F, s * 1.35 - 0.38, s * 1.35 + 0.38, 5.3, 6.7, 0.07, DARK);
  flat(out, 'stone', F, -0.6, 0.6, 5, 7.4, 0.12, PINK);
  // the gabled door under a white lattice hood
  const d = [[-1.7, 0], [-1.7, 2.2], [0, 3.6], [1.7, 2.2], [1.7, 0]],
    e = [[-2.7, 0], [-2.7, 2.7], [0, 4.9], [2.7, 2.7], [2.7, 0]];
  pane(out, 'glass', F, d, 0.06, DOOR);
  reveal(out, 'concrete', F, e, d, 0.9, 0.9, WHITE);
  reveal(out, 'concrete', F, e, e, 0, 0.9, WHITE);
  reveal(out, 'concrete', F, d, d, 0.9, 0.06, SHADE);
}

/** The canopy on the terrace and the baptistery beneath it. */
function baptistery(out, detail) {
  const roof = [[-21, 8.6], [-21.6, 20.8], [-42.4, 16.3], [-41.9, 10]],
    c = [-26, 14.2];
  const eave = T + 3.9;
  // the canopy: a thin lead roof rising to the pavilion
  const lip = eave + 0.35;
  const ring = outwardRing(roof);
  for (const i of range(4)) {
    const [a, b] = [ring[i], ring[(i + 1) % 4]];
    const m = [(a[0] + b[0]) / 2 - (a[1] - b[1]) * 0, (a[1] + b[1]) / 2];
    const dir = [m[0] + 31.7, 0, m[1] - 13.9];
    face(out, 'lead', [[a[0], eave, a[1]], [b[0], eave, b[1]], [b[0], lip, b[1]], [a[0], lip, a[1]]], dir, LEAD_2);
    if (detail) face(out, 'concrete', [[a[0], eave, a[1]], [b[0], eave, b[1]], [-31, eave + 0.05, 14]], [0, -1, 0], SHADE);
  }
  // hipped top: ridge from the pavilion down to the tail
  const R0 = [c[0], eave + 1.2, c[1]],
    R1 = [-39.5, lip + 0.35, 13.1],
    at = ([x, z]) => [x, lip, z];
  face(out, 'lead', [at(roof[0]), at(roof[1]), R0], [0, 1, 0], LEAD);
  face(out, 'lead', [at(roof[1]), at(roof[2]), R1, R0], [0, 1, 0], LEAD);
  face(out, 'lead', [at(roof[2]), at(roof[3]), R1], [0, 1, 0], LEAD);
  face(out, 'lead', [at(roof[3]), at(roof[0]), R0, R1], [0, 1, 0], LEAD);
  // the pavilion's white upper stage and its roof
  const n = 8,
    turn = Math.PI / 8;
  lathe(out, 'stone', c, [[eave + 0.3, 3.1, 3.1], [T + 6.6, 3.1, 3.1]], n, LIGHT, { capTop: false, capBottom: false, rotation: turn });
  lathe(out, 'lead', c, [[T + 6.6, 3.5, 3.5], [T + 7.6, 2.4, 2.4], [T + 9.8, 0.12, 0.12]], n, LEAD, { capTop: true, capBottom: detail > 1, rotation: turn });
  // glazed walls and posts beneath
  lathe(out, 'glass', c, [[T - 0.4, 3.2, 3.2], [eave + 0.1, 3.2, 3.2]], n, DARK, { capTop: false, capBottom: false, rotation: turn });
  if (detail < 2) return;
  block(out, 'lead', c[0] - 0.06, c[1] - 0.06, c[0] + 0.06, c[1] + 0.06, T + 9.7, T + 11.4, LEAD_2);
  if (detail === 3)
    for (const F of faces(c, 3.1, 8, turn)) for (const i of range(4)) for (const y of [5.15, 5.8]) flat(out, 'glass', F, (i - 1.5) * 0.52 - 0.16, (i - 1.5) * 0.52 + 0.16, T + y, T + y + 0.32, 0.04, DARK);
  for (const a of spokes(8, 0.5)) {
    const p = [c[0] + 3.3 * Math.cos(a), c[1] + 3.3 * Math.sin(a)];
    block(out, 'concrete', p[0] - 0.16, p[1] - 0.16, p[0] + 0.16, p[1] + 0.16, T - 0.4, eave + 0.05, WHITE, { top: false });
  }
  for (const [x, z] of [[-21.9, 9.5], [-22.3, 19.8], [-30, 9.9], [-30, 18.2], [-35.5, 10.2], [-35.5, 17], [-41, 10.7], [-41.2, 15.8]]) block(out, 'concrete', x - 0.2, z - 0.2, x + 0.2, z + 0.2, T - 0.6, eave + 0.05, WHITE, { top: false });
}

/** The covered walk round the lower court: outer wall, inner columns and a tiled lean-to roof. */
function walk(out, detail) {
  const runs = [
    // [outer from, outer to, inner from, inner to]
    [[35.6, -17], [34.4, 49.6], [30.4, -17], [29.4, 48.2]],
    [[32.2, 53.4], [9.2, 54.4], [29.4, 48.2], [8, 50.4]],
  ];
  const H = 4.9,
    L = 3.5;
  const up = (p, y) => [p[0], y, p[1]];
  const court = [18, 20];
  runs.forEach(([a, b, c, d], i) => {
    const away = [(a[0] + b[0]) / 2 - court[0], 0, (a[1] + b[1]) / 2 - court[1]].map((v) => v / 20),
      home = away.map((v) => -v);
    face(out, 'stone', [up(a, FOOT), up(b, FOOT), up(b, H), up(a, H)], away, STONE);
    face(out, 'tile', [up(a, H + 0.05), up(b, H + 0.05), up(d, L + 0.25), up(c, L + 0.25)], [0, 1, 0], CLAY);
    if (detail < 2) {
      face(out, 'glass', [up(c, FOOT), up(d, FOOT), up(d, L), up(c, L)], home, SHADE);
    } else {
      face(out, 'stone', [up(a, 0), up(b, 0), up(b, H), up(a, H)].map((p) => [p[0] + home[0] * 0.02, p[1], p[2] + home[2] * 0.02]), home, SHADE);
      face(out, 'tile', [up(a, H), up(b, H), up(d, L), up(c, L)], [0, -1, 0], SHADE);
      const len = Math.sqrt((d[0] - c[0]) * (d[0] - c[0]) + (d[1] - c[1]) * (d[1] - c[1])),
        n = Math.round(len / 3.6);
      const G = i ? facade(c, [(d[0] - c[0]) / len, (d[1] - c[1]) / len]) : facade(c, [(d[0] - c[0]) / len, (d[1] - c[1]) / len]);
      const sign = G.normal[0] * home[0] + G.normal[1] * home[2] > 0 ? 1 : -1;
      const beam = (y, Y, d0, d1, color) => {
        const [p, q] = [d0 * sign, d1 * sign].sort((k, l) => k - l);
        for (const [e, dir] of [[p, -1], [q, 1]]) face(out, 'concrete', [G.P(0, y, e), G.P(len, y, e), G.P(len, Y, e), G.P(0, Y, e)], out3(G, dir), color);
        face(out, 'concrete', [G.P(0, y, p), G.P(len, y, p), G.P(len, y, q), G.P(0, y, q)], [0, -1, 0], SHADE);
      };
      beam(L - 0.35, L + 0.25, -0.25, 0.25, WHITE);
      for (const j of range(n + 1)) {
        const [x, , z] = G.P((len * j) / n, 0, 0);
        block(out, 'concrete', x - 0.2, z - 0.2, x + 0.2, z + 0.2, -0.8, L - 0.3, WHITE, { top: false });
      }
    }
    const ends = i ? [[b, d]] : [[a, c]];
    for (const [p, q] of ends) face(out, 'stone', [up(p, FOOT), up(q, FOOT), up(q, L + 0.25), up(p, H)], i ? [-1, 0, 0] : [0, 0, -1], STONE);
  });
  // the outer corner, cut across
  const [p, q] = [runs[0][1], runs[1][0]];
  face(out, 'stone', [up(p, FOOT), up(q, FOOT), up(q, H), up(p, H)], [1, 0, 1], STONE);
  face(out, 'tile', [up(p, H + 0.05), up(q, H + 0.05), up(runs[0][3], L + 0.25)], [0, 1, 0], CLAY);
}

function build(out, detail) {
  hall(out, detail);
  dome(out, detail);
  chancel(out, detail);
  front(out, detail);
  marian(out, detail);
  baptistery(out, detail);
  walk(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'concrete', 'lead', 'glass'] });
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
