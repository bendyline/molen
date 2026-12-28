/**
 * The New Technology Telescope of the European Southern Observatory on La Silla, Chile (1989): an eight-sided house of blue-grey sheet metal that
 * turns as a whole on a round concrete base, with a tall pair of doors in front of the telescope, the high block of the slit behind them and white
 * struts down to the side roofs; its concrete deck at the head of the ramp, the three round tanks beside it, and down the ramp the Swiss Leonhard
 * Euler telescope with its long gabled hall.
 *
 * Frame (footprint.json, heading 187 degrees): +Z is the front with the doors (north); the origin is the axis on which the house turns. Y = 0 is
 * the platform at 2,374.5 m; the Euler telescope stands 10 m lower. Levels: 0 skyline … 3 closeup.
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

/** A thin hoop: a rail, a rim or a band round a drum. */
const hoop = (out, at, y, Y, r, R, detail, color, slot = 'trim', sides) =>
  tube(out, slot, at, [[y, r], [y, R], [Y, R], [Y, r]], detail, color, { sides });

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

/** A box given by its three ranges. */
const cube = (out, slot, [x, X], [y, Y], [z, Z], color) => abox(out, slot, [x, y, z], [X, Y, Z], color);
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.5 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.45 },
  foot: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
};

const WHITE = rgb('e8ebed'),
  GREY = rgb('b9c1c8'),
  SHEET = rgb('9fb2c4'),
  SHADE = rgb('8fa2b4'),
  SILVER = rgb('c3ccd3'),
  STEEL = rgb('c9d0d5'),
  DARK = rgb('33393f'),
  CONCRETE = rgb('b4b0a9');
const BODY = 13.2;
const HIGH = 18.8;
const TOP = 20.2;
const DECK = 2.2;
const PLAN = [[-6, 11], [-11, 6], [-11, -6], [-6, -11], [6, -11], [11, -6], [11, 6], [6, 11]];

/** A railing along a line of points at their own heights. */
function rail(out, line, detail, color = WHITE, h = 1.05) {
  if (detail < 2) return;
  for (const [i, b] of line.slice(1).entries()) {
    const a = line[i];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (detail > 2 ? 1.5 : 3)));
    for (const k of detail > 2 ? [h * 0.5, h] : [h]) rod(out, [a[0], a[1] + k, a[2]], [b[0], b[1] + k, b[2]], 0.06, color, 'trim', true);
    for (const j of range(n + 1)) {
      const p = a.map((v, q) => v + ((b[q] - v) * j) / n);
      rod(out, p, [p[0], p[1] + h, p[2]], 0.06, color, 'trim', true);
    }
  }
}

/** The round base, which stays where it is, and the terrace round it. */
function base(out, detail) {
  tube(out, 'foot', [0, 0], [[-9, 13.2], [0, 13.2]], detail, CONCRETE, { top: true });
  if (detail > 1) hoop(out, [0, 0], -0.05, 0.3, 12.95, 13.2, detail, WHITE);
  tube(out, 'wall', [0, 0], [[-0.2, 11.5], [2.5, 11.5]], detail, SHEET);
  if (detail < 2) return;
  hoop(out, [0, 0], 2.3, 2.5, 11.45, 11.75, detail, STEEL);
  if (detail > 2) for (const i of range(28)) {
    const a = ((i + 0.5) / 28) * Math.PI * 2;
    rod(out, [Math.cos(a) * 11.5, 0, Math.sin(a) * 11.5], [Math.cos(a) * 11.5, 2.3, Math.sin(a) * 11.5], 0.14, WHITE, 'trim', true);
  }
  const F = facade([Math.sin(0.75) * 11.55, Math.cos(0.75) * 11.55], [Math.cos(0.75), -Math.sin(0.75)]);
  fbox(out, 'trim', F, -1.7, 1.7, 0, 2.25, -0.3, 0.12, WHITE);
  if (detail > 2) flat(out, 'trim', F, -0.03, 0.03, 0, 2.2, 0.13, DARK);
}

/** The eight-sided house that turns. */
function house(out, detail) {
  extrude(out, 'wall', outwardRing(PLAN), 2.5, BODY, SHEET, { bottom: true, topSlot: 'roof', topColor: SILVER });
  const block = [[-4.6, -8.6], [4.6, -8.6], [4.6, 11.35], [-4.6, 11.35]];
  extrude(out, 'wall', outwardRing(block), 5.9, HIGH, SHADE, { bottom: true, topSlot: 'roof', topColor: SILVER });
  // The two roof strips on which the shutter runs, the shutter and the doors in front.
  for (const e of [-1, 1]) {
    const [a, b] = [e * 2.9, e * 4.85].sort((p, q) => p - q);
    cube(out, 'roof', [a, b], [HIGH - 0.02, 19.5], [-8.9, 11.5], SILVER);
  }
  cube(out, 'roof', [-3.1, 3.1], [HIGH - 0.02, TOP], [-7.2, 11.4], STEEL);
  cube(out, 'wall', [-3.15, 3.15], [6.1, TOP + 0.05], [11.3, 12], SHEET);
  if (detail < 1) return;
  const F = facade([0, 12], [1, 0]);
  flat(out, 'trim', F, -0.07, 0.07, 6.15, TOP, 0.02, DARK);
  for (const e of [-1, 1]) if (detail > 1) fbox(out, 'trim', F, e * 3.2 - 0.08, e * 3.2 + 0.08, 6.1, TOP + 0.05, -0.6, 0.06, WHITE);
  // The bar under the doors on its three brackets.
  cube(out, 'trim', [-5.9, 5.9], [5.72, 5.98], [11, 12.7], STEEL);
  if (detail < 2) return;
  if (detail > 2) for (const y of [8.2, 10.3, 12.4, 14.5, 16.6, 18.7]) flat(out, 'trim', F, -3.1, 3.1, y, y + 0.06, 0.015, SHADE);
  for (const x of [-3.7, 0, 3.7]) quad(out, x);
  // The edge of the roofs, and the ribs of the sides.
  const ring = outwardRing(PLAN);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const E = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    fbox(out, 'trim', E, -0.05, l + 0.05, BODY - 0.35, BODY + 0.25, -0.2, 0.12, STEEL, { bottom: true });
    if (Math.abs(a[1] - 11) < 0.1 && Math.abs(b[1] - 11) < 0.1) continue;
    const n = Math.round(l / (detail > 2 ? 1.15 : 2.4));
    for (const j of range(n + 1)) fbox(out, 'trim', E, (l * j) / n - 0.05, (l * j) / n + 0.05, 2.7, BODY - 0.35, -0.02, 0.07, STEEL);
    if (detail > 2) for (const y of [3.6, 6.9, 10.2]) fbox(out, 'trim', E, 0, l, y, y + 0.09, -0.02, 0.09, STEEL);
  }
  for (const e of [-1, 1]) {
    rail(out, [[e * 4.75, 19.5, -8.7], [e * 4.75, 19.5, 11.4], [e * 3.2, 19.5, 11.4]], detail);
    rail(out, [[e * 4.75, 19.5, -8.7], [e * 3.2, 19.5, -8.7]], detail);
  }
}

/** A bracket under the bar before the doors. */
function quad(out, x) {
  rod(out, [x, 5.75, 12.5], [x, 4.9, 11.02], 0.18, WHITE);
  rod(out, [x, 5.75, 11.05], [x, 4.8, 11.05], 0.24, WHITE);
}

/** The struts from the high block down to the side roofs, and the stair on the right. */
function struts(out, detail) {
  if (detail < 1) return;
  for (const e of [-1, 1]) for (const z of [8.6, 4.2, -0.4, -5.6]) {
    rod(out, [e * 4.6, HIGH - 0.3, z], [e * 10.6, BODY + 0.1, z], 0.26, WHITE, 'trim', detail < 2);
    if (detail > 1) rod(out, [e * 7.4, 16.1, z], [e * 5, BODY + 0.05, z], 0.18, WHITE, 'trim', true);
  }
  if (detail < 2) return;
  const [a, b] = [[4.9, HIGH, 2], [10.9, BODY + 0.3, 2]];
  for (const z of [1.5, 2.5]) {
    rod(out, [a[0], a[1], z], [b[0], b[1], z], 0.16, WHITE);
    rail(out, [[a[0], a[1], z], [b[0], b[1], z]], detail);
  }
  const n = detail > 2 ? 20 : 10;
  for (const i of range(n)) cube(out, 'trim', [a[0] + (6 * i) / n, a[0] + (6 * i) / n + 0.26], [a[1] - (5.3 * (i + 0.7)) / n - 0.05, a[1] - (5.3 * (i + 0.7)) / n], [1.5, 2.5], STEEL);
  // The little platform on the outside at its foot.
  cube(out, 'trim', [10.9, 12.5], [BODY - 0.2, BODY - 0.05], [0.8, 3.4], STEEL);
  rail(out, [[11, BODY, 0.8], [12.45, BODY, 0.8], [12.45, BODY, 3.4], [11, BODY, 3.4]], detail);
  for (const z of [1, 3.2]) rod(out, [12.4, BODY - 0.2, z], [11, BODY - 1.8, z], 0.12, WHITE, 'trim', true);
}

/** The concrete deck at the head of the ramp: d runs away from the house down the ramp, o across it. */
const R = (d, o) => [-0.608 * d + 0.794 * o, -0.794 * d - 0.608 * o];
function deck(out, detail) {
  const box = (d0, d1, o0, o1, y, Y, color, slot = 'foot') => extrude(out, slot, outwardRing([R(d0, o0), R(d1, o0), R(d1, o1), R(d0, o1)]), y, Y, color, { bottom: y > -4 });
  box(9.2, 30, -4.8, 6.2, -7, DECK, CONCRETE);
  // The ramp's last stretch, between its side walls.
  const [e, E] = [54, -2.35];
  const q = (d, o, y) => { const [x, z] = R(d, o); return [x, y, z]; };
  quad4(out, 'foot', q(30, 6.2, DECK), q(e, 6.2, E), q(e, -4.8, E), q(30, -4.8, DECK), CONCRETE);
  quad4(out, 'foot', q(e, 6.2, E), q(e, 6.2, -7), q(e, -4.8, -7), q(e, -4.8, E), CONCRETE);
  for (const [o, O] of [[-4.8, -4.5], [5.9, 6.2]]) {
    const w = detail ? 0.65 : 0;
    quad4(out, 'foot', q(30, O, DECK + w), q(30, o, DECK + w), q(e, o, E + w), q(e, O, E + w), WHITE);
    quad4(out, 'foot', q(30, O, -7), q(30, O, DECK + w), q(e, O, E + w), q(e, O, -7), O > 0 ? CONCRETE : WHITE);
    quad4(out, 'foot', q(30, o, DECK + w), q(30, o, -7), q(e, o, -7), q(e, o, E + w), O > 0 ? WHITE : CONCRETE);
    quad4(out, 'foot', q(e, o, E + w), q(e, o, -7), q(e, O, -7), q(e, O, E + w), WHITE);
  }
  if (detail < 1) return;
  for (const o of [-4.8, 5.9]) box(11.4, 30, o, o + 0.3, DECK - 0.1, DECK + 0.65, WHITE);
  if (detail < 2) return;
  // The door of the house to the deck.
  box(8.4, 9.9, -2.4, 2.4, DECK - 0.1, DECK + 4.3, WHITE, 'trim');
  if (detail > 2) {
    box(9.85, 9.95, -0.05, 0.05, DECK, DECK + 4.2, DARK, 'trim');
    box(12.4, 13.8, 4.2, 5.6, DECK, DECK + 0.9, STEEL, 'trim');
    for (const d of [11.8, 13.6]) box(d, d + 1.2, -6, -4.85, -2, 0.2, SILVER, 'trim');
  }
}

/** The three round tanks with their shallow cones. */
function tanks(out, detail) {
  for (const at of [[13.2, -38.6], [5.9, -39.6], [7.6, -47.6]]) {
    tube(out, 'trim', at, [[-6, 3.3], [3.4, 3.3], [3.4, 3.42], [3.5, 3.42], [4.2, 0]], Math.min(2, detail), WHITE);
    if (detail > 2) rod(out, [at[0], 4.1, at[1]], [at[0], 4.7, at[1]], 0.3, WHITE);
  }
}

/** The Swiss 1.2 m Leonhard Euler telescope: a round tower with a ribbed silver dome, and the long hall beside it. */
function euler(out, detail) {
  const [at, y] = [[-70.3, -77.8], -10.1];
  tube(out, 'wall', at, [[y - 5, 5.3], [y + 6.4, 5.3]], detail, SHEET);
  if (detail > 1) {
    hoop(out, at, y + 5, y + 6, 5.28, 5.34, detail, DARK);
    for (const i of range(detail > 2 ? 24 : 12)) {
      const a = (i / (detail > 2 ? 24 : 12)) * Math.PI * 2;
      rod(out, [at[0] + Math.cos(a) * 5.33, y + 5, at[1] + Math.sin(a) * 5.33], [at[0] + Math.cos(a) * 5.33, y + 6, at[1] + Math.sin(a) * 5.33], 0.16, STEEL, 'trim', true);
    }
  }
  cupola(out, at, y + 6.4, 5.4, detail, { color: SILVER, slit: 40, width: 0.22, ribs: 20, rim: STEEL, slot: 'trim', drum: 0.2 });
  // The hall: its outline as mapped, a gabled roof along its length.
  const [a, b, c, d] = [[-52.7, -45.2], [-61.7, -41.7], [-72.9, -70.5], [-63.9, -74]];
  const [e, E] = [-5.7, -3.7];
  extrude(out, 'wall', outwardRing([a, b, c, d]), y - 5, e, WHITE);
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const [m, n] = [mid(a, b), mid(c, d)];
  const at3 = (p, h) => [p[0], h, p[1]];
  quad4(out, 'roof', at3(a, e), at3(d, e), at3(n, E), at3(m, E), SILVER);
  quad4(out, 'roof', at3(c, e), at3(b, e), at3(m, E), at3(n, E), SILVER);
  tri(out, 'wall', at3(b, e), at3(a, e), at3(m, E), WHITE);
  tri(out, 'wall', at3(d, e), at3(c, e), at3(n, E), WHITE);
  if (detail < 2) return;
  const l = Math.hypot(d[0] - a[0], d[1] - a[1]);
  for (const F of [facade(a, [(d[0] - a[0]) / l, (d[1] - a[1]) / l]), facade(c, [(b[0] - c[0]) / l, (b[1] - c[1]) / l])]) {
    fbox(out, 'trim', F, -0.2, l + 0.2, e - 0.12, e + 0.05, -0.05, 0.25, STEEL, { bottom: true });
    for (const i of range(7)) {
      const u = 2.4 + i * ((l - 4.8) / 6);
      fbox(out, 'trim', F, u - 0.8, u + 0.8, y + 1.2, y + 2.4, -0.02, 0.05, DARK);
      if (detail > 2) flat(out, 'trim', F, u - 0.03, u + 0.03, y + 1.2, y + 2.4, 0.06, WHITE);
    }
  }
}

function build(out, detail) {
  base(out, detail);
  house(out, detail);
  struts(out, detail);
  deck(out, detail);
  tanks(out, detail);
  euler(out, detail);
}

export const parts = { base, house, struts, deck, tanks, euler };
const skyline = (out) => build(out, 0);

const OVER = ['trim', 'roof', 'wall', 'foot'];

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

