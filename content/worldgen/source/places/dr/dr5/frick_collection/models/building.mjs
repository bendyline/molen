/**
 * The Frick Collection, New York: Henry Clay Frick's limestone mansion on Fifth Avenue (Carrère & Hastings, 1914)
 * behind its raised garden, with the picture gallery and loggia reaching out to the avenue on the north, the south
 * wing and the arched public entrance on 70th Street, the reception hall of 1977 beside Russell Page's garden, the
 * art reference library of 1935 on 71st Street and the plain limestone storeys added by Annabelle Selldorf in 2025.
 *
 * Frame (footprint.json): +X points down 70th Street away from Fifth Avenue, -X to the avenue and Central Park, +Z
 * to 70th Street; y = 0 lies 24.9 m above the sea. The rooms and the garden terrace lie at y = FLOOR. Plan from the
 * city's map and state orthophotos, heights from photographs scaled by the bays of the garden front.
 * Levels of detail: 0 skyline, 1 district, 2 street, 3 closeup.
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
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.65, metallic: 0.05 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  turf: { slot: 'foundation', graph: 'stucco', roughness: 1 },
};

const STONE = rgb('ddd3c1'),
  PALE = rgb('e6decf'),
  SHADE = rgb('b9ad9a'),
  NEW = rgb('dcd2bf');
const COPPER = rgb('8fb3a0'),
  SLATE = rgb('5d646a'),
  FLAT = rgb('c4bcae'),
  SKY = rgb('8f9a9c');
const LAWN = rgb('64825f'),
  HEDGE = rgb('4c6748'),
  PAVE = rgb('cbc3b4'),
  POOL = rgb('4d6b66');
const GLASS = rgb('3e4a50'),
  CLEAR = rgb('71858c'),
  SASH = rgb('dcd6ca'),
  DARK = rgb('2b2a28'),
  IRON = rgb('34383a'),
  WOOD = rgb('7d5234');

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

/** A crocket or a finial's bud: a little octahedron. */
function knob(out, [x, y, z], r, color = PALE, slot = 'trim') {
  lathe(out, slot, [x, z], [[y - r, 0, 0], [y, r, r], [y + r * 1.2, 0, 0]], 4, color);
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

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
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

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

/** A turned vase h high, r at its widest. */
function vase(out, slot, at, y, h, r, color, detail) {
  const n = [5, 6, 10, 16][detail];
  lathe(out, slot, at, [[y, r * 0.55, r * 0.55], [y + h * 0.08, r * 0.55, r * 0.55], [y + h * 0.16, r * 0.24, r * 0.24], [y + h * 0.3, r * 0.5, r * 0.5], [y + h * 0.5, r * 0.8, r * 0.8], [y + h * 0.88, r * 0.78, r * 0.78], [y + h, r, r]], n, color);
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

const FOOT = -2.4,
  FLOOR = 1.95;
/** A block of masonry, x0..x1 by z0..z1, with a roof of its own colour. */
const block = (out, x0, z0, x1, z1, y, Y, color = STONE, slot = 'stone', top = FLAT) => {
  abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: y > FOOT });
  if (top) quad4(out, 'roof', [x0, Y + 0.03, z1], [x1, Y + 0.03, z1], [x1, Y + 0.03, z0], [x0, Y + 0.03, z0], top);
};
/** The same wall moved d outward. */
const shift = (F, d) => facade(F.P(0, 0, d).filter((_, i) => i !== 1), F.along);
const S = (x, z) => facade([x, z], [1, 0]),
  N = (x, z) => facade([x, z], [-1, 0]),
  W = (x, z) => facade([x, z], [0, 1]),
  E = (x, z) => facade([x, z], [0, -1]);

/** A flat Ionic pilaster with base and volutes. */
function pilaster(out, F, u, w, y, Y, d, detail) {
  if (detail < 2) return fbox(out, 'trim', F, u - w, u + w, y, Y, 0, d, PALE);
  const c = w * 1.05;
  fbox(out, 'trim', F, u - w, u + w, y + 0.35, Y - c, 0, d, PALE);
  fbox(out, 'trim', F, u - w * 1.22, u + w * 1.22, y, y + 0.36, 0, d + w * 0.22, PALE);
  fbox(out, 'trim', F, u - w * 1.3, u + w * 1.3, Y - c * 0.35, Y, 0, d + w * 0.28, PALE, { bottom: true });
  for (const s of [-1, 1]) {
    const o = Array.from({ length: detail === 3 ? 10 : 6 }, (_, i, all) => {
      const a = (i / (detail === 3 ? 10 : 6)) * 2 * Math.PI;
      return F.P(u + s * w * 0.95 + c * 0.36 * Math.cos(a), Y - c * 0.62 + c * 0.36 * Math.sin(a), d + w * 0.24);
    });
    fan(out, 'trim', o, PALE);
    fbox(out, 'trim', F, u + s * w * 0.95 - c * 0.24, u + s * w * 0.95 + c * 0.24, Y - c * 0.86, Y - c * 0.38, 0, d + w * 0.23, SHADE, { bottom: true });
  }
}

/** A curved gable with a carved field, over an arch. */
function lunette(out, F, u, w, y, rise, d, detail) {
  const m = [2, 4, 8, 14][detail],
    p = (i, k = 0) => {
      const a = (i / m) * Math.PI;
      return [u - (w + k) * Math.cos(a), y + (rise + k) * Math.sin(a)];
    };
  for (let i = 0; i < m; i++) {
    const [a, b] = [p(i), p(i + 1)];
    tri(out, 'trim', F.P(u, y, d), F.P(...b, d), F.P(...a, d), SHADE);
    const [A, B] = [p(i, 0.35), p(i + 1, 0.35)];
    quad4(out, 'trim', F.P(...a, d + 0.3), F.P(...b, d + 0.3), F.P(...B, d + 0.3), F.P(...A, d + 0.3), PALE);
    quad4(out, 'trim', F.P(...A, d + 0.3), F.P(...B, d + 0.3), F.P(...B, -0.9), F.P(...A, -0.9), PALE);
    quad4(out, 'trim', F.P(...b, d + 0.3), F.P(...a, d + 0.3), F.P(...a, d), F.P(...b, d), PALE);
    if (i === 0) tri(out, 'trim', F.P(B[0], y, -0.9), F.P(...A, -0.9), F.P(...B, -0.9), PALE);
    else if (i === m - 1) tri(out, 'trim', F.P(...B, -0.9), F.P(A[0], y, -0.9), F.P(...A, -0.9), PALE);
    else quad4(out, 'trim', F.P(B[0], y, -0.9), F.P(A[0], y, -0.9), F.P(...A, -0.9), F.P(...B, -0.9), PALE);
  }
  if (detail < 2) return;
  // Reclining figures in relief.
  const n = detail === 3 ? 9 : 6,
    r = rise * 0.3;
  for (const [x, h, a, b] of [[-0.12, 0.26, 0.8, 0.8], [0.1, 0.56, 0.22, 0.75], [0.14, 0.86, 0.11, 0.36], [0.6, 0.34, 0.26, 0.75], [-0.62, 0.32, 0.24, 0.7]]) {
    const q = F.P(u + x * w, y + h * rise, d);
    ball(out, 'trim', q, [Math.abs(F.along[0]) > 0.5 ? a * w * 0.7 : 0.22, r * b, Math.abs(F.along[1]) > 0.5 ? a * w * 0.7 : 0.22], n, 5, PALE);
  }
}

/** Voussoirs round an arch: a raised band with a keystone. */
function archivolt(out, F, u, half, low, spring, d, detail, width = 0.34) {
  if (detail < 2) return;
  const s = detail === 3 ? 7 : 4,
    o = arch({ u, half, low, spring, round: true }, s),
    O = arch({ u, half: half + width, low, spring, round: true }, s);
  band(out, 'trim', F, o, O, d, PALE);
  reveal(out, 'trim', F, O, O, 0, d, PALE);
  fbox(out, 'trim', F, u - 0.17, u + 0.17, spring + half - 0.05, spring + half + 0.75, 0, d + 0.12, PALE, { bottom: true });
}

/** Joints of the rusticated ground storey, as dark lines. */
function joints(out, F, a, b, y, Y, step) {
  for (let h = y; h < Y; h += step) flat(out, 'stone', F, a, b, h - 0.035, h + 0.035, 0.05, SHADE);
}

const STORY = { string: 5.15 + FLOOR, sill: 6.05 + FLOOR, head: 7.9 + FLOOR, cap: 8.5 + FLOOR, cornice: 10 + FLOOR, rail: 10.9 + FLOOR, attic: 13.05 + FLOOR };
/** The two lower storeys of a range: French windows under reliefs, string course, upper windows, cornice, balustrade. */
function front(out, F, a, b, us, detail, { gables = [], ends = 0, rail = true, bare = [] } = {}) {
  const Y = STORY;
  cornice(out, F, a, b, Y.cornice - 0.95, Y.cornice, 1, detail, { blocks: 0.62, ends });
  if (detail === 1) fbox(out, 'trim', F, a, b, Y.cornice, Y.rail, -0.35, 0.1, PALE);
  else if (rail) balustrade(out, F, a, b, Y.cornice, Y.rail, 0.1, detail, { pier: 3.2, step: 0.36, thick: 0.35 });
  course(out, F, a - ends * 0.14, b + ends * 0.14, Y.string, Y.string + 0.3, 0.14);
  if (detail > 1) {
    course(out, F, a - ends * 0.1, b + ends * 0.1, Y.sill - 0.22, Y.sill, 0.1);
    course(out, F, a - ends * 0.1, b + ends * 0.1, Y.cap + 0.1, Y.cap + 0.3, 0.1);
    fbox(out, 'stone', F, a - ends * 0.15, b + ends * 0.15, FOOT, FLOOR, 0, 0.15, STONE);
  }
  if (detail === 3) joints(out, F, a, b, FLOOR + 0.55, Y.string, 0.55);
  for (const u of us) {
    light(out, F, { u, low: Y.sill, half: 0.5, top: Y.head, bars: [1, 2], frame: 0.2, sill: false }, detail);
    if (bare.includes(u)) continue;
    light(out, F, { u, low: FLOOR + 0.35, half: 0.58, top: FLOOR + 3.25, bars: [1, 3], frame: 0.22, d: 0.07, head: gables.includes(u) ? 'pediment' : undefined }, detail);
    if (detail > 1 && !gables.includes(u)) {
      flat(out, 'trim', F, u - 0.75, u + 0.75, FLOOR + 3.75, FLOOR + 4.7, 0.07, SHADE);
      if (detail === 3) {
        fbox(out, 'trim', F, u - 0.3, u + 0.3, FLOOR + 3.85, FLOOR + 4.6, 0, 0.16, PALE, { bottom: true });
        for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 0.5 - 0.13, u + s * 0.5 + 0.13, FLOOR + 3.95, FLOOR + 4.5, 0, 0.13, PALE, { bottom: true });
      }
    }
  }
}

/** The mansion: garden front with its Ionic centre, south wing, attic storey and copper roofs. */
function house(out, detail) {
  const Y = STORY,
    x = -22.4,
    mid = -12.6,
    B = 3.2;
  block(out, x, -30.7, -8, 5.4, FOOT, Y.cornice);
  block(out, -8.1, -3.4, 8.9, 6.1, FOOT, Y.cornice - 0.1);
  block(out, -25.2, 5.3, -0.9, 14.8, FOOT, Y.cornice, STONE, 'stone', null);
  block(out, -21, -30.6, -8.1, 6, Y.cornice - 0.1, Y.attic - 0.1);
  block(out, -8.2, -3.5, 8.9, 6, Y.cornice - 0.2, Y.attic - 0.1);
  hip(out, 'roof', [-21.7, -31.2, -7.7, 6.6], Y.attic, [-14.7, -24.2, -14.7, -0.4], Y.attic + 1.4, COPPER);
  hip(out, 'roof', [-14.7, -3.8, 9.3, 6.6], Y.attic - 0.02, [-14.7, 1.4, 4.1, 1.4], Y.attic + 1.05, COPPER, { sides: 'nes' });
  hip(out, 'roof', [-24.6, 6, -1.4, 14.2], Y.cornice + 0.1, [-20.6, 8.4, -5.4, 9.6], Y.cornice + 0.7, COPPER);
  const F = W(x, mid),
    P = shift(F, 0.4),
    G = S(-13.05, 14.8),
    H = W(-25.2, 10.05);
  // Attic storey, set back behind the balustrade.
  for (const [A, a, b, us] of [[W(-21, mid), -18, 18.6, Array.from({ length: 11 }, (_, i) => (i - 5) * B)], [S(-6, 6), -14.9, 14.9, [-12.6, -8.6, -4.6, -0.6, 3.4, 7.4, 11.4]], [E(8.9, 1.2), -4.8, 4.8, [-2, 2]], [N(-14.5, -30.6), -6.4, 6.4, [-3.4, 0, 3.4]]]) {
    course(out, A, a - 0.7, b + 0.7, Y.attic - 0.5, Y.attic + 0.02, 0.7);
    if (detail === 0) continue;
    if (detail > 1) course(out, A, a, b, Y.attic - 0.75, Y.attic - 0.48, 0.3);
    for (const u of us) light(out, A, { u, low: Y.rail - 0.1, half: 0.42, top: Y.rail + 1.15, bars: [1, 1], frame: 0.16, sill: false }, detail);
  }
  if (detail === 0) {
    for (const [A, a, b] of [[F, -18.1, 18], [G, -12.15, 12.15], [H, -4.75, 4.75]]) fbox(out, 'trim', A, a, b, Y.cornice - 0.6, Y.cornice + 0.7, -0.2, 0.7, PALE, { bottom: true });
    return;
  }
  // Garden front: four bays on each side of the centre.
  const side = [2, 3, 4, 5].map((i) => i * B);
  front(out, F, -18.1, -5.05, side.map((u) => -u), detail);
  front(out, F, 5.05, 18, side.slice(0, 4), detail);
  front(out, G, -12.15, 12.15, [-9.6, -5.7, -1.9, 1.9, 5.7, 9.6], detail, { gables: [-9.6, 9.6], ends: 1 });
  front(out, H, -4.75, 4.75, [-2.3, 2.3], detail, { gables: [-2.3], ends: 0 });
  // The centre: a shallow projection with three tall arches between giant pilasters.
  fbox(out, 'stone', F, -5.1, 5.1, FOOT, Y.cornice, -0.1, 0.4, STONE);
  for (let i = 0; i < 4; i++) pilaster(out, P, (i - 1.5) * B, 0.44, FLOOR, Y.cap, 0.28, detail);
  cornice(out, P, -5.1, 5.1, Y.cornice - 0.95, Y.cornice, 1, detail, { blocks: 0.62, ends: 1 });
  course(out, P, -5.2, 5.2, Y.cap, Y.cap + 0.5, 0.3);
  if (detail === 1) fbox(out, 'trim', P, -5.1, 5.1, Y.cornice, Y.rail, -0.35, 0.1, PALE);
  else balustrade(out, P, -5.1, 5.1, Y.cornice, Y.rail, 0.1, detail, { pier: 3.2, step: 0.36, thick: 0.35 });
  for (let i = -1; i <= 1; i++) {
    const u = i * B;
    light(out, P, { u, low: FLOOR, half: 0.95, top: FLOOR + 3.95, round: true, frame: 0.12, bars: [2, 4], sill: false }, detail);
    archivolt(out, P, u, 1.0, FLOOR, FLOOR + 2.95, 0.1, detail, 0.12);
    light(out, P, { u, low: Y.sill, half: 0.5, top: Y.head, bars: [1, 2], frame: 0.2, sill: false }, detail);
    if (detail > 1) {
      course(out, P, u - 1.16, u + 1.16, Y.string, Y.string + 0.2, 0.2);
      balustrade(out, P, u - 0.75, u + 0.75, Y.string + 0.2, Y.sill, 0.12, detail, { pier: 9, step: 0.27, thick: 0.12 });
      for (const s of [-1, 1]) fbox(out, 'trim', P, u + s * 0.95 - 0.2, u + s * 0.95 + 0.2, Y.string + 0.2, Y.sill, 0, 0.12, PALE);
    }
  }
  // Chimneys.
  for (const [a, b, w, d, h] of [[-13.2, -24.6, 0.55, 0.9, 1.9], [-16.2, -17.3, 0.7, 0.5, 1.9], [-13, -17.3, 0.9, 0.5, 1.9], [-18.2, -7.8, 0.8, 0.7, 2.2], [-13, -3.4, 0.55, 0.7, 2], [-8.1, 7.4, 0.85, 1.4, 1.2], [-12.8, 9, 0.6, 0.9, -1.2]]) {
    abox(out, 'stone', [a - w, Y.cornice, b - d], [a + w, Y.attic + h, b + d], STONE);
    if (detail > 1) abox(out, 'trim', [a - w - 0.12, Y.attic + h - 0.35, b - d - 0.12], [a + w + 0.12, Y.attic + h - 0.12, b + d + 0.12], PALE);
  }
}

const LOW = { cap: 6.7, cornice: 8.35, rail: 9.3 };
/** Cornice and pierced parapet of the one-storey wings. */
function crown(out, F, a, b, detail, { ends = 1, rail = true } = {}) {
  cornice(out, F, a, b, LOW.cap + 0.75, LOW.cornice, 0.75, detail, { blocks: 0, ends });
  if (detail > 1) course(out, F, a - 0.1, b + 0.1, LOW.cap, LOW.cap + 0.3, 0.14);
  if (!rail) return;
  fbox(out, 'trim', F, a, b, LOW.cornice, LOW.rail, -0.4, 0, PALE);
  if (detail > 1) course(out, F, a, b, LOW.rail - 0.22, LOW.rail, 0.12);
}

/** The gallery wing: end pavilion on the avenue, loggia over the garden, long blind front on 71st Street, skylight. */
function gallery(out, detail) {
  const [x0, x1, z0, z1] = [-44.2, 24.1, -42, -30.4],
    { cornice: C, rail: R, cap } = LOW;
  block(out, x0, z0, -38.7, -27.2, FOOT, C);
  block(out, -38.8, z0, 18, z1, FOOT, C);
  block(out, 17.9, z0 + 0.5, x1, z1, FOOT, C);
  block(out, -38.8, z1 - 0.1, -22.3, -27.3, cap - 0.1, C);
  block(out, -38.8, z1 - 0.1, -22.3, -27.1, FOOT, FLOOR, PALE, 'trim', PAVE);
  hip(out, 'roof', [-38.9, -41.4, 14.4, -30.9], C + 0.35, [-36.9, -39.6, 12.4, -32.7], C + 1.15, COPPER, { top: false });
  hip(out, 'roof', [-36.9, -39.6, 12.4, -32.7], C + 1.15, [-33.3, -36.2, 8.8, -36.1], C + 2.9, SKY);
  const fronts = [[W(x0, (z0 - 27.2) / 2), 7.4, 1], [N(-13.1, z0), 31.1, 1], [S(-41.45, -27.2), 2.75, 0], [S(-30.55, -27.3), 8.25, 0]];
  if (detail === 0) {
    for (const [F, w] of fronts) fbox(out, 'trim', F, -w, w, C - 0.6, R, -0.3, 0.5, PALE, { bottom: true });
    return;
  }
  for (const [F, w, e] of fronts) crown(out, F, -w, w, detail, { ends: e });
  crown(out, N(21, z0 + 0.5), -3, 3, detail, { ends: 0 });
  const portal = (F, u, d) => {
    // Arch between Ionic pilasters under a curved gable.
    light(out, F, { u, low: FLOOR, half: 1.02, top: cap - 0.35, round: true, frame: 0.14, bars: [2, 3], sill: false }, detail);
    archivolt(out, F, u, 1.1, FLOOR, cap - 1.4, 0.12, detail, 0.4);
    for (const s of [-1, 1]) pilaster(out, F, u + s * 2, 0.3, FLOOR, cap, d, detail);
    if (detail > 1) for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 2 - 0.45, u + s * 2 + 0.45, cap, C, 0, 0.6, PALE, { bottom: true });
    lunette(out, F, u, 2.05, C - 0.3, 1.5, 0.35, detail);
  };
  // End on Fifth Avenue: three blind windows and the open arch.
  const A = fronts[0][0];
  for (const u of [-5.2, -2.1, 1]) {
    light(out, A, { u, low: FLOOR + 0.6, half: 0.55, top: FLOOR + 3.4, frame: 0.2, bars: [1, 3] }, detail);
    if (detail > 1) flat(out, 'trim', A, u - 0.7, u + 0.7, FLOOR + 3.75, FLOOR + 4.5, 0.06, SHADE);
  }
  pane(out, 'glass', A, arch({ u: 5, half: 0.95, low: FLOOR + 0.9, spring: cap - 1.4, round: true }, detail + 1), 0.06, DARK);
  archivolt(out, A, 5, 0.95, FLOOR + 0.9, cap - 1.4, 0.12, detail, 0.3);
  if (detail > 1) {
    for (const s of [-1, 1]) pilaster(out, A, 5 + s * 1.75, 0.28, FLOOR, cap, 0.18, detail);
    balustrade(out, A, 4.05, 5.95, FLOOR, FLOOR + 0.9, 0.12, detail, { pier: 9, step: 0.3, thick: 0.16 });
    for (const u of [-5.2, -2.1, 1, 5]) flat(out, 'glass', A, u - 0.5, u + 0.5, 0.35, 1.05, 0.18, DARK);
    for (const [F, w] of fronts.slice(0, 2)) course(out, F, -w - 0.15, w + 0.15, FLOOR - 0.3, FLOOR, 0.18);
    if (detail === 3) joints(out, A, -7.4, 7.4, FLOOR + 0.55, cap - 0.4, 0.55);
  }
  portal(shift(fronts[2][0], 0.02), 0.15, 0.3);
  // Loggia: fluted Ionic columns, single by the pier and paired between the bays; glass behind.
  const L = fronts[3][0],
    glass = shift(L, -3.1);
  for (const [u, one] of [[-7.6, 1], [-3.7], [0.3], [4.3]]) {
    for (const s of one ? [0] : [-0.45, 0.45]) {
      const p = L.P(u + s, 0, -0.45);
      if (detail === 1 && s > 0) continue;
      column(out, [p[0], p[2]], 0.31, FLOOR, cap, detail, { color: PALE, along: [1, 0] });
    }
    const v = u + 1.95;
    light(out, glass, { u: v, low: FLOOR + 0.1, half: 0.95, top: cap - 0.7, frame: 0.18, bars: [1, 2], sill: false }, detail);
  }
  // 71st Street: Doric pilasters, plaques, an arched pavilion at each end.
  const Q = fronts[1][0];
  for (const u of [-28, 28]) portal(Q, u, 0.3);
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const u = -24.6 + (49.2 * i) / n;
    fbox(out, 'trim', Q, u - 0.42, u + 0.42, detail > 1 ? FLOOR : FOOT, cap, 0, 0.16, PALE);
    if (detail > 1) fbox(out, 'trim', Q, u - 0.52, u + 0.52, cap - 0.3, cap, 0, 0.26, PALE, { bottom: true });
    if (i < n && detail > 1) panel(out, Q, u + 49.2 / n / 2, 1.2, FLOOR + 3.3, FLOOR + 4.2, detail);
  }
}

/** A sunk or framed panel on a wall. */
function panel(out, F, u, w, y, Y, detail, field = SHADE) {
  const q = 0.12,
    o = [[u - w, y], [u - w, Y], [u + w, Y], [u + w, y], [u - w, y]],
    i = [[u - w + q, y + q], [u - w + q, Y - q], [u + w - q, Y - q], [u + w - q, y + q], [u - w + q, y + q]];
  band(out, 'trim', F, i, o, 0.1, PALE);
  if (field) flat(out, 'trim', F, u - w + q, u + w - q, y + q, Y - q, 0.05, field);
}

/** 70th Street: the arched public entrance and the reception hall with its new upper floor. */
function entrance(out, detail) {
  const { cornice: C, rail: R, cap } = LOW,
    r = [[8.4, 14.7], [10.2, 15.4], [16.6, 15.4], [18.9, 13.2]];
  block(out, -1, 5.8, 8.5, 13.6, FOOT, C);
  const plan = [[8.4, -8.8], ...r, [18.9, -8.8]];
  extrude(out, 'stone', plan, FOOT, R, STONE, { topColor: FLAT });
  // Upper floor: a dark glass band under a hipped slate roof.
  block(out, 9.8, -8.6, 17.5, 13.2, R - 0.1, 11, GLASS, 'glass', SLATE);
  abox(out, 'roof', [9.2, 10.85, -8.7], [18.1, 11.05, 13.8], SLATE);
  hip(out, 'roof', [9.2, -8.7, 18.1, 13.8], 11.04, [13.6, -8.6, 13.7, 9.3], 12.9, SLATE);
  const F = S(3.6, 13.6);
  if (detail === 0) {
    fbox(out, 'trim', F, -4.5, 4.8, C - 0.6, R, -0.4, 0.4, PALE, { bottom: true });
    return;
  }
  crown(out, F, -4.5, 4.8, detail, { ends: 0 });
  fbox(out, 'stone', F, -2.9, 2.9, FOOT, C, -0.1, 0.35, STONE);
  const P = shift(F, 0.35);
  pane(out, 'paint', P, arch({ u: 0, half: 1.05, low: 1, spring: 4.4, round: true }, detail + 1), 0.06, WOOD);
  archivolt(out, P, 0, 1.12, 1, 4.4, 0.16, detail, 0.42);
  lunette(out, P, 0, 2.4, C - 0.25, 1.6, 0.35, detail);
  for (const s of [-1, 1]) {
    const p = P.P(s * 2.2, 0, 0.35);
    column(out, [p[0], p[2]], 0.29, 1.4, cap, detail, { color: PALE, along: [1, 0] });
    if (detail > 1) {
      fbox(out, 'trim', P, s * 2.2 - 0.42, s * 2.2 + 0.42, cap, C, 0, 0.75, PALE, { bottom: true });
      fbox(out, 'trim', P, s * 2.2 - 0.42, s * 2.2 + 0.42, FOOT, 1.4, 0, 0.75, PALE);
      flat(out, 'glass', P, s * 0.46 - 0.38, s * 0.46 + 0.38, 1.5, 3.9, 0.1, GLASS);
      if (detail === 3) {
        for (const h of [2.3, 3.1]) flat(out, 'paint', P, s * 0.46 - 0.38, s * 0.46 + 0.38, h - 0.04, h + 0.04, 0.13, WOOD);
        flat(out, 'paint', P, s * 0.46 - 0.04, s * 0.46 + 0.04, 1.5, 3.9, 0.13, WOOD);
      }
    }
  }
  flight(out, 'trim', P, -1.9, 1.9, 0.1, 1, 0.1, 1.9, 4, PALE, FOOT);
  // Reception hall: blind rusticated front, three arched doors to the garden.
  const walls = plan.slice(0, -1).map((a, i) => wallFace(a, plan[i + 1]));
  walls.forEach((G, i) => {
    cornice(out, G, 0, G.length, cap + 0.75, C, 0.6, Math.min(detail, 2), { blocks: 0 });
    if (detail > 1) course(out, G, 0, G.length, R - 0.22, R + 0.02, 0.12);
    if (detail === 3 && i > 0 && i < 4) joints(out, G, 0, G.length, 0.7, cap, 0.6);
  });
  const G = E(18.9, 3.2);
  for (let i = -1; i <= 1; i++) {
    light(out, G, { u: i * 4.2, low: 0.9, half: 1.1, top: 6, round: true, frame: 0.14, bars: [2, 4], sill: false }, detail);
    archivolt(out, G, i * 4.2, 1.15, 0.9, 4.9, 0.12, detail, 0.3);
  }
  if (detail > 1) for (let i = 0; i < 4; i++) for (const s of [-0.38, 0.38]) pilaster(out, G, (i - 1.5) * 4.2 + s, 0.25, 0.9, cap, 0.18, 2);
}

/** Windows of the later storeys: plain bronze sashes in smooth stone. */
const holes = (out, F, us, ys, detail, [w, h] = [0.55, 1.95]) => {
  for (const y of ys) for (const u of us) {
    flat(out, 'glass', F, u - w, u + w, y, y + h, 0.06, CLEAR);
    if (detail === 3) {
      band(out, 'paint', F, [[u - w, y], [u - w, y + h], [u + w, y + h], [u + w, y], [u - w, y]], [[u - w - 0.1, y - 0.1], [u - w - 0.1, y + h + 0.1], [u + w + 0.1, y + h + 0.1], [u + w + 0.1, y - 0.1], [u - w - 0.1, y - 0.1]], 0.1, rgb('6a6054'));
      flat(out, 'paint', F, u - 0.04, u + 0.04, y, y + h, 0.1, rgb('6a6054'));
    }
  }
};

/** The library on 71st Street with its stepped tower, and the storeys of 2025 above the garden. */
function library(out, detail) {
  const [x0, x1, z0] = [24.1, 38.9, -42],
    [A, B, T] = [26, 29.6, 39.6];
  block(out, x0, z0, x1, -12.6, FOOT, A, NEW);
  block(out, x0 + 1, z0 + 1.6, x1 - 0.1, -12.7, A - 0.1, B, NEW);
  block(out, 30.6, -36, x1 - 0.2, -12.8, B - 0.1, T, NEW);
  block(out, 23.3, -12.7, x1, -8.7, FOOT, 23.8, NEW);
  block(out, 5.4, -28.1, 18.7, -8.7, FOOT, 24, NEW);
  block(out, 5.5, -31.8, 18.5, -28, FOOT, 18.5, NEW);
  block(out, -6.6, -31.8, -0.2, -27.7, FOOT, 14.4, NEW);
  // Glass link and the low roofs behind.
  block(out, 18.6, -15.6, 23.4, -9.5, FOOT, 22.6, CLEAR, 'glass', FLAT);
  block(out, 18, -30.5, 24.2, -15.5, FOOT, 8.6, NEW);
  block(out, -8.1, -30.5, 5.5, -3.3, FOOT, 8.6);
  hip(out, 'roof', [-5.5, -27.4, 5.3, -7.1], 8.65, [-0.2, -22, 0, -12.5], 11.3, SKY);
  const F = S(31.1, -8.7),
    G = S(12.05, -8.7);
  if (detail === 0) return;
  const five = [-5.4, -2.7, 0, 2.7, 5.4];
  holes(out, F, five, [11.2, 15.6, 20.1], detail);
  holes(out, S(31.5, -12.6), five, [25.4], detail);
  holes(out, S(34.7, -12.8), [-1.3, 1.3], [31, 35], detail);
  holes(out, G, [-4.6, -1.6, 1.6, 4.6], [13.4, 19.6], detail);
  holes(out, W(5.4, -18.4), [-7, -3.5, 0, 3.5, 7], [16, 20], detail);
  holes(out, E(18.7, -21.5), [-4, 0, 4], [12, 16, 20], detail);
  holes(out, W(x0, -28), [-10, -6, 6, 10], [20.5], detail, [0.7, 2.6]);
  holes(out, W(30.6, -24), [-7, -3.5, 0, 3.5, 7], [32, 35.5], detail);
  holes(out, N(34.7, -36), [-2, 2], [32, 35.5], detail);
  for (const [H, a, b, y] of [[F, -7.8, 7.8, 23.8], [G, -6.65, 6.65, 24], [W(x0, -27.3), -14.7, 14.6, A], [W(30.6, -24.4), -11.6, 11.6, T], [S(34.7, -12.8), -4, 4, T], [W(5.4, -18.4), -9.7, 9.7, 24]]) course(out, H, a, b, y - 0.5, y + 0.05, 0.14);
  // Ground storey towards the garden.
  course(out, F, -7.9, 7.9, 8.4, 8.8, 0.3);
  holes(out, F, five, [1], detail, [0.55, 3]);
  if (detail > 1) {
    const L = S(21, -9.5);
    for (const u of [-1.5, 0, 1.5]) rib(out, 'paint', L, u - 0.05, u + 0.05, 8.8, 22.6, 0, 0.16, rgb('6a6054'));
    for (const y of [11, 13.2, 15.4, 17.6, 19.8, 22.3]) fbox(out, 'paint', L, -2.3, 2.3, y - 0.14, y + 0.14, 0, 0.12, rgb('8d8478'), { bottom: true });
    for (const [a, b, c, d, h] of [[7.6, -25.4, 13, -23.4, 1.6], [14.4, -26, 17.2, -18.4, 2], [9.2, -14.3, 13.4, -11, 1.8], [13.6, -17.4, 16, -13.4, 2.4]]) abox(out, 'paint', [a, 24, b], [c, 24 + h, d], rgb('b9bcbb'));
    for (const [a, b, c, d, h] of [[33, -31, 37, -26, 1.6], [32.4, -23, 37.6, -16, 1.8]]) abox(out, 'paint', [a, T, b], [c, T + h, d], rgb('a7aaa9'));
  }
  // The front on 71st Street: rusticated base, tall arch, dentilled cornice.
  const Q = N(31.5, z0);
  cornice(out, Q, -7.4, 7.4, A - 1, A, 0.8, Math.min(detail, 2), { ends: 0 });
  course(out, Q, -7.4, 7.4, LOW.cornice - 0.4, LOW.cornice, 0.5);
  light(out, Q, { u: 0, low: -0.6, half: 1.5, top: 6.6, round: true, frame: 0.3, bars: [2, 4], sill: false, glass: DARK }, detail);
  archivolt(out, Q, 0, 1.75, -0.6, 5.1, 0.2, detail, 0.45);
  for (const s of [-1, 1]) {
    pane(out, 'stone', Q, arch({ u: s * 3.9, half: 0.7, low: 0.9, spring: 4, round: true }, detail + 1), 0.05, SHADE);
    for (const u of [2.7, 5.2, 6.8]) fbox(out, 'trim', Q, s * u - 0.32, s * u + 0.32, detail > 1 ? -0.6 : FOOT, LOW.cap + 0.4, 0, 0.2, PALE);
  }
  holes(out, Q, [-4.6, 0, 4.6], [11.4], detail, [1, 3.4]);
  holes(out, Q, [-4.6, 0, 4.6], [20.6], detail, [0.9, 2.8]);
  if (detail > 1) for (const u of [-4.6, 0, 4.6]) for (const y of [11.4]) course(out, Q, u - 1.4, u + 1.4, y + 3.55, y + 3.9, 0.35);
}

/** An iron railing: posts, two rails and bars, on a stone base. */
function railing(out, F, a, b, base, detail, { posts = 4.4, h = 2.35 } = {}) {
  fbox(out, 'stone', F, a, b, FOOT, base, -0.45, 0.05, STONE);
  const n = Math.max(1, Math.round((b - a) / posts)),
    d = -0.2;
  if (detail === 1) return;
  for (let i = 0; i <= n; i++) {
    const u = a + 0.2 + ((b - a - 0.4) * i) / n;
    fbox(out, 'paint', F, u - 0.16, u + 0.16, base, base + h + 0.1, d - 0.16, d + 0.16, IRON);
    if (detail === 3) knob(out, F.P(u, base + h + 0.25, d), 0.2, IRON, 'paint');
  }
  for (const y of [0.25, h - 0.35]) fbox(out, 'paint', F, a + 0.2, b - 0.2, base + y - 0.06, base + y + 0.06, d - 0.05, d + 0.05, IRON, { bottom: true });
  const step = detail === 3 ? 0.36 : 1.1,
    m = Math.round((b - a - 0.4) / step),
    w = detail === 3 ? 0.035 : 0.06;
  const R = facade(F.P(0, 0, d - w).filter((_, j) => j !== 1), F.along.map((v) => -v)),
    H = shift(F, d);
  for (let i = 1; i < m; i++) {
    const u = a + 0.2 + ((b - a - 0.4) * i) / m;
    flat(out, 'paint', H, u - w, u + w, base + 0.1, base + h, w, IRON);
    flat(out, 'paint', R, -u - w, -u + w, base + 0.1, base + h, 0, IRON);
  }
}

/** The raised garden towards the avenue, the garden on 70th Street, walls, urns, railings and gate. */
function garden(out, detail) {
  const deck = (x0, z0, x1, z1, y, color, slot = 'trim') => abox(out, slot, [x0, FOOT, z0], [x1, y, z1], color, { bottom: true });
  const lawn = 1.05;
  deck(-43.4, -27.2, -28.1, 2, lawn, LAWN, 'turf');
  deck(-28.2, -27.2, -22.4, -18, lawn, LAWN, 'turf');
  deck(-28.2, -7.2, -22.4, 5.4, lawn, LAWN, 'turf');
  deck(-26, -20, -22.3, -5.2, FLOOR - 0.02, PAVE);
  deck(-43.4, 1.9, -25.1, 17.6, FLOOR - 0.05, PAVE);
  deck(-25.2, 14.7, -0.9, 17.6, 0.5, PAVE);
  deck(-1, 13.5, 8.5, 17.6, 0.35, PAVE);
  deck(8.4, 13.1, 19, 17.3, 0.75, LAWN, 'turf');
  deck(18.8, -8.8, 38.7, 17.3, 0.8, LAWN, 'turf');
  deck(25.7, 17.2, 30.3, 17.7, 0.86, PAVE);
  if (detail === 0) return;
  const F = W(-26, -12.6);
  flight(out, 'trim', F, -5.3, 5.3, lawn, FLOOR - 0.02, 0, 2.2, 5, PALE, FOOT);
  if (detail > 1) {
    for (const s of [-1, 1]) {
      const p = F.P(s * 5.75, 0, 0.6);
      fbox(out, 'trim', F, s * 5.75 - 0.5, s * 5.75 + 0.5, FOOT, 2.05, 0.05, 1.15, PALE);
      vase(out, 'trim', [p[0], p[2]], 2.05, 1.75, 0.95, PALE, detail);
    }
    for (const [a, b, c, d] of [[-26.9, -26.6, -25.3, -20.4], [-26.9, -4.9, -25.3, 1.4], [-42.6, -26.6, -41.6, 1.2]]) abox(out, 'turf', [a, lawn, b], [c, lawn + 0.85, d], HEDGE);
  }
  // Garden on 70th Street: pool, blind arcade on the east wall.
  deck(20.4, -7.4, 21.4, 13, 0.86, PAVE);
  deck(36, -7.4, 37, 13, 0.86, PAVE);
  deck(23.4, 1.2, 32.6, 7.2, 1.02, PAVE);
  quad4(out, 'glass', [23.75, 1.06, 6.85], [32.25, 1.06, 6.85], [32.25, 1.06, 1.55], [23.75, 1.06, 1.55], POOL);
  abox(out, 'stone', [38, FOOT, -8.7], [38.8, LOW.cornice, 17.3], STONE);
  const G = W(38, 3.4);
  cornice(out, G, -12, 13.8, LOW.cap + 0.75, LOW.cornice, 0.5, Math.min(detail, 2), { ends: 0 });
  for (let i = -1; i <= 1; i++) {
    pane(out, 'stone', G, arch({ u: 0.9 + i * 7, half: 1.6, low: 0.9, spring: 4.6, round: true }, detail + 1), 0.06, SHADE);
    archivolt(out, G, 0.9 + i * 7, 1.6, 0.9, 4.6, 0.14, detail, 0.4);
    if (detail > 1) for (const s of [-1, 1]) pilaster(out, G, 0.9 + i * 7 + s * 2.6, 0.3, 0.9, LOW.cap, 0.2, 2);
  }
  // Fifth Avenue and 70th Street: railing, then the balustraded wall of the terrace.
  const A = W(-43.4, 0),
    B = S(0, 17.6);
  railing(out, A, -27.2, 1.9, 1.1, detail);
  for (const [H, a, b] of [[A, 1.9, 17.6], [B, -43.4, -26.8]]) {
    fbox(out, 'stone', H, a, b, FOOT, 2.05, -0.5, 0.12, STONE);
    course(out, H, a, b, 1.85, 2.1, 0.25);
    balustrade(out, H, a, b, 2.1, 3.1, 0.05, detail, { pier: 4, step: 0.36, thick: 0.45 });
    if (detail === 3) joints(out, shift(H, 0.12), a, b, 0.3, 1.8, 0.5);
  }
  const pier = (u) => {
    fbox(out, 'stone', B, u - 0.42, u + 0.42, FOOT, 3.1, -0.65, 0.15, STONE);
    fbox(out, 'trim', B, u - 0.52, u + 0.52, 3, 3.25, -0.75, 0.25, PALE, { bottom: true });
    if (detail > 1) ball(out, 'trim', B.P(u, 3.62, -0.25), [0.4, 0.4, 0.4], detail === 3 ? 12 : 8, detail === 3 ? 7 : 5, PALE);
  };
  for (const u of [-26.4, -23.2, -0.6, 7.9]) pier(u);
  railing(out, B, -22.8, -1, 0.55, detail);
  railing(out, B, 8.3, 25.9, 1.05, detail);
  railing(out, B, 30.1, 38.6, 1.05, detail);
  if (detail > 1) {
    // The great iron gate, and the flagpole on the terrace.
    for (const s of [-1, 1]) {
      fbox(out, 'paint', B, 28 + s * 1.75 - 0.22, 28 + s * 1.75 + 0.22, FOOT, 5, -0.42, 0.02, IRON);
      knob(out, B.P(28 + s * 1.75, 5.25, -0.2), 0.28, IRON, 'paint');
      for (let i = 0; i < (detail === 3 ? 5 : 2); i++) {
        const u = 28 + s * (0.12 + i * (detail === 3 ? 0.34 : 0.8));
        fbox(out, 'paint', B, u - 0.04, u + 0.04, 0.8, 4.2, -0.24, -0.16, IRON);
      }
    }
    for (const y of [1, 2.4, 4.2, 4.7]) fbox(out, 'paint', B, 26.3, 29.7, y - 0.07, y + 0.07, -0.27, -0.13, IRON, { bottom: true });
    lathe(out, 'paint', [28, 17.4], [[4.7, 0.3, 0.12], [5.1, 0.42, 0.16], [5.6, 0.2, 0.1], [6.2, 0.02, 0.02]], 8, IRON);
    lathe(out, 'paint', [-40.6, 6.2], [[FLOOR - 0.05, 0.13, 0.13], [11.6, 0.07, 0.07], [11.7, 0.16, 0.16], [11.95, 0.02, 0.02]], 8, rgb('c9ccca'));
  }
}

function build(out, detail) {
  house(out, detail);
  gallery(out, detail);
  entrance(out, detail);
  library(out, detail);
  garden(out, detail);
}

/** From kilometers away: the copper roofs, the pale walls and the stepped tower. */
function skyline(out) {
  build(out, 0);
}

const OVER = ['turf', 'stone', 'trim', 'roof', 'paint', 'glass'];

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

