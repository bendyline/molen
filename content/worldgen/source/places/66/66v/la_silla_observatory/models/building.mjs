/**
 * La Silla Observatory, Chile (European Southern Observatory, from 1965): the telescope domes along the north-western ridge of the mountain, from the
 * TRAPPIST hut to the 1 m Schmidt telescope. The three large telescopes to the south-east (ESO 3.6 m, NTT, SEST) are recipes of their own; the
 * offices, workshops and dormitories stay as mapped.
 *
 * Frame (footprint.json, heading 0): +X east, +Z south; the origin lies in the middle of the ridge. Y = 0 is 2,340 m; every dome stands on its own
 * ground, from -21.8 m (TRAPPIST) to +3.6 m. Levels: 0 skyline … 3 closeup.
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

const WHITE = rgb('e6e9eb'),
  GREY = rgb('b9c1c8'),
  SHEET = rgb('a3aeb8'),
  SILVER = rgb('bcc6ce'),
  STEEL = rgb('c9d0d5'),
  DARK = rgb('3c4247'),
  PLINTH = rgb('8f8c86');
const DEEP = 6;
const SMALL = -0.3;

/** The drum under a dome, a sheet-metal cylinder on a concrete foot. */
function drum(out, at, y, h, r, detail, color = SHEET) {
  tube(out, 'wall', at, [[y - DEEP, r], [y + h, r]], detail, color);
  if (detail > 1) hoop(out, at, y - 1, y + 0.25, r - 0.05, r + 0.12, detail, PLINTH);
}

/** A box of sheet metal given by its corners in the plan, with a flat roof that falls slightly. */
function shed(out, ring, y, h, detail, color = SHEET, roof = GREY) {
  extrude(out, 'wall', ring, y - DEEP, y + h, color, { topSlot: 'trim', topColor: roof });
  if (detail < 2) return;
  const r = outwardRing(ring);
  for (const [i, a] of r.entries()) {
    const b = r[(i + 1) % r.length];
    rod(out, [a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.2, GREY, 'trim', true);
  }
}
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The 1 m Schmidt telescope: a white dome over a square house of grey sheet. */
function schmidt(out, detail) {
  const [at, y, h] = [[185.5, 193.4], 3.7, 9.6];
  shed(out, rect(177.4, 182.4, 193.6, 194), y, h, detail);
  drum(out, at, y, h, 8, detail);
  gallery(out, at, y + 6.6, 8, 1, detail);
  cupola(out, at, y + h, 7.7, detail, { slit: 120, crown: true });
  door(out, facade([at[0], at[1] + 8], [1, 0]), -2, 2.2, 2.6, detail, y);
}

/** The MPG/ESO 2.2 m telescope: a silvery ribbed dome with a dark-edged shutter on a wide drum. */
function mpg(out, detail) {
  const [at, y, h] = [[106.2, 166.9], -2, 7];
  drum(out, at, y, h, 8.9, detail, STEEL);
  shed(out, rect(102.8, 155.2, 110.4, 161), y, h - 0.4, detail, STEEL);
  cupola(out, at, y + h, 9, detail, { color: SILVER, slit: 60, width: 0.23, ribs: 28, rim: STEEL });
  if (detail > 1) for (const e of [-1, 1]) {
    // The black joint of the shutter.
    const a = (60 * Math.PI) / 180;
    const p = (t) => [at[0] + Math.sin(a) * 9.36 * Math.cos(t) + Math.cos(a) * 2.12 * e, y + h + 1.44 + 9.36 * Math.sin(t), at[1] + Math.cos(a) * 9.36 * Math.cos(t) - Math.sin(a) * 2.12 * e];
    for (const i of range(10)) rod(out, p(i * 0.22), p((i + 1) * 0.22), 0.26, DARK, 'trim', true);
  }
  shed(out, [[66.6, 180.2], [88, 177.4], [88.8, 184.2], [67.5, 187]], -5, 3.4, detail, WHITE, WHITE);
}

/** The Danish 1.54 m telescope: a slender tower with a gallery under its dome. */
function danish(out, detail) {
  const [at, y, h] = [[22, 155.6], 1.7, 9.8];
  drum(out, at, y, h, 5.9, detail);
  gallery(out, at, y + 7.2, 5.9, 1.2, detail);
  cupola(out, at, y + h, 5.8, detail, { slit: 20, crown: true, drum: 0.35 });
  shed(out, rect(20.4, 161, 24.4, 166), y - 0.2, 2.8, detail, WHITE, WHITE);
  door(out, facade([at[0], at[1] + 5.9], [1, 0]), 3, 1.2, 2.2, detail, y);
}

/** The ESO 1 m telescope: a drum with a lower house behind it. */
function metre(out, detail) {
  const [at, y, h] = [[-67.8, 38], 3.9, 7.8];
  drum(out, at, y, h, 6.1, detail);
  shed(out, rect(-74, 27.7, -61.6, 36), y, 5.2, detail);
  gallery(out, at, y + 5.6, 6.1, 1, detail);
  cupola(out, at, y + h, 5.8, detail, { slit: 150, crown: true, drum: 0.3 });
}

/** The ESO 1.52 m telescope: the tallest house of the ridge. */
function large(out, detail) {
  const [at, y, h] = [[-122.2, -52], -0.2, 13];
  shed(out, rect(-129.6, -68.9, -114.4, -51), y, h, detail);
  drum(out, at, y, h, 7.7, detail);
  gallery(out, at, y + 9.2, 7.7, 1.3, detail);
  cupola(out, at, y + h, 7.3, detail, { slit: 200, crown: true });
  door(out, facade([-122, -68.9], [-1, 0]), 2, 2.4, 3, detail, y);
  if (detail > 2) for (const u of [-4, 3.6]) fbox(out, 'trim', facade([-129.6, -60], [0, 1]), u - 0.6, u + 0.6, y + 4.6, y + 5.4, 0, 0.04, DARK);
}

/** The small telescopes north of the 1.52 m: white huts with domes. */
function small(out, detail) {
  // ESO 0.5 m and Danish 0.5 m: a box each, the dome in the middle of the roof.
  for (const [x0, z0, x1, z1, y] of [[-165.4, -150.3, -158.1, -143.7, -10.8], [-187.1, -159.1, -180, -151.9, -12.6]]) {
    shed(out, rect(x0, z0, x1, z1), y, 3.7, detail, WHITE, WHITE);
    cupola(out, [(x0 + x1) / 2, (z0 + z1) / 2], y + 3.7, 2.3, detail, { slit: 160, drum: 0.3 });
    door(out, facade([x0, (z0 + z1) / 2], [0, 1]), 0, 1, 2.1, detail, y, GREY);
  }
  // Dutch 0.9 m: a larger dome on a low drum.
  drum(out, [-166, -99.6], -4.6, 4, 4.2, detail, WHITE);
  cupola(out, [-166, -99.6], -0.6, 4.2, detail, { slit: 190, drum: 0.25 });
  shed(out, rect(-168.8, -112, -162.9, -103), -5.4, 3, detail, WHITE, WHITE);
  // Bochum 0.61 m: a stepped white hut with a turret.
  shed(out, rect(-193.2, -131, -185, -116.6), -9.2, 3, detail, WHITE, WHITE);
  tube(out, 'wall', [-190, -126], [[-7, 3.4], [-3.2, 2.4]], detail, WHITE, { top: true });
  cupola(out, [-190, -126], -3.2, 2.3, detail, { slit: 170, color: STEEL, drum: 0.35 });
  // TRAPPIST: a grey-banded dome on a white hut.
  shed(out, [[-174.4, -201.5], [-170.1, -205], [-164.8, -198.5], [-169.1, -195]], -21.4, 2.8, detail, WHITE, WHITE);
  hoop(out, [-169.6, -200], -18.6, -17.7, 2.2, 2.5, detail, STEEL);
  cupola(out, [-169.6, -200], -17.7, 2.5, detail, { slit: 210, drum: 0.1 });
  // Three small domes about a hut above the 1 m telescope.
  if (detail) for (const [x, z] of [[-46.6, 61.2], [-44.9, 68.5], [-37, 69.9]]) {
    drum(out, [x, z], SMALL, 1.8, 2.4, Math.max(0, detail - 1), WHITE);
    cupola(out, [x, z], SMALL + 1.8, 2.4, Math.max(0, detail - 1), { slit: 180, drum: 0.1 });
  }
  shed(out, [[-41.5, 61.7], [-36.7, 57.2], [-33, 61.1], [-37.9, 65.6]], SMALL, 2.6, detail, WHITE, WHITE);
  // REM: a hut with a dome at its end.
  shed(out, [[-98.1, 1.3], [-93.2, -0.8], [-88.5, 10.1], [-93.4, 12.2]], 2.4, 4.6, detail, WHITE, WHITE);
  cupola(out, [-95, 3.6], 7, 2.6, detail, { slit: 180, drum: 0.3 });
}

/** BlackGEM: three closed domes on steel columns with splayed legs. */
function blackgem(out, detail) {
  for (const [x, z, y] of [[-36, 120, -1.4], [-23, 121, 0.7], [-12, 121, 1.3]]) {
    const at = [x, z];
    tube(out, 'trim', at, [[y - 3, 0.75], [y + 6.6, 0.6]], Math.max(0, detail - 1), WHITE);
    cupola(out, at, y + 7.4, 2.75, detail, { slit: 180, drum: 0.18, width: 0.12, rim: WHITE });
    tube(out, 'roof', at, [[y + 6.4, 1.7], [y + 7.4, 2.6]], detail, WHITE);
    if (detail < 1) continue;
    hoop(out, at, y + 6.2, y + 6.45, 0.6, 2.7, detail, WHITE, 'trim', 8);
    for (const i of range(4)) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const p = (r, h) => [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r];
      rod(out, p(3, -0.8), p(0.55, 3.8), 0.42, WHITE, 'trim', detail < 2);
      if (detail > 1) rod(out, p(2.5, 6.2), p(0.6, 4.7), 0.2, WHITE, 'trim', true);
    }
    if (detail > 2) rod(out, [x + 0.95, y, z], [x + 0.95, y + 6.2, z], 0.35, GREY, 'trim', false);
  }
}

function build(out, detail) {
  schmidt(out, detail);
  mpg(out, detail);
  danish(out, detail);
  metre(out, detail);
  large(out, detail);
  small(out, detail);
  blackgem(out, detail);
}

export const parts = { schmidt, mpg, danish, metre, large, small, blackgem };
const skyline = (out) => build(out, 0);

const OVER = ['roof', 'trim', 'wall'];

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

