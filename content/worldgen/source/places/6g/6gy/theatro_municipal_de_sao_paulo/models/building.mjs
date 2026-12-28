/**
 * The Theatro Municipal of São Paulo (Ramos de Azevedo, Domiziano Rossi and Cláudio Rossi, 1911): an opera house of ochre stone and stucco above
 * the Anhangabaú valley. A stair climbs to a front of banded columns, atlantes, tall arched windows and two pavilions with porphyry columns and
 * bronze groups; carriage porches stand at its sides; behind lie the open loggias, the round auditorium under its copper-edged cone and lantern,
 * and the stage house with its gable, lyres and masks.
 *
 * Frame (footprint.json, heading 324 degrees): +Z is the front to the square and the Viaduto do Chá, the origin is the middle of the house;
 * Y = 0 is the pavement. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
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

/** A round bar tapering from a to b (3D points): a limb, a pole, a barrel. */
function limb(out, slot, a, b, ra, rb, n, color, caps = 3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const s = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cr(t, s),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cr(t, u);
  const at = (c, r, i) => { const q = (i / n) * 2 * Math.PI; return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k])); };
  for (let i = 0; i < n; i++) {
    const p = [at(a, ra, i), at(a, ra, i + 1), at(b, rb, i + 1), at(b, rb, i)];
    if (rb < 1e-4) tri(out, slot, p[0], p[1], b, color);
    else quad4(out, slot, ...p, color);
  }
  const ring = (c, r) => Array.from({ length: n }, (_, i) => at(c, r, i));
  if (caps & 1 && ra > 1e-4) fan(out, slot, ring(a, ra).reverse(), color);
  if (caps & 2 && rb > 1e-4) fan(out, slot, ring(b, rb), color);
}

/** A place to model in: [right, up, ahead] in units of `h`, turned to `heading` (degrees, 0 = towards +Z, 90 = +X). */
const stand = ([x, z], y, h, heading = 0) => {
  const a = (heading * Math.PI) / 180,
    s = Math.sin(a),
    c = Math.cos(a);
  return (p) => [x + h * (-p[0] * c + p[2] * s), y + h * p[1], z + h * (p[0] * s + p[2] * c)];
};

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };
/** A man of bronze or stone, `at` a place made by `stand`, his joints moved by `pose`; a long coat, a cap, or neither. */
function man(out, slot, at, pose, color, detail, { coat = 0, hat = 0, robe = 0 } = {}) {
  const j = { ...POSE, ...pose },
    n = [3, 3, 4, 7][detail],
    h = Math.hypot(...at([0, 1, 0]).map((v, k) => v - at([0, 0, 0])[k]));
  const p = (a, b, ra, rb, caps = 3) => limb(out, slot, at(a), at(b), ra * h, rb * h, n, color, caps);
  const add = (a, b) => a.map((v, k) => v + b[k]);
  const chest = [0, 1, 2].map((k) => j.hip[k] + (j.neck[k] - j.hip[k]) * 0.72);
  if (robe) p([j.hip[0], 0, j.hip[2]], j.hip, 0.17 * robe, 0.12 * robe);
  else
    for (const [s, f, k] of [[-1, j.lf, j.lk], [1, j.rf, j.rk]]) {
      p(f, k, 0.042, 0.058);
      p(k, add(j.hip, [s * 0.045, 0, 0]), 0.058, 0.075);
      if (detail > 2) p(add(f, [0, 0.02, -0.03]), add(f, [0, 0.02, 0.09]), 0.032, 0.026);
    }
  if (coat) p(add(j.hip, [0, -coat, 0]), add(j.hip, [0, 0.02, 0]), 0.125, 0.095);
  p(add(j.hip, [0, -0.04, 0]), chest, 0.092, 0.115);
  p(chest, add(j.neck, [0, 0.01, 0]), 0.115, 0.05);
  for (const [s, e, w] of [[-1, j.le, j.lh], [1, j.re, j.rh]]) {
    const q = add(chest, [s * 0.115, 0.05, 0]);
    p(q, e, 0.045, 0.036);
    p(e, w, 0.036, 0.026);
  }
  const top = add(j.neck, [0, 0.1, 0.012]);
  ball(out, slot, at(top), [0.055 * h, 0.075 * h, 0.055 * h], detail > 2 ? 8 : 4, detail > 2 ? 6 : 4, color);
  if (hat) p(add(top, [0, 0.03, 0]), add(top, [0, 0.03 + hat, 0]), 0.062, 0.05);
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
  stone: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  plain: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const STONE = rgb('cfbd97'),
  PALE = rgb('c6ae86'),
  SHADE = rgb('a48c66'),
  LOW = rgb('b8a07a'),
  GRANITE = rgb('8f8d88'),
  STEP = rgb('9c9a94'),
  PORPHYRY = rgb('8f6256'),
  BRONZE = rgb('3b423c'),
  COPPER = rgb('6ba38a'),
  ROOF = rgb('7f8b82'),
  DECK = rgb('6f716c'),
  GLASS = rgb('33383b'),
  SASH = rgb('6b4d3a'),
  IRON = rgb('2c302e'),
  BLIND = rgb('8f9491'),
  GOLD = rgb('6d5a3a');
const PORTAL = 2.5, // floor at the head of the stair
  BALCONY = 9.9, // floor of the first storey
  ARCHI = 19, // underside of the entablature
  TOP = 21.4, // main cornice
  ATTIC = 23.3; // balustrades over it
const TAU = Math.PI * 2;
const HALL = [0, 0.5]; // middle of the round auditorium

const cube = (out, slot, [x, X], [y, Y], [z, Z], color, options) => abox(out, slot, [x, y, z], [X, Y, Z], color, options);
/** The faces of the house: u runs along +X on the front, -X on the back; on the flanks z0 and z1 give a stretch of it. */
const front = (z) => facade([0, z], [1, 0]);
const rear = (z) => facade([0, z], [-1, 0]);
const flankOf = (s, x) => facade([s * x, 0], [0, -s]);
const along = (s, a, b) => (s > 0 ? [-b, -a] : [a, b]);
const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);

/** A window or door, with fewer bars from across the street. */
const win = (out, F, o, detail) => light(out, F, detail === 2 ? { ...o, bars: o.bars.map((n) => Math.min(1, n)), sill: false } : o, detail);

/** The joints of banded stonework, stopping at the openings. */
function joints(out, F, a, b, y, Y, detail, { openings = [], step = 0.62, d = 0.03, color = SHADE } = {}) {
  if (detail < 2) return;
  const n = Math.round((Y - y) / (detail > 2 ? step : step * 3.6)),
    w = detail > 2 ? 0.045 : 0.06;
  for (let i = 1; i < n; i++) {
    const c = y + ((Y - y) * i) / n;
    let at = a;
    for (const o of openings.filter((v) => v.low < c && v.top > c)) {
      const h = o.round && c > o.top - o.half ? Math.sqrt(Math.max(0, o.half * o.half - (c - o.top + o.half) * (c - o.top + o.half))) : o.half;
      if (o.u - h - 0.4 > at) flat(out, 'trim', F, at, o.u - h - 0.4, c - w, c + w, d, color);
      at = o.u + h + 0.4;
    }
    if (b > at + 0.05) flat(out, 'trim', F, at, b, c - w, c + w, d, color);
  }
}

/** A banded pier of the corners: a flat strip standing a little out of the wall. */
function pier(out, F, a, b, y, Y, detail, d = 0.14) {
  if (detail < 2) return;
  rib(out, 'stone', F, a, b, y, Y, 0, d, STONE);
  if (detail > 2) joints(out, F, a, b, y, Y, detail, { d: d + 0.03 });
}

/** The main cornice, one block of it from across the street. */
const crowning = (out, F, a, b, detail, options) => cornice(out, F, a, b, 20.2, TOP, 1, detail === 2 ? 1 : detail, { blocks: 0.72, ...options });

/** Plinth, string course, architrave and cornice round a stretch of wall. */
function belts(out, F, a, b, detail, { plinth = 2.3, ends = 0 } = {}) {
  fbox(out, 'plain', F, a, b, -2, plinth, -0.1, 0.22, GRANITE);
  if (detail < 1) return;
  course(out, F, a, b, 9.3, BALCONY, 0.26);
  if (detail > 2) course(out, F, a, b, 18.75, ARCHI, 0.16);
  crowning(out, F, a, b, detail, { ends });
}

/** Oblong windows in the frieze. */
const friezes = (out, F, places, detail, half = 0.5) => {
  for (const u of places) win(out, F, { u, low: 19.3, half, top: 19.95, frame: detail > 2 ? 0.1 : 0, bars: [0, 0], sill: false, glass: IRON }, detail);
};

/** A wreath on the wall. */
function wreath(out, F, u, y, r, detail, d = 0.12) {
  if (detail < 2) return;
  ring(out, F, u, y, r, d, detail > 2 ? 12 : 7, r * 0.42, SHADE);
  if (detail > 2) fbox(out, 'trim', F, u - 0.12, u + 0.12, y - r - 0.2, y - r + 0.14, 0, d + 0.1, PALE, { bottom: true });
}

/** A cartouche standing on a parapet. */
function shell(out, F, u, y, h, d, detail) {
  if (detail < 2) return;
  const p = F.P(u, 0, d);
  if (detail < 3) return lathe(out, 'trim', [p[0], p[2]], [[y, h * 0.34, h * 0.34], [y + h, h * 0.2, h * 0.2]], 4, SHADE);
  const n = 8;
  const turned = Math.abs(F.P(1, 0, 0)[0] - F.P(0, 0, 0)[0]) > 0.5;
  lathe(out, 'trim', [p[0], p[2]], [[y, h * 0.3, h * 0.3], [y + h * 0.2, h * 0.24, h * 0.24], [y + h * 0.55, turned ? h * 0.42 : h * 0.2, turned ? h * 0.2 : h * 0.42], [y + h, h * 0.12, h * 0.12]], n, SHADE);
}

/** A balcony before a window: slab, brackets, balustrade. */
function balcony(out, F, a, b, reach, detail, { brackets = [] } = {}) {
  if (detail < 2) return fbox(out, 'trim', F, a, b, 9.45, 11, 0, reach, PALE, { bottom: true });
  fbox(out, 'trim', F, a, b, 9.45, BALCONY + 0.02, 0, reach, PALE, { bottom: true });
  balustrade(out, F, a, b, BALCONY, 11, reach - 0.08, detail, { pier: 3.4, thick: 0.3, step: 0.5 });
  for (const u of [a + 0.15, b - 0.15]) fbox(out, 'trim', F, u - 0.12, u + 0.12, BALCONY, 11, 0, reach - 0.4, PALE);
  for (const u of detail > 2 ? brackets : []) {
    fbox(out, 'trim', F, u - 0.22, u + 0.22, 8.9, 9.45, 0, reach * 0.8, SHADE, { bottom: true });
    fbox(out, 'trim', F, u - 0.18, u + 0.18, 8.1, 8.9, 0, reach * 0.4, SHADE, { bottom: true });
  }
}

/** The balustrade over the cornice with solid ends. */
function attic(out, F, a, b, detail, d = 0.1) {
  if (detail < 2) return fbox(out, 'stone', F, a, b, TOP - 0.02, ATTIC, d - 0.6, d, STONE);
  fbox(out, 'stone', F, a, b, TOP - 0.02, 22.1, d - 0.6, d, STONE);
  for (const [p, q] of [[a, a + 2], [b - 2, b]]) {
    fbox(out, 'stone', F, p, q, 22.08, ATTIC - 0.2, d - 0.7, d + 0.06, STONE);
    fbox(out, 'trim', F, p - 0.1, q + 0.1, ATTIC - 0.22, ATTIC + 0.12, d - 0.8, d + 0.16, PALE, { bottom: true });
  }
  if (b - a > 5) balustrade(out, F, a + 2, b - 2, 22.08, ATTIC, d, detail, { pier: 4 });
  else fbox(out, 'stone', F, a + 2, b - 2, 22.08, ATTIC, d - 0.55, d - 0.05, PALE);
}

/** A pavilion of the flanks: three arched windows, three with gables over a balcony, three small ones. */
function pavilion(out, s, z0, z1, detail, { bays = 3.55 } = {}) {
  const F = flankOf(s, 22),
    [a, b] = along(s, z0, z1),
    c = (a + b) / 2;
  belts(out, F, a, b, detail, { ends: 1 });
  const low = range(3).map((i) => ({ u: c + (i - 1) * bays, low: 3.3, half: 0.88, top: 7.9, round: true }));
  for (const w of low) win(out, F, { ...w, frame: 0.3, bars: [2, 3], key: detail > 2 }, detail);
  joints(out, F, a, b, 2.3, 9.3, detail, { openings: low });
  for (const w of range(3)) {
    const u = c + (w - 1) * bays;
    win(out, F, { u, low: 10.2, half: 0.82, top: 14.2, frame: 0.28, bars: [1, 3], head: w === 1 ? 'curve' : 'pediment' }, detail);
    win(out, F, { u, low: 16.9, half: 0.72, top: 17.9, frame: 0.2, bars: [1, 0] }, detail);
    if (detail > 2) fbox(out, 'trim', F, u - 0.2, u + 0.2, 18.15, 18.55, 0, 0.24, SHADE, { bottom: true });
  }
  if (detail > 0) balcony(out, F, c - 5.1, c + 5.1, 1.15, detail, { brackets: range(4).map((i) => c - 4.8 + i * 3.2) });
  for (const [p, q] of [[a, a + 1.5], [b - 1.5, b]]) pier(out, F, p, q, BALCONY, 18.75, detail);
  attic(out, F, a, b, detail);
}

/** The open loggias between the pavilions: piers with steps below, twin columns and arches above. */
function loggia(out, s, detail) {
  const X = 21.2,
    F = flankOf(s, X),
    [a, b] = along(s, -1.3, 18.9),
    n = 5,
    w = (b - a) / n,
    deep = -4;
  const B = flankOf(s, X + deep);
  const bays = range(n).map((i) => a + w * (i + 0.5));
  // Steps, floors, ceiling and what stands over the arches.
  flight(out, 'plain', F, a, b, 0, 2.35, deep + 1.6, 1.2, [1, 1, 3, 8][detail], STEP, -2);
  fbox(out, 'plain', F, a, b, -2, 2.35, deep, deep + 1.6, STEP);
  fbox(out, 'stone', F, a, b, 9.1, BALCONY, deep, 0, STONE, { bottom: true });
  fbox(out, 'stone', F, a, b, 18.4, 20.4, deep, -0.02, STONE, { bottom: true });
  if (detail > 1) course(out, F, a, b, 9.3, BALCONY, 0.26);
  if (detail > 2) course(out, F, a, b, 18.75, ARCHI, 0.16);
  crowning(out, F, a, b, detail);
  fbox(out, 'stone', F, a, b, TOP - 0.02, 22, -0.5, 0.05, STONE);
  for (const i of range(n + 1)) shell(out, F, a + w * Math.min(n - 0.15, Math.max(0.15, i)), 22, 1.2, -0.22, detail);
  // Piers.
  for (const i of range(n + 1)) {
    const half = i % n ? 0.8 : 0.45,
      u = i === 0 ? a + half : i === n ? b - half : a + w * i;
    if (detail > 1) fbox(out, 'plain', F, u - half - 0.12, u + half + 0.12, -2, 2.6, -1.5, 0.16, GRANITE);
    fbox(out, 'stone', F, u - half, u + half, detail > 1 ? 2.58 : -2, 9.2, -1.4, 0, STONE);
    const m = detail > 2 ? 9 : 0,
      h = 6.4 / 9;
    if (detail === 2) joints(out, F, u - half, u + half, 2.7, 9.1, 2);
    for (const c of range(m)) fbox(out, 'stone', F, u - half - 0.09, u + half + 0.09, 2.72 + c * h, 2.72 + (c + 0.82) * h, -1.48, 0.09, STONE, { bottom: true });
  }
  // The doors and windows behind.
  for (const u of bays) {
    if (detail > 1) win(out, B, { u, low: 2.35, half: 1, top: 6.9, round: true, frame: 0.25, bars: [2, 3], sill: false, glass: IRON }, detail);
    win(out, B, { u, low: BALCONY, half: 0.95, top: 14.6, frame: 0.25, bars: [1, 3], sill: false }, detail);
  }
  // First floor: balustrade, twin columns, arches.
  balustrade(out, F, a, b, BALCONY, 11, 0.05, detail, { pier: w, thick: 0.34, step: 0.55 });
  const spring = 16;
  for (const i of range(n + 1)) {
    const u = a + w * i,
      lo = Math.max(a, u - 0.95),
      hi = Math.min(b, u + 0.95);
    if (detail > 1) fbox(out, 'trim', F, lo, hi, BALCONY, 11.15, -1.05, 0.12, PALE);
    if (detail < 2) fbox(out, 'plain', F, lo + 0.25, hi - 0.25, 10.8, 15.9, -0.75, -0.1, PORPHYRY);
    else
      for (const v of i % n === 0 ? [u + (i ? -0.45 : 0.45)] : [u - 0.5, u + 0.5]) {
        const p = F.P(v, 0, -0.45);
        column(out, [p[0], p[2]], 0.29, 11.15, 15.3, detail > 2 ? 3 : 1, { order: 'doric', color: PORPHYRY, slot: 'plain', cap: SHADE });
      }
    if (detail > 1) fbox(out, 'stone', F, lo, hi, 15.28, spring - 0.1, -1, 0, STONE, { bottom: true });
  }
  const arches = bays.map((u) => ({ u, half: w / 2 - 0.62, spring })),
    k = [1, 1, 2, 6][detail];
  arcade(out, 'stone', F, a, b, spring - 0.1, 18.76, arches, 0, 1, k, STONE, SHADE);
  if (detail > 2) arcade(out, 'stone', flankOf(-s, -(X - 1)), -b, -a, spring - 0.1, 18.42, arches.map((v) => ({ ...v, u: -v.u })).reverse(), 0, 0.001, k, STONE);
  if (detail > 2) for (const v of arches) band(out, 'trim', F, arch({ ...v, low: spring, round: true }, k), arch({ ...v, half: v.half + 0.24, low: spring, round: true }, k), 0.06, PALE);
}

/** The flank of the stage: a blank banded wall, four windows with gables, wreaths, the frieze. */
function stageFlank(out, s, detail) {
  const F = flankOf(s, 21.4),
    [a, b] = along(s, -34.4, -16.5),
    w = (b - a) / 4;
  belts(out, F, a, b, detail, { plinth: 3.1 });
  joints(out, F, a, b, 3.1, 9.3, detail);
  for (const i of range(4)) {
    const u = a + w * (i + 0.5);
    win(out, F, { u, low: 10.6, half: 0.98, top: 14.1, frame: 0.3, bars: [1, 3], head: 'pediment' }, detail);
    if (detail > 1) win(out, F, { u, low: 1.5, half: 0.7, top: 2.4, frame: 0, bars: [0, 0], sill: false, glass: IRON, d: 0.25 }, detail);
  }
  for (const i of range(5)) wreath(out, F, a + 0.8 + ((b - a - 1.6) * i) / 4, 17, 0.62, detail);
  friezes(out, F, detail > 1 ? range(8).map((i) => a + ((b - a) * (i + 0.5)) / 8) : [], detail);
  fbox(out, 'stone', F, a, b, TOP - 0.02, 22, -0.5, 0.05, STONE);
  for (const i of range(4)) shell(out, F, a + w * (i + 0.5), 22, 1.2, -0.22, detail);
}

/** One face of a rear corner: a tall niche with a window and a balcony. */
function cornerFace(out, F, a, b, detail, door) {
  const u = (a + b) / 2;
  belts(out, F, a, b, detail, { plinth: 3.1, ends: 1 });
  const hole = { u, low: door ? 0.2 : 7, half: door ? 1.35 : 1.1, top: door ? 6.6 : 8.2, round: door };
  win(out, F, { ...hole, frame: 0.36, bars: door ? [1, 2] : [1, 0], sill: false, glass: door ? GOLD : GLASS, d: 0.26, key: door && detail > 2 }, detail);
  joints(out, F, a, b, 3.1, 9.3, detail, { openings: [hole] });
  win(out, F, { u, low: BALCONY, half: 1.55, top: 17.3, round: true, frame: 0.5, bars: [0, 0], sill: false, glass: SHADE }, detail);
  if (detail > 0) win(out, F, { u, low: BALCONY + 0.2, half: 0.86, top: 13.6, frame: 0.24, bars: [1, 3], sill: false, d: 0.16 }, detail);
  if (detail > 1) {
    pane(out, 'glass', F, arch({ u, half: 0.95, low: 15.4, spring: 15.85, round: true }, detail > 2 ? 5 : 3), 0.12, GLASS);
    fbox(out, 'trim', F, u - 0.85, u + 0.85, 14.1, 14.6, 0, 0.5, PALE, { bottom: true });
    fbox(out, 'trim', F, u - 0.4, u + 0.4, 14.58, 15.3, 0, 0.42, SHADE);
  }
  if (detail > 0) balcony(out, F, u - 2.05, u + 2.05, 1.05, detail, { brackets: [u - 1.6, u + 1.6] });
  for (const [p, q] of [[a, a + 1.7], [b - 1.7, b]]) pier(out, F, p, q, BALCONY, 18.75, detail);
  friezes(out, F, [u], detail, 0.75);
  attic(out, F, a, b, detail);
}

/** The back between the corners: five bays of tall windows under arches. */
function back(out, detail) {
  const F = rear(-42.8),
    [a, b] = [-12.2, 12.2],
    w = (b - a) / 5;
  belts(out, F, a, b, detail, { plinth: 3.1 });
  joints(out, F, a, b, 3.1, 9.3, detail, { openings: range(10).map((i) => ({ u: a + (w * (i + 0.5)) / 2, half: 0.4, low: 5, top: 7.6 })) });
  for (const i of range(5)) {
    const u = a + w * (i + 0.5);
    for (const k of [-1, 1]) {
      win(out, F, { u: u + (k * w) / 4, low: 5.2, half: 0.5, top: 7.4, frame: 0.16, bars: [0, 1] }, detail);
      win(out, F, { u: u + k * 0.92, low: 10.2, half: 0.68, top: 14.6, frame: 0.14, bars: [1, 4], sill: false }, detail);
    }
    if (detail > 1) win(out, F, { u: u - 0.8, low: 1.2, half: 0.55, top: 2.4, frame: 0, bars: [0, 0], sill: false, glass: IRON, d: 0.25 }, detail);
    win(out, F, { u, low: 15.5, half: 1.6, top: 17.3, round: true, frame: 0.26, bars: [2, 0], sill: false }, detail);
    if (i) wreath(out, F, a + w * i, 17.9, 0.4, detail);
  }
  if (detail > 1) {
    course(out, F, a, b, 14.95, 15.35, 0.3);
    for (const i of range(6)) for (const k of i % 5 ? [-0.26, 0.26] : [i ? -0.26 : 0.26]) fbox(out, 'trim', F, a + w * i + k - 0.2, a + w * i + k + 0.2, BALCONY, 14.95, 0, 0.26, PALE);
  }
  friezes(out, F, detail > 1 ? range(10).map((i) => a + (w * (i + 0.5)) / 2) : [], detail, 0.42);
  fbox(out, 'stone', F, a, b, TOP - 0.02, 22, -0.5, 0.05, STONE);
  for (const i of range(5)) shell(out, F, a + w * (i + 0.5), 22, 1.2, -0.22, detail);
}

/** The walls behind all these: plain blocks. */
function blocks(out) {
  const W = (x, y, z) => cube(out, 'stone', x, y, z, STONE);
  W([-16.7, 16.7], [-2, TOP], [33, 40.8]);
  W([-22, 22], [-2, TOP], [18.9, 33]);
  W([-17.2, 17.2], [-2, TOP], [-1.3, 18.9]);
  W([-22, 22], [-2, TOP], [-16.5, -1.3]);
  W([-21.4, 21.4], [-2, TOP], [-34.4, -16.5]);
  W([-12.2, 12.2], [-2, TOP], [-42.8, -34.4]);
  for (const s of [-1, 1]) {
    W(span(s, 12.2, 22), [-2, TOP], [-44, -34.4]);
    W(span(s, 17.2, 21.18), [20.4, TOP], [-1.3, 18.9]);
    W(span(s, 8.5, 16.7), [-2, TOP], [40.8, 42.3]);
  }
}

/** The metal roofs between the attics, the skylights beside the front. */
function decks(out, detail) {
  hip(out, 'metal', [-21.2, -1.3, 21.2, 27], TOP + 0.02, [-15.5, 1, 15.5, 22], 22.9, DECK);
  hip(out, 'metal', [-15.8, 27.4, 15.8, 40.2], 21.6, [-13, 33.6, 13, 34.2], 24.4, ROOF);
  for (const s of [-1, 1]) cube(out, 'metal', span(s, 15.3, 21), [TOP - 0.05, TOP + 0.08], [-43.4, -1.3], DECK);
  if (detail > 0) cube(out, 'metal', [-15.4, 15.4], [TOP - 0.05, TOP + 0.08], [-42.4, -36.1], DECK);
  if (detail > 1) for (const s of [-1, 1]) cube(out, 'glass', span(s, 16.6, 20.2), [21.3, 24.1], [27.2, 31.6], BLIND);
}

/** The round auditorium: its wall with round windows, the copper gutter, the ribbed cone and the lantern. */
function auditorium(out, detail) {
  const n = [10, 16, 24, 48][detail];
  if (detail < 2) lathe(out, 'stone', HALL, [[TOP - 0.1, 15.5, 15.5], [28.6, 15.5, 15.5], [28.7, 16.5, 16.5], [29.2, 16.5, 16.5]], n, STONE, { capTop: false });
  else lathe(out, 'stone', HALL, [[TOP - 0.1, 15.5, 15.5], [28.9, 15.5, 15.5]], n, STONE, { capTop: false });
  if (detail > 2) lathe(out, 'trim', HALL, [[22.6, 15.5, 15.5], [22.6, 15.75, 15.75], [23, 15.75, 15.75], [23.05, 15.5, 15.5]], n, PALE, { capTop: false });
  if (detail > 1) lathe(out, 'trim', HALL, [[27.3, 15.5, 15.5], [27.7, 15.85, 15.85], [28.2, 15.9, 15.9], [28.7, 16.5, 16.5], [29.2, 16.5, 16.5]], n, PALE);
  lathe(out, 'metal', HALL, [[29.18, 16.05, 16.05], [30.5, 16.2, 16.2], [30.7, 15.5, 15.5]].slice(0, detail > 2 ? 3 : 2), n, COPPER);
  lathe(out, 'metal', HALL, detail > 2 ? [[30.68, 15.6, 15.6], [31.3, 15, 15], [35.2, 7.8, 7.8], [38, 2.3, 2.3]] : detail ? [[30.5, 15.9, 15.9], [38, 2.3, 2.3]] : [[30.5, 15.9, 15.9], [40.5, 0, 0]], n, ROOF, { capTop: false });
  const face = (q, r) => facade([HALL[0] + Math.sin(q) * r, HALL[1] + Math.cos(q) * r], [Math.cos(q), -Math.sin(q)]);
  if (detail > 1) {
    const m = 24,
      k = detail > 2 ? 14 : 6;
    for (const i of range(m)) {
      const q = (i / m) * TAU;
      if (Math.cos(q) * 15.5 + 0.5 < -9.6) continue;
      const F = face(q, 15.46);
      fan(out, 'glass', range(k).map((j) => F.P(0.72 * Math.cos((j / k) * TAU), 25.3 + 0.72 * Math.sin((j / k) * TAU), 0.1)), GLASS);
      ring(out, F, 0, 25.3, 0.95, 0.16, k, 0.46, PALE);
      if (detail > 2) fbox(out, 'trim', face(q + TAU / m / 2, 15.46), -0.42, 0.42, 23, 27.3, 0, 0.2, PALE);
    }
  }
  if (detail > 2) {
    for (const i of range(48)) {
      const q = ((i + 0.5) / 48) * TAU;
      if (Math.cos(q) < -0.72) continue;
      const at = (r, y, w, up) => [HALL[0] + Math.sin(q) * r + Math.cos(q) * w, y + up, HALL[1] + Math.cos(q) * r - Math.sin(q) * w];
      for (const [r, y, R, Y] of [[15, 31.3, 7.8, 35.2], [7.8, 35.2, 2.4, 37.95]]) {
        const e = 0.07;
        quad4(out, 'metal', at(r, y, -e, 0.13), at(r, y, e, 0.13), at(R, Y, e, 0.13), at(R, Y, -e, 0.13), DECK);
        quad4(out, 'metal', at(r, y, -e, -0.03), at(r, y, -e, 0.13), at(R, Y, -e, 0.13), at(R, Y, -e, -0.03), DECK);
        quad4(out, 'metal', at(r, y, e, 0.13), at(r, y, e, -0.03), at(R, Y, e, -0.03), at(R, Y, e, 0.13), DECK);
      }
      fbox(out, 'metal', face(q, 16.1), -0.3, 0.3, 29.7, 30.9, -0.1, 0.22, COPPER, { bottom: true });
    }
  }
  // The lantern.
  if (!detail) return;
  const k = [6, 8, 12, 20][detail];
  lathe(out, 'plain', HALL, detail > 1 ? [[37.6, 2.3, 2.3], [38.2, 2.35, 2.35], [38.25, 2, 2], [39.5, 2, 2]] : [[37.6, 2.2, 2.2], [39.5, 2.2, 2.2]], k, detail > 1 ? IRON : COPPER);
  if (detail > 2) for (const i of range(12)) fbox(out, 'metal', face((i / 12) * TAU, 2), -0.12, 0.12, 38.2, 39.5, -0.1, 0.14, COPPER);
  lathe(out, 'metal', HALL, detail > 1 ? [[39.48, 2.75, 2.75], [39.8, 2.8, 2.8], [40.9, 0.5, 0.5], [41.2, 0.18, 0.18]] : [[39.48, 2.8, 2.8], [41.1, 0.3, 0.3]], k, COPPER, { capBottom: true });
  lathe(out, 'plain', HALL, [[41.1, 0.09, 0.09], [46.5, 0.03, 0.03]], [3, 3, 4, 6][detail], IRON);
}

/** A lyre on its pedestal. */
function lyre(out, z, detail) {
  const y = 38.2;
  if (!detail) return cube(out, 'trim', [-0.8, 0.8], [y - 1.6, y + 5.4], [z - 0.5, z + 0.5], SHADE);
  cube(out, 'trim', [-0.95, 0.95], [y - 1.6, y + 1.3], [z - 0.8, z + 0.8], PALE);
  if (detail < 2) return lathe(out, 'trim', [0, z], [[y + 1.2, 0.8, 0.5], [y + 6.4, 0.8, 0.3]], 4, SHADE);
  cube(out, 'trim', [-1.2, 1.2], [y + 1.28, y + 1.6], [z - 1.05, z + 1.05], PALE);
  lathe(out, 'trim', [0, z], [[y + 1.58, 0.75, 0.65], [y + 2.3, 0.5, 0.45], [y + 2.9, 0.65, 0.5], [y + 3.3, 0.2, 0.2]], detail > 2 ? 10 : 6, SHADE);
  const F = front(z);
  const side = [[0.2, 3.1], [0.75, 3.5], [0.85, 4.1], [0.5, 4.8], [0.5, 5.5], [0.85, 6]];
  for (const s of [-1, 1]) for (let i = 0; i + 1 < side.length; i++) limb(out, 'trim', F.P(s * side[i][0], y + side[i][1], 0), F.P(s * side[i + 1][0], y + side[i + 1][1], 0), 0.2, 0.18, detail > 2 ? 6 : 3, SHADE, detail > 2 ? 3 : 0);
  limb(out, 'trim', F.P(-0.7, y + 5.4, 0), F.P(0.7, y + 5.4, 0), 0.12, 0.12, 4, SHADE);
  if (detail > 2) for (const u of [-0.24, 0, 0.24]) limb(out, 'trim', F.P(u, y + 3.2, 0), F.P(u, y + 5.4, 0), 0.04, 0.04, 3, SHADE, 0);
  ball(out, 'trim', [0, y + 6.1, z], [0.28, 0.42, 0.22], detail > 2 ? 8 : 5, detail > 2 ? 6 : 4, SHADE);
}

/** The stage house: high walls, a gable at both ends, lyres on the ridge, masks on the corner pylons. */
function stage(out, detail) {
  const X = 15.4,
    [z0, z1] = [-36.2, -10.7],
    [eave, ridge] = [29.9, 38];
  cube(out, 'stone', [-X, X], [TOP - 0.1, eave], [z0, z1], STONE);
  for (const s of [-1, 1]) {
    const p = [[s * (X + 0.2), eave, z1 - 0.4], [s * (X + 0.2), eave, z0 + 0.4], [0, ridge, z0 + 0.4], [0, ridge, z1 - 0.4]];
    quad4(out, 'metal', ...(s > 0 ? p : p.reverse()), ROOF);
    const F = flankOf(s, X),
      [a, b] = along(s, z0 + 2.6, z1 - 2.6);
    if (detail > 1) course(out, F, a, b, 26.4, 26.7, 0.3);
    if (detail > 0) cornice(out, F, a, b, 28.8, 29.9, 0.7, detail, { blocks: 0.8 });
    fbox(out, 'stone', F, a, b, 29.88, 30.6, -0.4, detail ? 0.05 : 0.5, STONE);
    for (const i of range(detail ? 5 : 0)) {
      const u = a + ((b - a) * (i + 0.5)) / 5;
      win(out, F, { u, low: 27.2, half: 0.95, top: 28, frame: 0.2, bars: [1, 0] }, detail);
      shell(out, F, u, 30.6, 1.1, -0.18, detail);
      if (i && detail > 2) wreath(out, F, u - (b - a) / 10, 27.6, 0.42, detail);
      if (detail > 2) flat(out, 'trim', F, u - 1.6, u + 1.6, 23.6, 25.6, 0.05, PALE);
    }
    for (const z of [z0 + 1.3, z1 - 1.3]) {
      const c = s * (X - 0.9);
      const sq = (r, y, Y, color) => cube(out, 'trim', [c - r, c + r], [y, Y], [z - r, z + r], color, { bottom: true });
      sq(1.45, TOP - 0.1, detail ? 30.4 : 33, STONE);
      if (detail > 0) sq(1.7, 30.38, 30.8, PALE);
      if (detail > 1) sq(1.1, 30.78, detail > 2 ? 31.7 : 32.2, PALE);
      if (detail > 2) sq(0.85, 31.68, 32.2, PALE);
      if (!detail) continue;
      if (detail < 2) lathe(out, 'trim', [c, z], [[30.7, 0.9, 0.9], [33.8, 0.5, 0.5]], 4, SHADE);
      else ball(out, 'trim', [c, 32.7, z], [0.8, 1.2, 0.8], detail > 2 ? 10 : 5, detail > 2 ? 7 : 4, SHADE);
    }
  }
  for (const F of [front(z1), rear(z0)]) {
    const w = X - 2.4,
      y = eave + 1.2,
      rise = ridge + 0.6 - y;
    fbox(out, 'stone', F, -w, w, eave - 0.1, y + 0.02, -0.6, 0, STONE);
    pediment(out, F, 0, w, y, rise, { d: 0, out: 0.8, back: -0.6, h: 0.62, field: STONE }, detail);
    cornice(out, F, -w, w, 28.8, 29.9, 0.5, detail, { blocks: 0 });
    if (detail < 3) continue;
    const m = 9;
    for (const s of [-1, 1]) for (const i of range(m)) {
      const t = (i + 0.5) / m,
        u = s * w * (1 - t);
      fbox(out, 'trim', F, u - 0.22, u + 0.22, y + rise * t + 0.5, y + rise * t + 1.15, -0.4, 0.3, SHADE);
    }
    flat(out, 'trim', F, -3.4, 3.4, 31.6, 33.4, 0.05, PALE);
    ring(out, F, 0, 35, 0.8, 0.12, 14, 0.4, PALE);
  }
  for (const z of [z0 + 0.2, z1 - 0.2]) lyre(out, z, detail);
}

/** A column in bands on a square foot. */
function banded(out, x, z, r, y, Y, detail) {
  if (detail < 2) return cube(out, 'trim', [x - r, x + r], [y, Y], [z - r, z + r], LOW);
  cube(out, 'trim', [x - r * 1.35, x + r * 1.35], [y, y + 1.05], [z - r * 1.35, z + r * 1.35], LOW);
  if (detail < 3) return lathe(out, 'trim', [x, z], [[y + 1, r, r], [Y, r * 0.95, r * 0.95]], [4, 4, 7][detail], LOW, { capTop: false });
  const n = 4,
    h = (Y - y - 1.5) / n,
    layers = [];
  for (const i of range(n)) {
    const c = y + 1.05 + i * h;
    layers.push([c, r * 0.9, r * 0.9], [c + h * 0.42, r * 0.9, r * 0.9], [c + h * 0.42, r * 1.08, r * 1.08], [c + h, r * 1.08, r * 1.08]);
  }
  lathe(out, 'trim', [x, z], layers, 12, LOW, { capTop: false });
  cube(out, 'trim', [x - r * 1.3, x + r * 1.3], [Y - 0.45, Y], [z - r * 1.3, z + r * 1.3], PALE, { bottom: true });
}

/** A bronze figure sitting on a stone, h its height if it stood. */
function sitting(out, [x, z], y, h, heading, detail) {
  lathe(out, 'plain', [x, z - 0.1], [[y, h * 0.26, h * 0.24], [y + h * 0.27, h * 0.22, h * 0.2]], [4, 4, 5, 8][detail], BRONZE);
  if (detail < 3) return lathe(out, 'plain', [x, z], [[y + h * 0.22, h * 0.24, h * 0.26], [y + h * 0.36, h * 0.13, h * 0.14], [y + h * 0.62, h * 0.15, h * 0.1], [y + h * 0.72, h * 0.06, h * 0.06], [y + h * 0.84, h * 0.05, h * 0.05]], detail > 1 ? 5 : 3, BRONZE);
  man(out, 'plain', stand([x, z], y + h * 0.02, h, heading), { hip: [0, 0.3, -0.04], neck: [0, 0.64, 0], lf: [-0.09, 0, 0.26], lk: [-0.09, 0.29, 0.22], rf: [0.09, 0.04, 0.22], rk: [0.09, 0.31, 0.24], le: [-0.18, 0.44, 0.08], lh: [-0.12, 0.38, 0.22], re: [0.19, 0.46, 0.06], rh: [0.13, 0.56, 0.2] }, BRONZE, detail, { coat: 0.14 });
}

/** Muses in bronze: one standing with an arm raised, two sitting. */
function group(out, x, z, y, detail, turn) {
  if (detail < 2) return lathe(out, 'plain', [x, z], [[y - 1.2, 1.7, 0.9], [y + 1.2, 1.2, 0.7], [y + 1.6, 0.5, 0.5], [y + 5, 0.2, 0.2]], 4, BRONZE);
  cube(out, 'plain', [x - 0.7, x + 0.7], [y - 0.05, y + 0.3], [z - 0.6, z + 0.6], BRONZE);
  if (detail < 3) {
    lathe(out, 'plain', [x, z], [[y + 0.28, 0.6, 0.55], [y + 2.2, 0.36, 0.32], [y + 3.3, 0.52, 0.34], [y + 3.7, 0.18, 0.18], [y + 4.2, 0.24, 0.24]], 6, BRONZE);
    limb(out, 'plain', [x - 0.4, y + 3.4, z], [x - 0.95, y + 5.2, z + 0.3], 0.18, 0.1, 4, BRONZE);
  } else man(out, 'plain', stand([x, z], y + 0.28, 4.1, turn * 12), { re: [0.2, 0.98, 0.06], rh: [0.24, 1.2, 0.1], le: [-0.2, 0.66, 0.02], lh: [-0.2, 0.52, 0.12] }, BRONZE, detail, { robe: 0.8 });
  for (const s of [-1, 1]) sitting(out, [x + s * 1.75, z + 0.1], y - 1.62, 2.9, s * 25, detail);
}

/** A corner pavilion of the front, centre c: banded columns and atlantes below, porphyry columns above, a broken gable with a bronze group. */
function herald(out, s, detail) {
  const c = s * 12.6,
    F = front(42.3),
    at = (u) => c + u;
  win(out, F, { u: c, low: PORTAL, half: 1.05, top: 7.3, round: true, frame: 0.42, bars: [2, 3], sill: false, glass: IRON, bar: GOLD, key: detail > 2 }, detail);
  joints(out, F, at(-4.1), at(4.1), PORTAL, 9.2, detail, { openings: [{ u: c, half: 1.1, low: 2, top: 7.3, round: true }] });
  for (const u of [-3.35, 3.35]) banded(out, at(u), 43.3, 0.52, PORTAL, 9.2, detail);
  for (const u of [-2.05, 2.05]) {
    if (detail < 2) { cube(out, 'trim', [at(u) - 0.45, at(u) + 0.45], [PORTAL, 9.2], [42.3, 43.2], LOW); continue; }
    cube(out, 'trim', [at(u) - 0.5, at(u) + 0.5], [PORTAL, 4.4], [42.3, 43.5], LOW);
    if (detail < 3) lathe(out, 'trim', [at(u), 42.9], [[4.38, 0.42, 0.4], [6.6, 0.34, 0.34], [8, 0.55, 0.4], [9.2, 0.3, 0.3]], 6, PALE);
    else {
      man(out, 'trim', stand([at(u), 42.95], 4.38, 4.5, 0), { re: [0.17, 0.86, 0.06], rh: [0.1, 1, -0.02], le: [-0.17, 0.86, 0.06], lh: [-0.1, 1, -0.02], hip: [0, 0.48, 0.04] }, PALE, detail, { coat: 0.2 });
      cube(out, 'trim', [at(u) - 0.5, at(u) + 0.5], [8.8, 9.2], [42.3, 43.5], PALE, { bottom: true });
    }
  }
  // The balcony.
  cube(out, 'trim', [at(-4.25), at(4.25)], [9.18, BALCONY], [42.3, 44.1], PALE, { bottom: true });
  balustrade(out, front(44), at(-4.15), at(4.15), BALCONY, 11, 0, detail, { pier: 4.2, step: 0.5 });
  if (detail > 1) for (const u of [-4, 4]) cube(out, 'trim', [at(u) - 0.17, at(u) + 0.17], [BALCONY, 11], [42.3, 43.6], PALE);
  // The tall window with its own small columns.
  win(out, F, { u: c, low: BALCONY, half: 1.42, top: 16.5, round: true, frame: 0, bars: [3, 4], sill: false }, detail);
  const k = [2, 2, 4, 8][detail];
  if (detail > 1) {
    archivolt(out, F, c, 1.55, 2.25, 15.08, 0.3, k);
    for (const u of [-1.9, 1.9]) {
      const p = F.P(at(u), 0, 0.3);
      column(out, [p[0], p[2]], 0.26, BALCONY, 14.6, detail > 2 ? 3 : 1, { order: 'doric', color: PORPHYRY, slot: 'plain', cap: SHADE });
      fbox(out, 'trim', F, at(u) - 0.36, at(u) + 0.36, 14.58, 15.07, -0.05, 0.62, PALE, { bottom: true });
    }
    // Shell and reclining figures over the arch.
    fbox(out, 'trim', F, c - 0.75, c + 0.75, 17.2, 18.7, 0, 0.62, SHADE, { bottom: true });
    if (detail > 2) for (const q of [-1, 1]) {
      limb(out, 'trim', F.P(c + q * 1.15, 18.05, 0.2), F.P(c + q * 1.75, 17.35, 0.2), 0.26, 0.3, 6, PALE);
      limb(out, 'trim', F.P(c + q * 1.75, 17.35, 0.2), F.P(c + q * 2.35, 16.5, 0.18), 0.26, 0.14, 6, PALE);
      limb(out, 'trim', F.P(c + q * 1.3, 18, 0.25), F.P(c + q * 1.95, 18.25, 0.2), 0.12, 0.09, 5, PALE);
      ball(out, 'trim', F.P(c + q * 1.22, 18.42, 0.28), [0.2, 0.24, 0.2], 7, 5, PALE);
    }
  }
  // Porphyry columns, entablature with its panel.
  for (const u of [-3.35, 3.35]) {
    cube(out, 'trim', [at(u) - 0.8, at(u) + 0.8], [BALCONY, 11.4], [42.3, 43.98], PALE);
    column(out, [at(u), 43.25], 0.52, 11.38, ARCHI, [0, 1, 1, 3][detail], { order: 'corinthian', color: PORPHYRY, slot: 'plain', cap: BRONZE });
  }
  const E = front(43.75);
  cube(out, 'stone', [at(-4.1), at(4.1)], [ARCHI - 0.02, 20.4], [42.3, 43.75], STONE, { bottom: true });
  if (detail > 1) for (const u of [-3.35, 3.35]) fbox(out, 'trim', E, at(u) - 0.72, at(u) + 0.72, ARCHI, 20.3, 0, 0.22, PALE, { bottom: true });
  if (detail > 2) letters(out, E, s < 0 ? 'MVSICA' : 'DRAMA', c - 1.5, c + 1.5, 19.35, 0.56, 0.05, IRON);
  cornice(out, E, at(-4.15), at(4.15), 20.2, TOP, 1, detail, { blocks: 0.72, ends: 1 });
  if (detail > 1) for (const q of [-1, 1]) cornice(out, facade([c + q * 4.12, 42.3], [0, -q]), ...(q > 0 ? [-1.45, 0] : [0, 1.45]), 20.2, TOP, 1, detail, { blocks: 0.72 });
  if (detail > 1) cube(out, 'stone', [at(-4.15), at(4.15)], [TOP - 0.02, 21.75], [41, 44], PALE);
  // The broken gable.
  const n = [2, 2, 4, 8][detail];
  for (const q of [-1, 1]) {
    const pts = range(n + 1).map((i) => {
      const t = (i / n) * 1.35;
      return [at(q * (2.2 + 2.6 * Math.cos(t))), 21.75 + 2.2 * Math.sin(t)];
    });
    const row = q > 0 ? pts.slice().reverse() : pts;
    plate(out, 'trim', E, row, TOP, -0.9, 0.35, STONE);
    if (detail > 1) mould(out, 'trim', E, row, 0.34, -0.9, 1, PALE);
    cube(out, 'stone', [at(q * 2.4) - 1.1, at(q * 2.4) + 1.1], [21.35, 23.7], [41.2, 43], STONE);
    if (detail > 1) cube(out, 'trim', [at(q * 2.4) - 1.25, at(q * 2.4) + 1.25], [23.68, 24], [41.05, 43.15], PALE, { bottom: true });
  }
  const crown = arc(c, 23.9, 1.55, 1.4, 180, 0, [2, 4, 6, 12][detail]);
  plate(out, 'stone', E, crown, TOP, -2, 0.3, STONE);
  if (detail > 1) {
    mould(out, 'trim', E, crown, 0.3, -2, 0.75, PALE);
    const m = detail > 2 ? 16 : 8,
      oval = (r, d) => range(m).map((i) => E.P(c + 0.72 * r * Math.cos((i / m) * TAU), 23.3 + r * Math.sin((i / m) * TAU), d));
    fan(out, 'plain', oval(0.85, 0.42), BRONZE);
    const [i0, o0] = [oval(0.85, 0.52), oval(1.3, 0.52)];
    for (const i of range(m)) quad4(out, 'trim', i0[i], o0[i], o0[(i + 1) % m], i0[(i + 1) % m], PALE);
  }
  cube(out, 'trim', [c - 0.95, c + 0.95], [25.2, 25.62], [42, 43.6], PALE);
  group(out, c, 42.8, 25.6, detail, s);
}

/** A round arch moulding between two radii, standing out from the wall. */
function archivolt(out, F, u, r, R, spring, d, k) {
  const o = arch({ u, half: r, low: spring - 0.03, spring, round: true }, k),
    w = arch({ u, half: R, low: spring - 0.03, spring, round: true }, k);
  band(out, 'trim', F, o, w, d, PALE);
  reveal(out, 'trim', F, w, w, 0, d, PALE);
  reveal(out, 'trim', F, o, o, d, 0.02, SHADE);
}

/** The middle of the front: three doors behind banded columns, the long balcony, three great windows, the name. */
function middle(out, detail) {
  const F = front(40.8),
    X = 8.35;
  const doors = [-5.35, 0, 5.35].map((u) => ({ u, low: PORTAL, half: 1.08, top: 7.3, round: true }));
  for (const w of doors) win(out, F, { ...w, frame: 0.4, bars: [2, 3], sill: false, glass: IRON, bar: GOLD, key: detail > 2 }, detail);
  joints(out, F, -X, X, PORTAL, 9.2, detail, { openings: doors });
  for (const u of detail > 1 ? [-7.6, -3.6, -2, 2, 3.6, 7.6] : [-7.6, -2.8, 2.8, 7.6]) banded(out, u, 41.95, 0.46, PORTAL, 9.2, detail);
  cube(out, 'trim', [-X, X], [9.18, BALCONY], [40.8, 42.75], PALE, { bottom: true });
  balustrade(out, front(42.65), -X, X, BALCONY, 11, 0, detail, { pier: 2.7, step: 0.5 });
  for (const u of [-5.35, 0, 5.35]) {
    win(out, F, { u, low: BALCONY, half: 1.45, top: 16.65, round: true, frame: 0, bars: [3, 4], sill: false }, detail);
    if (detail > 1) archivolt(out, F, u, 1.55, 2.2, 15.2, 0.24, detail > 2 ? 8 : 4);
  }
  if (detail > 1) {
    for (const u of [-7.2, -3.55, -1.85, 1.85, 3.55, 7.2]) {
      const p = F.P(u, 0, 0.3);
      column(out, [p[0], p[2]], 0.28, BALCONY, 14.75, detail > 2 ? 3 : 1, { order: 'doric', color: PORPHYRY, slot: 'plain', cap: SHADE });
      fbox(out, 'trim', F, u - 0.38, u + 0.38, 14.73, 15.17, -0.05, 0.64, PALE, { bottom: true });
    }
    for (const u of [-2.7, 2.7]) {
      fan(out, 'plain', range(10).map((i) => F.P(u + 0.42 * Math.cos((i / 10) * TAU), 17.7 + 0.5 * Math.sin((i / 10) * TAU), 0.26)), GOLD);
      ring(out, F, u, 17.7, 0.62, 0.3, 12, 0.34, PALE);
    }
  }
  if (detail > 0) course(out, F, -X, X, 18.7, ARCHI, 0.18);
  if (detail > 2) letters(out, F, 'THEATRO MVNICIPAL', -5.6, 5.6, 19.25, 0.66, 0.06, IRON);
  cornice(out, F, -X, X, 20.2, TOP, 1.3, detail, { blocks: 0.72 });
  const G = front(41.4);
  fbox(out, 'stone', G, -X, X, TOP - 0.02, 22.1, -0.7, 0, STONE);
  balustrade(out, G, -X, X, 22.08, ATTIC, -0.05, detail, { pier: 2.75, step: 0.5 });
  for (const u of [-2.75, 2.75]) {
    fbox(out, 'trim', G, u - 0.85, u + 0.85, TOP, ATTIC + 0.25, -0.95, 0.15, PALE);
    sitting(out, [u, 41], ATTIC + 0.25, 2.9, u * 6, Math.max(1, detail));
  }
}

/** The carriage porch: open to the front and to the back, its outer side closed. */
function porch(out, s, detail) {
  const mid = s * 24.75,
    k = [2, 3, 5, 9][detail],
    [p0, p1] = span(s, 21.2, 27.3);
  for (const [Z, q] of [[39.3, 1], [33, -1]]) {
    const G = q > 0 ? front(Z) : rear(Z),
      H = q > 0 ? rear(Z - 0.9) : front(Z + 0.9);
    const [a, b] = q > 0 ? [p0, p1] : [-p1, -p0];
    const v = { u: q * mid, half: 1.65, spring: 5.6 };
    arcade(out, 'trim', G, a, b, -2, 9.3, [v], 0, 0.9, k, LOW, SHADE);
    if (detail > 1) arcade(out, 'trim', H, -b, -a, -2, 8.22, [{ ...v, u: -v.u }], 0, 0.001, k, LOW);
    if (detail < 2) continue;
    joints(out, G, a, b, 1.4, 9.2, detail, { openings: [{ ...v, low: -3, top: 7.25, round: true }] });
    band(out, 'trim', G, arch({ ...v, low: 5.5, round: true }, k), arch({ ...v, half: 2.05, low: 5.5, round: true }, k), 0.1, PALE);
  }
  const O = flankOf(s, 27.3),
    [a, b] = along(s, 33, 39.3);
  fbox(out, 'trim', O, a, b, -2, 9.3, -0.8, 0, LOW);
  joints(out, O, a, b, 1.4, 9.2, detail, { openings: [{ u: (a + b) / 2, half: 1, low: 2.4, top: 6.8, round: true }] });
  if (detail > 1) fbox(out, 'plain', O, a, b, -2, 1.35, 0, 0.14, GRANITE);
  if (detail > 1) win(out, O, { u: (a + b) / 2, low: 2.6, half: 0.95, top: 6.8, round: true, frame: 0.3, bars: [0, 0], glass: SHADE }, detail);
  cube(out, 'trim', span(s, 21.2, 26.55), [8.2, 9.3], [33.9, 38.4], PALE, { bottom: true });
  cube(out, 'plain', span(s, 21.2, 26.5), [-2, 0.12], [33, 39.3], STEP);
}

/** One side of the front: the gate, the porch and the terrace over them, the walls standing back. */
function wing(out, s, detail) {
  const S = (a, b) => span(s, a, b);
  const F = front(40.4);
  cube(out, 'trim', S(16.7, 21.2), [-2, 9.3], [33, 40.4], LOW);
  const [g0, g1] = S(17.4, 20.2),
    m = detail > 2 ? 7 : 3;
  fbox(out, 'glass', F, g0, g1, PORTAL, 8.6, -0.05, 0.04, IRON);
  if (detail > 1) {
    for (const i of range(m)) flat(out, 'plain', F, g0 + ((g1 - g0) * (i + 0.5)) / m - 0.05, g0 + ((g1 - g0) * (i + 0.5)) / m + 0.05, PORTAL, 8.5, 0.08, GOLD);
    for (const y of [3.8, 6.6]) flat(out, 'plain', F, g0, g1, y - 0.06, y + 0.06, 0.1, GOLD);
  }
  flight(out, 'plain', F, ...S(17.2, 20.9), 0, PORTAL, 0, 3.4, [1, 1, 3, 9][detail], STEP, -2);
  // The pier with a seated bronze figure.
  cube(out, 'trim', S(20.9, 23.05), [-2, 11.7], [38.9, 41.1], LOW);
  if (detail > 1) cube(out, 'plain', S(20.8, 23.15), [-2, 1.4], [38.8, 41.2], GRANITE);
  if (detail > 1) {
    cube(out, 'trim', S(20.75, 23.2), [9.3, 9.9], [38.75, 41.25], PALE, { bottom: true });
    cube(out, 'trim', S(20.75, 23.2), [11.5, 11.85], [38.75, 41.25], PALE, { bottom: true });
    joints(out, front(41.1), ...S(20.9, 23.05), 1.4, 9.3, detail);
  }
  sitting(out, [s * 21.97, 40.1], 11.8, 3.1, s * 20, Math.max(1, detail));
  porch(out, s, detail);
  // The terrace over porch and gate.
  cube(out, 'trim', S(16.7, 27.55), [9.28, BALCONY], [33, 39.55], PALE, { bottom: true });
  cube(out, 'trim', S(16.7, 21.2), [9.28, BALCONY], [39.5, 40.65], PALE, { bottom: true });
  const rail = { pier: 3.2, step: 0.5, thick: 0.34 };
  balustrade(out, front(39.45), ...S(23.1, 27.45), BALCONY, 11, 0, detail, rail);
  balustrade(out, front(40.55), ...S(16.8, 20.8), BALCONY, 11, 0, detail, rail);
  balustrade(out, flankOf(s, 27.45), ...along(s, 33.1, 39.1), BALCONY, 11, 0, detail, rail);
  balustrade(out, rear(33.05), ...(s > 0 ? [-27.4, -22.4] : [22.4, 27.4]), BALCONY, 11, 0, detail, rail);
  // The walls behind the terrace.
  const N = flankOf(s, 16.7),
    [n0, n1] = along(s, 33, 42.3);
  win(out, N, { u: -s * 36.7, low: BALCONY, half: 1.4, top: 16.4, round: true, frame: 0.5, bars: [3, 4], sill: false, key: detail > 2 }, detail);
  if (detail > 1) course(out, N, n0, n1, 18.75, ARCHI, 0.16);
  crowning(out, N, n0, n1, detail);
  pier(out, N, ...along(s, 39.6, 42.3), BALCONY, 18.75, detail);
  attic(out, N, ...along(s, 33, 41), detail);
  const K = front(33),
    [k0, k1] = S(16.7, 22);
  win(out, K, { u: s * 19.2, low: 10.1, half: 0.85, top: 14, frame: 0.3, bars: [1, 3], head: 'pediment' }, detail);
  if (detail > 1) course(out, K, k0, k1, 18.75, ARCHI, 0.16);
  crowning(out, K, k0, k1, detail);
  pier(out, K, ...S(20.8, 22), BALCONY, 18.75, detail);
  if (detail > 1) attic(out, K, k0, k1, detail);
}

/** A bronze lamp of three globes on its stone. */
function lamp(out, x, z, detail) {
  cube(out, 'plain', [x - 0.75, x + 0.75], [-2, 1.7], [z - 0.75, z + 0.75], GRANITE);
  if (detail < 2) return detail ? lathe(out, 'plain', [x, z], [[1.68, 0.3, 0.3], [12.2, 0.2, 0.2]], 3, BRONZE) : undefined;
  const n = [3, 4, 5, 10][detail];
  lathe(out, 'plain', [x, z], [[1.68, 0.62, 0.62], [2.3, 0.5, 0.5], [3.2, 0.3, 0.3], [4.6, 0.36, 0.36], [5, 0.16, 0.16], [9.6, 0.12, 0.12], [9.9, 0.3, 0.3], [10.6, 0.12, 0.12], [11.4, 0.1, 0.1]], n, BRONZE);
  const globe = (X, y) => ball(out, 'glass', [X, y, z], [0.36, 0.5, 0.36], Math.max(4, n - 2), detail > 2 ? 6 : 4, STEP);
  globe(x, 11.8);
  const F = front(z),
    arm = [[0, 9.7], [0.7, 10.3], [1.3, 10], [1.4, 9.5]];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) limb(out, 'plain', F.P(x + s * arm[i][0], arm[i][1], 0), F.P(x + s * arm[i + 1][0], arm[i + 1][1], 0), 0.08, 0.07, 4, BRONZE);
    globe(x + s * 1.4, 9.1);
  }
}

/** The great stair between its sloping cheeks. */
function stair(out, detail) {
  cube(out, 'plain', [-17.2, 17.2], [-2, PORTAL], [40.8, 44.4], STEP);
  flight(out, 'plain', front(44.4), -17.2, 17.2, 0, PORTAL, 0, 6.2, [1, 1, 6, 15][detail], STEP, -2);
  for (const s of [-1, 1]) {
    const [a, b] = along(s, 44, 51.2);
    plate(out, 'plain', flankOf(s, 18.4), s > 0 ? [[a, 0.8], [b, 3]] : [[a, 3], [b, 0.8]], -2, -1.2, 0, GRANITE);
    lamp(out, s * 17.8, 52, detail);
  }
}

function build(out, detail) {
  blocks(out);
  decks(out, detail);
  auditorium(out, detail);
  stage(out, detail);
  stair(out, detail);
  middle(out, detail);
  for (const s of [-1, 1]) {
    herald(out, s, detail);
    wing(out, s, detail);
    pavilion(out, s, 18.9, 33, detail);
    loggia(out, s, detail);
    pavilion(out, s, -16.5, -1.3, detail, { bays: 3.7 });
    stageFlank(out, s, detail);
    cornerFace(out, flankOf(s, 22), ...along(s, -44, -34.4), detail, false);
    cornerFace(out, rear(-44), ...(s > 0 ? [-22, -12.2] : [12.2, 22]), detail, true);
  }
  back(out, detail);
}

const one = (part, ...more) => (out, detail) => part(out, 1, ...more, detail);
export const parts = { blocks, decks, auditorium, stage, stair, middle, herald: one(herald), wing: one(wing), porch: one(porch), pavilion: one(pavilion, 18.9, 33), loggia: one(loggia), stageFlank: one(stageFlank), back };

/** From kilometers away: the blocks, the cone, the gabled stage house, dark openings. */
function skyline(out) {
  blocks(out);
  for (const s of [-1, 1]) {
    cube(out, 'stone', span(s, 17.2, 21.2), [15.9, 20.42], [-1.3, 18.9], STONE, { bottom: true });
    cube(out, 'stone', span(s, 17.2, 21.2), [-2, BALCONY], [-1.3, 18.9], PALE);
    cube(out, 'trim', span(s, 16.7, 27.3), [-2, 10.6], [33, 39.6], LOW);
    flat(out, 'glass', front(39.6), ...span(s, 23.1, 26.4), 0, 7, 0.03, SHADE);
    const c = s * 12.6;
    cube(out, 'stone', [c - 4.1, c + 4.1], [ARCHI, 21.8], [42.3, 44], PALE, { bottom: true });
    cube(out, 'trim', [c - 4.1, c + 4.1], [-2, 10.6], [42.3, 44], LOW);
    cube(out, 'stone', [c - 2.6, c + 2.6], [21.8, 24.6], [41.2, 43.8], STONE);
    group(out, c, 42.8, 25.6, 0, s);
    flat(out, 'glass', front(42.3), c - 1.4, c + 1.4, 10.6, 16.2, 0.03, GLASS);
    const F = flankOf(s, 22);
    for (const [z0, z1] of [[-44, -1.3], [-1.3, 33]]) fbox(out, 'trim', F, ...along(s, z0, z1), 20.4, 22.6, -0.9, 0.6, PALE, { bottom: true });
    for (const z of [-39.2, -30, -21, -9, 26]) flat(out, 'glass', F, -s * z - 1.8, -s * z + 1.8, 10.4, 14.2, 0.03, GLASS);
  }
  for (const [F, w] of [[front(40.8), 8.4], [rear(-42.8), 22]]) fbox(out, 'trim', F, -w, w, 20.4, 22.8, -0.6, 0.8, PALE, { bottom: true });
  cube(out, 'trim', [-8.4, 8.4], [-2, 10.6], [40.8, 42.6], LOW);
  for (const u of [-5.35, 0, 5.35]) flat(out, 'glass', front(40.8), u - 1.4, u + 1.4, 10.6, 16.2, 0.03, GLASS);
  cube(out, 'plain', [-17.6, 17.6], [-2, 1.6], [42.6, 48.4], STEP);
  decks(out, 0);
  auditorium(out, 0);
  stage(out, 0);
}

const OVER = ['trim', 'plain', 'metal', 'glass', 'stone'];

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

