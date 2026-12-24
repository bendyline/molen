/**
 * The Golden Temple (Sri Harmandir Sahib), Amritsar: the gilded sanctum on its island in the Amrit
 * Sarovar, the covered causeway from the Darshani Deori, the marble walk round the pool, and the white
 * arcaded ranges that enclose it with the clock tower gate, the south and east gates, the Akal Takht in
 * its court behind the Nishan Sahib flags and the two brick towers of the Ramgarhia Bunga.
 *
 * Frame (footprint.json): the sanctum's centre is the origin, +X runs away from the causeway (about
 * south-east), -Z to the clock tower. Y = 0 is the levelled city ground; the walk round the pool stands at
 * 0.8 m and the water at 0.25 m, so the pool needs no opening in the ground. One recipe draws four
 * levels: 0 skyline (its own short function), 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.7 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.46 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.12 },
  leaf: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const WHITE = rgb('f4f0e8'),
  CREAM = rgb('e6e0d4'),
  SHADE = rgb('8e8a84'),
  PAVE = rgb('ebe7df'),
  GREY = rgb('b9b4ab');
const GOLD = rgb('ecb238'),
  PALE_GOLD = rgb('f7cd60'),
  DEEP_GOLD = rgb('c48b24'),
  BRONZE = rgb('7d5414');
const WINDOW = rgb('3a3b3e'),
  LOUVRE = rgb('a9a59c'),
  WATER = rgb('24564e'),
  BLACK = rgb('3a3936'),
  MAT = rgb('9b6b3c'),
  CARPET = rgb('8e2b2d'),
  BRICK = rgb('a65a48'),
  SAFFRON = rgb('f08a1c'),
  LEAF = rgb('4f6b2c'),
  BLUE = rgb('4b8fae'),
  CANVAS = rgb('ddd8cc');

const P = 0.8; // the walk round the pool
const D = 0.95; // the island and causeway deck
const WET = 0.25;

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
const sides = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};
/** A convex ring moved out by d. */
function grown(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = wallFace(r[(i + r.length - 1) % r.length], p).normal,
      b = wallFace(p, r[(i + 1) % r.length]).normal;
    const k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}
/** A sloping eave round a convex ring: from the wall at y down to y - drop, d out. */
function eave(out, slot, ring, y, d, drop, color, under = color, thick = 0.14) {
  const a = outwardRing(ring),
    b = grown(ring, d);
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const at = (p, h) => [p[0], h, p[1]];
    quad4(out, slot, at(b[i], y - drop), at(b[j], y - drop), at(a[j], y), at(a[i], y), color);
    quad4(out, slot, at(b[i], y - drop - thick), at(b[j], y - drop - thick), at(b[j], y - drop), at(b[i], y - drop), color);
    quad4(out, slot, at(a[i], y - thick), at(a[j], y - thick), at(b[j], y - drop - thick), at(b[i], y - drop - thick), under);
  }
}

function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.15, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
function reveal(out, slot, F, a, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...a[i], dB), F.P(...a[i + 1], dB), F.P(...a[i + 1], dA), color);
}
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A niche with an arched head in a panel of wall: the hole, its sides and what stands behind. */
function niche(out, F, [u0, u1], [y0, y1], o, depth, steps, color, { slot = 'plaster', back = SHADE, backSlot = 'plaster', d = 0, side = CREAM } = {}) {
  const hole = arch(o, steps);
  pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color);
  reveal(out, slot, F, hole, d, d - depth, side);
  pane(out, backSlot, F, hole, d - depth, back);
}

// ---------------------------------------------------------------------------------- domes and kiosks

const PROFILES = [
  [[0, 0.95], [0.45, 0.93], [1, 0.05]],
  [[0, 0.9], [0.3, 1], [0.62, 0.78], [1, 0.06]],
  [[0, 0.88], [0.14, 0.98], [0.32, 1], [0.52, 0.89], [0.7, 0.67], [0.85, 0.38], [0.95, 0.16], [1, 0.07]],
];
/** A fluted onion dome of n gores standing on y. */
function dome(out, slot, [x, z], y, r, h, n, rows, color, flute = 0.055) {
  const L = PROFILES[rows].map(([t, k]) => [y + h * t, r * k]);
  const at = (j, i) => {
    const a = (i / n) * Math.PI * 2,
      k = L[j][1] * (i % 2 && n >= 12 ? 1 - flute : 1);
    return [x + k * Math.cos(a), L[j][0], z + k * Math.sin(a)];
  };
  for (let j = 0; j + 1 < L.length; j++)
    for (let i = 0; i < n; i++) quad4(out, slot, at(j, i), at(j + 1, i), at(j + 1, i + 1), at(j, i + 1), color);
}
/** The kalash on top of a dome. */
function finial(out, slot, at, y, h, r, detail, color = GOLD) {
  if (detail === 1) return lathe(out, slot, at, [[y - 0.1, r, r], [y + h, 0, 0]], 3, color);
  const L =
    detail === 3
      ? [[-0.05, 0.45], [0.13, 1], [0.28, 0.28], [0.4, 0.72], [0.54, 0.2], [1, 0]]
      : [[-0.05, 0.5], [0.18, 0.95], [1, 0]];
  lathe(out, slot, at, L.map(([t, k]) => [y + h * t, r * k, r * k]), detail === 3 ? 5 : 3, color);
}
/** An open domed kiosk (chhatri): r is the radius of its ring of columns. */
function chhatri(out, at, y, r, detail, { slot = 'plaster', color = WHITE, top = slot, topColor = color, n = 6, body = 1.9, lift = 0.25, tip = GOLD, gores = 12, squat = 1.35 } = {}) {
  const [x, z] = at,
    H = r * body,
    y1 = y + lift + H;
  const turn = { rotation: Math.PI / n };
  if (detail < 2) return lathe(out, top, at, [[y, r, r], [y1, r * 1.12, r * 1.12], [y1 + r * squat * 0.6, r * 0.85, r * 0.85], [y1 + r * squat * 1.5, 0, 0]], 4, topColor);
  if (detail < 3) {
    const m = detail === 2 ? Math.min(n, 6) : 4,
      R = { rotation: Math.PI / m };
    tower(out, slot, at, r * 0.98, m, y, y1, slot === 'gold' ? DEEP_GOLD : GREY, { ...R, top: false });
    if (detail === 2) {
      lathe(out, slot, at, [[y1 - 0.12, r * 0.95, r * 0.95], [y1, r * 1.4, r * 1.4], [y1 + 0.18, r * 0.95, r * 0.95]], m, color, { ...R, capTop: false });
      dome(out, top, at, y1 + 0.1, r * 1.05, r * squat, r > 1.4 ? 8 : 6, r > 1.4 ? 1 : 0, topColor);
    } else dome(out, top, at, y1, r * 1.12, r * squat, 5, 0, topColor);
    return finial(out, 'gold', at, y1 + r * squat, r * 1.05, r * 0.26, detail, tip);
  }
  tower(out, slot, at, r * 1.18, n, y, y + lift, color, turn);
  for (let i = 0; i < n; i++) {
    const a = turn.rotation + (i / n) * Math.PI * 2;
    lathe(out, slot, [x + r * Math.cos(a), z + r * Math.sin(a)], [[y + lift, r * 0.13, r * 0.13], [y1, r * 0.13, r * 0.13]], 4, color, { capTop: false });
  }
  // The scalloped heads between the columns, as one shallow band.
  const ring = Array.from({ length: n }, (_, i) => {
    const a = turn.rotation + (i / n) * Math.PI * 2;
    return [x + r * 1.06 * Math.cos(a), z + r * 1.06 * Math.sin(a)];
  });
  for (const F of sides(ring)) {
    const L = F.length,
      o = arch({ u: L / 2, half: L * 0.4, low: y1 - H * 0.42, spring: y1 - H * 0.36, rise: H * 0.26 }, 2);
    pierced(out, slot, F, [0, L], [y1 - H * 0.42, y1], o, 0, color);
  }
  lathe(out, slot, at, [[y1, r * 0.4, r * 0.4], [y1 - 0.06, r * 1.45, r * 1.45], [y1 + 0.05, r * 1.45, r * 1.45], [y1 + r * 0.22, r * 1.02, r * 1.02]], n, color, { ...turn, capBottom: true });
  dome(out, top, at, y1 + r * 0.2, r * 1.02, r * squat, gores, r > 1.45 ? 2 : 1, topColor);
  finial(out, 'gold', at, y1 + r * (0.2 + squat), r * 1.05, r * 0.24, 3, tip);
}

/** A row of little domed finials along a line. */
function guldastas(out, slot, a, b, y, step, r, detail, color) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.max(1, Math.round(L / step));
  for (let i = 0; i <= n; i++) {
    const at = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    if (detail === 3) lathe(out, slot, at, [[y, r * 0.6, r * 0.6], [y + r * 0.6, r, r], [y + r * 1.75, r * 0.3, r * 0.3], [y + r * 2.9, 0, 0]], 5, color, { capTop: false });
    else lathe(out, slot, at, [[y, r, r], [y + r * 2.7, 0, 0]], 3, color);
  }
}

// ---------------------------------------------------------------------------------- the sanctum

const HALL = [[-7.1, -6.1], [7.7, -6.1], [11.7, -3.2], [11.7, 3.2], [7.7, 6.1], [-7.1, 6.1]];
const Y1 = D + 3.1, // marble below, gilded copper above
  Y2 = D + 7.3, // the eave
  Y3 = D + 8.7, // the parapet
  Y4 = D + 9.9; // its raised corners

/** A gilded window: opening, frame, and the little hood over it. */
function goldWindow(out, F, u, w, y, Y, detail, hood) {
  if (detail === 1) return flat(out, 'dark', F, u - w / 2, u + w / 2, y, Y, 0.13, WINDOW);
  const o = arch({ u, half: w / 2, low: y, spring: Y - w * 0.3, rise: w * 0.42 }, detail === 3 ? 3 : 1);
  pane(out, 'dark', F, o, 0.06, WINDOW);
  for (const s of [-1, 1]) flatOrBox(out, F, u + s * (w / 2 + 0.09) - 0.08, u + s * (w / 2 + 0.09) + 0.08, y - 0.1, Y + 0.25, 0.14, detail, PALE_GOLD);
  flatOrBox(out, F, u - w / 2 - 0.2, u + w / 2 + 0.2, Y + 0.22, Y + 0.4, 0.16, detail, PALE_GOLD);
  flatOrBox(out, F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.24, y - 0.06, 0.18, detail, PALE_GOLD);
  if (detail === 3) for (let i = 1; i < 4; i++) fbox(out, 'gold', F, u - w / 2 + (w * i) / 4 - 0.02, u - w / 2 + (w * i) / 4 + 0.02, y, y + 0.5, 0.05, 0.1, PALE_GOLD);
  if (!hood) return;
  const a = u - hood / 2,
    b = u + hood / 2,
    h = Y + 0.95;
  quad4(out, 'gold', F.P(a, h - 0.16, 0.6), F.P(b, h - 0.16, 0.6), F.P(b, h + 0.12, 0.02), F.P(a, h + 0.12, 0.02), PALE_GOLD);
  quad4(out, 'gold', F.P(b, h - 0.2, 0.6), F.P(a, h - 0.2, 0.6), F.P(a, h - 0.12, 0.02), F.P(b, h - 0.12, 0.02), BRONZE);
  if (detail === 3) {
    fbox(out, 'gold', F, a + 0.15, b - 0.15, h + 0.1, h + 0.5, 0, 0.24, GOLD);
    fbox(out, 'gold', F, a, b, h + 0.5, h + 0.6, 0, 0.34, PALE_GOLD);
    lathe(out, 'gold', [F.P(u, 0, 0.12)[0], F.P(u, 0, 0.12)[2]], [[y - 0.95, 0.08, 0.08], [y - 0.45, w * 0.7, w * 0.7], [y - 0.24, w * 0.75, w * 0.75]], 8, GOLD);
  }
}
function flatOrBox(out, F, a, b, y, Y, d, detail, color, slot = 'gold') {
  if (detail === 3) fbox(out, slot, F, a, b, y, Y, 0, d, color);
  else flat(out, slot, F, a, b, y, Y, d, color);
}

/** Embossed copper: shallow panels over a stretch of wall. */
function panels(out, F, a, b, y, Y, n, rows, color = PALE_GOLD) {
  const w = (b - a) / n,
    h = (Y - y) / rows;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const m = Math.min(w, h) * 0.14;
      const q = [a + w * i + m, a + w * (i + 1) - m, y + h * j + m, y + h * (j + 1) - m];
      flat(out, 'gold', F, q[0], q[1], q[2], q[3], 0.05, (i + j) % 2 ? color : DEEP_GOLD);
    }
}

/** The three-bay storey over a door that the west, north and south fronts share. `c` is its middle. */
function mainFront(out, F, c, half, detail) {
  for (const s of [-1, 1]) {
    if (detail > 1) flatOrBox(out, F, c + s * (half - 0.2) - 0.2, c + s * (half - 0.2) + 0.2, D, Y2 - 0.3, 0.16, detail, GOLD);
    goldWindow(out, F, c + s * 4, 0.66, Y1 + 1.05, Y1 + 2.15, detail, 2.3);
  }
  for (const k of [-1, 0, 1]) goldWindow(out, F, c + k * 1.5, 0.86, Y1 + 1.05, Y1 + 2.35, detail);
  flat(out, 'dark', F, c - 0.75, c + 0.75, D, D + 2.15, 0.12, WINDOW);
  if (detail < 2) return;
  flatOrBox(out, F, c - 1.1, c + 1.1, D + 2.2, Y1 + 0.35, 0.14, detail, PALE_GOLD);
  flatOrBox(out, F, c - half, c + half, Y1 - 0.06, Y1 + 0.16, 0.2, detail, PALE_GOLD);
  if (detail < 3) return;
  fbox(out, 'gold', F, c - 2.6, c + 2.6, Y1 + 0.5, Y1 + 0.66, 0, 0.14, PALE_GOLD);
  for (const s of [-1, 1]) {
    panels(out, F, c + s * 2.95 - 0.35, c + s * 2.95 + 0.35, Y1 + 0.7, Y1 + 3.6, 1, 4);
    panels(out, F, c + s * 5 - 0.35, c + s * 5 + 0.35, Y1 + 0.7, Y1 + 3.6, 1, 4);
    for (const [a, b] of [[1.3, 2.6], [2.8, 4.1], [4.2, 5.2]])
      for (const [y, Y] of [[0.25, 1.55], [1.7, 2.5]]) {
        const p = c + s * a,
          q = c + s * b;
        flat(out, 'marble', F, Math.min(p, q), Math.max(p, q), D + y, D + Y, 0.05, CREAM);
      }
  }
  panels(out, F, c - 2.4, c + 2.4, Y1 + 2.95, Y1 + 3.85, 5, 1);
}

function sanctum(out, detail) {
  extrude(out, 'marble', HALL, D - 0.4, Y1, WHITE, { top: false });
  extrude(out, 'gold', HALL, Y1, Y3, GOLD);
  if (detail > 1) eave(out, 'gold', HALL, Y2 + 0.18, 0.95, 0.4, PALE_GOLD, BRONZE);
  else extrude(out, 'gold', grown(HALL, 0.8), Y2 - 0.25, Y2, PALE_GOLD, { bottom: true });
  const south = facade([-7.1, 6.1], [1, 0]),
    north = facade([7.7, -6.1], [-1, 0]),
    west = facade([-7.1, -6.1], [0, 1]);
  mainFront(out, south, 5.55, 5.55, detail);
  mainFront(out, north, 14.8 - 5.55, 5.55, detail);
  mainFront(out, west, 6.1, 5.9, detail);
  // The open bay toward the back, with its great arch.
  for (const F of [south, north]) {
    const c = F === south ? 12.95 : 1.85;
    for (const k of [-1, 0, 1]) goldWindow(out, F, c + k * 1.12, 0.56, Y1 + 1.05, Y1 + 2.15, detail);
    const o = arch({ u: c, half: 1.35, low: D, spring: D + 1.7, rise: 1.4 }, pick(detail, 1, 1, 3, 6));
    pane(out, 'dark', F, o, 0.1, WINDOW);
    if (detail > 1) {
      flatOrBox(out, F, c - 1.75, c - 1.4, D, Y2 - 0.3, 0.18, detail, GOLD);
      flatOrBox(out, F, c + 1.4, c + 1.75, D, Y2 - 0.3, 0.18, detail, GOLD);
      for (let i = 1; i + 2 < o.length; i++) {
        const w = (p) => [c + (p[0] - c) * 1.16, D + 1.7 + (p[1] - D - 1.7) * 1.18];
        quad4(out, 'gold', F.P(...o[i], 0.18), F.P(...o[i + 1], 0.18), F.P(...w(o[i + 1]), 0.18), F.P(...w(o[i]), 0.18), PALE_GOLD);
      }
      if (detail === 3) panels(out, F, c - 1.35, c + 1.35, Y1 + 2.6, Y1 + 3.8, 3, 1);
    }
  }
  // The slanting faces and the back toward the Har ki Pauri steps, with its oriel.
  const all = sides(HALL);
  for (const F of all) {
    const slant = Math.abs(F.normal[0]) > 0.2 && Math.abs(F.normal[1]) > 0.2;
    if (slant) {
      goldWindow(out, F, F.length / 2, 0.52, Y1 + 1.05, Y1 + 2, detail, 1.6);
      if (detail === 3) {
        panels(out, F, 0.35, 1.55, Y1 + 0.8, Y1 + 3.6, 1, 3);
        panels(out, F, F.length - 1.55, F.length - 0.35, Y1 + 0.8, Y1 + 3.6, 1, 3);
        for (let i = 0; i < 3; i++) for (const [y, Y] of [[0.2, 1.5], [1.65, 2.9]]) flat(out, 'marble', F, 0.3 + i * 1.48, 1.62 + i * 1.48, D + y, D + Y, 0.05, CREAM);
      }
    } else if (F.normal[0] > 0.9) {
      const c = F.length / 2;
      const o = arch({ u: c, half: 1.95, low: D, spring: D + 1.5, rise: 1.25 }, pick(detail, 1, 1, 3, 6));
      pane(out, 'dark', F, o, 0.1, WINDOW);
      const half = [[-1.45, 0], [-0.85, 1.05], [0.85, 1.05], [1.45, 0]].map(([u, d]) => { const q = F.P(c + u, 0, d); return [q[0], q[2]]; });
      if (detail < 2) extrude(out, 'gold', half, Y1 + 0.3, Y1 + 3.3, PALE_GOLD, { bottom: true });
      else {
        const c0 = F.P(c, 0, 0);
        const boss = (k, y) => half.map(([x, z]) => [c0[0] + (x - c0[0]) * k, y, c0[2] + (z - c0[2]) * k]);
        const rows = [boss(0.25, Y1 - 0.35), boss(0.75, Y1 + 0.15), boss(1.08, Y1 + 0.6), boss(1, Y1 + 0.75), boss(1, Y1 + 2.6), boss(1.3, Y1 + 2.5), boss(1.05, Y1 + 2.85), boss(0.9, Y1 + 3.3), boss(0.45, Y1 + 3.65)];
        for (let j = 0; j + 1 < rows.length; j++)
          for (let i = 0; i < 3; i++) quad4(out, 'gold', rows[j][i + 1], rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], j === 3 ? GOLD : PALE_GOLD);
        fan(out, 'gold', rows.at(-1), PALE_GOLD);
        for (const G of sides(half)) if (G.normal[0] > 0.3) goldWindow(out, G, G.length / 2, Math.min(0.75, G.length * 0.45), Y1 + 1.15, Y1 + 2.1, 2);
      }
      if (detail === 3) {
        panels(out, F, 0.25, 1.7, Y1 + 0.8, Y1 + 3.6, 1, 3);
        panels(out, F, F.length - 1.7, F.length - 0.25, Y1 + 0.8, Y1 + 3.6, 1, 3);
      }
      if (detail > 1) flatOrBox(out, F, 0, F.length, Y1 + 0.05, Y1 + 0.25, 0.18, detail, PALE_GOLD);
    }
    // The parapet's row of small arched panels.
    if (detail > 1) {
      const n = Math.round(F.length / 0.68);
      flatOrBox(out, F, 0, F.length, Y3 - 0.22, Y3 - 0.06, 0.1, detail, PALE_GOLD);
      if (detail === 3)
        for (let i = 0; i < n; i++) {
          const w = F.length / n;
          pane(out, 'gold', F, arch({ u: w * (i + 0.5), half: w * 0.36, low: Y2 + 0.35, spring: Y3 - 0.62, rise: 0.26 }, 1), 0.06, DEEP_GOLD);
        }
    }
  }
  // Raised corners with their kiosks, and the little domes between them.
  const corner = [];
  for (const s of [-1, 1]) {
    corner.push([[-7.1, 6.1 * s], [-5.1, 6.1 * s], [-5.1, 4.1 * s], [-7.1, 4.1 * s]]);
    corner.push([[6.5, 6.1 * s], [7.7, 6.1 * s], [10.2, 4.29 * s], [8.9, 2.5 * s], [6.5, 4.2 * s]]);
  }
  corner.forEach((ring, i) => {
    extrude(out, 'gold', ring, Y3 - 0.1, Y4, GOLD);
    if (detail > 1) for (const F of sides(ring)) flatOrBox(out, F, 0, F.length, Y4 - 0.18, Y4 - 0.02, 0.09, detail, PALE_GOLD);
    if (detail === 3) for (const F of sides(ring)) panels(out, F, 0.05, F.length - 0.05, Y3 + 0.12, Y4 - 0.25, Math.max(2, Math.round(F.length / 0.5)), 2);
    const s = ring[0][1] > 0 ? 1 : -1;
    if (i % 2) chhatri(out, [7.85, 4.35 * s], Y4, 0.82, detail, { slot: 'gold', color: GOLD, topColor: PALE_GOLD, n: 8, gores: 16, body: 1.5, squat: 1.45 });
    else {
      // The two over the causeway are square, flat-topped and carry five small domes.
      const c = [-6.1, 5.1 * s];
      if (detail < 3) {
        box(out, 'gold', [c[0] - 0.85, Y4, c[1] - 0.85], [c[0] + 0.85, Y4 + 1.35, c[1] + 0.85], DEEP_GOLD);
        box(out, 'gold', [c[0] - 1.15, Y4 + 1.3, c[1] - 1.15], [c[0] + 1.15, Y4 + 1.5, c[1] + 1.15], PALE_GOLD, true);
      } else {
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(out, 'gold', [c[0] + a * 0.78 - 0.1, Y4, c[1] + b * 0.78 - 0.1], [c[0] + a * 0.78 + 0.1, Y4 + 1.3, c[1] + b * 0.78 + 0.1], GOLD);
        for (const F of sides([[c[0] - 0.88, c[1] - 0.88], [c[0] + 0.88, c[1] - 0.88], [c[0] + 0.88, c[1] + 0.88], [c[0] - 0.88, c[1] + 0.88]])) {
          for (const k of [-1, 0, 1]) pierced(out, 'gold', F, [0.88 + k * 0.52 - 0.26, 0.88 + k * 0.52 + 0.26], [Y4 + 0.75, Y4 + 1.3], arch({ u: 0.88 + k * 0.52, half: 0.2, low: Y4 + 0.75, spring: Y4 + 0.85, rise: 0.28 }, 2), 0, GOLD);
          for (const k of [-1, 1]) fbox(out, 'gold', F, 0.88 + k * 0.26 - 0.05, 0.88 + k * 0.26 + 0.05, Y4, Y4 + 0.8, -0.12, -0.02, GOLD);
        }
        box(out, 'gold', [c[0] - 1.2, Y4 + 1.28, c[1] - 1.2], [c[0] + 1.2, Y4 + 1.45, c[1] + 1.2], PALE_GOLD, true);
        box(out, 'gold', [c[0] - 0.85, Y4 + 1.44, c[1] - 0.85], [c[0] + 0.85, Y4 + 1.62, c[1] + 0.85], GOLD);
      }
      dome(out, 'gold', c, Y4 + 1.5, 0.7, 1.05, pick(detail, 5, 5, 8, 16), pick(detail, 0, 0, 1, 1), PALE_GOLD);
      finial(out, 'gold', c, Y4 + 2.5, 1.15, 0.2, detail);
      if (detail > 1) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) guldastas(out, 'gold', [c[0] + a * 0.85, c[1] + b * 0.85], [c[0] + a * 0.85, c[1] + b * 0.85 + 0.01], Y4 + 1.5, 9, 0.2, detail, PALE_GOLD);
    }
  });
  if (detail > 0) {
    const step = pick(detail, 2, 1.7, 0.9, 0.66),
      r = pick(detail, 0.4, 0.4, 0.3, 0.27);
    for (const s of [-1, 1]) {
      guldastas(out, 'gold', [-4.7, 5.85 * s], [6.1, 5.85 * s], Y3, step, r, detail, PALE_GOLD);
      if (detail > 1) guldastas(out, 'gold', [10.55, 3.75 * s], [11.4, 3.15 * s], Y3, step, r, detail, PALE_GOLD);
    }
    guldastas(out, 'gold', [11.45, -2.5], [11.45, 2.5], Y3, step, r, detail, PALE_GOLD);
    guldastas(out, 'gold', [-6.85, -3.7], [-6.85, 3.7], Y3, step, r, detail, PALE_GOLD);
  }
  // The upper room, its curved gold eaves and the fluted dome.
  const c = [-1.6, 0],
    w = 2.85;
  box(out, 'marble', [c[0] - w, Y3 - 0.2, c[1] - w], [c[0] + w, D + 9.9, c[1] + w], WHITE);
  const room = [[c[0] - w, c[1] - w], [c[0] + w, c[1] - w], [c[0] + w, c[1] + w], [c[0] - w, c[1] + w]];
  const bow = pick(detail, 2, 2, 4, 8);
  for (const F of sides(room)) {
    const L = F.length,
      line = (t) => [L * t, D + 9.75 + 1.05 * Math.sin(Math.PI * t)];
    for (let i = 0; i < bow; i++) {
      const a = line(i / bow),
        b = line((i + 1) / bow);
      quad4(out, 'gold', F.P(a[0], D + 9.6, 0.12), F.P(b[0], D + 9.6, 0.12), F.P(b[0], b[1], 0.12), F.P(a[0], a[1], 0.12), GOLD);
      quad4(out, 'gold', F.P(a[0], a[1], 0.4), F.P(b[0], b[1], 0.4), F.P(b[0], b[1] + 0.45, -1.5), F.P(a[0], a[1] + 0.45, -1.5), PALE_GOLD);
      quad4(out, 'gold', F.P(a[0], a[1] - 0.12, 0.4), F.P(b[0], b[1] - 0.12, 0.4), F.P(b[0], b[1], 0.4), F.P(a[0], a[1], 0.4), PALE_GOLD);
    }
    if (detail > 1) for (const k of [-1, 0, 1]) pane(out, 'dark', F, arch({ u: L / 2 + k * 1.5, half: 0.4, low: Y3 + 0.05, spring: Y3 + 0.65, rise: 0.4 }, 1), 0.06, WINDOW);
  }
  const base = D + 10.75;
  lathe(out, 'gold', c, [[D + 9.6, 2.5, 2.5], [base, 2.45, 2.45], [base + 0.25, 2.3, 2.3]], pick(detail, 6, 8, 12, 24), GOLD);
  dome(out, 'gold', c, base + 0.1, 2.3, 2.2, pick(detail, 8, 8, 16, 40), pick(detail, 0, 1, 1, 2), PALE_GOLD, 0.045);
  if (detail === 3) guldastas(out, 'gold', [c[0] - 2.2, c[1] - 2.62], [c[0] + 2.2, c[1] - 2.62], D + 10.55, 0.55, 0.17, 2, PALE_GOLD), guldastas(out, 'gold', [c[0] - 2.2, c[1] + 2.62], [c[0] + 2.2, c[1] + 2.62], D + 10.55, 0.55, 0.17, 2, PALE_GOLD);
  if (detail > 1) lathe(out, 'gold', c, [[base + 1.95, 0.9, 0.9], [base + 2.1, 1.05, 1.05], [base + 2.65, 0.3, 0.3]], detail === 3 ? 16 : 8, PALE_GOLD);
  finial(out, 'gold', c, base + 2.35, 2.5, 0.42, detail, PALE_GOLD);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const at = [c[0] + a * 2.75, c[1] + b * 2.75];
    if (detail > 1) {
      lathe(out, 'gold', at, [[D + 9.7, 0.36, 0.36], [D + 10.6, 0.26, 0.26], [D + 10.75, 0.52, 0.52], [D + 11.1, 0.5, 0.5]], detail === 3 ? 8 : 5, GOLD);
      dome(out, 'gold', at, D + 11.05, 0.52, 0.7, detail === 3 ? 12 : 6, 1, PALE_GOLD);
      finial(out, 'gold', at, D + 11.7, 0.95, 0.17, detail);
    } else if (detail === 1) lathe(out, 'gold', at, [[D + 9.7, 0.45, 0.45], [D + 11.4, 0.5, 0.5], [D + 12.7, 0, 0]], 4, PALE_GOLD);
  }
  // Saffron pennants over the back corners.
  if (detail > 1) for (const [x, z] of [[8.9, -3.4], [-4.9, 3.9]]) {
    box(out, 'gold', [x - 0.05, Y3, z - 0.05], [x + 0.05, D + 12.4, z + 0.05], SAFFRON);
    tri(out, 'leaf', [x, D + 12.3, z + 0.06], [x, D + 10.9, z + 0.06], [x + 0.75, D + 11.2, z + 0.06], SAFFRON);
    tri(out, 'leaf', [x, D + 12.3, z - 0.06], [x + 0.75, D + 11.2, z - 0.06], [x, D + 10.9, z - 0.06], SAFFRON);
  }
}

// ---------------------------------------------------------------------------------- island and causeway

const ISLAND = [[-11.6, -9.9], [9.6, -9.9], [16.3, -3.6], [16.3, 3.6], [9.6, 9.9], [-11.6, 9.9]];
const WAY = 3.4,
  SHORE = -69.4;

/** A gilded lantern on a white baluster. */
function lantern(out, [x, z], y, k, detail) {
  if (detail === 1) {
    lathe(out, 'marble', [x, z], [[y, 0.5 * k, 0.5 * k], [y + 1.9 * k, 0.5 * k, 0.5 * k]], 3, WHITE, { capTop: false });
    return lathe(out, 'gold', [x, z], [[y + 1.85 * k, 0.65 * k, 0.65 * k], [y + 3.3 * k, 0.65 * k, 0.65 * k], [y + 4.7 * k, 0, 0]], 4, PALE_GOLD);
  }
  const n = detail === 3 ? 8 : 5;
  const foot = [[y - 0.3, 0.55, 0.55], [y + 0.25, 0.55, 0.55], [y + 0.45, 0.36, 0.36], [y + 1, 0.6, 0.6], [y + 1.5, 0.42, 0.42], [y + 1.7, 0.72, 0.72], [y + 1.9, 0.72, 0.72]];
  lathe(out, 'marble', [x, z], (detail === 3 ? foot : [foot[0], foot[2], foot[3], foot[6]]).map(([h, a, b]) => [y + (h - y) * k, a * k, b * k]), n, WHITE);
  const y0 = y + 1.9 * k,
    r = 0.52 * k;
  box(out, 'gold', [x - r, y0, z - r], [x + r, y0 + 1.35 * k, z + r], GOLD);
  if (detail === 3)
    for (const F of [facade([x - r, z + r], [1, 0]), facade([x + r, z - r], [-1, 0]), facade([x + r, z + r], [0, -1]), facade([x - r, z - r], [0, 1])])
      pane(out, 'dark', F, arch({ u: r, half: r * 0.6, low: y0 + 0.15 * k, spring: y0 + 0.8 * k, rise: r * 0.7 }, 2), 0.05, CREAM);
  box(out, 'gold', [x - r * 1.35, y0 + 1.35 * k, z - r * 1.35], [x + r * 1.35, y0 + 1.5 * k, z + r * 1.35], PALE_GOLD, true);
  dome(out, 'gold', [x, z], y0 + 1.5 * k, r * 0.95, 0.75 * k, detail === 3 ? 12 : 6, detail === 3 ? 1 : 0, PALE_GOLD);
  finial(out, 'gold', [x, z], y0 + 2.2 * k, 0.85 * k, 0.15 * k, detail);
}

/** The low pierced marble wall with a gilded rail over it, along the water. */
function waterRail(out, a, b, detail) {
  const F = wallFace(a, b),
    L = F.length;
  fbox(out, 'marble', F, 0, L, D - 0.05, D + 0.62, -0.32, -0.08, WHITE);
  if (detail < 2) return;
  const rail = (y) => (detail === 3 ? beam(out, 'gold', F.P(0, y, -0.2), F.P(L, y, -0.2), 0.08, 0.08, PALE_GOLD) : flat(out, 'gold', F, 0, L, y - 0.06, y + 0.06, -0.2, PALE_GOLD));
  rail(D + 1.12);
  if (detail < 3) return;
  rail(D + 0.86);
  const n = Math.max(1, Math.round(L / 1.5));
  for (let i = 0; i <= n; i++) {
    const u = (L * i) / n;
    fbox(out, 'gold', F, Math.max(0, u - 0.05), Math.min(L, u + 0.05), D + 0.6, D + 1.16, -0.25, -0.15, PALE_GOLD);
    if (i < n) flat(out, 'marble', F, u + 0.16, u + L / n - 0.16, D + 0.1, D + 0.5, -0.02, GREY);
  }
}

function island(out, detail) {
  extrude(out, 'marble', ISLAND, -0.4, D, PAVE);
  box(out, 'marble', [SHORE - 4, -0.4, -WAY], [-11.4, D, WAY], PAVE);
  if (detail > 1) {
    for (const F of sides(ISLAND)) fbox(out, 'gold', F, 0, F.length, WET - 0.3, D - 0.3, 0, 0.14, detail === 3 ? BLUE : GOLD);
    for (const s of [-1, 1]) fbox(out, 'gold', facade([s > 0 ? SHORE : -11.5, s * WAY], [s, 0]), 0, -11.5 - SHORE, WET - 0.3, D - 0.3, 0, 0.14, detail === 3 ? BLUE : GOLD);
  }
  const r = outwardRing(ISLAND);
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length];
    if (Math.abs(p[0] + 11.6) < 0.1 && Math.abs(q[0] + 11.6) < 0.1) {
      // The causeway meets this side.
      const s = Math.sign(p[1]);
      waterRail(out, p, [p[0], s * WAY], detail);
      waterRail(out, [p[0], -s * WAY], q, detail);
    } else waterRail(out, p, q, detail);
  });
  waterRail(out, [-11.6, -WAY], [SHORE, -WAY], detail);
  waterRail(out, [SHORE, WAY], [-11.6, WAY], detail);
  for (const [x, z] of [[-11.2, 9.5], [9.4, 9.5], [15.9, 3.3]]) for (const s of [-1, 1]) lantern(out, [x, z * s], D - 0.05, 1, detail);
  const lamps = pick(detail, 0, 0, 9, 9);
  for (let i = 0; i < lamps; i++)
    for (const s of [-1, 1]) lantern(out, [SHORE + 3 + ((-15 - SHORE - 3) * i) / (lamps - 1), s * (WAY - 0.2)], D - 0.05, 0.62, detail - 1);
  if (detail > 1) for (const x of [-2, 4]) for (const s of [-1, 1]) lantern(out, [x, s * 9.65], D - 0.05, 0.6, detail - 1);
  // The light canopy over the queue.
  const Y = D + 3.5;
  for (const s of [-1, 1]) {
    const q = [[SHORE - 0.2, Y, 0], [-8.1, Y, 0], [-8.1, Y - 0.22, s * 2.7], [SHORE - 0.2, Y - 0.22, s * 2.7]];
    quad4(out, 'marble', ...(s > 0 ? q.slice().reverse() : q), CANVAS);
    const u = q.map(([x, y, z]) => [x, y - 0.14, z]);
    quad4(out, 'marble', ...(s > 0 ? u : u.slice().reverse()), CANVAS);
    fbox(out, 'gold', facade([s > 0 ? SHORE - 0.2 : -8.1, s * 2.7], [s, 0]), 0, -7.9 - SHORE, Y - 0.42, Y - 0.2, -0.06, 0.08, PALE_GOLD, { bottom: true });
    const n = pick(detail, 0, 6, 12, 12);
    for (let i = 0; i <= n && detail > 1; i++) {
      const x = SHORE + 0.5 + ((-9 - SHORE - 0.5) * i) / n;
      lathe(out, 'gold', [x, s * 2.65], [[D - 0.05, 0.1, 0.1], [Y - 0.36, 0.1, 0.1]], detail === 3 ? 5 : 3, GOLD, { capTop: false });
    }
  }
  if (detail > 1) {
    box(out, 'marble', [SHORE - 3, D, -0.75], [-7.2, D + 0.05, 0.75], CARPET);
    // The gilded awning over the Har ki Pauri steps.
    box(out, 'gold', [15.3, D + 2.45, -3.1], [15.6, D + 2.9, 3.1], PALE_GOLD, true);
    for (const z of [-2.9, 2.9]) box(out, 'gold', [15.35, D - 0.05, z - 0.1], [15.55, D + 2.5, z + 0.1], GOLD);
    box(out, 'marble', [11.5, D + 2.85, -3.25], [15.75, D + 3, 3.25], WHITE, true);
  }
}

// ---------------------------------------------------------------------------------- the ranges round the pool

/** An arcade on the plane F: n bays of niches with a dark back, or a band of dark arches from afar. */
function arcade(out, F, u0, u1, n, y0, y1, detail, { depth = 2.6, wide = 0.38, d = 0, rise = 0.8, back = SHADE } = {}) {
  const w = (u1 - u0) / n,
    H = y1 - y0;
  if (detail < 2) {
    flat(out, 'plaster', F, u0, u1, y0, y1, d, WHITE);
    const m = Math.max(1, Math.round(n / 2)),
      W = (u1 - u0) / m;
    for (let i = 0; i < m; i++) flat(out, 'dark', F, u0 + W * (i + 0.16), u0 + W * (i + 0.84), y0, y0 + H * 0.74, d + 0.12, SHADE);
    return;
  }
  if (detail === 2) flat(out, 'plaster', F, u0, u1, y0, y1, d, WHITE);
  for (let i = 0; i < n; i++) {
    const a = u0 + w * i;
    const o = { u: a + w / 2, half: w * wide, low: y0, spring: y0 + H * 0.55, rise: w * wide * rise };
    if (detail === 3) niche(out, F, [a, a + w], [y0, y1], o, depth, 2, WHITE, { d, back });
    else pane(out, 'dark', F, arch(o, 1), d + 0.08, back);
  }
}

/** A parapet with finials, its face panelled up close. */
function parapet(out, F, a, b, y, h, d, detail, every = 6) {
  if (detail === 1 && b - a < 30) return;
  fbox(out, 'plaster', F, a, b, y, y + h, d - 0.3, d, WHITE);
  if (detail < 2) return;
  const n = Math.max(1, Math.round((b - a) / (detail === 2 ? every * 1.5 : every)));
  for (let i = 0; i <= n; i++) {
    const u = Math.min(b - 0.2, Math.max(a + 0.2, a + ((b - a) * i) / n));
    const p = F.P(u, 0, d - 0.15);
    if (detail === 3) lathe(out, 'plaster', [p[0], p[2]], [[y + h, 0.16, 0.16], [y + h + 0.35, 0.32, 0.32], [y + h + 1.1, 0, 0]], 4, WHITE, { capTop: false });
    else lathe(out, 'plaster', [p[0], p[2]], [[y + h - 0.05, 0.3, 0.3], [y + h + 1, 0, 0]], 3, WHITE);
  }
  if (detail === 3) {
    const m = Math.max(1, Math.round((b - a) / 4)),
      w = (b - a) / m;
    for (let i = 0; i < m; i++) flat(out, 'plaster', F, a + w * i + 0.25, a + w * (i + 1) - 0.25, y + h * 0.18, y + h * 0.82, d + 0.05, GREY);
  }
}

/**
 * One range, seen from the pool: the arcaded walk, a terrace, a middle storey under a pierced
 * balustrade, and the top storey set back. u runs along the front; the city side is a plain wall.
 */
function range(out, F, a, b, back, detail, { towers = [], bays = 4.1 } = {}) {
  const A = P + 4.2,
    M = P + 8.2,
    T = P + 12.4;
  const L = b - a;
  // Three nested steps.
  fbox(out, 'plaster', F, a, b, -1.2, T, -back, -6.4, WHITE);
  fbox(out, 'plaster', F, a, b, A - 0.2, M, -6.5, -3.4, WHITE);
  arcade(out, F, a, b, Math.round(L / bays), P, A, detail);
  quad4(out, 'plaster', F.P(a, A, 0), F.P(b, A, 0), F.P(b, A, -3.5), F.P(a, A, -3.5), CREAM);
  for (const [u, s] of [[a, 1], [b, -1]]) {
    const q = [F.P(u, -1.2, 0), F.P(u, -1.2, -6.5), F.P(u, A, -6.5), F.P(u, A, 0)];
    quad4(out, 'plaster', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), WHITE);
  }
  if (detail > 1) parapet(out, F, a, b, A, 0.8, 0, detail, 8);
  parapet(out, F, a, b, M, 1.2, -3.4, detail, 16);
  parapet(out, F, a, b, T, 0.8, -6.4, detail, 8);
  if (detail > 1) fbox(out, 'plaster', facade(xz(F.P(b, 0, -back)), [-F.along[0], -F.along[1]]), 0, L, T, T + 0.8, -0.3, 0, WHITE);
  const wins = (y, Y, d, step, w, color, G = F, off = 0) => {
    const n = Math.max(1, Math.round(L / step));
    for (let i = 0; i < n; i++) {
      const u = off + a + (L * (i + 0.5)) / n;
      flat(out, 'dark', G, u - w / 2, u + w / 2, y, Y, d, color);
    }
  };
  if (detail === 1) {
    flat(out, 'plaster', F, a, b, A + 1.6, A + 2.7, -3.26, GREY);
    flat(out, 'dark', F, a + 1, b - 1, M + 1.9, M + 2.5, -6.28, LOUVRE);
  } else {
    wins(A + 1.5, A + 2.7, -3.34, pick(detail, 0, 0, 5.2, 2.8), 1.15, LOUVRE);
    wins(M + 1.95, M + 2.6, -6.34, pick(detail, 0, 0, 9, 4.2), 1.1, WINDOW);
  }
  // The city side.
  const G = facade(xz(F.P(b, 0, -back)), [-F.along[0], -F.along[1]]);
  for (const y of [P + 1.6, P + 5.4, P + 9.2])
    if (detail === 1) flat(out, 'dark', G, 1, L - 1, y, y + 1.3, 0.12, LOUVRE);
    else {
      const n = Math.round(L / pick(detail, 0, 0, 9, 5.5));
      for (let i = 0; i < n; i++) flat(out, 'dark', G, (L * (i + 0.5)) / n - 0.55, (L * (i + 0.5)) / n + 0.55, y, y + 1.6, 0.06, WINDOW);
    }
  // Projecting bays that rise past the roof.
  for (const [u, extra] of towers) {
    const w = 2.3,
      Y = T + extra;
    fbox(out, 'plaster', F, u - w, u + w, A - 0.1, Y, -8.5, -2.6, WHITE);
    if (detail > 1) parapet(out, F, u - w - 0.2, u + w + 0.2, Y, 0.7, -2.4, detail, 4.4);
    if (detail > 1) for (const y of [A + 5.2, A + 8.1]) flat(out, 'dark', F, u - 1.3, u + 1.3, y, y + 1.3, -2.48, WINDOW);
    if (detail === 3) for (const y of [A + 4.2, A + 7.2]) fbox(out, 'plaster', F, u - 1.7, u + 1.7, y, y + 0.9, -2.7, -2.3, CREAM);
  }
}
const xz = (p) => [p[0], p[2]];

/** A range of one storey: the open veranda along the east walk. */
function veranda(out, F, a, b, back, detail, h = 4.2) {
  arcade(out, F, a, b, Math.round((b - a) / 3.9), P, P + h, detail);
  const G = facade(xz(F.P(b, 0, -back)), [-F.along[0], -F.along[1]]);
  flat(out, 'plaster', G, 0, b - a, -1.2, P + h, 0, WHITE);
  quad4(out, 'plaster', F.P(a, P + h, 0), F.P(b, P + h, 0), F.P(b, P + h, -back), F.P(a, P + h, -back), CREAM);
  for (const [u, s] of [[a, 1], [b, -1]]) {
    const q = [F.P(u, -1.2, 0), F.P(u, -1.2, -back), F.P(u, P + h, -back), F.P(u, P + h, 0)];
    quad4(out, 'plaster', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), WHITE);
  }
  parapet(out, F, a, b, P + h, 0.8, 0, detail, 7);
  parapet(out, G, 0, b - a, P + h, 0.8, 0, detail, 14);
}

/** A portal bay: a tall pointed recess holding a doorway below and a balconied window above. */
function portalBay(out, F, u0, u1, top, door, detail, d) {
  const c = (u0 + u1) / 2,
    w = u1 - u0;
  if (detail < 2) {
    flat(out, 'dark', F, c - w * 0.3, c + w * 0.3, P + 1, P + door, d + 0.12, SHADE);
    return flat(out, 'dark', F, c - w * 0.28, c + w * 0.28, P + door + 1.4, top - 2.2, d + 0.12, GREY);
  }
  niche(out, F, [u0, u1], [P + door + 0.9, top], { u: c, half: w * 0.36, low: P + door + 1, spring: top - 3.4, rise: w * 0.42 }, 0.7, detail === 3 ? 5 : 2, WHITE, { d, back: CREAM, side: GREY });
  niche(out, F, [u0, u1], [-1.2, P + door + 0.9], { u: c, half: w * 0.33, low: P, spring: P + door - w * 0.33, rise: w * 0.33 }, 2.2, detail === 3 ? 4 : 1, WHITE, { d, back: WINDOW, backSlot: 'dark' });
  flat(out, 'dark', F, c - w * 0.18, c + w * 0.18, P + door + 2.2, top - 3.3, d - 0.62, WINDOW);
  if (detail < 3) return;
  fbox(out, 'plaster', F, c - w * 0.3, c + w * 0.3, P + door + 1.1, P + door + 2.05, d - 0.6, d + 0.45, WHITE, { bottom: true });
  fbox(out, 'plaster', F, c - w * 0.24, c + w * 0.24, top - 3.2, top - 3, d - 0.65, d + 0.2, WHITE, { bottom: true });
}

/**
 * The clock tower gate on the north walk and its twin on the south: three tall portal bays between
 * wings, four domed kiosks on the roof, and in the middle the square tower with its clocks.
 */
function clockGate(out, F, detail) {
  const T = P + 13.2,
    h = 7;
  fbox(out, 'plaster', F, -11.5, 11.5, -1.2, T, -15.5, -2.4, WHITE);
  // The front block; its face is the three bays, so only the rest is boxed.
  const bays = [[-h, -2.6], [-2.6, 2.6], [2.6, h]];
  if (detail < 2) fbox(out, 'plaster', F, -h, h, -1.2, T, -2.5, 0.6, WHITE);
  else {
    for (const [u, s] of [[-h, 1], [h, -1]]) {
      const q = [F.P(u, -1.2, 0.6), F.P(u, -1.2, -2.5), F.P(u, T, -2.5), F.P(u, T, 0.6)];
      quad4(out, 'plaster', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), WHITE);
    }
    quad4(out, 'plaster', F.P(-h, T, 0.6), F.P(h, T, 0.6), F.P(h, T, -2.5), F.P(-h, T, -2.5), CREAM);
  }
  bays.forEach(([a, b], i) => portalBay(out, F, a, b, T, i === 1 ? 5.4 : 5, detail, 0.6));
  const G = facade(xz(F.P(11.5, 0, -15.5)), [-F.along[0], -F.along[1]]);
  flat(out, 'dark', G, 9.3, 13.7, P, P + 6, 0.12, WINDOW);
  for (const u of [4.5, 18.5]) for (const y of [P + 1.4, P + 6, P + 9.6]) flat(out, 'dark', G, u - 0.9, u + 0.9, y, y + 2, 0.12, WINDOW);
  for (const u of [-9.3, 9.3]) for (const y of [P + 5.6, P + 9.8]) flat(out, 'dark', F, u - 0.6, u + 0.6, y, y + 1.6, -2.28, WINDOW);
  parapet(out, F, -h - 0.2, h + 0.2, T, 0.9, 0.75, detail, 3.6);
  parapet(out, F, -11.6, -h - 0.2, T, 0.9, -2.3, detail, 4.4);
  parapet(out, F, h + 0.2, 11.6, T, 0.9, -2.3, detail, 4.4);
  parapet(out, G, -0.1, 23.1, T, 0.9, 0.1, detail, 4.6);
  if (detail === 3) {
    for (const u of [-7, -2.6, 2.6, 7]) lathe(out, 'plaster', xz(F.P(u, 0, 0.6)), [[P, 0.34, 0.34], [T, 0.34, 0.34], [T + 0.02, 0.5, 0.5], [T + 0.5, 0.5, 0.5]], 6, WHITE);
    fbox(out, 'plaster', F, -7.1, 7.1, T - 1, T - 0.8, 0.55, 0.78, WHITE, { bottom: true });
    for (let i = 0; i < 9; i++) flat(out, 'plaster', F, -6.6 + i * 1.6, -6 + i * 1.6, T - 0.7, T - 0.15, 0.66, GREY);
    for (const u of [-1.9, 1.9]) fbox(out, 'marble', F, u - 0.5, u + 0.5, P, P + 2, 0.6, 5.2, WHITE);
  }
  // Steps down to the walk.
  const steps = pick(detail, 0, 0, 3, 7);
  for (let i = 0; i < steps; i++) fbox(out, 'marble', F, -1.5, 1.5, P - 0.1, P + (1.6 * (i + 1)) / steps, 0.5, 5 - (4.2 * i) / steps, CARPET);
  // The two round pavilions beside the portal.
  for (const s of [-1, 1]) {
    const at = xz(F.P(s * 9.4, 0, 1));
    tower(out, 'plaster', at, 2, pick(detail, 4, 4, 6, 8), P - 0.1, P + (detail > 1 ? 4.2 : 4.7), WHITE);
    if (detail > 1) tower(out, 'plaster', at, 2.2, pick(detail, 4, 4, 6, 8), P + 4.2, P + 4.7, WHITE, { bottom: true });
    chhatri(out, at, P + 4.6, 1.55, detail, { n: 8, body: 1.5, gores: 24, squat: 1.5 });
  }
  // Four domed kiosks standing on arched rooms.
  for (const [u, d] of [[-5.1, -3], [5.1, -3], [-5.1, -11.6], [5.1, -11.6]]) {
    const at = xz(F.P(u, 0, d)),
      r = 2.05;
    const ring = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => xz(F.P(u + a, 0, d + b)));
    if (detail < 3) {
      extrude(out, 'plaster', ring, T, T + 3.6, WHITE, { top: detail < 2 });
      if (detail === 2) for (const W of sides(ring)) pane(out, 'dark', W, arch({ u: r, half: r * 0.68, low: T, spring: T + 1.4, rise: 1.6 }, 1), 0.1, SHADE);
    } else
      for (const W of sides(ring)) {
        pierced(out, 'plaster', W, [0, 2 * r], [T, T + 3.6], arch({ u: r, half: r * 0.72, low: T, spring: T + 1.4, rise: 1.6 }, detail === 3 ? 4 : 2), 0, WHITE);
        reveal(out, 'plaster', W, arch({ u: r, half: r * 0.72, low: T, spring: T + 1.4, rise: 1.6 }, detail === 3 ? 4 : 2), 0, -0.5, CREAM);
        pane(out, 'dark', W, arch({ u: r, half: r * 0.72, low: T, spring: T + 1.4, rise: 1.6 }, detail === 3 ? 4 : 2), -0.5, SHADE);
      }
    if (detail > 1) lathe(out, 'plaster', at, [[T + 3.5, r * 1.2, r * 1.2], [T + 3.65, r * 1.45, r * 1.45], [T + 4.1, r * 1.05, r * 1.05]], detail === 3 ? 12 : 6, WHITE, { capBottom: true });
    dome(out, 'plaster', at, T + (detail > 1 ? 3.95 : 3.5), r * (detail > 1 ? 1.05 : 1.2), detail > 1 ? 3.1 : 3.5, pick(detail, 5, 5, 8, 24), pick(detail, 0, 0, 1, 2), WHITE);
    finial(out, 'gold', at, T + 6.95, 1.8, 0.36, detail);
    if (detail === 3) for (const p of ring) guldastas(out, 'plaster', p, [p[0], p[1] + 0.01], T + 3.6, 9, 0.36, 3, WHITE);
  }
  // The clock tower.
  const c = xz(F.P(0, 0, -6.2)),
    r = 2.75,
    K = T + 9.2;
  const sq = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => xz(F.P(a, 0, -6.2 + b)));
  extrude(out, 'plaster', sq, T, K, WHITE);
  if (detail > 1) extrude(out, 'plaster', grown(sq, 0.3), T + 4.6, T + 5, WHITE, { bottom: true });
  for (const W of sides(sq)) {
    for (const k of [-1, 0, 1]) if (detail > 0) flat(out, 'dark', W, r + k * 1.5 - 0.42, r + k * 1.5 + 0.42, T + 2.4, T + 4.1, 0.08 + (detail === 1 ? 0.06 : 0), WINDOW);
    // The rounded hood over each clock.
    const n = pick(detail, 4, 4, 4, 10),
      o = roundArch(r * 0.98, n / 2).map(([u, y]) => [r + u, K - 1.5 + y * 0.9]);
    pane(out, 'plaster', W, [[r - r * 0.98, K - 2], ...o, [r + r * 0.98, K - 2]], 0.5, WHITE);
    for (let i = 0; i + 1 < o.length; i++) quad4(out, 'plaster', W.P(...o[i], 0.5), W.P(...o[i + 1], 0.5), W.P(...o[i + 1], -0.8), W.P(...o[i], -0.8), WHITE);
    quad4(out, 'plaster', W.P(0.05, K - 2, 0), W.P(2 * r - 0.05, K - 2, 0), W.P(2 * r - 0.05, K - 2, 0.5), W.P(0.05, K - 2, 0.5), CREAM);
    if (detail > 0) {
      const disc = (R, d, color, m) => fan(out, 'dark', Array.from({ length: m }, (_, i) => W.P(r + R * Math.cos((i / m) * 2 * Math.PI), K - 0.9 + R * Math.sin((i / m) * 2 * Math.PI), d)), color);
      disc(1.25, 0.62, WINDOW, pick(detail, 0, 5, 8, 20));
      if (detail > 1) disc(1, 0.7, WHITE, detail === 3 ? 20 : 8);
      if (detail === 3) {
        // Twelve hour marks and two hands, flat on the dial.
        const stroke = (a, r0, r1, w) => {
          const [c, q] = [Math.cos(a), Math.sin(a)];
          const p = (R, k) => W.P(r + R * c - k * q, K - 0.9 + R * q + k * c, 0.76);
          quad4(out, 'dark', p(r0, -w), p(r1, -w), p(r1, w), p(r0, w), WINDOW);
        };
        for (let i = 0; i < 12; i++) stroke((i / 12) * 2 * Math.PI, 0.72, 0.95, 0.05);
        stroke(2.6, -0.1, 0.5, 0.07);
        stroke(1.1, -0.1, 0.78, 0.05);
      }
    }
  }
  if (detail > 1) for (const p of sq) guldastas(out, 'plaster', p, [p[0], p[1] + 0.01], K, 9, 0.5, detail, WHITE);
  lathe(out, 'plaster', c, [[K - 0.2, 2.7, 2.7], [K + 1.1, 2.7, 2.7]], pick(detail, 6, 6, 12, 24), WHITE);
  dome(out, 'plaster', c, K + 0.9, 2.95, 4.6, pick(detail, 6, 6, 12, 32), pick(detail, 0, 1, 1, 2), WHITE);
  finial(out, 'gold', c, K + 5.35, 3, 0.5, detail);
}
const box2 = (out, ring, y, Y) => extrude(out, 'plaster', ring, y, Y, WHITE);

/** The east gate toward the kitchens: one great arch, kiosks along its roof. */
function eastGate(out, F, detail) {
  const T = P + 12;
  const o = { u: 0, half: 3.2, low: P, spring: P + 5.6, rise: 3 };
  fbox(out, 'plaster', F, -7, 7, -1.2, T, -14, -4, WHITE);
  for (const s of [-1, 1]) {
    fbox(out, 'plaster', F, s > 0 ? 7 : -13.5, s > 0 ? 13.5 : -7, -1.2, T - 2.4, -13, -1.5, WHITE);
    for (const y of [P + 1.4, P + 5.6]) for (const k of [-1.4, 1.4]) flat(out, 'dark', F, s * 10.2 + k - 0.6, s * 10.2 + k + 0.6, y, y + 2, -1.38, WINDOW);
    parapet(out, F, s > 0 ? 7 : -13.5, s > 0 ? 13.5 : -7, T - 2.4, 0.9, -1.5, detail, 3.2);
    fbox(out, 'plaster', F, s * 10.4 - 2.6, s * 10.4 + 2.6, T - 2.5, T + 1.6, -11, -5, WHITE);
    if (detail > 1) for (const k of [-1.6, 1.6]) chhatri(out, xz(F.P(s * 10.4 + k, 0, -6.2)), T + 1.6, 0.6, Math.min(detail, 2), { n: 4 });
  }
  if (detail < 2) {
    fbox(out, 'plaster', F, -7, 7, -1.2, T, -4.1, 0.3, WHITE);
    pane(out, 'dark', F, arch(o, 1), 0.45, SHADE);
  } else {
    niche(out, F, [-7, 7], [-1.2, T], o, 3.6, detail === 3 ? 6 : 2, WHITE, { d: 0.3, back: CREAM });
    flat(out, 'dark', F, -1.6, 1.6, P, P + 5, -3.2, WINDOW);
    for (const [u, s] of [[-7, 1], [7, -1]]) {
      const q = [F.P(u, -1.2, 0.3), F.P(u, -1.2, -4.1), F.P(u, T, -4.1), F.P(u, T, 0.3)];
      quad4(out, 'plaster', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), WHITE);
    }
    quad4(out, 'plaster', F.P(-7, T, 0.3), F.P(7, T, 0.3), F.P(7, T, -4.1), F.P(-7, T, -4.1), CREAM);
    const e = [[-7.2, 0.5], [7.2, 0.5], [7.2, -14.2], [-7.2, -14.2]].map(([u, d]) => xz(F.P(u, 0, d)));
    extrude(out, 'plaster', e, T, T + 0.35, WHITE, { bottom: true });
  }
  flat(out, 'dark', facade(xz(F.P(7, 0, -14)), [-F.along[0], -F.along[1]]), 4, 10, P, P + 6.5, 0.12, SHADE);
  for (const [u, d, r] of [[0, -3, 1.5], [-3.9, -2.2, 1.1], [3.9, -2.2, 1.1], [0, -10, 1.4], [-6.2, -0.9, 0.65], [6.2, -0.9, 0.65], [-6.2, -12.8, 0.65], [6.2, -12.8, 0.65]])
    if (detail > 2 || r > 1) chhatri(out, xz(F.P(u, 0, d)), T + 0.3, r, r > 1 ? detail : Math.min(detail, 2), { n: r > 1 ? 6 : 4, gores: 16, body: r > 1 ? 1.3 : 2.2 });
}

// ---------------------------------------------------------------------------------- the west side

function darshaniDeori(out, detail) {
  const T = P + 10.6,
    x0 = -83.2,
    x1 = -70,
    w = 11.2;
  box(out, 'marble', [x0 - 1, -0.4, -14], [x1 + 1.6, P + 0.12, 12], PAVE);
  box(out, 'plaster', [x0, -1.2, -w], [x1, T, w], WHITE);
  const ring = [[x0, -w], [x1, -w], [x1, w], [x0, w]];
  if (detail > 1) eave(out, 'plaster', ring, T + 0.15, 0.9, 0.35, CREAM, SHADE);
  else extrude(out, 'plaster', grown(ring, 0.6), T - 0.4, T, CREAM, { bottom: true });
  for (const F of [facade([x1, w], [0, -1]), facade([x0, -w], [0, 1])]) {
    // The gilded doorway and the balcony over it.
    flatOrBox(out, F, w - 3, w + 3, P, P + 4.9, detail === 1 ? 0.14 : 0.3, detail, GOLD);
    pane(out, 'dark', F, arch({ u: w, half: 1.7, low: P, spring: P + 2.4, rise: 1.3 }, pick(detail, 1, 1, 3, 5)), 0.42, WINDOW);
    if (detail > 1) {
      const e = [F.P(w - 3.2, P + 4.95, 0.9), F.P(w + 3.2, P + 4.95, 0.9), F.P(w + 3.2, P + 5.35, 0), F.P(w - 3.2, P + 5.35, 0)];
      quad4(out, 'gold', ...e, PALE_GOLD);
      quad4(out, 'gold', ...e.map(([x, y, z]) => [x, y - 0.12, z]).reverse(), BRONZE);
      flatOrBox(out, F, w - 3.2, w + 3.2, P + 5.6, P + 6.5, 0.8, detail, CREAM, 'plaster');
      for (let i = 0; i < 5; i++) pane(out, 'dark', F, arch({ u: w - 2.4 + i * 1.2, half: 0.45, low: P + 6.5, spring: P + 7.7, rise: 0.5 }, detail === 3 ? 3 : 1), 0.08, WINDOW);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) flat(out, 'dark', F, w + s * (5.4 + i * 1.7) - 0.45, w + s * (5.4 + i * 1.7) + 0.45, P + 6.2, P + 8, 0.07, WINDOW);
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) flat(out, 'dark', F, w + s * (5.4 + i * 3) - 0.6, w + s * (5.4 + i * 3) + 0.6, P + 1, P + 2.9, 0.07, i ? WINDOW : GREY);
      flatOrBox(out, F, 0, 2 * w, P + 5, P + 5.25, 0.14, detail, CREAM, 'plaster');
    } else flat(out, 'dark', F, 2, 2 * w - 2, P + 6.2, P + 8, 0.12, GREY);
    if (detail === 3)
      for (let i = 0; i < 11; i++) flat(out, 'plaster', F, 0.4 + i * 2, 1.9 + i * 2, P + 8.7, P + 9.9, 0.05, i % 2 ? rgb('c9a89a') : rgb('d8c3a4'));
  }
  for (const F of [facade([x0, w], [1, 0]), facade([x1, -w], [-1, 0])]) for (const y of [P + 1.2, P + 6.2]) for (let i = 0; i < 4; i++) flat(out, 'dark', F, 1.5 + i * 3.1, 2.7 + i * 3.1, y, y + 1.8, 0.1, WINDOW);
  if (detail > 0) {
    for (const x of [x1 - 1.6, x0 + 1.6])
      for (const [z, r] of [[-9.4, 0.7], [-6.2, 1.3], [0, 1.5], [6.2, 1.3], [9.4, 0.7]])
        if (detail > 2 || r > 1) chhatri(out, [x, z], T + 0.1, r, r > 1 ? detail : Math.min(detail, 2), { n: r > 1 ? 6 : 4, body: r > 1 ? 1.25 : 2, gores: 12, ...(z === 0 && x < -80 ? { top: 'gold', topColor: PALE_GOLD } : {}) });
  } else box(out, 'plaster', [x0 + 1, T, -8], [x1 - 1, T + 3.6, 8], WHITE);
  if (detail > 1) parapet(out, facade([x1 - 0.2, w - 0.2], [0, -1]), 0, 2 * w - 0.4, T + 0.05, 0.7, 0, 2);
}

function akalTakht(out, detail) {
  const F = facade([-121, -7], [0, -1]); // the front looks at the temple
  const poly = (half, back, bow, cut) => [[-half, -back], [-half, 0], [-half + cut, bow], [half - cut, bow], [half, 0], [half, -back]].map(([u, d]) => xz(F.P(u, 0, d)));
  const floors = [
    { ring: poly(12.5, 21, 3.4, 4.6), y: -1.2, Y: P + 5.6 },
    { ring: poly(12.3, 21, 3.2, 4.6), y: P + 5.6, Y: P + 9.6 },
    { ring: poly(10, 16.5, 1.6, 4), y: P + 9.6, Y: P + 13.4 },
  ];
  floors.forEach(({ ring, y, Y }, k) => {
    extrude(out, 'marble', ring, y, Y, WHITE);
    if (detail > 0) extrude(out, 'marble', grown(ring, 0.75), Y - 0.25, Y, k ? WHITE : CREAM, { bottom: true });
    if (detail > 1) eave(out, 'gold', grown(ring, 0.05), Y - 0.25, 0.65, 0.12, GOLD, DEEP_GOLD, 0.2);
    for (const W of sides(ring)) {
      const front = W.normal[0] > 0.3;
      if (detail > 1) fbox(out, 'marble', W, 0, W.length, Y, Y + 0.85, 0.35, 0.55, WHITE);
      if (detail === 0) continue;
      const step = k < 2 && front ? 3.1 : 3.6,
        n = Math.max(1, Math.round(W.length / step));
      if (detail === 1) {
        flat(out, 'dark', W, 0.7, W.length - 0.7, Y - (k === 2 ? 2.4 : 3.2), Y - 1, 0.12, k < 2 && front ? SHADE : GREY);
        continue;
      }
      for (let i = 0; i < n; i++) {
        const u = (W.length * (i + 0.5)) / n;
        if (k < 2 && front) pane(out, 'dark', W, arch({ u, half: 1.05, low: Y - 3.3, spring: Y - 1.9, rise: 0.75 }, detail === 3 ? 4 : 1), 0.08, SHADE);
        else flat(out, 'dark', W, u - 0.55, u + 0.55, Y - (k === 2 ? 2.3 : 3), Y - 1.1, 0.08, WINDOW);
      }
    }
  });
  const T = P + 13.4;
  // The domed hall on the roof.
  const c = xz(F.P(0, 0, -7)),
    r = 4;
  const sq = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => xz(F.P(a, 0, -7 + b)));
  extrude(out, 'marble', sq, T, T + 3.6, WHITE);
  for (const W of sides(sq)) if (detail === 1) flat(out, 'dark', W, 0.8, 2 * r - 0.8, T + 0.9, T + 2.7, 0.12, SHADE);
    else for (const k of [-1, 0, 1]) pane(out, 'dark', W, arch({ u: r + k * 2.1, half: 0.75, low: T + 0.8, spring: T + 2.1, rise: 0.8 }, detail === 3 ? 4 : 1), 0.1, WINDOW);
  extrude(out, 'gold', grown(sq, 0.5), T + 3.5, T + 3.9, GOLD, { bottom: true });
  lathe(out, 'gold', c, [[T + 3.8, 4, 4], [T + 5, 3.1, 3.1]], pick(detail, 6, 6, 12, 24), GOLD, { capTop: false });
  dome(out, 'gold', c, T + 4.9, 3.35, 4.7, pick(detail, 6, 6, 14, 36), pick(detail, 0, 1, 1, 2), PALE_GOLD);
  finial(out, 'gold', c, T + 9.45, 3.6, 0.62, detail, PALE_GOLD);
  const kiosks = [[-9, 0.2, 0.95, T, 2], [9, 0.2, 0.95, T, 2], [-9, -15.2, 0.95, T, 2], [9, -15.2, 0.95, T, 2], [-4.6, -0.6, 0.85, T, 1.2], [4.6, -0.6, 0.85, T, 1.2], [-11.6, 0.8, 0.8, P + 9.6, 1.2], [11.6, 0.8, 0.8, P + 9.6, 1.2], [-11.4, -20, 0.8, P + 9.6, 1.2], [11.4, -20, 0.8, P + 9.6, 1.2]];
  kiosks.forEach(([u, d, q, y, stalk], i) => {
    if (detail === 0 || (detail === 1 && i > 3) || (detail === 2 && i > 5)) return;
    const at = xz(F.P(u, 0, d));
    if (stalk && detail > 1) lathe(out, 'marble', at, [[y, q * 0.75, q * 0.75], [y + stalk - 0.3, q * 0.75, q * 0.75], [y + stalk, q * 1.2, q * 1.2]], detail > 1 ? 6 : 4, WHITE);
    chhatri(out, at, detail > 1 ? y + stalk : y, detail > 1 ? q : q * 1.2, i < 6 ? detail : Math.min(detail, 2), { slot: 'marble', top: 'gold', topColor: PALE_GOLD, n: 6, body: 1.8, gores: 12, squat: 1.3 });
  });
  // Steps and the platform before the doors.
  if (detail > 1) box(out, 'marble', [-118, P - 0.1, -13], [-115.4, P + 1.2, -1], CREAM);
}

/** The Nishan Sahib: two tall saffron masts braced to each other. */
function flags(out, detail) {
  const a = [-106.5, -17.5],
    b = [-106.5, -21.5];
  for (const [[x, z], h] of [[a, 33], [b, 30]]) {
    lathe(out, 'leaf', [x, z], [[P, 0.32, 0.32], [h, 0.18, 0.18], [h + 1, 0, 0]], detail === 3 ? 6 : 3, SAFFRON);
    const f = [[x, h - 0.4, z + 0.2], [x, h - 3.6, z + 0.2], [x, h - 2.6, z + 2.8]];
    tri(out, 'leaf', f[0].map((v, i) => v + (i ? 0 : 0.08)), f[2].map((v, i) => v + (i ? 0 : 0.08)), f[1].map((v, i) => v + (i ? 0 : 0.08)), SAFFRON);
    tri(out, 'leaf', f[0].map((v, i) => v - (i ? 0 : 0.08)), f[1].map((v, i) => v - (i ? 0 : 0.08)), f[2].map((v, i) => v - (i ? 0 : 0.08)), SAFFRON);
  }
  if (detail > 1) {
    beam(out, 'leaf', [a[0], 21, a[1]], [b[0], 26, b[1]], 0.16, 0.16, BRONZE);
    beam(out, 'leaf', [a[0], 26, a[1]], [b[0], 21, b[1]], 0.16, 0.16, BRONZE);
  }
}

/** The arcaded court round the Akal Takht and the two octagonal shrines beside it. */
function court(out, detail) {
  const H = P + 9;
  const wing = (ring, fronts) => {
    extrude(out, 'plaster', ring, -1.2, H, WHITE);
    for (const F of sides(ring)) {
      const inner = fronts(F.normal, F.origin);
      if (detail > 1) fbox(out, 'plaster', F, 0, F.length, H, H + 0.8, -0.3, 0, WHITE);
      if (detail === 0) continue;
      const n = Math.max(1, Math.round(F.length / (inner ? pick(detail, 4, 4, 4, 3.2) : pick(detail, 9, 9, 9, 5))));
      for (const y of [P + 0.6, P + 5]) {
        if (detail === 1) flat(out, 'dark', F, 0.6, F.length - 0.6, y, y + 2.6, 0.12, inner ? SHADE : LOUVRE);
        else
          for (let i = 0; i < n; i++) {
            const u = (F.length * (i + 0.5)) / n;
            if (inner) pane(out, 'dark', F, arch({ u, half: 1, low: y, spring: y + 1.8, rise: 0.8 }, detail === 3 ? 3 : 1), 0.08, SHADE);
            else flat(out, 'dark', F, u - 0.6, u + 0.6, y + 0.8, y + 2.5, 0.08, WINDOW);
          }
      }
    }
  };
  wing([[-164.5, -41], [-151, -41], [-151, 24], [-164.5, 24]], (n) => n[0] > 0.9);
  wing([[-164.5, 23.8], [-107, 25], [-107, 37], [-164.5, 34]], (n) => n[1] < -0.9);
  for (const [x, z] of [[-161, 30], [-161, -37]]) {
    box(out, 'plaster', [x - 3, H - 0.1, z - 3], [x + 3, H + 3.4, z + 3], WHITE);
    if (detail > 1) chhatri(out, [x, z], H + 3.4, 1, 2, { n: 4 });
  }
  for (const [x, z, gold] of [[-131.5, -50, true], [-115, -50, false]]) {
    const m = detail === 1 ? 6 : 8;
    tower(out, 'marble', [x, z], 6.6, m, -1.2, P + 6, WHITE, { rotation: Math.PI / m });
    tower(out, 'marble', [x, z], 4.8, m, P + 5.9, P + 9.6, WHITE, { rotation: Math.PI / m });
    if (detail > 1) {
      tower(out, 'marble', [x, z], 7.1, 8, P + 5.7, P + 6.1, WHITE, { rotation: Math.PI / 8 });
      const ring = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i / 8) * 2 * Math.PI; return [x + 6.6 * Math.cos(a), z + 6.6 * Math.sin(a)]; });
      for (const F of sides(ring)) for (const y of [P + 0.4, P + 3.6]) flat(out, 'dark', F, F.length / 2 - 0.8, F.length / 2 + 0.8, y, y + 1.9, 0.08, WINDOW);
      const up = ring.map(([a, b]) => [x + ((a - x) * 4.8) / 6.6, z + ((b - z) * 4.8) / 6.6]);
      for (const F of sides(up)) pane(out, 'dark', F, arch({ u: F.length / 2, half: 0.9, low: P + 6.8, spring: P + 8, rise: 0.7 }, 2), 0.08, SHADE);
    }
    dome(out, gold ? 'gold' : 'plaster', [x, z], P + 9.6, 3, 3.6, pick(detail, 5, 5, 12, 24), pick(detail, 0, 0, 1, 2), gold ? PALE_GOLD : WHITE);
    finial(out, 'gold', [x, z], P + 13.1, 1.9, 0.4, Math.max(1, detail));
  }
  // The gate house at the end of the west range, with its cluster of kiosks.
  box(out, 'plaster', [-111, -1.2, -44], [-84, P + 11, -23], WHITE);
  if (detail > 0) {
    for (const F of [facade([-84, -23], [0, -1]), facade([-111, -23], [1, 0])]) for (const y of [P + 1.4, P + 5, P + 8.3]) if (detail === 1) flat(out, 'dark', F, 2, 19, y, y + 1.7, 0.12, LOUVRE);
      else for (let i = 0; i < 5; i++) flat(out, 'dark', F, 2.2 + i * 3.9, 3.4 + i * 3.9, y, y + 1.7, 0.12, WINDOW);
    for (const [x, z, r] of [[-106, -27, 1.3], [-98, -27, 1.3], [-90, -27, 1.3], [-106, -36, 1.2]]) chhatri(out, [x, z], P + 11, r, Math.min(detail, 2), { n: 6 });
    if (detail > 1) parapet(out, facade([-84, -23], [0, -1]), 0, 21, P + 11, 0.8, 0, detail, 5), parapet(out, facade([-111, -23], [1, 0]), 0, 27, P + 11, 0.8, 0, detail, 5);
  }
  // Cloth awnings over the court.
  if (detail > 1)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = -113 + i * 6.6,
          z = -16 + j * 6.4,
          y = P + 4.4;
        const q = [[x, y, z], [x, y, z + 6.2], [x + 6.4, y, z + 6.2], [x + 6.4, y, z]],
          m = [x + 3.2, y - 0.55, z + 3.1];
        for (let k = 0; k < 4; k++) {
          tri(out, 'marble', q[k], q[(k + 1) % 4], m, CANVAS);
          tri(out, 'marble', q[(k + 1) % 4], q[k], [m[0], m[1] - 0.06, m[2]], CANVAS);
        }
        if (j === 0 || i === 3) box(out, 'gold', [x - 0.08, P, z - 0.08], [x + 0.08, y, z + 0.08], GREY);
      }
  else if (detail === 1) box(out, 'marble', [-113, P + 4.2, -16], [-86.6, P + 4.4, 9.6], CANVAS, true);
}

// ---------------------------------------------------------------------------------- the pool, its walk, towers and trees

const POOL = [[-73.5, -75.5], [79, -78.5], [73, 75], [-78, 76.5], [-76, 12], [-68.4, 12], [-68.4, -14], [-75, -14]];
const COURT = [[85, -110], [117.7, -109.5], [117.9, -77.2], [101, -77.3], [99, 63], [108, 80.8], [107, 104.5], [-109.5, 105.6], [-107, 37.5], [-165.5, 35], [-165.5, -42], [-140, -42], [-140, -58], [-106, -58], [-103, -104.5]];

function pool(out, detail) {
  extrude(out, 'marble', COURT, -1.2, P, PAVE, { holes: [POOL] });
  quad4(out, 'water', [-79, WET, 79.5], [80, WET, 79.5], [80, WET, -79.5], [-79, WET, -79.5], WATER);
  // Runners of matting and carpet, and the dark inlaid border along the edge.
  const band = (lo, hi, color, y = 0.05) => box(out, 'marble', [lo[0], P - 0.05, lo[1]], [hi[0], P + y, hi[1]], color);
  const lift = detail === 1 ? 0.12 : 0.05;
  band([-86, 83.4], [84, 84.8], MAT, lift);
  band([-82, -85.4], [86, -84], MAT, lift);
  band([82.2, -84], [83.6, 83], MAT, lift);
  band([-84.8, 14], [-83.4, 83], MAT, lift);
  band([-80.6, -83], [-79.2, -16], MAT, lift);
  if (detail > 1) {
    band([-86, 81.5], [84, 82.2], CARPET);
    band([-82, -83.2], [86, -82.5], CARPET);
    for (const [a, b] of [[77.4, 77.8], [79.6, 80]]) {
      band([-78, a], [73, b], BLACK);
      band([-73, -b - 2.4], [79, -a - 2.4], BLACK);
    }
    // One submerged step round the water.
    for (const [lo, hi] of [[[-78, 74.6], [73, 76]], [[-73, -78], [78, -75.6]], [[-78, 12], [-75, 76]], [[-75.4, -76], [-72.6, -14]]]) box(out, 'marble', [lo[0], 0, lo[1]], [hi[0], WET + 0.2, hi[1]], GREY);
  }
  // The three screened bathing pavilions.
  for (const [x0, z0, x1, z1] of [[45.6, -80.3, 72, -73], [39.8, 71, 67.6, 79], [70.2, -30, 77.5, -6.8]]) {
    box(out, 'plaster', [x0, 0, z0], [x1, P + 3, z1], WHITE);
    box(out, 'plaster', [x0 - 0.4, P + 3, z0 - 0.4], [x1 + 0.4, P + 3.3, z1 + 0.4], CREAM, true);
    if (detail > 1)
      for (const F of sides([[x0, z0], [x1, z0], [x1, z1], [x0, z1]])) {
        const n = Math.round(F.length / 2.4);
        for (let i = 0; i < n; i++) flat(out, 'dark', F, (F.length * (i + 0.14)) / n, (F.length * (i + 0.86)) / n, P + 0.5, P + 2.6, 0.06, SHADE);
      }
  }
}

/** A tower of the Ramgarhia Bunga: red brick shaft, two galleries, white fluted dome. */
function minaret(out, at, detail) {
  const n = pick(detail, 5, 5, 6, 12),
    R = { rotation: Math.PI / n };
  const ring = (y, r) => [y, r, r];
  lathe(out, 'brick', at, [ring(-1.2, 3.3), ring(P + 9.5, 3.05)], n, BRICK, { ...R, capTop: false });
  lathe(out, 'plaster', at, [ring(P + 9.5, 3.1), ring(P + 10.3, 3.9), ring(P + 11.2, 3.9), ring(P + 11.3, 2.9)], n, WHITE, { ...R, capTop: false });
  lathe(out, 'brick', at, [ring(P + 11.2, 2.85), ring(P + 19.4, 2.6)], n, BRICK, { ...R, capTop: false });
  const head = [ring(P + 19.4, 2.65), ring(P + 20.8, 3.7), ring(P + 21.9, 3.7), ring(P + 22, 2.4), ring(P + 25, 2.3), ring(P + 25.1, 3.3), ring(P + 25.4, 3.3), ring(P + 25.9, 2.4)];
  lathe(out, 'plaster', at, detail === 1 ? [head[0], head[1], head[3], head[7]] : head, n, WHITE, R);
  dome(out, 'plaster', at, P + 25.8, 2.5, 4, pick(detail, 5, 5, 8, 24), pick(detail, 0, 0, 1, 2), WHITE);
  finial(out, 'gold', at, P + 29.7, 3.2, 0.45, Math.max(1, detail), GREY);
  if (detail < 2) return;
  const poly = Array.from({ length: n }, (_, i) => { const a = R.rotation + (i / n) * 2 * Math.PI; return [at[0] + 2.4 * Math.cos(a), at[1] + 2.4 * Math.sin(a)]; });
  for (const F of sides(poly)) {
    pane(out, 'dark', F, arch({ u: F.length / 2, half: F.length * 0.3, low: P + 22, spring: P + 23.6, rise: 0.6 }, detail === 3 ? 3 : 1), 0.06, WINDOW);
    for (const [y, Y] of [[2, 8.2], [12.4, 18.4]]) {
      const k = y < 10 ? 0.76 : 0.38;
      flat(out, 'brick', F, F.length * 0.24, F.length * 0.76, P + y, P + Y, k, rgb('b8705c'));
    }
  }
}

/** One of the old jujube trees on the walk. */
function tree(out, x, z, r, detail) {
  lathe(out, 'leaf', [x, z], [[P - 0.1, 0.45, 0.45], [P + 3, 0.35, 0.35]], 5, rgb('6d5840'), { capTop: false });
  const lumps = detail === 3 ? [[0, 0, 0, 1], [0.5, -0.3, 0.35, 0.62], [-0.5, -0.25, 0.3, 0.66], [0.1, -0.35, -0.55, 0.6], [-0.35, 0.25, -0.2, 0.6]] : [[0, 0, 0, 1], [0.4, -0.25, 0.4, 0.7]].slice(0, detail);
  for (const [a, h, b, k] of lumps) {
    const R = r * k,
      y = P + 2.4 + r * (0.75 + h * 0.6);
    const n = pick(detail, 4, 5, 6, 9);
    lathe(out, 'leaf', [x + a * r, z + b * r], [[y - R * 0.7, 0, 0], [y - R * 0.45, R * 0.75, R * 0.8], [y + R * 0.05, R, R * 0.95], [y + R * 0.5, R * 0.7, R * 0.72], [y + R * 0.75, 0, 0]], n, k > 0.65 ? LEAF : rgb('5d7a36'), { rotation: a * 3 });
  }
}

function ranges(out, detail) {
  const south = facade([-92, 89], [1, 0]),
    north = facade([86, -90.5], [-1, 0]);
  // Inside faces look at the pool: the south range faces -Z, the north one +Z.
  const S = facade([98, 89], [-1, 0]),
    N = facade([-100, -90.5], [1, 0]);
  void south;
  void north;
  range(out, S, 0, 93.5, 15.5, detail, { towers: [[4, 2.4], [48, 1]] });
  range(out, S, 114.5, 205, 15.5, detail, { towers: [[158, 1], [200, 2.4]] });
  range(out, N, 0, 82.5, 14, detail, { towers: [[4, 2.4], [42, 1]] });
  range(out, N, 103.5, 200, 14, detail, { towers: [[148, 1], [195, 2.4]] });
  clockGate(out, facade([-6.5, -90.5], [1, 0]), detail);
  clockGate(out, facade([-6.5, 89], [-1, 0]), detail);
  // The blocks at the two eastern corners, outside the walk.
  for (const [x0, z0, x1, z1, h] of [[99.8, -109.4, 117.6, -77.4, 10.4], [97.8, 81, 107.2, 104.4, 11]]) {
    box(out, 'plaster', [x0, -1.2, z0], [x1, P + h, z1], WHITE);
    for (const F of sides([[x0, z0], [x1, z0], [x1, z1], [x0, z1]])) {
      if (detail > 1) parapet(out, F, 0, F.length, P + h, 0.8, 0, detail, 9);
      const n = Math.round(F.length / 4.4);
      for (const y of [P + 1.2, P + 5.8])
        if (detail === 1) flat(out, 'dark', F, 1, F.length - 1, y, y + 1.6, 0.12, LOUVRE);
        else for (let i = 0; i < n; i++) flat(out, 'dark', F, (F.length * (i + 0.5)) / n - 0.6, (F.length * (i + 0.5)) / n + 0.6, y, y + 1.9, 0.07, WINDOW);
    }
  }
  // West ranges on either side of the court; both look along +X.
  range(out, facade([-84.5, -44], [0, -1]), 0, 46.4, 17, detail, { towers: [[22, 1]] });
  range(out, facade([-92, 89], [0, -1]), 0, 73, 14.5, detail, { towers: [[36, 1], [69, 2.4]] });
  // East side: veranda, gate, veranda; it looks along -X.
  const E = facade([88, -90.5], [0, 1]);
  veranda(out, E, 0.1, 84, 11, detail);
  veranda(out, E, 111, 179.4, 9, detail);
  eastGate(out, facade([88, 7], [0, 1]), detail);
}

function build(out, detail) {
  pool(out, detail);
  island(out, detail);
  sanctum(out, detail);
  ranges(out, detail);
  darshaniDeori(out, detail);
  akalTakht(out, detail);
  flags(out, detail);
  court(out, detail);
  for (const z of [-69.5, -27.5]) minaret(out, [112, z], detail);
  for (const [x, z, r] of [[-75, 17, 4.2], [-45, -82.5, 4.6], [73.5, -18, 5]]) tree(out, x, z, r, detail);
}

/** From kilometres away: the dark pool in its white frame, the gold block and the domes and towers. */
function skyline(out) {
  const b = (lo, hi, slot = 'plaster', color = WHITE) => box(out, slot, lo, hi, color);
  extrude(out, 'marble', COURT, -1.2, P, PAVE, { holes: [POOL] });
  quad4(out, 'water', [-79, WET, 79.5], [80, WET, 79.5], [80, WET, -79.5], [-79, WET, -79.5], WATER);
  extrude(out, 'marble', ISLAND, -0.4, D, PAVE);
  b([SHORE - 4, -0.4, -WAY], [-11.4, D, WAY], 'marble', PAVE);
  b([SHORE - 1, D + 3, -2.7], [-8, D + 3.6, 2.7], 'marble', CANVAS);
  extrude(out, 'marble', HALL, D - 0.4, Y1, WHITE, { top: false });
  extrude(out, 'gold', HALL, Y1, Y3, GOLD);
  extrude(out, 'gold', grown(HALL, 0.8), Y2 - 0.4, Y2, PALE_GOLD, { bottom: true });
  for (const s of [-1, 1]) {
    flat(out, 'dark', facade([s > 0 ? -7.1 : 7.7, s * 6.1], [s, 0]), 1, 13.8, Y1 + 1, Y1 + 2.3, 0.12, WINDOW);
    for (const x of [-6.1, 7.9]) lathe(out, 'gold', [x, s * 4.9], [[Y3 - 0.1, 1.1, 1.1], [Y4 + 1.6, 1.1, 1.1], [Y4 + 3.6, 0, 0]], 5, PALE_GOLD);
  }
  b([-4.4, Y3 - 0.1, -2.8], [1.2, D + 10.3, 2.8], 'gold', GOLD);
  dome(out, 'gold', [-1.6, 0], D + 10.3, 2.5, 3, 8, 0, PALE_GOLD);
  lathe(out, 'gold', [-1.6, 0], [[D + 13, 0.4, 0.4], [D + 15.7, 0, 0]], 3, PALE_GOLD);
  const T = P + 12.9;
  for (const [x0, z0, x1, z1] of [[-107, 92.6, 98, 104.5], [-102, -104.5, 100, -94], [-101.5, -92, -88, -30], [-106.5, 16, -95.5, 90]]) b([x0, -1.2, z0], [x1, T, z1]);
  for (const [x0, z0, x1, z1] of [[-92, 89, 98, 92.7], [-100, -94.1, 100, -90.5], [-88.1, -90.4, -84.5, -44], [-95.6, 16, -92, 89]]) b([x0, -1.2, z0], [x1, P + 5, z1]);
  b([88, -1.2, -90.4], [98, P + 5, 88.9]);
  for (const [z, s] of [[-90.5, 1], [89, -1]]) {
    b([-18, -1.2, s > 0 ? z - 15.4 : z + 1.4], [5, P + 14, s > 0 ? z - 1.4 : z + 15.4]);
    const at = [-6.5, z - s * 6.2];
    b([at[0] - 2.8, P + 13.9, at[1] - 2.8], [at[0] + 2.8, P + 23, at[1] + 2.8]);
    dome(out, 'plaster', at, P + 23, 3, 5, 6, 0, WHITE);
    lathe(out, 'gold', at, [[P + 27.8, 0.5, 0.5], [P + 31.5, 0, 0]], 3, GOLD);
    flat(out, 'dark', facade([at[0] - 2.8, at[1] + s * 2.8], [s, 0]), s > 0 ? 1.6 : -4, s > 0 ? 4 : -1.6, P + 20, P + 22.4, 0.12, WINDOW);
    for (const u of [-5.1, 5.1]) for (const d of [3]) lathe(out, 'plaster', [at[0] + u, z - s * d], [[P + 13.9, 2.2, 2.2], [P + 17.8, 2.2, 2.2], [P + 21, 0, 0]], 4, WHITE);
  }
  b([99.8, -1.2, -109.4], [117.6, P + 10.4, -77.4]);
  b([97.8, -1.2, 81], [107.2, P + 11, 104.4]);
  b([88, -1.2, 0], [102, P + 12, 14]);
  for (const z of [3, 7, 11]) lathe(out, 'plaster', [90.5, z], [[P + 12, 1.4, 1.4], [P + 14, 1.4, 1.4], [P + 16, 0, 0]], 4, WHITE);
  b([-83.2, -1.2, -11.2], [-70, P + 10.6, 11.2]);
  b([-81.5, P + 10.5, -8], [-71.5, P + 13.6, 8]);
  b([-142, -1.2, -19], [-119, P + 9.6, 5]);
  b([-137, P + 9.5, -17], [-120, P + 13.4, 3], 'marble', WHITE);
  b([-132, P + 13.3, -11], [-124, P + 17.2, -3], 'marble', WHITE);
  dome(out, 'gold', [-128, -7], P + 17.2, 3.7, 5.8, 8, 0, PALE_GOLD);
  lathe(out, 'gold', [-128, -7], [[P + 22.6, 0.6, 0.6], [P + 26.5, 0, 0]], 3, PALE_GOLD);
  b([-164.5, -1.2, -41], [-151, P + 9, 24]);
  b([-164.5, -1.2, 23.9], [-107, P + 9, 36]);
  b([-111, -1.2, -44], [-84, P + 11, -23]);
  for (const [x, gold] of [[-131.5, true], [-115, false]]) {
    tower(out, 'marble', [x, -50], 6.4, 5, -1.2, P + 8, WHITE);
    dome(out, gold ? 'gold' : 'plaster', [x, -50], P + 8, 3.6, 5, 5, 0, gold ? PALE_GOLD : WHITE);
  }
  for (const [z, h] of [[-17.5, 33], [-21.5, 30]]) lathe(out, 'leaf', [-106.5, z], [[P, 0.4, 0.4], [h, 0.3, 0.3]], 3, SAFFRON);
  for (const z of [-69.5, -27.5]) {
    lathe(out, 'brick', [112, z], [[-1.2, 3.2, 3.2], [P + 19.6, 2.8, 2.8]], 5, BRICK, { capTop: false });
    lathe(out, 'plaster', [112, z], [[P + 19.6, 3.6, 3.6], [P + 25.8, 2.6, 2.6], [P + 31.5, 0, 0]], 5, WHITE, { capBottom: true });
  }
  for (const [x, z, r] of [[-75, 17, 4.2], [-45, -82.5, 4.6], [73.5, -18, 5]]) lathe(out, 'leaf', [x, z], [[P + 1.5, 0.5, 0.5], [P + 4, r, r], [P + 8.5, 0, 0]], 5, LEAF);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles, open: [], ground: ['water'] }), {
    over: ['water', 'marble', 'plaster', 'brick', 'leaf', 'gold', 'dark'],
  });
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
