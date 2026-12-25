/**
 * The Songyue Pagoda on Mount Song (about 523): a brick tower of twelve sides, plastered ochre. A plain lower body and
 * an upper body with corner columns and stupa-shaped niches carry fifteen close-set eaves of corbelled brick that swell
 * and draw in like a loaf, under a stone finial of lotus, rings and pearl. Arched doors stand on the four main sides.
 *
 * Frame (footprint.json): origin on the axis, +X east, +Z south; Y = 0 is the court at the foot of the platform.
 * Published measurements give the platform, the two bodies, the doors, niches and columns; the fifteen eaves are scaled
 * by the published 39.8 m from a level telephoto view. The twelve equal sides are drawn from one description: side k,
 * distance u along it, distance a from the axis. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, lathe, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.92 },
  top: { slot: 'roof', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.9 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const LOWER = rgb('c59a5c'),
  WALL = rgb('caa06f'),
  RELIEF = rgb('d0a878'),
  SHADE = rgb('a97a49'),
  HOLLOW = rgb('8f5f36'),
  CORBEL = [rgb('9c7350'), rgb('a67d57'), rgb('ae8f69')],
  LEDGE = [rgb('a1764c'), rgb('b2885c'), rgb('b99c76')],
  BAND = [rgb('c39c78'), rgb('c29a72'), rgb('c5a984')],
  RIM = rgb('d6cbbe'),
  TOP = rgb('9c9184'),
  MOSS = rgb('6d6859'),
  GREY = rgb('8c8a80'),
  STONE = rgb('9a948a'),
  PEARL = rgb('b9b1a2'),
  RING = rgb('a69e8a'),
  GROOVE = rgb('665f50'),
  DARK = rgb('1d1610');

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a + (b - a) * t;
const N = 12,
  T = Math.tan(Math.PI / N),
  C = Math.cos(Math.PI / N);
const turned = (angle) => facade([0, 0], [Math.cos(angle), -Math.sin(angle)]);
/** Sides from the south toward the east, and the corners between them. */
const SIDES = range(N).map((k) => turned((k * 2 * Math.PI) / N));
const CORNERS = range(N).map((k) => turned(((k + 0.5) * 2 * Math.PI) / N));
const isDoor = (k) => k % 3 === 0;

const pane = (out, slot, F, u0, u1, y0, y1, a, color) =>
  quad4(out, slot, F.P(u0, y0, a), F.P(u1, y0, a), F.P(u1, y1, a), F.P(u0, y1, a), color);
/** A belt round the tower from the ring (a0, y0) up to the ring (a1, y1), on all sides or those `on` accepts. */
function belt(out, slot, a0, y0, a1, y1, color, on = null) {
  SIDES.forEach((F, k) => {
    if (on && !on(k)) return;
    quad4(out, slot, F.P(-a0 * T, y0, a0), F.P(a0 * T, y0, a0), F.P(a1 * T, y1, a1), F.P(-a1 * T, y1, a1), color);
  });
}
function stud(out, slot, F, u0, u1, y0, y1, a0, a1, color, { top = true, bottom = true, face = true } = {}) {
  const P = F.P;
  if (face) pane(out, slot, F, u0, u1, y0, y1, a1, color);
  quad4(out, slot, P(u0, y0, a0), P(u0, y0, a1), P(u0, y1, a1), P(u0, y1, a0), color);
  quad4(out, slot, P(u1, y0, a1), P(u1, y0, a0), P(u1, y1, a0), P(u1, y1, a1), color);
  if (top) quad4(out, slot, P(u0, y1, a1), P(u1, y1, a1), P(u1, y1, a0), P(u0, y1, a0), color);
  if (bottom) quad4(out, slot, P(u0, y0, a0), P(u1, y0, a0), P(u1, y0, a1), P(u0, y0, a1), color);
}
/** A raised shape on a side: its outline (counterclockwise from outside) at `a1` with sides back to `a0`. */
function relief(out, slot, F, ring, a0, a1, color, side = color) {
  fan(out, slot, ring.map(([u, y]) => F.P(u, y, a1)), color);
  ring.forEach(([u, y], i) => {
    const [v, z] = ring[(i + 1) % ring.length];
    quad4(out, slot, F.P(u, y, a1), F.P(u, y, a0), F.P(v, z, a0), F.P(v, z, a1), side);
  });
}
/** A strip between two lists of points on a side. */
const strip = (out, slot, F, low, high, a, color) =>
  range(low.length - 1).forEach((i) => {
    quad4(out, slot, F.P(...low[i], a), F.P(...low[i + 1], a), F.P(...high[i + 1], a), F.P(...high[i], a), color);
  });
/** Points of a round arch from its left springing to its right one. */
const arch = (w, y, rise, n) => range(n + 1).map((i) => {
  const t = Math.PI * (1 - i / n);
  return [w * Math.cos(t), y + rise * Math.sin(t)];
});
/** The pointed, swept hood over an arch, matched point for point with `arch`. */
const hood = (w, y, rise, n, out) => range(n + 1).map((i) => {
  const s = Math.abs((i / n) * 2 - 1),
    side = i / n < 0.5 ? -1 : 1,
    t = (Math.PI / 2) * s;
  return [side * (w + out) * Math.sin(t) * (1 + 0.12 * Math.sin(Math.PI * s)), y + rise * Math.cos(t) + out * (0.75 + 1.3 * Math.pow(1 - s, 3))];
});

// ------------------------------------------------------------------------------------- the two bodies

const BASE = 1.11,
  WAIST = 4.7,
  FLOOR = 5.655,
  HEAD = 9.76,
  LOW = 5.3,
  BODY = 5.12,
  DOOR = { w: 0.775, spring: FLOOR + 2.01, rise: 0.775 };

/** The wall of a door side: jambs, spandrels, the arch's reveal and the dark passage behind. */
function doorSide(out, F, detail) {
  const { w, spring, rise } = DOOR,
    n = pick(detail, 2, 4, 8, 14),
    deep = 0.95,
    half = LOW * T,
    up = BODY * T,
    curve = arch(w, spring, rise, n);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -half : w,
      b = s < 0 ? -w : half,
      p = s < 0 ? -up : w,
      q = s < 0 ? -w : up;
    pane(out, 'plaster', F, a, b, BASE, WAIST, LOW, LOWER);
    pane(out, 'plaster', F, p, q, FLOOR, spring, BODY, WALL);
  }
  strip(out, 'plaster', F, [[-up, spring], ...curve, [up, spring]].slice(1, -1), curve.map(([u]) => [u, HEAD]), BODY, WALL);
  for (const s of [-1, 1]) pane(out, 'plaster', F, ...(s < 0 ? [-up, -w] : [w, up]), spring, HEAD, BODY, WALL);
  // Reveal and passage.
  const run = [[-w, BASE], ...curve, [w, BASE]],
    reveal = ([u, y], [v, z], a) => quad4(out, 'plaster', F.P(u, y, BODY - deep), F.P(v, z, BODY - deep), F.P(v, z, a), F.P(u, y, a), SHADE);
  reveal([-w, BASE], [-w, WAIST], LOW);
  reveal([-w, WAIST], curve[0], BODY);
  for (let i = 0; i < n; i++) reveal(curve[i], curve[i + 1], BODY);
  reveal(curve[n], [w, WAIST], BODY);
  reveal([w, WAIST], [w, BASE], LOW);
  quad4(out, 'stone', F.P(-w, BASE, LOW), F.P(w, BASE, LOW), F.P(w, BASE, BODY - deep), F.P(-w, BASE, BODY - deep), STONE);
  fan(out, 'dark', run.map(([u, y]) => F.P(u, y, BODY - deep * (detail < 2 ? -0.02 : 0.9))).reverse(), DARK);
  // The beam across the passage at the waist.
  if (detail > 1) stud(out, 'plaster', F, -w, w, WAIST + 0.55, WAIST + 0.75, BODY - deep, BODY - 0.1, SHADE);
  if (detail < 2) return;
  // Pointed hood with its scrolls, and two stone tablets beside its tip.
  const low = arch(w + 0.02, spring, rise, n),
    high = hood(w + 0.02, spring, rise, n, 0.42),
    a = BODY + 0.09;
  strip(out, 'plaster', F, low, high, a, RELIEF);
  for (let i = 0; i < n; i++) quad4(out, 'plaster', F.P(...high[i], a), F.P(...high[i + 1], a), F.P(...high[i + 1], BODY), F.P(...high[i], BODY), SHADE);
  for (const s of [-1, 1]) {
    scroll(out, F, s * (w + 0.24), spring - 0.14, 0.23, a, detail);
    pane(out, 'stone', F, ...(s < 0 ? [-1.08, -0.62] : [0.62, 1.08]), FLOOR + 3.35, FLOOR + 3.68, BODY + 0.02, GREY);
  }
  relief(out, 'plaster', F, [[-0.1, spring + rise + 0.8], [0.1, spring + rise + 0.8], [0.2, spring + rise + 1.0], [0, spring + rise + 1.2], [-0.2, spring + rise + 1.0]], BODY, BODY + 0.1, RELIEF);
}
function scroll(out, F, u, y, r, a, detail) {
  const n = pick(detail, 0, 0, 6, 12),
    ring = (k, d) => range(n).map((i) => F.P(u + k * r * Math.cos((i / n) * 2 * Math.PI), y + k * r * Math.sin((i / n) * 2 * Math.PI), a + d));
  fan(out, 'plaster', ring(1, 0.005), RELIEF);
  if (detail < 3) return;
  fan(out, 'plaster', ring(0.66, 0.012), SHADE);
  fan(out, 'plaster', ring(0.42, 0.02), RELIEF);
}

/** A stupa-shaped niche: a plinth with two lion panels, a chamber with a small arched door, petals, dome and cap. */
function niche(out, F, detail) {
  const y = (h) => FLOOR + h,
    a = BODY;
  if (detail < 2) {
    if (detail < 1) return;
    stud(out, 'plaster', F, -1.03, 1.03, y(0.09), y(0.86), a, a + 0.36, RELIEF, { bottom: false });
    stud(out, 'plaster', F, -0.88, 0.88, y(0.86), y(3.15), a, a + 0.28, RELIEF, { bottom: false });
    pane(out, 'dark', F, -0.22, 0.22, y(0.95), y(1.7), a + 0.3, DARK);
    return;
  }
  const n = pick(detail, 0, 0, 6, 10);
  stud(out, 'plaster', F, -0.98, 0.98, y(0), y(0.14), a, a + 0.32, SHADE, { bottom: false });
  // Plinth: its face is cut by the two six-sided panels.
  const f = a + 0.38,
    y0 = y(0.14),
    y1 = y(0.8);
  stud(out, 'plaster', F, -1.05, 1.05, y0, y1, a, f, RELIEF, { face: false });
  for (const s of [-1, 1]) {
    const c = s * 0.43,
      hex = [[c - 0.33, y(0.47)], [c - 0.24, y(0.28)], [c + 0.24, y(0.28)], [c + 0.33, y(0.47)], [c + 0.24, y(0.7)], [c - 0.24, y(0.7)]],
      box = [[c - 0.43 - (s < 0 ? 0.19 : 0), y(0.47)], [c - 0.43 - (s < 0 ? 0.19 : 0), y0], [c + 0.43 + (s > 0 ? 0.19 : 0), y0], [c + 0.43 + (s > 0 ? 0.19 : 0), y(0.47)], [c + 0.43 + (s > 0 ? 0.19 : 0), y1], [c - 0.43 - (s < 0 ? 0.19 : 0), y1]];
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      quad4(out, 'plaster', F.P(...box[i], f), F.P(...box[j], f), F.P(...hex[j], f), F.P(...hex[i], f), RELIEF);
      quad4(out, 'plaster', F.P(...hex[i], f), F.P(...hex[j], f), F.P(...hex[j], f - 0.2), F.P(...hex[i], f - 0.2), SHADE);
    }
    fan(out, 'plaster', hex.map((p) => F.P(...p, f - 0.2)), HOLLOW);
    if (detail < 3) continue;
    // The lion: body, head and legs, in weathered brick.
    stud(out, 'stone', F, c - 0.16, c + 0.12, y(0.36), y(0.52), f - 0.2, f - 0.05, STONE);
    stud(out, 'stone', F, c + s * 0.02 - 0.09, c + s * 0.02 + 0.13, y(0.5), y(0.66), f - 0.2, f - 0.02, STONE);
    for (const d of [-0.14, 0.05]) stud(out, 'stone', F, c + d, c + d + 0.07, y(0.28), y(0.36), f - 0.2, f - 0.05, STONE, { bottom: false });
  }
  stud(out, 'plaster', F, -1.1, 1.1, y1, y(0.88), a, f + 0.05, RELIEF);
  // Chamber with its door.
  const g = a + 0.28,
    w = 0.23,
    sp = y(1.52),
    run = arch(w, sp, 0.23, n),
    b0 = y(0.88),
    b1 = y(2.9),
    half = 0.89;
  stud(out, 'plaster', F, -half, half, b0, b1, a, g, RELIEF, { face: false });
  pane(out, 'plaster', F, -half, -w, b0, b1, g, RELIEF);
  pane(out, 'plaster', F, w, half, b0, b1, g, RELIEF);
  strip(out, 'plaster', F, run, run.map(([u]) => [u, b1]), g, RELIEF);
  const edge = [[-w, b0], ...run, [w, b0]];
  for (let i = 0; i < edge.length - 1; i++) quad4(out, 'plaster', F.P(...edge[i], g - 0.25), F.P(...edge[i + 1], g - 0.25), F.P(...edge[i + 1], g), F.P(...edge[i], g), HOLLOW);
  fan(out, 'dark', edge.map((p) => F.P(...p, g - 0.22)).reverse(), DARK);
  const high = hood(w + 0.02, sp, 0.25, n, 0.17);
  strip(out, 'plaster', F, arch(w + 0.02, sp, 0.25, n), high, g + 0.045, rgb('dab383'));
  for (let i = 0; i < n; i++) quad4(out, 'plaster', F.P(...high[i], g + 0.045), F.P(...high[i + 1], g + 0.045), F.P(...high[i + 1], g), F.P(...high[i], g), HOLLOW);
  if (detail > 2) for (const s of [-1, 1]) scroll(out, F, s * (w + 0.1), sp - 0.07, 0.085, g + 0.045, 2);
  // The tablet, sunk in the plaster.
  pane(out, 'stone', F, -0.29, 0.29, y(2.34), y(2.68), g + 0.015, GREY);
  // Cornice, petals, dome, neck and cap.
  stud(out, 'plaster', F, -0.94, 0.94, b1, y(2.99), a, g + 0.06, SHADE);
  stud(out, 'plaster', F, -1.0, 1.0, y(2.99), y(3.09), a, g + 0.13, RELIEF);
  const petal = (u0, u1, h) => {
    const m = (u0 + u1) / 2,
      r = (u1 - u0) / 2;
    relief(out, 'plaster', F, [[u0, y(3.09)], [u1, y(3.09)], [u1, y(3.09 + h * 0.62)], [m + r * 0.55, y(3.09 + h * 0.9)], [m, y(3.09 + h)], [m - r * 0.55, y(3.09 + h * 0.9)], [u0, y(3.09 + h * 0.62)]], a, g + 0.06, RELIEF, SHADE);
  };
  if (detail > 2) {
    petal(-0.27, 0.27, 0.34);
    for (const s of [-1, 1]) {
      petal(Math.min(s * 0.29, s * 0.5), Math.max(s * 0.29, s * 0.5), 0.36);
      petal(Math.min(s * 0.52, s * 0.88), Math.max(s * 0.52, s * 0.88), 0.4);
    }
  } else stud(out, 'plaster', F, -0.88, 0.88, y(3.09), y(3.42), a, g + 0.06, RELIEF);
  relief(out, 'plaster', F, [[-0.76, y(3.4)], [0.76, y(3.4)], [0.74, y(3.56)], [0.56, y(3.72)], [0.3, y(3.82)], [-0.3, y(3.82)], [-0.56, y(3.72)], [-0.74, y(3.56)]], a, g - 0.02, RELIEF, SHADE);
  stud(out, 'plaster', F, -0.34, 0.34, y(3.82), y(4.0), a, g - 0.06, SHADE);
  relief(out, 'plaster', F, [[-0.36, y(4)], [0.36, y(4)], [0.42, y(4.3)], [-0.42, y(4.3)]], a, g + 0.1, RELIEF, SHADE);
}

/** The columns on the corners of the upper body: lotus foot, eight-sided shaft, petals and a flaming pearl. */
function column(out, F, detail) {
  const p = F.P(0, 0, BODY / C + 0.02),
    at = [p[0], p[2]],
    n = pick(detail, 4, 4, 6, 8);
  if (detail < 2) {
    lathe(out, 'plaster', at, [[FLOOR, 0.23, 0.23], [FLOOR + 4.1, 0.2, 0.2]], n, RELIEF);
    return;
  }
  lathe(out, 'plaster', at, [[FLOOR, 0.4, 0.4], [FLOOR + 0.12, 0.4, 0.4], [FLOOR + 0.27, 0.27, 0.27]], detail > 2 ? 12 : 8, RELIEF);
  lathe(out, 'plaster', at, [[FLOOR + 0.27, 0.23, 0.23], [FLOOR + 3.36, 0.21, 0.21]], n, RELIEF);
  const y = FLOOR + 3.36;
  lathe(out, 'plaster', at, [[y, 0.22, 0.22], [y + 0.1, 0.32, 0.32], [y + 0.3, 0.32, 0.32], [y + 0.36, 0.22, 0.22]], detail > 2 ? 10 : 6, RELIEF);
  if (detail < 3) {
    lathe(out, 'plaster', at, [[y + 0.36, 0.2, 0.2], [y + 0.86, 0.03, 0.03]], 5, RELIEF);
    return;
  }
  const c = BODY / C + 0.06;
  relief(out, 'plaster', F, [[-0.26, y + 0.3], [0.26, y + 0.3], [0.28, y + 0.5], [0.2, y + 0.7], [0, y + 0.88], [-0.2, y + 0.7], [-0.28, y + 0.5]], c - 0.2, c, SHADE);
  const q = F.P(0, 0, c + 0.04);
  lathe(out, 'plaster', [q[0], q[2]], [[y + 0.34, 0.08, 0.08], [y + 0.42, 0.14, 0.14], [y + 0.55, 0.14, 0.14], [y + 0.64, 0.05, 0.05]], 8, RELIEF);
}

// ------------------------------------------------------------------------------------- eaves

/** A run of brick courses stepping from the ring (a0, y0) up to the ring (a1, y1); `bend` curves the run. */
function courses(out, slot, a0, y0, a1, y1, n, bend, colors, on = null) {
  let a = a0;
  for (let i = 0; i < n; i++) {
    const t = (i + 1) / n,
      next = a0 + (a1 - a0) * Math.pow(t, bend),
      b = y0 + ((y1 - y0) * i) / n,
      c = y0 + ((y1 - y0) * (i + 1)) / n;
    if (a1 > a0) {
      belt(out, slot, a, b, next, b, colors[1], on);
      belt(out, slot, next, b, next, c, colors[2] && i % 3 === 1 ? colors[2] : colors[0], on);
    } else {
      const g = i ? a : a0;
      belt(out, slot, g, b, g, c, colors[0], on);
      belt(out, slot, g, c, next, c, colors[1], on);
    }
    a = next;
  }
}

/** The fifteen eaves: half width `e` at mid side and height `y` of the edge. */
const EAVES = [
  [6.1, 10.73],
  [6.05, 12.6],
  [5.97, 14.5],
  [5.86, 16.4],
  [5.73, 18.25],
  [5.59, 20.05],
  [5.43, 21.78],
  [5.26, 23.45],
  [5.05, 25.15],
  [4.8, 26.8],
  [4.5, 28.36],
  [4.12, 29.8],
  [3.68, 31.2],
  [3.2, 32.57],
  [2.56, 34.0],
].map(([e, y], i) => {
  const t = i / 14;
  return { e, y, a: e - mix(0.86, 0.5, t), back: mix(0.52, 0.32, t), wall: mix(0.43, 0.22, t) };
});
/** The first eave is plastered like the body; the ones above pale steadily toward the top. */
const tone = (list, i) => (i < 1 ? list[0] : list[1].map((v, j) => mix(v, list[2][j], (i - 1) / 13)));

function eave(out, i, detail) {
  const s = EAVES[i],
    prev = EAVES[i - 1],
    next = EAVES[i + 1],
    foot = prev ? prev.y + prev.back : HEAD,
    a = prev ? s.a : BODY,
    head = prev ? foot + s.wall : HEAD,
    rim = 0.1,
    up = next ? next.a : 1.3;
  if (prev) belt(out, 'plaster', a, foot - 0.05, a, head, tone(BAND, i));
  if (detail < 2) {
    belt(out, 'brick', a, head, s.e, s.y - rim, tone(CORBEL, i));
    belt(out, 'top', s.e, s.y - rim, s.e, s.y, RIM);
    belt(out, 'top', s.e, s.y, up, s.y + s.back, TOP);
  } else {
    const n = pick(detail, 0, 0, 3, i ? 9 : 12);
    courses(out, 'brick', a, head, s.e - 0.03, s.y - rim, n, 0.92, [tone(LEDGE, i), tone(CORBEL, i), tone(BAND, i)]);
    belt(out, 'top', s.e - 0.03, s.y - rim, s.e, s.y - rim, RIM);
    belt(out, 'top', s.e, s.y - rim, s.e, s.y, RIM);
    belt(out, 'top', s.e, s.y, s.e - 0.2, s.y + 0.02, i % 3 ? MOSS : TOP);
    courses(out, 'top', s.e - 0.2, s.y + 0.02, up, s.y + s.back, pick(detail, 0, 0, 2, 4), 1, [TOP, i % 2 ? TOP : MOSS]);
  }
  if (!prev || detail < 1) return;
  // A blind door between two barred windows on every side; some of the south doors are open.
  const h = Math.min(0.76, s.wall + 0.33),
    w = mix(0.24, 0.17, i / 14),
    half = a * T;
  SIDES.forEach((F, k) => {
    const open = (k === 0 && i >= 4 && i % 2 === 0) || (i === 11 && k === 0);
    if (detail === 1) {
      if (k % 2 === 0) pane(out, 'dark', F, -w, w, foot, foot + h, a + 0.12, open ? DARK : SHADE);
      return;
    }
    const n = pick(detail, 0, 0, 3, 7),
      d = a + 0.33,
      run = arch(w, foot + h - w - 0.06, w, n),
      big = arch(w + 0.09, foot + h - w - 0.06, w + 0.1, n);
    // The door case stands out from the first corbels.
    strip(out, 'plaster', F, run, big, d, tone(BAND, i));
    for (let j = 0; j < n; j++) quad4(out, 'plaster', F.P(...big[j], d), F.P(...big[j + 1], d), F.P(...big[j + 1], a), F.P(...big[j], a), tone(BAND, i));
    if (detail > 2) for (const q of [-1, 1]) stud(out, 'plaster', F, ...(q < 0 ? [-w - 0.09, -w] : [w, w + 0.09]), foot, foot + h - w - 0.06, a, d, tone(BAND, i), { top: false, bottom: false });
    fan(out, open ? 'dark' : 'plaster', [[-w, foot], [w, foot], ...run.slice().reverse()].map((p) => F.P(...p, d - 0.1)), open ? DARK : tone(CORBEL, i));
    if (detail < 3) return;
    if (!open) pane(out, 'plaster', F, -w * 0.62, w * 0.62, foot, foot + h * 0.52, d - 0.07, tone(BAND, i));
    const c = mix(half, w + 0.09, 0.42),
      r = Math.min(0.24, (half - w) * 0.24);
    for (const q of [-1, 1]) {
      const y0 = foot + 0.05,
        y1 = head - 0.04;
      pane(out, 'dark', F, q * c - r, q * c + r, y0, y1, a + 0.012, GROOVE);
      for (let j = 0; j < 4; j++) {
        const u = q * c - r + ((j + 0.5) / 4) * 2 * r;
        pane(out, 'plaster', F, u - r * 0.13, u + r * 0.13, y0, y1, a + 0.03, tone(BAND, i));
      }
    }
  });
}

function finial(out, detail) {
  const n = pick(detail, 5, 6, 12, 20),
    L = (list, color, sides = n) => lathe(out, 'stone', [0, 0], list.map(([y, r]) => [y, r, r]), sides, color);
  if (detail < 2) {
    L([[34.2, 1.4], [35.0, 1.5], [35.9, 1.15], [36.4, 0.95], [36.6, 0.72], [38.1, 0.86], [38.8, 0.6]], PEARL);
    L([[38.8, 0.36], [39.3, 0.44], [39.8, 0.05]], PEARL, pick(detail, 4, 5));
    return;
  }
  L([[34.2, 1.3], [34.6, 1.3], [34.62, 1.2]], PEARL);
  // Hanging lotus, the swelling waist and the rising lotus.
  L([[34.6, 1.4], [34.8, 1.36], [35.1, 0.95], [35.2, 0.92], [35.32, 1.05], [35.75, 1.12], [36.02, 0.86], [36.12, 0.68], [36.3, 0.86], [36.45, 0.9], [36.55, 0.72], [36.62, 0.66]], PEARL);
  const m = pick(detail, 0, 0, 8, 12);
  const petals = (list, w, color, offset) => {
    for (let k = 0; k < m; k++) {
      const F = turned(((k + offset) * 2 * Math.PI) / m);
      for (let j = 0; j < list.length - 1; j++) {
        const [y0, r0, s0] = list[j],
          [y1, r1, s1] = list[j + 1];
        for (const q of [-1, 1])
          quad4(out, 'stone', F.P(0, y0, r0), F.P(q * w * s0, y0, r0 - 0.09 * s0), F.P(q * w * s1, y1, r1 - 0.09 * s1), F.P(0, y1, r1), color);
      }
    }
  };
  petals([[35.12, 1.02, 1], [34.86, 1.4, 1.1], [34.68, 1.56, 0.75], [34.7, 1.66, 0.1]], (12 / m) * 0.34, RIM, 0);
  petals([[35.22, 1.0, 0.6], [35.5, 1.24, 1], [35.8, 1.2, 0.85], [36.0, 0.98, 0.2]], (12 / m) * 0.3, PEARL, 0.5);
  petals([[36.14, 0.72, 0.7], [36.3, 0.95, 1], [36.46, 1.08, 0.5], [36.5, 1.14, 0.08]], (12 / m) * 0.26, RIM, 0);
  // Seven rings on the mast, widest in the middle.
  const rings = [0.74, 0.8, 0.84, 0.86, 0.84, 0.78, 0.68];
  L([[36.6, 0.56], [38.8, 0.5]], GROOVE);
  rings.forEach((r, i) => {
    const y = 36.66 + i * 0.305;
    L([[y, r - 0.1], [y + 0.02, r], [y + 0.19, r], [y + 0.21, r - 0.14]], RING);
  });
  L([[38.76, 0.62], [38.84, 0.5]], RING);
  const b = pick(detail, 0, 0, 5, 9);
  L(range(b + 1).map((i) => {
    const t = -Math.PI / 2 + (i / b) * Math.PI;
    return [39.27 + 0.4 * Math.sin(t) + (i === b ? 0.13 : 0), 0.43 * Math.cos(t) + 0.002];
  }), PEARL);
}

// ------------------------------------------------------------------------------------- the whole

function platform(out, detail) {
  const a = 6.8;
  belt(out, 'stone', a, -2, a, BASE - 0.14, STONE);
  belt(out, 'stone', a, BASE - 0.14, a + 0.08, BASE - 0.14, STONE);
  belt(out, 'stone', a + 0.08, BASE - 0.14, a + 0.08, BASE, RING);
  belt(out, 'stone', a + 0.08, BASE, LOW, BASE, RING);
  // The terrace before the south door, with its steps.
  const F = SIDES[0],
    w = 1.915,
    end = a + 3.1;
  stud(out, 'stone', F, -w, w, -2, 0.9, a - 0.3, end, STONE, { bottom: false });
  stud(out, 'stone', F, -DOOR.w - 0.2, DOOR.w + 0.2, 0.9, 1.0, a, a + 0.35, RING, { bottom: false });
  const n = pick(detail, 2, 3, 6, 6);
  for (let i = 0; i < n; i++) stud(out, 'stone', F, -1.2, 1.2, -1, 0.9 * (1 - (i + 1) / (n + 1)), end + (i * 1.9) / n, end + ((i + 1) * 1.9) / n, i % 2 ? RING : STONE, { bottom: false });
}

function build(out, detail) {
  platform(out, detail);
  const plain = (k) => !isDoor(k);
  belt(out, 'plaster', LOW, BASE, LOW, WAIST, LOWER, plain);
  SIDES.forEach((F, k) => {
    if (isDoor(k)) doorSide(out, F, detail);
    else {
      pane(out, 'plaster', F, -BODY * T, BODY * T, FLOOR, HEAD, BODY, WALL);
      niche(out, F, detail);
    }
  });
  // The corbelled waist, open at the doors.
  const rim = 5.78;
  if (detail < 2) {
    belt(out, 'plaster', LOW, WAIST, rim, FLOOR - 0.2, SHADE, plain);
    belt(out, 'plaster', rim, FLOOR - 0.2, rim, FLOOR, WALL, plain);
    belt(out, 'plaster', rim, FLOOR, BODY, FLOOR, WALL, plain);
  } else {
    courses(out, 'plaster', LOW, WAIST, rim - 0.02, FLOOR - 0.22, pick(detail, 0, 0, 4, 9), 1, [LOWER, HOLLOW], plain);
    belt(out, 'plaster', rim - 0.02, FLOOR - 0.22, rim, FLOOR - 0.22, SHADE, plain);
    belt(out, 'plaster', rim, FLOOR - 0.22, rim, FLOOR - 0.08, WALL, plain);
    belt(out, 'plaster', rim, FLOOR - 0.08, BODY + 0.45, FLOOR, WALL, plain);
    belt(out, 'plaster', BODY + 0.45, FLOOR, BODY, FLOOR, WALL, plain);
  }
  for (let k = 0; k < N; k += 3) {
    const F = SIDES[k],
      w = DOOR.w;
    for (const s of [-1, 1]) {
      const cut = (u0, u1) => (s < 0 ? [-u1, -u0] : [u0, u1]);
      const n = pick(detail, 1, 1, 4, 9);
      let a = LOW;
      for (let i = 0; i < n; i++) {
        const next = mix(LOW, rim - 0.02, (i + 1) / n),
          y0 = mix(WAIST, FLOOR - 0.22, i / n),
          y1 = mix(WAIST, FLOOR - 0.22, (i + 1) / n),
          [p, q] = cut(w, a * T),
          [r, t] = cut(w, next * T);
        quad4(out, 'plaster', F.P(p, y0, a), F.P(q, y0, a), F.P(t, y0, next), F.P(r, y0, next), HOLLOW);
        pane(out, 'plaster', F, r, t, y0, y1, next, LOWER);
        // The cut end beside the passage.
        const e = s * w;
        quad4(out, 'plaster', F.P(e, y0, BODY - 0.05), F.P(e, y0, next), F.P(e, y1, next), F.P(e, y1, BODY - 0.05), SHADE);
        a = next;
      }
      const [r, t] = cut(w, rim * T);
      pane(out, 'plaster', F, r, t, FLOOR - 0.22, FLOOR, rim, WALL);
      const [g, h] = cut(w, BODY * T);
      quad4(out, 'plaster', F.P(r, FLOOR, rim), F.P(t, FLOOR, rim), F.P(h, FLOOR, BODY), F.P(g, FLOOR, BODY), WALL);
      quad4(out, 'plaster', F.P(s * w, FLOOR - 0.22, BODY - 0.05), F.P(s * w, FLOOR - 0.22, rim), F.P(s * w, FLOOR, rim), F.P(s * w, FLOOR, BODY - 0.05), SHADE);
    }
  }
  for (const F of CORNERS) column(out, F, detail);
  for (let i = 0; i < EAVES.length; i++) eave(out, i, detail);
  finial(out, detail);
}

/** From far away: the two bodies, each eave as its underside and its back, the doors as dark strips. */
function skyline(out) {
  belt(out, 'plaster', 6.85, -2, 6.85, BASE, STONE);
  belt(out, 'plaster', 6.85, BASE, LOW, BASE, STONE);
  belt(out, 'plaster', LOW, BASE, 5.5, FLOOR - 0.1, LOWER);
  belt(out, 'plaster', 5.35, FLOOR - 0.1, BODY + 0.12, HEAD, WALL);
  for (let k = 0; k < N; k += 3) fan(out, 'dark', [[-0.77, BASE], [0.77, BASE], [0.77, FLOOR + 2], [0, FLOOR + 2.75], [-0.77, FLOOR + 2]].map(([u, y]) => SIDES[k].P(u, y, 5.6)), DARK);
  EAVES.forEach((s, i) => {
    const prev = EAVES[i - 1],
      next = EAVES[i + 1];
    belt(out, 'brick', prev ? s.a : BODY, prev ? prev.y + prev.back : HEAD, s.e, s.y, tone(LEDGE, i));
    belt(out, 'top', s.e, s.y, next ? next.a : 1.3, s.y + s.back, rgb('ada295'));
  });
  finial(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'brick', 'top', 'stone', 'dark'] });
export const buildSkyline = wrap(skyline, 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
