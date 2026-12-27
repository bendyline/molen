/**
 * The Fort of the Three Wise Men (Forte dos Reis Magos) in Natal, begun in 1598: a whitewashed star fort on a reef at the river
 * mouth. Two bastions reach forward on either side of a recessed curtain; behind the parapets with their embrasures a broad stone
 * walk runs round tiled barracks and a courtyard with the white tower of chapel and powder store.
 *
 * Frame (footprint.json, heading 334.5 degrees): +Z is the front with the gate (south-south-west), the origin is the middle of the
 * mapped fort; Y = 0 is the levelled reef. Levels: 0 skyline … 3 closeup.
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
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  spire,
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

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A round bar tapering from a to b (3D points): a limb, a pole, a barrel. */
function limb(out, slot, a, b, ra, rb, n, color, caps = 3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const s = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cr(t, s),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cr(t, u);
  const at = (c, r, i) => { const q = (i / n) * 2 * Math.PI; return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k])); };
  for (let i = 0; i < n; i++) {
    const p = [at(a, ra, i), at(a, ra, i + 1), at(b, rb, i + 1), at(b, rb, i)];
    if (rb < 1e-4) tri(out, slot, p[0], p[1], b, color);
    else quad4(out, slot, ...p, color);
  }
  const ring = (c, r) => Array.from({ length: n }, (_, i) => at(c, r, i));
  if (caps & 1 && ra > 1e-4) fan(out, slot, ring(a, ra).reverse(), color);
  if (caps & 2 && rb > 1e-4) fan(out, slot, ring(b, rb), color);
}

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const OVER = ['glass'];

const LIME = rgb('dfdcd2'),
  WORN = rgb('c9c4b7'),
  LEDGE = rgb('867b69'),
  LEDGETOP = rgb('9c8f79'),
  WALK = rgb('97907f'),
  MASONRY = rgb('9a8a70'),
  COURT = rgb('a39a7f'),
  TILE = rgb('a87055'),
  EAVE = rgb('cbbfae'),
  GATE = rgb('3a2f28'),
  DARK = rgb('2a2622'),
  DOOR = rgb('6d2f2a'),
  IRON = rgb('3b3532'),
  CARRIAGE = rgb('7b8286');

const FLOOR = 1.7, // the ledge round the foot of the walls
  ROUND = 6.95, // the walk on the ramparts and the cordon outside
  RIM = 8.35, // top of the parapets
  LOW = 7.55, // sills of the embrasures
  YARD = 2; // the courtyard

/** The foot of the walls, as mapped, counterclockwise seen from above: the inner corners of the two bastions are rounded. */
const FOOT = [
  [28.1, 33.9], [16.6, -6.5], [10.1, -27.6], [-2.9, -26.8], [-10.8, -33.9], [-19.4, -26], [-28.1, -24.7], [-21.8, -1.5],
  [-26.1, 32.1], [-11.8, 29.17], [-10.8, 28.65], [-10.2, 27.2], [-10.8, 25.8], [-12.1, 25.2], [-16, 25], [-12.6, 21.8],
  [13.2, 21.2], [14.6, 24.9], [10, 25.2], [8.75, 25.8], [8.15, 27.25], [8.75, 28.7], [9.7, 29.17],
];
const LEDGE_FOOT = [
  [34, 39.4], [31, 29.5], [20.2, -8], [13, -31.4], [-1.6, -30.8], [-10.8, -38.6], [-20.9, -29.8], [-32.6, -28.4], [-25.6, -1.4], [-31, 37.2], [-10, 33.4], [7.5, 33.2],
];
const YARDS = [[-11.7, -13.5], [4.2, -14.4], [8.6, 11.4], [-12.4, 10.1]];
const HOLE = [[-18, -19.6], [9.3, -20.6], [15, 11.75], [8.6, 11.4], [-12.4, 10.1], [-18.4, 9.8]];

/** A closed outline moved inwards by d. */
function inset(ring, d) {
  const r = outwardRing(ring),
    n = r.length;
  return r.map((p, i) => {
    const a = wallFace(r[(i + n - 1) % n], p).normal,
      b = wallFace(p, r[(i + 1) % n]).normal,
      k = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] - ((a[0] + b[0]) * d) / k, p[1] - ((a[1] + b[1]) * d) / k];
  });
}
/** Sloping walls between two outlines of the same corners. */
function skin(out, slot, lo, hi, y, Y, color) {
  for (let i = 0; i < lo.length; i++) {
    const j = (i + 1) % lo.length;
    quad4(out, slot, [lo[i][0], y, lo[i][1]], [lo[j][0], y, lo[j][1]], [hi[j][0], Y, hi[j][1]], [hi[i][0], Y, hi[i][1]], color);
  }
}
const cap = (out, slot, ring, y, color) => out.addCap(slot, [], outwardRing(ring), [], () => y, [0, 1, 0], (p) => p, color);

/** Ledge, battered walls, cordon and parapets. */
function walls(out, detail) {
  
  const l = outwardRing(LEDGE_FOOT);
  const top = inset(l, 0.9);
  skin(out, 'rubble', l, top, -3, FLOOR, LEDGE);
  extrude(out, 'rubble', top, FLOOR - 0.05, FLOOR, LEDGETOP);
  const foot = outwardRing(detail ? FOOT : FOOT.filter((_, i) => ![10, 12, 19, 21].includes(i)));
  const head = inset(foot, 0.75);
  skin(out, 'lime', foot, head, FLOOR - 0.1, ROUND, LIME);
  const inner = inset(head, 0.95);
  // The walk, open over barracks and court.
  extrude(out, 'rubble', inner, ROUND - 0.4, ROUND, WALK, { holes: [HOLE] });
  for (let i = 0; i < head.length; i++) {
    const j = (i + 1) % head.length,
      F = wallFace(head[i], head[j]),
      B = wallFace(inner[j], inner[i]),
      L = F.length;
    if (detail > 1) fbox(out, 'trim', F, -0.12, L + 0.12, ROUND - 0.16, ROUND + 0.16, -0.05, 0.17, WORN, { bottom: true });
    const n = detail && L > 5 ? Math.max(1, Math.round(L / 6.4)) : 0;
    // Embrasures splay a little towards the inside.
    const cuts = range(n).map((k) => (L * (k + 1)) / (n + 1));
    let from = [0, null];
    for (const c of [...cuts, null]) {
      const to = c === null ? L : c - 0.45;
      // One merlon, its inner face on the inner outline.
      const a0 = F.P(from[0], RIM, 0),
        b0 = F.P(to, RIM, 0),
        a1 = from[1] ? B.P(B.length * (1 - from[1] / L), RIM, 0) : [inner[i][0], RIM, inner[i][1]],
        b1 = c === null ? [inner[j][0], RIM, inner[j][1]] : B.P(B.length * (1 - (c - 0.75) / L), RIM, 0);
      const dn = ([x, , z], y) => [x, y, z];
      quad4(out, 'lime', dn(a0, ROUND), dn(b0, ROUND), b0, a0, LIME);
      quad4(out, 'lime', dn(b1, ROUND), dn(a1, ROUND), a1, b1, LIME);
      quad4(out, 'trim', a0, b0, b1, a1, WORN);
      if (from[1]) quad4(out, 'lime', dn(a1, LOW), dn(a0, LOW), a0, a1, WORN);
      if (c !== null) {
        quad4(out, 'lime', dn(b0, LOW), dn(b1, LOW), b1, b0, WORN);
        // Sill and the wall below it.
        const e0 = F.P(c + 0.45, LOW, 0),
          e1 = B.P(B.length * (1 - (c + 0.75) / L), LOW, 0);
        quad4(out, 'trim', dn(b0, LOW), e0, e1, dn(b1, LOW), WORN);
        quad4(out, 'lime', dn(b0, ROUND), dn(e0, ROUND), e0, dn(b0, LOW), LIME);
        quad4(out, 'lime', dn(e1, ROUND), dn(b1, ROUND), dn(b1, LOW), e1, LIME);
        from = [c + 0.45, c + 0.75];
      }
    }
  }
  // Gate in the curtain, small windows beside it, water spouts.
  const G = wallFace([-12.6, 21.8], [13.2, 21.2]);
  const lean = (F) => ({ ...F, P: (u, y, d) => F.P(u, y, d - (0.75 * (y - FLOOR)) / (ROUND - FLOOR)) });
  const C = lean(G);
  const o = arch({ u: 9.4, half: 1.05, low: FLOOR, spring: FLOOR + 2.1, round: true }, [1, 2, 3, 7][detail]);
  pane(out, 'glass', C, o, 0.06, GATE);
  if (detail > 1) {
    band(out, 'trim', C, o, arch({ u: 9.4, half: 1.4, low: FLOOR, spring: FLOOR + 2.1, round: true }, [1, 2, 3, 7][detail]), 0.12, LEDGETOP);
    for (const u of [14.6, 16.4, 18.2, 20]) flat(out, 'glass', C, u - 0.13, u + 0.13, 4.6, 4.95, 0.06, DARK);
  }
  if (detail < 2) return;
  // The low wall on the ledge before the curtain, open at the steps down to the beach.
  const E = wallFace([-9.2, 32.4], [6.9, 32.2]);
  for (const [a, b] of [[0, 6.6], [9.6, 16]]) fbox(out, 'rubble', E, a, b, FLOOR, FLOOR + 0.7, -0.45, 0, LEDGE);
  flight(out, 'rubble', E, 6.6, 9.6, 0.1, FLOOR, 0.6, 3.6, 6, LEDGETOP, -2);
}

/** A round sentry box with a domed top on a corner of the parapet. */
function sentry(out, [x, z], detail) {
  const n = [4, 6, 8, 16][detail];
  lathe(out, 'lime', [x, z], [[ROUND - 0.9, 0.35, 0.35], [ROUND, 1, 1], [9.5, 1, 1]], n, LIME, { capTop: false });
  lathe(out, 'trim', [x, z], [[9.5, 1.12, 1.12], [9.7, 1.12, 1.12], [10.3, 0.86, 0.86], [10.75, 0.45, 0.45], [10.9, 0, 0]], n, WORN, { capBottom: true });
  if (detail > 2) for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const F = facade([x + dx * 0.98, z + dz * 0.98], [dz, -dx]);
    flat(out, 'glass', F, -0.12, 0.12, 8.5, 9.1, 0.06, DARK);
  }
}

/** Barracks on three sides of the court under tiled roofs falling inwards. */
function barracks(out, detail) {
  const [a, b, c, d] = YARDS;
  cap(out, 'rubble', YARDS, YARD, COURT);
  const inward = [[b, a], [a, d], [c, b]]; // seen from the court: north, west, east
  const HIGH = 8.9,
    EAVES = 7.05;
  const outer = [[HOLE[1], HOLE[0]], [HOLE[0], HOLE[5]], [HOLE[2], HOLE[1]]];
  inward.forEach(([p, q], i) => {
    const F = wallFace(q, p); // its outside is the court
    flat(out, 'rubble', F, 0, F.length, YARD, EAVES, 0, MASONRY);
    // Roof plane with a small overhang over the court.
    const [P, Q] = outer[i];
    const cut = (s, t) => { const n = Math.hypot(t[0] - s[0], t[1] - s[1]); return [t[0] + ((t[0] - s[0]) / n) * 0.55, t[1] + ((t[1] - s[1]) / n) * 0.55]; };
    const [p1, q1] = [cut(P, p), cut(Q, q)];
    quad4(out, 'roof', [q1[0], EAVES + 0.02, q1[1]], [p1[0], EAVES + 0.02, p1[1]], [P[0], HIGH, P[1]], [Q[0], HIGH, Q[1]], TILE);
    const E = wallFace(q1, p1);
    flat(out, 'trim', E, 0, E.length, EAVES - 0.14, EAVES + 0.02, 0, EAVE);
    quad4(out, 'trim', E.P(0, EAVES - 0.14, -0.6), E.P(E.length, EAVES - 0.14, -0.6), E.P(E.length, EAVES - 0.14, 0), E.P(0, EAVES - 0.14, 0), EAVE);
    const W = wallFace(P, Q);
    flat(out, 'lime', W, 0, W.length, ROUND - 0.4, HIGH, 0, LIME);
    if (detail > 1) fbox(out, 'roof', W, 0, W.length, HIGH - 0.06, HIGH + 0.14, -0.3, 0.12, TILE, { bottom: true });
    if (!detail) return;
    const n = Math.floor(F.length / 4.2);
    for (const k of range(n)) {
      const u = (F.length * (k + 0.5)) / n;
      flat(out, 'glass', F, u - 0.45, u + 0.45, 5.1, 6.3, 0.06, DARK);
      if (k % 3 === 1) flat(out, 'glass', F, u - 0.35, u + 0.35, 3, 3.8, 0.06, DARK);
      else flat(out, detail > 1 ? 'trim' : 'glass', F, u - 0.55, u + 0.55, YARD, 4.25, 0.06, k % 2 ? DOOR : DARK);
      if (detail === 3) for (const [w, y, Y] of [[0.45, 5.1, 6.3], ...(k % 3 === 1 ? [[0.35, 3, 3.8]] : [[0.55, YARD, 4.25]])]) {
        const f = [[u - w - 0.18, y], [u - w - 0.18, Y + 0.2], [u + w + 0.18, Y + 0.2], [u + w + 0.18, y]];
        band(out, 'trim', F, [[u - w, y], [u - w, Y], [u + w, Y], [u + w, y]], f, 0.1, LEDGETOP);
      }
    }
  });
  // South side of the court: the wall of the platform behind the curtain.
  const S = wallFace(c, d);
  flat(out, 'rubble', S, 0, S.length, YARD, ROUND, 0, MASONRY);
  fbox(out, 'lime', S, 0, S.length, ROUND, ROUND + 0.8, -0.5, 0, LIME);
  pane(out, 'glass', S, arch({ u: 9.6, half: 1.1, low: YARD, spring: 4.2, round: true }, [1, 2, 3, 6][detail]), 0.06, DARK);
  if (detail) for (const u of [3, 6, 14, 17.5]) flat(out, 'glass', S, u - 0.5, u + 0.5, YARD, 4.1, 0.06, DARK);
  // South end of the west range.
  const w = wallFace([-18.4, 9.8], [-12.4, 10.1]);
  quad4(out, 'lime', w.P(0, ROUND - 0.4, 0), w.P(w.length, ROUND - 0.4, 0), w.P(w.length, EAVES, 0), w.P(0, HIGH, 0), LIME);
}

/** Two three-storey houses at the south-east corner of the court, and the stair arch in the first. */
function houses(out, detail) {
  for (const [x0, z0, x1, z1, eave, ridge] of [[4.4, 6.2, 10.6, 12.4, 9.5, 11.1], [10.4, 2.6, 15.6, 12.2, 10, 11.7]]) {
    extrude(out, 'rubble', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], YARD, eave, MASONRY, { top: false });
    const e = 0.45,
      s = (x1 - x0) / 2 + e;
    hip(out, 'roof', [x0 - e, z0 - e, x1 + e, z1 + e], eave, [x0 + s - e, z0 + s - e, x1 - s + e, Math.max(z0 + s - e, z1 - s + e)], ridge, TILE, { top: false });
    if (detail) quad4(out, 'trim', [x0 - e, eave - 0.01, z0 - e], [x1 + e, eave - 0.01, z0 - e], [x1 + e, eave - 0.01, z1 + e], [x0 - e, eave - 0.01, z1 + e], EAVE);
  }
  if (!detail) return;
  const A = facade([4.4, 6.2], [0, 1]), // west face of the first house
    B = facade([10.6, 6.2], [-1, 0]), // its north face
    S = facade([4.4, 12.4], [1, 0]),
    T = facade([10.4, 12.2], [1, 0]),
    R = facade([15.6, 12.2], [0, -1]);
  flat(out, 'glass', A, 1, 2.7, YARD + 0.4, 6.6, 0.06, DARK);
  for (const [F, u, y] of [[A, 1.4, 8], [A, 4.6, 8], [A, 4.6, 5.2], [B, 1.6, 8], [B, 4.4, 8], [B, 4.4, 5], [S, 1.8, 8], [S, 4.4, 8], [T, 1.8, 8.2], [T, 3.8, 8.2], [R, 2, 8.4], [R, 5, 8.4], [R, 8, 8.4]]) {
    flat(out, 'glass', F, u - 0.42, u + 0.42, y, y + 1.05, 0.06, DARK);
    if (detail === 3) band(out, 'trim', F, [[u - 0.42, y], [u - 0.42, y + 1.05], [u + 0.42, y + 1.05], [u + 0.42, y]], [[u - 0.6, y], [u - 0.6, y + 1.25], [u + 0.6, y + 1.25], [u + 0.6, y]], 0.1, LEDGETOP);
  }
  for (const F of [S, T]) flat(out, 'glass', F, 2.2, 3.2, ROUND, ROUND + 2, 0.07, DOOR);
}

/** The white tower in the court: chapel below, powder store above, a curved pyramid roof with four pinnacles. */
function chapel(out, detail) {
  const [x, z] = [-2.2, 0.6],
    h = 2.65,
    top = 8.9;
  const steps = [1, 2, 4, 8][detail];
  extrude(out, 'lime', [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]], YARD, top, LIME, { top: false });
  for (const [F, i] of [[facade([x - h, z + h], [1, 0]), 0], [facade([x + h, z + h], [0, -1]), 1], [facade([x + h, z - h], [-1, 0]), 2], [facade([x - h, z - h], [0, 1]), 3]]) {
    if (detail) {
      const o = arch({ u: h, half: 1.05, low: YARD, spring: 4.4, round: true }, steps);
      pane(out, 'glass', F, o, 0.06, DARK);
      if (detail > 1) band(out, 'trim', F, o, arch({ u: h, half: 1.4, low: YARD, spring: 4.4, round: true }, steps), 0.12, LEDGETOP);
      for (const u of [0.35, 2 * h - 0.35]) if (detail > 1) fbox(out, 'lime', F, u - 0.35, u + 0.35, YARD, 4.6, -0.05, 0.12, LIME);
    }
    fbox(out, 'trim', F, -0.35, 2 * h + 0.35, top - 0.4, top, -0.1, 0.35, WORN, { bottom: true });
    if (detail > 1) flat(out, 'glass', F, h - 0.1, h + 0.1, 6.4, 7.3, 0.06, DARK);
  }
  const n = [2, 3, 4, 6][detail];
  // Concave roof: a stack of ever steeper frusta.
  const R = (t) => (h + 0.25) * Math.pow(1 - t, 1.25) + 0.22;
  for (const k of range(n)) hip(out, 'trim', [x - R(k / n), z - R(k / n), x + R(k / n), z + R(k / n)], top + (2.3 * k) / n, [x - R((k + 1) / n), z - R((k + 1) / n), x + R((k + 1) / n), z + R((k + 1) / n)], top + (2.3 * (k + 1)) / n, WORN, { top: k === n - 1 });
  spire(out, 'trim', [x, z], 0.34, 4, top + 2.25, 1.1, LIME, { rotation: Math.PI / 4 });
  if (detail) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) spire(out, 'trim', [x + a * (h + 0.05), z + b * (h + 0.05)], 0.4, 4, top, 1.25, LIME, { rotation: Math.PI / 4 });
  if (detail < 2) return;
  // Steps to the upper room and the low wall of the well beside it.
  flight(out, 'rubble', facade([x - h, z - h], [0, 1]), 0.2, 1.5, YARD, 4.6, 0, 3, detail === 3 ? 9 : 4, LEDGETOP, YARD);
  for (const [a, b, c, d] of [[x + h, z + h - 0.2, x + h + 3.4, z + h + 0.3], [x + h + 2.9, z - 0.2, x + h + 3.4, z + h - 0.2]]) abox(out, 'rubble', [a, YARD, b], [c, YARD + 0.75, d], MASONRY, { bottom: false });
}

/** Old guns on the bastions and along the sea side. */
function guns(out, detail) {
  if (detail < 2) return;
  for (const [x, z, a] of [[22.6, 29.6, 70], [20.2, 25.6, 100], [-20.6, 27.4, -60], [-22.5, -20.5, -120], [11, -22.6, 130], [15.2, -4, 100], [17.4, 5, 100]]) {
    const r = (a * Math.PI) / 180,
      f = [Math.sin(r), Math.cos(r)];
    const p = (k, y, s = 0) => [x + f[0] * k + f[1] * s, ROUND + y, z + f[1] * k - f[0] * s];
    limb(out, 'trim', p(-0.8, 0.85), p(1.2, 1.0), 0.2, 0.13, detail === 3 ? 10 : 5, IRON);
    for (const s of [-0.38, 0.38]) limb(out, 'trim', p(0.25, 0.6, s - 0.05), p(0.25, 0.6, s + 0.05), 0.6, 0.6, detail === 3 ? 14 : 6, CARRIAGE);
    for (const s of [-0.18, 0.18]) limb(out, 'trim', p(-1.9, 0.12, s), p(0.35, 0.72, s), 0.09, 0.11, 4, CARRIAGE);
  }
}

function build(out, detail) {
  walls(out, detail);
  barracks(out, detail);
  houses(out, detail);
  chapel(out, detail);
  sentry(out, [26.6, 32], detail);
  sentry(out, [-26.4, -23.5], detail);
  guns(out, detail);
}
const skyline = (out) => build(out, 0);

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

