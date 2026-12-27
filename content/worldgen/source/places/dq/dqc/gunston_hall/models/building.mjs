/**
 * Gunston Hall, the house George Mason built above the Potomac in 1755 to 1759, author of the Virginia
 * Declaration of Rights. A broad brick house of one story and an attic, with sandstone quoins, five gabled
 * dormers on each slope of its slate roof and four tall chimneys at the ends; William Buckland's columned
 * porch with an arch breaking into its pediment on the land front, and on the garden front a half-octagon
 * porch with ogee arches.
 *
 * Frame (footprint.json): the origin lies in the middle of the house, +Z runs northwest out of the land
 * front and +X southwest, to the right when facing it; Y 0 is the leveled ground. Plan from OpenStreetMap,
 * heights scaled from square-on photographs of a gable end and both fronts (reference-observations.json).
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.8 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const BRICK = rgb('bf8774'),
  BRICK2 = rgb('b17c6b'),
  RUBBED = rgb('be715c'),
  STONE = rgb('ccb193'),
  STONE2 = rgb('bfa487'),
  STEP = rgb('b9ad99'),
  SLATE = rgb('7e868c'),
  SLATE2 = rgb('747c83'),
  SLATE3 = rgb('a7abad'),
  PAINT = rgb('f0ece2'),
  WHITE = rgb('f6f4ee');
const GLASS = rgb('46525a'),
  DOOR = rgb('7d4c38'),
  IRON = rgb('3a3c3e');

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

/** A sash window with its painted frame, glazing bars and a flat arch of rubbed brick over it. */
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
  if (rubbed && L > 1) plate(out, 'brick', F, [[u - w / 2 - frame, y + h + frame], [u + w / 2 + frame, y + h + frame], [u + w / 2 + frame + 0.12, y + h + frame + 0.34], [u - w / 2 - frame - 0.12, y + h + frame + 0.34]], -0.1, 0.05, RUBBED);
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

/** Tuscan or Doric column with its base, tapered shaft and square cap. */
function column(out, L, slot, x, z, y0, y1, r, color) {
  if (L === 0) {
    abox(out, slot, [x - r, y0, z - r], [x + r, y1, z + r], color);
    return;
  }
  const h = y1 - y0,
    sides = [4, 6, 10, 20][L],
    rows = L > 1 ? [[y0, r * 1.22], [y0 + 0.16, r * 1.22], [y0 + 0.2, r], [y0 + h * 0.4, r * 0.97], [y1 - 0.42, r * 0.8], [y1 - 0.36, r * 0.9], [y1 - 0.3, r * 0.82], [y1 - 0.18, r * 1.06]] : [[y0, r], [y1 - 0.15, r * 0.84]];
  lathe(out, slot, [x, z], rows.map(([y, q]) => [y, q, q]), sides, color);
  abox(out, slot, [x - r * 1.12, y1 - 0.18, z - r * 1.12], [x + r * 1.12, y1, z + r * 1.12], color);
}

const HX = 9.5,
  HZ = 6.5,
  WALLS = [-HX, HX, -HZ, HZ],
  EAVE = 5.22,
  RIDGE = 10.5,
  FLOOR = 1.02,
  // Half profile of the roof with its flared foot: [distance from the ridge, height].
  SLOPE = [[6.98, EAVE], [6.15, 5.68], [0, RIDGE]];

/** Gabled dormer standing on the slope before wall frame F. */
function dormer(out, L, F, u) {
  const y0 = 5.92,
    y1 = 7.3,
    d = -0.45,
    half = 0.56,
    o = 0.66,
    apex = 7.97,
    p = (a, b, c) => F.P(u + a, b, d + c);
  fbox(out, 'trim', F, u - half, u + half, y0 - 0.35, y1, d - 2.05, d, L > 0 ? PAINT : SLATE3, {});
  tri(out, 'trim', p(-o, y1, 0.1), p(o, y1, 0.1), p(0, apex, 0.1), L > 0 ? PAINT : SLATE3);
  quad4(out, 'roof', p(o + 0.02, y1 - 0.02, 0.12), p(o + 0.02, y1 - 0.02, -2.2), p(0, apex + 0.02, -3), p(0, apex + 0.02, 0.12), SLATE2);
  quad4(out, 'roof', p(-o - 0.02, y1 - 0.02, -2.2), p(-o - 0.02, y1 - 0.02, 0.12), p(0, apex + 0.02, 0.12), p(0, apex + 0.02, -3), SLATE2);
  if (L < 1) return;
  if (L > 1) quad4(out, 'trim', p(-o, y1, -2.05), p(o, y1, -2.05), p(o, y1, 0.1), p(-o, y1, 0.1), PAINT);
  const c = F.P(u, 0, d);
  const G = facade([c[0], c[2]], F.along);
  sash(out, L === 1 ? 0 : L, G, 0, y0 + 0.16, 0.72, 1.06, { frame: 0.09, rows: 4 });
  if (L > 2) fbox(out, 'trim', G, -o, o, y1 - 0.02, y1 + 0.09, -0.05, 0.16, WHITE, { bottom: true });
}

/** Sandstone blocks up one corner of the house. */
function quoins(out, L, sx, sz) {
  const corner = (a, b, y0, y1, e, color) => {
    const x = [sx * (HX - a), sx * (HX + e)],
      z = [sz * (HZ - b), sz * (HZ + e)];
    abox(out, 'stone', [Math.min(...x), y0, Math.min(...z)], [Math.max(...x), y1, Math.max(...z)], color, { bottom: false });
  };
  if (L < 1) return;
  corner(0.72, 0.72, -1.2, 0.95, L > 1 ? 0.12 : 0.14, STONE2);
  if (L < 2) {
    corner(0.52, 0.52, 0.9, 4.88, 0.12, STONE);
    return;
  }
  const n = 11;
  for (let i = 0; i < n; i++) corner(i % 2 ? 0.42 : 0.64, i % 2 ? 0.64 : 0.42, 0.95 + (3.93 * i) / n, 0.95 + (3.93 * (i + 1)) / n, i % 2 ? 0.07 : 0.085, i % 2 ? STONE2 : STONE);
}

function house(out, L) {
  // The long walls; each gable end is one face from the ground to the peak, 5 cm in front of them.
  abox(out, 'brick', [-HX + 0.05, -1.4, -HZ], [HX - 0.05, EAVE - 0.1, HZ], BRICK, { bottom: false });
  const front = facade([0, HZ], [1, 0]),
    back = facade([0, -HZ], [-1, 0]),
    ends = [facade([-HX, 0], [0, 1]), facade([HX, 0], [0, -1])];
  if (L > 1) {
    course(out, 'brick', WALLS, -1.4, 1.0, 0.06, BRICK2);
    course(out, 'brick', WALLS, 1.0, 1.1, 0.1, BRICK2);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) quoins(out, L, sx, sz);
  // Slate roof: a steep plane and a flared foot on each side.
  const e = HX + 0.12;
  for (const s of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const [a, y0] = SLOPE[i],
        [b, y1] = SLOPE[i + 1],
        q = [[-s * e, y0, s * a], [s * e, y0, s * a], [s * e, y1, s * b], [-s * e, y1, s * b]];
      quad4(out, 'roof', ...q, SLATE);
    }
  for (const F of ends) {
    plate(out, 'brick', F, [[-HZ, -1.4], [HZ, -1.4], [HZ, EAVE + 0.2], [6.1, 5.58], [0, RIDGE - 0.1], [-6.1, 5.58], [-HZ, EAVE + 0.2]], -0.05, 0, BRICK);
    if (L > 0)
      for (const k of [-1, 1])
        for (let i = 0; i < 2; i++) {
          const [a, y0] = SLOPE[i],
            [b, y1] = SLOPE[i + 1],
            face = (...v) => quad4(out, 'trim', ...(k > 0 ? v : [v[1], v[0], v[3], v[2]]), PAINT);
          face(F.P(k * a, y0 - 0.3, 0.12), F.P(k * a, y0, 0.12), F.P(k * b, y1, 0.12), F.P(k * b, y1 - 0.34, 0.12));
          face(F.P(k * a, y0 - 0.3, -0.05), F.P(k * a, y0 - 0.3, 0.12), F.P(k * b, y1 - 0.34, 0.12), F.P(k * b, y1 - 0.34, -0.05));
        }
    // Three attic windows and a round light in the gable.
    for (const u of [-1.63, 0, 1.63]) if (L > 0 || u === 0) sash(out, L, F, u, 6.02, L > 0 ? 0.78 : 3.6, 1.14, { frame: 0.09, rows: 4, rubbed: true });
    if (L < 1) continue;
    const n = L > 2 ? 20 : L > 1 ? 12 : 8,
      disc = (r) => Array.from({ length: n }, (_, i) => [r * Math.cos((2 * Math.PI * i) / n), 9 + r * Math.sin((2 * Math.PI * i) / n)]);
    if (L > 1) plate(out, 'brick', F, disc(0.6), -0.05, 0.05, RUBBED);
    plate(out, 'trim', F, disc(0.42), -0.05, 0.1, PAINT);
    plate(out, 'dark', F, disc(0.32), 0.05, 0.15, GLASS);
    if (L > 2) for (let i = 0; i < 4; i++) beam(out, 'trim', F.P(0.31 * Math.cos((Math.PI * i) / 4), 9 + 0.31 * Math.sin((Math.PI * i) / 4), 0.16), F.P(-0.31 * Math.cos((Math.PI * i) / 4), 9 - 0.31 * Math.sin((Math.PI * i) / 4), 0.16), 0.035, 0.03, PAINT);
  }
  // Cornices of both fronts.
  for (const F of [front, back]) {
    fbox(out, 'trim', F, -HX - 0.12, HX + 0.12, EAVE - 0.16, EAVE + 0.01, -0.1, 0.5, WHITE, { bottom: true });
    if (L > 0) fbox(out, 'trim', F, -HX - 0.1, HX + 0.1, EAVE - 0.36, EAVE - 0.16, -0.1, L > 1 ? 0.1 : 0.2, PAINT, { bottom: true });
    if (L > 1) dentils(out, F, -HX, HX, EAVE - 0.32, EAVE - 0.17, 0.05, 0.32, L > 2 ? 0.33 : 0.75, L > 2 ? 0.14 : 0.36, PAINT);
    for (const u of [-6.6, -4.1, 4.1, 6.6]) {
      sash(out, L, F, u, 1.98, 0.86, 1.9, { rows: 6, frame: 0.1, rubbed: true });
      if (L > 0) sash(out, L > 1 ? L : 0, F, u, 0.16, 0.72, 0.36, { rows: 1, frame: 0.12 });
    }
    for (const u of [-6.4, -3.95, 0, 3.95, 6.4]) if (L > 0 || F === front) dormer(out, L, F, u);
  }
  for (const s of [-1, 1]) for (const z of [-3.4, 3.4]) chimney(out, L, s * (HX - 0.48), z, 0.72, 1.24, 7.2, 12.3);

  // Side door of the northeast end between half columns, and the cellar hood at the other end.
  const [E, W] = ends;
  if (L < 1) return;
  fbox(out, 'trim', E, -0.95, 0.95, FLOOR, 3.5, -0.1, 0.12, PAINT, { bottom: true });
  fbox(out, 'dark', E, -0.45, 0.45, FLOOR + 0.02, 2.85, 0.05, 0.19, IRON, { bottom: true });
  plate(out, 'dark', E, lunette(0, 2.95, 0.45, 0.42, L > 2 ? 10 : 5), 0.05, 0.18, GLASS);
  for (const s of [-1, 1]) fbox(out, 'trim', E, s * 0.78 - 0.13, s * 0.78 + 0.13, FLOOR, 3.42, 0.05, 0.3, WHITE, {});
  plate(out, 'trim', E, [[-1.12, 3.42], [1.12, 3.42], [1.12, 3.56], [0, 4.05], [-1.12, 3.56]], -0.1, 0.4, WHITE);
  for (let i = 0; i < (L > 1 ? 4 : 2); i++) fbox(out, 'stone', E, -0.9, 0.9, -0.9, FLOOR - 0.03 - (FLOOR * i) / (L > 1 ? 4.6 : 2.4), i ? 0.88 + 0.3 * (i - 1) : 0.1, 0.9 + 0.3 * i, i % 2 ? STEP : STONE2, {});
  const c = [1.1, HX + 2.1];
  abox(out, 'trim', [HX - 0.1, -1, c[0] - 0.8], [c[1], 1.15, c[0] + 0.8], PAINT, { bottom: false });
  plate(out, 'trim', facade([c[1], c[0]], [0, -1]), [[-0.8, 1.1], [0.8, 1.1], [0, 1.72]], -2.1, 0, PAINT);
  for (const s of [-1, 1]) quad4(out, 'roof', [HX, 1.1, c[0] + s * 0.92], [c[1] + 0.1, 1.1, c[0] + s * 0.92], [c[1] + 0.1, 1.78, c[0]], [HX, 1.78, c[0]], SLATE);
}

/** Points of an opening's head from left to right: a round arch or a pointed ogee. */
function head(kind, a, y, h, n) {
  if (kind === 'round') return Array.from({ length: n + 1 }, (_, i) => [-a * Math.cos((Math.PI * i) / n), y + h * Math.sin((Math.PI * i) / n)]);
  const left = Array.from({ length: n / 2 + 1 }, (_, i) => {
    const t = i / (n / 2);
    return [-a * (1 - t), y + h * (t < 0.7 ? 0.62 * Math.sin((Math.PI / 2) * (t / 0.7)) : 0.62 + 0.38 * Math.pow((t - 0.7) / 0.3, 1.6))];
  });
  return [...left, ...left.slice(0, -1).reverse().map(([u, v]) => [-u, v])];
}

/** Wall over an opening: strips from the points of the head up to `top(u)`, with the soffit behind them. */
function spandrel(out, F, points, top, d0, d1, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [u0, y0] = points[i],
      [u1, y1] = points[i + 1];
    quad4(out, 'trim', F.P(u0, y0, d1), F.P(u1, y1, d1), F.P(u1, top(u1), d1), F.P(u0, top(u0), d1), color);
    quad4(out, 'trim', F.P(u1, y1, d0), F.P(u0, y0, d0), F.P(u0, top(u0), d0), F.P(u1, top(u1), d0), color);
    quad4(out, 'trim', F.P(u0, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), F.P(u0, y0, d1), color);
  }
}

/** White railing of square bars. */
function railing(out, L, a, b, y) {
  const at = (t, h) => [a[0] + (b[0] - a[0]) * t, y + h, a[1] + (b[1] - a[1]) * t],
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.max(2, Math.round(len / (L > 2 ? 0.14 : 0.3)));
  beam(out, 'trim', at(0, 0.84), at(1, 0.84), 0.08, 0.06, WHITE);
  beam(out, 'trim', at(0, 0.1), at(1, 0.1), 0.06, 0.06, WHITE);
  if (L > 1) for (let i = 1; i < n; i++) beam(out, 'trim', at(i / n, 0.1), at(i / n, 0.84), 0.035, 0.035, WHITE);
}

/** Iron handrail down a flight of steps. */
function handrail(out, L, F, u0, u1, d0, d1, y0, y1) {
  const n = L > 2 ? 6 : 3,
    at = (t, h) => F.P(u0 + (u1 - u0) * t, y0 + (y1 - y0) * t + h, d0 + (d1 - d0) * t);
  beam(out, 'dark', at(0, 0.9), at(1, 0.9), 0.05, 0.05, IRON);
  for (let i = 0; i <= n; i++) beam(out, 'dark', at(i / n, -0.1), at(i / n, 0.9), 0.03, 0.03, IRON);
}

function landPorch(out, L) {
  const W = facade([0, HZ], [1, 0]),
    d = 2.5,
    F = facade([0, HZ + d], [1, 0]);
  abox(out, 'stone', [-2.16, -1.2, HZ - 0.1], [2.16, FLOOR, HZ + d + 0.06], STONE2, { bottom: false });
  const wide = [0.95, 1.05, 1.15, 1.25, 1.62, 1.75],
    n = L > 1 ? 6 : 2;
  for (let i = 0; i < n; i++) {
    const w = L > 1 ? wide[i] : 1.5;
    fbox(out, 'stone', F, -w, w, -1, FLOOR - (FLOOR * (i + 0.9)) / (n + 0.6), i ? 0.04 + (2 * i) / n : -0.05, 0.06 + (2 * (i + 1)) / n, i % 2 ? STEP : STONE2, {});
  }
  // Entablature on both sides of the arch, and the pediment the arch breaks into.
  const top = 3.36,
    cap = 3.84,
    apex = 4.74,
    half = 2.24,
    rake = (u) => cap + (apex - cap) * (1 - Math.abs(u) / half);
  if (L < 1) {
    abox(out, 'trim', [-2.06, top, HZ - 0.1], [2.06, cap, HZ + d], PAINT);
    fan(out, 'trim', [F.P(-half, cap, 0), F.P(half, cap, 0), F.P(0, apex, 0)], WHITE);
    for (const s of [-1, 1]) abox(out, 'trim', [Math.min(s * 1.8, s * 2.08), FLOOR, HZ + d - 0.3], [Math.max(s * 1.8, s * 2.08), top, HZ + d - 0.02], WHITE);
    fbox(out, 'dark', W, -0.55, 0.55, FLOOR, 3.3, -0.1, 0.14, DOOR, { bottom: true });
  } else {
    for (const s of [-1, 1]) {
      const lo = Math.min(s * 0.7, s * 2.08),
        hi = Math.max(s * 0.7, s * 2.08);
      abox(out, 'trim', [lo, top, HZ - 0.05], [hi, cap - 0.14, HZ + d - 0.04], PAINT);
      abox(out, 'trim', [Math.min(s * 0.68, s * 2.22), cap - 0.14, HZ - 0.05], [Math.max(s * 0.68, s * 2.22), cap, HZ + d + 0.1], WHITE);
      if (L > 1) for (let i = 0; i < 4; i++) fbox(out, 'trim', F, s * (0.88 + 0.35 * i) - 0.07, s * (0.88 + 0.35 * i) + 0.07, top + 0.12, cap - 0.15, -0.1, 0.01, WHITE, { bottom: true });
      for (const x of [0.83, 1.94]) {
        column(out, L, 'trim', s * x, HZ + d - 0.24, FLOOR, top, 0.135, WHITE);
        fbox(out, 'trim', W, s * x - 0.13, s * x + 0.13, FLOOR, top, -0.1, 0.2, WHITE, {});
      }
      sash(out, L, W, s * 1.39, 1.85, 0.46, 1.2, { cols: 2, rows: 4, frame: 0.09 });
      railing(out, L, [s * 1.0, HZ + d - 0.24], [s * 1.78, HZ + d - 0.24], FLOOR);
      railing(out, L, [s * 1.94, HZ + 0.2], [s * 1.94, HZ + d - 0.4], FLOOR);
      if (L > 1) handrail(out, L, F, s * 0.95, s * 1.35, 0.15, 1.75, FLOOR - 0.05, 0.22);
    }
    const arch = head('round', 0.7, 3.66, 0.68, [0, 6, 10, 18][L]);
    spandrel(out, F, [[-half + 0.12, cap - 0.02], [-0.7, cap - 0.02]], (u) => rake(u) - 0.02, -0.3, -0.05, WHITE);
    spandrel(out, F, [[0.7, cap - 0.02], [half - 0.12, cap - 0.02]], (u) => rake(u) - 0.02, -0.3, -0.05, WHITE);
    spandrel(out, F, arch, (u) => rake(u) - 0.02, -d - 0.05, -0.05, WHITE);
    // Wall behind, door and fanlight.
    fbox(out, 'trim', W, -2.05, 2.05, FLOOR, top + 0.05, -0.1, 0.05, PAINT, {});
    plate(out, 'trim', W, [[-0.78, 3.3], [0.78, 3.3], ...lunette(0, 3.66, 0.78, 0.74, L > 1 ? 12 : 6)], -0.1, 0.05, PAINT);
    plate(out, 'trim', W, [[-0.72, FLOOR], [0.72, FLOOR], ...lunette(0, 3.12, 0.72, 0.68, L > 1 ? 12 : 6)], -0.05, 0.12, WHITE);
    for (const s of [-1, 1]) {
      fbox(out, 'dark', W, s * 0.275 - 0.27, s * 0.275 + 0.27, FLOOR + 0.02, 3.03, 0.08, 0.18, DOOR, { bottom: true });
      if (L > 2) for (const [a, b] of [[1.15, 1.75], [1.88, 2.5], [2.6, 2.92]]) fbox(out, 'dark', W, s * 0.275 - 0.17, s * 0.275 + 0.17, a, b, 0.18, 0.205, DOOR.map((v) => v * 0.85), { bottom: true });
    }
    plate(out, 'dark', W, lunette(0, 3.14, 0.5, 0.47, L > 1 ? 12 : 6), 0.08, 0.17, GLASS);
    if (L > 2) for (let i = 1; i < 8; i++) beam(out, 'trim', W.P(0.1 * Math.cos((Math.PI * i) / 8), 3.14 + 0.1 * Math.sin((Math.PI * i) / 8), 0.18), W.P(0.49 * Math.cos((Math.PI * i) / 8), 3.14 + 0.46 * Math.sin((Math.PI * i) / 8), 0.18), 0.035, 0.035, PAINT);
    if (L > 1) plate(out, 'trim', F, [[-0.08, 4.28], [0.08, 4.28], [0.12, 4.58], [-0.12, 4.58]], -0.1, 0.05, PAINT);
  }
  for (const s of [-1, 1]) {
    const p = (u, dy, z) => [s * u, (u > 1 ? cap : apex) + dy, z],
      q = (...v) => (s > 0 ? v : [v[1], v[0], v[3], v[2]]);
    const zf = HZ + d + 0.1;
    quad4(out, 'trim', ...q(p(half, 0, zf), p(half, 0.15, zf), p(0, 0.17, zf), p(0, 0, zf)), WHITE);
    quad4(out, 'trim', ...q(p(half, 0, HZ - 0.02), p(half, 0, zf), p(0, 0, zf), p(0, 0, HZ - 0.02)), PAINT);
    quad4(out, 'roof', ...q(p(half + 0.05, 0.11, zf + 0.03), p(half + 0.05, 0.11, HZ - 0.05), p(0, 0.16, HZ - 0.05), p(0, 0.16, zf + 0.03)), SLATE);
    quad4(out, 'trim', ...q(p(half, 0.15, zf), p(half, 0, zf), p(half, 0, HZ), p(half, 0.15, HZ)), PAINT);
  }
}

function gardenPorch(out, L) {
  const B = facade([0, -HZ], [-1, 0]),
    ring = (e) => outwardRing([[-2.03 - e, -HZ + 0.05], [-2.03 - e, -8.2 - e * 0.42], [-0.85 - e * 0.42, -9.4 - e], [0.85 + e * 0.42, -9.4 - e], [2.03 + e, -8.2 - e * 0.42], [2.03 + e, -HZ + 0.05]]);
  extrude(out, 'brick', ring(-0.05), -1.2, 0.72, BRICK2, {});
  extrude(out, 'trim', ring(0.06), 0.7, FLOOR - 0.04, WHITE, { bottom: true });
  const top = 3.32,
    cap = 3.72;
  extrude(out, 'trim', ring(0), top, cap - 0.12, PAINT, { bottom: true });
  extrude(out, 'trim', ring(0.26), cap - 0.12, cap, WHITE, { bottom: true });
  const e = [[-2.28, -HZ], [-2.28, -8.3], [-0.95, -9.65], [0.95, -9.65], [2.28, -8.3], [2.28, -HZ]].map(([x, z]) => [x, cap - 0.01, z]);
  for (let i = 0; i < 5; i++) tri(out, 'roof', e[i + 1], e[i], [0, 4.84, -HZ + 0.02], i % 2 ? SLATE2 : SLATE);
  // Five open faces: a round arch in front, pointed ogee arches at the sides.
  const face = (x, z, nx, nz) => facade([x, z], [nz, -nx]),
    k = Math.SQRT1_2,
    faces = [
      [face(0, -9.4, 0, -1), 0.85, 0.6, 'round', 2.62, 0.58],
      [face(-1.44, -8.8, -k, -k), 0.84, 0.44, 'ogee', 2.52, 0.62],
      [face(1.44, -8.8, k, -k), 0.84, 0.44, 'ogee', 2.52, 0.62],
      [face(-2.03, -7.35, -1, 0), 0.85, 0.44, 'ogee', 2.52, 0.62],
      [face(2.03, -7.35, 1, 0), 0.85, 0.44, 'ogee', 2.52, 0.62],
    ];
  for (const [F, w, a, kind, y, h] of faces) {
    if (L < 1) {
      fbox(out, 'trim', F, -w, w, FLOOR - 0.1, top, -0.2, 0, WHITE, {});
      if (kind === 'round') fbox(out, 'dark', F, -a, a, FLOOR, 3.1, -0.1, 0.1, GLASS, { bottom: true });
      continue;
    }
    for (const s of [-1, 1]) {
      fbox(out, 'trim', F, Math.min(s * a, s * w), Math.max(s * a, s * w), FLOOR - 0.06, top + 0.02, -0.2, 0, WHITE, {});
      if (L > 1) {
        fbox(out, 'trim', F, s * (w - 0.1) - 0.1, s * (w - 0.1) + 0.1, FLOOR - 0.06, FLOOR + 0.16, -0.1, 0.06, PAINT, {});
        fbox(out, 'trim', F, s * (w - 0.1) - 0.1, s * (w - 0.1) + 0.1, top - 0.2, top, -0.1, 0.06, PAINT, { bottom: true });
      }
    }
    spandrel(out, F, head(kind, a, y, h, [0, 6, 8, 16][L]), () => top + 0.02, -0.2, 0, WHITE);
    if (kind === 'ogee') {
      const p = F.P(-a, 0, -0.1),
        q = F.P(a, 0, -0.1);
      railing(out, L, [p[0], p[2]], [q[0], q[2]], FLOOR);
    }
    // Low arch in the brick base.
    const lo = facade([F.P(0, 0, -0.05)[0], F.P(0, 0, -0.05)[2]], F.along);
    if (L > 1 && kind === 'ogee') {
      plate(out, 'brick', lo, [[-0.62, -0.2], [0.62, -0.2], ...lunette(0, 0, 0.62, 0.62, 10)], -0.05, 0.05, RUBBED);
      plate(out, 'dark', lo, [[-0.42, -0.2], [0.42, -0.2], ...lunette(0, 0, 0.42, 0.42, 10)], 0, 0.1, IRON);
    }
  }
  if (L < 1) return;
  // House wall behind the porch.
  fbox(out, 'dark', B, -0.55, 0.55, FLOOR, 2.95, -0.1, 0.15, GLASS, { bottom: true });
  if (L > 1) {
    for (const s of [-1, 1]) fbox(out, 'trim', B, s * 0.66 - 0.1, s * 0.66 + 0.1, FLOOR, 3.1, -0.1, 0.18, WHITE, {});
    fbox(out, 'trim', B, -0.76, 0.76, 3, 3.2, -0.1, 0.2, WHITE, { bottom: true });
    for (const s of [-1, 1]) sash(out, L, B, s * 1.4, 1.75, 0.55, 1.35, { cols: 2, rows: 4, frame: 0.09 });
  }
  const F = faces[0][0],
    n = L > 1 ? 7 : 2;
  for (let i = 0; i < n; i++) fbox(out, 'stone', F, -0.95, 0.95, -1, FLOOR - 0.06 - (FLOOR * (i + 0.4)) / n, i ? (2.1 * i) / n - 0.02 : -0.1, (2.1 * (i + 1)) / n, i % 2 ? STEP : STONE2, {});
  if (L > 1) for (const s of [-1, 1]) handrail(out, L, F, s * 0.86, s * 0.95, 0.1, 2, FLOOR - 0.1, 0.12);
}

function build(out, L) {
  house(out, L);
  landPorch(out, L);
  gardenPorch(out, L);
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
