/**
 * Palacio de los López, Asunción (Francisco Wisner, Alonso Taylor and Alejandro Ravizza, 1857-1867, finished 1894): two storeys round a
 * garden court, with open loggias of round arches above glazed ones, a porch under a balcony and a pediment in the middle, wings that end
 * in canted bays under curved gables, and over the centre a square tower with four dark spires. The bay side stands on a basement
 * storey above a terrace, reached by a double stair. Pink walls and ochre columns, as painted since about 2010.
 *
 * Frame (footprint.json, heading -28.3 degrees): +Z is the garden court towards Calle El Paraguayo Independiente (south-south-west), -Z the
 * side of the bay, +X the side of Calle Río Aquidabán, -X that of Calle Río Apa; Y = 0 is the court. The ground falls towards the bay.
 * Levels: 0 skyline … 3 closeup.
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
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const OVER = ['glass'];
const WALL = rgb('c98474'), PALE = rgb('d9b083'), SHADE = rgb('bd9468'), DEEP = rgb('a96c5f'), INNER = rgb('b98877'), CEIL = rgb('cdb79b'), GLASS = rgb('39342f'), SASH = rgb('cbb79a'), BLIND = rgb('34503f'), DARK = rgb('2b2621'), GRILLE = rgb('6b5a4a'),
  PLINTH = rgb('7d6558'), RED = rgb('8c5049'), TIN = rgb('b4b6b5'), FLAT = rgb('a89786'), BRICK = rgb('7f5244'), STEP = rgb('c9ad93'), FLOOR = rgb('b9ab9a'), CARVED = rgb('b9aea0'), BRONZE = rgb('3f3d38'), POLE = rgb('d5d6d6');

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

/** A frame standing at [x, z] and looking along [nx, nz]. */
const look = (x, z, nx, nz) => facade([x, z], [nz, -nx]);
const FRONT = -1.5, // the wall behind the court
  REAR = -20.8, // the wall of the arches towards the bay
  HALF = 5.7, // half of the porch
  INSIDE = 20.4, // the wings' walls towards the court
  SIDE = 31.3,
  END = 19.6,
  FLOOR0 = 1.2, // the ground storey
  FLOOR1 = 6.4,
  SPRING = 9.35,
  HEAD = 10.95, // the columns' tops
  CORNICE = 11.7,
  PARAPET = 12.6,
  TERRACE = -1.4;
/** The canted bay at one end of a wing: half its width at the wall, half its face, its middle. */
const BAY = [3.2, 1.75, 25.85];
/** The outer walls from the right of the porch round the back to its left. */
function outline(detail = 3) {
  const [w, f, c] = BAY;
  const right = [[HALF, FRONT], [INSIDE, FRONT], [INSIDE, END], [c - w, END], [c - f, END + 1.7], [c + f, END + 1.7], [c + w, END], [SIDE, END], [SIDE, -21.8], [c + w, -21.8], [c + f, -22.9], [c - f, -22.9], [c - w, -21.8], [20.1, -21.8], [20.1, REAR]];
  if (!detail) right.splice(9, 4);
  return [...right, ...right.slice().reverse().map(([x, z]) => [-x, z])];
}

/** The corners of a path moved d out, each corner mitred. */
function offset(pts, d) {
  const N = pts.slice(1).map(([x, z], i) => { const [a, b] = [x - pts[i][0], z - pts[i][1]], l = Math.hypot(a, b); return [-b / l, a / l]; });
  return pts.map(([x, z], i) => {
    const p = N[Math.max(0, i - 1)],
      q = N[Math.min(N.length - 1, i)],
      k = d / (1 + p[0] * q[0] + p[1] * q[1]);
    return [x + (p[0] + q[0]) * k, z + (p[1] + q[1]) * k];
  });
}
/** A band along a path between two heights, from d0 to d1 out from it; `s` says which faces are drawn: front, top, under, back, ends. */
function sweep(out, slot, pts, y, Y, d0, d1, color, s = 'ft') {
  const a = offset(pts, d0),
    b = offset(pts, d1);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q, P, Q] = [a[i], a[i + 1], b[i], b[i + 1]];
    if (s.includes('f')) quad4(out, slot, [P[0], y, P[1]], [Q[0], y, Q[1]], [Q[0], Y, Q[1]], [P[0], Y, P[1]], color);
    if (s.includes('t')) quad4(out, slot, [P[0], Y, P[1]], [Q[0], Y, Q[1]], [q[0], Y, q[1]], [p[0], Y, p[1]], color);
    if (s.includes('u')) quad4(out, slot, [p[0], y, p[1]], [q[0], y, q[1]], [Q[0], y, Q[1]], [P[0], y, P[1]], color);
    if (s.includes('b')) quad4(out, slot, [q[0], y, q[1]], [p[0], y, p[1]], [p[0], Y, p[1]], [q[0], Y, q[1]], color);
  }
  if (!s.includes('e')) return;
  const [p, P, q, Q] = [a[0], b[0], a.at(-1), b.at(-1)];
  quad4(out, slot, [p[0], y, p[1]], [P[0], y, P[1]], [P[0], Y, P[1]], [p[0], Y, p[1]], color);
  quad4(out, slot, [Q[0], y, Q[1]], [q[0], y, q[1]], [q[0], Y, q[1]], [Q[0], Y, Q[1]], color);
}
/** A flat polygon facing up (or down), whatever the order of its corners. */
function lid(out, slot, pts, y, color, down = false) {
  const area = pts.reduce((s, [x, z], i) => { const [a, b] = pts[(i + 1) % pts.length]; return s + x * b - a * z; }, 0);
  const p = pts.map(([x, z]) => [x, y, z]);
  fan(out, slot, area < 0 !== down ? p : p.reverse(), color);
}
/** Calls draw(frame, u) at even steps along a path, a frame for each of its straight parts. */
function along(pts, step, draw) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const F = wallFace(pts[i], pts[i + 1]),
      n = Math.round(F.length / step);
    for (let k = 0; k < n; k++) draw(F, (F.length * (k + 0.5)) / n);
  }
}

/** A framed window of two leaves under a light. */
function pair(out, F, u, half, low, top, detail, { blind = false, head = false, frame = 0.2, d = 0.06 } = {}) {
  const slot = blind ? 'trim' : 'glass';
  flat(out, slot, F, u - half, u + half, low, top, d, blind ? BLIND : GLASS);
  if (detail < 2) return;
  if (detail === 2) return flat(out, 'trim', F, u - half - 0.45, u + half + 0.45, top + 0.35, top + 0.75, 0.14, PALE);
  for (const s of [-1, 1]) rib(out, 'trim', F, Math.min(u + s * half, u + s * (half + frame)), Math.max(u + s * half, u + s * (half + frame)), low, top, 0, 0.16, PALE);
  fbox(out, 'trim', F, u - half - frame, u + half + frame, top, top + frame, 0, 0.16, PALE, { bottom: true });
  if (!blind) {
    flat(out, 'trim', F, u - 0.06, u + 0.06, low, top - 0.7, d + 0.05, SASH);
    flat(out, 'trim', F, u - half, u + half, top - 0.76, top - 0.64, d + 0.055, SASH);
    for (const s of [-1, 1]) flat(out, 'trim', F, u + s * (half - 0.05) - 0.05, u + s * (half - 0.05) + 0.05, low, top, d + 0.05, SASH);
  }
  if (!head) return;
  const w = half + frame + 0.2,
    y = top + frame + 0.12;
  fbox(out, 'trim', F, u - w, u + w, y, y + 0.12, 0, 0.4, PALE, { bottom: true });
  const p = arc(u, y + 0.1, w, 0.36, 180, 0, 6);
  fan(out, 'trim', p.slice().reverse().map(([a, b]) => F.P(a, b, 0.3)), PALE);
  for (let i = 0; i < 6; i++) quad4(out, 'trim', F.P(...p[i], 0.3), F.P(...p[i + 1], 0.3), F.P(...p[i + 1], 0), F.P(...p[i], 0), PALE);
}
/** A flat pillar with its foot and its leafy head. */
function pilaster(out, F, u, y, Y, detail, { half = 0.24, d = 0.14, color = PALE } = {}) {
  if (detail < 2) return;
  if (detail === 2) return flat(out, 'trim', F, u - half, u + half, y, Y, d, color);
  rib(out, 'trim', F, u - half, u + half, y + 0.3, Y - half * 2, 0, d, color);
  fbox(out, 'trim', F, u - half - 0.08, u + half + 0.08, y, y + 0.3, 0, d + 0.08, color);
  fbox(out, 'trim', F, u - half - 0.05, u + half + 0.05, Y - half * 2, Y - 0.12, 0, d + 0.07, SHADE, { bottom: true });
  fbox(out, 'trim', F, u - half - 0.14, u + half + 0.14, Y - 0.12, Y, 0, d + 0.14, color, { bottom: true });
}
/** A segmental opening in the basement. */
function vault(out, F, u, half, low, top, detail) {
  if (detail < 2) return;
  const o = [[u - half, low], ...arc(u, top - half, half, half, 180, 0, detail === 3 ? 6 : 2), [u + half, low]];
  pane(out, 'glass', F, o, 0.06, DARK);
  if (detail < 3) return;
  for (const e of [-0.33, 0.33]) flat(out, 'trim', F, u + e * half - 0.04, u + e * half + 0.04, low, top - 0.12, 0.11, GRILLE);
  const q = [[u - half - 0.16, low], ...arc(u, top - half, half + 0.16, half + 0.16, 180, 0, 6), [u + half + 0.16, low]];
  band(out, 'trim', F, o, q, 0.12, PALE);
}
/** A round-headed window or door: its frame, its transom and the rays of its fan light. */
function bow(out, F, u, half, low, spring, detail, { shut = false, lights = 3, d = 0.06, frame = 0.2, key = true } = {}) {
  const n = [1, 2, 3, 6][detail],
    o = arch({ u, half, low, spring, round: true }, n);
  if (shut && detail > 1) {
    flat(out, 'trim', F, u - half, u + half, low, spring, d, BLIND);
    pane(out, 'glass', F, arc(u, spring, half, half, 180, 0, n * 2), d, GLASS);
  } else pane(out, 'glass', F, o, d, shut ? BLIND : GLASS);
  if (detail < 2) return;
  const q = arch({ u, half: half + frame, low, spring, round: true }, n);
  band(out, 'trim', F, o, q, 0.17, PALE);
  if (detail < 3) return;
  reveal(out, 'trim', F, q, q, 0, 0.17, PALE);
  reveal(out, 'trim', F, o, o, 0.17, d, PALE);
  flat(out, 'trim', F, u - half, u + half, spring - 0.07, spring + 0.07, d + 0.055, SASH);
  for (let i = 1; i < lights; i++) { const x = u - half + (2 * half * i) / lights; flat(out, 'trim', F, x - 0.05, x + 0.05, low, spring, d + 0.05, SASH); }
  for (const a of [45, 90, 135]) { const t = (a * Math.PI) / 180; strip(out, 'trim', F, [u, spring], [u + (half - 0.04) * Math.cos(t), spring + (half - 0.04) * Math.sin(t)], d + 0.05, 0.08, SASH); }
  if (key) fbox(out, 'trim', F, u - 0.13, u + 0.13, spring + half - 0.04, spring + half + frame + 0.18, 0, 0.27, PALE, { bottom: true });
}
/** A half-round column on a wall. */
function shaft(out, F, u, y, Y, detail, { r = 0.24, leaf = true } = {}) {
  if (detail < 2) return;
  if (detail === 2) return rib(out, 'trim', F, u - r, u + r, y, Y, 0, r + 0.02, PALE);
  const [x, , z] = F.P(u, 0, 0.06),
    c = leaf ? 0.55 : 0.25;
  lathe(out, 'trim', [x, z], [[y + 0.2, r * 1.2, r * 1.2], [y + 0.34, r, r], [Y - c, r * 0.86, r * 0.86]], 10, PALE, { capTop: false });
  fbox(out, 'trim', F, u - r * 1.3, u + r * 1.3, y, y + 0.22, 0, r * 1.3 + 0.06, PALE);
  if (leaf) lathe(out, 'trim', [x, z], [[Y - c, r * 0.95, r * 0.95], [Y - c * 0.55, r * 1.2, r * 1.2], [Y - 0.1, r * 1.45, r * 1.45]], 8, SHADE);
  fbox(out, 'trim', F, u - r * 1.4, u + r * 1.4, Y - (leaf ? 0.12 : 0.24), Y, 0, r * 1.4 + 0.06, PALE, { bottom: true });
}
/** A run of balusters between two rails along a path: solid from afar. */
function railing(out, pts, y, Y, detail, { thick = 0.3, step = 0.46, d = 0 } = {}) {
  if (detail < 2) return sweep(out, 'trim', pts, y, Y, d - thick, d, detail ? PALE : SHADE, 'ftbe');
  const h = Y - y;
  sweep(out, 'trim', pts, y, y + h * 0.24, d - thick, d + 0.02, PALE, 'ftbe');
  sweep(out, 'trim', pts, Y - h * 0.2, Y, d - thick, d + 0.05, PALE, 'ftube');
  if (detail === 2) return sweep(out, 'trim', pts, y + h * 0.2, Y - h * 0.18, d - thick * 0.7, d - thick * 0.3, SHADE, 'fbe');
  along(pts, step, (F, u) => {
    rib(out, 'trim', F, u - step * 0.17, u + step * 0.17, y + h * 0.22, Y - h * 0.18, d - thick * 0.75, d - thick * 0.25, PALE);
    quad4(out, 'trim', F.P(u + step * 0.17, y + h * 0.22, d - thick * 0.75), F.P(u - step * 0.17, y + h * 0.22, d - thick * 0.75), F.P(u - step * 0.17, Y - h * 0.18, d - thick * 0.75), F.P(u + step * 0.17, Y - h * 0.18, d - thick * 0.75), PALE);
  });
}
/** A block in a balustrade. */
const post = (out, F, u, half, y, Y, thick = 0.36) => fbox(out, 'trim', F, u - half, u + half, y, Y, -thick, 0.1, PALE);

/** The walls and the mouldings round the whole house. */
function belts(out, detail) {
  const P = outline(detail),
    k = P.findIndex(([x, z]) => x === 20.1 && z === REAR),
    [L, R] = [P.slice(1, k + 1), P.slice(k + 1, -1)];
  sweep(out, 'wall', P, -5, detail < 2 ? CORNICE : FLOOR1, 0, 0, WALL, 'f');
  flat(out, 'wall', look(0, FRONT, 0, 1), -HALF, HALF, -1.4, detail < 2 ? CORNICE : FLOOR1, 0, DEEP);
  if (detail > 1) for (const p of [L, R]) sweep(out, 'wall', p, FLOOR1, HEAD, 0, 0, WALL, 'f');
  // The entablature, the cornice, the ledge between the storeys, the band under the ground storey.
  sweep(out, 'trim', P, CORNICE - 0.34, CORNICE, detail > 1 ? -0.5 : 0, 0.55, detail ? PALE : SHADE, detail ? 'ftu' : 'ft');
  sweep(out, 'trim', P, FLOOR1 - 0.28, FLOOR1, 0, detail ? 0.42 : 0.14, detail ? PALE : SHADE, detail ? 'ftu' : 'f');
  if (detail > 1) sweep(out, 'trim', P, HEAD, CORNICE - 0.3, 0, 0.06, PALE, 'fu');
  if (detail > 0) sweep(out, 'trim', P, FLOOR0 - 0.05, FLOOR0 + 0.45, 0, 0.14, PALE, detail > 1 ? 'ftu' : 'ft');
  // A dark foot in the court and on the ends of the wings.
  const foot = P.slice(0, 8);
  for (const p of detail ? [foot, foot.slice().reverse().map(([x, z]) => [-x, z])] : []) sweep(out, 'trim', p, -1.2, 0.95, 0, 0.1, PLINTH, 'fte');
  if (detail) railing(out, P, CORNICE, PARAPET, detail);
  else sweep(out, 'trim', P, CORNICE - 0.05, PARAPET, 0, 0, SHADE, 'f');
  if (detail < 3) return;
  sweep(out, 'trim', P, 5.72, 6.14, 0, 0.09, PALE, 'fu');
  sweep(out, 'trim', P, HEAD + 0.02, HEAD + 0.16, 0, 0.14, PALE, 'ftu');
  along(P, 0.92, (F, u) => { if (F.length > 1.2) fbox(out, 'trim', F, u - 0.16, u + 0.16, CORNICE - 0.55, CORNICE - 0.33, 0.05, 0.42, SHADE, { bottom: true }); });
  for (const p of P.slice(1, -1)) if (Math.abs(p[0]) > 20) abox(out, 'trim', [p[0] - 0.3, CORNICE, p[1] - 0.3], [p[0] + 0.3, PARAPET + 0.1, p[1] + 0.3], PALE);
}

/** The blocks of the parapet and of the band under the ground storey over each column. */
function blocks(out, F, u, detail) {
  if (detail < 2) return;
  post(out, F, u, 0.4, CORNICE, PARAPET + 0.08);
  if (detail === 3) for (const [y, Y, d] of [[FLOOR1 - 0.02, FLOOR1 + 0.7, 0.34], [FLOOR0, FLOOR0 + 0.8, 0.36]]) fbox(out, 'trim', F, u - 0.36, u + 0.36, y, Y, 0, d, PALE);
}

/** One front of open arches over glazed ones. */
function loggia(out, F, u0, u1, n, detail, { rail = false, door = -1 } = {}) {
  const step = (u1 - u0) / n,
    U = range(n).map((i) => u0 + step * (i + 0.5)),
    low = rail ? FLOOR1 + 0.12 : FLOOR1 + 0.72,
    half = 1.05,
    c = [1, 2, 3, 6][detail];
  for (const [i, u] of U.entries()) {
    if (detail) bow(out, F, u, 0.92, i === door ? FLOOR0 + 0.05 : FLOOR0 + 0.82, 4.12, detail);
    else flat(out, 'glass', F, u - 0.92, u + 0.92, FLOOR0 + 0.8, 4.8, 0.08, GLASS);
    if (detail < 2) pane(out, 'glass', F, arch({ u, half, low, spring: SPRING, round: true }, c), 0.08, DARK);
  }
  if (detail < 2) return;
  arcade(out, 'wall', F, u0, u1, low, HEAD, U.map((u) => ({ u, half, spring: SPRING })), 0, 0.55, c, WALL, PALE);
  flat(out, 'wall', F, u0, u1, FLOOR1, low, 0, WALL);
  // The room behind: floor, back wall with doors, ceiling, ends.
  const B = 3.4;
  quad4(out, 'trim', F.P(u0, low - 0.02, 0), F.P(u1, low - 0.02, 0), F.P(u1, low - 0.02, -B), F.P(u0, low - 0.02, -B), FLOOR);
  quad4(out, 'trim', F.P(u0, HEAD - 0.02, -B), F.P(u1, HEAD - 0.02, -B), F.P(u1, HEAD - 0.02, 0), F.P(u0, HEAD - 0.02, 0), CEIL);
  flat(out, 'wall', F, u0, u1, low - 0.05, HEAD, -B, INNER);
  quad4(out, 'wall', F.P(u0, low, 0), F.P(u0, low, -B), F.P(u0, HEAD, -B), F.P(u0, HEAD, 0), INNER);
  quad4(out, 'wall', F.P(u1, low, -B), F.P(u1, low, 0), F.P(u1, HEAD, 0), F.P(u1, HEAD, -B), INNER);
  for (const u of U) {
    flat(out, 'glass', F, u - 0.65, u + 0.65, low, 9.1, 0.06 - B, GLASS);
    if (detail < 3) continue;
    for (const s of [-1, 1]) flat(out, 'trim', F, u + s * 0.8 - 0.15, u + s * 0.8 + 0.15, low, 9.4, 0.08 - B, PALE);
    flat(out, 'trim', F, u - 0.65, u + 0.65, 9.1, 9.4, 0.08 - B, PALE);
    flat(out, 'trim', F, u - 0.06, u + 0.06, low, 9.1, 0.115 - B, SASH);
  }
  for (const u of U) {
    // Rings round the arches, their springing and their key stones.
    const o = arch({ u, half, low: SPRING, spring: SPRING, round: true }, c),
      q = arch({ u, half: half + 0.2, low: SPRING, spring: SPRING, round: true }, c);
    band(out, 'trim', F, o, q, 0.08, PALE);
    if (detail === 3) {
      reveal(out, 'trim', F, q, q, 0, 0.08, PALE);
      reveal(out, 'trim', F, o, o, 0.08, 0, PALE);
      fbox(out, 'trim', F, u - 0.13, u + 0.13, SPRING + half - 0.03, HEAD, 0, 0.2, PALE, { bottom: true });
    }
    if (rail) railing(out, [F.P(u - half, 0, 0), F.P(u + half, 0, 0)].map(([x, , z]) => [x, z]), low - 0.02, FLOOR1 + 0.98, detail, { thick: 0.26, step: 0.3 });
  }
  for (let i = 0; i <= n; i++) {
    const u = u0 + step * i,
      e = i === 0 ? 0.3 : i === n ? -0.3 : 0;
    shaft(out, F, u + e, FLOOR1 + 0.68, HEAD, detail);
    shaft(out, F, u + e, FLOOR0 + 0.78, 5.72, detail, { leaf: false });
    blocks(out, F, u + e, detail);
    if (detail === 3 && !e) fbox(out, 'trim', F, u - step / 2 + half, u + step / 2 - half, SPRING - 0.18, SPRING, 0, 0.12, PALE, { bottom: true });
  }
}

/** The canted bay at an end of a wing. */
function canted(out, s, back, detail) {
  const [w, f, c] = BAY,
    [z0, z1] = back ? [-21.8, -22.9] : [END, END + 1.7],
    path = [[c - w, z0], [c - f, z1], [c + f, z1], [c + w, z0]].map(([x, z]) => [s * x, z]),
    pts = s > 0 === !back ? path : path.reverse(),
    M = look(s * c, z1, 0, back ? -1 : 1);
  if (!detail) {
    if (back) return;
    for (const [y, Y] of [[FLOOR0 + 0.8, 4.8], [7.5, 9.5]]) flat(out, 'glass', M, -0.8, 0.8, y, Y, 0.08, BLIND);
    return plate(out, 'trim', M, [[-1.9, CORNICE], [0, CORNICE + 1.05], [1.9, CORNICE]], CORNICE - 0.05, -0.6, 0.3, PALE);
  }
  for (let i = 0; i < 3; i++) {
    const F = wallFace(pts[i], pts[i + 1]),
      u = F.length / 2,
      half = i === 1 ? 0.8 : 0.62;
    pair(out, F, u, half, 7.35, 9.45, detail, { blind: true });
    if (detail === 3) fbox(out, 'trim', F, u - half - 0.45, u + half + 0.45, 9.72, 9.92, 0, 0.32, PALE, { bottom: true });
    if (detail > 1 && i === 1) { const o = arc(u, 9.95, 0.72, 0.62, 180, 0, detail * 2), q = arc(u, 9.95, 0.9, 0.8, 180, 0, detail * 2); band(out, 'trim', F, o, q, 0.12, PALE); }
    if (detail > 1 && i !== 1) flat(out, 'trim', F, u - 0.62, u + 0.62, 10.1, 10.75, 0.07, SHADE);
    if (detail > 1) flat(out, 'trim', F, u - half - 0.1, u + half + 0.1, FLOOR1 + 0.1, 7.2, 0.06, SHADE);
    if (detail === 3) {
      fbox(out, 'trim', F, u - half - 0.25, u + half + 0.25, 7.18, 7.35, 0, 0.24, PALE, { bottom: true });
      for (const k of [-0.8, -0.4, 0, 0.4, 0.8]) rib(out, 'trim', F, u + k * half - 0.07, u + k * half + 0.07, FLOOR1 + 0.1, 7.2, 0.06, 0.18, PALE);
    }
    bow(out, F, u, i === 1 ? 0.85 : 0.66, FLOOR0 + 0.5, 4.1, detail, { shut: true, lights: 2 });
    if (back) vault(out, F, u, 0.42, -1.1, 0.2, detail);
  }
  for (const u of [-f + 0.1, f - 0.1]) {
    shaft(out, M, u, FLOOR1 + 0.68, HEAD, detail);
    shaft(out, M, u, FLOOR0 + 0.4, 5.72, detail, { leaf: false });
    if (detail === 3) for (const [y, Y] of [[FLOOR1 - 0.02, FLOOR1 + 0.7], [FLOOR0 - 0.1, FLOOR0 + 0.42]]) fbox(out, 'trim', M, u - 0.34, u + 0.34, y, Y, 0, 0.42, PALE);
  }
  // Pillars on the flat strips either side.
  const W = look(s * c, z0, 0, back ? -1 : 1);
  for (const e of [-1, 1]) for (const u of [w + 0.42, 5.12]) {
    pilaster(out, W, e * u, FLOOR1 + 0.05, HEAD, detail);
    pilaster(out, W, e * u, FLOOR0 + 0.4, 5.72, detail);
  }
  // The curved gable over the cornice.
  const n = [2, 4, 6, 12][detail],
    g = arc(0, CORNICE, 2.1, 0.95, 180, 0, n);
  plate(out, 'wall', M, g, CORNICE - 0.02, -0.7, 0.1, PALE);
  if (detail < 2) return;
  mould(out, 'trim', M, g, 0.24, -0.75, 0.6, SHADE);
}

/** The long sides of the wings. */
function wings(out, detail) {
  for (const s of [-1, 1]) {
    // Towards the court, five bays.
    const I = look(s * INSIDE, 0, -s, 0),
      at = (z) => s * z;
    if (Math.abs(I.P(at(5), 0, 0)[2] - 5) > 0.01) throw new Error('court side runs the wrong way');
    const step = (END - FRONT) / 5;
    for (let i = 0; i < 5; i++) {
      const u = at(FRONT + step * (i + 0.5));
      if (detail) pair(out, I, u, 0.62, 7.35, 9.45, detail, { blind: true, head: true });
      else flat(out, 'glass', I, u - 0.7, u + 0.7, 7.3, 9.6, 0.08, BLIND);
      if (detail) bow(out, I, u, 0.85, FLOOR0 + 0.5, 4.1, detail, { shut: true, lights: 2 });
      else flat(out, 'glass', I, u - 0.85, u + 0.85, FLOOR0 + 0.5, 4.8, 0.08, BLIND);
      if (detail === 3) fbox(out, 'trim', I, u - 0.95, u + 0.95, 7.15, 7.33, 0, 0.26, PALE, { bottom: true });
      for (const v of i ? [at(FRONT + step * i)] : []) { pilaster(out, I, v, FLOOR1 + 0.05, HEAD, detail); pilaster(out, I, v, FLOOR0 + 0.4, 5.72, detail); if (detail > 1) post(out, I, v, 0.4, CORNICE, PARAPET + 0.08); }
    }
    pilaster(out, I, at(END - 0.3), FLOOR1 + 0.05, HEAD, detail);
    pilaster(out, I, at(END - 0.3), FLOOR0 + 0.4, 5.72, detail);
    // Towards the street, ten bays.
    const O = look(s * SIDE, 0, s, 0),
      n = 10,
      wide = (END + 21.8) / n;
    for (let i = 0; i < n; i++) {
      const z = END - wide * (i + 0.5),
        u = -s * z;
      if (detail) pair(out, O, u, 0.62, 7.35, 9.45, detail, { blind: true, head: true });
      else flat(out, 'glass', O, u - 0.7, u + 0.7, 7.3, 9.6, 0.08, BLIND);
      if (detail) bow(out, O, u, 0.85, FLOOR0 + 0.5, 4.1, detail, { shut: true, lights: 2 });

      if (detail === 3) fbox(out, 'trim', O, u - 0.95, u + 0.95, 7.15, 7.33, 0, 0.26, PALE, { bottom: true });
      if (s < 0 ? z < 0 : z < -14) vault(out, O, u, 0.45, -1.1, 0.2, detail);
      const v = -s * (z + wide / 2 - (i ? 0 : 0.3));
      pilaster(out, O, v, FLOOR1 + 0.05, HEAD, detail);
      pilaster(out, O, v, FLOOR0 + 0.4, 5.72, detail);
      if (detail > 1 && i) post(out, O, v, 0.4, CORNICE, PARAPET + 0.08);
    }
    pilaster(out, O, -s * (-21.8 + 0.3), FLOOR1 + 0.05, HEAD, detail);
    pilaster(out, O, -s * (-21.8 + 0.3), FLOOR0 + 0.4, 5.72, detail);
  }
}

/** The porch: a drive under a balcony on columns, an open room of columns above, and the pediment. */
function porch(out, detail) {
  const [x, z] = [HALF, 8.1],
    F = look(0, z, 0, 1),
    U = look(0, FRONT + 1.1, 0, 1);
  if (detail) abox(out, 'trim', [-x - 0.5, -1.2, FRONT], [x + 0.5, 0.32, z + 0.6], FLOOR, { bottom: false });
  abox(out, 'trim', [-x, 5.7, FRONT], [x, FLOOR1, z], PALE, { bottom: true });
  const path = [[-x, FRONT], [-x, z], [x, z], [x, FRONT]];
  if (detail) sweep(out, 'trim', path, FLOOR1 - 0.28, FLOOR1, 0, 0.42, SHADE, 'ftue');
  if (detail === 3) sweep(out, 'trim', path, 5.95, 6.14, 0, 0.12, PALE, 'ftue');
  if (detail) railing(out, path, FLOOR1 - 0.02, FLOOR1 + 0.95, detail, { d: 0.1 });
  else sweep(out, 'trim', path, FLOOR1 - 0.02, FLOOR1 + 0.95, 0, 0.1, SHADE, 'fb');
  if (detail > 1) for (const u of [-5.3, -4.2, -1.65, 1.65, 4.2, 5.3]) post(out, F, u, 0.42, FLOOR1, FLOOR1 + 1.05);
  const posts = [...[-5.3, -4.25, -1.65, 1.65, 4.25, 5.3].map((a) => [a, z - 0.4]), ...[-5.3, 5.3].flatMap((a) => [[a, z - 1.5], [a, 3.4], [a, 2.4], [a, -1]])];
  if (!detail) for (const [a, b] of posts.slice(0, 6)) flat(out, 'trim', F, a - 0.35, a + 0.35, 0, 5.7, b - z, PALE);
  else for (const [a, b] of posts) column(out, [a, b], 0.33, 0.3, 5.7, detail === 3 ? 3 : detail - 1, { order: 'doric' });
  // Behind the drive: steps and three doors.
  if (detail > 1) {
    const W = look(0, FRONT, 0, 1);
    for (const u of [-3, 0, 3]) bow(out, W, u, 1, FLOOR0, 3.9, detail);
    flight(out, 'trim', W, -4.4, 4.4, 0.3, FLOOR0 + 0.2, 0.05, 1.7, detail === 3 ? 5 : 2, STEP, 0);
    if (detail === 3) for (const u of [-4.7, -1.5, 1.5, 4.7]) pilaster(out, W, u, FLOOR0, 5.7, detail);
  }
  // The room above.
  const [a, b] = [FRONT + 1.1, FRONT];
  abox(out, 'trim', [-x, HEAD, b - 0.4], [x, CORNICE, a], PALE, { bottom: true });
  for (const s of [-1, 1]) abox(out, 'wall', [Math.min(s * 4.95, s * x), FLOOR1, b - 0.4], [Math.max(s * 4.95, s * x), HEAD, a - 0.1], WALL);
  if (detail < 2) flat(out, 'glass', look(0, FRONT, 0, 1), -4.95, 4.95, FLOOR1, HEAD, 0.08, DARK);
  if (detail) for (const u of [-4.6, -1.65, 1.65, 4.6]) column(out, [u, a - 0.38], 0.27, FLOOR1 + 0.05, HEAD, detail === 3 ? 3 : detail - 1, { order: 'corinthian', cap: SHADE });
  else for (const u of [-1.65, 1.65]) flat(out, 'trim', U, u - 0.3, u + 0.3, FLOOR1, HEAD, 0, PALE);
  if (detail > 1) {
    for (const s of [-1, 1]) shaft(out, U, s * 5.38, FLOOR1 + 0.05, HEAD, detail);
    const W = look(0, FRONT - 3.4, 0, 1);
    quad4(out, 'trim', [-4.95, FLOOR1 + 0.02, a], [4.95, FLOOR1 + 0.02, a], [4.95, FLOOR1 + 0.02, FRONT - 3.4], [-4.95, FLOOR1 + 0.02, FRONT - 3.4], FLOOR);
    quad4(out, 'trim', [-4.95, HEAD - 0.02, FRONT - 3.4], [4.95, HEAD - 0.02, FRONT - 3.4], [4.95, HEAD - 0.02, a], [-4.95, HEAD - 0.02, a], CEIL);
    flat(out, 'wall', W, -4.95, 4.95, FLOOR1, HEAD, 0, INNER);
    for (const s of [-1, 1]) flat(out, 'wall', look(s * 4.95, FRONT - 1.7, -s, 0), -1.75, 1.75, FLOOR1, HEAD, 0, INNER);
    for (const u of [-3, 0, 3]) flat(out, 'glass', W, u - 0.8, u + 0.8, FLOOR1, 9.4, 0.06, GLASS);
    if (detail === 3) for (const u of [-3, 0, 3]) { for (const s of [-1, 1]) flat(out, 'trim', W, u + s * 0.95 - 0.15, u + s * 0.95 + 0.15, FLOOR1, 9.7, 0.09, PALE); flat(out, 'trim', W, u - 0.8, u + 0.8, 9.4, 9.7, 0.09, PALE); }
  }
  if (detail) sweep(out, 'trim', [[-x, b], [-x, a], [x, a], [x, b]], CORNICE - 0.34, CORNICE + 0.01, 0, 0.55, SHADE, 'ftue');
  pediment(out, U, 0, x + 0.6, CORNICE + 0.03, 1.85, { d: 0, out: 0.55, back: -2.6, h: 0.34, field: detail > 1 ? CARVED : PALE, color: PALE, blocks: detail === 3 ? 0.8 : 0 }, detail);
  if (detail < 3) return;
  // The carving in the pediment: a shield among scrolls.
  ring(out, U, 0, CORNICE + 0.78, 0.42, 0.1, 12, 0.18, SHADE);
  for (const s of [-1, 1]) for (const [u, r] of [[0.95, 0.3], [1.65, 0.26], [2.3, 0.22], [2.9, 0.17], [3.4, 0.13]]) ring(out, U, s * u, CORNICE + 0.12 + r * 1.35, r, 0.1, 8, 0.11, SHADE);
}

/** The square tower over the middle, its spires and its flag. */
function tower4(out, detail) {
  const [w, c, foot, mid, top, rail] = [5.1, -11.3, 13.3, 19.8, 24.5, 25.3],
    faces = [look(0, c + w, 0, 1), look(w, c, 1, 0), look(0, c - w, 0, -1), look(-w, c, -1, 0)],
    box = (e) => [[-w - e, c - w - e], [-w - e, c + w + e], [w + e, c + w + e], [w + e, c - w - e], [-w - e, c - w - e]],
    round = (y, Y, d, color, slot = 'trim') => abox(out, slot, [-w - d, y, c - w - d], [w + d, Y, c + w + d], color, { bottom: true });
  abox(out, 'wall', [-w, CORNICE, c - w], [w, top, c + w], WALL, { bottom: false });
  if (detail) round(CORNICE, foot, 0.25, PALE);
  round(mid - 0.35, mid, detail ? 0.4 : 0.35, detail ? PALE : SHADE);
  round(top - 0.4, top, 0.62, detail ? PALE : SHADE);
  if (detail > 1) { round(mid - 0.8, mid - 0.34, 0.1, PALE); round(top - 0.95, top - 0.38, 0.12, PALE); round(mid - 0.02, mid + 0.55, 0.14, PALE); }
  if (detail === 3) for (const F of faces) for (let i = 0; i < 10; i++) fbox(out, 'trim', F, -4.95 + i * 1.1 - 0.17, -4.95 + i * 1.1 + 0.17, top - 0.66, top - 0.39, 0.1, 0.5, SHADE, { bottom: true });
  lid(out, 'trim', [[-w, c - w], [w, c - w], [w, c + w], [-w, c + w]], top + 0.05, FLAT);
  const b = box(0.2);
  if (detail) for (let i = 0; i < 4; i++) railing(out, [b[i], b[i + 1]], top, rail, detail, { thick: 0.35 });
  else round(top - 0.02, rail, 0.1, PALE);
  for (const [i, F] of faces.entries()) {
    for (const s of [-1, 1]) for (const u of [4.72, 3.95]) {
      pilaster(out, F, s * u, foot, mid - 0.8, detail);
      pilaster(out, F, s * u, mid + 0.5, top - 0.9, detail);
    }
    for (const u of [-2.1, 0, 2.1]) {
      if (detail) bow(out, F, u, 0.68, 21.1, 22.35, detail, { lights: 2, key: false });
      else flat(out, 'glass', F, u - 0.68, u + 0.68, 21.1, 23, 0.08, GLASS);
    }
    if (detail > 1) for (const u of [-3.15, -1.05, 1.05, 3.15]) pilaster(out, F, u, mid + 0.5, 22.45, detail, { half: 0.13, d: 0.16 });
    if (detail === 3) {
      for (const u of [-1.05, 1.05]) ring(out, F, u, 23.05, 0.2, 0.08, 8, 0.1, PALE);
      flat(out, 'trim', F, -3, 3, 20.35, 20.85, 0.05, SHADE);
    }
    if (i) { if (detail) bow(out, F, 0, 0.75, 14.7, 16.9, detail, { lights: 3 }); else flat(out, 'glass', F, -0.75, 0.75, 14.7, 17.5, 0.08, GLASS); continue; }
    // The three-part window towards the court.
    if (!detail) { flat(out, 'glass', F, -1.6, 1.6, 14.7, 16.8, 0.08, GLASS); continue; }
    bow(out, F, 0, 0.68, 14.6, 17, detail, { lights: 2 });
    for (const s of [-1, 1]) {
      flat(out, 'glass', F, s * 1.35 - 0.33, s * 1.35 + 0.33, 14.6, 16.75, 0.06, GLASS);
      if (detail < 2) continue;
      fbox(out, 'trim', F, s * 1.42 - 0.6, s * 1.42 + 0.6, 16.78, 17.05, 0, 0.3, PALE, { bottom: true });
      pilaster(out, F, s * 1.84, 14.6, 16.8, detail, { half: 0.14 });
    }
    if (detail > 1) fbox(out, 'trim', F, -2.1, 2.1, 14.35, 14.6, 0, 0.3, PALE, { bottom: true });
  }
  // Four piers with curved caps and dark spires.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const [x, z] = [sx * (w - 0.45), c + sz * (w - 0.45)];
    abox(out, 'trim', [x - 0.62, top, z - 0.62], [x + 0.62, 27.3, z + 0.62], detail ? PALE : SHADE, { bottom: false });
    if (detail < 2) { lathe(out, 'trim', [x, z], detail ? [[27.3, 0.75, 0.75], [28.4, 0.35, 0.35], [30.5, 0, 0]] : [[27.3, 0.6, 0.6], [30.4, 0, 0]], detail ? 4 : 3, BRONZE); continue; }
    abox(out, 'trim', [x - 0.8, 27.25, z - 0.8], [x + 0.8, 27.5, z + 0.8], PALE, { bottom: true });
    const n = detail === 3 ? 12 : 8;
    lathe(out, 'trim', [x, z], [[27.48, 0.66, 0.66], [27.85, 0.72, 0.72], [28.2, 0.5, 0.5], [28.42, 0.2, 0.2]], n, PALE);
    lathe(out, 'trim', [x, z], detail === 3 ? [[28.4, 0.34, 0.34], [28.55, 0.16, 0.16], [28.85, 0.3, 0.3], [29.05, 0.13, 0.13], [29.35, 0.2, 0.2], [29.5, 0.1, 0.1], [30.6, 0, 0]] : [[28.4, 0.34, 0.34], [29.1, 0.2, 0.2], [30.6, 0, 0]], detail === 3 ? 8 : 5, BRONZE);
    if (detail === 3) for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) flat(out, 'trim', look(x + nx * 0.62, z + nz * 0.62, nx, nz), -0.3, 0.3, top + 1.1, 26.9, 0.05, SHADE);
  }
  if (detail < 1) return;
  lathe(out, 'trim', [0, c], [[top, 0.09, 0.09], [33.6, 0.05, 0.05]], detail > 1 ? 6 : 3, POLE);
  if (detail < 2) return;
  for (const [i, color] of ['c8323a', 'e9e7e2', '2a4a92'].entries()) for (const d of [0.02, -0.02]) {
    const y = 33.4 - 0.62 * (i + 1),
      p = [[-0.05, y, c + d], [-3.1, y - 0.35, c + d], [-3.1, y + 0.27, c + d], [-0.05, y + 0.62, c + d]];
    fan(out, 'trim', d > 0 ? p.reverse() : p, rgb(color));
  }
}

/** The low metal roofs behind the parapets: light to the west of the tower, dark red to the east. */
function roofs(out, detail) {
  const y = detail ? CORNICE + 0.02 : PARAPET - 0.02,
    [w, f, c] = BAY;
  lid(out, 'trim', [[-INSIDE, FRONT], [INSIDE, FRONT], [INSIDE, REAR], [-INSIDE, REAR]], y, FLAT);
  for (const s of [-1, 1]) {
    lid(out, 'trim', [[s * 20.1, END], [s * SIDE, END], [s * SIDE, -21.8], [s * 20.1, -21.8]], y - 0.01, FLAT);
    for (const [a, b] of [[END, END + 1.7], [-21.8, -22.9]]) lid(out, 'trim', [[s * (c - w), a], [s * (c + w), a], [s * (c + f), b], [s * (c - f), b]], y, FLAT);
    const color = s > 0 ? RED : TIN,
      [x0, x1] = [21.1, 30.6].map((x) => s * x).sort((p, q) => p - q),
      m = (x0 + x1) / 2,
      Y = 13.9;
    hip(out, 'roof', [x0, -21, x1, 18.8], CORNICE + 0.14, [m, -16, m, 13.8], Y, color);
    const [a, b] = [s * 4.9, m].sort((p, q) => p - q);
    for (const [z, d] of [[-2.3, 1], [-20.1, -1]]) {
      const p = [[a, CORNICE + 0.14, z], [b, CORNICE + 0.14, z], [b, Y, -11.2], [a, Y, -11.2]];
      fan(out, 'roof', d > 0 ? p : p.reverse(), color);
    }
    if (detail < 2) continue;
    abox(out, 'trim', [m - 0.16, Y - 0.12, -16], [m + 0.16, Y + 0.1, 13.8], TIN);
  }
}

/** The double stair, the terrace and the broad steps down to the lawn. */
function terrace(out, detail) {
  const [x, z, p, q] = [32.6, -28.8, 7, -30.4],
    edge = [[x, -21.8], [x, z], [p, z], [p, q], [-p, q], [-p, z], [-x, z], [-x, -21.8]];
  lid(out, 'trim', [[-x, -20.7], [x, -20.7], [x, z], [-x, z]], TERRACE, FLOOR);
  lid(out, 'trim', [[-p, z], [p, z], [p, q], [-p, q]], TERRACE, FLOOR);
  sweep(out, 'wall', edge, -6.5, TERRACE - 0.35, 0, 0, BRICK, 'f');
  sweep(out, 'trim', edge, TERRACE - 0.4, TERRACE + 0.02, detail ? -0.3 : 0, detail ? 0.12 : 0, PALE, detail ? 'ftu' : 'ft');
  if (!detail) return;
  const gap = 2.9;
  railing(out, [...edge.slice(0, 4), [gap, q]], TERRACE, TERRACE + 1, detail, { step: 0.6 });
  railing(out, [[-gap, q], ...edge.slice(4)], TERRACE, TERRACE + 1, detail, { step: 0.6 });
  if (detail > 1) for (const s of [-1, 1]) {
    for (const [a, b] of [[x, z], [p, z], [p, q], [gap, q], [x, -21.9]]) abox(out, 'trim', [s * a - 0.38, TERRACE - 0.05, b - 0.1], [s * a + 0.38, TERRACE + 1.15, b + 0.42], PALE);
    for (let i = 1; i < 6; i++) abox(out, 'trim', [s * (p + ((x - p) * i) / 6) - 0.38, TERRACE - 0.05, z - 0.06], [s * (p + ((x - p) * i) / 6) + 0.38, TERRACE + 1.1, z + 0.36], PALE);
  }
  // The steps to the lawn between two sloping walls.
  const D = look(0, q, 0, -1),
    n = [0, 2, 4, 10][detail];
  flight(out, 'trim', D, -gap, gap, -3.4, TERRACE + 0.16, -0.3, 4, n, STEP, -6.5);
  for (const s of [-1, 1]) {
    const S = look(s * gap, q, 1, 0),
      line = [[-0.3, TERRACE + 1], [4.2, TERRACE - 0.75]].map(([d, y]) => [d, y]);
    if (Math.abs(S.P(1, 0, 0)[2] - (q - 1)) > 0.01) throw new Error('steps run the wrong way');
    plate(out, 'trim', S, line, -6.5, -0.22, 0.22, PALE);
    if (detail > 1) abox(out, 'trim', [s * gap - 0.4, -6.5, q - 4.7], [s * gap + 0.4, TERRACE - 0.45, q - 3.9], PALE);
  }
  // The double stair up to the door.
  const B = look(0, -24, 0, -1),
    y0 = FLOOR0 - 0.15;
  abox(out, 'wall', [-1.6, TERRACE - 0.6, -24], [1.6, y0, REAR], WALL);
  for (const s of [-1, 1]) {
    const E = look(s * 1.6, 0, s, 0),
      u = [s * 21.95, s * 23.75].sort((a, b) => a - b),
      m = [0, 3, 5, 12][detail];
    flight(out, 'trim', E, u[0], u[1], TERRACE, y0, 0, 5, m, STEP, TERRACE - 0.6);
    for (const [d0, d1] of [[-0.28, 0], [-2.3, -2.02]]) {
      const run = [[1.5, y0 + 0.95], [6.6, TERRACE + 0.95]].map(([a, y]) => [s * a, y]).sort((a, b) => a[0] - b[0]),
        low = run.map(([a, y]) => [a, y - 0.75]);
      plate(out, 'wall', B, detail > 1 ? low : run, TERRACE - 0.6, d0, d1, detail > 1 ? WALL : PALE);
      if (detail < 2) continue;
      mould(out, 'trim', B, run.map(([a, y]) => [a, y - 0.18]), 0.2, d0 - 0.04, d1 + 0.05, PALE);
      const k = detail === 3 ? 12 : 4;
      for (let i = 0; i < k; i++) {
        const t = (i + 0.5) / k,
          a = run[0][0] + (run[1][0] - run[0][0]) * t,
          y = run[0][1] + (run[1][1] - run[0][1]) * t,
          h = detail === 3 ? 0.08 : 0.3;
        fbox(out, 'trim', B, a - h, a + h, y - 0.8, y - 0.12, d0 + 0.06, d1 - 0.06, PALE);
      }
    }
    if (detail > 1) for (const [a, b, y] of [[1.6, -23.86, y0 + 1.15], [6.65, -23.86, TERRACE + 1.15], [6.65, -21.84, TERRACE + 1.15]]) abox(out, 'trim', [s * a - 0.24, TERRACE - 0.6, b - 0.24], [s * a + 0.24, y, b + 0.24], PALE);
  }
  railing(out, [[1.6, -24], [-1.6, -24]], y0 - 0.02, y0 + 0.95, detail, { step: 0.32 });
  if (detail > 1) bow(out, B, 0, 0.55, TERRACE, -0.4, detail, { lights: 2 });
}

function build(out, detail) {
  belts(out, detail);
  const A = look(0, FRONT, 0, 1);
  for (const [a, b] of [[-INSIDE, -HALF], [HALF, INSIDE]]) loggia(out, A, a, b, 5, detail, { rail: true });
  const R = look(0, REAR, 0, -1);
  loggia(out, R, -20.1, 20.1, 13, detail, { door: 6 });
  if (detail > 1) for (let i = 0; i < 13; i++) if (i < 4 || i > 8) vault(out, R, -20.1 + (40.2 * (i + 0.5)) / 13, 0.45, -1.1, 0.2, detail);
  for (const s of [-1, 1]) for (const back of [false, true]) canted(out, s, back, detail);
  wings(out, detail);
  porch(out, detail);
  tower4(out, detail);
  roofs(out, detail);
  terrace(out, detail);
}
const skyline = (out) => build(out, 0);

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

