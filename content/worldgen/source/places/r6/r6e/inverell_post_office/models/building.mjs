/**
 * Inverell Post Office, New South Wales (1904, office of Walter Liberty Vernon): a two-storey Arts and Crafts front with
 * an open loggia below and above, walls of cream roughcast over a light brown brick base, heavy sandstone arches, a
 * parapeted gable in the middle and a bell-cast corrugated roof with a louvred cupola. Behind it a second hipped roof
 * over the rear rooms, a verandah on brick piers along the drive on the left, and the single-storey wings of 1913-18.
 *
 * Frame (footprint.json): origin on the pavement line at the middle of the front, +Z to Otho Street (north-east), +X to
 * the viewer's right (north-west), Y = 0 the pavement. Three photographs of the front and one of the back were fitted
 * together; the scale comes from the brick courses (86 mm) and agrees with the mapped length. The back follows a
 * heritage plan over an aerial photograph and the rear photograph. Its north-west side is not in any photograph used.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { write } from './letters.mjs';
import { DOWN, SIDES, TAU, UP, arch, block, face, flat, frame, looking, mix, mould, outOf, pick, range, rod, shift, strip, stud, stud2, turn, wall, wallTo } from './parts.mjs';

export const surfaces = {
  render: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.55 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  base: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.9 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const CREAM = rgb('e9ddb2'),
  SHADE = rgb('cdbf96'),
  BRICK = rgb('c08c60'),
  RED_BRICK = rgb('a95e40'),
  STONE = rgb('d6b990'),
  WORN = rgb('bbab90'),
  GREY_STONE = rgb('a89e8b'),
  ROOF = rgb('bcc4c7'),
  ZINC = rgb('cdd1d1'),
  MAROON = rgb('6b2b2b'),
  RAFTER = rgb('4a2b27'),
  SOFFIT = rgb('6d4a3e'),
  WHITE = rgb('ecebe5'),
  GLASS = rgb('343b42'),
  ROOM = rgb('4b3a31'),
  LOCKER = rgb('26282b'),
  DOOR = rgb('a3161f'),
  RED = rgb('bf1f2b'),
  POT = rgb('c9633d'),
  STEEL = rgb('9b9ea0'),
  FLOOR = rgb('a79c8a'),
  LETTER = rgb('74292a');

const FOOT = -1.5,
  /** Front range: half its length, its back, half the gabled bay at the kneelers, how far the bay stands forward. */
  W = 9.07,
  ZB = -6.9,
  BAY = 3.67,
  OUT = 0.18,
  /** Heights: plinth course, foot of the stone, springing of the lower arches, sill, springing and soffit above. */
  P0 = 0.51,
  P1 = 0.71,
  S0 = 2.0,
  S1 = 2.76,
  SILL = 5.72,
  UPPER = 7.07,
  EAVE = 7.64,
  TOP = 7.76,
  CEIL = 7.9,
  DEEP = 0.38,
  LOGGIA = -2.6,
  LOWER = [4.905, 7.07],
  R0 = 0.815,
  R1 = 1.225;
/** The rear block: walls, eaves, ridge. */
const REAR = { x0: -W, x1: 8, z0: -14.85, z1: ZB, over: 0.9, eave: 8.36, ridge: 11.45, top: 8.9 };

const box = (u, half, low, top) => ({ u, half, low, spring: top, kind: 'flat', rise: 0 });
const round = (u, half, spring, low = spring) => ({ u, half, low, spring, kind: 'round' });
const segment = (u, half, low, spring) => ({ u, half, low, spring, rise: 0.13, kind: 'segment' });
/** A wall strip left standing between openings given as [from, to]. */
function piers(out, slot, F, a, b, y, Y, holes, color) {
  let u = a;
  for (const [l, r] of holes) {
    if (l - u > 1e-3) flat(out, slot, F, u, l, y, Y, 0, color);
    u = r;
  }
  if (b - u > 1e-3) flat(out, slot, F, u, b, y, Y, 0, color);
}
/** A flat ring of voussoirs over an opening, cut off at the lines u = lo and u = hi. */
function ring(out, F, c, y, r, R, n, color, { lo = -1e9, hi = 1e9, d = 0.012 } = {}) {
  const at = range(n + 1).map((i) => Math.PI * (1 - i / n)),
    inner = at.map((t) => [c + r * Math.cos(t), y + r * Math.sin(t)]),
    outer = at.map((t) => {
      const k = Math.cos(t),
        q = k > 1e-6 ? Math.min(R, (hi - c) / k) : k < -1e-6 ? Math.min(R, (c - lo) / -k) : R;
      return [c + q * k, y + q * Math.sin(t)];
    });
  strip(out, 'stone', F, outer, inner, d, d, color);
}
/** A stone sill or string from u = a to b. */
function ledge(out, d, F, a, b, y, Y, d0, d1) {
  if (d === 0) flat(out, 'stone', F, a, b, y, Y, d1, STONE);
  else stud(out, 'stone', F, a, b, y, Y, d0, d1, STONE, { bottom: true });
}
/** A flat plate of any convex outline [u, y], from d0 out to d1. */
function plate(out, slot, F, pts, d0, d1, color, { back = true, skip = [] } = {}) {
  const m = [0, 1].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
  face(out, slot, pts.map(([u, y]) => F.P(u, y, d1)), outOf(F), color);
  if (back) face(out, slot, pts.map(([u, y]) => F.P(u, y, d0)), outOf(F, -1), color);
  pts.forEach((p, i) => {
    if (skip.includes(i)) return;
    const q = pts[(i + 1) % pts.length],
      n = [q[1] - p[1], p[0] - q[0]],
      k = n[0] * ((p[0] + q[0]) / 2 - m[0]) + n[1] * ((p[1] + q[1]) / 2 - m[1]) < 0 ? -1 : 1;
    face(out, slot, [F.P(...p, d0), F.P(...q, d0), F.P(...q, d1), F.P(...p, d1)], [F.along[0] * n[0] * k, n[1] * k, F.along[1] * n[0] * k], color);
  });
}
/** Sides and head of an opening cut `deep` into a wall, with its sill. */
function reveal(out, slot, F, line, d0, d1, color, sill = true) {
  strip(out, slot, F, line, line, d0, d1, color);
  if (!sill) return;
  const [a, b] = [line[0], line.at(-1)];
  quad4(out, slot, F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), color);
}

/** A double-hung window under a flat or low arched head: small panes above when asked, white frame, stone sill. */
function sash(out, d, F, hole, { panes = [3, 1], deep = 0.12, slot = 'brick', tint = BRICK, sill = STONE, mid = 0.5 } = {}) {
  const { u, half, low, spring } = hole,
    top = spring + (hole.rise ?? 0),
    [a, b] = [u - half, u + half];
  if (d < 2) return flat(out, 'glass', F, a, b, low, top, 0.025, GLASS);
  const line = arch(hole, d > 2 ? 3 : 2),
    G = shift(F, -deep);
  reveal(out, slot, F, line, 0, -deep, tint);
  flat(out, 'glass', G, a, b, low, top, 0, GLASS);
  frame(out, 'paint', G, a, b, low, spring + 0.02, 0.07, d > 2 ? 0.05 : 0.02, WHITE);
  if (hole.kind === 'segment') flat(out, 'paint', G, a, b, spring - 0.03, top, 0.02, WHITE);
  const m = mix(low, spring, mid);
  flat(out, 'paint', G, a + 0.05, b - 0.05, m - 0.035, m + 0.035, 0.035, WHITE);
  for (const i of range(panes[0])) { const v = mix(a + 0.07, b - 0.07, (i + 1) / (panes[0] + 1)); flat(out, 'paint', G, v - 0.014, v + 0.014, m, spring - 0.05, 0.02, WHITE); }
  for (const i of range(panes[1])) { const v = mix(m, spring - 0.05, (i + 1) / (panes[1] + 1)); flat(out, 'paint', G, a + 0.06, b - 0.06, v - 0.014, v + 0.014, 0.024, WHITE); }
  if (sill) stud(out, 'stone', F, a - 0.08, b + 0.08, low - 0.19, low, 0, 0.06, sill, { bottom: true });
}
/** A window of `n` lights side by side in a white frame. */
function lights(out, d, F, [a, b, y, Y], n, { slot = 'render', tint = CREAM, deep = 0.12 } = {}) {
  if (d < 2) return flat(out, 'glass', F, a, b, y, Y, 0.02, GLASS);
  const G = shift(F, -deep);
  reveal(out, slot, F, [[a, y], [a, Y], [b, Y], [b, y]], 0, -deep, tint);
  flat(out, 'glass', G, a, b, y, Y, 0, GLASS);
  frame(out, 'paint', G, a, b, y, Y, 0.075, d > 2 ? 0.05 : 0.02, WHITE);
  for (const i of range(n - 1)) { const v = mix(a, b, (i + 1) / n); flat(out, 'paint', G, v - 0.045, v + 0.045, y + 0.06, Y - 0.06, 0.04, WHITE); }
}

/** The plinth: brick set forward, a splayed course of stone on it, closed at both ends. */
function plinth(out, d, path) {
  mould(out, 'brick', path, [[0.1, FOOT], [0.1, P0]], BRICK, { closed: false });
  mould(out, 'stone', path, d ? [[0.1, P0], [0.09, P0 + 0.02], [0, P1]] : [[0.1, P0], [0, P1]], STONE, { closed: false });
  for (const [i, j, k] of [[0, 1, -1], [path.length - 1, path.length - 2, 1]]) {
    const [x, z] = path[i],
      t = [(x - path[j][0]), (z - path[j][1])],
      l = Math.hypot(...t),
      n = [(-t[1] / l) * k, (t[0] / l) * k],
      P = (q, y) => [x + n[0] * q, y, z + n[1] * q],
      dir = [t[0] / l, 0, t[1] / l];
    face(out, 'brick', [P(0, FOOT), P(0.1, FOOT), P(0.1, P0), P(0, P0)], dir, BRICK);
    face(out, 'stone', [P(0, P0), P(0.1, P0), P(0, P1)], dir, STONE);
  }
}

/** The bay's walls lean in: `u` moves out below the kneelers, only near the corners. */
function battered(F) {
  const lean = (u, y) => u + Math.sign(u) * Math.min(1, Math.max(0, (Math.abs(u) - 3.05) / (BAY - 3.05))) * 0.0388 * (8.45 - Math.min(8.45, Math.max(0.5, y)));
  return { ...F, P: (u, y, q = 0) => F.P(lean(u, y), y, q) };
}
const FRONT = looking.front(0),
  CENTRE = battered(looking.front(OUT));

/** The two-storey front range: loggia arches, upper openings, gabled bay. */
function range1(out, d) {
  const n = pick(d, 4, 8, 12, 24),
    steps = Math.max(2, n / 4);
  // Wings of the front.
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-W, -3.5] : [3.5, W],
      low = LOWER.map((u) => u * s).sort((p, q) => p - q),
      cuts = low.map((u) => [u - R0, u + R0]),
      up = [4.945, 7.13].map((u) => u * s).sort((p, q) => p - q),
      corner = s < 0 ? [-W, -8.23] : [8.23, W];
    const open = d > 0 ? cuts : [];
    flat(out, 'brick', FRONT, a, b, P1, 1.43, 0, BRICK);
    piers(out, 'brick', FRONT, a, b, 1.43, S0, open, BRICK);
    flat(out, 'stone', FRONT, cuts[0][1], cuts[1][0], 1.43, S0, 0.012, STONE);
    piers(out, 'stone', FRONT, a, b, S0, S1, open, STONE);
    if (s > 0) flat(out, 'brick', FRONT, ...corner, S0, 2.52, 0.012, BRICK);
    wall(out, 'render', FRONT, a, b, S1, TOP, d > 0 ? [...low.map((u) => round(u, R0, S1)), ...up.map((u) => box(u, 0.79, SILL, 7.42))] : [], CREAM, { steps });
    low.forEach((u, i) => {
      const m = (low[0] + low[1]) / 2;
      ring(out, FRONT, u, S1, R0, R1, n, STONE, i ? { lo: m } : { hi: m });
      opening(out, d, FRONT, round(u, R0, S1, 1.43), steps);
    });
    const run = s < 0 ? [-8.23, -3.7] : [3.7, 8.23];
    ledge(out, d, FRONT, ...run, 1.22, 1.43, 0, 0.05);
    ledge(out, d, FRONT, ...run, SILL - 0.21, SILL, 0, 0.06);
    // Upstairs: an open balcony by the bay, a glazed room at the corner.
    for (const u of up) {
      const q = [u - 0.79, u + 0.79, SILL, 7.42];
      if (Math.abs(u) > 6) lights(out, d, FRONT, q, 2);
      else balcony(out, d, FRONT, box(u, 0.79, SILL, 7.42), 1);
    }
  }
  bay(out, d, n);
  for (const s of SIDES) end(out, d, n, s);
}
/** An arch into the lower loggia: open where there are triangles for the room, else a dark panel set back. */
function opening(out, d, F, hole, steps, deep = DEEP) {
  const line = arch(hole, steps);
  if (d === 0) return face2(out, 'dark', F, line, 0.03, ROOM);
  reveal(out, 'stone', F, line, 0.012, -deep, STONE);
  if (d === 1) face2(out, 'dark', F, line, -deep, ROOM);
}
const face2 = (out, slot, F, line, q, color) => face(out, slot, line.map(([u, y]) => F.P(u, y, q)), outOf(F), color);
/** An opening of the upper loggia with its cream rail. */
function balcony(out, d, F, hole, steps, slot = 'render', tint = CREAM, thick = DEEP) {
  const line = arch(hole, steps),
    deep = d > 1 ? thick : 0.3,
    [a, b, y] = [hole.u - hole.half, hole.u + hole.half, hole.low];
  if (d === 0) return face2(out, 'dark', F, line, 0.03, ROOM);
  reveal(out, slot, F, line, 0.012, -deep, tint);
  if (d === 1) return face2(out, 'dark', F, line, -deep, ROOM);
  stud2(out, 'paint', shift(F, -0.16), a, b, y + 0.09, y + 0.15, 0.06, CREAM, true);
  if (d > 2) for (const i of range(14)) { const u = mix(a, b, (i + 0.5) / 14); flat(out, 'paint', shift(F, -0.16), u - 0.012, u + 0.012, y, y + 0.09, 0, CREAM); }
}

/** The middle bay: entrance arch, name, three arches, gable with kneelers, coping and a carved stone on top. */
function bay(out, d, n) {
  const F = CENTRE,
    steps = Math.max(2, n / 4),
    r = 2.11,
    R = 2.78,
    three = [-1.98, 0, 1.98],
    foot = 8.5;
  const top = [[-BAY, foot], [-2.772, foot], [-2.77, 8.76], [-0.52, 10.25], [0.52, 10.25], [2.77, 8.76], [2.772, foot], [BAY, foot]];
  const holes = [round(0, r + 0.05, S0), ...three.map((u) => round(u, 0.725, UPPER, SILL))];
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-BAY, -r] : [r, BAY];
    flat(out, 'brick', F, a, b, P1, S0, 0, BRICK);
    // The stones beside the arch, from its back to the corner.
    const m = Math.round(steps / 2);
    for (const i of range(m)) {
      const [p, q] = [i, i + 1].map((k) => (0.76 * k) / m),
        at = (v) => s * Math.sqrt((R - 0.03) * (R - 0.03) - v * v);
      face(out, 'stone', [F.P(at(p), S0 + p, 0.012), F.P(s * BAY, S0 + p, 0.012), F.P(s * BAY, S0 + q, 0.012), F.P(at(q), S0 + q, 0.012)], outOf(F), STONE);
    }
    // Stone between the outer upper arch and the corner, and the wall's thickness beside the wings.
    const v = s < 0 ? [-BAY, -2.705] : [2.705, BAY];
    flat(out, 'stone', F, ...v, 6.55, UPPER, 0.012, WORN);
    for (const [y, Y, slot, color] of [[P1, S0, 'brick', BRICK], [S0, S1, 'stone', STONE], [S1, 7.5, 'render', CREAM]]) face(out, slot, [F.P(s * BAY, y, -OUT), F.P(s * BAY, y, 0), F.P(s * BAY, Y, 0), F.P(s * BAY, Y, -OUT)], [s, 0, 0], color);
    face(out, 'render', [F.P(s * BAY, 7.5, -0.42), F.P(s * BAY, 7.5, 0), F.P(s * BAY, foot, 0), F.P(s * BAY, foot, -0.42)], [s, 0, 0], CREAM);
  }
  wallTo(out, 'render', F, S0, top, d > 0 ? holes : [], CREAM, { steps });
  for (let i = 0; i + 1 < top.length; i++) if (top[i + 1][0] - top[i][0] > 0.01) face(out, 'render', [F.P(top[i][0], 7.4, -0.4), F.P(top[i + 1][0], 7.4, -0.4), F.P(...top[i + 1], -0.4), F.P(...top[i], -0.4)], outOf(F, -1), CREAM);
  ring(out, F, 0, S0, r, R, n * 2, STONE);
  opening(out, d, F, round(0, r, S0, P1 - 0.01), steps * 2, DEEP + OUT);
  three.forEach((u, i) => {
    ring(out, F, u, UPPER, 0.725, 1.105, n, WORN, { lo: i ? u - 0.99 : -1e9, hi: i < 2 ? u + 0.99 : 1e9 });
    balcony(out, d, F, round(u, 0.725, UPPER, SILL), steps, 'stone', STONE, DEEP + OUT);
    if (i) flat(out, 'stone', F, u - 1.255, u - 0.725, SILL, UPPER, 0.012, STONE);
  });
  ledge(out, d, F, -2.96, 2.96, SILL - 0.22, SILL, 0, 0.07);
  if (d === 0) flat(out, 'stone', F, -3.03, 3.03, 4.92, 5.34, 0.03, STONE);
  else stud(out, 'stone', F, -3.03, 3.03, 4.92, 5.34, 0, 0.04, STONE, { bottom: true });
  if (d === 1) for (const [a, b] of [[-2.99, -0.75], [-0.19, 0.89], [1.48, 2.94]]) flat(out, 'dark', F, a, b, 5.06, 5.2, 0.05, LETTER);
  if (d > 1) for (const [word, u, wide] of [['INVERELL', -1.87, 2.24], ['POST', 0.35, 1.08], ['OFFICE', 2.21, 1.46]]) write(out, 'dark', F, word, u, 4.99, 0.28, 0.048, LETTER, { w: 0.05, wide });
  // Kneelers, coping, the stone at the top.
  const [k0, k1] = [-0.42, 0.06];
  for (const s of SIDES) {
    const M = (pts) => pts.map(([u, y]) => [u * s, y]);
    plate(out, 'stone', F, M([[3.12, foot], [BAY + 0.03, foot], [BAY + 0.03, 8.99], [3.12, 8.99]]), k0, k1, GREY_STONE);
    plate(out, 'stone', F, M([[2.77, foot], [3.13, foot], [3.13, 8.78], [2.85, 8.91], [2.77, 8.77]]), k0, k1, GREY_STONE, { skip: [1] });
    plate(out, 'stone', F, M([[2.76, 8.75], [2.85, 8.91], [0.62, 10.42], [0.51, 10.24]]), k0, k1, GREY_STONE, { skip: [0, 2] });
  }
  const line = pick(d, [[0.52, 10.24], [0.62, 10.42], [0.3, 11], [0.16, 11.38]], [[0.52, 10.24], [0.62, 10.42], [0.38, 10.8], [0.25, 11.2], [0.14, 11.38]], [[0.52, 10.24], [0.62, 10.42], [0.47, 10.6], [0.36, 10.8], [0.29, 11.02], [0.25, 11.2], [0.16, 11.33], [0.05, 11.38]], [[0.52, 10.24], [0.62, 10.42], [0.54, 10.5], [0.45, 10.62], [0.38, 10.76], [0.33, 10.9], [0.29, 11.04], [0.255, 11.19], [0.21, 11.28], [0.13, 11.35], [0.04, 11.38]]),
    c = 0.03;
  for (let i = 0; i + 1 < line.length; i++) {
    const [[p, y], [q, Y]] = [line[i], line[i + 1]];
    plate(out, 'stone', F, [[c - p, y], [c + p, y], [c + q, Y], [c - q, Y]], k0, k1, GREY_STONE, { skip: i + 2 < line.length ? [0, 2] : [0] });
  }
  if (d > 1) {
    plate(out, 'stone', F, [[c - 0.15, 10.62], [c - 0.07, 10.57], [c + 0.07, 10.57], [c + 0.15, 10.62], [c + 0.16, 11.02], [c - 0.12, 11.02]], k1, k1 + 0.05, STONE, { back: false });
  }
}

/** An end of the front range: the loggia's side arch, windows above; a round-headed window on the right. */
function end(out, d, n, s) {
  const F = s > 0 ? looking.right(W) : looking.left(-W),
    steps = Math.max(2, n / 4),
    at = (z) => (s > 0 ? -z : z),
    span = (z0, z1) => [at(z0), at(z1)].sort((p, q) => p - q),
    door = at(-1.27),
    pane = at(-3.62),
    [a, b] = span(0, ZB),
    ups = s > 0 ? [[at(-1.07), 0.78], [at(-3.67), 0.78]] : [[at(-0.9), 0.55], [at(-3.45), 0.56]],
    cut = [door - R0, door + R0],
    hole = [pane - R0, pane + R0],
    both = d === 0 ? [] : s > 0 ? [cut, hole] : [cut],
    mid = (door + pane) / 2;
  if (s > 0) {
    piers(out, 'brick', F, a, b, P1, 1.85, [cut], BRICK);
    piers(out, 'brick', F, a, b, 1.85, S0, both, BRICK);
  } else piers(out, 'brick', F, a, b, P1, S0, both, BRICK);
  piers(out, 'stone', F, a, b, S0, S1, both, STONE);
  if (s > 0) flat(out, 'brick', F, 0, cut[0], S0, 2.52, 0.012, BRICK);
  wall(out, 'render', F, a, b, S1, TOP, d > 0 ? [...both.map(([p, q]) => round((p + q) / 2, R0, S1)), ...ups.map(([u, h]) => box(u, h, SILL, 7.42))] : [], CREAM, { steps });
  ring(out, F, door, S1, R0, R1, n, STONE, s > 0 ? { hi: mid } : {});
  opening(out, d, F, round(door, R0, S1, P1 - 0.01), steps);
  for (const [u, h] of ups) lights(out, d, F, [u - h, u + h, SILL, 7.42], 2);
  ledge(out, d, F, ...span(s > 0 ? -0.2 : -0.25, s > 0 ? -4.6 : -4.15), SILL - 0.21, SILL, 0, 0.06);
  if (s < 0) return;
  // The round-headed window, whose stone sill sags like a bowl.
  ring(out, F, pane, S1, R0, R1, n, STONE, { lo: mid });
  const m = Math.max(2, steps * 2),
    sag = range(m + 1).map((i) => { const t = -1 + (2 * i) / m; return [pane + t * R0, 1.85 + 0.46 * t * t]; });
  for (let i = 0; i < m; i++) {
    const [p, q] = [sag[i], sag[i + 1]];
    face(out, 'stone', [F.P(p[0], 1.84, 0.012), F.P(q[0], 1.84, 0.012), F.P(...q, 0.012), F.P(...p, 0.012)].filter((v, k, all) => k === 0 || Math.hypot(...v.map((c, j) => c - all[k - 1][j])) > 1e-4), outOf(F), STONE);
    if (d > 1) {
      quad4(out, 'stone', F.P(...p, 0.012), F.P(...q, 0.012), F.P(...q, -0.14), F.P(...p, -0.14), STONE);
      const [e, f] = [p, q].map(([u, y]) => [u + (u - pane) * 0.14, y - 0.2 - 0.02 * Math.abs(u - pane)]);
      face(out, 'stone', [F.P(...e, 0.014), F.P(...f, 0.014), F.P(...q, 0.014), F.P(...p, 0.014)], outOf(F), STONE);
    }
  }
  const line = arch(round(pane, R0, S1, 1.85), steps);
  if (d < 2) return face2(out, 'glass', F, line, 0.03, GLASS);
  reveal(out, 'stone', F, line, 0.012, -0.14, STONE);
  const G = shift(F, -0.14);
  face2(out, 'glass', G, line, 0, GLASS);
  const inner = arch(round(pane, R0 - 0.07, S1, 1.85), steps);
  strip(out, 'paint', G, line, inner, 0.02, 0.02, WHITE);
  flat(out, 'paint', G, pane - 0.03, pane + 0.03, 1.85, S1 + R0 - 0.05, 0.03, WHITE);
  flat(out, 'paint', G, hole[0] + 0.05, hole[1] - 0.05, S1 - 0.03, S1 + 0.03, 0.035, WHITE);
  for (const k of SIDES) face(out, 'paint', [[0.02, 0.03], [0.07, 0.0], [0.58, 0.51], [0.54, 0.55]].map(([u, y]) => G.P(pane + k * u, S1 + y, 0.028)), outOf(G), WHITE);
}

/** The rooms seen through the open arches: floors, back walls with door and windows, ceilings, the wall's inner face. */
function loggia(out, d) {
  if (d < 2) return;
  const B = looking.front(LOGGIA),
    I = looking.back(-DEEP),
    xi = W - DEEP,
    zi = -DEEP,
    steps = pick(d, 0, 0, 3, 6),
    floor = (y, a, b, z, Z, color, slot = 'base') => face(out, slot, [[a, y, z], [b, y, z], [b, y, Z], [a, y, Z]], UP, color),
    roof = (y, color) => face(out, 'paint', [[-xi, y, LOGGIA], [xi, y, LOGGIA], [xi, y, zi], [-xi, y, zi]], DOWN, color);
  // Ground floor.
  floor(P1 - 0.01, -W, W, LOGGIA, zi, FLOOR);
  floor(P1 - 0.01, -2.11, 2.11, zi, OUT, FLOOR);
  for (const s of SIDES) floor(P1 - 0.01, s < 0 ? -W : xi, s < 0 ? -xi : W, -2.085, -0.455, FLOOR);
  roof(4.5, SHADE);
  flat(out, 'brick', B, -xi, xi, P1 - 0.01, 2.07, 0, BRICK);
  flat(out, 'stone', B, -xi, xi, 2.07, 4.5, 0, STONE);
  for (const a of [[-0.8, -2.11 - 0.01, 0.1], [0.8, 2.12, 0.1]]) flat(out, 'base', B, ...[a[0], a[1] * 1.6].sort((p, q) => p - q), P1, P1 + 0.16, 0.02, FLOOR);
  // Inner faces of the front and end walls, with the arches in them.
  const arches = [...SIDES.flatMap((s) => LOWER.map((u) => round(u * s, R0, S1, 1.43))), round(0, 2.11, S0, P1 - 0.01)];
  wall(out, 'render', I, -xi, xi, P1 - 0.01, 4.5, arches, SHADE, { steps: steps * 2 });
  for (const s of SIDES) {
    const E = s > 0 ? looking.left(xi) : looking.right(-xi),
      z = (v) => (s > 0 ? v : -v),
      [a, b] = [z(LOGGIA), z(zi)].sort((p, q) => p - q);
    wall(out, 'render', E, a, b, P1 - 0.01, 4.5, [round(z(-1.27), R0, S1, P1 - 0.01)], SHADE, { steps });
    flat(out, 'render', E, a, b, 5.1, CEIL, 0, SHADE);
  }
  entrance(out, d, B);
  for (const [u, half, y, Y] of [[-4.95, 0.76, 2.37, 3.24], [4.75, 0.55, 1.75, 3.3]]) sash(out, d, shift(B, 0.06), box(u, half, y, Y), { panes: u > 0 ? [2, 2] : [0, 0], deep: 0.05, slot: 'stone', tint: STONE });
  flat(out, 'dark', B, -7.45, -6.5, P1, 2.65, 0.02, LOCKER);
  // Upper floor: a brown brick wall with the balcony door and two windows, glazed rooms at the corners.
  floor(5.1, -xi, xi, LOGGIA, zi, FLOOR);
  roof(CEIL, SHADE);
  flat(out, 'brick', B, -xi, xi, 5.1, CEIL, 0, BRICK);
  wall(out, 'render', I, -6.05, 6.05, 5.1, CEIL, [...SIDES.map((s) => box(4.945 * s, 0.79, SILL, 7.42)), ...[-1.98, 0, 1.98].map((u) => round(u, 0.725, UPPER, SILL))], SHADE, { steps });
  for (const s of SIDES) for (const k of SIDES) face(out, 'render', [[s * 6.05 - k * 0.05, 5.1, LOGGIA], [s * 6.05 - k * 0.05, 5.1, zi], [s * 6.05 - k * 0.05, CEIL, zi], [s * 6.05 - k * 0.05, CEIL, LOGGIA]], [-k, 0, 0], SHADE);
  flat(out, 'dark', B, -0.6, 0.62, 5.1, 7.2, 0.02, LOCKER);
  frame(out, 'paint', B, -0.62, 0.64, 7.18, 7.74, 0.07, 0.03, WHITE);
  flat(out, 'glass', B, -0.56, 0.58, 7.24, 7.68, 0.015, GLASS);
  if (d > 2) for (const i of range(4)) flat(out, 'paint', B, -0.56 + 0.228 * (i + 1) - 0.02, -0.56 + 0.228 * (i + 1) + 0.02, 7.24, 7.68, 0.026, WHITE);
  for (const [u, half] of [[2, 0.45], [-4.9, 0.5], [4.9, 0.5]]) sash(out, d, shift(B, 0.06), box(u, half, 5.35, 7.6), { panes: [3, 2], deep: 0.05 });
}
/** The red door with its side lights and fanlight, the shop sign over it and the windows beside it. */
function entrance(out, d, B) {
  const F = shift(B, 0.04),
    y = P1;
  flat(out, 'paint', F, -0.8, 0.8, y, 3.92, 0, WHITE);
  flat(out, 'dark', F, -0.55, 0.55, y, 3.22, 0.02, DOOR);
  for (const [a, b] of [[1.0, 1.52], [1.85, 3.1]]) flat(out, 'glass', F, -0.41, 0.41, a, b, 0.03, GLASS);
  for (const s of SIDES) {
    flat(out, 'glass', F, s * 0.7 - 0.07, s * 0.7 + 0.07, 1, 3.1, 0.02, GLASS);
    const [a, b] = s < 0 ? [-3.15, -1.4] : [1.4, 3.15];
    frame(out, 'paint', F, a, b, 2.32, 3.92, 0.08, 0.03, WHITE);
    flat(out, 'glass', F, a + 0.08, b - 0.08, 2.4, 3.32, 0.01, GLASS);
    flat(out, 'paint', F, a + 0.08, b - 0.08, 3.32, 3.42, 0.03, WHITE);
    grid(out, d, F, a + 0.08, b - 0.08, 3.42, 3.84, 8);
    flat(out, 'stone', F, a - 0.05, b + 0.05, 2.12, 2.32, 0.03, STONE);
  }
  grid(out, d, F, -0.72, 0.72, 3.42, 3.82, 8);
  flat(out, 'dark', F, -0.97, 0.42, 3.93, 4.25, 0.05, RED);
  flat(out, 'dark', F, 0.42, 1.08, 3.93, 4.25, 0.05, LOCKER);
  if (d > 2) {
    write(out, 'paint', F, 'POST', 0.12, 3.99, 0.17, 0.056, WHITE, { w: 0.035, wide: 0.6 });
    write(out, 'paint', F, 'SHOP', 0.74, 3.99, 0.15, 0.056, WHITE, { w: 0.028, wide: 0.52 });
    disc(out, F, -0.45, 4.09, 0.1, 14, 0.056, WHITE);
    flat(out, 'dark', F, -0.47, -0.44, 3.99, 4.14, 0.06, RED);
  }
}
/** A band of small panes, three high. */
function grid(out, d, F, a, b, y, Y, n) {
  flat(out, 'glass', F, a, b, y, Y, 0.012, GLASS);
  if (d < 3) return flat(out, 'paint', F, a, b, (y + Y) / 2 - 0.03, (y + Y) / 2 + 0.03, 0.02, WHITE);
  for (const i of range(n - 1)) { const u = mix(a, b, (i + 1) / n); flat(out, 'paint', F, u - 0.02, u + 0.02, y, Y, 0.022, WHITE); }
  for (const i of range(2)) { const v = mix(y, Y, (i + 1) / 3); flat(out, 'paint', F, a, b, v - 0.018, v + 0.018, 0.026, WHITE); }
}
function disc(out, F, u, y, r, n, q, color) {
  const at = (i) => F.P(u + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU), q);
  for (const i of range(n)) face(out, 'paint', [at(i), at(i + 1), F.P(u, y, q)], outOf(F), color);
}

/** Eaves along a line: gutter, boards on the slope behind it, rafter ends. `over` is their depth, a and b the corners. */
function eaves(out, d, F, a, b, y, over, slope, { ia = 0, ib = 0, gutter = MAROON, step = 0.62 } = {}) {
  const drop = 0.1,
    G = 0.13;
  if (d > 0) stud(out, 'dark', F, a, b, y - G, y + 0.01, -0.02, 0.1, gutter, { bottom: true });
  else flat(out, 'dark', F, a, b, y - G, y, 0, gutter);
  face(out, 'paint', [F.P(a, y - drop, 0), F.P(b, y - drop, 0), F.P(b - ib, y - drop + over * slope, -over), F.P(a + ia, y - drop + over * slope, -over)], DOWN, SOFFIT);
  if (d < 2) return;
  const n = Math.round((b - a - ia - ib) / (d > 2 ? step : step * 2)),
    w = 0.03,
    h = 0.13;
  for (const i of range(n + 1)) {
    const u = mix(a + ia + 0.06, b - ib - 0.06, i / n),
      P = (v, p, q) => F.P(v, y - drop - p + q * slope, -q),
      [f, e] = [0.04, over];
    for (const s of SIDES) face(out, 'paint', [P(u + s * w, 0, f), P(u + s * w, h, f), P(u + s * w, h, e), P(u + s * w, 0, e)], [F.along[0] * s, 0, F.along[1] * s], RAFTER);
    face(out, 'paint', [P(u - w, h, f), P(u + w, h, f), P(u + w, h, e), P(u - w, h, e)], DOWN, RAFTER);
    if (d > 2) face(out, 'paint', [P(u - w, h, f), P(u + w, h, f), P(u + w, 0, f), P(u - w, 0, f)], outOf(F), RAFTER);
  }
}

/** The roof of the front range: a low skirt, a steep hipped roof above it, the small roof behind the gable. */
const SKIRT = { x: 9.95, z: 0.7, bx: 6.3, bz: -2.7, by: 8.6 };
function roof1(out, d) {
  const { x, z, bx, bz, by } = SKIRT,
    sf = (by - EAVE) / (z - bz),
    ss = (by - EAVE) / (x - bx),
    [ax, ay, az, bk] = [0.35, 12.65, -9.6, -11.25],
    put = (pts, color = ROOF) => face(out, 'roof', pts, UP, color);
  for (const s of SIDES) {
    // Skirt in front, stopping at the gabled bay, and along the side.
    const w = 3.72,
      zw = -0.2;
    // The small roof behind the gable meets the skirt, and higher up the main roof, along valleys.
    const g = (u) => 10.42 - 0.648 * u,
      on = (u) => (g(u) > by ? bz - (g(u) - by) / ((ay - by) / (bz - az)) : z - (g(u) - EAVE) / sf),
      m = (10.42 - by) / 0.648,
      p = (u, zz = on(u)) => [s * u, g(u), zz];
    put([[s * x, EAVE, z], [s * w, EAVE, z], [s * w, by, bz], [s * bx, by, bz]]);
    put([p(w), p(m), [s * w, by, bz]]);
    put([[s * x, EAVE, z], [s * bx, by, bz], [s * bx, by, ZB - 0.6], [s * x, EAVE, ZB]]);
    put([[s * bx, by, bz], [s * bx, by, bk], [s * ax, ay, az - 0.3], [s * ax, ay, az]]);
    // Behind the gable: two slopes that run back into the main roof.
    put([p(0, zw), p(m, zw), p(m), p(0)]);
    put([p(m, zw), p(3.93, zw + 0.08), p(3.93), p(m)]);
    // Hip and valley lines.
    if (d > 1) {
      const lift = (q) => [q[0], q[1] + 0.03, q[2]];
      rod(out, 'roof', lift([s * x, EAVE, z]), lift([s * bx, by, bz]), 0.07, 0.07, ZINC);
      rod(out, 'roof', lift([s * bx, by, bz]), lift([s * ax, ay, az]), 0.08, 0.08, ZINC);
    }
    const F = looking.front(z),
      e = s < 0 ? [-x, -BAY - 0.08] : [BAY + 0.08, x];
    eaves(out, d, F, ...e, EAVE, z, sf, s < 0 ? { ia: x - W } : { ib: x - W });
    const S = s < 0 ? looking.left(-x) : looking.right(x);
    eaves(out, d, S, ...(s < 0 ? [ZB, z] : [-z, -ZB]), EAVE, x - W, ss, s < 0 ? { ib: z } : { ia: z });
    // Where the skirt ends at the rear block.
    face(out, 'dark', [[s * x, EAVE - 0.13, ZB], [s * x, EAVE + 0.01, ZB], [s * W, EAVE + (x - W) * ss, ZB], [s * W, EAVE + (x - W) * ss - 0.13, ZB]], [0, 0, -1], MAROON);
  }
  put([[-bx, by, bz], [bx, by, bz], [ax, ay, az], [-ax, ay, az]]);
  put([[-bx, by, bk], [bx, by, bk], [ax, ay, az - 0.3], [-ax, ay, az - 0.3]]);
  put([[-ax, ay, az], [ax, ay, az], [ax, ay, az - 0.3], [-ax, ay, az - 0.3]]);
  cupola(out, d, 0, az - 0.12);
  chimney(out, d, [5.5, 6.34], [-5.5, -4.4], 8.4, 11.22, [[5.92, -4.93]], 0.92);
  chimney(out, d, [5.3, 6.98], [-9.95, -9.12], 8.4, 11.9, [[5.74, -9.55], [6.13, -9.55], [6.51, -9.55]], 0.82);
}

/** The octagonal cupola: flared sheet metal, a moulded ring, louvres under wide eaves, a flagpole. */
function cupola(out, d, x, z) {
  const at = [x, z],
    q = { capTop: false, rotation: Math.PI / 8 },
    t = (slot, rows, color, more = q) => turn(out, slot, at, rows, 8, color, more);
  t('roof', d ? [[11.7, 1.02], [12.4, 0.88], [12.99, 0.82]] : [[11.7, 1.02], [12.99, 0.82]], ZINC);
  t('paint', pick(d, [[12.99, 0.88], [13.12, 0.88], [14.0, 0.62], [14.14, 0.98]], [[12.99, 0.82], [12.99, 0.92], [13.09, 0.92], [13.15, 0.72], [13.95, 0.6], [14.14, 1]], [[12.99, 0.82], [12.99, 0.88], [13.02, 0.92], [13.09, 0.92], [13.15, 0.78], [13.15, 0.66]], [[12.99, 0.82], [12.99, 0.86], [13.02, 0.92], [13.07, 0.93], [13.1, 0.86], [13.15, 0.8], [13.15, 0.66]]), CREAM);
  if (d) t('dark', [[14.14, 1.0], [14.14, 1.07], [14.25, 1.08]], MAROON);
  t('dark', [[d ? 14.25 : 14.14, 1.08], [14.42, 0.06]], MAROON);
  if (d > 0) turn(out, 'paint', at, [[14.36, 0.055], [15.7, 0.035]], 4, WHITE);
  if (d < 2) return d ? t('dark', [[13.35, 0.7], [13.75, 0.645]], LOCKER) : null;
  t('dark', [[13.13, 0.62], [14.1, 0.53]], LOCKER);
  t('paint', [[14.0, 0.55], [14.06, 0.72], [14.14, 1.0]], CREAM);
  const rib = (i, r, y) => { const a = Math.PI / 8 + (i / 8) * TAU; return [x + r * Math.cos(a), y, z + r * Math.sin(a)]; };
  const rAt = (y) => mix(0.71, 0.6, (y - 13.13) / 0.9);
  for (const i of range(8)) {
    rod(out, 'paint', rib(i, rAt(13.13), 13.13), rib(i, rAt(13.8), 13.8), 0.045, 0.045, CREAM);
    rod(out, 'paint', rib(i, rAt(13.8), 13.8), rib(i, 0.84, 14.1), 0.045, 0.045, CREAM);
    const slats = pick(d, 0, 0, 4, 5);
    for (const k of range(slats)) {
      const y = mix(13.17, 13.98, k / slats),
        r = rAt(y),
        p = [rib(i, r - 0.01, y), rib(i + 1, r - 0.01, y), rib(i + 1, r - 0.1, y + 0.13), rib(i, r - 0.1, y + 0.13)];
      const m = Math.PI / 8 + ((i + 0.5) / 8) * TAU;
      face(out, 'paint', p, [Math.cos(m), 0.6, Math.sin(m)], CREAM);
    }
    if (d > 2) for (const v of [0.33, 0.67]) {
      const [a, b] = [rib(i, 0.62, 13.98), rib(i + 1, 0.62, 13.98)].map((w) => w),
        [e, f] = [rib(i, 0.98, 14.1), rib(i + 1, 0.98, 14.1)],
        m = (p, r) => p.map((w, j) => mix(w, r[j], v));
      rod(out, 'paint', m(a, b), m(e, f), 0.035, 0.035, CREAM);
    }
  }
}
/** A roughcast chimney with a bevelled top and terracotta pots at `pots`. */
function chimney(out, d, [x0, x1], [z0, z1], y, top, pots, high) {
  if (d === 0) block(out, 'render', x0, z0, x1, z1, y, top - 0.03, CREAM);
  else block(out, 'render', x0, z0, x1, z1, y, top - 0.14, CREAM, { top: false });
  const ringOf = (e, v) => [[x0 + e, v, z1 - e], [x1 - e, v, z1 - e], [x1 - e, v, z0 + e], [x0 + e, v, z0 + e]],
    [a, b] = [ringOf(0, top - 0.14), ringOf(0.12, top)];
  if (d > 0) for (const i of range(4)) quad4(out, 'render', a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], CREAM);
  if (d > 0) face(out, 'render', b, UP, SHADE);
  if (d > 1 && !pots.length) for (const [e, v, V] of [[0.07, top - 0.62, top - 0.48], [0.05, top - 0.24, top - 0.14]]) block(out, 'render', x0 - e, z0 - e, x1 + e, z1 + e, v, V, CREAM, { bottom: true });
  for (const [x, z] of pots) turn(out, 'dark', [x, z], pick(d, [[top, 0.16], [top + high, 0.14]], [[top, 0.17], [top + high, 0.14]], [[top, 0.17], [top + high * 0.72, 0.145], [top + high * 0.74, 0.165], [top + high, 0.16]], [[top, 0.175], [top + high * 0.7, 0.145], [top + high * 0.71, 0.16], [top + high * 0.76, 0.16], [top + high * 0.77, 0.148], [top + high * 0.93, 0.15], [top + high * 0.94, 0.175], [top + high, 0.17]]), pick(d, 4, 5, 8, 14), POT, { topColor: LOCKER });
}

/** The two-storey rooms behind: walls, tall windows, their own hipped roof with higher eaves. */
function rear(out, d) {
  const { x0, x1, z0, z1, over, eave, ridge, top } = REAR,
    L = looking.left(x0),
    R = looking.right(x1),
    B = looking.back(z0),
    tall = d > 1 ? [-12.3, -10.8, -8.05].map((z) => segment(z, 0.43, 5.5, 7.9)) : [],
    backs = d > 1 ? [segment(-0.42, 0.49, 6.2, 7.95), segment(1.43, 0.48, 6.2, 7.95)] : [],
    sides = d > 1 ? [segment(9.2, 0.43, 5.5, 7.9), segment(12.3, 0.43, 5.5, 7.9)] : [];
  // Left: brick below, a stone string, roughcast above.
  flat(out, 'brick', L, z0, z1, FOOT, 4.35, 0, BRICK);
  stud(out, 'stone', L, z0, z1 + 0.2, 4.35, 4.7, 0, 0.05, STONE, { bottom: true });
  wallTo(out, 'render', L, 4.7, [[z0, top], [z1 - 0.87, top], [z1, eave - 0.06]], tall, CREAM);
  flat(out, 'brick', R, -z1, -z0, FOOT, 4.35, 0, BRICK);
  wallTo(out, 'render', R, 4.35, [[-z1, eave - 0.06], [0.87 - z1, top], [-z0, top]], sides, CREAM);
  flat(out, 'brick', B, -x1, -x0, FOOT, 4.35, 0, BRICK);
  wall(out, 'render', B, -x1, -x0, 4.35, top, backs, CREAM);
  flat(out, 'render', looking.front(z1), x0, x1, 7.4, eave - 0.06, 0, CREAM);
  for (const [slot, y, Y, color] of [['brick', FOOT, S0, BRICK], ['stone', S0, S1, STONE], ['render', S1, TOP + 0.1, CREAM]]) flat(out, slot, looking.back(z1), -W, -x1, y, Y, 0, color);
  for (const h of [[-12.3], [-10.8], [-8.05]]) sash(out, d, L, segment(h[0], 0.43, 5.5, 7.9), { panes: [1, 2], slot: 'render', tint: CREAM });
  for (const u of [-0.42, 1.43]) sash(out, d, B, segment(u, 0.48, 6.2, 7.95), { panes: [2, 2], slot: 'render', tint: CREAM });
  for (const u of [9.2, 12.3]) sash(out, d, R, segment(u, 0.43, 5.5, 7.9), { panes: [1, 2], slot: 'render', tint: CREAM });
  // Roof.
  const [a, b, c, e] = [x0 - over - 0.05, x1 + over, z0 - over, z1],
    half = (e - c) / 2,
    zr = (e + c) / 2,
    slope = (ridge - eave) / half,
    [p, q] = [[a + half, ridge, zr], [b - half, ridge, zr]],
    put = (pts) => face(out, 'roof', pts, UP, ROOF);
  put([[a, eave, e], [b, eave, e], q, p]);
  put([[a, eave, c], [b, eave, c], q, p]);
  put([[a, eave, c], [a, eave, e], p]);
  put([[b, eave, c], [b, eave, e], q]);
  // On the left the front slope runs on down to the skirt, with a board at its edge.
  const ss = (SKIRT.by - EAVE) / (SKIRT.x - SKIRT.bx),
    zf = e + (eave - EAVE) / slope,
    xs = -(SKIRT.x - (eave - EAVE) / ss);
  put([[a, eave, e], [a, EAVE, zf], [xs, eave, e]]);
  for (const k of [1, -1]) face(out, 'dark', [[a, eave + 0.01, e], [a, eave - 0.14, e], [a, EAVE - 0.02, zf], [a, EAVE + 0.01, zf]], [-k, 0, 0], MAROON);
  face(out, 'paint', [[a + 0.02, eave - 0.1, e], [a + 0.02, EAVE, zf], [a + 0.02, EAVE, e]], [-1, 0, 0], SOFFIT);
  eaves(out, d, looking.left(a), c, e, eave, x0 - a, slope, { ia: over, ib: over });
  eaves(out, d, looking.back(c), -b, -a, eave, over, slope, { ia: over, ib: x0 - a });
  eaves(out, d, looking.right(b), -e, -c, eave, b - x1, slope, { ia: over, ib: over });
  eaves(out, d, looking.front(e), 7.2, b, eave, 0.02, slope);
  if (d > 1) {
    for (const [m, n] of [[[a, eave, c], p], [[a, eave, e], p], [[b, eave, c], q], [[b, eave, e], q], [p, q]]) rod(out, 'roof', [m[0], m[1] + 0.03, m[2]], [n[0], n[1] + 0.03, n[2]], 0.07, 0.07, ZINC);
    rod(out, 'dark', [-8.9, 8.2, -7.6], [-8.9, 9.95, -7.6], 0.055, 0.055, MAROON);
  }
  chimney(out, d, [-4.85, -2.9], [-15.2, -14.45], 8.2, 11.35, [[-4.4, -14.8], [-3.98, -14.8], [-3.56, -14.8]], 0.8);
  chimney(out, d, [7.05, 8.05], [-14.7, -13.85], 8.2, 11.6, [], 0);
}

/** The verandah along the drive: brick piers on a raised floor under a hipped skirt of roof, the ramp to it. */
function verandah(out, d) {
  const [xo, xw, z0, z1, lo, hi] = [-11.75, -W, -21.5, -4.1, 3.08, 3.82],
    slope = (hi - lo) / (xw - xo),
    [za, zb] = [z0 + 2.6, z1 - 2.6],
    put = (pts) => face(out, 'roof', pts, UP, ROOF),
    y = 0.6;
  put([[xo, lo, z0], [xo, lo, z1], [xw, hi, zb], [xw, hi, za]]);
  put([[xo, lo, z1], [xw, lo, z1], [xw, hi, zb]]);
  put([[xo, lo, z0], [xw, lo, z0], [xw, hi, za]]);
  face(out, 'paint', [[xo, lo - 0.08, z0], [xw, lo - 0.08, z0], [xw, lo - 0.08, z1], [xo, lo - 0.08, z1]], DOWN, SHADE);
  eaves(out, Math.min(d, 1), looking.left(xo), z0, z1, lo, 0.4, slope);
  eaves(out, Math.min(d, 1), looking.front(z1), xo, xw, lo, 0.4, slope);
  eaves(out, Math.min(d, 1), looking.back(z0), -xw, -xo, lo, 0.4, slope);
  const n = 6;
  for (const i of range(n)) {
    const z = mix(-4.62, -21, i / (n - 1));
    block(out, 'brick', -11.46, z - 0.2, -11.08, z + 0.2, FOOT, lo - 0.08, RED_BRICK, { top: false });
  }
  block(out, 'base', -11.4, z0 + 0.3, xw, -2.3, FOOT, y, FLOOR);
  // The ramp up from the pavement, and its rails.
  const [ra, rb, rz, rh] = [-11.2, -9.2, 0.9, 0.02];
  face(out, 'base', [[ra, y, -2.3], [rb, y, -2.3], [rb, rh, rz], [ra, rh, rz]], UP, STONE);
  for (const [x, k] of [[ra, -1], [rb, 1]]) face(out, 'base', [[x, FOOT, -2.3], [x, FOOT, rz], [x, rh, rz], [x, y, -2.3]], [k, 0, 0], FLOOR);
  face(out, 'base', [[ra, FOOT, rz], [rb, FOOT, rz], [rb, rh, rz], [ra, rh, rz]], [0, 0, 1], FLOOR);
  face(out, 'base', [[ra, 0, -2.3], [rb, 0, -2.3], [rb, y, -2.3], [ra, y, -2.3]], [0, 0, 1], FLOOR);
  const L = looking.left(xw);
  flat(out, 'dark', L, -9.2, -5.2, 1.35, 2.65, 0.03, LOCKER);
  if (d > 0) for (const [a, b] of [[-11.6, -10.5], [-14.6, -13.5]]) flat(out, 'dark', L, a, b, y, 2.6, 0.03, LOCKER);
  if (d < 2) return;
  const h = (z) => (z < -2.3 ? y : mix(rh, y, (rz - z) / (rz + 2.3)));
  for (const [x, zs, color] of [[ra + 0.08, [0.7, -0.8, -2.3, -4.2], MAROON], [rb - 0.12, [0.7, -0.35], STEEL]]) {
    for (const z of zs) rod(out, 'dark', [x, h(z) - 0.02, z], [x, h(z) + 0.95, z], 0.03, 0.03, color);
    for (let i = 0; i + 1 < zs.length; i++) for (const e of [0.95, 0.5]) rod(out, 'dark', [x, h(zs[i]) + e, zs[i]], [x, h(zs[i + 1]) + e, zs[i + 1]], 0.028, 0.028, color);
  }
  if (d > 2) for (const i of range(9)) flat(out, 'paint', L, -9.2, -5.2, 1.44 + 0.13 * i, 1.445 + 0.13 * i, 0.036, STEEL);
}

/** The single-storey wings at the back, their valley, the low outbuilding, the canopy over the loading door. */
function wings(out, d) {
  const eave = 4.12,
    put = (pts, color = ROOF) => face(out, 'roof', pts, UP, color);
  // Left wing.
  const [a, m, v, z0, z1] = [-9.7, -5, 0.55, -34.9, -14.85],
    rise = 0.45,
    r1 = eave + (m - a) * rise,
    low = r1 - (v - m) * rise,
    /** Where the right slope is down to the eaves' height; the valley lies beyond. */
    ae = m + (m - a),
    wx = -9.15,
    wz = -34.3,
    top = eave + 0.18;
  const lw = d > 1 ? [-33.6, -31.95, -24.5].map((z) => segment(z, z < -30 ? 0.47 : 0.42, 1.98, 3.55)) : [],
    door = round(-27.95, 1, 2.72, 0.02),
    L = looking.left(wx),
    B = looking.back(wz);
  flat(out, 'brick', L, -15.6, -14.85, FOOT, top, 0, BRICK);
  wall(out, 'brick', L, wz, -15.6, FOOT, top, [...lw, ...(d > 0 ? [door] : [])], BRICK, { steps: pick(d, 1, 2, 3, 6) });
  for (const z of [-33.6, -31.95, -24.5]) sash(out, d, L, segment(z, z < -30 ? 0.47 : 0.42, 1.98, 3.55));
  const jamb = arch(door, pick(d, 1, 2, 3, 6));
  if (d === 0) face2(out, 'dark', L, jamb, 0.02, LOCKER);
  else {
    reveal(out, 'brick', L, jamb, 0, -0.35, BRICK);
    face2(out, 'dark', L, jamb, -0.35, LOCKER);
  }
  // Rear walls and their windows.
  const re = [[6.7, 0.52], [4.75, 0.52]];
  wall(out, 'brick', B, 1.4, 9.15, FOOT, top, d > 1 ? re.map(([u, h]) => segment(u, h, 1.95, 3.6)) : [], BRICK);
  for (const [u, h] of re) sash(out, d, B, segment(u, h, 1.95, 3.6));
  flat(out, 'brick', looking.right(-1.4), 30, 34.3, FOOT, 4.4, 0, BRICK);
  // Roof of the left wing: hipped at the back, running into the two-storey wall.
  const zr = z0 + (m - a);
  put([[a, eave, z0], [a, eave, z1], [m, r1, z1], [m, r1, zr]]);
  put([[m, r1, zr], [m, r1, z1], [ae, eave, z1], [ae, eave, z0]]);
  put([[ae, eave, -30.5], [ae, eave, z1], [v, low, z1], [v, low, -30.5]]);
  put([[a, eave, z0], [ae, eave, z0], [m, r1, zr]]);
  eaves(out, d, looking.left(a), z0, z1, eave, wx - a, rise, { ia: 0.6 });
  eaves(out, d, looking.back(z0), 1.55, -a, eave, 0.6, rise, { ib: 0.55 });
  // Right wing.
  const [c, e, zc] = [6, 10.45, -30.5],
    r2 = low + (c - v) * rise,
    ye = r2 - (e - c) * rise,
    xl = c - (e - c),
    zh = zc + (e - c);
  put([[v, low, zc], [v, low, z1], [c, r2, z1], [c, r2, zh], [xl, ye, zc]]);
  put([[c, r2, zh], [c, r2, z1], [e, ye, z1], [e, ye, zc]]);
  put([[xl, ye, zc], [e, ye, zc], [c, r2, zh]]);
  const ex = 9.9,
    R = looking.right(ex),
    side = [17.6, 21.4, 25.6].map((u) => segment(u, 0.47, 1.98, 3.4)),
    back = [segment(-8, 0.47, 1.98, 3.4), segment(-5, 0.47, 1.98, 3.4)],
    Q = looking.back(zc + 0.55);
  wall(out, 'brick', R, 14.85, -zc - 0.55, FOOT, ye + 0.2, d > 1 ? side : [], BRICK);
  wall(out, 'brick', Q, -ex, -2.4, FOOT, ye + 0.2, d > 1 ? back : [], BRICK);
  for (const h of side) sash(out, d, R, h);
  for (const h of back) sash(out, d, Q, h);
  eaves(out, d, looking.right(e), -z1, -zc, ye, e - ex, rise, { ib: 0.55 });
  eaves(out, d, looking.back(zc), -e, -xl - 1, ye, 0.55, rise, { ia: 0.55 });
  // Its front end, above the lean-to.
  const at = (x) => r2 - (x - c) * rise;
  face(out, 'brick', [[8, 4.4, z1], [ex, 3.6, z1], [ex, at(ex), z1], [8, at(8), z1]], [0, 0, 1], BRICK);
  face(out, 'dark', [[ex, at(ex) - 0.12, z1], [e, ye - 0.12, z1], [e, ye, z1], [ex, at(ex), z1]], [0, 0, 1], MAROON);
  // The lean-to beside the two-storey rooms.
  const [lx, lz] = [10.7, -8.2];
  put([[8, 4.5, z1], [8, 4.5, lz], [lx, 3.35, lz], [lx, 3.35, z1]]);
  eaves(out, Math.min(d, 1), looking.right(lx), -lz, -z1, 3.35, 0.4, 0.42);
  flat(out, 'brick', looking.right(10.2), -lz + 0.3, -z1, FOOT, 3.5, 0, BRICK);
  face(out, 'brick', [[8, FOOT, lz - 0.3], [10.2, FOOT, lz - 0.3], [10.2, 3.5, lz - 0.3], [8, 4.44, lz - 0.3]], [0, 0, 1], BRICK);
  face(out, 'brick', [[9.8, FOOT, z1], [10.2, FOOT, z1], [10.2, 3.5, z1], [9.8, 3.68, z1]], [0, 0, -1], BRICK);
  // The low building behind, under one slope.
  const [kx, kX, kz] = [-1.4, 2.6, -40];
  put([[kx - 0.2, 4.4, kz - 0.3], [kx - 0.2, 4.4, zc + 1.2], [kX + 0.35, 3.3, zc + 1.2], [kX + 0.35, 3.3, kz - 0.3]]);
  for (const [G, p, q, y, Y] of [[looking.left(kx), kz, wz, 4.3, 4.3], [looking.right(kX), 29.6, -kz, 3.36, 3.36], [looking.back(kz), -kX, -kx, 3.36, 4.3]]) face(out, 'brick', [G.P(p, FOOT, 0), G.P(q, FOOT, 0), G.P(q, Y, 0), G.P(p, y, 0)], outOf(G), BRICK);
  for (const [G, p, q, y, Y] of [[looking.left(kx - 0.2), kz - 0.3, z0, 4.4, 4.4], [looking.right(kX + 0.35), 29.6, -kz + 0.3, 3.3, 3.3], [looking.back(kz - 0.3), -kX - 0.35, -kx + 0.2, 3.3, 4.4]]) face(out, 'dark', [G.P(p, y - 0.16, 0), G.P(q, Y - 0.16, 0), G.P(q, Y, 0), G.P(p, y, 0)], outOf(G), MAROON);
  face(out, 'dark', [[kx - 0.2, 4.2, zc + 1.2], [kX + 0.35, 3.1, zc + 1.2], [kX + 0.35, 3.3, zc + 1.2], [kx - 0.2, 4.4, zc + 1.2]], [0, 0, 1], MAROON);
  face(out, 'paint', [[kx - 0.2, 4.26, kz - 0.3], [kx - 0.2, 4.26, zc + 1.2], [kX + 0.35, 3.16, zc + 1.2], [kX + 0.35, 3.16, kz - 0.3]], DOWN, SOFFIT);
  chimney(out, d, [1.7, 3.6], [-26.5, -25.6], 3.6, 7.75, [], 0);
  // The flat canopy.
  const [cx, cz0, cz1] = [-12.1, -29.4, -26.5];
  block(out, 'dark', cx, cz0, wx, cz1, 4.26, 4.64, RAFTER, { bottom: false, top: false });
  face(out, 'paint', [[cx, 4.64, cz0], [wx, 4.64, cz0], [wx, 4.64, cz1], [cx, 4.64, cz1]], UP, ZINC);
  face(out, 'paint', [[cx, 4.27, cz0], [wx, 4.27, cz0], [wx, 4.27, cz1], [cx, 4.27, cz1]], DOWN, SHADE);
  if (d > 1) block(out, 'dark', -9.45, -26.1, -9.25, -25.9, FOOT, 4.1, RAFTER);
}

/** Steps, rails, the hanging sign, rainwater pipes. */
function fittings(out, d) {
  // The top step up to the loggia's floor, at the entrance and at both ends.
  flat(out, 'stone', looking.front(OUT - 0.01), -2.13, 2.13, FOOT, P1 - 0.01, 0, STONE);
  flat(out, 'stone', looking.right(W - 0.01), 0.44, 2.1, FOOT, P1 - 0.01, 0, STONE);
  flat(out, 'stone', looking.left(0.01 - W), -2.1, -0.44, FOOT, P1 - 0.01, 0, STONE);
  // Front steps, each a little wider than the one above.
  for (const [i, half, z] of [[0, 2.55, 1.5], [1, 2.3, 1.15], [2, 2.08, 0.8], [3, 1.95, 0.45]]) block(out, 'stone', 0.08 - half, 0, 0.08 + half, z, FOOT, 0.12 + 0.15 * i, STONE);
  // Steps to the arch at the right end.
  for (const [i, x] of [[0, 10.15], [1, 9.8], [2, 9.45]]) block(out, 'stone', W - 0.02, -2.15, x, -0.4, FOOT, 0.17 + 0.18 * i, STONE);
  // The red box over the pavement.
  const [x, y, Y, z0, z1] = [-6.17, 4.07, 5.6, 0.12, 1.12],
    F = looking.right(x);
  if (d > 0) stud2(out, 'dark', F, -z1, -z0, y, Y, 0.2, RED, true);
  if (d > 0) flat(out, 'paint', looking.front(z1), x - 0.085, x + 0.085, y + 0.02, Y - 0.02, 0.006, WHITE);
  if (d < 2) return;
  for (const k of SIDES) {
    const G = k > 0 ? looking.right(x + 0.1) : looking.left(x - 0.1),
      c = -k * 0.62;
    const n = pick(d, 0, 0, 10, 20);
    for (const h of SIDES) {
      const at = (i) => G.P(c + h * (0.03 + 0.21 * Math.sin((i / n) * Math.PI)), 4.95 - 0.33 * Math.cos((i / n) * Math.PI), 0.008);
      for (const i of range(n)) if (h > 0 || i > n * 0.12) face(out, 'paint', [at(i), at(i + 1), G.P(c + h * 0.03, 4.95, 0.008)], outOf(G), WHITE);
    }
    write(out, 'paint', G, 'POST', c, 4.25, 0.17, 0.008, WHITE, { w: 0.04, wide: 0.62 });
  }
  for (const h of [4.4, 5.3]) rod(out, 'dark', [x, h, 0], [x, h, 0.14], 0.04, 0.04, MAROON);
  // Rainwater heads and pipes: cream down to the stone, maroon below.
  for (const [u, k] of [[-8.42, -1], [4.02, -1]]) {
    rod(out, 'paint', [u + k * 0.28, 7.52, 0.62], [u, 6.78, 0.16], 0.07, 0.07, CREAM);
    stud(out, 'paint', FRONT, u - 0.17, u + 0.17, 6.5, 6.8, 0, 0.26, CREAM, { bottom: true });
    stud(out, 'paint', FRONT, u - 0.11, u + 0.11, 6.28, 6.5, 0, 0.18, CREAM, { bottom: true });
    rod(out, 'paint', [u, 6.3, 0.09], [u, 2.6, 0.09], 0.065, 0.065, CREAM);
    rod(out, 'dark', [u, 2.6, 0.09], [u, 0.75, 0.09], 0.07, 0.07, MAROON);
    rod(out, 'dark', [u, 0.75, 0.09], [u, 0.5, 0.2], 0.07, 0.07, MAROON);
    rod(out, 'dark', [u, 0.5, 0.2], [u, -0.1, 0.2], 0.07, 0.07, MAROON);
  }
  for (const [z, g, h] of [[-6.1, 7.5, 6.7], [-14.4, 8.2, 7.3]]) {
    rod(out, 'paint', [-9.8, g, z], [-W - 0.12, h, z], 0.06, 0.06, CREAM);
    rod(out, 'paint', [-W - 0.12, h, z], [-W - 0.12, 3.9, z], 0.06, 0.06, CREAM);
  }
  rod(out, 'paint', [-6.2, 8.2, -15.5], [-6.2, 7.4, -14.97], 0.05, 0.05, CREAM);
  rod(out, 'paint', [-6.2, 7.4, -14.97], [-6.2, 5.2, -14.97], 0.05, 0.05, CREAM);
  // Steel rails on the front steps.
  for (const u of [-1.78, 0.08, 1.95]) {
    const p = [[u, 0.2, 1.22], [u, 1.15, 1.18], [u, 1.58, 0.35], [u, 0.6, 0.3]];
    for (let i = 0; i + 1 < p.length; i++) rod(out, 'dark', p[i], p[i + 1], 0.026, 0.026, STEEL);
  }
  if (d > 2) for (const u of [-4.95, -3.3 + 0.55, 2.8, 5.25]) flat(out, 'dark', Math.abs(u) < 3.5 ? looking.front(OUT + 0.1) : shift(FRONT, 0.1), u - 0.12, u + 0.12, 0.22, 0.37, 0.006, RED_BRICK);
}

function draw(out, d) {
  range1(out, d);
  loggia(out, d);
  // Plinths, broken at the doors.
  const e = 0.455,
    f = 2.085,
    c = 3.97;
  plinth(out, d, [[-W, -14.85], [-W, -f]]);
  plinth(out, d, [[-W, -e], [-W, 0], [-c + 0.01, 0]]);
  plinth(out, d, [[-c, 0], [-c, OUT], [-2.11, OUT]]);
  plinth(out, d, [[2.11, OUT], [c, OUT], [c, 0]]);
  plinth(out, d, [[c - 0.01, 0], [W, 0], [W, -e]]);
  plinth(out, d, [[W, -f], [W, ZB]]);
  roof1(out, d);
  rear(out, d);
  verandah(out, d);
  wings(out, d);
  fittings(out, d);
}

const level = (d, maxTriangles) => layered(outward((out) => draw(out, d), { maxTriangles }), { over: ['render', 'brick', 'stone', 'roof', 'paint', 'base', 'dark', 'glass'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
