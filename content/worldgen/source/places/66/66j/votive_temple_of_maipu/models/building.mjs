/**
 * The Votive Temple of Maipu near Santiago de Chile (Juan Martinez Gutierrez, 1948-1974): a stone tower front between two round turrets with a
 * great arched window, a square belfry under a green onion roof and a cross, a nave whose metal roof sweeps down in one hollow curve, stepped
 * window terraces at its sides, a half dome over the apse, round chapels, and the two long curved colonnades of concrete round its esplanade.
 *
 * Frame (footprint.json, heading 92.7 degrees): +Z is the front, to the esplanade (east); the origin lies on the axis in the middle of the whole
 * site. Y = 0 is the esplanade; the temple stands B higher, up its broad stairs. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Block letters of plain strokes, set out along a wall between u0 and u1. */
const GLYPHS = {
  A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], B: [[0, 0, 0, 1, 0.7, 1, 0.85, 0.77, 0.7, 0.53, 0, 0.53], [0.7, 0.53, 0.95, 0.27, 0.7, 0, 0, 0]], C: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.15]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]], E: [[0.85, 1, 0, 1, 0, 0, 0.85, 0], [0, 0.52, 0.7, 0.52]], F: [[0.85, 1, 0, 1, 0, 0], [0, 0.52, 0.7, 0.52]], G: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.2, 1, 0.48, 0.6, 0.48]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.52, 1, 0.52]], I: [[0.5, 0, 0.5, 1]], L: [[0, 1, 0, 0, 0.8, 0]], M: [[0, 0, 0, 1, 0.5, 0.35, 1, 1, 1, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]], O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]],
  P: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48]], R: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]], S: [[0.95, 0.87, 0.7, 1, 0.3, 1, 0.03, 0.77, 0.25, 0.55, 0.75, 0.46, 0.97, 0.23, 0.7, 0, 0.3, 0, 0.03, 0.14]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.3, 1, 1]], V: [[0, 1, 0.5, 0, 1, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]], Y: [[0, 1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0]],
};

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  plain: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const STONE = rgb('cfc0a0'),
  PALE = rgb('d9ccae'),
  SHADE = rgb('ab9c7f'),
  GREEN = rgb('738174'),
  DARK = rgb('565f57'),
  LEAD = rgb('7c7a72'),
  CONCRETE = rgb('b9b4a8'),
  PAVE = rgb('aaa498'),
  GLASS = rgb('34383a'),
  LATTICE = rgb('8d8677'),
  DOOR = rgb('3f372e');
const B = 2.6;
const FRONT = -41;

const up = (F) => ({ ...F, P: (u, y, d = 0) => F.P(u, y + B, d) });
/** Half-width of the nave's walls, which draw together towards the apse. */
const nave = (z) => 18 + 0.23 * (z + 66);
const NAVE = [[-64, 59.5], [-66.5, 51], [-69.5, 44.5], [-72.6, 39.6], [-76, 35.6], [-80, 31.6], [-85.5, 28]];
const AISLE = [[-60.5, 36.6], [-66, 32.4], [-73, 28.6], [-80, 25], [-87, 22.2]];
const STEPS = [[-48.7, 36], [-50.8, 41.8], [-53.2, 47.7], [-55.7, 53.6], [-57.9, 59.5]];
const TIERS = [[-52, 20.8], [-54.5, 25.6], [-57, 30.6], [-59.5, 35.6]];

/** A vertical face looking to the side s, from z0 (nearer the front) to z1, between a foot and a slanting top. */
function cheek(out, slot, s, [x0, z0, y0], [x1, z1, y1], foot, color, drop) {
  const p = [[s * x0, (drop ? y0 - drop : foot) + B, z0], [s * x1, (drop ? y1 - drop : foot) + B, z1], [s * x1, y1 + B, z1], [s * x0, y0 + B, z0]];
  quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
}

/** A level or sloping face looking up, between two cross lines. */
function deck(out, slot, [a0, a1, z0, y0], [b0, b1, z1, y1], color, lift = B) {
  quad4(out, slot, [a0, y0 + lift, z0], [a1, y0 + lift, z0], [b1, y1 + lift, z1], [b0, y1 + lift, z1], color);
}

const wall = (out, slot, x0, x1, z, y0, y1, color, d = 0) => flat(out, slot, up(facade([0, z], [1, 0])), x0, x1, y0, y1, d, color);

/** The turret's outline round to the side, from the front plane. */
const turret = (r = 3.3, n = 6) => range(n + 1).map((i) => {
  const a = ((155 - (155 * i) / n) * Math.PI) / 180;
  return [13.7 + r * Math.cos(a), -42.4 + r * Math.sin(a)];
});

function tower(out, detail) {
  const T = turret(3.3, [2, 3, 6, 8][detail]);
  const right = [...T, [17, -64]];
  const F = up(facade([0, FRONT], [1, 0]));
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < right.length; i++) {
      const [a, b] = [right[i], right[i + 1]].map(([x, z]) => [s * x, z]);
      const W = up(s > 0 ? wallFace(a, b) : wallFace(b, a));
      const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
      flat(out, 'stone', W, 0, n, -B - 1.6, 60.5, 0, STONE);
      if (detail && i + 2 < right.length) belt(out, W, n, detail, 1);
    }
  // The front between the turrets, with the arch cut into it.
  const n = [2, 4, 8, 14][detail];
  const o = arch({ half: 9.2, low: 17.4, spring: 45.6, round: true }, n);
  const w = arch({ half: 6.9, low: 20.8, spring: 46, round: true }, n);
  const e = T[0][0];
  flat(out, 'stone', F, -e, o[0][0], 17.4, 60.5, 0, STONE);
  flat(out, 'stone', F, o.at(-1)[0], e, 17.4, 60.5, 0, STONE);
  for (let i = 1; i + 2 < o.length; i++) quad4(out, 'stone', F.P(...o[i]), F.P(...o[i + 1]), F.P(o[i + 1][0], 60.5), F.P(o[i][0], 60.5), STONE);
  reveal(out, 'stone', F, o, w, 0, -3.2, SHADE);
  quad4(out, 'stone', F.P(-9.2, 17.4), F.P(9.2, 17.4), F.P(6.9, 20.8, -3.2), F.P(-6.9, 20.8, -3.2), PALE);
  if (detail > 1) for (const i of range(4)) fbox(out, 'stone', F, -9 + i * 0.55, 9 - i * 0.55, 17 + i * 0.85, 17.85 + i * 0.85, -3.2, 0.5 - i * 0.8, PALE);
  window(out, F, w, detail);
  // The porch: a lintel carried on beams, the doors deep behind it.
  fbox(out, 'stone', F, -e - 0.4, e + 0.4, 13, 17.4, -6, 1.5, STONE, { bottom: true });
  for (const s of [-1, 1]) {
    const G = up(facade([s * e, FRONT + (s > 0 ? -6 : 1.5)], [0, s > 0 ? 1 : -1]));
    flat(out, 'stone', G, 0, 7.5, -1, 13, 0, SHADE);
  }
  flat(out, 'stone', F, -e, e, -1, 13, -6, SHADE);
  if (detail < 1) return flat(out, 'plain', F, -6.8, 6.8, 0, 9.2, -5.9, DOOR);
  for (const [a, b] of [[-6.8, -2.7], [-2.2, 2.2], [2.7, 6.8]]) flat(out, 'plain', F, a, b, 0, 9.2, -5.9, DOOR);
  for (const i of range(5)) flat(out, 'plain', F, (i - 2) * 3.2 - 0.32, (i - 2) * 3.2 + 0.32, 14.5, 16.3, 1.54, GLASS);
  if (detail < 2) return;
  for (const s of [-1, 1]) fbox(out, 'stone', F, s * 10.95 - 0.55, s * 10.95 + 0.55, -B, 13, -0.4, 1.5, STONE);
  for (const i of range(6)) fbox(out, 'stone', F, (i - 2.5) * 3.7 - 0.4, (i - 2.5) * 3.7 + 0.4, 11.4, 13.2, -6, 2.1, PALE, { bottom: true });
  for (const [a, b, y, Y] of [[-7.5, -6.8, 0, 10], [6.8, 7.5, 0, 10], [-2.7, -2.2, 0, 9.2], [2.2, 2.7, 0, 9.2], [-6.8, 6.8, 9.2, 10]]) fbox(out, 'stone', F, a, b, y, Y, -6, -5.5, PALE, { bottom: true });
  // Slits up the turrets.
  for (const s of [-1, 1]) for (const i of range(8)) flat(out, 'plain', up(facade([s * 13.7, -39.1], [1, 0])), -0.35, 0.35, 14.3 + i * 5.9, 15.9 + i * 5.9, 0.02, GLASS);
  if (detail < 3) return;
  for (const s of [-1, 1]) fbox(out, 'plain', F, s * 11.1 - 0.07, s * 11.1 + 0.07, 11.5, 28, 1.5, 1.7, LEAD);
}

/** The lookout under the belfry: a strip of windows between posts, under a thin metal roof. */
function belt(out, W, n, detail, count) {
  flat(out, 'plain', W, 0, n, 60.5, 63.55, 0, GLASS);
  flat(out, 'stone', W, 0, n, 63.55, 64.15, 0, PALE);
  if (detail < 2) return;
  for (const i of range(count + 1)) fbox(out, 'stone', W, Math.max(0, (n * i) / count - 0.17), Math.min(n, (n * i) / count + 0.17), 60.5, 63.6, -0.1, 0.16, PALE);
}

/** The great window: seven strips of tracery between stone mullions. */
function window(out, F, w, detail) {
  pane(out, 'plain', F, w, -3.2, detail > 1 ? GLASS : LATTICE);
  if (detail < 1) return;
  const top = (u) => 46 + Math.sqrt(Math.max(0, 6.9 * 6.9 - u * u));
  for (const i of range(6)) {
    const u = (i - 2.5) * 1.97;
    detail > 1 ? fbox(out, 'stone', F, u - 0.24, u + 0.24, 20.8, top(Math.abs(u) + 0.24), -3.2, -2.85, PALE) : flat(out, 'stone', F, u - 0.24, u + 0.24, 20.8, top(Math.abs(u) + 0.24), -3.1, PALE);
  }
  if (detail < 2) return;
  const rows = detail > 2 ? 46 : 20;
  for (const i of range(7)) {
    const c = (i - 3) * 1.97,
      lid = top(Math.abs(c) + 0.7);
    for (const k of range(rows)) {
      const y = 21 + ((lid - 21.2) * k) / rows,
        j = Math.sin(k * 12.9 + i * 7.3);
      const thick = k % 6 === 0 ? 0.34 : detail > 2 ? 0.15 : 0.3;
      const [a, b] = [y + j * 0.18, y - j * 0.18];
      quad4(out, 'stone', F.P(c - 0.76, a, -3.06), F.P(c + 0.76, b, -3.06), F.P(c + 0.76, b + thick, -3.06), F.P(c - 0.76, a + thick, -3.06), PALE);
      if (detail > 2) {
        const u = c + Math.sin(k * 5.1 + i) * 0.5;
        flat(out, 'stone', F, u - 0.06, u + 0.06, y, Math.min(lid, y + 0.75), -3.08, PALE);
      }
    }
  }
}

/** The lookout's sides, the block and the belfry over them, the onion roof and the cross. */
function crown(out, detail) {
  for (const s of [-1, 1]) {
    const G = up(s > 0 ? facade([17, -42.4], [0, -1]) : facade([-17, -64], [0, 1]));
    belt(out, G, 21.6, detail, 14);
    // A slightly vaulted metal roof, rounded over the turret.
    const E = turret(3.75, detail > 1 ? 6 : 3).slice(0);
    const ring = [...E, [17.45, -64.4], [10.4, -64.4], [10.4, -41.4]].map(([x, z]) => [s * x, z]);
    if (s < 0) ring.reverse();
    extrude(out, 'metal', ring, B + 64.1, B + 64.5, GREEN, { bottom: true });
    if (detail > 1) lathe(out, 'metal', [s * 13.7, -42.4], [[B + 64.45, 3.6, 3.6], [B + 65, 2.4, 2.4], [B + 65.2, 0, 0]], 12, GREEN);
  }
  abox(out, 'stone', [-10.5, B + 60.4, -64.1], [10.5, B + 66.6, -41.2], STONE, { bottom: false });
  flat(out, 'stone', up(facade([0, -64], [-1, 0])), -17, 17, 57, 64.15, 0, STONE);
  const F = up(facade([0, -41.2], [1, 0]));
  for (const i of range(7)) flat(out, 'plain', F, (i - 3) * 2.05 - 0.5, (i - 3) * 2.05 + 0.5, 60.8, 64.3, 0.04, GLASS);
  if (detail > 0) fbox(out, 'metal', F, -7.8, 7.8, 65, 65.6, -0.1, 0.9, GREEN, { bottom: true });
  // Belfry: a stone front with five tall openings, louvres round the other sides.
  const [z0, z1] = [-47.6, -62.4];
  abox(out, 'plain', [-6.6, B + 66.5, z1 + 0.8], [6.6, B + 76.4, z0 - 0.5], GLASS, { bottom: false });
  const G = up(facade([0, z0], [1, 0]));
  const slots = range(5).map((i) => (i - 2) * 1.85);
  const edges = [-7.4, ...slots.flatMap((u) => [u - 0.5, u + 0.5]), 7.4];
  for (let i = 0; i < edges.length; i += 2) fbox(out, 'stone', G, edges[i], edges[i + 1], 66.5, 76.4, -1.5, 0, STONE);
  abox(out, 'stone', [-7.4, B + 76.2, z1], [7.4, B + 78.1, z0], STONE);
  const fins = [0, 5, 10, 10][detail];
  for (const i of range(fins)) {
    const y = B + 66.9 + (i * 9.3) / fins;
    abox(out, 'plain', [-7.95, y, z1 - 0.5], [7.95, y + (detail < 2 ? 0.7 : 0.34), z0 - 1.5], DARK);
  }
  if (detail > 2) for (const s of [-1, 1]) for (const i of range(7)) fbox(out, 'stone', up(facade([s * 6.6, -55], [0, -s])), (i - 3) * 1.9 - 0.2, (i - 3) * 1.9 + 0.2, 66.5, 76.2, 0, 0.5, SHADE);
  const zc = (z0 + z1) / 2;
  const prof = [[78.1, 7.75], [79.3, 7.8], [80.6, 7.1], [81.8, 5.7], [82.9, 3.9], [84, 2.2], [85.2, 1.15], [85.8, 1]];
  const use = detail < 1 ? [prof[0], prof[2], prof[4], prof[7]] : prof;
  for (let i = 0; i + 1 < use.length; i++) {
    const [[y, r], [Y, R]] = [use[i], use[i + 1]];
    for (const k of range(4)) {
      const c = (a, q) => { const [x, z] = [[-1, 1], [1, 1], [1, -1], [-1, -1]][a % 4]; return [x * q, z * q + zc]; };
      const [a, b, d, e] = [c(k, r), c(k + 1, r), c(k + 1, R), c(k, R)];
      quad4(out, 'metal', [a[0], B + y, a[1]], [b[0], B + y, b[1]], [d[0], B + Y, d[1]], [e[0], B + Y, e[1]], GREEN);
    }
  }
  const box = (x, y, Y, z) => abox(out, 'plain', [-x, B + y, zc - z], [x, B + Y, zc + z], DARK);
  box(1.35, 85.7, 86.3, 1.35);
  box(0.36, 86.3, 92.2, 0.36);
  box(2.9, 89.6, 90.3, 0.34);
}

/** The nave's walls with their stepped front edges, and the hollow metal roof between them. */
function hull(out, detail) {
  const curve = detail ? NAVE : [NAVE[0], NAVE[2], NAVE[4], NAVE[6]];
  const steps = detail ? STEPS : [STEPS[0], STEPS[2], STEPS[4]];
  for (const s of [-1, 1]) {
    steps.forEach(([z, y], i) => {
      const next = steps[i + 1]?.[0] ?? -64,
        low = i ? steps[i - 1][1] : -B - 1.6;
      cheek(out, 'stone', s, [nave(z), z, y], [nave(next), next, y], 12, STONE);
      const [a, b] = [16.9, nave(z)];
      wall(out, 'stone', s > 0 ? a : -b, s > 0 ? b : -a, z, low, y, STONE);
      const [c, d] = [16.9, nave(next)];
      deck(out, 'stone', s > 0 ? [a, b, z, y] : [-b, -a, z, y], s > 0 ? [c, d, next, y] : [-d, -c, next, y], SHADE);
    });
    for (let i = 0; i + 1 < curve.length; i++) {
      const [[z, y], [Z, Y]] = [curve[i], curve[i + 1]];
      cheek(out, 'stone', s, [nave(z), z, y], [nave(Z), Z, Y], 12, STONE);
      if (detail > 1) cheek(out, 'metal', s, [nave(z) + 0.45, z, y + 0.3], [nave(Z) + 0.45, Z, Y + 0.3], 0, GREEN, 0.9);
    }
  }
  const w = detail > 1 ? 0.45 : 0;
  wall(out, 'stone', -nave(-64) - w, nave(-64) + w, -64, 59.4, 59.8, STONE);
  for (let i = 0; i + 1 < curve.length; i++) {
    const [[z, y], [Z, Y]] = [curve[i], curve[i + 1]];
    const [a, b] = [nave(z) + w, nave(Z) + w];
    deck(out, 'metal', [-a, a, z, y + 0.3], [-b, b, Z, Y + 0.3], GREEN);
    if (detail < 3) continue;
    for (const k of range(23)) {
      const t = (k - 11) / 11.5;
      quad4(out, 'metal', [t * a - 0.05, B + y + 0.42, z], [t * a + 0.05, B + y + 0.42, z], [t * b + 0.05, B + Y + 0.42, Z], [t * b - 0.05, B + Y + 0.42, Z], DARK);
    }
  }
}

/** The aisles: four terraces of windows to the front, a plain wall outside and a second hollow roof. */
function aisles(out, detail) {
  const side = (z) => 30.4 + 0.235 * (z + 52);
  const back = detail ? AISLE : [AISLE[0], AISLE[2], AISLE[4]];
  for (const s of [-1, 1]) {
    for (const [i, [z, y]] of TIERS.entries()) {
      const [low, next] = [i ? TIERS[i - 1][1] : 14, TIERS[i + 1]?.[0] ?? -60.5];
      const [a, b] = [nave(z) - 0.1, side(z)];
      const F = up(facade([s > 0 ? a : -b, z], [1, 0]));
      const n = b - a;
      flat(out, 'stone', F, 0, n, low, y, 0, STONE);
      cheek(out, 'stone', s, [b, z, y], [side(next), next, y], 12, STONE);
      const [c, d] = [nave(next) - 0.1, side(next)];
      deck(out, 'metal', s > 0 ? [a, b, z, y] : [-b, -a, z, y], s > 0 ? [c, d, next, y] : [-d, -c, next, y], GREEN);
      if (detail > 1) fbox(out, 'metal', F, s > 0 ? 0 : -0.5, s > 0 ? n + 0.5 : n, y - 0.05, y + 0.35, -1, 0.75, DARK, { bottom: true });
      if (detail < 2) flat(out, 'plain', F, 0.6, n - 0.6, low + 1.1, y - 0.9, 0.05, GLASS);
      for (const k of range(detail < 2 ? 0 : 4)) {
        const [u, U] = [0.3 + ((n - 0.6) * (k + 0.08)) / 4, 0.3 + ((n - 0.6) * (k + 0.92)) / 4];
        flat(out, 'plain', F, u, U, low + 1, y - 0.8, 0.05, GLASS);
        if (detail < 3) continue;
        for (const m of range(3)) flat(out, 'plain', F, u + ((U - u) * (m + 1)) / 4 - 0.05, u + ((U - u) * (m + 1)) / 4 + 0.05, low + 1, y - 0.8, 0.08, LEAD);
        flat(out, 'plain', F, u, U, (low + y) / 2 + 0.05, (low + y) / 2 + 0.15, 0.09, LEAD);
      }
    }
    for (let i = 0; i + 1 < back.length; i++) {
      const [[z, y], [Z, Y]] = [back[i], back[i + 1]];
      cheek(out, 'stone', s, [side(z), z, y], [side(Z), Z, Y], 12, STONE);
      const [a, b, c, d] = [nave(z) - 0.1, side(z) + 0.4, nave(Z) - 0.1, side(Z) + 0.4];
      deck(out, 'metal', s > 0 ? [a, b, z, y + 0.3] : [-b, -a, z, y + 0.3], s > 0 ? [c, d, Z, Y + 0.3] : [-d, -c, Z, Y + 0.3], GREEN);
      if (detail > 1) cheek(out, 'metal', s, [b, z, y + 0.3], [d, Z, Y + 0.3], 0, GREEN, 0.9);
      if (detail < 3) continue;
      for (const k of range(9)) {
        const t = (k + 0.5) / 9;
        const [p, q] = [a + (b - a) * t, c + (d - c) * t].map((v) => s * v);
        quad4(out, 'metal', [p - 0.05, B + y + 0.42, z], [p + 0.05, B + y + 0.42, z], [q + 0.05, B + Y + 0.42, Z], [q - 0.05, B + Y + 0.42, Z], DARK);
      }
    }
    const [z, y] = [-60.5, 36.6];
    wall(out, 'stone', s > 0 ? 18 : -side(z), s > 0 ? side(z) : -18, z, 35.5, y + 0.3, STONE);
  }
}

/** Behind the nave: a crenellated block, terraces of windows stepping down to the apse, and its half dome. */
function apse(out, detail) {
  const back = (w, y, z, color = STONE) => abox(out, 'stone', [-w, B + 12, z], [w, B + y, -84], color, { bottom: false });
  back(13.4, 27.6, -87);
  back(17.5, 24, -88.6);
  back(20.5, 19.4, -90.2);
  if (detail > 0)
    for (const [w, y, z] of [[17.5, 24, -88.6], [20.5, 19.4, -90.2]]) {
      const F = up(facade([0, z], [-1, 0]));
      flat(out, 'plain', F, -w + 0.6, w - 0.6, y - 3.4, y - 0.8, 0.04, GLASS);
      if (detail > 1) fbox(out, 'metal', F, -w - 0.4, w + 0.4, y, y + 0.3, -1.6, 0.7, DARK, { bottom: true });
      if (detail > 1) for (const i of range(13)) flat(out, 'stone', F, ((i - 6) * w) / 6.6 - 0.25, ((i - 6) * w) / 6.6 + 0.25, y - 3.4, y - 0.8, 0.08, PALE);
    }
  if (detail > 1) for (const i of range(6)) abox(out, 'stone', [(i - 2.5) * 4.7 - 0.9, B + 27.5, -87.05], [(i - 2.5) * 4.7 + 0.9, B + 28.7, -85.4], PALE, { bottom: false });
  // The shell: a quarter of an egg, its open edge an arch against the terraces.
  const [n, m] = [[4, 2], [8, 3], [14, 6], [24, 9]][detail];
  const at = (i, j) => {
    const [a, b] = [(Math.PI * i) / n, ((Math.PI / 2) * j) / m];
    return [18.2 * Math.cos(a) * Math.cos(b), B + 10.45 + 17.15 * Math.pow(Math.sin(b), 0.9), -90.4 - 25 * Math.sin(a) * Math.cos(b)];
  };
  for (const j of range(m))
    for (const i of range(n)) {
      const [a, b, c, d] = [at(i + 1, j), at(i, j), at(i, j + 1), at(i + 1, j + 1)];
      j + 1 < m ? quad4(out, 'metal', b, a, d, c, GREEN) : tri(out, 'metal', b, a, d, GREEN);
    }
  fan(out, 'stone', [...range(m + 1).map((j) => at(0, j)), ...range(m).map((j) => at(n, m - 1 - j))], SHADE);
  // Its low ring of walls with tall slits, under a flat rim.
  const ring = (r, k) => range(k + 1).map((i) => {
    const a = (Math.PI * i) / k;
    return [(r + 5) * Math.cos(a), -92.5 - r * Math.sin(a)];
  });
  const k = [4, 6, 10, 16][detail];
  const R = ring(19.2, k);
  extrude(out, 'stone', [...R].reverse(), -1.6, B + 9.8, STONE, { top: false });
  extrude(out, 'metal', ring(20.2, k).reverse(), B + 9.8, B + 10.5, DARK, { bottom: true });
  if (detail > 0) for (let i = 0; i < k; i++) slit(out, wallFace(R[i], R[i + 1]), 0.5, 1.2, B + 8.6, detail);
}

/** A tall dark slit in a wall, at a share of its length. */
function slit(out, F, t, low, high, detail) {
  const u = F.P(0, 0),
    c = t * (F.length ?? 0);
  if (!u) return;
  flat(out, 'plain', F, c - 0.5, c + 0.5, low, high, 0.04, GLASS);
  if (detail > 2) fbox(out, 'stone', F, c + 0.5, c + 0.75, low - 0.3, high, 0, 0.3, PALE, { bottom: true });
}

/** The low ring round the church: wings with the side doors in front, walls and flat roofs behind them, a round chapel at each back corner. */
function ringwall(out, detail) {
  const right = [[16.8, -48], [16.8, -43.2], [21.5, -44.4], [31, -47.3], [39, -51.2], [27, -79.6]];
  const ring = [...right, [22, -96], [-22, -96], ...right.map(([x, z]) => [-x, z]).reverse()];
  extrude(out, 'stone', ring, -1.6, B + 14, STONE, { topSlot: 'metal', topColor: LEAD });
  const lid = (p, y, Y) => {
    const m = [0];
    return extrude(out, 'metal', p.map(([x, z]) => [x + Math.sign(x - m[0]) * 0.9, z]), B + y, B + Y, DARK, { bottom: true });
  };
  if (detail > 0) lid([[-36.4, -57.3], [36.4, -57.3], [27, -79.6], [22, -95], [-22, -95], [-27, -79.6]], 14, 14.6);
  for (const s of [-1, 1]) {
    const side = (a, b) => (s > 0 ? wallFace(a, b) : wallFace([-b[0], b[1]], [-a[0], a[1]]));
    // The wing in front stands higher.
    const w = [[16.8, -43.2], [21.5, -44.4], [31, -47.3], [39, -51.2], [36.6, -57], [16.8, -57]].map(([x, z]) => [s * x, z]);
    const o = s > 0 ? w : [...w].reverse();
    extrude(out, 'stone', o, B + 13.9, B + 16.5, STONE, { topSlot: 'metal', topColor: LEAD });
    if (detail > 0) {
      const e = [[16.8, -42.5], [21.6, -43.6], [31.4, -46.5], [40.2, -51], [37.6, -57.6], [16.8, -57.6]].map(([x, z]) => [s * x, z]);
      extrude(out, 'metal', s > 0 ? e : e.reverse(), B + 16.4, B + 16.95, DARK, { bottom: true });
    }
    const D = up(side([21.5, -44.4], [31, -47.3]));
    const u = 4.97;
    flat(out, 'plain', D, u - 2.4, u + 2.4, 0, 8.8, 0.05, DOOR);
    if (detail > 1) for (const [h, t] of [[2.4, 0.5], [3.1, 0.34], [3.8, 0.18]]) {
      const y = 8.8 + (h - 2.4);
      for (const [a, b, c, d] of [[u - h - 0.7, u - h, 0, y + 0.7], [u + h, u + h + 0.7, 0, y + 0.7], [u - h, u + h, y, y + 0.7]]) fbox(out, 'stone', D, a, b, c, d, 0, 0.62 - t, PALE, { bottom: true });
    }
    if (detail > 2) {
      for (const k of range(3)) flat(out, 'plain', D, u - 1.25 + k * 1.2, u - 1.15 + k * 1.2, 0, 8.8, 0.08, LEAD);
      for (const k of range(5)) flat(out, 'plain', D, u - 2.4, u + 2.4, 1.6 + k * 1.5, 1.7 + k * 1.5, 0.08, LEAD);
    }
    const L = side([39, -51.2], [27, -79.6]);
    if (detail > 0) for (const i of range(5)) slit(out, L, (i + 0.6) / 5, B + 1.5, B + 13, detail);
    // The chapel: a round drum under a flat overhanging roof.
    const n = [6, 8, 12, 20][detail];
    lathe(out, 'stone', [s * 30, -89], [[-1.6, 7.4, 7.4], [B + 14.1, 7.4, 7.4]], n, STONE);
    lathe(out, 'metal', [s * 30, -89], [[B + 14, 8.4, 8.4], [B + 14.6, 8.4, 8.4], [B + 15.3, 0, 0]], n, DARK, { capBottom: detail > 1 });
    if (detail > 0) for (const i of range(4)) {
      const a = ((-40 + i * 42) * Math.PI) / 180;
      const [x, z] = [s * (30 + 7.45 * Math.cos(a)), -89 - 7.45 * Math.sin(a)];
      const F = facade([x, z], [s > 0 ? -Math.sin(a) : -Math.sin(a), s > 0 ? -Math.cos(a) : Math.cos(a)]);
      flat(out, 'plain', F, -0.6, 0.6, B + 2, B + 12.8, 0.12, GLASS);
    }
  }
}

/** Points along a smooth line through the given ones, evenly spaced, each with its normal to the right of the way. */
function run(points, n) {
  const at = (i) => points[Math.min(points.length - 1, Math.max(0, i))];
  const fine = [];
  for (let i = 0; i + 1 < points.length; i++)
    for (const k of range(8)) {
      const t = k / 8,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      fine.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
  fine.push(points.at(-1));
  const s = [0];
  for (let i = 1; i < fine.length; i++) s.push(s[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const line = range(n + 1).map((i) => {
    const q = (s.at(-1) * i) / n;
    let k = 1;
    while (k < s.length - 1 && s[k] < q) k++;
    const t = (q - s[k - 1]) / (s[k] - s[k - 1]);
    return [0, 1].map((j) => fine[k - 1][j] + (fine[k][j] - fine[k - 1][j]) * t);
  });
  return line.map((p, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(n, i + 1)]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { p, along: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], side: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] };
  });
}

/** A section [offset to the right, height] (counterclockwise seen looking back along the way) drawn along such a line, with closed ends. */
function sweep(out, slot, line, section, color, skip = []) {
  const P = (q, [d, y]) => [q.p[0] + q.side[0] * d, y, q.p[1] + q.side[1] * d];
  for (let i = 0; i + 1 < line.length; i++)
    section.forEach((a, k) => {
      if (skip.includes(k)) return;
      const b = section[(k + 1) % section.length];
      quad4(out, slot, P(line[i], b), P(line[i], a), P(line[i + 1], a), P(line[i + 1], b), color);
    });
  fan(out, slot, section.map((a) => P(line[0], a)), color);
  fan(out, slot, section.map((a) => P(line.at(-1), a)).reverse(), color);
}

/** One of the two curved colonnades: paired shafts in a single row under a wide thin roof. */
function colonnade(out, points, detail) {
  const n = [8, 20, 42, 42][detail];
  const line = run(points, n);
  sweep(out, 'concrete', line, detail > 1 ? [[2.75, 7.95], [2.75, 7.7], [0.75, 7.15], [-0.75, 7.15], [-2.75, 7.7], [-2.75, 7.95]].reverse() : [[-2.75, 7.95], [-2.75, 7.4], [2.75, 7.4], [2.75, 7.95]], CONCRETE);
  sweep(out, 'concrete', detail > 1 ? line.filter((_, i) => i % 2 === 0) : line, [[-4.5, 0.36], [-4.5, -1.6], [4, -1.6], [4, 0.36]], PAVE, [1]);
  if (detail < 1) {
    for (const { p } of line.filter((_, i) => i % 2 === 0)) abox(out, 'concrete', [p[0] - 0.6, 0.3, p[1] - 0.6], [p[0] + 0.6, 7.4, p[1] + 0.6], CONCRETE, { bottom: false });
    return;
  }
  for (const { p, side } of line) {
    const F = facade(p, side);
    const halves = detail > 2 ? [[-0.72, -0.04], [0.04, 0.72]] : [[-0.72, 0.72]];
    for (const [a, b] of halves) fbox(out, 'concrete', F, a, b, 0.3, 7.3, -0.36, 0.36, CONCRETE);
    if (detail > 1) for (const s of [-1, 1]) {
      const q = [F.P(s * 0.7, 7.5, 0.18), F.P(s * 0.7, 6.95, 0.18), F.P(s * 2.7, 7.6, 0.18)];
      const r = [F.P(s * 0.7, 7.5, -0.18), F.P(s * 0.7, 6.95, -0.18), F.P(s * 2.7, 7.6, -0.18)];
      tri(out, 'concrete', ...(s > 0 ? q : [...q].reverse()), CONCRETE);
      tri(out, 'concrete', ...(s > 0 ? [...r].reverse() : r), CONCRETE);
      quad4(out, 'concrete', ...(s > 0 ? [q[1], r[1], r[2], q[2]] : [r[1], q[1], q[2], r[2]]), CONCRETE);
    }
  }
}

/** The broad stairs up to the doors, bowed to the esplanade, and the terrace round the church's front. */
function stairs(out, detail) {
  const top = run([[-47, -54], [-47, -38], [-43, -29], [-30, -22.4], [0, -18.6], [30, -22.4], [43, -29], [47, -38], [47, -54]], [10, 14, 24, 32][detail]);
  const n = [1, 4, 13, 13][detail];
  const tread = 7.2 / n;
  const at = (q, d, y) => [q.p[0] + q.side[0] * d, y, q.p[1] + q.side[1] * d];
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b] = [top[i], top[i + 1]];
    if (n === 1) {
      quad4(out, 'concrete', at(a, 7.2, 0.1), at(b, 7.2, 0.1), at(b, 0, B), at(a, 0, B), PAVE);
    } else
      for (const k of range(n)) {
        const [y, Y] = [B - (B * (k + 1)) / n, B - (B * k) / n];
        quad4(out, 'concrete', at(a, k * tread, y), at(b, k * tread, y), at(b, k * tread, Y), at(a, k * tread, Y), CONCRETE);
        if (k + 1 < n) quad4(out, 'concrete', at(a, (k + 1) * tread, y), at(b, (k + 1) * tread, y), at(b, k * tread, y), at(a, k * tread, y), PAVE);
      }
  }
  for (const q of [top[0], top.at(-1)]) {
    const [x, z] = q.p,
      s = Math.sign(x);
    abox(out, 'concrete', [s > 0 ? x - 12 : x - 7.4, -1.6, z - 0.7], [s > 0 ? x + 7.4 : x + 12, B + 0.02, z], CONCRETE, { bottom: false });
  }
  const mid = top.length >> 1;
  for (let i = 0; i < mid; i++) {
    const [a, b, c, d] = [top[i], top[i + 1], top[top.length - 2 - i], top[top.length - 1 - i]];
    const q = [d, a, b, c].map(({ p }) => [p[0], B, p[1]]);
    i + 1 < mid ? quad4(out, 'concrete', ...q, PAVE) : tri(out, 'concrete', q[0], q[1], q[2], PAVE);
  }
}

const NORTH = [[58, -27.2], [66.6, -3.8], [71.1, 18.9], [72.1, 39], [70.6, 65], [65.9, 86.5], [61.4, 96.4], [55.5, 104.5], [47.4, 114.2]];
const SOUTH = [[-55.7, -28.7], [-65.7, -2], [-71.2, 22], [-72.3, 40], [-71.6, 62], [-68, 82], [-64.2, 93.5], [-59.3, 102], [-50.2, 112.4]];
const colonnades = (out, detail) => {
  colonnade(out, NORTH, detail);
  colonnade(out, SOUTH, detail);
};

function build(out, detail) {
  tower(out, detail);
  crown(out, detail);
  hull(out, detail);
  aisles(out, detail);
  apse(out, detail);
  ringwall(out, detail);
  stairs(out, detail);
  colonnades(out, detail);
}

export const parts = { tower, crown, hull, aisles, apse, ringwall, stairs, colonnades };

const skyline = (out) => build(out, 0);

const OVER = ['plain', 'metal', 'concrete', 'stone'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

