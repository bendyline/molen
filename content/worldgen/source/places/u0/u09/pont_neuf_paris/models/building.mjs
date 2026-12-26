/**
 * Pont Neuf, Paris: the oldest bridge of the city (1578-1607), two stone arms that meet on the tip of the
 * Île de la Cité, five arches to the left bank and seven to the right. Every pier has a pointed cutwater under
 * a round bastion with a bench and two of Victor Baltard's lamps; a bracketed cornice with grotesque masks runs
 * along both fronts and round the terrace where Henri IV rides towards the Place Dauphine, behind him the stairs
 * down to the Square du Vert-Galant.
 *
 * Frame (footprint.json): the bridge's middle at the origin, +X along it to the right bank, +Z upstream to the
 * Place Dauphine, -Z down the river. Y = 0 is 28.5 m, the engine's water level here. Heights, parapets and pier
 * places from the IGN LiDAR and orthophoto; arches, bastions, cornice and lamps from photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92 },
  road: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.95 },
  bronze: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.2 },
};

const PALE = rgb('ddd0b6'),
  STONE = rgb('cfc1a5'),
  SOFFIT = rgb('b5a78c'),
  JOINT = rgb('a19378'),
  MASK = rgb('b8aa8e'),
  WET = rgb('8b866b'),
  WALK = rgb('b9b2a5'),
  KERB = rgb('8d877c'),
  ASPHALT = rgb('5b5c5f'),
  PAINT = rgb('d8d6cf'),
  MARBLE = rgb('dcd8cd'),
  IRON = rgb('2f3331'),
  BRONZE = rgb('44564d'),
  RELIEF = rgb('3b3a34'),
  LAMP = rgb('d9d6c4');

/** Height of the roadway along the bridge. */
const DECK = [[-112, 7.9], [-104, 8.05], [-80, 8.8], [-68, 9.1], [-50, 8.95], [-26, 8.7], [12, 8.7], [28, 9], [64, 9.5], [86, 9.8], [106, 9.4], [124, 9], [142, 8.5], [158, 8.1], [172, 8]];
/** Kerbs of the roadway: downstream and upstream edges. */
const LOW = [[-112, -6.6], [-50, -6.5], [40, -3.8], [172, -3.7]];
const HIGH = [[-112, 5], [-50, 5], [40, 7.1], [172, 7.2]];
/**
 * The two arms. A point on an arm's front has the axis value a and stands at x = a + k z: the piers follow the
 * river, not the square of the bridge. down and up are the two fronts (z at a = 0, slope).
 */
const ARMS = [
  { k: -0.19, down: [-10.9, 0.023], up: [10.75, 0.017], piers: [-94.6, -76.5, -57, -39.6], from: -104.4, to: -29.7, tips: [3, 3], basket: true },
  { k: 0.16, down: [-9.3, -0.001], up: [12.2, 0.006], piers: [33.4, 54.7, 76.8, 100.8, 123.4, 146.5], from: 20.5, to: 159.6, tips: [4.3, 3], basket: false },
];
const PIER = 2.4; // half a pier
const DRUM = 2.6;
const FOOT = -3;
const TERRACE = [-23.7, -39.4, 15.1, -9.4]; // x0, z0, x1, z1
const TOP = 9.3; // the terrace of Henri IV
const WEST = -109.1;
const EAST = 165.9;
const PLACE = 20.5;
/** The place falls from the deck to the streets of the island: its height along that side (IGN terrain grid). */
const SIDE = [[-40, 7.8], [-26, 7.8], [12, 8.1], [30, 8.1]];
const OVER = ['stone', 'trim', 'paving', 'road', 'bronze'];
// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
/** A polygon turned to look along dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
/** The same drawing set down by another frame; a mirrored frame turns every face round. */
function placed(out, to, flip = false) {
  const send = (name) => (slot, ref, points, _normal, ...more) => {
    const p = points.map(to);
    if (flip) p.reverse();
    out[name](slot, ref, p, unit(cross(less(p[1], p[0]), less(p[2], p[0]))), ...more);
  };
  return { addTriangle: send('addTriangle'), addQuad: send('addQuad'), addConvexPolygon: send('addConvexPolygon') };
}
/** An arched opening's outline: foot, head, foot. */
function arch(u, half, low, spring, steps, rise = 1) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
}
/** A wall panel u0..u1, y0..y1 with an arched hole. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-3) quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
/** The inside faces of a hole between two depths. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** A flat band between two outlines, b outside a, with its outer edge. */
function band(out, slot, F, a, b, d, color, back) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (back !== undefined)
      quad4(out, slot, F.P(...b[i], back), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], back), color);
  }
}

/** A stone figure of height h: robe, shoulders, head and arms. */
function figure(out, slot, x, y, z, h, color, { n = 8, arm = 1, turn = 0, lift = 0.1, wide = 1 } = {}) {
  const r = h * 0.15 * wide;
  if (n < 7) {
    lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.72, r, r * 0.8], [y + h * 0.86, r * 0.4, r * 0.4], [y + h, r * 0.3, r * 0.3]], Math.min(n, 5), color, { rotation: turn });
    return;
  }
  lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.1], [y + h * 0.3, r * 0.95, r * 0.85], [y + h * 0.52, r * 0.74, r * 0.66], [y + h * 0.7, r * 1.02, r * 0.72], [y + h * 0.82, r * 0.7, r * 0.5], [y + h * 0.87, r * 0.3, r * 0.3]], n, color, { rotation: turn });
  sphere(out, slot, [x, y + h * 0.93, z], [h * 0.064, h * 0.075, h * 0.064], color, 6, 4);
  if (!arm) return;
  const c = Math.cos(turn),
    s = Math.sin(turn);
  beam(out, slot, [x + c * r * 0.6, y + h * 0.74, z + s * r * 0.6], [x + c * r * 2, y + h * (0.74 + lift), z + s * r * 2], r * 0.4, r * 0.4, color);
  beam(out, slot, [x - c * r * 0.6, y + h * 0.75, z - s * r * 0.6], [x - c * r * 1.5, y + h * 0.5, z - s * r * 1.5 + r * 0.4], r * 0.4, r * 0.4, color);
}

/** A closed block from eight corners: the four below, then the four above in the same order. */
function brick(out, slot, p, color, bottom = false) {
  const mid = [0, 1, 2].map((i) => p.reduce((t, q) => t + q[i], 0) / 8);
  for (const f of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], ...(bottom ? [[0, 1, 2, 3]] : [])]) {
    const q = f.map((i) => p[i]);
    facing(out, slot, q, [0, 1, 2].map((i) => q.reduce((t, c) => t + c[i], 0) / 4 - mid[i]), color);
  }
}
/** A limb swept along points [x, y, half breadth across z, half depth] in the plane z = side. */
function limb(out, slot, path, n, color, side = 0) {
  const rings = path.map(([x, y, w, d], i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return Array.from({ length: n }, (_, j) => {
      const q = ((j + 0.5) / n) * Math.PI * 2,
        c = Math.cos(q) * d;
      return [x - t[1] * c, y + t[0] * c, side + Math.sin(q) * w];
    });
  });
  const mid = (r) => [0, 1, 2].map((i) => r.reduce((t, p) => t + p[i], 0) / n);
  for (let i = 0; i + 1 < rings.length; i++) {
    const [A, B] = [rings[i], rings[i + 1]],
      m = mid([...A, ...B].slice(0, 2 * n)).map((v) => v / 2);
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n,
        q = [A[j], A[k], B[k], B[j]],
        dir = [0, 1, 2].map((v) => (q[0][v] + q[1][v] + q[2][v] + q[3][v]) / 4 - m[v]);
      facing(out, slot, [q[0], q[1], q[2]], dir, color);
      facing(out, slot, [q[0], q[2], q[3]], dir, color);
    }
  }
  for (const [r, o] of [[rings[0], rings[1]], [rings.at(-1), rings.at(-2)]]) facing(out, slot, r, less(mid(r), mid(o)), color);
}
/** A horse of life size, 1.6 m at the withers, walking along +x; `raised` lifts one foreleg. */
function horse(out, slot, n, color, { raised = 1, rider = false, mane = true } = {}) {
  limb(out, slot, [[-0.8, 1.12, 0.2, 0.26], [-0.55, 1.2, 0.32, 0.36], [-0.1, 1.14, 0.31, 0.34], [0.35, 1.16, 0.3, 0.37], [0.68, 1.26, 0.2, 0.3]], n, color);
  limb(out, slot, [[0.45, 1.25, 0.18, 0.32], [0.82, 1.65, 0.13, 0.23], [0.98, 1.98, 0.1, 0.16]], n, color);
  limb(out, slot, [[0.88, 2.05, 0.1, 0.12], [1.12, 1.96, 0.105, 0.14], [1.48, 1.66, 0.06, 0.08]], n, color);
  const m = Math.max(3, n - 2);
  for (const s of [-1, 1]) {
    limb(out, slot, [[-0.6, 1.15, 0.13, 0.22], [-0.55 - s * 0.05, 0.74, 0.09, 0.12], [-0.76 - s * 0.08, 0.5, 0.055, 0.07], [-0.7 - s * 0.1, 0.08, 0.05, 0.06], [-0.62 - s * 0.1, 0, 0.08, 0.09]], m, color, s * 0.18);
    if (raised && s > 0) limb(out, slot, [[0.5, 1.05, 0.12, 0.17], [0.86, 0.88, 0.07, 0.09], [0.84, 0.5, 0.05, 0.055], [0.72, 0.4, 0.07, 0.07]], m, color, s * 0.17);
    else limb(out, slot, [[0.48, 1.05, 0.12, 0.17], [0.52, 0.56, 0.065, 0.075], [0.5, 0.1, 0.045, 0.05], [0.55, 0, 0.07, 0.08]], m, color, s * 0.17);
    facing(out, slot, [[0.86, 2.12, s * 0.07], [0.96, 2.12, s * 0.03], [0.94, 2.3, s * 0.07]], [0.3, 0, s], color);
  }
  limb(out, slot, [[-0.82, 1.32, 0.05, 0.06], [-1.06, 1.02, 0.09, 0.1], [-1.08, 0.42, 0.05, 0.05]], m, color);
  if (mane) limb(out, slot, [[0.28, 1.56, 0.04, 0.09], [0.62, 1.88, 0.05, 0.12], [0.8, 2.2, 0.04, 0.08]], 4, color);
  if (!rider) return;
  limb(out, slot, [[-0.06, 1.42, 0.24, 0.22], [-0.02, 1.7, 0.19, 0.15], [0, 2, 0.26, 0.17], [0.02, 2.14, 0.09, 0.09]], n, color);
  sphere(out, slot, [0.04, 2.27, 0], [0.12, 0.15, 0.11], color, Math.max(5, n), 4);
  for (const s of [-1, 1]) {
    limb(out, slot, [[0.02, 1.48, 0.1, 0.13], [0.32, 1.2, 0.08, 0.1], [0.16, 0.75, 0.06, 0.07], [0.34, 0.66, 0.05, 0.05]], m, color, s * 0.36);
    limb(out, slot, s > 0 ? [[0, 1.98, 0.08, 0.09], [0.1, 1.7, 0.07, 0.07], [0.42, 1.78, 0.05, 0.05]] : [[0, 1.98, 0.08, 0.09], [0.08, 1.68, 0.07, 0.07], [0.4, 1.6, 0.05, 0.05]], m, color, s * 0.31);
  }
}
/**
 * A moulding along a plan path [[x, z], ...]: profile points [out, up] from the wall's foot outward and over,
 * level(i) the height under it at each path point; sg says which side of the path is outside.
 */
function sweep(out, slot, path, profile, level, sg, color, from = 0) {
  const nrm = (i) => {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(-sg * (b[1] - a[1])) / l, (sg * (b[0] - a[0])) / l];
  };
  const at = path.map((_, i) => {
    const a = nrm(Math.max(0, i - 1)),
      b = nrm(Math.min(path.length - 2, i)),
      k = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
  });
  const P = (i, [d, y]) => [path[i][0] + at[i][0] * d, level(i) + y, path[i][1] + at[i][1] * d];
  for (let i = from; i + 1 < path.length; i++) {
    const n = nrm(i);
    for (let j = 0; j + 1 < profile.length; j++) {
      const [a, b] = [profile[j], profile[j + 1]],
        dir = [n[0] * (b[1] - a[1]), a[0] - b[0], n[1] * (b[1] - a[1])];
      facing(out, slot, [P(i, a), P(i + 1, a), P(i + 1, b), P(i, b)], dir, color);
    }
  }
}

const along = (table, x) => {
  const i = Math.max(1, table.findIndex(([v]) => v >= x)),
    [a, b] = [table[i - 1], table[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
const deckY = (x) => along(DECK, x);
const sideY = (x) => along(SIDE, x);
/** A point on an arm: axis value, height, side (-1 downstream, 1 upstream), distance out from the front. */
function on(arm, a, y, side, d = 0) {
  const [p, q] = side < 0 ? arm.down : arm.up,
    z = p + q * a + side * d;
  return [a + arm.k * z, y, z];
}
/** Where an arm's front stands at a given x. */
function front(arm, x, side) {
  const [p, q] = side < 0 ? arm.down : arm.up,
    a = (x - arm.k * p) / (1 + arm.k * q);
  return p + q * a;
}
/** The arches of an arm: middle, half span, springing and rise. */
const arches = (arm) => {
  const ends = [arm.from, ...arm.piers.flatMap((a) => [a - PIER, a + PIER]), arm.to];
  return Array.from({ length: ends.length / 2 }, (_, i) => {
    const [a, b] = [ends[2 * i], ends[2 * i + 1]],
      c = (a + b) / 2,
      w = (b - a) / 2,
      crown = deckY(c) - 2.25,
      rise = Math.min(crown + 0.9, w * 1.02);
    return { c, w, spring: crown - rise, rise };
  });
};
/** An arch's outline foot to foot, opened by `more` at the springing. */
const outline = ({ c, w, spring, rise }, n, more = 0) => [
  [c - w - more, FOOT],
  ...Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / n);
    return [c + Math.cos(t) * (w + more * (1 - Math.sin(t))), spring + Math.sin(t) * rise];
  }),
  [c + w + more, FOOT],
];

/** One front of one arm: spandrels round the arches, voussoirs, and the piers' cutwaters and bastions. */
function side(out, detail, arm, s) {
  const n = pick(detail, 4, 6, 10, 16),
    more = detail > 1 ? 0.55 : 0,
    list = arches(arm),
    P = (a, y, d = 0) => on(arm, a, y, s, d),
    C = (a) => deckY(P(a, 0)[0]) - 0.45,
    wall = (points, color, slot = 'stone') => facing(out, slot, points, [0, 0, s], color);
  const upright = (a, b) => {
    if (detail) {
      wall([P(a, FOOT), P(b, FOOT), P(b, 0.35), P(a, 0.35)], WET);
      wall([P(a, 0.35), P(b, 0.35), P(b, C(b)), P(a, C(a))], PALE);
    } else wall([P(a, FOOT), P(b, FOOT), P(b, C(b)), P(a, C(a))], PALE);
  };
  let last = arm.from - (arm.piers[0] < 0 ? 4 : s < 0 ? 4.3 : 0.4);
  for (const arch of list) {
    const o = outline(arch, n, more),
      inner = o.slice(1, -1);
    upright(last, o[0][0]);
    last = o.at(-1)[0];
    for (let i = 0; i + 1 < inner.length; i++) {
      const [[a, y], [b, Y]] = [inner[i], inner[i + 1]];
      wall([P(a, y), P(b, Y), P(b, C(b)), P(a, C(a))], PALE);
    }
    if (detail < 2) continue;
    // The bevelled mouth of the vault, then its ring of voussoirs with the joints between them.
    const deep = outline(arch, n);
    for (let i = 0; i + 1 < o.length; i++) {
      const q = [P(...o[i]), P(...o[i + 1]), P(...deep[i + 1], -1.5), P(...deep[i], -1.5)],
        m = (o[i][0] + o[i + 1][0]) / 2,
        dir = [arch.c - m, -1, s * 0.6];
      facing(out, 'stone', [q[0], q[1], q[2]], dir, STONE);
      facing(out, 'stone', [q[0], q[2], q[3]], dir, STONE);
    }
    const ring = inner.map(([a, y], i) => {
      const t = Math.PI * (1 - i / n),
        r = detail > 2 ? 1.05 + (i % 2) * 0.12 : 1.1;
      return [a + Math.cos(t) * r, y + Math.sin(t) * r];
    });
    for (let i = 0; i < n; i++) {
      facing(out, 'trim', [P(...inner[i], 0.05), P(...inner[i + 1], 0.05), P(...ring[i + 1], 0.05), P(...ring[i], 0.05)], [0, 0, s], i % 2 && detail > 2 ? STONE : PALE);
      facing(out, 'trim', [P(...ring[i]), P(...ring[i + 1]), P(...ring[i + 1], 0.05), P(...ring[i], 0.05)], [ring[i][0] - arch.c, 1, 0], STONE);
    }
    if (detail > 2)
      for (let i = 0; i <= n; i++) {
        const [a, b] = [inner[i], ring[i]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          o2 = [((b[1] - a[1]) / l) * 0.03, (-(b[0] - a[0]) / l) * 0.03];
        facing(out, 'trim', [P(a[0] - o2[0], a[1] - o2[1], 0.09), P(a[0] + o2[0], a[1] + o2[1], 0.09), P(b[0] + o2[0], b[1] + o2[1], 0.09), P(b[0] - o2[0], b[1] - o2[1], 0.09)], [0, 0, s], JOINT);
      }
  }
  upright(last, last + (arm.piers[0] < 0 ? 0.8 : 2.3));
  for (const a of arm.piers) pier(out, detail, arm, s, a);
}

/** A cutwater and the round bastion over it. */
function pier(out, detail, arm, s, a) {
  const P = (u, y, d = 0) => on(arm, a + u, y, s, d),
    tip = arm.tips[s < 0 ? 0 : 1],
    w = 2.05,
    Y = deckY(P(0, 0)[0]),
    drum = Y - (arm.basket ? 4.2 : 4.6),
    head = drum - 0.7,
    [cx, , cz] = P(0, 0),
    n = pick(detail, 3, 5, 6, 12);
  if (!detail) {
    for (const e of [-1, 1]) facing(out, 'stone', [P(e * DRUM, FOOT), P(0, FOOT, DRUM), P(0, Y + 1.2, DRUM), P(e * DRUM, Y + 1.2)], [e, 0, s], PALE);
    facing(out, 'stone', [P(-DRUM, Y + 1.2), P(DRUM, Y + 1.2), P(0, Y + 1.2, DRUM)], [0, 1, 0], PALE);
    return;
  }
  const rim = (r, y) => Array.from({ length: n + 1 }, (_, i) => [cx - Math.cos((i / n) * Math.PI) * r, y, cz + s * Math.sin((i / n) * Math.PI) * r]);
  for (const e of [-1, 1]) {
    const dir = [e * tip, 0, s * w];
    if (detail) facing(out, 'stone', [P(e * w, FOOT), P(0, FOOT, tip), P(0, 0.35, tip), P(e * w, 0.35)], dir, WET);
    facing(out, 'stone', [P(e * w, detail ? 0.35 : FOOT), P(0, detail ? 0.35 : FOOT, tip), P(0, head, tip), P(e * w, head)], dir, PALE);
    facing(out, 'stone', [P(e * w, head), P(0, head, tip), P(0, drum + 0.35, DRUM - 0.1)], [e, 1.4, s], STONE);
  }
  const round = (r0, y0, r1, y1, color, slot = 'stone') => {
    const [A, B] = [rim(r0, y0), rim(r1, y1)];
    for (let i = 0; i < n; i++) {
      const q = [A[i], A[i + 1], B[i + 1], B[i]];
      facing(out, slot, q, [(q[0][0] + q[1][0]) / 2 - cx, r0 - r1 || 0, (q[0][2] + q[1][2]) / 2 - cz].map((v, k) => (k === 1 ? (r1 > r0 ? -Math.abs(v) : Math.abs(v)) : v)), color);
    }
  };
  round(DRUM, head, DRUM, Y - 0.45, PALE);
  if (detail > 1) {
    // The moulding under the drum, and on the short arm the basket of corbels below it.
    round(DRUM, drum, DRUM + 0.2, drum + 0.16, STONE, 'trim');
    round(DRUM + 0.2, drum + 0.16, DRUM + 0.2, drum + 0.36, PALE, 'trim');
    round(DRUM + 0.2, drum + 0.36, DRUM, drum + 0.5, PALE, 'trim');
  }
  if (arm.basket && detail) {
    round(2.1, head - 0.3, DRUM, head, STONE);
    round(1, head - 1.1, 2.1, head - 0.3, SOFFIT);
  }
}

/** The plan line of one parapet, with the arcs of its bastions. */
function parapet(arm, s, detail) {
  const n = pick(detail, 0, 4, 6, 12),
    west = arm.piers[0] < 0,
    line = [];
  const p = (x) => [x, front(arm, x, s)];
  if (west && s < 0) line.push([-104, -26.7], p(-101.8));
  if (west && s > 0) line.push(p(WEST));
  if (!west && s < 0) line.push([15.1, front(arm, 15.1, s)]);
  if (!west && s > 0) line.push([24.4, PLACE], p(22.2));
  for (const a of arm.piers) {
    const [cx, , cz] = on(arm, a, 0, s);
    if (n) for (let i = 0; i <= n; i++) line.push([cx - Math.cos((i / n) * Math.PI) * DRUM, i % n ? cz + s * Math.sin((i / n) * Math.PI) * DRUM : front(arm, cx - Math.cos((i / n) * Math.PI) * DRUM, s)]);
  }
  if (west && s < 0) line.push([TERRACE[0], front(arm, TERRACE[0], s)]);
  if (west && s > 0) line.push(p(-31.4), [-33.5, PLACE]);
  if (!west && s < 0) line.push(p(158.6), [164, -18]);
  if (!west && s > 0) line.push(p(162), [EAST, 17.5]);
  return line;
}

/** Cornice, parapet, brackets and masks over one front. */
function crown(out, detail, arm, s) {
  const path = parapet(arm, s, detail),
    at = ([x, z]) => (z === PLACE ? sideY(x) : deckY(x)),
    level = (i) => at(path[i]),
    west = arm.piers[0] < 0;
  const cornice = pick(detail, null, [[0, -0.7], [0.5, -0.2], [0.5, 0.05], [0, 0.1]], [[0, -0.85], [0.3, -0.6], [0.6, -0.2], [0.6, 0.05], [0, 0.12]], [[0, -0.9], [0.24, -0.76], [0.24, -0.5], [0.5, -0.34], [0.62, -0.14], [0.62, 0.04], [0.02, 0.12]]);
  if (cornice) sweep(out, 'trim', path, cornice, level, s, STONE);
  sweep(out, 'stone', path, pick(detail, [[0, -0.5], [0, 1.2], [-0.45, 1.2], [-0.45, -0.05]], [[0, 0.02], [0, 1.2], [-0.45, 1.2], [-0.45, -0.05]], [[0, 0.02], [0, 1.2], [-0.45, 1.2], [-0.45, -0.05]], [[0, 0.02], [0, 1], [0.07, 1.03], [0.07, 1.2], [-0.52, 1.2], [-0.52, 1.03], [-0.45, 1], [-0.45, -0.05]]), level, s, PALE);
  // The wing walls that turn onto the quays.
  const wing = (a, b) => {
    const n = [-(b[1] - a[1]) * s, 0, (b[0] - a[0]) * s];
    facing(out, 'stone', [[a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], at(b) - 0.45, b[1]], [a[0], at(a) - 0.45, a[1]]], n, STONE);
  };
  if (west !== s > 0) wing(path[0], path[1]);
  if (!(west && s < 0)) wing(path.at(-2), path.at(-1));
  if (detail > 1) {
    const step = 1.75;
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b] = [path[i], path[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        curved = l < 2,
        count = curved ? (detail > 2 ? i % 2 : i % 2) : Math.round((l - 0.6) / step);
      const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let j = 0; j < count; j++) {
        const t = curved ? l / 2 : 0.3 + ((j + 0.5) * (l - 0.6)) / count,
          x = a[0] + u[0] * t,
          z = a[1] + u[1] * t;
        const y = a[1] === PLACE || b[1] === PLACE ? at(a) + ((at(b) - at(a)) * t) / l : deckY(x);
        bracket(out, detail, [x, y - 0.5, z], u, [-u[1] * s, u[0] * s]);
      }
    }
  }
  if (detail > 1)
    for (const a of arm.piers) {
      const [cx, , cz] = on(arm, a, 0, s);
      for (const e of [-1, 1]) lamp(out, detail, cx + e * (DRUM + 0.35), deckY(cx) + 0.1, cz - s * 0.42, 1);
      if (detail > 2) {
        // The bench round the bastion.
        const arc = Array.from({ length: 9 }, (_, i) => [cx - Math.cos((i / 8) * Math.PI) * 2.14, cz + s * Math.sin((i / 8) * Math.PI) * 2.14]);
        sweep(out, 'trim', arc, [[-0.02, 0.5], [-0.5, 0.5], [-0.5, 0.12]], () => deckY(cx), s, WALK);
      }
    }
}

/** A bracket under the cornice with a grotesque head below it; u along the wall, n out of it. */
function bracket(out, detail, [x, y, z], u, n, drop = 0) {
  const P = (a, b, d) => [x + u[0] * a + n[0] * d, y + b, z + u[1] * a + n[1] * d];
  const w = 0.17,
    top = -drop;
  brick(out, 'trim', [P(-w, top - 0.75, -0.02), P(w, top - 0.75, -0.02), P(w, top - 0.62, 0.2), P(-w, top - 0.62, 0.2), P(-w, top, -0.02), P(w, top, -0.02), P(w, top, 0.56), P(-w, top, 0.56)], STONE, true);
  if (detail < 3) return;
  const face = [[0, -0.7], [0.21, -0.82], [0.2, -1.12], [0, -1.42], [-0.2, -1.12], [-0.21, -0.82]].map(([a, b]) => P(a, b + top, 0.03)),
    nose = P(0, top - 1.04, 0.32);
  face.forEach((p, i) => {
    const q = face[(i + 1) % 6];
    facing(out, 'trim', [p, q, nose], [n[0], 0, n[1]], i % 3 ? MASK : JOINT);
  });
}

/** Baltard's lamp; `tall` 1 stands on a stone pedestal at a bastion, 0 on the pavement. */
function lamp(out, detail, x, y, z, tall) {
  const fine = detail > 2;
  let Y = y;
  if (tall) {
    box(out, 'trim', [x - 0.4, y, z - 0.4], [x + 0.4, y + 1.35, z + 0.4], PALE);
    if (fine) box(out, 'trim', [x - 0.5, y + 1.35, z - 0.5], [x + 0.5, y + 1.55, z + 0.5], PALE, true);
    Y += fine ? 1.55 : 1.35;
  }
  const n = fine ? 6 : 4,
    h = tall ? 3 : 2.9;
  if (fine) lathe(out, 'bronze', [x, z], [[Y, 0.36, 0.36], [Y + 0.22, 0.34, 0.34], [Y + 0.4, 0.2, 0.2], [Y + 0.75, 0.24, 0.24], [Y + 1, 0.11, 0.11], [Y + h - 0.3, 0.075, 0.075], [Y + h - 0.12, 0.17, 0.17], [Y + h, 0.12, 0.12]], n, IRON, { capTop: false });
  else lathe(out, 'bronze', [x, z], [[Y, 0.28, 0.28], [Y + h, 0.08, 0.08]], n, IRON, { capTop: false });
  lathe(out, 'bronze', [x, z], [[Y + h, 0.14, 0.14], [Y + h + 0.55, 0.27, 0.27]], n, LAMP, { capTop: false });
  lathe(out, 'bronze', [x, z], fine ? [[Y + h + 0.55, 0.32, 0.32], [Y + h + 0.72, 0.2, 0.2], [Y + h + 0.95, 0.05, 0.05]] : [[Y + h + 0.55, 0.3, 0.3], [Y + h + 0.9, 0.04, 0.04]], n, IRON);
}

/** The vaults between the two fronts of an arm. */
function vaults(out, detail, arm) {
  const n = pick(detail, 4, 6, 10, 16),
    d = detail > 1 ? -1.5 : 0;
  for (const arch of arches(arm)) {
    const o = outline(arch, n);
    for (let i = 0; i + 1 < o.length; i++) {
      const [a, b] = [o[i], o[i + 1]],
        q = [on(arm, ...a, -1, d), on(arm, ...b, -1, d), on(arm, ...b, 1, d), on(arm, ...a, 1, d)],
        dir = [arch.c - (a[0] + b[0]) / 2, -0.2, 0];
      facing(out, 'stone', [q[0], q[1], q[2]], dir, SOFFIT);
      facing(out, 'stone', [q[0], q[2], q[3]], dir, SOFFIT);
    }
  }
}

/** The inner line of the parapets at x, across the two arms and the island between them. */
function edge(x, s) {
  const [a, b] = ARMS,
    [l, r] = s < 0 ? [TERRACE[0], TERRACE[2]] : [-31.4, 22.2];
  if (x <= l) return front(a, x, s) - s * 0.45;
  if (x >= r) return front(b, x, s) - s * 0.45;
  const [p, q] = [front(a, l, s) - s * 0.45, front(b, r, s) - s * 0.45];
  return p + ((q - p) * (x - l)) / (r - l);
}
/** Roadway, pavements, bastion floors, the place and the pavements that turn onto the quays. */
function deck(out, detail) {
  const up = [0, 1, 0],
    kerb = detail > 1 ? 0.14 : 0;
  const xs = [...new Set([WEST, EAST, -31.4, 22.2, ...(detail ? [-101.8, TERRACE[0], TERRACE[2], -50, 40, 158.6, 162] : [-26, 12]), ...DECK.map(([x]) => x).filter((x) => x > WEST && x < EAST && (detail || [-68, 86].includes(x)))])].sort((a, b) => a - b);
  const strip = (slot, x0, x1, z0, z1, h, color) => facing(out, slot, [[x0, deckY(x0) + h, z0(x0)], [x1, deckY(x1) + h, z0(x1)], [x1, deckY(x1) + h, z1(x1)], [x0, deckY(x0) + h, z1(x0)]], up, color);
  const low = (x) => along(LOW, x),
    high = (x) => along(HIGH, x);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [x0, x1] = [xs[i], xs[i + 1]],
      open = x0 >= -31.5 && x1 <= 22.3;
    strip('paving', x0, x1, (x) => edge(x, -1), low, kerb, WALK);
    strip('road', x0, x1, low, open ? (x) => edge(x, 1) + 0.45 : high, 0, ASPHALT);
    if (!open) strip('paving', x0, x1, high, (x) => edge(x, 1), kerb, WALK);
    if (kerb) {
      facing(out, 'paving', [[x0, deckY(x0), low(x0)], [x1, deckY(x1), low(x1)], [x1, deckY(x1) + kerb, low(x1)], [x0, deckY(x0) + kerb, low(x0)]], [0, 0, 1], KERB);
      if (!open) facing(out, 'paving', [[x0, deckY(x0), high(x0)], [x1, deckY(x1), high(x1)], [x1, deckY(x1) + kerb, high(x1)], [x0, deckY(x0) + kerb, high(x0)]], [0, 0, -1], KERB);
    }
  }
  const flat2 = (slot, points, h, color) => facing(out, slot, points.map(([x, z]) => [x, deckY(x) + h, z]), up, color);
  const [zl, zr] = [edge(-31.4, 1) + 0.45, edge(22.2, 1) + 0.45];
  // The Place du Pont-Neuf, falling gently from the deck line to the streets of the island.
  facing(out, 'road', [[-31.4, deckY(-31.4), zl], [-26, 8.7, zl + ((zr - zl) * 5.4) / 53.6], [-26, sideY(-26), PLACE], [-33.5, sideY(-33.5), PLACE]], up, ASPHALT);
  facing(out, 'road', [[-26, 8.7, zl + ((zr - zl) * 5.4) / 53.6], [12, 8.7, zl + ((zr - zl) * 43.4) / 53.6], [12, sideY(12), PLACE], [-26, sideY(-26), PLACE]], up, ASPHALT);
  facing(out, 'road', [[12, 8.7, zl + ((zr - zl) * 43.4) / 53.6], [22.2, deckY(22.2), zr], [24.4, sideY(24.4), PLACE], [12, sideY(12), PLACE]], up, ASPHALT);
  for (const p of [[[-33.1, PLACE], [-31, zl], [-27.4, zl], [-29.2, PLACE]], [[24, PLACE], [21.8, zr], [17.6, zr], [19.6, PLACE]]]) {
    const y = ([x, z]) => (z === PLACE ? sideY(x) : deckY(p[1][0])) + 0.14;
    facing(out, 'paving', p.map((q) => [q[0], y(q), q[1]]), up, WALK);
    if (detail > 1) for (const [i, d] of [[2, Math.sign(p[2][0] - p[1][0])]]) facing(out, 'paving', [[p[i][0], y(p[i]) - 0.16, p[i][1]], [p[3][0], y(p[3]) - 0.16, p[3][1]], [p[3][0], y(p[3]), p[3][1]], [p[i][0], y(p[i]), p[i][1]]], [d, 0, 0], KERB);
  }
  // The pavements over the bridge heads' wings.
  const wings = [
    [[-101.8, front(ARMS[0], -101.8, -1) + 0.5], [WEST, front(ARMS[0], WEST, -1) + 0.5], [WEST, -26.7], [-104.4, -26.7]],
    [[158.6, front(ARMS[1], 158.6, -1) + 0.5], [EAST, front(ARMS[1], EAST, -1) + 0.5], [EAST, -18], [164.4, -18]],
    [[162, front(ARMS[1], 162, 1) - 0.5], [EAST, front(ARMS[1], EAST, 1) - 0.5], [EAST, 17.5]],
  ];
  for (const w of wings) flat2('paving', w, kerb - 0.005, WALK);
  if (detail)
    for (const arm of ARMS)
      for (const s of [-1, 1])
        for (const a of arm.piers) {
          const [cx, , cz] = on(arm, a, 0, s),
            n = detail > 1 ? 8 : 4,
            r = DRUM - 0.45,
            y = deckY(cx) + kerb + 0.01;
          facing(out, 'paving', [[cx + r, y, cz - s * 0.5], [cx - r, y, cz - s * 0.5], ...Array.from({ length: n + 1 }, (_, i) => [cx - Math.cos((i / n) * Math.PI) * r, y, cz + s * Math.sin((i / n) * Math.PI) * r])], up, WALK);
        }
  // The ends of the deck, down into the quays.
  for (const [x, dir, z0, z1] of [[WEST, -1, -26.7, edge(WEST, 1) + 0.45], [EAST, 1, -18, 17.5]])
    facing(out, 'stone', [[x, FOOT, z0], [x, FOOT, z1], [x, deckY(x) - 0.01, z1], [x, deckY(x) - 0.01, z0]], [dir, 0, 0], STONE);
  for (const [a, b] of [[-33.5, -26], [-26, 12], [12, 24.4]])
    facing(out, 'stone', [[a, FOOT, PLACE], [b, FOOT, PLACE], [b, sideY(b) - 0.01, PLACE], [a, sideY(a) - 0.01, PLACE]], [0, 0, 1], STONE);
  if (detail < 2) return;
  const h = 0.03;
  for (const [x, z0, z1] of [[-43.5, low(-43.5), high(-43.5)], [32.5, low(32.5), high(32.5)], [-100, low(-100), high(-100)], [157, low(157), high(157)]])
    for (let z = z0 + 0.5; z < z1 - 0.5; z += 1) flat2('road', [[x - 1.6, z], [x + 1.6, z], [x + 1.6, z + 0.5], [x - 1.6, z + 0.5]], h, PAINT);
  if (detail < 3) return;
  for (const [a, b] of [[-96, -46], [36, 153]])
    for (const t of [0.34, 0.67])
      for (let x = a; x < b; x += 5) flat2('road', [x, x + 2.2].flatMap((v, i) => (i ? [1, -1] : [-1, 1]).map((e) => [v, low(v) + (high(v) - low(v)) * t + e * 0.06])), h, PAINT);
}

/** The terrace of Henri IV with its walls, railing, stairs and statue. */
function terrace(out, detail) {
  const [x0, z0, x1, z1] = TERRACE,
    up = [0, 1, 0],
    X = -4.7, // the middle of the stairs
    reach = 13.2,
    slot = [X - reach, -37.1, X + reach, -35.2],
    low = 1.35;
  const faces = [
    { P: (u, y, d = 0) => [x0 - d, y, u], n: [-1, 0, 0], a: z0, b: front(ARMS[0], x0, -1), color: PALE },
    { P: (u, y, d = 0) => [x1 + d, y, u], n: [1, 0, 0], a: z0, b: front(ARMS[1], x1, -1), color: PALE },
    { P: (u, y, d = 0) => [u, y, z0 - d], n: [0, 0, -1], a: x0, b: x1, color: STONE },
  ];
  for (const { P, n, a, b, color } of faces) {
    const wall = (u, v, y, Y, c = color) => facing(out, 'stone', [P(u, y), P(v, y), P(v, Y), P(u, Y)], n, c);
    if (n[2] && detail > 1) {
      // The door to the garden, under the middle of the stairs.
      const F = facade([0, z0], [-1, 0]),
        w = 1.3,
        hole = arch(-X, w, FOOT, 3.1, detail > 2 ? 10 : 6);
      wall(a, X - w, FOOT, TOP - 0.45);
      wall(X + w, b, FOOT, TOP - 0.45);
      pierced(out, 'stone', F, [-X - w, -X + w], [FOOT, TOP - 0.45], hole, 0, color);
      reveal(out, 'stone', F, hole, hole, 0, -2.3, SOFFIT);
      if (detail > 2) band(out, 'trim', F, hole, arch(-X, w + 0.35, FOOT, 3.1, 10), 0.06, PALE, 0);
    } else wall(a, b, FOOT, TOP - 0.45);
  }
  // Paving, cut open over the stairs.
  const pave = (a, b, c, d) => facing(out, 'paving', [[a, TOP, b], [c, TOP, b], [c, TOP, d], [a, TOP, d]], up, WALK);
  if (detail < 2) pave(x0, z0, x1, z1 - 1.2);
  else {
    pave(x0, z0, x1, slot[1]);
    pave(x0, slot[1], slot[0], slot[3]);
    pave(slot[2], slot[1], x1, slot[3]);
    pave(x0, slot[3], x1, z1 - 1.2);
    const steps = detail > 2 ? 24 : 6,
      half = reach - 1.4;
    for (const e of [-1, 1])
      for (let i = 0; i < steps; i++) {
        const u = (v) => X + e * (reach - (v * half) / steps),
          y = TOP - ((i + 1) * (TOP - low)) / steps,
          h = (TOP - low) / steps;
        facing(out, 'paving', [[u(i), y, slot[1]], [u(i + 1), y, slot[1]], [u(i + 1), y, slot[3]], [u(i), y, slot[3]]], up, WALK);
        facing(out, 'paving', [[u(i), y, slot[1]], [u(i), y, slot[3]], [u(i), y + h, slot[3]], [u(i), y + h, slot[1]]], [-e, 0, 0], KERB);
      }
    facing(out, 'paving', [[X - 1.4, low, z0], [X + 1.4, low, z0], [X + 1.4, low, slot[3]], [X - 1.4, low, slot[3]]], up, KERB);
    facing(out, 'stone', [[slot[0], low, slot[3]], [slot[2], low, slot[3]], [slot[2], TOP, slot[3]], [slot[0], TOP, slot[3]]], [0, 0, -1], STONE);
    const F = facade([0, slot[1]], [1, 0]),
      hole = arch(X, 1.3, low, 3.1, detail > 2 ? 10 : 6);
    flat(out, 'stone', F, slot[0], X - 1.3, low, TOP, 0, STONE);
    flat(out, 'stone', F, X + 1.3, slot[2], low, TOP, 0, STONE);
    pierced(out, 'stone', F, [X - 1.3, X + 1.3], [low, TOP], hole, 0, STONE);
  }
  // The steps from the bridge's pavement up to the terrace, and the wedge of pavement at their foot.
  const lip = (x) => deckY(x) + (detail > 1 ? 0.14 : 0),
    start = z1 - 1.2,
    foot = detail > 1 ? start + 0.8 : start;
  const riser = (z, y, Y) => facing(out, 'paving', [[x0, y, z], [x1, y, z], [x1, Y, z], [x0, Y, z]], [0, 0, 1], KERB);
  if (detail > 1)
    for (const i of [0, 1]) {
      riser(start + i * 0.4, TOP - (i + 1) * 0.16, TOP - i * 0.16);
      facing(out, 'paving', [[x0, TOP - (i + 1) * 0.16, start + i * 0.4], [x1, TOP - (i + 1) * 0.16, start + i * 0.4], [x1, TOP - (i + 1) * 0.16, start + (i + 1) * 0.4], [x0, TOP - (i + 1) * 0.16, start + (i + 1) * 0.4]], up, WALK);
    }
  riser(foot, lip(x0) - 0.05, TOP - (detail > 1 ? 0.32 : 0));
  const [e0, e1] = [edge(x0, -1), edge(x1, -1)],
    turn = x0 + ((foot - e0) / (e1 - e0)) * (x1 - x0);
  facing(out, 'paving', [[turn - 1, lip(turn - 1) - 0.02, foot], [x1, lip(x1) - 0.02, foot], [x1, lip(x1) - 0.02, e1 + 0.4]], up, WALK);
  // A pier closes each end of the steps against the bridge's parapet.
  if (detail > 1) for (const [a, b] of [[x0 - 0.5, x0 + 0.25], [x1 - 0.25, x1 + 0.5]]) box(out, 'stone', [a, lip(a) - 0.6, start - 0.9], [b, TOP + 0.42, a < x0 ? start + 0.45 : foot], PALE);
  // Cornice, plinth and railing round three sides.
  const path = [[x0, front(ARMS[0], x0, -1)], [x0, z0], [x1, z0], [x1, front(ARMS[1], x1, -1)]],
    level = () => TOP;
  sweep(out, 'trim', path, detail > 1 ? [[0, -0.85], [0.3, -0.6], [0.6, -0.2], [0.6, 0.05], [0.1, 0.1], [0.1, 0.4], [-0.4, 0.4], [-0.4, 0]] : [[0, -0.5], [0.45, -0.1], [0.1, 0.4], [-0.4, 0.4], [-0.4, 0]], level, -1, STONE);
  if (detail > 1) {
    for (const { P, n, a, b } of faces) {
      const l = b - a,
        k = Math.round(l / 1.75),
        u = n[0] ? [0, 1] : [1, 0];
      for (let i = 0; i < k; i++) {
        const p = P(a + ((i + 0.5) * l) / k, 0);
        bracket(out, detail, [p[0], TOP - 0.5, p[2]], u, [n[0], n[2]]);
      }
      const bays = Math.round((l - 1) / 2.6),
        A = a + 0.3,
        L = (l - 0.6) / bays,
        d = -0.15;
      const bar = (u0, y, v, Y, t) => beam(out, 'bronze', P(u0, y, d), P(v, Y, d), t, t, IRON);
      bar(A, TOP + 1.35, b - 0.3, TOP + 1.35, 0.09);
      if (detail > 2) bar(A, TOP + 0.52, b - 0.3, TOP + 0.52, 0.05);
      for (let i = 0; i <= bays; i++) {
        bar(A + i * L, TOP + 0.4, A + i * L, TOP + 1.38, 0.08);
        if (i === bays || detail < 3) continue;
        bar(A + i * L, TOP + 0.52, A + (i + 1) * L, TOP + 1.33, 0.05);
        bar(A + i * L, TOP + 1.33, A + (i + 1) * L, TOP + 0.52, 0.05);
      }
    }
  }
  henri(out, detail);
}

/** Lemot's Henri IV of 1818 on his marble pedestal, facing the Place Dauphine. */
function henri(out, detail) {
  const [x, z] = [-4.2, -24.4];
  const tier = (w, d, y, Y, color = MARBLE, slot = 'trim') => box(out, slot, [x - w, y, z - d], [x + w, Y, z + d], color);
  if (detail > 1) {
    [[6.6, 7.1, 0, 0.2], [5.6, 6.1, 0.2, 0.42], [4.7, 5.2, 0.42, 0.66], [3.8, 4.4, 0.66, 0.88], [2.9, 3.6, 0.88, 1.1]].forEach(([w, d, y, Y]) => tier(w, d, TOP + y - 0.01, TOP + Y, WALK, 'paving'));
  } else tier(4.7, 5.2, TOP, TOP + 0.9, WALK, 'paving');
  const base = TOP + (detail > 1 ? 1.1 : 0.9),
    top = TOP + 5.2;
  if (detail > 1) {
    tier(1.6, 2.6, base, base + 0.45);
    tier(1.45, 2.45, base + 0.45, base + 0.7);
    tier(1.25, 2.2, base + 0.7, top - 0.5);
    lathe(out, 'trim', [x, z], [[top - 0.5, 1.25 * Math.SQRT2, 2.2 * Math.SQRT2], [top - 0.22, 1.6 * Math.SQRT2, 2.6 * Math.SQRT2], [top, 1.6 * Math.SQRT2, 2.6 * Math.SQRT2]], 4, MARBLE, { rotation: Math.PI / 4 });
    for (const s of [-1, 1]) facing(out, 'bronze', [[x + s * 1.29, base + 1, z - 1.7], [x + s * 1.29, base + 1, z + 1.7], [x + s * 1.29, top - 0.9, z + 1.7], [x + s * 1.29, top - 0.9, z - 1.7]], [s, 0, 0], RELIEF);
    if (detail > 2) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) figure(out, 'bronze', x + s * 1.3, base + 1.1, z - 1.4 + i * 0.35, 1 + ((i * 7) % 4) * 0.08, BRONZE, { n: 4 });
  } else tier(1.4, 2.4, base, top);
  const k = 1.72;
  if (detail < 1) {
    box(out, 'bronze', [x - 0.6, top + 1.2, z - 1.6], [x + 0.6, top + 2.6, z + 1.9], BRONZE, true);
    box(out, 'bronze', [x - 0.4, top + 2.6, z - 0.4], [x + 0.4, top + 4.3, z + 0.3], BRONZE);
    return;
  }
  horse(placed(out, ([u, y, v]) => [x - v * k, top + y * k, z + u * k + 0.1]), 'bronze', pick(detail, 0, 3, 5, 8), BRONZE, { rider: true, mane: detail > 1 });
}

function model(out, detail) {
  for (const arm of ARMS) {
    vaults(out, detail, arm);
    for (const s of [-1, 1]) {
      side(out, detail, arm, s);
      crown(out, detail, arm, s);
      if (detail < 2) continue;
      // A smaller lamp on the pavement over each arch.
      for (const { c } of arches(arm)) {
        const [x, , z] = on(arm, c, 0, s, -2.4);
        lamp(out, detail, x, deckY(x) + 0.13, z, 0);
      }
    }
  }
  deck(out, detail);
  terrace(out, detail);
}

export const raw = {
  skyline: (out) => model(out, 0),
  district: (out) => model(out, 1),
  street: (out) => model(out, 2),
  closeup: (out) => model(out, 3),
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
