/**
 * Vienna State Opera (August Sicard von Sicardsburg and Eduard van der Nüll, 1861-69; rebuilt behind its front in
 * 1945-55): the tall auditorium and stage block under one long curved copper roof, two transverse wings across it with
 * an arcaded court gallery between them on each side, low ranges toward the Ring, and the loggia front with the two
 * winged horses.
 *
 * Frame (footprint.json): +X is the loggia front on the Opernring, -X the stage end on Philharmonikerstrasse; the
 * plan is symmetrical about z = 0 (`both`). Plan: current OpenStreetMap parts; storeys: square-on photographs of
 * the Ring front and of the court side, scaled to the mapped widths. Every front repeats the same storeys: an arcade (G),
 * mullioned windows under blind arches (M), arched windows (U), cut by the belts at B1 and B2. Levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// -------------------------------------------------------------------------------------- vocabulary
const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];

/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
  quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
}

/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}

/** Moves a path outward by `d` metres, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A hipped or mansard roof: [x0, z0, x1, z1] at y drawn in to another rectangle at Y. */
function mansard(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = 'copper', topColor = color, dark = color } = {}) {
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [a1, Y, b1], [a0, Y, b1], color);
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [a0, Y, b0], [a1, Y, b0], color);
  quad4(out, slot, [x1, y, z1], [x1, y, z0], [a1, Y, b0], [a1, Y, b1], dark);
  quad4(out, slot, [x0, y, z0], [x0, y, z1], [a0, Y, b1], [a0, Y, b0], dark);
  if (a1 - a0 > 0.01 && b1 - b0 > 0.01) quad4(out, top, [a0, Y, b1], [a1, Y, b1], [a1, Y, b0], [a0, Y, b0], topColor);
}

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.4 },
};

const STONE = rgb('d3c5a6'),
  PALE = rgb('e0d5bb'),
  SHADE = rgb('b0a184'),
  WHITE = rgb('e6dfcd'),
  DEEP = rgb('4b4337');
const COPPER = rgb('7fbda2'),
  SEAM = rgb('6aa68c'),
  CREST = rgb('3f6355'),
  LEAD = rgb('9aa39a');
const GLASS = rgb('4a5258'),
  RED = rgb('7c3431'),
  GATE = rgb('8a2b2b'),
  DOOR = rgb('5c3423'),
  HORSE = rgb('48655a'),
  GOLD = rgb('c79a3a');

/** The belts between the storeys, and the eaves of the wings, the low ranges and the main block. */
const B1 = 7.3,
  B2 = 17.1,
  WING = 22.9,
  LOW = 17.2,
  MAIN = 28.1,
  FRONT = 19.4;
/** Main block, and the plan of one half: [x0, x1] of the two wings, how far they reach, the gallery and the low range. */
const X0 = -61.25,
  X1 = 40.3,
  HALF = 18.8;
const REAR = [-56.35, -39.75],
  FORE = [-11.7, 4.9],
  REACH = 48.75,
  LINK = 43,
  SIDE = 28.75,
  NOSE = 57.7;
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Draws the +Z half and its mirror image. */
function both(out, draw) {
  const rev = (a) => [a[0], ...a.slice(1).reverse()];
  const wrap = (s) => {
    const m = (p) => [p[0], p[1], s * p[2]],
      n = (v) => [v[0], v[1], s * v[2]],
      q = (a) => (s > 0 ? a.map(m) : rev(a.map(m)));
    return {
      addQuad: (slot, ref, p, v, uv, c) => out.addQuad(slot, ref, q(p), n(v), uv, c),
      addTriangle: (slot, ref, p, v, uv, c) => out.addTriangle(slot, ref, q(p), n(v), uv, c),
      addConvexPolygon: (slot, ref, p, v, uv, c) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, c),
    };
  };
  draw(wrap(1));
  draw(wrap(-1));
}

// ----------------------------------------------------------------------------------------------- storeys

/** An archivolt standing proud of the wall, with a filled field behind it when asked. */
function archivolt(out, F, u, r, spring, width, d, n, field) {
  const inner = arch(u, r, spring, spring, r, n).slice(1, -1),
    outer = arch(u, r + width, spring, spring, r + width, n).slice(1, -1);
  if (field) pane(out, 'trim', F, inner, 0.06, field);
  reveal(out, 'trim', F, outer, inner, d, d, PALE);
  reveal(out, 'trim', F, outer, outer, 0, d, PALE);
  if (field) reveal(out, 'trim', F, inner, inner, d, 0.06, SHADE);
}
const disc = (u, y, r, n = 8) => range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);

/** A cross-mullioned window in a red frame, low..head, under a blind arch with a roundel or two small roses. */
function mullioned(out, F, u, detail, { low = 8.5, head = 12.1, spring = 12.7, half = 1.2, r = 1.55, roses = false, blind = true } = {}) {
  if (detail < 2) {
    if (detail === 1 && blind) flat(out, 'trim', F, u - r * 0.8, u + r * 0.8, spring, spring + r * 0.8, 0.12, SHADE);
    return flat(out, 'glass', F, u - half, u + half, low, head, 0.12, GLASS);
  }
  const cut = head - (head - low) * 0.36;
  if (detail === 2) {
    flat(out, 'glass', F, u - half, u + half, low, head, 0.12, GLASS);
    flat(out, 'glass', F, u - 0.17, u + 0.17, low, head, 0.24, RED);
    if (blind) archivolt(out, F, u, r, spring, 0.35, 0.22, 2, SHADE);
    return;
  }
  flat(out, 'glass', F, u - half, u + half, low, head, 0.06, RED);
  for (const s of [-1, 1])
    for (const [y, Y] of [[low + 0.1, cut - 0.1], [cut + 0.22, head - 0.1]]) flat(out, 'glass', F, u + s * (half * 0.53) - half * 0.34, u + s * (half * 0.53) + half * 0.34, y, Y, 0.12, GLASS);
  stud(out, 'trim', F, u - 0.13, u + 0.13, low, head, 0.06, 0.26, PALE, { top: false });
  stud(out, 'trim', F, u - half, u + half, cut - 0.06, cut + 0.16, 0.06, 0.2, PALE, { bottom: true });
  stud(out, 'trim', F, u - half - 0.35, u + half + 0.35, head, head + 0.3, 0, 0.3, PALE, { bottom: true });
  for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (half + 0.18) - 0.18, u + s * (half + 0.18) + 0.18, low, head, 0, 0.2, PALE, { top: false });
  if (!blind) return;
  archivolt(out, F, u, r, spring, 0.38, 0.28, 4, roses ? STONE : SHADE);
  if (roses) for (const s of [-1, 1]) pane(out, 'glass', F, disc(u + s * 0.68, spring + 0.62, 0.42), 0.13, DEEP);
  else {
    pane(out, 'trim', F, disc(u, spring + 0.68, 0.62), 0.14, WHITE);
    pane(out, 'trim', F, disc(u, spring + 0.68, 0.34, 6), 0.2, SHADE);
  }
}
/** The arched windows of the wings' top storey. */
function arched(out, F, u, detail, { low = 18, spring = 19.95, half = 0.8 } = {}) {
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, spring + half * 0.8, 0.12, GLASS);
  const n = detail === 3 ? 4 : 2;
  pane(out, 'glass', F, arch(u, half, low, spring, half, n), detail === 3 ? 0.06 : 0.12, detail === 3 ? RED : GLASS);
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    const half2 = arch(u, half - 0.12, low + 0.1, spring, half - 0.12, 4).filter(([a]) => s * (a - u) >= -1e-6).map(([a, y]) => [Math.abs(a - u) < 1e-6 ? a + s * 0.06 : a, y]);
    const foot = [u + s * 0.06, low + 0.1];
    pane(out, 'glass', F, s > 0 ? [foot, ...half2] : [...half2, foot], 0.12, GLASS);
  }
  flat(out, 'glass', F, u - half, u + half, spring - 0.28, spring - 0.14, 0.17, RED);
  archivolt(out, F, u, half + 0.42, spring, 0.32, 0.26, 4);
  for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (half + 0.58) - 0.16, u + s * (half + 0.58) + 0.16, low - 0.3, spring, 0, 0.26, PALE, { top: false });
}
/** Two narrow arched windows under one blind arch: the closed arcade bays. */
function paired(out, F, u, detail, color = RED) {
  if (detail < 2) return flat(out, 'glass', F, u - 1, u + 1, 1.5, 4.6, 0.12, GLASS);
  for (const s of [-1, 1]) {
    pane(out, 'glass', F, arch(u + s * 0.66, 0.5, 1.2, 3.8, 0.5, detail === 3 ? 3 : 1), detail === 3 ? 0.07 : 0.12, detail === 3 ? color : GLASS);
    if (detail === 3) pane(out, 'glass', F, arch(u + s * 0.66, 0.36, 1.35, 3.8, 0.36, 2), 0.13, color === RED ? GLASS : DEEP);
  }
  if (detail < 3) return;
  archivolt(out, F, u, 1.3, 4, 0.34, 0.24, 4);
  stud(out, 'trim', F, u - 0.13, u + 0.13, 0.4, 3.9, 0, 0.24, PALE);
}
/** An arch opening into the arcade: the wall round it, its thickness and the dark behind. */
function opening(out, F, u, half, low, spring, depth, detail, back = DEEP) {
  const hole = arch(u, half, low, spring, half, detail === 3 ? 4 : 2);
  pane(out, 'glass', F, hole, -depth, back);
  for (let i = 0; i + 1 < hole.length; i++) {
    const [a, b] = [hole[i], hole[i + 1]];
    const mid = [(a[0] + b[0]) / 2 - u, (a[1] + b[1]) / 2 - spring];
    const side = i === 0 || i === hole.length - 2;
    const dir = [0, 1, 2].map((k) => F.P(-mid[0], side ? 0 : -mid[1], 0)[k] - F.P(0, 0, 0)[k]);
    face(out, 'stone', [F.P(...a, 0), F.P(...b, 0), F.P(...b, -depth), F.P(...a, -depth)], dir, SHADE);
  }
  face(out, 'stone', [F.P(u - half, low, 0), F.P(u + half, low, 0), F.P(u + half, low, -depth), F.P(u - half, low, -depth)], UP, SHADE);
  return hole;
}

/**
 * One front from plan point a to b: masonry, `n` bays between the plain margins m0 and m1, and pilasters between them. `rows`
 * names the storeys: G arcade, M mullioned, U arched, N the main block's upper windows. `open(k)` makes bay k an open arch.
 */
function front(out, a, b, detail, { n, m0 = 0.9, m1 = 0.9, top, from = -1.2, rows, open = () => false, roses = false, half = 1.55, door }) {
  const F = wallFace(a, b),
    L = F.length,
    p = (L - m0 - m1) / n;
  const mid = (k) => m0 + (k + 0.5) * p;
  let u = 0;
  if (rows.includes('G') && detail > 1)
    for (const k of range(n).filter(open)) {
      const [c, C] = [mid(k) - p / 2, mid(k) + p / 2];
      if (c > u + 0.01) flat(out, 'stone', F, u, c, from, B1, 0, STONE);
      const hole = opening(out, F, mid(k), half, 0, 3.95, 1.6, detail, k === door ? DOOR : DEEP);
      pierced(out, 'stone', F, c, C, from, B1, hole, 0, STONE);
      archivolt(out, F, mid(k), half, 3.95, 0.34, 0.24, detail === 3 ? 4 : 2);
      u = C;
    }
  if (from < B1 && u < L - 0.01) flat(out, 'stone', F, u, L, from, B1, 0, STONE);
  flat(out, 'stone', F, 0, L, Math.max(from, B1), top, 0, STONE);
  for (const k of range(n)) {
    if (rows.includes('G')) {
      if (!open(k)) paired(out, F, mid(k), detail);
      else if (detail < 2) flat(out, 'glass', F, mid(k) - 1.4, mid(k) + 1.4, 0, 5.1, 0.12, DEEP);
    }
    if (rows.includes('M')) mullioned(out, F, mid(k), detail, { roses });
    if (rows.includes('U')) arched(out, F, mid(k), detail);
    if (rows.includes('N')) mullioned(out, F, mid(k), detail, { low: 18.6, head: 22.4, spring: 23, half: 0.95, r: 1.35 });
  }
  if (detail < 2) return F;
  for (const k of range(n + 1)) {
    const v = Math.min(L - 0.38, Math.max(0.38, m0 + k * p));
    if (rows.includes('G')) {
      stud(out, 'trim', F, v - 0.36, v + 0.36, 1.4, B1 - 0.4, 0, 0.24, PALE, { top: false });
      stud(out, 'trim', F, v - 0.38 - (v > 0.5 && v < L - 0.5 ? 0.17 : 0), v + 0.38 + (v > 0.5 && v < L - 0.5 ? 0.17 : 0), -1.2, 1.4, 0, 0.5, PALE);
    }
    if (rows.includes('M')) stud(out, 'trim', F, v - 0.33, v + 0.33, B1 + 0.2, Math.min(top, B2) - 0.4, 0, 0.24, PALE, { top: false });
    if (rows.includes('U') || rows.includes('N')) stud(out, 'trim', F, v - 0.33, v + 0.33, B2 + 0.3, top - 0.5, 0, 0.24, PALE, { top: false });
  }
  return F;
}

/** A string course, an eaves cornice, and the pierced parapet that stands on the eaves, all along one path. */
const belt = (out, path, y, detail, d = 0.42) => sweep(out, 'trim', path, detail > 1 ? [[0, y - 0.42], [d, y - 0.18], [d, y + 0.12], [0, y + 0.24]] : [[0, y - 0.35], [d, y - 0.1], [0, y + 0.3]], PALE, { closed: false });
function eaves(out, path, y, detail, d = 0.95, h = 1.05) {
  sweep(out, 'trim', path, detail > 1 ? [[0, y - h], [0.3, y - h * 0.8], [0.3, y - h * 0.5], [d, y - h * 0.32], [d, y], [-0.6, y]] : [[0, y - h], [d, y - h * 0.3], [d, y], [-0.6, y]], PALE, { closed: false });
}
function parapet(out, path, y, h, detail, { d = -0.1, pierce = SHADE } = {}) {
  sweep(out, 'trim', path, [[d, y], [d, y + h], [d - 0.4, y + h], [d - 0.4, y]], WHITE, { closed: false });
  if (detail < 3) return;
  const line = offset(path, d, false);
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]),
      n = Math.floor((F.length - 0.3) / 0.95);
    for (const k of range(Math.max(0, n))) {
      if (k % 5 === 4) continue;
      const u = F.length / 2 + (k - (n - 1) / 2) * 0.95;
      flat(out, 'trim', F, u - 0.3, u + 0.3, y + h * 0.22, y + h * 0.78, 0.05, pierce);
    }
  }
}
/** Brackets under an overhang from d0 to d1. */
function brackets(out, F, a, b, y, h, d0, d1, step, w = 0.22) {
  const n = Math.max(1, Math.round((b - a) / step));
  for (const k of range(n)) {
    const u = a + ((k + 0.5) * (b - a)) / n;
    stud(out, 'trim', F, u - w, u + w, y - h, y, d0, d1, PALE, { bottom: true, top: false });
  }
}
/** A balcony on brackets with a pierced balustrade, u0..u1 along the front. */
function balcony(out, F, u0, u1, y, detail) {
  if (detail < 2) return stud(out, 'trim', F, u0, u1, y - 0.3, y + 1.1, 0, 1.3, WHITE, { bottom: true });
  stud(out, 'trim', F, u0, u1, y - 0.3, y + 0.15, 0, 1.45, PALE, { bottom: true });
  stud(out, 'trim', F, u0 + 0.08, u1 - 0.08, y + 0.15, y + 1.15, 1, 1.38, WHITE);
  flat(out, 'trim', F, u1 - 0.08, u0 + 0.08, y + 0.15, y + 1.15, 1, SHADE);
  for (const s of [u0 + 0.08, u1 - 0.42]) stud(out, 'trim', F, s, s + 0.34, y + 0.15, y + 1.15, 0, 1, WHITE);
  if (detail < 3) return;
  brackets(out, F, u0 + 0.2, u1 - 0.2, y - 0.3, 0.75, 0, 1.15, 2.1, 0.24);
  const n = Math.floor((u1 - u0 - 0.8) / 0.8);
  for (const k of range(n)) if (k % 6 !== 5) pane(out, 'trim', F, disc((u0 + u1) / 2 + (k - (n - 1) / 2) * 0.8, y + 0.67, 0.29, 6), 1.43, SHADE);
}
/** A twisted corner shaft of the wings and pavilions. */
const shaft = (out, [x, z], y, Y, r = 0.3) => lathe(out, 'trim', [x, z], [[y, r * 1.5, r * 1.5], [y + 0.5, r, r], [Y - 0.5, r, r], [Y, r * 1.5, r * 1.5]], 6, WHITE, { capTop: false });

// ------------------------------------------------------------------------------------------------- wings

/** A hipped copper roof with a flat cresting on top. */
function hipped(out, [x0, z0, x1, z1], y, Y, inset, detail, { ends = [1, 1] } = {}) {
  const top = [x0 + inset, z0 + (ends[0] ? inset : 0), x1 - inset, z1 - (ends[1] ? inset : 0)];
  mansard(out, 'copper', [x0, z0, x1, z1], y, top, Y, COPPER, { topColor: LEAD, dark: COPPER });
  if (detail > 1) {
    const h = 0.7;
    for (const [a, b] of [[[top[0], top[3]], [top[2], top[3]]], [[top[2], top[3]], [top[2], top[1]]], [[top[2], top[1]], [top[0], top[1]]], [[top[0], top[1]], [top[0], top[3]]]])
      stud(out, 'copper', wallFace(a, b), 0, Math.hypot(b[0] - a[0], b[1] - a[1]), Y, Y + h, -0.25, 0, SEAM);
  }
}
/** A small round dormer on a roof slope, looking the way F does. */
function dormer(out, F, u, y, d) {
  stud(out, 'copper', F, u - 0.6, u + 0.6, y, y + 1, d - 1.6, d, SEAM);
  pane(out, 'glass', F, disc(u, y + 0.52, 0.36), d + 0.06, DEEP);
}

function wing(out, [x0, x1], detail, rear) {
  const path = [[x0, HALF], [x0, REACH], [x1, REACH], [x1, HALF]];
  const outer = rear ? [path[0], path[1]] : [path[2], path[3]],
    inner = rear ? [path[2], path[3]] : [path[0], path[1]];
  // The long side toward the street or the Ring.
  if (rear) front(out, ...outer, detail, { n: 6, top: WING, rows: 'GMU', open: (k) => k > 3 });
  else front(out, ...outer, detail, { n: 4, m1: 10, top: WING, rows: 'GMU', open: (k) => k < 3 });
  // The end over the court pavement: three open arches, balconies on both upper floors.
  const F = front(out, path[1], path[2], detail, { n: 3, m0: 1.3, m1: 1.3, top: WING, rows: 'GMU', open: () => true, roses: true, half: 1.75 });
  balcony(out, F, 0.5, F.length - 0.5, B1, detail);
  balcony(out, F, 0.7, F.length - 0.7, B2, detail);
  // The side toward the other wing: one bay stands clear of the gallery.
  const [p, q] = inner;
  const cut = rear ? [p, [p[0], LINK]] : [[q[0], LINK], q];
  const rest = rear ? [[p[0], LINK + 0.02], [q[0], HALF - 0.3]] : [[p[0], HALF - 0.3], [q[0], LINK + 0.02]];
  front(out, ...cut, detail, { n: 1, m0: 0.7, m1: 0.7, top: WING, rows: 'GMU', open: () => true });
  const R = wallFace(...rest);
  flat(out, 'stone', R, 0, R.length, -1.2, WING - 0.02, 0, STONE);
  if (detail > 1) for (const k of range(4)) flat(out, 'glass', R, (rear ? 1 : 9) + k * 3.6, (rear ? 1 : 9) + k * 3.6 + 1.3, 19, 21, 0.12, GLASS);
  belt(out, path, B1, detail);
  belt(out, path, B2, detail);
  eaves(out, path, WING, detail);
  parapet(out, path, WING, 1.15, detail);
  if (detail === 3) {
    brackets(out, wallFace(...outer), 0.5, rear ? 29 : 20, WING - 0.36, 0.34, 0.3, 0.8, 1.4, 0.18);
    brackets(out, F, 0.3, F.length - 0.3, WING - 0.36, 0.34, 0.3, 0.8, 1.4, 0.18);
    for (const [x, sx] of [[x0, -1], [x1, 1]]) for (const [y, Y] of [[1.4, B1 - 0.4], [B1 + 0.2, B2 - 0.4], [B2 + 0.2, WING - 1]]) shaft(out, [x + sx * 0.12, REACH + 0.12], y, Y);
  }
  // Roof, chimney-like corner piers.
  const e = [x0 + 0.5, HALF - 0.2, x1 - 0.5, REACH - 0.5];
  hipped(out, e, WING, 26.9, 5.6, detail, { ends: [0, 1] });
  if (detail) for (const x of [x0 + 0.75, x1 - 0.75]) {
    block(out, 'trim', x - 0.7, REACH - 1.45, x + 0.7, REACH - 0.05, WING, 25.3, PALE, { top: detail < 2 });
    if (detail > 1) block(out, 'trim', x - 0.95, REACH - 1.7, x + 0.95, REACH + 0.2, 25.3, 25.95, WHITE, { bottom: true });
  }
  if (detail === 3) for (const S of [wallFace(...outer), wallFace(...inner)]) for (const k of range(5)) dormer(out, S, (S.normal[0] < 0) === rear ? 3.4 + k * 5.2 : S.length - 3.4 - k * 5.2, 24.3, -2.6);
}

/** The two-storey gallery between the wings, the low range behind it and the court's walls. */
function gallery(out, detail) {
  const [a, b] = [REAR[1], FORE[0]];
  const F = front(out, [a, LINK], [b, LINK], detail, { n: 7, m0: 0.6, m1: 0.6, top: LOW + 0.5, rows: 'GM', open: () => true, half: 1.4, door: 3 });
  balcony(out, F, 0.3, F.length - 0.3, B1, detail);
  const path = [[a, LINK], [b, LINK]];
  eaves(out, path, LOW + 0.5, detail, 1.1, 1.2);
  parapet(out, path, LOW + 0.5, 1, detail, { d: 0.5 });
  if (detail === 3) brackets(out, F, 0.2, F.length - 0.2, LOW + 0.1, 0.6, 0.3, 0.95, 2, 0.2);
  // Its roof runs into the wings at both ends.
  const [z0, z1, y, Y] = [34.8, LINK, LOW + 0.5, 22];
  face(out, 'copper', [[a, y, z1 - 0.2], [b, y, z1 - 0.2], [b, Y, 40], [a, Y, 40]], [0, 1, 1], COPPER);
  face(out, 'copper', [[a, y, z0], [b, y, z0], [b, Y, 37.8], [a, Y, 37.8]], [0, 1, -1], COPPER);
  face(out, 'copper', [[a, Y, 40], [b, Y, 40], [b, Y, 37.8], [a, Y, 37.8]], UP, LEAD);
  if (detail > 1) stud(out, 'copper', facade([a, 40], [1, 0]), 0, b - a, Y, Y + 0.6, -0.3, 0, SEAM);
  if (detail === 3) for (const k of [0, 1, 2]) dormer(out, F, 7 + k * 7, 19, -1.1);
  const C = facade([b, z0], [-1, 0]);
  flat(out, 'stone', C, 0, b - a, -1.2, y, 0, STONE);
  const D = facade([a, 25.45], [1, 0]);
  flat(out, 'stone', D, 0, b - a, -1.2, 22.5, 0, STONE);
  if (detail > 1) for (const k of range(6)) for (const y of [9, 18.4]) {
    flat(out, 'glass', D, 2.2 + k * 4.4, 3.8 + k * 4.4, y, y + 2.6, 0.12, GLASS);
    if (y < 10) flat(out, 'glass', C, 2.2 + k * 4.4, 3.8 + k * 4.4, y, y + 2.6, 0.12, GLASS);
  }
  face(out, 'copper', [[a, 22.5, 25.45], [b, 22.5, 25.45], [b, 22.5, HALF], [a, 22.5, HALF]], UP, LEAD);
}

/** The low range from the front wing to the Ring, nine bays long. */
function sideRange(out, detail) {
  const path = [[FORE[1], SIDE], [50.1, SIDE], [50.1, 18.9]];
  front(out, path[0], path[1], detail, { n: 9, top: LOW, rows: 'GM' });
  const F = wallFace(path[1], path[2]);
  flat(out, 'stone', F, 0, F.length, -1.2, LOW, 0, STONE);
  mullioned(out, F, F.length / 2, detail, { r: 1.7 });
  if (detail < 2) flat(out, 'glass', F, F.length / 2 - 1.3, F.length / 2 + 1.3, 0.6, 4.6, 0.12, DOOR);
  else {
    paired(out, F, F.length / 2, detail, DOOR);
    for (const u of [0.38, 2.6, F.length - 2.6, F.length - 0.38]) {
      stud(out, 'trim', F, u - 0.36, u + 0.36, 1.4, B1 - 0.4, 0, 0.24, PALE, { top: false });
      stud(out, 'trim', F, u - 0.38, u + 0.38, -1.2, 1.4, 0, 0.5, PALE);
      stud(out, 'trim', F, u - 0.33, u + 0.33, B1 + 0.2, LOW - 1, 0, 0.24, PALE, { top: false });
    }
    stud(out, 'trim', F, 2.5, F.length - 2.5, -1.2, 0.4, 0, 1.5, WHITE);
  }
  belt(out, path, B1, detail);
  eaves(out, path, LOW, detail, 0.75, 0.9);
  parapet(out, path, LOW, 1.05, detail);
  if (detail === 3) for (const [y, Y] of [[1.4, B1 - 0.4], [B1 + 0.2, LOW - 1]]) shaft(out, [50.22, SIDE + 0.12], y, Y);
  face(out, 'copper', [[FORE[1], LOW, SIDE], [50.1, LOW, SIDE], [50.1, LOW, HALF], [FORE[1], LOW, HALF]], UP, LEAD);
}

// -------------------------------------------------------------------------------------------- main block

/** The curved roof over auditorium and stage: steep at the eaves, flattening to a narrow crested top. */
function vault(out, detail) {
  const n = pick(detail, 2, 3, 5, 8);
  const [x0, x1, z, y, Y] = [X0 + 0.7, X1 - 0.9, HALF - 0.7, MAIN, 40.3];
  const [dx, dz] = [11.5, 15];
  const [a0, a1] = [1.18, 0.25];
  const at = (t) => {
    const a = a0 + (a1 - a0) * t;
    const s = (Math.sin(a0) - Math.sin(a)) / (Math.sin(a0) - Math.sin(a1));
    const h = (Math.cos(a) - Math.cos(a0)) / (Math.cos(a1) - Math.cos(a0));
    return [s, y + (Y - y) * h];
  };
  const ring = (t) => {
    const [s, h] = at(t);
    return [x0 + s * dx, z - s * dz, x1 - s * dx, h];
  };
  for (const i of range(n)) {
    const [a, b, c, h] = ring(i / n),
      [A, B, C, H] = ring((i + 1) / n);
    quad4(out, 'copper', [a, h, b], [c, h, b], [C, H, B], [A, H, B], COPPER);
    quad4(out, 'copper', [c, h, -b], [a, h, -b], [A, H, -B], [C, H, -B], COPPER);
    quad4(out, 'copper', [c, h, b], [c, h, -b], [C, H, -B], [C, H, B], COPPER);
    quad4(out, 'copper', [a, h, -b], [a, h, b], [A, H, B], [A, H, -B], COPPER);
  }
  const [A, B, C] = ring(1);
  quad4(out, 'copper', [A, Y, B], [C, Y, B], [C, Y, -B], [A, Y, -B], LEAD);
  if (detail < 2) return;
  const loop = [[A, B], [C, B], [C, -B], [A, -B]];
  sweep(out, 'copper', loop, [[0, Y], [0.12, Y + 0.2], [0.12, Y + 0.9], [-0.25, Y + 0.9], [-0.25, Y]], SEAM);
  if (detail < 3) return;
  // Raised ribs, and the small oval dormers low on the slopes.
  both(out, (half) => {
    for (let k = 0; k < 11; k++) {
      const x = -48 + k * 7.6;
      for (const i of range(n)) {
        const [, b, , h] = ring(i / n),
          [, B1z, , H] = ring((i + 1) / n);
        const l = Math.hypot(B1z - b, H - h),
          [ny, nz] = [(-(B1z - b) / l) * 0.16, ((H - h) / l) * 0.16];
        const v = [[x - 0.17, h, b], [x + 0.17, h, b], [x + 0.17, H, B1z], [x - 0.17, H, B1z]];
        const w = v.map(([p, q, r]) => [p, q + ny, r + nz]);
        quad4(half, 'copper', ...w, SEAM);
        face(half, 'copper', [v[0], w[0], w[3], v[3]], [-1, 0, 0], SEAM);
        face(half, 'copper', [v[1], w[1], w[2], v[2]], [1, 0, 0], SEAM);
      }
    }
  });
  for (const k of range(9)) stud(out, 'copper', facade([0, B + 0.2], [1, 0]), A + 4 + k * 8.4, A + 4.3 + k * 8.4, Y, Y + 1.05, -0.5, 0.05, CREST);
}

/** A corner pavilion rising through the main eaves: louvred windows, scrolls and a small steep roof. */
function pavilion(out, x0, x1, detail) {
  const [z0, z1] = [HALF - 5.3, HALF - 0.4];
  const [y, Y] = [MAIN, 31.8];
  block(out, 'stone', x0, z0, x1, z1, y, Y, PALE);
  const path = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
  if (detail > 1) sweep(out, 'trim', path, [[0, Y - 0.35], [0.35, Y - 0.1], [0.35, Y + 0.15], [-0.4, Y + 0.15]], WHITE);
  mansard(out, 'copper', [x0 + 0.2, z0 + 0.2, x1 - 0.2, z1 - 0.2], Y + (detail > 1 ? 0.15 : 0), [x0 + 1, z0 + 1, x1 - 1, z1 - 1], 33.7, COPPER, { topColor: CREST });
  if (detail > 1) block(out, 'copper', x0 + 0.8, z0 + 0.8, x1 - 0.8, z1 - 0.8, 33.65, 34.05, CREST, { bottom: true });
  const faces = [facade([(x0 + x1) / 2, z1], [1, 0]), x0 < 0 ? facade([x0, (z0 + z1) / 2], [0, 1]) : facade([x1, (z0 + z1) / 2], [0, -1])];
  for (const F of faces) {
    if (detail < 2) flat(out, 'glass', F, -1.1, 1.1, 29, 31, 0.12, RED);
    else for (const s of [-1, 1]) {
      flat(out, 'glass', F, s * 0.62 - 0.45, s * 0.62 + 0.45, 29, 31.1, 0.12, RED);
      if (detail === 3) {
        for (const q of range(4)) flat(out, 'glass', F, s * 0.62 - 0.36, s * 0.62 + 0.36, 29.15 + q * 0.5, 29.3 + q * 0.5, 0.18, DEEP);
        stud(out, 'trim', F, s * 1.35 - 0.22, s * 1.35 + 0.22, y, Y - 0.35, 0, 0.32, WHITE, { top: false });
      }
    }
  }
  if (detail === 3) for (const [x, z] of [[x0 + 0.2, z1 - 0.2], [x1 - 0.2, z1 - 0.2]]) {
    block(out, 'trim', x - 0.45, z - 0.45, x + 0.55, z + 0.65, y, 30.6, WHITE);
    lathe(out, 'trim', [x + 0.05, z + 0.1], [[30.6, 0.5, 0.5], [31, 0.35, 0.35], [31.7, 0.6, 0.6], [32.2, 0, 0]], 6, WHITE);
  }
}

function mainBlock(out, detail) {
  // The stage end: seven bays between plain corners.
  front(out, [X0, -HALF], [X0, HALF], detail, { n: 7, m0: 5.4, m1: 5.4, top: MAIN, rows: 'GMN' });
  const E = facade([X0, 0], [0, 1]);
  both(out, (half) => {
    const R = wallFace([X0, HALF], [REAR[0], HALF]);
    flat(half, 'stone', R, 0, R.length, -1.2, MAIN, 0, STONE);
    const S = facade([REAR[0], HALF], [1, 0]),
      at = (x) => x - REAR[0];
    flat(half, 'stone', S, 0, at(FORE[1]), 16, MAIN, 0, STONE);
    front(half, [FORE[1], HALF], [35, HALF], detail, { n: 7, m0: 0.6, m1: 0.6, top: MAIN, from: 16, rows: 'N' });
    flat(half, 'stone', S, at(35), at(X1), 16, MAIN, 0, STONE);
    const N = facade([X1, HALF], [0, -1]);
    flat(half, 'stone', N, 0, HALF, 16, MAIN, 0, STONE);
    for (const k of [0, 1, 2]) mullioned(half, N, HALF - 2.1 - k * 4.2, detail, { low: 20.6, head: 24.2, half: 0.95, blind: false });
    // Corner bays: the gate with blank panels over it, and two mullioned windows above.
    for (const [F, u, gate] of [[R, R.length / 2, true], [S, at(37.7), false]]) {
      const o = { half: 1, blind: false };
      mullioned(half, F, u, detail, { low: 18.4, head: 21.8, ...o });
      mullioned(half, F, u, detail, { low: 23.4, head: 26.2, ...o });
      if (!gate) continue;
      if (detail < 2) flat(half, 'glass', F, u - 1.6, u + 1.6, 0, 4.8, 0.12, GATE);
      else {
        pane(half, 'glass', F, arch(u, 1.65, 0, 3.5, 1.65, detail + 1), 0.1, GATE);
        archivolt(half, F, u, 1.65, 3.5, 0.35, 0.24, detail + 1);
        for (const [a, b, y, Y, c] of [[u - 1.7, u + 1.7, 9.6, 12.4, PALE], [u - 1.2, u + 1.2, 10.1, 11.9, SHADE], [u - 1.7, u + 1.7, 14, 16, PALE]]) if (detail === 3) flat(half, 'trim', F, a, b, y, Y, c === SHADE ? 0.12 : 0.06, c);
      }
    }
    // Roundels on the corners of the two ends.
    for (const F of [facade([X1, HALF - 2.7], [0, -1]), facade([X0, HALF - 2.7], [0, 1])]) {
      if (detail < 2) continue;
      pane(half, 'trim', F, disc(0, 23.6, 1.25, detail === 3 ? 12 : 8), 0.14, PALE);
      pane(half, 'trim', F, disc(0, 23.6, 0.8, detail === 3 ? 12 : 6), 0.2, SHADE);
      if (detail === 3) for (const u of [-2.3, 2.3]) stud(half, 'trim', F, u - 0.33, u + 0.33, F.normal[0] > 0 ? 19.5 : B2 + 0.3, MAIN - 1.4, 0, 0.24, PALE, { top: false });
    }
    if (detail > 1) for (const u of [-2.3, 2.3]) for (const [y, Y] of [[-1.2, B1 - 0.4], [B1 + 0.2, B2 - 0.4]]) stud(half, 'trim', facade([X0, HALF - 2.7], [0, 1]), u - 0.36, u + 0.36, y, Y, 0, 0.26, PALE, { top: false });
    pavilion(half, X0 + 0.4, X0 + 5.6, detail);
    pavilion(half, X1 - 5.6, X1 - 0.4, detail);
    belt(half, [[X0, 0], [X0, HALF], [REAR[0], HALF]], B1, detail);
    belt(half, [[X0, 0], [X0, HALF], [REAR[0], HALF]], B2, detail);
    const path = [[X0, 0], [X0, HALF], [X1, HALF], [X1, 0]];
    eaves(half, path, MAIN, detail, 1.1, 1.5);
    const p = [X0 + 5.7, X1 - 5.7];
    parapet(half, [[p[0], HALF], [p[1], HALF]], MAIN, 1.15, detail);
    parapet(half, [[X0, 0], [X0, HALF - 5.4]], MAIN, 1.15, detail);
    parapet(half, [[X1, HALF - 5.4], [X1, 8.2]], MAIN, 1.15, detail);
    if (detail === 3) {
      brackets(half, S, at(5.4), at(X1) - 0.3, MAIN - 0.47, 0.6, 0.3, 0.95, 2.1);
      brackets(half, E, 0.2, HALF - 0.3, MAIN - 0.47, 0.6, 0.3, 0.95, 1.9);
      brackets(half, S, at(X0) + 0.3, -0.3, MAIN - 0.47, 0.6, 0.3, 0.95, 1.9);
      brackets(half, N, 0.3, HALF - 0.3, MAIN - 0.47, 0.6, 0.3, 0.95, 1.9);
      for (const [x, y, Y] of [[X0, 1.4, B1 - 0.4], [X0, B1 + 0.2, B2 - 0.4], [X0, B2 + 0.2, MAIN - 1.6]]) shaft(half, [x - 0.12, HALF + 0.12], y, Y);
      shaft(half, [X1 + 0.12, HALF + 0.12], FRONT + 0.2, MAIN - 1.6);
    }
  });
  vault(out, detail);
  attic(out, detail);
}

/** The ornamental attic over the loggia front: two pairs of open arches beside an inscribed gable. */
function attic(out, detail) {
  const [x0, x1, y, top] = [38.9, 40.2, MAIN, 33.6];
  const F = facade([x1, 0], [0, -1]);
  if (detail < 2) {
    block(out, 'trim', x0, -8.2, x1, 8.2, y, top, PALE);
    block(out, 'trim', x0, -2.4, x1, 2.4, top, 36.4, PALE);
    if (detail) for (const u of [-5.2, 5.2]) flat(out, 'copper', F, u - 1.7, u + 1.7, 29.6, 32.4, 0.12, COPPER);
    return;
  }
  block(out, 'trim', x0, -8.2, x1, 8.2, y, top, PALE);
  block(out, 'trim', x0 - 0.25, -8.5, x1 + 0.3, 8.5, top, top + 0.35, WHITE, { bottom: true });
  for (const s of [-1, 1]) {
    for (const u of [4.1, 6.1]) pane(out, 'copper', F, arch(s * u, 0.72, 29.2, 31.4, 0.72, detail === 3 ? 4 : 2), 0.12, COPPER);
    for (const u of [2.75, 7.6]) stud(out, 'trim', F, s * u - 0.45, s * u + 0.45, y, top, 0, 0.3, WHITE, { top: false });
    if (detail === 3) for (const u of [3.25, 5.1, 6.95]) stud(out, 'trim', F, s * u - 0.13, s * u + 0.13, 29.2, 31.4, 0, 0.26, WHITE);
    // Scrolls beside the gable.
    face(out, 'trim', [[s * 3.9, top + 0.35], [s * 2.3, top + 0.35], [s * 2.3, 36]].map(([u, v]) => F.P(u, v, -0.2)), out3(F), PALE);
    face(out, 'trim', [[s * 3.9, top + 0.35], [s * 2.3, top + 0.35], [s * 2.3, 36]].map(([u, v]) => F.P(u, v, -1)), out3(F, -1), PALE);
    face(out, 'trim', [F.P(s * 3.9, top + 0.35, -0.2), F.P(s * 2.3, 36, -0.2), F.P(s * 2.3, 36, -1), F.P(s * 3.9, top + 0.35, -1)], [0, 1, -s], WHITE);
  }
  block(out, 'trim', x0, -2.35, x1 + 0.1, 2.35, top + 0.35, 36.3, PALE);
  block(out, 'trim', x0 - 0.2, -2.6, x1 + 0.4, 2.6, 36.3, 36.65, WHITE, { bottom: true });
  const head = arch(0, 1.35, 36.65, 36.65, 1.35, detail === 3 ? 5 : 3).slice(1, -1);
  pane(out, 'trim', F, head, 0.05, PALE);
  fan(out, 'trim', head.map(([u, v]) => F.P(u, v, -1)), PALE);
  reveal(out, 'trim', F, head, head, -1, 0.05, WHITE);
  if (detail === 3) {
    pane(out, 'trim', F, disc(0, 37.2, 0.42), 0.12, SHADE);
    for (const v of [32.4, 31.5]) flat(out, 'bronze', F, -1.6, 1.6, v - 0.6, v, 0.12, GOLD);
    flat(out, 'trim', F, -1.9, 1.9, 34.5, 35.7, 0.18, SHADE);
  }
  for (const s of [-1, 1]) lathe(out, 'trim', [39.6, s * 2.2], [[36.65, 0.35, 0.35], [37.1, 0.25, 0.25], [37.7, 0.45, 0.45], [38.5, 0.2, 0.2], [38.8, 0, 0]], 6, WHITE);
  lathe(out, 'trim', [39.7, 0], [[37.95, 0.3, 0.3], [38.4, 0.35, 0.35], [38.9, 0, 0]], 5, WHITE);
}

// ------------------------------------------------------------------------------------------ the Ring front

/** The loggia front: an open arcade, five glazed arches with bronze figures, and the winged horses. */
function ringFront(out, detail) {
  const F = facade([NOSE, 0], [0, -1]);
  const step = 4.54,
    edge = 2.5 * step,
    end = 15.7;
  const sill = 7.5;
  if (detail < 2) {
    flat(out, 'stone', F, -end, end, -1.2, FRONT, 0, STONE);
    for (const k of range(5)) {
      const u = (k - 2) * step;
      pane(out, 'glass', F, arch(u, 1.6, 0, 3.9, 1.6, 2), 0.12, DEEP);
      pane(out, 'glass', F, arch(u, 1.7, 8.4, 12.7, 1.7, 2), 0.12, GLASS);
    }
    flat(out, 'trim', F, -end, end, 16.1, 17.4, 0.12, SHADE);
  } else {
    for (const s of [-1, 1]) flat(out, 'stone', F, s > 0 ? edge : -end, s > 0 ? end : -edge, -1.2, FRONT, 0, STONE);
    flat(out, 'stone', F, -edge, edge, 15.3, FRONT, 0, STONE);
    const n = detail === 3 ? 5 : 2;
    for (const k of range(5)) {
      const u = (k - 2) * step,
        [a, b] = [u - step / 2, u + step / 2];
      pierced(out, 'stone', F, a, b, -1.2, sill, opening(out, F, u, 1.55, 0, 3.95, 3.2, detail), 0, STONE);
      pierced(out, 'stone', F, a, b, sill, 15.3, opening(out, F, u, 1.68, sill, 12.7, 1.1, detail, GLASS), 0, STONE);
      archivolt(out, F, u, 1.55, 3.95, 0.36, 0.24, n);
      archivolt(out, F, u, 1.68, 12.7, 0.38, 0.26, n);
      // The balustrade between the piers, the glazing bars and the bronze on its pedestal.
      stud(out, 'trim', F, u - 1.68, u + 1.68, sill, sill + 0.95, -0.35, 0.05, WHITE);
      flat(out, 'trim', F, u + 1.68, u - 1.68, sill, sill + 0.95, -0.35, SHADE);
      flat(out, 'trim', F, u - 1.4, u + 1.4, sill + 0.22, sill + 0.72, 0.11, SHADE);
      stud(out, 'trim', F, u - 0.38, u + 0.38, sill, sill + 1.5, -0.55, 0.16, WHITE);
      if (detail === 3) {
        figure(out, F.P(u, sill + 1.5, -0.2), 2.5);
        for (const w of [-0.75, 0.75]) stud(out, 'glass', F, u + w - 0.06, u + w + 0.06, sill, 14.1, -1.1, -0.95, DEEP, { top: false });
        stud(out, 'glass', F, u - 1.68, u + 1.68, 12.35, 12.65, -1.1, -0.85, DEEP, { bottom: true });
        for (const w of [-0.68, 0.68]) flat(out, 'glass', F, u + w - 0.5, u + w + 0.5, 0.05, 3.7, -3.1, DOOR);
        pane(out, 'trim', F, disc(u, 6.35, 0.5), 0.12, SHADE);
        flat(out, 'trim', F, u - 1.7, u + 1.7, 16.2, 17.35, 0.1, SHADE);
      }
    }
    // Piers between the arches, and the panelled corner bays.
    for (const v of [-end + 0.45, -edge, -1.5 * step, -0.5 * step, 0.5 * step, 1.5 * step, edge, end - 0.45]) {
      stud(out, 'trim', F, v - 0.45, v + 0.45, 1.5, B1 - 0.4, 0, 0.3, PALE, { top: false });
      stud(out, 'trim', F, v - (Math.abs(v) > 15 ? 0.45 : 0.68), v + (Math.abs(v) > 15 ? 0.45 : 0.68), -1.2, 1.5, 0, 0.6, WHITE);
      stud(out, 'trim', F, v - 0.42, v + 0.42, B1 + 0.2, 17.9, 0, 0.3, PALE, { top: false });
      if (detail === 3) for (const [y, w] of [[3.75, 0.7], [12.5, 0.66], [15.3, 0.5]]) if (Math.abs(v) < 15) stud(out, 'trim', F, v - w, v + w, y, y + 0.3, 0, 0.4, WHITE, { bottom: true });
    }
    if (detail === 3) for (const s of [-1, 1]) {
      const u = s * 13.3;
      pane(out, 'trim', F, disc(u, 13.9, 0.95, 12), 0.12, WHITE);
      pane(out, 'trim', F, disc(u, 13.9, 0.66, 8), 0.18, SHADE);
      flat(out, 'trim', F, u - 1, u + 1, 9, 12.3, 0.08, PALE);
      flat(out, 'trim', F, u - 0.55, u + 0.55, 9.9, 11.4, 0.14, SHADE);
      flat(out, 'trim', F, u - 1.05, u + 1.05, 2.1, 5.6, 0.08, PALE);
      flat(out, 'trim', F, u - 1.1, u + 1.1, 16.2, 17.35, 0.1, SHADE);
    }
  }
  both(out, (half) => {
    const path = [[X1, 21.3], [45, 21.3], [45, 18.9], [52.8, 18.9], [52.8, end], [NOSE, end], [NOSE, 0]];
    wallRun(half, 'stone', path.slice(0, 5), -1.2, FRONT, STONE);
    // Where the front block stands out beside the main block, its end shows over the roof of the low range.
    flat(half, 'stone', facade([X1, HALF], [0, 1]), 0, 21.3 - HALF, LOW, FRONT, 0, STONE);
    const S = front(half, path[4], path[5], detail, { n: 1, m0: 0.6, m1: 0.6, top: FRONT, rows: 'GM', open: () => true, roses: true });
    belt(half, path.slice(3), B1, detail);
    // The great cornice on its brackets.
    sweep(half, 'trim', path, detail > 1 ? [[0, 17.7], [0.35, 17.85], [0.35, 18.1], [1.45, 18.75], [1.65, FRONT], [-0.6, FRONT + 0.02]] : [[0, 17.8], [1.5, 18.7], [1.6, FRONT], [-0.6, FRONT + 0.02]], PALE, { closed: false });
    if (detail === 3) {
      brackets(half, F, -end + 0.15, 0, 18.72, 0.85, 0.35, 1.2, 1.18, 0.17);
      brackets(half, S, 0.2, S.length - 0.15, 18.72, 0.85, 0.35, 1.2, 1.18, 0.17);
      for (const [x, z] of [[NOSE + 0.12, end + 0.12], [52.92, 19.02]]) for (const [y, Y] of [[1.4, B1 - 0.4], [B1 + 0.2, 12.5], [12.9, 17.7]]) shaft(half, [x, z], y, Y);
    }
    parapet(half, path.slice(0, 5), FRONT, 0.95, detail, { d: 0.35 });
    parapet(half, [[NOSE, 11.4], [NOSE, 0]], FRONT, 0.95, detail, { d: 0.35 });
    fan(half, 'copper', [[X1, 21.3], [45, 21.3], [45, 0], [X1, 0]].map(([x, z]) => [x, FRONT, z]), LEAD);
    fan(half, 'copper', [[45, 18.9], [52.8, 18.9], [52.8, 0], [45, 0]].map(([x, z]) => [x, FRONT, z]), LEAD);
    fan(half, 'copper', [[52.8, end], [NOSE, end], [NOSE, 0], [52.8, 0]].map(([x, z]) => [x, FRONT, z]), LEAD);
    // Pedestal and winged horse.
    block(half, 'trim', 52.5, 11.5, NOSE + 0.5, end + 0.5, FRONT, 20.6, WHITE);
    if (detail > 1) {
      lathe(half, 'trim', [55.5, 13.6], [[20.6, 2.6, 2.6], [21, 2.3, 2.3], [21.9, 1.75, 1.75]], 4, PALE, { rotation: Math.PI / 4 });
      block(half, 'trim', 54, 12.1, 57, 15.1, 21.9, 22.2, WHITE, { bottom: true });
    } else block(half, 'trim', 54.1, 12.2, 56.9, 15, 20.6, 22.2, PALE);
    pegasus(half, [55.5, 22.2, 13.6], detail);
  });
}

/** A standing figure, h metres tall. */
function figure(out, [x, y, z], h) {
  const r = h * 0.15;
  lathe(out, 'bronze', [x, z], [[y, r * 1.05, r * 1.05], [y + h * 0.5, r * 0.85, r * 0.85], [y + h * 0.76, r * 1.1, r * 1.1], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.9, r * 0.55, r * 0.55], [y + h, r * 0.2, r * 0.2]], 6, HORSE);
}
/** Hähnel's winged horse led by a muse, turned outward from the front. */
function pegasus(out, [x, y, z], detail) {
  const c = Math.cos(0.75),
    s = Math.sin(0.75);
  const P = (a, h, b) => [x + a * c - b * s, y + h, z + a * s + b * c];
  const B = (a, b, w, d) => beam(out, 'bronze', P(...a), P(...b), w, d, HORSE);
  if (detail < 2) {
    B([-1.1, 1.6, 0], [0.9, 1.8, 0], 0.8, 0.9);
    B([0.8, 1.7, 0], [1.4, 3.2, 0], 0.5, 0.6);
    B([-0.9, 0, 0], [-0.9, 1.5, 0], 0.5, 0.5);
    B([0.7, 0, 0], [0.7, 1.5, 0], 0.5, 0.5);
    return B([-0.1, 2.4, -1.6], [-0.1, 2.4, 1.6], 0.7, 0.15);
  }
  B([-1.2, 1.55, 0], [-0.1, 1.6, 0], 0.72, 0.8);
  B([-0.25, 1.62, 0], [0.95, 1.8, 0], 0.76, 0.86);
  B([0.7, 1.9, 0], [1.3, 2.85, 0], 0.4, 0.6);
  B([1.15, 2.9, 0], [1.75, 2.4, 0], 0.3, 0.38);
  for (const [a, b, f] of [[-1, 0.22, -0.1], [-0.85, -0.22, 0.2], [0.65, 0.22, 0], [0.8, -0.22, 0.5]]) {
    B([a, 1.35, b], [a + f * 0.6, f > 0.4 ? 1 : 0.7, b], 0.26, 0.28);
    B([a + f * 0.6, f > 0.4 ? 1.05 : 0.75, b], [a + f * 0.4, f > 0.4 ? 0.45 : 0, b], 0.2, 0.2);
  }
  B([-1.2, 1.7, 0], [-1.6, 0.6, 0], 0.22, 0.28);
  for (const t of [-1, 1]) {
    B([0.35, 2.05, t * 0.3], [-0.05, 2.45, t * 1.2], 0.9, 0.16);
    B([-0.05, 2.45, t * 1.15], [-0.35, 2.2, t * 1.95], 0.65, 0.14);
  }
  // The rider's place is taken by the muse walking at the shoulder.
  const [mx, , mz] = P(-0.1, 0, -0.75);
  figure(out, [mx, y, mz], 3.1);
  B([-0.1, 2.5, -0.75], [0.35, 3.3, -0.85], 0.17, 0.17);
}

// --------------------------------------------------------------------------------------------------- levels

function build(out, detail) {
  both(out, (half) => {
    wing(half, REAR, detail, true);
    wing(half, FORE, detail, false);
    gallery(half, detail);
    sideRange(half, detail);
  });
  mainBlock(out, detail);
  ringFront(out, detail);
}

/** Seen from kilometres away: the masses, the green roofs, bands of windows and the two horses. */
function skyline(out) {
  const strip = (F, u, U, y, Y) => flat(out, 'glass', F, u, U, y, Y, 0.3, rgb('857a66'));
  block(out, 'stone', X0, -HALF, X1, HALF, -1.2, MAIN, STONE);
  vault(out, 0);
  attic(out, 0);
  const R = facade([X0, 0], [0, 1]);
  for (const [y, Y] of [[1, 5], [8.5, 12.4], [18.6, 22.6]]) strip(R, -13, 13, y, Y);
  both(out, (half) => {
    const s = (F, u, U, y, Y) => flat(half, 'glass', F, u, U, y, Y, 0.3, rgb('857a66'));
    for (const [[x0, x1], rear] of [[REAR, true], [FORE, false]]) {
      block(half, 'stone', x0, HALF - 0.1, x1, REACH, -1.2, 23.9, STONE);
      mansard(half, 'copper', [x0 + 0.4, HALF, x1 - 0.4, REACH - 0.4], 23.9, [x0 + 6, HALF, x1 - 6, REACH - 6], 27.2, COPPER, { topColor: COPPER });
      const E = facade([x0, REACH], [1, 0]),
        L = rear ? facade([x0, HALF], [0, 1]) : facade([x1, REACH], [0, -1]);
      for (const [y, Y] of [[0.5, 5.2], [8.5, 12.4], [18, 20.6]]) {
        s(E, 1.5, 15.1, y, Y);
        s(L, 1.5, rear ? 28.5 : 19, y, Y);
      }
    }
    block(half, 'stone', REAR[1] - 0.1, 34.8, FORE[0] + 0.1, LINK, -1.2, 18.6, STONE);
    mansard(half, 'copper', [REAR[1] - 0.1, 35, FORE[0] + 0.1, LINK - 0.2], 18.6, [REAR[1] - 0.1, 37.8, FORE[0] + 0.1, 40], 22.2, COPPER, { topColor: COPPER });
    block(half, 'stone', REAR[1] - 0.1, HALF - 0.1, FORE[0] + 0.1, 25.45, -1.2, 22.5, STONE, { });
    block(half, 'stone', FORE[1] - 0.1, HALF - 0.1, 50.1, SIDE, -1.2, 18.1, STONE);
    block(half, 'stone', X1 - 0.1, 0, 52.8, 18.9, -1.2, 20.2, STONE);
    const G = facade([REAR[1], LINK], [1, 0]),
      S = facade([FORE[1], SIDE], [1, 0]),
      T = facade([5, HALF], [1, 0]);
    for (const [y, Y] of [[0.5, 5.2], [8.5, 12.4]]) {
      s(G, 0.6, 27.4, y, Y);
      s(S, 1, 44, y, Y);
    }
    s(T, 0.6, 29, 18.8, 22.6);
    for (const x of [X0 + 0.2, X1 - 5.6]) {
      block(half, 'stone', x, HALF - 5.4, x + 5.4, HALF - 0.2, MAIN, 31.9, PALE);
      mansard(half, 'copper', [x, HALF - 5.4, x + 5.4, HALF - 0.2], 31.9, [x + 1, HALF - 4.4, x + 4.4, HALF - 1.2], 34, COPPER, { topColor: CREST });
    }
    block(half, 'trim', 53.4, 11.8, 57.4, 15.6, 20.2, 22, WHITE);
    beam(half, 'bronze', [55.4, 22, 13.6], [55.4, 24.2, 13.8], 1.3, 2, HORSE);
    beam(half, 'bronze', [55.4, 23.9, 13.8], [56.4, 25.4, 14.6], 0.6, 0.7, HORSE);
  });
  block(out, 'stone', 52.7, -15.7, NOSE, 15.7, -1.2, 20.2, STONE);
  const F = facade([NOSE, 0], [0, -1]);
  for (const k of range(5)) {
    const u = (k - 2) * 4.54;
    flat(out, 'glass', F, u - 1.6, u + 1.6, 0, 5.3, 0.3, DEEP);
    flat(out, 'glass', F, u - 1.7, u + 1.7, 8.4, 14, 0.3, GLASS);
  }
  stud(out, 'trim', F, -16.4, 16.4, 18.2, FRONT, 0, 1.5, PALE, { bottom: true });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'copper', 'trim', 'bronze', 'glass'] });
/** The floor under the building, so nothing looks up into it. */
const sole = (draw) => (out) => {
  draw(out);
  const rect = (x0, z0, x1, z1) => quad4(out, 'stone', [x0, -1.2, z0], [x1, -1.2, z0], [x1, -1.2, z1], [x0, -1.2, z1], SHADE);
  rect(X0, -HALF, X1, HALF);
  both(out, (half) => {
    const r = (x0, z0, x1, z1) => quad4(half, 'stone', [x0, -1.2, z0], [x1, -1.2, z0], [x1, -1.2, z1], [x0, -1.2, z1], SHADE);
    r(REAR[0], HALF, REAR[1], REACH);
    r(FORE[0], HALF, FORE[1], REACH);
    r(REAR[1], 34.8, FORE[0], LINK);
    r(REAR[1], HALF, FORE[0], 25.45);
    r(FORE[1], HALF, 50.1, SIDE);
    r(X1, 0, 52.8, 18.9);
    r(52.8, 0, NOSE, 15.7);
  });
};
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: sole((out) => build(out, 2)),
  closeup: sole((out) => build(out, 3)),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
