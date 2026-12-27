/**
 * West Baden Springs Hotel, West Baden Springs, Indiana (Harrison Albright, 1902; restored 1996-2007): a ring of six
 * floors with twenty sides round a domed court, once the widest free-spanning dome in the world, in yellow brick with
 * white trim, a parapet of little curved gables, four belfry towers, porches to the south and south-east, a round
 * terrace to the east, a covered drive to the west and two lower wings to the north.
 *
 * Frame (footprint.json): the middle of the dome stands at the origin, +X runs east and +Z south. Plan and heights are
 * read from the USGS lidar survey of 2017; Y = 0 is the porch floor, near the ground on the west side, and the ground
 * falls to -5 on the north and east. Levels: 0 skyline … 3 closeup.
 */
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
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const YELLOW = rgb('f2dea4'),
  BUFF = rgb('dcc594'),
  PALE = rgb('ecebe4'),
  CREAM = rgb('f2ead0'),
  ROOF = rgb('dcdcd6'),
  FLOOR = rgb('c3bdb0'),
  LOUVRE = rgb('c9c7bd'),
  JOINT = rgb('8f8d85');
const RED = [rgb('ab5f53'), rgb('b56c60'), rgb('935247'), rgb('90544b')],
  WINE = rgb('6f2b2c'),
  ROSE = rgb('a0665d'),
  RIB = rgb('6a3a34'),
  GILT = rgb('d2a53a');
const GLASS = rgb('39444c'),
  SASH = rgb('efeee8'),
  SKYLIGHT = rgb('b7c6cc'),
  DARK = rgb('2b2c2b'),
  SHADOW = rgb('8b9399');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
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

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A pediment standing on a cornice: a tympanum set back and two raking cornices with blocks under them. */
function pediment(out, F, u, w, y, rise, { d = 0, out: o = 1, back = -1, h = 0.8, color = PALE, field = color, blocks = 0, slot = 'trim' }, detail) {
  gable(out, F, u, w - o * 0.4, y, rise * (1 - (o * 0.4) / w), d, field, slot, back);
  for (const s of [-1, 1]) {
    const k = rise / w;
    rake(out, slot, F, [u + s * w, y], [u, y + rise], h, back, d + o, color);
    if (detail > 1) rake(out, slot, F, [u + s * (w - h / k * 0.6), y], [u, y + rise - h * 0.6], h * 0.62, d - 0.05, d + o * 0.45, color);
    if (detail < 3 || !blocks) continue;
    const n = Math.round(w / blocks);
    for (let i = 1; i < n; i++) {
      const c = w - ((w - 0.2) * (i + 0.3)) / n;
      rake(out, slot, F, [u + s * (c + blocks * 0.2), y + rise - k * (c + blocks * 0.2) - 0.26], [u + s * (c - blocks * 0.2), y + rise - k * (c - blocks * 0.2) - 0.26], 0.3, d, d + o * 0.85, color);
    }
  }
}

/** A wall with round-headed openings through it: its face, the soffits, and nothing behind. */
function arcade(out, slot, F, u0, u1, y0, y1, arches, d, depth, steps, color, inside = color) {
  let at = u0;
  for (const { u, half, spring } of arches) {
    flat(out, slot, F, at, u - half, y0, y1, d, color);
    const p = arch({ u, half, low: y0, spring, round: true }, steps);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
    reveal(out, slot, F, p, p, d, d - depth, inside);
    at = u + half;
  }
  flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

const FOOT = -6.5,
  AP = 45.2, // the ring's twenty walls stand this far from the middle
  ROOFTOP = 19.2,
  PI = Math.PI;
const turn = (r, i) => [r * Math.sin((i * PI) / 10), r * Math.cos((i * PI) / 10)];
const ring20 = (r) => outwardRing(Array.from({ length: 20 }, (_, i) => turn(r / Math.cos(PI / 20), i + 0.5)));
/** The wall number i of the ring, r out from the middle: 0 is due south, 5 due east. */
const side = (i, r = AP) => facade(turn(r, i), [Math.cos((i * PI) / 10), -Math.sin((i * PI) / 10)]);
const HALF = AP * Math.tan(PI / 20);

/** A block standing out from a wall, open where it meets it. */
function proud(out, slot, F, u0, u1, y0, y1, d, color) {
  rib(out, slot, F, u0, u1, y0, y1, 0, d, color);
  quad4(out, slot, F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
  quad4(out, slot, F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, d), F.P(u0, y0, d), color);
}

/** A sash window in its white frame. */
function sash(out, F, u, low, top, half, detail, { frame = 0.17, bars = [1, 1], hood = 0.3, sill = true } = {}) {
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, top, 0.12, GLASS);
  const w = half + frame;
  if (detail === 2) {
    // From across the lawn the frame is a white panel behind the glass.
    flat(out, 'trim', F, u - w, u + w, low - frame, top + hood, 0.08, PALE);
    flat(out, 'glass', F, u - half, u + half, low, top, 0.16, GLASS);
    return flat(out, 'trim', F, u - 0.05, u + 0.05, low, top, 0.2, SASH);
  }
  flat(out, 'glass', F, u - half, u + half, low, top, 0.05, GLASS);
  rib(out, 'trim', F, u - w, u - half, low, top, 0, 0.13, PALE);
  rib(out, 'trim', F, u + half, u + w, low, top, 0, 0.13, PALE);
  proud(out, 'trim', F, u - w - 0.08, u + w + 0.08, top, top + hood, 0.17, PALE);
  if (sill) proud(out, 'trim', F, u - w - 0.06, u + w + 0.06, low - 0.18, low, 0.22, PALE);
  for (let i = 1; i <= bars[0]; i++) { const c = u - half + (2 * half * i) / (bars[0] + 1); flat(out, 'trim', F, c - 0.05, c + 0.05, low, top, 0.1, SASH); }
  for (let i = 1; i <= bars[1]; i++) { const y = low + ((top - low) * i) / (bars[1] + 1); flat(out, 'trim', F, u - half, u + half, y - 0.04, y + 0.04, 0.11, SASH); }
}
/** A round-headed window. */
function round(out, F, u, low, top, half, detail) {
  if (detail > 2) return light(out, F, { u, low, half, top, round: true, frame: 0.2, bars: [1, 1] }, detail);
  pane(out, 'trim', F, arch({ u, half: half + 0.2, low: low - 0.15, spring: top - half, round: true }, 2), 0.08, PALE);
  pane(out, 'glass', F, arch({ u, half, low, spring: top - half, round: true }, 2), 0.16, GLASS);
  flat(out, 'trim', F, u - 0.05, u + 0.05, low, top, 0.2, SASH);
}

const CAP = 0.28; // the depth of the white coping
/** A wall panel of three or four corners, for the ends of a curve that start on its foot line. */
const crop = (out, p, color) => fan(out, 'wall', p.filter((a, i) => Math.hypot(...a.map((v, k) => v - p[(i + 1) % p.length][k])) > 1e-3), color);

/** The parapet's crest over a wall from -L to L: level runs, and curved gables [middle, half, rise]. */
function crest(out, F, L, y, gables, detail, thick = 0.4) {
  const p = [[-L, y]];
  for (const [m, h, rise] of gables) {
    const n = [0, 2, h > 2 ? 4 : 2, h > 2 ? 8 : 4][detail];
    p.push([m - h, y]);
    if (detail > 2) p.push([m - h, y + 0.3]);
    for (let i = 0; i <= n; i++) {
      const t = -1 + (2 * i) / n,
        c = h - (detail > 2 ? 0.45 : 0);
      if ((i === 0 || i === n) && detail < 3) continue;
      p.push([m + c * t, y + (detail > 2 ? 0.3 : 0) + rise * Math.sqrt(Math.max(0, 1 - t * t * 0.96))]);
    }
    if (detail > 2) p.push([m + h, y + 0.3]);
    p.push([m + h, y]);
  }
  p.push([L, y]);
  const d = CAP,
    over = detail > 1 ? 0.12 : 0,
    in_ = thick;
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]];
    if (b[0] - a[0] > 1e-3) {
      if (Math.max(a[1], b[1]) > y + 0.01) {
        crop(out, [F.P(a[0], y - d, 0), F.P(b[0], y - d, 0), F.P(b[0], b[1] - d, 0), F.P(a[0], a[1] - d, 0)], YELLOW);
        crop(out, [F.P(b[0], y, -thick), F.P(a[0], y, -thick), F.P(...a, -thick), F.P(...b, -thick)], YELLOW);
      }
      quad4(out, 'trim', F.P(...a, over), F.P(...b, over), F.P(...b, -in_), F.P(...a, -in_), PALE);
      quad4(out, 'trim', F.P(a[0], a[1] - d, over), F.P(b[0], b[1] - d, over), F.P(...b, over), F.P(...a, over), PALE);
      if (detail > 1) quad4(out, 'trim', F.P(a[0], a[1] - d, 0), F.P(b[0], b[1] - d, 0), F.P(b[0], b[1] - d, over), F.P(a[0], a[1] - d, over), PALE);
    } else if (detail > 1) {
      // The little upright shoulder beside a gable.
      const up = b[1] > a[1],
        u = a[0],
        [lo, hi] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])];
      const q = [F.P(u, lo, -thick), F.P(u, lo, 0.12), F.P(u, hi, 0.12), F.P(u, hi, -thick)];
      quad4(out, 'trim', ...(up ? q : q.reverse()), PALE);
    }
  }
  if (detail > 1)
    for (const [m, h, rise] of gables) {
      if (h < 2) continue;
      const r = 0.42,
        c = y + rise * 0.42;
      fan(out, 'trim', [F.P(m, c - r, 0.07), F.P(m + r, c, 0.07), F.P(m, c + r, 0.07), F.P(m - r, c, 0.07)], PALE);
      if (detail > 2) fan(out, 'wall', [F.P(m, c - r * 0.6, 0.12), F.P(m + r * 0.6, c, 0.12), F.P(m, c + r * 0.6, 0.12), F.P(m - r * 0.6, c, 0.12)], YELLOW);
    }
}

const FLOORS = [[4.5, 6], [8.2, 10], [11.2, 13], [14.1, 15.9], [17.5, 18.9]],
  COLS = [-5.15, -1.75, 1.75, 5.15];
/** Whether something stands before the ring's wall i at u, y: a tower, an annexe or a wing. */
function hidden(i, u, y) {
  if ((i === 1 && u < -0.4) || (i === 19 && u > 0.4) || (i === 4 && u > 3) || (i === 6 && u < -3)) return true;
  if ((i === 4 && y < 11) || (i === 6 && y < 11) || (i === 3 && u > 2 && y < 11) || (i === 7 && u < -2 && y < 11)) return true;
  if (i === 11 && y < 15) return true;
  if ((i === 10 && u > 1 && y < 15) || (i === 12 && u < -3 && y < 15)) return true;
  if (i === 15 && y < 5) return true;
  return i === 5 && y < 7.4;
}

/** The ring itself: plinth, walls, floors of windows, white courses and strips, crest and roof. */
function hotel(out, detail) {
  const top = ROOFTOP + 1;
  extrude(out, 'wall', ring20(AP), FOOT, top - CAP, YELLOW, { top: false });
  if (!detail) return extrude(out, 'trim', ring20(AP), top - CAP, top + 0.4, PALE, { topColor: ROOF });
  extrude(out, 'trim', ring20(AP - 0.4), ROOFTOP - 0.1, ROOFTOP, ROOF);
  if (detail > 1) extrude(out, 'wall', ring20(AP + 0.14), FOOT, 0.35, BUFF);
  for (let i = 0; i < 20; i++) {
    const F = side(i),
      L = HALF;
    // The parapet's inner face, seen over the roof.
    quad4(out, 'wall', F.P(L, ROOFTOP, -0.4), F.P(-L, ROOFTOP, -0.4), F.P(-L, top, -0.4), F.P(L, top, -0.4), YELLOW);
    crest(out, F, L, top, detail === 1 ? [[0, 2.7, 1.5]] : [[-5, 1.35, 0.55], [0, 2.7, 1.2], [5, 1.35, 0.55]], detail);
    for (const [y, Y] of [[6.8, 7.2], [16.5, 17]]) {
      if (detail === 3) proud(out, 'trim', F, -L - 0.02, L + 0.02, y, Y, 0.17, PALE);
      else flat(out, 'trim', F, -L, L, y, Y, 0.12, PALE);
    }
    if (detail > 1)
      for (const s of [-1, 1]) {
        const u = s * (L - 0.3);
        if (detail > 2) { flat(out, 'trim', F, u - 0.3, u + 0.3, 7.2, 16.5, 0.12, PALE); flat(out, 'trim', F, u - 0.3, u + 0.3, 17, top - 0.26, 0.12, PALE); }
        else flat(out, 'trim', F, u - 0.3, u + 0.3, 7.2, top - 0.2, 0.12, PALE);
      }
    for (const u of COLS) {
      for (const [low, y] of FLOORS) if (!hidden(i, u, low)) sash(out, F, u, low, y, 0.64, detail);
      if (hidden(i, u, 1)) continue;
      if (detail > 1) round(out, F, u, 0.7, 3.15, 0.78, detail);
    }
  }
  // Lift houses and stair heads on the roof.
  const box = (x0, z0, x1, z1, Y, c = YELLOW, t = RED[1]) => { abox(out, 'wall', [x0, ROOFTOP, z0], [x1, Y - 0.25, z1], c, { bottom: false }); abox(out, 'tile', [x0 - 0.15, Y - 0.25, z0 - 0.15], [x1 + 0.15, Y, z1 + 0.15], t, { bottom: detail > 2 }); };
  box(-43.4, -5.8, -39.6, -2.6, 26.3);
  box(-41.4, 5.6, -36.4, 13, 27.2);
  box(-6.6, 32, -0.6, 36.4, 21.6);
  box(31.4, -10.6, 36.8, -5, 21);
  const E = facade([-22.5, -47], [0.9436, -0.3313]);
  fbox(out, 'wall', E, 4, 14.6, ROOFTOP - 6, 24.2, 1, 6, YELLOW);
  if (detail > 1) fbox(out, 'trim', E, 3.88, 14.72, 23.9, 24.3, 0.88, 6.12, PALE, { bottom: true });
  if (detail > 1) for (let i = 0; i < 26; i++) { const a = i * 2.4 + 0.6, r = 34.5 + (i % 3) * 3, x = r * Math.sin(a), z = r * Math.cos(a); if (Math.hypot(x + 39, z - 5) > 9 && Math.hypot(x + 3.6, z - 34) > 6 && Math.hypot(x - 34, z + 8) > 6 && Math.hypot(x + 17, z + 34) > 9) abox(out, 'trim', [x - 0.4, ROOFTOP, z - 0.4], [x + 0.4, ROOFTOP + 0.8, z + 0.4], LOUVRE, { bottom: false }); }
}

/** The dome: a glazed foot, twenty-four panels in red bands, twelve skylights, and the white crown with its ventilators. */
const RISE = [[30.4, 20.9], [29.2, 24.2], [27, 27.1], [23.8, 29.4], [18, 31.9], [11.7, 33.5]];
function dome(out, detail) {
  const n = 24,
    at = (r, i) => [r * Math.sin(((i + 0.5) * PI) / 12), r * Math.cos(((i + 0.5) * PI) / 12)];
  const P = (k, i) => { const [x, z] = at(RISE[k][0], i); return [x, k || detail ? RISE[k][1] : 20.3, z]; };
  const rows = detail ? [0, 1, 2, 3, 4, 5] : [0, 2, 3, 5];
  for (let i = 0; i < n; i++) {
    const lit = i % 2 === 0,
      mix = (p, q, t) => p.map((v, w) => v + (q[w] - v) * t);
    for (let j = 0; j + 1 < rows.length; j++) {
      const [k, m] = [rows[j], rows[j + 1]],
        e = detail === 2 ? 0.016 : 0,
        c = RED[Math.min(k, 3)],
        q = [mix(P(k, i), P(k, i + 1), e), mix(P(k, i + 1), P(k, i), e), mix(P(m, i + 1), P(m, i), e), mix(P(m, i), P(m, i + 1), e)];
      quad4(out, lit && detail < 2 && k >= 3 ? 'glass' : 'tile', ...q, lit && detail < 2 && k >= 3 ? SKYLIGHT : c);
      if (e) quad4(out, 'tile', q[1], mix(P(k, i + 1), P(k, i + 2), e), mix(P(m, i + 1), P(m, i + 2), e), q[2], RIB);
    }
    // Panel i + 1 is centred on 15 (i + 1) degrees from the south; the odd ones are glazed.
    if (lit && detail > 1)
      for (const [k, m] of [[3, 4], [4, 5]]) {
        const [a, b, c, d] = [P(k, i), P(k, i + 1), P(m, i + 1), P(m, i)];
        const up = 0.12;
        const q = [mix(a, b, 0.1), mix(a, b, 0.9), mix(d, c, 0.9), mix(d, c, 0.1)].map(([x, y, z]) => [x * 1.002, y + up, z * 1.002]);
        quad4(out, 'glass', ...q, SKYLIGHT);
        const s = detail > 2 ? 5 : 2;
        for (let t = 1; t < s; t++) {
          const w = 0.012 * (detail > 2 ? 1 : 1.6);
          const e = (f, g) => mix(mix(q[0], q[3], f), mix(q[1], q[2], f), g).map((v, h) => (h === 1 ? v + 0.05 : v));
          quad4(out, 'trim', e(t / s - w, 0), e(t / s - w, 1), e(t / s + w, 1), e(t / s + w, 0), JOINT);
        }
        if (detail > 2) { const e = (f, g) => mix(mix(q[0], q[1], f), mix(q[3], q[2], f), g).map((v, h) => (h === 1 ? v + 0.06 : v)); quad4(out, 'trim', e(0.485, 0), e(0.515, 0), e(0.515, 1), e(0.485, 1), JOINT); }
      }
    if (detail < 3) continue;
    // The rib along the edge between two panels.
    for (let k = 0; k < 5; k++) {
      const a = ((i + 0.5) * PI) / 12,
        s = [Math.cos(a), 0, -Math.sin(a)];
      const [p, q] = [P(k, i), P(k + 1, i)],
        h = 0.13,
        v = (o, e, y) => [o[0] + s[0] * e, o[1] + y, o[2] + s[2] * e];
      const r = (o) => [o[0] * 1.004, o[1], o[2] * 1.004];
      const [A, B] = [r(p), r(q)];
      quad4(out, 'tile', v(A, -h, 0.14), v(A, h, 0.14), v(B, h, 0.14), v(B, -h, 0.14), RIB);quad4(out, 'tile', v(p, h, -0.05), v(q, h, -0.05), v(B, h, 0.14), v(A, h, 0.14), RIB); quad4(out, 'tile', v(q, -h, -0.05), v(p, -h, -0.05), v(A, -h, 0.14), v(B, -h, 0.14), RIB); 
    }
  }
  // The windows round the dome's foot, under its eave.
  const F24 = (i, r) => wallFace(at(r, i), at(r, i + 1));
  for (let i = 0; i < n && detail; i++) {
    const F = F24(i, detail > 1 ? 29.9 : 30.4),
      L = F.length;
    if (detail < 2) {
      for (const [y, Y, slot, c] of [[ROOFTOP, 19.6, 'trim', PALE], [19.6, 20.5, 'glass', GLASS], [20.5, RISE[0][1], 'trim', PALE]]) flat(out, slot, F, 0, L, y, Y, 0, c);
      continue;
    }
    flat(out, 'trim', F, 0, L, ROOFTOP, RISE[0][1], 0, PALE);
    const m = detail > 2 ? 4 : 1;
    for (let k = 0; k < m; k++) { const w = L / m, u = w * (k + 0.5); flat(out, 'glass', F, u - w * 0.4, u + w * 0.4, ROOFTOP + 0.35, RISE[0][1] - 0.35, 0.12, GLASS); }
    const G = F24(i, 30.5);
    flat(out, 'trim', G, 0, G.length, RISE[0][1] - 0.22, RISE[0][1] + 0.05, 0, PALE);
    if (detail > 1) quad4(out, 'trim', G.P(G.length, RISE[0][1] - 0.22, -0.7), G.P(0, RISE[0][1] - 0.22, -0.7), G.P(0, RISE[0][1] - 0.22, 0), G.P(G.length, RISE[0][1] - 0.22, 0), PALE);
  }
  const s = [8, 12, 24, 24][detail],
    r = 11.85 / Math.cos(PI / s);
  lathe(out, 'trim', [0, 0], [[33.3, r, r], [33.85, r, r], [34.35, 4, 4]], s, PALE);
  lathe(out, 'trim', [0, 0], [[34.1, 3.1, 3.1], [36.5, 3.1, 3.1]], [5, 8, 8, 16][detail], LOUVRE, { capTop: false });
  lathe(out, 'tile', [0, 0], [[36.3, 3.9, 3.9], [36.6, 3.8, 3.8], [38.9, 0.12, 0.12]], [5, 8, 8, 16][detail], WINE, { capBottom: detail > 1 });
  if (!detail) return;
  if (detail > 2) for (let k = 0; k < 16; k++) { const a = ((k + 0.5) * PI) / 8, F = facade([3.04 * Math.sin(a), 3.04 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]); for (const y of [34.8, 35.25, 35.7]) flat(out, 'trim', F, -0.42, 0.42, y, y + 0.22, 0.1, JOINT); }
  for (let k = 0; k < 12; k++) {
    const c = [7.4 * Math.sin(((k + 0.5) * PI) / 6), 7.4 * Math.cos(((k + 0.5) * PI) / 6)],
      m = [3, 3, 4, 8][detail];
    if (detail > 1) lathe(out, 'trim', c, [[33.95, 0.8, 0.8], [35.15, 0.8, 0.8]], m, LOUVRE);
    lathe(out, 'tile', c, [[detail > 1 ? 35.1 : 34, 1.3, 1.3], [35.9, 0.1, 0.1]], m, WINE, { capBottom: detail > 1 });
    if (detail > 2) lathe(out, 'trim', c, [[35.85, 0.12, 0.12], [36.05, 0.2, 0.2], [36.25, 0.03, 0.03]], 6, PALE);
  }
}

/** One of the four towers: a yellow shaft, a bracketed cornice, a white open belfry and a small wine-red dome with its pennant. */
function tower(out, x, z, faces, detail) {
  const H = 3.4,
    top = 23.7;
  abox(out, 'wall', [x - H, FOOT, z - H], [x + H, top, z + H], YELLOW, { bottom: false });
  const sideOf = (k, r) => facade([x + r * [0, 1, 0, -1][k], z + r * [1, 0, -1, 0][k]], [[1, 0], [0, -1], [-1, 0], [0, 1]][k]);
  for (let k = 0; k < 4; k++) {
    const F = sideOf(k, H),
      foot = faces[k];
    if (detail) {
      for (const [low, y] of FLOORS) if (low > foot) sash(out, F, 0, low, y, 0.68, detail, { frame: 0.24, bars: [2, 1] });
      const lo = Math.max(foot + 0.5, 3.9);
      if (detail > 1)
        for (const u of [-1.95, 1.95]) flat(out, 'trim', F, u - 0.24, u + 0.24, lo, 21.7, 0.08, detail > 2 ? CREAM : PALE);
      if (detail > 1) flat(out, 'trim', F, -2.19, 2.19, 21.7, 22.15, 0.08, detail > 2 ? CREAM : PALE);
      if (detail > 2) {
        for (let y = lo + 0.4; y < 21.8; y += 0.9) for (const u of [-1.95, 1.95]) fan(out, 'trim', [F.P(u, y - 0.15, 0.13), F.P(u + 0.15, y, 0.13), F.P(u, y + 0.15, 0.13), F.P(u - 0.15, y, 0.13)], PALE);
        for (let u = -1.1; u < 1.3; u += 0.73) fan(out, 'trim', [F.P(u, 21.78, 0.13), F.P(u + 0.15, 21.93, 0.13), F.P(u, 22.08, 0.13), F.P(u - 0.15, 21.93, 0.13)], PALE);
      }
    }
    if (detail > 1) {
      // Brackets under the cornice.
      const n = detail > 2 ? 8 : 5;
      for (let i = 0; i < n; i++) { const u = -3.3 + (6.6 * (i + 0.5)) / n; rib(out, 'trim', F, u - 0.18, u + 0.18, 23.65, 24.45, 0, 0.6, PALE); quad4(out, 'trim', F.P(u - 0.18, 23.65, 0), F.P(u + 0.18, 23.65, 0), F.P(u + 0.18, 23.65, 0.6), F.P(u - 0.18, 23.65, 0.6), PALE); }
      if (detail > 2) fbox(out, 'trim', F, -0.2, 0.2, 30.2, 30.8, -0.75, -0.42, PALE, { bottom: true });
    }
  }
  const slab = (h, y, Y, c = PALE) => abox(out, 'trim', [x - h, y, z - h], [x + h, Y, z + h], c);
  if (detail > 1) { slab(H + 0.15, 23.1, 23.65); slab(H + 0.1, 23.6, 24.45); }
  slab(4.15, detail > 1 ? 24.45 : 23.7, 24.9);
  slab(3.05, 24.8, 26.1);
  if (detail < 2) {
    slab(2.8, 26, 31);
    if (detail) for (let k = 0; k < 4; k++) pane(out, 'glass', sideOf(k, 2.8), arch({ half: 1.2, low: 26.3, spring: 29.1, round: true }, 2), 0.12, SHADOW);
  } else {
    for (let k = 0; k < 4; k++) {
      const F = sideOf(k, 2.75),
        steps = detail > 2 ? 7 : 3,
        hole = [{ u: 0, half: 1.2, spring: 29.1 }];
      arcade(out, 'trim', F, -2.75, 2.75, 26.05, 31.3, hole, 0, 0.9, steps, PALE);
      // The inner face of the same wall.
      const G = facade(F.P(0, 0, -0.9).filter((_, i) => i !== 1), F.along.map((v) => -v));
      arcade(out, 'trim', G, -1.85, 1.85, 26.05, 30.7, hole, 0, 0.01, steps, PALE);
      for (const s of [-1, 1]) rib(out, 'trim', F, s * 2.3 - 0.42, s * 2.3 + 0.42, 25.9, 30.9, 0, 0.32, PALE);
      balustrade(out, F, -1.2, 1.2, 26.05, 26.95, -0.3, detail > 2 ? 3 : 1, { pier: 3, thick: 0.25, step: 0.34 });
      if (detail > 2) { const p = arch({ half: 1.2, low: 28.9, spring: 29.1, round: true }, 7), q = arch({ half: 1.45, low: 28.9, spring: 29.1, round: true }, 7); band(out, 'trim', F, p, q, 0.12, CREAM); reveal(out, 'trim', F, q, q, 0, 0.12, CREAM); }
    }
    quad4(out, 'trim', [x - 2, 30.7, z - 2], [x + 2, 30.7, z - 2], [x + 2, 30.7, z + 2], [x - 2, 30.7, z + 2], PALE);
  }
  if (detail > 2) slab(3, 30.8, 31.25);
  if (detail > 1) slab(3.2, 31.2, 31.5);
  slab(3.45, detail > 1 ? 31.45 : 30.9, 31.95);
  for (let k = 0; k < 4 && detail > 1; k++) balustrade(out, sideOf(k, 2.75), -2.4, 2.4, 31.9, 32.75, 0, detail > 2 ? 3 : 1, { pier: 5, thick: 0.25, step: 0.42 });
  if (detail > 1) for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(out, 'trim', [x + a * 2.7, z + b * 2.7], detail > 2 ? [[31.9, 0.36, 0.36], [33, 0.36, 0.36], [33.1, 0.45, 0.45], [33.25, 0.2, 0.2], [33.5, 0.3, 0.3], [34.4, 0.03, 0.03]] : [[31.9, 0.36, 0.36], [33.1, 0.36, 0.36], [34.4, 0.03, 0.03]], detail > 2 ? 8 : 4, PALE);
  const n = [4, 6, 12, 20][detail];
  lathe(out, 'tile', [x, z], detail > 1 ? [[31.9, 1.6, 1.6], [33.1, 1.62, 1.62], [33.75, 1.6, 1.6], [34.35, 1.28, 1.28], [34.8, 0.8, 0.8], [35.05, 0.2, 0.2]] : [[31.9, 1.8, 1.8], [33.8, 1.6, 1.6], [35, 0.3, 0.3]], n, WINE);
  if (detail < 2) return;
  lathe(out, 'tile', [x, z], [[34.95, 0.16, 0.16], [35.3, 0.1, 0.1], [37.1, 0.03, 0.03]], 6, GILT);
  for (const s of [1, -1]) { const p = [[x, 35.7, z], [x + 0.75, 36.15, z], [x, 36.7, z]]; tri(out, 'tile', ...(s > 0 ? p : p.reverse()), GILT); }
}

/** A house of two floors against the ring, over the porches: its corners, wall top, and the walls that carry windows. */
function annexe(out, x0, z0, x1, z1, detail, below) {
  extrude(out, 'wall', outwardRing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]), FOOT, 11.1 - (detail ? CAP : 0), YELLOW, { top: !detail, topColor: ROOF });
  if (!detail) return;
  quad4(out, 'trim', [x0, 10.6, z1], [x1, 10.6, z1], [x1, 10.6, z0], [x0, 10.6, z0], ROOF);
  const c = (z0 + z1) / 2,
    w = (z1 - z0) / 2,
    m = (x0 + x1) / 2,
    v = (x1 - x0) / 2;
  for (const [F, L, cols, gables] of [[facade([x1, c], [0, -1]), w, [-w * 0.6, 0, w * 0.6], [[0, 2.4, 1]]], [below ? facade([m, z0], [-1, 0]) : facade([m, z1], [1, 0]), v, [below ? -v * 0.5 : v * 0.5], []]]) {
    quad4(out, 'wall', F.P(L, 10.6, -0.4), F.P(-L, 10.6, -0.4), F.P(-L, 11.1, -0.4), F.P(L, 11.1, -0.4), YELLOW);
    crest(out, F, L, 11.1, gables, detail);
    flat(out, 'trim', F, -L, L, 7.05, 7.5, 0.12, PALE);
    for (const u of cols) {
      sash(out, F, u, 5.3, 6.7, 0.75, detail, { bars: [2, 1] });
      sash(out, F, u, 8, 9.8, 0.75, detail, { bars: [2, 1] });
      if (below) round(out, F, u, 0.7, 3.1, 0.78, detail);
    }
  }
}

/** A porch round the south and south-east of the ring: floor, columns, rail and flat white roof. */
const OUTER = [[-15.4, 45], [-15.4, 52.3], [-2, 52.4], [11, 52.4], [18, 51.4], [25, 49.4], [31, 46.2], [37, 42], [42.5, 37], [47, 32.6], [53.5, 31.5], [53.6, 24.4], [59.3, 19.2], [56.6, 14.6], [47, 14.6]];
const INNER = [[40, 14.6], [40, 24], [30, 30], [22, 36], [13, 41.5], [0, 43], [-13, 43]];
function porch(out, detail) {
  if (!detail) {
    const far = (d) => outwardRing([[-15.4, 45], [-15.4, 52], [13, 52.4 - d], [34, 44 - d], [47, 32.6 - d], [53.5, 31.5 - d], [59 - d, 19.2], [47, 14.6], [40, 14.6], [22, 36]]);
    extrude(out, 'wall', far(1), FOOT, 3.9, BUFF, { top: false });
    return extrude(out, 'trim', far(0), 3.9, 4.55, PALE, { topColor: ROOF });
  }
  const grow = (d) => OUTER.map(([x, z], i) => (i === 0 || i === OUTER.length - 1 ? [x, z] : [x + (d * x) / Math.hypot(x, z), z + (d * z) / Math.hypot(x, z)]));
  const plan = (d) => outwardRing([...grow(d), ...INNER]);
  extrude(out, 'wall', plan(-0.5), FOOT, -0.05, BUFF, { topSlot: 'trim', topColor: FLOOR });
  extrude(out, 'trim', plan(0), 3.95, 4.55, PALE, { bottom: true, topColor: ROOF });
  if (detail > 1) extrude(out, 'trim', plan(-0.4), 3.55, 4, PALE, { bottom: true, top: false });
  const e = grow(-0.85);
  for (let i = 1; i + 2 < e.length; i++) {
    const [a, b] = [e[i], e[i + 1]],
      F = wallFace(a, b),
      steps = i === 10 || i === 11, // the corner the great stair climbs to
      door = i === 2;
    const n = Math.max(1, Math.round(F.length / [9, 7, 3.6, 3.6][detail]));
    for (let k = 0; k < n; k++) {
      const [x, , z] = F.P((F.length * k) / n, 0, 0);
      if (!k && (i === 10 || i === 13)) abox(out, 'wall', [x - 0.6, -0.1, z - 0.6], [x + 0.6, 3.6, z + 0.6], YELLOW, { bottom: false });
      else lathe(out, 'trim', [x, z], detail > 2 ? [[-0.05, 0.4, 0.4], [0.1, 0.4, 0.4], [0.15, 0.3, 0.3], [3.2, 0.25, 0.25], [3.3, 0.36, 0.36], [3.6, 0.4, 0.4]] : [[-0.05, 0.3, 0.3], [detail > 1 ? 3.6 : 4, 0.3, 0.3]], [4, 4, 6, 14][detail], PALE, { capTop: false });
      if (detail < 2 || steps || (door && k === 0)) continue;
      const u0 = (F.length * k) / n + 0.35,
        u1 = (F.length * (k + 1)) / n - 0.35;
      balustrade(out, F, u0, u1, 0, 0.95, 0.05, detail > 2 ? 3 : 1, { pier: 9, thick: 0.16, step: 0.55 });
    }
  }
  if (!detail) return;
  // The broad stair to the south-east and the few steps before the south door.
  const S = facade([53.4, 24.2], [0.72, -0.69]);
  const n = [0, 4, 8, 20][detail];
  flight(out, 'trim', S, -3.4, 3.4, -3.6, -0.05, -0.5, 9.5, n, FLOOR, FOOT);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) fbox(out, 'wall', S, s > 0 ? 3.35 : -4.05, s > 0 ? 4.05 : -3.35, FOOT, 0.4 - k * 0.95, -0.5 + k * 2.6, 2.1 + k * 2.6, YELLOW);
  flight(out, 'trim', facade([0.2, 51.9], [1, 0]), -2, 2, -1.6, -0.05, -0.2, 2.6, detail > 2 ? 7 : 3, FLOOR, FOOT);
}

/** The half-round terrace on the east side, on an arcade, and the lower deck round it. */
const EAST = [[44, -13], [52.6, -12.6], [56.4, -9.4], [58.6, -4.8], [59.4, 1], [58.7, 6.6], [56.6, 11.2], [53, 14.4], [44, 14.6]];
function terrace(out, detail) {
  extrude(out, 'wall', outwardRing(EAST), FOOT, 7.5, YELLOW, { topSlot: 'trim', topColor: ROOF });
  for (let i = 1; i + 2 < EAST.length; i++) {
    // The outline runs from north to south, so each wall is read from its southern end.
    const F = wallFace(EAST[i + 1], EAST[i]),
      L = F.length;
    if (!detail) { flat(out, 'trim', F, 0, L, 6, 7.5, 0.1, PALE); continue; }
    const m = Math.max(1, Math.round(L / 3));
    for (let k = 0; k < m; k++) {
      const u = (L * (k + 0.5)) / m;
      pane(out, 'glass', F, arch({ u, half: 1, low: 0, spring: 3.2, round: true }, [1, 2, 4, 7][detail]), 0.06, DARK);
      if (detail > 1) { const p = arch({ u, half: 1, low: 0, spring: 3.2, round: true }, detail > 2 ? 7 : 4), q = arch({ u, half: 1.25, low: 0, spring: 3.2, round: true }, detail > 2 ? 7 : 4); band(out, 'trim', F, p, q, 0.16, PALE); if (detail > 2) { reveal(out, 'trim', F, q, q, 0, 0.16, PALE); reveal(out, 'trim', F, p, p, 0.16, 0.06, PALE); } }
    }
    if (detail > 1) cornice(out, F, 0, L, 5.9, 7.1, 0.6, detail, { blocks: 0.8, ends: 0.3 });
    else flat(out, 'trim', F, 0, L, 6, 7.5, 0.12, PALE);
    if (detail > 1) balustrade(out, F, 0, L, 7.4, 8.4, 0.1, detail, { pier: 3.2, thick: 0.3, step: 0.5 });
  }
  const n = [4, 7, 12, 20][detail],
    ring = Array.from({ length: n + 1 }, (_, i) => { const a = (-72 + (128 * i) / n) * (PI / 180); return [47 + 19 * Math.cos(a), -0.5 + 19 * Math.sin(a)]; });
  extrude(out, 'wall', outwardRing([[46, ring[0][1]], ...ring, [46, ring[n][1]]]), FOOT, -0.05, BUFF, { topSlot: 'trim', topColor: FLOOR });
  if (detail > 1) for (let i = 0; i < n; i++) { const F = wallFace(ring[i + 1], ring[i]); balustrade(out, F, 0, F.length, -0.1, 0.9, 0, detail > 2 ? 3 : 1, { pier: 4, thick: 0.28, step: 0.55 }); }
}

/** The covered drive on the west side: a flat white roof on columns, open to the road that runs through it. */
function drive(out, detail) {
  abox(out, 'trim', [-65.6, 5.7, -8.6], [-49.6, 6.7, 8.6], PALE);
  abox(out, 'trim', [-49.7, 4.2, -8.4], [-45, 4.8, 8.4], PALE);
  if (detail > 1) abox(out, 'trim', [-65.2, 5.35, -8.2], [-50, 5.75, 8.2], PALE);
  for (const x of [-64.6, -50.4]) for (const z of detail ? [-7.7, -2.6, 2.6, 7.7] : [-7.4, 7.4]) {
    if (detail < 3) lathe(out, 'trim', [x, z], [[FOOT + 3, 0.6, 0.6], [1.6, 0.6, 0.6], [1.7, 0.36, 0.36], [5.75, 0.36, 0.36]].filter((_, i) => detail > 1 || i % 3 === 0), detail > 1 ? 6 : 4, PALE, { capTop: false });
    else {
      abox(out, 'wall', [x - 0.55, FOOT + 3, z - 0.55], [x + 0.55, 1.6, z + 0.55], YELLOW, { bottom: false });
      column(out, [x, z], 0.36, 1.6, 5.4, detail, { order: 'doric' });
    }
  }
  if (!detail) return;
  const F = facade([-AP, 0], [0, 1]);
  for (const u of [-5.2, -1.75, 1.75, 5.2]) { flat(out, 'glass', F, u - 1.05, u + 1.05, 0.4, 3.4, 0.2, GLASS); if (detail > 1) { rib(out, 'trim', F, u - 0.06, u + 0.06, 0.4, 3.4, 0.1, 0.28, SASH); fbox(out, 'trim', F, u - 1.2, u + 1.2, 3.4, 3.7, 0, 0.35, PALE, { bottom: true }); } }
}

/** A block turned with a wing: u0…u1 along the frame F, v0…v1 back from it. */
const plot = (F, u0, u1, v0, v1) => outwardRing([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => F.P(u, 0, -v).filter((_, i) => i !== 1)));
/** A hipped roof over such a block, from y at its edge to Y over the smaller block [a0, a1, b0, b1]. */
function hipped(out, slot, F, [u0, u1, v0, v1], y, [a0, a1, b0, b1], Y, color, under) {
  const lo = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => F.P(u, y, -v)),
    hi = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([u, v]) => F.P(u, Y, -v));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      p = [lo[i], lo[j], hi[j]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[i]);
    fan(out, slot, p, color);
  }
  if (a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, ...hi, color);
  if (under) quad4(out, 'trim', lo[3], lo[2], lo[1], lo[0], PALE);
}
/** Windows along every wall of a plot that is at least 6 m long; `rows` are [low, top, round]. */
function pierce(out, ring, rows, step, detail, skip = () => false) {
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]),
      n = Math.max(1, Math.round((F.length - 1) / (detail > 1 ? step : step * 1.35)));
    for (let k = 0; k < n; k++)
      for (const [low, y, arched, half = 0.64] of rows) {
        if (detail < 2 && low < 0) continue;
        const u = 0.5 + ((F.length - 1) * (k + 0.5)) / n,
          [x, , z] = F.P(u, 0, 0.5);
        if (skip(x, z, low)) continue;
        if (arched && detail > 1) round(out, F, u, low, y, half, detail);
        else sash(out, F, u, low, y, half, detail, { sill: false });
      }
  }
}

function wings(out, detail) {
  // The north wing: a block of guest rooms, then the lower red-roofed house behind it.
  const W = facade([-22.5, -47], [0.9436, -0.3313]);
  const local = (x, z) => { const [a, b] = [x + 22.5, z + 47]; return [a * 0.9436 - b * 0.3313, -(a * 0.3313 + b * 0.9436)]; };
  const block = plot(W, -2.4, 27.9, -4.5, 21.3);
  if (!detail) {
    extrude(out, 'wall', block, FOOT, 14.9, YELLOW, { topSlot: 'trim', topColor: ROOF });
    const B = facade([19.3, -45.4], [0.471, -0.882]);
    for (const [F, c, y, h, Y] of [
      [W, [-3, 30.2, 21.2, 47], 4.6, [6, 19, 36, 36], 11],
      [B, [16.2, 75.8, -11.3, 11.3], 4.9, [27, 65, 0, 0], 9.9],
      [B, [33, 59.5, -5.3, 5.3], 10.3, [38, 54.5, 0, 0], 12.8],
      [B, [-4, 16.2, -1.2, 4.5], 4.4, [-4, 16.2, 1.6, 1.6], 5.5],
    ]) {
      extrude(out, 'wall', plot(F, ...c), FOOT, y, YELLOW, { top: false });
      hipped(out, 'tile', F, c, y, h, Y, ROSE);
    }
    return;
  }
  extrude(out, 'wall', block, FOOT, 14.5 - CAP, YELLOW, { top: false });
  hipped(out, 'trim', W, [-2, 27.5, -4.1, 20.9], 13.4, [5, 20, 7, 11], 15.5, ROOF);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [block[i], block[(i + 1) % 4]],
      w = wallFace(a, b),
      L = w.length / 2,
      F = facade(w.P(L, 0, 0).filter((_, k) => k !== 1), w.along);
    const [, v] = local(...F.P(0, 0, 1).filter((_, k) => k !== 1));
    if (v < -4.6) continue; // the side against the hotel
    quad4(out, 'wall', F.P(L, 13.4, -0.4), F.P(-L, 13.4, -0.4), F.P(-L, 14.5, -0.4), F.P(L, 14.5, -0.4), YELLOW);
    crest(out, F, L, 14.5, [[-L * 0.66, 2.4, 1], [0, 2.4, 1], [L * 0.66, 2.4, 1]], detail);
    for (const y of [1.6, 9.3]) flat(out, 'trim', F, -L, L, y, y + 0.4, 0.12, PALE);
  }
  const behind = (x, z, low) => { const [u, v] = local(x, z); return v < 0.5 || (v > 21 && (low < 4.5 || (u > 4.5 && u < 13.5 && low < 11))); };
  pierce(out, block, [[-1.4, 0.9, true, 0.75], [2.7, 4.5], [6.2, 8], [10.3, 12.1]], 3.7, detail, behind);
  const low = plot(W, -2.9, 28.6, 21.2, 46.8);
  extrude(out, 'wall', low, FOOT, 4.3, YELLOW, { topSlot: 'trim', topColor: ROOF });
  hipped(out, 'tile', W, [-3.5, 22.5, 26, 47.4], 4.2, [2.8, 21.6, 31, 41], 6.7, ROSE, true);
  extrude(out, 'wall', plot(W, 3, 21.5, 31.2, 40.8), 6.3, 9.2, YELLOW, { top: false });
  hipped(out, 'tile', W, [2.4, 22.1, 30.6, 41.4], 9.1, [8, 16.5, 36, 36], 11.5, ROSE, true);
  extrude(out, 'wall', plot(W, 21, 30.2, 27.4, 46.6), FOOT, 6, YELLOW, { top: false });
  hipped(out, 'tile', W, [20.6, 30.7, 26.9, 47.2], 5.9, [25.7, 25.7, 32, 42], 8.2, ROSE, true);
  extrude(out, 'wall', plot(W, 5.6, 12.6, 21, 25), 4.2, 10.7, YELLOW, { topSlot: 'trim', topColor: ROOF });
  const hid = (x, z) => { const [u, v] = local(x, z); return v < 21.4 || (u > 20 && u < 30); };
    pierce(out, low, [[1.2, 3.2, false, 0.8]], 3.8, detail, hid);
    pierce(out, plot(W, 21, 30.2, 27.4, 46.6), [[-1.6, 0.6, false, 0.8], [2.6, 4.6, false, 0.8]], 3.8, detail, (x, z) => local(x, z)[0] < 22);
    pierce(out, plot(W, 3, 21.5, 31.2, 40.8), [[7.3, 8.6, false, 0.9]], 2.8, detail);

  // The bath house to the north-east under its long hipped roof with a raised lantern, and the passage to it.
  const B = facade([19.3, -45.4], [0.471, -0.882]);
  const hall = plot(B, 16.4, 75.6, -11, 11);
  extrude(out, 'wall', hall, FOOT - 0.6, 4.9, YELLOW, { top: false });
  hipped(out, 'tile', B, [15.8, 76.2, -11.7, 11.7], 4.8, [27, 65, 0, 0], 9.9, ROSE, true);
  const lantern = plot(B, 33.5, 59, -5, 5);
  extrude(out, 'wall', lantern, 6.8, 10.6, YELLOW, { top: false });
  hipped(out, 'tile', B, [32.8, 59.7, -5.7, 5.7], 10.5, [38, 54.5, 0, 0], 12.8, ROSE, true);
  for (const u of [36.8, 57]) {
    extrude(out, 'wall', plot(B, u - 2.7, u + 2.7, -12.4, -4), FOOT - 0.6, 8.4, YELLOW, { top: false });
    hipped(out, 'tile', B, [u - 3.2, u + 3.2, -12.9, -4.8], 8.3, [u, u, -9.8, -4.9], 10.5, ROSE, true);
  }
  extrude(out, 'wall', plot(B, -4.5, 16.8, -1.2, 4.5), FOOT, 4.4, YELLOW, { top: false });
  hipped(out, 'tile', B, [-5, 17.4, -1.6, 4.9], 4.3, [-5, 17.4, 1.65, 1.65], 5.5, ROSE, true);
  const at = (x, z) => { const [a, b] = [x - 19.3, z + 45.4]; return [a * 0.471 - b * 0.882, -(a * 0.882 + b * 0.471)]; };
  pierce(out, hall, [[-2.6, 0.2, false, 0.85], [1.6, 3.6, false, 0.85]], 4, detail, (x, z, low) => { const [u, v] = at(x, z); return (v < -11 && ((u > 33.4 && u < 40.2) || (u > 53.6 && u < 60.4))) || (u < 16.4 && v > -2.6 && v < 5.8); });
  pierce(out, lantern, [[8.9, 10.1, false, 0.9]], 2.6, detail, (x, z) => { const [u, v] = at(x, z); return v < 0 && (Math.abs(u - 36.8) < 4 || Math.abs(u - 57) < 4); });
  for (const u of [36.8, 57]) { const F = facade(B.P(u, 0, 12.4).filter((_, i) => i !== 1), B.along); if (detail > 1) round(out, F, 0, 1.2, 6.4, 1.5, detail); else flat(out, 'glass', F, -1.4, 1.4, 1.2, 6, 0.12, GLASS); }
}

function build(out, detail) {
  hotel(out, detail);
  dome(out, detail);
  // Each tower's faces to the south, east, north and west: the height from which it stands free.
  tower(out, -11.9, 45.2, [4.6, 4.6, 19.6, 4.6], detail);
  tower(out, 10.8, 45.2, [4.6, 4.6, 19.6, 4.6], detail);
  tower(out, 44.7, -10.2, [7.6, 7.6, 11.5, 19.6], detail);
  tower(out, 44.4, 12.3, [11.5, 7.6, 7.6, 19.6], detail);
  annexe(out, 37.5, 15.8, 48.4, 27.4, detail, false);
  annexe(out, 37.5, -24.4, 48.4, -13.8, detail, true);
  porch(out, detail);
  terrace(out, detail);
  drive(out, detail);
  wings(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['wall', 'trim', 'tile', 'glass'];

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

