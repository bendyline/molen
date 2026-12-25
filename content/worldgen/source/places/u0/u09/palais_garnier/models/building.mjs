/**
 * The Palais Garnier, the opera house of Paris: Charles Garnier, 1861-1875. The arcaded and colonnaded front
 * on the Place de l'Opéra under its gilded crest and two gilded groups, the green dome of the auditorium with
 * its crown, the great gabled stage house with Apollo on its peak, the domed pavilions of the subscribers
 * (east) and of the Emperor (west, with its carriage ramps), and the administration wing round its court.
 *
 * Frame (footprint.json): origin under the auditorium's dome, +Z runs to the front (south-south-east), +X to
 * the east pavilion (rue Halévy). Plan from the mapped outline, parts and walls; heights from Garnier's own
 * front and rear elevations, scaled to the mapped widths and to the published 56 m stage house; the dome and
 * the statues measured on a long view from the south-east. y = 0 is the pavement in front of the steps.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68, metallic: 0.08 },
  gilt: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.35 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const STONE = rgb('dccfae'),
  PALE = rgb('e4dac0'),
  WARM = rgb('cdbf9c'),
  SHADE = rgb('9d9276'),
  DARK = rgb('75694f'),
  AGED = rgb('cbbd9b'),
  STEP = rgb('bdb6a5'),
  ROSE = rgb('b07a66'),
  MARBLE = rgb('c9c4bd');
const ZINC = rgb('8d949a'),
  SEAM = rgb('a3a9ad'),
  COPPER = rgb('64927f'),
  VERDI = rgb('6fae9d'),
  RIB = rgb('86b5a5'),
  BRONZE = rgb('5d9285');
const GOLD = rgb('dca432'),
  GLASS = rgb('3a3f44'),
  VOID = rgb('2b2925'),
  IRON = rgb('39433f');

// Storeys.
const GROUND = 1.4,
  FIRST = 11.4,
  CAPITALS = 21.1,
  CORNICE = 24.4,
  ATTIC = 30.2;
const EAVE = 46.4,
  PEAK = 57.1;
const FRONT = 61.2,
  WINGS = 62.5; // the front's middle and its two end pavilions

const S = facade([0, FRONT], [1, 0]); // u is x
const P = facade([0, WINGS], [1, 0]);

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
/** A round or oval opening: dark or filled disc inside a raised ring. */
function oculus(out, F, u, y, r, R, detail, { d = 0, wide = 0.35, fill = GLASS, slot = 'glass', ring = PALE, lyre = false, sides = 10 } = {}) {
  const n = pick(detail, 4, 5, 6, sides);
  const inner = oval(u, y, r, R, n);
  fan(out, slot, inner.map(([p, q]) => F.P(p, q, d + (detail < 2 ? 0.12 : 0.06))), fill);
  if (detail > 1) {
    const outer = oval(u, y, r + wide, R + wide, n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad4(out, 'trim', F.P(...outer[i], d + 0.2), F.P(...outer[j], d + 0.2), F.P(...inner[j], d + 0.2), F.P(...inner[i], d + 0.2), ring);
      if (detail === 3 && sides > 8) quad4(out, 'trim', F.P(...outer[i], d), F.P(...outer[j], d), F.P(...outer[j], d + 0.2), F.P(...outer[i], d + 0.2), ring);
    }
  }
  if (lyre && detail === 3) {
    // The gilded lyre: two horns, a bar and a foot.
    const q = d + 0.12;
    for (const e of [-1, 1]) {
      const a = u + e * r * 0.42,
        b = u + e * r * 0.2;
      const p = e > 0 ? [[b, -0.5], [a, -0.15], [a + 0.1 * r, 0.1], [b + 0.1 * r, -0.2]] : [[a, -0.15], [b, -0.5], [b - 0.1 * r, -0.2], [a - 0.1 * r, 0.1]];
      void p;
      flat(out, 'gilt', F, a - r * 0.09, a + r * 0.09, y - R * 0.4, y + R * 0.62, q, GOLD);
    }
    flat(out, 'gilt', F, u - r * 0.5, u + r * 0.5, y + R * 0.36, y + R * 0.5, q + 0.03, GOLD);
    flat(out, 'gilt', F, u - r * 0.42, u + r * 0.42, y - R * 0.62, y - R * 0.36, q + 0.03, GOLD);
  }
}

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

/** A Corinthian column from y to Y, shaft radius r; `gilded` gives the loggia's bronze capitals. */
function column(out, [x, z], y, Y, r, detail, { fluted = false, color = PALE, leaf = WARM, gilded = false } = {}) {
  const h = r * 2.3;
  const cap = gilded ? 'gilt' : 'trim',
    tint = gilded ? GOLD : leaf;
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y, r * 1.05, r * 1.05], [Y - h, r * 0.9, r * 0.9], [Y, r * 1.35, r * 1.35]], 4, color, { capTop: false, rotation: Math.PI / 4 });
  if (detail === 2) {
    const n = fluted ? 6 : 4;
    lathe(out, 'trim', [x, z], [...(fluted ? [[y, r * 1.35, r * 1.35]] : []), [y + (fluted ? r * 0.6 : 0), r * 1.02, r * 1.02], [Y - h, r * 0.86, r * 0.86]], n, color, { capTop: false });
    lathe(out, cap, [x, z], [[Y - h, r * 0.9, r * 0.9], [Y, r * 1.4, r * 1.4]], n, tint, { capTop: false });
    return;
  }
  const q = r * 1.38;
  block(out, 'trim', x - q, z - q, x + q, z + q, y - 0.02, y + r * 0.35, color);
  if (fluted) {
    lathe(out, 'trim', [x, z], [[y + r * 0.35, r * 1.34, r * 1.34], [y + r, r * 1.04, r * 1.04]], 8, color, { capTop: false });
    // The lower drum is carved; the shaft above it is fluted.
    lathe(out, 'trim', [x, z], [[y + r, r * 1.04, r * 1.04], [y + (Y - y) * 0.25, r * 1.03, r * 1.03]], 8, WARM, { capTop: false });
    starred(out, 'trim', [x, z], [[y + (Y - y) * 0.25, r, r * 0.09], [Y - h, r * 0.86, r * 0.08]], 14, color);
  } else lathe(out, 'trim', [x, z], [[y + r * 0.35, r * 1.34, r * 1.34], [y + r, r * 1.02, r * 1.02], [Y - h, r * 0.85, r * 0.85]], 6, color, { capTop: false });
  starred(out, cap, [x, z], [[Y - h, r * 0.9, 0], [Y - h * 0.62, r * 1.18, r * 0.24, 0], [Y - h * 0.55, r * 0.95, r * 0.05], [Y - h * 0.16, r * 1.36, r * 0.3, 1]], fluted ? 10 : 6, tint);
  abox(out, cap, [x - r * 1.28, Y - h * 0.16, z - r * 1.28], [x + r * 1.28, Y, z + r * 1.28], gilded ? GOLD : color);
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

/** A curved (segmental) pediment on the cornice, with a barrel roof running back from it. */
function segmental(out, F, u, half, y, rise, depth, detail, { proud = 1.15, color = PALE, relief = true } = {}) {
  const R = (half * half + rise * rise) / (2 * rise),
    from = Math.asin(half / R);
  const n = pick(detail, 2, 4, 6, 12);
  const arc = (k) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = -from + (2 * from * i) / n;
      return [u + (R - k) * Math.sin(a), Math.max(y, y + rise - R + (R - k) * Math.cos(a))];
    });
  const top = arc(0),
    low = arc(detail < 2 ? 0 : 0.75);
  const Q = F.P;
  pane(out, 'trim', F, low, detail < 2 ? proud : 0.05, detail < 2 ? color : WARM);
  if (detail > 1) {
    reveal(out, 'trim', F, top, low, proud, proud * 0.7, color);
    reveal(out, 'trim', F, low, low, proud * 0.7, 0.05, SHADE);
  }
  for (let i = 0; i < n; i++)
    quad4(out, 'lead', Q(...top[i], proud), Q(...top[i + 1], proud), Q(...top[i + 1], -depth), Q(...top[i], -depth), ZINC);
  fan(out, 'stone', top.map(([a, b]) => Q(a, b, -depth)), STONE);
  if (detail === 3 && relief) {
    oculus(out, F, u, y + rise * 0.42, half * 0.11, rise * 0.26, 3, { d: 0.05, wide: 0.22, fill: PALE, slot: 'trim' });
    for (const e of [-1, 1])
      for (const [k, h] of [[0.3, 0.6], [0.58, 0.42]]) figure(out, 'trim', F, u + e * k * half, 0.25, y, h * rise * 0.95, 3, PALE, { fat: 1.7, seat: true, plain: true });
    figure(out, 'trim', F, u, proud * 0.75, y + rise - 0.1, 1.5, 3, SHADE, { fat: 2, plain: true });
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

// ------------------------------------------------------------------------------------ the body
/** The plan's walls from the front pavilion's rear corner, round the back, to its twin (east half first). */
const EASTSIDE = [
  [28.6, 54.1],
  [33.5, 54.1],
  [33.5, 9],
  [37, 9],
  [37, 10.6],
  [46, 10.6],
  [46, 7.7],
  [45, 7.7],
  [45, -18.1],
  [46, -18.1],
  [46, -20.9],
  [37, -20.9],
  [37, -19.4],
  [33.5, -19.4],
  [33.5, -66],
  [27.7, -66],
  [27.7, -74.2],
  [20.6, -85],
  [9.3, -85],
  [9.3, -75.4],
];
const EASTPLAIN = [
  [28.6, 54.1],
  [33.5, 54.1],
  [33.5, 9.8],
  [45.4, 9.8],
  [45.4, -20.2],
  [33.5, -20.2],
  [33.5, -66],
  [27.7, -66],
  [27.7, -74.2],
  [20.6, -85],
  [9.3, -85],
  [9.3, -75.4],
];
const mirror = (half) => [...half, ...half.slice().reverse().map(([x, z]) => [-x, z])];
const FACE = [
  [-28.6, 54.1],
  [-28.6, WINGS],
  [-16.9, WINGS],
  [-16.9, FRONT],
  [16.9, FRONT],
  [16.9, WINGS],
  [28.6, WINGS],
  [28.6, 54.1],
];
const BASE = [[0.35, -4], [0.35, 1.3], [0.12, 1.5], [0, 1.55], [0, 8.6]];
const STRING = [[0, 8.6], [0.25, 8.75], [0.35, 9.1, SHADE], [0.85, 9.5], [0.9, 10], [0.15, 10.1], [0.12, 11.3], [0, FIRST]];
const TOP = [[0, CAPITALS], [0.12, 21.2], [0.3, 22.15], [0.08, 22.25], [0.08, 23.1], [0.35, 23.2, SHADE], [1.05, 23.5, DARK], [1.2, 24.1], [1.25, CORNICE], [-0.3, CORNICE + 0.1]];
const STRING2 = [[0, 8.7], [0.9, 9.6, SHADE], [0.9, 10], [0.15, 10.1], [0, FIRST]];
const TOP2 = [[0, CAPITALS], [0.14, 21.3], [0.08, 23.1], [1.05, 23.5, DARK], [1.25, CORNICE], [-0.3, CORNICE + 0.1]];

function body(out, detail) {
  const path = mirror(detail < 2 ? EASTPLAIN : EASTSIDE);
  const profile = pick(
    detail,
    [[0, -4], [0, CORNICE]],
    [[0, -4], [0, 9], [0.8, 9.6], [0, 10.2], [0, 22.9], [1.2, 23.6, SHADE], [1.1, CORNICE], [-0.3, CORNICE + 0.1]],
    [[0.35, -4], [0.35, 1.4], [0, 1.55], ...STRING2, ...TOP2],
    [...BASE, ...STRING.slice(1), [0, 17.75], [0.1, 17.8], [0.1, 18.5, WARM], [0, 18.55], ...TOP],
  );
  sweep(out, 'stone', path, profile, STONE, { closed: false });
  // Closed underneath and roofed, so that no sight line enters the walls.
  const ring = [...path, ...FACE.slice(1, -1)];
  if (detail) out.addCap('stone', 'palette:#ffffff', [...offset(path, profile[0][0], false), ...FACE.slice(1, -1)], [], () => -4, [0, -1, 0], (p) => p, SHADE);
  if (!out.addCap('lead', 'palette:#ffffff', offset(ring, detail ? -0.3 : 0), [], () => CORNICE + (detail ? 0.05 : 0), [0, 1, 0], (p) => p, ZINC)) throw new Error('deck');
  if (detail === 0) return;
  leanTo(out, detail);
  for (const e of [-1, 1]) flank(out, e, detail);
  rear(out, detail);
}

/** Zinc slopes from the main cornice up to the attic's wall. */
function leanTo(out, detail) {
  for (const e of [-1, 1])
    for (const [a, b] of [[53.6, 9.4], [9.4, -20], [-20, -65.5]]) {
      const p = [[e * 33.1, 24.5, a], [e * 33.1, 24.5, b], [e * 29.5, 26.4, b], [e * 29.5, 26.4, a]];
      quad4(out, 'lead', ...(e > 0 ? p : p.reverse()), ZINC);
    }
  if (detail < 3) return;
  // Paired masks on the cornice.
  for (const e of [-1, 1]) {
    const F = sideOf(e, 33.5);
    for (const z of [44.4, 37.6, 30.6, 23.6, 16.6, -26.2, -33.1, -40, -46.8, -53.4])
      for (const k of [-0.55, 0.55]) stud(out, 'lead', F, F.at(z) + k - 0.4, F.at(z) + k + 0.4, CORNICE + 0.05, CORNICE + 1, 0.3, 0.9, BRONZE, { bottom: false });
  }
}

/** A tall window with its surround, hood and balustrade. */
function noble(out, F, u, detail, { w = 2.05, y = FIRST + 0.1, h = 5, hood = 'gable', d = 0.02, rail = true } = {}) {
  const half = w / 2;
  if (detail === 1) return flat(out, 'glass', F, u - half, u + half, y, y + h, d + 0.12, GLASS);
  flat(out, 'glass', F, u - half, u + half, y, y + h, d + 0.05, GLASS);
  const k = 0.35;
  if (detail === 2) {
    flat(out, 'trim', F, u - half - k, u - half, y, y + h + k, d + 0.14, PALE);
    flat(out, 'trim', F, u + half, u + half + k, y, y + h + k, d + 0.14, PALE);
    if (hood) flat(out, 'trim', F, u - half - 0.6, u + half + 0.6, y + h + k, y + h + k + 0.4, d + 0.3, PALE);
    return;
  }
  for (const e of [-1, 1]) stud(out, 'trim', F, Math.min(u + e * half, u + e * (half + k)), Math.max(u + e * half, u + e * (half + k)), y, y + h, 0, d + 0.2, PALE, { bottom: false, top: false });
  stud(out, 'trim', F, u - half - k, u + half + k, y + h, y + h + k, 0, d + 0.2, PALE);
  if (hood) {
    const Y = y + h + k + 0.35,
      H = half + 0.75;
    stud(out, 'trim', F, u - H, u + H, Y, Y + 0.22, 0, d + 0.6, PALE);
    if (hood === 'gable') {
      const a = F.P(u - H, Y + 0.22, d + 0.55),
        b = F.P(u + H, Y + 0.22, d + 0.55),
        c = F.P(u, Y + 0.95, d + 0.55);
      tri(out, 'trim', a, b, c, PALE);
      quad4(out, 'trim', a, c, F.P(u, Y + 0.95, 0), F.P(u - H, Y + 0.22, 0), PALE);
      quad4(out, 'trim', c, b, F.P(u + H, Y + 0.22, 0), F.P(u, Y + 0.95, 0), PALE);
    }
  }
  flat(out, 'door', F, u - 0.06, u + 0.06, y, y + h, d + 0.1, IRON);
  flat(out, 'door', F, u - half, u + half, y + h * 0.56, y + h * 0.68, d + 0.11, IRON);
  if (rail) for (let i = 0; i < 4; i++) flat(out, 'trim', F, u - half + (w * (i + 0.2)) / 4, u - half + (w * (i + 0.8)) / 4, y, y + 0.75, d + 0.16, PALE);
  if (rail) stud(out, 'trim', F, u - half, u + half, y + 0.75, y + 0.92, d, d + 0.28, PALE);
}

/** An arched ground-floor window on a plain wall. */
function arcadeWindow(out, F, u, detail, { half = 1.4, y = 1.75, Y = 7.5, d = 0.02, wide = 0.5, fill = GLASS } = {}) {
  const o = arch(u, half, y, Y - half, pick(detail, 2, 2, 5, 8));
  pane(out, 'glass', F, o, d + (detail === 1 ? 0.12 : 0.05), fill);
  if (detail < 2) return;
  const O = arch(u, half + wide, y, Y - half, detail === 3 ? 8 : 5);
  reveal(out, 'trim', F, O, o, d + 0.18, d + 0.18, PALE);
  if (detail < 3) return;
  reveal(out, 'trim', F, o, o, d, d + 0.18, SHADE);
  stud(out, 'trim', F, u - 0.3, u + 0.3, Y - 0.05, Y + 0.95, d, d + 0.45, PALE);
  flat(out, 'door', F, u - half, u + half, Y - half - 0.1, Y - half + 0.08, d + 0.1, IRON);
  flat(out, 'door', F, u - 0.06, u + 0.06, y, Y - half, d + 0.1, IRON);
}

/** A small square window. */
function small(out, F, u, y, w, h, detail, d = 0.02) {
  flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, d + (detail === 1 ? 0.12 : detail === 2 ? 0.05 : 0.14), GLASS);
  if (detail < 3) return;
  const k = 0.2;
  flat(out, 'trim', F, u - w / 2 - k, u + w / 2 + k, y - k, y + h + k, d + 0.07, PALE);
}

/** A giant fluted pilaster of the first floor. */
function pilaster(out, F, u, w, detail, { d = 0.3 } = {}) {
  if (detail < 2) return;
  const a = u - w / 2,
    b = u + w / 2;
  if (detail === 2) return flat(out, 'trim', F, a, b, FIRST, CAPITALS, d, PALE);
  stud(out, 'trim', F, a - 0.08, b + 0.08, FIRST, FIRST + 0.6, 0, d + 0.1, PALE, { bottom: false });
  stud(out, 'trim', F, a, b, FIRST + 0.6, CAPITALS - 1.25, 0, d, PALE, { bottom: false, top: false });
  const n = Math.max(2, Math.round(w / 0.36));
  for (let i = 1; i < n; i++) flat(out, 'trim', F, a + (w * i) / n - 0.05, a + (w * i) / n + 0.05, FIRST + 0.8, CAPITALS - 1.4, d + 0.05, SHADE);
  // The capital flares in two steps.
  stud(out, 'trim', F, a - 0.02, b + 0.02, CAPITALS - 1.25, CAPITALS - 0.6, 0, d + 0.1, WARM);
  stud(out, 'trim', F, a - 0.14, b + 0.14, CAPITALS - 0.6, CAPITALS, 0, d + 0.22, WARM);
}

const SOUTHBAYS = [41, 34.1, 27.1, 20.1, 13.1];
const NORTHBAYS = [-22.8, -29.7, -36.5, -43.4, -50.2];
function flank(out, e, detail) {
  const F = sideOf(e, 33.5),
    at = F.at;
  for (const bays of [SOUTHBAYS, NORTHBAYS]) {
    bays.forEach((z, i) => {
      const u = at(z);
      if (i < 5) arcadeWindow(out, F, u, detail);
      noble(out, F, u, detail, { hood: 'gable' });
      if (detail > 1) small(out, F, u, 19, 1.1, 1.6, detail);
      if (detail === 3) flat(out, 'glass', F, u - 0.7, u + 0.7, 22.45, 22.85, 0.13, VOID);
      // Busts in roundels between the windows.
      if (detail < 2) return;
      const m = at(z + (i ? 3.45 : bays === SOUTHBAYS ? 3.2 : 2.2));
      if (i || bays === SOUTHBAYS) {
        oculus(out, F, m, 19.8, 0.62, 0.62, detail, { fill: ROSE, slot: 'trim', wide: 0.24, sides: 7 });
        if (detail === 3) lathe(out, 'trim', [F.P(m, 0, 0.2)[0], F.P(m, 0, 0.2)[2]], [[19.35, 0.22, 0.22], [19.75, 0.3, 0.3], [20.15, 0.22, 0.22], [20.35, 0.05, 0.05]], 5, PALE);
      }
    });
  }
  // The bays at both ends: paired pilasters under a curved pediment, a door below.
  for (const [z, w] of [[49.7, 8.4], [-60.6, 10]]) {
    const u = at(z);
    for (const k of [-1, 1]) for (const q of [w / 2 - 0.75, w / 2 - 2.15]) pilaster(out, F, u + k * q, 1.1, detail);
    noble(out, F, u, detail, { w: 2.5, h: 5.4, hood: 'flat' });
    if (detail === 1) flat(out, 'door', F, u - 1, u + 1, 1.6, 5.6, 0.12, VOID);
    else {
      flat(out, 'door', F, u - 0.95, u + 0.95, 1.5, 5.4, 0.05, VOID);
      stud(out, 'trim', F, u - 1.5, u + 1.5, 5.75, 6.15, 0, 0.55, PALE);
      flat(out, 'trim', F, u - 1.3, u - 0.95, 1.5, 5.75, 0.16, PALE);
      flat(out, 'trim', F, u + 0.95, u + 1.3, 1.5, 5.75, 0.16, PALE);
    }
    if (detail === 3) {
      oculus(out, F, u, 19.3, 0.7, 0.95, 3, { d: 0.05, fill: PALE, slot: 'trim', wide: 0.35, ring: WARM });
      for (const k of [-1, 1]) figure(out, 'trim', F, u + k * 1.35, 0.25, 18.2, 1.9, 3, WARM, { fat: 1.6, seat: true, plain: true });
    }
    segmental(out, F, u, w / 2 - 0.1, CORNICE - 0.02, 2.7, 3.9, detail);
  }
  if (detail === 3) {
    dentils(out, F, at(e > 0 ? 45 : 9.6), at(e > 0 ? 9.6 : 45), 0);
    dentils(out, F, at(e > 0 ? -20.2 : -55), at(e > 0 ? -55 : -20.2), 0);
  }
}

/** The cornice's modillions. */
function dentils(out, F, a, b, d, step = 1.95) {
  const n = Math.max(1, Math.round((b - a) / step));
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n;
    stud(out, 'trim', F, u - 0.22, u + 0.22, 23.22, 23.55, d + 0.3, d + 1.02, PALE, { top: false });
  }
}

// ------------------------------------------------------------------------------------ administration
function office(out, F, u, detail, { rows = 4 } = {}) {
  // Ground floor, mezzanine, tall first floor, attic windows.
  const list = [[1.9, 3.4, 1.35], [6.6, 1.9, 1.15], [11.6, 5, 1.35], [18.6, 2, 1.15]].slice(0, rows);
  for (const [y, h, w] of detail === 1 ? list.filter((_, i) => i !== 1) : list) small(out, F, u, y, w, h, detail);
  if (detail === 3) {
    stud(out, 'trim', F, u - 1.05, u + 1.05, 16.85, 17.15, 0, 0.45, PALE);
    flat(out, 'door', F, u - 0.67, u + 0.67, 14.2, 14.8, 0.1, IRON);
  }
}
function rear(out, detail) {
  const place = (a, b, us) => {
    const F = along(a, b);
    for (const k of us) office(out, F, k * F.L, detail);
    if (detail < 2) return;
    // Rusticated corner strips.
    for (const u of [0.55, F.L - 0.55]) {
      if (detail === 2) flat(out, 'trim', F, u - 0.5, u + 0.5, 1.5, CAPITALS, 0.12, PALE);
      else {
        for (const [y, Y] of [[1.5, 8.6], [FIRST, CAPITALS]]) stud(out, 'trim', F, u - 0.5, u + 0.5, y, Y, 0, 0.14, PALE, { bottom: false, top: false });
        for (let y = 2.4; y < 20.6; y += 1.3) if (y < 8.3 || y > 11.9) flat(out, 'trim', F, u - 0.5, u + 0.5, y, y + 0.2, 0.2, SHADE);
      }
    }
  };
  const east = [
    [[27.7, -66], [27.7, -74.2], [0.22, 0.5, 0.78]],
    [[27.7, -74.2], [20.6, -85], [0.24, 0.5, 0.76]],
    [[20.6, -85], [9.3, -85], [0.28, 0.72]],
    [[9.3, -85], [9.3, -75.4], [0.3, 0.7]],
  ];
  for (const [a, b, us] of east) {
    place(a, b, us);
    place([-b[0], b[1]], [-a[0], a[1]], us.map((k) => 1 - k));
  }
  place([9.3, -75.4], [-9.3, -75.4], [0.12, 0.31, 0.5, 0.69, 0.88]);
  // Hipped zinc roofs over the two wings and the middle, with their banks of chimneys.
  for (const e of [-1, 1]) {
    const base = [
      [27.4, -64],
      [27.4, -74],
      [20.4, -84.7],
      [9.6, -84.7],
      [9.6, -64],
    ].map(([x, z]) => [e * x, z]);
    const ridge = [
      [20.5, -67],
      [20.5, -73],
      [17.5, -77.5],
      [15.5, -77.5],
      [15.5, -67],
    ].map(([x, z]) => [e * x, z]);
    const n = 5;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const p = [[base[i][0], CORNICE + 0.1, base[i][1]], [base[j][0], CORNICE + 0.1, base[j][1]], [ridge[j][0], 28, ridge[j][1]], [ridge[i][0], 28, ridge[i][1]]];
      quad4(out, 'lead', ...(e > 0 ? p : p.reverse()), ZINC);
    }
    const lidRing = ridge.map(([x, z]) => [x, 28, z]);
    fan(out, 'lead', e > 0 ? lidRing : lidRing.reverse(), SEAM);
    for (const [x, z, w, d] of detail > 1 ? [[24, -69, 1.4, 3.2], [22.6, -78, 3, 1.4], [13, -80.5, 1.4, 3.2], [13, -70, 1.4, 3.2]] : [[13, -79, 1.6, 3.4]]) chimney(out, e * x, z, w, d, CORNICE + 0.3, 29.4, detail);
  }
  // The middle range's roof, up against the stage house.
  const a = 9.6,
    y = CORNICE + 0.1;
  quad4(out, 'lead', [a, y, -75.1], [-a, y, -75.1], [-a + 3, 27.6, -68], [a - 3, 27.6, -68], ZINC);
  quad4(out, 'lead', [a, y, -51.4], [a, y, -75.1], [a - 3, 27.6, -68], [a - 3, 27.6, -51.4], ZINC);
  quad4(out, 'lead', [-a, y, -75.1], [-a, y, -51.4], [-a + 3, 27.6, -51.4], [-a + 3, 27.6, -68], ZINC);
  quad4(out, 'lead', [a - 3, 27.6, -51.4], [a - 3, 27.6, -68], [-a + 3, 27.6, -68], [-a + 3, 27.6, -51.4], SEAM);
  if (detail > 1) for (const x of [-4.5, 4.5]) chimney(out, x, -71.5, 3, 1.3, 26, 29.6, detail);
}
function chimney(out, x, z, w, d, y, Y, detail) {
  block(out, 'trim', x - w / 2, z - d / 2, x + w / 2, z + d / 2, y, Y, WARM);
  if (detail < 3) return;
  abox(out, 'trim', [x - w / 2 - 0.2, Y - 0.45, z - d / 2 - 0.2], [x + w / 2 + 0.2, Y - 0.1, z + d / 2 + 0.2], PALE);
}

// ------------------------------------------------------------------------------------ the side pavilions
const HUB = [42.2, -5],
  ROUND = 8.6;
function pavilion(out, e, detail) {
  const c = [e * HUB[0], HUB[1]];
  // Angles from straight outward, positive toward the front (east) as seen walking round.
  const spot = (r, a) => [c[0] + e * r * Math.cos(a), c[1] - r * Math.sin(a) * 1];
  const face = (r, a) => {
    const n = [e * Math.cos(a), -Math.sin(a)];
    return facade(spot(r, a), [n[1], -n[0]]);
  };
  // The rotunda's wall, sharing the body's storeys.
  const n = pick(detail, 4, 5, 8, 14),
    span = 1.42;
  let path = Array.from({ length: n + 1 }, (_, i) => spot(ROUND, -span + (2 * span * i) / n));
  if (e < 0) path = path.reverse();
  const profile = pick(
    detail,
    [[0, -4], [0, CORNICE]],
    [[0, -4], [0, 9], [0.8, 9.6], [0, 10.2], [0, 22.9], [1.2, 23.6, SHADE], [1.1, CORNICE + 0.08], [-0.3, CORNICE + 0.2]],
    [[0.35, -4], [0.35, 1.4], [0, 1.55], ...STRING2, ...TOP2],
    [...BASE, ...STRING.slice(1), ...TOP],
  );
  sweep(out, 'stone', path, profile, STONE, { closed: false });
  if (detail) {
    fan(out, 'stone', offset(path, 0.2, false).map(([x, z]) => [x, -4, z]).reverse(), SHADE);
    fan(out, 'lead', path.map(([x, z]) => [x, CORNICE + 0.12, z]), ZINC);
  } else fan(out, 'lead', path.map(([x, z]) => [x, CORNICE, z]), ZINC);

  // The dome: a low drum with eight round windows, a ribbed copper shell and its crown.
  const sides = pick(detail, 8, 8, 12, 24);
  const shell = [[27.2, 7.35], [28.6, 7.3], [30.2, 6.75], [31.6, 5.8], [32.8, 4.55], [33.7, 3.1], [34.1, 2.4]];
  const some = detail < 2 ? [shell[0], shell[2], shell[4], shell[6]] : detail === 2 ? [shell[0], shell[2], shell[3], shell[4], shell[6]] : shell;
  lathe(out, 'stone', c, detail < 2 ? [[24.3, 8, 8], [27.4, 7.8, 7.8]] : [[24.3, 8.1, 8.1], [26.9, 8.0, 8.0], [27, 8.25, 8.25], [27.3, 8.25, 8.25], [27.4, 7.3, 7.3]], sides, PALE, { capTop: detail < 2 });
  lathe(out, 'lead', c, some.map(([y, r]) => [y, r, r]), sides, VERDI);
  if (detail === 0) return void lathe(out, 'lead', c, [[34.1, 2.2, 2.2], [37.6, 1.2, 1.2]], 4, VERDI);
  // The crown: a ring of masks, then an open basket.
  lathe(out, 'lead', c, detail === 1 ? [[34, 3.1, 3.1], [35.4, 3, 3], [36, 1.2, 1.2], [37.3, 1.9, 1.9], [38.4, 0.4, 0.4]] : [[33.9, 2.9, 2.9], [34.2, 3.1, 3.1], [34.6, 2.7, 2.7], [35.3, 3.1, 3.1], [35.4, 1.3, 1.3], [36.3, 1.05, 1.05], [36.7, 1.9, 1.9], [37.3, 2.1, 2.1], [37.4, 1.1, 1.1], [38.1, 0.7, 0.7], [38.7, 0.2, 0.2]], detail === 3 ? 10 : detail === 2 ? 6 : 5, BRONZE);
  if (detail === 3) {
    for (let i = 0; i < 8; i++) {
      const q = face(2.95, ((i + 0.5) / 8) * 2 * Math.PI);
      stud(out, 'lead', q, -0.42, 0.42, 34.5, 35.9, -0.3, 0.35, VERDI);
    }
    for (let i = 0; i < 12; i++) {
      const F = (r) => face(r, ((i + 0.5) / 12) * 2 * Math.PI);
      for (let k = 1; k + 1 < shell.length; k++) {
        const [y, r] = shell[k],
          [Y, R] = shell[k + 1];
        quad4(out, 'lead', F(r + 0.12).P(-0.16, y, 0), F(r + 0.12).P(0.16, y, 0), F(R + 0.12).P(0.12, Y, 0), F(R + 0.12).P(-0.12, Y, 0), RIB);
      }
    }
  }
  if (detail > 1)
    for (let i = 0; i < 8; i++) dormer(out, face(7.7, (i / 8) * 2 * Math.PI), detail);

  // Windows between the columns.
  const bays = [0, 0.74, -0.74];
  for (const a of bays) {
    const F = face(ROUND * Math.cos(detail === 3 ? 0.07 : 0.14), a);
    if (e > 0) arcadeWindow(out, F, 0, detail, { half: a ? 1.35 : 1.75, y: 1.2, Y: 7.9, d: 0.12, fill: VOID });
    else if (a) small(out, F, 0, 5.4, 1.7, 3, detail, 0.12);
    else {
      flat(out, 'door', F, -1.5, 1.5, 4.4, 8.4, 0.25, rgb('4a3428'));
      if (detail > 1) for (const k of [-1, 1]) flat(out, 'trim', F, k > 0 ? 1.5 : -2, k > 0 ? 2 : -1.5, 4.2, 8.6, 0.3, PALE);
    }
    noble(out, F, 0, detail, { w: a ? 2.1 : 2.6, h: 5.6, hood: 'flat', d: 0.12 });
    if (detail === 3) {
      oculus(out, F, 0, 19.4, 0.65, 0.95, 3, { d: 0.1, fill: PALE, slot: 'trim', wide: 0.35, ring: WARM });
      for (const k of [-1, 1]) figure(out, 'trim', F, k * 1.2, 0.3, 18.2, 1.8, 3, WARM, { fat: 1.6, seat: true, plain: true });
      balustrade(out, F, a ? -1.7 : -2, a ? 1.7 : 2, FIRST, FIRST + 0.95, 0.55, 3, { step: 0.6 });
    }
  }
  for (const a of [0.37, -0.37]) column(out, spot(ROUND + 0.12, a), FIRST, CAPITALS, 0.62, detail, { fluted: true });
  if (detail > 1) for (const a of [1.08, -1.08]) pilaster(out, face(ROUND - 0.06, a), 0, 1.15, detail);
  if (detail === 1) return;

  // The square body either side of the rotunda: pilasters, windows, and curved pediments on the short ends.
  const F = sideOf(e, 45),
    at = F.at;
  for (const z of [5.4, -15.7]) {
    arcadeWindow(out, F, at(z), detail, { half: 1.15, y: 1.5, Y: 7.3 });
    noble(out, F, at(z), detail, { w: 1.7, h: 5 });
    small(out, F, at(z), 19, 1.1, 1.6, detail);
  }
  const G = sideOf(e, 46);
  for (const z of [9.15, -19.5]) for (const k of [-0.7, 0.7]) pilaster(out, G, at(z + k), 1.05, detail, { d: 0.2 });
  for (const s of [1, -1]) {
    const z = s > 0 ? 10.6 : -20.9;
    const H = facade([0, z], [s, 0]);
    const u = s * e * 41.5;
    arcadeWindow(out, H, u, detail, { half: 1.75, y: e > 0 ? 1.2 : 1.4, Y: 7.9, fill: VOID });
    noble(out, H, u, detail, { w: 2.4, h: 5.4, hood: 'flat' });
    for (const k of [-3.7, -2.4, 2.4, 3.7]) pilaster(out, H, u + k, 1.05, detail);
    segmental(out, H, u, 4.2, CORNICE - 0.02, 2.6, 4.2, detail);
    if (detail === 3) dentils(out, H, u - 4.2, u + 4.2, 0);
  }
  if (detail === 3) {
    for (let i = 0; i <= 14; i++) {
      const D = face(ROUND, -1.35 + (2.7 * i) / 14);
      stud(out, 'trim', D, -0.22, 0.22, 23.22, 23.55, 0.3, 1.02, PALE, { top: false });
    }
    for (const z of [9.15, -19.5]) for (const k of [-0.75, 0.75]) stud(out, 'lead', G, at(z) + k - 0.42, at(z) + k + 0.42, CORNICE + 0.05, CORNICE + 1.05, -0.2, 0.8, BRONZE, { bottom: false });
  }
}

/** An oeil-de-boeuf standing at the foot of a pavilion's dome. */
function dormer(out, F, detail) {
  const steps = detail === 3 ? 6 : 4;
  const o = arch(0, 1.3, 25.4, 29.3, steps),
    back = o.map(([u, y]) => [u * 0.9, y]);
  pane(out, 'trim', F, o, 0.75, PALE);
  // Seen from outside, so the strip runs from the shell to the front.
  reveal(out, 'trim', F, back, o, -1.6, 0.75, WARM);
  const d = 0.76;
  oculus(out, F, 0, 28.5, 0.62, 0.95, detail, { d, wide: 0.28, sides: 8 });
  if (detail < 3) return;
  const O = arch(0, 1.62, 28.6, 29.3, 6),
    i = arch(0, 1.3, 28.6, 29.3, 6);
  reveal(out, 'trim', F, O, i, 1, 1, PALE);
  reveal(out, 'lead', F, O, O, -1.75, 1, SEAM);
  for (const [a, b] of [[-1.62, -1.3], [1.3, 1.62]]) quad4(out, 'lead', F.P(a, 28.6, -0.7), F.P(b, 28.6, -0.7), F.P(b, 28.6, 1), F.P(a, 28.6, 1), SEAM);
  for (const k of [-1, 1]) stud(out, 'trim', F, k * 1.45 - 0.3, k * 1.45 + 0.3, 25.3, 27.4, 0, 1, WARM, { bottom: false });
  lathe(out, 'trim', [F.P(0, 0, 0.6)[0], F.P(0, 0, 0.6)[2]], [[30.7, 0.26, 0.26], [31.5, 0.42, 0.42], [32.2, 0.05, 0.05]], 5, PALE);
}

// ------------------------------------------------------------------------------------ the front
const MIDDLE = [-14.25, -7.1, 0, 7.1, 14.25];
const PIERS = [-10.68, -3.55, 3.55, 10.68];

function front(out, detail) {
  if (detail === 0) {
    sweep(out, 'stone', FACE, [[0, -1.2], [0, CORNICE]], STONE, { closed: false });
    for (const u of MIDDLE) flat(out, 'glass', S, u - 2, u + 2, FIRST, 17.3, 0.3, VOID);
    for (const u of [-22.6, 22.6]) flat(out, 'glass', P, u - 2, u + 2, FIRST, 17.3, 0.3, VOID);
    return;
  }
  // The strings and the entablature run unbroken; the storeys between them are open.
  const low = detail === 1 ? [[0, 8.6], [0.8, 9.5], [0.8, 10], [0.15, 10.1], [0.15, FIRST]] : detail === 2 ? [[0, 8.6], ...STRING2.slice(1, -1), [0.15, FIRST]] : [...STRING.slice(0, -2), [0.15, FIRST]];
  const high = detail === 1 ? [[0, CAPITALS], [0, 22.9], [1.2, 23.5, SHADE], [1.2, CORNICE], [-0.3, CORNICE + 0.1]] : detail === 2 ? TOP2 : TOP;
  sweep(out, 'trim', FACE, low, PALE, { closed: false });
  sweep(out, 'trim', FACE, high, PALE, { closed: false });
  const E = sideOf(1, 28.6),
    W = sideOf(-1, 28.6);
  const runs = [
    [S, -16.9, 16.9, MIDDLE, 0, 0],
    [P, -28.6, -16.9, [-22.6], 1.35, 0],
    [P, 16.9, 28.6, [22.6], 0, 1.35],
    [E, -WINGS, -54.1, [-58.2], 1.35, 0],
    [W, 54.1, WINGS, [58.2], 0, 1.35],
  ];
  for (const [F, a, b, bays, ca, cb] of runs) storey(out, F, a, b, bays, [a + ca, b - cb], detail);
  // The loggia ends against the side galleries.
  const G = facade([0, 54.1], [1, 0]);
  for (const e of [-1, 1]) flat(out, 'stone', G, e > 0 ? 27.25 : -28.6, e > 0 ? 28.6 : -27.25, FIRST - 0.05, CAPITALS + 0.02, 0, STONE);
  // The short returns between the middle and its pavilions.
  for (const e of [-1, 1]) {
    const F = sideOf(-e, -16.9);
    const run = (z, Z) => [F.at(z), F.at(Z)].sort((p, q) => p - q);
    flat(out, 'stone', F, ...run(WINGS, FRONT), -4, 8.62, 0, STONE);
    flat(out, 'stone', F, ...run(WINGS - 1.35, FRONT - 1.35), FIRST - 0.05, CAPITALS + 0.02, 0, STONE);
  }
  // Deck behind the parapet of the first floor, and the soffit over the columns.
  for (const [x0, x1, z] of [[-28.6, -16.9, WINGS], [-16.9, 16.9, FRONT], [16.9, 28.6, WINGS]]) {
    lid(out, 'trim', rect(x0, z - 1.6, x1, z + 0.15), FIRST, PALE);
    lid(out, 'trim', rect(x0, z - 1.6, x1, z).reverse(), CAPITALS, WARM);
  }
  for (const e of [-1, 1]) {
    lid(out, 'trim', rect(...(e > 0 ? [27, 54.1, 28.75, WINGS - 1.6] : [-28.75, 54.1, -27, WINGS - 1.6])), FIRST, PALE);
    lid(out, 'trim', rect(...(e > 0 ? [27, 54.1, 28.6, WINGS - 1.6] : [-28.6, 54.1, -27, WINGS - 1.6])).reverse(), CAPITALS, WARM);
  }
  // Coupled columns.
  if (detail === 1) {
    for (const u of PIERS) column(out, [u, FRONT - 0.55], FIRST, CAPITALS, 0.9, 1);
    for (const u of [-26.1, -18.9, 18.9, 26.1]) column(out, [u, WINGS - 0.55], FIRST, CAPITALS, 0.9, 1);
  } else {
    for (const u of PIERS) for (const k of [-0.78, 0.78]) column(out, [u + k, FRONT - 0.6], FIRST, CAPITALS, 0.49, detail, { fluted: true });
    for (const u of [-26.95, -25.35, -19.75, -18.2, 18.2, 19.75, 25.35, 26.95]) column(out, [u, WINGS - 0.6], FIRST, CAPITALS, 0.49, detail, { fluted: true });
    for (const e of [-1, 1]) column(out, [e * 28, 55.6], FIRST, CAPITALS, 0.49, detail, { fluted: true });
  }
  if (detail === 3) {
    dentils(out, S, -16.5, 16.5, 0, 1.3);
    for (const e of [-1, 1]) dentils(out, P, e > 0 ? 17 : -28.5, e > 0 ? 28.5 : -17, 0, 1.3);
    dentils(out, E, -62.2, -54.6, 0, 1.1);
    dentils(out, W, 54.6, 62.2, 0, 1.1);
  }
  for (const u of [-22.6, 22.6]) segmental(out, P, u, 5.75, CORNICE - 0.02, 3.3, 0.7, detail, { proud: 1.25 });
  lettering(out, detail);
  steps(out, detail);
  if (detail > 1) sculpture(out, detail);
}

/** One stretch of the front: arcade below, loggia with marble columns above. */
function storey(out, F, a, b, bays, [A, B], detail) {
  const back = -1.35,
    half = 2.2;
  if (detail === 1) {
    flat(out, 'stone', F, a, b, -4, 8.6, 0, STONE);
    flat(out, 'stone', F, A, B, FIRST - 0.05, CAPITALS + 0.02, back, STONE);
    for (const u of bays) {
      pane(out, 'glass', F, arch(u, 1.87, GROUND, 5.95, 3), 0.14, VOID);
      flat(out, 'glass', F, u - half, u + half, FIRST, 17.3, back + 0.14, VOID);
      flat(out, 'trim', F, u - half, u + half, 17.3, CAPITALS, back + 0.14, ROSE);
      oculus(out, F, u, 19.75, 1, 1, 1, { d: back + 0.14, fill: VOID });
    }
    return;
  }
  const n = pick(detail, 0, 3, 5, 12);
  // Ground floor: a pierced wall and dark vaults behind it.
  bays.forEach((u, i) => {
    const l = i ? (bays[i - 1] + u) / 2 : a,
      r = i + 1 < bays.length ? (bays[i + 1] + u) / 2 : b;
    const o = arch(u, 1.87, GROUND, 5.95, n);
    pierced(out, 'stone', F, [l, r], [-4, 8.6], o, 0, STONE);
    reveal(out, 'stone', F, o, o, 0, -2.2, WARM);
    pane(out, 'glass', F, o, -2.2, VOID);
    quad4(out, 'trim', F.P(u - 1.87, GROUND, 0), F.P(u + 1.87, GROUND, 0), F.P(u + 1.87, GROUND, -2.2), F.P(u - 1.87, GROUND, -2.2), STEP);
    // First floor: piers, the loggia, its lintel and the panel with the composer's bust.
    flat(out, 'stone', F, i ? l : A, u - half, FIRST - 0.05, CAPITALS + 0.02, back, STONE);
    flat(out, 'stone', F, u + half, i + 1 < bays.length ? r : B, FIRST - 0.05, CAPITALS + 0.02, back, STONE);
    const box = [[u - half, FIRST], [u - half, 17.4], [u + half, 17.4], [u + half, FIRST]];
    reveal(out, 'stone', F, box, box, back, -4.6, WARM);
    flat(out, 'stone', F, u - half, u + half, FIRST, 17.4, -4.6, SHADE);
    quad4(out, 'trim', F.P(u - half, FIRST, back), F.P(u + half, FIRST, back), F.P(u + half, FIRST, -4.6), F.P(u - half, FIRST, -4.6), STEP);
    flat(out, 'glass', F, u - 1.3, u + 1.3, FIRST, 16.6, -4.5, VOID);
    fbox(out, 'trim', F, u - half, u + half, 17.3, 18.05, back - 0.3, back + 0.35, MARBLE, { bottom: true });
    flat(out, 'trim', F, u - half, u + half, 18.05, CAPITALS, back + 0.05, ROSE);
    for (const k of [-1, 1]) {
      const p = F.P(u + k * 1.58, 0, back + 0.05);
      column(out, [p[0], p[2]], FIRST, 17.3, 0.3, detail, { color: MARBLE, gilded: true });
    }
    oculus(out, F, u, 19.75, 0.85, 0.85, detail, { d: back + 0.05, wide: 0.4, fill: VOID });
    if (detail === 3) {
      for (const k of [-1, 1]) stud(out, 'trim', F, u + k * 1.78 - 0.28, u + k * 1.78 + 0.28, 18.2, 20.9, back, back + 0.3, PALE);
      const c = F.P(u, 0, back + 0.35);
      lathe(out, 'gilt', [c[0], c[2]], [[19.1, 0.2, 0.2], [19.4, 0.44, 0.44], [19.85, 0.15, 0.15], [20.05, 0.26, 0.26], [20.35, 0.08, 0.08]], 5, GOLD);
      balustrade(out, F, u - 1.95, u + 1.95, FIRST, FIRST + 1.05, 0.12, 3, { step: 0.45 });
      flat(out, 'door', F, u - 1.3, u + 1.3, 14.5, 14.9, -4.45, IRON);
      flat(out, 'door', F, u - 0.08, u + 0.08, FIRST, 16.6, -4.45, IRON);
    } else fbox(out, 'trim', F, u - 1.95, u + 1.95, FIRST, FIRST + 1, -0.2, 0.12, PALE);
    // The arcade's archivolt and key, and its gilded gates.
    const O = arch(u, 2.45, 5.95, 5.95, detail === 3 ? 12 : 6).slice(1, -1),
      q = arch(u, 1.87, 5.95, 5.95, detail === 3 ? 12 : 6).slice(1, -1);
    reveal(out, 'trim', F, O, q, 0.14, 0.14, PALE);
    if (detail < 3) return;
    reveal(out, 'trim', F, O, O, 0.14, 0, PALE);
    stud(out, 'trim', F, u - 0.32, u + 0.32, 7.75, 8.6, 0, 0.5, PALE);
    for (const k of [-1, 1]) stud(out, 'trim', F, u + k * 2.2 - 0.38, u + k * 2.2 + 0.38, 5.65, 5.97, 0, 0.18, PALE);
    for (let i = 0; i < 7; i++) flat(out, 'door', F, u - 1.75 + i * 0.52, u - 1.63 + i * 0.52, GROUND, 4.2, -0.6, IRON);
    flat(out, 'door', F, u - 1.87, u + 1.87, 3.5, 3.66, -0.57, IRON);
  });
}

/** Statues and groups before the piers, medallions over them. */
function sculpture(out, detail) {
  for (const u of PIERS) {
    block(out, 'trim', u - 0.75, FRONT, u + 0.75, FRONT + 1.35, GROUND - 0.05, 3.7, PALE);
    figure(out, 'trim', S, u, 0.7, 3.7, 3, detail, PALE, { arms: [[0.2, 0.55, 0.12], [-0.12, 0.62, 0.15]] });
    oculus(out, S, u, 7.75, 0.55, 0.62, detail, { d: 0.02, wide: 0.3, fill: WARM, slot: 'trim' });
  }
  // Harmony, Instrumental Music, the Dance and Lyric Drama.
  for (const [u, dance] of [[-26.15, 0], [-19, 0], [19, 1], [26.15, 0]]) {
    block(out, 'trim', u - 1.2, WINGS, u + 1.2, WINGS + 1.6, -1.2, 3.9, PALE);
    figure(out, 'trim', P, u, 0.55, 3.9, 4.2, detail, PALE, { arms: [[0.22, 1.02, 0.05], [-0.24, dance ? 0.98 : 0.6, 0.12]] });
    for (const k of [-1, 1]) figure(out, 'trim', P, u + k * 0.95, 0.85, 3.9, dance ? 3.2 : 2.9, detail, WARM, { arms: [[k * 0.25, dance ? 0.75 : 0.5, 0.14]] });
    if (detail === 3) figure(out, 'trim', P, u + (dance ? 0.15 : -0.1), 1.2, 3.9, 1.7, 3, PALE, { fat: 1.6, seat: true });
    if (detail === 3) for (const k of [-1, 1]) beam(out, 'trim', P.P(u + k * 0.4, 7, 0.4), P.P(u + k * 1.5, 8.1, 0.35), 0.5, 0.18, PALE);
  }
}

function steps(out, detail) {
  const path = [
    [-17.6, 62.4],
    [-17.6, 67.8],
    [-15.3, 70.3],
    [15.3, 70.3],
    [17.6, 67.8],
    [17.6, 62.4],
  ];
  const run = 3.1,
    n = pick(detail, 1, 2, 5, 10);
  const stairs = [[run, -1.2]];
  for (let i = 0; i < n; i++) {
    const y = ((GROUND + 0.05) * (i + 1)) / n;
    stairs.push([run * (1 - i / n), y], [run * (1 - (i + 1) / n), y]);
  }
  sweep(out, 'trim', path, stairs, STEP, { closed: false });
  lid(out, 'trim', [...path.slice(0, -1), path.at(-1), [17.6, FRONT - 0.2], [-17.6, FRONT - 0.2]], GROUND + 0.05, STEP);
  for (const e of [-1, 1]) {
    const m = pick(detail, 1, 2, 4, 8);
    for (let i = 0; i < m; i++) block(out, 'trim', e * 20.9, WINGS - 0.05, e * 24.4, WINGS + 0.5 + (2.7 * (m - i)) / m, i ? ((GROUND - 0.03) * i) / m - 0.02 : -1.2, ((GROUND - 0.03) * (i + 1)) / m, STEP);
  }
}

const GLYPHS = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.36, 0.78, 0.36]],
  C: [[0.95, 0.8, 0.55, 1], [0.55, 1, 0.05, 0.6], [0.05, 0.6, 0.05, 0.4], [0.05, 0.4, 0.55, 0], [0.55, 0, 0.95, 0.2]],
  D: [[0.08, 0, 0.08, 1], [0.08, 1, 0.6, 1], [0.6, 1, 0.95, 0.6], [0.95, 0.6, 0.95, 0.4], [0.95, 0.4, 0.6, 0], [0.6, 0, 0.08, 0]],
  E: [[0.1, 0, 0.1, 1], [0.1, 0.95, 0.85, 0.95], [0.1, 0.5, 0.7, 0.5], [0.1, 0.05, 0.85, 0.05]],
  G: [[0.95, 0.8, 0.55, 1], [0.55, 1, 0.05, 0.6], [0.05, 0.6, 0.05, 0.4], [0.05, 0.4, 0.55, 0], [0.55, 0, 0.92, 0.15], [0.92, 0.15, 0.92, 0.45]],
  H: [[0.1, 0, 0.1, 1], [0.9, 0, 0.9, 1], [0.1, 0.52, 0.9, 0.52]],
  I: [[0.5, 0, 0.5, 1]],
  L: [[0.1, 0, 0.1, 1], [0.1, 0.05, 0.85, 0.05]],
  M: [[0.08, 0, 0.14, 1], [0.14, 1, 0.5, 0.15], [0.5, 0.15, 0.86, 1], [0.86, 1, 0.92, 0]],
  N: [[0.1, 0, 0.1, 1], [0.1, 1, 0.9, 0], [0.9, 0, 0.9, 1]],
  O: [[0.5, 1, 0.05, 0.62], [0.05, 0.62, 0.05, 0.38], [0.05, 0.38, 0.5, 0], [0.5, 0, 0.95, 0.38], [0.95, 0.38, 0.95, 0.62], [0.95, 0.62, 0.5, 1]],
  P: [[0.1, 0, 0.1, 1], [0.1, 0.95, 0.85, 0.85], [0.85, 0.85, 0.85, 0.55], [0.85, 0.55, 0.1, 0.45]],
  Q: [[0.5, 1, 0.05, 0.62], [0.05, 0.62, 0.05, 0.38], [0.05, 0.38, 0.5, 0], [0.5, 0, 0.95, 0.38], [0.95, 0.38, 0.95, 0.62], [0.95, 0.62, 0.5, 1], [0.6, 0.3, 1, -0.05]],
  R: [[0.1, 0, 0.1, 1], [0.1, 0.95, 0.85, 0.85], [0.85, 0.85, 0.85, 0.6], [0.85, 0.6, 0.1, 0.48], [0.45, 0.5, 0.95, 0]],
  S: [[0.88, 0.85, 0.5, 1], [0.5, 1, 0.12, 0.75], [0.12, 0.75, 0.88, 0.28], [0.88, 0.28, 0.5, 0], [0.5, 0, 0.1, 0.15]],
  T: [[0.5, 0, 0.5, 1], [0.05, 0.95, 0.95, 0.95]],
  U: [[0.1, 1, 0.1, 0.3], [0.1, 0.3, 0.5, 0], [0.5, 0, 0.9, 0.3], [0.9, 0.3, 0.9, 1]],
  Y: [[0.05, 1, 0.5, 0.5], [0.95, 1, 0.5, 0.5], [0.5, 0.5, 0.5, 0]],
};
/** ACADEMIE NATIONALE DE MUSIQUE in gold on red marble, and the pavilions' two arts. */
function lettering(out, detail) {
  for (const [F, words, from, to] of [[S, 'ACADEMIE NATIONALE DE MUSIQUE', -8.8, 8.8], [P, 'CHOREGRAPHIE', -25, -20.2], [P, 'POESIE LYRIQUE', 20.1, 25.1]]) {
    const h = 0.52,
      y = 22.42,
      d = 0.17;
    flat(out, 'trim', F, from - 0.7, to + 0.7, 22.27, 23.08, detail === 1 ? 0.14 : 0.13, detail === 1 ? rgb('b98a55') : ROSE);
    if (detail < 3) continue;
    const pitch = (to - from) / words.length,
      w = 0.055;
    [...words].forEach((letter, i) => {
      if (letter === ' ') return;
      const wide = letter === 'I' ? 0.4 : pitch * 0.76,
        u = from + pitch * (i + 0.5) - wide / 2;
      for (const [a, b, c, e] of GLYPHS[letter]) {
        const p = [u + a * wide, y + b * h],
          q = [u + c * wide, y + e * h];
        const L = Math.hypot(q[0] - p[0], q[1] - p[1]),
          nx = (-(q[1] - p[1]) / L) * w,
          ny = ((q[0] - p[0]) / L) * w;
        quad4(out, 'gilt', F.P(p[0] - nx, p[1] - ny, d), F.P(q[0] - nx, q[1] - ny, d), F.P(q[0] + nx, q[1] + ny, d), F.P(p[0] + nx, p[1] + ny, d), GOLD);
      }
    });
  }
}

// ------------------------------------------------------------------------------------ the attic
const UPPER = [
  [-28.3, 61.9],
  [-17, 61.9],
  [-17, 60.5],
  [17, 60.5],
  [17, 61.9],
  [28.3, 61.9],
  [28.3, 53],
  [29.6, 53],
  [29.6, -64],
  [12.4, -64],
  [12.4, -51.3],
  [-12.4, -51.3],
  [-12.4, -64],
  [-29.6, -64],
  [-29.6, 53],
  [-28.3, 53],
];
function attic(out, detail) {
  if (detail === 0) {
    sweep(out, 'stone', rect(-29, -64, 29, 61.5), [[0, CORNICE - 0.5], [0, 31]], STONE);
    roofs(out, 0);
    return;
  }
  const profile = pick(
    detail,
    0,
    [[0, CORNICE - 0.4], [0, 29], [0.9, 29.5, SHADE], [0.9, ATTIC], [-0.4, ATTIC + 0.1]],
    [[0.1, CORNICE - 0.4], [0.1, 25], [0, 25.1], [0, 28.6], [0.15, 28.8], [0.9, 29.5, DARK], [1, ATTIC], [-0.4, ATTIC + 0.1]],
    [[0.25, CORNICE - 0.4], [0.25, 25.1], [0, 25.3], [0, 28.3], [0.12, 28.4], [0.12, 28.9], [0.3, 29.05, SHADE], [0.85, 29.4, DARK], [0.95, 29.9], [1, ATTIC], [-0.4, ATTIC + 0.1]],
  );
  sweep(out, 'stone', UPPER, profile, STONE);
  roofs(out, detail);
  // The crest of masks: gilded over the front, stone round the rest.
  const gold = (i) => i < 6 || i === UPPER.length - 1;
  for (let i = 0; i < UPPER.length; i++) {
    const F = along(UPPER[i], UPPER[(i + 1) % UPPER.length]);
    const lit = gold(i);
    const slot = lit ? 'gilt' : 'trim',
      color = lit ? GOLD : AGED;
    fbox(out, slot, F, -0.35, F.L + 0.35, ATTIC, ATTIC + (detail === 1 ? 0.9 : 0.45), 0.1, 0.75, color);
    if (detail === 1) continue;
    const n = Math.max(1, Math.round(F.L / (detail === 3 ? (lit ? 1.55 : 3) : lit ? 3.9 : 14)));
    for (let k = 0; k < n; k++) {
      const u = (F.L * (k + 0.5)) / n;
      if (detail === 3 && lit) {
        const p = F.P(u, 0, 0.5);
        lathe(out, slot, [p[0], p[2]], [[ATTIC + 0.4, 0.32, 0.32], [ATTIC + 0.95, 0.58, 0.46], [ATTIC + 1.42, 0.14, 0.14]], 5, color);
      } else stud(out, slot, F, u - 0.42, u + 0.42, ATTIC + 0.4, ATTIC + 1.15, 0.15, 0.6, color, { bottom: false });
    }
    if (detail === 3 && lit && F.L > 10) {
      const m = Math.round(F.L / 1.1);
      for (let k = 0; k <= m; k++) stud(out, 'trim', F, (F.L * k) / m - 0.2, (F.L * k) / m + 0.2, 29.05, 29.42, 0.2, 0.86, PALE, { top: false });
    }
  }
  if (detail < 2) return;
  // Panels and the letters N and E of the Empire on the front's attic.
  const F = facade([0, 60.5], [1, 0]);
  for (const u of MIDDLE) {
    flat(out, 'trim', F, u - 2.1, u + 2.1, 25.8, 28.1, 0.06, WARM);
    oculus(out, F, u, 26.95, 0.7, 0.7, detail, { d: 0.06, wide: 0.3, fill: rgb('8b9aa0'), slot: 'trim' });
    if (detail === 3) for (const k of [-1, 1]) figure(out, 'trim', F, u + k * 1.4, 0.2, 26, 1.7, 3, PALE, { fat: 1.7, seat: true, plain: true });
  }
  for (const u of PIERS) {
    stud(out, 'trim', F, u - 1.15, u + 1.15, 24.4, 25.7, 0, 0.7, PALE);
    for (const k of [-1, 1]) figure(out, 'trim', F, u + k * 0.6, 0.45, 25.7, 2.9, detail, PALE, { plain: true });
    oculus(out, F, u, 27.5, 0.45, 0.5, detail, { d: 0.65, wide: 0.2, fill: rgb('7c3f35'), slot: 'trim' });
  }
  if (detail < 3) return;
  for (const e of [-1, 1]) {
    const G = sideOf(e, 29.6);
    for (const z of [44, 37, 30, 23, 16, 9, 2, -5, -12, -19, -26, -33, -40, -47, -57]) flat(out, 'trim', G, G.at(z) - 1.6, G.at(z) + 1.6, 26.7, 28.1, 0.06, WARM);
  }
}

/** The attic's low zinc roof round the auditorium, and the hipped roofs behind the stage house. */
function roofs(out, detail) {
  const y = ATTIC + 0.05,
    Y = 33.6;
  const X = 28.6,
    x = 18;
  const outer = [[-X, 60.4], [X, 60.4], [X, -13.2], [-X, -13.2]],
    inner = [[-x, 51], [x, 51], [x, -13.2], [-x, -13.2]];
  for (const i of [0, 1, 3]) {
    const j = (i + 1) % 4;
    quad4(out, 'lead', [outer[i][0], y, outer[i][1]], [outer[j][0], y, outer[j][1]], [inner[j][0], Y, inner[j][1]], [inner[i][0], Y, inner[i][1]], ZINC);
  }
  lid(out, 'lead', inner, Y, SEAM);
  if (detail > 1) for (const e of [-1, 1]) beam(out, 'lead', [e * x, Y + 0.03, 51], [e * (X - 0.4), y + 0.15, 60], 0.35, 0.25, SEAM);
  if (detail === 3)
    for (const z of [45, 37, 29]) for (const e of [-1, 1]) block(out, 'lead', e * 21.4, z - 1.2, e * 24, z + 1.2, 31.6, 33.1, SEAM);
  for (const e of [-1, 1]) {
    const a = detail ? 13 : 12.4,
      b = detail ? 29 : 29;
    const ring = rect(Math.min(e * a, e * b), detail ? -63.4 : -64, Math.max(e * a, e * b), -51.3);
    const top = rect(Math.min(e * (a + 5), e * (b - 5)), -57.8, Math.max(e * (a + 5), e * (b - 5)), -51.3);
    for (const i of [1, 2, 3]) {
      const j = (i + 1) % 4;
      quad4(out, 'lead', [ring[i][0], y, ring[i][1]], [ring[j][0], y, ring[j][1]], [top[j][0], 33.4, top[j][1]], [top[i][0], 33.4, top[i][1]], ZINC);
    }
    lid(out, 'lead', top, 33.4, SEAM);
    if (detail > 1) for (const q of [17.5, 21.6]) chimney(out, e * q, -59, 3, 1.3, 31.5, 35.4, detail);
  }
  if (detail === 0) lid(out, 'lead', rect(-12.4, -64, 12.4, -51.3), 31, ZINC);
}

// ------------------------------------------------------------------------------------ the auditorium
const DOME = [
  [43.4, 17.5],
  [44.7, 17.1],
  [46.1, 16],
  [47.5, 14.1],
  [48.7, 11.6],
  [49.6, 8.6],
  [50.1, 5.8],
];
const hoop = (y, r) => [y, r, r];
const round = (r, a) => facade([r * Math.sin(a), r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
function auditorium(out, detail) {
  const n = pick(detail, 10, 12, 20, 40);
  const drum = pick(
    detail,
    [hoop(31, 18.4), hoop(43.4, 18.6)],
    [hoop(31, 18.4), hoop(40.8, 18.4), hoop(41.6, 19.3), hoop(43.2, 19.3), hoop(43.4, 17.5)],
    [hoop(30.5, 18.7), hoop(35.4, 18.7), hoop(35.5, 18.4), hoop(40.4, 18.4), hoop(41.4, 19.4), hoop(41.8, 19.5), hoop(41.9, 19), hoop(43.2, 19), hoop(43.4, 17.4)],
    [hoop(30.5, 18.75), hoop(35.2, 18.75), hoop(35.35, 18.9), hoop(35.6, 18.9), hoop(35.7, 18.4), hoop(40.2, 18.4), hoop(40.4, 18.65), hoop(41, 18.7), hoop(41.2, 19.3), hoop(41.7, 19.5), hoop(41.8, 19), hoop(42.9, 19), hoop(43, 19.15), hoop(43.2, 19.15), hoop(43.35, 17.3)],
  );
  lathe(out, 'stone', [0, 0], drum, n, AGED, { capTop: false, capBottom: false });
  const shell = detail === 0 ? [DOME[0], DOME[3], DOME[6]] : detail === 1 ? [DOME[0], DOME[2], DOME[4], DOME[6]] : detail === 2 ? [DOME[0], DOME[2], DOME[3], DOME[4], DOME[6]] : DOME;
  lathe(out, 'lead', [0, 0], shell.map(([y, r]) => hoop(y, r)), n, COPPER);
  if (detail === 0) {
    lathe(out, 'lead', [0, 0], [hoop(50, 5), hoop(54.4, 5.6), hoop(58, 0.6)], 6, COPPER);
    return;
  }
  const bays = detail === 1 ? 12 : 24;
  for (let i = 0; i < bays; i++) {
    const a = ((i + 0.5) / bays) * 2 * Math.PI;
    const r = 18.4 * Math.cos(Math.PI / n);
    if (Math.cos(a) < -0.72 && detail > 1) continue; // against the stage house
    const F = round(r + (detail === 3 ? 0.06 : 0.14), a);
    if (detail === 1) {
      oculus(out, F, 0, 38, 1.05, 1.05, 1, { d: 0.05 });
      continue;
    }
    oculus(out, F, 0, 38, 0.95, 0.95, detail, { wide: 0.4, fill: i % 2 ? GLASS : rgb('6b5f45'), lyre: true, ring: PALE });
    const G = round(18.5, (i / bays) * 2 * Math.PI);
    if (detail === 3) {
      stud(out, 'trim', G, -0.35, 0.35, 35.7, 40.3, -0.3, 0.32, PALE, { bottom: false, top: false });
      stud(out, 'trim', G, -0.45, 0.45, 39, 40.4, 0, 0.7, WARM);
      // Masks round the parapet, on the ribs.
      const p = G.P(0, 0, 0.45);
      lathe(out, 'trim', [p[0], p[2]], [[42.3, 0.5, 0.5], [43.6, 0.74, 0.74], [44.5, 0.2, 0.2]], 6, PALE);
      for (const k of [-0.25, 0.25]) stud(out, 'trim', round(19.02, ((i + 0.5 + k) / bays) * 2 * Math.PI), -0.8, 0.8, 42.1, 42.75, -0.1, 0.18, WARM);
    } else stud(out, 'trim', G, -0.5, 0.5, 42.5, 44.2, -0.4, 0.9, PALE);
  }
  if (detail > 1)
    for (let i = 0; i < bays; i += detail === 2 ? 2 : 1) {
      const F = (r) => round(r, (i / bays) * 2 * Math.PI);
      for (let k = 0; k + 1 < shell.length; k++) {
        const [y, r] = shell[k],
          [Y, R] = shell[k + 1];
        const w = 0.28;
        quad4(out, 'lead', F(r + 0.12).P(-w, y + 0.06, 0), F(r + 0.12).P(w, y + 0.06, 0), F(R + 0.12).P(w * 0.8, Y + 0.12, 0), F(R + 0.12).P(-w * 0.8, Y + 0.12, 0), RIB);
      }
    }
  // The lantern: an open colonnade under a crown of masks.
  const m = pick(detail, 0, 5, 8, 14);
  lathe(out, 'lead', [0, 0], [hoop(49.9, 6.1), hoop(50.7, 5.9), hoop(50.8, 4.9), hoop(51.2, 4.9)], m, BRONZE);
  lathe(out, 'glass', [0, 0], [hoop(51.1, 4), hoop(53.4, 4)], m, VOID, { capTop: false });
  lathe(out, 'lead', [0, 0], [hoop(53.2, 4.7), hoop(53.4, 5.5), hoop(54.3, 5.9), hoop(54.5, 5.2), hoop(55.6, 1.6), hoop(55.7, 1.2)], m, COPPER, { capBottom: true });
  if (detail > 1)
    for (let i = 0; i < 12; i++) {
      const F = round(4.65, ((i + 0.5) / 12) * 2 * Math.PI);
      stud(out, 'lead', F, -0.3, 0.3, 51.1, 53.3, -0.4, 0.25, rgb('6d7a55'), { bottom: false, top: false });
      if (detail === 3) stud(out, 'lead', round(5.5, (i / 12) * 2 * Math.PI), -0.34, 0.34, 53.7, 54.95, -0.3, 0.75, BRONZE);
    }
  lathe(out, 'lead', [0, 0], detail === 1 ? [hoop(55.4, 1.3), hoop(56.6, 2.1), hoop(58.4, 0.2)] : [hoop(55.5, 1.4), hoop(56, 1.2), hoop(56.5, 1.9), hoop(57, 2.1), hoop(57.1, 1), hoop(57.6, 0.55), hoop(58, 0.7), hoop(58.5, 0.1)], detail === 3 ? 10 : 6, BRONZE);
}

// ------------------------------------------------------------------------------------ the stage house
const HOUSE = { x: 29.1, z0: -51.1, z1: -12.9 };
const CAP = 3.5; // width of the corner piers
const SLOPE = (PEAK - EAVE) / (HOUSE.x - CAP);
const line = (u) => PEAK - Math.abs(u) * SLOPE;

function stage(out, detail) {
  const { x, z0, z1 } = HOUSE;
  const ring = rect(-x, z0, x, z1);
  const N = facade([0, z0], [-1, 0]),
    F = facade([0, z1], [1, 0]);
  const foot = 25;
  if (detail === 0) {
    for (const G of [N, F]) fan(out, 'stone', [[-x, foot], [x, foot], [x, EAVE], [0, PEAK], [-x, EAVE]].map(([a, b]) => G.P(a, b, 0)), AGED);
    for (const e of [-1, 1]) {
      const G = sideOf(e, x);
      flat(out, 'stone', G, Math.min(G.at(z0), G.at(z1)), Math.max(G.at(z0), G.at(z1)), foot, EAVE, 0, AGED);
      const p = [[0, PEAK, z1], [e * x, EAVE, z1], [e * x, EAVE, z0], [0, PEAK, z0]];
      quad4(out, 'lead', ...(e > 0 ? p : p.reverse()), ZINC);
    }
    return;
  }
  // The walls, with their strings and the frieze of garlands under the side cornices.
  const wallTop = EAVE - 1.2;
  for (const e of [-1, 1]) {
    const G = sideOf(e, x);
    const a = Math.min(G.at(z0), G.at(z1)),
      b = Math.max(G.at(z0), G.at(z1));
    flat(out, 'stone', G, a, b, foot, wallTop, 0, AGED);
    stud(out, 'trim', G, a, b, 40.9, 42, 0, detail === 1 ? 0.3 : 0.35, PALE);
    if (detail > 1) stud(out, 'trim', G, a + CAP, b - CAP, 35.6, 35.95, 0, 0.3, PALE);
    if (detail > 1) flat(out, 'trim', G, a + CAP, b - CAP, 42.4, 44.4, 0.14, WARM);
    if (detail === 3) stud(out, 'trim', G, a, b, 44.4, 44.75, 0, 0.5, PALE);
    stud(out, 'trim', G, a, b, detail === 1 ? 44.7 : 45.2, EAVE, -1.4, 1.15, PALE);
    flat(out, 'trim', G, b, a, detail === 1 ? 44.7 : 45.2, EAVE, -1.4, PALE);
    // The slope behind the parapet.
    const p = [[0, line(0) - 0.75, z1 - 1.2], [e * (x - 1), line(x - 1) - 0.75, z1 - 1.2], [e * (x - 1), line(x - 1) - 0.75, z0 + 1.2], [0, line(0) - 0.75, z0 + 1.2]];
    quad4(out, 'lead', ...(e > 0 ? p : p.reverse()), ZINC);
    wallBays(out, G, a + CAP, b - CAP, 9, detail);
    if (detail === 3) {
      const n = 12;
      for (let i = 0; i < n; i++) garland(out, G, a + CAP + ((b - a - 2 * CAP) * (i + 0.5)) / n, 43.4, 2.5);
      const m = Math.round((b - a - 2 * CAP) / 1.15);
      for (let i = 0; i <= m; i++) stud(out, 'trim', G, a + CAP + ((b - a - 2 * CAP) * i) / m - 0.2, a + CAP + ((b - a - 2 * CAP) * i) / m + 0.2, 44.75, 45.2, 0.1, 0.95, PALE, { top: false });
      // Roof lights and vents.
      for (const [s, t, w, l] of [[0.2, 0.2, 3, 5], [0.2, 0.62, 3, 8], [0.42, 0.35, 2.2, 6], [0.42, 0.75, 2.2, 5], [0.62, 0.15, 2.2, 5], [0.62, 0.5, 2.4, 7], [0.8, 0.3, 2, 6], [0.8, 0.7, 2, 6]]) {
        const u = e * s * (x - 2),
          z = z1 - 3 - t * 30;
        const y = (q) => line(q) - 0.55;
        const r = [[u - w / 2, y(u - w / 2), z], [u + w / 2, y(u + w / 2), z], [u + w / 2, y(u + w / 2), z - l], [u - w / 2, y(u - w / 2), z - l]];
        quad4(out, 'glass', ...r, rgb('565e66'));
      }
    }
  }
  if (detail > 1) block(out, 'lead', -1.1, z1 - 7, 1.1, z0 + 6, PEAK - 1.3, PEAK - 0.35, SEAM);
  for (const [G, back] of [[F, false], [N, true]]) gable(out, G, back, detail);
  // Corner piers: they flare into huge consoles carved with eagles.
  for (const a of [-1, 1])
    for (const [z, s] of [[z1, 1], [z0, -1]]) corner(out, a * x, z, a, s, detail);
}

/** Pilasters, roundels with lyres and slit windows along one wall of the stage house. */
function wallBays(out, F, a, b, n, detail, { from = 0, to = n } = {}) {
  for (let i = from; i < to; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    const w = (b - a) / n;
    oculus(out, F, u, 38.2, detail === 1 ? 1.05 : 0.9, detail === 1 ? 1.05 : 0.9, detail, { wide: 0.38, fill: i % 2 ? rgb('a89a78') : GLASS, slot: i % 2 ? 'trim' : 'glass', lyre: true, ring: PALE });
    if (detail < 2) continue;
    if (i % 2 === 0) flat(out, 'glass', F, u - 0.25, u + 0.25, 32.2, 35, 0.12, VOID);
    if (detail === 3) {
      if (i > from) stud(out, 'trim', F, u - w / 2 - 0.4, u - w / 2 + 0.4, 31, 40.9, 0, 0.22, STONE, { bottom: false, top: false });
      if (i > from) stud(out, 'trim', F, u - w / 2 - 0.42, u - w / 2 + 0.42, 39.4, 40.9, 0, 0.6, WARM);
    }
  }
}

/** A carved swag with its cartouche, on the friezes. */
function garland(out, F, u, y, w, tilt = 0) {
  const Q = (a, h, d) => F.P(u + a, y + h + a * tilt, d);
  const p = [[-w * 0.5, 0.4], [-w * 0.26, -0.3], [w * 0.26, -0.3], [w * 0.5, 0.4]];
  for (let i = 0; i < 3; i += 2) {
    const [a, b] = p[i],
      [c, e] = p[i + 1];
    quad4(out, 'trim', Q(a, b - 0.32, 0.16), Q(c, e - 0.32, 0.16), Q(c, e, 0.5), Q(a, b, 0.5), SHADE);
    quad4(out, 'trim', Q(a, b, 0.5), Q(c, e, 0.5), Q(c, e + 0.3, 0.16), Q(a, b + 0.3, 0.16), PALE);
  }
  const o = oval(0, 0, 0.62, 0.85, 6),
    s = o.map(([a, b]) => [a * 0.66, b * 0.66]);
  fan(out, 'trim', s.map(([a, b]) => Q(a, b, 0.66)), PALE);
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    quad4(out, 'trim', Q(...o[i], 0.14), Q(...o[j], 0.14), Q(...s[j], 0.66), Q(...s[i], 0.66), WARM);
  }
}

function gable(out, F, back, detail) {
  const { x } = HOUSE;
  const inner = x - CAP;
  const Q = F.P;
  const foot = 25;
  // The wall up to the raking cornice.
  fan(out, 'stone', [[-x, foot], [x, foot], [x, EAVE - 1.2], [inner, EAVE - 1.2], [0, PEAK - 1.2], [-inner, EAVE - 1.2], [-x, EAVE - 1.2]].map(([a, b]) => Q(a, b, 0)), AGED);
  // Raking cornice: [drop below the top line, projection].
  const rows = pick(
    detail,
    0,
    [[3.9, 0], [3.9, 0.3], [1.9, 0.3], [1.5, 1.15], [0, 1.15]],
    [[4.1, 0], [4, 0.25], [2.1, 0.25, WARM], [1.9, 0.5], [1.3, 1.1, DARK], [0, 1.2]],
    [[4.2, 0], [4.1, 0.3], [3.9, 0.3], [3.85, 0.14], [2.05, 0.14, WARM], [2, 0.42], [1.75, 0.5], [1.3, 0.52, SHADE], [1.2, 1.05, DARK], [0.4, 1.15], [0, 1.25]],
  );
  for (const e of [-1, 1]) {
    const at = (drop, u, d) => Q(e * u, line(u) - drop, d);
    const put = (slot, color, ...p) => quad4(out, slot, ...(e > 0 ? p : p.reverse()), color);
    for (let i = 0; i + 1 < rows.length; i++) {
      const [a, d] = rows[i],
        [b, D, tint = PALE] = rows[i + 1];
      put('trim', tint, at(a, 0, d), at(a, inner + 0.3, d), at(b, inner + 0.3, D), at(b, 0, D));
    }
    // The coping above it, front, top and back.
    const last = rows.at(-1)[1];
    put('trim', PALE, at(0, 0, last), at(0, inner + 0.3, last), at(0, inner + 0.3, -0.2), at(0, 0, -0.2));
    put('trim', PALE, at(0, 0, -0.2), at(0, inner + 0.3, -0.2), at(-0.9, inner + 0.3, -0.2), at(-0.9, 0, -0.2));
    put('trim', PALE, at(-0.9, 0, -0.2), at(-0.9, inner + 0.3, -0.2), at(-0.9, inner + 0.3, -1.6), at(-0.9, 0, -1.6));
    put('trim', PALE, at(-0.9, 0, -1.6), at(-0.9, inner + 0.3, -1.6), at(1.5, inner + 0.3, -1.6), at(1.5, 0, -1.6));
    if (detail === 3) {
      const n = 10;
      for (let i = 0; i < n; i++) {
        const u = 1.4 + ((inner - 2.6) * (i + 0.5)) / n;
        garland(out, F, e * u, line(u) - 2.95, 2.3, -e * SLOPE);
      }
      const m = 15;
      for (let i = 0; i <= m; i++) {
        const u = 0.4 + ((inner - 0.6) * i) / m;
        beam(out, 'trim', at(1.5, u, 0.5), at(1.5, u, 1.05), 0.42, 0.42, PALE);
      }
    }
  }
  stud(out, 'trim', F, -inner, inner, 40.9, 42, 0, detail === 1 ? 0.3 : 0.35, PALE);
  if (detail > 1) stud(out, 'trim', F, -inner, inner, 35.6, 35.95, 0, 0.3, PALE);
  // Eleven bays; the middle of the rear holds the great arched window.
  const bays = 15;
  if (back) {
    wallBays(out, F, -inner, inner, bays, detail, { from: 0, to: 5 });
    wallBays(out, F, -inner, inner, bays, detail, { from: 10, to: 15 });
    centre(out, F, detail);
  } else {
    wallBays(out, F, -inner, inner, bays, detail, { from: 0, to: 3 });
    wallBays(out, F, -inner, inner, bays, detail, { from: 12, to: 15 });
  }
}

/** The rear gable's middle: an arched window of three lights over three square ones, and Minerva's head. */
function centre(out, F, detail) {
  if (detail === 1) {
    for (const u of [-3.6, 0, 3.6]) {
      flat(out, 'glass', F, u - 1.4, u + 1.4, 42.2, u ? 45.6 : 46.8, 0.14, GLASS);
      flat(out, 'glass', F, u - 1.4, u + 1.4, 37, 40.4, 0.14, GLASS);
    }
    return;
  }
  const n = detail === 3 ? 14 : 7;
  const arc = (R, up) => roundArch(R, n).map(([a, y]) => [a, 42.3 + up + y * 0.86]);
  const wide = arc(5.6, 0.9),
    clear = arc(4.75, 0.2);
  pane(out, 'glass', F, [[-4.75, 42.1], ...clear, [4.75, 42.1]], 0.1, GLASS);
  reveal(out, 'trim', F, wide, clear, 0.75, 0.75, PALE);
  reveal(out, 'trim', F, wide, wide, 0.75, 0, PALE);
  reveal(out, 'trim', F, clear, clear, 0.1, 0.75, SHADE);
  for (const u of [-1.6, 1.6]) stud(out, 'trim', F, u - 0.35, u + 0.35, 42.1, 46, 0.1, 0.45, PALE, { bottom: false });
  for (const u of [-3.3, 0, 3.3]) {
    flat(out, 'glass', F, u - 1.15, u + 1.15, 36.9, 40.4, 0.1, GLASS);
    if (detail === 3) for (const k of [-0.4, 0.4]) flat(out, 'door', F, u + k - 0.06, u + k + 0.06, 36.9, 40.4, 0.14, rgb('6b3f34'));
    flat(out, 'glass', F, u - 0.25, u + 0.25, 32.2, 35, 0.12, VOID);
  }
  for (const u of [-5.2, -1.65, 1.65, 5.2]) stud(out, 'trim', F, u - 0.45, u + 0.45, 30.6, 40.9, 0, 0.35, PALE, { bottom: false });
  if (detail < 3) return;
  for (const k of [-0.75, 0.75]) flat(out, 'door', F, k - 0.06, k + 0.06, 42.1, 46.7, 0.14, rgb('6b3f34'));
  flat(out, 'door', F, -4.4, 4.4, 44.6, 44.8, 0.14, rgb('6b3f34'));
  for (const u of [-5.4, 5.4]) {
    const [cx, , cz] = F.P(u, 0, 0.6);
    lathe(out, 'trim', [cx, cz], [[39.3, 0.2, 0.2], [40.2, 0.7, 0.6], [41.4, 0.85, 0.7], [42.3, 0.95, 0.7], [42.8, 0.3, 0.3]], 7, WARM);
  }
  const [cx, , cz] = F.P(0, 0, 0.9);
  lathe(out, 'trim', [cx, cz], [[46.7, 0.5, 0.5], [47.6, 1.5, 0.8], [48.5, 1.6, 0.8], [49, 0.55, 0.5], [49.5, 0.85, 0.8], [50.4, 0.9, 0.85], [51.2, 0.4, 0.4]], 8, PALE);
  for (const e of [-1, 1]) for (const q of [0.5, 1.1]) beam(out, 'trim', F.P(e * 0.6, 47, 0.5), F.P(e * (1.4 + q), 47.4 + 1.5 * q, 0.5), 0.5, 0.3, WARM);
}

function corner(out, x, z, a, s, detail) {
  // The pier's outer faces are at x and z; it widens outward (a, s) from 37.5 to the cap.
  const box = (y, Y, g, G, slot, color) => {
    const r = (k) => {
      const q = [
        [x - a * CAP, z - s * CAP],
        [x + a * k, z - s * CAP],
        [x + a * k, z + s * k],
        [x - a * CAP, z + s * k],
      ];
      return q;
    };
    const lo = r(g),
      hi = r(G);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const p = [[lo[i][0], y, lo[i][1]], [lo[j][0], y, lo[j][1]], [hi[j][0], Y, hi[j][1]], [hi[i][0], Y, hi[i][1]]];
      quad4(out, slot, ...(a * s > 0 ? p.reverse() : p), color);
    }
    const top = hi.map(([p, q]) => [p, Y, q]),
      foot = lo.map(([p, q]) => [p, y, q]);
    fan(out, slot, a * s > 0 ? top.reverse() : top, color);
    fan(out, slot, a * s > 0 ? foot : foot.reverse(), color);
  };
  if (detail === 1) {
    box(37.4, EAVE + 0.02, 0.12, 1.5, 'trim', WARM);
    return box(EAVE + 0.02, EAVE + 1.3, -0.4, -0.4, 'trim', PALE);
  }
  box(foot0, 37.4, 0.12, 0.12, 'stone', STONE);
  box(37.4, 44.85, 0.12, 1.3, 'trim', WARM);
  box(44.85, EAVE + 0.02, 1.3, 1.5, 'trim', PALE);
  box(EAVE + 0.02, EAVE + 1.3, -0.4, -0.4, 'trim', PALE);
  // Eagles with a cartouche on the two outer faces.
  for (const F of [sideAt(x, z, a, s, true), sideAt(x, z, a, s, false)]) {
    const u = 0;
    if (detail === 3) {
      fan(out, 'trim', oval(u, 39.4, 1, 1.3, 8).map(([p, q]) => F.P(p, q, 1)), PALE);
      figure(out, 'trim', F, u, 0.95, 40.8, 3.6, 3, PALE, { fat: 1.2, plain: true });
      for (const k of [-1, 1]) beam(out, 'trim', F.P(k * 0.4, 42.2, 0.9), F.P(k * 1.45, 44.4, 1.1), 1.0, 0.3, PALE);
    } else flat(out, 'trim', F, -1.2, 1.2, 38.6, 44, 1.3, PALE);
  }
}
const foot0 = 25;
/** The outer face of a corner pier, along x (true) or z; u = 0 in its middle. */
function sideAt(x, z, a, s, alongX) {
  const m = CAP / 2 - 0.2;
  return alongX ? facade([x - a * m, z], [s, 0]) : facade([x, z - s * m], [0, -a]);
}

// ------------------------------------------------------------------------------------ statues on the roofs
/** A spread wing: a thin plate in the facade's plane, rooted at (u, y) and rising on side e. */
function wing(out, slot, F, u, y, d, e, h, color, thick = 0.16) {
  const shape = [[0, -0.12], [0.34, 0.02], [0.62, 0.3], [0.86, 0.78], [0.74, 1.12], [0.42, 0.86], [0.12, 0.42]];
  const ring = shape.map(([a, b]) => [u + e * a * h, y + b * h]);
  if (e < 0) ring.reverse();
  const at = ([a, b], k) => F.P(a, b, d - (0.3 * Math.abs(a - u)) + k * thick);
  fan(out, slot, ring.map((p) => at(p, 1)), color);
  fan(out, slot, ring.map((p) => at(p, 0)).reverse(), color);
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    quad4(out, slot, at(p, 0), at(q, 0), at(q, 1), at(p, 1), color);
  }
}
function statues(out, detail) {
  // Harmony and Poetry, gilded, over the front's pavilions.
  for (const e of [-1, 1]) {
    const u = e * 22.6,
      z = 57.6;
    const F = facade([0, z], [1, 0]);
    if (detail === 0) {
      lathe(out, 'gilt', [u, z], [[31, 2.2, 2.2], [34.5, 2, 1.6], [41, 0.7, 0.5]], 4, GOLD);
      continue;
    }
    block(out, 'trim', u - 3.2, z - 2.6, u + 3.2, z + 2.6, ATTIC, 32.6, PALE);
    block(out, 'gilt', u - 2.5, z - 2, u + 2.5, z + 2, 32.55, 33.6, GOLD);
    if (detail === 1) {
      lathe(out, 'gilt', [u, z], [[33.5, 2, 1.5], [36, 1, 0.9], [39, 0.9, 0.6], [40.6, 0.3, 0.3]], 5, GOLD);
      for (const k of [-1, 1]) wing(out, 'gilt', F, u + k * 0.2, 37.8, -0.5, k, 3.4, GOLD);
      continue;
    }
    figure(out, 'gilt', F, u, 0, 33.6, 7, detail, GOLD, { far: true, arms: [[-e * 0.24, 1.0, 0.05], [e * 0.2, 0.66, 0.15]] });
    for (const k of [-1, 1]) {
      wing(out, 'gilt', F, u + k * 0.3, 38.1, -0.45, k, 3.6, GOLD);
      figure(out, 'gilt', F, u + k * 1.75, 0.3, 33.6, 3.6, detail, GOLD, { seat: true, fat: 1.15, arms: [[k * 0.3, 0.4, 0.2]] });
    }
  }
  // Apollo lifting his lyre, between Poetry and Music.
  const F = facade([0, HOUSE.z1 - 0.3], [1, 0]);
  if (detail === 0) {
    lathe(out, 'lead', [0, HOUSE.z1 - 0.3], [[56, 1.6, 1.4], [62, 1.5, 1.2], [67.4, 0.4, 0.4]], 4, BRONZE);
    for (const e of [-1, 1]) {
      lathe(out, 'stone', [e * 27.4, HOUSE.z0 + 1.7], [[EAVE, 1.2, 1.2], [57, 0.4, 0.4]], 4, AGED);
      lathe(out, 'lead', [e * 27.4, HOUSE.z1 - 1.7], [[EAVE, 1.6, 1.3], [52, 0.6, 1.4]], 4, BRONZE);
    }
    lathe(out, 'stone', [0, HOUSE.z0 + 0.6], [[56, 1.5, 1.2], [62, 1.1, 0.9]], 4, AGED);
    return;
  }
  block(out, 'trim', -1.9, HOUSE.z1 - 1.9, 1.9, HOUSE.z1 + 1.1, PEAK - 1.2, 59, PALE);
  if (detail > 1) abox(out, 'trim', [-2.15, 58.75, HOUSE.z1 - 2.15], [2.15, 59.2, HOUSE.z1 + 1.35], PALE);
  block(out, 'lead', -1.6, HOUSE.z1 - 1.6, 1.6, HOUSE.z1 + 0.8, 59.15, 60, BRONZE);
  if (detail === 1) {
    lathe(out, 'lead', [0, HOUSE.z1 - 0.3], [[60, 1.7, 1.2], [63, 1.2, 0.8], [66, 0.5, 0.4]], 5, BRONZE);
    block(out, 'gilt', -0.4, HOUSE.z1 - 0.5, 0.4, HOUSE.z1, 66, 67.8, GOLD);
  } else {
    figure(out, 'lead', F, 0, 0, 60, 5.8, detail, BRONZE, { far: true, arms: [[0.05, 1.12, 0.08], [-0.05, 1.12, 0.08]] });
    for (const k of [-1, 1]) figure(out, 'lead', F, k * 1.15, 0.1, 60, 4, detail, BRONZE, { seat: true, fat: 0.95, arms: [[k * 0.22, 0.45, 0.15]] });
    for (const k of [-1, 1]) beam(out, 'gilt', F.P(k * 0.25, 66.3, 0.45), F.P(k * 0.5, 67.9, 0.45), 0.24, 0.24, GOLD);
    beam(out, 'gilt', F.P(-0.6, 67.4, 0.45), F.P(0.6, 67.4, 0.45), 0.22, 0.22, GOLD);
    fbox(out, 'gilt', F, -0.42, 0.42, 66, 66.45, 0.3, 0.6, GOLD, { bottom: true });
  }
  // Pegasus at the two front corners, obelisks at the rear ones, and the scrolled finial of the rear gable.
  for (const e of [-1, 1]) {
    const G = facade([e * 27.4, HOUSE.z1 - 1.7], [e, 0]);
    const y = EAVE + 1.25;
    const B = (a, b, w, d = w) => beam(out, 'lead', G.P(...a), G.P(...b), w, d, BRONZE);
    block(out, 'trim', e * 26.1, HOUSE.z1 - 3, e * 28.7, HOUSE.z1 - 0.4, y - 0.05, y + 0.6, PALE);
    if (detail === 1) {
      B([-1.2, y + 0.6, 0], [0.9, y + 3.6, 0], 1.2);
      B([0.9, y + 3.2, 0], [1.6, y + 4.8, 0], 0.7);
    } else {
      // A rearing horse: haunches, chest, neck, head, forelegs, wings; the Fame beside it.
      B([-1.3, y + 1.6, 0], [0.8, y + 3, 0], 1.15);
      B([-1.2, y + 0.55, 0.3], [-0.9, y + 1.9, 0.3], 0.5);
      B([-1.2, y + 0.55, -0.3], [-0.9, y + 1.9, -0.3], 0.5);
      B([0.6, y + 2.8, 0], [1.3, y + 4.4, 0], 0.75);
      B([1.15, y + 4.5, 0], [2, y + 4.1, 0], 0.5);
      B([0.9, y + 2.6, 0.3], [1.9, y + 2.4, 0.4], 0.36);
      B([0.9, y + 2.6, -0.3], [1.9, y + 3, -0.4], 0.36);
      for (const k of [-1, 1]) wing(out, 'lead', G, 0.3, y + 2.9, k * 0.55, -1, 2.6, BRONZE);
      figure(out, 'lead', G, 0.2, 0.75, y + 0.55, 3.4, detail, BRONZE, { arms: [[0.25, 0.9, 0.05]] });
    }
    const c = [e * 27.4, HOUSE.z0 + 1.7];
    lathe(out, 'stone', c, detail === 1 ? [[EAVE + 1.2, 1.7, 1.7], [49.4, 1.2, 1.2], [56.4, 0.65, 0.65], [57.4, 0, 0]] : [[EAVE + 1.25, 1.75, 1.75], [48.4, 1.75, 1.75], [48.8, 1.35, 1.35], [49.6, 1.3, 1.3], [49.8, 1.5, 1.5], [50.1, 1.12, 1.12], [56.2, 0.72, 0.72], [57, 0.1, 0.1]], 4, AGED, { rotation: Math.PI / 4 });
    if (detail > 1) lathe(out, 'lead', c, [[56.8, 0.2, 0.2], [57.4, 0.32, 0.32], [58.2, 0.12, 0.12], [59.8, 0.1, 0.1]], 5, IRON);
  }
  const R = facade([0, HOUSE.z0 + 0.6], [-1, 0]);
  block(out, 'trim', -1.9, HOUSE.z0 - 0.9, 1.9, HOUSE.z0 + 2, PEAK - 1.2, 58.6, PALE);
  const [x0, , z] = R.P(0, 0, 0);
  if (detail === 1) return void lathe(out, 'trim', [x0, z], [[58.6, 1.5, 1.2], [60, 1.1, 0.9], [62.6, 1.3, 0.8]], 5, AGED);
  lathe(out, 'trim', [x0, z], [[58.6, 1.7, 1.3], [59.2, 1.2, 1], [60.2, 1.5, 1.1], [61.6, 1.45, 1], [62.2, 1.75, 1.1], [62.7, 1.1, 0.7], [62.9, 0.5, 0.4]], detail === 3 ? 10 : 6, AGED);
  for (const k of [-1, 1]) beam(out, 'trim', R.P(k * 1.6, 58.7, 0), R.P(k * 1.35, 62, 0.1), 0.5, 1.2, WARM);
  if (detail === 3) oculus(out, R, 0, 60.9, 0.5, 0.9, 3, { d: 1.05, wide: 0.25, fill: WARM, slot: 'trim' });
}

// ------------------------------------------------------------------------------------ the forecourts
/** The balustrade round the building, from the front's east corner to the court, then the west side. */
const FENCE_EAST = [
  [33.8, 44],
  [40.4, 44],
  [47.4, 32.5],
  [60, 12],
  [60, -24.6],
  [49.8, -40.6],
  [40.6, -54.8],
  [28, -74],
];
const FENCE_WEST = [
  [-21.7, -86],
  [-34, -65],
  [-49.8, -40.4],
  [-49.8, -36.4],
];
const FENCE_WEST2 = [
  [-49.8, 26],
  [-49.8, 30],
  [-41, 44.4],
  [-33.8, 44],
];
/** The Emperor's two carriage ramps, by their centre lines, from the street up to the pavilion's ends. */
const RAMP_N = [
  [-66, -9.2],
  [-60.8, -11.2],
  [-57.4, -15.8],
  [-54.6, -25],
  [-52.4, -29.4],
  [-48.8, -31.4],
  [-45, -30.7],
  [-42.4, -27.8],
  [-41.6, -20.8],
];
const RAMP_S = [
  [-66, -0.4],
  [-60.8, 1],
  [-57.2, 5.6],
  [-54.6, 14.8],
  [-52.4, 19.2],
  [-48.8, 21.2],
  [-45, 20.5],
  [-42.4, 17.6],
  [-41.6, 10.5],
];
function forecourt(out, detail) {
  const rail = (path, y0 = () => -1.2, top = 1.25) => {
    for (let i = 0; i + 1 < path.length; i++) {
      const F = along(path[i], path[i + 1]);
      if (detail === 3) balustrade(out, F, 0, F.L, 0.35, top, 0.2, 3, { step: 1.6 });
      fbox(out, 'trim', F, 0, F.L, y0(), detail === 3 ? 0.4 : top, -0.25, 0.25, PALE);
    }
  };
  // Seen from outside, the fences run counterclockwise like the walls.
  rail(FENCE_EAST);
  rail(FENCE_WEST);
  rail(FENCE_WEST2);
  // The curved wall of the rear court and its monumental gate.
  const court = [[15.6, -85.4], [15.6, -88.8], [12.2, -95.1], [8.5, -97.4], [5, -97.6]];
  const wallTop = 3.2;
  for (const e of [-1, 1])
    for (let i = 0; i + 1 < court.length; i++) {
      const p = [e * court[i][0], court[i][1]],
        q = [e * court[i + 1][0], court[i + 1][1]];
      const F = e > 0 ? along(p, q) : along(q, p);
      if (i < 3 || detail > 1) fbox(out, 'stone', F, 0, F.L, -4, wallTop, -0.5, 0, WARM);
      if (detail === 3) fbox(out, 'trim', F, -0.05, F.L + 0.05, wallTop - 0.05, wallTop + 0.3, -0.65, 0.15, PALE);
    }
  const G = facade([0, -99.6], [-1, 0]);
  const steps = pick(detail, 2, 3, 6, 10);
  const o = arch(0, 1.7, 0, 3.6, steps);
  for (const [d, face] of [[0, G], [2.4, facade([0, -97.2], [1, 0])]]) {
    void d;
    pierced(out, 'stone', face, [-4.4, 4.4], [-4, 7.4], o, 0, WARM);
  }
  reveal(out, 'stone', G, o, o, 0, -2.4, SHADE);
  for (const e of [-1, 1]) block(out, 'stone', e * 4.4, -99.6, e * 4.38, -97.2, -4, 7.4, WARM);
  abox(out, 'trim', [-4.8, 7.35, -100], [4.8, 8, -96.8], PALE);
  segmental(out, facade([0, -98.6], [-1, 0]), 0, 2.6, 8, 2.2, 1, detail < 2 ? detail : 2, { proud: 0.6, relief: false });
  for (const e of [-1, 1]) if (detail > 1) lathe(out, 'trim', [e * 3.7, -98.4], [[7.9, 0.75, 0.75], [8.8, 0.6, 0.6], [11.2, 0.25, 0.25], [11.5, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
  // Ramps.
  for (const [path, flip] of [[RAMP_N, 1], [RAMP_S, -1]]) {
    const lens = path.map((p, i) => (i ? Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0));
    const total = lens.reduce((a, b) => a + b, 0);
    let s = 0;
    const h = lens.map((l) => {
      s += l;
      return Math.max(0.3, Math.min(4.2, (4.4 * s) / (total * 0.88)));
    });
    const half = 2.6;
    // Left and right edges, as offsets of the centre line.
    const L = offset(path, half, false),
      R = offset(path, -half, false);
    for (let i = 0; i + 1 < path.length; i++) {
      const q = (p, y) => [p[0], y, p[1]];
      quad4(out, 'trim', q(R[i], h[i]), q(L[i], h[i]), q(L[i + 1], h[i + 1]), q(R[i + 1], h[i + 1]), STEP);
      // Walls with their parapets, both sides of both edges.
      const t = detail > 1 ? 1.05 : 0;
      quad4(out, 'stone', q(L[i], -1.2), q(L[i + 1], -1.2), q(L[i + 1], h[i + 1] + t), q(L[i], h[i] + t), STONE);
      quad4(out, 'stone', q(R[i + 1], -1.2), q(R[i], -1.2), q(R[i], h[i] + t), q(R[i + 1], h[i + 1] + t), STONE);
      if (detail < 2) continue;
      const l = offset(path, half - 0.35, false),
        r = offset(path, 0.35 - half, false);
      quad4(out, 'trim', q(l[i + 1], h[i + 1] - 0.02), q(l[i], h[i] - 0.02), q(l[i], h[i] + t), q(l[i + 1], h[i + 1] + t), PALE);
      quad4(out, 'trim', q(r[i], h[i] - 0.02), q(r[i + 1], h[i + 1] - 0.02), q(r[i + 1], h[i + 1] + t), q(r[i], h[i] + t), PALE);
      quad4(out, 'trim', q(L[i], h[i] + t), q(L[i + 1], h[i + 1] + t), q(l[i + 1], h[i + 1] + t), q(l[i], h[i] + t), PALE);
      quad4(out, 'trim', q(R[i + 1], h[i + 1] + t), q(R[i], h[i] + t), q(r[i], h[i] + t), q(r[i + 1], h[i + 1] + t), PALE);
    }
    void flip;
  }
  if (detail < 2) return;
  lamps(out, detail);
}

/** The lamp bearers on the balustrades, the obelisk lamps, and the Emperor's two eagle columns. */
function lamps(out, detail) {
  const n = detail === 3 ? 5 : 4;
  const post = (x, z, h, color) => {
    if (detail < 3) return void lathe(out, 'lead', [x, z], [[-1.2, 0.5, 0.5], [2.4, 0.22, 0.22], [h, 0.42, 0.42]], 4, color);
    block(out, 'trim', x - 0.55, z - 0.55, x + 0.55, z + 0.55, -1.2, 1.5, PALE);
    if (detail === 3) {
      lathe(out, 'lead', [x, z], [[1.5, 0.34, 0.34], [3.1, 0.34, 0.3], [3.4, 0.14, 0.14], [h - 0.65, 0.14, 0.14], [h - 0.5, 0.36, 0.36], [h, 0.42, 0.42], [h + 0.3, 0.1, 0.1]], n, color);
    }
  };
  for (const [x, z] of [[44, 38.1], [51.6, 25.7], [55.8, 18.8], [60, 2], [60, -3.4], [60, -8], [60, -14], [60, -19], [55.6, -31.5], [44.8, -48.3], [-44.6, -48.4], [-45.4, 37.2]]) post(x, z, 4.9, rgb('4a4f45'));
  const tall = (x, z) => {
    block(out, 'trim', x - 0.9, z - 0.9, x + 0.9, z + 0.9, -1.2, 2, PALE);
    lathe(out, 'trim', [x, z], detail === 3 ? [[2, 0.75, 0.75], [2.9, 0.7, 0.7], [3, 0.5, 0.5], [8.2, 0.4, 0.4], [9, 0.62, 0.62]] : [[2, 0.7, 0.7], [8.2, 0.4, 0.4], [9, 0.62, 0.62]], n, rgb('9a8f86'));
    lathe(out, 'lead', [x, z], [[8.9, 0.2, 0.2], [9.5, 0.45, 0.45], [10.1, 0.05, 0.05]], n, IRON);
    if (detail === 3) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) lathe(out, 'lead', [x + a * 1, z + b * 1], [[3.9, 0.12, 0.12], [5, 0.46, 0.46], [5.5, 0.1, 0.1]], 4, IRON);
  };
  for (const [x, z] of [[47.4, 32.5], [60, 11.9], [60, -24.8], [49.9, -40.6], [40.6, -54.8], [-41.2, -54.8], [-41, 44.4]]) tall(x, z);
  for (const [x, z] of [[-65.4, -15], [-65.4, 4.6]]) {
    // Rostral columns of rose granite carrying eagles.
    lathe(out, 'trim', [x, z], [[-1.2, 1.7, 1.7], [1.2, 1.6, 1.6], [2.4, 1.15, 1.15], [3.2, 1, 1], [3.4, 0.75, 0.75]], n + 2, PALE);
    lathe(out, 'trim', [x, z], [[3.4, 0.68, 0.68], [12, 0.55, 0.55]], n + 2, rgb('a5796a'), { capTop: false });
    lathe(out, 'lead', [x, z], [[12, 0.6, 0.6], [12.6, 0.7, 0.7], [13.3, 1.05, 1.05], [13.6, 1.05, 1.05], [13.7, 0.5, 0.5], [14.4, 0.5, 0.5], [15.2, 0.45, 0.6], [16, 0.15, 0.2]], n + 1, rgb('4c574f'));
    for (const e of [-1, 1]) beam(out, 'lead', [x, 14.4, z], [x - 0.3, 16.6, z + e * 1.7], 0.75, 0.2, rgb('4c574f'));
  }
}

// ------------------------------------------------------------------------------------ levels
function skyline(out) {
  body(out, 0);
  front(out, 0);
  attic(out, 0);
  auditorium(out, 0);
  stage(out, 0);
  for (const e of [-1, 1]) pavilion(out, e, 0);
  statues(out, 0);
}
function build(out, detail) {
  body(out, detail);
  front(out, detail);
  attic(out, detail);
  auditorium(out, detail);
  stage(out, detail);
  for (const e of [-1, 1]) pavilion(out, e, detail);
  statues(out, detail);
  forecourt(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'lead', 'trim', 'glass', 'door', 'gilt'] });
export const raw = {
  skyline: (out) => skyline(out),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
export const parts = {
  body,
  front,
  attic,
  auditorium,
  stage,
  pavilions: (o, d) => [-1, 1].forEach((e) => pavilion(o, e, d)),
  statues,
  forecourt: (o, d) => d && forecourt(o, d),
};
