/**
 * The Conciergerie, Paris: what stands of the medieval royal palace on the Quai de l'Horloge. The square clock
 * tower with its tiled lantern and the great clock on the boulevard; the restored Gothic range of eleven bays; the
 * twin towers of Cesar and Argent with the gabled hall between them; the seven-bay range of the Grand'Chambre side;
 * the crenellated Tour Bonbec; and behind them the two barrel roofs of the Salle des Pas-Perdus over the Salle des
 * Gens d'armes, and the ranges round the women's court.
 *
 * Frame (footprint.json): the origin lies on the axis between the twin towers at the hall's north wall, +Z runs to
 * the Seine, +X upstream to the west (Bonbec), so the boulevard front faces -X. Y = 0 is the quay pavement.
 * Plan: the mapped parts. Roof heights: IGN LiDAR HD surface; storeys: a frontal photograph scaled to the mapped
 * towers. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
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
/** A round or oval window: glass and rim. */
function oculus(out, F, u, y, r, h, detail, { rim = 0.25, color, glass, d = 0.18, slot = 'trim' }) {
  const n = pick(detail, 6, 6, 10, 20);
  pane(out, 'glass', F, ring(u, y, r, h, n), detail < 2 ? 0.12 : 0.06, glass);
  if (detail > 1) hoop(out, slot, F, u, y, r, h, rim, d, n, color);
  if (detail > 2) {
    flat(out, slot, F, u - 0.05, u + 0.05, y - h * 0.98, y + h * 0.98, 0.1, color);
    flat(out, slot, F, u - r * 0.98, u + r * 0.98, y - 0.05, y + 0.05, 0.11, color);
  }
}
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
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
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h * 0.76, r, r], [y + h, r * 0.3, r * 0.3]], 4, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.5, r * 0.85, r * 0.85], [y + h * 0.76, r * 1.1, r * 1.1], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.9, r * 0.55, r * 0.55], [y + h, r * 0.2, r * 0.2]], 6, color);
}
/** A hipped roof over a rectangle, closed below its eaves; `gables` leaves the short ends upright. */
function hipRoof(out, slot, x0, z0, x1, z1, y, Y, color, { over = 0.5, thick = 0.25, gables = false, endSlot = slot, endColor = color } = {}) {
  const [a, b, c, e] = [x0 - over, z0 - over, x1 + over, z1 + over];
  const long = c - a >= e - b,
    half = (long ? e - b : c - a) / 2,
    inset = gables ? 0 : half;
  const [mx, mz] = [(a + c) / 2, (b + e) / 2];
  const R = long ? [[a + inset, Y, mz], [c - inset, Y, mz]] : [[mx, Y, b + inset], [mx, Y, e - inset]];
  const [p, q, r, s] = [[a, y, b], [a, y, e], [c, y, e], [c, y, b]];
  if (thick > 0) sweep(out, slot, rect(a, b, c, e), [[0, y - thick], [0, y]], color);
  if (over > 0) quad4(out, slot, [a, y - thick, b], [c, y - thick, b], [c, y - thick, e], [a, y - thick, e], color);
  const put = (pts, dir, end = false) => face(out, end && gables ? endSlot : slot, pts, dir, end && gables ? endColor : color);
  const same = Math.hypot(R[0][0] - R[1][0], R[0][2] - R[1][2]) < 0.05;
  if (long) {
    put(same ? [q, r, R[0]] : [q, r, R[1], R[0]], [0, 1, 1]);
    put(same ? [p, s, R[0]] : [p, s, R[1], R[0]], [0, 1, -1]);
    put([p, q, R[0]], [-1, 0.2, 0], true);
    put([r, s, R[1]], [1, 0.2, 0], true);
  } else {
    put(same ? [p, q, R[0]] : [p, q, R[1], R[0]], [-1, 1, 0]);
    put(same ? [r, s, R[0]] : [s, r, R[1], R[0]], [1, 1, 0]);
    put([p, s, R[0]], [0, 0.2, -1], true);
    put([q, r, R[1]], [0, 0.2, 1], true);
  }
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const STONE = rgb('d3c9b4'),
  LOW = rgb('c8bda6'),
  TRIM = rgb('ddd4c0'),
  SHADE = rgb('a69b86'),
  OLD = rgb('b9ae98'),
  SLATE = rgb('4a525c'),
  ZINC = rgb('a5a7a6'),
  LEAD = rgb('8f9294'),
  COPPER = rgb('8db39c'),
  GLASS = rgb('3d454b'),
  BAR = rgb('6d5a48'),
  DOOR = rgb('453a30'),
  IRON = rgb('3a3f45'),
  BLUE = rgb('2f5f94'),
  GOLD = rgb('c79a3a'),
  DIAL = rgb('d9dde0'),
  TILE = rgb('d8b13c'),
  PAVE = rgb('a39c90');

const A = facade([-56, 28.8], [1, 0]); // the eleven-bay range
const B = facade([10.2, 30.05], [31.6, -2.5]); // the seven-bay range
const EAST = facade([-66.4, 0], [0, 1]); // boulevard du Palais, u = z
const HALL = { x0: -66.5, x1: 4.6, top: 22.3 };

const wins = (o) => ({ color: TRIM, glass: GLASS, bar: BAR, frame: 0.2, ...o });

/** A gabled stone dormer standing on the eaves. */
function dormer(out, F, u, y, detail, { half = 1.05, up = 2.4, rise = 2.2, deep = 3.4, d = 0 } = {}) {
  const P = F.P,
    top = y + up;
  if (detail === 0) return;
  const e = half + 0.12;
  for (const s of [-1, 1]) {
    face(out, 'trim', [P(u + s * half, y, d), P(u + s * half, y, d - deep), P(u + s * half, top, d - deep), P(u + s * half, top, d)], [F.along[0] * s, 0, F.along[1] * s], STONE);
    face(out, 'slate', [P(u + s * e, top - 0.1, d), P(u, top + rise, d), P(u, top + rise, d - deep - 1.4), P(u + s * e, top - 0.1, d - deep - 1.4)], [F.along[0] * s, 1, F.along[1] * s], SLATE);
  }
  pane(out, 'trim', F, [[u - half - 0.2, y], [u - half - 0.2, top], [u, top + rise + 0.35], [u + half + 0.2, top], [u + half + 0.2, y]], d + 0.06, TRIM);
  if (detail < 2) return flat(out, 'glass', F, u - 0.55, u + 0.55, y + 0.3, y + 2, d + 0.18, GLASS);
  win(out, F, u, y + 0.3, 1.1, 1.75, detail, wins({ head: 'bow', d: d + 0.06, bars: [1, 1], sill: false, frame: 0.12 }));
  const spike = (a, b, h) => lathe(out, 'trim', [P(a, 0, d - 0.1)[0], P(a, 0, d - 0.1)[2]], [[b, 0.17, 0.17], [b + h, 0.02, 0.02]], 4, TRIM, { rotation: 0.78 });
  spike(u, top + rise - 0.1, 1);
  for (const s of [-1, 1]) spike(u + s * (half + 0.12), top - 0.5, 1.3);
}

/** A tall slab of a chimney. */
const stack = (out, x, z, y, Y, detail, w = 0.75, d = 0.55) => {
  block(out, 'trim', x - w, z - d, x + w, z + d, y, Y, STONE);
  if (detail > 1) block(out, 'trim', x - w - 0.12, z - d - 0.12, x + w + 0.12, z + d + 0.12, Y - 0.45, Y - 0.15, TRIM, { bottom: true });
};

/** An iron crest along a ridge. */
function crest(out, a, b, y, detail) {
  if (detail < 2) return;
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
    n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (detail < 3) return;
  flat(out, 'paint', F, 0, n, y + 0.45, y + 0.6, 0, IRON);
  const k = Math.round(n / 0.9);
  for (const i of range(k)) flat(out, 'paint', F, ((i + 0.5) * n) / k - 0.08, ((i + 0.5) * n) / k + 0.08, y, y + 0.95, 0, IRON);
}

const finial = (out, [x, z], y, h, detail, r = 0.3) => {
  if (!detail) return lathe(out, 'paint', [x, z], [[y - 0.6, r, r], [y + h, 0.04, 0.04]], 3, IRON);
  lathe(out, 'paint', [x, z], [[y - 0.8, r, r], [y + h * 0.25, r * 0.45, r * 0.45], [y + h * 0.3, r * 1.1, r * 1.1], [y + h * 0.36, r * 0.4, r * 0.4], [y + h * 0.6, r * 0.7, r * 0.7], [y + h * 0.66, r * 0.25, r * 0.25], [y + h, 0.03, 0.03]], detail > 2 ? 8 : 4, IRON);
};

/** A round tower with string courses and a slate cone. */
function drum(out, [x, z], r, wall, tip, detail, { turn = 0, levels, stacks = [], crown = false } = {}) {
  const n = pick(detail, 8, 12, 24, 40);
  if (detail < 2) lathe(out, 'stone', [x, z], [[-1.2, r + 0.35, r + 0.35], [5.3, r + 0.35, r + 0.35], [5.4, r, r], [wall, r, r]], n, STONE, { capTop: crown });
  else {
    lathe(out, 'stone', [x, z], [[-1.2, r + 0.4, r + 0.4], [5, r + 0.4, r + 0.4], [5.35, r + 0.12, r + 0.12]], n, LOW, { capTop: false });
    lathe(out, 'trim', [x, z], [[5.05, r + 0.42, r + 0.42], [5.2, r + 0.55, r + 0.55], [5.32, r + 0.5, r + 0.5], [5.6, r + 0.08, r + 0.08]], n, TRIM, { capTop: false });
    lathe(out, 'stone', [x, z], [[5.3, r + 0.08, r + 0.08], [12.4, r + 0.05, r + 0.05], [12.5, r, r], [wall, r, r]], n, STONE, { capTop: false });
    lathe(out, 'trim', [x, z], [[12.1, r + 0.04, r + 0.04], [12.3, r + 0.26, r + 0.26], [12.5, r + 0.22, r + 0.22], [12.8, r, r]], n, TRIM, { capTop: false });
  }
  if (crown) {
    // Bonbec: a crenellated parapet round a narrower cone.
    lathe(out, 'trim', [x, z], [[wall - 1.6, r, r], [wall - 1.1, r + 0.35, r + 0.35], [wall, r + 0.35, r + 0.35], [wall, r - 0.35, r - 0.35], [wall - 0.6, r - 0.35, r - 0.35]], n, STONE, { capTop: detail > 0 });
    if (detail > 0)
      for (const i of range(detail < 2 ? 8 : 14)) {
        const T = tangent([x, z], r + 0.34, (i * 360) / (detail < 2 ? 8 : 14));
        fbox(out, 'trim', T, -0.62, 0.62, wall - 0.1, wall + 0.9, -0.68, 0, TRIM);
      }
    lathe(out, 'slate', [x, z], [[wall - 0.7, r - 1, r - 1], [tip, 0.12, 0.12]], n, SLATE, { capTop: false });
  } else {
    if (detail > 1) lathe(out, 'trim', [x, z], [[wall - 0.35, r - 0.02, r - 0.02], [wall - 0.1, r + 0.2, r + 0.2], [wall, r + 0.2, r + 0.2]], n, TRIM, { capTop: true });
    lathe(out, 'slate', [x, z], [[wall - 0.05, r + 0.32, r + 0.32], [wall + 0.02, r + 0.32, r + 0.32], [wall + 1.6, r * 0.86, r * 0.86], [tip, 0.14, 0.14]], n, SLATE, { capTop: false, capBottom: true });
  }
  finial(out, [x, z], tip, crown ? 5.6 : 3.4, detail);
  if (detail)
    for (const [a, y, w, h, o] of levels) {
      const T = tangent([x, z], (y < 5 ? r + 0.4 : r + 0.06) * Math.cos(Math.PI / n), turn + a);
      win(out, T, 0, y, w, h, detail, wins({ frame: 0.12, bars: [h > 1.8 ? 1 : 0, h > 1.8 ? 1 : 0], sill: false, ...o }));
    }
  for (const [a, y, Y] of stacks) {
    const t = (a * Math.PI) / 180,
      R = r - (crown ? 0.2 : 0.7);
    stack(out, x + R * Math.sin(t), z + R * Math.cos(t), y, Y, detail, 0.7, 0.6);
  }
}

/** The clock tower at the corner of the quay and the boulevard. */
function horloge(out, detail) {
  const [x0, x1, z0, z1] = [-66.7, -56, 24.6, 31.1];
  const q = (e, y, Y, c = STONE, slot = 'stone', o) => block(out, slot, x0 - e, z0 - e, x1 + e, z1 + e, y, Y, c, o);
  q(0.45, -1.2, 5, LOW);
  q(0.15, 4.9, 12.2);
  q(0, 12.1, 29);
  if (detail > 1) for (const [y, e] of [[4.9, 0.6], [9.4, 0.3], [15.6, 0.18], [21.2, 0.16]]) q(e, y, y + 0.32, TRIM, 'trim', { bottom: true });
  if (detail > 1) sweep(out, 'trim', rect(x0, z0, x1, z1), [[0, 28.4], [0.75, 29.1], [0.75, 31.9], [0.6, 31.9]], TRIM);
  else block(out, 'trim', x0 - 0.75, z0 - 0.75, x1 + 0.75, z1 + 0.75, 28.8, 31.9, TRIM, { bottom: detail > 0 });
  hipRoof(out, 'slate', x0 - 0.75, z0 - 0.75, x1 + 0.75, z1 + 0.75, 31.95, 36.4, SLATE, { over: 0.35, thick: 0.2 });
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const n = pick(detail, 6, 6, 6, 6);
  if (detail < 2) lathe(out, 'paint', [cx, cz], [[34.6, 1.7, 1.7], [39.9, 1.5, 1.5]], n, IRON, { capTop: false });
  else {
    lathe(out, 'paint', [cx, cz], [[34.6, 1.9, 1.9], [36.6, 1.65, 1.65], [36.9, 1.9, 1.9], [37.1, 1.9, 1.9]], n, IRON);
    lathe(out, 'paint', [cx, cz], [[37, 0.75, 0.75], [39.5, 0.75, 0.75]], n, DOOR, { capTop: false });
    for (const i of range(6)) {
      const t = (i * Math.PI) / 3;
      lathe(out, 'paint', [cx + 1.5 * Math.cos(t), cz + 1.5 * Math.sin(t)], [[37, 0.2, 0.2], [39.6, 0.2, 0.2]], 4, IRON, { capTop: false });
    }
    lathe(out, 'paint', [cx, cz], [[39.3, 1.55, 1.55], [39.6, 2, 2], [39.95, 2, 2]], n, IRON, { capBottom: true });
  }
  const m = detail < 2 ? 1 : 5;
  for (const i of range(m)) {
    const at = (k) => [39.95 + (4.95 * k) / m, 1.95 * (1 - k / m) + 0.05, 1.95 * (1 - k / m) + 0.05];
    lathe(out, 'paint', [cx, cz], [at(i), at(i + 1)], n, i % 2 ? IRON : TILE, { capTop: false });
  }
  finial(out, [cx, cz], 44.9, 4.2, detail, 0.22);
  stack(out, x1 - 1.7, z1 - 2.4, 32.5, 37.4, detail, 0.75, 0.6);
  if (!detail) return;
  const N = facade([x0, z1], [1, 0]),
    E = facade([x0, z0], [0, 1]);
  const w = x1 - x0,
    v = z1 - z0;
  for (const [F, L, list] of [[N, w, [0.3, 0.62]], [E, v, [0.33, 0.67]]])
    for (const k of list) {
      const u = L * k;
      win(out, F, u, 16.2, 0.95, 3.4, detail, wins({ bars: [1, 1], d: 0 }));
      if (F === N) {
        win(out, F, u, 0.9, 0.9, 3.3, detail, wins({ head: 'round', d: 0.45, bars: [0, 1] }));
        win(out, F, u, 6, 1.35, 2.9, detail, wins({ d: 0.15, bars: [1, 1] }));
        win(out, F, u, 11, 1.1, 2.8, detail, wins({ d: 0.15, bars: [1, 1] }));
      }
    }
  for (const [F, L] of [[N, w], [E, v]]) win(out, F, L * (F === N ? 0.62 : 0.5), 22.6, 0.85, 4.1, detail, wins({ bars: [0, 2] }));
  for (const [F, L, k] of [[N, w, 5], [E, v, 4], [facade([x1, z1], [0, -1]), v, 4]])
    for (const i of range(k)) flat(out, 'glass', F, ((i + 0.5) * L) / k - 0.32, ((i + 0.5) * L) / k + 0.32, 30.7, 31.4, 0.82, GLASS);
  // The public clock of 1585 on the boulevard: gilt figures on blue under a round canopy.
  const u = v / 2,
    d = 0.18,
    S = pick(detail, 4, 4, 6, 12);
  const arc = (h, spring) => arch(u, h, 7.2, spring, h, S / 2);
  const back = arc(2.15, 13);
  pane(out, 'paint', E, back, d + 0.1, BLUE);
  if (detail < 2) return flat(out, 'paint', E, u - 1.1, u + 1.1, 8.6, 12.8, d + 0.25, GOLD);
  const wide = arc(2.55, 13);
  reveal(out, 'paint', E, wide, back, d + 0.35, d + 0.35, GOLD);
  reveal(out, 'paint', E, wide, wide, 0, d + 0.35, GOLD);
  reveal(out, 'paint', E, back, back, d + 0.35, d + 0.1, GOLD);
  // The canopy over the arch.
  const roof = (h, dd) => range(S + 1).map((i) => { const a = Math.PI * (1 - i / S); return E.P(u + h * Math.cos(a), 13 + h * Math.sin(a), dd); });
  const [p, q2, s] = [roof(2.6, d), roof(2.6, 1.5), roof(2.3, 1.5)],
    t = roof(2.3, d);
  for (const i of range(S)) {
    quad4(out, 'paint', q2[i], q2[i + 1], p[i + 1], p[i], IRON);
    quad4(out, 'paint', s[i], s[i + 1], q2[i + 1], q2[i], GOLD);
    quad4(out, 'paint', t[i], t[i + 1], s[i + 1], s[i], DOOR);
  }
  stud(out, 'paint', E, u - 1.55, u + 1.55, 8.1, 9, d, d + 0.5, GOLD, { bottom: true });
  stud(out, 'paint', E, u - 1.25, u + 1.25, 9, 11.6, d, d + 0.42, DOOR);
  pane(out, 'paint', E, ring(u, 10.3, 1.05, 1.05, S * 2), d + 0.5, DIAL);
  pane(out, 'paint', E, ring(u, 10.3, 0.62, 0.62, S), d + 0.56, rgb('8a4a34'));
  hoop(out, 'paint', E, u, 10.3, 1.05, 1.05, 0.16, d + 0.56, S * 2, GOLD, d + 0.4);
  for (const k of [-1, 1]) figure(out, E.P(u + k * 1.6, 9, d + 0.35), 2.3, detail, { slot: 'paint', color: IRON });
  tri(out, 'paint', E.P(u - 1.45, 11.7, d + 0.5), E.P(u + 1.45, 11.7, d + 0.5), E.P(u, 12.9, d + 0.5), GOLD);
  if (detail > 2)
    for (const i of range(7)) for (const j of range(12)) {
      const a = u - 1.9 + i * 0.63 + (j % 2) * 0.3,
        y = 7.6 + j * 0.62;
      if (Math.abs(a - u) > 2 || (Math.abs(a - u) < 1.5 && y > 7.9 && y < 12.8)) continue;
      if (y > 13 && (a - u) * (a - u) + (y - 13) * (y - 13) > 3.6) continue;
      pane(out, 'paint', E, ring(a, y, 0.1, 0.17, 4), d + 0.14, GOLD);
    }
}

/** The restored range from the clock tower to the Tour de Cesar. */
function eastRange(out, detail) {
  const n = 11,
    L = 44.6,
    at = (i) => 2 + (i * 40.8) / (n - 1);
  block(out, 'stone', -66.3, 0.4, -25, 24.7, -1.2, 18.4, STONE, { topSlot: 'zinc', topColor: ZINC });
  block(out, 'stone', -56.5, 18.4, -9.5, 28.8, -1.2, 18.4, STONE, { topSlot: 'zinc', topColor: ZINC });
  // Steep slate outside, low zinc inside, round a glazed court.
  const e = 0.35,
    y = 18.55,
    Y = 27.2;
  const O = [[-66.3 - e, 0.2], [-66.3 - e, 24.8], [-25 + e, 28.8 + e], [-25 + e, 0.2]],
    R = [[-61, 0.2], [-61, 23], [-30.6, 23], [-30.6, 0.2]],
    I = [[-54.4, 8.6], [-54.4, 15.4], [-38.6, 15.4], [-38.6, 8.6]];
  const v = ([x, z], h) => [x, h, z];
  face(out, 'slate', [v(O[0], y), v(O[1], y), v(R[1], Y), v(R[0], Y)], [-1, 1, 0], SLATE);
  face(out, 'slate', [v([-56.2, 28.8 + e], y), v([-10.4, 28.8 + e], y), v([-14, 23], Y), v(R[1], Y)], [0, 1, 1], SLATE);
  face(out, 'slate', [v([-10.4, 28.8 + e], y), v([-10.4, 18.2], y), v([-14, 23], Y)], [1, 1, 0], SLATE);
  face(out, 'slate', [v([-10.4, 18.2], y), v([-24.7, 18.2], y), v([-30.6, 23], Y), v([-14, 23], Y)], [0, 1, -1], SLATE);
  face(out, 'slate', [v(O[3], y), v([O[2][0], 18.2], y), v(R[2], Y), v(R[3], Y)], [1, 1, 0], SLATE);
  for (const [a, b, c, d2] of [[R[0], R[1], I[1], I[0]], [R[1], R[2], I[2], I[1]], [R[2], R[3], I[3], I[2]], [R[3], R[0], I[0], I[3]]])
    face(out, 'zinc', [v(a, Y), v(b, Y), v(c, 22.6), v(d2, 22.6)], UP, ZINC);
  face(out, 'stone', [v(O[0], y), v(R[0], Y), v(R[3], Y), v(O[3], y)], [0, 0, -1], STONE);
  face(out, 'glass', I.map((q) => v(q, 22.6)), UP, rgb('9db0ba'));
  if (detail < 1) {
    for (const i of range(n)) for (const h of [6.1, 12.2]) win(out, A, at(i), h, 1.6, 4.2, 0, wins());
    return;
  }
  for (const run of [[[-66.3, 0.3], [-66.3, 24.7]], [[-56.2, 28.8], [-10, 28.8]]]) sweep(out, 'trim', run, [[0, 17.6], [0.45, 18.1], [0.45, 18.5], [-0.2, 18.62]], TRIM, { closed: false });
  if (detail > 1) for (const h of [5, 11.2]) sweep(out, 'trim', [[-66.3, 0.4], [-66.3, 24.6]], [[0.12, h - 0.25], [0.36, h], [0.36, h + 0.15], [0.05, h + 0.4]], TRIM, { closed: false });
  if (detail > 1) for (const h of [5, 11.2]) stud(out, 'trim', A, 0, L, h, h + 0.3, 0, 0.36, TRIM, { bottom: true, ends: false });
  stud(out, 'stone', A, 0.4, L, -1.2, 5, 0, 0.18, LOW, { ends: false });
  for (const i of range(n)) {
    const u = at(i),
      split = i > 3 && i !== 4;
    if (detail > 1) stud(out, 'trim', A, u - 2.04 - 0.42, u - 2.04 + 0.42, 5.2, 15.6, 0, 0.42, STONE);
    if (detail > 1) stud(out, 'trim', A, u - 2.04 - 0.3, u - 2.04 + 0.3, 15.5, 17.7, 0, 0.24, STONE);
    win(out, A, u, 6.1, 1.55, 4.3, detail, wins({ head: 'bow', bars: [1, split ? 3 : 2] }));
    if (split && detail > 1) {
      win(out, A, u, 12.2, 1.35, 1.75, detail, wins({ bars: [1, 0] }));
      win(out, A, u, 14.7, 1.35, 1.9, detail, wins({ head: 'bow', bars: [1, 0], sill: false }));
    } else win(out, A, u, 12.2, 1.55, 4.4, detail, wins({ head: 'bow', bars: [1, 2] }));
    dormer(out, A, u, 18.55, detail);
    if (i === 1 || i === 2) {
      const p = arch(u, 1.35, 0, 2.4, 1.7, detail > 2 ? 5 : 2);
      pane(out, 'stone', A, p, 0.24, SHADE);
      if (detail > 1) reveal(out, 'trim', A, arch(u, 1.75, 0, 2.4, 2.15, detail > 2 ? 5 : 2), p, 0.36, 0.36, TRIM);
      flat(out, 'glass', A, u - 0.65, u + 0.65, 0, 2.4, 0.4, GLASS);
    } else if (i === 8) {
      const p = arch(u, 1.7, -0.2, 2.2, 1.9, detail > 2 ? 6 : 2),
        w = arch(u, 2.35, -0.2, 2.2, 2.6, detail > 2 ? 6 : 2);
      pane(out, 'glass', A, p, 0.26, rgb('1f1c19'));
      if (detail > 1) reveal(out, 'trim', A, w, p, 0.42, 0.3, TRIM);
      if (detail > 2) reveal(out, 'trim', A, w, w, 0.18, 0.42, TRIM);
    } else if (i > 3 && detail > 1) for (const [q, h] of [[0.4, 1.4], [3, 1.3]]) win(out, A, u, q, 1, h, detail, wins({ d: 0.18, bars: [0, 1], frame: 0.12 }));
  }
  for (const x of [-54.4, -52.2, -40, -33.2, -28.6, -19]) stack(out, x, x < -53 ? 22 : 24.3, 23.6, 28.6, detail, 0.5, 0.75);
  crest(out, [-59, 23], [-14.2, 23], 27.2, detail);
  // Boulevard front of the same range.
  for (const i of range(6)) {
    const u = 2.6 + i * 4;
    if (u < 21) {
      if (detail > 1) stud(out, 'trim', EAST, u + 1.6, u + 2.3, 5.2, 16.6, 0, 0.4, STONE);
      win(out, EAST, u, 6.3, 1.7, 4.2, detail, wins({ head: 'bow', bars: [1, 2] }));
      win(out, EAST, u, 12.2, 1.6, 4.4, detail, wins({ head: 'bow', bars: [1, 2] }));
      const p = arch(u, 1.25, 0.6, 2.4, 1.6, detail > 2 ? 5 : 2);
      pane(out, 'glass', EAST, p, 0.12, GLASS);
      if (detail > 1) reveal(out, 'trim', EAST, arch(u, 1.6, 0.6, 2.4, 2, detail > 2 ? 5 : 2), p, 0.25, 0.25, TRIM);
    }
    if (u < 23) dormer(out, EAST, u, 18.55, detail);
  }
}

/** The gabled hall between the twin towers. */
function middle(out, detail) {
  const [w, z, y, Y] = [7.4, 27.2, 14.6, 24.3];
  block(out, 'stone', -w, -1, w, z, -1.2, y, STONE, { top: false });
  face(out, 'stone', [[-w, y, z], [w, y, z], [0, Y + 0.3, z]], [0, 0, 1], STONE);
  for (const s of [-1, 1]) face(out, 'slate', [[s * (w + 0.4), y - 0.5, z - 0.35], [0, Y, z - 0.35], [0, Y, -1], [s * (w + 0.4), y - 0.5, -1]], [s, 1, 0], SLATE);
  if (!detail) return;
  for (const s of [-1, 1]) face(out, 'slate', [[s * (w + 0.4), y - 0.5, -1], [s * (w + 0.4), y - 0.5, z - 0.35], [s * (w - 0.1), y - 0.52, z - 0.35], [s * (w - 0.1), y - 0.52, -1]], DOWN, SLATE);
  const F = facade([0, z], [1, 0]);
  if (detail > 1) for (const s of [-1, 1]) beam(out, 'trim', [s * w, y - 0.2, z - 0.1], [0, Y + 0.35, z - 0.1], 0.6, 0.35, TRIM);
  lathe(out, 'trim', [0, z - 0.1], [[Y, 0.3, 0.3], [Y + 1.8, 0.05, 0.05]], 4, TRIM);
  oculus(out, F, 0, 19.6, 0.5, 0.5, detail, { color: TRIM, glass: GLASS });
  win(out, F, 0, 13.6, 0.8, 1.7, detail, wins({ head: 'round', bars: [0, 0] }));
  stud(out, 'trim', F, -2.4, 2.4, 6.2, 7.4, 0, 1.6, STONE, { bottom: true });
  const p = arch(0, 1.45, 7.6, 9.4, 2, detail > 2 ? 6 : 2);
  pane(out, 'glass', F, p, 0.08, GLASS);
  if (detail > 1) reveal(out, 'trim', F, arch(0, 1.95, 7.6, 9.4, 2.6, detail > 2 ? 6 : 2), p, 0.35, 0.2, TRIM);
  if (detail > 2) {
    for (const u of [-0.48, 0.48]) flat(out, 'trim', F, u - 0.08, u + 0.08, 7.6, 9.8, 0.2, TRIM);
    hoop(out, 'trim', F, 0, 10.4, 0.42, 0.42, 0.14, 0.2, 10, TRIM);
    for (const u of range(5)) flat(out, 'glass', F, -2.1 + u * 0.86, -1.5 + u * 0.86, 6.45, 7.15, 1.66, SHADE);
  }
  const g = arch(0, 1.2, -0.2, 2.6, 1.7, detail > 2 ? 6 : 2);
  pane(out, 'glass', F, g, 0.1, rgb('2a2520'));
  if (detail > 1) reveal(out, 'trim', F, arch(0, 1.9, -0.2, 2.6, 2.5, detail > 2 ? 6 : 2), g, 0.55, 0.2, TRIM);
  for (const s of [-1, 1])
    for (const k of [4, 11.2, 17.1, 21.8]) {
      const D = facade([s * w, k], [0, -s]);
      dormer(out, D, 0, y - 0.3, detail, { half: 0.9, up: 1.8, rise: 1.5, deep: 2.4 });
    }
  if (detail > 1) lathe(out, 'slate', [0, 12], [[Y - 0.6, 0.7, 0.7], [Y + 1, 0.7, 0.7], [Y + 3.4, 0.02, 0.02]], 8, SLATE);
}

/** The seven-bay range between the Tour d'Argent and the Tour Bonbec. */
function westRange(out, detail) {
  const L = 31.7,
    P = B.P,
    deep = 11.4,
    y = 16.4;
  fbox(out, 'stone', B, -0.5, L + 1, -1.2, y, -deep, 0, STONE);
  const e = 0.35,
    q = [P(-0.3, y + 0.1, e), P(L, y + 0.1, e), P(L - 2.6, 24.1, -4.8), P(2.8, 24.1, -4.8), P(2.8, 24.1, -6), P(L - 2.6, 24.1, -6), P(L, 17, -deep), P(-0.3, 17, -deep)];
  face(out, 'slate', [q[0], q[1], q[2], q[3]], [0, 1, 1], SLATE);
  face(out, 'zinc', [q[3], q[2], q[5], q[4]], UP, LEAD);
  face(out, 'slate', [q[4], q[5], q[6], q[7]], [0, 1, -1], SLATE);
  face(out, 'slate', [q[1], q[6], q[5], q[2]], [1, 1, 0], SLATE);
  face(out, 'slate', [q[7], q[0], q[3], q[4]], [-1, 1, 0], SLATE);
  if (!detail) {
    for (const i of range(7)) flat(out, 'glass', B, 2 + i * 4.15, 3.6 + i * 4.15, 6, 14, 0.12, GLASS);
    return;
  }
  stud(out, 'trim', B, 0, L, y - 0.7, y + 0.14, 0, 0.42, TRIM, { bottom: true, ends: false });
  stud(out, 'stone', B, 0, L, -1.2, 4.6, 0, 0.35, LOW, { ends: false });
  for (const i of range(7)) {
    const u = 2.8 + i * 4.15;
    if (detail > 1) stud(out, 'trim', B, u - 2.07 - 0.4, u - 2.07 + 0.4, 4.6, 14.6, 0, 0.5, STONE);
    const p = arch(u, 1.2, 6, 9.2, 1.7, detail > 2 ? 5 : 2);
    if (detail > 1) {
      pane(out, 'trim', B, p, 0.05, OLD);
      reveal(out, 'trim', B, arch(u, 1.6, 6, 9.2, 2.15, detail > 2 ? 5 : 2), p, 0.26, 0.26, TRIM);
    }
    win(out, B, u, 6, 1.6, 3.1, detail, wins({ d: 0.05, frame: 0.12, bars: [1, 1] }));
    win(out, B, u, 11.7, 1.25, 2.5, detail, wins({ bars: [1, 1] }));
    dormer(out, B, u, y + 0.1, detail, { half: 1.15, up: 2.6 });
    if (i % 2 === 0 || i === 5) if (detail > 1) win(out, B, u, 1.6, 0.9, 1.6, detail, wins({ d: 0.35, bars: [0, 1], frame: 0.12 }));
  }
  for (const u of [10.7, 18.9]) {
    const c = P(u, 0, -3.6);
    stack(out, c[0], c[2], 20.6, 26, detail, 0.55, 0.7);
  }
  crest(out, [P(2.8, 0, -4.8)[0], P(2.8, 0, -4.8)[2]], [P(L - 2.6, 0, -4.8)[0], P(L - 2.6, 0, -4.8)[2]], 24.1, detail);
}

/** Two barrel roofs side by side with a copper saddle in the valley, and their buttresses. */
function halls(out, detail) {
  const { x0, x1, top } = HALL;
  block(out, 'stone', x0, -27, x1, 0, -1.2, top, OLD, { topSlot: 'zinc', topColor: ZINC });
  const n = pick(detail, 4, 5, 8, 12);
  // The section of each vault: springs at the wall head, steepest there, and meets the other in the valley.
  for (const c of [-6.9, -20.1]) {
    const pts = range(n + 1).map((i) => {
      const a = Math.PI * (1 - i / n);
      return [c + 6.75 * Math.cos(a), top - 0.1 + 5.5 * Math.pow(Math.sin(a), 0.8)];
    });
    for (const i of range(n)) {
      const [[z, y], [Z, Y]] = [pts[i], pts[i + 1]];
      quad4(out, 'zinc', [x0 + 1, y, z], [x0 + 1, Y, Z], [x1 - 1, Y, Z], [x1 - 1, y, z], ZINC);
    }
    for (const [x, s] of [[x0, -1], [x1, 1]]) {
      const big = range(n + 1).map((i) => {
        const a = Math.PI * (1 - i / n);
        return [c + 6.85 * Math.cos(a), top - 0.2 + 6.4 * Math.pow(Math.sin(a), 0.8)];
      });
      // Stone gables stand a little over the lead, thick enough to show an edge.
      const X = x - s * 1.1;
      face(out, 'stone', big.map(([z, y]) => [x + s * 0.02, y, z]), [s, 0, 0], STONE);
      face(out, 'stone', big.map(([z, y]) => [X, y, z]), [-s, 0, 0], STONE);
      for (const i of range(n)) face(out, 'trim', [[x + s * 0.02, big[i][1], big[i][0]], [x + s * 0.02, big[i + 1][1], big[i + 1][0]], [X, big[i + 1][1], big[i + 1][0]], [X, big[i][1], big[i][0]]], [0, 1, 0.01 * Math.sign(big[i][0] + big[i + 1][0] - 2 * c)], TRIM);
    }
    if (detail > 1)
      for (const i of range(9)) {
        const x = -64.4 + i * 7.75,
          m = detail > 2 ? 10 : 6;
        if (x < x0 + 1.5 || x > x1 - 1.5) continue;
        lathe(out, 'trim', [x, c - 2.4 * Math.sign(c + 13.5) + (c > -13 ? 4 : -0.4)], [[26.2, 1, 1], [28.3, 1, 1], [28.45, 0.7, 0.7]], m, rgb('b3ab98'));
      }
  }
  // The green copper ridge between the vaults, on a saddle deepest in the middle.
  const [m0, m1, mid] = [x0 + 1, x1 - 1, -33];
  const g = 27.6;
  abox(out, 'zinc', [m0, 24, -14.5], [m1, g, -12.5], COPPER, { bottom: false });
  for (const s of [-1, 1]) {
    const c = -13.5 + s,
      f = -13.5 + s * 5.4;
    for (const x of [m0, m1]) face(out, 'zinc', [[x, 25.4, c], [mid, 26.6, c], [mid, 27.35, f]], [0, 1, 0], COPPER);
  }
  if (detail > 0) {
    sweep(out, 'trim', rect(x0, -27, x1, 0), [[0, top - 0.9], [0.5, top - 0.3], [0.5, top], [0, top + 0.05]], TRIM);
    for (const [z, s] of [[0, 1], [-27, -1]])
      for (const i of range(8)) {
        const x = -60 + i * 7.8;
        const hidden = s > 0 && x > -10;
        if (hidden && x > -4) continue;
        block(out, 'trim', x - 1, s > 0 ? z - 0.3 : z - 2.3, x + 1, s > 0 ? z + 2.3 : z + 0.3, s < 0 || x > -25 ? -1.2 : 12, 24, OLD);
        if (detail > 1) {
          block(out, 'trim', x - 1.25, z + s * 1 - 1.5, x + 1.25, z + s * 1 + 1.5, 23.6, 24, TRIM, { bottom: true });
          lathe(out, 'trim', [x, z + s], [[24, 1.05, 1.05], [25, 0.8, 0.8], [25.2, 0.95, 0.95], [25.4, 0.95, 0.95], [26.1, 0.02, 0.02]], detail > 2 ? 10 : 6, OLD);
        }
      }
  }
  if (!detail) return;
  const S = facade([x1, -27], [-1, 0]);
  for (const i of range(9)) win(out, S, 5.8 + i * 7.8, 14.2, 3, 5.6, detail, wins({ head: 'round', bars: [2, 2] }));
  // Boulevard front: two tall round-headed lights under each gable, a plain ground floor with arches.
  const D = facade([x0, -27], [0, 1]);
  for (const c of [6.9, 20.1]) {
    const o = arch(c, 3.6, 21.2, 21.4, 3.6, detail > 2 ? 7 : 3);
    pane(out, 'glass', D, o, 0.1, GLASS);
    if (detail > 1) {
      reveal(out, 'trim', D, arch(c, 4.1, 21.2, 21.4, 4.1, detail > 2 ? 7 : 3), o, 0.3, 0.3, TRIM);
      for (const u of [-1.25, 1.25]) stud(out, 'trim', D, c + u - 0.14, c + u + 0.14, 21.2, 24.5, 0.1, 0.28, TRIM);
    }
    for (const u of [-4, 0, 4]) {
      win(out, D, c + u, 13.4, 1.9, 5, detail, wins({ head: 'round', bars: [1, 2] }));
      win(out, D, c + u, 6.8, 1.8, 4, detail, wins({ bars: [1, 2] }));
      const p = arch(c + u, 1.2, 0.5, 2.6, 1.2, detail > 2 ? 5 : 2);
      pane(out, 'glass', D, p, 0.12, GLASS);
      if (detail > 1) reveal(out, 'trim', D, arch(c + u, 1.5, 0.5, 2.6, 1.5, detail > 2 ? 5 : 2), p, 0.25, 0.25, TRIM);
      if (detail > 1) stud(out, 'trim', D, c + u - 2.3, c + u - 1.7, 5.4, 20.4, 0, 0.35, STONE);
    }
  }
  if (detail > 1) for (const y of [5, 12.2, 20.3]) stud(out, 'trim', D, 0, 27, y, y + 0.4, 0, 0.42, TRIM, { bottom: true, ends: false });
}

/** Ranges round the women's court, plain walls under zinc. */
function court(out, detail) {
  const b = (x0, z0, x1, z1, Y, o = {}) => block(out, 'stone', x0, z0, x1, z1, -1.2, Y, OLD, { topSlot: 'zinc', topColor: ZINC, ...o });
  b(4.4, -26.8, 18.4, 19, 16.4);
  b(4.4, -26.8, 19.2, -21.4, 20.4);
  b(18, -26.6, 38, -18, 8);
  b(33.6, -26.4, 38.4, 14, 19.4);
  b(18, 13.6, 40, 20, 15.4);
  b(38, -26.2, 49.6, 13, 21.2, { top: false });
  // The long range towards the Cour de Cassation.
  const e = 0.3,
    [x0, x1, z0, z1, y, Y] = [38 - e, 49.6 + e, -26.2, 13, 21.3, 26];
  sweep(out, 'zinc', rect(x0, z0, x1, z1), [[0, y - 0.3], [0, y]], LEAD);
  for (const s of [-1, 1]) face(out, 'zinc', [[s < 0 ? x0 : x1, y, z0], [s < 0 ? x0 : x1, y, z1], [43.8 + s * 2.6, Y, z1 - 3], [43.8 + s * 2.6, Y, z0]], [s, 1, 0], ZINC);
  face(out, 'zinc', [[x0, y, z1], [x1, y, z1], [46.4, Y, z1 - 3], [41.2, Y, z1 - 3]], [0, 1, 1], ZINC);
  face(out, 'zinc', [[41.2, Y, z1 - 3], [46.4, Y, z1 - 3], [46.4, Y, z0], [41.2, Y, z0]], UP, LEAD);
  face(out, 'stone', [[x0, y, z0], [41.2, Y, z0], [46.4, Y, z0], [x1, y, z0]], [0, 0, -1], OLD);
  if (!detail) return;
  block(out, 'trim', 21, -3, 30.2, 10.8, -1.2, 3.4, rgb('b7b1a4'), { topSlot: 'zinc', topColor: LEAD });
  lathe(out, 'zinc', [16, -23.4], [[-1.2, 2.9, 2.9], [21.6, 2.9, 2.9], [23.4, 0.05, 0.05]], detail > 1 ? 8 : 6, LEAD);
  lathe(out, 'stone', [5.2, 3], [[14, 1.9, 1.9], [24.6, 1.9, 1.9], [28.6, 0.05, 0.05]], detail > 2 ? 16 : 8, OLD);
  if (detail < 2) return;
  const rows = [
    [facade([18.4, 13.6], [0, -1]), 31, 7, [2, 7, 12]],
    [facade([33.6, -18], [0, 1]), 31.4, 7, [2, 7, 12.6]],
    [facade([49.6, 12], [0, -1]), 37, 9, [2, 7, 12.4, 17]],
    [facade([-25, 18], [0, -1]), 17, 4, [2, 7, 12.4]],
    [facade([-7.4, 1], [0, 1]), 17, 4, [2, 7]],
    [facade([-9.6, 18.4], [-1, 0]), 14, 3, [2, 7, 12.4]],
  ];
  for (const [F, L, n, ys] of rows) for (const i of range(n)) for (const y of ys) win(out, F, ((i + 0.5) * L) / n, y, 1.3, 2.6, detail, wins({ frame: 0.14, bars: [1, 1], sill: false }));
}

function towers(out, detail) {
  const pair = (turn) => ({
    turn,
    levels: [[-22, 0.9, 0.9, 2.1, { d: 0 }], [22, 0.9, 0.9, 2.1], [-8, 6.4, 0.95, 2.2], [38, 6.4, 0.95, 2.2], [-8, 9.8, 0.95, 1.9], [38, 9.8, 0.95, 1.9], [-8, 14, 0.7, 1.5, { head: 'round' }], [38, 14, 0.7, 1.5]],
  });
  drum(out, [-6.6, 28.9], 4.5, 20.7, 32.3, detail, { ...pair(0), stacks: [[-46, 20, 26.4]] });
  drum(out, [6.6, 28.9], 4.5, 20.7, 32.6, detail, { ...pair(-18), stacks: [[-46, 20, 26.4]] });
  drum(out, [45, 23.6], 5, 22.6, 33.4, detail, {
    crown: true,
    levels: [[-34, 6, 1, 2.6], [22, 6, 1, 2.6], [-34, 10.2, 1, 2.6], [22, 10.2, 1, 2.6], [-34, 16.4, 1, 2.4], [22, 16.4, 1, 2.4]],
    stacks: [[-78, 20, 27.6], [2, 20, 28.4], [80, 20, 27.6]],
  });
  if (!detail) return;
  // The stair turret behind Bonbec.
  lathe(out, 'stone', [45.4, 17.4], [[12, 2, 2], [24.4, 2, 2]], detail > 1 ? 12 : 8, STONE, { capTop: false });
  lathe(out, 'slate', [45.4, 17.4], [[24.3, 2.2, 2.2], [31, 0.06, 0.06]], detail > 1 ? 12 : 8, SLATE, { capTop: false, capBottom: true });
}

function build(out, detail) {
  if (detail) block(out, 'trim', -66.2, -26.8, 49, 23, -1.2, 0.35, PAVE);
  halls(out, detail);
  court(out, detail);
  eastRange(out, detail);
  middle(out, detail);
  westRange(out, detail);
  towers(out, detail);
  horloge(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'zinc', 'slate', 'trim', 'paint', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
