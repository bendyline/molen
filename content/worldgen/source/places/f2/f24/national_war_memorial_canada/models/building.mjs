/**
 * The National War Memorial of Canada, "The Response", on Confederation Square in Ottawa: a granite arch by Vernon March, dedicated in
 * 1939. Twenty-two bronze soldiers, sailors, airmen and nurses with two horses and a field gun press through it; on top stand the winged
 * figure of Peace and that of Freedom. The Tomb of the Unknown Soldier has lain before it since 2000. The model takes in the whole paved
 * square between Wellington Street and the two branches of Elgin Street, with its hedges and its two flagpoles.
 *
 * Frame (footprint.json): the origin is the middle of the arch, +Z the way the figures march (south-east, to the tomb and the point of the
 * square), +X north-east. Y = 0 is the terrace round the memorial. The square is level in fact; the World's streets come down to a lower
 * bridge over the canal, so the paving falls slightly to the north-east and ends there in a low wall with hedges and three flights of steps.
 */

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  paving: { slot: 'trim', graph: 'concrete_panel', roughness: 0.95 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.55 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
};
const STONE = rgb('b1ada6'),
  STONE2 = rgb('a9a59e'),
  PALE = rgb('bcb8b0'),
  PAVE = rgb('a6a49e'),
  STEP = rgb('b2afa8'),
  DARK = rgb('77736f'),
  BRONZE = rgb('4c504d'),
  PATINA = rgb('5a645f'),
  HEDGE = rgb('4a5f36'),
  STEEL = rgb('c4c7c9'),
  RED = rgb('c8202c'),
  WHITE = rgb('f0efec'),
  SHADE = rgb('8f8a82'),
  HUT = rgb('8f8a80');
const OVER = ['paint'];
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
/** A block with leaning sides: the rectangle ±x, z0..z1 at y shrinks to ±X, Z0..Z1 at Y. */
const block = (out, slot, [x, z0, z1], y, [X, Z0, Z1], Y, color, top = true) => hip(out, slot, [-x, z0, x, z1], y, [-X, Z0, X, Z1], Y, color, { top });

// ---------------------------------------------------------------- the square
/** The edges of the paving from north to south: [z, left, right]; two rows with one z make a corner. */
const EDGE = [[-24.4, -18.8, 17.2], [-20, -19, 17.3], [-20, -21.1, 19.7], [-3.7, -20.8, 19.9], [-3.7, -23.8, 23.7], [5, -23.7, 23.6], [5, -20.4, 20.3], [18.8, -20.5, 20.3], [26.4, -12.5, 12.6], [31, -12.55, 12.7]];
const POINT = [[33.4, -12.6, 12.7], [37, -12.6, 12.8], [40.5, -12.7, 12.9], [40.5, -25.2, 24.2], [50, -19.6, 18.6], [60, -13.8, 12.9], [70, -8, 7.2], [80.6, -2.3, 1.7], [81.8, -0.4, 0.4]];
/** The height of the paving, north and south of the three steps. */
const upper = (x) => -0.5 - 0.02 * x;
const lower = (x, z) => {
  const t = Math.min(1, Math.max(0, (z - 33.4) / 16.6));
  return -0.95 - (0.02 - 0.008 * t) * x + 0.1 * Math.min(1, Math.max(0, (z - 33.4) / 47));
};
/** How far the walls of the square reach down: toward the canal the lawn lies up to 2.6 m lower. */
const FOOT = 3.2;

function ribbon(out, rows, height, detail) {
  for (let i = 0; i + 1 < rows.length; i++) {
    const [[z, a, b], [Z, A, B]] = [rows[i], rows[i + 1]];
    if (Z - z < 1e-3) continue;
    const n = detail === 3 ? 4 : 1;
    for (let k = 0; k < n; k++) {
      const at = (u, v, w) => [u + ((v - u) * (k + w)) / n];
      const [p, q, r, s] = [at(a, b, 0)[0], at(a, b, 1)[0], at(A, B, 1)[0], at(A, B, 0)[0]];
      quad4(out, 'paving', [s, height(s, Z), Z], [r, height(r, Z), Z], [q, height(q, z), z], [p, height(p, z), z], PAVE);
    }
    // The curb down into the ground, a wall on the side of the canal.
    quad4(out, 'granite', [b, height(b, z) - FOOT, z], [b, height(b, z), z], [B, height(B, Z), Z], [B, height(B, Z) - FOOT, Z], STEP);
    quad4(out, 'granite', [A, height(A, Z) - FOOT, Z], [A, height(A, Z), Z], [a, height(a, z), z], [a, height(a, z) - FOOT, z], STEP);
  }
  // Curbs where the edge jumps, and at both ends.
  const across = (z, a, b, s) => {
    if (b - a < 0.2) return;
    const [p, q] = s > 0 ? [a, b] : [b, a];
    quad4(out, 'granite', [p, height(p, z) - FOOT, z], [q, height(q, z) - FOOT, z], [q, height(q, z), z], [p, height(p, z), z], STEP);
  };
  across(rows[0][0], rows[0][1], rows[0][2], -1);
  for (let i = 0; i + 1 < rows.length; i++) {
    const [[z, a, b], [Z, A, B]] = [rows[i], rows[i + 1]];
    if (Z - z > 1e-3) continue;
    const grows = B > b;
    across(z, Math.min(a, A), Math.max(a, A), grows ? -1 : 1);
    across(z, Math.min(b, B), Math.max(b, B), grows ? -1 : 1);
  }
}
function square(out, detail) {
  ribbon(out, EDGE, upper, detail);
  ribbon(out, POINT, lower, detail);
  // Three broad steps down toward the point of the square.
  const [a, b] = [-12.6, 12.7];
  for (let i = 0; i < 3; i++) {
    const [z, Z] = [31 + 0.8 * i, 31.8 + 0.8 * i],
      y = (x) => upper(x) - 0.15 * i,
      edge = z;
    quad4(out, 'granite', [a, y(a), Z], [b, y(b), Z], [b, y(b), edge], [a, y(a), edge], STEP);
    quad4(out, 'granite', [a, y(a) - 0.15, Z], [b, y(b) - 0.15, Z], [b, y(b), Z], [a, y(a), Z], STEP);
  }
  for (const [x, s] of [[a, -1], [b, 1]]) quad4(out, 'granite', [x, upper(x) - FOOT, s > 0 ? 33.4 : 31], [x, upper(x) - FOOT, s > 0 ? 31 : 33.4], [x, upper(x), s > 0 ? 31 : 33.4], [x, upper(x), s > 0 ? 33.4 : 31], STEP);
  // The terrace round the memorial, a long octagon on low steps.
  const ring = (k) => [[-11 - k, -9 - k * 0.4], [-11 - k, 12 + k * 0.4], [-7 - k * 0.4, 17.5 + k], [7 + k * 0.4, 17.5 + k], [11 + k, 12 + k * 0.4], [11 + k, -9 - k * 0.4], [7 + k * 0.4, -14 - k], [-7 - k * 0.4, -14 - k]];
  const count = detail + 1;
  for (let i = 0; i < count; i++) {
    const p = ring(0.38 * i),
      Y = -0.17 * i,
      y = i + 1 < count ? Y - 0.17 : -1.2;
    fan(out, i ? 'granite' : 'paving', p.map(([x, z]) => [x, Y, z]), i ? STEP : PAVE);
    for (let k = 0; k < 8; k++) {
      const [q, r] = [p[k], p[(k + 1) % 8]];
      quad4(out, 'granite', [q[0], y, q[1]], [r[0], y, r[1]], [r[0], Y, r[1]], [q[0], Y, q[1]], STEP);
    }
  }
}
/** Clipped hedges round the paving: [from, to] pairs of the map. */
const HEDGES = [[[15.9, 25.5], [13.4, 28]], [[-16, 25.4], [-13.2, 28.2]], [[21.5, 6], [21.6, 19.6]], [[21.6, 19.6], [19.4, 22]], [[-19, 22.2], [-21.7, 19.4]], [[-21.7, 19.4], [-21.6, 6.2]], [[-21.9, -4.8], [-22.2, -21.2]], [[-19.8, -21.6], [-19.8, -25.4]], [[-19.8, -25.6], [-9.1, -25.7]], [[8.7, -25.7], [18.6, -25.7]], [[18.6, -25.7], [18.6, -21.3]], [[20.9, -21], [21.3, -5]]];
function hedges(out, detail) {
  if (!detail) return;
  for (const [[x, z], [X, Z]] of HEDGES) {
    const l = Math.hypot(X - x, Z - z),
      F = facade([x, z], [(X - x) / l, (Z - z) / l]),
      n = detail === 3 ? Math.max(1, Math.round(l / 1.6)) : 1;
    for (let i = 0; i < n; i++) {
      const [a, b] = [(l * i) / n - 0.05, (l * (i + 1)) / n],
        k = n > 1 ? 0.06 * ((i * 7) % 3) : 0;
      const [cx] = F.P((a + b) / 2, 0),
        y = upper(cx);
      fbox(out, 'paint', F, a, b, y - 1, y + 0.75 + k, -0.45 - k / 2, 0.45 + k / 2, HEDGE);
    }
    // On the side of the canal the hedges stand in a stone bed over the lower lawn.
    if (x > 8) fbox(out, 'granite', F, -0.5, l + 0.5, upper(x) - FOOT, upper(Math.max(x, X)) - 0.1, -1.3, 1.3, STEP);
  }
}
/** Steps from the paving down to the lower lawn: [middle of the top edge, direction down, half width, count]. */
const STAIRS = [[[16.45, 22.6], [0.7, 0.714], 1.7, 14], [[22.7, 43], [0.862, 0.507], 1.7, 10], [[0, -24.4], [0, -1], 4, 7]];
function stairs(out, detail) {
  if (!detail) return;
  for (const [[x, z], d, w, n] of STAIRS) {
    const F = facade([x, z], d),
      y = z > 33 ? lower(x, z) : upper(x),
      each = detail === 1 ? 3 : 1;
    for (let i = 0; i < n; i += each) fbox(out, 'granite', F, i ? 0.32 * i : -0.3, 0.32 * (i + each), y - 0.15 * n - 0.9, y - 0.15 * (i + each), -w, w, i % 2 ? STEP : PALE);
    for (const s of [-1, 1]) fbox(out, 'granite', F, -0.05, 0.32 * n * 0.55, y - 0.15 * n - 0.9, y + 0.05, s > 0 ? w : -w - 0.3, s > 0 ? w + 0.3 : -w, STONE);
  }
}
/** A tall white pole with the flag of Canada blowing to the east. */
function flag(out, x, z, detail) {
  if (!detail) return;
  const y = lower(x, z),
    n = [3, 3, 4, 8][detail];
  lathe(out, 'paint', [x, z], [[y - 1.2, 0.1, 0.1], [y + 12, 0.05, 0.05]], n, STEEL);
  if (detail > 1) lathe(out, 'granite', [x, z], [[y - 0.6, 0.5, 0.5], [y + 0.35, 0.5, 0.5]], 8, STEP);
  const wave = (u) => [x + 0.08 + u * 0.96, z + 0.22 * Math.sin(u * 2.2)],
    [T, B] = [y + 11.8, y + 10.35];
  const cuts = detail === 3 ? [0, 0.36, 0.73, 1.2, 1.7, 2.17, 2.55, 2.9] : [0, 0.73, 2.17, 2.9];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [p, q] = [wave(cuts[i]), wave(cuts[i + 1])],
      color = cuts[i] < 0.7 || cuts[i] > 2.1 ? RED : WHITE;
    quad4(out, 'paint', [p[0], B, p[1]], [q[0], B, q[1]], [q[0], T, q[1]], [p[0], T, p[1]], color);
    quad4(out, 'paint', [q[0], B, q[1]], [p[0], B, p[1]], [p[0], T, p[1]], [q[0], T, q[1]], color);
  }
  if (detail < 3) return;
  // The leaf: a tall point, two side points and a stem on both faces.
  const [cx, cz] = wave(1.45),
    m = (T + B) / 2;
  for (const s of [-1, 1]) for (const p of [[[-0.2, -0.1], [0.2, -0.1], [0, 0.52]], [[-0.46, 0.16], [0, -0.3], [0.05, 0.12]], [[-0.05, 0.12], [0, -0.3], [0.46, 0.16]], [[-0.04, -0.52], [0.04, -0.52], [0, -0.1]]]) {
    const q = p.map(([u, v]) => [cx + u, m + v, cz + 0.05 * s + u * 0.02]);
    tri(out, 'paint', ...(s > 0 ? q : q.reverse()), RED);
  }
}

// ---------------------------------------------------------------- the arch
function granite(out, detail) {
  const steps = [2, 3, 6, 12][detail];
  // Low steps under everything.
  if (detail === 0) block(out, 'granite', [4.05, -7.6, 8.35], -0.4, [2.9, -6.4, 7.2], 0.8, STEP);
  else for (let i = 0; i < 4; i++) block(out, 'granite', [4.05 - 0.36 * i, -7.6 + 0.36 * i, 8.35 - 0.36 * i], i ? 0.2 * i : -0.4, [4.05 - 0.36 * i, -7.6 + 0.36 * i, 8.35 - 0.36 * i], 0.2 * (i + 1), STEP);
  // The piers: a foot, then courses that lean in, with a small set-back near the top.
  for (const s of [-1, 1]) {
    const pier = (x, d, y, X, D, Y, color) => {
      const [a, b] = s > 0 ? [1.74, x] : [-x, -1.74],
        [A, B] = s > 0 ? [1.74, X] : [-X, -1.74];
      hip(out, 'granite', [a, -d, b, d], y, [A, -D, B, D], Y, color);
    };
    pier(4.45, 2.5, -0.3, 4.4, 2.45, 1.05, STONE);
    pier(4.4, 2.45, 1.05, 4.24, 2.28, 2.4, STONE2);
    pier(4.24, 2.28, 2.4, 4.2, 2.22, 3.55, STONE);
    if (detail > 0) pier(4.2, 2.22, 3.55, 4.06, 2.1, 3.75, PALE);
    const n = detail === 3 ? 6 : 1;
    for (let i = 0; i < n; i++) {
      const at = (t, a, b) => a + (b - a) * t;
      pier(at(i / n, 4.06, 3.74), at(i / n, 2.1, 1.88), at(i / n, 3.75, 10), at((i + 1) / n, 4.06, 3.74), at((i + 1) / n, 2.1, 1.88), at((i + 1) / n, 3.75, 10), i % 2 ? STONE : STONE2);
    }
    if (detail > 1) pier(3.74, 1.88, 10, 3.66, 1.8, 10.12, PALE);
    pier(3.66, 1.8, detail > 1 ? 10.12 : 10, 3.6, 1.75, 12, STONE);
    // The inner strip that carries the arch.
    const [a, b] = s > 0 ? [1.525, 1.76] : [-1.76, -1.525];
    abox(out, 'granite', [a, 3.2, -1.22], [b, 9.75, 1.22], STONE2, { bottom: false });
  }
  // The wall over the opening, its underside and the ring of long stones.
  const line = (k) => Array.from({ length: steps + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / steps);
    return [(1.525 + k) * Math.cos(t), 9.75 + (1.525 + k) * Math.sin(t)];
  });
  const [p, q] = [line(0), line(0.42)];
  for (const s of [-1, 1]) {
    const F = facade([0, 1.22 * s], [s, 0]);
    for (let i = 0; i < steps; i++) quad4(out, 'granite', F.P(...p[i], 0), F.P(...p[i + 1], 0), F.P(p[i + 1][0], 12, 0), F.P(p[i][0], 12, 0), STONE);
    for (const m of [-1, 1]) quad4(out, 'granite', F.P(Math.min(m * 1.525, m * 1.76), 9.75, 0), F.P(Math.max(m * 1.525, m * 1.76), 9.75, 0), F.P(Math.max(m * 1.525, m * 1.76), 12, 0), F.P(Math.min(m * 1.525, m * 1.76), 12, 0), STONE);
    if (detail > 1) for (let i = 0; i < steps; i++) {
      quad4(out, 'granite', F.P(...p[i], 0.12), F.P(...p[i + 1], 0.12), F.P(...q[i + 1], 0.12), F.P(...q[i], 0.12), i % 2 ? PALE : STONE2);
      quad4(out, 'granite', F.P(...q[i], 0.12), F.P(...q[i + 1], 0.12), F.P(...q[i + 1], 0), F.P(...q[i], 0), PALE);
    }
  }
  const D = detail > 1 ? 1.34 : 1.22;
  for (let i = 0; i < steps; i++) quad4(out, 'granite', [p[i][0], p[i][1], -D], [p[i + 1][0], p[i + 1][1], -D], [p[i + 1][0], p[i + 1][1], D], [p[i][0], p[i][1], D], STONE2);
  // Entablature, attic, cornice and the rounded top.
  const stack = detail < 2 ? [[3.6, 1.75, 12], [3.62, 1.8, 12.8], [3.3, 1.58, 13], [3.28, 1.56, 14.5], [2.95, 1.45, 14.9], [2.62, 1.35, 15.5], [2.05, 1.22, 15.8], [2.05, 1.2, 16.1]] : [[3.6, 1.75, 12], [3.72, 1.88, 12.12], [3.72, 1.88, 12.3], [3.62, 1.8, 12.36], [3.6, 1.78, 12.8], [3.32, 1.6, 13.02], [3.28, 1.56, 14.32], [3.42, 1.7, 14.42], [3.42, 1.7, 14.58], [3.12, 1.55, 14.66], [3.1, 1.54, 14.9], [2.92, 1.45, 14.95], [2.84, 1.42, 15.25], [2.62, 1.36, 15.5], [2.3, 1.28, 15.7], [2.05, 1.22, 15.78], [2.05, 1.2, 16.1]];
  for (let i = 0; i + 1 < stack.length; i++) {
    const [[x, d, y], [X, E, Y]] = [stack[i], stack[i + 1]];
    block(out, 'granite', [x, -d, d], y, [X, -E, E], Y, i % 3 ? STONE : PALE, i + 2 === stack.length);
  }
  quad4(out, 'granite', [-3.6, 12, -1.75], [3.6, 12, -1.75], [3.6, 12, 1.75], [-3.6, 12, 1.75], SHADE);
  // The bed of the bronze group: a block before and behind the arch with a spreading foot, and the panels with the dates between.
  const foot = detail < 2 ? [[0.62, 0.75], [0.12, 1.9], [0, 3.5]] : [[0.72, 0.7], [0.62, 1.05], [0.36, 1.45], [0.17, 1.9], [0.06, 2.5], [0, 3.2], [-0.06, 3.42], [-0.2, 3.52]];
  for (let i = 0; i + 1 < foot.length; i++) {
    const [[k, y], [K, Y]] = [foot[i], foot[i + 1]],
      color = i % 2 ? STONE : PALE;
    block(out, 'granite', [1.92 + k, 4.5, 6.35 + k], y, [1.92 + K, 4.5, 6.35 + K], Y, color);
    block(out, 'granite', [1.92 + k, -5.5 - k, -4], y, [1.92 + K, -5.5 - K, -4], Y, color);
    if (detail > 0) for (const [a, b] of [[1.2, 4.6], [-4.1, -1.2]]) block(out, 'granite', [1.72 + k * 0.7, a, b], y, [1.72 + K * 0.7, a, b], Y, STONE2);
  }
  block(out, 'granite', [1.7, -4.2, 4.6], 0.6, [1.6, -4.2, 4.6], 3.45, STONE2);
}

// ---------------------------------------------------------------- the bronzes
/** The rough ground the group walks on: [z, half width, height]. */
const ROCK = [[-5.3, 1.3, 3.55], [-5, 1.7, 3.72], [-3, 1.68, 3.74], [-1.4, 1.5, 3.82], [0.4, 1.5, 3.98], [2.4, 1.66, 3.96], [4.4, 1.76, 3.76], [5.8, 1.7, 3.66], [6.15, 1.3, 3.54]];
const rock = (z) => {
  const i = Math.max(1, ROCK.findIndex((r) => r[0] > z));
  const [a, b] = [ROCK[i - 1], ROCK[i]];
  return a[2] + ((b[2] - a[2]) * (z - a[0])) / (b[0] - a[0]);
};
function ground(out) {
  for (let i = 0; i + 1 < ROCK.length; i++) {
    const [[z, w, y], [Z, X, Y]] = [ROCK[i], ROCK[i + 1]];
    quad4(out, 'bronze', [-X, Y, Z], [X, Y, Z], [w, y, z], [-w, y, z], PATINA);
    quad4(out, 'bronze', [w, 3.4, z], [w, y, z], [X, Y, Z], [X, 3.4, Z], PATINA);
    quad4(out, 'bronze', [-X, 3.4, Z], [-X, Y, Z], [-w, y, z], [-w, 3.4, z], PATINA);
  }
  for (const [[z, w, y], s] of [[ROCK[0], -1], [ROCK.at(-1), 1]]) quad4(out, 'bronze', [-w * s, 3.4, z], [w * s, 3.4, z], [w * s, y, z], [-w * s, y, z], PATINA);
}
const STEP_LEFT = { lf: [-0.07, 0, 0.17], lk: [-0.07, 0.27, 0.14], rf: [0.07, 0.03, -0.2], rk: [0.065, 0.25, -0.02], neck: [0, 0.82, 0.05] },
  STEP_RIGHT = { rf: [0.07, 0, 0.17], rk: [0.07, 0.27, 0.14], lf: [-0.07, 0.03, -0.2], lk: [-0.065, 0.25, -0.02], neck: [0, 0.82, 0.05] };
const ARMS = {
  shoulder: { re: [0.19, 0.6, 0.08], rh: [0.13, 0.76, 0.16], le: [-0.19, 0.6, -0.05], lh: [-0.2, 0.43, 0.04] },
  across: { re: [0.2, 0.58, 0], rh: [0.1, 0.52, 0.17], le: [-0.18, 0.6, 0.06], lh: [-0.14, 0.66, 0.22] },
  low: { re: [0.19, 0.6, 0.06], rh: [0.17, 0.45, 0.14], le: [-0.19, 0.6, -0.06], lh: [-0.19, 0.43, 0] },
  pull: { neck: [0, 0.76, 0.2], re: [0.19, 0.55, 0.02], rh: [0.13, 0.42, -0.14], le: [-0.19, 0.55, 0.02], lh: [-0.13, 0.42, -0.14] },
};
/** The people on foot: [x, z, heading, step, arms, hat, coat, load]. */
const CREW = [
  [-1.18, 5.55, -4, 0, 'low', 'tin', 0.1, ''],
  [-0.38, 5.7, 0, 1, 'across', 'tin', 0.24, 'hand'],
  [0.42, 5.6, 3, 0, 'low', 'tin', 0.22, ''],
  [1.2, 5.45, 5, 1, 'shoulder', 'tin', 0.18, 'gun'],
  [-1.55, 4.75, -14, 1, 'across', 'tin', 0.1, 'lewis'],
  [-0.72, 4.75, -3, 0, 'shoulder', 'tin', 0.12, 'rifle'],
  [0.02, 4.85, 0, 1, 'low', 'cap', 0.26, ''],
  [0.8, 4.7, 4, 0, 'shoulder', 'tin', 0.12, 'rifle'],
  [1.52, 4.35, 10, 1, 'low', 'cap', 0.32, ''],
  [-1.5, 3.85, -6, 0, 'shoulder', 'tin', 0.12, 'rifle'],
  [-0.75, -0.75, 0, 1, 'shoulder', 'tin', 0.14, 'rifle'],
  [0.75, -0.65, 0, 0, 'shoulder', 'tin', 0.14, 'rifle'],
  [-0.95, -1.75, 0, 0, 'low', 'veil', 0, ''],
  [-0.05, -1.65, 0, 0, 'low', 'veil', 0, ''],
  [0.95, -1.7, 0, 1, 'low', 'cap', 0.14, 'poles'],
  [-1.15, -2.75, 0, 1, 'pull', 'tin', 0.1, ''],
  [-0.4, -2.9, 0, 0, 'pull', 'tin', 0.1, ''],
  [0.8, -2.8, 0, 1, 'pull', 'cap', 0.1, ''],
  [-1.55, -3.75, 4, 0, 'pull', 'tin', 0.2, ''],
  [1.55, -3.7, -4, 1, 'pull', 'tin', 0.26, ''],
];
function hat(out, at, h, kind, detail, neck) {
  const n = detail === 3 ? 10 : 5,
    [x, y, z] = at([neck[0], neck[1] + 0.1, neck[2] + 0.012]);
  if (kind === 'tin') lathe(out, 'bronze', [x, z], [[y + 0.022 * h, 0.112 * h, 0.112 * h], [y + 0.045 * h, 0.082 * h, 0.082 * h], [y + 0.082 * h, 0.05 * h, 0.05 * h], [y + 0.096 * h, 0, 0]], n, PATINA, { capBottom: true });
  else if (kind === 'cap') lathe(out, 'bronze', [x, z], [[y + 0.02 * h, 0.066 * h, 0.066 * h], [y + 0.06 * h, 0.084 * h, 0.084 * h], [y + 0.085 * h, 0.06 * h, 0.06 * h]], n, PATINA, { capBottom: true });
  else lathe(out, 'bronze', [x, z], [[y - 0.16 * h, 0.12 * h, 0.1 * h], [y + 0.03 * h, 0.075 * h, 0.075 * h], [y + 0.085 * h, 0.03 * h, 0.03 * h]], n, PATINA);
}
function soldier(out, [x, z, heading, step, arms, head, coat, load], detail) {
  const h = 2.35,
    y = rock(z);
  if (detail < 2) return lathe(out, 'bronze', [x, z], [[y, 0.3, 0.32], [y + 1.4, 0.34, 0.26], [y + 1.95, 0.3, 0.2], [y + 2.35, 0.16, 0.16]], 4, BRONZE, { rotation: Math.PI / 4 });
  const at = stand([x, z], y, h, heading),
    pose = { ...(step ? STEP_LEFT : STEP_RIGHT), ...ARMS[arms] };
  man(out, 'bronze', at, pose, BRONZE, detail, { coat, robe: head === 'veil' ? 1 : 0, sides: detail === 3 ? 9 : 4 });
  hat(out, at, h, head, detail, pose.neck);
  const n = detail === 3 ? 6 : 3,
    bar = (a, b, r, R = r) => limb(out, 'bronze', at(a), at(b), r, R, n, PATINA);
  if (load === 'rifle') bar([0.12, 0.66, 0.26], [0.15, 1.04, -0.24], 0.05, 0.025);
  if (load === 'hand') bar([0.12, 0.2, 0.2], [-0.04, 0.8, 0.2], 0.05, 0.025);
  if (load === 'gun') bar([0.16, 0.88, 0.42], [0.15, 0.94, -0.2], 0.11);
  if (load === 'lewis') {
    bar([0.24, 0.5, -0.1], [-0.2, 0.68, 0.32], 0.09, 0.08);
    const [a, b, c] = at([-0.02, 0.68, 0.16]);
    lathe(out, 'bronze', [a, c], [[b, 0.2, 0.2], [b + 0.09, 0.2, 0.2]], n + 2, PATINA, { capBottom: true });
  }
  if (load === 'poles') for (const s of [0.1, 0.16]) bar([s, 0.55, 0.32], [s, 1.02, -0.34], 0.04);
  // The pack on the back.
  if (detail === 3 && head === 'tin') {
    const [a, b] = [at([0, 0.58, -0.09]), at([0, 0.78, -0.06])];
    limb(out, 'bronze', a, b, 0.24, 0.2, 6, BRONZE);
  }
}
/** Two riders side by side coming out of the arch. */
function riders(out, detail) {
  for (const [x, z, turn, cape] of [[-0.74, 1.85, -4, 0], [0.74, 1.6, 3, 1]]) {
    const y = rock(z),
      H = 2.05;
    if (detail < 2) {
      hip(out, 'bronze', [x - 0.36, z - 1.3, x + 0.36, z + 1.3], y + 0.7, [x - 0.3, z - 1.1, x + 0.3, z + 1.5], y + 2.1, BRONZE);
      hip(out, 'bronze', [x - 0.2, z + 0.7, x + 0.2, z + 1.5], y + 1.9, [x - 0.12, z + 1.2, x + 0.12, z + 1.7], y + 2.7, BRONZE);
      lathe(out, 'bronze', [x, z], [[y + 2, 0.36, 0.42], [y + 3.2, 0.3, 0.24], [y + 3.75, 0.14, 0.14]], 4, BRONZE);
      continue;
    }
    horse(out, 'bronze', [x, z], y, H, turn, x < 0 ? 6 : 0, BRONZE, detail);
    const h = 2.35,
      at = stand([x, z - 0.1], y + H * 0.93 - h * 0.5, h, turn);
    const pose = { lf: [-0.19, 0.16, 0.12], lk: [-0.19, 0.42, 0.2], rf: [0.19, 0.16, 0.12], rk: [0.19, 0.42, 0.2], neck: [0, 0.83, 0.02], le: [-0.16, 0.62, 0.06], lh: [-0.06, 0.55, 0.22], re: [0.16, 0.62, 0.06], rh: [0.06, 0.55, 0.22] };
    man(out, 'bronze', at, pose, BRONZE, detail, { sides: detail === 3 ? 9 : 4 });
    hat(out, at, h, 'tin', detail, pose.neck);
    if (cape) limb(out, 'bronze', at([0, 0.44, -0.14]), at([0, 0.84, 0]), 0.52, 0.16, detail === 3 ? 9 : 5, PATINA);
  }
}
/** The eighteen-pounder drawn behind, its barrel to the rear. */
function gun(out, detail) {
  const [z, r] = [-4.35, 0.92],
    y = rock(z) + r - 0.02;
  const n = [4, 6, 10, 20][detail];
  for (const s of [-1, 1]) {
    const x = 1.02 * s;
    const P = (i, k, d) => [x + d, y + k * Math.sin((2 * Math.PI * i) / n), z + k * Math.cos((2 * Math.PI * i) / n)];
    if (detail < 2) {
      for (const d of [-0.05, 0.05]) fan(out, 'bronze', Array.from({ length: n }, (_, i) => P(d > 0 ? n - i : i, r, d)), BRONZE);
      continue;
    }
    for (let i = 0; i < n; i++) {
      const w = 0.06,
        c = r - 0.13;
      quad4(out, 'bronze', P(i + 1, r, -w), P(i, r, -w), P(i, r, w), P(i + 1, r, w), BRONZE);
      quad4(out, 'bronze', P(i, c, -w), P(i + 1, c, -w), P(i + 1, c, w), P(i, c, w), BRONZE);
      quad4(out, 'bronze', P(i + 1, r, w), P(i, r, w), P(i, c, w), P(i + 1, c, w), BRONZE);
      quad4(out, 'bronze', P(i, r, -w), P(i + 1, r, -w), P(i + 1, c, -w), P(i, c, -w), BRONZE);
    }
    const spokes = detail === 3 ? 12 : 6;
    for (let i = 0; i < spokes; i++) limb(out, 'bronze', P((i * n) / spokes, 0.1, 0), P((i * n) / spokes, r - 0.1, 0), 0.04, 0.035, 3, BRONZE);
    limb(out, 'bronze', [x - 0.12, y, z], [x + 0.12, y, z], 0.14, 0.14, detail === 3 ? 8 : 4, PATINA);
  }
  const k = [3, 3, 5, 10][detail];
  if (detail > 0) {
    limb(out, 'bronze', [-1, y, z], [1, y, z], 0.07, 0.07, 4, BRONZE);
    limb(out, 'bronze', [0, y + 0.24, z + 0.5], [0, y + 0.3, z - 1.6], 0.16, 0.1, k, BRONZE);
    limb(out, 'bronze', [0, y + 0.05, z], [0, y - 0.2, z + 1.7], 0.12, 0.09, 4, BRONZE);
  }
  if (detail > 1) limb(out, 'bronze', [0, y + 0.5, z + 0.2], [0, y + 0.52, z - 0.9], 0.11, 0.11, k, PATINA);
  // The shield.
  hip(out, 'bronze', [-0.84, z - 0.2, 0.84, z - 0.12], y - 0.4, [-0.84, z + 0.02, 0.84, z + 0.08], y + 0.86, BRONZE);
}

/** Peace with her wings and a wreath held up, Freedom beside her under a blowing cloth. */
function allegory(out, detail) {
  const y = 16.3,
    h = 4.05;
  if (detail < 2) {
    for (const [x, t] of [[-0.55, 20.3], [0.6, 20.3]]) lathe(out, 'bronze', [x, 0], [[16, 0.62, 0.55], [18, 0.5, 0.42], [19.6, 0.46, 0.32], [t, 0.2, 0.2]], 5, BRONZE);
    limb(out, 'bronze', [-0.35, 19.4, 0.1], [-0.05, 21.3, 0.2], 0.16, 0.1, 3, BRONZE);
  } else {
    const k = detail === 3 ? 12 : 7;
    ball(out, 'bronze', [0, 16.3, 0.25], [1.35, 0.55, 1.15], k, detail === 3 ? 7 : 5, PATINA);
    // The end of the cloth hangs over the front edge.
    const hem = [[-0.72, 16.05], [-0.46, 15.72], [-0.2, 15.6], [0.06, 15.42], [0.32, 15.46], [0.58, 15.36], [0.84, 15.66], [1.08, 16.02]],
      fold = hem.map(([x, b], i) => [[x * 0.85, 16.42, 0.95], [x, 16.12, i % 2 ? 1.5 : 1.3], [x * 1.04, b, i % 2 ? 1.62 : 1.44]]);
    for (let i = 0; i + 1 < fold.length; i++)
      for (const r of [0, 1]) {
        const q = [fold[i][r + 1], fold[i + 1][r + 1], fold[i + 1][r], fold[i][r]];
        quad4(out, 'bronze', ...q, i % 2 ? BRONZE : PATINA);
        if (r) quad4(out, 'bronze', ...q.reverse(), BRONZE);
      }
    const a = stand([-0.55, 0.1], y, h, -6),
      b = stand([0.62, 0.05], y, h, 8);
    man(out, 'bronze', a, { neck: [0, 0.83, 0.03], le: [-0.17, 0.99, 0.05], lh: [-0.1, 1.16, 0.09], re: [0.19, 0.6, 0.02], rh: [0.24, 0.46, 0.09] }, BRONZE, detail, { robe: 1, coat: 0.2, sides: k });
    man(out, 'bronze', b, { neck: [0, 0.82, 0.03], le: [-0.2, 0.84, -0.02], lh: [-0.24, 0.98, -0.06], re: [0.17, 0.62, 0.08], rh: [0.05, 0.56, 0.18] }, BRONZE, detail, { robe: 1, coat: 0.2, sides: k });
    // Folds of the gowns.
    if (detail === 3) for (const [f, us] of [[a, [-0.1, 0, 0.1]], [b, [-0.1, 0, 0.1]]]) for (const u of us) limb(out, 'bronze', f([u * 1.3, 0.02, 0.13]), f([u * 0.7, 0.5, 0.09]), 0.13, 0.05, 5, PATINA);
    const [hx, hy, hz] = a([-0.1, 1.17, 0.1]);
    const at = (i) => [hx + 0.24 * Math.cos((i * Math.PI) / 4), Math.min(21.34, hy + 0.12 + 0.24 * Math.sin((i * Math.PI) / 4)), hz];
    for (let i = 0; i < 8; i++) limb(out, 'bronze', at(i), at(i + 1), 0.06, 0.06, detail === 3 ? 5 : 3, PATINA, 0);
    // The torch.
    limb(out, 'bronze', b([0.05, 0.5, 0.2]), b([0.05, 0.72, 0.2]), 0.06, 0.12, 6, PATINA);
  }
  const both = (points, color) => {
    fan(out, 'bronze', points, color);
    fan(out, 'bronze', [...points].reverse(), color);
  };
  // Each wing is a sheet with long feathers at its edge.
  both([[-0.65, 19.3, -0.3], [-1.1, 20.2, -0.5], [-1.75, 20.35, -0.65], [-2.15, 19.95, -0.72], [-2.0, 19.35, -0.66], [-1.5, 18.6, -0.5], [-0.8, 18.2, -0.36]], BRONZE);
  both([[-0.62, 19.2, -0.36], [-0.95, 20.2, -0.75], [-0.75, 21.05, -0.98], [-0.45, 21.15, -1], [-0.12, 20.4, -0.85], [-0.2, 19, -0.45]], PATINA);
  if (detail === 3) {
    for (let i = 0; i < 7; i++) {
      const t = ((196 + 17 * i) * Math.PI) / 180,
        r = 1.62 - 0.07 * i;
      limb(out, 'bronze', [-0.72, 19.6, -0.32], [-0.72 + r * Math.cos(t), 20.1 + r * Math.sin(t), -0.66], 0.09, 0.05, 4, i % 2 ? BRONZE : PATINA);
    }
    for (let i = 0; i < 5; i++) limb(out, 'bronze', [-0.45, 19.3, -0.5], [-1 + 0.2 * i, 20.6 + 0.62 * Math.sin((Math.PI * (i + 1)) / 6), -0.95], 0.09, 0.05, 4, i % 2 ? BRONZE : PATINA);
  }
  // The cloth: a hollow curve over both, open to the front.
  const m = [3, 4, 7, 14][detail];
  const c = (i, k, z) => {
    const t = (-55 + (215 * i) / m) * (Math.PI / 180);
    return [0.5 + 1.12 * k * Math.cos(t) + 0.06 * Math.sin(i * 2.3), 19.15 + 1.72 * k * Math.sin(t), z];
  };
  for (let i = 0; i < m; i++) {
    const [p, q, r, s] = [c(i, 1, 0.3), c(i + 1, 1, 0.3), c(i + 1, 0.86, -0.62), c(i, 0.86, -0.62)];
    quad4(out, 'bronze', p, q, r, s, PATINA);
    quad4(out, 'bronze', s, r, q, p, PATINA);
  }
  for (let i = 0; i <= m; i++) {
    const [p, q] = [c(i, 0.86, -0.62), c((i + 1) % (m + 1), 0.86, -0.62)];
    both([p, q, [0.42, 19.1, -1]], PATINA);
  }
}

// ---------------------------------------------------------------- the tomb
function tomb(out, detail) {
  const at = 13.4;
  const slabs = [[2.15, 1.75, -0.1, 0.17, DARK], [1.62, 1.1, 0.17, 0.52, DARK], [1.4, 0.88, 0.52, 0.66, STONE2], [1.32, 0.8, 0.66, 0.88, STONE]];
  for (const [x, d, y, Y, color] of detail === 0 ? [slabs[1]] : slabs) hip(out, 'granite', [-x, at - d, x, at + d], y, [-x + 0.06, at - d + 0.06, x - 0.06, at + d - 0.06], Y, color);
  if (detail < 2) return;
  // The bronze on the lid: helmet, sword and branches of maple and laurel.
  limb(out, 'bronze', [-1.1, 0.92, at], [0.95, 0.92, at + 0.06], 0.05, 0.03, 4, BRONZE);
  lathe(out, 'bronze', [-0.35, at - 0.1], [[0.88, 0.25, 0.25], [0.95, 0.18, 0.18], [1.06, 0.1, 0.1], [1.08, 0, 0]], detail === 3 ? 12 : 6, PATINA);
  for (const [x, z, X, Z] of [[-1.1, -0.45, -0.1, -0.3], [0.1, 0.35, 1.2, 0.5], [0.3, -0.35, 1.15, -0.2]]) {
    limb(out, 'bronze', [x, 0.9, at + z], [X, 0.92, at + Z], 0.04, 0.02, 3, BRONZE);
    if (detail === 3) for (let i = 0; i < 6; i++) {
      const [u, v] = [x + ((X - x) * (i + 0.5)) / 6, z + ((Z - z) * (i + 0.5)) / 6],
        s = i % 2 ? 1 : -1;
      tri(out, 'bronze', [u - 0.08, 0.9, at + v], [u + 0.1, 0.96, at + v + s * 0.2], [u + 0.1, 0.9, at + v], PATINA);
      tri(out, 'bronze', [u + 0.1, 0.9, at + v], [u + 0.1, 0.96, at + v + s * 0.2], [u - 0.08, 0.9, at + v], PATINA);
    }
  }
}
/** The two small shelters of the sentries, one each side before the steps. */
function shelters(out, detail) {
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const [x, z] = [4.7 * s, 10.4],
      w = 0.62;
    for (const [a, b] of [[-w, -w + 0.1], [w - 0.1, w]]) abox(out, 'granite', [x + a, -0.05, z - w], [x + b, 2.25, z + w], HUT, { bottom: false });
    abox(out, 'granite', [x - w, -0.05, z - w], [x + w, 2.25, z - w + 0.1], HUT, { bottom: false });
    for (const [d, k] of [[w + 0.02, 1], [-w - 0.02, -1]]) tri(out, 'granite', [x - w * k, 2.25, z + d], [x + w * k, 2.25, z + d], [x, 2.85, z + d], HUT);
    for (const m of [-1, 1]) {
      const [a, b] = [[x + m * (w + 0.12), 2.13], [x, 2.88]];
      quad4(out, 'granite', [a[0], a[1], z + w + 0.12], [a[0], a[1], z - w - 0.12], [b[0], b[1], z - w - 0.12], [b[0], b[1], z + w + 0.12], DARK);
      quad4(out, 'granite', [a[0], a[1] - 0.05, z - w - 0.12], [a[0], a[1] - 0.05, z + w + 0.12], [b[0], b[1] - 0.05, z + w + 0.12], [b[0], b[1] - 0.05, z - w - 0.12], DARK);
    }
  }
}

function build(out, detail) {
  square(out, detail);
  hedges(out, detail);
  stairs(out, detail);
  for (const x of [-14.2, 14.2]) flag(out, x, 38.4, detail);
  granite(out, detail);
  ground(out);
  for (const one of CREW) soldier(out, one, detail);
  riders(out, detail);
  gun(out, detail);
  allegory(out, detail);
  tomb(out, detail);
  shelters(out, detail);
}
/** The memorial from kilometres away: the arch, and the bronzes as two dark masses. */
function skyline(out) {
  square(out, 0);
  granite(out, 0);
  hip(out, 'bronze', [-1.6, -5.2, 1.6, 6], 3.4, [-1.3, -4.4, 1.3, 5.2], 5.9, BRONZE);
  hip(out, 'bronze', [-1.3, -0.6, 1.3, 3], 5.8, [-0.9, 0.6, 0.9, 2], 7.4, BRONZE);
  allegory(out, 0);
  tomb(out, 0);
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

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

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

/** A place to model in: [right, up, ahead] in units of `h`, turned to `heading` (degrees, 0 = towards +Z, 90 = +X). */
const stand = ([x, z], y, h, heading = 0) => {
  const a = (heading * Math.PI) / 180,
    s = Math.sin(a),
    c = Math.cos(a);
  return (p) => [x + h * (-p[0] * c + p[2] * s), y + h * p[1], z + h * (p[0] * s + p[2] * c)];
};

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };
/** A man of bronze or stone, `at` a place made by `stand`, his joints moved by `pose`; a long coat, a cap, or neither. */
function man(out, slot, at, pose, color, detail, { coat = 0, hat = 0, robe = 0, sides = [3, 3, 4, 7][detail] } = {}) {
  const j = { ...POSE, ...pose },
    n = sides,
    h = Math.hypot(...at([0, 1, 0]).map((v, k) => v - at([0, 0, 0])[k]));
  const p = (a, b, ra, rb, caps = 3) => limb(out, slot, at(a), at(b), ra * h, rb * h, n, color, caps);
  const add = (a, b) => a.map((v, k) => v + b[k]);
  const chest = [0, 1, 2].map((k) => j.hip[k] + (j.neck[k] - j.hip[k]) * 0.72);
  if (robe) p([j.hip[0], 0, j.hip[2]], j.hip, 0.17, 0.12);
  else
    for (const [s, f, k] of [[-1, j.lf, j.lk], [1, j.rf, j.rk]]) {
      p(f, k, 0.042, 0.058);
      p(k, add(j.hip, [s * 0.045, 0, 0]), 0.058, 0.075);
      if (detail > 2) p(add(f, [0, 0.02, -0.03]), add(f, [0, 0.02, 0.09]), 0.032, 0.026);
    }
  if (coat) p(add(j.hip, [0, -coat, 0]), add(j.hip, [0, 0.02, 0]), 0.125, 0.095);
  p(add(j.hip, [0, -0.04, 0]), chest, 0.092, 0.115);
  p(chest, add(j.neck, [0, 0.01, 0]), 0.115, 0.05);
  for (const [s, e, w] of [[-1, j.le, j.lh], [1, j.re, j.rh]]) {
    const q = add(chest, [s * 0.115, 0.05, 0]);
    p(q, e, 0.045, 0.036);
    p(e, w, 0.036, 0.026);
  }
  const top = add(j.neck, [0, 0.1, 0.012]);
  ball(out, slot, at(top), [0.055 * h, 0.075 * h, 0.055 * h], detail > 2 ? 8 : 4, detail > 2 ? 6 : 4, color);
  if (hat) p(add(top, [0, 0.03, 0]), add(top, [0, 0.03 + hat, 0]), 0.062, 0.05);
}

/** A horse standing `h` at the withers, its body tilted up by `rear` degrees. */
function horse(out, slot, [x, z], y, h, heading, rear, color, detail) {
  const at0 = stand([x, z], y, h, heading),
    t = (rear * Math.PI) / 180,
    n = [3, 4, 5, 8][detail];
  // Everything but the hind legs turns about the hocks' line.
  const at = ([a, b, c]) => { const u = c + 0.42, v = b - 0.62; return at0([a, 0.62 + v * Math.cos(t) + u * Math.sin(t), -0.42 + u * Math.cos(t) - v * Math.sin(t)]); };
  const p = (a, b, ra, rb, f = at, g = at) => limb(out, slot, f(a), g(b), ra * h, rb * h, n, color);
  p([0, 0.78, -0.5], [0, 0.76, 0.05], 0.2, 0.19);
  p([0, 0.76, 0.05], [0, 0.8, 0.4], 0.19, 0.17);
  p([0, 0.82, 0.3], [0, 1.22, 0.62], 0.16, 0.09);
  p([0, 1.27, 0.54], rear > 5 ? [0, 0.92, 0.72] : [0, 1.02, 0.86], 0.09, 0.05);
  if (detail > 2) for (const s of [-0.05, 0.05]) p([s, 1.3, 0.5], [s * 1.2, 1.4, 0.5], 0.03, 0.01);
  if (detail > 1) p([0, 1.24, 0.5], [0, 0.96, 0.26], 0.05, 0.03);
  for (const s of [-0.1, 0.1]) {
    p([s, 0, -0.42], [s, 0.36, -0.52], 0.035, 0.05, at0, at0);
    p([s, 0.36, -0.52], [s, 0.72, -0.42], 0.05, 0.11, at0, at);
    const lift = rear > 5 ? 0.3 : 0;
    p([s, 0.7, 0.34], [s, 0.4, 0.34 + lift * 0.8], 0.08, 0.045);
    p([s, 0.4, 0.34 + lift * 0.8], [s, lift ? 0.16 : 0, 0.34 + lift * 0.3], 0.045, 0.035);
  }
  p([0, 0.88, -0.66], [0, 0.4, -0.78], 0.06, 0.03);
}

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

