/**
 * Arc de Triomphe du Carrousel, Paris: Percier and Fontaine's arch of 1806-08 for Napoleon, modelled on the
 * arch of Septimius Severus. Three archways and a passage across them, eight columns of red and white marble
 * with bronze bases and capitals, a frieze of dark red marble, soldiers of the Grande Armee on the attic and
 * Bosio's bronze quadriga of Peace between two gilded Victories.
 *
 * Frame (footprint.json): the middle of the arch at the origin, +Z to the Louvre (the way the quadriga looks),
 * -Z to the Tuileries, +X along the arch towards the rue de Rivoli. Y = 0 is the gravel. Plan from the mapped
 * parts, heights from the IGN LiDAR surface model and from photographs. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.5 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.62, metallic: 0.15 },
  gilt: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.3 },
};

const PALE = rgb('d8ceb8'),
  STONE = rgb('cbbfa5'),
  WARM = rgb('bcae92'),
  SHADE = rgb('9c9078'),
  JOINT = rgb('a5987e'),
  RELIEF = rgb('d3c8b1'),
  GROUND = rgb('b3a68b'),
  ROSE = [rgb('d9b0a3'), rgb('e3cabf'), rgb('cb9688'), rgb('dfbdb0'), rgb('b8786c')],
  RED = rgb('7c3a34'),
  DARK_BRONZE = rgb('40504a'),
  BASE_BRONZE = rgb('55756a'),
  GREEN = rgb('4f8078'),
  GREEN_DARK = rgb('3c5f5a'),
  GOLD = rgb('d6a536'),
  LETTER = rgb('a58a5c'),
  ROOF = rgb('8f897c');

const HX = 9; // half length and half depth of the walls
const HZ = 3.3;
const COL = [-7.8, -3.25, 3.25, 7.8]; // column axes
const CZ = 4.28;
const ROOFLINE = 11.4; // top of the main cornice
const ATTIC = 14.45;
const TOP = 14.8;
const PLATE = 15.4; // under the quadriga
const MAIN = { u: 0, half: 2.1, spring: 6.35 };
const SIDE = { u: 5.55, half: 1.35, spring: 3.85 };
const LOW = -1.2;
const OVER = ['stone', 'trim', 'marble', 'bronze', 'gilt'];

const FRONT = facade([0, 0], [1, 0]); // u = +X, looks +Z
const BACK = facade([0, 0], [-1, 0]); // u = -X, looks -Z
const EAST = facade([0, 0], [0, -1]); // u = -Z, looks +X
const WEST = facade([0, 0], [0, 1]); // u = +Z, looks -X
const ENDS = [EAST, WEST];
const FRONTS = [FRONT, BACK];

// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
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
const pane = (out, slot, F, hole, d, color) => fan(out, slot, hole.map(([u, y]) => F.P(u, y, d)).reverse(), color);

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

/**
 * A column with a leafy capital, plinth to abacus. n: facets of the shaft; flutes: grooves instead.
 * `lower` is where the abacus corners point when the capital is turned.
 */
function corinthian(out, detail, x, z, y, Y, r, { slot = 'trim', color, dark, flutes = 0, volutes = false, cap = 2.3 } = {}) {
  const base = r * 0.95,
    top = Y - r * cap;
  if (detail < 2) {
    const rows = [[y, r * 1.05, r * 1.05], [top, r * 0.92, r * 0.92], [Y, r * 1.35, r * 1.35]];
    if (detail) lathe(out, slot, [x, z], [[y, r * 1.35, r * 1.35], [y + r * 0.7, r * 1.1, r * 1.1], ...rows.slice(1)], 6, color, { capTop: false });
    else lathe(out, slot, [x, z], [rows[0], [Y, r, r]], 4, color, { capTop: false, rotation: Math.PI / 4 });
    return;
  }
  const n = detail > 2 ? 12 : 8;
  box(out, slot, [x - r * 1.36, y, z - r * 1.36], [x + r * 1.36, y + r * 0.34, z + r * 1.36], color);
  if (detail > 2) lathe(out, slot, [x, z], [[y + r * 0.34, r * 1.33, r * 1.33], [y + r * 0.56, r * 1.33, r * 1.33], [y + r * 0.62, r * 1.12, r * 1.12], [y + r * 0.78, r * 1.18, r * 1.18], [base + y, r * 1.02, r * 1.02]], n, color, { capTop: false });
  else lathe(out, slot, [x, z], [[y + r * 0.34, r * 1.3, r * 1.3], [y + base, r * 1.02, r * 1.02]], n, color, { capTop: false });
  if (flutes && detail > 2) {
    const ring = (h, q) =>
      Array.from({ length: flutes * 3 }, (_, i) => {
        const a = (-(Math.floor(i / 3) + [0, 0.22, 0.61][i % 3]) / flutes) * Math.PI * 2,
          k = i % 3 === 2 ? q * 0.915 : q;
        return [x + k * Math.cos(a), h, z + k * Math.sin(a)];
      });
    loft(out, slot, [ring(y + base, r), ring(top, r * 0.86)], color, { cap: false });
  } else lathe(out, slot, [x, z], [[y + base, r, r], [top, r * 0.86, r * 0.86]], n, color, { capTop: false });
  const H = Y - top,
    lid = r * 0.22;
  lathe(out, slot, [x, z], [[top, r * 0.95, r * 0.95], [top + r * 0.12, r * 0.95, r * 0.95], [top + H * 0.62, r * 0.98, r * 0.98], [Y - lid, r * 1.3, r * 1.3]], 8, dark ?? color, { capTop: false });
  box(out, slot, [x - r * 1.36, Y - lid, z - r * 1.36], [x + r * 1.36, Y, z + r * 1.36], color, true);
  if (detail < 3) {
    lathe(out, slot, [x, z], [[top + H * 0.02, r * 0.98, r * 0.98], [top + H * 0.34, r * 1.2, r * 1.2], [top + H * 0.36, r * 0.98, r * 0.98]], 8, color, { capTop: false, rotation: 0.39 });
    return;
  }
  const leaf = (a, foot, high, w, out2) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      P = (q, h, t) => [x + c * q - s * t, h, z + s * q + c * t];
    const A = [P(r * 0.96, foot, -w), P(r * 0.96, foot, w)],
      B = [P(r * 1.08, foot + high * 0.72, -w * 0.95), P(r * 1.08, foot + high * 0.72, w * 0.95)],
      T = P(r * out2, foot + high * 0.93, 0),
      D = [c, 0.25, s];
    facing(out, slot, [A[0], A[1], B[1], B[0]], D, color);
    facing(out, slot, [B[0], B[1], T], D, color);
    const U = P(r * 0.98, foot + high * 0.78, 0);
    facing(out, slot, [B[0], T, U], [s, 1, -c], color);
    facing(out, slot, [B[1], T, U], [-s, 1, c], color);
  };
  for (let i = 0; i < 8; i++) {
    leaf(((i + 0.5) / 8) * Math.PI * 2, top + r * 0.1, H * 0.36, r * 0.31, 1.32);
    leaf((i / 8) * Math.PI * 2, top + H * 0.3, H * 0.36, r * 0.27, 1.4);
  }
  if (volutes)
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) / 2) * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a);
      beam(out, slot, [x + c * r * 1.02, top + H * 0.58, z + s * r * 1.02], [x + c * r * 1.62, Y - lid * 1.5, z + s * r * 1.62], r * 0.3, r * 0.34, color);
    }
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
/** A wedge of an arch: angles a..b from the right foot, radii r..R, depths d..D. */
function wedge(out, slot, F, u, spring, r, R, a, b, d, D, color) {
  const P = (q, t, w) => F.P(u + q * Math.cos(t), spring + q * Math.sin(t), w);
  brick(out, slot, [P(r, a, d), P(r, b, d), P(r, b, D), P(r, a, D), P(R, a, d), P(R, b, d), P(R, b, D), P(R, a, D)], color, true);
}

/** Walls with their three archways, the passage across and the vaults. */
function walls(out, detail) {
  const n = pick(detail, 4, 6, 10, 18),
    top = 9.75,
    hole = (o, u = o.u) => arch(u, o.half, LOW, o.spring, n);
  for (const F of FRONTS) {
    const mid = 3.4;
    pierced(out, 'stone', F, [-HX, -mid], [LOW, top], hole(SIDE, -SIDE.u), HZ, STONE);
    pierced(out, 'stone', F, [-mid, mid], [LOW, top], hole(MAIN), HZ, STONE);
    pierced(out, 'stone', F, [mid, HX], [LOW, top], hole(SIDE), HZ, STONE);
  }
  const crossing = detail > 0,
    w = 1.25, // half width of the passage across
    S = SIDE.spring,
    H = SIDE.half;
  const cross2 = roundArch(1, n).map(([a, y]) => [a, y * H]);
  for (const F of ENDS) {
    if (crossing) pierced(out, 'stone', F, [-HZ, HZ], [LOW, top], [[-w, LOW], ...cross2.map(([a, y]) => [a * w, S + y]), [w, LOW]], HX, STONE);
    else {
      flat(out, 'stone', F, -HZ, HZ, LOW, top, HX, STONE);
      flat(out, 'stone', F, -w, w, LOW, S + 0.9, HX + 0.08, SHADE);
    }
  }
  // The main barrel, its walls opened by the passage.
  const m = hole(MAIN);
  reveal(out, 'trim', FRONT, m.slice(1, -1), m.slice(1, -1), HZ, -HZ, WARM);
  for (const s of [-1, 1]) {
    const F = facade([s * MAIN.half, 0], [0, s]); // looks at the axis
    if (crossing) pierced(out, 'stone', F, [-HZ, HZ], [LOW, MAIN.spring], [[-w, LOW], ...cross2.map(([a, y]) => [a * w, S + y]), [w, LOW]], 0, WARM);
    else flat(out, 'stone', F, -HZ, HZ, LOW, MAIN.spring, 0, WARM);
  }
  // Side passages: barrels along z that meet the passage across in a groin.
  for (const s of [-1, 1]) {
    const X = (a) => s * SIDE.u + a * H,
      arcs = roundArch(1, n).map(([a, y]) => [a, S + y * H]);
    for (let i = 0; i + 1 < arcs.length; i++) {
      const [a, y] = arcs[i],
        [b, Y] = arcs[i + 1];
      for (const e of [-1, 1]) {
        const za = crossing ? w * Math.abs(a) : 0,
          zb = crossing ? w * Math.abs(b) : 0;
        facing(out, 'trim', [[X(a), y, e * HZ], [X(b), Y, e * HZ], [X(b), Y, e * zb], [X(a), y, e * za]].filter((p, k, l) => k < 3 || Math.hypot(p[0] - l[2][0], p[2] - l[2][2]) > 1e-3), [-(a + b), -(y + Y) + 2 * S - 0.01, 0], WARM);
        if (!crossing) continue;
        // The same arc in the passage, from the groin out through the pier.
        const far = e > 0 ? (s > 0 ? HX : -MAIN.half) : s > 0 ? MAIN.half : -HX,
          C = (t) => s * SIDE.u + e * Math.abs(t) * H;
        facing(out, 'trim', [[far, y, a * w], [far, Y, b * w], [C(b), Y, b * w], [C(a), y, a * w]], [0, -(y + Y) + 2 * S - 0.01, -(a + b)], WARM);
      }
    }
    for (const e of [-1, 1]) {
      const F = facade([s * SIDE.u + e * H, 0], [0, e]);
      for (const [a, b] of crossing ? [[-HZ, -w], [w, HZ]] : [[-HZ, HZ]]) flat(out, 'stone', F, a, b, LOW, S, 0, WARM);
      if (!crossing) continue;
      const near = s * SIDE.u + e * H,
        far = e > 0 ? (s > 0 ? HX : -MAIN.half) : s > 0 ? MAIN.half : -HX;
      for (const q of [-1, 1]) facing(out, 'stone', [[near, LOW, q * w], [far, LOW, q * w], [far, S, q * w], [near, S, q * w]], [0, 0, -q], WARM);
    }
  }
  box(out, 'trim', [-HX, top - 0.2, -HZ], [HX, ROOFLINE, HZ], STONE);
}

/** Mouldings and carving of a wall between y = 0 and the entablature. */
function dress(out, detail) {
  if (detail < 1) return;
  const n = pick(detail, 4, 6, 8, 16);
  for (const F of FRONTS) {
    for (const o of [{ ...SIDE, u: -SIDE.u, w: 0.42 }, { ...SIDE, w: 0.42 }, { ...MAIN, w: 0.52 }]) {
      const inner = arch(o.u, o.half, o.spring, o.spring, n).slice(1, -1),
        outer = arch(o.u, o.half + o.w, o.spring, o.spring, n).slice(1, -1);
      band(out, 'trim', F, inner, outer, HZ + 0.12, PALE, HZ - 0.02);
      reveal(out, 'trim', F, inner, inner, HZ + 0.12, HZ, PALE);
      if (detail > 2) {
        const [a, b] = [0.4, 0.62].map((k) => arch(o.u, o.half + o.w * k, o.spring, o.spring, n).slice(1, -1));
        band(out, 'trim', F, a, b, HZ + 0.15, WARM, HZ + 0.1);
      }
      // Keystone and imposts.
      const y = o.spring + o.half,
        k = o.half * 0.13 + 0.1;
      const P = (u, h, d) => F.P(o.u + u, h, HZ + d);
      brick(out, 'trim', [P(-k * 0.75, y - 0.12, 0), P(-k * 0.75, y - 0.12, 0.3), P(k * 0.75, y - 0.12, 0.3), P(k * 0.75, y - 0.12, 0), P(-k * 1.2, y + o.w + 0.22, 0), P(-k * 1.2, y + o.w + 0.22, 0.42), P(k * 1.2, y + o.w + 0.22, 0.42), P(k * 1.2, y + o.w + 0.22, 0)], PALE, true);
    }
    for (const s of [-1, 1]) {
      const c = s * SIDE.u;
      // Imposts of the side arches, the string course over them with its red strip, the panels above.
      for (const e of [-1, 1]) {
        const a = c + e * (SIDE.half - 0.06),
          b = c + e * (SIDE.half + 0.62);
        fbox(out, 'trim', F, Math.min(a, b), Math.max(a, b), 3.52, 3.87, HZ - (detail > 1 ? HZ - 1.25 : 0.05), HZ + 0.16, PALE, { bottom: true });
      }
      const x = [s * (MAIN.half - 0.07), s * HX].sort((a, b) => a - b);
      fbox(out, 'trim', F, x[0], x[1], 6.18, 6.4, HZ - 0.05, HZ + 0.2, PALE, { bottom: true });
      if (detail > 1) fbox(out, 'trim', F, x[0], x[1], 5.82, 6.2, HZ - 0.05, HZ + 0.09, WARM, { bottom: true });
      fbox(out, 'marble', F, c - 1.28, c + 1.28, 5.9, 6.1, HZ, HZ + 0.13, RED, { bottom: true });
      panel(out, detail, F, c, 1.72, 6.62, 8.42);
      garland(out, detail, F, c, 1.72, 8.62, 9.42);
      if (detail > 1) for (const [a, b] of [[c - 1.72, 8.42]]) flat(out, 'trim', F, a, a + 3.44, b + 0.04, b + 0.14, HZ + 0.06, PALE);
      if (detail > 1) spandrel(out, detail, F, c, s, SIDE, 0.42, 5.8);
      if (detail > 1) spandrel(out, detail, F, 0, s, MAIN, 0.52, 9.5);
    }
  }
  for (const F of ENDS) {
    const o = arch(0, 1.25, 3.85, 3.85, n, 1.08).slice(1, -1),
      O = arch(0, 1.6, 3.85, 3.85, n, 1.08).slice(1, -1);
    band(out, 'trim', F, o, O, HX + 0.12, PALE, HX - 0.02);
    reveal(out, 'trim', F, o, o, HX + 0.12, HX, PALE);
    for (const e of [-1, 1]) {
      const [a, b] = [e * 1.19, e * 1.85].sort((p, q) => p - q);
      fbox(out, 'trim', F, a, b, 3.52, 3.87, HX - 0.05, HX + 0.16, PALE, { bottom: true });
      if (detail > 1) {
        const [c, d] = [e * 1.95, e * (HZ + 0.05)].sort((p, q) => p - q);
        fbox(out, 'stone', F, c, d, LOW, 9.6, HX - 0.05, HX + 0.1, STONE);
      }
    }
    fbox(out, 'trim', F, -HZ, HZ, 6.18, 6.4, HX - 0.05, HX + 0.2, PALE, { bottom: true });
    if (detail > 1) fbox(out, 'trim', F, -HZ, HZ, 5.82, 6.2, HX - 0.05, HX + 0.14, WARM, { bottom: true });
    panel(out, detail, F, 0, 1.3, 6.62, 8.42, HX);
    garland(out, detail, F, 0, 1.3, 8.62, 9.42, HX);
  }
  // Footings and, close up, the joints of the masonry.
  if (detail < 2) return;
  const foot = (x0, x1, z0, z1) => box(out, 'stone', [x0 - 0.1, LOW, z0 - 0.1], [x1 + 0.1, 0.55, z1 + 0.1], WARM);
  for (const s of [-1, 1])
    for (const e of [-1, 1])
      for (const [a, b] of [[MAIN.half, SIDE.u - SIDE.half], [SIDE.u + SIDE.half, HX]]) {
        const x = [s * a, s * b].sort((p, q) => p - q),
          z = [e * 1.25, e * HZ].sort((p, q) => p - q);
        foot(x[0], x[1], z[0], z[1]);
      }
  if (detail < 3) return;
  for (let y = 1.05; y < 9.4; y += 0.5) {
    if (Math.abs(y - 6.1) < 0.35 || Math.abs(y - 3.7) < 0.2) continue;
    for (const F of ENDS) for (const e of [-1, 1]) flat(out, 'stone', F, e < 0 ? -HZ : 1.95, e < 0 ? -1.95 : HZ, y, y + 0.05, HX + 0.13, JOINT);
    for (const F of FRONTS) {
      for (const s of [-1, 1]) {
        flat(out, 'stone', F, s < 0 ? -HX : 7.3, s < 0 ? -7.3 : HX, y, y + 0.05, HZ + 0.05, JOINT);
        if (y < 6) flat(out, 'stone', F, s < 0 ? -4.2 : MAIN.half, s < 0 ? -MAIN.half : 4.2, y, y + 0.05, HZ + 0.05, JOINT);
      }
    }
  }
}

/** A framed relief: a crowd of figures on a sunk ground. */
function panel(out, detail, F, u, half, y, Y, d = HZ) {
  if (detail < 2) {
    flat(out, 'trim', F, u - half, u + half, y, Y, d + 0.1, GROUND);
    return;
  }
  flat(out, 'trim', F, u - half, u + half, y, Y, d + 0.06, GROUND);
  const f = 0.09;
  for (const [a, b, c, e] of [[-half - f, half + f, y - f, y], [-half - f, half + f, Y, Y + f], [-half - f, -half, y, Y], [half, half + f, y, Y]])
    fbox(out, 'trim', F, u + a, u + b, c, e, d - 0.02, d + 0.2, PALE, { bottom: true });
  const k = detail > 2 ? Math.round(half * 6.4) : Math.round(half * 4);
  for (let i = 0; i < k; i++) {
    const t = u - half + 0.2 + ((2 * half - 0.4) * i) / (k - 1),
      h = (Y - y) * (0.8 + 0.09 * Math.sin(i * 2.3 + u)),
      p = F.P(t, y, d + 0.08);
    if (detail > 2) figure(out, 'trim', p[0], y + 0.02, p[2], h, i % 3 ? RELIEF : PALE, { n: 7, arm: i % 2, turn: Math.atan2(F.along[1], F.along[0]), wide: 0.85 });
    else fbox(out, 'trim', F, t - 0.12, t + 0.12, y + 0.02, y + h, d, d + 0.18, i % 2 ? RELIEF : PALE);
  }
}

/** The small frieze of children, wreaths and garlands under the architrave. */
function garland(out, detail, F, u, half, y, Y, d = HZ) {
  flat(out, 'trim', F, u - half, u + half, y, Y, d + (detail > 1 ? 0.06 : 0.1), GROUND);
  if (detail < 2) return;
  const h = Y - y,
    k = detail > 2 ? 12 : 8;
  const ring = (c, r, w, lift, color) => {
    const pts = (q) => Array.from({ length: k + 1 }, (_, i) => [c - q * Math.cos((i / k) * Math.PI * 2), y + h * 0.52 + q * Math.sin((i / k) * Math.PI * 2)]);
    band(out, 'trim', F, pts(r), pts(r + w), d + lift, color, d + 0.05);
  };
  ring(u, h * 0.2, h * 0.17, 0.15, PALE);
  for (const s of [-1, 1]) {
    ring(u + s * half * 0.7, h * 0.13, h * 0.12, 0.13, RELIEF);
    for (const q of [0.4, 0.97]) {
      const p = F.P(u + s * half * q, 0, d + 0.06);
      if (detail > 2) figure(out, 'trim', p[0], y + 0.02, p[2], h * 0.86, PALE, { n: 7, arm: 1, turn: Math.atan2(F.along[1], F.along[0]) });
      else fbox(out, 'trim', F, u + s * half * q - 0.08, u + s * half * q + 0.08, y, y + h * 0.85, d, d + 0.15, PALE);
    }
  }
}

/** A winged Fame in the corner beside an arch: s is the side, w the archivolt's width. */
function spandrel(out, detail, F, u, s, o, w, top) {
  const R = o.half + w + 0.06,
    P = (a, r, d) => F.P(u + s * r * Math.cos(a), o.spring + r * Math.sin(a), HZ + d),
    big = o.half > 2;
  const strip = (pts, color, d) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      brick(out, 'trim', [P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], d), P(a[0], a[1], d), P(a[0], a[2], 0), P(b[0], b[2], 0), P(b[0], b[2], d), P(a[0], a[2], d)], color, true);
    }
  };
  const q = big ? 1 : 0.62;
  strip([[0.3, R, R + 0.12 * q], [0.52, R, R + 0.34 * q], [0.78, R, R + 0.46 * q], [0.98, R + 0.02, R + 0.4 * q], [1.08, R + 0.1 * q, R + 0.3 * q]], RELIEF, 0.16);
  if (detail < 3) return;
  strip([[0.6, R + 0.46 * q, R + 0.62 * q], [0.76, R + 0.44 * q, R + 1.05 * q], [0.9, R + 0.42 * q, R + 0.72 * q]], PALE, 0.11);
  const c = P(1.13, R + 0.34 * q, 0.1);
  if (c[1] < top) sphere(out, 'trim', c, [0.13 * q, 0.15 * q, 0.13 * q], PALE, 6, 4);
  strip([[1.08, R + 0.12 * q, R + 0.2 * q], [1.3, R + 0.16 * q, R + 0.24 * q]], PALE, 0.12);
}

/** Coffers in the barrel of the great arch. */
function coffers(out, detail) {
  if (detail < 2) return;
  const { half: r, spring } = MAIN,
    n = detail > 2 ? 9 : 5,
    m = detail > 2 ? 5 : 3;
  for (let j = 0; j <= m; j++) {
    const z = -HZ + 0.12 + ((2 * HZ - 0.24) * j) / m;
    for (let i = 0; i < (detail > 2 ? 18 : 10); i++) {
      const k = detail > 2 ? 18 : 10;
      wedge(out, 'trim', FRONT, 0, spring, r - 0.08, r + 0.02, (i / k) * Math.PI, ((i + 1) / k) * Math.PI, z - 0.12, z + 0.12, STONE);
    }
  }
  for (let i = 0; i <= n; i++) {
    const a = 0.02 + ((Math.PI - 0.04) * i) / n;
    wedge(out, 'trim', FRONT, 0, spring, r - 0.07, r + 0.02, a - 0.045, a + 0.045, -HZ + 0.1, HZ - 0.1, STONE);
  }
  if (detail < 3) return;
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const a = 0.02 + ((Math.PI - 0.04) * (i + 0.5)) / n,
        z = -HZ + 0.12 + ((2 * HZ - 0.24) * (j + 0.5)) / m;
      sphere(out, 'trim', [(r - 0.01) * Math.cos(a), spring + (r - 0.01) * Math.sin(a), z], [0.16, 0.16, 0.2], PALE, 6, 4);
    }
}

function columns(out, detail) {
  for (const e of [-1, 1])
    COL.forEach((x, i) => {
      const z = e * CZ,
        r = 0.4;
      // Pedestal back to the wall.
      const ped = (g, y, Y, color, slot = 'stone') => {
        const a = [e * (HZ - 0.1), e * (CZ + 0.72 + g)].sort((p, q) => p - q);
        box(out, slot, [x - 0.72 - g, y, a[0]], [x + 0.72 + g, Y, a[1]], color, y > 0);
      };
      ped(0.02, LOW, 2.68, STONE);
      if (detail > 0) {
        ped(0.12, LOW, 0.55, WARM);
        ped(0.12, 2.48, 2.7, PALE, 'trim');
        if (detail > 1) ped(0.06, 0.5, 0.68, PALE, 'trim');
      }
      const y = 2.7,
        head = 8.72,
        n = pick(detail, 4, 6, 9, 14);
      if (!detail) {
        lathe(out, 'marble', [x, z], [[y, r, r], [9.6, r * 0.95, r * 0.95]], 4, ROSE[0], { capTop: false, rotation: Math.PI / 4 });
        return;
      }
      if (detail < 2) lathe(out, 'bronze', [x, z], [[y, r * 1.35, r * 1.35], [3.12, r * 1.08, r * 1.08]], n, BASE_BRONZE, { capTop: false });
      else {
        box(out, 'bronze', [x - r * 1.42, y, z - r * 1.42], [x + r * 1.42, y + 0.12, z + r * 1.42], BASE_BRONZE);
        lathe(out, 'bronze', [x, z], [[y + 0.12, r * 1.38, r * 1.38], [y + 0.22, r * 1.38, r * 1.38], [y + 0.26, r * 1.16, r * 1.16], [y + 0.34, r * 1.22, r * 1.22], [y + 0.42, r * 1.04, r * 1.04]], n, BASE_BRONZE, { capTop: false });
      }
      // Shaft, blotched like the red and white marble of Languedoc.
      const rows = pick(detail, 1, 2, 5, 13),
        P = (j, k) => {
          const t = j / rows,
            q = r * (1 - 0.13 * t * t),
            a = (-k / n) * Math.PI * 2;
          return [x + q * Math.cos(a), 3.1 + (head - 3.1) * t, z + q * Math.sin(a)];
        };
      for (let j = 0; j < rows; j++)
        for (let k = 0; k < n; k++) {
          const v = Math.sin(j * 0.75 + k * 2.4 + i * 5.3 + e * 1.1) + Math.sin(k * 1.3 - j * 0.42 + i * 2.2) + (j < 3 ? -0.35 : 0),
            c = v > 0.9 ? 1 : v > -0.1 ? 3 : v > -1.1 ? 0 : v > -1.75 ? 2 : 4;
          quad4(out, 'marble', P(j, k), P(j, k + 1), P(j + 1, k + 1), P(j + 1, k), ROSE[detail > 1 ? c : 0]);
        }
      if (detail < 2) {
        lathe(out, 'bronze', [x, z], [[head, r * 0.95, r * 0.95], [9.6, r * 1.5, r * 1.5]], n, DARK_BRONZE, { capTop: false });
        return;
      }
      const cap = (o) => corinthian(o, detail, x, z, 8.72 - 0.2, 9.6, r * 0.98, { slot: 'bronze', color: DARK_BRONZE, dark: rgb('2e3a36'), volutes: true, cap: 2.24 });
      // Only the capital of the shared column: whatever lies below it is dropped.
      const keep = (name) => (slot, ref, p, ...more) => p.every((q) => q[1] > 8.7) && out[name](slot, ref, p, ...more);
      cap({ addTriangle: keep('addTriangle'), addQuad: keep('addQuad'), addConvexPolygon: keep('addConvexPolygon') });
      // The pilaster behind.
      const F = e > 0 ? FRONT : BACK,
        u = e * x;
      fbox(out, 'stone', F, u - 0.42, u + 0.42, 2.6, 9.62, HZ - 0.02, HZ + 0.14, STONE);
      fbox(out, 'bronze', F, u - 0.52, u + 0.52, 2.7, 3.1, HZ, HZ + 0.26, BASE_BRONZE);
      fbox(out, 'bronze', F, u - 0.52, u + 0.52, 8.75, 9.6, HZ, HZ + 0.26, DARK_BRONZE, { bottom: true });
    });
}

/** Architrave, red frieze, cornice: each layer runs round the arch and out over every column. */
function entablature(out, detail) {
  const layer = (slot, y, Y, g, color, base = 0.14) => {
    box(out, slot, [-HX - base - g, y, -HZ - base - g], [HX + base + g, Y, HZ + base + g], color, true);
    for (const x of COL)
      for (const e of [-1, 1]) {
        const z = [e * (HZ - 0.4), e * (CZ + 0.5 + g)].sort((p, q) => p - q);
        box(out, slot, [x - 0.5 - g, y, z[0]], [x + 0.5 + g, Y, z[1]], color, true);
      }
  };
  if (!detail) {
    layer('trim', 9.6, 10.05, 0, PALE);
    layer('marble', 10, 10.65, 0, RED);
    layer('trim', 10.6, ROOFLINE, 0.4, STONE);
    return;
  }
  layer('trim', 9.6, 9.98, 0, PALE);
  layer('trim', 9.95, 10.08, 0.1, STONE);
  layer('marble', 10.05, 10.66, 0, RED);
  layer('trim', 10.64, 10.8, 0.1, PALE);
  if (detail > 1) layer('trim', 10.78, 10.96, 0.16, WARM);
  layer('trim', 10.94, 11.22, 0.48, STONE);
  layer('trim', 11.18, ROOFLINE, 0.62, PALE);
  if (detail < 2) return;
  // Dentils along every face.
  const w = detail > 2 ? 0.09 : 0.2,
    gap = detail > 2 ? 0.24 : 0.6;
  const run = (F, a, b, d) => {
    const n = Math.max(1, Math.round((b - a) / gap));
    for (let i = 0; i < n; i++) {
      const u = a + ((b - a) * (i + 0.5)) / n;
      if (detail > 2) fbox(out, 'trim', F, u - w, u + w, 10.79, 10.95, d + 0.1, d + 0.36, PALE, { bottom: true });
      else flat(out, 'trim', F, u - w, u + w, 10.79, 10.94, d + 0.24, PALE);
    }
  };
  for (const F of FRONTS) {
    const edge = [-HX - 0.1, ...COL.flatMap((x) => [x - 0.6, x + 0.6]), HX + 0.1];
    for (let i = 0; i + 1 < edge.length; i += 2) run(F, edge[i], edge[i + 1], HZ + 0.14);
    for (const x of COL) run(F, x - 0.6, x + 0.6, CZ + 0.5);
    if (detail > 2) for (let i = 0; i < 14; i++) sphere(out, 'bronze', F.P(-8.4 + i * 1.29, 11.3, HZ + 0.78 + (COL.some((x) => Math.abs(x + 8.4 - i * 1.29) < 1.1) ? 0.98 : 0)), [0.07, 0.07, 0.07], DARK_BRONZE, 6, 4);
  }
  for (const F of ENDS) run(F, -HZ - 0.1, HZ + 0.1, HX + 0.14);
}

/** One of Napoleon's soldiers on his block. */
function soldier(out, detail, F, u, i) {
  const y = ROOFLINE - 0.02,
    d = CZ - 0.02;
  fbox(out, 'trim', F, u - 0.44, u + 0.44, y, y + 0.62, HZ - 0.4, d + 0.44, STONE);
  const p = F.P(u, 0, d);
  if (detail < 2) {
    fbox(out, 'trim', F, u - 0.27, u + 0.27, y + 0.6, y + 2.75, d - 0.22, d + 0.22, PALE);
    return;
  }
  fbox(out, 'trim', F, u - 0.36, u + 0.36, y + 0.6, y + 0.74, d - 0.36, d + 0.36, PALE);
  const h = 2.12,
    f = y + 0.72;
  const n = detail > 2 ? 8 : 6;
  // Legs, coat, chest and head; every second man wears a tall cap.
  for (const s of [-1, 1]) lathe(out, 'trim', [F.P(u + s * 0.12, 0, d)[0], F.P(u + s * 0.12, 0, d + (s > 0 ? 0.06 : -0.02))[2]], [[f, 0.12, 0.14], [f + 0.5, 0.11, 0.12], [f + 1, 0.15, 0.16]], n - 2, PALE, { capTop: false });
  lathe(out, 'trim', [p[0], p[2]], [[f + 0.7, 0.33, 0.26], [f + 1.12, 0.22, 0.18], [f + 1.55, 0.33, 0.22], [f + 1.72, 0.24, 0.17], [f + 1.8, 0.1, 0.1]], n, PALE);
  sphere(out, 'trim', [p[0], f + 1.92, p[2]], [0.13, 0.16, 0.14], PALE, 6, 4);
  lathe(out, 'trim', [p[0], p[2]], i % 2 ? [[f + 1.96, 0.15, 0.15], [f + 2.02, 0.18, 0.18], [f + 2.3, 0.17, 0.17]] : [[f + 1.96, 0.18, 0.2], [f + 2.1, 0.14, 0.17], [f + 2.42, 0.03, 0.05]], n, RELIEF);
  for (const s of [-1, 1]) {
    const a = F.P(u + s * 0.34, f + 1.55, d),
      b = F.P(u + s * 0.42, f + 1.15, d + 0.02),
      c = F.P(u + s * (i % 2 ? 0.12 : 0.3), f + (i % 2 ? 1.3 : 0.82), d + 0.26);
    beam(out, 'trim', a, b, 0.15, 0.15, PALE);
    beam(out, 'trim', b, c, 0.13, 0.13, PALE);
  }
  if (detail > 2) beam(out, 'trim', F.P(u + 0.4, f + 0.02, d + 0.1), F.P(u + 0.42, f + 1.3, d + 0.16), 0.07, 0.07, RELIEF);
  // His cloak behind.
  fbox(out, 'trim', F, u - 0.26, u + 0.26, f, f + 1.5, d - 0.3, d - 0.14, RELIEF);
}

function attic(out, detail) {
  const x = 8.75,
    z = 3.05;
  box(out, 'stone', [-x, ROOFLINE - 0.1, -z], [x, TOP - 0.5, z], STONE);
  if (!detail) {
    box(out, 'trim', [-x - 0.25, ATTIC - 0.35, -z - 0.25], [x + 0.25, ATTIC, z + 0.25], PALE, true);
    box(out, 'stone', [-x + 0.3, ATTIC - 0.1, -z + 0.3], [x - 0.3, TOP, z - 0.3], WARM);
    for (const F of FRONTS) COL.forEach((u, i) => fbox(out, 'trim', F, u - 0.4, u + 0.4, ROOFLINE, 14.1, HZ - 0.3, CZ + 0.3, PALE));
    return;
  }
  box(out, 'stone', [-x - 0.14, ROOFLINE - 0.05, -z - 0.14], [x + 0.14, 12.02, z + 0.14], WARM);
  const trim = (y, Y, g, color) => {
    box(out, 'trim', [-x - g, y, -z - g], [x + g, Y, z + g], color, true);
    if (detail > 1) for (const c of COL) box(out, 'trim', [c - 0.62 - g, y, -z - 0.14 - g], [c + 0.62 + g, Y, z + 0.14 + g], color, true);
  };
  trim(14.02, 14.2, 0.1, PALE);
  trim(14.18, ATTIC, 0.3, STONE);
  box(out, 'stone', [-x + 0.15, ATTIC - 0.1, -z + 0.2], [x - 0.15, TOP, z - 0.2], ROOF);
  if (detail > 1) trim(12, 12.12, 0.1, PALE);
  for (const F of FRONTS) {
    COL.forEach((u, i) => {
      if (detail > 1) fbox(out, 'stone', F, u - 0.62, u + 0.62, 12, 14.05, z - 0.05, z + 0.14, STONE);
      soldier(out, detail, F, u, i);
    });
    // The inscription in the middle, reliefs with the arms of the Empire and of Italy beside it.
    tablet(out, detail, F, 0, 2.5, 12.32, 13.86, z, 6);
    for (const s of [-1, 1]) arms(out, detail, F, s * 5.52, 1.55, 12.25, 13.9, z);
  }
  for (const F of ENDS) tablet(out, detail, F, 0, 2.1, 12.32, 13.86, x, 6);
}

/** A marble tablet with lines of gilt letters, drawn as words. */
function tablet(out, detail, F, u, half, y, Y, d, lines) {
  if (detail < 2) {
    flat(out, 'trim', F, u - half, u + half, y, Y, d + 0.1, PALE);
    return;
  }
  const f = 0.1;
  for (const [a, b, c, e] of [[-half - f, half + f, y - f, y], [-half - f, half + f, Y, Y + f], [-half - f, -half, y, Y], [half, half + f, y, Y]])
    fbox(out, 'trim', F, u + a, u + b, c, e, d - 0.02, d + 0.14, WARM, { bottom: true });
  flat(out, 'trim', F, u - half, u + half, y, Y, d + 0.06, PALE);
  if (detail < 3) {
    for (let i = 0; i < lines; i++) flat(out, 'gilt', F, u - half * 0.85, u + half * 0.85, Y - 0.32 - i * 0.2, Y - 0.24 - i * 0.2, d + 0.12, rgb('c0ae8b'));
    return;
  }
  for (let i = 0; i < lines; i++) {
    const w = half * (0.92 - 0.08 * ((i * 2) % 3)),
      Q = Y - 0.27 - i * ((Y - y - 0.36) / (lines - 1));
    let a = -w,
      j = 0;
    while (a < w - 0.12) {
      const l = Math.min([0.42, 0.2, 0.55, 0.3, 0.12, 0.48, 0.36][(i * 3 + j++) % 7] * (half / 2.5), w - a);
      // A word: uprights with a bar, close to how the letters read from below.
      for (let q = a; q < a + l - 0.03; q += 0.075) flat(out, 'gilt', F, u + q, u + q + 0.038, Q, Q + 0.105, d + 0.1, LETTER);
      flat(out, 'gilt', F, u + a, u + a + l - 0.03, Q + 0.045, Q + 0.07, d + 0.115, LETTER);
      a += l + 0.09;
    }
  }
}

/** Arms in a wreath between two pairs of figures. */
function arms(out, detail, F, u, half, y, Y, d) {
  flat(out, 'trim', F, u - half, u + half, y, Y, d + (detail > 1 ? 0.06 : 0.1), GROUND);
  if (detail < 2) return;
  const f = 0.08,
    k = detail > 2 ? 20 : 10,
    c = (y + Y) / 2;
  for (const [a, b, p, q] of [[-half - f, half + f, y - f, y], [-half - f, half + f, Y, Y + f], [-half - f, -half, y, Y], [half, half + f, y, Y]])
    fbox(out, 'trim', F, u + a, u + b, p, q, d - 0.02, d + 0.14, PALE, { bottom: true });
  const pts = (q) => Array.from({ length: k + 1 }, (_, i) => [u - q * Math.cos((i / k) * Math.PI * 2), c + q * Math.sin((i / k) * Math.PI * 2)]);
  band(out, 'trim', F, pts(0.36), pts(0.52), d + 0.2, PALE, d + 0.05);
  pane(out, 'trim', F, pts(0.36).slice(0, -1), d + 0.1, RELIEF);
  sphere(out, 'trim', F.P(u, c, d + 0.1), [0.16, 0.2, 0.16], PALE, 6, 4);
  if (detail > 2) {
    band(out, 'trim', F, pts(0.6), pts(0.66), d + 0.14, RELIEF, d + 0.05);
    fbox(out, 'trim', F, u - 0.16, u + 0.16, Y - 0.2, Y - 0.02, d, d + 0.2, PALE, { bottom: true });
  }
  const turn = Math.atan2(F.along[1], F.along[0]);
  for (const s of [-1, 1])
    for (const [q, h] of detail > 2 ? [[0.86, 1.34], [1.14, 1.44], [1.4, 1.2]] : [[0.88, 1.3], [1.28, 1.3]]) {
      const p = F.P(u + s * q, 0, d + 0.08);
      if (detail > 2) figure(out, 'trim', p[0], y + 0.03, p[2], h, RELIEF, { n: 7, arm: q > 1.2 ? 0 : 1, turn, wide: 0.9 });
      else fbox(out, 'trim', F, u + s * q - 0.12, u + s * q + 0.12, y + 0.02, y + h, d, d + 0.18, RELIEF);
    }
}

/** A gilded Victory beside the horses, wings folded back. */
function victory(out, detail, s) {
  const x = s * 2.62,
    z = 1.7,
    y = PLATE;
  if (detail < 2) {
    lathe(out, 'gilt', [x, z], [[y, 0.36, 0.36], [y + 1.7, 0.3, 0.26], [y + 2.3, 0.1, 0.1]], detail ? 6 : 4, GOLD);
    return;
  }
  figure(out, 'gilt', x, y, z, 2.3, GOLD, { n: detail > 2 ? 10 : 7, arm: 1, turn: s > 0 ? Math.PI : 0, lift: -0.02 });
  for (const e of [-1, 1]) {
    const P = (a, h, b) => [x + e * a, y + h, z - b];
    brick(out, 'gilt', [P(0.05, 1.0, 0.24), P(0.3, 0.45, 0.42), P(0.36, 0.45, 0.36), P(0.11, 1.0, 0.18), P(0.12, 1.85, 0.3), P(0.42, 1.7, 0.5), P(0.48, 1.7, 0.44), P(0.18, 1.85, 0.24)], GOLD, true);
  }
  if (detail > 2) {
    beam(out, 'gilt', [x - s * 0.46, y + 1.55, z + 0.2], [x - s * 0.46, y + 2.2, z + 0.34], 0.06, 0.06, GOLD);
    for (let i = 0; i < 5; i++) beam(out, 'gilt', [x + Math.sin(i * 1.26) * 0.3, y + 0.05, z + Math.cos(i * 1.26) * 0.3], [x + Math.sin(i * 1.26) * 0.2, y + 1.15, z + Math.cos(i * 1.26) * 0.17], 0.08, 0.08, rgb('bd8e2a'));
  }
}

/** Peace in her chariot behind four horses. */
function quadriga(out, detail) {
  box(out, 'stone', [-3.45, TOP - 0.3, -2.7], [3.45, PLATE - 0.12, 2.75], PALE);
  box(out, 'trim', [-3.55, PLATE - 0.16, -2.8], [3.55, PLATE, 2.85], detail ? SHADE : WARM, true);
  for (const s of [-1, 1]) victory(out, detail, s);
  const y = PLATE;
  if (detail < 1) {
    for (const x of [-1.15, 1.2]) box(out, 'bronze', [x - 0.75, y + 0.9, 0.3], [x + 0.75, y + 1.6, 1.8], GREEN, true);
    for (const x of [-1.15, 1.2]) {
      box(out, 'bronze', [x - 0.6, y, 0.4], [x + 0.6, y + 0.95, 1.7], GREEN_DARK);
      box(out, 'bronze', [x - 0.6, y + 1.5, 1.5], [x + 0.6, y + 2.3, 2.1], GREEN, true);
    }
    lathe(out, 'bronze', [0.1, -0.9], [[y, 0.7, 0.7], [y + 1, 0.6, 0.6], [y + 2.6, 0.35, 0.3], [y + 3.3, 0.15, 0.15]], 5, GREEN);
    beam(out, 'bronze', [0.7, y + 2.2, -0.8], [0.95, y + 3.75, -0.6], 0.14, 0.14, GREEN);
    return;
  }
  [-1.72, -0.58, 0.62, 1.76].forEach((x, i) => {
    const turn = [0.12, 0.03, -0.03, -0.12][i],
      c = Math.cos(turn),
      s = Math.sin(turn),
      k = 1.02;
    const to = ([a, b, d]) => [x + k * (-d * c + a * s), y + k * b, 0.95 + k * (a * c + d * s)];
    const q = placed(out, to);
    horse(q, 'bronze', pick(detail, 0, 4, 6, 9), i % 2 ? GREEN : rgb('4a7a72'), { raised: 1, mane: detail > 1 });
    if (detail > 1) limb(q, 'gilt', [[0.5, 1.32, 0.235, 0.39], [0.58, 1.43, 0.215, 0.36]], detail > 2 ? 10 : 6, GOLD);
  });
  // The chariot: a drum open behind, a curled prow, two wheels.
  const n = pick(detail, 0, 6, 8, 14);
  lathe(out, 'bronze', [0.05, -0.95], [[y + 0.35, 0.5, 0.45], [y + 0.55, 0.68, 0.6], [y + 1.25, 0.72, 0.62], [y + 1.32, 0.78, 0.68]], n, GREEN_DARK, { capBottom: true });
  for (const s of [-1, 1]) {
    const ring = (x, r) => Array.from({ length: n }, (_, i) => [0.05 + x, y + 0.52 + r * Math.sin((i / n) * Math.PI * 2 * s), -1.05 + r * Math.cos((i / n) * Math.PI * 2 * s)]);
    loft(out, 'bronze', [ring(s * 0.8, 0.5), ring(s * 0.92, 0.5)], GREEN_DARK);
    if (detail > 2) loft(out, 'bronze', [ring(s * 0.9, 0.14), ring(s * 1.02, 0.12)], GREEN);
  }
  beam(out, 'bronze', [0.05, y + 0.6, -0.5], [0.05, y + 0.95, 1.4], 0.12, 0.12, GREEN_DARK);
  // Peace, one arm on the rail, the other holding up her sceptre.
  figure(out, 'bronze', 0.05, y + 0.85, -0.95, 2.42, GREEN, { n: pick(detail, 0, 6, 8, 11), arm: 0, wide: 1.1 });
  if (detail < 2) {
    beam(out, 'bronze', [0.35, y + 2.6, -0.9], [0.95, y + 3.75, -0.6], 0.13, 0.13, GREEN);
    return;
  }
  beam(out, 'bronze', [0.36, y + 2.66, -0.92], [0.7, y + 2.82, -0.75], 0.17, 0.17, GREEN);
  beam(out, 'bronze', [0.68, y + 2.8, -0.77], [0.86, y + 3.16, -0.66], 0.13, 0.13, GREEN);
  beam(out, 'bronze', [0.76, y + 2.7, -0.72], [0.98, y + 3.78, -0.58], 0.075, 0.075, GREEN_DARK);
  sphere(out, 'gilt', [0.99, y + 3.82, -0.57], [0.08, 0.12, 0.08], GOLD, 6, 4);
  beam(out, 'bronze', [-0.24, y + 2.6, -0.9], [-0.62, y + 2.18, -0.72], 0.16, 0.16, GREEN);
  beam(out, 'bronze', [-0.6, y + 2.2, -0.74], [-0.55, y + 1.95, -0.3], 0.12, 0.12, GREEN);
}

function model(out, detail) {
  walls(out, detail);
  dress(out, detail);
  coffers(out, detail);
  columns(out, detail);
  entablature(out, detail);
  attic(out, detail);
  quadriga(out, detail);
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
