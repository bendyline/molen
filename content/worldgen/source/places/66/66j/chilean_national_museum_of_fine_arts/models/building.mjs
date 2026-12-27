/**
 * The Palace of Fine Arts of Santiago de Chile (Émile Jéquier, 1910): the National Museum of Fine Arts under its long glass roof made in Belgium,
 * with an entrance block and its square dome, four chamfered corner pavilions with small domes; and joined to its back by a passage the
 * former School of Fine Arts, now the Museum of Contemporary Art, with a mansard roof round a covered court and a portico of its own.
 *
 * Frame (footprint.json, heading 74.7 degrees): +Z is the front to Jose Miguel de la Barra street (east-northeast), the origin is the middle
 * of the whole palace; Y = 0 is the pavement. Levels: 0 skyline … 3 closeup.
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

/** A crocket or a finial's bud: a little octahedron. */
function knob(out, [x, y, z], r, color = PALE, slot = 'trim') {
  lathe(out, slot, [x, z], [[y - r, 0, 0], [y, r, r], [y + r * 1.2, 0, 0]], 4, color);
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
  course(out, F, a - ends * d * 0.45, b + ends * d * 0.45, y, y + h * (detail > 2 ? 0.4 : 0.63), d * 0.45, color, slot);
  course(out, F, a - ends * d, b + ends * d, y + h * 0.62, Y, d, color, slot);
  if (detail > 2) course(out, F, a - ends * d * 0.3, b + ends * d * 0.3, y + h * 0.38, y + h * 0.64, d * 0.3, color, slot);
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
  if (sill) detail === 3 ? course(out, F, u - half - frame - 0.06, u + half + frame + 0.06, low - 0.24, low, d + 0.24, trim) : flat(out, 'trim', F, u - half - frame, u + half + frame, low - 0.24, low, d + 0.14, trim);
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
  const n = Math.max(1, Math.round((b - a) / (detail === 3 ? pier : pier * 1.7)));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 2.4));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.28);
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

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A wall under a skyline given as [u, y] points from left to right: front, back, top and both ends. */
function plate(out, slot, F, pts, y0, d0, d1, color, { back = true } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, y] = pts[i],
      [b, Y] = pts[i + 1];
    if (b - a < 1e-4) continue;
    quad4(out, slot, F.P(a, y0, d1), F.P(b, y0, d1), F.P(b, Y, d1), F.P(a, y, d1), color);
    if (back) quad4(out, slot, F.P(b, y0, d0), F.P(a, y0, d0), F.P(a, y, d0), F.P(b, Y, d0), color);
    quad4(out, slot, F.P(a, y, d1), F.P(b, Y, d1), F.P(b, Y, d0), F.P(a, y, d0), color);
  }
  const [a, y] = pts[0],
    [b, Y] = pts.at(-1);
  if (y > y0 + 1e-4) quad4(out, slot, F.P(a, y0, d0), F.P(a, y0, d1), F.P(a, y, d1), F.P(a, y, d0), color);
  if (Y > y0 + 1e-4) quad4(out, slot, F.P(b, y0, d1), F.P(b, y0, d0), F.P(b, Y, d0), F.P(b, Y, d1), color);
}

/** A moulding h high laid along such a skyline. */
function mould(out, slot, F, pts, h, d0, d1, color) {
  for (let i = 0; i + 1 < pts.length; i++) if (pts[i + 1][0] - pts[i][0] > 1e-4) rake(out, slot, F, pts[i], pts[i + 1], h, d0, d1, color);
}

/** The right half of a skyline mirrored to both sides of u. */
const mirror = (u, half) => [...half.slice().reverse().map(([a, y]) => [u - a, y]), ...half.filter(([a]) => a > 1e-6).map(([a, y]) => [u + a, y])];
/** Points of an elliptic arc from angle a to b (degrees, 0 = right, 90 = up). */
const arc = (cu, cy, ru, ry, a, b, n) => range(n + 1).map((i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [cu + ru * Math.cos(t), cy + ry * Math.sin(t)]; });

/** Block letters of plain strokes, set out along a wall between u0 and u1. */
const GLYPHS = {
  A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], B: [[0, 0, 0, 1, 0.7, 1, 0.85, 0.77, 0.7, 0.53, 0, 0.53], [0.7, 0.53, 0.95, 0.27, 0.7, 0, 0, 0]], C: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.15]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]], E: [[0.85, 1, 0, 1, 0, 0, 0.85, 0], [0, 0.52, 0.7, 0.52]], F: [[0.85, 1, 0, 1, 0, 0], [0, 0.52, 0.7, 0.52]], G: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.2, 1, 0.48, 0.6, 0.48]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.52, 1, 0.52]], I: [[0.5, 0, 0.5, 1]], L: [[0, 1, 0, 0, 0.8, 0]], M: [[0, 0, 0, 1, 0.5, 0.35, 1, 1, 1, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]], O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]],
  P: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48]], R: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]], S: [[0.95, 0.87, 0.7, 1, 0.3, 1, 0.03, 0.77, 0.25, 0.55, 0.75, 0.46, 0.97, 0.23, 0.7, 0, 0.3, 0, 0.03, 0.14]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.3, 1, 1]], V: [[0, 1, 0.5, 0, 1, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]], Y: [[0, 1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0]],
};
function letters(out, F, text, u0, u1, y, h, d, color, slot = 'glass', weight = 0.17) {
  const pitch = (u1 - u0) / text.length;
  [...text].forEach((c, i) => {
    for (const s of GLYPHS[c] ?? [])
      for (let k = 0; k + 3 < s.length; k += 2) strip(out, slot, F, [u0 + pitch * (i + 0.14 + 0.72 * s[k]), y + h * s[k + 1]], [u0 + pitch * (i + 0.14 + 0.72 * s[k + 2]), y + h * s[k + 3]], d, h * weight, color);
  });
}

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  plain: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STONE = rgb('c3baa4'),
  PALE = rgb('cdc5b1'),
  SHADE = rgb('a49b87'),
  CREAM = rgb('d2c4ae'),
  CREAMY = rgb('dccfba'),
  SLATE = rgb('6d6f76'),
  RIB = rgb('b5a578'),
  OCHRE = rgb('b39a5e'),
  GREEN = rgb('8ca878'),
  LEAD = rgb('8f9294'),
  BRONZE = rgb('55665c'),
  GLASS = rgb('3a4045'),
  HALL = rgb('5d676d'),
  IRON = rgb('3c4043'),
  SASH = rgb('4d4338'),
  GOLD = rgb('8f7a44'),
  DOOR = rgb('33291f');
const CORNICE = 15.2;

/** The museum, counterclockwise seen from above, from the front left corner. */
const RING = [[-27.9, 53.3], [27.9, 53.3], [33.4, 48.2], [33.4, 17.5], [27.7, 12.3], [-27.7, 12.3], [-33.4, 17.5], [-33.4, 48.2]];
const SCHOOL = [[-20.6, -7.6], [21.1, -7.6], [21.1, -53.3], [18.4, -56], [-17.9, -56], [-20.6, -53.3]];

/** Rustic base, pedestal, architrave, cornice and balustrade along a wall. */
function belt(out, F, a, b, detail, { d = 0, rail = true, ends = 0 } = {}) {
  const G = d ? { ...F, P: (u, v, e = 0) => F.P(u, v, e + d) } : F;
  fbox(out, 'stone', G, a, b, -1.4, 2.45, -0.2, 0.36, SHADE);
  if (detail > 1) fbox(out, 'stone', G, a, b, 2.45, 3.55, -0.2, 0.2, STONE);
  if (detail > 2) course(out, G, a, b, 3.55, 3.75, 0.3);
  if (detail > 1) course(out, G, a, b, 12.9, 13.25, 0.16);
  cornice(out, G, a, b, 14.3, CORNICE, 0.95, detail, { blocks: 0.62, ends });
  if (!rail) return;
  if (detail < 2) return fbox(out, 'trim', G, a, b, CORNICE - 0.02, 17.1, -0.6, 0.1, PALE);
  fbox(out, 'stone', G, a, b, CORNICE - 0.02, 16.1, -0.6, 0.12, STONE);
  balustrade(out, G, a, b, 16.08, 17.1, 0.1, detail, { pier: 4.4, step: detail > 2 ? 0.5 : 1, thick: 0.42 });
}

/** A round picture in its frame, or an oblong one. */
function medal(out, F, u, y, long, detail) {
  if (long) {
    flat(out, 'glass', F, u - 0.6, u + 0.6, y - 0.22, y + 0.22, 0.1, IRON);
    if (detail > 2) for (const [a, b, c, e] of [[-0.95, 0.95, 0.24, 0.6], [-0.95, 0.95, -0.6, -0.24], [-0.95, -0.62, -0.24, 0.24], [0.62, 0.95, -0.24, 0.24]]) fbox(out, 'trim', F, u + a, u + b, y + c, y + e, 0, 0.16, PALE, { bottom: true });
    return;
  }
  const n = detail > 2 ? 14 : 8;
  fan(out, 'glass', range(n).map((i) => F.P(u + 0.62 * Math.cos((i / n) * 6.28318), y + 0.62 * Math.sin((i / n) * 6.28318), 0.1)), GOLD);
  ring(out, F, u, y, 0.78, 0.18, n, 0.32);
}

/** One of the plain stretches: arched windows below, the panel of painters' portraits above. */
function stretch(out, F, a, b, n, detail) {
  belt(out, F, a, b, detail);
  for (const i of range(n)) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    light(out, F, { u, low: 3.9, half: 0.95, top: 7.55, round: true, frame: 0.36, bars: [1, 2], key: detail > 2, trim: PALE }, detail);
    if (detail < 2) continue;
    flat(out, 'glass', F, u - 0.62, u + 0.62, 0.8, 1.75, 0.4, IRON);
    if (detail > 2) for (const k of range(4)) fbox(out, 'trim', F, u - 0.85 + k * 0.5, u - 0.65 + k * 0.5, 2.6, 3.5, 0.2, 0.36, PALE);
  }
  if (detail < 1) return;
  if (detail < 2) return flat(out, 'trim', F, a + 1.2, b - 1.2, 9.8, 12, 0.06, SHADE);
  course(out, F, a, b, 8.55, 8.8, 0.16);
  const [c, d] = [a + 0.9, b - 0.9];
  for (const [p, q, y, Y] of [[c, d, 9.3, 9.5], [c, d, 12.2, 12.4], [c, c + 0.2, 9.5, 12.2], [d - 0.2, d, 9.5, 12.2]]) fbox(out, 'trim', F, p, q, y, Y, 0, 0.12, PALE, { bottom: true });
  const m = 2 * n - 1;
  for (const i of range(m)) medal(out, F, (a + b) / 2 + (i - (m - 1) / 2) * 2.15, 10.85, i % 2 === 1, detail);
}

/** The flat side of a corner pavilion between a stretch and the chamfer: two pilasters and a carved shield over the cornice. */
function flank(out, F, a, b, detail) {
  belt(out, F, a, b, detail, { d: 0.25 });
  if (detail < 1) return;
  for (const u of [a + 0.75, b - 0.75]) {
    fbox(out, 'trim', F, u - 0.45, u + 0.45, 3.6, 12.95, -0.1, 0.5, PALE);
    if (detail > 1) {
      fbox(out, 'trim', F, u - 0.6, u + 0.6, 11.9, 12.9, 0.1, 0.68, PALE, { bottom: true });
      fbox(out, 'trim', F, u - 0.58, u + 0.58, 3.6, 4, 0.1, 0.64, PALE);
    }
  }
  const m = (a + b) / 2;
  fbox(out, 'trim', F, m - 1.35, m + 1.35, CORNICE - 0.02, 17.5, -0.75, 0.5, PALE);
  if (detail < 2) return;
  gable(out, F, m, 1.15, 17.5, 0.75, 0.5, PALE, 'trim', -0.7);
  ring(out, F, m, 16.4, 0.62, 0.56, detail > 2 ? 14 : 8, 0.22, SHADE);
  if (detail > 2) {
    fan(out, 'trim', range(12).map((i) => F.P(m + 0.5 * Math.cos((i / 12) * 6.28318), 16.4 + 0.66 * Math.sin((i / 12) * 6.28318), 0.6)), STONE);
    ring(out, F, m, 13.75, 0.36, 0.34, 10, 0.2, SHADE);
  }
}

/** The chamfered face of a pavilion: a wide window below, an arched one with a balcony above, a curved broken gable. */
function chamfer(out, a, b, detail) {
  const F = wallFace(a, b),
    l = F.length,
    m = l / 2;
  belt(out, F, 0, l, detail, { rail: false });
  light(out, F, { u: m, low: 3.95, half: 1.5, top: 7.7, frame: 0.3, bars: [3, 3], trim: PALE }, detail);
  light(out, F, { u: m, low: 9.2, half: 1.5, top: 13.1, round: true, frame: 0.36, bars: [3, 3], key: detail > 2, trim: PALE }, detail);
  if (detail < 1) return fbox(out, 'trim', F, 0, l, CORNICE - 0.02, 16.6, -0.6, 0.1, PALE);
  for (const u of [1.05, l - 1.05]) {
    const p = F.P(u, 0, 0.45);
    column(out, [p[0], p[2]], 0.46, 3.7, 12.95, detail, { order: 'corinthian', along: F.along });
    fbox(out, 'trim', F, u - 0.7, u + 0.7, -1.4, 3.7, -0.1, 1.1, PALE);
    fbox(out, 'trim', F, u - 0.7, u + 0.7, 12.95, 14.4, -0.1, 0.95, PALE, { bottom: true });
  }
  // The curved gable.
  const n = [2, 2, 5, 10][detail];
  const top = mirror(m, range(n + 1).map((i) => [(m * i) / n, 15.2 + 1.9 * Math.cos((i / n) * 1.45)]));
  plate(out, 'stone', F, top, CORNICE - 0.02, -0.7, 0.3, STONE);
  if (detail > 1) mould(out, 'trim', F, top, 0.32, -0.7, 1.15, PALE);
  if (detail > 1) flat(out, 'trim', F, m - 0.9, m + 0.9, 15.3, 16.7, 0.36, SHADE);
  if (detail < 2) return;
  // The balcony with its iron rail.
  const k = detail > 2 ? 8 : 3,
    at = (i, r) => {
      const t = Math.PI * (1 - i / k);
      return [m + 1.95 * r * Math.cos(t), 0.15 + 1.05 * r * Math.sin(t)];
    };
  for (const i of range(k)) {
    const [p, q] = [at(i, 1), at(i + 1, 1)];
    quad4(out, 'trim', F.P(p[0], 8.75, p[1]), F.P(q[0], 8.75, q[1]), F.P(q[0], 9.05, q[1]), F.P(p[0], 9.05, p[1]), PALE);
    quad4(out, 'plain', F.P(p[0], 9.05, p[1]), F.P(q[0], 9.05, q[1]), F.P(q[0], 9.95, q[1]), F.P(p[0], 9.95, p[1]), IRON);
    quad4(out, 'plain', F.P(q[0], 9.05, q[1] - 0.05), F.P(p[0], 9.05, p[1] - 0.05), F.P(p[0], 9.95, p[1] - 0.05), F.P(q[0], 9.95, q[1] - 0.05), IRON);
    tri(out, 'trim', F.P(m, 9.05, 0), F.P(p[0], 9.05, p[1]), F.P(q[0], 9.05, q[1]), PALE);
    tri(out, 'trim', F.P(m, 8.4, 0), F.P(q[0], 8.75, q[1]), F.P(p[0], 8.75, p[1]), SHADE);
  }
}

/** The small dome of a corner pavilion, eight-sided. */
function cupola(out, x, z, detail) {
  const o = { rotation: Math.PI / 8 };
  lathe(out, 'stone', [x, z], [[15, 5, 5], [16.9, 5, 5], [17.1, 4.75, 4.75]], 8, STONE, o);
  const p = detail < 2 ? [[17.1, 4.6], [19.6, 3.6], [21.1, 2.4]] : [[17.1, 4.65], [18.2, 4.4], [19.3, 3.9], [20.3, 3.15], [21.1, 2.4]];
  lathe(out, 'plain', [x, z], p.map(([y, r]) => [y, r, r]), 8, SLATE, o);
  lathe(out, 'trim', [x, z], [[21, 2.3, 2.3], [21.35, 2.4, 2.4], [21.4, 2.95, 2.95], [21.65, 2.95, 2.95]], 8, PALE, { ...o, capBottom: true });
  lathe(out, 'plain', [x, z], [[21.65, 2.85, 2.85], [22.5, 0.3, 0.3], [23.6, 0, 0]], 8, OCHRE, o);
  if (detail < 2) return;
  for (const i of range(8)) {
    const a = Math.PI / 8 + (i * Math.PI) / 4,
      [c, s] = [Math.cos(a), Math.sin(a)];
    // Ribs on the edges.
    for (const k of range(p.length - 1)) {
      const [y, r] = p[k],
        [Y, R] = p[k + 1],
        w = 0.17;
      const q = (h, e, t) => [x + (e + 0.08) * c - t * s, h, z + (e + 0.08) * s + t * c];
      quad4(out, 'plain', q(y, r, w), q(y, r, -w), q(Y, R, -w), q(Y, R, w), RIB);
    }
    if (detail < 3) continue;
    // A round light on every face.
    const b = a + Math.PI / 8,
      F = facade([x + 3.75 * Math.cos(b), z + 3.75 * Math.sin(b)], [-Math.sin(b), Math.cos(b)].map((v) => -v));
    for (const [r, d, col, slot] of [[0.62, 0.42, PALE, 'trim'], [0.4, 0.5, IRON, 'glass']]) fan(out, slot, range(10).map((j) => F.P(r * Math.cos((j / 10) * 6.28318), 19 + r * Math.sin((j / 10) * 6.28318), d)), col);
    lathe(out, 'trim', [x + 3.55 * Math.cos(b), z + 3.55 * Math.sin(b)], [[18.3, 0.62, 0.62], [19.2, 0.62, 0.62], [19.75, 0.1, 0.1]], 6, PALE);
  }
}

/** The long glass roof of the hall: a vault with round ends and a raised strip along its top. */
function hall(out, detail) {
  const [cz, half, r] = [32.9, 11.4, 12.4];
  const n = [2, 3, 6, 9][detail],
    m = [1, 1, 4, 12][detail];
  const line = (inset) => {
    const q = r - inset,
      p = [];
    for (const i of range(n + 1)) p.push([half + q * Math.cos(Math.PI / 2 - (Math.PI * i) / n), cz + q * Math.sin(Math.PI / 2 - (Math.PI * i) / n), i / n]);
    for (const i of range(m)) if (i) p.push([half - (2 * half * i) / m, cz - q, 0]);
    for (const i of range(n + 1)) p.push([-half - q * Math.cos(Math.PI / 2 - (Math.PI * i) / n), cz - q * Math.sin(Math.PI / 2 - (Math.PI * i) / n), i / n]);
    for (const i of range(m)) if (i) p.push([-half + (2 * half * i) / m, cz + q, 0]);
    return p;
  };
  const prof = detail < 2 ? [[0, 16.6], [2.6, 20], [8, 22.1]] : [[0, 16.6], [0.2, 17.7], [1.5, 19.2], [3.4, 20.5], [5.8, 21.5], [8, 22.1]];
  const loops = prof.map(([i, y]) => line(i).map(([x, z]) => [x, y, z]));
  const hue = (i, k) => HALL.map((v) => v * (0.86 + 0.2 * ((Math.sin(i * 12.9 + k * 78.2) * 43758.5) % 1) ** 2));
  for (const k of range(loops.length - 1)) {
    const [a, b] = [loops[k], loops[k + 1]];
    for (const i of range(a.length)) {
      const j = (i + 1) % a.length;
      quad4(out, 'glass', a[j], a[i], b[i], b[j], detail > 1 ? hue(i, k) : HALL);
      if (detail < 3) continue;
      // The iron ribs, standing on the glass.
      const e = (p, q, w) => p.map((v, t) => v + ((q[t] - v) * w) / Math.hypot(q[0] - p[0], q[2] - p[2]));
      const up = (p) => [p[0], p[1] + 0.09, p[2]];
      quad4(out, 'plain', up(e(a[i], a[j], 0.16)), up(a[i]), up(b[i]), up(e(b[i], b[j], 0.16)), IRON);
    }
  }
  const crown = loops.at(-1);
  for (const i of range(crown.length)) tri(out, 'glass', crown[(i + 1) % crown.length], crown[i], [0, 22.12, cz], HALL);
  // The strip along the top.
  const w = 3.4,
    c = half + 1.6;
  abox(out, 'plain', [-c, 21.8, cz - w], [c, 22.45, cz + w], LEAD, { bottom: false });
  hip(out, 'glass', [-c - 0.2, cz - w - 0.2, c + 0.2, cz + w + 0.2], 22.45, [-c + 2, cz, c - 2, cz], 23, HALL);
}

/** Roofs between the balustrade and the hall, and the walls behind. */
function body(out, detail) {
  extrude(out, 'stone', RING, -1.4, CORNICE, STONE);
  const inner = [[-22, 46], [22, 46], [25.6, 42.6], [25.6, 23.2], [22, 19.8], [-22, 19.8], [-25.6, 23.2], [-25.6, 42.6]],
    drop = RING.map(([x, z]) => [x * 0.975, 32.9 + (z - 32.9) * 0.965]);
  for (const i of range(8)) {
    const j = (i + 1) % 8,
      p = (q, y) => [q[0], y, q[1]];
    quad4(out, 'plain', p(drop[i], 15.3), p(drop[j], 15.3), p(inner[j], 17), p(inner[i], 17), i % 2 ? LEAD : OCHRE);
    // The parapet's inner face stands on the wall line.
    const G = inner.map(([x, z]) => [x * 0.88, 32.9 + (z - 32.9) * 0.82]);
    quad4(out, 'plain', p(inner[i], 17), p(inner[j], 17), p(G[j], 16.9), p(G[i], 16.9), LEAD);
  }
  if (detail > 1) for (const s of [-1, 1]) for (const i of range(detail > 2 ? 5 : 2)) abox(out, 'plain', [s * 24.6 - 0.5, 16.9, 26 + i * 2.8], [s * 24.6 + 0.5, 17.8, 27.4 + i * 2.8], LEAD, { bottom: false });
}

function sides(out, detail) {
  const F = facade([0, 53], [1, 0]);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-21.6, -8.8] : [8.8, 21.6];
    stretch(out, { ...F, P: (u, y, d = 0) => F.P(u, y, d + 0.3) }, a, b, 3, detail);
    flank(out, { ...F, P: (u, y, d = 0) => F.P(u, y, d + 0.3) }, ...(s < 0 ? [-27.9, -21.6] : [21.6, 27.9]), detail);
  }
  const E = facade([33.4, 48.2], [0, -1]),
    G = facade([-33.4, 17.5], [0, 1]),
    R = facade([27.7, 12.3], [-1, 0]);
  for (const H of [E, G]) {
    flank(out, H, 0, 6.1, detail);
    stretch(out, H, 6.1, 24.6, 4, detail);
    flank(out, H, 24.6, 30.7, detail);
  }
  flank(out, R, 0, 6.1, detail);
  stretch(out, R, 6.1, 18.2, 2, detail);
  stretch(out, R, 37.2, 49.3, 2, detail);
  flank(out, R, 49.3, 55.4, detail);
  for (const i of [1, 3, 5, 7]) chamfer(out, RING[i], RING[(i + 1) % 8], detail);
  for (const s of [-1, 1]) for (const z of [47.4, 18.4]) cupola(out, s * 27.4, z, detail);
}

/** A square dome of four curved faces with ribs on its edges. */
function square(out, x, z, prof, color, rib, detail) {
  for (const k of range(prof.length - 1)) {
    const [h, y] = prof[k],
      [H, Y] = prof[k + 1];
    const a = [[x - h, y, z + h], [x + h, y, z + h], [x + h, y, z - h], [x - h, y, z - h]],
      b = [[x - H, Y, z + H], [x + H, Y, z + H], [x + H, Y, z - H], [x - H, Y, z - H]];
    for (const i of range(4)) {
      const j = (i + 1) % 4;
      quad4(out, 'plain', a[i], a[j], b[j], b[i], color);
      if (detail < 1) continue;
      const w = detail > 1 ? 0.75 : 1,
        mix = (p, q, t) => p.map((v, m) => v + (q[m] - v) * t),
        out1 = (p) => [x + (p[0] - x) * 1.012, p[1] + 0.05, z + (p[2] - z) * 1.012];
      for (const [p, q, r, s] of [[a[i], a[j], b[i], b[j]], [a[j], a[i], b[j], b[i]]]) {
        const v = [out1(p), out1(mix(p, q, w / (2 * h))), out1(mix(r, s, w / (2 * H))), out1(r)];
        if (p === a[i]) quad4(out, 'plain', ...v, rib);
        else quad4(out, 'plain', v[1], v[0], v[3], v[2], rib);
      }
    }
  }
}

function entrance(out, detail) {
  const F = facade([0, 55.1], [1, 0]);
  // The block: its front with the great arch, splayed sides.
  const S = [[-8.8, 50], [-8.8, 53.9], [-7.4, 55.1], [7.4, 55.1], [8.8, 53.9], [8.8, 50]];
  for (const i of [0, 1, 3, 4]) {
    const G = wallFace(S[i], S[i + 1]);
    flat(out, 'stone', G, 0, G.length, -1.4, CORNICE, 0, STONE);
    fbox(out, 'stone', G, 0, G.length, -1.4, 2.45, -0.2, 0.3, SHADE);
    cornice(out, G, 0, G.length, 14.3, CORNICE, 0.9, detail, { blocks: 0.62 });
    fbox(out, 'stone', G, 0, G.length, CORNICE - 0.02, 17.6, -0.7, 0.1, STONE);
    if (detail > 1 && i % 3 === 1) flat(out, 'glass', G, 0.55, 1.25, 5.8, 8.3, 0.06, IRON);
  }
  const A = { u: 0, half: 2.2, spring: 8.55 };
  if (detail < 1) flat(out, 'stone', F, -7.4, 7.4, -1.4, CORNICE, 0, STONE);
  if (detail < 2) pane(out, 'glass', F, arch({ ...A, low: 1.6, round: true }, 2), 0.06, DOOR);
  if (detail === 1) flat(out, 'stone', F, -7.4, 7.4, -1.4, CORNICE, 0, STONE);
  const steps = detail > 2 ? 10 : 4;
  if (detail > 1) {
    fbox(out, 'stone', F, -7.4, 7.4, -1.4, 1.6, -1.4, 0, SHADE);
    arcade(out, 'stone', F, -7.4, 7.4, 1.6, CORNICE, [A], 0, 1.4, steps, STONE);
    const o = arch({ ...A, low: 1.6, round: true }, steps);
    pane(out, 'glass', F, o, -1.38, DOOR);
    // The carved band round the arch and its keystone.
    const B = [[2.2, 0.02], [2.45, 0.16], [3.45, 0.16], [3.85, 0.34]].map(([half, d]) => [arch({ ...A, half, low: 2.45, round: true }, steps), d]);
    for (const [i, c] of [PALE, SHADE, PALE].entries()) reveal(out, 'trim', F, B[i + 1][0], B[i][0], B[i + 1][1], B[i][1], c);
    reveal(out, 'trim', F, B[3][0], B[3][0], 0, 0.34, PALE);
    if (detail > 2) {
      const c = arch({ ...A, half: 2.95, low: 2.6, round: true }, 14);
      for (let i = 1; i < c.length; i++) for (const t of i === 1 || i === c.length - 1 ? [0, 0.2, 0.4, 0.6, 0.8] : [0]) knob(out, F.P(c[i - 1][0] + (c[i][0] - c[i - 1][0]) * t, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t, 0.2), 0.24, PALE);
    }
    fbox(out, 'trim', F, -0.42, 0.42, 10.6, 13, 0, 0.75, PALE, { bottom: true });
    // The doorway in it: two piers, a lintel with a carved crest, bars of the fanlight.
    for (const s of [-1, 1]) fbox(out, 'trim', F, s * 1.6 - 0.27, s * 1.6 + 0.27, 1.6, 6.4, -1.3, -0.75, PALE);
    fbox(out, 'trim', F, -2.15, 2.15, 6.4, 7.5, -1.3, -0.65, PALE, { bottom: true });
    plate(out, 'trim', F, mirror(0, [[0, 9.3], [0.5, 9.1], [0.75, 8.4], [1.5, 8], [2.1, 7.6]]), 7.5, -1.25, -0.8, SHADE);
    for (const u of [-1.3, -0.45, 0.45, 1.3]) flat(out, 'trim', F, u - 0.04, u + 0.04, 7.5, 8.55 + Math.sqrt(4.84 - u * u) - 0.05, -1.34, SASH);
    if (detail > 2) {
      letters(out, F, 'MUSEO DE BELLAS ARTES', -2.95, 2.95, 13.55, 0.42, 0.16, GOLD, 'trim', 0.15);
      for (const s of [-1, 1]) lathe(out, 'trim', [s * 3.5, 55.35], [[10.9, 0.3, 0.2], [11.7, 0.45, 0.3], [12.4, 0.35, 0.25], [12.9, 0.05, 0.05]], 7, PALE);
    }
  }
  // Pairs of columns on their pedestals, carrying the cornice.
  for (const s of [-1, 1]) {
    fbox(out, 'trim', F, Math.min(s * 3.95, s * 7.2), Math.max(s * 3.95, s * 7.2), -1.4, 2.45, -0.1, 1.55, SHADE);
    if (detail > 0) for (const u of [4.65, 6.45]) {
      fbox(out, 'trim', F, s * u - 0.68, s * u + 0.68, 2.45, 3.65, -0.1, 1.4, PALE);
      column(out, [s * u, 55.85], 0.46, 3.65, 13, detail, { order: 'corinthian' });
    }
    fbox(out, 'trim', F, Math.min(s * 3.95, s * 7.2), Math.max(s * 3.95, s * 7.2), 13, 14.35, -0.1, 1.35, PALE, { bottom: true });
    cornice(out, { ...F, P: (u, y, d = 0) => F.P(u, y, d + 1.25) }, Math.min(s * 3.85, s * 7.3), Math.max(s * 3.85, s * 7.3), 14.3, CORNICE, 0.8, detail, { blocks: 0.62, ends: 1 });
    // Half a broken gable over each pair.
    const p = [[s * 8.1, CORNICE], [s * 4.5, 18]].sort((a, b) => a[0] - b[0]);
    plate(out, 'stone', F, p, CORNICE - 0.02, -0.4, 0.9, STONE);
    if (detail > 0) rake(out, 'trim', F, p[0], p[1], 0.5, -0.4, 2, PALE);
  }
  cornice(out, F, -3.95, 3.95, 14.3, CORNICE, 0.9, detail, { blocks: 0.62 });
  // The arched attic with the relief of the arts.
  const n = [2, 3, 6, 14][detail],
    curve = (half, y0, y1) => arc(0, y0, half, y1 - y0, 180, 0, n);
  const outer = [[-7.5, 19], [-5.35, 19], ...curve(5.3, 18.2, 21.5), [5.35, 19], [7.5, 19]];
  plate(out, 'stone', F, outer, CORNICE - 0.02, -2.2, 0.35, STONE);
  if (detail > 0) {
    const mid = curve(4.15, 18, 20.75);
    fan(out, 'trim', [[-4.1, 15.8], [4.1, 15.8], ...mid.slice().reverse()].map(([u, y]) => F.P(u, y, 0.42)), BRONZE);
    if (detail > 1) {
      mould(out, 'trim', F, curve(5.3, 18.2, 21.5), 0.42, -0.6, 1.3, PALE);
      band(out, 'trim', F, mid, curve(4.6, 18, 21.2), 0.62, PALE);
      for (const s of [-1, 1]) fbox(out, 'trim', F, s * 6.4 - 0.75, s * 6.4 + 0.75, 19, 20.1, -1.6, 0.6, PALE);
      relief(out, F, detail);
    }
  }
  // The dome and what stands on it.
  const prof = detail < 2 ? [[8.1, 16.4], [7.4, 20.4], [5.4, 24.2], [4, 25.7]] : [[8.1, 16.4], [8.1, 17.8], [7.75, 19.6], [7.1, 21.4], [6.2, 23.1], [5.1, 24.6], [4, 25.7]];
  square(out, 0, 46.6, prof, SLATE, RIB, detail);
  abox(out, 'trim', [-4, 25.6, 42.6], [4, 26.5, 50.6], PALE);
  abox(out, 'trim', [-4.6, 26.5, 42], [4.6, 27, 51.2], PALE);
  hip(out, 'plain', [-4.4, 42.2, 4.4, 51], 27, [-1, 45.6, 1, 47.6], 27.6, OCHRE);
  if (detail < 1) return;
  abox(out, 'trim', [-0.6, 27.3, 46], [0.6, 28.1, 47.2], PALE);
  lathe(out, 'trim', [0, 46.6], [[28.1, 0.3, 0.3], [28.7, 0.75, 0.75], [29.2, 0.4, 0.4], [29.7, 0.62, 0.62], [30.3, 0.15, 0.15]], detail > 2 ? 12 : 6, PALE);
  lathe(out, 'plain', [0, 46.6], [[30.2, 0.09, 0.09], [35.4, 0.05, 0.05]], 5, LEAD);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const G = facade([0, 46.6 + 5.9], [1, 0]);
    for (const [r, d, c, slot] of [[0.85, 0.35, PALE, 'trim'], [0.52, 0.45, IRON, 'glass']]) fan(out, slot, range(12).map((j) => G.P(s * 2.1 + r * Math.cos((j / 12) * 6.28318), 24 + r * Math.sin((j / 12) * 6.28318), d)), c);
    lathe(out, 'trim', [s * 2.1, 52], [[23.1, 0.85, 0.85], [24.3, 0.85, 0.85], [25, 0.15, 0.15]], 8, PALE);
  }
}

/** The bronze relief in the arch: Pegasus and the arts, as masses. */
function relief(out, F, detail) {
  const list = [[-2.9, 16.9, 0.55, 0.9], [-2, 17.4, 0.45, 1.3], [-1.2, 17.6, 0.42, 1.5], [-0.3, 17.2, 0.9, 0.9], [0.3, 18.3, 0.42, 1.9], [0.75, 19.6, 0.4, 0.7], [1.6, 17.5, 0.5, 1.2], [2.4, 17, 0.6, 1], [3.2, 17.3, 0.45, 1.2]];
  for (const [u, y, w, h] of list) {
    const p = F.P(u, 0, 0.5);
    ball(out, 'trim', [p[0], y, p[2]], [w, h * 0.72, 0.3], detail > 2 ? 9 : 5, detail > 2 ? 6 : 4, BRONZE);
  }
}

/** The steps, and the bronze group in front of them (Rebeca Matte, 1922) on its block. */
function square1(out, detail) {
  const F = facade([0, 55.1], [1, 0]);
  if (detail < 1) return fbox(out, 'stone', F, -5, 5, -1.4, 1, 1, 4.2, SHADE);
  const n = detail > 1 ? 7 : 3;
  for (const i of range(n)) {
    const y = 1.6 * (1 - i / n);
    fbox(out, 'stone', F, -4 - i * 0.35, 4 + i * 0.35, -1.4, y, 0.2 + (i ? 1.15 + i * 0.42 : 0), 1.8 + i * 0.42, rgb('9d9a93'));
  }
  abox(out, 'plain', [0.2, -1, 65.4], [3.6, 1.55, 67.2], BRONZE, { bottom: false });
  if (detail < 2) return;
  const k = detail > 2 ? [10, 7] : [6, 5];
  ball(out, 'trim', [1.9, 1.95, 66.3], [1.4, 0.6, 0.7], ...k, BRONZE);
  ball(out, 'trim', [1.3, 2.35, 66.35], [1.05, 0.28, 0.3], ...k, BRONZE);
  ball(out, 'trim', [2.35, 2.95, 66.2], [0.36, 0.75, 0.34], ...k, BRONZE);
  ball(out, 'trim', [2.15, 3.72, 66.25], [0.19, 0.24, 0.2], ...k, BRONZE);
}

/** The former School of Fine Arts behind. */
function school(out, detail) {
  extrude(out, 'stone', SCHOOL, -1.4, 15.9, CREAM);
  const faces = SCHOOL.map((a, i) => wallFace(a, SCHOOL[(i + 1) % 6]));
  for (const [i, F] of faces.entries()) {
    const l = F.length,
      n = [3, 9, 1, 7, 1, 9][i];
    fbox(out, 'stone', F, 0, l, -1.4, 4.2, -0.2, 0.3, CREAM.map((v) => v * 0.9));
    cornice(out, F, 0, l, 15, 15.9, 0.85, detail, { blocks: 0.7, color: CREAMY });
    if (detail < 2) fbox(out, 'trim', F, 0, l, 15.88, 16.9, -0.6, 0.1, CREAMY);
    else balustrade(out, F, 0, l, 15.88, 16.9, 0.1, detail, { pier: 5.1, step: 0.62, thick: 0.42, color: CREAMY });
    if (detail > 1) course(out, F, 0, l, 8.9, 9.25, 0.2, CREAMY);
    if (detail < 1) continue;
    for (const k of range(n)) {
      const u = (l * (k + 0.5)) / n;
      if ((i === 3 && k > 1 && k < 5) || (i === 0 && k === 1)) continue;
      const big = i === 0 || i === 1 || i === 5,
        h = big ? (i ? 1.45 : 2.3) : i === 3 ? 0.72 : 0.6;
      light(out, F, { u, low: 5.2, half: big ? h * 0.8 : h, top: 8, frame: 0.28, bars: [big ? 2 : 1, 1], trim: CREAMY, head: detail > 2 && !big ? 'pediment' : undefined }, detail);
      light(out, F, { u, low: 10.2, half: h, top: 13.7, frame: 0.3, bars: [big ? 3 : 1, 2], trim: CREAMY }, detail);
      if (detail > 1) flat(out, 'glass', F, u - 0.6, u + 0.6, 1.4, 2.5, 0.34, IRON);
    }
    if (detail > 0) for (const k of range(n + 1)) {
      const u = Math.min(l - 0.55, Math.max(0.55, (l * k) / n));
      if (i === 0 && k > 0 && k < 3) continue;
      if (n === 1) continue;
      fbox(out, 'trim', F, u - 0.42, u + 0.42, 4.2, 15.05, -0.1, detail > 1 ? 0.32 : 0.2, CREAMY);
      if (detail > 1) fbox(out, 'trim', F, u - 0.42, u + 0.42, 15.88, 17.4, -0.5, 0.3, CREAMY);
    }
  }
  // The mansard, the green metal roof round the covered court.
  const R = (i) => [0.25 - 20.85 + i, -56 + i, 0.25 + 20.85 - i, -7.6 - i];
  hip(out, 'plain', R(0.9), 16, R(2.4), 19.4, SLATE, { top: false });
  if (detail > 1) {
    const [a, b, c, d] = R(2.3);
    for (const [p, q] of [[[a, b], [c, b + 0.25]], [[a, d - 0.25], [c, d]], [[a, b], [a + 0.25, d]], [[c - 0.25, b], [c, d]]]) abox(out, 'plain', [p[0], 19.35, p[1]], [q[0], 19.6, q[1]], LEAD);
  }
  hip(out, 'plain', R(2.3), 19.4, R(8), 20.6, GREEN, { top: false });
  const [x0, z0, x1, z1] = R(8),
    [a0, b0, a1, b1] = R(12);
  const court = [[x0, z0, a0, b0], [x1, z0, a1, b0], [x1, z1, a1, b1], [x0, z1, a0, b1]];
  for (const i of range(4)) {
    const [p, q] = [court[i], court[(i + 1) % 4]];
    quad4(out, 'plain', [p[0], 20.6, p[1]], [p[2], 20, p[3]], [q[2], 20, q[3]], [q[0], 20.6, q[1]], GREEN);
  }
  hip(out, 'plain', [a0, b0, a1, b1], 20, [a0 + 3, b0 + 3, a1 - 3, b1 - 3], 20.7, LEAD);
  if (detail > 1) for (const [x, z] of [[-14, -8.7], [14.5, -8.7]]) dormer(out, x, z, detail);
  portico(out, detail);
}

const dormer = (out, x, z, detail) => {
  const F = facade([x, z], [1, 0]);
  fbox(out, 'trim', F, -0.8, 0.8, 16.8, 18.9, -1.6, 0, CREAMY);
  gable(out, F, 0, 1, 18.9, 0.6, 0.12, CREAMY, 'trim', -1.8);
  flat(out, 'glass', F, -0.45, 0.45, 17.2, 18.6, 0.05, GLASS);
  if (detail > 2) flat(out, 'trim', F, -0.04, 0.04, 17.2, 18.6, 0.08, CREAMY);
};

/** The way in from the park: a terrace with two flights of steps, four columns, a gable, a dome behind. */
function portico(out, detail) {
  const F = facade([-0.1, -57.4], [-1, 0]);
  fbox(out, 'stone', F, -9.1, 9.1, -1.4, 16.4, -3, 0, CREAM);
  if (detail > 0)
    for (const u of [-4.2, 0, 4.2]) {
      light(out, F, { u, low: 4.5, half: 1, top: 8.3, round: true, frame: 0.25, bars: [1, 2], trim: CREAMY }, detail);
      light(out, F, { u, low: 10, half: 1, top: 12.6, frame: 0.25, bars: [1, 1], trim: CREAMY }, detail);
    }
  // The terrace, bowed in the middle, its steps to both sides.
  fbox(out, 'stone', F, -7.6, 7.6, -1.4, 4.4, -0.2, 3, CREAM.map((v) => v * 0.93));
  fbox(out, 'stone', F, -5.4, 5.4, -1.4, 4.4, 2.9, 5.2, CREAM.map((v) => v * 0.93));
  for (const s of [-1, 1]) flight(out, 'stone', F, s < 0 ? -8 : 5.7, s < 0 ? -5.7 : 8, 0, 4.4, 3, 8.6, [2, 4, 9, 15][detail], rgb('a9a59c'), -1.4);
  if (detail > 0) {
    balustrade(out, { ...F, P: (u, y, d = 0) => F.P(u, y, d + 5.1) }, -5.4, 5.4, 4.38, 5.4, 0, detail, { pier: 3.4, step: 0.6, thick: 0.4, color: CREAMY });
    for (const u of [-8.2, -5.5, 5.5, 8.2]) {
      const [a, b] = [F.P(u, 0, 3), F.P(u, 0, 8.7)];
      const G = wallFace([a[0], a[2]], [b[0], b[2]]);
      plate(out, 'trim', G, [[0, 5.4], [5.7, 1]], -1.4, -0.2, 0.2, CREAMY);
    }
  }
  if (detail > 1) {
    pane(out, 'glass', { P: (u, y, d) => F.P(u, y, d + 5.2) }, arch({ half: 1.9, low: 0.5, spring: 1.6, round: true }, detail > 2 ? 7 : 3), 0.05, SHADE);
  }
  for (const u of [-6, -2.05, 2.05, 6]) {
    const p = F.P(u, 0, 1.9);
    if (detail > 0) column(out, [p[0], p[2]], 0.58, 4.4, 14.4, detail, { color: CREAMY, cap: CREAMY, along: [-1, 0] });
    else abox(out, 'trim', [p[0] - 0.5, 4.4, p[2] - 0.5], [p[0] + 0.5, 14.4, p[2] + 0.5], CREAMY);
  }
  fbox(out, 'trim', F, -7.3, 7.3, 14.4, 15.9, -0.2, 2.6, CREAMY, { bottom: true });
  if (detail > 2) letters(out, F, 'ACADEMIA DE BELLAS ARTES', -4.4, 4.4, 14.85, 0.5, 2.63, GOLD, 'trim', 0.15);
  cornice(out, { ...F, P: (u, y, d = 0) => F.P(u, y, d + 2.6) }, -7.3, 7.3, 15.9, 16.5, 0.6, detail, { blocks: 0.6, color: CREAMY, ends: 1 });
  pediment(out, F, 0, 7.9, 16.5, 3.9, { d: 2.4, out: 0.8, back: -0.5, h: 0.5, color: CREAMY, field: CREAM, blocks: detail > 2 ? 0.7 : 0 }, detail);
  // The attic and the dome.
  fbox(out, 'stone', F, -9.1, 9.1, 16.4, 19, -11.6, -0.6, CREAM);
  for (const s of [-1, 1]) for (const d of [-1.4, -10.9]) fbox(out, 'trim', F, s * 8.1 - 1.1, s * 8.1 + 1.1, 19, 21.4, d - 0.8, d + 0.9, CREAMY);
  const c = F.P(0, 0, -6.1),
    m = [6, 8, 16, 28][detail];
  const prof = detail < 2 ? [[19, 6.7], [22.6, 5.5], [24.8, 2.7]] : [[19, 6.7], [20.6, 6.55], [22, 6], [23.3, 4.95], [24.3, 3.6], [24.8, 2.7]];
  lathe(out, 'plain', [c[0], c[2]], prof.map(([y, r]) => [y, r, r * 0.8]), m, LEAD.map((v) => v * 0.86));
  abox(out, 'plain', [c[0] - 2.4, 24.6, c[2] - 1.9], [c[0] + 2.4, 25.6, c[2] + 1.9], IRON);
  abox(out, 'plain', [c[0] - 2.8, 25.6, c[2] - 2.3], [c[0] + 2.8, 26.1, c[2] + 2.3], IRON);
}

/** The passage that joins the two houses, under its long skylight. */
function link(out, detail) {
  abox(out, 'stone', [-9.25, -1.4, -7.8], [9.45, 12.6, 12.6], CREAM, { bottom: false });
  for (const F of [facade([9.45, 12.3], [0, -1]), facade([-9.25, -7.6], [0, 1])]) {
    cornice(out, F, 0, 19.9, 11.8, 12.6, 0.6, detail, { blocks: 0.7, color: CREAMY });
    if (detail > 0) for (const u of [3.4, 9.9, 16.4]) light(out, F, { u, low: 5, half: 1.3, top: 9, round: true, frame: 0.3, bars: [2, 2], trim: CREAMY }, detail);
  }
  const F = facade([0.1, 13], [1, 0]);
  const G = (w, y, h, c) => {
    for (const s of [-1, 1]) {
      const p = [F.P(s * w, y, 0), F.P(s * w, y, -20.8), F.P(0, y + h, -20.8), F.P(0, y + h, 0)];
      quad4(out, 'plain', ...(s > 0 ? p : p.reverse()), c);
    }
  };
  G(9.9, 12.55, 4.2, OCHRE);
  if (detail > 0) {
    for (const s of [-1, 1]) flat(out, 'plain', facade([0.1 + s * 3.9, s > 0 ? 11 : -6], [0, -s]), 0, 17, 15, 16.1, 0, OCHRE);
    const H = (w, y, h) => {
      for (const s of [-1, 1]) {
        const p = [[0.1 + s * w, y, 11.2], [0.1 + s * w, y, -6.2], [0.1, y + h, -6.2], [0.1, y + h, 11.2]];
        quad4(out, 'plain', ...(s > 0 ? p : p.reverse()), OCHRE.map((v) => v * 1.1));
      }
      tri(out, 'plain', [0.1 - w, y, 11], [0.1 + w, y, 11], [0.1, y + h, 11], OCHRE);
      tri(out, 'plain', [0.1 + w, y, -6], [0.1 - w, y, -6], [0.1, y + h, -6], OCHRE);
    };
    H(4.1, 16.1, 1.7);
  }
}

function build(out, detail) {
  body(out, detail);
  hall(out, detail);
  sides(out, detail);
  entrance(out, detail);
  square1(out, detail);
  school(out, detail);
  link(out, detail);
}

export const parts = { body, hall, sides, entrance, square1, school, link };

/** From kilometers away: both houses, the glass roof, the domes, the two gables. */
function skyline(out) {
  extrude(out, 'stone', RING, -1.4, 17, STONE, { topSlot: 'plain', topColor: OCHRE });
  extrude(out, 'stone', [[-8.8, 50], [-8.8, 55.6], [8.8, 55.6], [8.8, 50]], -1.4, 17.4, STONE);
  const F = facade([0, 55.7], [1, 0]);
  fan(out, 'trim', [[-4.6, 15.8], [4.6, 15.8], [4, 19.6], [0, 21.2], [-4, 19.6]].map(([u, y]) => F.P(u, y, 0)), BRONZE);
  pane(out, 'glass', F, arch({ half: 2.4, low: 1.6, spring: 8.4, round: true }, 2), 0.02, DOOR);
  hall(out, 0);
  square(out, 0, 46.6, [[8.1, 16.4], [7.4, 20.4], [5.4, 24.2], [4, 26.6]], SLATE, RIB, 0);
  hip(out, 'plain', [-4.5, 42.1, 4.5, 51.1], 26.6, [0, 46.6, 0, 46.6], 28.6, OCHRE);
  for (const x of [-27.4, 27.4]) for (const z of [47.4, 18.4]) lathe(out, 'plain', [x, z], [[17, 4.7, 4.7], [19.6, 3.7, 3.7], [21.4, 2.5, 2.5], [22.6, 0, 0]], 8, SLATE, { rotation: Math.PI / 8 });
  // Rows of windows as dark bands.
  for (const [G, a, b] of [[facade([0, 53.36], [1, 0]), -20.6, -9.8], [facade([0, 53.36], [1, 0]), 9.8, 20.6], [facade([33.46, 48.2], [0, -1]), 7, 23.7], [facade([-33.46, 17.5], [0, 1]), 7, 23.7]])
    for (const i of range(3)) flat(out, 'glass', G, a + ((b - a) * (i + 0.28)) / 3, a + ((b - a) * (i + 0.72)) / 3, 3.9, 7.4, 0, GLASS);
  extrude(out, 'stone', SCHOOL, -1.4, 16.9, CREAM);
  for (const [G, l] of [[facade([21.16, -7.6], [0, -1]), 45.7], [facade([-20.66, -53.3], [0, 1]), 45.7]])
    for (const [y, Y] of [[5.2, 8], [10.2, 13.7]]) for (const i of range(4)) flat(out, 'glass', G, (l * (i + 0.2)) / 4, (l * (i + 0.8)) / 4, y, Y, 0, GLASS);
  hip(out, 'plain', [-19.8, -55, 20.3, -8.6], 16.9, [-18, -53.6, 18.5, -10], 19.5, SLATE, { topColor: GREEN });
  abox(out, 'plain', [-9, 19.4, -44], [9.5, 20.4, -20], LEAD, { bottom: false });
  link(out, 0);
  portico(out, 0);
}

const OVER = ['trim', 'plain', 'glass', 'stone'];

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

