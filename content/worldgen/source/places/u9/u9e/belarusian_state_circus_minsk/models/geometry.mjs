/**
 * Belarusian State Circus, Minsk, drawn from open sources: the mapped outline and building parts
 * (OpenStreetMap, ODbL) and an open photograph of the main front whose camera was solved against the ten
 * mapped columns. See reference-rights/open-review.md. +Z faces the square on Independence Avenue; units
 * are metres.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  masonry: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  standing: { slot: 'roof', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  window: { slot: 'window', localRef: 'palette:#ffffff', name: 'glass and doors', roughness: 0.5 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
};
const WALL = rgb('cfccbf'),
  WALL_BACK = rgb('c0bbab'),
  STONE = rgb('dad7cb'),
  CAPITAL = rgb('e0ddd2'),
  CAPITAL_SHADE = rgb('c4c0b2'),
  PLINTH = rgb('6b6e70'),
  STEP = rgb('a3a09a'),
  RISER = rgb('85827d'),
  PAVING = rgb('b0ada6'),
  GLASS = rgb('5f6f75'),
  GLASS_DARK = rgb('46545a'),
  FRAME = rgb('383b3d'),
  DOOR = rgb('4b352c'),
  DOOR_LIGHT = rgb('5f463a'),
  LETTER = rgb('4a4d4f'),
  ROOF = rgb('a9b1b3'),
  SCALE = ['a0adb4', '96a4ac', 'abb6bc'].map(rgb),
  SEAM = rgb('d9dfe0'),
  RAIL = rgb('c9cccb'),
  PIPE = rgb('b3b8ba');

/** The portico is an arc about its own centre, the hall a full circle a little further back. */
const PORTICO = [0.45, -29.1],
  FRONT = 31.8,
  BACK = 26.1,
  AXIS = 30.2,
  OPEN = 42.4,
  RIGHT = 65.9,
  LEFT = -63.7,
  HALL = site.center,
  HALL_R = 28.5,
  DOME_R = 19;
/** Levels: platform, tops of the columns and of the cornice, foot and crown of the dome, top of the crest. */
const FLOOR = 1.2,
  CAP = FLOOR + 12.1,
  EAVE = FLOOR + 15.5,
  SPRING = EAVE + 1.3,
  CROWN = FLOOR + 25.9,
  CREST = FLOOR + 28.2,
  FOOT = site.foot,
  GROUND = -0.42;

const RAD = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const at = (c, r, deg, y) => [c[0] + r * Math.sin(deg * RAD), y, c[1] + r * Math.cos(deg * RAD)];
/** Facade frame on an arc: `u` to the viewer's right, `d` outwards. */
const frame = (c, r, deg) => facade([c[0] + r * Math.sin(deg * RAD), c[1] + r * Math.cos(deg * RAD)], [Math.cos(deg * RAD), -Math.sin(deg * RAD)]);
const plate = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Surface of revolution over part of a circle; `profile` lists [height, radius] from low to high. */
function sweep(out, slot, c, a0, a1, n, profile, color) {
  for (let i = 0; i < n; i++) {
    const p = lerp(a0, a1, i / n),
      q = lerp(a0, a1, (i + 1) / n);
    for (let j = 1; j < profile.length; j++) {
      const [y0, r0] = profile[j - 1],
        [y1, r1] = profile[j];
      quad4(out, slot, at(c, r0, p, y0), at(c, r0, q, y0), at(c, r1, q, y1), at(c, r1, p, y1), color);
    }
  }
}

/** Entablature above the wall line `r`: architrave, plain frieze, teeth, cornice. */
const entablature = (r, L) =>
  L >= 2
    ? [
        [CAP, r + 0.04],
        [CAP + 0.32, r + 0.04],
        [CAP + 0.34, r + 0.12],
        [CAP + 0.42, r + 0.12],
        [CAP + 0.44, r],
        [CAP + 2.05, r],
        [CAP + 2.4, r + 0.28],
        [CAP + 2.62, r + 0.7],
        [CAP + 3.05, r + 0.82],
        [EAVE, r + 1],
      ]
    : [
        [CAP, r],
        [CAP + 2.3, r],
        [CAP + 2.6, r + 0.75],
        [EAVE, r + 1],
      ];

function window(out, F, u, w, y0, y1, L, { door = false, pair = false } = {}) {
  if (pair) {
    window(out, F, u - w * 0.62, w, y0, y1, L);
    window(out, F, u + w * 0.62, w, y0, y1, L);
    return;
  }
  const d = 0.07;
  plate(out, 'window', F, u - w / 2, u + w / 2, y0, y1, d, door ? DOOR : L >= 2 ? GLASS : GLASS_DARK);
  if (L < 3) return;
  const bar = (a, b, c, e, color = FRAME) => plate(out, 'trim', F, a, b, c, e, d + 0.04, color);
  if (door) {
    bar(u - 0.03, u + 0.03, y0, y1);
    for (const s of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const c = u + (s * w) / 4;
        plate(out, 'window', F, c - w * 0.17, c + w * 0.17, lerp(y0, y1, 0.06 + k * 0.235), lerp(y0, y1, 0.24 + k * 0.235), d + 0.03, DOOR_LIGHT);
      }
    return;
  }
  bar(u - w / 2, u - w / 2 + 0.08, y0, y1);
  bar(u + w / 2 - 0.08, u + w / 2, y0, y1);
  bar(u - w / 2, u + w / 2, y0, y0 + 0.08);
  bar(u - w / 2, u + w / 2, y1 - 0.08, y1);
  bar(u - 0.04, u + 0.04, y0, y1);
  if (y1 - y0 > 1.6) bar(u - w / 2, u + w / 2, lerp(y0, y1, 0.66) - 0.04, lerp(y0, y1, 0.66) + 0.04);
  fbox(out, 'plaster', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y0 - 0.16, y0, 0, 0.14, STONE);
}

/** Leafy capital between the shaft and the architrave, on a round shaft or flat on a wall. */
function capital(out, c, r, L) {
  const y = CAP - 1.62;
  lathe(out, 'plaster', c, [[y, r * 1.02, r * 1.02], [y + 0.1, r * 1.1, r * 1.1], [y + 0.16, r * 0.98, r * 0.98], [y + 1, r * 1.05, r * 1.05], [y + 1.36, r * 1.3, r * 1.3]], L >= 3 ? 16 : 8, CAPITAL_SHADE);
  if (L >= 3)
    for (const [row, count, low, high, out0, out1, turn] of [
      [0, 8, 0.16, 0.72, 0.02, 0.24, 0],
      [1, 8, 0.6, 1.16, 0.06, 0.34, 0.5],
    ])
      for (let i = 0; i < count; i++) {
        const deg = ((i + turn) / count) * 360,
          F = frame(c, r, deg),
          w = 0.2 - row * 0.02,
          mid = lerp(low, high, 0.68);
        quad4(out, 'plaster', F.P(-w, y + low, out0), F.P(w, y + low, out0), F.P(w, y + mid, out0 + 0.07), F.P(-w, y + mid, out0 + 0.07), CAPITAL);
        fan(out, 'plaster', [F.P(-w, y + mid, out0 + 0.07), F.P(w, y + mid, out0 + 0.07), F.P(w * 0.6, y + high, out1), F.P(-w * 0.6, y + high, out1)], CAPITAL);
      }
  // Square top plate with volutes at its corners.
  const heading = Math.atan2(c[0] - PORTICO[0], c[1] - PORTICO[1]) / RAD,
    F = frame(c, 0, heading),
    h = r * 1.38;
  fbox(out, 'plaster', F, -h, h, y + 1.36, CAP, -h, h, CAPITAL, { bottom: true });
  if (L >= 3)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) fbox(out, 'plaster', F, s * h - 0.15, s * h + 0.15, y + 1.02, y + 1.4, t * h - 0.15, t * h + 0.15, CAPITAL, { bottom: true });
}

function column(out, deg, L) {
  const [x, , z] = at(PORTICO, AXIS, deg, 0),
    c = [x, z],
    n = [6, 8, 14, 20][L],
    top = L >= 2 ? CAP - 1.62 : CAP;
  if (L >= 2) {
    fbox(out, 'masonry', frame(c, 0, deg), -1.02, 1.02, FLOOR, FLOOR + 0.3, -1.02, 1.02, PLINTH);
    lathe(out, 'masonry', c, [[FLOOR + 0.3, 0.98, 0.98], [FLOOR + 0.46, 0.98, 0.98], [FLOOR + 0.56, 0.86, 0.86], [FLOOR + 0.8, 0.82, 0.82]], n, PLINTH);
  }
  if (!L) {
    lathe(out, 'plaster', c, [[FLOOR, 0.76, 0.76], [CAP, 0.8, 0.8]], 5, STONE, { capTop: false });
    return;
  }
  lathe(out, 'plaster', c, [[L >= 2 ? FLOOR + 0.78 : FLOOR, 0.76, 0.76], [FLOOR + 4, 0.755, 0.755], [top, 0.65, 0.65]], n, STONE, { capTop: false });
  if (L === 3) lathe(out, 'trim', c, [[FLOOR + 3.9, 0.76, 0.76], [FLOOR + 3.94, 0.84, 0.84], [FLOOR + 4.06, 0.84, 0.84], [FLOOR + 4.1, 0.75, 0.75]], n, FRAME, { capTop: false });
  if (L >= 2) capital(out, c, 0.65, L);
  else lathe(out, 'plaster', c, [[CAP - 1.5, 0.68, 0.68], [CAP, 0.98, 0.98]], n, CAPITAL, { capTop: false });
}

/** Flat pilaster with a leafy capital on an arc wall. */
function pilaster(out, c, r, deg, w, L, { base = FLOOR, depth = 0.24, color = STONE } = {}) {
  const F = frame(c, r, deg);
  if (L < 2) {
    if (L) plate(out, 'plaster', F, -w / 2, w / 2, base, CAP, depth, color);
    return;
  }
  const y = CAP - 1.62;
  fbox(out, 'masonry', F, -w / 2 - 0.14, w / 2 + 0.14, base, base + 0.72, 0, depth + 0.16, PLINTH);
  fbox(out, 'plaster', F, -w / 2, w / 2, base + 0.72, y, 0, depth, color);
  fbox(out, 'plaster', F, -w / 2 - 0.04, w / 2 + 0.04, y, y + 0.14, 0, depth + 0.06, CAPITAL);
  quad4(out, 'plaster', F.P(-w / 2, y + 0.14, depth), F.P(w / 2, y + 0.14, depth), F.P(w / 2 + 0.2, CAP - 0.26, depth + 0.24), F.P(-w / 2 - 0.2, CAP - 0.26, depth + 0.24), CAPITAL_SHADE);
  fbox(out, 'plaster', F, -w / 2 - 0.26, w / 2 + 0.26, CAP - 0.26, CAP, 0, depth + 0.3, CAPITAL, { bottom: true });
  if (L < 3) return;
  const n = Math.max(3, Math.round(w / 0.42));
  for (const [low, high, lift, shift] of [
    [0.16, 0.78, 0.04, 0],
    [0.64, 1.24, 0.12, 0.5],
  ])
    for (let i = 0; i < n - (shift ? 1 : 0); i++) {
      const u = -w / 2 + ((i + 0.5 + shift) * w) / n,
        h = (w / n) * 0.42;
      quad4(out, 'plaster', F.P(u - h, y + low, depth + lift), F.P(u + h, y + low, depth + lift), F.P(u + h * 0.7, y + high, depth + lift + 0.22), F.P(u - h * 0.7, y + high, depth + lift + 0.22), CAPITAL);
      tri(out, 'plaster', F.P(u - h * 0.7, y + high, depth + lift + 0.22), F.P(u + h * 0.7, y + high, depth + lift + 0.22), F.P(u, y + high + 0.12, depth + lift + 0.05), CAPITAL_SHADE);
    }
  for (const s of [-1, 1]) fbox(out, 'plaster', F, s * (w / 2 + 0.1) - 0.13, s * (w / 2 + 0.1) + 0.13, CAP - 0.62, CAP - 0.24, 0.1, depth + 0.34, CAPITAL, { bottom: true });
}

const GLYPHS = {
  Б: [[[1, 1], [0, 1], [0, 0], [0.8, 0], [1, 0.15], [1, 0.4], [0.8, 0.55], [0, 0.55]]],
  Е: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.52], [0.8, 0.52]]],
  Л: [[[0, 0], [0.25, 0.15], [0.38, 1], [1, 1], [1, 0]]],
  А: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.36], [0.8, 0.36]]],
  Р: [[[0, 0], [0, 1], [0.8, 1], [1, 0.85], [1, 0.62], [0.8, 0.46], [0, 0.46]]],
  У: [[[0, 1], [0.55, 0.4]], [[1, 1], [0.4, 0], [0.1, 0]]],
  С: [[[1, 0.82], [0.8, 1], [0.2, 1], [0, 0.8], [0, 0.2], [0.2, 0], [0.8, 0], [1, 0.18]]],
  К: [[[0, 0], [0, 1]], [[1, 1], [0, 0.44]], [[0.3, 0.6], [1, 0]]],
  І: [[[0.5, 0], [0.5, 1]], [[0.3, 0], [0.7, 0]], [[0.3, 1], [0.7, 1]]],
  Д: [[[0, -0.16], [0, 0], [1.1, 0], [1.1, -0.16]], [[0.15, 0], [0.4, 1], [0.95, 1], [0.95, 0]]],
  З: [[[0, 0.86], [0.25, 1], [0.8, 1], [1, 0.8], [0.8, 0.54], [0.4, 0.54]], [[0.8, 0.54], [1, 0.28], [0.8, 0], [0.2, 0], [0, 0.14]]],
  Я: [[[1, 0], [1, 1], [0.2, 1], [0, 0.85], [0, 0.62], [0.2, 0.46], [1, 0.46]], [[0.5, 0.46], [0, 0]]],
  Ж: [[[0.5, 0], [0.5, 1]], [[-0.1, 1], [0.5, 0.5], [1.1, 1]], [[-0.1, 0], [0.5, 0.5], [1.1, 0]]],
  Ў: [[[0, 1], [0.55, 0.4]], [[1, 1], [0.4, 0], [0.1, 0]], [[0.25, 1.24], [0.5, 1.12], [0.75, 1.24]]],
  Н: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
  Ы: [[[0, 1], [0, 0], [0.5, 0], [0.66, 0.15], [0.66, 0.4], [0.5, 0.55], [0, 0.55]], [[1, 0], [1, 1]]],
  Ц: [[[0, 1], [0, 0], [1, 0], [1, 1]], [[1, 0], [1.12, -0.18]]],
};
/** The name of the circus in single letters on the frieze. */
function lettering(out, L) {
  if (L < 2) return;
  const h = 1.15,
    w = 0.86,
    t = 0.09,
    low = CAP + 0.66;
  for (const [word, from, to] of [
    ['БЕЛАРУСКІ', -40.5, -15.5],
    ['ДЗЯРЖАЎНЫ', -11, 20.5],
    ['ЦЫРК', 26, 38.5],
  ])
    for (const [i, letter] of [...word].entries()) {
      const F = frame(PORTICO, FRONT, lerp(from, to, i / (word.length - 1)));
      if (L === 2) {
        plate(out, 'trim', F, -w * 0.36, w * 0.36, low + 0.08, low + h - 0.08, 0.05, LETTER);
        continue;
      }
      for (const line of GLYPHS[letter])
        for (let k = 1; k < line.length; k++) {
          const [a, b] = [line[k - 1], line[k]].map(([u, v]) => [(u - 0.5) * w, low + v * h]),
            len = Math.hypot(b[0] - a[0], b[1] - a[1]),
            du = (b[0] - a[0]) / len,
            dy = (b[1] - a[1]) / len,
            p = [a[0] - du * t * 0.7, a[1] - dy * t * 0.7],
            q = [b[0] + du * t * 0.7, b[1] + dy * t * 0.7],
            d = 0.12 + 0.012 * k;
          quad4(out, 'trim', F.P(p[0] + dy * t, p[1] - du * t, d), F.P(q[0] + dy * t, q[1] - du * t, d), F.P(q[0] - dy * t, q[1] + du * t, d), F.P(p[0] - dy * t, p[1] + du * t, d), LETTER);
        }
    }
}

const COLUMNS = [-36, -28, -20, -12, -4, 4, 12, 20, 28, 36];

function portico(out, L) {
  const n = [5, 8, 20, 32][L],
    m = [2, 3, 5, 7][L];
  // Back wall of the open part with doors and windows in turn, and its two side walls.
  sweep(out, 'plaster', PORTICO, -OPEN, OPEN, n, [[FLOOR, BACK], [CAP, BACK]], WALL_BACK);
  if (L)
    for (let k = -4; k <= 4; k++) {
      const F = frame(PORTICO, BACK, k * 8);
      if (k % 2) window(out, F, 0, 1.5, FLOOR + 0.83, FLOOR + 3.42, L);
      else {
        window(out, F, 0, 1.6, FLOOR + 0.02, FLOOR + 3.45, L, { door: true });
        if (L >= 2) fbox(out, 'plaster', F, -1.15, 1.15, FLOOR + 4.1, FLOOR + 4.34, 0, 0.34, STONE, { bottom: true });
      }
      window(out, F, 0, 1.5, FLOOR + 5.7, FLOOR + 8.35, L);
      if (L >= 2) window(out, F, 0, 1.5, FLOOR + 10.5, FLOOR + 11.65, L);
    }
  if (L >= 2) for (const deg of COLUMNS) pilaster(out, PORTICO, BACK, deg, 1.15, L, { depth: 0.14, color: WALL });
  for (const s of [-1, 1]) {
    const inner = at(PORTICO, BACK, s * OPEN, 0),
      outer = at(PORTICO, FRONT, s * OPEN, 0),
      a = [inner[0], inner[2]],
      b = [outer[0], outer[2]],
      F = s > 0 ? wallFace(a, b) : wallFace(b, a);
    quad4(out, 'plaster', F.P(0, FLOOR, 0), F.P(F.length, FLOOR, 0), F.P(F.length, CAP, 0), F.P(0, CAP, 0), WALL);
    if (L >= 2) {
      const u = F.length * (s > 0 ? 0.44 : 0.56);
      for (const [y0, y1] of [[0.83, 3.42], [5.7, 8.35], [10.5, 11.65]]) window(out, F, u, 1.35, FLOOR + y0, FLOOR + y1, L);
    }
  }
  for (const deg of COLUMNS) column(out, deg, L);
  // Ceiling, and the wings at both ends with pilasters, paired windows and a side door.
  sweep(out, 'plaster', PORTICO, -OPEN, OPEN, n, [[CAP, FRONT + 0.02], [CAP, BACK]].reverse(), WALL);
  for (const [a0, a1, s] of [
    [OPEN, RIGHT, 1],
    [LEFT, -OPEN, -1],
  ]) {
    sweep(out, 'plaster', PORTICO, a0, a1, m, [[GROUND - 0.6, FRONT], [CAP, FRONT]], WALL);
    sweep(out, 'masonry', PORTICO, a0, a1, m, [[FOOT, FRONT], [GROUND - 0.6, FRONT]], PLINTH);
    if (!L) continue;
    pilaster(out, PORTICO, FRONT, s * 44, 1.75, L);
    for (const deg of [50, 58.6]) pilaster(out, PORTICO, FRONT, s * deg, 1.4, L);
    pilaster(out, PORTICO, FRONT, s * 63.2, 0.95, L);
    const F = frame(PORTICO, FRONT, s * 53.9);
    window(out, F, 0, 1.9, FLOOR + 0.02, FLOOR + 3.5, L, { door: true });
    window(out, F, 0, 1.1, FLOOR + 5.85, FLOOR + 8.5, L, { pair: true });
    window(out, F, 0, 1.1, FLOOR + 10, FLOOR + 11.8, L, { pair: true });
    if (L >= 3)
      for (const deg of [46.4, 60.9]) {
        const G = frame(PORTICO, FRONT, s * deg);
        fbox(out, 'trim', G, -0.09, 0.09, FLOOR + 0.1, CAP + 2.1, 0.06, 0.24, PIPE);
      }
  }
  sweep(out, 'plaster', PORTICO, LEFT, RIGHT, [6, 10, 24, 36][L], entablature(FRONT, L), WALL);
  if (L >= 3)
    for (let i = 0; i < 170; i++) {
      const F = frame(PORTICO, FRONT, lerp(LEFT + 0.4, RIGHT - 0.4, i / 169));
      fbox(out, 'plaster', F, -0.1, 0.1, CAP + 2.1, CAP + 2.34, 0, 0.26, STONE, { bottom: true });
    }
  lettering(out, L);
}

/** Direction from the centre of the hall to the end of the portico, where the wall of the hall begins. */
const bearing = (p) => Math.atan2(p[0] - HALL[0], p[2] - HALL[1]) / RAD;
const JOIN_RIGHT = bearing(at(PORTICO, FRONT, RIGHT, 0)),
  JOIN_LEFT = bearing(at(PORTICO, FRONT, LEFT, 0));

function hall(out, L) {
  const from = JOIN_RIGHT - 2.5,
    to = 360 + JOIN_LEFT + 2.5,
    n = [12, 18, 34, 50][L];
  sweep(out, 'masonry', HALL, from, to, n, [[FOOT, HALL_R], [-0.3, HALL_R]], PLINTH);
  sweep(out, 'plaster', HALL, from, to, n, [[-0.3, HALL_R], [CAP, HALL_R]], WALL);
  sweep(out, 'plaster', HALL, from, to, n, entablature(HALL_R, L), WALL);
  if (L)
    for (let k = 0; k < 24; k++) {
      const deg = 66 + k * 10,
        F = frame(HALL, HALL_R, deg);
      if (deg < 154 || deg > 206) {
        window(out, F, 0, 1.15, FLOOR + 5.85, FLOOR + 8.5, L, { pair: L >= 2 });
        if (L >= 2) {
          window(out, F, 0, 1.15, FLOOR + 0.9, FLOOR + 3.5, L, { pair: true });
          window(out, F, 0, 1.15, FLOOR + 10, FLOOR + 11.7, L, { pair: true });
        }
      }
      if (deg + 5 < 155 || (deg + 5 > 205 && k < 23)) pilaster(out, HALL, HALL_R, deg + 5, 1.2, L, { base: -0.3 });
    }
  // Walls that close the ends of the portico towards the hall.
  for (const [deg, join, s] of [
    [RIGHT, JOIN_RIGHT, 1],
    [LEFT, JOIN_LEFT, -1],
  ]) {
    const p = at(PORTICO, FRONT, deg, 0),
      q = at(HALL, HALL_R - 0.2, join - s * 2.2, 0),
      F = s > 0 ? wallFace([p[0], p[2]], [q[0], q[2]]) : wallFace([q[0], q[2]], [p[0], p[2]]),
      lip = L >= 2 ? 0.95 : 0.7;
    plate(out, 'masonry', F, 0, F.length, FOOT, GROUND - 0.6, 0, PLINTH);
    plate(out, 'plaster', F, 0, F.length, GROUND - 0.6, EAVE, 0, WALL);
    fbox(out, 'plaster', F, s > 0 ? -lip : 0, s > 0 ? F.length : F.length + lip, CAP + 2.6, EAVE, 0, lip, WALL, { bottom: true });
  }
  // Flat cone of sheet between the cornice and the foot of the dome.
  const ring = (c, r, list) => list.map((deg) => at(c, r, deg, EAVE)),
    arc = [8, 12, 24, 36][L],
    front = ring(PORTICO, FRONT + 1, Array.from({ length: arc + 1 }, (_, i) => lerp(LEFT, RIGHT, i / arc))),
    rest = ring(HALL, HALL_R + 1, Array.from({ length: n + 1 }, (_, i) => lerp(JOIN_RIGHT, 360 + JOIN_LEFT, i / n)));
  for (const line of [front, rest, [front.at(-1), rest[0]], [rest.at(-1), front[0]]])
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]],
        inner = (p) => at(HALL, DOME_R, bearing(p), SPRING);
      if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.05) continue;
      if (Math.abs(bearing(a) - bearing(b)) < 0.05) tri(out, 'standing', a, b, inner(a), ROOF);
      else quad4(out, 'standing', a, b, inner(b), inner(a), ROOF);
    }
  if (L >= 3)
    for (const [c, r, a0, a1, count] of [
      [PORTICO, FRONT + 0.55, LEFT, RIGHT, 40],
      [HALL, HALL_R + 0.55, JOIN_RIGHT, 360 + JOIN_LEFT, 62],
    ]) {
      sweep(out, 'trim', c, a0, a1, count, [[EAVE + 0.72, r], [EAVE + 0.78, r]], RAIL);
      sweep(out, 'trim', c, a0, a1, count, [[EAVE + 0.4, r], [EAVE + 0.44, r]], RAIL);
      for (let i = 0; i <= count; i++) fbox(out, 'trim', frame(c, r, lerp(a0, a1, i / count)), -0.03, 0.03, EAVE, EAVE + 0.78, -0.03, 0.03, RAIL);
    }
}

/** Half-round roof lights: an arch of glass with a cone behind it that runs into the roof. */
function lunette(out, front, apex, y, r, L) {
  const n = L >= 3 ? 8 : 4,
    dx = front[0] - apex[0],
    dz = front[1] - apex[1],
    s = Math.hypot(dx, dz),
    F = facade(front, [dz / s, -dx / s]),
    rim = Array.from({ length: n + 1 }, (_, i) => [r * Math.cos((i / n) * Math.PI), y + r * Math.sin((i / n) * Math.PI)]),
    tip = [apex[0], y + 0.25, apex[1]];
  fan(out, 'window', rim.map(([u, v]) => F.P(u * 0.86, lerp(y, v, 0.86), 0)), GLASS_DARK);
  for (let i = 0; i < n; i++) {
    const [a, b] = [rim[i], rim[i + 1]];
    tri(out, 'standing', F.P(b[0], b[1], 0.1), F.P(a[0], a[1], 0.1), tip, ROOF);
    quad4(out, 'standing', F.P(a[0], a[1], 0.1), F.P(b[0], b[1], 0.1), F.P(b[0] * 0.86, lerp(y, b[1], 0.86), 0.02), F.P(a[0] * 0.86, lerp(y, a[1], 0.86), 0.02), SEAM);
  }
  if (L >= 3) for (const u of [-0.42, 0, 0.42]) plate(out, 'trim', F, u * r - 0.03, u * r + 0.03, y, y + r * 0.86 * Math.sqrt(1 - (u / 0.86) ** 2), 0.04, SEAM);
}

function dome(out, L) {
  const n = [20, 28, 48, 72][L],
    rows = [3, 4, 9, 16][L],
    R = 23.9,
    f = (r) => Math.sqrt(R * R - r * r),
    level = (r) => SPRING + ((CROWN - SPRING) * (f(r) - f(DOME_R))) / (f(3.4) - f(DOME_R)),
    radii = Array.from({ length: rows + 1 }, (_, j) => R * Math.sin(lerp(Math.asin(DOME_R / R), Math.asin(3.4 / R), j / rows)));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 360,
        b = ((i + 1) / n) * 360,
        [r0, r1] = [radii[j], radii[j + 1]],
        color = L >= 2 ? SCALE[(i + j) % 2 ? 0 : j % 2 ? 1 : 2] : SCALE[0];
      quad4(out, 'standing', at(HALL, r0, a, level(r0)), at(HALL, r0, b, level(r0)), at(HALL, r1, b, level(r1)), at(HALL, r1, a, level(r1)), color);
    }
  if (L >= 2) sweep(out, 'standing', HALL, 0, 360, n, [[SPRING - 0.1, DOME_R + 0.25], [SPRING + 0.3, DOME_R + 0.2], [SPRING + 0.34, DOME_R - 0.3]], SEAM);
  // Crest: a low dark drum with a crown of bent rods.
  if (!L) {
    sweep(out, 'standing', HALL, 0, 360, 10, [[CROWN - 0.1, 3.4], [CROWN + 0.9, 2.3], [CREST, 3.4], [CROWN + 0.95, 0.1]], SEAM);
    return;
  }
  const k = Math.min(n, 24);
  sweep(out, 'standing', HALL, 0, 360, k, [[CROWN - 0.1, 3.5], [CROWN + 0.25, 3.4], [CROWN + 0.27, 2.3]], SEAM);
  sweep(out, 'trim', HALL, 0, 360, k, [[CROWN + 0.27, 2.3], [CROWN + 0.95, 2.1]], FRAME);
  fan(out, 'standing', Array.from({ length: k }, (_, i) => at(HALL, 2.1, (i / k) * 360, CROWN + 0.95)), ROOF);
  const rods = [0, 12, 20, 30][L],
    line = [
      [0.27, 2.5],
      [1.35, 2.75],
      [2, 3.15],
      [CREST - CROWN, 3.6],
      [2.12, 3.95],
    ],
    w = L >= 3 ? 0.07 : 0.11;
  for (let i = 0; i < rods; i++) {
    const F = frame(HALL, 0, (i / rods) * 360);
    for (let j = 1; j < line.length; j++) {
      const [[y0, d0], [y1, d1]] = [line[j - 1], line[j]];
      quad4(out, 'trim', F.P(-w, CROWN + y0, d0), F.P(w, CROWN + y0, d0), F.P(w, CROWN + y1, d1), F.P(-w, CROWN + y1, d1), SEAM);
      if (L >= 3) quad4(out, 'trim', F.P(0, CROWN + y0, d0 - w), F.P(0, CROWN + y0, d0 + w), F.P(0, CROWN + y1, d1 + w), F.P(0, CROWN + y1, d1 - w), SEAM);
    }
  }
  if (L >= 2)
    for (const { rings, height } of site.pilasters) {
      const ring = rings[0][0],
        far = (p) => Math.hypot(p[0] - HALL[0], p[1] - HALL[1]),
        sorted = ring.toSorted((p, q) => far(p) - far(q));
      if (far(sorted[0]) > 27.5 || height < 12) continue;
      const mid = [(sorted[1][0] + sorted[2][0]) / 2, (sorted[1][1] + sorted[2][1]) / 2];
      lunette(out, mid, sorted[0], EAVE + 0.3, 1.2, L);
    }
}

/** Platform, the curved stairs along the whole front and the two blocks that carry the sculptures. */
function platform(out, L) {
  const n = [4, 10, 24, 36][L],
    steps = [1, 3, 9, 9][L];
  sweep(out, 'masonry', PORTICO, -OPEN, OPEN, n, [[FLOOR, FRONT], [FLOOR, BACK]], PAVING);
  for (const [a0, a1, m] of [
    [-46, 46, n],
    [60, RIGHT, 3],
    [LEFT, -60, 3],
  ]) {
    for (let k = 0; k < steps; k++) {
      const y1 = lerp(FLOOR, GROUND, k / steps),
        y0 = lerp(FLOOR, GROUND, (k + 1) / steps),
        r0 = FRONT + (k * 3.24) / steps,
        r1 = FRONT + ((k + 1) * 3.24) / steps;
      sweep(out, 'masonry', PORTICO, a0, a1, m, [[y1, r1], [y1, r0]], STEP);
      sweep(out, 'masonry', PORTICO, a0, a1, m, [[y0, r1], [y1, r1]], RISER);
    }
    sweep(out, 'masonry', PORTICO, a0, a1, m, [[FOOT, FRONT + 3.24], [GROUND, FRONT + 3.24]], PLINTH);
    for (const [deg, s] of [[a0, -1], [a1, 1]]) {
      const p = [];
      for (let k = 0; k < steps; k++) {
        p.push([FRONT + (k * 3.24) / steps, lerp(FLOOR, GROUND, k / steps)]);
        p.push([FRONT + ((k + 1) * 3.24) / steps, lerp(FLOOR, GROUND, k / steps)]);
      }
      for (let k = 0; k < p.length; k += 2) {
        const q = [at(PORTICO, p[k][0], deg, FOOT), at(PORTICO, p[k + 1][0], deg, FOOT), at(PORTICO, p[k + 1][0], deg, p[k][1]), at(PORTICO, p[k][0], deg, p[k][1])];
        quad4(out, 'masonry', ...(s < 0 ? q : q.toReversed()), RISER);
      }
    }
  }
  for (const [a0, a1] of [[46, 60], [-60, -46]]) {
    const r = FRONT + 3.1,
      m = L >= 2 ? 6 : 2;
    sweep(out, 'masonry', PORTICO, a0, a1, m, [[FOOT, r], [FLOOR + 0.05, r], [FLOOR + 0.05, FRONT]], PLINTH);
    for (const [deg, s] of [[a0, -1], [a1, 1]]) {
      const q = [at(PORTICO, FRONT, deg, FOOT), at(PORTICO, r, deg, FOOT), at(PORTICO, r, deg, FLOOR + 0.05), at(PORTICO, FRONT, deg, FLOOR + 0.05)];
      quad4(out, 'masonry', ...(s < 0 ? q : q.toReversed()), PLINTH);
    }
  }
}

function inside([x, , z], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i],
      [bx, bz] = ring[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) hit = !hit;
  }
  return hit;
}
/** Service wings behind the hall, on their mapped outlines. */
function wings(out, L) {
  const solids = site.rear.flatMap(({ height, rings }) => rings.map((r) => ({ ring: r[0], top: height === 14 && r[0].length < 6 ? 10 : height })));
  for (const { height, rings } of site.rear)
    for (const [outline, ...holes] of rings) {
      const ring = outwardRing(outline),
        low = height <= 1,
        gabled = height === 14 && ring.length === 4;
      const eave = height;
      if (gabled || (!L && low)) continue;
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length],
          F = wallFace(a, b);
        if (F.length < 0.05) continue;
        // A wall against a wing of the same height or a higher one is not seen.
        if (Math.max(0, ...solids.filter((s) => s.ring !== outline && inside(F.P(F.length / 2, 0, 0.4), s.ring)).map((s) => s.top)) >= eave) continue;
        if (L || low) plate(out, 'masonry', F, 0, F.length, FOOT, low ? eave : -0.2, 0, PLINTH);
        if (low) continue;
        plate(out, 'plaster', F, 0, F.length, L ? -0.2 : FOOT, eave, 0, WALL);
        storeys(out, F, eave, L);
      }
      const flat = [ring, ...holes].flat(),
        index = earcut(flat.flat(), holes.length ? [ring.length] : [], 2);
      for (let i = 0; i < index.length; i += 3) tri(out, low ? 'masonry' : 'standing', ...index.slice(i, i + 3).map((k) => [flat[k][0], eave, flat[k][1]]), low ? PAVING : ROOF);
    }
  serviceBlock(out, L);
}
function storeys(out, F, eave, L) {
  if (L >= 2) fbox(out, 'plaster', F, 0, F.length, eave - 0.4, eave, 0, 0.22, STONE, { bottom: true });
  if (!L || F.length < 3) return;
  const n = Math.max(1, Math.round(F.length / (L >= 2 ? 3.4 : 6.8))),
    levels = eave > 12 ? [1.1, 4.6, 8.1, 11] : eave > 9 ? [1.1, 4.4, 7.4] : eave > 7 ? [1.1, 4.8] : [1.4];
  for (let i = 0; i < n; i++) for (const y of levels) window(out, F, ((i + 0.5) * F.length) / n, 1.4, y, y + Math.min(1.9, eave - 1 - y), L);
}
/** The three-storey block behind the hall under one gabled roof with round-headed roof lights. */
function serviceBlock(out, L) {
  const x0 = -12.6,
    x1 = 11.7,
    z0 = -77.4,
    z1 = -56,
    mid = (x0 + x1) / 2,
    eave = 10,
    ridge = 14;
  for (const [a, b] of [
    [[x1, z1], [x1, z0]],
    [[x1, z0], [x0, z0]],
    [[x0, z0], [x0, z1]],
  ]) {
    const F = wallFace(a, b);
    plate(out, 'masonry', F, 0, F.length, FOOT, -0.2, 0, PLINTH);
    plate(out, 'plaster', F, 0, F.length, -0.2, eave, 0, WALL);
    storeys(out, F, eave, L);
  }
  tri(out, 'plaster', [x1, eave, z0], [x0, eave, z0], [mid, ridge, z0], WALL);
  const o = 0.35;
  quad4(out, 'standing', [x1 + o, eave - 0.12, z1], [x1 + o, eave - 0.12, z0 - o], [mid, ridge, z0 - o], [mid, ridge, z1], ROOF);
  quad4(out, 'standing', [x0 - o, eave - 0.12, z0 - o], [x0 - o, eave - 0.12, z1], [mid, ridge, z1], [mid, ridge, z0 - o], ROOF);
  if (L >= 2) for (const s of [-1, 1]) for (const z of [-61, -68.2, -76]) lunette(out, [mid + s * 9.3, z], [mid + s * 4.6, z], 11, 1.15, L);
}

function build(out, L) {
  platform(out, L);
  portico(out, L);
  hall(out, L);
  dome(out, L);
  wings(out, L);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -0.4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -0.4, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -0.4, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -0.4 });
