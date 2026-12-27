/**
 * The Swedish-ESO Submillimetre Telescope (SEST) on La Silla, Chile (1987, closed 2003): a mirrored dish of 15 m with its small secondary mirror on
 * four bent legs, a cone of struts behind it, on a low white house of sheet metal, behind a wall of rubble stone.
 *
 * Frame (footprint.json, heading 0): +X east, +Z south, to the parking place; the origin is the axis of the telescope. Y = 0 is its terrace at
 * 2,371.2 m. The dish looks south, 20 degrees above the horizon. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const range = (n) => Array.from({ length: n }, (_, i) => i);
const FACETS = [8, 12, 24, 56];

/** A straight bar from a to b, square in section; three-sided when `thin`. */
function rod(out, a, b, w, color, slot = 'trim', thin = false) {
  const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d);
  const e = d.map((v) => v / l);
  const n = Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const s = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
  const k = Math.hypot(...s);
  const u = s.map((v) => (v / k) * (w / 2));
  const m = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]];
  const at = (p, i, j) => p.map((v, q) => v + u[q] * i + m[q] * j);
  const loop = thin ? [[1, 1], [-1, 1], [0, -1]] : [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (const [q, [i, j]] of loop.entries()) {
    const [I, J] = loop[(q + 1) % loop.length];
    quad4(out, slot, at(a, i, j), at(b, i, j), at(b, I, J), at(a, I, J), color);
  }
}

/** A ring of walls or a cone frustum on a circle, open or closed. */
const tube = (out, slot, at, layers, detail, color, options = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), options.sides ?? FACETS[detail], color, { capTop: options.top ?? false, capBottom: false, rotation: options.rotation ?? 0 });

export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.6 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.18, metalness: 0.6 },
  stone: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.95 },
};

const WHITE = rgb('e9e7e0'),
  GREY = rgb('aeb4b8'),
  STEEL = rgb('c9ccce'),
  MIRROR = rgb('b9c4cf'),
  DARK = rgb('3f444a'),
  RUBBLE = rgb('8d7a66'),
  COPING = rgb('a79a89');
const TILT = (20 * Math.PI) / 180;
const HUB = [0, 9.7, 1.2];
const RIM = 7.5;
const FOCUS = 4.9;

/** A point of the dish's own frame: r out from the axis at angle a, d ahead of the middle of the mirror. */
const D = (r, a, d) => {
  const [x, y] = [Math.cos(a) * r, Math.sin(a) * r];
  return [HUB[0] + x, HUB[1] + y * Math.cos(TILT) + d * Math.sin(TILT), HUB[2] - y * Math.sin(TILT) + d * Math.cos(TILT)];
};
const bowl = (r) => (r * r) / (4 * FOCUS);

/** The mirror, its rim and the shell of struts behind it. */
function dish(out, detail) {
  const n = [12, 20, 40, 72][detail];
  const m = [2, 4, 7, 12][detail];
  const at = (i) => (i / n) * Math.PI * 2;
  const back = [[RIM, bowl(RIM) - 0.05], [RIM - 0.35, 1.7], [2.2, -1.5], [1.7, -1.7]];
  for (const i of range(n)) {
    const [a, b] = [at(i), at(i + 1)];
    for (const j of range(m)) {
      const [r, R] = [(RIM * j) / m, (RIM * (j + 1)) / m];
      if (j) quad4(out, 'roof', D(r, a, bowl(r)), D(R, a, bowl(R)), D(R, b, bowl(R)), D(r, b, bowl(r)), MIRROR);
      else tri(out, 'roof', D(0, 0, 0), D(R, a, bowl(R)), D(R, b, bowl(R)), MIRROR);
    }
    for (const j of range(back.length - 1)) {
      const [[r, d], [R, e]] = [back[j], back[j + 1]];
      quad4(out, 'trim', D(r, b, d), D(r, a, d), D(R, a, e), D(R, b, e), j ? WHITE : STEEL);
    }
    tri(out, 'trim', D(0, 0, -1.7), D(1.7, b, -1.7), D(1.7, a, -1.7), WHITE);
  }
  if (detail < 2) return;
  // The struts of the back shell, and the joints of the panels.
  const k = detail > 2 ? 24 : 12;
  for (const i of range(k)) {
    const [a, c, b] = [(i / k) * Math.PI * 2, ((i + 0.5) / k) * Math.PI * 2, ((i + 1) / k) * Math.PI * 2];
    rod(out, D(RIM - 0.3, a, 1.66), D(2.2, a, -1.56), 0.12, GREY, 'trim', true);
    if (detail > 2) for (const e of [a, b]) rod(out, D(RIM - 0.3, c, 1.5), D(4.7, e, -0.08), 0.09, GREY, 'trim', true);
  }
  if (detail > 2) for (const r of [2.6, 5.2]) for (const i of range(n)) rod(out, D(r, at(i), bowl(r) + 0.01), D(r, at(i + 1), bowl(r) + 0.01), 0.035, GREY, 'trim', true);
}

/** The secondary mirror on its four bent legs, and the hole in the middle of the dish. */
function secondary(out, detail) {
  if (detail < 1) return;
  const n = [8, 8, 14, 24][detail];
  const disc = (r, d, e, color, slot) => {
    for (const i of range(n)) {
      const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI * 2);
      quad4(out, slot, D(r, a, d), D(r, b, d), D(r, b, e), D(r, a, e), color);
      tri(out, slot, D(0, 0, e), D(r, a, e), D(r, b, e), color);
      tri(out, slot, D(0, 0, d), D(r, b, d), D(r, a, d), color);
    }
  };
  disc(0.8, 5.1, 5.7, MIRROR, 'roof');
  disc(0.55, 0.01, 0.12, DARK, 'trim');
  for (const i of range(4)) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const knee = D(4.6, a, 4);
    rod(out, D(5.1, a, bowl(5.1)), knee, 0.26, WHITE, 'trim', detail < 2);
    rod(out, knee, D(0.7, a, 5.45), 0.2, WHITE, 'trim', detail < 2);
  }
}

/** The house under the dish, with the fork that carries it. */
function house(out, detail) {
  const ring = [[-3.7, -2.6], [-2.6, -3.7], [2.6, -3.7], [3.7, -2.6], [3.7, 2.6], [2.6, 3.7], [-2.6, 3.7], [-3.7, 2.6]];
  extrude(out, 'wall', outwardRing(ring), -5, 2.9, WHITE, { topSlot: 'trim', topColor: STEEL });
  tube(out, 'trim', [0, -0.6], [[2.85, 2.1], [4.6, 1.9]], Math.min(detail, 2), WHITE, { top: true });
  // The two arms of the fork and the axle between them.
  for (const e of [-1, 1]) {
    const [a, b] = [e * 1.5, e * 2.15].sort((p, q) => p - q);
    abox(out, 'trim', [a, 2.88, -2.4], [b, 9.6, 0.2], WHITE);
  }
  abox(out, 'trim', [-1.5, 7.8, -2.6], [1.5, 10, -0.3], WHITE);
  if (detail < 2) return;
  const F = facade([0, 3.7], [1, 0]);
  fbox(out, 'trim', F, -1.3, 1.3, 0.05, 2.4, -0.02, 0.06, STEEL);
  if (detail > 2) fbox(out, 'trim', F, -0.03, 0.03, 0.05, 2.4, 0.05, 0.09, DARK);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % 8];
    rod(out, [a[0], 2.9, a[1]], [b[0], 2.9, b[1]], 0.2, STEEL);
  }
  // The stair and the platform on the west side.
  const y = 2.95;
  abox(out, 'trim', [-5.4, y - 0.15, -1.6], [-3.6, y, 1.4], STEEL);
  for (const [p, q] of [[[-5.35, -1.55], [-5.35, 1.35]], [[-5.35, 1.35], [-3.7, 1.35]]]) {
    for (const h of [0.55, 1.05]) rod(out, [p[0], y + h, p[1]], [q[0], y + h, q[1]], 0.06, WHITE, 'trim', true);
    for (const t of [0, 0.5, 1]) { const c = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; rod(out, [c[0], y, c[1]], [c[0], y + 1.05, c[1]], 0.06, WHITE, 'trim', true); }
  }
  const n = detail > 2 ? 12 : 6;
  for (const i of range(n)) abox(out, 'trim', [-5.4, (y * (i + 0.4)) / n, -1.6 - 3.4 + (3.4 * i) / n], [-4.5, (y * (i + 0.4)) / n + 0.06, -1.6 - 3.4 + (3.4 * i) / n + 0.3], STEEL);
  for (const x of [-5.4, -4.5]) rod(out, [x, 0, -5], [x, y, -1.6], 0.14, STEEL, 'trim', true);
}

/** The terrace's wall of rubble stone towards the parking place, open where the stair goes up; it ends short of the road in the west. */
function terrace(out, detail) {
  for (const [x, X] of [[-5.5, 2.2], [4.6, 13.5]]) {
    abox(out, 'stone', [x, -4, 8.2], [X, 0.55, 8.8], RUBBLE);
    if (detail > 1) abox(out, 'stone', [x - 0.05, 0.52, 8.15], [X + 0.05, 0.64, 8.85], COPING);
  }
  if (detail > 1) for (const i of range(6)) abox(out, 'stone', [2.2, -4, 8.3 + i * 0.34], [4.6, -0.02 - i * 0.17, 8.64 + i * 0.34], COPING);
}

function build(out, detail) {
  house(out, detail);
  dish(out, detail);
  secondary(out, detail);
  terrace(out, detail);
}

export const parts = { house, dish, secondary, terrace };
const skyline = (out) => build(out, 0);

const OVER = ['trim', 'roof', 'wall', 'stone'];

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

