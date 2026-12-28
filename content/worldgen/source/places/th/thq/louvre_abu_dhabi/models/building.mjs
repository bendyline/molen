/**
 * Louvre Abu Dhabi (Jean Nouvel, 2017): a shallow dome 180 m across, eight layers of steel and aluminium
 * stars, over a cluster of white box buildings that stand in the sea off Saadiyat Island.
 *
 * Frame: the anchor is near the dome's middle, +Z runs southwest to the open sea, +X southeast along the
 * buildings. Y = 0 is the sea's level; every wall goes on down below the water, and the pools between the
 * buildings are left open, so the water in them is the map's own sea.
 *
 * The dome is a slice of a sphere. Close up it is a see-through lattice: an outer net of octagons and
 * squares (10 m between octagons, as photographed) with a second, turned and finer net under it. Further
 * away a plain dark cap takes the second net's place.
 *
 * Left out: works of art still in copyright (Jenny Holzer's carved walls, Giuseppe Penone's bronze tree).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  outwardRing,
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

const WHITE = rgb('efeeea');
const WHITES = ['f1f0ec', 'ecebe7', 'e7e6e2', 'eeede9'].map(rgb);
const JOINT = rgb('b9b8b3');
const ROOF = rgb('dcdad4');
const STONE = rgb('8f8e8a');
const PALE = rgb('b9b5ac');
const GLASS = rgb('2b343a');
const NET = rgb('8d8a90');
const NETSIDE = rgb('6a686e');
const UNDER = rgb('57565b');
const DEEP = rgb('4a494e');
const MEAN = rgb('8a888b');
const VEIL = rgb('7b797e');

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8 },
  floor: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  net: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.55, metalness: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const SEA = -4;
const PLAZA = 3.6;
const [CX, CZ, RIM, TOP] = [-3.65, -0.85, 91, 40];
const SPHERE = 165;
/** Height of the dome's outer face at a point of the plan. */
const skin = (x, z) => TOP - SPHERE + Math.sqrt(SPHERE * SPHERE - (x - CX) * (x - CX) - (z - CZ) * (z - CZ));

// ------------------------------------------------------------------------------------- the dome

/** Cut a convex ring by the circle of radius r round the dome's middle (as a many-sided figure). */
function trim(ring, r) {
  if (ring.every(([x, z]) => Math.hypot(x - CX, z - CZ) <= r)) return ring;
  let now = ring;
  const n = 72;
  for (let i = 0; i < n && now.length > 2; i++) {
    const t = ((i + 0.5) / n) * 2 * Math.PI,
      [a, b] = [Math.cos(t), Math.sin(t)],
      d = r;
    const side = ([x, z]) => (x - CX) * a + (z - CZ) * b - d;
    const next = [];
    now.forEach((p, k) => {
      const q = now[(k + 1) % now.length],
        s = side(p),
        u = side(q);
      if (s <= 0) next.push(p);
      if ((s < 0 && u > 0) || (s > 0 && u < 0)) next.push([p[0] + ((q[0] - p[0]) * s) / (s - u), p[1] + ((q[1] - p[1]) * s) / (s - u)]);
    });
    now = next;
  }
  // drop points closer than 5 cm to the one before
  return now.filter((p, k) => Math.hypot(p[0] - now[(k + now.length - 1) % now.length][0], p[1] - now[(k + now.length - 1) % now.length][1]) > 0.05);
}

const area = (r) => r.reduce((s, [x, z], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * z, 0) / 2;

/** A convex ring moved in by d on every side, or null where nothing is left; `keep` sides (along the rim) too. */
function inset(ring, d) {
  const n = ring.length,
    s = Math.sign(area(ring));
  const line = ring.map((p, i) => {
    const q = ring[(i + 1) % n],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(-(q[1] - p[1]) * s) / l, ((q[0] - p[0]) * s) / l, p];
  });
  const out = ring.map((_, i) => {
    const [a, b, p] = line[(i + n - 1) % n],
      [c, e, q] = line[i];
    const k = a * e - b * c,
      f = a * p[0] + b * p[1] + d,
      g = c * q[0] + e * q[1] + d;
    return Math.abs(k) < 1e-6 ? [q[0] + c * d, q[1] + e * d] : [(f * e - b * g) / k, (a * g - f * c) / k];
  });
  const ok = out.every((p) => line.every(([a, b, q]) => (p[0] - q[0]) * a + (p[1] - q[1]) * b > d - 1e-3));
  return ok ? out : null;
}

/** Every octagon and square of a net over the plan: octagons `pitch` apart, the whole turned by `turn`. */
function cells(pitch, turn) {
  const half = pitch / 2,
    c = half * (Math.SQRT2 - 1),
    [co, si] = [Math.cos(turn), Math.sin(turn)],
    n = Math.ceil((RIM * 1.45) / pitch);
  const at = (x, z) => [CX + x * co - z * si, CZ + x * si + z * co];
  const out = [];
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const [x, z] = [i * pitch, j * pitch];
      out.push([[half, c], [c, half], [-c, half], [-half, c], [-half, -c], [-c, -half], [c, -half], [half, -c]].map(([a, b]) => at(x + a, z + b)));
      const [X, Z] = [x + half, z + half];
      out.push([[half - c, 0], [0, half - c], [c - half, 0], [0, c - half]].map(([a, b]) => at(X + a, Z + b)));
    }
  return out;
}

/** A net on the dome: each cell a frame with a hole in it. `deep` draws the bars' sides, `down` their undersides. */
function net(out, { pitch, turn, bar, drop, color, deep = 0, down = false, dark = color }) {
  for (const whole of cells(pitch, turn)) {
    const ring = trim(whole, RIM - 1.2);
    if (ring.length < 3 || Math.abs(area(ring)) < 1.5) continue;
    const hole = inset(ring, bar / 2) ?? inset(ring, bar / 4);
    // the layers draw together toward the thin rim
    const lift = (p, k) => [p[0], skin(p[0], p[1]) - drop * Math.min(1, Math.max(0.12, (RIM - Math.hypot(p[0] - CX, p[1] - CZ)) / 22)) - k, p[1]];
    if (!hole) {
      face(out, 'net', ring.map((p) => lift(p, 0)), [0, 1, 0], color);
      if (down) face(out, 'net', ring.map((p) => lift(p, deep)), [0, -1, 0], dark);
      continue;
    }
    ring.forEach((p, i) => {
      const j = (i + 1) % ring.length,
        q = ring[j];
      face(out, 'net', [p, q, hole[j], hole[i]].map((v) => lift(v, 0)), [0, 1, 0], color);
      if (down) face(out, 'net', [p, q, hole[j], hole[i]].map((v) => lift(v, deep)), [0, -1, 0], dark);
      if (deep) {
        const [mx, mz] = [(hole[0][0] + hole[ring.length >> 1][0]) / 2, (hole[0][1] + hole[ring.length >> 1][1]) / 2];
        const [a, b] = [hole[i], hole[j]];
        face(out, 'net', [lift(a, 0), lift(b, 0), lift(b, deep), lift(a, deep)], [mx - (a[0] + b[0]) / 2, 0, mz - (a[1] + b[1]) / 2], NETSIDE);
      }
    });
  }
}

/** A plain cap of the dome, upward or downward. */
function plainCap(out, drop, rings, n, color, up = true, r1 = RIM) {
  const at = (k, i) => {
    const r = (r1 * k) / rings,
      t = (i / n) * 2 * Math.PI,
      p = [CX + r * Math.cos(t), CZ + r * Math.sin(t)];
    return [p[0], skin(...p) - drop, p[1]];
  };
  const way = [0, up ? 1 : -1, 0];
  for (let k = 0; k < rings; k++)
    for (let i = 0; i < n; i++) {
      if (!k) face(out, 'net', [at(0, 0), at(1, i), at(1, i + 1)], way, color);
      else face(out, 'net', [at(k, i), at(k + 1, i), at(k + 1, i + 1), at(k, i + 1)], way, color);
    }
}

function dome(out, detail) {
  const n = pick(detail, 28, 48, 48, 96);
  if (detail === 3) {
    net(out, { pitch: 10, turn: 0.12, bar: 1.15, drop: 0, color: NET, deep: 0.55, down: true, dark: NETSIDE });
    net(out, { pitch: 7.1, turn: 0.12 + Math.PI / 8, bar: 1.05, drop: 2.6, color: UNDER, down: true, dark: DEEP });
    net(out, { pitch: 14, turn: 0.5, bar: 1.3, drop: 4.2, color: DEEP, down: true, dark: NETSIDE });
  } else {
    if (detail === 2) net(out, { pitch: 10, turn: 0.12, bar: 1.3, drop: 0, color: NET });
    plainCap(out, detail === 2 ? 1.6 : 0, pick(detail, 3, 6, 6), detail === 2 ? 48 : n, detail === 2 ? VEIL : MEAN);
    plainCap(out, detail === 2 ? 2.4 : 1.2, pick(detail, 1, 3, 3), detail === 2 ? 32 : n, DEEP, false);
  }
  // the rim: a bright band round the edge
  const edge = skin(CX + RIM, CZ);
  const at = (r, y) => (i) => [CX + r * Math.cos((i / n) * 2 * Math.PI), y, CZ + r * Math.sin((i / n) * 2 * Math.PI)];
  const inner = skin(CX + RIM - 1.8, CZ);
  const rows = [at(RIM - 1.8, inner + 0.12), at(RIM + 0.2, edge + 0.05), at(RIM + 0.2, edge - 1.1), at(RIM - 1.8, edge - 1.1), at(RIM - 1.8, inner + 0.12)];
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * 2 * Math.PI;
    const dirs = [[0, 1, 0], [Math.cos(t), 0, Math.sin(t)], [0, -1, 0], [-Math.cos(t), 0, -Math.sin(t)]];
    for (let k = 0; k < (detail > 1 ? 4 : 3); k++) face(out, 'net', [rows[k](i), rows[k](i + 1), rows[k + 1](i + 1), rows[k + 1](i)], dirs[k], k === 1 ? NET : k === 2 ? DEEP : MEAN);
  }
}

// ------------------------------------------------------------------------------------- the white boxes

/** A steady pseudo-random number from three others. */
const dice = (a, b, c = 0) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

/** One wall of panels in slightly different whites, with now and then a deep, dark window. */
function panels(out, F, w, y, Y, detail, seed, windows) {
  if (detail < 2) {
    flat(out, 'wall', F, -w / 2, w / 2, y, Y, 0, WHITE);
    if (detail === 1 && windows && w > 14 && Y - y > 6) flat(out, 'glass', F, -w * 0.12 - 1.2, -w * 0.12 + 1.2, Math.max(y, PLAZA) + 1.4, Math.max(y, PLAZA) + 4, 0.12, GLASS);
    return;
  }
  const low = Math.max(y, Math.min(0.4, Y));
  if (low > y && detail === 3) flat(out, 'wall', F, -w / 2, w / 2, y, low, 0, WHITE);
  const rows = Math.max(1, Math.round((Y - low) / 3.4));
  if (detail === 2) flat(out, 'wall', F, -w / 2, w / 2, y, Y, 0, WHITE);
  for (let r = 0; r < rows; r++) {
    const a = low + ((Y - low) * r) / rows,
      b = low + ((Y - low) * (r + 1)) / rows;
    let u = -w / 2,
      k = 0;
    while (u < w / 2 - 0.01) {
      let v = u + 4.5 + 5.5 * dice(seed, r, k);
      if (w / 2 - v < 3.4) v = w / 2;
      const tone = WHITES[Math.floor(dice(seed + 3, r, k) * 4)];
      const window = windows && r > 0 && b - a > 2.4 && v - u > 4 && dice(seed + 9, r, k) < windows;
      if (window) {
        const tall = dice(seed + 5, r, k) < 0.45,
          half = tall ? 0.45 : 1.3,
          m = (u + v) / 2,
          [c, d] = tall ? [a + 0.2, b - 0.2] : [a + 0.3, b - 0.55];
        if (detail === 3) {
          flat(out, 'wall', F, u, m - half, a, b, 0, tone);
          flat(out, 'wall', F, m + half, v, a, b, 0, tone);
          flat(out, 'wall', F, m - half, m + half, a, c, 0, tone);
          flat(out, 'wall', F, m - half, m + half, d, b, 0, tone);
          const o = [[m - half, c], [m - half, d], [m + half, d], [m + half, c], [m - half, c]];
          reveal(out, 'wall', F, o, o, 0, -0.7, JOINT);
          flat(out, 'glass', F, m - half, m + half, c, d, -0.7, GLASS);
        } else flat(out, 'glass', F, m - half, m + half, c, d, 0.12, GLASS);
      } else if (detail === 3) flat(out, 'wall', F, u, v, a, b, 0, tone);
      u = v;
      k++;
    }
  }
}

/**
 * A white box from below the water to its roof. `base` lifts its foot (a box on a platform), `win` is the
 * share of panels that hold a window, `well` a sunk court in the roof, `floor` paves the top as a terrace.
 */
function box(out, detail, x0, z0, x1, z1, Y, { base = SEA, win: windows = 0, well = null, floor = false, least = 0 } = {}) {
  if (detail < least) return;
  const [cx, cz, w, d] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0];
  const seed = x0 * 0.37 + z0 * 0.91 + Y;
  [[[cx, z1], [1, 0], w], [[x1, cz], [0, -1], d], [[cx, z0], [-1, 0], w], [[x0, cz], [0, 1], d]].forEach(([p, a, l], i) => panels(out, facade(p, a), l, base, Y, detail, seed + i * 7.3, floor ? 0 : windows));
  const color = floor ? STONE : ROOF;
  if (floor || detail < 3 || w < 5 || d < 5) return cap(out, floor ? 'floor' : 'wall', rect(x0, z0, x1, z1), Y, color, well && detail > 1 ? { holes: [rect(...well)] } : {}), well && detail > 1 && pit(out, well, Y);
  // a roof behind a low upstand
  const t = 0.45,
    low = Y - 0.55;
  const r = [x0 + t, z0 + t, x1 - t, z1 - t];
  cap(out, 'wall', rect(x0, z0, x1, z1), Y, WHITE, { holes: [rect(...r)] });
  inside(out, r, low, Y, WHITES[2]);
  cap(out, 'wall', rect(...r), low, ROOF, well ? { holes: [rect(...well)] } : {});
  if (well) pit(out, well, low);
}

/** The four walls of a rectangular well, facing in. */
function inside(out, [x0, z0, x1, z1], y, Y, color) {
  face(out, 'wall', [[x0, y, z0], [x1, y, z0], [x1, Y, z0], [x0, Y, z0]], [0, 0, 1], color);
  face(out, 'wall', [[x0, y, z1], [x1, y, z1], [x1, Y, z1], [x0, Y, z1]], [0, 0, -1], color);
  face(out, 'wall', [[x0, y, z0], [x0, y, z1], [x0, Y, z1], [x0, Y, z0]], [1, 0, 0], color);
  face(out, 'wall', [[x1, y, z0], [x1, y, z1], [x1, Y, z1], [x1, Y, z0]], [-1, 0, 0], color);
}
function pit(out, r, Y) {
  inside(out, r, Y - 3.4, Y, WHITES[2]);
  cap(out, 'floor', rect(...r), Y - 3.4, PALE);
}

/** A screen of small square openings in a white frame: the entrance buildings' lattice. */
function screen(out, F, a, b, y, Y, detail, d = 0.12) {
  if (!detail) return;
  if (detail === 1) return flat(out, 'floor', F, a, b, y, Y, d, PALE);
  flat(out, 'floor', F, a, b, y, Y, d, JOINT);
  const n = Math.round((b - a) / (detail === 3 ? 1.25 : 4.2)),
    m = Math.round((Y - y) / (detail === 3 ? 1.25 : 4.2));
  const w = detail === 3 ? 0.2 : 0.34;
  for (const i of range(n + 1)) stud(out, 'wall', F, a + ((b - a) * i) / n - w, a + ((b - a) * i) / n + w, y, Y, d, d + 0.22, WHITE, { ends: detail === 3 });
  for (const j of range(m + 1)) stud(out, 'wall', F, a, b, y + ((Y - y) * j) / m - w, y + ((Y - y) * j) / m + w, d, d + 0.16, WHITE, { bottom: detail === 3, ends: false });
}

/** A roof slab on thin posts. */
function canopy(out, detail, x0, z0, x1, z1, y, Y, floor, posts) {
  block(out, 'wall', x0, z0, x1, z1, y, Y, WHITE, { bottom: detail > 0, topColor: ROOF });
  if (detail > 1) for (const [x, z] of posts) block(out, 'wall', x - 0.25, z - 0.25, x + 0.25, z + 0.25, floor, y, WHITE, { top: false });
}

function buildings(out, detail) {
  const b = (...a) => box(out, detail, ...a);
  const terrace = (x0, z0, x1, z1, Y, o) => b(x0, z0, x1, z1, Y, { floor: true, ...o });
  // --- the floor of the plaza under the dome, stepping down to the pools on the sea side
  terrace(-68, -78, 72, 28, PLAZA);
  if (detail > 1) range(7).forEach((i) => block(out, 'floor', -24, 28 + i * 0.9, 34, 28.9 + i * 0.9, SEA, PLAZA - 0.42 * (i + 1), i % 2 ? STONE : PALE));
  terrace(-24, 34.3, 34, 46, 0.65);
  terrace(-62, 56, -40, 66, 0.9, { least: 1 });
  terrace(-30, 62, -8, 70, 0.9, { least: 1 });
  terrace(8, 56, 30, 64, 0.9, { least: 1 });
  // --- the galleries under the dome
  b(-89, -34, -58, 17, 11.6, { win: 0.16 });
  b(-86, 17, -67, 52, 9.6, { win: 0.16 });
  b(-58, -60, -34, -22, 13.4, { win: 0.14, base: PLAZA, least: 1 });
  b(-104, -77, -58, -54, 9.4, { win: 0.12 });
  b(-50, -10, -28, 16, 12.2, { win: 0.18, base: PLAZA, least: 1 });
  b(-66, 28, -44, 46, 11, { win: 0.16, least: 1 });
  b(-20, -76, 8, -46, 12.6, { win: 0.16, base: PLAZA, least: 1 });
  b(-12, -30, 14, -6, 14.6, { win: 0.18, base: PLAZA, least: 1 });
  b(16, -80, 44, -52, 11.8, { win: 0.14, base: PLAZA, least: 1 });
  b(30, -34, 58, -8, 13.2, { win: 0.16, base: PLAZA, least: 1 });
  b(34, 28, 62, 50, 12.4, { win: 0.18, least: 1 });
  b(46, -78, 68, -48, 12.2, { win: 0.14 });
  // --- the four piers that carry the dome, inside taller blocks
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    b(CX + x * 55 - 5, CZ + z * 55 - 5, CX + x * 55 + 5, CZ + z * 55 + 5, 12, { win: 0.12, least: 2 });
    b(CX + x * 55 - 2, CZ + z * 55 - 2, CX + x * 55 + 2, CZ + z * 55 + 2, 16, { base: 11, least: 3 });
  }
  // --- the sea front, left to right
  terrace(-39, 88, 20, 121.5, 2.4);
  const glass = [-28, 92, 6, 114];
  if (detail) {
    block(out, 'glass', ...glass, 2.4, 6.6, GLASS, { top: false });
    if (detail > 1) for (const [p, a, w] of [[[-11, 114], [1, 0], 34], [[6, 103], [0, -1], 22], [[-28, 103], [0, 1], 22]]) {
      const F = facade(p, a);
      for (const i of range(Math.round(w / 2.8) + 1)) stud(out, 'wall', F, -w / 2 + i * 2.8 - 0.12, -w / 2 + i * 2.8 + 0.12, 2.4, 6.6, 0, 0.2, WHITE);
    }
  }
  block(out, 'wall', -30, 90, 8, 116.5, detail ? 6.6 : 2.4, 8, WHITE, { bottom: detail > 0, topColor: ROOF });
  terrace(20, 86, 47, 102.5, 2.2);
  b(26, 66, 48, 86, 9.8, { win: 0.14 });
  terrace(48, 84, 68.4, 104, 1.6, { least: 1 });
  b(50.8, 62, 68.4, 97, 11.2, { win: 0.3 });
  b(76.8, 58, 94, 97, 9.6, { win: 0.3 });
  b(82, 66, 89, 82, 11, { base: 9.6, least: 1 });
  b(94, 58, 104.3, 82, 13.2, { win: 0.2 });
  terrace(94, 82, 104.3, 97, 3.6);
  if (detail > 1) range(8).forEach((i) => block(out, 'floor', 104.3, 86 + i * 1.1, 108.4, 87.1 + i * 1.1, SEA, 3.6 - 0.3 * i, i % 2 ? STONE : PALE));
  terrace(104.3, detail > 1 ? 94.8 : 86, 108.4, 108.3, 1.2);
  b(108.8, 56, 125, 80, 11.4, { win: 0.24, well: [113, 60, 118.6, 74] });
  b(119, 60, 128.4, 80, 9.4, { win: 0.2 });
  terrace(114, 80, 128.4, 89.2, 3.2);
  b(128.4, 66.8, 138.2, 78.3, 6.4, { win: 0.2 });
  // --- the long building on the right, round its water court
  b(99, 26, 146.6, 55, 10.6, { win: 0.1 });
  b(134, -2.7, 145, 26, 8.4, { win: 0.1 });
  b(134, -11.2, 142.4, -2.7, 6.2, { least: 1 });
  terrace(99.2, 4.6, 128.8, 26, 1.8);
  canopy(out, detail, 99, 4.6, 118, 27, 8.4, 9.6, 1.8, [[100, 6], [108.5, 6], [117, 6], [117, 16], [100, 16]]);
  if (detail > 1) for (const z of [9, 15, 21]) block(out, 'wall', 120, z, 127, z + 2.4, 1.8, 2.7, WHITE);
  b(99, -17.4, 122, -4, 6.8, { win: 0.12 });
  b(98, -41, 113, -17.4, 9, { win: 0.14 });
  b(101, -39, 111, -24, 11, { base: 9, least: 1 });
  terrace(111.4, -46.4, 129.4, -42.6, 2.4, { least: 1 });
  b(129.4, -61.5, 151.4, -41, 9.2, { win: 0.1 });
  b(125.8, -81.6, 132.5, -61.5, 7.2, { win: 0.1 });
  // --- the blocks at the dome's right edge
  b(66, -46, 99, -6, 11.8, { win: 0.16, well: [80, -40, 87, -18] });
  terrace(66, -6, 98.6, 5.7, 2.6);
  b(64, 5.7, 84, 28, 9.4, { win: 0.2 });
  b(72, -72, 98, -46, 10.4, { win: 0.16 });
  terrace(98, -60, 125.8, -46.4, 1.9);
  b(98.4, -86, 113.6, -64, 8.6, { win: 0.14 });
  // --- the entrance buildings along the quay, with their lattice screens
  terrace(64, -99, 128.6, -90.5, 3.4);
  b(70.6, -119.2, 82, -96, 8.4, { win: 0.1 });
  b(82, -113, 107.6, -94, 12.4, { win: 0.06 });
  b(107.6, -123, 123, -98, 12, { win: 0.06 });
  b(123, -116, 128.8, -96, 9.4);
  screen(out, facade([94.8, -94], [1, 0]), -11.6, 11.6, 4.4, 11.8, detail);
  screen(out, facade([115.3, -98], [1, 0]), -6.8, 6.8, 4.4, 11.4, detail);
  screen(out, facade([128.8, -106], [0, -1]), -9, 9, 4.2, 8.8, detail);
  terrace(128.8, -75, 141, -60, 3.4, { least: 1 });
  canopy(out, detail, 139.9, -72.4, 176.2, -62, 7.6, 8.2, 0.5, range(5).flatMap((i) => [[143 + i * 7.6, -71.4], [143 + i * 7.6, -63.2]]));
  // --- the back, toward the island
  b(-58.6, -123.4, -44.6, -99.2, 7.6, { win: 0.14 });
  terrace(-49.6, -109, -30.8, -78, 3.2);
  b(-30.8, -144.3, -5.6, -108, 8.2, { win: 0.12 });
  b(-30.8, -108, -6, -90, 6.4, { win: 0.12 });
  b(-6, -122.4, 2.6, -97.5, 7.2, { win: 0.12 });
  terrace(-6, -97.5, 64, -78, 3.4);
  b(10, -95.5, 34, -84, 8, { win: 0.14 });
  b(43, -93.8, 63, -82, 7.4, { win: 0.14, least: 1 });
  // --- the left side: a pier in the water and a box with a glass front
  // Beyond the dredged apron the open terrain drops to about -4.5 m at the outer corner.
  terrace(-144.5, -42.4, -89, -35.6, 1.6, { base: -6 });
  terrace(-106, -54.5, -89, -42.4, 1.6, { least: 1 });
  b(-111.6, -35, -89, 17, 7.6, { win: 0.1 });
  if (detail) flat(out, 'glass', facade([-100.3, 17], [1, 0]), -9.6, 9.6, 1.6, 6.6, 0.12, GLASS);
}

function build(out, detail) {
  buildings(out, detail);
  dome(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wall', 'floor', 'glass'] });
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
