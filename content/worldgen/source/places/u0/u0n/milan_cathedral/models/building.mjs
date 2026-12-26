/**
 * Milan Cathedral, the Duomo di Milano: begun 1386, its west front finished 1805-1813, the last spires in the
 * twentieth century. Five aisles stepping up to the marble roof terraces, a three-aisled transept, the
 * polygonal apse with its three giant windows, 135 statue-topped spires, the openwork gablets (falconature)
 * along every wall head, and the octagonal tiburio under its lantern, spire and gilded Madonnina.
 *
 * Frame (footprint.json): origin under the tiburio, +Z runs to the west front on the Piazza del Duomo, +X is
 * the south side, -Z the apse. Plan from the mapped outline and parts; the stepped section and the tiburio from
 * Banister Fletcher's measured plate; the west front measured on a straight-on photograph; 108.5 m to the top
 * of the Madonnina as published. y = 0 is the pavement. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_marble', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  lace: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 }, // openwork: single sheets, their backs drawn by outward()
  slab: { slot: 'roof', graph: 'stone_marble', roughness: 0.92 },
  gilt: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.4 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

// Candoglia marble: white, pink and grey blocks, browner where the rain does not reach.
const MARBLE = rgb('f4eadd'),
  ROSY = rgb('f2e2d5'),
  CREAM = rgb('f6eddf'),
  PEARL = rgb('ebe4da');
const TRIM = rgb('f6eee2'),
  AGED = rgb('dfd2c0'),
  SHADE = rgb('b5a795'),
  DARK = rgb('85796a'),
  FOOT = rgb('dcd2c3');
const SLAB = rgb('e8e2d7'),
  SEAM = rgb('b9b1a4'),
  STEP = rgb('c4bdb1');
const GLASS = rgb('35373b'),
  VOID = rgb('2c2a27'),
  BRONZE = rgb('46483d'),
  GOLD = rgb('e2a930');
const TINTS = [MARBLE, ROSY, CREAM, PEARL];

// The section: wall lines and roof heights, from Fletcher's plate.
const OUTER = 30.6, // the outer aisle's wall
  INNER = 20.2, // the inner aisle's
  NAVE = 10.4; // the nave's
const EAVE = 24.2, // head of the outer aisle walls
  UPPER = 31.6, // head of the transept's and apse's walls
  CLERE = 46.6, // head of the nave's
  RIDGE = 49;
const FRONT = 99,
  ARM = 40.8, // the transept's end wall
  DEEP = 21.3; // and its side walls
const PIERS = [86.4, 76.9, 67.25, 57.65, 48.05, 38.45, 29];
const W = facade([0, FRONT], [1, 0]);

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const block = (out, slot, x0, z0, x1, z1, y, Y, color) =>
  abox(out, slot, [Math.min(x0, x1), y, Math.min(z0, z1)], [Math.max(x0, x1), Y, Math.max(z0, z1)], color, { bottom: false });
/** A box growing out of a wall: front, ends, top and underside, but no back against the wall. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = true, top = true } = {}) {
  const Q = F.P;
  quad4(out, slot, Q(a, y, d1), Q(b, y, d1), Q(b, Y, d1), Q(a, Y, d1), color);
  quad4(out, slot, Q(a, y, d0), Q(a, y, d1), Q(a, Y, d1), Q(a, Y, d0), color);
  quad4(out, slot, Q(b, y, d1), Q(b, y, d0), Q(b, Y, d0), Q(b, Y, d1), color);
  if (top) quad4(out, slot, Q(a, Y, d1), Q(b, Y, d1), Q(b, Y, d0), Q(a, Y, d0), color);
  if (bottom) quad4(out, slot, Q(a, y, d0), Q(b, y, d0), Q(b, y, d1), Q(a, y, d1), color);
}
const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
const lid = (out, slot, ring, y, color) => fan(out, slot, ring.map(([x, z]) => [x, y, z]), color);
/** The wall between two points of a plan, seen from outside (the plan runs counterclockwise from above). */
function along(a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { L, ...facade(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]) };
}
/** The wall facing east (e = 1) or west (e = -1) at x = e * X; `at(z)` is its u. */
const sideOf = (e, X) => ({ ...facade([e * X, 0], [0, -e]), at: (z) => -e * z });

/** Moves a path outward by `d` metres, mitring its corners. */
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
      const a = rings[k][i],
        b = rings[k][j],
        c = rings[k + 1][j],
        e = rings[k + 1][i];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}

function arch(u, half, low, spring, steps) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** A wall panel with an arched hole through it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  flat(out, slot, F, u0, left, y0, y1, d, color);
  flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
const oval = (u, y, r, R, n) =>
  Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * 2 * Math.PI), y + R * Math.sin((i / n) * 2 * Math.PI)]);
/** A wall of revolution with alternating radii: fluting, or the leaves of a capital. */
function starred(out, slot, [cx, cz], layers, sides, color) {
  const at = ([y, r, dip = 0, turn = 0], i) => {
    const a = (i / sides) * 2 * Math.PI,
      q = r - ((i + turn) % 2 ? dip : 0);
    return [cx + q * Math.cos(a), y, cz + q * Math.sin(a)];
  };
  for (let j = 0; j + 1 < layers.length; j++)
    for (let i = 0; i < sides; i++)
      quad4(out, slot, at(layers[j], i), at(layers[j + 1], i), at(layers[j + 1], i + 1), at(layers[j], i + 1), layers[j + 1][4] ?? color);
}

/** A standing figure of height h; `arms` are hand positions as [across, up, out] in parts of h. */
function figure(out, slot, F, u, d, y, h, detail, color, { fat = 1, arms = [], seat = false, plain = false, far = false } = {}) {
  const [x, , z] = F.P(u, 0, d);
  const r = h * 0.13 * fat;
  const along = Math.abs(F.P(1, 0, 0)[0] - F.P(0, 0, 0)[0]) > 0.5;
  const ring = (k, a, b) => [y + h * k, ...(along ? [r * a, r * b] : [r * b, r * a])];
  const shape = seat
    ? [ring(0, 1.7, 1.6), ring(0.4, 1.6, 1.7), ring(0.5, 1.1, 1.0), ring(0.75, 1.35, 0.9), ring(0.82, 0.5, 0.5), ring(0.9, 0.75, 0.75), ring(1, 0.2, 0.2)]
    : [ring(0, 1.25, 1.1), ring(0.45, 1, 0.9), ring(0.58, 0.8, 0.7), ring(0.78, 1.25, 0.8), ring(0.84, 0.4, 0.4), ring(0.92, 0.6, 0.65), ring(1, 0.15, 0.15)];
  if (plain && detail === 3) return void lathe(out, slot, [x, z], [shape[0], shape[3], shape[4], shape[5], shape[6]], 5, color);
  lathe(out, slot, [x, z], detail === 3 ? shape : [shape[0], shape[3], shape[6]], detail === 3 ? 6 : 4, color);
  if (detail < 3 && !far) return;
  for (const [a, b, c] of arms) {
    const e = Math.sign(a) || 1;
    beam(out, slot, F.P(u + e * r * 0.95, y + h * 0.75, d), F.P(u + a * h, y + b * h, d + c * h), h * 0.065, h * 0.065, color);
  }
}

/** A stone balustrade between two points; `rail` is its height. */
function balustrade(out, F, a, b, y, Y, d, detail, { color = PALE, step = 0.7, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, 'trim', F, a, b, y, Y, d - thick, d, color);
  fbox(out, 'trim', F, a, b, y - 0.02, y + 0.2, d - thick, d, color);
  fbox(out, 'trim', F, a, b, Y - 0.2, Y, d - thick - 0.03, d + 0.03, color, { bottom: true });
  const n = Math.max(2, Math.round((b - a) / (detail === 3 ? step : step * 4)));
  const w = (detail === 3 ? 0.2 : 0.3) * ((b - a) / n);
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    flat(out, 'trim', F, u - w, u + w, y + 0.18, Y - 0.18, d - thick * 0.3, color);
    quad4(out, 'trim', F.P(u + w, y + 0.18, d - thick * 0.7), F.P(u - w, y + 0.18, d - thick * 0.7), F.P(u - w, Y - 0.18, d - thick * 0.7), F.P(u + w, Y - 0.18, d - thick * 0.7), color);
  }
}

const both = (draw) => [1, -1].forEach(draw);
/** A wall between two plan points of the south half, or its mirror image on the north half. */
const wall = (e, a, b) => (e > 0 ? along(a, b) : along([-b[0], b[1]], [-a[0], a[1]]));
const gothic = (u, half, low, spring, rise, steps) => [
  [u - half, low],
  ...pointedArch(half, rise, steps).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];
/** A raised frame between an opening's outline and a larger one. */
function framed(out, slot, F, inner, outer, d0, d1, color, { back = d0, edge = true } = {}) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...inner[i], d1), F.P(...inner[i + 1], d1), F.P(...outer[i + 1], d1), F.P(...outer[i], d1), color);
  if (back < d1) reveal(out, slot, F, inner, inner, d1, back, SHADE);
  if (edge) reveal(out, slot, F, outer, outer, d0, d1, color);
}
/** A prism of the given section (counterclockwise from its front), closed at both ends. */
function prism(out, section, at, from, to, tints) {
  const n = section.length;
  const front = section.map(([u, y]) => at(u, y, to)),
    rear = section.map(([u, y]) => at(u, y, from));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (section[i][1] < -1 && section[j][1] < -1) continue;
    const roof = Math.abs(section[i][0] - section[j][0]) > 0.5;
    quad4(out, roof ? 'slab' : 'stone', front[j], front[i], rear[i], rear[j], roof ? SLAB : tints);
  }
}

// ------------------------------------------------------------------------------------ pieces
/** A closed tube through rings of [y, corner radius, side radius, lift of the sides, colour?]: square where both agree. */
function tube(out, slot, [x, z], turn, rings, color) {
  const at = ([y, c, s, lift = 0], i) => {
    const a = turn + (i * Math.PI) / 4,
      r = i % 2 ? c : s;
    return [x + r * Math.cos(a), y + (i % 2 ? 0 : lift), z + r * Math.sin(a)];
  };
  const square = ([, c, s, lift = 0]) => !lift && Math.abs(c - s * Math.SQRT2) < 0.02;
  for (let k = 0; k + 1 < rings.length; k++) {
    const [p, q] = [rings[k], rings[k + 1]];
    const tint = q[4] ?? color;
    if (square(p) && square(q)) for (let i = 1; i < 8; i += 2) quad4(out, slot, at(p, i), at(q, i), at(q, i + 2), at(p, i + 2), tint);
    else
      for (let i = 0; i < 8; i++) {
        tri(out, slot, at(p, i), at(q, i), at(q, i + 1), tint);
        tri(out, slot, at(p, i), at(q, i + 1), at(p, i + 1), tint);
      }
  }
}
/** A small standing figure: robe, shoulders, head. */
function statue(out, F, u, d, y, h, color, { fat = 1, slot = 'trim', small = false } = {}) {
  const [x, , z] = F.P(u, 0, d);
  const r = h * 0.17 * fat;
  const head = small ? [[y + h, r * 0.4, r * 0.4]] : [[y + h * 0.83, r * 0.42, r * 0.42], [y + h, r * 0.5, r * 0.5]];
  lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h * 0.77, r * 1.15, r * 1.15], ...head], 4, color, { capBottom: false, rotation: Math.PI / 4 + Math.atan2(F.along[1], F.along[0]) });
}
/** One statue-topped spire: shaft, gablet crown, upper shaft, crocketed needle, figure. */
function guglia(out, x, z, y, Y, half, detail, { plain = false, turn = 0, color = AGED, root = y - 1.6 } = {}) {
  const r = half * 1.14;
  const man = Math.min(2.4, (Y - y) * 0.15),
    tip = Y - man,
    c = [x, z];
  const at = (k) => y + (tip - y) * k;
  const sq = (k, m) => [at(k), m * r * Math.SQRT2, m * r];
  const base = [root, r * Math.SQRT2, r];
  if (detail < 2) {
    const ring = ([h, a]) => [0, 1, 2, 3].map((i) => [x + a * Math.cos(turn + ((i + 0.5) * Math.PI) / 2), h, z + a * Math.sin(turn + ((i + 0.5) * Math.PI) / 2)]);
    const [A, B] = [ring([root, r * 1.4]), ring([at(0.45), r * 1.3])];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(out, 'trim', A[i], B[i], B[j], A[j], color);
      tri(out, 'trim', B[i], [x, Y, z], B[j], TRIM);
    }
    return;
  }
  if (detail === 2) {
    const by = (y0, m) => [y0, m * r * Math.SQRT2, m * r];
    tube(out, 'trim', c, turn, [base, sq(0.4, 1.06), sq(0.5, 0.66), by(tip, 0.2), by(Y - 0.2, 0.4)], color);
    quad4(out, 'trim', [x - r * 0.4, Y - 0.2, z + r * 0.4], [x + r * 0.4, Y - 0.2, z + r * 0.4], [x + r * 0.4, Y - 0.2, z - r * 0.4], [x - r * 0.4, Y - 0.2, z - r * 0.4], TRIM);
    return;
  }
  const k = plain ? 0.36 : 0.29;
  const rings = [base, sq(k, 1), [at(k + 0.02), r * 1.62, r * 1.3, (tip - y) * 0.055, TRIM], [at(k + 0.09), r * 0.98, r * 0.78, 0, SHADE]];
  if (!plain) rings.push([at(0.56), r * 0.94, r * 0.665], [at(0.585), r * 1.22, r * 0.95, (tip - y) * 0.045, TRIM], [at(0.66), r * 0.78, r * 0.5, 0, SHADE]);
  rings.push([tip, r * 0.2, r * 0.13]);
  tube(out, 'trim', c, turn, rings, color);
  statue(out, W, x, z - FRONT, tip - 0.1, man + 0.1, TRIM, { fat: 0.72 });
  // The great spires of the front and the towers carry four small ones round their first stage.
  if (half < 0.7) return;
  for (let i = 0; i < 4; i++) {
    const a = turn + ((i + 0.5) * Math.PI) / 2,
      R = r * 1.52;
    const [u, v] = [x + R * Math.cos(a), z + R * Math.sin(a)];
    lathe(out, 'trim', [u, v], [[y - 0.4, 0.27, 0.27], [at(0.2), 0.27, 0.27], [at(0.38), 0.05, 0.05]], 4, TRIM, { capTop: false, capBottom: true, rotation: Math.PI / 4 });
  }
}

/** The falconatura: a parapet of openwork gablets, from (a, y) to (b, Y), `tall` metres high. */
function falcon(out, F, a, b, y, Y, tall, d, detail, { unit = 1.48, low = 0.45, tracery = false } = {}) {
  const at = (u) => y + ((Y - y) * (u - a)) / (b - a);
  const n = Math.max(1, Math.round((b - a) / pick(detail, 9, 5.6, 2.8, unit)));
  const s = (b - a) / n;
  const both2 = (points, color) => fan(out, 'lace', points.map(([u, v]) => F.P(u, v, d)), color);
  if (detail < 3) {
    const k = detail === 1 ? 0.5 : 0.36;
    both2([[a, at(a) - 0.1], [b, at(b) - 0.1], [b, at(b) + tall * k], [a, at(a) + tall * k]], TRIM);
    for (let i = 0; i < n; i++) {
      const u = a + s * i,
        m = u + s / 2;
      both2([[u + s * 0.08, at(u) + tall * k * 0.98], [u + s * 0.92, at(u + s) + tall * k * 0.98], [m, at(m) + tall]], AGED);
    }
    return;
  }
  // A solid foot, posts, gablets with their crockets.
  const p = F.P;
  quad4(out, 'trim', p(a, at(a) - 0.1, d + 0.06), p(b, at(b) - 0.1, d + 0.06), p(b, at(b) + tall * low * 0.45, d + 0.06), p(a, at(a) + tall * low * 0.45, d + 0.06), TRIM);
  quad4(out, 'trim', p(b, at(b) - 0.1, d - 0.22), p(a, at(a) - 0.1, d - 0.22), p(a, at(a) + tall * low * 0.45, d - 0.22), p(b, at(b) + tall * low * 0.45, d - 0.22), AGED);
  quad4(out, 'trim', p(a, at(a) + tall * low * 0.45, d + 0.06), p(b, at(b) + tall * low * 0.45, d + 0.06), p(b, at(b) + tall * low * 0.45, d - 0.22), p(a, at(a) + tall * low * 0.45, d - 0.22), TRIM);
  const w = 0.11;
  for (let i = 0; i < n; i++) {
    const u = a + s * i,
      m = u + s / 2,
      U = u + s;
    const y0 = at(u),
      y1 = at(U),
      top = at(m) + tall * 0.86;
    // Post with its spike, then the two sides of the gablet and the finial.
    both2([[u - w, y0 + tall * low * 0.4], [u + w, y0 + tall * low * 0.4], [u + w, y0 + tall * 0.6], [u, y0 + tall * 0.82], [u - w, y0 + tall * 0.6]], AGED);
    both2([[u + w, y0 + tall * 0.38], [m, top - tall * 0.17], [m, top], [u + w, y0 + tall * 0.55]], TRIM);
    both2([[m, top - tall * 0.17], [U - w, y1 + tall * 0.38], [U - w, y1 + tall * 0.55], [m, top]], TRIM);
    both2([[m - 0.26, top], [m + 0.26, top], [m, top + tall * 0.2]], TRIM);
    if (tracery) {
      const c = (y0 + y1) / 2 + tall * 0.4;
      both2([[u + w, c - 0.12], [U - w, c - 0.12], [U - w, c + 0.12], [u + w, c + 0.12]], AGED);
      both2([[m - 0.09, y0 + tall * low * 0.4], [m + 0.09, y0 + tall * low * 0.4], [m + 0.09, top - tall * 0.1], [m - 0.09, top - tall * 0.1]], AGED);
    }
  }
}

/** A statue on its corbel under a tall canopy. */
function niche(out, F, u, d, y, detail, { man = 2.1, canopy = 2.6, gap = 0.5 } = {}) {
  if (detail < 2) return;
  if (detail === 2) return void stud(out, 'trim', F, u - 0.32, u + 0.32, y, y + man, d, d + 0.45, AGED, { bottom: false });
  const w = man * 0.24;
  const p = F.P;
  tri(out, 'trim', p(u - w, y, d + w * 1.6), p(u, y - w * 2.2, d), p(u + w, y, d + w * 1.6), AGED);
  quad4(out, 'trim', p(u - w, y, d), p(u - w, y, d + w * 1.6), p(u + w, y, d + w * 1.6), p(u + w, y, d), AGED);
  statue(out, F, u, d + w * 0.85, y, man, TRIM, { small: true });
  if (!canopy) return;
  const t = y + man + gap,
    c = w * 0.95;
  stud(out, 'trim', F, u - c, u + c, t, t + canopy * 0.45, d, d + c * 1.7, AGED, { top: false });
  tri(out, 'trim', p(u - c, t + canopy * 0.45, d + c * 1.7), p(u + c, t + canopy * 0.45, d + c * 1.7), p(u, t + canopy, d + 0.05), TRIM);
  tri(out, 'trim', p(u + c, t + canopy * 0.45, d + c * 1.7), p(u + c, t + canopy * 0.45, d), p(u, t + canopy, d + 0.05), AGED);
  tri(out, 'trim', p(u - c, t + canopy * 0.45, d), p(u - c, t + canopy * 0.45, d + c * 1.7), p(u, t + canopy, d + 0.05), AGED);
}

/** The corbel table and coping at a wall's head. */
function headband(out, F, a, b, Y, detail, { proud = 0.32, deep = 1.4 } = {}) {
  fbox(out, 'trim', F, a, b, Y - 0.7, Y, -deep, proud, TRIM, { bottom: true });
  if (detail < 3) return;
  const n = Math.max(1, Math.round((b - a) / 0.95)),
    s = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const m = a + s * (i + 0.5);
    tri(out, 'trim', F.P(m - s * 0.42, Y - 0.72, proud * 0.75), F.P(m, Y - 1.7, 0.06), F.P(m + s * 0.42, Y - 0.72, proud * 0.75), SHADE);
  }
}

/** A traceried window set `deep` into a wall panel (u0..u1, y0..y1): the panel, jambs, glass and stonework. */
function lancet(out, F, u, half, low, spring, rise, panel, detail, { deep = 0.95, lights = 3, color = MARBLE, giant = false, hood = 0.42 } = {}) {
  const [u0, u1, y0, y1] = panel;
  const steps = pick(detail, 1, 1, 3, giant ? 9 : 4);
  const hole = gothic(u, half, low, spring, rise, steps);
  if (detail < 3) {
    pane(out, 'glass', F, hole, 0.1, GLASS);
    if (detail === 1) return;
    const rim = gothic(u, half + 0.45, low, spring, rise + 0.7, steps);
    framed(out, 'trim', F, hole, rim, 0, 0.2, TRIM, { edge: false });
    for (let i = 1; i < lights; i++) {
      const m = u - half + (2 * half * i) / lights;
      flat(out, 'trim', F, m - 0.12, m + 0.12, low, spring + rise * 0.3, 0.17, AGED);
    }
    if (giant) disc(out, F, u, spring + rise * 0.18, half * 0.74, half * 0.6, 0.18, 8, TRIM);
    return;
  }
  pierced(out, 'stone', F, [u0, u1], [y0, y1], hole, 0, color);
  quad4(out, 'stone', F.P(u0, y0, -1.4), F.P(u1, y0, -1.4), F.P(u1, y0, 0), F.P(u0, y0, 0), color);
  reveal(out, 'trim', F, hole, hole, 0.22, -deep, AGED);
  const p = F.P;
  quad4(out, 'trim', p(u - half, low, -deep), p(u - half, low, 0.22), p(u + half, low, 0.22), p(u + half, low, -deep), AGED);
  pane(out, 'glass', F, hole, -deep + 0.02, GLASS);
  const rim = gothic(u, half + hood, low, spring, rise + hood * 1.5, steps);
  framed(out, 'trim', F, hole, rim, 0, 0.22, TRIM, { back: 0.22 });
  const g = -deep + 0.32;
  const bar = (m, a, b, w = 0.09) => {
    flat(out, 'trim', F, m - w, m + w, a, b, g, TRIM);
    quad4(out, 'trim', p(m - w, a, g - 0.25), p(m - w, a, g), p(m - w, b, g), p(m - w, b, g - 0.25), SHADE);
    quad4(out, 'trim', p(m + w, a, g), p(m + w, a, g - 0.25), p(m + w, b, g - 0.25), p(m + w, b, g), SHADE);
  };
  const s = (2 * half) / lights;
  for (let i = 1; i < lights; i++) bar(u - half + s * i, low, spring, giant ? 0.11 : 0.085);
  // Pointed heads to the lights, and the gablets a third of the way up.
  const head = (m, w, y, h) => {
    tri(out, 'trim', p(m - w, y, g), p(m, y + h * 0.72, g), p(m, y + h, g), TRIM);
    tri(out, 'trim', p(m + w, y, g), p(m, y + h, g), p(m, y + h * 0.72, g), TRIM);
  };
  for (let i = 0; i < lights; i++) {
    const m = u - half + s * (i + 0.5);
    head(m, s / 2, spring - s * 0.35, s * 0.95);
    if (!giant || i < 4 || i >= lights - 4) head(m, s / 2, low + (spring - low) * 0.34, s * (giant ? 1.7 : 1.5));
  }
  if (!giant) {
    disc(out, F, u, spring + rise * 0.36, half * 0.52, half * 0.34, g, 8, TRIM);
    return;
  }
  // The great rose: two rings, a hub and curling rays.
  const c = spring + rise * 0.27,
    R = half * 0.86;
  disc(out, F, u, c, R, R * 0.9, g + 0.03, 20, TRIM);
  disc(out, F, u, c, R * 0.3, R * 0.2, g + 0.03, 10, TRIM);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI;
    const q = (r, t) => [u + r * R * Math.cos(a + t), c + r * R * Math.sin(a + t)];
    for (const [r, t, rr, tt] of [[0.28, 0, 0.62, 0.3], [0.62, 0.3, 0.92, 0.12], [0.62, 0.3, 0.92, 0.56]]) {
      const A = q(r, t),
        B = q(rr, tt);
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        k = 0.09;
      const nx = (-(B[1] - A[1]) / L) * k,
        ny = ((B[0] - A[0]) / L) * k;
      quad4(out, 'trim', p(A[0] - nx, A[1] - ny, g), p(B[0] - nx, B[1] - ny, g), p(B[0] + nx, B[1] + ny, g), p(A[0] + nx, A[1] + ny, g), TRIM);
    }
  }
}
/** A flat ring in a facade plane. */
function disc(out, F, u, y, R, r, d, n, color) {
  const A = oval(u, y, R, R, n),
    B = oval(u, y, r, r, n);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, 'trim', F.P(...A[i], d), F.P(...A[j], d), F.P(...B[j], d), F.P(...B[i], d), color);
  }
}

/** Gablets round the head of a pier, `h` high, over the rectangle x0..x1, z0..z1. */
function crown(out, x0, z0, x1, z1, y, h, detail) {
  const c = [(x0 + x1) / 2, y + h * 0.35, (z0 + z1) / 2];
  const ring = rect(Math.min(x0, x1), z0, Math.max(x0, x1), z1);
  for (let i = 0; i < 4; i++) {
    const [ax, az] = ring[i],
      [bx, bz] = ring[(i + 1) % 4];
    const m = [(ax + bx) / 2, y + h, (az + bz) / 2];
    if (detail < 2) {
      tri(out, 'trim', [ax, y, az], [bx, y, bz], [c[0], y + h * 0.8, c[2]], TRIM);
      continue;
    }
    tri(out, 'trim', [ax, y, az], [bx, y, bz], m, TRIM);
    tri(out, 'trim', [bx, y, bz], c, m, AGED);
    tri(out, 'trim', m, c, [ax, y, az], AGED);
  }
}

/** A buttress growing `reach` out of a wall at u, with its statues, canopies, bands and gablets. */
function pier(out, F, u, half, reach, Y, detail, { back = -1.6, low = 4.3, tint = MARBLE, statues = [7.2, 15.4], split = false } = {}) {
  fbox(out, 'stone', F, u - half, u + half, -1.2, Y, back, reach, tint, { bottom: false });
  if (detail < 2) return;
  if (detail === 2) {
    for (const y of [Y - 1, 16]) stud(out, 'trim', F, u - half - 0.15, u + half + 0.15, y, y + 0.6, 0, reach + 0.18, TRIM);
    return;
  }
  // Clustered shafts at the corners, a band half way up and one at the head.
  const w = 0.3,
    q = 0.16;
  for (const e of [-1, 1]) {
    const a = u + e * (half - w * 0.8);
    stud(out, 'trim', F, a - w / 2, a + w / 2, low, Y - 0.6, reach - 0.02, reach + q, TRIM);
  }
  if (split) stud(out, 'trim', F, u - 0.14, u + 0.14, low, Y - 0.6, reach - 0.02, reach + q, SHADE, { bottom: false, top: false });
  for (const y of [Y - 0.75, 15.9]) stud(out, 'trim', F, u - half - 0.2, u + half + 0.2, y, y + 0.5, 0.02, reach + 0.24, TRIM);
  const spots = half > 2 ? [-half * 0.48, half * 0.48] : [0];
  for (const y of statues) for (const k of spots) niche(out, F, u + k, reach, y, 3, { canopy: y > 14 && y < 20 ? 1.9 : 2.9 });
  // A blind gablet under the head.
  for (const k of spots) {
    const g = half > 2 ? half * 0.42 : half * 0.72;
    tri(out, 'trim', F.P(u + k - g, Y - 2.9, reach + 0.09), F.P(u + k + g, Y - 2.9, reach + 0.09), F.P(u + k, Y - 0.95, reach + 0.09), SHADE);
  }
}

// ------------------------------------------------------------------------------------ the body
const section = (outer, eave) => [
  [-outer, -1.2],
  [outer, -1.2],
  [outer, eave],
  [INNER, 26.2],
  [INNER, 31],
  [NAVE, 33.9],
  [NAVE, CLERE],
  [0, RIDGE],
  [-NAVE, CLERE],
  [-NAVE, 33.9],
  [-INNER, 31],
  [-INNER, 26.2],
  [-outer, eave],
];
const across = (deep, eave) => [
  [-deep, -1.2],
  [deep, -1.2],
  [deep, eave],
  [NAVE, 33.9],
  [NAVE, CLERE],
  [0, RIDGE],
  [-NAVE, CLERE],
  [-NAVE, 33.9],
  [-deep, eave],
];

function body(out, detail) {
  const skin = detail === 3 ? 1.1 : 0; // at closeup the walls are panels with real window recesses
  const s = section(OUTER - skin, EAVE - 0.9);
  const zr = -40.1 + skin;
  prism(out, s, (u, y, z) => [u, y, z], zr, FRONT - 0.6, MARBLE);
  endCap(out, s, (u, y) => [u, y, FRONT - 0.6], false);
  endCap(out, s, (u, y) => [u, y, zr], true);
  const t = across(DEEP - skin, UPPER - 0.9);
  const xe = ARM - skin;
  prism(out, t, (u, y, x) => [x, y, -u], -xe, xe, ROSY);
  endCap(out, t, (u, y) => [xe, y, -u], false);
  endCap(out, t, (u, y) => [-xe, y, -u], true);
  // The ambulatory and the choir's many-sided end above it.
  const k = skin * 1.1;
  const low = [[22.6 - k, -36], [22.6 - k, -40.3 + k * 0.4], [9 - k * 0.42, -53.9 + k], [-9 + k * 0.42, -53.9 + k], [-22.6 + k, -40.3 + k * 0.4], [-22.6 + k, -36]];
  const high = [[NAVE, -36], [NAVE, -40.2], [5.6, -47.2], [-5.6, -47.2], [-NAVE, -40.2], [-NAVE, -36]];
  hull(out, low, -1.2, UPPER - 0.9, MARBLE);
  for (let i = 0; i < 5; i++) {
    const j = i + 1;
    const [a, b, c, d] = [low[i], low[j], high[j], high[i]];
    tri(out, 'slab', [a[0], UPPER - 0.9, a[1]], [b[0], UPPER - 0.9, b[1]], [c[0], 33.9, c[1]], SLAB);
    tri(out, 'slab', [a[0], UPPER - 0.9, a[1]], [c[0], 33.9, c[1]], [d[0], 33.9, d[1]], SLAB);
  }
  hull(out, high, 33, CLERE, MARBLE);
  for (let i = 0; i < 6; i++) {
    const a = high[i],
      b = high[(i + 1) % 6];
    tri(out, 'slab', [a[0], CLERE, a[1]], [b[0], CLERE, b[1]], [0, RIDGE, -39.5], SLAB);
  }
  // The chapels at the transept's ends.
  both((e) => {
    const k = skin * 0.93;
    const c = [[ARM - 1.6, 8.4 - k], [ARM - k, 8.4 - k], [44.5 - k, 4.3 - k * 0.45], [44.5 - k, -3.9 + k * 0.45], [ARM - k, -8 + k], [ARM - 1.6, -8 + k]].map(([x, z]) => [e * x, z]);
    const ring = e > 0 ? c : c.reverse();
    hull(out, ring, -1.2, 27, ROSY);
    for (let i = 0; i < 6; i++) {
      const a = ring[i],
        b = ring[(i + 1) % 6];
      tri(out, 'slab', [a[0], 27, a[1]], [b[0], 27, b[1]], [e * (ARM + 0.4), 30, 0.2], SLAB);
    }
  });
}
/** Upright walls round a plan given counterclockwise from above. */
function hull(out, ring, y, Y, color) {
  const area = ring.reduce((a, p, i) => a + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1], 0);
  const r = area > 0 ? ring.slice().reverse() : ring;
  for (let i = 0; i < r.length; i++) {
    const [a, b] = [r[i], r[(i + 1) % r.length]];
    quad4(out, 'stone', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}
/** Closes a stepped section with strips from its middle out. */
function endCap(out, s, at, flip) {
  const right = s.filter(([u]) => u >= 0).slice(1); // from the eave to the ridge
  for (const e of [1, -1])
    for (let i = 0; i + 1 < right.length; i++) {
      const [a, y] = right[i],
        [b, Y] = right[i + 1];
      if (Math.abs(a - b) < 0.01) continue;
      const q = [at(e * b, -1.2), at(e * a, -1.2), at(e * a, y), at(e * b, Y)];
      if ((e > 0) === flip) q.reverse();
      quad4(out, 'stone', ...q, PEARL);
    }
}

/** The mapped outline of the south half with its buttresses, from the corner tower round to the apse. */
const outline = () => {
  const p = [[27.2, 99], [27.2, 100.9], [33.7, 100.9], [33.7, 94.3], [OUTER, 94.3]];
  for (const z of PIERS) p.push([OUTER, z + 1.57], [32.6, z + 1.57], [32.6, z - 1.57], [OUTER, z - 1.57]);
  p.push([OUTER, DEEP], [38.4, DEEP], [38.4, 24.2], [43.4, 24.2], [43.4, 18.5], [ARM, 18.5], [ARM, 11.9], [43.4, 11.9], [43.4, 8.4], [ARM, 8.4]);
  p.push([44.5, 4.3], [44.5, -3.9], [ARM, -8], [43.4, -8], [43.4, -11.5], [ARM, -11.5], [ARM, -18.5], [43.4, -18.5], [43.4, -23.7], [38.4, -23.7], [38.4, -DEEP]);
  p.push([OUTER, -DEEP], [OUTER, -27.1], [32.4, -27.1], [32.4, -30.2], [OUTER, -30.2], [OUTER, -38.1], [32.6, -38.1], [32.6, -42.1], [28.2, -42.1], [28.2, -40.1], [22.6, -40.1], [22.6, -43], [19.9, -43], [10.2, -52.6], [11.5, -53.9], [9.8, -55.6], [7.4, -55.6], [7.4, -53.9]);
  return p;
};
function plinth(out, detail) {
  if (detail < 2) return;
  const half = outline();
  const path = [...half, ...half.slice().reverse().map(([x, z]) => [-x, z])];
  const profile = detail === 3 ? [[-0.2, -1.12], [0.5, -1.12], [0.36, 3.2], [0.62, 3.45], [0.62, 3.9], [0.05, 4.3]] : [[-0.2, -1.12], [0.45, -1.12], [0.45, 3.9], [0.05, 4.3]];
  sweep(out, 'trim', path, profile, FOOT, { closed: false });
  if (detail < 3) return;
  // The corbel table under its moulding, as a dark toothed line.
  for (let i = 0; i + 1 < path.length; i++) {
    const F = along(path[i], path[i + 1]);
    if (F.L < 4) continue;
    const n = Math.round(F.L / 0.8);
    for (let k = 0; k < n; k++) {
      const m = (F.L * (k + 0.5)) / n;
      tri(out, 'trim', F.P(m - 0.3, 3.24, 0.4), F.P(m, 2.6, 0.38), F.P(m + 0.3, 3.24, 0.4), SHADE);
    }
  }
}

/** The outer walls bay by bay (south half; the north mirrors them): ends, wall head, window. */
const BAYS = [
  ...[[94.4, 88], ...PIERS.slice(0, -1).map((z, i) => [z - 1.57, PIERS[i + 1] + 1.57]), [PIERS.at(-1) - 1.57, DEEP]].map(([a, b]) => ({ a: [OUTER, a], b: [OUTER, b], Y: EAVE, half: 1.5, low: 4.9, spring: 17.6, rise: 3.1 })),
  { a: [OUTER, DEEP], b: [38.4, DEEP], Y: UPPER, half: 1.75, low: 4.9, spring: 22.4, rise: 3.8 },
  { a: [ARM, 18.6], b: [ARM, 11.8], Y: UPPER, half: 1.6, low: 4.9, spring: 22.4, rise: 3.6 },
  { a: [ARM, -11.5], b: [ARM, -18.6], Y: UPPER, half: 1.6, low: 4.9, spring: 22.4, rise: 3.6 },
  { a: [38.4, -DEEP], b: [OUTER, -DEEP], Y: UPPER, half: 1.75, low: 4.9, spring: 22.4, rise: 3.8 },
  { a: [OUTER, -DEEP], b: [OUTER, -27.1], Y: EAVE, half: 1.35, low: 4.9, spring: 17.6, rise: 2.9 },
  { a: [OUTER, -30.1], b: [OUTER, -38.2], Y: EAVE, half: 1.5, low: 4.9, spring: 17.6, rise: 3.1 },
  { a: [28.3, -40.1], b: [22.6, -40.1], Y: EAVE, half: 1.2, low: 4.9, spring: 17.6, rise: 2.6 },
];
function bays(out, detail) {
  both((e) => {
    BAYS.forEach((B, i) => {
      const F = wall(e, B.a, B.b);
      const L = F.L,
        u = L / 2;
      lancet(out, F, u, B.half, B.low, B.spring, B.rise, [0, L, -1.2, B.Y - 0.5], detail, { color: TINTS[(i * 7 + (e > 0 ? 0 : 2)) % 4] });
      if (detail < 1) return;
      headband(out, F, 0, L, B.Y, detail);
      falcon(out, F, 0, L, B.Y, B.Y, 3, 0.15, detail);
      if (detail < 2) return;
      for (const k of [-1, 1]) {
        const at = u + k * (B.half + 0.42 + (u - B.half) * 0.36);
        if (detail === 3) niche(out, F, at, 0, 8, 3, { man: 2, canopy: 2.6, gap: 0.6 });
      }
    });
    // The apse's oblique wall and, once, its middle one.
    const D = wall(e, [22.6, -40.3], [9, -53.9]);
    lancet(out, D, e > 0 ? 10.75 : D.L - 10.75, 4.6, 6.8, 19.6, 7.6, [0, D.L, -1.2, UPPER - 0.5], detail, { lights: 9, giant: true, deep: 1.1, hood: 0.6, color: e > 0 ? CREAM : MARBLE });
    if (detail > 0) {
      headband(out, D, 0, D.L, UPPER, detail);
      falcon(out, D, 0, D.L, UPPER, UPPER, 3.2, 0.15, detail);
    }
  });
  const E = along([9, -53.9], [-9, -53.9]);
  lancet(out, E, 9, 4.6, 6.8, 19.6, 7.6, [0, 18, -1.2, UPPER - 0.5], detail, { lights: 9, giant: true, deep: 1.1, hood: 0.6, color: ROSY });
  if (detail > 0) {
    headband(out, E, 0, 18, UPPER, detail);
    falcon(out, E, 0, 18, UPPER, UPPER, 3.2, 0.15, detail);
  }
}

/** Buttresses, corner towers and the chapels at the transept's ends. */
function buttresses(out, detail) {
  both((e) => {
    const S = sideOf(e, OUTER),
      T = sideOf(e, ARM);
    if (detail > 0) {
      PIERS.forEach((z, i) => {
        pier(out, S, S.at(z), 1.57, 2, EAVE, detail, { tint: TINTS[i % 4] });
        if (detail > 1) crown(out, e * (OUTER - 1.2), z - 1.57, e * (OUTER + 2), z + 1.57, EAVE, 2.6, detail);
      });
      pier(out, S, S.at(-28.6), 1.57, 1.8, EAVE, detail);
      if (detail > 1) crown(out, e * (OUTER - 1.2), -30.17, e * (OUTER + 1.8), -27.03, EAVE, 2.6, detail);
      for (const z of [10.1, -9.8]) {
        pier(out, T, T.at(z), 1.75, 2.6, UPPER, detail, { tint: ROSY, statues: [7.2, 15.4, 22] });
        if (detail > 1) crown(out, e * (ARM - 1.4), z - 1.75, e * (ARM + 2.6), z + 1.75, UPPER, 2.8, detail);
      }
    }
    // The towers at the transept's corners and the sacristy's.
    for (const [x, z, X, Z, Y, f] of [[38.3, 18.5, 43.4, 24.2, UPPER + 1.5, 1], [38.3, -23.7, 43.4, -18.5, UPPER + 1.5, -1], [28.2, -42.1, 32.6, -38.1, EAVE + 1.5, -1]]) {
      block(out, 'stone', e * x, z, e * X, Z, -1.2, Y, CREAM);
      if (detail < 1) continue;
      crown(out, e * x, z, e * X, Z, Y, 3, detail);
      if (detail < 2) continue;
      const w = (X - x) / 2;
      const G = f > 0 ? facade([0, Z], [1, 0]) : facade([0, z], [-1, 0]);
      dress(out, G, (f * e * (x + X)) / 2, w, Y, detail);
      const H = sideOf(e, X);
      dress(out, H, H.at((z + Z) / 2), (Z - z) / 2, Y, detail);
    }
    // The pier between the sacristy and the apse, and the apse's rear corners: set at 45 degrees.
    const D = wall(e, [22.6, -40.3], [9, -53.9]);
    const u = e > 0 ? 1.95 : D.L - 1.95,
      v = e > 0 ? D.L - 0.7 : 0.7;
    if (detail > 0) {
      pier(out, D, u, 1.95, 1.25, UPPER, detail, { tint: PEARL, statues: [7.2, 15.4, 22] });
      pier(out, D, v, 1.35, 1.6, UPPER, detail, { tint: PEARL, statues: [7.2, 15.4, 22] });
    }
    if (detail > 1) {
      // The chapel's three walls.
      const c = [[ARM, 8.35], [44.5, 4.3], [44.5, -3.9], [ARM, -8]];
      for (let i = 0; i < 3; i++) {
        const F = wall(e, c[i], c[i + 1]);
        const mid = i === 1;
        lancet(out, F, F.L / 2, mid ? 1.9 : 1.1, 5.2, mid ? 19 : 18.4, mid ? 3.9 : 2.5, [0, F.L, -1.2, 26.9], detail, { lights: mid ? 4 : 2, color: [CREAM, MARBLE, PEARL][i] });
        headband(out, F, 0, F.L, 27.4, detail);
        falcon(out, F, 0, F.L, 27.4, 27.4, 2.6, 0.1, detail);
      }
    }
  });
}
/** Bands, corner shafts, statues and blind gablets on one face of a tower. */
function dress(out, F, u, half, Y, detail) {
  if (detail === 2) {
    for (const y of [Y - 1, 16]) stud(out, 'trim', F, u - half - 0.15, u + half + 0.15, y, y + 0.6, 0, 0.18, TRIM);
    return;
  }
  for (const k of [-1, -0.08, 1]) {
    const m = u + k * (half - 0.2);
    stud(out, 'trim', F, m - 0.17, m + 0.17, 4.3, Y - 0.7, -0.02, 0.17, k === -0.08 ? SHADE : TRIM);
  }
  for (const y of [Y - 0.8, 23.4, 15.9]) if (y < Y - 0.7) stud(out, 'trim', F, u - half - 0.22, u + half + 0.22, y, y + 0.5, 0, 0.26, TRIM);
  for (const k of [-0.5, 0.5]) {
    for (const [y, c] of [[7.2, 2.9], [17.4, 2.2], ]) niche(out, F, u + k * half, 0, y, 3, { canopy: c });
    const g = half * 0.42;
    for (const y of [Y - 1, 15.7]) tri(out, 'trim', F.P(u + k * half - g, y - 2, 0.1), F.P(u + k * half + g, y - 2, 0.1), F.P(u + k * half, y, 0.1), SHADE);
  }
}

/** The nave's, transept's and choir's high walls: windows, coping, gablets; and the inner aisle's parapet. */
function clerestory(out, detail) {
  if (detail < 1) return;
  const small = (F, u) => {
    const hole = gothic(u, 0.95, 35.6, 41, 2, detail === 3 ? 3 : 1);
    pane(out, 'glass', F, hole, 0.1, GLASS);
    if (detail < 3) return;
    framed(out, 'trim', F, hole, gothic(u, 1.35, 35.6, 41, 2.6, 3), 0, 0.26, TRIM, { back: 0.1, edge: false });
    flat(out, 'trim', F, u - 0.08, u + 0.08, 35.6, 42, 0.2, TRIM);
    flat(out, 'trim', F, u - 0.7, u + 0.7, 40.6, 40.8, 0.21, TRIM);
  };
  const run = (F, a, b, windows) => {
    headband(out, F, a, b, CLERE, detail, { proud: 0.4, deep: 0.5 });
    falcon(out, F, a, b, CLERE, CLERE, 3.3, 0.3, detail, { unit: 1.75 });
    if (detail > 1) for (const u of windows) small(F, u);
  };
  both((e) => {
    const S = sideOf(e, NAVE);
    const [a, b] = [S.at(FRONT - 4), S.at(NAVE)];
    const mids = [...PIERS, 19.4];
    run(S, Math.min(a, b), Math.max(a, b), mids.map((z, i) => S.at(i ? (z + mids[i - 1]) / 2 : 91.4)));
    const [c, d] = [S.at(-NAVE), S.at(-40.2)];
    run(S, Math.min(c, d), Math.max(c, d), [-16.3, -26, -35.4].map(S.at));
    // The arms: their two long walls and the end.
    const A = wall(e, [NAVE, NAVE], [ARM, NAVE]),
      B = wall(e, [ARM, -NAVE], [NAVE, -NAVE]);
    for (const F of [A, B]) run(F, 0, F.L, [0.18, 0.5, 0.82].map((k) => k * F.L));
    const T = sideOf(e, ARM);
    run(T, -NAVE, NAVE, []);
    if (detail > 1) {
      const hole = gothic(0, 2.3, 34.2, 39.6, 3.6, detail === 3 ? 5 : 2);
      pane(out, 'glass', T, hole, 0.1, GLASS);
      framed(out, 'trim', T, hole, gothic(0, 2.8, 34.2, 39.6, 4.4, detail === 3 ? 5 : 2), 0, 0.3, TRIM, { back: 0.1 });
      for (const k of [-1.15, 0, 1.15]) flat(out, 'trim', T, k - 0.09, k + 0.09, 34.2, 40, 0.18, TRIM);
      disc(out, T, 0, 40.7, 1.3, 1.05, 0.2, 8, TRIM);
    }
    // The choir's many-sided end.
    const C = wall(e, [NAVE, -40.2], [5.6, -47.2]);
    run(C, 0, C.L, [C.L / 2]);
    // The inner aisle's parapet.
    if (detail > 1) {
      const I = sideOf(e, INNER);
      for (const [p, q] of [[FRONT - 4, DEEP], [-DEEP, -39]]) {
        const [u, v] = [I.at(p), I.at(q)].sort((m, n) => m - n);
        fbox(out, 'trim', I, u, v, 30, 31.5, -0.4, 0.25, TRIM, { bottom: true });
        if (detail === 3) falcon(out, I, u, v, 31.4, 31.4, 1.8, 0.1, 2);
      }
    }
  });
  const E = along([5.6, -47.2], [-5.6, -47.2]);
  run(E, 0, E.L, [3, 8.2]);
}

/** Openwork flying buttresses over both aisles. */
function flyers(out, detail) {
  if (detail < 2) return;
  const one = (F, d, a, b, detail) => {
    // F's u runs outward from the nave; [u, foot of the bar, soffit].
    const [u, y, s] = a,
      [U, Y, S] = b;
    const top = (k) => [u + (U - u) * k, y + (Y - y) * k];
    const n = detail === 3 ? 4 : 1;
    const bend = (k) => (n === 1 ? s + (S - s) * k : s + (S - s) * (1 - Math.cos((k * Math.PI) / 2)));
    const w = 0.26,
      q = F.P;
    // A closed bar through the given lower and upper edges.
    const bar = (lo, hi, color) => {
      for (let i = 0; i + 1 < lo.length; i++) {
        quad4(out, 'trim', q(...lo[i], d + w), q(...lo[i + 1], d + w), q(...hi[i + 1], d + w), q(...hi[i], d + w), color);
        quad4(out, 'trim', q(...lo[i + 1], d - w), q(...lo[i], d - w), q(...hi[i], d - w), q(...hi[i + 1], d - w), color);
        quad4(out, 'trim', q(...hi[i], d + w), q(...hi[i + 1], d + w), q(...hi[i + 1], d - w), q(...hi[i], d - w), TRIM);
        quad4(out, 'trim', q(...lo[i], d - w), q(...lo[i + 1], d - w), q(...lo[i + 1], d + w), q(...lo[i], d + w), SHADE);
      }
    };
    const [A, B] = [top(0), top(1)];
    bar([[A[0], A[1] - 0.75], [B[0], B[1] - 0.75]], [A, B], TRIM);
    const soffit = Array.from({ length: n + 1 }, (_, i) => [u + ((U - u) * i) / n, bend(i / n)]);
    bar(soffit, soffit.map(([a1, b1]) => [a1, b1 + 0.6]), AGED);
    if (detail < 3) return;
    const sheet = (p, color) => fan(out, 'lace', p.map(([a1, b1]) => q(a1, b1, d)), color);
    for (let i = 0; i < 6; i++) {
      const k = (i + 0.5) / 6,
        [m, h] = top(k),
        low = bend(k) + 0.45;
      if (h - 0.75 > low + 0.2) sheet([[m - 0.12, low], [m + 0.12, low], [m + 0.12, h - 0.6], [m - 0.12, h - 0.6]], AGED);
      sheet([[m - 0.3, h - 0.02], [m + 0.3, h - 0.02], [m, h + 0.9]], TRIM); // crockets
    }
  };
  both((e) => {
    // Facing the front on the south side (u = x) and the apse on the north (u = -x): u always runs outward.
    const F = e > 0 ? facade([0, 0], [1, 0]) : facade([0, 0], [-1, 0]);
    for (const z of [...PIERS, -28.6]) {
      one(F, e * z, [NAVE - 0.1, 45, 41.2], [INNER - 0.3, 40.6, 35.4], detail);
      one(F, e * z, [INNER, 35.6, 32.2], [OUTER + 0.3, 30.4, 26.6], detail);
    }
    if (detail < 3) return;
    const G = facade([0, 0], [0, 1]); // u = z, facing -x
    const H = facade([0, 0], [0, -1]); // u = -z, facing +x
    for (const x of [20.2, 30.6]) {
      one(G, -e * x, [NAVE - 0.1, 45, 40.6], [DEEP - 0.1, 38, 33.4], 3);
      one(H, e * x, [NAVE - 0.1, 45, 40.6], [DEEP - 0.1, 38, 33.4], 3);
    }
  });
}

/** Every spire but the tiburio's: [x, z, foot, top, half-width, plain?, root of the shaft?]. */
const SPIRES = [
  ...PIERS.flatMap((z) => [[NAVE + 0.35, z, CLERE, 61.3, 0.62, 0, 33], [INNER + 0.1, z, 31, 51.4, 0.6, 1, 25.5], [31.6, z, EAVE + 1, 40, 0.62]]),
  // The west front.
  [6.35, 99.5, 46.5, 59.8, 0.86],
  [9.4, 99.5, 46.5, 59.8, 0.86],
  [7.9, 95.9, 46, 57.6, 0.62],
  [19.1, 99.5, 38.8, 50.8, 0.86],
  [19.1, 95.9, 34, 47, 0.62],
  [28.7, 99.3, 28.6, 42, 0.76],
  [32.1, 99.3, 28.6, 42, 0.76],
  [28.7, 96, 28.6, 42.4, 0.76],
  [32.1, 96, 28.6, 42.4, 0.76],
  [26.3, 98.3, 25, 33.6, 0.36, 1],
  [16.7, 98.3, 33, 43, 0.4, 1],
  // The transept.
  ...[1, -1].flatMap((f) => [
    [20.2, f * (NAVE + 0.3), CLERE, 61, 0.62, 0, 33],
    [30.6, f * (NAVE + 0.3), CLERE, 61, 0.62, 0, 33],
    [40.6, f * (NAVE - 0.1), CLERE, 61.5, 0.66, 0, 31],
    [30.6, f * (DEEP + 0.2), UPPER, 48, 0.6, 0, 22],
    [20.6, f * (DEEP - 0.3), 31, 49, 0.6, 1],
    [39.5, f * 19.7, UPPER + 3, 49, 0.62],
    [42.2, f * 19.7, UPPER + 3, 49, 0.62],
    [39.5, f * 22.9, UPPER + 3, 49.4, 0.62],
    [42.2, f * 22.9, UPPER + 3, 49.4, 0.62],
    [42.1, f * 10, UPPER + 1, 47.5, 0.62],
  ]),
  // The choir, sacristies and apse.
  [NAVE + 0.35, -21, CLERE, 61, 0.62, 0, 33],
  [NAVE + 0.35, -30.6, CLERE, 61, 0.62, 0, 33],
  [NAVE, -40.4, CLERE, 60.5, 0.6, 0, 33],
  [5.7, -47.2, CLERE, 60, 0.6, 0, 33],
  [INNER, -28.6, 31, 50.5, 0.6, 1, 25.5],
  [INNER, -38.4, 31, 50.5, 0.6, 1, 25.5],
  [31.5, -28.6, EAVE + 1, 40, 0.62],
  [29.3, -41, EAVE + 3, 41, 0.58],
  [31.5, -41, EAVE + 3, 41, 0.58],
  [31.5, -39.2, EAVE + 3, 41, 0.58],
  [21.1, -42.6, UPPER, 48, 0.66],
  [9.2, -54.6, UPPER, 48.6, 0.66],
];
function spires(out, detail) {
  both((e) => {
    SPIRES.forEach(([x, z, y, Y, r, plain, root], i) => {
      if (detail === 1 && (plain || (x > 39 && x < 40))) return;
      guglia(out, e * x, z, y, Y, r, detail, { plain: !!plain, color: i % 3 ? AGED : PEARL, ...(root ? { root } : {}) });
    });
  });
}

/** The terraces: marble slabs in steps, their joints, the ridge walk. */
function terraces(out, detail) {
  if (detail < 2) return;
  const strip = (a, b, w) => {
    const [ax, ay, az] = a,
      [bx, by, bz] = b;
    const L = Math.hypot(bx - ax, bz - az),
      nx = (-(bz - az) / L) * w,
      nz = ((bx - ax) / L) * w;
    quad4(out, 'slab', [ax + nx, ay, az + nz], [bx + nx, by, bz + nz], [bx - nx, by, bz - nz], [ax - nx, ay, az - nz], SEAM);
  };
  const lift = 0.12;
  abox(out, 'slab', [-0.8, RIDGE - 0.3, NAVE + 1], [0.8, RIDGE + 0.25, FRONT - 1], SLAB);
  both((e) => {
    abox(out, 'slab', [Math.min(e * (NAVE + 1), e * ARM - e * 0.5), RIDGE - 0.3, -0.8], [Math.max(e * (NAVE + 1), e * ARM - e * 0.5), RIDGE + 0.25, 0.8], SLAB);
    const step = detail === 3 ? 3.2 : 9.6;
    for (let z = PIERS.at(-1) - 9.6; z < FRONT - 2; z += step) strip([e * 0.8, RIDGE - 0.18 + lift, z], [e * (NAVE - 0.3), CLERE + 0.07 + lift, z], 0.12);
    for (const z of [...PIERS, -28.6]) {
      strip([e * (NAVE + 0.1), 33.88 + lift, z + 2.4], [e * (INNER - 0.2), 31.05 + lift, z + 2.4], 0.14);
      strip([e * (NAVE + 0.1), 33.88 + lift, z - 2.4], [e * (INNER - 0.2), 31.05 + lift, z - 2.4], 0.14);
    }
    for (let x = NAVE + 3; x < ARM - 1; x += step * 1.05) for (const f of [1, -1]) strip([e * x, RIDGE - 0.18 + lift, f * 0.8], [e * x, CLERE + 0.07 + lift, f * (NAVE - 0.3)], 0.12);
  });
}

// ------------------------------------------------------------------------------------ the tiburio
const EIGHT = Array.from({ length: 8 }, (_, i) => ((i + 0.5) * Math.PI) / 4);
const spot = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
function octagon(out, slot, layers, color, { top = false } = {}) {
  lathe(out, slot, [0, 0], layers.map(([y, r]) => [y, r, r]), 8, color, { capTop: top, capBottom: false, rotation: Math.PI / 8 });
}
function tiburio(out, detail) {
  const R = 10.3;
  octagon(out, 'stone', [[44, R], [66, R]], CREAM);
  octagon(out, 'slab', [[66, R], [66.02, 9], [68, 4.4], [71, 4], [71.02, 2.2]], SLAB);
  if (detail < 2) {
    octagon(out, 'trim', [[70, 2.3], [92, 2.1], [92.6, 2.9], [93.6, 2.9], [93.7, 1.6], [96.6, 1.4], [104.3, 0.45]], TRIM);
    lathe(out, 'gilt', [0, 0], [[104.3, 0.5, 0.5], [107.6, 0.75, 0.75], [108.5, 0.2, 0.2]], 4, GOLD);
    if (detail > 0) {
      for (const a of EIGHT) {
        const [x, z] = spot(R - 0.1, a);
        guglia(out, x, z, 62, 75, 0.6, 1);
      }
      for (let i = 0; i < 8; i++) {
        const F = along(spot(R, EIGHT[7 - i]), spot(R, EIGHT[(14 - i) % 8]));
        pane(out, 'glass', F, gothic(F.L / 2, 1.6, 51.5, 60, 3, 1), 0.1, GLASS);
        falcon(out, F, 0, F.L, 66, 66, 3, 0.2, 1);
        beam(out, 'trim', [spot(9.6, EIGHT[i])[0], 67, spot(9.6, EIGHT[i])[1]], [spot(2.2, EIGHT[i])[0], 80, spot(2.2, EIGHT[i])[1]], 0.5, 1.4, TRIM);
      }
    }
    return;
  }
  const near = detail === 3;
  for (let i = 0; i < 8; i++) {
    const F = along(spot(R, EIGHT[7 - i]), spot(R, EIGHT[(14 - i) % 8]));
    const u = F.L / 2;
    const steps = near ? 5 : 2;
    const hole = gothic(u, 1.7, 51.4, 60, 3.2, steps);
    pane(out, 'glass', F, hole, 0.1, GLASS);
    framed(out, 'trim', F, hole, gothic(u, 2.15, 51.4, 60, 3.9, steps), 0, 0.32, TRIM, { back: 0.1, edge: near });
    for (const k of near ? [-0.85, 0, 0.85] : [0]) flat(out, 'trim', F, u + k - 0.09, u + k + 0.09, 51.4, 60.6, 0.2, TRIM);
    fbox(out, 'trim', F, 0, F.L, 49.6, 50.6, -0.4, 0.4, TRIM, { bottom: true });
    headband(out, F, 0, F.L, 66.2, detail, { proud: 0.45, deep: 1 });
    falcon(out, F, 0, F.L, 66.2, 66.2, 2.9, 0.2, detail, { unit: 1.35 });
    if (near) {
      disc(out, F, u, 61, 0.8, 0.55, 0.22, 8, TRIM);
      for (const k of [-1, 1]) {
        niche(out, F, u + k * 2.75, 0, 53.5, 3, { man: 1.8, canopy: 1.9 });
        stud(out, 'trim', F, u + k * 3.55 - 0.22, u + k * 3.55 + 0.22, 46.6, 65.5, -0.02, 0.32, AGED, { bottom: false, top: false });
      }
      tri(out, 'trim', F.P(u - 1.9, 62.9, 0.14), F.P(u + 1.9, 62.9, 0.14), F.P(u, 65.4, 0.14), SHADE);
    }
    const a = EIGHT[i];
    const [x, z] = spot(R + 0.15, a);
    guglia(out, x, z, 63.4, 75.6, 0.62, detail, { turn: -a, root: 46 });
    const [p, q] = spot(4.3, a);
    guglia(out, p, q, 71, 84, 0.42, detail, { plain: true, turn: -a, color: PEARL, root: 67.5 });
    // The curved, crocketed arch from the corner up to the lantern.
    const G = facade([0, 0], [Math.cos(a), Math.sin(a)]);
    const n = near ? 5 : 2;
    const arc = (r0, y0, r1, y1) =>
      Array.from({ length: n + 1 }, (_, k) => {
        const t = k / n;
        return [r0 + (r1 - r0) * t, y0 + (y1 - y0) * Math.pow(t, 1.7)];
      });
    const hi = arc(10.2, 68.6, 1.4, 80.8),
      lo = arc(10.2, 67, 1.4, 77.9);
    for (const s of [1, -1])
      for (let k = 0; k < n; k++) {
        const quad = [lo[k], hi[k], hi[k + 1], lo[k + 1]].map(([r, y]) => G.P(r, y, s * 0.2));
        if (s < 0) quad.reverse();
        quad4(out, 'trim', quad[0], quad[1], quad[2], quad[3], TRIM);
        if (near) {
          const [m, h] = hi[k];
          const c = [G.P(m + 0.15, h, s * 0.12), G.P(m - 0.55, h + 0.1, s * 0.12), G.P(m, h + 0.95, s * 0.12)];
          if (s > 0) c.reverse();
          tri(out, 'trim', c[0], c[1], c[2], AGED);
        }
      }
    for (let k = 0; k < n; k++) {
      quad4(out, 'trim', G.P(...hi[k + 1], 0.2), G.P(...hi[k], 0.2), G.P(...hi[k], -0.2), G.P(...hi[k + 1], -0.2), TRIM);
      quad4(out, 'trim', G.P(...lo[k], 0.2), G.P(...lo[k + 1], 0.2), G.P(...lo[k + 1], -0.2), G.P(...lo[k], -0.2), SHADE);
    }
  }
  // The lantern: a dark core behind eight shafts, tied by bands with their round discs.
  octagon(out, 'trim', [[70, 1.75], [92, 1.65]], VOID);
  for (const a of EIGHT) {
    const [x, z] = spot(2.05, a);
    lathe(out, 'trim', [x, z], [[70, 0.42, 0.42], [91.6, 0.36, 0.36]], 4, TRIM, { capTop: false, capBottom: false, rotation: Math.PI / 4 - a });
  }
  const levels = near ? [74.6, 79, 83.4, 87.8] : [79, 87.8];
  for (const y of levels) octagon(out, 'trim', [[y - 0.45, 1.7], [y - 0.42, 2.2], [y + 0.42, 2.2], [y + 0.45, 1.7]], TRIM);
  octagon(out, 'trim', [[90.6, 2.1], [92.3, 2.95], [92.32, 3.05], [92.6, 3.05], [92.62, 1.5]], TRIM);
  for (let i = 0; i < 8; i++) {
    const F = along(spot(2.05, EIGHT[7 - i]), spot(2.05, EIGHT[(14 - i) % 8]));
    if (near) for (const y of [76.8, 81.2, 85.6]) disc(out, F, F.L / 2, y, 0.5, 0.28, 0.02, 6, PEARL);
    const B = along(spot(2.95, EIGHT[7 - i]), spot(2.95, EIGHT[(14 - i) % 8]));
    falcon(out, B, 0, B.L, 92.6, 92.6, 1.15, 0, near ? 3 : 2, { unit: 1.1, low: 0.9 });
    const D = along(spot(1.62, EIGHT[7 - i]), spot(1.62, EIGHT[(14 - i) % 8]));
    if (near) pane(out, 'glass', D, gothic(D.L / 2, 0.34, 93, 94.9, 0.6, 2), 0.06, VOID);
    if (near) {
      const [x, z] = spot(1.75, EIGHT[i]);
      guglia(out, x, z, 93.2, 98.8, 0.2, 3, { plain: true, turn: -EIGHT[i], color: TRIM });
    }
  }
  octagon(out, 'trim', [[92.6, 1.62], [96, 1.62], [96.2, 1.95], [96.7, 1.95], [96.75, 1.2]], TRIM);
  if (near) starred(out, 'trim', [0, 0], [[96.7, 1.42, 0.3], [104.1, 0.46, 0.08]], 16, AGED);
  else octagon(out, 'trim', [[96.7, 1.35], [104.1, 0.42]], AGED);
  lathe(out, 'gilt', [0, 0], [[104, 0.5, 0.5], [104.15, 0.8, 0.8], [104.4, 0.8, 0.8], [104.5, 0.4, 0.4]], 8, GOLD, { capTop: false });
  // The Madonnina, arms opened to the city, and her halberd.
  figure(out, 'gilt', W, 0, -FRONT, 104.4, 4.05, 3, GOLD, { arms: [[-0.34, 0.6, 0.18], [0.34, 0.6, 0.18]], fat: 1.05 });
  lathe(out, 'gilt', [-0.95, -0.1], [[104.4, 0.09, 0.09], [111.4, 0.07, 0.07]], 4, GOLD, { capBottom: false });
  if (near) for (const [y, w] of [[109.3, 0.42], [110.2, 0.3]]) abox(out, 'gilt', [-0.95 - w, y, -0.17], [-0.95 + w, y + 0.16, -0.03], GOLD);
}

// ------------------------------------------------------------------------------------ the west front
/** A tall openwork screen of traceried lights with a raking or gabled head. */
function screen(out, F, a, b, base, top, n, detail, { solid = 0.34 } = {}) {
  const s = (b - a) / n,
    d = -0.5;
  const two = (points, color, z = d) => fan(out, 'lace', points.map(([u, v]) => F.P(u, v, z)), color);
  for (let i = 0; i < n; i++) {
    const u = a + s * i,
      U = u + s,
      m = u + s / 2;
    const Y = top(m),
      low = base + (Y - base) * solid;
    if (detail < 3) {
      const h = Y - 1.6;
      two([[u, base], [U, base], [U, h], [u, h]], i % 2 ? TRIM : AGED);
      two([[u + 0.05, h], [U - 0.05, h], [m, Y + 0.5]], TRIM);
      continue;
    }
    const w = 0.15;
    two([[u + w, base], [U - w, base], [U - w, low], [u + w, low]], CREAM, d - 0.06);
    tri(out, 'trim', F.P(u + w * 2, base + 0.5, d + 0.02), F.P(U - w * 2, base + 0.5, d + 0.02), F.P(m, low - 0.2, d + 0.02), SHADE);
    two([[u - w, base], [u + w, base], [u + w, Y - 1.5], [u, Y - 0.5], [u - w, Y - 1.5]], TRIM, d + 0.08);
    two([[m - 0.07, low], [m + 0.07, low], [m + 0.07, Y - 1], [m - 0.07, Y - 1]], AGED);
    // Gablets at the head and half way, with a pierced round between.
    for (const [y, h] of [[Y - 1.5, 1.5], [low + (Y - low) * 0.38, 1]]) {
      two([[u + w, y - 0.35], [m, y + h - 0.5], [m, y + h], [u + w, y + 0.1]], TRIM);
      two([[m, y + h - 0.5], [U - w, y - 0.35], [U - w, y + 0.1], [m, y + h]], TRIM);
    }
    const c = low + (Y - low) * 0.58;
    two([[u + w, c - 0.1], [U - w, c - 0.1], [U - w, c + 0.14], [u + w, c + 0.14]], AGED);
    // The cross-shaped crocket.
    two([[m - 0.09, Y - 0.05], [m + 0.09, Y - 0.05], [m + 0.09, Y + 1], [m - 0.09, Y + 1]], TRIM);
    two([[m - 0.32, Y + 0.45], [m + 0.32, Y + 0.45], [m + 0.32, Y + 0.68], [m - 0.32, Y + 0.68]], TRIM);
  }
}
/** A pediment on brackets: `bow` rounds it. */
function pediment(out, u, half, y, rise, proud, detail, { bow = false, relief = false } = {}) {
  const n = bow ? pick(detail, 2, 2, 4, 8) : 2;
  const arc = (k) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = (i / n) * 2 - 1;
      return [u + t * (half - k), y + k * 0.4 + (rise - k * 0.9) * (bow ? Math.sqrt(1 - t * t * 0.92) - 0.28 * t * t : 1 - Math.abs(t)) ];
    });
  const top = arc(0),
    low = arc(0.45);
  const P = W.P;
  fbox(out, 'trim', W, u - half, u + half, y - 0.4, y + 0.02, 0, proud, TRIM, { bottom: true });
  if (detail < 3) {
    fan(out, 'trim', [P(u - half, y, proud * 0.8), P(u + half, y, proud * 0.8), ...top.slice(1, -1).reverse().map(([a, b]) => P(a, b, proud * 0.8))], AGED);
  } else {
    for (let i = 0; i < n; i++) {
      quad4(out, 'trim', P(...low[i], proud), P(...low[i + 1], proud), P(...top[i + 1], proud), P(...top[i], proud), TRIM);
      quad4(out, 'trim', P(...low[i + 1], proud), P(...low[i], proud), P(...low[i], 0.12), P(...low[i + 1], 0.12), SHADE);
    }
    fan(out, 'trim', [P(u - half, y, 0.12), P(u + half, y, 0.12), ...top.slice(1, -1).reverse().map(([a, b]) => P(a, b, 0.12))], AGED);
    if (relief) for (const k of [-0.42, 0, 0.42]) statue(out, W, u + k * half, 0.3, y, rise * (k ? 0.55 : 0.8), TRIM, { fat: 1.7 });
  }
  for (let i = 0; i < n; i++) quad4(out, 'trim', P(...top[i], proud), P(...top[i + 1], proud), P(...top[i + 1], 0), P(...top[i], 0), PEARL);
}
/** A doorway: bronze leaves in a deep marble frame with a relief over it. */
function portal(out, u, half, Y, frame, head, detail) {
  flat(out, 'door', W, u - half, u + half, 0.55, Y, 0.1, BRONZE);
  if (detail < 2) return;
  const t = frame - half;
  for (const e of [-1, 1]) {
    const a = u + e * half,
      b = u + e * frame;
    fbox(out, 'trim', W, Math.min(a, b), Math.max(a, b), -0.5, head, 0, 0.75, CREAM);
    if (detail === 3) {
      stud(out, 'trim', W, Math.min(b - e * t * 0.35, b + e * 0.2), Math.max(b - e * t * 0.35, b + e * 0.2), 0.5, head - 0.1, 0.7, 0.98, TRIM, { bottom: false });
      stud(out, 'trim', W, Math.min(a, a + e * 0.28), Math.max(a, a + e * 0.28), 0.5, Y, 0.7, 0.86, AGED, { bottom: false });
      flat(out, 'door', W, Math.min(u + e * half * 0.1, u + e * half * 0.92), Math.max(u + e * half * 0.1, u + e * half * 0.92), 0.75, Y - 0.2, 0.16, rgb('55574a'));
      for (let k = 1; k < 5; k++) flat(out, 'door', W, Math.min(u + e * half * 0.14, u + e * half * 0.88), Math.max(u + e * half * 0.14, u + e * half * 0.88), 0.75 + ((Y - 1) * k) / 5, 0.85 + ((Y - 1) * k) / 5, 0.2, rgb('2f312a'));
    }
  }
  fbox(out, 'trim', W, u - half, u + half, Y, head, 0, 0.75, CREAM, { bottom: true });
  if (detail === 3) {
    flat(out, 'trim', W, u - half * 0.95, u + half * 0.95, Y + 0.25, head - 0.2, 0.84, SHADE);
    const n = half > 2 ? 5 : 3;
    for (let i = 0; i < n; i++) statue(out, W, u + (((i + 0.5) / n) * 2 - 1) * half * 0.9, 0.95, Y + 0.25, (head - Y) * 0.72, TRIM, { fat: 1.5 });
  }
}
/** A round-headed window with its balcony. */
function aedicule(out, u, half, low, spring, wide, foot, detail) {
  const steps = pick(detail, 2, 2, 3, 6);
  const hole = [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y * 0.55]), [u + half, low]];
  pane(out, 'glass', W, hole, 0.1, GLASS);
  if (detail < 2) return;
  const Y = spring + half * 0.55;
  const box = [[u - wide, low], ...roundArch(half, steps).map(([a], i) => [u + (i === 0 ? -wide : i === steps ? wide : (a / half) * wide), Y + 0.6]), [u + wide, low]];
  framed(out, 'trim', W, hole, box, 0, 0.42, CREAM, { back: 0.1 });
  fbox(out, 'trim', W, u - wide - 0.4, u + wide + 0.4, foot, foot + 0.4, 0, 0.95, TRIM, { bottom: true });
  if (detail === 2) return void fbox(out, 'trim', W, u - wide - 0.2, u + wide + 0.2, foot + 0.4, low - 0.1, 0, 0.8, AGED);
  balustrade(out, W, u - half, u + half, foot + 0.4, low, 0.9, 3, { step: 0.42, thick: 0.25, color: TRIM });
  for (const e of [-1, 1]) {
    const [a, b] = [u + e * half, u + e * (wide + 0.3)].sort((p, q) => p - q);
    fbox(out, 'trim', W, a, b, foot + 0.4, low, 0, 0.9, CREAM);
    const m = u + e * (wide - 0.25);
    stud(out, 'trim', W, m - 0.25, m + 0.25, low, Y + 0.7, 0.4, 0.62, TRIM, { bottom: false });
    stud(out, 'trim', W, m - 0.3, m + 0.3, Y + 0.2, Y + 1.5, 0, 0.8, AGED); // the bracket under the pediment
  }
  for (const k of [-0.5, 0, 0.5]) flat(out, 'trim', W, u + k * half - 0.03, u + k * half + 0.03, low, Y - 0.2, 0.14, DARK);
}

function westFront(out, detail) {
  const D = 1.8; // the buttresses' faces, in front of the bays
  const Z0 = 94.3;
  // The bays: walls behind their openings. [centre, half-width, parapet, colour]
  for (const [u, w, Y, c] of [[0, 4.8, 44.2, MARBLE], [14.25, 3.4, 30, CREAM], [-14.25, 3.4, 30, ROSY], [24, 3.5, 23.6, MARBLE], [-24, 3.5, 23.6, PEARL]]) {
    fbox(out, 'stone', W, u - w, u + w, -1.2, Y, -2.2, 0, c);
    if (detail > 1) {
      fbox(out, 'trim', W, u - w, u + w, Y - 1.4, Y, -0.6, 0.5, TRIM, { bottom: true });
      if (detail === 3) {
        const n = Math.round(w * 2.2);
        for (let i = 0; i < n; i++) {
          const m = u - w + ((i + 0.5) / n) * 2 * w;
          tri(out, 'trim', W.P(m - 0.36, Y - 1.42, 0.36), W.P(m, Y - 2.4, 0.08), W.P(m + 0.36, Y - 1.42, 0.36), SHADE);
          flat(out, 'trim', W, m - 0.12, m + 0.12, Y - 1.15, Y - 0.25, 0.55, SHADE);
        }
      }
    }
  }
  if (detail > 0) {
    screen(out, W, -4.7, 4.7, 44.2, (u) => 51.2 - 3.6 * Math.pow(Math.abs(u) / 4.7, 1.15), pick(detail, 1, 2, 4, 9), detail, { solid: 0.3 });
    for (const e of [-1, 1]) {
      const n = pick(detail, 1, 2, 3, 6);
      const raking = (from, to, y, Y) => (u) => y + ((Y - y) * (Math.abs(u) - from)) / (to - from);
      const [a, b] = [e * 11, e * 17.5].sort((p, q) => p - q);
      screen(out, W, a, b, 30, raking(11, 17.5, 41.6, 36.2), n, detail);
      const [c, d] = [e * 20.7, e * 27.3].sort((p, q) => p - q);
      screen(out, W, c, d, 23.6, raking(20.7, 27.3, 31.6, 27.4), n, detail);
    }
  }
  // Buttresses: [inner x, outer x, height, bands].
  both((e) => {
    for (const [x, X, Y, bands, gablets] of [[4.6, 11.15, 46.4, [43.4, 30, 23.8], 2], [17.4, 20.85, 38.6, [30.4, 24], 1], [27.2, 33.7, 28.4, [22.9], 2]]) {
      const [a, b] = [e * x, e * X].sort((p, q) => p - q);
      block(out, 'stone', a, Z0, b, FRONT + D, -1.2, Y, TINTS[(Math.round(X) + (e > 0 ? 0 : 1)) % 4]);
      if (detail < 1) continue;
      const m = (a + b) / 2;
      if (gablets === 2) {
        crown(out, a, Z0, m, FRONT + D, Y, 3.2, detail);
        crown(out, m, Z0, b, FRONT + D, Y, 3.2, detail);
      } else crown(out, a, Z0, b, FRONT + D, Y, 3.4, detail);
      if (detail < 2) continue;
      for (const y of bands) stud(out, 'trim', W, a - 0.18, b + 0.18, y, y + 0.7, D - 0.2, D + 0.26, TRIM);
      fbox(out, 'trim', W, a - 0.35, b + 0.35, -1.2, 3.1, -0.2, D + 0.4, FOOT);
      fbox(out, 'trim', W, a - 0.5, b + 0.5, 3.1, 3.55, -0.2, D + 0.6, TRIM, { bottom: true });
      if (detail < 3) continue;
      const lanes = gablets === 2 ? [[a, m - 0.22], [m + 0.22, b]] : [[a, b]];
      if (gablets === 2) flat(out, 'trim', W, m - 0.22, m + 0.22, 3.6, Y - 0.3, D + 0.02, DARK);
      for (const [p, q] of lanes) {
        const c = (p + q) / 2,
          h = (q - p) / 2;
        for (const k of [p + 0.2, q - 0.2]) stud(out, 'trim', W, k - 0.17, k + 0.17, 3.5, Y - 0.2, D - 0.02, D + 0.17, TRIM);
        // The relief at the foot, the giants over it, statues under canopies, blind gablets under each band.
        flat(out, 'trim', W, c - h * 0.62, c + h * 0.62, 0.9, 2.6, D + 0.46, SHADE);
        flat(out, 'trim', W, c - h * 0.7, c + h * 0.7, 4.2, 6, D + 0.12, SHADE);
        for (const k of [-0.36, 0.05, 0.42]) statue(out, W, c + k * h, D + 0.24, 4.25, 1.5, TRIM, { fat: 1.35 });
        stud(out, 'trim', W, p, q, 6.1, 6.5, D, D + 0.42, TRIM);
        niche(out, W, c, D, 7.3, 3, { man: 2.4, canopy: 3.6, gap: 1.6 });
        for (const y of bands) {
          tri(out, 'trim', W.P(c - h * 0.6, y - 3, D + 0.09), W.P(c + h * 0.6, y - 3, D + 0.09), W.P(c, y - 0.3, D + 0.09), SHADE);
          tri(out, 'trim', W.P(c - h * 0.38, y - 3, D + 0.13), W.P(c + h * 0.38, y - 3, D + 0.13), W.P(c, y - 1.1, D + 0.13), CREAM);
          if (y > 23.5 && y < 43) niche(out, W, c, D, y + 2.6, 3, { man: 2.1, canopy: 1.8 });
        }
        if (Y > 40) niche(out, W, c, D, 38.4, 3, { man: 2, canopy: 0 });
      }
      // The exposed flank.
      const G = sideOf(e, X),
        at = G.at(98);
      for (const y of bands) stud(out, 'trim', G, at - 2.8, at + 2.8, y, y + 0.7, 0, 0.22, TRIM);
      for (const k of [-2.3, 0, 2.3]) stud(out, 'trim', G, at + k - 0.17, at + k + 0.17, X > 30 ? 4 : 24, Y - 0.2, 0, 0.17, TRIM);
    }
    // The aisles' doors and windows.
    for (const [u, gothicToo] of [[e * 14.25, true], [e * 24, false]]) {
      portal(out, u, 1.4, 5.9, 2.3, 7.5, detail);
      if (detail > 0) aedicule(out, u, 1.25, 11.8, 15.8, 1.95, 10.4, detail);
      if (detail > 1) {
        pediment(out, u, 3.05, 7.9, 1.75, 1.3, detail, { bow: true, relief: true });
        pediment(out, u, 2.75, 18, 1.5, 0.95, detail, { relief: true });
      }
      if (!gothicToo || detail < 1) continue;
      west(u, 1.35, 20.7, 23.9, 2.1, 0.75);
    }
  });
  function west(u, half, low, spring, rise, hood) {
    const steps = pick(detail, 1, 1, 3, 6);
    const hole = gothic(u, half, low, spring, rise, steps);
    pane(out, 'glass', W, hole, 0.1, GLASS);
    if (detail < 2) return;
    framed(out, 'trim', W, hole, gothic(u, half + hood, low, spring, rise + hood * 1.5, steps), 0, 0.5, TRIM, { back: 0.1 });
    fbox(out, 'trim', W, u - half - hood - 0.6, u + half + hood + 0.6, low - 0.55, low, 0, 0.75, TRIM, { bottom: true });
    if (detail < 3) return flat(out, 'trim', W, u - 0.1, u + 0.1, low, spring, 0.18, TRIM);
    for (const k of [-0.5, 0, 0.5]) flat(out, 'trim', W, u + k * half - 0.075, u + k * half + 0.075, low, spring + 0.2, 0.22, TRIM);
    disc(out, W, u, spring + rise * 0.36, half * 0.66, half * 0.48, 0.22, 10, TRIM);
    disc(out, W, u, spring + rise * 0.36, half * 0.26, half * 0.12, 0.22, 6, TRIM);
    for (const k of [-0.75, -0.25, 0.25, 0.75]) {
      const m = u + k * half,
        y = low + (spring - low) * 0.45;
      tri(out, 'trim', W.P(m - half * 0.25, y, 0.24), W.P(m, y + half * 0.75, 0.24), W.P(m, y + half * 1.05, 0.24), TRIM);
      tri(out, 'trim', W.P(m + half * 0.25, y, 0.24), W.P(m, y + half * 1.05, 0.24), W.P(m, y + half * 0.75, 0.24), TRIM);
    }
  }
  // The middle bay.
  portal(out, 0, 2.35, 9.2, 4.2, 11, detail);
  if (detail > 0) {
    aedicule(out, 0, 1.65, 18.5, 23.4, 2.5, 16.2, detail);
    west(0, 1.65, 30.2, 35, 3.6, 0.95);
  }
  if (detail > 1) {
    pediment(out, 0, 4.7, 12.6, 2.5, 1.7, detail, { bow: true, relief: true });
    pediment(out, 0, 3.8, 27, 2, 1.1, detail);
    fbox(out, 'trim', W, -2.6, 2.6, 24.9, 26.7, 0, 0.5, CREAM);
    if (detail === 3) {
      flat(out, 'trim', W, -1.4, 1.4, 25.1, 26.4, 0.56, AGED);
      for (const [y, w] of [[25.95, 1], [25.45, 1.1]]) flat(out, 'trim', W, -w, w, y - 0.13, y + 0.13, 0.62, DARK); // MARIAE NASCENTI
      fbox(out, 'trim', W, -3.9, 3.9, 15.4, 16.2, 0, 1.15, TRIM, { bottom: true });
      for (const e of [-1, 1]) {
        niche(out, W, e * 3.5, 0.2, 18.7, 3, { man: 2.6, canopy: 0 });
        niche(out, W, e * 3.4, 0.05, 32, 3, { man: 2, canopy: 1.8 });
        for (const k of [1.3, 2.7]) stud(out, 'trim', W, e * k * 1.1 - 0.35, e * k * 1.1 + 0.35, 14.4, 15.4, 0, 0.9, AGED);
      }
    }
  }
  // The platform and its steps.
  if (detail > 0) {
    const n = pick(detail, 1, 1, 2, 4);
    for (let i = 0; i < n; i++) {
      const k = (n - 1 - i) * 0.42;
stud(out, 'trim', W, -35 - k, 35 + k, -0.6, 0.55 - (n - 1 - i) * (0.55 / n), -0.4, 5.6 + k, i % 2 ? STEP : rgb('cbc5ba'), { bottom: false });
    }
  }
}

// ------------------------------------------------------------------------------------ the levels
const everything = (detail) => (out) => {
  body(out, detail);
  plinth(out, detail);
  bays(out, detail);
  buttresses(out, detail);
  clerestory(out, detail);
  terraces(out, detail);
  flyers(out, detail);
  spires(out, detail);
  tiburio(out, detail);
  westFront(out, detail);
};
/** A four-sided pinnacle for the far level: a stump and a needle. */
function needle(out, x, z, y, Y, r) {
  const m = y + (Y - y) * 0.42;
  const ring = rect(x - r, z - r, x + r, z + r);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % 4]];
    tri(out, 'trim', [a[0], m, a[1]], [b[0], m, b[1]], [x, Y, z], AGED);
    quad4(out, 'trim', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], m, b[1]], [a[0], m, a[1]], TRIM);
  }
}
function skyline(out) {
  body(out, 0);
  tiburio(out, 0);
  both((e) => {
    for (const [x, z, y, Y, r] of [[7.9, 98, 45, 59, 2], [19.1, 98, 35, 50, 1.4], [30.4, 97.6, 27, 41.5, 2.4], [NAVE, 76.9, 46.6, 60, 0.9], [NAVE, 57.6, 46.6, 60, 0.9], [NAVE, 38.4, 46.6, 60, 0.9], [40.8, 21.3, 24, 48, 2.2], [40.8, -21.1, 24, 48, 2.2], [36, NAVE, 46.6, 60, 0.9], [36, -NAVE, 46.6, 60, 0.9], [NAVE, -30, 46.6, 60, 0.9], [21, -42.2, 26, 47.5, 1.5], [9, -54, 26, 48, 1.4], [31.2, 67.2, 20, 39, 1.2], [31.2, 38.4, 20, 39, 1.2]]) needle(out, e * x, z, y, Y, r);
    for (const u of [14.25, 24]) flat(out, 'glass', W, e * u - 1.4, e * u + 1.4, u < 20 ? 20 : 11, u < 20 ? 26 : 16, u < 20 ? 0.55 : 1.9, GLASS);
  });
  for (const [u, w, Y] of [[0, 11.1, 46], [14.25, 6.6, 36], [-14.25, 6.6, 36], [27, 6.7, 28], [-27, 6.7, 28]]) {
    fbox(out, 'stone', W, u - w, u + w, -1.2, Y, -2.6 - Math.abs(u) / 40, u ? (Math.abs(u) > 20 ? 1.7 : 0.4) : 1.6, u ? CREAM : MARBLE);
  }
  tri(out, 'trim', W.P(-5, 46, 0.6), W.P(5, 46, 0.6), W.P(0, 51.5, 0.6), TRIM);
  tri(out, 'trim', W.P(5, 46, -0.6), W.P(-5, 46, -0.6), W.P(0, 51.5, -0.6), AGED);
  flat(out, 'door', W, -2.4, 2.4, 0, 9.5, 1.75, BRONZE);
  flat(out, 'glass', W, -1.8, 1.8, 30, 38.5, 1.75, GLASS);
  flat(out, 'glass', W, -1.6, 1.6, 18.5, 24.4, 1.75, GLASS);
  const E = along([9, -53.9], [-9, -53.9]);
  flat(out, 'glass', E, 4.6, 13.4, 7, 25, 0.25, GLASS);
  both((e) => {
    const D = wall(e, [22.6, -40.3], [9, -53.9]);
    flat(out, 'glass', D, D.L / 2 - 4, D.L / 2 + 4.4, 7, 25, 0.25, GLASS);
    const S = sideOf(e, OUTER);
    for (let i = 0; i < 7; i++) {
      const z = 91 - i * 10.4;
      flat(out, 'glass', S, S.at(z) - 1.4, S.at(z) + 1.4, 5, 20, 0.25, GLASS);
    }
  });
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'trim', 'lace', 'slab', 'gilt', 'glass', 'door'] });
export const raw = { skyline, district: everything(1), street: everything(2), closeup: everything(3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
export const parts = { body, plinth, bays, buttresses, clerestory, terraces, flyers, spires, tiburio, westFront };
