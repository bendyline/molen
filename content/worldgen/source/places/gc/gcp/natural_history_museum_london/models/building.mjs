/**
 * Natural History Museum, London: Alfred Waterhouse's Romanesque front of 1873-80 on Cromwell Road, 206 m of buff
 * terracotta banded with blue-grey. Two towers with octagonal lanterns and slate spires flank the deep round portal;
 * wings of eleven bays with gabled dormers run out to tall corner pavilions under truncated slate pyramids. Behind them
 * lie the ridged gallery roofs, the central hall and the two rear towers; to the west the Darwin Centre with its white
 * cocoon building, to the east the Palaeontology building and the former Geological Museum on Exhibition Road.
 *
 * Frame (footprint.json): x = 0 is the axis of the portal, z = 0 the front of the wings, +Z looks south to Cromwell Road,
 * Y = 0 is the lawn. Plan: the mapped outline. Heights: photographs scaled to the mapped widths and the 192 ft towers.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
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
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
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
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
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
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** A flat ring standing d proud of the wall, with its outer edge. */
function hoop(out, slot, F, u, y, r, h, w, d, n, color, base = 0) {
  const a = ring(u, y, r, h, n),
    b = ring(u, y, r + w, h + w, n);
  a.push(a[0]);
  b.push(b[0]);
  reveal(out, slot, F, b, a, d, d, color);
  reveal(out, slot, F, b, b, base, d, color);
}
/**
 * A window on a wall. `head`: flat, round, bow (segmental). `hood`: none, gable, bow, slab. Glass sits just
 * proud of the wall; from the street level up it gets a frame, a sill, bars.
 */
function win(out, F, u, low, width, height, detail, o = {}) {
  const { head = 'flat', frame = 0.24, color, glass, bar = color, bars = [1, 2], hood = 'none', slot = 'trim', sill = true, d = 0, depth = 0.16, glassSlot = 'glass', shadow = color } = o;
  const half = width / 2,
    rise = head === 'round' ? half : head === 'bow' ? half * 0.35 : 0;
  const spring = low + height - rise;
  if (detail < 2) return flat(out, glassSlot, F, u - half, u + half, low, low + height - rise * 0.4, d + 0.12, glass);
  const n = detail > 2 ? 5 : 2;
  const line = (e) =>
    head === 'flat'
      ? [[u - half - e, low], [u - half - e, spring + e], [u + half + e, spring + e], [u + half + e, low]]
      : arch(u, half + e, low, spring, head === 'round' ? half + e : rise + e, n);
  const inner = line(0),
    outer = line(frame);
  pane(out, glassSlot, F, inner, d + 0.05, glass);
  if (frame > 0) {
    reveal(out, slot, F, outer, inner, d + depth, d + depth, color);
    if (detail > 2) {
      reveal(out, slot, F, outer, outer, d, d + depth, color);
      reveal(out, slot, F, inner, inner, d + depth, d + 0.05, shadow);
    }
  }
  const w = half + frame + 0.12,
    top = low + height + frame;
  if (hood === 'slab') stud(out, slot, F, u - w - 0.1, u + w + 0.1, top + 0.15, top + 0.4, d, d + depth + 0.25, color, { bottom: detail > 2 });
  if (hood === 'gable') {
    const h = w * 0.42;
    stud(out, slot, F, u - w - 0.15, u + w + 0.15, top + 0.1, top + 0.3, d, d + depth + 0.25, color, { bottom: detail > 2, top: false });
    tri(out, slot, F.P(u - w - 0.15, top + 0.3, d + depth + 0.25), F.P(u + w + 0.15, top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), color);
    if (detail > 2)
      for (const s of [-1, 1])
        face(out, slot, [F.P(u + s * (w + 0.15), top + 0.3, d), F.P(u + s * (w + 0.15), top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), F.P(u, top + 0.3 + h, d)], UP, color);
  }
  if (hood === 'bow') {
    const b = [[u - w - 0.15, top + 0.1], ...bowed(w + 0.15, w * 0.4, detail > 2 ? 6 : 3).map(([a, y]) => [u + a, top + 0.3 + y]), [u + w + 0.15, top + 0.1]];
    pane(out, slot, F, b, d + depth + 0.2, color);
    if (detail > 2) reveal(out, slot, F, b, b, d, d + depth + 0.2, color);
  }
  if (detail < 3) return;
  if (sill) stud(out, slot, F, u - half - frame - 0.1, u + half + frame + 0.1, low - 0.24, low, d, d + depth + 0.12, color, { bottom: true });
  const [v, h] = bars;
  for (const i of range(v)) {
    const x = u - half + (width * (i + 1)) / (v + 1);
    flat(out, glassSlot, F, x - 0.05, x + 0.05, low, spring + (rise ? rise * 0.8 * (1 - Math.abs(x - u) / half) : 0), d + 0.1, bar);
  }
  for (const i of range(h)) {
    const y = low + ((spring - low) * (i + 1)) / (rise ? h : h + 1);
    flat(out, glassSlot, F, u - half, u + half, y - 0.05, y + 0.05, d + 0.11, bar);
  }
}
/** A round column with base and leafy capital under a square abacus. */
function column(out, [x, z], r, y, Y, detail, { sides, cap: c = r * 2.2, base = r * 0.9, color, tip = color, slot = 'trim', capTop = false } = {}) {
  const n = sides ?? pick(detail, 4, 5, 8, 14);
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r, r], [Y, r, r]], n, color, { capTop });
  if (detail < 3) {
    lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [Y - c, r * 0.88, r * 0.88]], n, color, { capTop: false });
    return lathe(out, slot, [x, z], [[Y - c, r * 0.9, r * 0.9], [Y, r * 1.4, r * 1.4]], n, tip, { capTop });
  }
  lathe(out, slot, [x, z], [[y, r * 1.38, r * 1.38], [y + base * 0.45, r * 1.38, r * 1.38], [y + base * 0.6, r * 1.15, r * 1.15], [y + base * 0.85, r * 1.2, r * 1.2], [y + base, r, r], [y + (Y - y) * 0.4, r, r], [Y - c, r * 0.86, r * 0.86]], n, color, { capTop: false });
  lathe(out, slot, [x, z], [[Y - c, r * 0.98, r * 0.98], [Y - c * 0.92, r * 0.9, r * 0.9], [Y - c * 0.55, r * 1.15, r * 1.15], [Y - c * 0.5, r * 0.98, r * 0.98], [Y - c * 0.14, r * 1.36, r * 1.36]], n, tip, { capTop: false });
  const h = r * 1.3;
  block(out, slot, x - h, z - h, x + h, z + h, Y - c * 0.14, Y, tip, { bottom: true, top: capTop });
}
/** A balustrade along a path: rails and piers round dark gaps with balusters in them. */
function balustrade(out, path, y, h, detail, { closed = false, color, dark, thick = 0.4, slot = 'trim', step = 0.45, every = 9 } = {}) {
  sweep(out, slot, path, [[0, y], [0, y + h], [-thick, y + h], [-thick, y]], color, { closed });
  if (detail < 2) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 0.9) continue;
    const bays = Math.max(1, Math.round(F.length / (step * every + 0.5)));
    for (const b of range(bays)) {
      const a0 = (F.length * b) / bays + 0.25,
        a1 = (F.length * (b + 1)) / bays - 0.25;
      if (a1 - a0 < 0.4) continue;
      flat(out, slot, F, a0, a1, y + h * 0.2, y + h * 0.8, 0.05, dark);
      if (detail < 3) continue;
      const m = Math.max(1, Math.round((a1 - a0) / step));
      for (const k of range(m)) {
        const u = a0 + ((a1 - a0) * (k + 0.5)) / m;
        pane(out, slot, F, [[u - step * 0.18, y + h * 0.2], [u - step * 0.3, y + h * 0.42], [u - step * 0.14, y + h * 0.8], [u + step * 0.14, y + h * 0.8], [u + step * 0.3, y + h * 0.42], [u + step * 0.18, y + h * 0.2]], 0.1, color);
      }
    }
  }
}
/** A bar along Z with cross-section `points` [x, y], left to right over the top; ends at z0 and z1, open below. */
function ridge(out, slot, points, z0, z1, color, { endSlot = slot, endColor = color, front = true, back = true } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i], points[i + 1]];
    quad4(out, slot, [x, y, z1], [X, Y, z1], [X, Y, z0], [x, y, z0], color);
  }
  if (front) face(out, endSlot, points.map(([x, y]) => [x, y, z1]), [0, 0, 1], endColor);
  if (back) face(out, endSlot, points.map(([x, y]) => [x, y, z0]), [0, 0, -1], endColor);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const WALL = rgb('dcc3a2'),
  PALE = rgb('e6d3b8'),
  SHADE = rgb('b3987a'),
  BAND = rgb('9fa0a3'),
  DEEP = rgb('5d4a38'),
  STEP = rgb('b9a88e');
const SLATE = rgb('737b85'),
  LIGHT = rgb('b4bac0'),
  DARKROOF = rgb('5b5a62'),
  SKY = rgb('b8c4cc'),
  IRON = rgb('4a525c'),
  GOLD = rgb('c9a13b');
const GLASS = rgb('3c4650'),
  BROWN = rgb('7b675a'),
  WHITE = rgb('e6e9ec'),
  GREY = rgb('b3b8bd'),
  CONCRETE = rgb('cfcdc6'),
  PORTLAND = rgb('cfc6b2'),
  YELLOW = rgb('bda985'),
  BLACKGLASS = rgb('27303a'),
  BLUEGLASS = rgb('4d6a86'),
  GREEN = rgb('55683a'),
  WOOD = rgb('4c3626');

/** Heads of the storeys and of the roofs, meters over the lawn. */
const Y = { base: 4, ground: 10.9, first: 18.7, wingRidge: 25, pavilion: 28, crown: 36.6, pavilionTop: 45.5, tower: 36.8, lantern: 46 };
const WING = { x0: 15.7, x1: 86.9, back: -15 };
const BAYS = 11;
const front = facade([0, 0], [1, 0]);

/** Blue-grey courses in the buff wall. */
function bands(out, F, a, b, y, top, detail) {
  if (detail < 2) return;
  const step = detail > 2 ? 1.16 : 2.32,
    h = detail > 2 ? 0.3 : 0.5;
  for (let v = y + step * 0.6; v < top - 0.3; v += step) flat(out, 'stone', F, a, b, v, v + h, 0.04, BAND);
}
/** A row of `n` round-headed lights with shafts between them. */
function lights(out, F, u, low, w, h, detail, { n = 2, gap = 0.42, d = 0.1, frame = 0.3 } = {}) {
  const step = w + gap,
    from = u - ((n - 1) * step) / 2;
  if (detail < 2 && n > 3) return flat(out, 'glass', F, from - w / 2, u * 2 - from + w / 2, low, low + h * 0.9, 0.14, GLASS);
  for (const i of range(n)) {
    const c = from + i * step,
      half = w / 2,
      spring = low + h - half;
    if (detail < 2) {
      pane(out, 'glass', F, arch(c, half, low, spring, half, 1), 0.14, GLASS);
      continue;
    }
    const k = detail > 2 ? 3 : 1;
    const inner = arch(c, half, low, spring, half, k);
    pane(out, 'glass', F, inner, d, GLASS);
    const outer = arch(c, half + Math.min(frame, gap / 2 + 0.1), low, spring, half + frame, k);
    if (detail > 2 || w > 0.9) reveal(out, 'trim', F, outer.slice(1, -1), inner.slice(1, -1), d + 0.16, d + 0.16, i % 2 ? PALE : WALL);
    if (detail > 2) {
      if (w > 0.8) reveal(out, 'trim', F, outer.slice(1, -1), outer.slice(1, -1), 0, d + 0.16, PALE);
      if (w > 0.8) reveal(out, 'trim', F, inner.slice(1, -1), inner.slice(1, -1), d + 0.16, d, SHADE);
      if (h > 2.4) for (const v of [0.36, 0.7]) flat(out, 'glass', F, c - half, c + half, low + h * v - 0.05, low + h * v + 0.05, d + 0.05, IRON);
      if (w > 0.9) flat(out, 'glass', F, c - 0.05, c + 0.05, low, spring + half * 0.9, d + 0.05, IRON);
    }
  }
  if (detail < 2) return;
  for (const i of range(n + 1)) {
    const c = from + (i - 0.5) * step,
      r = Math.min(0.17, gap * 0.4),
      Y1 = low + h - w / 2;
    if (detail > 2) {
      stud(out, 'trim', F, c - r, c + r, low, Y1 - 0.3, 0, d + 0.2, PALE, { top: false });
      if (w > 0.8) stud(out, 'trim', F, c - r * 1.5, c + r * 1.5, Y1 - 0.32, Y1, 0, d + 0.3, PALE, { bottom: true });
    } else flat(out, 'trim', F, c - r, c + r, low, Y1, d + 0.12, PALE);
  }
  const half = (n * step) / 2 + 0.1;
  stud(out, 'trim', F, u - half, u + half, low - 0.35, low, 0, d + 0.3, PALE, { bottom: detail > 2, ends: detail > 2 });
}
/** The big round arch of the first floor: two lights and an oculus under stepped orders. */
function bigArch(out, F, u, low, half, spring, detail, { wide = 1.15 } = {}) {
  const k = pick(detail, 1, 1, 2, 4);
  if (detail < 2) {
    pane(out, 'trim', F, arch(u, half, low, spring, half, k), 0.1, SHADE);
    for (const s of [-1, 1]) flat(out, 'glass', F, u + s * (0.2 + wide / 2) - wide / 2, u + s * (0.2 + wide / 2) + wide / 2, low + 0.2, spring + 0.6, 0.16, GLASS);
    return;
  }
  const O = (e) => arch(u, half + e, low, spring, half + e, k);
  pane(out, 'trim', F, O(0), 0.05, SHADE);
  const orders = detail > 2 ? [[0.62, 0.34, 0.34, PALE], [0.34, 0, 0.22, WALL]] : [[0.5, 0, 0.26, PALE]];
  for (const [a, b, d, c] of orders) {
    reveal(out, 'trim', F, O(a), O(b), d, d, c);
    if (detail > 2) {
      reveal(out, 'trim', F, O(a), O(a), 0, d, c);
      reveal(out, 'trim', F, O(b), O(b), d, 0.05, SHADE);
    }
  }
  lights(out, F, u, low + 0.1, wide, spring + wide / 2 - low, detail, { gap: 0.36, d: 0.09, frame: 0.24 });
  const r = half * 0.3,
    v = spring + half * 0.52;
  pane(out, 'glass', F, ring(u, v, r, r, detail > 2 ? 12 : 6), 0.1, GLASS);
  if (detail > 2) hoop(out, 'trim', F, u, v, r, r, 0.2, 0.24, 12, PALE);
  if (detail > 2) for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (half + 0.17) - 0.3, u + s * (half + 0.17) + 0.3, spring - 0.35, spring, 0, 0.44, PALE, { bottom: true });
}
/** Rectangular basement windows in pairs. */
function basement(out, F, u, detail) {
  for (const s of [-1, 1]) {
    flat(out, 'glass', F, u + s * 0.75 - 0.5, u + s * 0.75 + 0.5, 0.9, 3.4, detail < 2 ? 0.14 : 0.1, GLASS);
    if (detail > 2) win(out, F, u + s * 0.75, 0.9, 1, 2.5, 3, { color: PALE, glass: GLASS, bar: IRON, frame: 0.16, bars: [0, 1], d: 0.06, sill: false });
  }
}
/** A string course, a strip from afar. */
const course = (out, F, a, b, y0, y1, d, detail) => (detail < 2 ? flat(out, 'trim', F, a, b, y0, y1, 0.12, PALE) : stud(out, 'trim', F, a, b, y0, y1, 0, d, PALE, { bottom: detail > 2 }));
/** Corbelled cornice along a facade. */
function cornice(out, F, a, b, y, detail, { h = 0.7, reach = 0.45, step = 0.85, corbels = true } = {}) {
  if (detail < 2) return flat(out, 'trim', F, a, b, y - h, y, 0.12, SHADE);
  stud(out, 'trim', F, a, b, y - h * 0.45, y, 0, reach, PALE, { bottom: true });
  if (!corbels) return;
  const n = Math.max(1, Math.round((b - a) / (detail > 2 ? step : step * 2.2)));
  for (const i of range(n)) {
    const u = a + ((i + 0.5) * (b - a)) / n;
    if (detail > 2) stud(out, 'trim', F, u - 0.16, u + 0.16, y - h, y - h * 0.45, 0, reach * 0.8, PALE, { top: false, bottom: true });
    else flat(out, 'trim', F, u - 0.4, u + 0.4, y - h, y - h * 0.45, 0.12, SHADE);
  }
}
/** A gabled dormer standing on the eaves. */
function dormer(out, F, u, y, half, wall, rise, deep, detail, { back = 0.6 } = {}) {
  const P = F.P,
    d = 0.12,
    top = y + wall,
    o = detail > 1 ? 0.3 : 0;
  flat(out, 'stone', F, u - half, u + half, y - 0.2, top, d, WALL);
  tri(out, 'stone', P(u - half, top, d), P(u + half, top, d), P(u, top + rise, d), WALL);
  for (const s of [-1, 1]) {
    face(out, 'stone', [P(u + s * half, y - 0.2, d), P(u + s * half, top, d), P(u + s * half, top, -deep * 0.62), P(u + s * half, y - 0.2, -back)], out3({ normal: F.along }, s), WALL);
    face(out, 'slate', [P(u + s * (half + o), top - (o * rise) / half, d + o * 0.6), P(u, top + rise, d + o * 0.6), P(u, top + rise, -deep), P(u + s * (half + o), top - (o * rise) / half, -deep * 0.62)], UP, detail > 1 ? SLATE : WALL);
    if (detail > 1) face(out, 'trim', [P(u + s * (half + o), top - (o * rise) / half, d + o * 0.6), P(u, top + rise, d + o * 0.6), P(u, top + rise - 0.5, d + o * 0.6), P(u + s * (half + o - 0.36), top - (o * rise) / half, d + o * 0.6)], out3(F), PALE);
  }
  if (detail > 2) lathe(out, 'trim', [P(u, 0, d)[0], P(u, 0, d)[2]], [[top + rise - 0.1, 0.2, 0.2], [top + rise + 0.5, 0.14, 0.14], [top + rise + 0.7, 0.26, 0.26], [top + rise + 1.2, 0, 0]], 4, PALE);
}
/** Sitting beasts and birds of the parapet. */
function beast(out, [x, , z], y, detail) {
  if (detail < 3) return lathe(out, 'trim', [x, z], [[y, 0.36, 0.36], [y + 1.7, 0.1, 0.1]], 4, PALE);
  lathe(out, 'trim', [x, z], [[y, 0.42, 0.42], [y + 0.35, 0.42, 0.42], [y + 0.4, 0.36, 0.36], [y + 1.2, 0.3, 0.3], [y + 1.4, 0.15, 0.15], [y + 1.7, 0.24, 0.24], [y + 1.95, 0, 0]], 5, PALE);
}

/** One wing, east (s = 1) or west, seen in its own frame. */
function wing(out, s, detail) {
  const { x0, x1, back } = WING;
  const F = s > 0 ? facade([x0, 0], [1, 0]) : facade([-x1, 0], [1, 0]);
  const L = x1 - x0,
    bay = L / BAYS;
  const [xa, xb] = s > 0 ? [x0, x1] : [-x1, -x0];
  flat(out, 'stone', F, 0, L, -1.2, Y.first, 0, WALL);
  bands(out, F, 0, L, 0.2, Y.first - 0.8, detail);
  if (detail > 1) stud(out, 'stone', F, 0, L, -1.2, 0.5, 0, 0.2, SHADE);
  for (const [y, h] of [[Y.base, 0.35], [Y.ground, 0.4]]) course(out, F, 0, L, y - h, y, 0.3, detail);
  cornice(out, F, 0, L, Y.first, detail);
  if (detail > 1) stud(out, 'trim', F, 0, L, Y.first, Y.first + 0.7, 0, 0.22, PALE);
  for (const i of range(BAYS)) {
    const u = (i + 0.5) * bay;
    basement(out, F, u, detail);
    lights(out, F, u, 5.2, 1.2, 4.3, detail);
    if (detail > 2) cornice(out, F, u - 2, u + 2, 10.4, 3, { h: 0.55, reach: 0.36, step: 0.6 });
    bigArch(out, F, u, 11.9, 1.95, 15.3, detail);
    dormer(out, F, u, Y.first + 0.2, 1.75, 2.3, 2.6, 5.2, detail);
    lights(out, facade(F.P(u, 0, 0.12).filter((_, k) => k !== 1), [1, 0]), 0, Y.first + 0.7, 0.6, 1.9, detail, { gap: 0.3, frame: 0.2, d: 0.07 });
    if (i && detail > 1) {
      // Shaft between the bays, and a beast on the parapet over it.
      if (detail > 2) stud(out, 'trim', F, i * bay - 0.13, i * bay + 0.13, 0.5, Y.first - 0.3, 0, 0.3, SHADE, { top: false });
      else flat(out, 'trim', F, i * bay - 0.14, i * bay + 0.14, 0.5, Y.first - 0.3, 0.16, SHADE);
      beast(out, F.P(i * bay, 0, 0.1), Y.first + 0.7, detail);
    }
  }
  // Slate roof with its skylight ridge and iron cresting; the back wall stands over the galleries.
  const r = Y.wingRidge,
    e = Y.first;
  const m = back / 2;
  quad4(out, 'slate', [xa, e, 0], [xb, e, 0], [xb, r, m + 1.6], [xa, r, m + 1.6], SLATE);
  quad4(out, 'slate', [xa, r, m + 1.6], [xb, r, m + 1.6], [xb, r, m - 1.6], [xa, r, m - 1.6], SKY);
  quad4(out, 'slate', [xa, r, m - 1.6], [xb, r, m - 1.6], [xb, e, back], [xa, e, back], SLATE);
  quad4(out, 'stone', [xb, -1.2, back], [xa, -1.2, back], [xa, e, back], [xb, e, back], WALL);
  for (const x of [xa, xb]) face(out, 'stone', [[x, -1.2, 0], [x, e, 0], [x, r, m + 1.6], [x, r, m - 1.6], [x, e, back], [x, -1.2, back]], [x === xa ? -1 : 1, 0, 0], WALL);
  if (detail < 2) return;
  for (const z of [m + 1.6, m - 1.6]) {
    const G = facade([xa, z + 0.05], [1, 0]);
    flat(out, 'metal', G, 0, L, r, r + 0.12, 0, IRON);
    if (detail < 3) flat(out, 'metal', G, 0, L, r + 0.7, r + 0.85, 0, IRON);
    else for (const i of range(70)) {
      const u = (i + 0.5) * (L / 70);
      tri(out, 'metal', G.P(u - 0.42, r + 0.1, 0), G.P(u + 0.42, r + 0.1, 0), G.P(u, r + 0.95, 0), IRON);
    }
  }
}

/** Four facades of a square or oblong block, south first, then east, north and west. */
const sides = (x0, z0, x1, z1) => [facade([(x0 + x1) / 2, z1], [1, 0]), facade([x1, (z0 + z1) / 2], [0, -1]), facade([(x0 + x1) / 2, z0], [-1, 0]), facade([x0, (z0 + z1) / 2], [0, 1])];

/** A small square turret with a pyramid cap. */
function turret(out, x, z, r, y, h, cap, detail) {
  block(out, 'stone', x - r, z - r, x + r, z + r, y, y + h, WALL, { top: false });
  const o = r * 1.18;
  lathe(out, 'trim', [x, z], [[y + h, o * 1.414, o * 1.414], [y + h + cap, 0, 0]], 4, PALE, { rotation: Math.PI / 4, capBottom: true });
  if (detail > 1) for (const F of sides(x - r, z - r, x + r, z + r)) lights(out, F, 0, y + h * 0.36, r * 0.42, h * 0.46, detail > 2 ? 2 : 1, { gap: r * 0.22, frame: 0.1 });
  if (detail > 2) lathe(out, 'trim', [x, z], [[y + h + cap - 0.4, 0.16, 0.16], [y + h + cap + 0.5, 0.2, 0.2], [y + h + cap + 0.9, 0, 0]], 4, PALE);
}

/** A corner pavilion; `s` is the side of the free end. */
function pavilion(out, s, detail) {
  const [x0, x1] = s > 0 ? [86.9, 104.3] : [-104.3, -86.9];
  const [z0, z1] = [-19.5, 2.8];
  block(out, 'stone', x0, z0, x1, z1, -1.2, Y.pavilion, WALL, { topSlot: 'slate', topColor: DARKROOF });
  const [S, E, N, W] = sides(x0, z0, x1, z1);
  const free = s > 0 ? E : W,
    inner = s > 0 ? W : E;
  const wx = (x1 - x0) / 2,
    wz = (z1 - z0) / 2;
  for (const [F, w, bays, from] of [[S, wx, 2, 0], [free, wz, 3, 0], [N, wx, 2, s > 0 ? 16 : 0], [inner, wz, 3, Y.first + 5]]) {
    const pier = 2.3,
      room = 2 * (w - pier),
      bay = room / bays;
    if (from === 0) bands(out, F, -w, w, 0.2, Y.pavilion - 3, detail);
    for (const e of [-1, 1]) if (detail > 1) stud(out, 'stone', F, e > 0 ? w - pier : -w, e > 0 ? w : pier - w, from ? from : -1.2, Y.pavilion, 0, 0.32, WALL, { top: false });
    if (from === 0) for (const y of [Y.base, Y.ground, Y.first + 0.6]) course(out, F, -w, w, y - 0.4, y, 0.5, detail);
    if (from < 5)
      for (const i of range(bays)) {
        const u = (i - (bays - 1) / 2) * bay;
        basement(out, F, u, detail);
        lights(out, F, u, 5.2, 1.25, 4.4, detail);
        if (detail > 2) cornice(out, F, u - 2.2, u + 2.2, 10.4, 3, { h: 0.55, reach: 0.36, step: 0.6 });
        bigArch(out, F, u, 11.9, 2.05, 15.3, detail);
      }
    if (from <= 16) for (const i of range(bays)) lights(out, F, (i - (bays - 1) / 2) * bay, 20.4, 1.05, 3.6, from ? 1 : detail, { gap: 0.4 });
    cornice(out, F, -w, w, Y.pavilion, detail, { h: 2, reach: 0.6, step: 1.1 });
  }
  sweep(out, 'trim', rect(x0, z0, x1, z1), [[0, Y.pavilion - 0.1], [0.5, Y.pavilion - 0.1], [0.5, Y.pavilion + 0.4], [0.35, Y.pavilion + 1.4], [-0.1, Y.pavilion + 1.4], [-0.1, Y.pavilion]], PALE);
  for (const x of [x0 + 1.5, x1 - 1.5]) for (const z of [z0 + 1.5, z1 - 1.5]) turret(out, x, z, 1.45, Y.pavilion, 5.2, 3.2, detail);
  // Upper stage with cut corners, a gable on each side, and the truncated slate pyramid.
  const [a, b, c, d] = [x0 + 2.6, z0 + 2.6, x1 - 2.6, z1 - 2.6],
    k = 2.6;
  const plan = [[a, b + k], [a, d - k], [a + k, d], [c - k, d], [c, d - k], [c, b + k], [c - k, b], [a + k, b]];
  extrude(out, 'stone', plan, Y.pavilion, Y.crown, WALL, { top: false });
  for (const i of range(8)) {
    const F = wallFace(plan[i], plan[(i + 1) % 8]);
    const m = F.length / 2;
    bands(out, F, 0, F.length, Y.pavilion + 1, Y.crown - 0.6, detail);
    cornice(out, F, 0, F.length, Y.crown, detail, { h: 0.9, reach: 0.4 });
    if (F.length < 5) {
      lights(out, F, m, 30, 1, 4.4, detail, { n: 1, gap: 0.5 });
      continue;
    }
    lights(out, F, m, 29.8, 1.15, 4.8, detail);
    if (F.length > 11) for (const e of [-1, 1]) lights(out, F, m + e * 4.4, 30, 1.1, 4.4, Math.min(detail, 2), { n: 1, gap: 0.5 });
    dormer(out, F, m, Y.crown - 0.3, 2.4, 1.6, 3.8, 4.6, detail);
    lights(out, facade([F.P(m, 0, 0.12)[0], F.P(m, 0, 0.12)[2]], F.along), 0, Y.crown + 0.1, 0.55, 2, detail, { n: 3, gap: 0.28, frame: 0.16, d: 0.07 });
  }
  const low = rect(a, b, c, d),
    [mx, mz] = [(a + c) / 2, (b + d) / 2];
  const hip = (t) => rect(a + (mx - 1.2 - a) * t, b + (mz - 3.2 - b) * t, c - (c - mx - 1.2) * t, d - (d - mz - 3.2) * t);
  const at = (t) => Y.crown + (Y.pavilionTop - Y.crown) * t;
  const stops = detail < 2 ? [0, 0.45, 0.55, 1] : [0, 0.4, 0.44, 0.54, 0.58, 0.7, 0.74, 0.84, 0.88, 1];
  const eight = (r) => r;
  for (let i = 0; i + 1 < stops.length; i++) {
    const [p, q] = [eight(hip(stops[i])), eight(hip(stops[i + 1]))];
    for (const j of range(4)) {
      const n = (j + 1) % 4;
      quad4(out, 'slate', [p[j][0], at(stops[i]), p[j][1]], [p[n][0], at(stops[i]), p[n][1]], [q[n][0], at(stops[i + 1]), q[n][1]], [q[j][0], at(stops[i + 1]), q[j][1]], i % 2 ? LIGHT : SLATE);
    }
  }
  const top = hip(1);
  cap(out, 'slate', top, Y.pavilionTop, DARKROOF);
  cap(out, 'slate', low, Y.crown, DARKROOF, { down: true });
  // Iron cresting and finials on the flat top; the chimney stands on the free side's gable.
  if (detail > 1) {
    for (const j of range(4)) {
      const F = wallFace(top[j], top[(j + 1) % 4]);
      flat(out, 'metal', F, 0, F.length, Y.pavilionTop + 0.8, Y.pavilionTop + 0.95, 0, IRON);
      const n = Math.max(2, Math.round(F.length / (detail > 2 ? 0.5 : 1.6)));
      for (const i of range(n + 1)) flat(out, 'metal', F, (i * F.length) / n - 0.05, (i * F.length) / n + 0.05, Y.pavilionTop, Y.pavilionTop + 1.1, 0.02, IRON);
    }
    for (const z of [top[0][1], top[1][1]]) lathe(out, 'metal', [mx, z], [[Y.pavilionTop, 0.2, 0.2], [Y.pavilionTop + 2.4, 0.12, 0.12], [Y.pavilionTop + 2.7, 0.3, 0.3], [Y.pavilionTop + 3, 0.1, 0.1], [Y.pavilionTop + 4.4, 0, 0]], 4, IRON);
  }
  const cx = s > 0 ? c - 0.6 : a + 0.6;
  lathe(out, 'trim', [cx, mz], [[Y.crown + 3, 0.95, 0.95], [Y.pavilionTop - 1.2, 0.8, 0.8], [Y.pavilionTop - 1, 1, 1], [Y.pavilionTop - 0.4, 1, 1]], detail > 2 ? 8 : 4, PALE);
}

/** One of the two entrance towers. */
function tower(out, cx, detail) {
  const r = 4.75,
    [x0, x1, z0, z1] = [cx - r, cx + r, -1.6, 7.9];
  block(out, 'stone', x0, z0, x1, z1, -1.2, Y.tower, WALL, { topSlot: 'slate', topColor: DARKROOF });
  const all = sides(x0, z0, x1, z1);
  const outer = cx > 0 ? 1 : 3;
  all.forEach((F, side) => {
    const low = side === 0 ? 0 : side === outer ? 1 : 2,
      plain = low === 2 ? Math.min(detail, 2) : detail;
    const from = low ? Y.first + 0.6 : -1.2;
    if (detail > 1) for (const e of [-1, 1]) stud(out, 'stone', F, e > 0 ? r - 1.9 : -r, e > 0 ? r : 1.9 - r, low < 2 ? -1.2 : from + 6, Y.tower, 0, 0.28, WALL, { top: false });
    bands(out, F, -r, r, low === 2 ? Y.first + 7 : 0.3, Y.tower - 2, detail);
    if (low === 0) {
      lights(out, F, 0, 5.4, 1.25, 4.6, detail);
      if (detail > 2) cornice(out, F, -2.4, 2.4, 10.4, 3, { h: 0.6, reach: 0.4, step: 0.6 });
      bigArch(out, F, 0, 12, 2.1, 15.6, detail, { wide: 1.25 });
    }
    if (low === 1) bigArch(out, facade([F.origin[0], 3.4], F.along), 0, 12, 1.7, 15.4, detail);
    if (low < 2) lights(out, F, 0, 20.9, 1.15, 3, detail, { gap: 0.6 });
    if (low < 2 && detail > 1) {
      stud(out, 'trim', F, -2.4, 2.4, 19.2, 19.5, 0, 0.9, PALE, { bottom: true });
      balustrade(out, [F.P(-2.4, 0, 0.85), F.P(2.4, 0, 0.85)].map((p) => [p[0], p[2]]), 19.5, 1, detail, { color: PALE, dark: DEEP, thick: 0.25 });
    }
    lights(out, F, 0, 25.4, 0.62, 2.1, plain, { n: 5, gap: 0.34, frame: 0.2 });
    lights(out, F, 0, 29.6, 1.05, 5.1, plain, { n: 3, gap: 0.5 });
    for (const y of low < 2 ? [Y.base, Y.ground, Y.first + 0.1, 24.5, 28.4] : [28.4]) course(out, F, -r, r, y - 0.35, y, 0.42, detail);
    cornice(out, F, -r, r, Y.tower, detail, { h: 1.6, reach: 0.55, step: 0.62 });
    if (detail > 1) balustrade(out, [F.P(-2.4, 0, 0.4), F.P(2.4, 0, 0.4)].map((p) => [p[0], p[2]]), Y.tower, 1.3, detail, { color: PALE, dark: DEEP, thick: 0.35 });
  });
  const cz = (z0 + z1) / 2;
  for (const x of [x0 + 1, x1 - 1]) for (const z of [z0 + 1, z1 - 1]) turret(out, x, z, 1.05, Y.tower, 3.4, 2.4, detail);
  // Octagonal lantern: tall twin lights, a gablet at each foot, pinnacles on the angles, slate needle.
  const R = 4.05,
    n = 8;
  const plan = range(8).map((i) => {
    const t = Math.PI / 8 - (i * Math.PI) / 4;
    return [cx + R * Math.cos(t), cz + R * Math.sin(t)];
  });
  extrude(out, 'stone', plan, Y.tower, Y.lantern, WALL, { top: false });
  for (const i of range(8)) {
    const F = wallFace(plan[i], plan[(i + 1) % 8]),
      m = F.length / 2;
    if (detail > 1) bands(out, F, 0, F.length, Y.tower + 1, Y.lantern - 1, detail);
    lights(out, F, m, 40, 0.62, 3.9, detail, { gap: 0.32, frame: 0.2 });
    cornice(out, F, 0, F.length, Y.lantern, detail, { h: 0.8, reach: 0.35, step: 0.6 });
    if (detail > 1) lathe(out, 'trim', plan[i], [[Y.lantern - 2.4, 0.34, 0.34], [Y.lantern + 1.2, 0.34, 0.34], [Y.lantern + 1.3, 0.44, 0.44], [Y.lantern + 2.7, 0, 0]], 4, PALE);
  }
  const needle = [[Y.lantern, 4.45, SLATE], [47.3, 3.1, SLATE], [47.7, 2.85, LIGHT], [48.6, 2.35, SLATE], [49, 2.15, LIGHT], [50, 1.7, SLATE], [50.4, 1.55, LIGHT], [52.6, 0.75, SLATE], [54.2, 0.34, SLATE]];
  if (detail === 2) needle.splice(7, 1);
  const use = detail < 2 ? [needle[0], needle[1], needle[3], needle[8]] : needle;
  for (let i = 0; i + 1 < use.length; i++) lathe(out, 'slate', [cx, cz], [[use[i][0], use[i][1], use[i][1]], [use[i + 1][0], use[i + 1][1], use[i + 1][1]]], n, detail < 2 && i === 1 ? LIGHT : use[i + 1][2], { capTop: false, capBottom: i === 0, rotation: Math.PI / 8 });
  lathe(out, 'metal', [cx, cz], [[54, 0.36, 0.36], [54.4, 0.6, 0.6], [54.7, 0.3, 0.3], [57, 0.12, 0.12]], detail > 1 ? 6 : 4, IRON);
  lathe(out, 'metal', [cx, cz], [[56.6, 0.1, 0.1], [57.2, 0.42, 0.42], [57.8, 0.1, 0.1], [58.6, 0, 0]], detail > 1 ? 6 : 4, GOLD);
}

/** The deep round portal and the gabled wall over it. */
function portal(out, detail) {
  const F = facade([0, 7], [1, 0]),
    r = 6.1;
  const spring = 10.6,
    k = pick(detail, 2, 3, 6, 10),
    depth = 4.6,
    sill = Y.base;
  const O = (h, e = 0) => arch(0, h, sill, spring + e, h, k);
  pierced(out, 'stone', F, -r - 0.1, r + 0.1, -1.2, Y.first + 0.2, O(5.6), 0, WALL);
  const orders = pick(detail, 1, 2, 4, 7);
  for (const i of range(orders)) {
    const [h0, hm, h1] = [0, 0.55, 1].map((t) => 5.6 - (2.3 * (i + t)) / orders);
    const [d0, d1] = [(-depth * i) / orders, (-depth * (i + 1)) / orders];
    reveal(out, 'trim', F, O(h0), O(hm), d0, d0 - 0.08, i % 2 ? PALE : WALL);
    reveal(out, 'trim', F, O(hm), O(h1), d0 - 0.08, d1, SHADE);
    if (detail > 1)
      for (const s of [-1, 1]) {
        const p = F.P(s * (hm - 0.02), 0, (d0 + d1) / 2);
        lathe(out, 'trim', [p[0], p[2]], [[sill, 0.24, 0.24], [spring - 0.6, 0.2, 0.2], [spring - 0.55, 0.22, 0.22], [spring, 0.36, 0.36]], detail > 2 ? 6 : 4, PALE);
      }
  }
  pane(out, 'trim', F, O(3.3), -depth, WALL);
  const G = facade([0, 7 - depth], [1, 0]);
  if (detail > 1) {
    stud(out, 'trim', G, -3.3, 3.3, 10.2, 10.6, 0, 0.35, PALE, { bottom: true });
    for (const [u, h] of [[-2, 1.3], [-1.2, 1.7], [-0.4, 2.1], [0.4, 2.1], [1.2, 1.7], [2, 1.3]]) lights(out, G, u, 10.7, 0.5, h, detail > 2 ? 2 : 1, { n: 1, gap: 0.28, frame: 0.12 });
  }
  for (const s of [-1, 1]) {
    pane(out, 'glass', G, arch(s * 1.05, 0.85, sill, 7.3, 0.85, pick(detail, 1, 1, 3, 5)), 0.16, WOOD);
    if (detail > 1) {
      reveal(out, 'trim', G, arch(s * 1.05, 1.1, sill, 7.3, 1.1, detail > 2 ? 5 : 3), arch(s * 1.05, 0.85, sill, 7.3, 0.85, detail > 2 ? 5 : 3), 0.3, 0.3, PALE);
      flat(out, 'glass', G, s * 1.05 - 0.6, s * 1.05 + 0.6, 7.4, 7.9, 0.2, GLASS);
      flat(out, 'glass', G, s * 1.05 - 0.6, s * 1.05 + 0.6, sill + 0.2, 7, 0.2, GLASS);
    }
  }
  quad4(out, 'stone', [-5.6, sill + 0.04, 7], [5.6, sill + 0.04, 7], [3.3, sill + 0.04, 7 - depth], [-3.3, sill + 0.04, 7 - depth], STEP);
  if (detail > 1) {
    // Hood mould round the arch.
    reveal(out, 'trim', F, O(6.1), O(5.6), 0.2, 0.2, PALE);
    reveal(out, 'trim', F, O(6.1), O(6.1), 0, 0.2, PALE);
  }
  // Storey over the portal: balcony, three pairs of lights, then the gable with its own arch.
  flat(out, 'stone', F, -r - 0.1, r + 0.1, Y.first + 0.2, 26.4, 0, WALL);
  bands(out, F, -r, r, Y.first + 0.6, 26, detail);
  cornice(out, F, -r, r, Y.first + 0.2, detail, { h: 1, reach: 0.7, step: 0.6 });
  if (detail > 1) balustrade(out, [[-r, 7.65], [r, 7.65]], Y.first + 0.2, 1.1, detail, { color: PALE, dark: DEEP, thick: 0.25 });
  if (detail) for (const u of [-4, 0, 4]) lights(out, F, u, 20.7, 0.95, 2.7, detail, { gap: 0.55 });
  stud(out, 'trim', F, -r, r, 24.1, 24.4, 0, 0.35, PALE, { bottom: detail > 2 });
  const top = 31.4;
  tri(out, 'stone', F.P(-r - 0.1, 26.4, 0), F.P(r + 0.1, 26.4, 0), F.P(0, top, 0), WALL);
  if (detail < 2) pane(out, 'glass', F, arch(0, 1.7, 25, 27.2, 1.7, 1), 0.14, GLASS);
  else {
    const Q = (h) => arch(0, h, 25, 26.8, h, detail > 2 ? 6 : 3);
    pane(out, 'trim', F, Q(2.3), 0.06, SHADE);
    reveal(out, 'trim', F, Q(2.75), Q(2.3), 0.3, 0.3, PALE);
    if (detail > 2) reveal(out, 'trim', F, Q(2.75), Q(2.75), 0, 0.3, PALE);
    lights(out, F, 0, 25.6, 0.8, 2.9, detail, { n: 1, gap: 0.4 });
    for (const s of [-1, 1]) lights(out, F, s * 1.35, 25.6, 0.7, 1.5, detail, { n: 1, gap: 0.4 });
    stud(out, 'trim', F, -2.5, 2.5, 24.4, 25.5, 0, 0.75, PALE, { bottom: true });
    for (const s of [-1, 1]) lights(out, F, s * 4.3, 24.9, 0.5, 1.9, detail, { gap: 0.3, frame: 0.16 });
  }
  block(out, 'stone', -r, -9, r, 3, 15, 26, WALL, { top: false });
  tri(out, 'stone', F.P(r, 26, -16), F.P(-r, 26, -16), F.P(0, top, -16), WALL);
  for (const s of [-1, 1]) {
    const e = 0.55,
      P = F.P;
    face(out, 'trim', [P(s * r, 26.4 - 0.4, 0.4), P(0, top, 0.4), P(0, top - e * 1.3, 0.4), P(s * r, 26.4 - 0.4 - e, 0.4)], [0, 0, 1], PALE);
    face(out, 'trim', [P(s * r, 26, 0.4), P(0, top, 0.4), P(0, top, -16), P(s * r, 26, -16)], UP, SLATE);
    if (detail > 2) for (const i of range(9)) {
      const t = (i + 0.7) / 10;
      const u = s * r * (1 - t),
        y = 26 + (top - 26) * t - 0.75;
      stud(out, 'trim', F, u - 0.15, u + 0.15, y - 0.55, y, 0, 0.32, PALE, { bottom: true, top: false });
    }
    if (detail > 1) face(out, 'trim', [P(s * r, 26 - e, 0.4), P(0, top - e * 1.3, 0.4), P(0, top - e * 1.3, 0), P(s * r, 26 - e, 0)], DOWN, SHADE);
  }
  lathe(out, 'metal', [0, 5.6], [[top - 0.6, 0.16, 0.16], [44, 0.09, 0.09], [44.3, 0, 0]], detail > 1 ? 5 : 3, WHITE);
}

/** Terrace, flight of steps and the two rounded bastions with their planting. */
function approach(out, detail) {
  block(out, 'stone', -19, 0.2, 19, 11.4, -1.2, Y.base, STEP);
  const n = pick(detail, 3, 4, 8, 24);
  for (const i of range(n)) {
    const t = (i + 1) / n,
      y = Y.base * (1 - i / n) - (i ? 0 : 0.02),
      w = 9 + 4.6 * t;
    const [z0, z1] = [11.4 + (9 * i) / n, 11.4 + 9 * t];
    block(out, 'stone', -w, z0 - 0.05, w, z1, -1.2, y, i % 2 ? STEP : PALE);
  }
  for (const s of [-1, 1]) {
    const c = [s * 18.5, 12.6],
      k = pick(detail, 6, 8, 12, 28);
    lathe(out, 'stone', c, [[-1.2, 6.8, 6.8], [4.9, 6.8, 6.8]], k, PALE, { capTop: false });
    lathe(out, 'trim', c, [[4.6, 7, 7], [5.05, 7, 7], [5.05, 6.4, 6.4], [4.6, 6.4, 6.4]], k, PALE, { capTop: false });
    lathe(out, 'trim', c, [[4.7, 6.5, 6.5], [4.72, 6.4, 6.4]], k, GREEN);
    if (detail > 1) for (const i of range(detail > 2 ? 5 : 3)) {
      const t = i * (detail > 2 ? 1.26 : 2.09);
      lathe(out, 'trim', [c[0] + 3.6 * Math.cos(t), c[1] + 3.6 * Math.sin(t)], [[4.6, 1, 1], [5.6, 1.6, 1.6], [6.6, 1, 1], [7, 0, 0]], detail > 2 ? 6 : 4, GREEN);
    }
  }
  if (detail > 2) {
    // The museum's name on the bastions reads as a dark line of letters; hand rails on the steps.
    for (const s of [-1, 1]) for (const u of [2.6, 8.6]) beam(out, 'metal', [s * u, 1, 20.2], [s * u, 5, 11.2], 0.08, 0.08, IRON);
  }
}

/** Long gallery roofs, the central hall, the rear towers and the brick blocks behind. */
function halls(out, detail) {
  // Low glazed roofs over everything between the front range and the back wall.
  block(out, 'stone', -72, -84, 87, WING.back + 0.1, -1.2, 8.4, YELLOW, { topSlot: 'metal', topColor: GREY });
  for (const x of [-62, -44.5, -27, 29, 46, 63, 79]) {
    const w = 5.6,
      z0 = -80,
      z1 = WING.back;
    block(out, 'stone', x - w, z0, x + w, z1, 8.4, 11, YELLOW, { top: false });
    ridge(out, 'slate', [[x - w - 0.4, 10.8], [x, 16.4], [x + w + 0.4, 10.8]], z0 - 0.4, z1, DARKROOF, { front: false, endSlot: 'stone', endColor: YELLOW });
    if (detail > 1) {
      for (const s of [-1, 1]) {
        const p = (t) => [x + s * (w + 0.4) * (1 - t), 10.8 + 5.6 * t];
        const [a, b] = [p(0.55), p(0.85)];
        face(out, 'glass', [[a[0], a[1] + 0.12, z0 + 1], [a[0], a[1] + 0.12, z1 - 1], [b[0], b[1] + 0.12, z1 - 1], [b[0], b[1] + 0.12, z0 + 1]], [s, 1, 0], SKY);
      }
    }
  }
  if (detail) for (const x of [-53.2, -35.7, 37.5, 54.5, 71]) quad4(out, 'glass', [x - 2.2, 8.65, WING.back - 2], [x + 2.2, 8.65, WING.back - 2], [x + 2.2, 8.65, -78], [x - 2.2, 8.65, -78], SKY);
  // Central hall: tall nave with a glazed ridge between lower aisles.
  block(out, 'stone', -15, -74, 15, -1.4, -1.2, 15, WALL, { topSlot: 'slate', topColor: SLATE });
  block(out, 'stone', -8.6, -72, 8.6, -1.4, 15, 21.4, WALL, { top: false });
  ridge(out, 'slate', [[-9, 21.2], [0, 28.4], [9, 21.2]], -72.4, -1.5, SLATE, { endSlot: 'stone', endColor: WALL, front: false });
  if (detail > 1)
    for (const s of [-1, 1]) {
      face(out, 'glass', [[s * 5.4, 24.2, -70], [s * 5.4, 24.2, -10], [s * 1.8, 27.08, -10], [s * 1.8, 27.08, -70]], [s, 1, 0], SKY);
      const F = facade([s * 8.6, -40], [0, -s]);
      for (const i of range(7)) lights(out, F, (i - 3) * 9, 16.4, 1.3, 3.8, 1, { n: 2, gap: 0.4 });
    }
  // The rear range and its two towers.
  block(out, 'stone', -20, -100, 32, -73, -1.2, 14, BROWN, { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'stone', -80, -112.9, -41, -84, -1.2, 9.4, YELLOW, { topSlot: 'metal', topColor: GREY });
  block(out, 'stone', -20, -112.9, 32, -100, -1.2, 9, YELLOW, { topSlot: 'glass', topColor: SKY });
  block(out, 'stone', -2, -119, 33, -112.9, -1.2, 8, YELLOW, { topSlot: 'metal', topColor: GREY });
  for (const x of [-12.5, 12.5]) {
    const r = 4.1,
      z = -95;
    block(out, 'stone', x - r, z - r, x + r, z + r, 13, 40, BROWN, { top: false });
    block(out, 'stone', x - r - 0.2, z - r - 0.2, x + r + 0.2, z + r + 0.2, 40, 47, WALL, { bottom: true });
    for (const F of sides(x - r - 0.2, z - r - 0.2, x + r + 0.2, z + r + 0.2)) {
      lights(out, F, 0, 41, 1.15, 3.8, detail > 2 ? 2 : 1, { n: 3, gap: 0.5 });
      cornice(out, F, -r - 0.2, r + 0.2, 47, Math.min(detail, 2), { h: 0.9, reach: 0.4, corbels: detail > 2 });
      if (detail > 1) stud(out, 'trim', F, -r - 0.2, r + 0.2, 39.7, 40.2, -0.1, 0.35, PALE, { bottom: true });
    }
    lathe(out, 'slate', [x, z], [[47, 5.9, 5.9], [49, 3.4, 3.4], [50.4, 2.8, 2.8], [54, 0, 0]], 4, SLATE, { rotation: Math.PI / 4, capBottom: true });
  }
  // Brick store blocks on both sides of the rear range.
  block(out, 'stone', -41.1, -119, -19.9, -83.9, -1.2, 27, YELLOW, { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'stone', 32, -113, 53, -80.5, -1.2, 25, rgb('927068'), { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'metal', 38, -104, 46, -96, 25, 28, GREY);
  block(out, 'stone', 53, -82.6, 77.6, -80, -1.2, 7, YELLOW, { topSlot: 'metal', topColor: GREY });
  if (detail > 1) for (const [x, z, a, n, w, y0] of [[-20, -101, [0, -1], 5, 5.4, 15], [32, -97, [0, 1], 4, 6, 10], [42.5, -80.5, [1, 0], 4, 4.6, 12.5]]) {
    const F = facade([x, z], a);
    for (const i of range(n)) for (const j of range(3)) flat(out, 'glass', F, (i - (n - 1) / 2) * w - 0.8, (i - (n - 1) / 2) * w + 0.8, y0 + j * 3.8, y0 + j * 3.8 + 2, 0.12, GLASS);
  }
}

/** Darwin Centre: the white cocoon building beside the west pavilion and the blue glass block of 2002. */
function darwin(out, detail) {
  const [x0, x1, z0, z1] = [-101.4, -72, -88, -19.4];
  block(out, 'metal', x0, z0, x1, z1, -1.2, 17, GREY, { top: false });
  block(out, 'metal', -101.4, -116.2, -80, z0, -1.2, 24, GREY, { topSlot: 'metal', topColor: WHITE });
  const pts = range(pick(detail, 3, 5, 9, 13)).map((i, _, a) => {
    const t = i / (a.length - 1);
    return [-102.4 + 19 * t, 20.5 + 5.6 * Math.sin(Math.PI * (0.1 + 0.8 * t))];
  });
  block(out, 'glass', -101.4, z0, -84.4, z1 + 0.4, 17, 21.5, BLUEGLASS, { top: false });
  ridge(out, 'metal', [[-102.4, 20.5], ...pts, [-83.4, 20.5]], z0 - 1, z1 + 2, WHITE);
  quad4(out, 'metal', [-102.4, 20.5, z0 - 1], [-83.4, 20.5, z0 - 1], [-83.4, 20.5, z1 + 2], [-102.4, 20.5, z1 + 2], WHITE);
  block(out, 'metal', -84.4, z0, x1, z1, 17, 22, WHITE, { topSlot: 'metal', topColor: GREY });
  const E = facade([x1, (z0 + z1) / 2], [0, -1]),
    W = facade([x0, (z0 + z1) / 2], [0, 1]);
  if (detail > 1) {
    for (const j of range(4)) for (const i of range(9)) flat(out, 'glass', E, (i - 4) * 7 - 0.6, (i - 4) * 7 + 0.6, 9.4 + j * 3, 11 + j * 3, 0.12, BLACKGLASS);
    for (const j of range(4)) flat(out, 'glass', W, -33.6, 33.6, 1 + j * 4, 4.4 + j * 4, 0.12, BLUEGLASS);
    if (detail > 2) for (const i of range(24)) stud(out, 'metal', W, -33.6 + i * 2.9, -33.45 + i * 2.9, 0, 17, 0, 0.3, WHITE);
    for (const i of range(5)) block(out, 'metal', -80, -80 + i * 12, -75, -74 + i * 12, 22, 23.6, GREY);
  }
  // The specimen store of 2002: glass front to the garden, stair towers of buff terracotta at the ends, curved roof.
  const [a, b, c, d] = DC1;
  block(out, 'glass', a + 4, b, c - 4, d, -1.2, 24, BLUEGLASS, { top: false });
  for (const [p, q] of [[a, a + 4], [c - 4, c]]) block(out, 'stone', p, b, q, d, -1.2, 28, PORTLAND, { topSlot: 'metal', topColor: GREY });
  const n = pick(detail, 3, 4, 6, 10);
  const roof = range(n + 1).map((i) => [b - 0.4 + ((d - b + 0.8) * i) / n, 24 + 4.6 * Math.sin((Math.PI * i) / n)]);
  for (const i of range(n)) quad4(out, 'metal', [a + 4, roof[i][1], roof[i][0]], [a + 4, roof[i + 1][1], roof[i + 1][0]], [c - 4, roof[i + 1][1], roof[i + 1][0]], [c - 4, roof[i][1], roof[i][0]], WHITE);
  quad4(out, 'metal', [a + 4, 24, b - 0.4], [c - 4, 24, b - 0.4], [c - 4, 24, d + 0.4], [a + 4, 24, d + 0.4], GREY);
  for (const s of [-1, 1]) face(out, 'metal', roof.map(([z, y]) => [s < 0 ? a + 4 : c - 4, y, z]), [s, 0, 0], GREY);
  if (detail > 1) {
    const S = facade([a + 4, d], [1, 0]),
      w = c - a - 8;
    const N = facade([c - 4, b], [-1, 0]);
    for (const F of [S, N]) {
      for (const j of range(6)) stud(out, 'metal', F, 0, w, 3.4 + j * 3.8, 3.7 + j * 3.8, 0, 0.35, GREY, { bottom: detail > 2 });
      const m = detail > 2 ? 22 : 11;
      for (const i of range(m + 1)) stud(out, 'metal', F, (i * (w - 0.24)) / m, (i * (w - 0.24)) / m + 0.24, 0, 24, 0, 0.24, WHITE, { top: false });
    }
  }
}
/** The mapped block of the 2002 building. */
const DC1 = [-154.7, -116.4, -101.5, -88.8];

/** Palaeontology building (1977) and the former Geological Museum (1935) on Exhibition Road. */
function east(out, detail) {
  // Dark glass between white concrete frames with rounded corners.
  const [x0, x1, z0, z1, h] = [104.4, 171.6, -47, -19.8, 20];
  block(out, 'glass', x0, z0, x1, z1, -1.2, h, BLACKGLASS, { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'metal', 118, -42, 160, -27, h, h + 3, rgb('8b8d8c'));
  block(out, 'metal', x0 - 0.02, z0, 113, z1 - 1.2, h, h + 3.4, rgb('6f7680'));
  const S = facade([113, z1], [1, 0]),
    E = facade([x1, z1], [0, -1]);
  for (const [F, w, n] of [[S, x1 - 113, 7], [E, z1 - z0, 3]]) {
    stud(out, 'metal', F, 0, w, h - 2, h, 0, 0.9, CONCRETE, { bottom: true });
    stud(out, 'metal', F, 0, w, 4.2, 5.6, 0, 0.9, CONCRETE, { bottom: true });
    for (const i of range(n + 1)) stud(out, 'metal', F, (i * (w - 0.9)) / n, (i * (w - 0.9)) / n + 0.9, -1.2, h - 1, 0, 0.9, CONCRETE, { top: false });
    if (detail > 1) {
      for (const j of range(3)) flat(out, 'glass', F, 0, w, 8.6 + j * 3.1, 8.9 + j * 3.1, 0.12, IRON);
      if (detail > 2) for (const i of range(n * 4)) if (i % 4) flat(out, 'glass', F, 0.45 + (i * (w - 0.9)) / (n * 4), 0.6 + (i * (w - 0.9)) / (n * 4), 5.6, h - 2, 0.14, IRON);
    }
  }
  // Low glass vestibule at the street corner.
  extrude(out, 'glass', [[153.6, -19.9], [153.6, -10.2], [156.4, -6.9], [163, -6.9], [165.2, -9.9], [165.2, -15.9], [162.5, -19.9]], -1.2, 4.6, BLACKGLASS, { topSlot: 'metal', topColor: GREY });
  // Geological Museum: stock brick behind a Portland stone front with giant columns.
  const [a, b, c, d, t] = [102.2, -86.5, 171.6, -47, 24];
  block(out, 'stone', a, b, c, d, -1.2, t, YELLOW, { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'stone', 77.7, -88, a, -49, -1.2, 21, YELLOW, { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'metal', 112, -80, 158, -56, t, t + 3.2, rgb('9b9d98'), { topSlot: 'glass', topColor: SKY });
  const X = facade([c, d], [0, -1]),
    w = d - b;
  block(out, 'stone', c - 7, b - 0.1, c + 0.4, d + 0.1, -1.2, t + 0.4, PORTLAND, { topSlot: 'slate', topColor: DARKROOF });
  sweep(out, 'trim', rect(c - 7, b, c + 0.4, d), [[0, t - 1], [0.9, t - 0.3], [0.9, t + 0.4], [-0.6, t + 0.4]], PORTLAND);
  const n = 9;
  for (const i of range(n)) {
    const u = ((i + 0.5) * w) / n;
    if (i < 2 || i > 6) for (const [y, H] of [[2.4, 3], [8, 4], [13.6, 4], [18.6, 2.4]]) win(out, facade([c + 0.4, d], [0, -1]), u, y, 1.7, H, detail, { color: PORTLAND, glass: GLASS, bar: IRON, frame: 0.3 });
    else {
      flat(out, 'glass', X, u - 1.2, u + 1.2, 8, 19, 0.56, GLASS);
      if (i > 2) column(out, [c + 1.1, d - (i * w) / n], 0.62, 6, 20.6, detail, { color: PORTLAND });
      win(out, facade([c + 0.4, d], [0, -1]), u, 0.4, 1.9, 4, detail, { color: PORTLAND, glass: i === 4 ? WOOD : GLASS, bar: IRON, frame: 0.3, head: 'round' });
    }
  }
  stud(out, 'trim', X, (2.7 * w) / n, (6.3 * w) / n, 5.2, 6, 0.3, 2, PORTLAND, { bottom: true });
  stud(out, 'trim', X, (2.7 * w) / n, (6.3 * w) / n, 20.6, 22.4, 0.3, 2, PORTLAND, { bottom: true });
  // Rows of plain windows on the brick sides.
  if (detail) for (const [F, len] of [[facade([a, z1 - 27.4], [1, 0]), 0], [facade([c - 7, b], [-1, 0]), c - 7 - 77.7], [facade([77.7, -88], [0, 1]), 39]])
    if (len) for (const i of range(Math.round(len / 4.6))) for (const y of detail > 1 ? [4, 8.6, 13.2, 17] : [8.6, 14]) flat(out, 'glass', F, 1.6 + i * 4.6, 3.4 + i * 4.6, y, y + 2.4, 0.14, GLASS);
}

function build(out, detail) {
  for (const s of [-1, 1]) {
    wing(out, s, detail);
    pavilion(out, s, detail);
    tower(out, s * 11.05, detail);
  }
  portal(out, detail);
  approach(out, detail);
  halls(out, detail);
  darwin(out, detail);
  east(out, detail);
}

/** From kilometers away: the long banded front, pavilions, needles, gallery roofs and the modern blocks. */
function skyline(out) {
  for (const s of [-1, 1]) {
    const [xa, xb] = s > 0 ? [15.9, 86.9] : [-86.9, -15.9];
    const F = facade([xa, 0], [1, 0]);
    flat(out, 'stone', F, 0, 71, -1.2, 21, 0, WALL);
    for (const i of range(6)) {
      const u = (i + 0.5) * (71 / 6);
      flat(out, 'glass', F, u - 3.6, u + 3.6, 5.6, 8.8, 0.15, rgb('7c6a58'));
      flat(out, 'glass', F, u - 3.6, u + 3.6, 12, 16.4, 0.15, rgb('7c6a58'));
      tri(out, 'stone', F.P(u - 2.8, 21, 0), F.P(u + 2.8, 21, 0), F.P(u, 23.4, 0), WALL);
    }
    quad4(out, 'slate', [xa, 20, 0], [xb, 20, 0], [xb, 25, -7.5], [xa, 25, -7.5], SLATE);
    quad4(out, 'slate', [xa, 25, -7.5], [xb, 25, -7.5], [xb, 18.7, -15], [xa, 18.7, -15], SLATE);
    quad4(out, 'stone', [xb, 8, -15], [xa, 8, -15], [xa, 18.7, -15], [xb, 18.7, -15], WALL);
    const [p0, p1] = s > 0 ? [86.9, 104.3] : [-104.3, -86.9];
    block(out, 'stone', p0, -19.5, p1, 2.8, -1.2, 29, WALL);
    block(out, 'stone', p0 + 2.8, -16.7, p1 - 2.8, 0, 29, Y.crown, WALL, { top: false });
    const c = [(p0 + p1) / 2, -8.35];
    lathe(out, 'slate', c, [[Y.crown, 8.7, 11.6], [41, 5.2, 7.6], [41.8, 4.6, 7], [Y.pavilionTop, 1.7, 4.5]], 4, SLATE, { rotation: Math.PI / 4 });
    for (const x of [p0 + 1.5, p1 - 1.5]) for (const z of [-18, 1.3]) lathe(out, 'stone', [x, z], [[29, 2, 2], [33, 2, 2], [36.4, 0, 0]], 4, WALL, { rotation: Math.PI / 4 });
    for (const G of [facade([c[0], 2.8], [1, 0]), facade([s * 104.3, c[1]], [0, -s])]) for (const [y, h] of [[5.6, 3.6], [12, 5], [20.6, 3]]) flat(out, 'glass', G, -5.4, 5.4, y, y + h, 0.15, rgb('7c6a58'));
    const x = s * 11.05,
      z = 3.15;
    block(out, 'stone', x - 4.75, -1.6, x + 4.75, 7.9, -1.2, 37.6, WALL);
    lathe(out, 'stone', [x, z], [[37.6, 4.2, 4.2], [46, 4.2, 4.2]], 8, WALL, { capTop: false, rotation: Math.PI / 8 });
    lathe(out, 'slate', [x, z], [[46, 4.2, 4.2], [48.5, 2.4, 2.4], [54.5, 0.35, 0.35], [58.6, 0, 0]], 6, SLATE);
    for (const G of sides(x - 4.75, -1.6, x + 4.75, 7.9)) flat(out, 'glass', G, -2.3, 2.3, 29.6, 34.6, 0.15, rgb('6b5b4c'));
    lathe(out, 'stone', [s * 12.5, -95], [[13, 5.6, 5.6], [40, 5.6, 5.6], [47, 5.8, 5.8]], 4, BROWN, { rotation: Math.PI / 4 });
    lathe(out, 'slate', [s * 12.5, -95], [[47, 5.8, 5.8], [49.4, 3, 3], [54, 0, 0]], 4, SLATE, { rotation: Math.PI / 4 });
  }
  const F = facade([0, 7], [1, 0]);
  flat(out, 'stone', F, -6.3, 6.3, -1.2, 26.4, 0, WALL);
  tri(out, 'stone', F.P(-6.3, 26.4, 0), F.P(6.3, 26.4, 0), F.P(0, 31.4, 0), WALL);
  ridge(out, 'slate', [[-6.3, 26.4], [0, 31.4], [6.3, 26.4]], -4, 7, SLATE, { front: false, endSlot: 'stone', endColor: WALL });
  pane(out, 'trim', F, arch(0, 5.6, 4, 10.6, 5.6, 2), 0.15, SHADE);
  pane(out, 'trim', F, arch(0, 3.4, 4, 9.6, 3.4, 2), 0.3, DEEP);
  block(out, 'stone', -19, 6, 19, 11.4, -1.2, 4, STEP);
  block(out, 'stone', -12, 11.4, 12, 20, -1.2, 2, STEP);
  for (const s of [-1, 1]) lathe(out, 'stone', [s * 18.5, 12.6], [[-1.2, 6.8, 6.8], [4.9, 6.8, 6.8]], 6, GREEN);
  block(out, 'stone', -72, -84, 87, -15, -1.2, 10.8, YELLOW, { topSlot: 'metal', topColor: GREY });
  for (const x of [-62, -44.5, -27, 29, 46, 63, 79]) ridge(out, 'slate', [[x - 6, 10.8], [x, 16.4], [x + 6, 10.8]], -80, -15, DARKROOF, { front: false });
  block(out, 'stone', -15, -72, 15, -1.4, 10.8, 16, WALL, { topSlot: 'slate', topColor: SLATE });
  ridge(out, 'slate', [[-9, 16], [-9, 21.2], [0, 28.4], [9, 21.2], [9, 16]], -72, -1.5, SLATE, { front: false, endSlot: 'stone', endColor: WALL });
  block(out, 'stone', -80, -112.9, 32, -84, -1.2, 11, BROWN, { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'stone', -41.1, -119, -19.9, -83.9, -1.2, 27, YELLOW, { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'stone', 32, -113, 53, -80.5, -1.2, 25, rgb('927068'), { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'metal', -101.4, -116.2, -72, -19.4, -1.2, 21, GREY, { topSlot: 'metal', topColor: WHITE });
  ridge(out, 'metal', [[-102.4, 20.5], [-98, 25], [-88, 25], [-83.4, 20.5]], -89, -17.4, WHITE);
  const [a, b, c, d] = DC1;
  block(out, 'glass', a, b, c, d, -1.2, 24, BLUEGLASS, { top: false });
  ridge(out, 'metal', [[a, 24], [a + 1, 27], [c - 1, 27], [c, 24]], b, d, WHITE);
  block(out, 'glass', 104.4, -47, 171.6, -19.8, -1.2, 20, BLACKGLASS, { topSlot: 'slate', topColor: DARKROOF });
  const S = facade([113, -19.8], [1, 0]);
  for (const i of range(5)) flat(out, 'metal', S, i * 14.4, i * 14.4 + 1, 0, 20, 0.15, CONCRETE);
  flat(out, 'metal', S, 0, 58.6, 17.8, 20, 0.15, CONCRETE);
  block(out, 'stone', 102.2, -86.5, 171.6, -47, -1.2, 24, YELLOW, { topSlot: 'slate', topColor: DARKROOF });
  block(out, 'stone', 164.6, -86.6, 172, -46.9, -1.2, 24.6, PORTLAND);
  block(out, 'stone', 77.7, -88, 102.2, -49, -1.2, 21, YELLOW, { topSlot: 'slate', topColor: DARKROOF });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'metal', 'slate', 'trim', 'glass'] });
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
