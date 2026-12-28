/**
 * The 3.6 m telescope of the European Southern Observatory on the summit of La Silla, Chile (1976): a tall round tower of grey sheet metal with a
 * gallery on brackets, a white dome with a pair of raised shutters over its crown, and beside it the slender tower and dome of the 1.4 m Coudé
 * Auxiliary Telescope, joined to it high up by a light tunnel and a lattice footbridge.
 *
 * Frame (footprint.json, heading 180 degrees): +Z points north, to the auxiliary telescope; the origin is the axis of the large tower. Y = 0 is
 * the levelled summit at 2,402.5 m. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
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

/** A thin hoop: a rail, a rim or a band round a drum. */
const hoop = (out, at, y, Y, r, R, detail, color, slot = 'trim', sides) =>
  tube(out, slot, at, [[y, r], [y, R], [Y, R], [Y, r]], detail, color, { sides });

/** A gallery round a drum: its floor and, from the third level on, a railing. */
function gallery(out, at, y, r, w, detail, color = WHITE) {
  if (detail < 1) return;
  hoop(out, at, y - 0.18, y, r - 0.1, r + w, detail, color);
  if (detail < 2) return;
  for (const h of detail > 2 ? [0.55, 1.05] : [1.05]) hoop(out, at, y + h, y + h + 0.06, r + w - 0.1, r + w - 0.04, detail, color);
  const n = Math.round(((detail > 2 ? 1 : 0.5) * (r + w) * Math.PI * 2) / 1.6);
  for (const i of range(n)) {
    const a = (i / n) * Math.PI * 2;
    const [x, z] = [at[0] + Math.cos(a) * (r + w - 0.07), at[1] + Math.sin(a) * (r + w - 0.07)];
    rod(out, [x, y, z], [x, y + 1.05, z], 0.07, color, 'trim', true);
  }
}

/** A telescope's dome: a short drum, the half sphere, and the raised shutter that runs from the front over the crown. `slit` is the side it opens to. */
function cupola(out, at, y, r, detail, { color = WHITE, slit = 0, drum = 0.16, width = 0.2, slot = 'roof', back = 128, crown = false, rim = GREY, ribs = 0 } = {}) {
  const c = y + drum * r;
  const m = [2, 3, 7, 14][detail];
  const layers = [[y, r], ...range(m + 1).map((i) => { const a = (i / m) * (Math.PI / 2); return [c + r * Math.sin(a), i === m ? 0 : r * Math.cos(a)]; })];
  tube(out, slot, at, layers, detail, color);
  if (detail < 1) return;
  hoop(out, at, y - 0.02, y + 0.1 + r * 0.035, r - 0.1, r * 1.025, detail, rim);
  const [ux, uz] = [Math.sin((slit * Math.PI) / 180), Math.cos((slit * Math.PI) / 180)];
  const P = (t, w, R) => [at[0] + ux * R * Math.cos(t) + uz * w, c + R * Math.sin(t), at[1] + uz * R * Math.cos(t) - ux * w];
  const steps = [0, 5, 11, 20][detail];
  const [t0, t1] = [-(drum * 0.8), (back * Math.PI) / 180];
  const [R, w] = [r * 1.035, r * width];
  // The strip lies on the sphere of its own middle; its sides reach down into the shell.
  const deep = Math.sqrt(r * r - w * w) - 0.05;
  for (const i of range(steps)) {
    const [a, b] = [t0 + ((t1 - t0) * i) / steps, t0 + ((t1 - t0) * (i + 1)) / steps];
    quad4(out, slot, P(a, w, R), P(b, w, R), P(b, -w, R), P(a, -w, R), color);
    quad4(out, slot, P(a, w, deep), P(b, w, deep), P(b, w, R), P(a, w, R), color);
    quad4(out, slot, P(a, -w, R), P(b, -w, R), P(b, -w, deep), P(a, -w, deep), color);
    if (detail > 2) quad4(out, 'trim', P(a, 0.05, R + 0.02), P(b, 0.05, R + 0.02), P(b, -0.05, R + 0.02), P(a, -0.05, R + 0.02), DARK);
  }
  quad4(out, slot, P(t0, -w, R), P(t0, -w, deep), P(t0, w, deep), P(t0, w, R), color);
  quad4(out, slot, P(t1, w, R), P(t1, w, deep), P(t1, -w, deep), P(t1, -w, R), color);
  if (detail > 1 && ribs) for (const i of range(ribs)) {
    const a = ((i + 0.5) / ribs) * Math.PI * 2;
    const off = Math.abs(Math.atan2(Math.sin(a - Math.atan2(uz, ux)), Math.cos(a - Math.atan2(uz, ux))));
    if (off < 0.25 || off > Math.PI - 0.25) continue;
    const q = range(detail > 2 ? 9 : 5).map((j) => { const t = (j / (detail > 2 ? 8 : 4)) * 1.35; return [at[0] + Math.cos(a) * r * 1.003 * Math.cos(t), c + r * 1.003 * Math.sin(t), at[1] + Math.sin(a) * r * 1.003 * Math.cos(t)]; });
    for (const [j, p] of q.slice(1).entries()) rod(out, q[j], p, 0.09, rim, 'trim', true);
  }
  if (crown && detail > 1) {
    // The small platform on the crown that serves the shutter, and the ladder up to it.
    const top = c + R;
    const F = [[-1.9, -1.1], [1.9, -1.1], [1.9, 1.1], [-1.9, 1.1]].map(([p, q]) => [at[0] + uz * p + ux * q, at[1] - ux * p + uz * q]);
    extrude(out, 'trim', outwardRing(F), top + 0.35, top + 0.47, WHITE, { bottom: true });
    for (const [i, p] of F.entries()) {
      const n = F[(i + 1) % 4];
      rod(out, [p[0], top - 0.6, p[1]], [p[0], top + 1.45, p[1]], 0.08, WHITE, 'trim', true);
      for (const h of [0.95, 1.45]) rod(out, [p[0], top + h, p[1]], [n[0], top + h, n[1]], 0.07, WHITE, 'trim', true);
    }
    const [lx, lz] = [uz, -ux];
    const L = (t, o) => [at[0] + lx * (r + 0.12) * Math.cos(t) + ux * o, c + (r + 0.12) * Math.sin(t), at[1] + lz * (r + 0.12) * Math.cos(t) + uz * o];
    if (detail > 2) for (const o of [-0.25, 0.25]) for (const i of range(8)) rod(out, L(i * 0.17, o), L((i + 1) * 0.17, o), 0.06, WHITE, 'trim', true);
  }
}

/** A door with its frame on a wall. */
function door(out, F, u, w, h, detail, y = 0, color = WHITE) {
  if (detail < 2) return;
  fbox(out, 'trim', F, u - w / 2, u + w / 2, y, y + h, 0, 0.06, color);
  if (detail > 2) fbox(out, 'trim', F, u - 0.03, u + 0.03, y, y + h, 0.06, 0.08, DARK);
}

export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.55 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.45 },
};

const WHITE = rgb('eceeef'),
  GREY = rgb('b4bbc0'),
  SHEET = rgb('a3abb2'),
  BLUISH = rgb('98a7b6'),
  STEEL = rgb('c6ccd0'),
  DARK = rgb('3a4046'),
  PLINTH = rgb('8f8c86');
const CAT = [3.5, 29.1];
const SLIT = 25;

/** The brackets that carry a gallery: a hollow cone from far, struts from near. */
function brackets(out, at, y, r, w, n, detail) {
  if (detail < 3) return tube(out, 'trim', at, [[y - 1.2, r], [y - 0.1, r + w - 0.1]], detail, GREY);
  for (const i of range(n)) {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    const p = (d, h) => [at[0] + Math.cos(a) * d, h, at[1] + Math.sin(a) * d];
    rod(out, p(r - 0.05, y - 1.3), p(r + w - 0.15, y - 0.2), 0.1, WHITE, 'trim', true);
    rod(out, p(r - 0.05, y - 0.25), p(r + w - 0.1, y - 0.25), 0.12, WHITE, 'trim', true);
  }
}

/** The raised edges of the shutter pair and its two dark joints. */
function shutter(out, c, r, w, detail) {
  if (detail < 2) return;
  const a = (SLIT * Math.PI) / 180;
  const [ux, uz] = [Math.sin(a), Math.cos(a)];
  const p = (t, v, R) => [ux * R * Math.cos(t) + uz * v, c + R * Math.sin(t), uz * R * Math.cos(t) - ux * v];
  const n = detail > 2 ? 24 : 12;
  for (const e of [-1, 1]) for (const i of range(n)) {
    const [s, t] = [i, i + 1].map((k) => -0.18 + (k / n) * 2.35);
    const [v, V] = [w - 0.27, w + 0.27].map((k) => k * e);
    quad4(out, 'roof', p(s, v, r + 0.4), p(t, v, r + 0.4), p(t, V, r + 0.4), p(s, V, r + 0.4), WHITE);
    for (const k of [v, V]) quad4(out, 'roof', p(s, k, r - 0.5), p(t, k, r - 0.5), p(t, k, r + 0.4), p(s, k, r + 0.4), WHITE);
    const m = e * (w + 0.75);
    quad4(out, 'trim', p(s, V, r - 0.42), p(t, V, r - 0.42), p(t, m, r - 0.42), p(s, m, r - 0.42), DARK);
  }
}

/** The tower of the 3.6 m telescope. */
function tower(out, detail) {
  const [at, r, R] = [[0, 0], 14.6, 15];
  const near = Math.min(3, detail + 1);
  tube(out, 'wall', at, [[-6, r], [19.9, r]], near, SHEET);
  if (detail > 1) hoop(out, at, -1, 0.5, r - 0.05, r + 0.15, detail, PLINTH);
  gallery(out, at, 17.6, r, 1.5, detail);
  if (detail > 0) brackets(out, at, 17.6, r, 1.5, 72, detail);
  cupola(out, at, 19.8, R, near, { slit: SLIT, drum: 0.21, width: 0.17, back: 122, crown: true, rim: GREY });
  if (detail > 0) hoop(out, at, 19.55, 19.85, r - 0.1, R + 0.05, near, GREY);
  shutter(out, 22.95, R * 1.035, R * 0.17, detail);
  if (detail < 2) return;
  for (const y of [6.3, 12.2]) hoop(out, at, y, y + 0.12, r, r + 0.05, detail, STEEL);
  const wall = (deg) => { const t = (deg * Math.PI) / 180; return facade([Math.sin(t) * (r + 0.02), Math.cos(t) * (r + 0.02)], [Math.cos(t), -Math.sin(t)]); };
  const F = wall(150);
  fbox(out, 'trim', F, -2.6, 2.6, 0, 5.4, -0.4, 0.14, WHITE);
  door(out, wall(105), 0, 1.4, 2.3, detail, 0);
  door(out, wall(68), 0, 1.1, 2.2, detail, 17.6, GREY);
  if (detail < 3) return;
  for (const u of [-0.9, 0.9]) fbox(out, 'trim', F, u - 0.03, u + 0.03, 0.05, 5.3, 0.1, 0.16, DARK);
  for (const y of [1.3, 2.6, 3.9]) fbox(out, 'trim', F, -2.55, 2.55, y, y + 0.05, 0.1, 0.16, GREY);
}

/** The Coudé Auxiliary Telescope. */
function auxiliary(out, detail) {
  tube(out, 'wall', CAT, [[-6, 4.6], [17.8, 4.6]], detail, BLUISH);
  if (detail > 1) hoop(out, CAT, -1, 0.4, 4.55, 4.72, detail, PLINTH);
  gallery(out, CAT, 16.7, 4.6, 0.95, detail);
  if (detail > 0) brackets(out, CAT, 16.7, 4.6, 0.95, 26, detail);
  cupola(out, CAT, 17.8, 4.55, detail, { slit: 330, drum: 0.12, width: 0.24, rim: GREY });
  door(out, facade([CAT[0], CAT[1] + 4.62], [1, 0]), 0, 1.2, 2.2, detail, 0);
}

/** The light tunnel and the lattice footbridge between the towers. */
function bridge(out, detail) {
  if (detail < 1) return;
  const l = Math.hypot(CAT[0], CAT[1]);
  const [ux, uz] = [CAT[0] / l, CAT[1] / l];
  const p = (d, o, y) => [ux * d + uz * o, y, uz * d - ux * o];
  const [a, b] = [14.4, l - 4.4];
  const n = [6, 6, 8, 16][detail];
  for (const i of range(n)) {
    const [s, t] = [i, i + 1].map((k) => (k / n) * Math.PI * 2);
    const q = (d, k) => p(d > 20 ? d + 0.5 : d, 1.3 + 0.55 * Math.cos(k), 15.6 + 0.55 * Math.sin(k));
    quad4(out, 'trim', q(a, s), q(a, t), q(b, t), q(b, s), GREY);
  }
  for (const o of [-1.4, 0]) for (const y of [15, 16.7]) rod(out, p(a, o, y), p(b, o, y), 0.16, STEEL, 'trim', detail < 2);
  quad4(out, 'trim', p(a, -1.4, 15.08), p(a, 0, 15.08), p(b, 0, 15.08), p(b, -1.4, 15.08), STEEL);
  quad4(out, 'trim', p(b, -1.4, 15.02), p(b, 0, 15.02), p(a, 0, 15.02), p(a, -1.4, 15.02), STEEL);
  if (detail < 2) return;
  for (const o of [-1.4, 0]) for (const i of range(7)) {
    const [d, e] = [i, i + 1].map((k) => a + ((b - a) * k) / 7);
    rod(out, p(d, o, i % 2 ? 16.7 : 15), p(e, o, i % 2 ? 15 : 16.7), 0.08, STEEL, 'trim', true);
    rod(out, p(d, o, 15), p(d, o, 16.7), 0.08, STEEL, 'trim', true);
  }
}

function build(out, detail) {
  tower(out, detail);
  auxiliary(out, detail);
  bridge(out, detail);
}

export const parts = { tower, auxiliary, bridge };
const skyline = (out) => build(out, 0);

const OVER = ['trim', 'roof', 'wall'];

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

