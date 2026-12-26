/**
 * Mausoleum of Ruhollah Khomeini, south of Tehran (begun 1989, enlarged and re-clad 2010-2022): a square hall
 * under crossing barrel vaults with the gilded main dome over the tomb, a tent-shaped roof in each quarter and four
 * gilded minarets set pinwheel fashion round it; tall portals on the two courts; side halls under shallow blue domes;
 * four corner pavilions with turquoise domes; and long two-storey ranges of arcades round the outer courts.
 *
 * Frame (footprint.json): the middle of the dome is the origin, +Z runs southeast along the axis of the courts, +X
 * northeast. Y = 0 is the paving of the courts. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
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
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  tile: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.4 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.34, metallic: 0.4 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const STONE = rgb('d5c8b1'),
  PALE = rgb('e3dac8'),
  SHADE = rgb('b5a68d'),
  ROOF = rgb('c3bcae'),
  TENT = rgb('ded7c8'),
  VAULT = rgb('d4cfc3'),
  TURQ = rgb('3f9c9c'),
  TURQ_2 = rgb('58aeac'),
  BLUE = rgb('4182a4'),
  DEEP = rgb('2f5f86'),
  GOLD = rgb('dcb862'),
  GOLD_2 = rgb('c8a04c'),
  BUFF = rgb('dfc382'),
  BAND = rgb('c3a88f'),
  DARK = rgb('3d3a37'),
  GLASS = rgb('4a5558');
const FOOT = -3.5;

/** The minarets, the four pavilions [x, z, half-width, dome x, dome z, radius] and the two shallow domes. */
const MINARETS = [[18.2, -69.1], [59, 43.1], [-76.2, -21.9], [-27.1, 76.7]];
const PAVILIONS = [
  [72, -189.6, 20, 68.2, -193.5, 10.8],
  [-91.6, -189.2, 19.4, -92.3, -190.5, 10.4],
  [75.4, 158.6, 19.2, 72.6, 157, 10.6],
  [-89.6, 159.2, 19.6, -90.4, 155.3, 10.4],
];
/** The two-storey ranges round the outer courts. */
const RANGES = [
  [[-106.3, -315], [-106.3, -210.3], [-69, -210.3], [-68.5, -276.5], [-27, -277.4], [-27.7, -315.9]],
  [[11.6, -317.2], [11.6, -280.6], [51.8, -280.6], [57, -214.4], [92.5, -214.2], [92.6, -317.4]],
  [[59.7, 181.2], [59.6, 252.4], [18.4, 252.4], [19.2, 291.5], [98.6, 290.8], [101.2, 249.3], [95.8, 180.8]],
  [[-108.4, 178.6], [-103.6, 292.3], [-26.2, 292.4], [-26.8, 251.8], [-65.3, 253.2], [-65.7, 179.8]],
];

/** One arched bay on a wall: a dark pointed opening, framed up close. */
function bay(out, F, u, half, low, spring, rise, detail, { color = PALE, dark = GLASS, d = 0, frame = 0.35, deep = 0.3 } = {}) {
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, spring + rise * 0.6, d + 0.12, dark);
  const o = arch(u, half, low, spring, rise, detail === 3 ? 3 : 2);
  pane(out, 'glass', F, o, d + 0.06, dark);
  if (detail < 3) return;
  const w = arch(u, half + frame, low, spring, rise + frame, 3);
  reveal(out, 'stone', F, w, o, d + deep, d + deep, color);
  reveal(out, 'stone', F, o, o, d + deep, d + 0.06, SHADE);
  reveal(out, 'stone', F, w, w, d, d + deep, color);
}

/** A two-storey range: a frame of piers and floors before open loggias; `F` is one wall. */
function loggia(out, F, H, detail) {
  const L = F.length;
  if (L < 5) return;
  const n = Math.max(1, Math.round(L / 6.4)),
    w = L / n;
  if (detail === 0) return;
  if (detail === 1) {
    flat(out, 'glass', F, 0.8, L - 0.8, 1, 5, 0.14, SHADE);
    flat(out, 'glass', F, 0.8, L - 0.8, 7.6, 12.2, 0.14, SHADE);
    return;
  }
  for (const i of range(n)) {
    const u = w * (i + 0.5),
      h = w / 2 - 0.55;
    flat(out, 'stone', F, u - h, u + h, 7.7, 12.4, 0.08, SHADE);
    flat(out, 'glass', F, u - h, u + h, 0.3, 5.2, 0.08, i % 5 === 2 ? DARK : GLASS);
    if (detail === 3) {
      for (const s of [-1, 1]) flat(out, 'glass', F, u + s * h * 0.45 - 0.55, u + s * h * 0.45 + 0.55, 8.5, 11, 0.14, GLASS);
      stud(out, 'stone', F, u - h, u + h, 7.6, 8.35, 0.08, 0.5, STONE);
      flat(out, 'stone', F, u - h, u + h, 3.9, 4.15, 0.16, STONE);
    }
  }
  for (const i of range(n + 1)) {
    const u = Math.min(L - 0.55, Math.max(0.55, w * i));
    if (detail === 3) stud(out, 'stone', F, u - 0.55, u + 0.55, 0, H - 2, 0, 0.85, PALE, { top: false });
    else flat(out, 'stone', F, u - 0.55, u + 0.55, 0, H - 2, 0.3, PALE);
  }
  stud(out, 'stone', F, 0, L, 5.2, 7.6, 0, 0.7, STONE, { bottom: detail === 3, ends: false });
  stud(out, 'stone', F, 0, L, 12.4, H + 0.6, 0, 1, PALE, { bottom: detail === 3, ends: false });
}
/** Walls and roof over a plan ring, with a parapet. */
function mass(out, plan, H, detail, color, roof = ROOF) {
  const p = outwardRing(plan);
  const path = p;
  if (detail < 2) sweep(out, 'stone', path, [[0, FOOT], [0, H]], color);
  else sweep(out, 'stone', path, [[0, FOOT], [0, H + 0.6], [-0.7, H + 0.6], [-0.7, H - 0.2]], color);
  cap(out, 'stone', detail < 2 ? path : offset(path, -0.65), detail < 2 ? H : H - 0.2, roof);
  return p.map((a, i) => wallFace(a, p[(i + 1) % p.length]));
}

/** An onion dome on a drum. `k` scales the profile: [height, radius] in units of the radius. */
const ONION = [[0, 0.955], [0.17, 1.01], [0.36, 1.03], [0.62, 0.96], [0.86, 0.78], [1.06, 0.54], [1.2, 0.3], [1.31, 0.09]];
function onion(out, slot, at, r, y, h, detail, n, color, second = color) {
  const p = pick(detail, n > 8 ? [0, 3, 5, 7] : [0, 4, 7], [0, 2, 4, 5, 7], ONION.map((_, i) => i), ONION.map((_, i) => i));
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [ONION[p[i]], ONION[p[i + 1]]];
    lathe(out, slot, at, [[y + (a[0] / 1.31) * h, a[1] * r, a[1] * r], [y + (b[0] / 1.31) * h, b[1] * r, b[1] * r]], n, detail > 1 && i === 1 ? second : color, { capTop: i + 2 === p.length });
  }
}
/** Stacked balls on a rod. */
function finial(out, [x, z], y, h, r, detail, n = 6) {
  if (detail === 0 && h < 6) return;
  const layers = detail < 2 ? [[y, r * 0.6, r * 0.6], [y + h, r * 0.12, r * 0.12]] : [[0, 0.7], [0.08, 0.35], [0.16, 1], [0.25, 0.4], [0.34, 0.8], [0.42, 0.3], [0.5, 0.55], [0.57, 0.2], [1, 0.12]].map(([a, b]) => [y + a * h, b * r, b * r]);
  lathe(out, 'gold', [x, z], layers, detail < 2 ? 4 : n, GOLD);
}
/** A ring of dark arched windows round a drum. */
function lights(out, at, r, y, Y, n, half, detail, dark = GLASS) {
  for (const i of range(n)) {
    const F = tangent(at, r, (360 * (i + 0.5)) / n);
    if (detail < 3) flat(out, 'glass', F, -half, half, y, Y, 0.1, dark);
    else pane(out, 'glass', F, arch(0, half, y, Y - half * 1.2, half * 1.2, 2), 0.1, dark);
  }
}

function mainDome(out, detail) {
  const at = [0, -0.5],
    n = pick(detail, 10, 18, 28, 44);
  // Octagonal shoulders from the crossing of the vaults up to the drum.
  lathe(out, 'stone', at, [[17, 21, 21], [26, 19.6, 19.6], [31.2, 16.2, 16.2]], 8, TENT, { rotation: Math.PI / 8, capTop: true });
  if (detail === 0) lathe(out, 'gold', at, [[30, 14, 14], [38.3, 13.9, 13.9]], n, GOLD, { capTop: false });
  else {
    lathe(out, 'stone', at, [[30, 14.7, 14.7], [32.2, 14.7, 14.7], [32.6, 14.1, 14.1]], n, PALE, { capTop: false });
    lathe(out, 'gold', at, [[32.6, 14.1, 14.1], [37.3, 14, 14]], n, GOLD, { capTop: false });
    lathe(out, 'gold', at, [[37.3, 14.35, 14.35], [38.3, 14.35, 14.35]], n, GOLD_2, { capTop: true, capBottom: detail === 3 });
    if (detail === 1) lathe(out, 'glass', at, [[33.6, 14.25, 14.25], [36.4, 14.2, 14.2]], n, DARK, { capTop: false });
    else lights(out, at, 14.08, 33.2, 36.9, detail === 3 ? 48 : 32, detail === 3 ? 0.55 : 0.75, detail, DARK);
  }
  onion(out, 'gold', at, 14.6, 38, 19.8, detail, n, GOLD);
  finial(out, at, 57.6, 12.5, 1.5, detail, 10);
}

function minaret(out, at, detail) {
  const n = pick(detail, 4, 6, 10, 18);
  const g = (slot, layers, color, sides = n, capTop = true) => lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), sides, color, { capTop });
  if (detail === 0) {
    g('gold', [[FOOT, 5], [48, 3.8], [53, 5.9], [60, 5.8]], BUFF);
    g('gold', [[60, 2.6], [91, 0.3]], GOLD);
    return;
  }
  g('stone', [[FOOT, 4.7], [23.6, 4.7]], STONE, detail === 1 ? 6 : 8, false);
  g('stone', [[23.6, 5.1], [25.4, 5.1]], PALE, detail === 1 ? 6 : 8);
  g('gold', [[25.4, 3.75], [43.6, 3.4]], BUFF, n, false);
  g(detail === 1 ? 'gold' : 'tile', [[43.6, 3.42], [45.2, 3.4]], detail === 1 ? BUFF : DEEP, n, false);
  g('gold', [[45.2, 3.38], [47.6, 3.35]], BUFF, n, false);
  if (detail === 1) {
    g('gold', [[47.6, 3.35], [51.8, 5.4], [52.8, 5.4]], GOLD_2);
    g('glass', [[52.8, 3.9], [58.6, 3.9]], SHADE, n, false);
    g('gold', [[58.6, 5.5], [60.2, 5.5]], GOLD);
    lathe(out, 'gold', at, [[58.6, 3.8, 3.8], [58.62, 5.5, 5.5]].reverse(), n, GOLD_2, { capTop: false });
  } else {
    // Three tiers of stalactites under the gallery.
    for (const [y, a, b, h] of detail === 3 ? [[47.6, 3.35, 4, 1.4], [49, 4.05, 4.7, 1.4], [50.4, 4.75, 5.4, 1.4]] : [[47.6, 3.35, 5.4, 4.2]]) {
      lathe(out, 'gold', at, [[y, a, a], [y + h, b, b]], n, y > 48 && y < 50 ? GOLD : GOLD_2, { capTop: false });
    }
    g('gold', [[51.8, 5.45], [52.9, 5.45]], GOLD);
    g('gold', [[52.8, 3.3], [58.8, 3.3]], GOLD_2, n, false);
    const m = 8;
    for (const i of range(m)) {
      const F = tangent(at, 5.05, (360 * i) / m);
      stud(out, 'gold', F, -0.3, 0.3, 52.8, 58.7, -0.5, 0, GOLD, { top: false });
      if (detail < 3) continue;
      const G = tangent(at, 4.66, (360 * (i + 0.5)) / m);
      const half = 1.93;
      const o = arch(0, half - 0.25, 56.1, 56.2, 1.7, detail === 3 ? 3 : 1);
      pierced(out, 'gold', G, -half, half, 56.1, 58.7, o, 0.02, GOLD);
      flat(out, 'gold', G, -half, half, 52.9, 54, 0.05, GOLD_2);
    }
    g('gold', [[58.6, 5.2], [58.9, 5.75], [59.5, 5.75]], GOLD);
    lathe(out, 'gold', at, [[58.6, 3.2, 3.2], [58.6001, 5.25, 5.25]].reverse(), n, GOLD_2, { capTop: false });
    // The railing round the top.
    lathe(out, 'gold', at, [[59.5, 5.5, 5.5], [60.6, 5.5, 5.5]], n, GOLD_2, { capTop: false });
    lathe(out, 'gold', at, [[60.6, 5.3, 5.3], [59.5, 5.3, 5.3]], n, GOLD_2, { capTop: false });
    lathe(out, 'gold', at, [[60.6, 5.5, 5.5], [60.6001, 5.3, 5.3]], n, GOLD, { capTop: false });
  }
  const top = [[59.4, 2.5], [72.6, 1.9], [73.6, 2.1], [75, 2.45], [76.6, 1.7], [78, 0.75], [79.4, 0.55], [80.4, 1.1], [81.2, 1.1], [82.2, 0.4], [91, 0.16]];
  g('gold', detail === 1 ? top.filter((_, i) => i !== 2 && i !== 5 && i !== 6 && i !== 8) : top, GOLD, pick(detail, 4, 5, 6, 12));
  if (detail === 3) {
    const F = facade(at, [1, 0]);
    hoop(out, 'gold', F, 0, 88.6, 0.6, 0.75, 0.25, 0.1, 12, GOLD, -0.1);
    const B = facade(at, [-1, 0]);
    hoop(out, 'gold', B, 0, 88.6, 0.6, 0.75, 0.25, 0.1, 12, GOLD, -0.1);
  }
}

/** A half-barrel over an arm of the hall along X or Z. */
function barrel(out, axis, c, half, a, b, y, Y, detail) {
  const n = pick(detail, 4, 8, 12, 20);
  const p = bowed(half, Y - y, n).map(([u, h]) => [c + u, y + h]);
  const P = (u, h, t) => (axis === 'z' ? [u, h, t] : [t, h, u]);
  for (let i = 0; i < n; i++) face(out, 'stone', [P(...p[i], a), P(...p[i], b), P(...p[i + 1], b), P(...p[i + 1], a)], P((p[i][0] + p[i + 1][0]) / 2 - c, half * 0.6, 0).map((v, k) => (k === (axis === 'z' ? 2 : 0) ? 0 : v)), VAULT);
  for (const [t, s] of [[a, Math.sign(a - b)], [b, Math.sign(b - a)]]) face(out, 'stone', p.map(([u, h]) => P(u, h, t)), axis === 'z' ? [0, 0, s] : [s, 0, 0], PALE);
  if (detail < 3) return;
  // Ribs over the vault.
  const m = Math.round(Math.abs(b - a) / 7);
  for (const k of range(m + 1)) {
    const t = a + ((b - a) * k) / m,
      w = 0.35 * Math.sign(b - a);
    for (let i = 0; i < n; i++) {
      const up = (q) => [q[0] + (q[0] - c) * 0.012, q[1] + 0.12];
      face(out, 'stone', [P(...up(p[i]), t - w), P(...up(p[i]), t + w), P(...up(p[i + 1]), t + w), P(...up(p[i + 1]), t - w)], UP, SHADE);
    }
  }
}

/** The tall portal of a court: an inscribed frame round a deep pointed niche. `s` = the way it looks along Z. */
function pishtaq(out, x, z, half, s, detail) {
  const H = 25.4;
  const F = facade([x, z], [s, 0]);
  const back = -9;
  if (detail === 0) return fbox(out, 'stone', F, -half, half, FOOT, H, back, 0, STONE);
  const w = 7.6,
    n = pick(detail, 1, 2, 4, 8);
  const hole = arch(0, w, 0, 9.4, 8.4, n);
  fbox(out, 'stone', F, -half, half, FOOT, 0.02, back, 0, STONE);
  pierced(out, 'stone', F, -half, half, 0, H, hole, 0, PALE);
  reveal(out, 'stone', F, hole, hole.map(([u, y]) => [u * 0.9, y]), 0, -4.5, STONE);
  pane(out, 'stone', F, hole.map(([u, y]) => [u * 0.92, y + 0.02]), -4.4, STONE);
  for (const q of [-1, 1]) face(out, 'stone', [F.P(q * half, 0, 0), F.P(q * half, H, 0), F.P(q * half, H, back), F.P(q * half, 0, back)], [q * s, 0, 0], STONE);
  face(out, 'stone', [F.P(-half, 0, back), F.P(half, 0, back), F.P(half, H, back), F.P(-half, H, back)], [0, 0, -s], STONE);
  face(out, 'stone', [F.P(-half, H, 0), F.P(half, H, 0), F.P(half, H, back), F.P(-half, H, back)], UP, ROOF);
  // Inscription bands of the frame.
  const t = 0.09;
  const o = half - 1.6;
  for (const q of [-1, 1]) flat(out, 'stone', F, q > 0 ? o - 1.5 : -o, q > 0 ? o : -o + 1.5, 1.2, H - 1.4, t, BAND);
  flat(out, 'stone', F, -o + 1.5, o - 1.5, H - 2.9, H - 1.4, t, BAND);
  // Doors and a window in the back of the niche.
  bay(out, F, 0, 2.1, 0.1, 3.4, 2, detail, { d: -4.35 });
  for (const q of [-1, 1]) bay(out, F, q * 4.5, 1.2, 0.1, 2.8, 1.3, detail, { d: -4.35 });
  if (detail < 2) return;
  bay(out, F, 0, 1.5, 7.4, 9.4, 1.6, detail, { d: -4.35, dark: TURQ });
  const m = arch(0, w + 0.9, 0, 9.4, 9.3, n);
  reveal(out, 'stone', F, m, hole, 0.12, 0.12, BAND);
  if (detail === 3) {
    stud(out, 'stone', F, -half - 0.1, half + 0.1, H - 0.9, H + 0.5, -0.4, 0.5, PALE, { bottom: true });
    for (const q of [-1, 1]) {
      stud(out, 'stone', F, q * (o - 1.9) - 0.2, q * (o - 1.9) + 0.2, 0, H - 3.3, 0, 0.3, STONE);
      stud(out, 'stone', F, q * (half - 0.7) - 0.6, q * (half - 0.7) + 0.6, 0, H - 0.9, 0, 0.35, STONE, { top: false });
    }
  }
}

function hall(out, detail) {
  mass(out, rect(-68.5, -64.5, 61.5, 68), 19, detail, STONE);
  barrel(out, 'z', -2, 15.6, -82, 85, 17.8, 27, detail);
  barrel(out, 'x', 0, 15.6, -70, 62.5, 17.8, 27, detail);
  if (detail) {
    block(out, 'stone', -17.8, -82, 13.8, -64, FOOT, 18, STONE, { top: false });
    block(out, 'stone', -17.8, 67.5, 13.8, 85, FOOT, 18, STONE, { top: false });
  }
  // A tent roof in each quarter.
  const tent = pick(detail, [[18.6, 12.5], [26, 5], [37.2, 0.8]], [[18.6, 14], [21.6, 9.4], [26.5, 5.2], [37.2, 0.8]], [[18.4, 14.5], [19.8, 11.9], [22, 9.1], [25, 6.5], [28.4, 4.3], [32, 2.5], [35.2, 1.35], [37.2, 0.9]], [[18.4, 14.5], [19.8, 11.9], [22, 9.1], [25, 6.5], [28.4, 4.3], [32, 2.5], [35.2, 1.35], [37.2, 0.9]]);
  for (const x of [-43.5, 37.8]) for (const z of [-40, 41.8]) lathe(out, 'stone', [x, z], tent.map(([y, r]) => [y, r, r]), pick(detail, 5, 9, 14, 24), TENT);
  if (detail === 0) return;
  // Pointed windows along the open walls.
  const walls = [
    [facade([61.5, -24], [0, -1]), 40],
    [facade([61.5, 68], [0, -1]), 52],
    [facade([-68.5, -64.5], [0, 1]), 40],
    [facade([-68.5, 30], [0, 1]), 38],
  ];
  for (const [F, L] of walls) {
    const n = Math.round(L / 7);
    for (const i of range(n)) bay(out, F, ((i + 0.5) * L) / n, 1.5, 1.2, 9, 2.6, detail);
    if (detail > 1) flat(out, 'stone', F, 0.5, L - 0.5, 15, 16.2, 0.1, BAND);
  }
}

/** The arcaded wings that enclose the two inner courts. */
function courts(out, detail) {
  const H = 13.6,
    wing = 11.6;
  const bars = [
    [rect(-75.5, -88, -17.7, -77), H],
    [rect(12.1, -88, 67.6, -77), H],
    [rect(-73.6, 78.2, -15.9, 88), H],
    [rect(7.5, 78.2, 68.6, 88), H],
    [[[-76, -158], [-75.6, -87.8], [-65.2, -87.8], [-67.8, -164]], wing],
    [rect(58.6, -151.5, 67.8, -87.8), wing],
    [[[-73.8, 87.8], [-76.4, 140.4], [-66.2, 140.8], [-65.2, 87.8]], wing],
    [[[59, 87.8], [58.5, 138.9], [68, 139.2], [68.4, 87.8]], wing],
  ];
  for (const [plan, h] of bars) {
    const all = mass(out, plan, h, detail, STONE);
    if (detail === 0) continue;
    for (const F of all) {
      if (F.length < 7) continue;
      const n = Math.round(F.length / 5.2),
        w = F.length / n;
      for (const i of range(n)) {
        const u = w * (i + 0.5);
        // Nothing on the back walls, close to the hall.
        if (Math.abs(F.P(u, 0, 0)[2]) < 79 && F.length > 50) continue;
        if (detail === 1) {
          if (i % 2 === 0) flat(out, 'glass', F, u - w * 0.36, u + w * 0.36, 0.6, 7.4, 0.12, GLASS);
          continue;
        }
        bay(out, F, u, w * 0.36, 0.2, 4.9, 2.3, detail);
        if (h > 12) bay(out, F, u, w * 0.2, 9, 10.4, 1, detail, { frame: 0.2, deep: 0.2 });
      }
      if (detail > 1) flat(out, 'stone', F, 0.4, F.length - 0.4, h - 1.7, h - 0.8, 0.1, BAND);
    }
  }
}

function pavilion(out, [x, z, half, dx, dz, r], detail) {
  const all = mass(out, rect(x - half, z - half, x + half, z + half), 18, detail, STONE);
  const h = Math.min(half - 2, r + 4.5);
  if (detail) block(out, 'stone', dx - h, dz - h, dx + h, dz + h, 17.7, 24, PALE, { topColor: ROOF });
  const at = [dx, dz],
    n = pick(detail, 6, 10, 16, 28);
  if (detail < 2) lathe(out, 'tile', at, [[detail ? 23.8 : 17.8, r * 0.97, r * 0.97], [28.4, r * 0.97, r * 0.97]], n, detail ? TURQ_2 : TURQ, { capTop: false });
  else {
    lathe(out, 'stone', at, [[23.8, r * 1.02, r * 1.02], [25, r * 1.02, r * 1.02]], n, PALE);
    lathe(out, 'tile', at, [[24.9, r * 0.97, r * 0.97], [28.4, r * 0.97, r * 0.97]], n, TURQ_2, { capTop: false });
    // A lattice of pale and dark lozenges round the drum.
    const m = detail === 3 ? 28 : 16;
    for (const i of range(m)) {
      const F = tangent(at, r * 0.97 * Math.cos(Math.PI / n), (360 * (i + 0.5)) / m);
      const w = (r * Math.PI * 0.94) / m;
      const d = 0.17;
      pane(out, 'tile', F, [[-w * 0.9, 26.65], [0, 28], [w * 0.9, 26.65], [0, 25.3]], d, i % 2 ? PALE : DEEP);
    }
  }
  onion(out, 'tile', at, r, 28.4, r * 1.3, detail, n, TURQ, detail > 1 ? TURQ_2 : TURQ);
  finial(out, at, 28.2 + r * 1.3, 4, 0.8, detail);
  if (detail === 0) return;
  for (const F of all) {
    const m = 6,
      w = F.length / m;
    if (detail === 1) {
      flat(out, 'glass', F, 1, F.length - 1, 1, 6, 0.14, SHADE);
      continue;
    }
    for (const i of range(m)) {
      bay(out, F, w * (i + 0.5), w * 0.33, 0.3, 5, 2.4, detail);
      bay(out, F, w * (i + 0.5), w * 0.24, 10.4, 12.9, 1.6, detail);
    }
    flat(out, 'stone', F, 0.5, F.length - 0.5, 15.6, 16.8, 0.1, BAND);
  }
}

/** The side halls under shallow blue domes, and the gatehouse on the southeast. */
function sideHalls(out, detail) {
  const low = (at, r, y, rise, color) => {
    const n = pick(detail, 8, 14, 22, 36),
      R = (r * r + rise * rise) / (2 * rise);
    const k = pick(detail, 1, 3, 5, 7);
    const layers = range(k + 1).map((i) => {
      const q = r * (1 - i / (k + (detail ? 0.25 : 0.5)));
      return [y + Math.sqrt(R * R - q * q) - (R - rise), q, q];
    });
    if (detail) lathe(out, 'stone', at, [[y - 1.6, r + 0.6, r + 0.6], [y + 0.05, r + 0.6, r + 0.6]], n, PALE);
    lathe(out, 'tile', at, layers, n, color);
  };
  const ne = [[61.2, 14.9], [75.3, 14.8], [75.3, 24.5], [94.8, 24.5], [95, 30.3], [116.4, 30.8], [116.4, 24.5], [137.4, 24.5], [137.4, 28.6], [151.8, 28.6], [152.4, -20.5], [144.6, -30.6], [137, -30.6], [137, -25.3], [107, -25.3], [105.9, -31.3], [94, -31.3], [93.8, -25.3], [75, -25.3], [75, -22.8], [61.2, -22.8]];
  const sw = [[-72, -14.3], [-79.3, -14.3], [-80.8, -23], [-137.5, -21.4], [-137.5, -14], [-145.6, -14], [-146, -21.4], [-141.8, -21.6], [-142, -26.6], [-164, -26], [-164.4, -21], [-159.6, -21], [-159.6, -14.4], [-161.8, -13.6], [-161.3, 18.6], [-164.2, 18.6], [-164.1, 25.4], [-138.4, 25.8], [-138.3, 30.6], [-107, 27.8], [-101, 28.7], [-72, 28.9]];
  for (const [plan, at, r, rise] of [
    [ne, [100.7, -0.5], 17.2, 5.6],
    [sw, [-102.8, 2], 11.1, 4],
  ]) {
    const all = mass(out, detail ? plan : [plan[0], plan[1], ...plan.filter((_, i) => i > 1 && i % 5 === 3), plan.at(-1)], 16.4, detail, STONE);
    low(at, r, 17.7, rise, BLUE);
    if (detail === 0) continue;
    for (const F of all) {
      if (F.length < 9) continue;
      const n = Math.round(F.length / 5.6),
        w = F.length / n;
      for (const i of range(n)) {
        if (detail === 1 && i % 2) continue;
        bay(out, F, w * (i + 0.5), w * 0.27, 1, 8.4, 2.2, detail);
      }
      if (detail > 1) flat(out, 'stone', F, 0.4, F.length - 0.4, 14, 15, 0.1, BAND);
    }
  }
  const gate = mass(out, rect(-22.6, 248.6, 16, 291.4), 14.4, detail, STONE);
  const at = [-4.2, 267.9];
  lathe(out, 'tile', at, [[14, 7.4, 7.4], [17.6, 7.4, 7.4]], pick(detail, 6, 9, 14, 22), detail ? TURQ_2 : TURQ, { capTop: false });
  onion(out, 'tile', at, 7.7, 17.6, 10, detail, pick(detail, 6, 9, 14, 22), TURQ, detail > 1 ? TURQ_2 : TURQ);
  finial(out, at, 27.4, 3.2, 0.7, detail);
  if (detail === 0) return;
  for (const F of gate) {
    const n = 7,
      w = F.length / n;
    for (const i of range(n)) bay(out, F, w * (i + 0.5), w * (i === 3 ? 0.42 : 0.3), 0.3, i === 3 ? 6.4 : 5, i === 3 ? 3.4 : 2.2, detail);
  }
}

function ranges(out, detail) {
  const H = 14;
  for (const plan of RANGES) {
    const all = mass(out, plan, H, detail, STONE);
    for (const F of all) loggia(out, F, H, detail);
  }
  if (detail < 2) return;
  // Long rooflights and plant on the flat roofs.
  for (const [x0, z0, x1, z1] of [[-92, -300, -40, -292], [-92, -286, -84, -220], [26, -302, 78, -294], [72, -288, 80, -224], [73, 192, 81, 256], [32, 268, 80, 276], [-90, 192, -82, 256], [-86, 268, -38, 276]]) {
    block(out, 'stone', x0, z0, x1, z1, H - 0.4, H + 2.2, PALE, { topSlot: 'tile', topColor: rgb('8aa3a2') });
  }
}

function build(out, detail) {
  hall(out, detail);
  mainDome(out, detail);
  for (const at of MINARETS) minaret(out, at, detail);
  pishtaq(out, -2.8, -88.8, 15.2, -1, detail);
  pishtaq(out, -4.2, 92.6, 12, 1, detail);
  courts(out, detail);
  for (const p of PAVILIONS) pavilion(out, p, detail);
  sideHalls(out, detail);
  ranges(out, detail);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'gold', 'tile', 'glass'] });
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
