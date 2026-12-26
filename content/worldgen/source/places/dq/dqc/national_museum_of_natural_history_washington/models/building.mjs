/**
 * The National Museum of Natural History on the National Mall in Washington (Hornblower & Marshall, 1904-1911; wings by Mills,
 * Petticord & Mills, 1963-65): a granite block of giant-order bays under low metal roofs with long skylights, the octagonal pavilion of
 * the rotunda with its four gables and half-round windows, the Corinthian portico on the Mall, the stepped drum and the saucer dome in
 * golden tile; the north ranges with their dormers, the courts built over in the 1990s and the two plain wings of the 1960s.
 *
 * Frame (footprint.json): +Z faces the Mall, +X runs east. Masses and roof heights are read off the 2014 airborne laser
 * survey (0.5 m grid), bays and storeys off photographs scaled to it. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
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
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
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
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  dome: { slot: 'trim', graph: 'tile_flat', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const STONE = rgb('dcd8cc'),
  PALE = rgb('e6e2d8'),
  SHADE = rgb('b9b3a5'),
  BASE = rgb('d2c3b4'),
  BASE2 = rgb('b9a595');
const PLAIN = rgb('dad7cd');
const GLASS = rgb('4c5a62'),
  DARK = rgb('343a3e'),
  BRONZE = rgb('5b5a55'),
  SKY = rgb('a9c3cc');
const ROOF = rgb('5d646a'),
  COPPER = rgb('788f86'),
  FLAT = rgb('b8a68c'),
  GREY = rgb('a7a69f'),
  TILE = rgb('b5a26c'),
  TILE2 = rgb('ab9862'),
  STEP = rgb('cfc8bb');

const ORDER = 20.2, // top of the main cornice
  ATTIC = 24.9,
  PITCH = 5.28;

/** A classical cornice swept along a run: foot y, top Y, overhang o; dentils up close. */
function cornice(out, path, y, Y, o, detail, { closed = false, color = PALE, step = 1.1, topIn = 0.3, dent = true, slot = 'stone' } = {}) {
  const h = Y - y;
  if (detail === 0) return sweep(out, slot, path, [[0, y, SHADE], [o, Y - 0.3, SHADE], [-topIn, Y, color]], color, { closed });
  if (detail < 2) return sweep(out, slot, path, [[0, y, SHADE], [o, y + h * 0.6, SHADE], [o, Y, color], [-topIn, Y, color]], color, { closed });
  sweep(out, slot, path, [[0, y], [o * 0.3, y + h * 0.15], [o * 0.3, y + h * 0.45, SHADE], [o * 0.85, y + h * 0.5, SHADE], [o, y + h * 0.7, color], [o, Y, color], [-topIn, Y, color]], color, { closed });
  if (detail < 3 || !dent) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) brackets(out, wallFace(path[i], path[(i + 1) % path.length]), y + h * 0.48, h * 0.26, o * 0.3, o * 0.72, step, 0.4, color, slot);
}

/** A thin molding round a run. */
const string = (out, path, y, h, d, color = PALE, closed = false) => sweep(out, 'stone', path, [[0, y - 0.05], [d, y], [d, y + h], [0, y + h + 0.05]], color, { closed });

/** One bay of the giant order round a tall window: basement arch, window in two lights, attic pair (on its own set-back face). */
function bay(out, F, A, u, detail, { wide = 2.7, attic = true, base = true, piers = true } = {}) {
  const h = wide / 2;
  if (detail === 1) {
    flat(out, 'glass', F, u - h, u + h, 8.8, 17.2, 0.12, GLASS);
    return;
  }
  flat(out, 'glass', F, u - h, u + h, 8.8, 17.2, 0.05, GLASS);
  stud(out, 'stone', F, u - h, u + h, 12.5, 13.3, 0.02, 0.14, SHADE, { ends: false, bottom: detail > 2 });
  if (detail > 2) {
    stud(out, 'stone', F, u - h - 0.1, u + h + 0.1, 8.45, 8.8, 0, 0.42, PALE, { bottom: true });
    for (const s of [-0.5, 0.5]) flat(out, 'glass', F, u + s * h - 0.06, u + s * h + 0.06, 8.8, 17.2, 0.1, BRONZE);
    for (const y of [11.6, 16.2]) flat(out, 'glass', F, u - h, u + h, y - 0.06, y + 0.06, 0.11, BRONZE);
  }
  if (piers)
    for (const s of [-1, 1]) {
      const a = u + s * (h + 0.05),
        b = u + s * (PITCH / 2 - 0.25);
      stud(out, 'stone', F, Math.min(a, b), Math.max(a, b), 7.9, 16.6, 0, 0.45, STONE, { top: false });
      stud(out, 'stone', F, Math.min(a, b) - 0.1, Math.max(a, b) + 0.1, 16.6, 17.3, 0, 0.6, PALE, { bottom: detail > 2, top: detail > 2 });
      if (detail > 2) stud(out, 'stone', F, Math.min(a, b) - 0.1, Math.max(a, b) + 0.1, 7.9, 8.5, 0, 0.58, PALE);
    }
  if (base) {
    const o = arch(u, 1.15, 1.2, 4.4, 0.5, detail > 2 ? 4 : 2);
    pane(out, 'glass', F, o, 0.42, DARK);
    if (detail > 2) {
      const e = arch(u, 1.7, 1.2, 4.6, 0.75, 4);
      reveal(out, 'stone', F, e, o, 0.55, 0.55, BASE2);
      reveal(out, 'stone', F, e, e, 0.35, 0.55, BASE2);
      reveal(out, 'stone', F, o, o, 0.55, 0.42, BASE2);
    }
  }
  if (!attic) return;
  for (const s of [-1, 1]) {
    const c = u + s * 0.88;
    flat(out, 'glass', A, c - 0.42, c + 0.42, 20.9, 22.7, 0.06, GLASS);
    if (detail < 3) continue;
    for (const [a, b] of [[c - 0.6, c - 0.42], [c + 0.42, c + 0.6]]) stud(out, 'stone', A, a, b, 20.8, 22.7, 0, 0.16, PALE, { top: false });
    stud(out, 'stone', A, c - 0.6, c + 0.6, 22.7, 22.95, 0, 0.18, PALE, { bottom: true });
  }
  if (piers) stud(out, 'stone', A, u - PITCH / 2 - 0.55, u - PITCH / 2 + 0.55, 20.3, 23.3, 0, 0.28, PALE, { bottom: false, top: detail > 2 });
}

/** The wall dressing shared by every classical run: rusticated base, string, frieze and main cornice. */
function dress(out, path, detail, { base = true } = {}) {
  cornice(out, path, 18.7, ORDER, 1.15, detail, {});
  if (detail < 1) return;
  if (detail === 1) {
    if (base) for (const i of range(path.length - 1)) flat(out, 'stone', wallFace(path[i], path[i + 1]), 0, wallFace(path[i], path[i + 1]).length, -1.4, 7.3, 0.1, BASE);
    return;
  }
  sweep(out, 'stone', path, [[0, 17.3], [0.5, 17.35], [0.5, 17.9], [0.35, 17.95], [0.35, 18.7]], STONE, { closed: false });
  if (!base) return;
  sweep(out, 'stone', path, [[0.35, -1.6], [0.35, 7.1], [0.55, 7.2], [0.55, 7.7], [0, 7.9]], BASE, { closed: false });

}

/** A run of bays along a wall between two plan points, the attic wall standing `set` behind. */
function run(out, a, b, start, n, detail, o = {}) {
  const F = wallFace(a, b),
    A = { ...F, P: (u, y, d = 0) => F.P(u, y, d - (o.set ?? 1.25)) };
  for (const i of range(n)) bay(out, F, A, start + PITCH * (i + 0.5), detail, o);
  if (detail >= 2 && o.attic !== false) stud(out, 'stone', A, start + PITCH * n - 0.55, start + PITCH * n + 0.55, 20.3, 23.3, 0, 0.28, PALE, { top: detail > 2 });
}

/** A classical block: walls, main cornice, the attic behind it with its own cornice, and a hipped roof. */
function mass(out, x0, z0, x1, z1, detail, { top = 27.4, slope = 4.6, set = 1.25 } = {}) {
  extrude(out, 'stone', rect(x0, z0, x1, z1), -1.6, ORDER - 0.02, STONE, { top: false });
  const [a, b, c, e] = [x0 + set, z0 + set, x1 - set, z1 - set];
  sweep(out, 'stone', rect(x0, z0, x1, z1), [[0, ORDER - 0.03], [-set - 0.02, ORDER - 0.03], [-set, ATTIC - 1.1]], STONE);
  if (detail) cornice(out, rect(a, b, c, e), ATTIC - 1.1, ATTIC, 0.55, Math.min(detail, 2), { closed: true, topIn: 0.5 });
  sweep(out, 'roof', rect(a, b, c, e), detail ? [[-0.45, ATTIC - 0.25], [-0.45, ATTIC + 0.15], [-0.45 - slope, top, COPPER]] : [[0, ATTIC - 1.1], [-0.45 - slope, top, COPPER]], COPPER);
  cap(out, 'roof', rect(a + 0.45 + slope, b + 0.45 + slope, c - 0.45 - slope, e - 0.45 - slope), top, ROOF);
}

/** A long skylight: two glazed slopes with bars between stone-coloured gable ends. */
function skylight(out, x0, z0, x1, z1, y, Y, detail) {
  const long = x1 - x0 > z1 - z0;
  hipRoof(out, 'glass', x0, z0, x1, z1, y, Y, SKY, { over: 0, thick: 0, gables: true, endSlot: 'roof', endColor: ROOF });
  sweep(out, 'roof', rect(x0, z0, x1, z1), [[0.05, y - 0.8], [0.05, y + 0.12], [-0.2, y + 0.12]], ROOF);
  if (detail < 2) return;
  const n = 7,
    mx = (x0 + x1) / 2,
    mz = (z0 + z1) / 2;
  for (const i of range(n + 1)) {
    const k = i / n;
    for (const s of [-1, 1])
      if (long) strut(out, 'roof', [x0 + (x1 - x0) * k, y + 0.1, s < 0 ? z0 : z1], [x0 + (x1 - x0) * k, Y + 0.08, mz], 0.35, ROOF);
      else strut(out, 'roof', [s < 0 ? x0 : x1, y + 0.1, z0 + (z1 - z0) * k], [mx, Y + 0.08, z0 + (z1 - z0) * k], 0.35, ROOF);
  }
}

const S = [-87.2, 4.8, 83.6, 43.6]; // the Mall front: x0, z0, x1, z1
const C = [-21.3, -60.4, 17, 6]; // the middle wing to Constitution Avenue

/** The two halls behind the Mall front. */
function south(out, detail) {
  mass(out, ...S, detail);
  skylight(out, -73, 17.5, -22, 27.5, 27.35, 28.9, detail);
  skylight(out, 19.5, 17.5, 69, 27.5, 27.35, 28.9, detail);
  const [x0, , x1, z1] = S;
  if (detail === 0) {
    for (const s of [0, 1]) flat(out, 'glass', facade([0, z1], [1, 0]), s ? 23 : -84, s ? 81 : -26, 8.8, 17.2, 0.15, GLASS);
    flat(out, 'glass', facade([x0, 0], [0, 1]), 15.5, 41.5, 8.8, 17.2, 0.15, GLASS);
    flat(out, 'glass', facade([x1, 0], [0, -1]), -41.5, -15.5, 8.8, 17.2, 0.15, GLASS);
    cornice(out, rect(...S), 18.7, ORDER, 1.15, 0, { closed: true });
    return;
  }
  dress(out, [[x0, 7], [x0, z1], [-15, z1]], detail);
  dress(out, [[11, z1], [x1, z1], [x1, 7]], detail);
  run(out, [x0, z1], [-20.4, z1], 3.6, 11, detail);
  run(out, [17.1, z1], [x1, z1], 4.6, 11, detail);
  run(out, [x0, 13.7], [x0, z1], 1.6, 5, detail);
  run(out, [x1, z1], [x1, 13.1], 2, 5, detail);
  if (detail < 2) return;
  // Blind strips at the ends of the long fronts.
  const F = facade([0, z1], [1, 0]);
  for (const u of [-86, -24.4, -22.2, 18.8, 20.9, 82.4]) stud(out, 'stone', F, u - 0.85, u + 0.85, 7.9, 17.3, 0, 0.45, STONE, { top: detail > 2 });
}

/** The middle wing facing Constitution Avenue. */
function north(out, detail) {
  mass(out, ...C, detail);
  skylight(out, -6.2, -48, 2, -3, 27.35, 29, detail);
  const [x0, z0, x1] = C;
  if (detail === 0) {
    flat(out, 'glass', facade([0, z0], [-1, 0]), -11, 15.2, 8.8, 17.2, 0.15, GLASS);
    return cornice(out, [[x1, -54], [x1, z0], [x0, z0], [x0, -54]], 18.7, ORDER, 1.15, 0);
  }
  dress(out, [[x1, -53], [x1, z0], [x0, z0], [x0, -53]], detail);
  run(out, [x1, z0], [x0, z0], 5.95, 5, detail);
  const F = facade([x1, z0], [-1, 0]);
  for (const u of [3, 35.3]) bay(out, F, { ...F, P: (a, y, d = 0) => F.P(a, y, d - 1.25) }, u, detail, { wide: 1.6, piers: false });
  if (detail < 2) return;
  // The entrance on the avenue.
  flat(out, 'glass', F, 14.6, 23.7, -1.2, 4.6, 0.42, DARK);
  stud(out, 'stone', F, 13.8, 24.5, 4.6, 5.4, 0, 1.6, STONE, { bottom: true });
  for (const u of [14.2, 17.4, 20.9, 24.1]) stud(out, 'stone', F, u - 0.45, u + 0.45, -1.4, 4.6, 0.35, 0.95, BASE, { top: false });
}

const NW = [[-21.3, -53.5], [-74.4, -53.5], [-79.2, -49.2], [-79.2, 6], [-21.3, 6]];
const NE = [[17, 6], [74.4, 6], [74.4, -49.9], [69.7, -54.1], [17, -54.1]];

/** The ranges round the two courts: giant order, cornice, a low slated mansard with dormers. */
function ranges(out, detail) {
  for (const [ringPts, k] of [[NW, -1], [NE, 1]]) {
    extrude(out, 'stone', ringPts, -1.6, ORDER - 0.02, STONE, { top: false });
    const mid = offset(ringPts, -7);
    sweep(out, 'roof', ringPts, [[0, ORDER - 0.03], [-0.7, ORDER - 0.03], [-1.7, 23.4, ROOF], [-2.6, 24.9, ROOF], [-7, 26, ROOF]], ROOF);
    cap(out, 'roof', mid, 26, ROOF);

    const run1 = k < 0 ? [[-21.3, -53.5], [-74.4, -53.5], [-79.2, -49.2], [-79.2, -40.2]] : [[74.4, -41.2], [74.4, -49.9], [69.7, -54.1], [17, -54.1]];
    if (detail === 0) {
      cornice(out, run1, 18.7, ORDER, 1.15, 0);
      const F = k < 0 ? wallFace(run1[0], run1[1]) : wallFace(run1[2], run1[3]);
      flat(out, 'glass', F, 4, F.length - 3, 8.8, 17.2, 0.15, GLASS);
      continue;
    }
    dress(out, run1, detail);
    const long = k < 0 ? [run1[0], run1[1]] : [run1[2], run1[3]];
    const F = wallFace(...long),
      first = k < 0 ? F.length - 1.2 - PITCH * 9 : 1.2;
    run(out, ...long, first, 9, detail, { attic: false });
    const cut = k < 0 ? wallFace(run1[1], run1[2]) : wallFace(run1[1], run1[2]),
      side = k < 0 ? wallFace(run1[2], run1[3]) : wallFace(run1[0], run1[1]);
    for (const [G, u] of [[cut, cut.length / 2], [side, k < 0 ? 3.6 : side.length - 3.4]]) bay(out, G, G, u, detail, { attic: false, piers: false });
    // Dormers.
    const dormer = (G, u) => {
      if (detail === 1) return stud(out, 'stone', G, u - 0.95, u + 0.95, 20.1, 23.4, -2.4, -0.45, PALE);
      stud(out, 'stone', G, u - 1.15, u + 1.15, 20.1, 23, -2.6, -0.4, PALE, { top: false });
      const P = G.P,
        o = arch(u, 1.35, 23, 23, 0.85, detail > 2 ? 5 : 3).slice(1, -1);
      pane(out, 'stone', G, o, -0.25, PALE);
      reveal(out, 'stone', G, o, o, -2.9, -0.25, PALE);
      flat(out, 'glass', G, u - 0.55, u + 0.55, 20.9, 22.8, -0.33, GLASS);
      if (detail > 2) {
        face(out, 'stone', [P(u - 1.35, 23, -2.9), P(u + 1.35, 23, -2.9), P(u + 1.35, 23, -0.25), P(u - 1.35, 23, -0.25)], DOWN, SHADE);
        for (const s of [-1, 1]) stud(out, 'stone', G, u + s * 0.8 - 0.14, u + s * 0.8 + 0.14, 20.2, 23, -0.4, -0.28, SHADE, { top: false });
      }
    };
    for (const i of range(9)) dormer(F, first + PITCH * (i + 0.5));
    dormer(cut, cut.length / 2);
  }
}

/** The courts built over, with their plant rooms. */
function courts(out, detail) {
  for (const [x0, x1, glassy] of [[-60, -21.5, false], [17.2, 54, true]]) {
    const [z0, z1] = [-36, 3];
    sweep(out, glassy && detail ? 'glass' : 'roof', rect(x0, z0, x1, z1), [[0, 25.4], [0, 27.4]], glassy ? COPPER : GREY);
    sweep(out, 'roof', rect(x0, z0, x1, z1), [[0.35, 27.3], [0.35, 27.55], [-9, 30.4]], GREY);
    cap(out, 'roof', rect(x0 + 9, z0 + 9, x1 - 9, z1 - 9), 30.4, glassy ? GREY : FLAT);
    quad4(out, 'roof', [x0 - 0.35, 27.3, z0 - 0.35], [x1 + 0.35, 27.3, z0 - 0.35], [x1 + 0.35, 27.3, z1 + 0.35], [x0 - 0.35, 27.3, z1 + 0.35], GREY);
    if (detail > 1 && glassy) {
      for (let x = x0 + 2; x < x1; x += 3) flat(out, 'roof', wallFace([x1, z0], [x0, z0]), x1 - x - 0.1, x1 - x + 0.1, 25.9, 27.4, 0.05, GREY);
      for (let z = z0 + 2; z < z1; z += 3) flat(out, 'roof', wallFace([x1, z1], [x1, z0]), z1 - z - 0.1, z1 - z + 0.1, 25.9, 27.4, 0.05, GREY);
    }
  }
  const boxes = [[-33, -36.5, -21.6, -28, 30.8, GREY], [-30, -26.5, -22, -21, 31, GREY], [-66, 1.5, -59, 6.5, 31, BASE], [17.3, -36.5, 26, -29, 30.9, GREY], [54, 1, 61, 5.5, 30.3, BASE]];
  for (const [a, b, c, e, Y, color] of detail ? boxes : boxes.slice(0, 1)) block(out, 'roof', a, b, c, e, 24.8, Y, color);
}

/** A plain wing of the 1960s: tall bronze windows between piers, a set-back attic, a glazed plant storey. */
function wing(out, [x0, z0, x1, z1], [p0, q0, p1, q1], k, detail) {
  const PAR = 20.15;
  extrude(out, 'stone', rect(x0, z0, x1, z1), -1.6, PAR - 0.5, PLAIN, { top: false });
  sweep(out, 'stone', rect(x0, z0, x1, z1), detail ? [[0, PAR - 1.2], [0.4, PAR - 1], [0.4, PAR], [-0.5, PAR], [-0.5, PAR - 0.5]] : [[0, PAR - 0.6], [0, PAR], [-0.5, PAR - 0.5]], PALE);
  cap(out, 'roof', offset(rect(x0, z0, x1, z1), -0.5), PAR - 0.5, FLAT);
  const [l0, l1, l2] = k < 0 ? [-88, -78.8, -40.7] : [74, 82.4, -41.7];
  block(out, 'stone', l0, l2, l1, 6.2, -1.6, PAR, PLAIN, { topSlot: 'roof', topColor: FLAT });
  const s = 5,
    A = [k < 0 ? x0 + s : x0 - 8, z0 + s + 0.5, k < 0 ? x1 + 8 : x1 - s, z1 - s - 2];
  extrude(out, 'stone', rect(...A), PAR - 0.6, 24.1, PLAIN, { top: false });
  cap(out, 'roof', rect(...A), 24.1, FLAT);
  if (detail) block(out, 'stone', k < 0 ? p0 - 2.2 : p0, q0 - 1.6, k < 0 ? p1 : p1 + 2.2, q1 + 1.6, 24, 26.4, PLAIN);
  block(out, 'stone', p0, q0, p1, q1, detail ? 26.3 : 24, 29.8, PLAIN, { topSlot: 'roof', topColor: FLAT });
  const walls = [
    [wallFace(...(k < 0 ? [[x0, z0], [x0, z1]] : [[x1, z1], [x1, z0]])), 9, 3.1, 0],
    [wallFace([x0, z1], [x1, z1]), 8, k < 0 ? 2.8 : 5.4, 1],
    [wallFace([x1, z0], [x0, z0]), 8, k < 0 ? 5.4 : 2.8, 2],
  ];
  for (const [F, n, start, which] of walls) {
    const free = which && F.length - 6;
    const pitch = which ? free / n : (F.length - 2 * start) / n,
      from = which === 1 ? (k < 0 ? 2.6 : 6 - 2.6) : which === 2 ? (k < 0 ? 3.4 : 2.6) : start;
    if (detail === 0) {
      flat(out, 'glass', F, from, from + pitch * n, 8.4, 18.6, 0.15, GLASS);
      continue;
    }
    if (detail > 1) {
      stud(out, 'stone', F, 0, F.length, -1.6, 7.6, 0, 0.3, BASE, { top: false });
      stud(out, 'stone', F, -0.3, F.length + 0.3, 7.6, 8.1, 0, 0.5, PALE, { bottom: detail > 2 });
    }
    const B = { ...F, P: (u, y, d = 0) => F.P(u, y, d - (which === 1 ? s + 2 : which === 2 ? s + 0.5 : s)) };
    for (const i of range(n)) {
      const u = from + pitch * (i + 0.5),
        w = 1.35;
      flat(out, 'glass', F, u - w, u + w, 8.4, 18.6, detail > 1 ? 0.06 : 0.12, GLASS);
      if (detail < 2) continue;
      for (const y of [11.4, 14.9]) stud(out, 'glass', F, u - w, u + w, y, y + 0.7, 0.05, 0.16, BRONZE, { ends: false, top: false });
      for (const e of [-1, 1]) stud(out, 'stone', F, u + e * (w + 0.02) - (e < 0 ? 0.55 : 0), u + e * (w + 0.02) + (e > 0 ? 0.55 : 0), 8.1, 18.8, 0, 0.42, PALE, { top: detail > 2 });
      flat(out, 'glass', F, u - 1.25, u + 1.25, 2.2, 6, 0.36, GLASS);
      if (i > 0) flat(out, 'glass', B, u - pitch / 2 - 0.5, u - pitch / 2 + 0.5, 21.1, 22.7, 0.06, GLASS);
      if (detail < 3) continue;
      for (const v of [-0.45, 0.45]) {
        flat(out, 'glass', F, u + v - 0.05, u + v + 0.05, 8.4, 18.6, 0.12, BRONZE);
        flat(out, 'glass', F, u + v - 0.05, u + v + 0.05, 2.2, 6, 0.42, BRONZE);
      }
      for (const y of [9.6, 13.1, 16.7]) flat(out, 'glass', F, u - w, u + w, y - 0.05, y + 0.05, 0.13, BRONZE);
      stud(out, 'stone', F, u - 1.4, u + 1.4, 1.85, 2.2, 0.3, 0.5, PALE, { bottom: true });
    }
    if (detail > 1 && which !== 1) {
      const G = which === 0 ? wallFace(...(k < 0 ? [[p0, q0], [p0, q1]] : [[p1, q1], [p1, q0]])) : wallFace([p1, q0], [p0, q0]);
      const m = 5;
      for (const i of range(m)) flat(out, 'glass', G, (G.length * i) / m + 0.6, (G.length * (i + 1)) / m - 0.6, 26.9, 28.6, 0.08, GLASS);
    }
  }
}

const OCT = [[-20.4, 10], [-20.4, 37.1], [-15.1, 41.8], [11.2, 41.8], [17.1, 36.6], [17.1, 9.8], [11.7, 4.5], [-15.3, 4.5]];
const DOME = [-1.9, 23.3],
  AX = -1.9,
  HALF = 12.3,
  EAVE = 32,
  PEAK = 37.4;

/** A gable face: half-round window in three lights, raking cornice, coping with a block at the top. `F` has u = 0 on its axis. */
function gable(out, F, detail, deep) {
  const P = F.P;
  // The gable's wall above the eaves and its raking coping as a thick slab.
  tri(out, 'stone', P(-HALF, EAVE, 0), P(HALF, EAVE, 0), P(0, PEAK, 0), STONE);

  for (const s of [-1, 1]) {
    const a = s * (HALF + 1);
    face(out, 'stone', [P(a, EAVE - 0.35, 0.8), P(a, EAVE + 0.45, 0.8), P(0, PEAK + 0.95, 0.8), P(0, PEAK - 0.25, 0.8)], out3(F), PALE);
    face(out, 'stone', [P(a, EAVE + 0.45, 0.8), P(0, PEAK + 0.95, 0.8), P(0, PEAK + 0.95, -deep), P(a, EAVE + 0.45, -deep)], UP, PALE);
    face(out, 'stone', [P(a, EAVE - 0.35, 0.8), P(0, PEAK - 0.25, 0.8), P(0, PEAK - 0.25, -0.05), P(a, EAVE - 0.35, -0.05)], DOWN, SHADE);
    face(out, 'stone', [P(a, EAVE + 0.45, -deep), P(0, PEAK + 0.95, -deep), P(0, PEAK - 0.6, -deep), P(a, EAVE - 0.35, -deep)], out3(F, -1), PALE);
    face(out, 'stone', [P(a, EAVE - 0.35, 0.8), P(a, EAVE + 0.45, 0.8), P(a, EAVE + 0.45, -deep), P(a, EAVE - 0.35, -deep)], [F.along[0] * s, 0, F.along[1] * s], PALE);
  }

  const r = 5.85,
    foot = 25.7;
  if (detail === 0) return flat(out, 'glass', F, -r * 0.85, r * 0.85, foot, foot + r * 0.85, 0.14, DARK);
  if (detail > 1) stud(out, 'stone', F, -2.1, 2.1, PEAK - 0.5, PEAK + 1.35, -deep - 0.02, 0.85, PALE, { bottom: true });
  const n = pick(detail, 2, 3, 6, 12),
    a = arch(0, r, foot, foot, r, n).slice(1, -1),
    b = arch(0, r + 1.5, foot, foot, r + 1.5, n).slice(1, -1);
  pane(out, 'glass', F, a, 0.1, DARK);
  if (detail < 2) return;
  reveal(out, 'stone', F, b, a, 0.32, 0.32, PALE);
  if (detail > 2) {
    reveal(out, 'stone', F, b, b, 0, 0.32, PALE);
    reveal(out, 'stone', F, a, a, 0.32, 0.1, SHADE);
    for (const y of [1.2, 2.4, 3.6, 4.8]) flat(out, 'glass', F, -Math.sqrt(r * r - y * y) * 0.98, Math.sqrt(r * r - y * y) * 0.98, foot + y - 0.05, foot + y + 0.05, 0.16, BRONZE);
    for (const u of [-4.4, -3.4, -1, 0, 1, 3.4, 4.4]) flat(out, 'glass', F, u - 0.05, u + 0.05, foot, foot + Math.sqrt(r * r - u * u) * 0.98, 0.15, BRONZE);

  }
  for (const u of [-2.35, 2.35]) stud(out, 'stone', F, u - 0.45, u + 0.45, foot, foot + 5.25, 0.08, 0.4, PALE, { top: detail > 2 });
  stud(out, 'stone', F, -HALF, HALF, foot - 0.9, foot - 0.02, 0, 0.5, PALE, { bottom: detail > 2 });
  for (const s of [-1, 1]) {
    stud(out, 'stone', F, s * (HALF - 1.4) - 1.4, s * (HALF - 1.4) + 1.4, foot, EAVE - 1.1, 0, 0.3, STONE, { top: false });
    stud(out, 'stone', F, s * (HALF - 1.2) - 1.7, s * (HALF - 1.2) + 1.7, EAVE - 1.1, EAVE - 0.3, 0, 0.8, PALE, { bottom: true });
    if (detail > 2) stud(out, 'stone', F, s * (HALF - 1.4) - 1.2, s * (HALF - 1.4) + 1.2, EAVE - 2.6, EAVE - 1.5, 0.3, 0.42, SHADE, { bottom: true });
  }
}

/** The octagonal pavilion of the rotunda, its cross of gabled roofs, the drum and the dome. */
function rotunda(out, detail) {
  extrude(out, 'stone', OCT, detail ? 17 : 19, EAVE - 0.02, STONE, { top: false });
  extrude(out, 'stone', OCT, -1.6, 18, STONE, { top: false });
  cap(out, 'roof', OCT, EAVE - 0.03, ROOF);
  cornice(out, OCT, EAVE - 1.2, EAVE, 0.75, Math.min(detail, 2), { closed: true });
  if (detail > 1) string(out, OCT, 24, 0.6, 0.4, PALE, true);
  // Upper south bay behind the portico, standing on its side walls.
  const zS = 46.7;
  block(out, 'stone', AX - HALF, 41, AX + HALF, zS, 20.4, EAVE - 0.02, STONE, { bottom: true, top: false });
  cornice(out, [[AX - HALF, 41.6], [AX - HALF, zS - 0.3]], EAVE - 1.2, EAVE, 0.75, Math.min(detail, 2));
  cornice(out, [[AX + HALF, zS - 0.3], [AX + HALF, 41.6]], EAVE - 1.2, EAVE, 0.75, Math.min(detail, 2));
  const deep = 1.3;
  const gables = [
    [facade([AX, zS], [1, 0]), zS],
    [facade([AX, 4.5], [-1, 0]), 0],
    [facade([-20.4, 23.55], [0, 1]), 0],
    [facade([17.1, 23.2], [0, -1]), 0],
  ];
  for (const [F] of gables) gable(out, F, detail, deep);
  // Roofs of the cross.
  const bar = [[-HALF, EAVE - 0.1], [0, PEAK - 0.1], [HALF, EAVE - 0.1]];
  ridge(out, 'roof', bar.map(([x, y]) => [x + AX, y]), 4.6, zS - 0.1, ROOF, { front: false, back: false });
  for (const [xa, xb] of [[-20.3, 17]]) {
    const z = (u) => 23.4 + u;
    for (const s of [-1, 1]) face(out, 'roof', [[xa, EAVE - 0.1, z(s * HALF)], [xa, PEAK - 0.1, z(0)], [xb, PEAK - 0.1, z(0)], [xb, EAVE - 0.1, z(s * HALF)]], UP, ROOF);
  }
  const n = pick(detail, 10, 18, 32, 56);
  const L = (list, slot, color, top = false) => lathe(out, slot, DOME, list.map(([y, r]) => [y, r, r]), n, color, { capTop: top });
  if (detail < 2) {
    L(detail ? [[31.5, 12.2], [40.4, 12.2], [40.6, 13.3], [41.4, 13.3], [41.5, 12.5], [43.4, 11.4]] : [[31.5, 12.4], [41, 13.1], [43.4, 11.4]], 'stone', STONE);
    const c = [];
    for (const i of range(detail ? 6 : 4)) {
      const k = i / (detail ? 5 : 3),
        r = 11.2 - 7.9 * k;
      c.push([43.4 + 6.9 * Math.sqrt(Math.max(0, 1 - (r * r) / (11.2 * 11.2))) * 1.045, r]);
    }
    L(c, 'dome', TILE);
    return L([[50.2, 3.3], [50.9, 3.3]], 'roof', GREY, true);
  }
  L([[31.5, 12.2], [38.2, 12.2]], 'stone', STONE);
  L([[38.2, 12.3], [39.8, 12.3], [39.9, 12.7], [40.2, 12.8], [40.4, 13.3], [40.9, 13.45], [41, 12.7], [42.2, 12.7], [42.3, 12.9], [42.5, 12.9], [42.55, 12.1], [43.1, 12.1], [43.15, 11.6], [43.7, 11.6], [43.75, 11.2]], 'stone', PALE);
  if (detail > 2) for (const i of range(48)) stud(out, 'stone', tangent(DOME, 12.28, i * 7.5), -0.32, 0.32, 38.4, 39.7, -0.05, 0.12, STONE, { top: false });
  const m = detail > 2 ? 12 : 7,
    R = 11.2;
  const yOf = (r) => 43.7 + 6.75 * ((Math.sqrt(15.2 * 15.2 - r * r) - Math.sqrt(15.2 * 15.2 - R * R)) / (Math.sqrt(15.2 * 15.2 - 3.2 * 3.2) - Math.sqrt(15.2 * 15.2 - R * R)));
  for (const i of range(m)) {
    const a = R - ((R - 3.2) * i) / m,
      b = R - ((R - 3.2) * (i + 1)) / m;
    L([[yOf(a) + (detail > 2 ? 0.06 : 0), a + (detail > 2 ? 0.05 : 0)], [yOf(b), b]], 'dome', i % 2 ? TILE : TILE2);
  }
  L([[50.3, 3.7], [50.6, 3.7], [50.65, 3.35], [51, 3.35], [51.05, 2.9]], 'roof', GREY);
  L([[51, 2.95], [51.3, 0.01]], 'glass', SKY);
}

/** The portico: six Corinthian columns, entablature, the wall behind with its doors, steps down to Madison Drive. */
function portico(out, detail) {
  const x0 = AX + 0.5 - 13,
    x1 = AX + 0.5 + 13,
    z1 = 49,
    F0 = 7.1;
  const mid = (x0 + x1) / 2;
  // The Mall wing projects beyond the rotunda. Seat the entrance on its outer wall.
  const W = facade([mid, S[3]], [1, 0]);
  block(out, 'stone', x0 + 0.6, 41, x1 - 0.6, z1 - 0.7, 20.4, 22.4, STONE, { bottom: true, top: false });
  cornice(out, [[x0 + 0.6, 43.7], [x0 + 0.6, z1 - 0.7], [x1 - 0.6, z1 - 0.7], [x1 - 0.6, 43.7]], 22.35, 24, 1.3, detail, { topIn: 0.1, step: 0.95 });
  quad4(out, 'roof', [x0 + 0.5, 24, z1 - 0.6], [x1 - 0.5, 24, z1 - 0.6], [x1 - 0.5, 24.05, 43], [x0 + 0.5, 24.05, 43], ROOF);
  const at = [-10.1, -6.2, -2.2, 2.2, 6.2, 10.1];
  // Floor, side walls, plinths.
  block(out, 'stone', x0, 41, x1, 50.6, -1.6, F0, BASE, {});
  if (detail === 0) {
    for (const u of at) block(out, 'stone', mid + u - 0.75, 47, mid + u + 0.75, 48.3, F0, 20.4, PALE, { top: false });
    flat(out, 'glass', W, -8, 8, F0, 19, 0.15, DARK);
    block(out, 'stone', x0 + 1, 50.6, x1 - 1, 57, -1.6, 4.6, BASE);
    return;
  }
  for (const s of [-1, 1]) block(out, 'stone', mid + s * 11.6 - 0.9, 41, mid + s * 11.6 + 0.9, 46.3, F0, 20.4, STONE, { top: false });
  for (const u of at) column(out, [mid + u, 47.5], 0.82, F0, 20.4, detail, { color: PALE, tip: PALE, slot: 'stone', cap: 1.9 });
  for (const u of [-4.2, 0, 4.2]) {
    flat(out, 'glass', W, u - 1.5, u + 1.5, F0, 19.2, 0.12, DARK);
    if (detail > 1) {
      stud(out, 'stone', W, u - 2.05, u - 1.45, F0, 19.6, 0, 0.5, STONE, { top: true });
      stud(out, 'stone', W, u + 1.45, u + 2.05, F0, 19.6, 0, 0.5, STONE, { top: true });
      stud(out, 'glass', W, u - 1.45, u + 1.45, 10.6, 11.1, 0.1, 0.4, BRONZE, { bottom: true });
    }
  }
  if (detail === 1) {
    block(out, 'stone', x0 + 2.4, 50.6, x1 - 2.4, 53.5, -1.6, 5.4, SHADE);
    block(out, 'stone', x0 - 8, 53.5, x1 + 8, 58.5, -1.6, 3.6, SHADE);
    return;
  }
  const G = facade([mid, 50.6], [1, 0]),
    k = detail > 2 ? 1 : 2;
  stairs(out, 'stone', G, -8.6, 8.6, 5.2, F0, 0, 3.6, 12 / k, STEP);
  block(out, 'stone', x0 - 8, 50.6 + 3.55, x1 + 8, 56.4, -1.6, 5.2, STEP);
  for (const s of [-1, 1]) {
    const c = mid + s * 10.75;
    block(out, 'stone', c - 2.15, 50.55, c + 2.15, 54.4, -1.6, 7.6, STONE);
    // The planted terraces beside the steps.
    const a = mid + s * 12.9,
      b = mid + s * 21;
    block(out, 'stone', Math.min(a, b), 50.6, Math.max(a, b), 54.3, -1.6, 6.7, STONE);
  }
  const H = facade([mid, 56.4], [1, 0]);
  stairs(out, 'stone', H, -18, 18, 2.4, 5.2, 0, 5.6, 16 / k, STEP);
  for (const s of [-1, 1]) block(out, 'stone', mid + s * 19.5 - 1.5, 56.35, mid + s * 19.5 + 1.5, 61.6, -1.6, 5.6, STONE);
}

function build(out, detail) {
  south(out, detail);
  north(out, detail);
  ranges(out, detail);
  courts(out, detail);
  wing(out, [-138.7, -42.2, -86, 13.7], [-124.5, -30, -79.3, 0], -1, detail);
  wing(out, [82.2, -44.2, 135, 13], [72.5, -32, 119.5, -1], 1, detail);
  rotunda(out, detail);
  portico(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'dome', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
