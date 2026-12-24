/**
 * The Cathedral of Saint Sophia in Novgorod, 1045-1050: a five-aisled white block without ornament, its
 * walls divided by flat buttress strips and closed by round and pointed gables, two-storey galleries under
 * lean-to roofs on the north and south, three tall apses, five drums close together with one gilded and
 * four silver helmet domes, and a sixth, larger silver dome over the stair tower in the south-west corner.
 *
 * Frame (footprint.json): the origin is the middle of the mapped plan, +X runs to the apses (true
 * south-east) and +Z to the portal front on the cathedral court (true south-west). The bays follow the
 * survey plan of the 1890s, heights the published 39.4 m and the photographs in reference-observations.json.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.08 },
  silver: { slot: 'foundation', graph: 'metal_painted', roughness: 0.46, metallic: 0.35 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.82 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.32, metallic: 0.5 },
};

const WHITE = rgb('ece9e2'),
  PALE = rgb('f5f2ec'),
  SHADE = rgb('d5d0c6'),
  STONE = rgb('a9a294'),
  ROOF = rgb('565c60'),
  ROOF_B = rgb('3f4346'),
  SILVER = rgb('b3bac0'),
  SILVER_B = rgb('9aa2a9'),
  GOLD = rgb('e2ac3a'),
  GOLD_B = rgb('c9963a'),
  GLASS = rgb('2c3238'),
  WOOD = rgb('5d3a26'),
  BRONZE = rgb('3f352c'),
  FRESCO = rgb('9a744f'),
  FRESCO_B = rgb('7b5236'),
  FADED = rgb('d3c6b2');

const X0 = -16.5, X1 = 13.6, ZG = 19.35, ZB = 12.3, B0 = -1.6;
const LOP = 0.75;
/** Bays of the long fronts, west to east: [from, to, top]. */
const BAYS = [[-16.5, -8, 'shed'], [-8, -3.3, 'arch', 1.6], [-3.3, 0.6, 'arch', 1.5], [0.6, 7.1, 'arch', 2.2], [7.1, 13.6, 'shed']];
const LOW = 12.5, UP = 17;
const MAIN = [3.7, 0];
const HELMET = [[0, 0.9], [0.06, 0.97], [0.16, 1], [0.27, 0.985], [0.38, 0.92], [0.48, 0.8], [0.58, 0.62], [0.68, 0.44], [0.78, 0.28], [0.89, 0.14], [1, 0.06]];
const HALF = [[0, 0.97], [0.08, 1], [0.18, 0.985], [0.3, 0.94], [0.4, 0.87], [0.5, 0.76], [0.6, 0.59], [0.7, 0.4], [0.8, 0.23], [0.9, 0.12], [1, 0.05]];

const pick = (detail, ...values) => values[detail];
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A flat thing standing off a wall: its front, its sides and, when `caps`, its top and underside. */
function strip(out, slot, F, u0, u1, y0, y1, d0, d1, color, caps = false) {
  pane(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
  if (!caps) return;
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
}

/** Points of an arch over half-width hw, [u, y] from left to right. */
const archPts = (hw, rise, n, keel = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const c = -Math.cos((i / n) * Math.PI);
    const s = Math.sin((i / n) * Math.PI);
    return [hw * c, rise * ((1 - keel) * s + keel * Math.pow(1 - Math.abs(c), 1.6))];
  });

/** A round-headed (or keeled) opening filled with one colour. */
function archPane(out, slot, F, u, y0, hw, spring, rise, n, d, color, keel = 0) {
  const p = [[-hw, y0], [hw, y0], ...archPts(hw, rise, n, keel).reverse().map(([a, b]) => [a, spring + b])];
  for (let i = 1; i + 1 < p.length; i++) {
    if (Math.hypot(p[i][0] - p[i + 1][0], p[i][1] - p[i + 1][1]) < 1e-4) continue;
    tri(out, slot, F.P(u + p[0][0], p[0][1], d), F.P(u + p[i][0], p[i][1], d), F.P(u + p[i + 1][0], p[i + 1][1], d), color);
  }
}

/** The band between two arches on a wall, its outer and inner edges carried back to the wall. */
function archivolt(out, slot, F, u, y, inner, outer, d1, d0, color, reveal = false) {
  const p = (q, d) => F.P(u + q[0], y + q[1], d);
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    quad4(out, slot, p(a, d1), p(b, d1), p(B, d1), p(A, d1), color);
    if (d0 !== undefined) quad4(out, slot, p(A, d1), p(B, d1), p(B, d0), p(A, d0), color);
    if (reveal) quad4(out, slot, p(a, d0), p(b, d0), p(b, d1), p(a, d1), color);
  }
}

/** A hipped or mansard roof: from the rectangle lo [x0, z0, x1, z1] at y0 to hi at y1. */
function hip(out, slot, lo, hi, y0, y1, color, { top = slot, topColor = color } = {}) {
  const ring = ([a, b, c, d], y) => [[a, y, d], [c, y, d], [c, y, b], [a, y, b]];
  const L = ring(lo, y0), H = ring(hi, y1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const same = Math.hypot(H[i][0] - H[j][0], H[i][2] - H[j][2]) < 1e-4;
    if (same) tri(out, slot, L[i], L[j], H[i], color);
    else quad4(out, slot, L[i], L[j], H[j], H[i], color);
  }
  if (Math.abs(hi[2] - hi[0]) > 1e-4 && Math.abs(hi[3] - hi[1]) > 1e-4) quad4(out, top, ...H, topColor);
}

/** An onion or helmet dome from its lip at y0 to its tip at y1; `belly` is its widest radius. */
function onion(out, slot, c, belly, y0, y1, sides, color, detail, { lip = 0.84, shape = ONION } = {}) {
  const pts = detail > 1 ? shape : shape.filter((_, i) => (detail ? i % 2 === 0 : [0, 2, 4, 6, 10].includes(i)));
  const layers = pts.map(([t, r]) => [lerp(y0, y1, t), belly * r, belly * r]);
  layers[0][1] = layers[0][2] = belly * lip;
  lathe(out, slot, c, layers, sides, color);
}
const ONION = [[0, 0.84], [0.07, 0.94], [0.16, 0.995], [0.26, 0.99], [0.37, 0.93], [0.48, 0.8], [0.58, 0.61], [0.67, 0.41], [0.77, 0.23], [0.88, 0.11], [1, 0.045]];

/** An Orthodox cross, broad side to the west and east, on a small ball. */
function cross(out, slot, [x, z], y, h, color, detail) {
  const t = Math.max(0.09, h * 0.035);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y, t * 1.3, t * 1.3], [y + h, t * 0.8, t * 0.8]], 3, color);
    if (detail === 1) abox(out, slot, [x - t, y + h * 0.62, z - h * 0.24], [x + t, y + h * 0.7, z + h * 0.24], color);
    return;
  }
  lathe(out, slot, [x, z], [[y, h * 0.03, h * 0.03], [y + h * 0.08, h * 0.085, h * 0.085], [y + h * 0.16, h * 0.03, h * 0.03]], detail === 3 ? 10 : 6, color);
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.62, z - h * 0.26], [x + t * 0.8, y + h * 0.62 + t * 2, z + h * 0.26], color);
  abox(out, slot, [x - t * 0.8, y + h * 0.8, z - h * 0.12], [x + t * 0.8, y + h * 0.8 + t * 2, z + h * 0.12], color);
  if (detail === 3) quad4(out, slot, [x + t * 0.9, y + h * 0.36, z + h * 0.14], [x + t * 0.9, y + h * 0.44, z - h * 0.14], [x + t * 0.9, y + h * 0.44 + t * 2, z - h * 0.14], [x + t * 0.9, y + h * 0.36 + t * 2, z + h * 0.14], color);
}

/** Barrel vault roof over a bay: `axis` 'x' or 'z', centred at c, from a to b, open underneath. */
function barrel(out, slot, axis, c, a, b, hw, y, rise, n, color) {
  const p = archPts(hw, rise, n);
  const at = (q, k) => (axis === 'x' ? [k, y + q[1], c + q[0]] : [c + q[0], y + q[1], k]);
  for (let i = 0; i < n; i++) {
    const v = [at(p[i], a), at(p[i], b), at(p[i + 1], b), at(p[i + 1], a)];
    quad4(out, slot, ...(axis === 'x' ? v.reverse() : v), color);
  }
}
/** Draws points given for the south side on the side `s`, turning the winding on the north. */
const sided = (out, s) => (slot, pts, color) => {
  const p = pts.map(([x, y, z]) => [x, y, s * z]);
  if (s < 0) p.reverse();
  (p.length === 3 ? tri : quad4)(out, slot, ...p, color);
};

/** An arched window, dark, in a slightly shaded splay with a sill. */
function win(out, F, u, y0, y1, w, detail, d = 0) {
  if (detail < 2) return pane(out, 'paint', F, u - w * 0.55, u + w * 0.55, y0, y1, d + 0.12, GLASS);
  const r = w / 2, m = detail === 3 ? (w > 1.4 ? 12 : 8) : 3;
  archPane(out, 'paint', F, u, y0, r, y1 - r, r, m, d + 0.06, GLASS);
  if (detail < 3) return;
  archivolt(out, 'plaster', F, u, y1 - r, archPts(r, r, m), archPts(r + 0.16, r + 0.16, m), d + 0.12, d, SHADE);
  for (const s of [-1, 1]) strip(out, 'plaster', F, u + s * (r + 0.08) - 0.08, u + s * (r + 0.08) + 0.08, y0, y1 - r, d, d + 0.12, SHADE);
  fbox(out, 'roof', F, u - r - 0.25, u + r + 0.25, y0 - 0.12, y0, d - 0.05, d + 0.28, ROOF_B, { bottom: true });
  if (w > 1.4) for (const y of [0.33, 0.66]) strip(out, 'plaster', F, u - r, u + r, lerp(y0, y1 - r, y) - 0.05, lerp(y0, y1 - r, y) + 0.05, d + 0.06, d + 0.12, SHADE);
}

/** A flat buttress strip on its stone foot, with the brown eaves block on its head. */
function lopatka(out, F, u, w, top, d, detail, cap = true) {
  fbox(out, 'plaster', F, u - w / 2, u + w / 2, B0, top, -0.2, d, WHITE);
  if (detail < 2) return;
  fbox(out, 'plaster', F, u - w / 2 - 0.1, u + w / 2 + 0.1, B0, 1.1, -0.1, d + 0.12, STONE);
  if (cap) fbox(out, 'roof', F, u - w / 2 - 0.15, u + w / 2 + 0.15, top - 0.05, top + 0.42, -0.1, d + 0.28, ROOF_B, { bottom: true });
}

/** The arched lip of a barrel roof standing off its gable. */
function lip(out, F, u, y, hw, rise, n, d, th = 0.24) {
  archivolt(out, 'roof', F, u, y, archPts(hw - th * 0.6, rise - th, n), archPts(hw, rise, n), d, 0, ROOF_B, true);
}

/** The recessed white portal: stepped arches round a two-leaved door. */
function portal(out, F, u, hw, spring, detail, color, d = 0) {
  const m = pick(detail, 2, 3, 8, 16);
  archPane(out, 'paint', F, u, 0.1, hw, spring, hw, m, d + 0.14, color);
  if (detail < 2) return;
  const steps = detail === 3 ? [[0, 0.32, 0.3], [0.32, 0.68, 0.46], [0.68, 1.02, 0.62]] : [[0, 1, 0.5]];
  for (const [a, b, e] of steps) {
    archivolt(out, 'plaster', F, u, spring, archPts(hw + a, hw + a, m), archPts(hw + b, hw + b, m), d + e, d, a ? PALE : SHADE, true);
    for (const s of [-1, 1]) fbox(out, 'plaster', F, u + s * (hw + (a + b) / 2) - (b - a) / 2, u + s * (hw + (a + b) / 2) + (b - a) / 2, B0, spring, d - 0.1, d + e, a ? PALE : SHADE);
  }
  if (detail < 3) return;
  // Capitals of the jambs, and the leaves of the door.
  for (const s of [-1, 1]) for (const y of [spring - 0.3, spring * 0.5]) fbox(out, 'plaster', F, u + s * (hw + 0.55) - 0.6, u + s * (hw + 0.55) + 0.6, y, y + 0.3, d, d + 0.78, PALE, { bottom: true });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) strip(out, 'paint', F, u + s * hw * 0.5 - hw * 0.36, u + s * hw * 0.5 + hw * 0.36, 0.4 + k * spring * 0.31, 0.4 + k * spring * 0.31 + spring * 0.24, d + 0.14, d + 0.22, color === WOOD ? rgb('6f4930') : rgb('54483b'), true);
}

/** The two-storey gallery along one side (`s` +1 south, -1 north), with its bays, portal and lean-to roofs. */
function gallery(out, s, detail) {
  const q = sided(out, s);
  const F = facade([0, s * ZG], [s, 0]);
  const n = pick(detail, 3, 6, 10, 20), zo = ZG + 1.05, hi = 16;
  for (const [a, b, top, rise] of BAYS) {
    const u = (s * (a + b)) / 2, hw = (b - a) / 2;
    if (top === 'arch') {
      archPane(out, 'plaster', F, u, B0, hw, LOW, rise, n, 0, WHITE);
      barrel(out, 'roof', 'z', (a + b) / 2, s > 0 ? ZB - 0.1 : -ZG, s > 0 ? ZG : -ZB + 0.1, hw, LOW, rise + 0.12, n, ROOF);
      if (detail > 1) lip(out, F, u, LOW, hw, rise + 0.12, n, 1.05);
      else if (detail) archivolt(out, 'roof', F, u, LOW, archPts(hw - 0.2, rise - 0.25, n), archPts(hw, rise + 0.12, n), 0.5, 0, ROOF_B);
      continue;
    }
    q('plaster', [[a, B0, ZG], [b, B0, ZG], [b, 13, ZG], [a, 13, ZG]], WHITE);
    const [xa, xb] = [a === X0 ? a - 0.3 : a, b === X1 ? b + 0.3 : b];
    q('roof', [[xa, 12.8, zo], [xb, 12.8, zo], [xb, hi + 0.2, ZB], [xa, hi + 0.2, ZB]], ROOF);
    q('roof', [[xa, 12.45, zo], [xb, 12.45, zo], [xb, 12.8, zo], [xa, 12.8, zo]], ROOF_B);
    q('roof', [[xa, 12.45, ZG - 0.05], [xb, 12.45, ZG - 0.05], [xb, 12.45, zo], [xa, 12.45, zo]], ROOF_B);
    // Ends of the roof, over the gable wall and against the barrels.
    for (const [x, e] of [[xa, -1], [xb, 1]]) {
      const v = [[x, 12.45, zo], [x, 12.45, ZB], [x, hi + 0.2, ZB], [x, 12.8, zo]];
      if (e < 0) v.reverse();
      const outer = x === xa ? a === X0 : b === X1;
      if (!outer) q('roof', v, ROOF_B);
      else {
        const w = [[x, 12.45, zo], [x, hi - 0.15, ZB], [x, hi + 0.2, ZB], [x, 12.8, zo]];
        q('roof', e > 0 ? w : w.reverse(), ROOF_B);
        const x1 = e > 0 ? X1 : X0;
        const k = [[x1, 12.45, zo], [x1, hi - 0.15, ZB], [x, hi - 0.15, ZB], [x, 12.45, zo]];
        q('roof', e > 0 ? k : k.reverse(), ROOF_B);
      }
    }
  }
  q('plaster', [[X1, B0, ZG], [X1, B0, ZB - 0.1], [X1, hi, ZB - 0.1], [X1, 13, ZG]], WHITE);
  q('plaster', [[X0, B0, ZB - 0.1], [X0, B0, ZG], [X0, 13, ZG], [X0, hi, ZB - 0.1]], WHITE);

  const at = (x) => s * x;
  if (detail === 0) {
    archPane(out, 'paint', F, at(3.85), 0.1, 1.2, 3, 1.2, 2, 0.14, WOOD);
    return;
  }
  for (const x of [X0 + 0.55, -8, -3.3, 0.6, 7.1, X1 - 0.55]) lopatka(out, F, at(x), detail > 1 ? 1.1 : 1.3, 12.5, LOP, detail);
  if (s < 0) lopatka(out, F, at(-12.3), 1, 12.5, LOP, detail);
  // Windows: tall ones below, small ones above.
  const low = s > 0 ? [[-12.2, 1], [-5.65, 1], [-1.35, 1], [10.3, 1]] : [[-14.3, 1.05], [-10.1, 1.05], [-5.65, 1.1], [-1.35, 1.1], [10.3, 1.15]];
  for (const [x, w] of low) win(out, F, at(x), 1.8, 5.4, w, detail);
  const up = s > 0 ? [[-5.65, 0.8], [-1.35, 0.8], [3.85, 0.7], [10.3, 0.5]] : [[-14.3, 0.9], [-10.1, 0.9], [-5.65, 0.95], [-1.35, 0.95], [3.85, 0.95], [10.3, 0.95]];
  for (const [x, w] of up) win(out, F, at(x), s > 0 ? 10.1 : 9.7, 11.6, w, detail);
  if (s > 0) for (const x of [-14.2, -10.4]) pane(out, 'paint', F, x - 0.32, x + 0.32, 10.6, 11.5, 0.12, GLASS);
  if (s > 0 && detail > 1) for (const x of [-5.65, -1.35]) win(out, F, x, 6.4, 7.2, 0.5, 2);
  portal(out, F, at(3.85), 1.15, 3, detail, WOOD);
  win(out, F, at(3.85), 5.7, 8.3, 2.3, detail);
  if (detail < 2) return;
  // Frame of the great window: posts, a sill on brackets and three little kokoshniks.
  const u = at(3.85);
  for (const k of [-1, 1]) {
    fbox(out, 'plaster', F, u + k * 1.62 - 0.2, u + k * 1.62 + 0.2, 5.5, 8.5, -0.1, 0.24, PALE, { bottom: true });
    if (detail === 3) for (const y of [5.5, 6.9, 8.2]) fbox(out, 'plaster', F, u + k * 1.62 - 0.3, u + k * 1.62 + 0.3, y, y + 0.3, -0.1, 0.36, PALE, { bottom: true });
  }
  fbox(out, 'plaster', F, u - 2, u + 2, 8.45, 8.75, -0.1, 0.36, PALE, { bottom: true });
  fbox(out, 'plaster', F, u - 1.95, u + 1.95, 5.2, 5.45, -0.1, 0.36, PALE, { bottom: true });
  if (detail === 3) for (const k of [-1.25, 0, 1.25]) {
    archPane(out, 'plaster', F, u + k, 8.7, 0.6, 8.75, 0.62, 8, 0.2, PALE, 0.5);
    archivolt(out, 'plaster', F, u + k, 8.75, archPts(0.42, 0.42, 8, 0.5), archPts(0.6, 0.62, 8, 0.5), 0.34, 0.2, WHITE, true);
  }
  // Stone foot showing through the plaster.
  const xs = [X0, -8, -3.3, 0.6, 7.1, X1];
  for (let i = 0; i < 5; i++) {
    if (i === 3) for (const [a, b] of [[0.6, 1.3], [6.4, 7.1]]) strip(out, 'plaster', F, Math.min(at(a), at(b)), Math.max(at(a), at(b)), B0, 1, -0.05, 0.13, STONE, true);
    else strip(out, 'plaster', F, Math.min(at(xs[i]), at(xs[i + 1])), Math.max(at(xs[i]), at(xs[i + 1])), B0, 1, -0.05, 0.13, STONE, true);
  }
}

/** The upper row of gables, behind the gallery roofs, on the side `s`. */
function upper(out, s, detail) {
  const q = sided(out, s), F = facade([0, s * ZB], [s, 0]);
  const n = pick(detail, 3, 6, 10, 18), D = detail > 1 ? 0.55 : 0;
  q('plaster', [[-8, LOW, ZB], [7.1, LOW, ZB], [7.1, UP, ZB], [-8, UP, ZB]], WHITE);
  for (const [a, b, rise] of [[-8, -3.3, 1.8], [0.6, 7.1, 2.5]]) {
    const u = (s * (a + b)) / 2, hw = (b - a) / 2;
    archPane(out, 'plaster', F, u, UP, hw, UP + 0.001, rise, n, 0, WHITE);
    if (D) lip(out, F, u, UP, hw, rise + 0.12, n, D);
    if (detail === 3) archivolt(out, 'plaster', F, u, UP, archPts(hw - 0.55, rise - 0.5, n), archPts(hw - 0.3, rise - 0.26, n), 0.14, 0, PALE, true);
  }
  // The pointed gable with its steep roof.
  const [a, b, p] = [-3.3, 0.6, 20.5], c = (a + b) / 2, e = ZB + (D || 0.1);
  q('plaster', [[a, UP, ZB], [b, UP, ZB], [c, p, ZB]], WHITE);
  q('roof', [[a, UP, e], [c, p + 0.15, e], [c, p + 0.15, 0.5], [a, UP, 0.5]], ROOF);
  q('roof', [[c, p + 0.15, e], [b, UP, e], [b, UP, 0.5], [c, p + 0.15, 0.5]], ROOF);
  if (D) {
    q('roof', [[a, UP - 0.3, e], [c, p - 0.2, e], [c, p + 0.15, e], [a, UP, e]], ROOF_B);
    q('roof', [[c, p - 0.2, e], [b, UP - 0.3, e], [b, UP, e], [c, p + 0.15, e]], ROOF_B);
    q('roof', [[a, UP - 0.3, ZB], [c, p - 0.2, ZB], [c, p - 0.2, e], [a, UP - 0.3, e]], ROOF_B);
    q('roof', [[c, p - 0.2, ZB], [b, UP - 0.3, ZB], [b, UP - 0.3, e], [c, p - 0.2, e]], ROOF_B);
  }
  if (!detail) return;
  for (const [x, y] of [[-5.65, 15.2], [-1.35, 15.2], [2.3, 15.2]]) win(out, F, s * x, y, y + 1.5, 0.75, detail);
  for (const x of [-7.75, -3.3, 0.6, 6.85]) fbox(out, 'plaster', F, s * x - 0.28, s * x + 0.28, LOW, UP - 0.05, -0.1, 0.3, PALE);
}

/** A drum on [x, z] with arched windows under a blind arcade, and its dome and cross. */
function drum(out, c, r, y0, y1, detail, { windows, h, w, drop, belly, tip, slot = 'silver', color = SILVER, shape = HELMET, crossH, square }) {
  const sides = pick(detail, r < 3 ? 6 : 7, 12, 20, 36);
  lathe(out, 'plaster', c, [[y0, r, r], [y1, r, r]], sides, WHITE, { capTop: false });
  if (detail === 0) {
    lathe(out, slot, c, [[0, 0.92], [0.28, 1], [0.6, 0.58], [1, 0.05]].map(([t, k]) => [lerp(y1 - 0.08, tip, t), belly * k, belly * k]), sides, color);
    return cross(out, 'gold', c, tip - 0.15, crossH, GOLD, 0);
  }
  if (detail > 1) lathe(out, 'plaster', c, [[y1 - 0.42, r, r], [y1 - 0.3, r * 1.03, r * 1.03], [y1 - 0.06, belly * 0.99, belly * 0.99]], sides, PALE);
  onion(out, slot, c, belly, y1 - 0.08, tip, sides, color, detail, { lip: shape[0][1], shape });
  if (detail > 1) lathe(out, slot, c, [[y1 - 0.1, belly * 0.9, belly * 0.9], [y1 - 0.08, belly * 1.03, belly * 1.03], [y1 + 0.1, belly * 1.03, belly * 1.03], [y1 + 0.14, belly * 0.95, belly * 0.95]], sides, slot === 'gold' ? GOLD_B : SILVER_B);
  cross(out, 'gold', c, tip - 0.15, crossH, GOLD, detail);
  const m = detail === 1 ? Math.min(windows, 6) : windows;
  for (let i = 0; i < m; i++) {
    const a = ((i + 0.5) / m) * TAU;
    const F = facade([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    win(out, F, 0, y1 - drop - h, y1 - drop, w, detail, square ? 0.03 : 0.02);
  }
  if (detail < 2) return;
  // The blind arcade of cord mouldings under the eaves.
  const k = windows * 2, hw = (Math.PI * r) / k;
  for (let i = 0; i < k; i++) {
    const a = ((i + 0.5) / k) * TAU;
    const F = facade([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    const g = Math.min(hw * 0.95, drop - 0.55), e = detail === 3 ? 8 : 4;
    archivolt(out, 'plaster', F, 0, y1 - 0.45 - g, archPts(hw * 0.8, g - 0.17, e), archPts(hw * 0.97, g, e), 0.2, detail === 3 ? -0.05 : undefined, SHADE, detail === 3);
  }
}

/** An apse on the ring `pts` ([x, z] from north to south) under a low half-dome centred at `c`. */
function apse(out, pts, c, top, rise, detail, frieze = true) {
  const m = pick(detail, 1, 2, 3, 6), n = pts.length - 1;
  const at = (i, j) => {
    const t = j / m, k = 1.07 * Math.cos((t * Math.PI) / 2);
    return [c[0] + (pts[i][0] - c[0]) * k, top + rise * Math.sin((t * Math.PI) / 2), c[1] + (pts[i][1] - c[1]) * k];
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    quad4(out, 'plaster', [b[0], B0, b[1]], [a[0], B0, a[1]], [a[0], top, a[1]], [b[0], top, b[1]], WHITE);
    for (let j = 0; j < m; j++) {
      const q = [at(i + 1, j), at(i, j), at(i, j + 1), at(i + 1, j + 1)];
      if (j === m - 1) tri(out, 'roof', q[0], q[1], q[2], ROOF);
      else quad4(out, 'roof', ...q, ROOF);
    }
    if (detail < 2) continue;
    const [e, f] = [at(i, 0), at(i + 1, 0)];
    quad4(out, 'roof', [a[0], top - 0.12, a[1]], e, f, [b[0], top - 0.12, b[1]], ROOF_B);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const F = facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [(a[0] - b[0]) / L, (a[1] - b[1]) / L]);
    if (detail === 3) strip(out, 'plaster', F, -L / 2, L / 2, B0, 0.8, -0.05, 0.12, STONE, true);
    if (!frieze || L < 0.5) continue;
    pane(out, 'plaster', F, -L / 2, L / 2, top - 0.42, top - 0.14, 0.14, PALE);
    const k = Math.max(1, Math.round(L / 0.62)), w = L / k / 2;
    if (detail === 3) for (let j = 0; j < k; j++) archivolt(out, 'plaster', F, -L / 2 + (2 * j + 1) * w, top - 0.86, archPts(w * 0.62, w * 0.8, 4), archPts(w * 0.98, 0.45, 4), 0.14, undefined, SHADE);
  }
}

const round = (c, r, n, a0 = -90, a1 = 90) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (lerp(a0, a1, i / n) * Math.PI) / 180;
  return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
});

/** A low round chapel at the foot of the east wall, under a helmet roof. */
function chapel(out, c, r, top, tip, detail, angles) {
  const sides = pick(detail, 6, 12, 20, 36);
  lathe(out, 'plaster', c, [[B0, r, r], [top, r, r]], sides, WHITE, { capTop: false });
  const p = pick(detail, [[0, 1.08], [0.7, 0.7], [1, 0.05]], [[0, 1.08], [0.35, 0.92], [0.75, 0.6], [1, 0.05]], [[0, 1.08], [0.2, 1], [0.45, 0.86], [0.7, 0.65], [0.9, 0.38], [1, 0.06]], [[0, 1.08], [0.08, 1.02], [0.22, 0.96], [0.4, 0.88], [0.57, 0.76], [0.73, 0.61], [0.86, 0.44], [0.95, 0.24], [1, 0.05]]);
  lathe(out, 'roof', c, p.map(([t, k]) => [lerp(top - 0.05, tip, t), r * k, r * k]), sides, ROOF, { capTop: true });
  if (detail > 1) {
    lathe(out, 'roof', c, [[top - 0.2, r * 0.99, r * 0.99], [top - 0.05, r * 1.08, r * 1.08]], sides, ROOF_B);
    lathe(out, 'plaster', c, [[B0, r + 0.14, r + 0.14], [0.6, r + 0.14, r + 0.14], [0.7, r + 0.01, r + 0.01]], sides, STONE);
  }
  if (detail) for (const [g, y0, y1, w] of angles) {
    const a = (g * Math.PI) / 180, F = facade([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    win(out, F, 0, y0, y1, w, detail, 0.03);
  }
}

/** East end: three tall apses, the round chapels, and the quarter-round roofs of the corner bays. */
function east(out, detail) {
  const E = facade([X1, 0], [0, -1]);
  const n = pick(detail, 2, 4, 6, 12);
  const oct = [[X1 - 0.1, -4.25], [17.36, -4.25], [19.85, -1.76], [19.85, 1.76], [17.36, 4.25], [X1 - 0.1, 4.25]];
  apse(out, oct, [X1, 0], 17, 1.7, detail);
  for (const s of [-1, 1]) {
    const c = [14.25, s * 6.7], ring = [[X1 - 0.1, c[1] - 2.6], ...round(c, 2.6, pick(detail, 3, 4, 8, 14)), [X1 - 0.1, c[1] + 2.6]];
    apse(out, ring, [X1, c[1]], 16.2, 1.5, detail);
    // Quarter vault over the corner bay, and the end wall under it.
    const q = sided(out, s), P = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * (Math.PI / 2); return [7.7 + 4.75 * Math.cos(a), 16.25 + 2.65 * Math.sin(a)]; });
    const xe = X1 + (detail > 1 ? 0.4 : 0.05);
    for (let i = 0; i < n; i++) {
      const [[z0, y0], [z1, y1]] = [P[i], P[i + 1]];
      q('roof', [[7.1, y0, z0], [xe, y0, z0], [xe, y1, z1], [7.1, y1, z1]], ROOF);
      q('plaster', [[X1, 16.1, 7.7], [X1, y1, z1], [X1, y0, z0]], WHITE);
      if (detail < 2) continue;
      q('roof', [[xe, y0 - 0.25, z0], [xe, y1 - 0.25, z1], [xe, y1, z1], [xe, y0, z0]], ROOF_B);
      q('roof', [[X1, y0 - 0.25, z0], [X1, y1 - 0.25, z1], [xe, y1 - 0.25, z1], [xe, y0 - 0.25, z0]], ROOF_B);
    }
    if (detail) fbox(out, 'plaster', E, s * 11.75 - 0.6, s * 11.75 + 0.6, B0, 16.1, -0.2, 0.6, WHITE);
    if (detail > 1) fbox(out, 'roof', E, s * 11.75 - 0.75, s * 11.75 + 0.75, 16.05, 16.25, -0.1, 0.8, ROOF_B, { bottom: true });
    if (detail) win(out, E, s * 10.2, 8.4, 9.7, 0.6, detail);
    if (detail) win(out, E, s * 15.8, 9, 10.6, 0.85, detail);
    if (detail) lopatkaEast(out, E, s, detail);
    if (detail) {
      const F = facade([c[0] + 2.6, c[1]], [0, -1]);
      win(out, F, 0, 5.4, 9, 0.85, detail, 0.04);
    }
  }
  // The great gable over the apse.
  const m = pick(detail, 4, 6, 10, 18);
  archPane(out, 'plaster', E, 0, 16.9, 3.9, 17, 2.6, m, detail ? 0.12 : 0.1, WHITE);
  barrel(out, 'roof', 'x', 0, -8, X1 + 0.12, 3.9, 17, 2.72, m, ROOF);
  if (detail > 1) lip(out, facade([X1 + 0.1, 0], [0, -1]), 0, 17, 3.9, 2.72, m, 0.4);
  if (detail) {
    // Apse windows: one high on each face, a row at the foot, and the bare masonry left open there.
    for (const [x, z, a] of [[19.85, 0, 0], [18.605, -3.005, -45], [18.605, 3.005, 45]]) {
      const t = (a * Math.PI) / 180, F = facade([x, z], [Math.sin(t), -Math.cos(t)]);
      win(out, F, 0, 11.4, 13.8, 1.1, detail, 0.02);
      if (detail > 1) strip(out, 'plaster', F, -1.45, 1.45, 2.3, 6, -0.05, 0.1, STONE, detail === 3);
      for (const u of detail > 1 ? [-0.8, 0.8] : [0]) win(out, F, u, 2.8, 5.2, 0.85, detail, 0.1);
    }
    if (detail > 1) for (const [x, z] of oct.slice(1, 5)) lathe(out, 'plaster', [x, z], [[B0, 0.24, 0.24], [16.4, 0.24, 0.24]], detail === 3 ? 10 : 6, PALE, { capTop: true });
  }
  chapel(out, [13.8, 15.25], 4, 5.5, 8.5, detail, [[0, 1.9, 3.9, 0.95], [55, 1.9, 3.9, 0.95]]);
  if (detail) chapel(out, [14.4, 10.4], 3.7, 4.2, 6.3, detail, [[-30, 1.6, 3, 0.75], [0, 1.9, 2.9, 0.4], [22, 1.6, 3, 0.8]]);
  chapel(out, [13.8, -15.9], 3.35, 5, 7.5, detail, [[-45, 1.8, 3.6, 0.85], [10, 1.8, 3.6, 0.85]]);
}

function lopatkaEast(out, E, s, detail) {
  if (detail > 1) for (const a of [18.6]) fbox(out, 'plaster', E, s * a - 0.5, s * a + 0.5, B0, 12.9, -0.2, 0.35, WHITE);
}

/** West front: gallery ends, two gabled bays, the frescoed middle bay and the stair tower. */
function west(out, detail) {
  const W = facade([X0, 0], [0, 1]);
  const n = pick(detail, 3, 6, 10, 18);
  for (const [a, b, rise, x1] of [[-ZB, -7.8, 1.4, -8], [-7.8, -3.4, 1.4, -8], [-3.4, 3.4, 2.2, -8]]) {
    const u = (a + b) / 2, hw = (b - a) / 2;
    archPane(out, 'plaster', W, u, 16, hw, 16.2, rise, n, 0, WHITE);
    barrel(out, 'roof', 'x', u, X0, x1, hw, 16.2, rise + 0.12, n, ROOF);
    if (detail > 1) lip(out, W, u, 16.2, hw, rise + 0.12, n, hw > 3 ? 0.95 : 0.6);
  }
  // Stair tower: a plain block with a low slab roof.
  abox(out, 'plaster', [X0, B0, 3.4], [-8, 17.6, ZB], WHITE);
  if (detail) abox(out, 'roof', [X0 - 0.35, 17.6, 3.1], [-7.7, 17.85, ZB + 0.35], ROOF_B, { bottom: true });
  if (detail) for (const [u, w, top] of [[-18.8, 1, 13], [-ZB + 0.3, 0.9, 16], [-7.8, 0.7, 16.1], [-3.4, 0.7, 16.1], [3.4, 0.7, 17.5], [ZB - 0.35, 0.9, 17.5], [18.8, 1, 13]]) {
    fbox(out, 'plaster', W, u - w / 2, u + w / 2, B0, top, -0.2, 0.42, WHITE);
    if (detail === 3) fbox(out, 'plaster', W, u - w / 2 - 0.08, u + w / 2 + 0.08, B0, 0.95, -0.1, 0.55, STONE);
  }
  // The great faded fresco, the hood over the door and the bronze-doored portal.
  archPane(out, 'paint', W, 0, 5.8, 3, 15.4, 2.55, pick(detail, 4, 6, 12, 22), 0.13, FRESCO);
  if (detail === 0) return;
  if (detail > 1) {
    archivolt(out, 'paint', W, 0, 15.4, archPts(2.65, 2.2, n), archPts(3, 2.55, n), 0.2, 0, FRESCO_B);
    for (const s of [-1, 1]) strip(out, 'paint', W, s * 2.82 - 0.18, s * 2.82 + 0.18, 5.8, 15.4, 0, 0.2, FRESCO_B);
    // Where the painting has worn away to the plaster, and the three seated figures above it.
    for (const [a, b, y0, y1] of [[-0.95, 0.8, 9.4, 14.2], [-1.6, -0.95, 9.4, 11.6], [0.8, 1.5, 9.8, 12.4], [1.4, 2.4, 6.4, 8.2]]) pane(out, 'paint', W, a, b, y0, y1, 0.2, FADED);
    if (detail === 3) for (const [u, y, h] of [[0, 15, 1.7], [-1.5, 14.6, 1.5], [1.5, 14.6, 1.5]]) {
      archPane(out, 'paint', W, u, y, 0.5, y + h * 0.6, h * 0.4, 8, 0.21, u ? FRESCO_B : rgb('b08a5c'));
      archPane(out, 'gold', W, u, y + h, 0.3, y + h + 0.16, 0.3, 8, 0.23, GOLD_B);
    }
    archivolt(out, 'paint', W, 0, 7.3, archPts(1.05, 1.05, n), archPts(1.45, 1.45, n), 0.3, 0.1, rgb('8a4f3a'), true);
    for (const s of [-1, 1]) strip(out, 'paint', W, s * 1.25 - 0.2, s * 1.25 + 0.2, 5.9, 7.3, 0.1, 0.3, rgb('8a4f3a'));
  }
  win(out, W, 0, 5.9, 8.3, 2.05, detail, 0.14);
  quad4(out, 'roof', W.P(-3.3, 5.2, 1.5), W.P(3.3, 5.2, 1.5), W.P(3.3, 5.8, 0.1), W.P(-3.3, 5.8, 0.1), ROOF);
  quad4(out, 'roof', W.P(-3.3, 5.65, 0.1), W.P(3.3, 5.65, 0.1), W.P(3.3, 5.05, 1.5), W.P(-3.3, 5.05, 1.5), ROOF_B);
  quad4(out, 'roof', W.P(-3.3, 5.05, 1.5), W.P(3.3, 5.05, 1.5), W.P(3.3, 5.2, 1.5), W.P(-3.3, 5.2, 1.5), ROOF_B);
  portal(out, W, 0, 1.2, 3.3, detail, BRONZE);
  if (detail > 1) fbox(out, 'plaster', W, -3, 3, B0, 0.12, 0, 1.9, STONE);
  // Windows of the bays and the little square lights of the stair.
  for (const [u, y0, y1, w] of [[-15.9, 1.8, 5.3, 1.1], [-15.9, 9.4, 11, 0.9], [-10.1, 1.8, 5.3, 1.05], [-10.1, 9.6, 11.1, 0.9], [-10.1, 13.6, 14.8, 0.6], [-5.6, 1.8, 5.3, 1.05], [-5.6, 9.8, 11, 0.7], [-5.6, 13.6, 14.8, 0.6], [15.4, 10.6, 11.9, 0.8]]) win(out, W, u, y0, y1, w, detail);
  for (const [u, y, w] of [[7.6, 13.9, 0.8], [8.8, 11, 0.9], [5.4, 7.6, 0.7], [9, 3.2, 0.7]]) pane(out, 'paint', W, u - w / 2, u + w / 2, y, y + w * 1.2, 0.12, GLASS);
  if (detail === 3) for (const [a, b] of [[-19.3, -3], [3, 19.3]]) strip(out, 'plaster', W, a, b, B0, 0.9, -0.05, 0.12, STONE, true);
}

function build(out, detail) {
  // Core of five aisles, and the higher crossing on which the drums stand.
  abox(out, 'plaster', [X0, B0, -ZB], [X1, 16.2, ZB], WHITE);
  abox(out, 'plaster', [-8, 16, -ZB + 0.05], [7.1, UP, ZB - 0.05], WHITE);
  abox(out, 'plaster', [7, 16, -7.7], [X1, 18.9, 7.7], WHITE);
  if (detail) abox(out, 'roof', [7, 18.9, -7.85], [X1 + 0.15, 19.05, 7.85], ROOF_B, { bottom: true });
  abox(out, 'plaster', [-5.2, UP - 0.5, -8.6], [7.05, 18.7, 8.6], WHITE);
  if (detail) abox(out, 'roof', [-5.35, 18.7, -8.75], [7.05, 18.85, 8.75], ROOF_B, { bottom: true });
  const n = pick(detail, 3, 6, 10, 18);
  for (const [a, b, rise] of [[-8, -3.3, 1.8], [0.6, 7.1, 2.5]]) barrel(out, 'roof', 'z', (a + b) / 2, -ZB, ZB, (b - a) / 2, UP, rise + 0.12, n, ROOF);
  for (const s of [1, -1]) {
    gallery(out, s, detail);
    upper(out, s, detail);
  }
  east(out, detail);
  west(out, detail);
  drum(out, MAIN, 3.55, 18.5, 27.8, detail, { windows: 8, h: 3.7, w: 1.1, drop: 2.5, belly: 4.05, tip: 34.6, slot: 'gold', color: GOLD, shape: HALF, crossH: 3 });
  for (const x of [-2, 9.4]) for (const z of [-5.6, 5.6]) drum(out, [x, z], 2.55, 17.5, 23.2, detail, { windows: 6, h: 3.4, w: 0.95, drop: 0.95, belly: 2.95, tip: 28.9, crossH: 2.1 });
  drum(out, [-12.4, 8], 4.2, 17.7, 21.8, detail, { windows: 6, h: 1.9, w: 0.8, drop: 1, belly: 4.5, tip: 29.6, crossH: 2.7 });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'roof', 'paint', 'gold', 'silver'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
