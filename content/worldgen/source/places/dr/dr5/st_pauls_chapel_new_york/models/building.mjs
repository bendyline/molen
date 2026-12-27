/**
 * St. Paul's Chapel, Broadway at Fulton Street (1764-1766, porch 1768, steeple 1796): walls of dark Manhattan
 * schist with brownstone quoins and two rows of round-headed windows; the Ionic portico on Broadway with
 * its white pediment; and at the churchyard end the brownstone tower with its paired belfry columns,
 * clocks and two octagonal wooden stages under a slim spire with a gilt ball and vane.
 *
 * Frame (footprint.json): the origin lies in the nave, +X runs to Broadway and +Z to the south-west along the
 * street, so the portico faces +X and the steeple stands at x = -21.9. Plan from the mapped parts; heights
 * read from photographs and the published 66 m of the steeple. Levels: 0 skyline … 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  schist: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  wood: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const SCHIST = rgb('87837a'),
  BROWN = rgb('9c8172'),
  PALE = rgb('ae9382'),
  SHADE = rgb('26282b'),
  COLUMN = rgb('c6ac9a');
const WHITE = rgb('e8e4da'),
  WOOD = rgb('9ba4a6'),
  WOOD_DARK = rgb('6f787b'),
  ROOF = rgb('a9aaa5'),
  SASH = rgb('d8d4c8');
const GLASS = rgb('414a52'),
  LOUVRE = rgb('3d4447'),
  DOOR = rgb('6b2f24'),
  GILT = rgb('d9b24c');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A cornice in two steps with blocks under it when seen from nearby. */
function cornice(out, F, a, b, y, Y, d, detail, { blocks = 1.1, color = PALE, slot = 'trim', ends = 0 } = {}) {
  const h = Y - y;
  if (detail < 2) return course(out, F, a - ends * d, b + ends * d, y + h * 0.3, Y, d * 0.8, color, slot);
  course(out, F, a - ends * d * 0.45, b + ends * d * 0.45, y, y + h * 0.4, d * 0.45, color, slot);
  course(out, F, a - ends * d, b + ends * d, y + h * 0.62, Y, d, color, slot);
  course(out, F, a - ends * d * 0.3, b + ends * d * 0.3, y + h * 0.38, y + h * 0.64, d * 0.3, color, slot);
  if (detail < 3 || !blocks) return;
  const n = Math.max(1, Math.round((b - a) / blocks));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    fbox(out, slot, F, u - blocks * 0.2, u + blocks * 0.2, y + h * 0.4, y + h * 0.63, d * 0.28, d * 0.85, color, { bottom: true });
  }
}

/** A window or door: flat- or round-headed, framed, with a sash of glazing bars and an optional cornice or pediment over it. */
function light(out, F, { u, low, half, top, round, frame = 0.24, bars = [1, 2], head, glass = GLASS, trim = PALE, bar = SASH, sill = true, d = 0.05, key }, detail) {
  const steps = [1, 2, 3, 6][detail];
  const at = (h, extra, foot = 0) => (round ? arch({ u, half: h, low: low - foot, spring: top - half, round }, steps) : [[u - h, low - foot], [u - h, top + extra], [u + h, top + extra], [u + h, low - foot]]);
  const o = at(half, 0);
  pane(out, 'glass', F, o, d, glass);
  if (detail < 2) return;
  if (frame) {
    const w = at(half + frame, frame);
    band(out, 'trim', F, o, w, d + 0.14, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, w, w, 0, d + 0.14, trim);
      reveal(out, 'trim', F, o, o, d + 0.14, d, trim);
    }
  }
  if (sill) course(out, F, u - half - frame - 0.06, u + half + frame + 0.06, low - 0.24, low, d + 0.24, trim);
  const [nx, ny] = bars,
    t = detail === 3 ? 0.07 : 0.09;
  const crown = round ? top - half : top;
  for (let i = 1; i <= nx; i++) {
    const m = u - half + (2 * half * i) / (nx + 1);
    const rise = round ? Math.sqrt(Math.max(0, half * half - (m - u) * (m - u))) : 0;
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * 0.97, d + 0.04, bar);
  }
  for (let i = 1; i <= ny; i++) {
    const y = low + ((crown - low) * i) / (ny + (round ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.06, bar);
  }
  if (key) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.05, top + frame + 0.22, 0, d + 0.28, trim, { bottom: true });
  if (!head) return;
  const w = half + frame + 0.18,
    y = top + frame + 0.12;
  course(out, F, u - w, u + w, y, y + 0.2, 0.42, trim);
  if (head === 'pediment') gable(out, F, u, w, y + 0.2, w * 0.42, 0.42, trim);
  if (head === 'curve') {
    const p = Array.from({ length: 7 }, (_, i) => [u - w + (2 * w * i) / 6, y + 0.2 + w * 0.36 * Math.sin((i / 6) * Math.PI)]);
    for (let i = 0; i < 6; i++) {
      quad4(out, 'trim', F.P(p[i][0], y + 0.19, 0.36), F.P(p[i + 1][0], y + 0.19, 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i], 0.36), trim);
      quad4(out, 'trim', F.P(...p[i], 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i + 1], 0), F.P(...p[i], 0), trim);
    }
  }
}

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** A column with its base and capital: 'ionic', 'corinthian' or 'doric'. */
function column(out, [x, z], r, y0, y1, detail, { order = 'ionic', color = PALE, slot = 'trim', along = [1, 0], cap = color } = {}) {
  const sides = [6, 8, 12, 20][detail];
  const c = order === 'corinthian' ? r * 2.3 : r * 1.1;
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], sides, color);
    if (detail) abox(out, slot, [x - r * 1.25, y1 - c, z - r * 1.25], [x + r * 1.25, y1, z + r * 1.25], cap);
    return;
  }
  abox(out, slot, [x - r * 1.36, y0, z - r * 1.36], [x + r * 1.36, y0 + r * 0.4, z + r * 1.36], color, { bottom: false });
  lathe(out, slot, [x, z], [[y0 + r * 0.4, r * 1.3, r * 1.3], [y0 + r * 0.7, r * 1.3, r * 1.3], [y0 + r * 0.8, r * 1.04, r * 1.04], [y0 + (y1 - y0) * 0.35, r, r], [y1 - c, r * 0.86, r * 0.86]], sides, color, { capTop: false });
  if (order === 'corinthian') {
    lathe(out, slot, [x, z], [[y1 - c, r * 0.95, r * 0.95], [y1 - c * 0.62, r * 1.12, r * 1.12], [y1 - c * 0.6, r * 0.98, r * 0.98], [y1 - c * 0.3, r * 1.28, r * 1.28], [y1 - c * 0.14, r * 1.46, r * 1.46]], detail === 3 ? 12 : 8, cap, { capBottom: true });
    abox(out, slot, [x - r * 1.36, y1 - c * 0.14, z - r * 1.36], [x + r * 1.36, y1, z + r * 1.36], cap);
    if (detail === 3)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) abox(out, slot, [x + sx * r * 1.08 - r * 0.2, y1 - c * 0.42, z + sz * r * 1.08 - r * 0.2], [x + sx * r * 1.08 + r * 0.2, y1 - c * 0.13, z + sz * r * 1.08 + r * 0.2], cap);
    return;
  }
  lathe(out, slot, [x, z], [[y1 - c, r * 0.86, r * 0.86], [y1 - c * 0.7, r * 1.2, r * 1.2], [y1 - c * 0.4, r * 1.2, r * 1.2]], sides, cap);
  abox(out, slot, [x - r * 1.22, y1 - c * 0.42, z - r * 1.22], [x + r * 1.22, y1, z + r * 1.22], cap);
  if (order !== 'ionic') return;
  // Volutes at the four corners, their scrolls seen from the front and the back.
  const [ax, az] = along;
  for (const s of [-1, 1]) {
    const cx = x + ax * s * r * 1.22,
      cz = z + az * s * r * 1.22;
    const f = facade([cx - az * r * 1.12, cz + ax * r * 1.12], [ax, az]);
    const n = detail === 3 ? 10 : 6,
      rr = r * 0.44,
      y = y1 - c * 0.62;
    const rim = (d) => Array.from({ length: n }, (_, i) => f.P(rr * Math.cos((i / n) * 6.28318), y + rr * Math.sin((i / n) * 6.28318), d));
    const a = rim(0),
      b = rim(-2.24 * r);
    fan(out, slot, a, cap);
    fan(out, slot, b.slice().reverse(), cap);
    for (let i = 0; i < n; i++) quad4(out, slot, b[i], b[(i + 1) % n], a[(i + 1) % n], a[i], cap);
  }
}

/** A balustrade: a solid band from afar; plinth, rail, piers and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, { pier = 5, color = PALE, slot = 'trim', step = 0.62, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, a, b, y, y + h * 0.2, d - thick, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - thick, d + 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pier));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 1.5));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.3);
    for (let k = 0; k < m; k++) {
      const c = u + 0.3 + (run * (k + 0.5)) / m;
      flat(out, slot, F, c - w, c + w, y + h * 0.18, Y - h * 0.16, d - thick * 0.3, color);
      quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), color);
      if (detail === 3) {
        quad4(out, slot, F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.7), color);
        quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.3), F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.3), color);
      }
    }
  }
}

/** Rusticated corner stones up one edge of a wall: alternating long and short. */
function quoins(out, F, u, dir, y, Y, detail, { step = 0.62, color = PALE, d = 0.08 } = {}) {
  if (detail < 2) return;
  const n = Math.round((Y - y) / step),
    h = (Y - y) / n;
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.55 : 0.95,
      [a, b] = dir > 0 ? [u, u + w] : [u - w, u];
    if (detail === 3) rib(out, 'trim', F, a, b, y + h * i + 0.04, y + h * (i + 1) - 0.04, 0, d, color);
    else flat(out, 'trim', F, a, b, y + h * i + 0.05, y + h * (i + 1) - 0.05, d, color);
  }
}

/** A clock face: dark dial, ring of hours and two hands. */
function dial(out, F, u, y, r, d, detail, { face = SHADE, gilt = GILT, slot = 'gilt', hour = 1.7 } = {}) {
  const n = [8, 10, 16, 28][detail];
  fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 6.28318), y + r * Math.sin((i / n) * 6.28318), d)), face);
  if (detail < 2) return;
  ring(out, F, u, y, r, d + 0.05, n, r * 0.1, gilt, slot);
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * 6.28318;
    strip(out, slot, F, [u + r * 0.66 * Math.sin(q), y + r * 0.66 * Math.cos(q)], [u + r * 0.88 * Math.sin(q), y + r * 0.88 * Math.cos(q)], d + 0.05, r * 0.08, gilt);
  }
  for (const [q, l] of [[hour, 0.5], [0.4, 0.8]]) strip(out, slot, F, [u, y], [u + r * l * Math.sin(q), y + r * l * Math.cos(q)], d + 0.08, r * 0.08, gilt);
}

const ZC = 3.6,
  HALF = 11.6,
  X0 = -23.2,
  X1 = 11.6;
const EAVE = 13.2,
  RIDGE = 17.9;
const T = [-21.9, 3.65];
const BAYS = Array.from({ length: 7 }, (_, i) => -5.8 + (i - 3) * 4.55);

/** The schist box, its string courses, quoins, windows, cornice and balustrades. */
function body(out, detail) {
  abox(out, 'schist', [X0, -1.2, ZC - HALF], [X1, EAVE, ZC + HALF], SCHIST, { bottom: false });
  gableRoof(out, 'roof', [X0 + 0.1, ZC], [16.6, ZC], 21.4, EAVE, RIDGE, ROOF, { overhang: 0.02 });
  tri(out, 'schist', [X0, EAVE, ZC - 10.8], [X0, EAVE, ZC + 10.8], [X0, RIDGE + 0.1, ZC], SCHIST);
  for (const s of [-1, 1]) {
    const F = facade([0, ZC + s * HALF], [s, 0]);
    const [a, b] = s > 0 ? [X0, X1] : [-X1, -X0];
    cornice(out, F, a, b, 11.5, EAVE + 0.1, 0.62, detail, { blocks: 0.85, ends: 1 });
    balustrade(out, F, a, b, EAVE, 14.6, 0.1, detail, { pier: 4.5 });
    if (detail > 0) {
      course(out, F, a, b, -1.2, 0.7, 0.14, BROWN);
      course(out, F, a, b, 5.1, 5.42, 0.12, PALE);
      quoins(out, F, a, 1, 0.8, 11.5, detail, { color: BROWN });
      quoins(out, F, b, -1, 0.8, 11.5, detail, { color: BROWN });
    }
    for (const x of BAYS) {
      light(out, F, { u: s * x, low: 6.1, half: 0.76, top: 9.95, round: true, frame: 0.32, bars: [2, 3], key: true, trim: BROWN }, detail);
      light(out, F, { u: s * x, low: 1.5, half: 0.76, top: 4.45, round: true, frame: 0.32, bars: [2, 2], key: true, trim: BROWN }, detail);
    }
  }
  // The churchyard front either side of the tower.
  const W = facade([X0, ZC], [0, 1]);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [3.4, HALF] : [-HALF, -3.4];
    cornice(out, W, a, b, 11.5, EAVE + 0.1, 0.62, detail, { blocks: 0.85 });
    if (detail > 0) {
      course(out, W, a, b, -1.2, 0.7, 0.14, BROWN);
      course(out, W, a, b, 5.1, 5.42, 0.12, PALE);
      quoins(out, W, s * HALF, -s, 0.8, 11.5, detail, { color: BROWN });
      light(out, W, { u: s * 7.8, low: 6.1, half: 0.76, top: 9.95, round: true, frame: 0.32, bars: [2, 3], key: true, trim: BROWN }, detail);
      light(out, W, { u: s * 7.8, low: 1.5, half: 0.76, top: 4.45, round: true, frame: 0.32, bars: [2, 2], key: true, trim: BROWN }, detail);
      // Raked copings up the gable to the tower.
      const p = [W.P(s * 11, EAVE + 0.05, 0.3), W.P(s * 3.4, EAVE + 3.4, 0.3)],
        q = [W.P(s * 11, EAVE + 0.05, -0.3), W.P(s * 3.4, EAVE + 3.4, -0.3)];
      beam(out, 'trim', p[0].map((v, i) => (v + q[0][i]) / 2), p[1].map((v, i) => (v + q[1][i]) / 2), 0.6, 0.5, BROWN);
    }
  }
}

/** The Broadway portico: four Ionic columns, white tympanum with the saint's niche and two round lights. */
function portico(out, detail) {
  const F = facade([16.4, ZC], [0, -1]),
    B = facade([X1, ZC], [0, -1]);
  const half = 10.45;
  abox(out, 'trim', [X1 - 0.1, -1.2, ZC - half - 0.2], [16.9, 0.75, ZC + half + 0.2], BROWN, { bottom: false });
  if (detail > 0) for (const [d, y] of [[1.4, 0.25], [1, 0.5]]) fbox(out, 'trim', F, -half, half, -1.2, y, 0.4, d, BROWN);
  for (const u of [-9.6, -4.35, 4.35, 9.6]) {
    const p = F.P(u, 0, -0.72);
    column(out, [p[0], p[2]], 0.62, 0.75, 11.4, detail, { color: COLUMN, along: [0, 1] });
  }
  for (const s of [-1, 1]) {
    const f = facade([X1 + 0.45, ZC + s * 9.6], [s, 0]);
    abox(out, 'trim', [X1 - 0.1, 0.7, ZC + s * 9.75 - 0.6], [X1 + 0.75, 11.5, ZC + s * 9.75 + 0.6], COLUMN, { bottom: false });
    if (detail > 1) for (const u of [-0.45, 0]) flat(out, 'trim', f, u - 0.08, u + 0.08, 1.8, 10.2, 0.78, BROWN);
  }
  // Entablature on three sides, and the ceiling.
  abox(out, 'trim', [X1 - 0.05, 11.4, ZC - half], [16.4, 12.55, ZC + half], PALE);
  const wrapF = [[F, -half, half], [facade([0, ZC + half], [1, 0]), X1, 16.4], [facade([0, ZC - half], [-1, 0]), -16.4, -X1]];
  wrapF.forEach(([f, a, b], i) => cornice(out, f, a, b, 12.4, 13.35, 0.55, detail, { blocks: 0.85, ends: i ? 0 : 1 }));
  abox(out, 'trim', [X1 - 0.05, 13.34, ZC - half], [16.9, 13.45, ZC + half], PALE);
  // Tympanum and raking cornice.
  const e = 10.9,
    top = 18.45;
  tri(out, 'wood', F.P(-10.4, 13.35, 0.05), F.P(10.4, 13.35, 0.05), F.P(0, 17.95, 0.05), WHITE);
  for (const s of [-1, 1]) {
    const run = (d0, d1, y0, y1, color) => {
      const P = (u, y, d) => F.P(s * u, y, d);
      const q = (a, b, c, d) => quad4(out, 'trim', ...(s > 0 ? [a, b, c, d] : [b, a, d, c]), color);
      q(P(0, top - y0, d1), P(e, 13.5 - y0 + 0.4, d1), P(e, 13.5 - y1 + 0.4, d1), P(0, top - y1, d1)); // front
      q(P(0, top - y1, d0), P(0, top - y1, d1), P(e, 13.9 - y1, d1), P(e, 13.9 - y1, d0)); // top
      q(P(0, top - y0, d1), P(0, top - y0, d0), P(e, 13.9 - y0, d0), P(e, 13.9 - y0, d1)); // soffit
      q(P(e, 13.9 - y0, d1), P(e, 13.9 - y0, d0), P(e, 13.9 - y1, d0), P(e, 13.9 - y1, d1)); // foot
      if (d0 < -1) q(P(0, top - y1, d0), P(e, 13.9 - y1, d0), P(e, 13.9 - y0, d0), P(0, top - y0, d0));
    };
    run(-1.2, 0.62, 0.42, 0, PALE);
    if (detail > 1) run(0.04, 0.3, 0.8, 0.42, BROWN);
  }
  if (detail > 0) {
    // Saint Paul in his niche, and the round lights beside him.
    fbox(out, 'trim', F, -0.95, 0.95, 13.4, 16.9, 0, 0.35, BROWN);
    pane(out, 'glass', F, arch({ half: 0.55, low: 13.95, spring: 15.8, round: true }, detail + 1), 0.42, SHADE);
    const p = F.P(0, 0, 0.5);
    lathe(out, 'trim', [p[0], p[2]], [[13.95, 0.34, 0.34], [14.9, 0.27, 0.27], [15.4, 0.33, 0.33], [15.55, 0.12, 0.12], [15.75, 0.17, 0.17], [15.95, 0.05, 0.05]], detail === 3 ? 8 : 5, WHITE);
    if (detail > 1) {
      for (const u of [-0.85, 0.85]) fbox(out, 'trim', F, u - 0.14, u + 0.14, 13.6, 16.4, 0.3, 0.6, PALE);
      course(out, F, -1.15, 1.15, 16.4, 16.65, 0.7, PALE);
      gable(out, F, 0, 1.15, 16.65, 0.5, 0.66, PALE);
      course(out, F, -1.15, 1.15, 13.4, 13.75, 0.7, PALE);
    }
    for (const u of [-4.1, 4.1]) {
      fan(out, 'glass', Array.from({ length: 16 }, (_, i) => F.P(u + 0.62 * Math.cos((i / 16) * 6.28318), 14.75 + 0.62 * Math.sin((i / 16) * 6.28318), 0.1)), GLASS);
      if (detail > 1) {
        ring(out, F, u, 14.75, 0.78, 0.2, 16, 0.34, BROWN);
        for (let i = 0; i < 4; i++) {
          const q = (i / 4) * 6.28318;
          fbox(out, 'trim', F, u + 1.02 * Math.cos(q) - 0.17, u + 1.02 * Math.cos(q) + 0.17, 14.75 + 1.02 * Math.sin(q) - 0.17, 14.75 + 1.02 * Math.sin(q) + 0.17, 0, 0.24, BROWN, { bottom: true });
        }
      }
      if (detail === 3) for (let i = 0; i < 4; i++) strip(out, 'trim', F, [u + 0.6 * Math.cos(i * 0.785), 14.75 + 0.6 * Math.sin(i * 0.785)], [u - 0.6 * Math.cos(i * 0.785), 14.75 - 0.6 * Math.sin(i * 0.785)], 0.16, 0.06, SASH);
    }
  }
  // An acroterion of stone over the apex.
  fbox(out, 'trim', F, -0.35, 0.35, 18.3, 19.2, -0.7, 0.2, BROWN);
  // The chapel wall under the portico: the great window behind the altar, two doors, two upper lights.
  if (detail > 0) {
    light(out, B, { u: 0, low: 2.8, half: 1.35, top: 9.6, round: true, frame: 0.42, bars: [4, 6], trim: BROWN, key: true, bar: BROWN }, detail);
    for (const s of [-1, 1]) {
      light(out, B, { u: s * 2.95, low: 2.8, half: 0.72, top: 7.3, frame: 0.36, bars: [2, 5], trim: BROWN, bar: BROWN }, detail);
      light(out, B, { u: s * 7, low: 0.78, half: 0.8, top: 3.4, frame: 0.34, bars: [0, 0], glass: DOOR, trim: BROWN, head: 'pediment', sill: false }, detail);
      light(out, B, { u: s * 7, low: 6.4, half: 0.76, top: 9.7, round: true, frame: 0.32, bars: [2, 3], trim: BROWN, key: true }, detail);
      if (detail > 1) course(out, B, s * 1.8 - (s < 0 ? 2.5 : 0), s * 1.8 + (s > 0 ? 2.5 : 0), 7.7, 8.15, 0.5, PALE);
      quoins(out, facade([0, ZC + s * HALF], [s, 0]), s * X1, -s, 0.8, 11.5, 0, {});
    }
  }
}

/** The brownstone tower: pedimented bay and porch at its foot, belfry with columns, clocks over the pediments. */
function tower(out, detail) {
  const h = 3.45;
  const box = (r, y, Y, slot, color, opts) => abox(out, slot, [T[0] - r, y, T[1] - r], [T[0] + r, Y, T[1] + r], color, opts);
  box(h, -1.2, 13, 'schist', SCHIST, { bottom: false });
  box(h, 12.9, 28.6, 'trim', BROWN, { bottom: false });
  const sides = [facade([T[0] - h, T[1]], [0, 1]), facade([T[0], T[1] + h], [1, 0]), facade([T[0] + h, T[1]], [0, -1]), facade([T[0], T[1] - h], [-1, 0])];
  // The projecting bay towards the churchyard with its own pediment.
  const W = sides[0];
  cornice(out, W, -h, h, 11.5, 13.3, 0.5, detail, { blocks: 0.8, ends: 1 });
  gable(out, W, 0, h + 0.45, 13.25, 3.1, 0.42, BROWN);
  if (detail > 0) {
    gable(out, W, 0, h - 0.5, 13.5, 2.1, 0.5, SCHIST, 'schist');
    light(out, W, { u: 0, low: 7.6, half: 1.2, top: 11.1, round: true, frame: 0.4, bars: [4, 4], trim: BROWN, key: true }, detail);
    for (const s of [-1, 1]) quoins(out, W, s * h, -s, 0.8, 11.5, detail, { color: BROWN });
    // The little porch.
    const p = facade([-29.4, T[1]], [0, 1]);
    abox(out, 'trim', [-29.5, -1.2, T[1] - 3.6], [-25.2, 0.45, T[1] + 3.6], BROWN, { bottom: false });
    for (const u of [-3.1, -1.5, 1.5, 3.1]) {
      const q = p.P(u, 0, -0.45);
      column(out, [q[0], q[2]], 0.24, 0.45, 4.5, detail, { order: 'doric', color: PALE });
    }
    abox(out, 'trim', [-29.4, 4.5, T[1] - 3.6], [-25.2, 5.35, T[1] + 3.6], BROWN);
    gable(out, p, 0, 3.9, 5.35, 1.55, 0.25, BROWN, 'trim', -4.2);
    if (detail > 1) tri(out, 'wood', p.P(-2.9, 5.55, 0.3), p.P(2.9, 5.55, 0.3), p.P(0, 6.7, 0.3), WHITE);
    flat(out, 'glass', W, -1, 1, 0.45, 3.9, 0.08, DOOR);
  } else abox(out, 'trim', [-29.4, -1.2, T[1] - 3.6], [-25.2, 5.6, T[1] + 3.6], BROWN, { bottom: false });
  sides.forEach((F, k) => {
    if (detail > 0) {
      course(out, F, -h, h, 19.5, 20, 0.22, PALE);
      if (k !== 0) course(out, F, -h, h, 14.2, 14.5, 0.12, PALE);
      ringLight(out, F, 17.2, detail);
    }
    light(out, F, { u: 0, low: 20.6, half: 1.02, top: 25.4, round: true, frame: 0.4, bars: [0, 0], glass: LOUVRE, key: true }, detail);
    if (detail > 1) for (let i = 0; i < 7; i++) flat(out, 'wood', F, -0.96, 0.96, 20.8 + i * 0.52, 21.02 + i * 0.52, 0.1, WOOD_DARK);
    // Engaged columns by the window and pilasters on the corners.
    for (const u of detail > 0 ? [-1.95, 1.95] : []) {
      const p = F.P(u, 0, 0.1);
      column(out, [p[0], p[2]], 0.29, 20, 26.2, detail, { color: PALE, along: F.along, cap: WOOD });
    }
    if (detail > 0) for (const s of [-1, 1]) fbox(out, 'trim', F, s * 3.1 - 0.36, s * 3.1 + 0.36, 20, 26.2, 0, 0.16, PALE);
    // Wooden entablature with a pediment under each clock.
    fbox(out, 'wood', F, -h - 0.2, h + 0.2, 26.2, 27.4, -0.4, 0.3, WOOD, { bottom: true });
    cornice(out, F, -h - 0.2, h + 0.2, 27.3, 28.5, 0.72, detail, { blocks: 0.6, color: WOOD, slot: 'wood', ends: 0.8 });
    gable(out, F, 0, 2.75, 28.45, 1.25, 0.6, WOOD, 'wood', -0.6);
    if (detail > 1) gable(out, F, 0, 1.9, 28.6, 0.75, 0.66, WOOD_DARK, 'wood', 0);
    fbox(out, 'wood', F, -1.45, 1.45, 28.5, 32.3, -1.4, -0.35, WOOD);
    gable(out, F, 0, 1.65, 32.25, 0.75, -0.2, WOOD, 'wood', -1.4);
    dial(out, F, 0, 30.95, 1.12, -0.28, detail, { slot: 'wood' });
    if (detail > 1)
      for (const s of [-1, 1]) {
        // Scrolls beside the clock.
        tri(out, 'wood', ...(s > 0 ? [F.P(1.45, 28.5, -0.6), F.P(2.6, 28.5, -0.6), F.P(1.45, 31, -0.6)] : [F.P(-2.6, 28.5, -0.6), F.P(-1.45, 28.5, -0.6), F.P(-1.45, 31, -0.6)]), WOOD_DARK);
      }
  });
  box(h + 0.1, 28.3, 28.62, 'wood', WOOD);
  if (detail > 0) for (const sx of [-1, 1]) for (const sz of [-1, 1]) urn(out, [T[0] + sx * 3.1, T[1] + sz * 3.1], 28.55, 2.4, detail);
}

function ringLight(out, F, y, detail) {
  fan(out, 'glass', Array.from({ length: 12 }, (_, i) => F.P(0.62 * Math.cos((i / 12) * 6.28318), y + 0.62 * Math.sin((i / 12) * 6.28318), 0.08)), GLASS);
  if (detail > 1) ring(out, F, 0, y, 0.74, 0.18, 12, 0.28, PALE);
}

function urn(out, at, y, h, detail) {
  const r = h * 0.17;
  lathe(out, 'wood', at, [[y, r * 1.3, r * 1.3], [y + h * 0.3, r * 1.3, r * 1.3], [y + h * 0.36, r * 0.5, r * 0.5], [y + h * 0.62, r * 1.35, r * 1.35], [y + h * 0.74, r * 0.8, r * 0.8], [y + h, 0, 0]], detail === 3 ? 8 : 5, WOOD);
}

/** Two octagonal stages after the Choragic Monument of Lysicrates, the attic and the needle. */
function steeple(out, detail) {
  const turn = Math.PI / 8,
    n = 8;
  const oct = (slot, layers, color, opts = {}) => lathe(out, slot, T, layers.map(([y, r]) => [y, r, r]), n, color, { rotation: turn, ...opts });
  const stage = ({ y0, ped, y1, Y, wall, col, r, ent }) => {
    oct('wood', [[y0, wall], [Y, wall]], WOOD, { capTop: false });
    if (detail > 0) oct('wood', [[y0, col + 0.3], [ped - 0.25, col + 0.3], [ped - 0.25, col + 0.42], [ped, col + 0.42]], WOOD);
    oct('wood', [[y1, wall], [y1 + 0.02, ent * 0.9], [y1 + (Y - y1) * 0.55, ent * 0.9], [y1 + (Y - y1) * 0.62, ent], [Y, ent]], WOOD);
    if (detail > 1) oct('wood', [[y1 + (Y - y1) * 0.48, ent * 0.88], [y1 + (Y - y1) * 0.5, ent * 0.96], [y1 + (Y - y1) * 0.62, ent * 0.96]], WOOD_DARK, { capTop: false });
    for (let i = 0; i < 8; i++) {
      const a = turn + (i / 8) * 2 * Math.PI;
      if (detail > 0) {
        const p = [T[0] + col * Math.cos(a), T[1] + col * Math.sin(a)];
        column(out, p, r, ped, y1 + 0.05, detail, { order: detail === 3 ? 'corinthian' : 'doric', color: WOOD, slot: 'wood' });
        if (detail > 1) {
          // The entablature steps out over each column.
          const q = [T[0] + (ent + 0.02) * Math.cos(a), T[1] + (ent + 0.02) * Math.sin(a)];
          lathe(out, 'wood', q, [[y1 + 0.03, r * 1.7, r * 1.7], [Y - 0.03, r * 2, r * 2]], 4, WOOD, { rotation: a + Math.PI / 4, capBottom: true });
          urn(out, [T[0] + ent * 0.93 * Math.cos(a), T[1] + ent * 0.93 * Math.sin(a)], Y - 0.02, r * 6, detail);
        }
      }
      const b = a + turn,
        ap = wall * Math.cos(turn);
      const f = facade([T[0] + ap * Math.cos(b), T[1] + ap * Math.sin(b)], [Math.sin(b), -Math.cos(b)]);
      const w = wall * 0.24,
        top = y1 - (y1 - ped) * 0.16;
      light(out, f, { u: 0, low: ped + (y1 - ped) * 0.1, half: w, top, round: true, frame: 0.12, bars: [0, 0], glass: LOUVRE, trim: WOOD, sill: false }, Math.min(detail, 2));
    }
  };
  stage({ y0: 28.5, ped: 31.4, y1: 36.5, Y: 38.2, wall: 2.42, col: 2.82, r: 0.25, ent: 3.02 });
  stage({ y0: 38.1, ped: 40.1, y1: 44.9, Y: 46.3, wall: 1.78, col: 2.12, r: 0.2, ent: 2.3 });
  oct('wood', [[46.2, 1.58], [48.2, 1.5], [48.3, 1.75], [48.6, 1.75], [48.9, 1.1], [49.4, 0.98], [60.2, 0.36], [60.4, 0.52], [60.7, 0.52], [60.9, 0.14], [62.8, 0.09]], WOOD);
  lathe(out, 'wood', T, Array.from({ length: 7 }, (_, i) => [63.2 - 0.46 * Math.cos((i / 6) * Math.PI), 0.46 * Math.sin((i / 6) * Math.PI) + (i % 6 ? 0 : 0), 0.46 * Math.sin((i / 6) * Math.PI)]).map(([y, a]) => [y, a < 1e-6 ? 0 : a, a < 1e-6 ? 0 : a]), detail > 1 ? 10 : 6, GILT);
  // The vane: a comet on its rod.
  abox(out, 'wood', [T[0] - 0.06, 63.5, T[1] - 0.06], [T[0] + 0.06, 65.9, T[1] + 0.06], GILT);
  if (detail > 0) {
    abox(out, 'wood', [T[0] - 1.1, 65.8, T[1] - 0.05], [T[0] + 0.7, 66, T[1] + 0.05], GILT);
    for (const d of [-0.05, 0.05]) {
      const q = [[T[0] + 0.6, 65.5, T[1] + d], [T[0] + 1.4, 65.9, T[1] + d], [T[0] + 0.6, 66.3, T[1] + d]];
      tri(out, 'wood', ...(d > 0 ? q : q.reverse()), GILT);
      const t = [[T[0] - 1.7, 65.4, T[1] + d], [T[0] - 0.6, 65.75, T[1] + d], [T[0] - 0.6, 66.05, T[1] + d], [T[0] - 1.7, 66.4, T[1] + d]];
      quad4(out, 'wood', ...(d > 0 ? t : t.reverse()), GILT);
    }
  }
}

/** From kilometers away: dark box, white pediment over four columns, and the stepped steeple. */
function skyline(out) {
  const box = (lo, hi, slot, color) => abox(out, slot, lo, hi, color, { bottom: false });
  box([X0, -1.2, ZC - HALF], [X1, 11.6, ZC + HALF], 'schist', SCHIST);
  box([X0 - 0.3, 11.5, ZC - HALF - 0.4], [X1, 14.3, ZC + HALF + 0.4], 'trim', PALE);
  gableRoof(out, 'roof', [X0, ZC], [16.4, ZC], 21.4, 13.2, RIDGE, ROOF, { overhang: 0.05, endSlot: 'schist', endColor: SCHIST });
  box([X1, -1.2, ZC - 10.4], [16.6, 0.7, ZC + 10.4], 'trim', BROWN);
  abox(out, 'trim', [X1, 11.4, ZC - 10.6], [16.6, 13.5, ZC + 10.6], PALE);
  const F = facade([16.4, ZC], [0, -1]);
  gable(out, F, 0, 10.9, 13.45, 4.9, 0.4, PALE, 'trim', -2);
  tri(out, 'wood', F.P(-9, 13.8, 0.55), F.P(9, 13.8, 0.55), F.P(0, 17.7, 0.55), WHITE);
  for (const u of [-9.6, -4.35, 4.35, 9.6]) {
    const p = F.P(u, 0, -0.72);
    lathe(out, 'trim', [p[0], p[2]], [[0.6, 0.62, 0.62], [11.5, 0.6, 0.6]], 6, COLUMN, { capTop: false });
  }
  for (const s of [-1, 1]) {
    const S = facade([0, ZC + s * HALF], [s, 0]);
    for (const x of BAYS) for (const [y, Y] of [[6.1, 9.95], [1.5, 4.45]]) flat(out, 'glass', S, s * x - 0.85, s * x + 0.85, y, Y, 0.12, GLASS);
  }
  const h = 3.45;
  box([T[0] - h, -1.2, T[1] - h], [T[0] + h, 26.4, T[1] + h], 'trim', BROWN);
  abox(out, 'wood', [T[0] - h - 0.5, 26.3, T[1] - h - 0.5], [T[0] + h + 0.5, 28.5, T[1] + h + 0.5], WOOD);
  box([-29.4, -1.2, T[1] - 3.6], [-25.2, 5.8, T[1] + 3.6], 'trim', BROWN);
  for (const F of [facade([T[0] - h, T[1]], [0, 1]), facade([T[0], T[1] + h], [1, 0]), facade([T[0] + h, T[1]], [0, -1]), facade([T[0], T[1] - h], [-1, 0])]) {
    flat(out, 'glass', F, -1.1, 1.1, 20.6, 25.2, 0.12, LOUVRE);
    fbox(out, 'wood', F, -1.5, 1.5, 28.4, 32.8, -1.4, -0.3, WOOD);
    fan(out, 'glass', Array.from({ length: 8 }, (_, i) => F.P(1.15 * Math.cos(i * 0.7854), 30.95 + 1.15 * Math.sin(i * 0.7854), -0.18)), SHADE);
  }
  const lay = (a) => lathe(out, 'wood', T, a.map(([y, r]) => [y, r, r]), 8, WOOD, { rotation: Math.PI / 8 });
  lay([[28.4, 2.9], [36.5, 2.8], [36.6, 3.1], [38.2, 3.1], [38.3, 2.2], [44.9, 2.15], [45, 2.45], [46.3, 2.45], [46.4, 1.55], [48.6, 1.6], [48.9, 1], [60.4, 0.4], [62.9, 0.1]]);
  lathe(out, 'wood', T, [[62.7, 0, 0], [63.2, 0.5, 0.5], [63.7, 0.12, 0.12], [66.4, 0.1, 0.1]], 5, GILT);
}

function build(out, detail) {
  body(out, detail);
  portico(out, detail);
  tower(out, detail);
  steeple(out, detail);
}

const OVER = ['schist', 'roof', 'trim', 'wood', 'glass'];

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

