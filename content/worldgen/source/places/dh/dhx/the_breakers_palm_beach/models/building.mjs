/**
 * The Breakers in Palm Beach (1926), Schultze and Weaver's ocean-front hotel after the Villa Medici: the long slab over the forecourt
 * with its two belvedere towers, its band of carved panels and the arcaded order under the tiled eaves, the projecting pavilions, the
 * three-arched car porch, the seven-storey wings round the court and down to the sea, the ballroom range along the ocean, the round
 * dining room and the low tiled ranges.
 *
 * Frame (footprint.json): +X east (the ocean), +Z south, the origin in the garden court; Y 0 is the forecourt, 4 m over the sea.
 * Outlines off the public orthophotos and the map, every roof height off the 2019 airborne laser survey, openings off photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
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
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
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
/** Brackets under a cornice, along one wall. */
function brackets(out, F, y, h, d0, d1, step, width, color, slot = 'trim') {
  const n = Math.max(1, Math.round(F.length / step));
  for (const k of range(n)) {
    const u = ((k + 0.5) * F.length) / n;
    stud(out, slot, F, u - width / 2, u + width / 2, y - h, y, d0, d1, color, { bottom: true, top: false });
  }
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  turf: { slot: 'foundation', graph: 'stucco', roughness: 1 },
};

const CREAM = rgb('ddd5c4'),
  PALE = rgb('e3ddd0'),
  WHITE = rgb('eeebe3'),
  BAND = rgb('aca08a'),
  CARVE = rgb('958a76'),
  DECK = rgb('cdc3b0'),
  GRAVEL = rgb('a9a8a3'),
  PINK = rgb('ad8c7b'),
  BRICK = rgb('97756a');
const TILE = rgb('8f6d57'),
  TILE2 = rgb('856350');
const PANE = rgb('39434a'),
  MIST = rgb('9f9b92'),
  DARK = rgb('3b3733'),
  IRON = rgb('45443f');
const TURF = rgb('797f5e'),
  HEDGE = rgb('545f3f');
const B = -1.3;

/** Even stations between two ends, in the middle of their bays. */
const steps = (a, b, n) => range(n).map((i) => a + ((b - a) * (i + 0.5)) / n);

/** A hotel window: surround, two dark lights and a sill. */
function pairWin(out, F, u, y, w, h, L, near = true) {
  if (L < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.08, PANE);
  if (near || L > 2) flat(out, 'trim', F, u - w / 2 - 0.16, u + w / 2 + 0.16, y - 0.16, y + h + 0.16, 0.05, WHITE);
  if (L < 3) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.1, PANE);
  flat(out, 'glass', F, u - w / 2, u - 0.06, y, y + h, 0.1, PANE);
  flat(out, 'glass', F, u + 0.06, u + w / 2, y, y + h, 0.1, PANE);
  stud(out, 'trim', F, u - w / 2 - 0.25, u + w / 2 + 0.25, y - 0.3, y - 0.14, 0, 0.2, WHITE);
}

/** Storeys of windows on a wall, `n` to a row between a and b; from far a storey is one strip of the mean color. */
function storeys(out, F, a, b, n, ys, L, { w = 1.55, h = 1.9, near = false, skip = () => false } = {}) {
  if (!L) return;
  for (const y of ys) {
    if (L < 2 && !near) flat(out, 'glass', F, a + 0.4, b - 0.4, y, y + h, 0.08, MIST);
    else for (const u of steps(a, b, n)) if (!skip(u, y)) pairWin(out, F, u, y, w, h, L, near);
  }
}
const FLOORS = [22.3, 19.1, 15.8, 12.4, 9, 5.4, 1.4],
  HIGH = FLOORS.slice(0, 5),
  SLAB = FLOORS.slice(0, 6);

/** The storey of carved panels: strings above and below, panels between the windows. */
function carvedBand(out, F, a, b, n, L) {
  if (!L) return;
  if (L < 2) return flat(out, 'trim', F, a, b, 21.6, 24.9, 0.05, BAND);
  stud(out, 'trim', F, a, b, 21.35, 21.65, 0, 0.18, BAND, { bottom: true });
  stud(out, 'trim', F, a, b, 24.6, 25, 0, 0.35, BAND, { bottom: true });
  const w = (b - a) / n;
  for (const i of range(n + 1)) {
    const u0 = Math.max(a + 0.15, a + (i - 0.5) * w + 1.15),
      u1 = Math.min(b - 0.15, a + (i + 0.5) * w - 1.15);
    if (u1 - u0 < 0.3) continue;
    flat(out, 'trim', F, u0, u1, 21.95, 24.35, 0.06, BAND);
    if (L > 2 && u1 - u0 > 0.8) flat(out, 'trim', F, u0 + 0.2, u1 - 0.2, 22.2, 24.1, 0.1, CARVE);
  }
}

/** A stucco range with a tiled gable or hip roof and bracketed eaves. */
function tiled(out, x0, z0, x1, z1, Y, R, L, { over = 0.9, gables = false } = {}) {
  block(out, 'wall', x0, z0, x1, z1, B, Y, CREAM, { top: false });
  hipRoof(out, 'roof', x0, z0, x1, z1, Y, R, TILE, { over, thick: 0.3, gables, endSlot: 'wall', endColor: CREAM });
  if (L < 3) return;
  const p = rect(x0, z0, x1, z1),
    long = x1 - x0 > z1 - z0;
  for (const i of range(4)) if (!gables || (i % 2 === 1) === long) brackets(out, wallFace(p[i], p[(i + 1) % 4]), Y - 0.3, 0.3, 0, over * 0.75, 1.4, 0.18, BAND);
}

/** A flat-roofed range: walls, a parapet and a roof in its own color. */
function flatRange(out, x0, z0, x1, z1, Y, L, { y = B, roof = DECK, lip = 0.7, slot = 'trim' } = {}) {
  const p = rect(x0, z0, x1, z1);
  if (L < 2) return block(out, 'wall', x0, z0, x1, z1, y, Y, CREAM, { topSlot: slot, topColor: roof });
  sweep(out, 'wall', p, [[0, y], [0, Y - 0.3]], CREAM);
  sweep(out, 'trim', p, [[0, Y - 0.3], [0.25, Y - 0.1], [0.25, Y + 0.1], [0, Y + 0.1], [0, Y + lip], [-0.35, Y + lip], [-0.35, Y]], WHITE);
  cap(out, slot, offset(p, -0.35), Y, roof);
}

/** Two storeys under one order: French windows with iron balconies, round-headed windows over them, white pilasters between. */
function order(out, F, a, b, n, L, front) {
  if (L < 2) {
    if (front) for (const u of steps(a, b, n)) flat(out, 'glass', F, u - 0.85, u + 0.85, 26, 31.2, 0.08, MIST);
    else flat(out, 'glass', F, a, b, 26, 31.2, 0.08, MIST);
    return;
  }
  const w = (b - a) / n,
    k = L > 2 ? 8 : 5;
  for (const u of steps(a, b, n)) {
    flat(out, 'trim', F, u - 1, u + 1, 25.7, 28.75, 0.05, WHITE);
    flat(out, 'glass', F, u - 0.72, u + 0.72, 25.9, 28.3, 0.1, PANE);
    pane(out, 'trim', F, arch(u, 1.08, 29.2, 30.3, 1.08, k), 0.05, WHITE);
    pane(out, 'glass', F, arch(u, 0.8, 29.4, 30.3, 0.8, k), 0.1, PANE);
    if (L < 3) continue;
    stud(out, 'trim', F, u - 1.1, u + 1.1, 28.75, 28.95, 0, 0.18, WHITE, { bottom: true });
    flat(out, 'trim', F, u - 0.05, u + 0.05, 25.9, 28.3, 0.14, WHITE);
    flat(out, 'trim', F, u - 0.05, u + 0.05, 29.4, 31.1, 0.14, WHITE);
    if (front) {
      stud(out, 'trim', F, u - 1.05, u + 1.05, 25.5, 25.65, 0, 0.6, WHITE, { bottom: true });
      stud(out, 'glass', F, u - 1, u + 1, 25.65, 26.6, 0.45, 0.52, IRON);
    }
  }
  for (const i of range(n + 1)) for (const s of i === 0 ? [1] : i === n ? [-1] : [-1, 1]) {
    const u = a + i * w + s * 0.34;
    stud(out, 'trim', F, u - 0.2, u + 0.2, 25, 30.1, 0, 0.28, WHITE);
    if (L > 2) stud(out, 'trim', F, u - 0.3, u + 0.3, 29.8, 30.15, 0, 0.4, WHITE, { bottom: true });
  }
}

/** The slab over the forecourt: thirteen bays, plain storeys, the carved band, the arcaded order, tiled skirts, balustrades. */
function slab(out, L) {
  const x0 = -35.6,
    x1 = -19.8,
    z0 = -26,
    z1 = 23;
  block(out, 'wall', x0, z0, x1, z1, B, L < 2 ? 33.1 : 33.2, CREAM, { top: L < 2 });
  for (const [e, r, k, w] of [[-36.9, -32.2, -1, x0], [-18.6, -23.8, 1, x1]]) {
    face(out, 'roof', [[e, 33.2, z0 - 0.4], [e, 33.2, z1 + 0.4], [r, 35.3, z1 + 0.4], [r, 35.3, z0 - 0.4]], [k, 1, 0], TILE);
    if (L > 1) {
      face(out, 'roof', [[e, 32.95, z0 - 0.4], [e, 32.95, z1 + 0.4], [e, 33.2, z1 + 0.4], [e, 33.2, z0 - 0.4]], [k, 0, 0], TILE2);
      face(out, 'trim', [[e, 32.95, z0 - 0.4], [e, 32.95, z1 + 0.4], [w, 32.95, z1 + 0.4], [w, 32.95, z0 - 0.4]], DOWN, BAND);
      balustrade(out, k < 0 ? [[r, z0 - 0.4], [r, z1 + 0.4]] : [[r, z1 + 0.4], [r, z0 - 0.4]], 35.3, 1.15, L, { color: WHITE, dark: BAND, thick: 0.4, step: 0.45, every: 8 });
    }
    if (L > 2) brackets(out, k < 0 ? wallFace([w, z0], [w, z1]) : wallFace([w, z1], [w, z0]), 32.55, 0.4, 0, 0.9, 1.2, 0.2, BAND);
  }
  block(out, 'trim', -32.4, z0 - 0.4, -23.6, z1 + 0.4, 34.6, 35.4, DECK);
  if (!L) return;
  const F = facade([x0, -1.5], [0, 1]),
    E = facade([x1, -1.5], [0, -1]);
  for (const [G, h, front] of [[F, 23.2, true], [E, 22.2, false]]) {
    order(out, G, -h, h, 13, L, front);
    storeys(out, G, -h, h, 13, SLAB, L, { near: front, skip: (u, y) => front && y < 13 && Math.abs(u) < 5.4 });
    carvedBand(out, G, -h, h, 13, L);
  }
}

/** Round-headed openings in a row. */
function arches(out, F, us, low, half, spring, L, { glass = DARK, d = 0.05 } = {}) {
  const k = L > 2 ? 10 : 5;
  for (const u of us) {
    if (L < 2) {
      flat(out, 'glass', F, u - half, u + half, low, spring + half * 0.7, 0.08, glass);
      continue;
    }
    pane(out, 'trim', F, arch(u, half + 0.28, low, spring, half + 0.28, k), d, WHITE);
    pane(out, 'glass', F, arch(u, half, low, spring, half, k), d + 0.05, glass);
  }
}

/** A stone urn. */
function urn(out, at, y, h, L, color = WHITE) {
  if (L > 1) lathe(out, 'trim', at, [[y, h * 0.22, h * 0.22], [y + h * 0.2, h * 0.1, h * 0.1], [y + h * 0.42, h * 0.34, h * 0.34], [y + h * 0.8, h * 0.44, h * 0.44], [y + h, h * 0.3, h * 0.3]], L > 2 ? 8 : 5, color);
}

/** The pavilion standing forward at one end of the slab: white corners, three bays, the band, a balustraded parapet with urns. */
function pavilion(out, L, z0, z1) {
  const x0 = -47.8,
    x1 = -35.6,
    cz = (z0 + z1) / 2,
    cx = (x0 + x1) / 2,
    hx = (x1 - x0) / 2,
    hz = (z1 - z0) / 2;
  block(out, 'wall', x0, z0, x1, z1, B, 25.4, CREAM, { topSlot: 'trim', topColor: DECK });
  if (!L) return;
  const [S, , N, w] = sides(cx, cz, hx, hz);
  for (const [F, h] of [[w, hz], [S, hx], [N, hx]]) {
    storeys(out, F, -h + 1.9, h - 1.9, 3, FLOORS, L, { near: true });
    carvedBand(out, F, -h + 1.4, h - 1.4, 3, L);
    for (const s of [-1, 1]) {
      if (F.P(s * h, 0, 0)[0] > x0 + 1) continue;
      const [a, b] = s < 0 ? [-h - 0.14, -h + 1.35] : [h - 1.35, h + 0.14];
      if (L > 1) stud(out, 'trim', F, a, b, B, 24.6, 0, 0.14, WHITE);
      else flat(out, 'trim', F, a + 0.14, b - 0.14, 0, 25, 0.06, WHITE);
    }
  }
  if (L < 2) return;
  const p = rect(x0, z0, x1, z1);
  sweep(out, 'trim', p, [[0.15, 24.6], [0.55, 25], [0.55, 25.35], [0, 25.45]], BAND);
  balustrade(out, [[x1, z0 + 0.1], [x0 + 0.1, z0 + 0.1], [x0 + 0.1, z1 - 0.1], [x1, z1 - 0.1]], 25.4, 1.15, L, { color: WHITE, dark: BAND, thick: 0.4, step: 0.45, every: 8 });
  for (const c of [[x0 + 0.3, z0 + 0.3], [x0 + 0.3, z1 - 0.3], [x1 - 1.2, z0 + 0.3], [x1 - 1.2, z1 - 0.3]]) {
    if (L > 2) block(out, 'trim', c[0] - 0.5, c[1] - 0.5, c[0] + 0.5, c[1] + 0.5, 25.4, 26.7, WHITE);
    urn(out, c, 26.6, 1.7, L);
  }
}

/** A belvedere tower: plain block, the open stage with a Palladian arch on each side, a balustrade with urns, the eight-sided lantern. */
function tower(out, L, [x, z]) {
  const h = 4.6,
    n = 8,
    turn = Math.PI / 8,
    R = (r) => r / Math.cos(Math.PI / 8),
    corners = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  block(out, 'wall', x - 5.6, z - 5.3, x + 5.4, z + 5.3, 20, 36.6, CREAM, { topSlot: 'trim', topColor: DECK });
  if (L < 2) {
    block(out, 'wall', x - h, z - h, x + h, z + h, 36.6, 44.6, CREAM, { topSlot: 'trim', topColor: DECK });
    if (L) for (const F of sides(x, z, h)) flat(out, 'glass', F, -2.7, 2.7, 37.2, 42.4, 0.08, CARVE);
    lathe(out, 'wall', [x, z], [[44.6, R(3.1), R(3.1)], [51, R(3.1), R(3.1)]], n, CREAM, { capTop: false, rotation: turn });
    if (L) for (const F of faces([x, z], R(3.1), n, turn)) flat(out, 'glass', F, -0.75, 0.75, 45.6, 49.4, 0.08, DARK);
  } else {
    sweep(out, 'trim', rect(x - 5.6, z - 5.3, x + 5.4, z + 5.3), [[0, 36.2], [0.2, 36.4], [0.2, 36.7], [0, 36.7]], WHITE);
    // The core seen inside the openings, with its pedimented window.
    block(out, 'wall', x - h + 1.1, z - h + 1.1, x + h - 1.1, z + h - 1.1, 36.6, 44, BAND, { top: false });
    const q = h - 0.85;
    for (const [sx, sz] of corners) block(out, 'wall', x + sx * q - 0.85, z + sz * q - 0.85, x + sx * q + 0.85, z + sz * q + 0.85, 36.6, 43.4, PALE, { top: false });
    const e = h - 1.7,
      k = L > 2 ? 10 : 6;
    for (const F of sides(x, z, h)) {
      const at = (u, d) => [F.P(u, 0, d)[0], F.P(u, 0, d)[2]];
      pierced(out, 'wall', F, -e, e, 40.6, 43.4, arch(0, 1.45, 40.6, 41, 1.45, k), -0.3, BAND);
      for (const s of [-1, 1]) {
        face(out, 'wall', [F.P(s * e, 40.6, -0.3), F.P(s * 1.45, 40.6, -0.3), F.P(s * 1.45, 40.6, -1.1), F.P(s * e, 40.6, -1.1)], DOWN, CARVE);
        column(out, at(s * 1.7, -0.55), 0.24, 36.6, 40.6, L, { sides: L > 2 ? 8 : 5, color: PALE });
      }
      flat(out, 'glass', F, -0.6, 0.6, 37.6, 39.4, -1.04, DARK);
      pane(out, 'glass', F, ring(0, 41.4, 0.42, 0.42, k), -1.04, DARK);
      if (L > 2) {
        face(out, 'trim', [F.P(-1.05, 39.7, -0.98), F.P(1.05, 39.7, -0.98), F.P(0, 40.3, -0.98)], out3(F), PALE);
        reveal(out, 'trim', F, arch(0, 1.7, 40.6, 41, 1.7, 10), arch(0, 1.45, 40.6, 41, 1.45, 10), -0.18, -0.18, PALE);
        stud(out, 'trim', F, -0.25, 0.25, 42.3, 43.4, -0.3, 0.05, PALE, { bottom: true });
      }
      balustrade(out, [at(-e, -0.25), at(e, -0.25)], 36.6, 1, L, { color: WHITE, dark: CARVE, thick: 0.25, step: 0.4, every: 20 });
    }
    const p = rect(x - h, z - h, x + h, z + h);
    sweep(out, 'trim', p, [[-0.3, 43.4], [0.1, 43.4], [0.2, 44], [0.65, 44.3], [0.65, 44.65], [-0.3, 44.65]], BAND);
    cap(out, 'trim', p, 44.62, DECK);
    balustrade(out, offset(p, -0.05), 44.62, 1.05, L, { closed: true, color: WHITE, dark: BAND, thick: 0.3, step: 0.42, every: 8 });
    for (const [sx, sz] of corners) urn(out, [x + sx * (h - 0.35), z + sz * (h - 0.35)], 45.6, 2.3, L, PALE);
    // The lantern: eight arches between white pilasters.
    const hole = arch(0, 0.72, 45.4, 48.7, 0.72, L > 2 ? 8 : 4);
    for (const F of faces([x, z], R(3.1), n, turn)) {
      pierced(out, 'wall', F, -F.half, F.half, 45.4, 50.3, hole, 0, PALE);
      flat(out, 'wall', F, -F.half, F.half, 44.6, 45.4, 0, PALE);
      pane(out, 'glass', F, arch(0, 0.72, 45.4, 48.7, 0.72, L > 2 ? 8 : 4), -0.6, CARVE);
      reveal(out, 'wall', F, hole, hole, 0, -0.6, BAND);
      if (L < 3) continue;
      for (const s of [-1, 1]) stud(out, 'trim', F, s * 1.05 - 0.13, s * 1.05 + 0.13, 45.4, 49.7, 0, 0.14, WHITE);
      stud(out, 'trim', F, -0.16, 0.16, 49.3, 50.3, 0, 0.18, WHITE);
    }
    const oct = range(n).map((i) => [x + R(3.1) * Math.sin(turn + (i * 2 * Math.PI) / n), z + R(3.1) * Math.cos(turn + (i * 2 * Math.PI) / n)]);
    sweep(out, 'trim', outwardRing(oct), [[0, 50.3], [0.45, 50.7], [0.45, 51]], BAND);
  }
  lathe(out, 'roof', [x, z], [[51, R(3.75), R(3.75)], [52.3, 0.1, 0.1]], n, TILE, { rotation: turn });
  if (L > 1) cap(out, 'roof', range(n).map((i) => [x + R(3.74) * Math.cos(turn + (i * 2 * Math.PI) / n), z - R(3.74) * Math.sin(turn + (i * 2 * Math.PI) / n)]), 51, TILE2, { down: true });
  if (L) lathe(out, 'glass', [x, z], [[52, 0.09, 0.09], [60, 0.05, 0.05]], L > 2 ? 6 : 4, IRON, { capTop: false });
}

/** Seven-storey wings: across the site north and south of the court, along the land side, and the two on the ocean. */
function wings(out, L) {
  const E = 25.5;
  tiled(out, -19.8, -41, 46, -25.4, E, 27.6, L, { gables: true });
  tiled(out, -19.8, 21.6, 43.4, 37.4, E, 27.9, L, { gables: true });
  tiled(out, -35.2, -71.6, -20.2, -38, E, 27.4, L);
  tiled(out, -35.8, 34, -21, 66.4, E, 27.9, L);
  flatRange(out, 45, -65.6, 67.4, -22.8, 25.5, L, { roof: GRAVEL });
  flatRange(out, 42.4, 21.8, 69.6, 62.4, 25.5, L, { roof: rgb('bcbab3') });
  block(out, 'wall', 50, -40, 58, -30, 25, 29, PALE, { topSlot: 'trim', topColor: GRAVEL });
  block(out, 'wall', 53, 28, 60, 40, 25, 30, PALE, { topSlot: 'trim', topColor: GRAVEL });
  if (!L) return;
  const list = [
    [12.6, -41, [-1, 0], 32, 18, HIGH],
    [12.6, -25.4, [1, 0], 32, 18, HIGH],
    [11.4, 21.6, [-1, 0], 31, 18, HIGH],
    [11.4, 37.4, [1, 0], 31, 18, HIGH],
    [-20.2, -56.4, [0, -1], 15, 8, HIGH],
    [-35.2, -57.2, [0, 1], 14, 8, HIGH],
    [-27.7, -71.6, [-1, 0], 7.2, 4, HIGH],
    [-21, 52, [0, -1], 14, 8, HIGH],
    [-35.8, 52.4, [0, 1], 14, 8, HIGH],
    [-28.4, 66.4, [1, 0], 7, 4, FLOORS],
    [67.4, -44.2, [0, -1], 21, 12, FLOORS],
    [45, -53.4, [0, 1], 12, 6, FLOORS],
    [56.2, -65.6, [-1, 0], 10.8, 6, FLOORS],
    [56.2, -22.8, [1, 0], 10.8, 6, HIGH],
    [69.6, 42.1, [0, -1], 20, 12, FLOORS],
    [56, 62.4, [1, 0], 13.2, 7, FLOORS],
    [56, 21.8, [-1, 0], 13.2, 7, HIGH],
    [42.4, 50, [0, 1], 12, 6, HIGH],
  ];
  for (const [x, z, along, half, n, ys] of list) {
    const F = facade([x, z], along);
    storeys(out, F, -half, half, n, ys, L);
    carvedBand(out, F, -half, half, n, L);
  }
  // Chimneys and vents on the ridges.
  if (L > 1) for (const [x, z, y] of [[-1, -33.2, 27.6], [13, -33.2, 27.6], [18, -33.2, 27.6], [-1, 29.5, 27.9], [12, 29.5, 27.9], [18, 29.5, 27.9], [-27.7, -54, 27.4], [-28.4, 48, 27.9]]) block(out, 'wall', x - 0.7, z - 0.5, x + 0.7, z + 0.5, y - 1, y + 1.3, PALE);
}

/** The ballroom range on the ocean, the terraces round the court and the garden in it. */
function court(out, L) {
  block(out, 'wall', 26, -22.6, 46, 21, B, 10.4, CREAM, { top: false });
  hipRoof(out, 'roof', 26, -22.6, 46, 21, 10.4, 12, TILE, { over: 0.7, thick: 0.3 });
  flatRange(out, 45, -20.4, 70, 19.4, 9.8, L, { roof: GRAVEL });
  flatRange(out, -19.8, -25.6, 26.4, -18.6, 6.2, L, { roof: PINK, lip: 1 });
  flatRange(out, -19.8, 15.4, 26.4, 21.8, 6.2, L, { roof: PINK, lip: 1 });
  if (L) {
    arches(out, facade([70, -0.5], [0, -1]), steps(-18, 18, 9), 1.2, 1.35, 6.2, L, { glass: PANE });
    arches(out, facade([3.3, -18.6], [1, 0]), steps(-21, 21, 11), 0.5, 1.3, 3.2, L);
    arches(out, facade([3.3, 15.4], [-1, 0]), steps(-21, 21, 11), 0.5, 1.3, 3.2, L);
    arches(out, facade([26, -1.6], [0, 1]), steps(-15, 15, 7), 0.5, 1.4, 5, L, { glass: PANE });
    arches(out, facade([-19.8, -1.6], [0, -1]), steps(-15, 15, 7), 0.5, 1.3, 3, L);
  }
  // Garden: paving, clipped hedges round lawns, a basin.
  const y = 0.35;
  block(out, 'trim', -19.8, -18.6, 26, 15.4, B, y, DECK);
  if (!L) return;
  for (const [x0, z0, x1, z1] of [[-13, -14, -5, -9], [6, -14, 15, -9], [-13, 5, -5, 10], [6, 5, 15, 10], [-9, -6, -2, 2], [4, -6, 11, 2]]) {
    if (L > 1) block(out, 'turf', x0, z0, x1, z1, y, y + 0.7, HEDGE, { top: false });
    if (L > 1) cap(out, 'turf', rect(x0, z0, x1, z1), y + 0.7, HEDGE, { holes: [rect(x0 + 0.7, z0 + 0.7, x1 - 0.7, z1 - 0.7)] });
    block(out, 'turf', x0 + 0.7, z0 + 0.7, x1 - 0.7, z1 - 0.7, L > 1 ? y + 0.6 : y, y + 0.64, TURF);
  }
  if (L > 1) lathe(out, 'trim', [1, -2], [[y, 2, 2], [y + 1.1, 2, 2], [y + 1.1, 1.7, 1.7], [y + 0.95, 0.3, 0.3], [y + 2.2, 0.15, 0.15], [y + 2.3, 0.8, 0.8], [y + 2.5, 0.8, 0.8]], L > 2 ? 14 : 8, WHITE);
}

/** The three-arched car porch, its balustrade, the three round-headed niches over it. */
function porch(out, L) {
  const x0 = -51,
    x1 = -35.6,
    z0 = -9.2,
    z1 = 6.4,
    c = -1.4,
    Y = 9.3;
  const W = facade([x0, c], [0, 1]),
    S = facade([-43.4, z1], [1, 0]),
    N = facade([-43.4, z0], [-1, 0]);
  if (L < 2) {
    block(out, 'wall', x0, z0, x1, z1, B, Y, PALE, { topSlot: 'trim', topColor: DECK });
    if (L) for (const F of [W, N, S]) for (const u of [-4.3, 0, 4.3]) flat(out, 'glass', F, u - 1.7, u + 1.7, 0, 5.8, 0.08, DARK);
    return;
  }
  const spring = 4.3,
    half = 1.75,
    n = L > 2 ? 12 : 6;
  // Floor, ceiling, the doors behind.
  block(out, 'trim', x0, z0, x1, z1, B, 0.12, BRICK);
  face(out, 'trim', [[x0, 7.6, z0], [x0, 7.6, z1], [x1, 7.6, z1], [x1, 7.6, z0]], DOWN, DECK);
  const F0 = facade([x1, c], [0, 1]);
  arches(out, F0, [-4.3, 0, 4.3], 0.15, 1.2, 3.6, L, { glass: PANE });
  for (const [F, w] of [[W, 7.8], [S, 7.6], [N, 7.6]]) {
    for (const i of range(3)) {
      const u = (i - 1) * 4.3,
        a = i ? u - 2.15 : -w,
        b = i < 2 ? u + 2.15 : w,
        hole = arch(u, half, spring, spring, half, n);
      pierced(out, 'wall', F, a, b, spring, Y, hole, 0, PALE);
      pierced(out, 'wall', F, a, b, spring, 7.6, hole, -0.8, BAND, true);
      reveal(out, 'wall', F, hole, hole, 0, -0.8, WHITE);
      reveal(out, 'trim', F, arch(u, half + 0.32, spring, spring, half + 0.32, n), hole, 0.06, 0.06, WHITE);
      if (L > 2) stud(out, 'trim', F, u - 0.22, u + 0.22, spring + half - 0.1, 7, 0, 0.2, WHITE, { bottom: true });
    }
    for (const s of [-1, 1]) stud(out, 'wall', F, s < 0 ? -w : 4.3 + half, s < 0 ? -4.3 - half : w, 0.12, spring, -1, 0, PALE, { top: false });
    for (const u of [-2.15, 2.15]) for (const d of L > 2 ? [-0.15, -0.65] : [-0.4]) {
      const q = F.P(u, 0, d);
      column(out, [q[0], q[2]], 0.31, 0.12, spring, L, { sides: L > 2 ? 8 : 5, color: WHITE });
    }
    stud(out, 'trim', F, -w, w, 7.6, 7.85, 0, 0.12, WHITE, { bottom: true });
    if (L > 2) for (const u of [-6.8, 6.8]) stud(out, 'trim', F, u - 0.4, u + 0.4, 0.12, 7.6, 0, 0.12, WHITE);
  }
  const p = rect(x0, z0, x1, z1);
  sweep(out, 'trim', p, [[0, 8.3], [0.4, 8.6], [0.5, 9], [0, 9.1]], WHITE);
  cap(out, 'trim', p, Y - 0.05, DECK);
  balustrade(out, [[x1, z0 + 0.2], [x0 + 0.2, z0 + 0.2], [x0 + 0.2, z1 - 0.2], [x1, z1 - 0.2]], Y - 0.05, 1.1, L, { color: WHITE, dark: BAND, thick: 0.35, step: 0.45, every: 8 });
  for (const q of [[x0 + 0.4, z0 + 0.4], [x0 + 0.4, z1 - 0.4]]) urn(out, q, 10.2, 1.4, L);
  for (const u of [-3.6, 0, 3.6]) {
    pane(out, 'trim', F0, arch(u, 1.55, 10.4, 13.2, 1.55, n), 0.13, WHITE);
    pane(out, 'wall', F0, arch(u, 1.2, 10.4, 13.2, 1.2, n), 0.18, PINK);
    pane(out, 'glass', F0, ring(u, 12.9, 0.62, 0.72, L > 2 ? 10 : 6), 0.23, PANE);
  }
}

/** Low ranges: tiled ones on both sides of the forecourt, the terrace round a planted court, the conference block. */
function lowRanges(out, L) {
  tiled(out, -68.6, -72, -35, -41.6, 7.6, 9.6, L, { over: 0.6 });
  tiled(out, -71, -42.4, -47.6, -26, 9.8, 12, L);
  tiled(out, -69.4, -81, -60, -71.6, 6.6, 8, L, { over: 0.5 });
  flatRange(out, -60.2, -81, -44.4, -71.8, 7.4, L);
  flatRange(out, -35.4, -90.6, -19.4, -71.4, 9.2, L, { roof: TILE, slot: 'roof' });
  tiled(out, -71.4, 21, -47.6, 36.8, 9.8, 12, L);
  const o = rect(-70.6, 36.6, -35.4, 66),
    hole = rect(-61.6, 40.4, -43.6, 52.6);
  sweep(out, 'wall', o, [[0, B], [0, 7]], CREAM);
  if (L > 1) {
    sweep(out, 'trim', o, [[0, 7], [-0.35, 7], [-0.35, 6.1]], WHITE);
    for (const i of range(4)) {
      const [a, b] = [hole[i], hole[(i + 1) % 4]],
        m = [-52.6 - (a[0] + b[0]) / 2, 0, 46.5 - (a[1] + b[1]) / 2];
      face(out, 'wall', [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 6.1, b[1]], [a[0], 6.1, a[1]]], m, PALE);
    }
    cap(out, 'trim', offset(o, -0.35), 6.1, PINK, { holes: [hole] });
    cap(out, 'turf', hole, 1.4, HEDGE);
    for (const [x, z, r, h] of [[-58, 44, 2.4, 8], [-52, 47.6, 2.8, 8.6], [-47, 44, 2.2, 7.6]]) lathe(out, 'turf', [x, z], [[1, 0.3, 0.3], [3.2, 0.3, 0.3], [h - 2.4, r, r], [h - 0.7, r * 0.75, r * 0.75], [h, 0.3, 0.3]], L > 2 ? 9 : 6, HEDGE);
  } else {
    cap(out, 'trim', o, 7, PINK);
    if (L) cap(out, 'turf', hole, 7.1, HEDGE);
  }
  flatRange(out, -21, 37.4, 43.6, 73.4, 6.6, L, { lip: 0.9 });
  flatRange(out, -5.8, 73.2, 22.4, 80.6, 9.2, L);
  flatRange(out, 22.2, 73.2, 37.8, 78.6, 6.4, L, { lip: 0.9 });
  flatRange(out, -21, 73.2, -5.8, 78, 6.4, L, { lip: 0.9 });
  flatRange(out, -14.6, 40.6, 32, 71.8, 9.5, L, { y: 6 });
  if (!L) return;
  // Openings of the ranges on the forecourt and along the parking side.
  const list = [
    [[-59.4, -26], [1, 0], steps(-10, 9, 5), 0.4, 1.3, 4.6],
    [[-71, -34.2], [0, 1], steps(-7, 7, 3), 0.4, 1.4, 4.8],
    [[-59.5, 21], [-1, 0], steps(-9, 10, 5), 0.4, 1.3, 4.6],
    [[-71.4, 28.9], [0, 1], steps(-7, 7, 3), 0.4, 1.4, 4.8],
    [[-68.6, -56.4], [0, 1], steps(-13, 13, 6), 1.2, 1, 4],
    [[-70.6, 51.3], [0, 1], steps(-13, 13, 7), 0.4, 1.2, 3.6],
    [[-53, 66], [1, 0], steps(-16, 16, 8), 0.4, 1.2, 3.6],
    [[8.3, 80.6], [1, 0], steps(-12, 12, 5), 0.4, 1.5, 5],
    [[43.6, 67.5], [0, -1], steps(-4.6, 4.6, 2), 0.4, 1.2, 3.6],
  ];
  for (const [at, along, us, low, half, spring] of list) arches(out, facade(at, along), us, low, half, spring, L, { glass: PANE });
  storeys(out, facade([-27.4, -90.6], [-1, 0]), -7, 7, 4, [5.4, 1.4], L);
  storeys(out, facade([-52.3, -81], [-1, 0]), -7, 7, 4, [4.6, 1.4], L);
  if (L > 1) for (const [x, z] of [[-57.6, -37], [-55.4, -34.2]]) block(out, 'wall', x - 0.6, z - 0.6, x + 0.6, z + 0.6, 10, 13.2, PALE);
}

/** The round dining room on the north side, with its flat roof and glazed crown, and the annex behind it. */
function rotunda(out, L) {
  const n = pick(L, 10, 16, 24, 36),
    c = [3.4, -54.6],
    r = 14.8;
  lathe(out, 'wall', c, [[B, r, r], [9.4, r, r]], n, CREAM, { capTop: false });
  if (L > 1) lathe(out, 'trim', c, [[9.1, r, r], [9.3, r + 0.35, r + 0.35], [9.7, r + 0.35, r + 0.35], [10.2, r - 0.1, r - 0.1], [10.2, r - 0.45, r - 0.45], [9.5, r - 0.45, r - 0.45]], n, WHITE, { capTop: false });
  lathe(out, 'trim', c, [[9.4, r - 0.02, r - 0.02], [9.8, 4, 4]], n, DECK);
  if (L) lathe(out, 'glass', c, [[9.7, 3.7, 3.7], [11.2, 3, 3], [11.7, 0.6, 0.6]], L > 2 ? 18 : 10, MIST);
  flatRange(out, -20.4, -48, 28.8, -40.8, 9, L);
  if (L > 1) for (const i of range(11)) arches(out, tangent(c, r * Math.cos(Math.PI / n), 65 + i * 23), [0], 1, 1, 5.6, L, { glass: PANE, d: 0.16 });
  else if (L) lathe(out, 'glass', c, [[2, r + 0.06, r + 0.06], [6.6, r + 0.06, r + 0.06]], n, MIST, { capTop: false });
}

/** The brick walk along the ocean front behind its sea wall. */
function seaWalk(out, L) {
  const wall = [[73.2, -66], [78.8, 63]];
  extrude(out, 'trim', outwardRing([[66, -66], [66, 63], wall[1], wall[0]]), -3.2, 0.2, CREAM, { topColor: BRICK });
  if (L) extrude(out, 'trim', outwardRing([wall[0], wall[1], [wall[1][0] + 0.5, 63], [wall[0][0] + 0.5, -66]]), -3.2, 1.1, WHITE);
}

function build(out, L) {
  seaWalk(out, L);
  slab(out, L);
  pavilion(out, L, -41.6, -25.2);
  pavilion(out, L, 21.4, 37.4);
  tower(out, L, [-27.6, -33.2]);
  tower(out, L, [-28.2, 29.6]);
  wings(out, L);
  court(out, L);
  porch(out, L);
  lowRanges(out, L);
  rotunda(out, L);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: ['turf'] }), { over: ['turf', 'wall', 'roof', 'glass', 'trim'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
