/**
 * Governor's Palace in Williamsburg, Virginia: the residence of the royal governors, begun in 1706, burned
 * in 1781 and rebuilt on its foundations in 1931 to 1934. A tall brick house under a steep slate roof with
 * dormers, a balustraded deck, two great chimneys and a six-sided cupola; the gabled ballroom wing behind it;
 * two brick outbuildings gable end to the green; and the forecourt wall curving in to its wrought iron gate.
 *
 * Frame (footprint.json): the origin lies in the middle of the main house, +X runs east along the front and
 * +Z south, out of the front door toward the green; Y 0 is the leveled ground. Plan from OpenStreetMap,
 * heights scaled from photographs taken square on (reference-observations.json). Levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.8 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const BRICK = rgb('c18d77'),
  BRICK2 = rgb('b37f6c'),
  RUBBED = rgb('c5775c'),
  SLATE = rgb('7b828c'),
  SLATE2 = rgb('727983'),
  SLATE3 = rgb('a7abad'),
  LEAD = rgb('9a958c'),
  PAINT = rgb('f1efe8'),
  WHITE = rgb('f6f4ef'),
  STEP = rgb('d0cbbf'),
  OCHRE = rgb('c9ad83');
const GLASS = rgb('4a565e'),
  DOOR = rgb('eceae3'),
  GOLD = rgb('c79a45'),
  IRON = rgb('4a4b4d');

/** Convex plate standing off a wall. `points` are [u, y], counterclockwise seen from the front. */
function plate(out, slot, F, points, d0, d1, color) {
  fan(out, slot, points.map(([u, y]) => F.P(u, y, d1)), color);
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    quad4(out, slot, F.P(a[0], a[1], d0), F.P(b[0], b[1], d0), F.P(b[0], b[1], d1), F.P(a[0], a[1], d1), color);
  }
}

/** Half disc or half ellipse on the wall, its flat side at height y. */
const lunette = (u, y, w, h, n) =>
  Array.from({ length: n + 1 }, (_, i) => [u + w * Math.cos((Math.PI * i) / n), y + h * Math.sin((Math.PI * i) / n)]);

/** A sash window with its painted frame, glazing bars and strips of rubbed brick beside it. */
function sash(out, L, F, u, y, w, h, { cols = 3, rows = 4, frame = 0.13, sill = true, rubbed = false } = {}) {
  if (L === 0) {
    fbox(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, -0.1, 0.14, GLASS, { bottom: true });
    return;
  }
  const d = L > 1 ? 0.07 : 0.12;
  fbox(out, 'trim', F, u - w / 2 - frame, u + w / 2 + frame, y - 0.08, y + h + frame, -0.1, d, PAINT, { bottom: true });
    fbox(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, d - 0.02, d + 0.05, GLASS, { bottom: true });
    if (L > 1) {
      const bars = L > 2 ? cols : 2,
        rails = L > 2 ? rows : 2,
        e = d + 0.05,
        t = L > 2 ? 0.022 : 0.03;
      for (let i = 1; i < bars; i++) fbox(out, 'trim', F, u - w / 2 + (w * i) / bars - t, u - w / 2 + (w * i) / bars + t, y, y + h, e, e + 0.03, PAINT);
      for (let i = 1; i < rails; i++) {
        const k = i * 2 === rails ? 1.7 : 1;
        fbox(out, 'trim', F, u - w / 2, u + w / 2, y + (h * i) / rails - t * k, y + (h * i) / rails + t * k, e, e + 0.035, PAINT, { bottom: true });
      }
    }
  if (rubbed && L > 1) for (const s of [-1, 1]) fbox(out, 'brick', F, u + s * (w / 2 + frame + 0.11) - 0.11, u + s * (w / 2 + frame + 0.11) + 0.11, y - 0.08, y + h + frame, -0.1, 0.05, RUBBED, { bottom: true });
  if (sill && L > 1) fbox(out, 'trim', F, u - w / 2 - frame - 0.06, u + w / 2 + frame + 0.06, y - 0.2, y - 0.06, -0.1, d + 0.09, PAINT, { bottom: true });
}

/** A panelled door in its frame with a light over it. */
function door(out, L, F, u, y, w, h, { light = 0.45, color = DOOR, frame = 0.16 } = {}) {
  const d = L > 1 ? 0.08 : 0.13;
  if (L > 0) fbox(out, 'trim', F, u - w / 2 - frame, u + w / 2 + frame, y, y + h + frame, -0.1, d, PAINT, { bottom: true });
  const top = y + h - (L > 1 ? light : 0);
  fbox(out, 'dark', F, u - w / 2, u + w / 2, y + 0.02, top, d - 0.02, d + 0.05, color, { bottom: true });
  if (L > 1 && light > 0) {
    fbox(out, 'dark', F, u - w / 2, u + w / 2, top + 0.07, y + h, d - 0.02, d + 0.04, GLASS, { bottom: true });
    if (L > 2) for (let i = 1; i < 4; i++) fbox(out, 'trim', F, u - w / 2 + (w * i) / 4 - 0.02, u - w / 2 + (w * i) / 4 + 0.02, top + 0.07, y + h, d + 0.04, d + 0.07, PAINT);
  }
  if (L > 2)
    for (const s of [-1, 1])
      for (const [a, b] of [[0.05, 0.36], [0.42, 0.8], [0.85, 0.96]]) {
        const c = u + (s * w) / 4;
        fbox(out, 'dark', F, c - w / 4 + 0.09, c + w / 4 - 0.07, y + (top - y) * a, y + (top - y) * b, d + 0.05, d + 0.075, color.map((v) => v * 0.9), { bottom: true });
      }
}

/** Slab with a rectangular plan, `proud` of the given walls on every side. */
const course = (out, slot, [x0, x1, z0, z1], y0, y1, proud, color) => abox(out, slot, [x0 - proud, y0, z0 - proud], [x1 + proud, y1, z1 + proud], color);

/** Row of small blocks under a cornice. */
function dentils(out, F, u0, u1, y0, y1, d0, d1, pitch, width, color) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    fbox(out, 'trim', F, u - width / 2, u + width / 2, y0, y1, d0, d1, color, { bottom: true });
  }
}

/** Brick chimney with its corbelled cap. */
function chimney(out, L, x, z, w, d, y0, y1) {
  abox(out, 'brick', [x - w / 2, y0, z - d / 2], [x + w / 2, y1, z + d / 2], BRICK, { bottom: false });
  if (L < 1) return;
  abox(out, 'brick', [x - w / 2 - 0.1, y1 - 0.55, z - d / 2 - 0.1], [x + w / 2 + 0.1, y1 - 0.2, z + d / 2 + 0.1], BRICK2);
  if (L > 1) abox(out, 'dark', [x - w / 2 + 0.16, y1 - 0.1, z - d / 2 + 0.16], [x + w / 2 - 0.16, y1 + 0.05, z + d / 2 - 0.16], GLASS, { bottom: false });
}


const MAIN = [-9.4, 9.4, -8.65, 8.65],
  EAVE = 9.4,
  DECK = 15.35,
  DX = 5.05,
  DZ = 4.3,
  FLOOR = 0.9;

/** Dormer with a hipped cap. `d` places its face before the wall frame F, `back` is how far it runs in. */
function dormer(out, L, F, u, y, d, w, h, back, color) {
  const top = y + h,
    o = 0.14,
    p = (a, b, c) => F.P(u + a, b, d + c),
    half = w / 2;
  fbox(out, 'trim', F, u - half, u + half, y - 0.3, top, d - back, d, L > 0 ? PAINT : SLATE3, {});
  const e = [p(-half - o, top, o), p(half + o, top, o), p(half + o, top, -back), p(-half - o, top, -back)],
    r0 = p(0, top + 0.6, -half * 0.8),
    r1 = p(0, top + 0.6, -back - 0.5);
  tri(out, 'roof', e[0], e[1], r0, color);
  quad4(out, 'roof', e[1], e[2], r1, r0, color);
  quad4(out, 'roof', e[3], e[0], r0, r1, color);
  if (L > 1) quad4(out, 'trim', e[3], e[2], e[1], e[0], PAINT);
  if (L < 1) return;
  const G = facade([F.P(u, 0, d)[0], F.P(u, 0, d)[2]], F.along);
  sash(out, L === 1 ? 0 : L, G, 0, y + 0.12, w - 0.42, h - 0.26, { frame: 0.09, sill: L > 2, rows: 4 });
}

/** Balustrade with turned balusters and posts with balls between two points. */
function balustrade(out, L, a, b, y, h, bays) {
  const at = (t, k) => [a[0] + (b[0] - a[0]) * t, y + k, a[1] + (b[1] - a[1]) * t],
    len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  beam(out, 'trim', at(0, h - 0.06), at(1, h - 0.06), 0.16, 0.12, WHITE);
  if (L > 0) beam(out, 'trim', at(0, 0.12), at(1, 0.12), 0.16, 0.14, WHITE);
  for (let i = 0; i < bays; i++) {
    const p = at(i / bays, 0);
    if (L > 1 || (L > 0 && i === 0)) abox(out, 'trim', [p[0] - 0.12, y - 0.1, p[2] - 0.12], [p[0] + 0.12, y + h + 0.06, p[2] + 0.12], WHITE, { bottom: false });
    if (L > 1) lathe(out, 'trim', [p[0], p[2]], [[y + h + 0.05, 0.05, 0.05], [y + h + 0.16, 0.13, 0.13], [y + h + 0.27, 0.13, 0.13], [y + h + 0.36, 0.03, 0.03]], L > 2 ? 8 : 5, WHITE);
  }
  if (L < 2) return;
  const n = Math.round(len / (L > 2 ? 0.36 : 0.75));
  for (let i = 0; i < n; i++) beam(out, 'trim', at((i + 0.5) / n, 0.16), at((i + 0.5) / n, h - 0.1), L > 2 ? 0.1 : 0.14, L > 2 ? 0.1 : 0.14, WHITE);
}

function cupola(out, L) {
  const C = Math.cos(Math.PI / 6),
    ring = (rows, color, slot = 'trim') => lathe(out, slot, [0, 0], rows.map(([y, r]) => [y, r, r]), 6, color);
  ring([[DECK - 0.8, 1.72], [L > 0 ? 19.95 : 20.6, 1.72]], WHITE);
  if (L > 0) ring([[19.9, 1.8], [20.1, 1.95], [20.45, 2.1], [20.6, 2.1]], WHITE);
  ring(L > 0 ? [[20.58, 2.12], [20.95, 1.85], [21.2, 1.35], [21.32, 1.3]] : [[20.58, 2.12], [21.3, 1.3]], LEAD, 'roof');
  ring([[20.8, 1.18], [L > 0 ? 22.6 : 22.95, 1.18]], WHITE);
  if (L > 0) ring([[22.55, 1.24], [22.75, 1.45], [22.95, 1.5]], WHITE);
  ring(L > 0 ? [[22.93, 1.52], [23.35, 1.3], [23.85, 0.8], [24.1, 0.3], [24.45, 0.1]] : [[22.93, 1.52], [24.4, 0.1]], LEAD, 'roof');
  if (L > 0) lathe(out, 'dark', [0, 0], [[24.42, 0.06, 0.06], [24.56, 0.21, 0.21], [24.78, 0.21, 0.21], [24.92, 0.05, 0.05]], L > 2 ? 10 : 6, GOLD);
  beam(out, 'dark', [0, 24.4, 0], [0, 28, 0], L > 1 ? 0.07 : 0.14, L > 1 ? 0.07 : 0.14, IRON);
  if (L > 1) {
    beam(out, 'dark', [-0.42, 26.2, 0], [0.42, 26.2, 0], 0.06, 0.06, IRON);
    beam(out, 'dark', [0, 26.2, -0.42], [0, 26.2, 0.42], 0.06, 0.06, IRON);
    abox(out, 'dark', [0.05, 27.05, -0.025], [0.85, 27.5, 0.025], IRON);
    beam(out, 'dark', [-0.55, 27.28, 0], [0.05, 27.28, 0], 0.06, 0.06, IRON);
  }
  for (let i = 0; i < 6; i++) {
    const t = (Math.PI * (2 * i + 1)) / 6,
      F = (r) => facade([Math.cos(t) * r * C, Math.sin(t) * r * C], [Math.sin(t), -Math.cos(t)]);
    if (L < 1) {
      if (i % 3 === 1) fbox(out, 'dark', F(1.72), -0.4, 0.4, 16.9, 19.4, -0.05, 0.1, GLASS, { bottom: true });
      continue;
    }
    sash(out, L > 1 ? L : 0, F(1.72), 0, 16.9, 0.82, 2.35, { frame: 0.1, rows: 6, sill: false });
    const G = F(1.18),
      arch = (w, y0, y1) => [[-w, y0], [w, y0], ...lunette(0, y1, w, w, L > 2 ? 10 : 5)];
    if (L > 1) plate(out, 'trim', G, arch(0.42, 21.35, 22.02), -0.05, 0.06, PAINT);
    plate(out, 'dark', G, arch(0.32, 21.42, 22.02), 0.04, 0.11, GLASS);
    if (L > 2) {
      fbox(out, 'trim', G, -0.02, 0.02, 21.42, 22.32, 0.11, 0.14, PAINT);
      for (const y of [21.72, 22.02]) fbox(out, 'trim', G, -0.31, 0.31, y - 0.02, y + 0.02, 0.11, 0.14, PAINT, { bottom: true });
    }
    if (L > 1) dentils(out, F(1.8), -0.9, 0.9, 20, 20.16, 0, 0.16, L > 2 ? 0.28 : 0.6, 0.13, PAINT);
  }
}

function mainHouse(out, L) {
  const [x0, x1, z0, z1] = MAIN;
  abox(out, 'brick', [x0, -1.6, z0], [x1, EAVE - 0.1, z1], BRICK, { bottom: false });
  const front = facade([0, z1], [1, 0]),
    back = facade([0, z0], [-1, 0]),
    right = facade([x1, 0], [0, -1]),
    left = facade([x0, 0], [0, 1]);
  if (L > 0) course(out, 'brick', MAIN, 4.95, 5.2, L > 1 ? 0.07 : 0.12, RUBBED);
  if (L > 1) {
    course(out, 'brick', MAIN, -1.6, FLOOR, 0.08, BRICK2);
    for (const [F, h] of [[front, 9.4], [back, 9.4], [right, 8.65], [left, 8.65]]) {
      for (const s of [-1, 1]) fbox(out, 'brick', F, s * h - 0.14, s * h + 0.14, FLOOR, EAVE - 0.5, -0.1, 0.05, RUBBED);
      dentils(out, F, -h, h, EAVE - 0.4, EAVE - 0.18, 0.04, 0.42, L > 2 ? 0.44 : 0.9, L > 2 ? 0.18 : 0.42, PAINT);
    }
    course(out, 'trim', MAIN, EAVE - 0.52, EAVE - 0.38, 0.12, PAINT);
  }
  course(out, 'trim', MAIN, EAVE - 0.2, EAVE, 0.55, PAINT);
  // Steep slate roof up to the flat deck.
  const a = 9.97,
    b = 9.22,
    lo = [[-a, EAVE - 0.02, b], [a, EAVE - 0.02, b], [a, EAVE - 0.02, -b], [-a, EAVE - 0.02, -b]],
    hi = [[-DX, DECK, DZ], [DX, DECK, DZ], [DX, DECK, -DZ], [-DX, DECK, -DZ]];
  for (let i = 0; i < 4; i++) quad4(out, 'roof', lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], SLATE);
  abox(out, 'trim', [-DX - 0.12, DECK - 0.14, -DZ - 0.12], [DX + 0.12, DECK + 0.05, DZ + 0.12], STEP);
  const c = [[-DX, DZ], [DX, DZ], [DX, -DZ], [-DX, -DZ]];
  for (let i = 0; i < 4; i++) balustrade(out, L, c[i], c[(i + 1) % 4], DECK + 0.03, 0.92, 3);
  for (const s of [-1, 1]) chimney(out, L, s * 5.8, 1.4, 1.95, 1.5, 11, 20.3);
  cupola(out, L);
  // Windows, dormers and the rubbed brick beside them.
  const low = { rows: 6, frame: 0.1, rubbed: true },
    up = { rows: 6, frame: 0.1, rubbed: true };
  for (const u of [-6.08, -2.7, 2.7, 6.08]) {
    sash(out, L, front, u, 1.78, 0.95, 2.52, low);
    sash(out, L, front, u, 6.05, 0.95, 2.25, up);
  }
  sash(out, L, front, 0, 5.6, 1.2, 2.7, { ...up, sill: false });
  for (const u of [-6.08, -3, 0, 3, 6.08]) {
    dormer(out, L, front, u, 10.35, -0.22, 1.35, 1.95, 1.75, SLATE2);
    if (L > 0) dormer(out, L, back, u, 10.35, -0.22, 1.35, 1.95, 1.75, SLATE2);
  }
  for (const [F, s] of [[right, -1], [left, 1]])
    for (const z of [-5.6, -1.9, 1.9, 5.6]) {
      if (L > 0) sash(out, L > 1 ? L : 0, F, s * z, 1.78, 0.95, 2.52, low);
      if (L > 0 || Math.abs(z) > 3) sash(out, L > 1 ? L : 0, F, s * z, 6.05, 0.95, 2.25, up);
      if (L > 0) dormer(out, L, F, s * z, 10.35, -0.22, 1.35, 1.95, 1.75, SLATE2);
    }
  if (L > 0)
    for (const u of [-7.1, 7.1]) {
      sash(out, L > 1 ? L : 0, back, u, 1.78, 0.95, 2.52, low);
      sash(out, L > 1 ? L : 0, back, u, 6.05, 0.95, 2.25, up);
    }
  // Front door, its steps and the iron balcony over it.
  if (L > 1) for (const s of [-1, 1]) fbox(out, 'brick', front, s * 0.99 - 0.12, s * 0.99 + 0.12, FLOOR, 4.4, -0.1, 0.05, RUBBED);
  door(out, L, front, 0, FLOOR, 1.45, 3.35, { light: 0.7, color: DOOR, frame: 0.12 });
  const n = [1, 2, 6, 6][L];
  for (let i = 0; i < n; i++) {
    const k = (i / n) * 1.9;
    fbox(out, 'trim', front, -1.55 - k * 0.45, 1.55 + k * 0.45, -1, FLOOR - 0.02 - (FLOOR * i) / n, -0.2 + i * 0.01, 1.1 + k, i % 2 ? STEP : PAINT, {});
  }
  fbox(out, 'trim', front, -1.8, 1.8, 5.12, 5.42, -0.1, 1.15, WHITE, { bottom: true });
  if (L < 1) return;
  if (L > 1) for (const u of [-1.3, 1.3]) fbox(out, 'trim', front, u - 0.12, u + 0.12, 4.72, 5.14, -0.1, 0.8, PAINT, { bottom: true });
  const R = [front.P(-1.72, 0, 0), front.P(-1.72, 0, 1.07), front.P(1.72, 0, 1.07), front.P(1.72, 0, 0)];
  for (let i = 0; i < 3; i++) {
    const p = R[i],
      q = R[i + 1],
      at = (t, y) => [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t],
      len = Math.hypot(q[0] - p[0], q[2] - p[2]),
      m = Math.round(len / (L > 2 ? 0.17 : 0.4));
    beam(out, 'trim', at(0, 6.42), at(1, 6.42), 0.07, 0.06, WHITE);
    if (L < 2) {
      beam(out, 'trim', at(0, 5.9), at(1, 5.9), 0.06, 0.3, WHITE);
      continue;
    }
    for (let k = 0; k <= m; k++) beam(out, 'trim', at(k / m, 5.4), at(k / m, 6.42), 0.035, 0.035, WHITE);
  }
}

/** Ballroom and supper room: a long gabled wing toward the garden. */
function ballroom(out, L) {
  const x = 4.97,
    z0 = -31.9,
    z1 = -8.5,
    eave = 5.2,
    apex = 8.95,
    W = 5.42;
  abox(out, 'brick', [-x, -1.6, z0], [x, eave - 0.1, z1], BRICK, { bottom: false });
  const north = facade([0, z0], [-1, 0]),
    east = facade([x, 0], [0, -1]),
    west = facade([-x, 0], [0, 1]);
  for (const s of [-1, 1]) abox(out, 'trim', [s > 0 ? x - 0.1 : -W, eave - 0.24, z0 - 0.42], [s > 0 ? W : -x + 0.1, eave, z1], PAINT);
  fbox(out, 'trim', north, -W, W, eave - 0.24, eave, -0.1, 0.42, PAINT, { bottom: true });
  // Roof and pediment.
  const zf = z0 - 0.46,
    p = (s, t, dy, z) => [s * (W + 0.03) * (1 - t), eave + (apex - eave) * t + dy, z];
  quad4(out, 'roof', p(1, 0, 0, z1), p(1, 0, 0, zf), p(1, 1, 0, zf), p(1, 1, 0, z1), SLATE);
  quad4(out, 'roof', p(-1, 0, 0, zf), p(-1, 0, 0, z1), p(-1, 1, 0, z1), p(-1, 1, 0, zf), SLATE);
  plate(out, 'trim', north, [[-x, eave - 0.02], [x, eave - 0.02], [0, apex - 0.42]], -0.4, 0, OCHRE);
  for (const s of [-1, 1]) {
    const q = (t, dy, d) => north.P(s * W * (1 - t), eave + (apex - eave) * t + dy, d);
    const face = (a, b, c, d) => quad4(out, 'trim', ...(s > 0 ? [a, b, c, d] : [b, a, d, c]), PAINT);
    face(q(0, -0.02, 0.44), q(1, -0.02, 0.44), q(1, -0.34, 0.44), q(0.085, -0.34, 0.44));
    face(q(0.085, -0.34, 0.44), q(1, -0.34, 0.44), q(1, -0.34, -0.1), q(0.085, -0.34, -0.1));
    if (L > 1) {
      const n = L > 2 ? 15 : 7;
      for (let i = 1; i < n; i++) beam(out, 'trim', q(0.08 + (0.92 * i) / n, -0.44, 0), q(0.08 + (0.92 * i) / n, -0.44, 0.34), L > 2 ? 0.16 : 0.34, 0.16, PAINT);
    }
  }
  if (L < 1) {
    for (const u of [-2.9, 2.9]) sash(out, L, north, u, 1.5, 1.1, 3, {});
    fbox(out, 'dark', north, -0.95, 0.95, FLOOR, 3.8, -0.1, 0.12, DOOR, { bottom: true });
    for (const F of [east, west]) for (const z of [-26, -15]) sash(out, L, F, F === east ? -z : z, 1.5, 1.5, 3, {});
    return;
  }
  if (L > 1) {
    for (const F of [east, west]) dentils(out, F, F === east ? 8.7 : -31.9, F === east ? 31.9 : -8.7, eave - 0.42, eave - 0.22, 0, 0.32, L > 2 ? 0.44 : 0.95, L > 2 ? 0.18 : 0.42, PAINT);
    dentils(out, north, -x, x, eave - 0.42, eave - 0.22, 0, 0.32, L > 2 ? 0.44 : 0.95, L > 2 ? 0.18 : 0.42, PAINT);
    for (const F of [east, west]) fbox(out, 'brick', F, F === east ? 8.7 : -31.9, F === east ? 31.9 : -8.7, -1.6, FLOOR, -0.1, 0.08, BRICK2, {});
    for (const s of [-1, 1]) fbox(out, 'brick', north, Math.min(s * 5, s * 1.9), Math.max(s * 5, s * 1.9), -1.6, FLOOR, -0.1, 0.08, BRICK2, {});
  }
  // Tall windows with low arched heads.
  const tall = (F, u) => {
    const w = 0.6,
      n = L > 2 ? 8 : 4,
      head = (a, y, r) => [[-a, 1.5], [a, 1.5], ...lunette(0, y, a, r, n)].map(([k, v]) => [u + k, v]);
    if (L > 1) plate(out, 'trim', F, head(w + 0.12, 4.28, 0.36), -0.1, 0.07, PAINT);
    plate(out, 'dark', F, head(w, 4.22, 0.28), 0.05, 0.13, GLASS);
    if (L < 2) return;
    fbox(out, 'trim', F, u - w - 0.2, u + w + 0.2, 1.36, 1.52, -0.1, 0.16, PAINT, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'brick', F, u + s * 0.86 - 0.12, u + s * 0.86 + 0.12, 1.5, 4.4, -0.1, 0.05, RUBBED);
    for (let i = 1; i < (L > 2 ? 4 : 2); i++) {
      const c = u - w + (2 * w * i) / (L > 2 ? 4 : 2);
      fbox(out, 'trim', F, c - 0.022, c + 0.022, 1.5, 4.42, 0.13, 0.16, PAINT);
    }
    for (let i = 1; i < (L > 2 ? 7 : 3); i++) {
      const y = 1.5 + (2.95 * i) / (L > 2 ? 7 : 3);
      fbox(out, 'trim', F, u - w, u + w, y - 0.022, y + 0.022, 0.13, 0.165, PAINT, { bottom: true });
    }
  };
  for (const F of [east, west]) for (const z of [-29.2, -24.7, -20.2, -15.7, -11.2]) tall(F, F === east ? -z : z);
  for (const u of [-3.1, 3.1]) tall(north, u);
  // Garden door in its frame of rubbed brick with a low arched hood.
  const disc = L > 2 ? 12 : 6;
  fbox(out, 'brick', north, -1.75, 1.75, -0.6, 4.05, -0.1, 0.16, RUBBED, {});
  plate(out, 'brick', north, [[-1.95, 4.05], [1.95, 4.05], ...lunette(0, 4.2, 1.95, 0.5, disc)], -0.1, 0.3, RUBBED);
  fbox(out, 'trim', north, -1.08, 1.08, FLOOR, 3.92, 0.1, 0.24, PAINT, { bottom: true });
  for (const s of [-1, 1]) {
    fbox(out, 'dark', north, s * 0.485 - 0.465, s * 0.485 + 0.465, FLOOR + 0.02, 3.8, 0.2, 0.3, DOOR, { bottom: true });
    if (L > 2) for (const [a, b] of [[1.05, 1.9], [2.05, 2.9], [3.05, 3.65]]) fbox(out, 'dark', north, s * 0.485 - 0.33, s * 0.485 + 0.33, a, b, 0.3, 0.33, DOOR.map((v) => v * 0.9), { bottom: true });
  }
  const n = L > 1 ? 6 : 2;
  for (let i = 0; i < n; i++) fbox(out, 'trim', north, -1.7, 1.7, -1, FLOOR - 0.02 - (FLOOR * i) / n, i ? 1.18 + (1.9 * (i - 1)) / n : 0.14, 1.2 + (1.9 * i) / n, i % 2 ? STEP : PAINT, {});
  // Plain gilded shield where the carved arms hang.
  if (L > 1) plate(out, 'dark', north, [[0, 5.75], [0.55, 6.2], [0.72, 6.8], [0.66, 7.35], [0, 7.55], [-0.66, 7.35], [-0.72, 6.8], [-0.55, 6.2]], -0.05, 0.12, GOLD);
}

/** Outbuilding beside the forecourt, its chimneyed gable ends to north and south. */
function flank(out, L, s) {
  const c = s * 18.4,
    h = 3.15,
    z0 = 8.3,
    z1 = 26.4,
    eave = 4.1,
    apex = 8.2,
    W = 3.5;
  abox(out, 'brick', [c - h, -1.8, z0], [c + h, eave, z1], BRICK, { bottom: false });
  for (const [z, a] of [[z1, 1], [z0, -1]]) {
    const F = facade([c, z], [a, 0]);
    plate(out, 'brick', F, [[-h, eave - 0.05], [h, eave - 0.05], [h, eave + 0.4], [0, apex - 0.05], [-h, eave + 0.4]], -0.35, 0, BRICK);
    if (L > 1)
      for (const k of [-1, 1]) {
        const q = (t, dy, d) => F.P(k * W * (1 - t), eave + (apex - eave) * t + dy, d),
          face = (...v) => quad4(out, 'trim', ...(k > 0 ? v : [v[1], v[0], v[3], v[2]]), PAINT);
        face(q(0, -0.26, 0.1), q(0, 0.02, 0.1), q(1, 0.02, 0.1), q(1, -0.26, 0.1));
        face(q(0, -0.26, -0.05), q(0, -0.26, 0.1), q(1, -0.26, 0.1), q(1, -0.26, -0.05));
        face(q(0, 0.02, -0.05), q(0, 0.02, 0.1), q(0, -0.26, 0.1), q(0, -0.26, -0.05));
      }
    chimney(out, L, c, z - a * 0.55, 1.9, 1.14, 6, 10.6);
  }
  const p = (k, t, z) => [c + k * ((L > 0 ? W : h) + 0.02) * (1 - t), eave + (apex - eave) * t + 0.03, z],
    e = 0.12;
  quad4(out, 'roof', p(1, 0, z1 + e), p(1, 0, z0 - e), p(1, 1, z0 - e), p(1, 1, z1 + e), SLATE);
  quad4(out, 'roof', p(-1, 0, z0 - e), p(-1, 0, z1 + e), p(-1, 1, z1 + e), p(-1, 1, z0 - e), SLATE);
  if (L > 0) for (const k of [-1, 1]) abox(out, 'trim', [Math.min(c + k * (h - 0.05), c + k * W), eave - 0.24, z0 + 0.02], [Math.max(c + k * (h - 0.05), c + k * W), eave + 0.02, z1 - 0.02], PAINT);
  const mid = (z0 + z1) / 2;
  for (const k of [-1, 1]) {
    const F = facade([c + k * h, mid], [0, -k]);
    for (let i = -2; i <= 2; i++) {
      if (L > 0) dormer(out, L, F, i * 2.95, 5.2, -0.62, 1.25, 1.5, 1.35, SLATE2);
      if (L < 1 && i % 2) continue;
      if (i === 0 && k === -s) door(out, L, F, 0, 0.45, 1.1, 2.75, { light: 0.4, color: DOOR, frame: 0.11 });
      else if (L > 0 || k === -s) sash(out, L > 1 ? L : 0, F, i * 2.95, 1.45, 0.92, 1.85, { rows: 6, frame: 0.1 });
    }
  }
}

/** Brick wall with a moulded cap along a line of points. */
function wall(out, L, line, y1, t = 0.42) {
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i],
      b = line[i + 1],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz),
      e = i + 2 < line.length ? 0.1 / l : 0;
    const q = [b[0] + dx * e, b[1] + dz * e],
      m = (y) => [[a[0], y, a[1]], [q[0], y, q[1]]];
    const [p0, p1] = m((y1 - 1.6 - 0.18) / 2);
    beam(out, 'brick', p0, p1, t, y1 + 1.6 - 0.18, BRICK);
    if (L < 2) continue;
    const [c0, c1] = m(y1 - 0.1);
    beam(out, 'brick', c0, c1, t + 0.14, 0.2, BRICK2);
  }
}

function forecourt(out, L) {
  const arc = L > 1 ? 6 : L > 0 ? 2 : 1,
    west = [[1.5, 31.3]];
  for (let i = 1; i <= arc; i++) {
    const t = (Math.PI / 2) * (i / arc);
    west.push([3.3 - 1.8 * Math.cos(t), 31.3 - 1.75 * Math.sin(t)]);
  }
  for (let i = 0; i <= arc; i++) {
    const t = (Math.PI / 2) * (i / arc);
    west.push([12.7 + 2.55 * Math.sin(t), 26.5 + 3.05 * Math.cos(t)]);
  }
  const out2 = [[21.65, 26.6], [21.8, 27.6], [22.6, 28.35], [28.3, 29.6]];
  for (const s of [-1, 1]) {
    wall(out, L, west.map(([x, z]) => [s * x, z]), 1.95);
    if (L > 0) wall(out, L, out2.map(([x, z]) => [s * x, z]), 1.95);
    // Battlemented wall between house and outbuilding.
    wall(out, L, [[s * 9.3, 8.2], [s * 15.35, 8.6]], 2.7);
    if (L > 1) for (let i = 0; i < 6; i++) abox(out, 'brick', [Math.min(s * (9.6 + i), s * (10.2 + i)), 2.6, 8.05 + i * 0.066], [Math.max(s * (9.6 + i), s * (10.2 + i)), 3.2, 8.4 + i * 0.066], BRICK, { bottom: false });
    // Gate piers.
    if (L < 1) continue;
    abox(out, 'brick', [s * 1.42 - 0.44, -1.6, 30.9], [s * 1.42 + 0.44, 2.85, 31.78], BRICK, { bottom: false });
    abox(out, 'trim', [s * 1.42 - 0.6, 2.8, 30.74], [s * 1.42 + 0.6, 3.1, 31.94], STEP);
  }
  if (L < 1) return;
  // White iron gate with its overthrow and gilded crown.
  const bar = (a, b, w = 0.05) => beam(out, 'trim', [a[0], a[1], 31.34], [b[0], b[1], 31.34], w, w, WHITE);
  bar([-0.98, 0.15], [0.98, 0.15], 0.08);
  bar([-0.98, 1.1], [0.98, 1.1], 0.07);
  bar([-0.98, 2.45], [0.98, 2.45], 0.08);
  const n = L > 2 ? 14 : L > 1 ? 8 : 4;
  for (let i = 0; i <= n; i++) bar([-0.98 + (1.96 * i) / n, 0.1], [-0.98 + (1.96 * i) / n, 2.45], L > 1 ? 0.035 : 0.07);
  if (L < 2) return;
  for (const s of [-1, 1]) {
    const c = [[0.95, 2.45], [0.8, 2.8], [0.45, 3.0], [0.42, 3.3], [0.2, 3.5], [0, 3.55]];
    for (let i = 0; i + 1 < c.length; i++) bar([s * c[i][0], c[i][1]], [s * c[i + 1][0], c[i + 1][1]], 0.055);
    bar([s * 0.42, 2.45], [s * 0.42, 3.1], 0.045);
    if (L > 2) for (const [x, y, r] of [[0.68, 2.62, 0.13], [0.2, 2.72, 0.16], [0.2, 3.1, 0.14]]) for (let i = 0; i < 8; i++) bar([s * x + r * Math.cos((Math.PI * i) / 4), y + r * Math.sin((Math.PI * i) / 4)], [s * x + r * Math.cos((Math.PI * (i + 1)) / 4), y + r * Math.sin((Math.PI * (i + 1)) / 4)], 0.03);
  }
  lathe(out, 'dark', [0, 31.34], [[3.55, 0.16, 0.16], [3.66, 0.2, 0.2], [3.82, 0.21, 0.21], [3.95, 0.08, 0.08], [4.08, 0.03, 0.03]], L > 2 ? 10 : 6, GOLD);
}

function build(out, L) {
  mainHouse(out, L);
  ballroom(out, L);
  for (const s of [-1, 1]) flank(out, L, s);
  forecourt(out, L);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: ['dark', 'trim'] });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: ['dark', 'trim'] });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: ['dark', 'trim'] });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: ['dark', 'trim'] });
