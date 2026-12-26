/**
 * Honolulu Museum of Art, 1927 (Bertram Goodhue and Hardie Phillip): white plastered galleries under high
 * tiled roofs, laid round open courts, with a wide lanai of square piers on the street. Behind the lanai a
 * flight of steps leads through to the central court, which ends in a tall wall with a round-headed niche.
 *
 * Frame (footprint.json): origin near the middle of the mapped plan, +Z to Beretania Street and Thomas
 * Square, +X to the east; Y = 0 is the ground at the anchor. The site falls 3 m to the street, so the walls
 * go down 3 m below it. Outer walls and courts follow the mapped outline and its holes. The lanai, its eaves
 * and the ridge behind are scaled from a photograph taken on the lawn, the niche wall from one taken in
 * the court; the ranges behind them are estimated as simple hipped roofs on the mapped plan.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, fbox, lathe, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.82 },
  floor: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const WHITE = rgb('e6e2d6'),
  SHADE = rgb('cfc9bb'),
  STONE = rgb('cdbda4'),
  STEP = rgb('b3a08c'),
  TILE = rgb('655e58'),
  PALE = rgb('8c857e'),
  RIDGE = rgb('514b47'),
  FASCIA = rgb('4b453f'),
  DARK = rgb('2c2b2b'),
  GLASS = rgb('39434a'),
  WOOD = rgb('5b4a3d'),
  LAWN = rgb('7d8b58'),
  PAVE = rgb('a79c8c'),
  TEAL = rgb('4f8f87'),
  GRANITE = rgb('b9b7ae'),
  UPPER = rgb('d2cdc4'), // the bare entrance piers, warmer below
  LOWER = rgb('cab8a8');

const pick = (detail, ...values) => values[detail];
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const box = (out, slot, x0, x1, z0, z1, y0, y1, color, options = { bottom: false }) =>
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, options);
const slab = (out, slot, x0, x1, z0, z1, y, color) => quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

const LOW = 3; // eaves of the lanais and the single-storey ranges
const FRONT = -1.65; // the lawn at the entrance
const COURT = -0.3; // floor of the three southern courts
const FOOT = -3.2;
const AXIS = -3.6; // middle of the entrance front

/** A raised course of tiles from P to Q. */
function course(out, P, Q, w, h, color) {
  const dx = Q[0] - P[0],
    dz = Q[2] - P[2],
    l = Math.hypot(dx, dz) || 1,
    n = [(-dz / l) * w, (dx / l) * w],
    L = (R, s, k) => [R[0] + s * n[0], R[1] + k, R[2] + s * n[1]];
  quad4(out, 'tile', L(P, 1, 0), L(Q, 1, 0), L(Q, 0, h), L(P, 0, h), color);
  quad4(out, 'tile', L(Q, -1, 0), L(P, -1, 0), L(P, 0, h), L(Q, 0, h), color);
}
/** A hipped tile roof over a rectangle: eaves at y, rising `pitch` per metre, `over` past the walls. */
function hip(out, [x0, x1, z0, z1], y, pitch, over, detail, tiles = 0) {
  const a = x0 - over,
    b = x1 + over,
    c = z0 - over,
    d = z1 + over,
    along = b - a > d - c,
    half = Math.min(b - a, d - c) / 2,
    top = y + half * pitch,
    m = along ? (c + d) / 2 : (a + b) / 2,
    p = along ? [a + half, top, m] : [m, top, c + half],
    q = along ? [b - half, top, m] : [m, top, d - half],
    A = [a, y, d],
    B = [b, y, d],
    C = [b, y, c],
    D = [a, y, c];
  if (along) {
    quad4(out, 'tile', A, B, q, p, TILE);
    quad4(out, 'tile', C, D, p, q, TILE);
    tri(out, 'tile', B, C, q, TILE);
    tri(out, 'tile', D, A, p, TILE);
  } else {
    quad4(out, 'tile', B, C, p, q, TILE);
    quad4(out, 'tile', D, A, q, p, TILE);
    tri(out, 'tile', A, B, q, TILE);
    tri(out, 'tile', C, D, p, TILE);
  }
  if (detail === 0) return;
  // Soffit, pale under a dark gutter.
  if (detail > 1) box(out, 'plaster', a + 0.14, b - 0.14, c + 0.14, d - 0.14, y - 0.17, y - 0.02, WHITE, { bottom: true });
  box(out, 'paint', a + 0.03, b - 0.03, c + 0.03, d - 0.03, y - 0.14, y - 0.01, FASCIA, { bottom: true });
  if (detail < 2) return;
  course(out, p, q, 0.17, 0.2, RIDGE);
  for (const [P, Q] of [[A, along ? p : q], [B, q], [C, along ? q : p], [D, p]]) course(out, P, Q, 0.16, 0.16, RIDGE);
  if (detail < 3 || !tiles || !along) return;
  // Rows of pan tiles down the slope to the street.
  const n = Math.round((b - a) / tiles);
  for (let i = 1; i < n; i++) {
    const x = a + ((b - a) * i) / n,
      k = Math.min(1, (x - a) / half, (b - x) / half);
    course(out, [x, y, d], [x, y + half * pitch * k, d - half * k], 0.1, 0.1, i % 3 === 1 ? PALE : i % 3 ? TILE : RIDGE);
  }
}
/** Open tilework as a dark field with a lattice of bars. */
function lattice(out, F, u0, u1, y0, y1, detail) {
  if (detail < 1) return;
  pane(out, 'glass', F, u0, u1, y0, y1, 0.02, DARK);
  if (detail < 3) return;
  const w = u1 - u0,
    h = y1 - y0,
    bar = (a, b, c, d) => {
      const l = Math.hypot(c - a, d - b),
        nx = (-(d - b) / l) * 0.03,
        ny = ((c - a) / l) * 0.03;
      quad4(out, 'plaster', F.P(a - nx, b - ny, 0.05), F.P(c - nx, d - ny, 0.05), F.P(c + nx, d + ny, 0.05), F.P(a + nx, b + ny, 0.05), WHITE);
    };
  const rows = Math.max(2, Math.round(h / 0.32));
  for (let i = 0; i <= rows; i++) bar(u0, y0 + (h * i) / rows, u1, y0 + (h * i) / rows);
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < 2; j++) {
      const ya = y0 + (h * i) / rows,
        yb = y0 + (h * (i + 1)) / rows,
        ua = u0 + (w * j) / 2,
        ub = ua + w / 2;
      bar(ua, ya, (ua + ub) / 2, yb);
      bar((ua + ub) / 2, yb, ub, ya);
    }
}
/** A round-headed doorway: dark opening in a stone frame. */
function doorway(out, F, u, y, r, spring, detail) {
  if (detail < 1) return;
  const head = roundArch(r, pick(detail, 3, 4, 8, 12)),
    ring = [[-r, 0], [r, 0], ...head.slice().reverse().map(([a, h]) => [a, spring + h])];
  fan(out, 'glass', ring.map(([a, h]) => F.P(u + a, y + h, 0.03)), DARK);
  if (detail < 2) return;
  const R = r + 0.22;
  for (const s of [-1, 1]) pane(out, 'stone', F, u + (s < 0 ? -R : r), u + (s < 0 ? -r : R), y, y + spring, 0.05, STONE);
  for (let i = 0; i + 1 < head.length; i++) {
    const [a, h] = head[i],
      [b, g] = head[i + 1],
      k = R / r;
    quad4(out, 'stone', F.P(u + a, y + spring + h, 0.05), F.P(u + b, y + spring + g, 0.05), F.P(u + b * k, y + spring + g * k, 0.05), F.P(u + a * k, y + spring + h * k, 0.05), STONE);
  }
  if (detail === 3) for (let i = -2; i <= 2; i++) {
    const a = (i * r) / 3;
    pane(out, 'paint', F, u + a - 0.02, u + a + 0.02, y, y + spring + Math.sqrt(r * r - a * a), 0.06, FASCIA);
  }
}
/** A plain window with a stone sill and wooden bars. */
function sash(out, F, u, y, w, h, detail) {
  if (detail < 1) return;
  pane(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.03, GLASS);
  if (detail < 2) return;
  fbox(out, 'stone', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y - 0.14, y, 0, 0.12, STONE);
  for (const s of [-1, 1]) pane(out, 'paint', F, u + (s * w) / 2 - 0.05, u + (s * w) / 2 + 0.05, y, y + h, 0.06, WOOD);
  pane(out, 'paint', F, u - w / 2, u + w / 2, y + h - 0.08, y + h, 0.06, WOOD);
  if (detail < 3) return;
  pane(out, 'paint', F, u - 0.03, u + 0.03, y, y + h, 0.05, WOOD);
  for (const k of [1 / 3, 2 / 3]) pane(out, 'paint', F, u - w / 2, u + w / 2, y + h * k - 0.025, y + h * k + 0.025, 0.05, WOOD);
}
/** A pier with a flared cap; F gives its place, u its middle, w its width and `deep` its depth. The base is as
 * high above y0 as `base` says; `below` colours the shaft up to a height, for the entrance's two-toned pair. */
function pier(out, F, u, w, y0, y1, d, detail, { slot = 'plaster', color = WHITE, deep = w, base = 0.55, trim = color, below } = {}) {
  const h = w / 2,
    cap = detail > 1 ? 0.42 : 0,
    shaft = below ? below[0] : y0;
  if (below) fbox(out, slot, F, u - h, u + h, y0, shaft, d - deep, d, below[1]);
  fbox(out, slot, F, u - h, u + h, shaft, y1 - cap, d - deep, d, color);
  if (detail < 2) return;
  if (!below) fbox(out, slot, F, u - h - 0.05, u + h + 0.05, y0, y0 + base, d - deep - 0.05, d + 0.05, trim);
  // The cap flares to the beam in two steps.
  const ring = (y, o) => [F.P(u - h - o, y, d + o), F.P(u + h + o, y, d + o), F.P(u + h + o, y, d - deep - o), F.P(u - h - o, y, d - deep - o)],
    k0 = below ? 0.05 : 0.13,
    levels = [ring(y1 - 0.42, 0.02), ring(y1 - 0.2, k0), ring(y1, k0)];
  for (let i = 0; i < 2; i++) for (let k = 0; k < 4; k++) quad4(out, slot, levels[i][k], levels[i][(k + 1) % 4], levels[i + 1][(k + 1) % 4], levels[i + 1][k], trim);
}
/** Letters of the name as plain strokes on a face. */
function lettering(out, F, mid, y, size) {
  const O = [[0.08, 0.5, 0.2, 0.93], [0.2, 0.93, 0.5, 0.93], [0.5, 0.93, 0.62, 0.5], [0.62, 0.5, 0.5, 0.05], [0.5, 0.05, 0.2, 0.05], [0.2, 0.05, 0.08, 0.5]],
    o = [[0.06, 0.32, 0.23, 0.62], [0.23, 0.62, 0.4, 0.32], [0.4, 0.32, 0.23, 0.03], [0.23, 0.03, 0.06, 0.32]],
    u = [[0.07, 0.62, 0.09, 0.05], [0.09, 0.05, 0.36, 0.05], [0.38, 0.62, 0.38, 0]],
    G = {
      O,
      o,
      u,
      H: [[0.08, 0, 0.08, 1], [0.56, 0, 0.56, 1], [0.08, 0.52, 0.56, 0.52]],
      n: [[0.07, 0, 0.07, 0.62], [0.07, 0.58, 0.36, 0.58], [0.38, 0.58, 0.38, 0]],
      l: [[0.08, 0, 0.08, 1]],
      M: [[0.07, 0, 0.1, 1], [0.1, 1, 0.38, 0.1], [0.38, 0.1, 0.66, 1], [0.66, 1, 0.69, 0]],
      s: [[0.34, 0.58, 0.08, 0.5], [0.08, 0.5, 0.34, 0.16], [0.34, 0.16, 0.06, 0.05]],
      e: [[0.08, 0.34, 0.4, 0.34], [0.4, 0.34, 0.24, 0.62], [0.24, 0.62, 0.08, 0.34], [0.08, 0.34, 0.14, 0.06], [0.14, 0.06, 0.4, 0.08]],
      m: [[0.07, 0, 0.07, 0.62], [0.07, 0.58, 0.62, 0.58], [0.35, 0.58, 0.35, 0], [0.63, 0.6, 0.63, 0]],
      f: [[0.12, 0, 0.12, 0.95], [0.12, 0.95, 0.3, 0.97], [0, 0.6, 0.28, 0.6]],
      A: [[0.03, 0, 0.32, 1], [0.32, 1, 0.61, 0], [0.14, 0.34, 0.5, 0.34]],
      r: [[0.07, 0, 0.07, 0.62], [0.07, 0.5, 0.28, 0.62]],
      t: [[0.12, 0.85, 0.12, 0.05], [0, 0.6, 0.26, 0.6]],
    },
    W = { H: 0.7, o: 0.5, n: 0.5, l: 0.2, u: 0.5, M: 0.8, s: 0.44, e: 0.5, m: 0.74, f: 0.32, A: 0.68, r: 0.32, t: 0.3, ' ': 0.3 },
    text = [...'Honolulu Museum of Art'];
  let at = mid - (text.reduce((s, c) => s + W[c], 0) * size) / 2;
  for (const c of text) {
    for (const [a, b, e, f] of G[c] ?? []) {
      const p = [at + a * size, y + b * size],
        q = [at + e * size, y + f * size],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = [(-(q[1] - p[1]) / l) * 0.035, ((q[0] - p[0]) / l) * 0.035];
      quad4(out, 'paint', F.P(p[0] - n[0], p[1] - n[1], 0.05), F.P(q[0] - n[0], q[1] - n[1], 0.05), F.P(q[0] + n[0], q[1] + n[1], 0.05), F.P(p[0] + n[0], p[1] + n[1], 0.05), DARK);
    }
    at += W[c] * size;
  }
}
/** One of the pair of stone lions, standing on a low plinth and looking to the street. */
function lion(out, x, z, detail) {
  if (detail < 2) return;
  const y = FRONT,
    b = (z0, z1, w, y0, y1, color = GRANITE) => box(out, 'floor', x - w, x + w, z + z0, z + z1, y + y0, y + y1, color);
  b(-1, 0.95, 0.38, -0.3, 0.16, PAVE);
  if (detail < 3) {
    b(-0.75, 0.6, 0.22, 0.6, 1.15);
    b(0.25, 0.85, 0.24, 0.95, 1.6);
    for (const u of [-0.7, 0.35]) b(u, u + 0.22, 0.22, 0.16, 0.62);
    return;
  }
  const n = 8,
    lump = (cz, cy, rz, ry, rx) =>
      lathe(out, 'floor', [x, z + cz], [[y + cy - ry, 0.02, 0.02], [y + cy - ry * 0.7, rx * 0.72, rz * 0.72], [y + cy, rx, rz], [y + cy + ry * 0.7, rx * 0.72, rz * 0.72], [y + cy + ry, 0.02, 0.02]], n, GRANITE);
  lump(-0.2, 0.88, 0.62, 0.32, 0.25);
  lump(0.3, 1.02, 0.36, 0.42, 0.29);
  lump(0.55, 1.36, 0.32, 0.36, 0.28);
  lump(0.82, 1.38, 0.2, 0.18, 0.17);
  for (const u of [-0.62, 0.36]) for (const w of [-0.15, 0.15]) {
    lathe(out, 'floor', [x + w, z + u], [[y + 0.16, 0.12, 0.12], [y + 0.24, 0.08, 0.08], [y + 0.8, 0.12, 0.12]], 6, GRANITE);
  }
}

// ------------------------------------------------------------------ the parts
/** Entrance front: solid ends, seven bays between square piers, steps through to the court. */
function front(out, detail) {
  const x0 = -27,
    x1 = 19.8,
    face = 42.1, // front of the piers
    back = 37.9, // wall behind the lanai
    rear = 29.9, // wall towards the court
    floor = FRONT + 0.32,
    lintel = 2,
    half = 15.1,
    way = 1.75;
  const F = wallFace([AXIS - 23.4, face], [AXIS + 23.4, face]),
    u = (x) => x - (AXIS - 23.4);
  // Solid ends reach the front; the galleries behind stand on both sides of the passage.
  box(out, 'plaster', x0 + 0.4, AXIS - half, rear, face, FOOT, LOW, WHITE);
  box(out, 'plaster', AXIS + half, x1 - 0.4, rear, face, FOOT, LOW, WHITE);
  box(out, 'plaster', AXIS - half, AXIS - way, rear, back, FOOT, LOW, WHITE);
  box(out, 'plaster', AXIS + way, AXIS + half, rear, back, FOOT, LOW, WHITE);
  box(out, 'plaster', AXIS - way, AXIS + way, rear, back, 2.3, LOW, WHITE, { bottom: true });
  // Lanai floor and the two steps before it, which stand back between the piers.
  box(out, 'floor', AXIS - half, AXIS + half, back, face - 0.5, FOOT, floor, STEP);
  if (detail > 0) box(out, 'floor', AXIS - half, AXIS + half, face - 0.5, face - 0.15, FOOT, FRONT + 0.16, STEP);
  // Beam over the piers and the ceiling.
  box(out, 'plaster', AXIS - half, AXIS + half, face - 0.75, face - 0.08, lintel, LOW, WHITE, { bottom: true });
  // Passage floor, with the flight up to the level of the courts.
  const steps = pick(detail, 1, 3, 8, 8),
    rise = COURT - floor;
  for (let i = 0; i < steps; i++) box(out, 'floor', AXIS - way, AXIS + way, rear, back - 0.6 - (i * 2.6) / steps, i ? floor + (rise * i) / steps : FOOT, floor + (rise * (i + 1)) / steps, STEP);
  if (detail > 1) for (const s of [-1, 1]) {
    const x = AXIS + s * 0.02;
    if (s > 0) continue;
    box(out, 'paint', x - 0.03, x + 0.03, back - 0.7, back - 0.64, floor, floor + 1, DARK);
    quad4(out, 'paint', [x, floor + 0.98, back - 0.66], [x, COURT + 0.98, back - 3.2], [x, COURT + 0.92, back - 3.2], [x, floor + 0.92, back - 0.66], DARK);
    quad4(out, 'paint', [x + 0.02, floor + 0.92, back - 0.66], [x + 0.02, COURT + 0.92, back - 3.2], [x + 0.02, COURT + 0.98, back - 3.2], [x + 0.02, floor + 0.98, back - 0.66], DARK);
  }
  // Piers: the middle pair is broad and of bare stone, the others slender, square and plastered.
  const at = [2.65, 7.3, 11.45];
  for (const s of [-1, 1]) at.forEach((k, i) => {
    if (i === 0) pier(out, F, u(AXIS + s * k), 1.5, FRONT - 0.6, lintel, 0, detail, { deep: 0.75, color: UPPER, below: [FRONT + 1.15, LOWER] });
    else pier(out, F, u(AXIS + s * k), 0.65, FRONT - 0.6, lintel, 0, detail, { base: 1.12 });
  });
  const B = wallFace([AXIS - 23.4, back], [AXIS + 23.4, back]);
  for (const s of [-1, 1]) {
    lattice(out, B, u(AXIS + s * 4.9) - 0.45, u(AXIS + s * 4.9) + 0.45, 0.1, 1.45, detail);
    // Stone benches along the back wall.
    if (detail > 1) for (const k of [5.2, 8.9, 12.6]) {
      const m = u(AXIS + s * k);
      fbox(out, 'floor', B, m - 1.35, m + 1.35, floor + 0.4, floor + 0.52, 0.12, 0.62, STEP, { bottom: true });
      for (const e of [-1.05, 0, 1.05]) fbox(out, 'floor', B, m + e - 0.12, m + e + 0.12, floor, floor + 0.4, 0.18, 0.56, STEP);
    }
    if (detail > 1) fbox(out, 'stone', B, u(AXIS + s * 8.4) - 6.6, u(AXIS + s * 8.4) + 6.6, floor, floor + 0.3, 0, 0.05, STEP);
    // Small vents high in the solid ends.
    if (detail > 1) for (const k of [17.5, 21]) pane(out, 'glass', F, u(AXIS + s * k) - 0.35, u(AXIS + s * k) + 0.35, 2.1, 2.45, 0.02, DARK);
    lion(out, AXIS + s * 2.3, face + 3.1, detail);
  }
  if (detail > 1) {
    const S = wallFace([AXIS - 23.4, face - 0.08], [AXIS + 23.4, face - 0.08]);
    if (detail === 3) lettering(out, S, u(AXIS), lintel + 0.28, 0.5);
    else pane(out, 'paint', S, u(AXIS) - 2.6, u(AXIS) + 2.6, lintel + 0.34, lintel + 0.52, 0.04, rgb('8f8b83'));
  }
  hip(out, [x0, x1, 26, 42.5], LOW, 0.68, 0.3, detail, 0.62);
}

/** Lanai along one side of a court: piers and beam at the roof edge (F), a floor behind. */
function lanai(out, F, depth, detail, { floor = COURT, bays, door = true }) {
  const L = F.length,
    n = bays ?? Math.max(2, Math.round(L / 4.3));
  fbox(out, 'floor', F, -depth, L + depth, FOOT, floor, -depth, 0, STEP);
  if (detail === 0) return;
  fbox(out, 'plaster', F, -0.3, L + 0.3, LOW - 0.75, LOW - 0.1, -1.05, -0.35, WHITE, { bottom: true });
  for (let i = 0; i <= n; i++) pier(out, F, Math.min(L - 0.2, Math.max(0.2, (L * i) / n)), 0.75, floor - 0.1, LOW - 0.75, -0.32, detail, { slot: 'stone', color: STONE });
  if (!door) return;
  const B = { ...F, P: (u, y, d) => F.P(u, y, d - depth + 0.02) };
  doorway(out, B, L / 2, floor, 0.95, 1.5, detail);
}

function courts(out, detail) {
  // Central court.
  const C = [-8.7, 8.3, 13, 26];
  box(out, 'floor', C[0] - 0.2, C[1] + 0.2, C[2] - 0.2, C[3] + 0.2, FOOT, COURT - 0.05, PAVE);
  if (detail > 0) slab(out, 'paint', C[0] + 1.6, C[1] - 1.6, C[2] + 2.6, C[3] - 1.6, COURT, LAWN);
  // Galleries rise on both sides; lean-to roofs over the lanais before them.
  for (const s of [-1, 1]) {
    const inner = s < 0 ? -12.6 : 12.2,
      outer = s < 0 ? -21.8 : 23.4,
      x0 = Math.min(inner, outer),
      x1 = Math.max(inner, outer),
      edge = s < 0 ? C[0] : C[1],
      far = s < 0 ? -25.7 : 27.3;
    box(out, 'plaster', x0, x1, 5, 30, FOOT, 7.5, WHITE);
    hip(out, [x0, x1, 5, 30], 7.5, 0.55, 0.5, detail);
    // Lean-tos: towards the central court, and towards the side court.
    quad4(out, 'tile', [inner, 5, 9.1], [inner, 5, 30], [edge, LOW, 30], [edge, LOW, 13], TILE);
    quad4(out, 'tile', [outer, 5, 30], [outer, 5, 9.1], [far, LOW, 9.1], [far, LOW, 30], TILE);
    const F = s < 0 ? wallFace([edge, 26], [edge, 13]) : wallFace([edge, 13], [edge, 26]),
      G = s < 0 ? wallFace([far, 14.7], [far, 23.7]) : wallFace([far, 23.5], [far, 13.4]),
      // The gallery walls above the lean-tos, seen from the court.
      H = s < 0 ? wallFace([inner, 26], [inner, 9.1]) : wallFace([inner, 9.1], [inner, 26]);
    lanai(out, F, 3.9, detail, { bays: 3 });
    lanai(out, G, 3.9, detail, { bays: 2 });
    for (const k of [0.25, 0.5, 0.75]) if (detail > 1) sash(out, H, H.length * k, 5.6, 1.1, 1.2, detail);
  }
  // North side: the tall wall with its niche between two lower lean-tos.
  const top = COURT + 8.5,
    z = 13.2;
  for (const s of [-1, 1]) {
    const inner = s < 0 ? -5.4 : 5,
      outer = s < 0 ? -12.6 : 12.2,
      edge = s < 0 ? C[0] : C[1];
    // High garden wall with a tiled coping and a six-sided opening.
    box(out, 'plaster', Math.min(inner, outer), Math.max(inner, outer), 8.7, 9.1, FOOT, 7.4, WHITE);
    quad4(out, 'tile', [Math.min(inner, outer), 7.4, 9.35], [Math.max(inner, outer), 7.4, 9.35], [Math.max(inner, outer), 7.75, 8.9], [Math.min(inner, outer), 7.75, 8.9], TILE);
    quad4(out, 'tile', [Math.max(inner, outer), 7.4, 8.45], [Math.min(inner, outer), 7.4, 8.45], [Math.min(inner, outer), 7.75, 8.9], [Math.max(inner, outer), 7.75, 8.9], TILE);
    const W = wallFace([Math.min(inner, outer), 9.1], [Math.max(inner, outer), 9.1]);
    if (detail > 1) fan(out, 'glass', [90, 150, 210, 270, 330, 30].map((a) => W.P(3.6 + 0.5 * Math.cos((a * Math.PI) / 180), 6.2 + 0.58 * Math.sin((a * Math.PI) / 180), 0.03)), rgb('8fa3ad'));
    quad4(out, 'tile', [edge, LOW, 13], [inner, LOW, 13], [inner, 5, 9.1], [outer, 5, 9.1], TILE);
    box(out, 'floor', Math.min(inner, outer), Math.max(inner, outer), 9.1, 13, FOOT, COURT, STEP);
  }
  const N = wallFace([-5.4, z], [5, z]),
    r = 2.75,
    mid = 5.2,
    spring = COURT + 4.35,
    n = pick(detail, 6, 10, 16, 24),
    arch = roundArch(r, n);
  // Pylons.
  for (const [a, b] of [[0, 2.05], [8.35, 10.4]]) {
    fbox(out, 'plaster', N, a, b, FOOT, top, -4.2, 0.3, WHITE);
    if (detail > 0) {
      const m = (a + b) / 2,
        P = { ...N, P: (u, y, d) => N.P(u, y, d + 0.3) };
      // Panels of coloured tiles and pierced vents.
      if (detail > 1) for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) {
        // Patterned squares in the corners and the middle, plain tiles between.
        const c = i === 1 ? j === 2 : j % 4 === 0;
        pane(out, 'paint', P, m - 0.44 + i * 0.3, m - 0.44 + i * 0.3 + 0.28, COURT + 5.7 + j * 0.285, COURT + 5.7 + j * 0.285 + 0.27, 0.03, c ? TEAL : rgb('cbc6ae'));
      }
      else pane(out, 'paint', P, m - 0.44, m + 0.44, COURT + 5.7, COURT + 7.1, 0.03, TEAL);
      lattice(out, P, m - 0.35, m + 0.35, COURT + 1.3, COURT + 2.2, detail);
    }
  }
  // Wall round the niche, its soffit and its back.
  for (const [a, b] of [[2.05, mid - r], [mid + r, 8.35]]) pane(out, 'plaster', N, a, b, FOOT, top, 0, WHITE);
  for (let i = 0; i < n; i++) {
    const [a, h] = arch[i],
      [b, g] = arch[i + 1];
    quad4(out, 'plaster', N.P(mid + a, spring + h, 0), N.P(mid + b, spring + g, 0), N.P(mid + b, top, 0), N.P(mid + a, top, 0), WHITE);
    quad4(out, 'plaster', N.P(mid + b, spring + g, 0), N.P(mid + a, spring + h, 0), N.P(mid + a, spring + h, -2.2), N.P(mid + b, spring + g, -2.2), SHADE);
  }
  for (const s of [-1, 1]) quad4(out, 'plaster', N.P(mid + s * r, FOOT, s * -1.1 - 1.1), N.P(mid + s * r, FOOT, s * 1.1 - 1.1), N.P(mid + s * r, spring, s * 1.1 - 1.1), N.P(mid + s * r, spring, s * -1.1 - 1.1), SHADE);
  fbox(out, 'plaster', N, 2.05, 8.35, FOOT, top, -4.2, -2.2, SHADE);
  quad4(out, 'plaster', N.P(2.05, top, 0), N.P(8.35, top, 0), N.P(8.35, top, -2.2), N.P(2.05, top, -2.2), WHITE);
  fbox(out, 'floor', N, 2.05, 8.35, FOOT, COURT + 0.75, -2.3, -0.02, STEP);
  if (detail > 0) pane(out, 'glass', { ...N, P: (u, y, d) => N.P(u, y, d - 2.2) }, mid - 0.4, mid + 0.4, COURT + 0.75, COURT + 2.4, 0.03, DARK);

  // The side courts.
  for (const [x0, x1, z0, z1] of [[-40.1, -25.7, 14.7, 23.7], [27.3, 34.5, 13.4, 23.5]]) {
    box(out, 'floor', x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2, FOOT, COURT - 0.05, PAVE);
    if (detail > 1) {
      slab(out, 'paint', x0 + 1.4, (x0 + x1) / 2 - 0.8, z0 + 1.4, z1 - 1.4, COURT, LAWN);
      slab(out, 'paint', (x0 + x1) / 2 + 0.8, x1 - 1.4, z0 + 1.4, z1 - 1.4, COURT, LAWN);
    }
  }
}

/** The single-storey ranges round the side courts, and those behind. */
function ranges(out, detail) {
  // [walls], eaves, pitch, [roof rectangle]
  const list = [
    // West of the entrance: round the west court.
    [[-54.2, -21.8, 26.6, 32], LOW, 0.62, [-54.6, -16, 23.7, 32.4]],
    [[-54.2, -43, 3.2, 32], LOW, 0.6, [-54.6, -40.1, 2.8, 32.4]],
    [[-54.2, -21.8, 3.2, 11.8], LOW, 0.62, [-54.6, -16, 1.4, 14.7]],
    // East: round the east court.
    [[12.2, 47.2, 26.2, 30.4], LOW, 0.62, [14, 47.6, 23.5, 30.8]],
    [[37.2, 47.2, 3, 30.4], LOW, 0.6, [34.5, 47.6, 2.6, 30.8]],
    [[12.8, 47.2, 3, 10.6], LOW, 0.62, [14, 47.6, 2.6, 13.4]],
    // Behind the niche wall.
    [[-13.2, 12.2, -5.1, 8.7], 3.6, 0.55, [-13.6, 12.6, -5.5, 8.6]],
    [[-13.3, -9.8, -14, -3], 3.6, 0.55, [-13.6, -9.5, -16, -2]],
    // North range with the theatre, and its arm to the east.
    [[-16.7, 47.8, -30.8, -12.5], 6, 0.5, [-17.1, 48.1, -31.1, -12.1]],
    [[40, 63.3, -30.8, -20.6], 5.2, 0.55, [36, 63.6, -31.1, -20.3]],
    [[41.8, 47.8, -14, 4], 4.4, 0.55, [41.5, 48.1, -16, 6]],
    // The two-storey pavilion on the east side.
    [[42, 62, -1.8, 14.4], 7.6, 0.5, [41.6, 62.4, -2.1, 14.8]],
    // North-west wing.
    [[-67.6, -54.4, -31.7, 2.4], 6.6, 0.52, [-68, -54, -32, 2.8]],
    [[-58, -37.8, -31.7, -18.4], 6.6, 0.52, [-61, -37.5, -32, -18]],
    [[-42, -17, -26, -12.1], 6, 0.52, [-46, -16, -26.3, -11.7]],
    [[-37, -25.6, -16, 4], 5.2, 0.52, [-37.4, -25.3, -19, 6]],
  ];
  for (const [[x0, x1, z0, z1], eave, pitch, roof] of list) {
    box(out, 'plaster', x0, x1, z0, z1, FOOT, eave, WHITE);
    hip(out, roof, eave, pitch, 0.1, detail);
  }
  // A flat roof closes the corner between the ranges of the north-west wing.
  box(out, 'plaster', -55, -36, -19, 3, FOOT, 4.4, WHITE);
  slab(out, 'floor', -54.4, -37, -18.4, 2.6, 4.42, PAVE);
  if (detail > 0) {
    // Lanais open the inner ranges to the west and east courts.
    lanai(out, wallFace([-25.7, 23.7], [-40.1, 23.7]), 2.9, detail, { bays: 4 });
    lanai(out, wallFace([-40.1, 14.7], [-25.7, 14.7]), 2.9, detail, { bays: 4 });
    lanai(out, wallFace([-40.1, 23.7], [-40.1, 14.7]), 2.9, detail, { bays: 3 });
    lanai(out, wallFace([34.5, 23.5], [27.3, 23.5]), 2.7, detail, { bays: 2 });
    lanai(out, wallFace([27.3, 13.4], [34.5, 13.4]), 2.8, detail, { bays: 2 });
    lanai(out, wallFace([34.5, 13.4], [34.5, 23.5]), 2.7, detail, { bays: 2 });
  }
  // Openings: the street sides are almost blank, the back has rooms with windows.
  const S = wallFace([-54.2, 32], [-27, 32]),
    E = wallFace([19.8, 30.4], [47.2, 30.4]);
  for (const u of [5, 13.6, 22]) lattice(out, S, u - 0.45, u + 0.45, 0.4, 1.7, detail);
  for (const u of [5, 13.6, 22]) lattice(out, E, u - 0.45, u + 0.45, 0.4, 1.7, detail);
  doorway(out, wallFace([-54.2, 3.2], [-54.2, 32]), 14.4, FRONT + 0.8, 0.95, 1.6, detail);
  for (const [a, b, n, y, upper] of [
    [[-67.6, 2.4], [-54.4, 2.4], 3, 1.2, 3.3],
    [[-67.6, -31.7], [-67.6, 2.4], 8, 2.3, 2.6],
    [[-37.8, -31.7], [-67.6, -31.7], 7, 2.3, 2.6],
    [[47.8, -30.8], [-16.7, -30.8], 12, 2.8, 0],
    [[63.3, -20.6], [63.3, -30.8], 3, 2.4, 0],
    [[47.8, -20.6], [63.3, -20.6], 4, 2.4, 0],
    [[42, 14.4], [62, 14.4], 5, 0.4, 3.4],
    [[62, 14.4], [62, -1.8], 4, 0.6, 3.2],
    [[47.2, 30.4], [47.2, 14.8], 3, 0.2, 0],
  ]) {
    const F = wallFace(a, b);
    for (let i = 0; i < n; i++) {
      const u = (F.length * (i + 0.5)) / n;
      sash(out, F, u, y, 1.3, 1.7, detail);
      if (upper) sash(out, F, u, y + upper, 1.3, 1.2, detail);
    }
  }
}

function build(out, detail) {
  front(out, detail);
  courts(out, detail);
  ranges(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['floor', 'plaster', 'stone', 'tile', 'glass', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
