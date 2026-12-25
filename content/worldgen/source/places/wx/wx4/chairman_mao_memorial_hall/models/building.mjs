/**
 * The Chairman Mao Memorial Hall in the south of Tiananmen Square (1977): a square hall in a colonnade of 44 square
 * granite piers under a broad eave of glazed tile, a smaller storey with carved panels and a second eave over it, on
 * two platforms faced with dark red granite and railed with white marble. Broad stairs climb to the north and the
 * south front, narrow ones to the east and the west.
 *
 * Frame (footprint.json): the origin is the middle of the colonnade; +Z runs north to the square, +X west. The four
 * fronts are alike but for the plaque and the doors north and south, so one front is drawn and turned. Pier lines
 * and platforms follow the mapped parts. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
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
/**
 * Stone courses as dark joints on a wall: long bed joints and staggered upright ones. `gaps` are openings
 * [u, half, low, spring] (round heads) the lines stop at.
 */
function courses(out, F, a, b, y, Y, detail, { slot = 'stone', color, h = 0.6, w = 1.9, t = 0.09, d = 0.03, gaps = [], seed = 0 } = {}) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((Y - y) / (detail > 2 ? h : h * 2.4)));
  const runs = (v) => {
    let free = [[a, b]];
    for (const [u, half, low, spring] of gaps) {
      if (v < low || v > spring + half) continue;
      const e = (v < spring ? half : Math.sqrt(half * half - (v - spring) * (v - spring))) + 0.02;
      free = free.flatMap(([p, q]) => [[p, Math.min(q, u - e)], [Math.max(p, u + e), q]]).filter(([p, q]) => q - p > 0.15);
    }
    return free;
  };
  for (const i of range(n)) {
    const v = y + ((Y - y) * i) / n,
      top = v + (Y - y) / n;
    if (i) for (const [p, q] of runs(v)) flat(out, slot, F, p, q, v - t / 2, v + t / 2, d, color);
    if (detail < 3) continue;
    const m = Math.floor((b - a) / w);
    for (const k of range(m)) {
      const u = a + ((k + 0.5 + (((i * 7 + k * 5 + seed) % 11) / 11 - 0.5) * 0.8) * (b - a)) / m;
      const clear = (at) => runs(at).some(([p, q]) => u > p + 0.1 && u < q - 0.1);
      if (clear(v + 0.02) && clear(top - 0.02)) flat(out, slot, F, u - t / 2, u + t / 2, v, top, d, color);
    }
  }
}
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.45 },
  marble: { slot: 'trim', graph: 'stone_limestone', roughness: 0.7 },
  red: { slot: 'foundation', graph: 'stone_granite', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const STONE = rgb('c2bab0'),
  PIER = rgb('cbc4ba'),
  SHADE = rgb('a29a90'),
  SOFFIT = rgb('b9b2a8'),
  CREAM = rgb('d8ccb0'),
  CARVED = rgb('b2a88f');
const TILE = rgb('b45a2e'),
  RIB = rgb('934422'),
  CORNER = rgb('9c4c2a'),
  DECK = rgb('9a958c');
const MARBLE = rgb('e4e1d9'),
  GAP = rgb('9d9890');
const RED = rgb('5f2c2b'),
  STEP = rgb('b3ada4'),
  PAVE = rgb('aba59c');
const PANE = rgb('30485a'),
  BAR = rgb('5a6d78'),
  BRONZE = rgb('3b3128'),
  GOLD = rgb('c39a3c');

const LOW = 2.3,
  TOP = 4;
const LINE = 37.6, // pier line
  WALL = 32.3, // the hall inside the colonnade and the storey over it
  PIERS = [-LINE, -31.4, -24.75, -18, -11.2, -4.4, 4.4, 11.2, 18, 24.75, 31.4, LINE];
const CAPITAL = 21.5,
  EAVE = 25.1,
  ATTIC = 30.4,
  RIDGE = 33.6;

/** A bar standing free on a wall line: front, back, ends, top and underside. */
function bar(out, slot, F, a, b, y, Y, d0, d1, color, { top = true, bottom = true } = {}) {
  stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom, top });
  face(out, slot, [F.P(a, y, d0), F.P(b, y, d0), F.P(b, Y, d0), F.P(a, Y, d0)], out3(F, -1), color);
}

/** One of the two eaves: soffit leaning out, the tall band of tile, raised corners. */
function eave(out, half, reach, y, foot, Y, detail, ribs) {
  const plan = outwardRing(rect(-half, -half, half, half));
  const lip = reach - 0.15;
  if (detail === 0) sweep(out, 'tile', plan, [[0, y, SOFFIT, 'stone'], [reach, foot, SOFFIT, 'stone'], [reach, Y, TILE]], TILE);
  else sweep(out, 'tile', plan, [[0, y, SOFFIT, 'stone'], [lip - 0.35, foot - 0.12, SOFFIT, 'stone'], [lip - 0.35, foot, TILE], [reach, foot, TILE], [reach - 0.1, Y - 0.25, TILE], [reach + 0.05, Y - 0.25, TILE], [reach + 0.05, Y, TILE], [reach - 0.6, Y, TILE], [reach - 0.6, Y - 0.4, TILE]], TILE);
  cap(out, 'stone', offset(plan, detail ? reach - 0.6 : reach), detail ? Y - 0.4 : Y, DECK);
  if (detail === 0) return;
  const r = half + reach;
  for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const [a, b] = [x * (r + 0.12), x * (r - 1.1)],
      [c, d] = [z * (r + 0.12), z * (r - 1.1)];
    block(out, 'tile', Math.min(a, b), Math.min(c, d), Math.max(a, b), Math.max(c, d), foot - 0.05, Y + 0.45, CORNER, { bottom: detail > 1 });
  }
  if (detail < 2) return;
  for (const F of sides(0, 0, r - 0.05)) {
    flat(out, 'tile', F, -r + 1.2, r - 1.2, foot + 0.85, foot + 0.97, 0.05, RIB);
    if (detail < 3) continue;
    const n = ribs;
    for (const i of range(n)) {
      const u = -r + 1.2 + ((2 * r - 2.4) * (i + 0.5)) / n;
      flat(out, 'tile', F, u - 0.07, u + 0.07, foot + 0.02, Y - 0.27, 0.04, RIB);
    }
  }
}

/** A wreath of a flower between two sprays, in low relief. */
function wreath(out, F, u, y, h, w, d, detail) {
  if (detail < 3) {
    flat(out, 'stone', F, u - w * 0.55, u + w * 0.55, y - h * 0.4, y + h * 0.4, d, CARVED);
    return;
  }
  hoop(out, 'stone', F, u, y, h * 0.36, h * 0.36, h * 0.13, d + 0.06, 10, CARVED);
  pane(out, 'stone', F, ring(u, y, h * 0.16, h * 0.16, 8), d + 0.04, CARVED);
  for (const s of [-1, 1])
    for (const k of range(3)) {
      const p = u + s * (h * 0.52 + k * ((w * 0.86 - h * 0.5) / 3)),
        q = p + s * ((w * 0.86 - h * 0.5) / 3) * 0.8,
        t = h * (0.36 - k * 0.07);
      face(out, 'stone', [F.P(p, y - t * 0.3, d + 0.05), F.P(q, y - t, d + 0.05), F.P(q, y + t, d + 0.05), F.P(p, y + t * 0.3, d + 0.05)], out3(F), CARVED);
    }
}

/** One front of the hall. `main` fronts carry the plaque and the doors. */
function front(out, F, main, detail) {
  // Piers: each front has eleven, the corner after the last belongs to the next front.
  for (const i of range(11)) {
    const [x, , z] = F.P(PIERS[i], 0, 0),
      w = pick(detail, 1, 0.95, 0.85, 0.85);
    block(out, 'stone', x - w, z - w, x + w, z + w, TOP, CAPITAL, PIER, { top: false });
    if (detail === 3) block(out, 'stone', x - w - 0.1, z - w - 0.1, x + w + 0.1, z + w + 0.1, CAPITAL - 0.95, CAPITAL - 0.3, SHADE, { bottom: true });
    if (detail > 1) block(out, 'stone', x - w - 0.12, z - w - 0.12, x + w + 0.12, z + w + 0.12, TOP - 0.02, TOP + 0.35, PIER);
  }
  // Between the piers: a beam and a ceramic panel over it, daylight at the panel's sides.
  if (detail > 0)
    for (const i of range(11)) {
      const [a, b] = [PIERS[i] + 0.8, PIERS[i + 1] - 0.8],
        mid = i === 5;
      if (detail === 1) {
        bar(out, 'stone', F, a, b, 17.3, CAPITAL, -0.35, 0.3, STONE, { top: false });
        flat(out, 'stone', F, a + 0.7, b - 0.7, 18.3, 20.6, 0.42, mid && main ? MARBLE : CREAM);
        continue;
      }
      bar(out, 'stone', F, a, b, 17.3, 18.1, -0.35, 0.35, PIER);
      const side = mid && main ? 0.05 : 0.62;
      const slot = mid && main ? 'marble' : 'stone',
        color = mid && main ? MARBLE : CREAM;
      bar(out, slot, F, a + side, b - side, 18.05, 20.75, -0.2, 0.28, color, { bottom: false });
      if (mid && main) {
        // The six golden characters are left as plain marks.
        for (const k of range(6)) flat(out, 'glass', F, -2.75 + k * 0.98, -2.1 + k * 0.98, 19.05, 19.85, 0.34, GOLD);
      } else wreath(out, F, (a + b) / 2, 19.4, 1.7, (b - a) / 2 - 0.8, 0.31, detail);
      bar(out, 'stone', F, a, b, 20.75, CAPITAL, -0.5, 0.5, SHADE, { top: false });
    }
  // The wall of the hall: glass between broad piers of stone, doors in the middle three of the main fronts.
  const W = facade(F.P(0, 0, WALL - LINE).filter((_, i) => i !== 1), F.along);
  for (const i of range(7)) {
    const u = (PIERS[i + 2] + PIERS[i + 3]) / 2,
      w = i === 3 ? 3.05 : 2.05;
    if (detail === 0) {
      flat(out, 'glass', W, u - w, u + w, TOP, 20.4, 0.12, PANE);
      continue;
    }
    flat(out, 'glass', W, u - w, u + w, TOP + 0.02, 20.4, detail === 1 ? 0.12 : 0.06, PANE);
    if (detail < 2) continue;
    const m = i === 3 ? 4 : 3;
    for (const k of range(m + 1)) flat(out, 'glass', W, u - w + (2 * w * k) / m - 0.08, u - w + (2 * w * k) / m + 0.08, TOP, 20.4, 0.14, BAR);
    for (const k of range(detail === 3 ? 8 : 4)) {
      const y = TOP + (16.4 * (k + 1)) / (detail === 3 ? 8 : 4);
      flat(out, 'glass', W, u - w, u + w, y - 0.08, y + 0.08, 0.15, BAR);
    }
    for (const s of [-1, 1]) stud(out, 'stone', W, u + s * (w + 0.3) - 0.25, u + s * (w + 0.3) + 0.25, TOP, 20.9, 0, 0.4, PIER, { top: false });
    if (main && Math.abs(i - 3) < 2) {
      // Bronze doors in a carved frame.
      stud(out, 'glass', W, u - w, u + w, TOP, 8.6, 0, 0.32, BRONZE);
      flat(out, 'glass', W, u - w * 0.62, u + w * 0.62, TOP + 0.02, 7.5, 0.38, PANE);
      if (detail === 3) {
        for (const k of [-1, 0, 1]) flat(out, 'glass', W, u + k * w * 0.31 - 0.07, u + k * w * 0.31 + 0.07, TOP + 0.02, 7.5, 0.44, BRONZE);
        for (const s of [-1, 1]) for (const k of range(4)) flat(out, 'glass', W, u + s * w * 0.8 - 0.22, u + s * w * 0.8 + 0.22, TOP + 0.45 + k, TOP + 1.05 + k, 0.36, GOLD);
      }
    }
  }
  if (detail === 3) for (const s of [-1, 1]) courses(out, W, Math.min(s * 25.6, s * WALL), Math.max(s * 25.6, s * WALL), TOP + 0.2, 21, detail, { color: SHADE, h: 1.4, w: 2.3, t: 0.06, d: 0.04 });
  // The upper storey: pilasters over the piers, carved panels between them.
  if (detail === 0) return;
  for (const i of range(10)) {
    const u = Math.max(-WALL + 0.45, Math.min(WALL - 0.45, PIERS[i + 1]));
    if (detail === 1) flat(out, 'stone', W, u - 0.6, u + 0.6, EAVE - 0.5, ATTIC, 0.14, PIER);
    else stud(out, 'stone', W, u - 0.55, u + 0.55, EAVE - 0.5, ATTIC + 0.05, 0, 0.35, PIER, { top: false, ends: true });
    if (detail === 3) stud(out, 'stone', W, u - 0.4, u + 0.4, ATTIC - 0.75, ATTIC + 0.1, 0.3, 0.95, SHADE, { bottom: true });
    if (i < 9 && detail > 1) {
      const v = PIERS[i + 2];
      const c = (Math.max(u, -WALL) + Math.min(v, WALL)) / 2,
        w = (v - PIERS[i + 1]) / 2 - 0.95;
      flat(out, 'stone', W, c - w, c + w, 26, ATTIC - 0.6, 0.06, SHADE);
      wreath(out, W, c, 28, 2.6, w * 0.92, 0.1, detail);
    }
  }
}

/** A platform's plan with the notches of the side stairs. */
function platform(hx, hz, notch) {
  const z = [[-17.7, -9.6], [12.6, 20.4]];
  const right = z.flatMap(([a, b]) => [[hx, a], [hx - notch, a], [hx - notch, b], [hx, b]]);
  const left = right.map(([x, v]) => [-x, v]).reverse();
  return outwardRing([[hx, -hz], ...right, [hx, hz], [-hx, hz], ...left, [-hx, -hz]]);
}

function base(out, detail) {
  if (detail === 0) {
    block(out, 'red', -52.75, -52.75, 52.75, 52.75, -1.2, LOW, RED, { topSlot: 'stone', topColor: PAVE });
    block(out, 'red', -48.9, -44.7, 48.9, 44.7, LOW, TOP, RED, { topSlot: 'stone', topColor: PAVE });
    return;
  }
  const lower = platform(52.75, 52.75, 3.9),
    upper = platform(48.9, 44.7, 4.4);
  for (const [plan, y, Y] of [[lower, -1.2, LOW], [upper, LOW, TOP]]) {
    extrude(out, 'red', plan, y, Y - 0.3, RED, { top: false });
    sweep(out, 'marble', plan, [[0.0, Y - 0.32], [0.18, Y - 0.3], [0.18, Y], [0, Y]], MARBLE);
    cap(out, 'stone', plan, Y, PAVE);
  }
  // Railings, open at the stairs.
  const rails = (hx, hz, gate) => {
    const runs = [];
    for (const s of [-1, 1]) {
      const g = gate + 0.2;
      const quarter = [[g, hz], [hx, hz], [hx, 20.7]];
      runs.push(quarter.map(([x, z]) => [s * x, z]), [[s * hx, 12.3], [s * hx, -9.3]], [[s * hx, -18], [s * hx, -hz], [s * g, -hz]]);
    }
    return runs;
  };
  const thick = 0.35;
  for (const [hx, hz, gate, y] of [[52.4, 52.4, 15, LOW], [48.55, 44.35, 10.4, TOP]])
    for (const run of rails(hx, hz, gate))
      for (const i of range(run.length - 1)) {
        const F = wallFace(run[i], run[i + 1]);
        const [L, h] = [F.length, 1.05];
        // Turned so that the rail looks outward.
        const c = F.P(L / 2, 0, 0),
          G = c[0] * F.normal[0] + c[2] * F.normal[1] > 0 ? F : wallFace(run[i + 1], run[i]);
        if (detail === 1) {
          bar(out, 'marble', G, 0, L, y, y + h, -thick, 0, MARBLE, { bottom: false });
          continue;
        }
        bar(out, 'marble', G, 0, L, y + h - 0.28, y + h, -thick, 0, MARBLE);
        bar(out, 'marble', G, 0, L, y - 0.02, y + 0.5, -thick, 0, MARBLE, { bottom: false });
        const n = Math.max(1, Math.round(L / (detail === 3 ? 2.1 : 4.2)));
        for (const k of range(n + 1)) {
          const u = Math.min(L - 0.18, Math.max(0.18, (L * k) / n));
          bar(out, 'marble', G, u - 0.2, u + 0.2, y - 0.01, y + h + 0.32, -thick - 0.05, 0.06, MARBLE, { bottom: false });
          if (detail === 3 && k < n) bar(out, 'marble', G, u + L / n / 2 - 0.16, u + L / n / 2 + 0.16, y + 0.45, y + h - 0.25, -thick + 0.05, -0.05, GAP, { bottom: false, top: false });
        }
      }
}

/** The stairs: broad ones before the north and south fronts in two flights, narrow ones in the notches. */
function flights(out, detail) {
  for (const s of [1, -1]) {
    const n = pick(detail, 1, 4, 8, 16);
    for (const [w, y, Y, d0, d1] of [[15.1, 0, LOW, 52.75, 62], [10.5, LOW, TOP, 44.7, 50]]) {
      const F = facade([0, 0], [s, 0]);
      if (detail === 0) {
        face(out, 'stone', [F.P(-w, Y, d0), F.P(w, Y, d0), F.P(w, y, d1), F.P(-w, y, d1)], UP, STEP);
        continue;
      }
      const m = Y - y < 2 ? Math.max(2, Math.round(n * 0.75)) : n;
      stairs(out, 'stone', F, -w, w, y, Y, d0, d1, m, STEP);
      if (detail < 2) continue;
      // Cheeks and the two carved slabs beside the middle way.
      for (const u of [-w - 0.3, w + 0.3]) ramp(out, 'marble', F, u - 0.35, u + 0.35, y, Y + 0.35, d0 - 0.2, d1 + 0.3, MARBLE);
      if (Y === LOW) for (const u of [-5.4, 5.4]) ramp(out, 'marble', F, u - 0.95, u + 0.95, y, Y + 0.12, d0, d1 - 0.4, MARBLE);
      if (detail === 3)
        for (const u of [-w - 0.3, w + 0.3])
          for (const k of [0.1, 0.5, 0.9]) {
            const [x, , z] = F.P(u, 0, d0 + (d1 - d0) * k),
              v = Y + 0.35 - (Y - y) * k;
            block(out, 'marble', x - 0.2, z - 0.2, x + 0.2, z + 0.2, v - 0.4, v + 1, MARBLE);
          }
    }
    // In the notches of the platforms, east and west.
    if (detail === 0) continue;
    for (const [a, b] of [[-17.7, -9.6], [12.6, 20.4]]) {
      const F = facade([0, 0], [0, -s]);
      const [u, v] = s > 0 ? [-b, -a] : [a, b];
      const k = pick(detail, 1, 3, 6, 12);
      stairs(out, 'stone', F, u, v, 0, LOW, 48.85, 52.75, k, STEP);
      stairs(out, 'stone', F, u, v, LOW, TOP, 44.5, 48.85, k, STEP);
    }
  }
}

/** A sloping slab standing on a stair. */
function ramp(out, slot, F, a, b, y, Y, d0, d1, color) {
  const [p, q, r, s] = [F.P(a, Y, d0), F.P(b, Y, d0), F.P(b, y + 0.35, d1), F.P(a, y + 0.35, d1)];
  face(out, slot, [p, q, r, s], [F.normal[0] * 0.3, 1, F.normal[1] * 0.3], color);
  const low = y - 1.2;
  face(out, slot, [s, r, F.P(b, low, d1), F.P(a, low, d1)], out3(F), color);
  for (const [u, k] of [[a, -1], [b, 1]]) face(out, slot, [F.P(u, low, d0), F.P(u, Y, d0), F.P(u, y + 0.35, d1), F.P(u, low, d1)], [F.along[0] * k, 0, F.along[1] * k], color);
}

/**
 * The bare plinths of the four groups of figures, which are left out as works in copyright: two stepped ones, 15 m
 * long, before the north gate and two short ones in two tiers before the south gate.
 */
function plinths(out, detail) {
  const tier = (x0, z0, x1, z1, y, Y) => {
    block(out, 'stone', x0, z0, x1, z1, y, detail > 1 ? Y - 0.16 : Y, PIER, { top: detail < 2 });
    if (detail > 1) block(out, 'stone', x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1, Y - 0.16, Y, STONE, { bottom: detail > 2 });
  };
  for (const [a, b] of [[-42.5, -37.8], [42.2, 46.9]]) {
    tier(a, 122.2, b, 127.2, -1.2, 2.3);
    tier(a + 0.1, 115.6, b - 0.1, 122.1, -1.2, 1.5);
    tier(a + 0.2, 112.1, b - 0.2, 115.5, -1.2, 0.9);
  }
  for (const [a, b] of [[-19, -13.2], [17.3, 23.1]]) {
    tier(a, -121.4, b, -111, -1.2, 0.8);
    tier(a + 1.3, -120, b - 1.3, -112.4, 0.7, 2.1);
  }
}

function build(out, detail) {
  plinths(out, detail);
  base(out, detail);
  flights(out, detail);
  // The hall and the storey over the colonnade are one block.
  extrude(out, 'stone', outwardRing(rect(-WALL, -WALL, WALL, WALL)), TOP - 0.02, ATTIC, STONE, { top: false });
  sides(0, 0, LINE).forEach((F, i) => front(out, F, i % 2 === 0, detail));
  // Ceiling of the colonnade over an architrave.
  const outer = outwardRing(rect(-38.5, -38.5, 38.5, 38.5));
  if (detail > 1) {
    const inner = outwardRing(rect(-36.7, -36.7, 36.7, 36.7));
    sweep(out, 'stone', inner.slice().reverse(), [[0, CAPITAL - 0.02], [0, CAPITAL + 0.6]], STONE);
    cap(out, 'stone', outer, CAPITAL, PIER, { holes: [inner.slice().reverse()], down: true });
    cap(out, 'stone', inner, CAPITAL + 0.6, SOFFIT, { holes: [outwardRing(rect(-WALL, -WALL, WALL, WALL)).slice().reverse()], down: true });
  } else cap(out, 'stone', outer, CAPITAL, SOFFIT, { holes: [outwardRing(rect(-WALL, -WALL, WALL, WALL)).slice().reverse()], down: true });
  eave(out, 38.5, 3, CAPITAL, 22.55, EAVE, detail, 88);
  eave(out, WALL, 2.6, ATTIC, 31.05, RIDGE, detail, 74);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'marble', 'tile', 'red', 'glass'] });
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
