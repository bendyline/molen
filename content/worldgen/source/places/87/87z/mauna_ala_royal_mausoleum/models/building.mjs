/**
 * Mauna Ala, the Royal Mausoleum of Hawaii, Honolulu: the chapel of 1865, a small Gothic cross of pale stone
 * with four steep coped gables, slate roofs, a gabled porch with black and gold gates, stepped buttresses and
 * copper crosses; beside it the dark granite shaft over the crypt of the Kalakaua family.
 *
 * Frame (footprint.json): origin where the ridges cross, the porch on +Z (south-west); Y = 0 is the lawn at the
 * walls. Proportions were worked out from three photographs solved together, set to the mapped width of the nave.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, pointedArch, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.75 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  metal: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const STONE = rgb('b9b1a3'),
  PLINTH = rgb('b5ab9b'),
  TRIM = rgb('c0b9ab'),
  EDGE = rgb('a49d8f'),
  SHADE = rgb('8f887b'),
  NICHE = rgb('a39d93'),
  SLATE = rgb('8a8491'),
  VALLEY = rgb('6d675f'),
  CREAM = rgb('d3c9b1'),
  GLASS = rgb('3d4245'),
  ROSE = rgb('9a5a3c'),
  VIOLET = rgb('75728c'),
  BLACK = rgb('1c1d1f'),
  GATE = rgb('26272a'),
  INSIDE = rgb('3a2a21'),
  GOLD = rgb('c59a4b'),
  COPPER = rgb('b26a41'),
  PIPE = rgb('4a4038'),
  STEP = rgb('aba597'),
  GRANITE = rgb('53585c'),
  GRANITE_TOP = rgb('6a6f72');

/** Half widths and lengths of the cross, metres. */
const NAVE = 4.6,
  FRONT = 9.75,
  BACK = -7.15,
  ARM = 3.7,
  END = 7.35,
  PORCH = 1.85,
  GATEWALL = 12.2;
const FOOT = -1.4,
  EAVE = 4.35,
  RIDGE = 10.15,
  ARM_RIDGE = 9.85;
const pick = (detail, ...values) => values[detail];
const box = (out, slot, x0, x1, z0, z1, y0, y1, color, bottom = false) =>
  abox(out, slot, [Math.min(x0, x1), y0, Math.min(z0, z1)], [Math.max(x0, x1), y1, Math.max(z0, z1)], color, { bottom });
/** A flat polygon on a face, points anticlockwise seen from outside. */
const flat = (out, slot, F, points, d, color) => fan(out, slot, points.map(([u, y]) => F.P(u, y, d)), color);
const rect = (out, slot, F, u0, u1, y0, y1, d, color) => flat(out, slot, F, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], d, color);
/** A sill, jamb or slab standing on a face: front, sides and top, with an underside where it hangs. */
function bar(out, slot, F, u0, u1, y0, y1, d, color, { bottom = false, top = true } = {}) {
  rect(out, slot, F, u0, u1, y0, y1, d, color);
  quad4(out, slot, F.P(u0, y0, 0), F.P(u0, y0, d), F.P(u0, y1, d), F.P(u0, y1, 0), color);
  quad4(out, slot, F.P(u1, y0, d), F.P(u1, y0, 0), F.P(u1, y1, 0), F.P(u1, y1, d), color);
  if (top) quad4(out, slot, F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
  if (bottom) quad4(out, slot, F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, d), F.P(u0, y0, d), color);
}
/** A strip of face along a path, `w` wide to its left, with its outer and inner edges back to the wall. */
function band(out, slot, F, points, w, d, color, { edges = true, back = 0 } = {}) {
  const n = points.length,
    off = points.map((p, i) => {
      const a = points[Math.max(0, i - 1)],
        b = points[Math.min(n - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w];
    });
  for (let i = 0; i + 1 < n; i++) {
    const [a, b, c, e] = [points[i], points[i + 1], off[i + 1], off[i]];
    quad4(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), F.P(...e, d), color);
    if (!edges) continue;
    quad4(out, slot, F.P(...e, d), F.P(...c, d), F.P(...c, back), F.P(...e, back), color);
    quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
  }
}
const circle = (u, y, r, n) => Array.from({ length: n }, (_, i) => [u + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n)]);
/** Outline of a lancet standing on y0, anticlockwise from the lower left. */
const lancet = (u, half, y0, spring, rise, steps) => [
  [u - half, y0],
  [u + half, y0],
  ...pointedArch(half, rise, steps).reverse().map(([a, h]) => [u + a, spring + h]),
];

/**
 * One coped gable on a face whose u = 0 is the axis: three stepped mouldings that follow the slope and turn level
 * at the foot, the coping on top, and the wall below them.
 */
function gable(out, F, half, apex, detail) {
  const k = (apex - EAVE) / (10.5 - EAVE) / ((half - 0.2) / 4.4);
  flat(out, 'stone', F, [[-half, FOOT], [half, FOOT], [half, EAVE - 0.1], [0, apex - 0.35], [-half, EAVE - 0.1]], 0, STONE);
  // [inner foot, level foot end, foot height, height at the axis, projection]
  const lines = [
      [half - 0.12, half + 0.25, EAVE, apex, 0.4],
      [half - 0.15, half + 0.25, EAVE - 0.11, apex - 0.2 * k, 0.4],
      [half - 0.5, half + 0.12, EAVE - 0.35, apex - 0.48 * k, 0.26],
      [half - 0.7, half + 0.06, EAVE - 0.8, apex - 1.25 * k, 0.13],
    ],
    deep = 0.3;
  for (const s of [-1, 1]) {
    const face = (slot, points, d, color) => flat(out, slot, F, (s > 0 ? points : points.slice().reverse()).map(([u, y]) => [s * u, y]), d, color),
      sheet = (a, b, d0, d1, color) => {
        const P = [F.P(s * a[0], a[1], d1), F.P(s * b[0], b[1], d1), F.P(s * b[0], b[1], d0), F.P(s * a[0], a[1], d0)];
        quad4(out, 'trim', ...(s > 0 ? P.reverse() : P), color);
      };
    const [top, slab, first, second] = lines;
    // coping: weathered top, front edge, back edge towards the slates
    sheet([top[0], top[2]], [0, top[3]], -deep, top[4], EDGE);
    sheet([top[1], top[2]], [top[0], top[2]], -deep, top[4], EDGE);
    if (detail === 0) {
      face('trim', [[second[0], second[2]], [top[0], top[2]], [0, top[3]], [0, second[3]]], top[4], TRIM);
      continue;
    }
    const steps = detail === 1 ? [slab, second] : [slab, first, second];
    let above = [...top];
    for (const now of steps) {
      const [a, e, y, h] = now,
        d = now === slab ? top[4] : now[4];
      face('trim', [[a, y], [above[0], above[2]], [0, above[3]], [0, h]], d, TRIM);
      face('trim', [[a, y], [e, y], [e, above[2]], [above[0], above[2]]], d, TRIM);
      const next = steps[steps.indexOf(now) + 1]?.[4] ?? 0;
      sheet([0, h], [a, y], next, d, SHADE);
      sheet([a, y], [e, y], next, d, SHADE);
      quad4(out, 'trim', ...(s > 0 ? [F.P(e, y, d), F.P(e, y, -deep), F.P(e, above[2], -deep), F.P(e, above[2], d)] : [F.P(-e, y, -deep), F.P(-e, y, d), F.P(-e, above[2], d), F.P(-e, above[2], -deep)]), TRIM);
      above = [a, e, y, h];
    }
    const B = [F.P(0, top[3], -deep), F.P(s * top[0], top[2], -deep), F.P(s * top[0], top[2] - 0.1, -deep), F.P(0, top[3] - 0.5, -deep)];
    quad4(out, 'trim', ...(s > 0 ? B : B.reverse()), EDGE);
  }
}
/** The eaves cornice along a side wall, continuing the mouldings of the gables. */
function cornice(out, F, u0, u1, detail) {
  fbox(out, 'trim', F, u0, u1, EAVE - 0.11, EAVE, -0.3, 0.25, TRIM, { bottom: detail > 1 });
  if (detail === 0) return;
  if (detail > 1) bar(out, 'trim', F, u0, u1, EAVE - 0.35, EAVE - 0.11, 0.12, TRIM, { bottom: true, top: false });
  bar(out, 'trim', F, u0, u1, EAVE - 0.8, EAVE - (detail > 1 ? 0.35 : 0.11), 0.06, TRIM, { bottom: true, top: false });
}
/** A buttress in two stages with sloping caps. */
function buttress(out, F, u, half, detail) {
  if (detail === 0) return;
  const stages = detail === 1 ? [[FOOT, 2.8, 0.36, 0.3]] : [[FOOT, 1.56, 0.5, 0.26], [1.8, 2.82, 0.28, 0.24]];
  stages.forEach(([y0, y1, d, rise], i) => {
    const w = half + (i === 0 && detail > 1 ? 0.03 : 0),
      back = i === 0 && detail > 1 ? 0.28 : 0,
      over = detail > 2 ? 0.04 : 0;
    bar(out, 'stone', F, u - w, u + w, y0, y1, d, STONE, { top: false });
    const e = d + over,
      v = w + over,
      Q = [F.P(u - v, y1, e), F.P(u + v, y1, e), F.P(u + v, y1 + rise, back), F.P(u - v, y1 + rise, back)];
    quad4(out, 'trim', ...Q, EDGE);
    const [R, L] = [F.P(u + v, y1 + rise, 0), F.P(u - v, y1 + rise, 0)];
    fan(out, 'trim', back ? [Q[1], F.P(u + v, y1, 0), R, Q[2]] : [Q[1], F.P(u + v, y1, 0), R], EDGE);
    fan(out, 'trim', back ? [F.P(u - v, y1, 0), Q[0], Q[3], L] : [F.P(u - v, y1, 0), Q[0], L], EDGE);
    if (over) quad4(out, 'trim', F.P(u - v, y1, 0), F.P(u + v, y1, 0), Q[1], Q[0], SHADE);
  });
  if (detail < 2) return;
  // the plinth steps out round the foot
  const w = half + 0.11,
    d = 0.59,
    t = 0.07,
    P = (k, y) => [F.P(u - w + k, y, 0), F.P(u - w + k, y, d - k), F.P(u + w - k, y, d - k), F.P(u + w - k, y, 0)],
    [a, b] = [P(0, 0.55), P(t, 0.63)];
  bar(out, 'stone', F, u - w, u + w, FOOT, 0.55, d, PLINTH, { top: false });
  for (let i = 0; i < 3; i++) quad4(out, 'trim', a[i], a[i + 1], b[i + 1], b[i], TRIM);
}
/** The plinth along a face, with its weathered top. */
function plinth(out, F, u0, u1, detail) {
  if (detail === 0) return;
  bar(out, 'stone', F, u0, u1, FOOT, 0.55, 0.09, PLINTH, { top: false });
  quad4(out, 'trim', F.P(u0, 0.55, 0.09), F.P(u1, 0.55, 0.09), F.P(u1, 0.63, 0), F.P(u0, 0.63, 0), TRIM);
}
/** A lancet: glazed with a frame, or a blind niche. */
function lancetWindow(out, F, u, detail, { half = 0.21, y0 = 1, y1 = 2.95, blind = false, frame = CREAM, tint = GLASS } = {}) {
  const steps = pick(detail, 1, 1, 3, 6),
    rise = half * 1.9,
    spring = y1 - rise;
  flat(out, blind ? 'trim' : 'glass', F, lancet(u, half, y0, spring, rise, steps), 0.015, blind ? NICHE : tint);
  if (detail < 2) return;
  const path = [[u - half, y0], ...pointedArch(half, rise, steps).map(([a, h]) => [u + a, spring + h]), [u + half, y0]];
  if (blind) {
    if (detail === 3) band(out, 'trim', F, path, 0.03, 0.03, SHADE, { edges: false });
    return;
  }
  band(out, 'trim', F, path, 0.07, 0.05, frame, { edges: detail === 3 });
  bar(out, 'trim', F, u - half - 0.12, u + half + 0.12, y0 - 0.1, y0, 0.1, frame, { bottom: true });
  if (detail === 3) rect(out, 'trim', F, u - half, u + half, 1.86, 1.9, 0.03, frame);
}
/** The round window with its six-pointed tracery. */
function rose(out, F, y, r, detail) {
  const n = pick(detail, 6, 8, 14, 28);
  flat(out, 'glass', F, circle(0, y, r, n), 0.02, GLASS);
  if (detail < 2) return;
  const ring = circle(0, y, r, n);
  band(out, 'trim', F, [...ring, ring[0]].reverse(), 0.12, 0.06, CREAM, { edges: detail === 3 });
  if (detail < 3) return;
  for (let i = 0; i < 6; i++) {
    const at = (j) => [r * Math.cos((j * Math.PI) / 3 + Math.PI / 6), y + r * Math.sin((j * Math.PI) / 3 + Math.PI / 6)];
    band(out, 'trim', F, [at(i), at(i + 2)], 0.035, 0.035, CREAM, { edges: false });
  }
}
/** The cross cut through a gable, with round ends. */
function crossSlit(out, F, y0, y1, arm, detail) {
  const w = 0.055,
    at = y1 - (y1 - y0) * 0.35;
  rect(out, 'glass', F, -w, w, y0, y1, 0.02, BLACK);
  rect(out, 'glass', F, -arm, arm, at - w, at + w, 0.025, BLACK);
  if (detail < 2) return;
  for (const [u, y] of [[0, y0], [0, y1], [-arm, at], [arm, at]]) flat(out, 'glass', F, circle(u, y, 0.09, detail === 3 ? 12 : 6), 0.028, BLACK);
}
/** A copper cross on a gable's peak; `F` faces outwards, y is its foot. */
function cross(out, F, y, h, d, detail) {
  if (detail === 0) return;
  const w = detail === 3 ? 0.025 : 0.035,
    at = y + h * 0.66,
    arm = h * 0.3;
  fbox(out, 'metal', F, -w, w, y - 0.1, y + h, d - w, d + w, COPPER);
  fbox(out, 'metal', F, -arm, arm, at - w, at + w, d - w, d + w, COPPER, { bottom: true });
  if (detail < 3) return;
  fbox(out, 'metal', F, -0.07, 0.07, y - 0.1, y + 0.1, d - 0.07, d + 0.07, COPPER);
  for (const [u, v] of [[-arm, at], [arm, at], [0, y + h]]) fbox(out, 'metal', F, u - 0.05, u + 0.05, v - 0.05, v + 0.05, d - 0.02, d + 0.02, COPPER, { bottom: true });
  const ring = circle(0, at, 0.12, 12);
  band(out, 'metal', F, [...ring, ring[0]].reverse(), 0.025, d + 0.02, COPPER, { back: d - 0.02 });
}

function roofs(out, detail) {
  const e = NAVE - 0.2,
    a = ARM - 0.2,
    y = EAVE - 0.02,
    vx = (e * (RIDGE - ARM_RIDGE)) / (RIDGE - y);
  for (const s of [-1, 1]) {
    const put = (...points) => fan(out, 'slate', s > 0 ? points : points.reverse(), SLATE);
    put([s * e, y, FRONT], [s * e, y, a], [s * vx, ARM_RIDGE, 0], [0, RIDGE, 0], [0, RIDGE, FRONT]);
    put([s * e, y, -a], [s * e, y, BACK], [0, RIDGE, BACK], [0, RIDGE, 0], [s * vx, ARM_RIDGE, 0]);
    put([s * e, y, a], [s * END, y, a], [s * END, ARM_RIDGE, 0], [s * vx, ARM_RIDGE, 0]);
    put([s * END, y, -a], [s * e, y, -a], [s * vx, ARM_RIDGE, 0], [s * END, ARM_RIDGE, 0]);
    if (detail < 2) continue;
    // ridge stones of the arm, valleys and the rainwater pipes in the corners
    box(out, 'trim', s * 0.2, s * (END - 0.25), -0.09, 0.09, ARM_RIDGE - 0.12, ARM_RIDGE + 0.07, TRIM);
    for (const t of [-1, 1]) {
      const A = [s * e, y + 0.03, t * a],
        B = [s * vx, ARM_RIDGE + 0.03, 0],
        L = (P, k) => [P[0] + k * 0.06 * s, P[1] + 0.02, P[2] - k * 0.06 * t],
        Q = [L(A, 1), L(B, 1), L(B, -1), L(A, -1)];
      quad4(out, 'trim', ...(s * t > 0 ? Q : Q.reverse()), VALLEY);
      const x = s * (NAVE + 0.2),
        z = t * (ARM + 0.2);
      if (detail === 3) {
        lathe(out, 'metal', [x, z], [[0, 0.06, 0.06], [EAVE - 0.95, 0.06, 0.06]], 8, PIPE);
        lathe(out, 'metal', [x, z], [[EAVE - 0.95, 0.07, 0.07], [EAVE - 0.7, 0.17, 0.17], [EAVE - 0.5, 0.17, 0.17]], 8, PIPE);
      } else box(out, 'metal', x - 0.06, x + 0.06, z - 0.06, z + 0.06, 0, EAVE - 0.5, PIPE);
    }
  }
  if (detail > 1) box(out, 'trim', -0.09, 0.09, BACK + 0.25, FRONT - 0.25, RIDGE - 0.12, RIDGE + 0.07, TRIM);
}

/** Walls between the gables: side `F` from u0 to u1 with buttresses, niches and the plinth. */
function side(out, F, u0, u1, detail, { niches = [], piers = [], vent = false, trim = [u0, u1] } = {}) {
  rect(out, 'stone', F, u0, u1, FOOT, EAVE - 0.1, 0, STONE);
  cornice(out, F, ...trim, detail);
  plinth(out, F, u0, u1, detail);
  for (const u of piers) buttress(out, F, u, 0.21, detail);
  if (detail === 0) return;
  for (const u of niches) {
    lancetWindow(out, F, u, detail, { half: 0.24, y0: 1.05, y1: 3.02, blind: true });
    if (vent && detail > 1) {
      rect(out, 'glass', F, u - 0.23, u + 0.23, 0.66, 0.9, 0.02, BLACK);
      if (detail === 3) band(out, 'trim', F, [[u - 0.23, 0.66], [u - 0.23, 0.9], [u + 0.23, 0.9], [u + 0.23, 0.66]], 0.03, 0.03, SHADE, { edges: false });
    }
  }
}

function walls(out, detail) {
  const ends = [
    [facade([0, FRONT], [1, 0]), NAVE, 10.5, 'front'],
    [facade([0, BACK], [-1, 0]), NAVE, 10.5, 'back'],
    [facade([END, 0], [0, -1]), ARM, 10.15, 'arm'],
    [facade([-END, 0], [0, 1]), ARM, 10.15, 'arm'],
  ];
  for (const [F, half, apex, kind] of ends) {
    gable(out, F, half, apex, detail);
    cross(out, F, apex - 0.05, 0.7, -0.05, detail);
    plinth(out, F, -half, half, detail);
    if (kind === 'arm') {
      rose(out, F, 5.15, 0.52, detail);
      if (detail > 0) rect(out, 'trim', F, -0.09, 0.09, 7.2, 8.35, 0.02, SHADE);
      if (detail === 3) for (let y = 7.25; y < 8.3; y += 0.16) bar(out, 'trim', F, -0.12, 0.12, y, y + 0.07, 0.06, EDGE, { bottom: true });
      for (const s of [-1, 1]) lancetWindow(out, F, s * 1.8, detail, { half: 0.17, y0: 0.98, y1: 2.88, tint: ROSE });
      for (const u of [-half + 0.42, 0, half - 0.42]) buttress(out, F, u, 0.21, detail);
    } else {
      crossSlit(out, F, 6.85, 8.37, 0.5, detail);
      for (const s of [-1, 1]) {
        lancetWindow(out, F, s * 2.85, detail);
        buttress(out, F, s * (half - 0.42), 0.21, detail);
      }
    }
  }
  for (const s of [-1, 1]) {
    // nave sides before and behind the arms, then the arms' own sides
    const nave = s > 0 ? facade([NAVE, 0], [0, -1]) : facade([-NAVE, 0], [0, 1]),
      z = (v) => (s > 0 ? -v : v),
      span = (a, b) => [Math.min(z(a), z(b)), Math.max(z(a), z(b))];
    side(out, nave, ...span(ARM, FRONT), detail, { trim: span(ARM + 0.25, FRONT), niches: [z(5.1), z(8.1)], piers: [z(6.6), z(FRONT - 0.42)] });
    side(out, nave, ...span(-ARM, BACK), detail, { trim: span(-ARM - 0.25, BACK), niches: [z(-5.35)], piers: [z(BACK + 0.42)], vent: true });
    for (const t of [-1, 1]) {
      const F = facade([0, t * ARM], [t, 0]),
        u = (x) => t * x;
      side(out, F, Math.min(u(s * (NAVE - 0.3)), u(s * END)), Math.max(u(s * (NAVE - 0.3)), u(s * END)), detail, { niches: [u(s * 5.72)], piers: [u(s * (END - 0.42))], vent: t > 0 });
    }
  }
}

/** The gold ornaments of the gates. */
function ornaments(out, F, d) {
  const dot = (u, y, r, n = 8) => flat(out, 'metal', F, circle(u, y, r, n), d, GOLD),
    spear = (u, y, w, h) => flat(out, 'metal', F, [[u - w, y], [u + w, y], [u, y + h]], d, GOLD);
  dot(0, 2.24, 0.17, 20);
  for (const s of [-1, 1]) {
    band(out, 'metal', F, [[s * 0.24, 2.36], [s * 0.36, 2.2], [s * 0.5, 2.05]].sort((a, b) => a[0] - b[0]), 0.035, d, GOLD, { edges: false });
    dot(s * 0.2, 2.44, 0.035);
  }
  for (const u of [-0.42, 0, 0.42])
    for (const s of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 5; i++) {
        const a = -0.35 * Math.PI + i * 0.14 * Math.PI;
        pts.push([u + s * (0.02 + 0.1 * Math.cos(a)), 1.84 + 0.12 * Math.sin(a)]);
      }
      band(out, 'metal', F, s > 0 ? pts : pts.reverse(), 0.035, d, GOLD, { edges: false });
    }
  for (const u of [-0.62, -0.21, 0.21, 0.62]) {
    spear(u, 1.58, 0.05, 0.12);
    for (const s of [-1, 1]) dot(u + s * 0.09, 1.58, 0.035, 6);
  }
  for (let i = 0; i < 13; i++) spear(-0.84 + i * 0.14, 0.83, 0.045, 0.09);
  for (let i = 0; i < 8; i++) spear(-0.77 + i * 0.22, 0.5, 0.05, 0.16);
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      dot(-0.66 + i * 0.44 + s * 0.08, 0.26, 0.055);
      spear(-0.66 + i * 0.44 + s * 0.08, 0.35, 0.04, 0.09);
    }
}

function porch(out, detail) {
  const F = facade([0, GATEWALL], [1, 0]),
    steps = pick(detail, 1, 2, 5, 10),
    apex = 5.15,
    foot = 2.45,
    w = PORCH;
  // side walls and roof
  for (const s of [-1, 1]) {
    const S = s > 0 ? facade([w, FRONT], [0, -1]) : facade([-w, FRONT], [0, 1]),
      span = s > 0 ? [-(GATEWALL - FRONT), 0] : [0, GATEWALL - FRONT];
    rect(out, 'stone', S, ...span, FOOT, foot, 0, STONE);
    if (detail > 0) {
      bar(out, 'trim', S, ...span, foot - 0.3, foot - 0.02, 0.1, TRIM, { bottom: true });
      plinth(out, S, ...span, detail);
    }
    const R = [[s * (w + 0.12), foot - 0.02, GATEWALL], [s * (w + 0.12), foot - 0.02, FRONT], [0, apex - 0.27, FRONT], [0, apex - 0.27, GATEWALL]];
    fan(out, 'slate', s > 0 ? R : R.reverse(), SLATE);
  }
  if (detail > 1) box(out, 'trim', -0.07, 0.07, FRONT, GATEWALL - 0.2, apex - 0.33, apex - 0.18, TRIM);
  // front wall round the pointed opening
  const half = 0.93,
    spring = 1.42,
    rise = 1.31,
    arch = pointedArch(half, rise, steps),
    top = (u) => apex - 0.2 - (Math.abs(u) * (apex - 0.2 - foot + 0.1)) / w;
  for (const s of [-1, 1]) {
    const Q = [[half, FOOT], [w, FOOT], [w, spring], [half, spring]].map(([u, y]) => [s * u, y]);
    flat(out, 'stone', F, s > 0 ? Q : Q.reverse(), 0, STONE);
    const E = [[half, spring], [w, spring], [w, top(w)], [half, top(half)]].map(([u, y]) => [s * u, y]);
    flat(out, 'stone', F, s > 0 ? E : E.reverse(), 0, STONE);
  }
  for (let i = 0; i + 1 < arch.length; i++) {
    const [a, ha] = arch[i],
      [b, hb] = arch[i + 1];
    flat(out, 'stone', F, [[a, spring + ha], [b, spring + hb], [b, top(b)], [a, top(a)]], 0, STONE);
  }
  const rim = [[-half, 0], ...arch.map(([a, h]) => [a, spring + h]), [half, 0]];
  // the gates stand behind the reveal
  const deep = detail > 1 ? -0.32 : -0.12;
  flat(out, 'metal', F, lancet(0, half, 0, spring, rise, steps), deep, detail > 1 ? INSIDE : GATE);
  for (let i = 0; i + 1 < rim.length; i++) {
    const [a, b] = [rim[i], rim[i + 1]];
    quad4(out, 'trim', F.P(...b, 0), F.P(...a, 0), F.P(...a, deep), F.P(...b, deep), SHADE);
  }
  quad4(out, 'trim', F.P(-half, 0, 0), F.P(half, 0, 0), F.P(half, 0, deep), F.P(-half, 0, deep), CREAM);
  rect(out, 'trim', F, -half, half, FOOT, 0, 0, STEP);
  if (detail > 0) band(out, 'trim', F, rim, detail === 1 ? 0.3 : 0.17, 0.05, TRIM, { edges: detail > 1 });
  if (detail > 1) {
    const bars = detail === 3 ? 21 : 9,
      height = (u) => {
        for (let i = 0; i + 1 < arch.length; i++) if (u >= arch[i][0] && u <= arch[i + 1][0]) return spring + arch[i][1] + ((arch[i + 1][1] - arch[i][1]) * (u - arch[i][0])) / (arch[i + 1][0] - arch[i][0] || 1);
        return spring;
      },
      t = detail === 3 ? 0.014 : 0.035;
    for (let i = 0; i < bars; i++) {
      const u = -half + ((i + 0.5) * 2 * half) / bars;
      rect(out, 'metal', F, u - t, u + t, 0.02, height(u), deep + 0.05, BLACK);
    }
    // solid lower panels and rails
    rect(out, 'metal', F, -half, half, 0.02, 0.86, deep + 0.045, GATE);
    for (const y of [0.05, 0.42, 0.8, 1.42, 1.72, 1.98]) {
      let w = half;
      while (w > 0.1 && height(w - 0.001) < y + 0.05) w -= 0.02;
      rect(out, 'metal', F, -w, w, y, y + 0.05, deep + 0.055, BLACK);
    }
    rect(out, 'metal', F, -0.03, 0.03, 0.02, spring + rise - 0.1, deep + 0.06, BLACK);
    if (detail === 3) ornaments(out, F, deep + 0.065);
    else {
      flat(out, 'metal', F, circle(0, 2.24, 0.17, 8), deep + 0.065, GOLD);
      rect(out, 'metal', F, -0.8, 0.8, 0.84, 0.89, deep + 0.065, GOLD);
      for (const u of [-0.42, 0, 0.42]) flat(out, 'metal', F, circle(u, 1.84, 0.09, 6), deep + 0.065, GOLD);
    }
  }
  // round window over the arch
  if (detail > 0) {
    const n = pick(detail, 6, 6, 12, 24),
      ring = circle(0, 3.64, 0.2, n);
    flat(out, 'glass', F, ring, 0.02, VIOLET);
    if (detail > 1) band(out, 'trim', F, [...ring, ring[0]].reverse(), 0.08, 0.05, CREAM, { edges: detail === 3 });
  }
  // coping and the moulding under it
  for (const s of [-1, 1]) {
    const poly = (points, d, color) => flat(out, 'trim', F, (s > 0 ? points : points.slice().reverse()).map(([u, y]) => [s * u, y]), d, color),
      sheet = (a, b, d0, d1, color) => {
        const P = [F.P(s * a[0], a[1], d1), F.P(s * b[0], b[1], d1), F.P(s * b[0], b[1], d0), F.P(s * a[0], a[1], d0)];
        quad4(out, 'trim', ...(s > 0 ? P.reverse() : P), color);
      },
      o = w + 0.18;
    sheet([o, foot], [0, apex], -0.25, 0.24, EDGE);
    poly([[o - 0.05, foot - 0.14], [o, foot], [0, apex], [0, apex - 0.17]], 0.24, TRIM);
    if (detail > 0) {
      sheet([0, apex - 0.17], [o - 0.05, foot - 0.14], 0, 0.24, SHADE);
      const E = [F.P(s * o, foot, 0.24), F.P(s * (o - 0.05), foot - 0.14, 0.24), F.P(s * (o - 0.05), foot - 0.14, -0.25), F.P(s * o, foot, -0.25)];
      quad4(out, 'trim', ...(s > 0 ? E : E.reverse()), TRIM);
    }
    if (detail > 1) {
      poly([[1.6, foot - 0.12], [o - 0.05, foot - 0.14], [0, apex - 0.17], [0, apex - 0.53]], 0.12, TRIM);
      sheet([0, apex - 0.53], [1.6, foot - 0.12], 0, 0.12, SHADE);
      const B = [F.P(0, apex, -0.25), F.P(s * o, foot, -0.25), F.P(s * o, foot - 0.1, -0.25), F.P(0, apex - 0.4, -0.25)];
      quad4(out, 'trim', ...(s > 0 ? B : B.reverse()), EDGE);
    }
    if (detail === 0) continue;
    // corner piers with moulded caps
    const u0 = Math.min(s * 1.55, s * w),
      u1 = Math.max(s * 1.55, s * w),
      grow = (k) => [s > 0 ? u0 - k * 0.6 : u0 - k, s > 0 ? u1 + k : u1 + k * 0.6];
    bar(out, 'stone', F, u0, u1, 0.5, 1.95, 0.1, STONE, { top: false });
    bar(out, 'trim', F, ...grow(0.08), FOOT, 0.5, 0.18, STONE);
    if (detail > 1) {
      bar(out, 'trim', F, ...grow(0.09), 1.93, 2.02, 0.17, TRIM, { bottom: true });
      bar(out, 'trim', F, ...grow(0.17), 2.02, 2.11, 0.25, TRIM, { bottom: true });
      // lanterns
      const L = s * 1.36;
      fbox(out, 'metal', F, L - 0.08, L + 0.08, 1.36, 1.6, 0.12, 0.28, BLACK, { bottom: true });
      if (detail === 3) {
        fbox(out, 'metal', F, L - 0.11, L + 0.11, 1.6, 1.64, 0.09, 0.31, BLACK, { bottom: true });
        fbox(out, 'metal', F, L - 0.05, L + 0.05, 1.64, 1.72, 0.15, 0.25, BLACK);
        fbox(out, 'metal', F, L - 0.02, L + 0.02, 1.68, 1.72, 0, 0.2, BLACK, { bottom: true });
        for (const [k, e] of [[0, 0.285]]) rect(out, 'glass', F, L + k - 0.05, L + k + 0.05, 1.4, 1.57, e, rgb('b8b3a4'));
      }
    } else bar(out, 'trim', F, ...grow(0.14), 1.95, 2.11, 0.22, TRIM, { bottom: true });
  }
  cross(out, F, apex - 0.05, 0.6, -0.02, detail);
}

/** The steps down to the drive; the lawn falls away in front of the porch. */
function stairs(out, detail) {
  const z0 = GATEWALL,
    land = 13.5,
    run = 0.5,
    drop = 0.15,
    n = 7,
    half = 1.8,
    end = land + run * (n - 1);
  if (detail === 0) return box(out, 'trim', -half - 0.35, half + 0.35, z0, land, FOOT, 0.03, STEP);
  box(out, 'trim', -half, half, z0, land, FOOT, 0.03, STEP);
  if (detail === 1) {
    quad4(out, 'trim', [-half, 0.03 - drop, land], [half, 0.03 - drop, land], [half, 0.03, land - 0.01], [-half, 0.03, land - 0.01], STEP);
    quad4(out, 'trim', [-half, 0.03 - drop * n, end], [half, 0.03 - drop * n, end], [half, 0.03 - drop, land], [-half, 0.03 - drop, land], STEP);
  } else
    for (let i = 1; i < n; i++) {
      const y = 0.03 - drop * i,
        z = land + run * i;
      quad4(out, 'trim', [-half, y, z], [half, y, z], [half, y, z - run], [-half, y, z - run], STEP);
      quad4(out, 'trim', [-half, y - drop - (i === n - 1 ? 1 : 0), z], [half, y - drop - (i === n - 1 ? 1 : 0), z], [half, y, z], [-half, y, z], EDGE);
    }
  // sloping side slabs and hand rails
  for (const s of [-1, 1]) {
    const a = s * half,
      b = s * (half + 0.38),
      [l, r] = a < b ? [a, b] : [b, a],
      yb = 0.16 - drop * n,
      ye = FOOT - 0.9;
    quad4(out, 'trim', [l, yb, end + 0.3], [r, yb, end + 0.3], [r, 0.16, land - 0.5], [l, 0.16, land - 0.5], TRIM);
    quad4(out, 'trim', [l, ye, end + 0.3], [r, ye, end + 0.3], [r, yb, end + 0.3], [l, yb, end + 0.3], TRIM);
    quad4(out, 'trim', [r, ye, end + 0.3], [r, ye, land - 0.5], [r, 0.16, land - 0.5], [r, yb, end + 0.3], TRIM);
    quad4(out, 'trim', [l, ye, land - 0.5], [l, ye, end + 0.3], [l, yb, end + 0.3], [l, 0.16, land - 0.5], TRIM);
    quad4(out, 'trim', [r, -0.4, land - 0.5], [l, -0.4, land - 0.5], [l, 0.16, land - 0.5], [r, 0.16, land - 0.5], TRIM);
    if (detail < 2) continue;
    const x = s * (half - 0.12),
      w = 0.022,
      h = 0.85,
      zs = land - 0.2;
    for (const [z, y] of [[zs, 0.03], [(zs + end) / 2, 0.03 - drop * 3.2], [end - 0.1, 0.03 - drop * (n - 1)]]) box(out, 'metal', x - w, x + w, z - w, z + w, y, y + h, GATE);
    const A = [x, h + 0.03, zs],
      B = [x, h + 0.03 - drop * (n - 1), end - 0.1];
    for (const [k, m] of detail === 3 ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0], [0, 1]]) {
      const P = (V, t) => [V[0] + k * w + (m ? t * w : 0), V[1] + m * w + (k ? t * w : 0), V[2]],
        Q = [P(B, -1), P(A, -1), P(A, 1), P(B, 1)],
        flip = k < 0 || m > 0;
      quad4(out, 'metal', ...(flip ? Q.reverse() : Q), GATE);
    }
  }
}

/** The granite shaft over the Kalakaua crypt, on the lawn beside the chapel. */
function shaft(out, detail) {
  const [x, z] = [-21.5, 0.4],
    y = 0,
    slab = (half, y0, y1, color = GRANITE) => box(out, 'granite', x - half, x + half, z - half, z + half, y + y0, y + y1, color);
  if (detail === 0) {
    slab(1, -1, 0.5);
    slab(0.45, 0.5, 2.1);
  } else {
    slab(1.6, -1, 0.2, GRANITE_TOP);
    slab(1.02, 0.2, 0.52);
    slab(0.54, 0.52, 0.84);
    slab(0.43, 0.84, 1.95);
    slab(0.52, 1.95, 2.08, GRANITE_TOP);
  }
  const n = pick(detail, 6, 8, 14, 28);
  const base = detail > 1 ? [[y + 2.08, 0.38, 0.38], [y + 2.18, 0.38, 0.38], [y + 2.26, 0.28, 0.28], [y + 2.34, 0.3, 0.3], [y + 2.4, 0.22, 0.22]] : [[y + 2.08, 0.3, 0.3], [y + 2.4, 0.22, 0.22]];
  lathe(out, 'granite', [x, z], [...base, [y + 5.92, 0.185, 0.185]], n, GRANITE);
  lathe(out, 'granite', [x, z], detail > 1 ? [[y + 5.92, 0.22, 0.22], [y + 6.02, 0.22, 0.22], [y + 6.04, 0.2, 0.2], [y + 6.16, 0.2, 0.2], [y + 6.27, 0.13, 0.13], [y + 6.33, 0.03, 0.03]] : [[y + 5.92, 0.21, 0.21], [y + 6.15, 0.2, 0.2], [y + 6.33, 0.03, 0.03]], n, GRANITE_TOP);
  if (detail < 2) return;
  for (const F of [facade([x, z + 0.43], [1, 0]), facade([x, z - 0.43], [-1, 0]), facade([x + 0.43, z], [0, -1]), facade([x - 0.43, z], [0, 1])]) {
    rect(out, 'granite', F, -0.3, 0.3, y + 1, y + 1.8, 0.012, GRANITE_TOP);
    rect(out, 'granite', F, -0.26, 0.26, y + 1.04, y + 1.76, 0.018, GRANITE);
  }
}

function build(out, detail) {
  walls(out, detail);
  roofs(out, detail);
  porch(out, detail);
  stairs(out, detail);
  shaft(out, detail);
}

const wrap = (detail, max) => layered(outward((out) => build(out, detail), { maxTriangles: max }), { over: ['stone', 'trim', 'glass', 'metal'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
