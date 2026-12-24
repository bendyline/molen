/**
 * La Madeleine (Église Sainte-Marie-Madeleine), Paris: Pierre Vignon's Corinthian temple, eight columns
 * by eighteen on a podium of 4 m with four more inside the south porch, 52 in all; a windowless cella with
 * statues in niches between the columns; Henri Lemaire's Last Judgement in the south pediment, a plain
 * north one; a pale green copper roof with four skylights over the domes it hides; broad flights at both ends.
 *
 * Frame (footprint.json): the middle of the temple at the origin, +Z to the south front and the Rue Royale,
 * +X to the east. Y = 0 is the square. Plan from the mapped parts, heights from the IGN LiDAR surface
 * model, column spacing and storeys of the fronts from photographs. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.6, metallic: 0.2 },
};

const PALE = rgb('dcd3c0'),
  STONE = rgb('cbc1ac'),
  WARM = rgb('bdb29b'),
  CELLA = rgb('a99e88'),
  JOINT = rgb('7f7664'),
  CAPITAL = rgb('aba290'),
  SHADE = rgb('857c6b'),
  FRIEZE = rgb('8f8878'),
  FIGURE = rgb('d9d2c2'),
  DARK = rgb('3b3730'),
  STEP = rgb('b9b0a0'),
  COPPER = rgb('a9c6ae'),
  COPPER_DARK = rgb('86a591'),
  GLASS = rgb('45525c'),
  BRONZE = rgb('4a4a3c'),
  GILT = rgb('b08d4a');

const FLOOR = 4.1; // the podium, over the square
const AX = 20.2; // the outer column axes
const AZ = 49.8;
const CAP = 23; // top of the capitals
const EAVE = 28.1;
const RIDGE = 36.35;
const HALF = 23; // the cornice's reach
const END = 52.5;
const DX = (AX * 2) / 7;
const DZ = (AZ * 2) / 17;
const CELL = [15.5, -44.3, 38.1]; // half width, back and front of the cella
const OVER = ['stone', 'trim', 'roof', 'bronze', 'glass'];
// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
/** A polygon turned to look along dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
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

/** Capital letters as strokes on a 2 by 4 grid. */
const LETTERS = {
  A: ['0,0 1,4 2,0', '0.4,1.4 1.6,1.4'],
  B: ['0,0 0,4 1.6,3.6 1.4,2.2 0,2.1', '1.4,2.1 1.8,1 1.5,0.1 0,0'],
  C: ['2,3.4 1.2,4 0.3,3.2 0,2 0.3,0.8 1.2,0 2,0.6'],
  D: ['0,0 0,4 1.3,3.8 2,2.6 2,1.4 1.3,0.2 0,0'],
  E: ['1.8,4 0,4 0,0 1.8,0', '0,2.1 1.4,2.1'],
  F: ['1.8,4 0,4 0,0', '0,2.1 1.4,2.1'],
  G: ['2,3.4 1.2,4 0.3,3.2 0,2 0.3,0.8 1.2,0 2,0.5 2,1.8 1.2,1.8'],
  I: ['1,0 1,4'],
  L: ['0,4 0,0 1.8,0'],
  M: ['0,0 0.2,4 1,1.2 1.8,4 2,0'],
  N: ['0,0 0,4 2,0 2,4'],
  O: ['1,0 0.2,0.9 0,2 0.2,3.1 1,4 1.8,3.1 2,2 1.8,0.9 1,0'],
  P: ['0,0 0,4 1.5,3.8 1.8,3 1.5,2 0,1.9'],
  Q: ['1,0 0.2,0.9 0,2 0.2,3.1 1,4 1.8,3.1 2,2 1.8,0.9 1,0', '1,1 2.2,-0.6'],
  R: ['0,0 0,4 1.5,3.8 1.8,3 1.5,2.1 0,2', '1,2 2,0'],
  S: ['1.9,3.5 1.1,4 0.2,3.4 0.4,2.4 1.6,1.7 1.9,0.7 1.1,0 0,0.5'],
  T: ['0,4 2,4', '1,4 1,0'],
  V: ['0,4 1,0 2,4'],
  X: ['0,0 2,4', '0,4 2,0'],
  '.': ['0.7,1.7 1.3,2.3'],
};
/** Letters cut on a wall: flat strokes, centred on u, `height` tall. */
function text(out, slot, F, words, u, y, height, width, d, color) {
  const k = height / 4,
    step = width / words.length;
  [...words].forEach((c, i) => {
    const x = u - width / 2 + step * (i + 0.5);
    for (const stroke of LETTERS[c] ?? []) {
      const p = stroke.split(' ').map((q) => q.split(',').map(Number));
      for (let j = 0; j + 1 < p.length; j++) {
        const [a, b] = [p[j], p[j + 1]].map(([m, n]) => [x + (m - 1) * step * 0.34, y + n * k]),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          t = height * 0.055,
          o = [(-(b[1] - a[1]) / l) * t, ((b[0] - a[0]) / l) * t];
        facing(out, slot, [F.P(a[0] - o[0], a[1] - o[1], d), F.P(b[0] - o[0], b[1] - o[1], d), F.P(b[0] + o[0], b[1] + o[1], d), F.P(a[0] + o[0], a[1] + o[1], d)], [F.normal[0], 0, F.normal[1]], color);
      }
    }
  });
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

const FRONT = facade([0, 0], [1, 0]); // u = +X, looks +Z
const BACK = facade([0, 0], [-1, 0]); // u = -X, looks -Z
const EAST = facade([0, 0], [0, -1]); // u = -Z, looks +X
const WEST = facade([0, 0], [0, 1]); // u = +Z, looks -X

function podium(out, detail) {
  box(out, 'stone', [-21.65, -1.4, -51.2], [21.65, FLOOR, 51.2], STEP);
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) {
      const z = [e * 51.2, e * 64.2].sort((a, b) => a - b),
        x = [s * 18.2, s * 21.65].sort((a, b) => a - b);
      box(out, 'stone', [x[0], -1.4, z[0]], [x[1], FLOOR - 0.35, z[1]], WARM);
      if (detail > 1) {
        box(out, 'trim', [x[0] - 0.12, FLOOR - 0.45, z[0] - (e < 0 ? 0.15 : -0.1)], [x[1] + 0.12, FLOOR, z[1] + (e > 0 ? 0.15 : -0.1)], STONE, true);
        box(out, 'trim', [x[0] - 0.12, -1.2, z[0] - (e < 0 ? 0.15 : -0.1)], [x[1] + 0.12, 0.55, z[1] + (e > 0 ? 0.15 : -0.1)], STONE);
      } else box(out, 'stone', [x[0], FLOOR - 0.35, z[0]], [x[1], FLOOR, z[1]], STONE);
    }
    if (detail > 1) {
      const F = s > 0 ? EAST : WEST;
      fbox(out, 'trim', F, -51.2, 51.2, FLOOR - 0.45, FLOOR, 21.63, 21.8, STONE, { bottom: true });
      fbox(out, 'trim', F, -51.2, 51.2, -1.2, 0.55, 21.63, 21.8, STONE);
      if (detail > 2) for (const y of [1.25, 1.95, 2.65]) flat(out, 'stone', F, -51.2, 51.2, y, y + 0.07, 21.7, JOINT);
    }
  }
  // Two flights with a landing between them, at both ends.
  for (const F of [FRONT, BACK]) {
    const n = pick(detail, 1, 1, 6, 14),
      w = 18.25;
    const flight = (d0, y0, d1, y1) => {
      if (n === 1) {
        quad4(out, 'stone', F.P(-w, y0, d0), F.P(w, y0, d0), F.P(w, y1, d1), F.P(-w, y1, d1), STEP);
        return;
      }
      for (let i = 0; i < n; i++) {
        const [a, b] = [i, i + 1].map((k) => d0 + ((d1 - d0) * k) / n),
          [y, Y] = [i, i + 1].map((k) => y0 + ((y1 - y0) * k) / n);
        flat(out, 'stone', F, -w, w, y, Y, a, WARM);
        quad4(out, 'stone', F.P(-w, Y, a), F.P(w, Y, a), F.P(w, Y, b), F.P(-w, Y, b), STEP);
      }
    };
    flat(out, 'stone', F, -w, w, -1.2, 0.1, 64.1, WARM);
    flight(64.1, 0.1, 59.4, 2.1);
    quad4(out, 'stone', F.P(-w, 2.1, 59.4), F.P(w, 2.1, 59.4), F.P(w, 2.1, 55.7), F.P(-w, 2.1, 55.7), STEP);
    flight(55.7, 2.1, 51.15, FLOOR);
  }
}

function columns(out, detail) {
  const opt = { slot: 'trim', color: PALE, dark: SHADE, flutes: 20, volutes: true };
  const at = (x, z) => corinthian(out, detail, x, z, FLOOR, CAP, 1.03, opt);
  for (let i = 0; i < 8; i++) for (const z of [-AZ, AZ]) at(-AX + DX * i, z);
  for (let i = 1; i < 17; i++) for (const x of [-AX, AX]) at(x, -AZ + DZ * i);
  if (detail) for (const x of [-2.5, -1.5, 1.5, 2.5]) at(x * DX, AZ - DZ);
}

/** A statue in a framed niche between two columns. */
function niche(out, detail, F, u, d) {
  const y = FLOOR + 2.3,
    Y = y + 3.7;
  if (detail < 2) return;
  flat(out, 'stone', F, u - 0.95, u + 0.95, y, Y, d + 0.06, DARK);
  if (detail < 3) {
    fbox(out, 'trim', F, u - 0.42, u + 0.42, y, Y - 0.5, d, d + 0.45, WARM);
    return;
  }
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 1.12 - 0.17, u + s * 1.12 + 0.17, y - 0.2, Y + 0.2, d, d + 0.3, STONE);
  fbox(out, 'trim', F, u - 1.29, u + 1.29, Y, Y + 0.34, d, d + 0.34, STONE, { bottom: true });
  fbox(out, 'trim', F, u - 1.45, u + 1.45, y - 0.42, y, d, d + 0.62, STONE, { bottom: true });
  const p = F.P(u, y, d + 0.42);
  figure(out, 'trim', p[0], y, p[2], 3.1, FIGURE, { n: 7, arm: 0, turn: u });
}

function cella(out, detail) {
  const [w, back, front] = CELL;
  if (!detail) {
    box(out, 'stone', [-w, FLOOR, back], [w, CAP + 1, front], SHADE);
    return;
  }
  const top = CAP + 1.3;
  // The great doorway stands in a tall recess between two pilasters.
  box(out, 'stone', [-w, FLOOR, back], [w, top, front - 2.6], CELLA);
  for (const s of [-1, 1]) box(out, 'stone', s < 0 ? [-w, FLOOR, front - 2.6] : [2.75, FLOOR, front - 2.6], s < 0 ? [-2.75, top, front] : [w, top, front], CELLA);
  flat(out, 'bronze', FRONT, -2.5, 2.5, FLOOR, FLOOR + 10.4, front - 2.45, BRONZE);
  flat(out, 'glass', FRONT, -2.75, 2.75, FLOOR + 11.4, top, front - 2.5, DARK);
  fbox(out, 'trim', FRONT, -2.75, 2.75, FLOOR + 10.4, FLOOR + 11.5, front - 2.7, front - 2, WARM, { bottom: true });
  flat(out, 'bronze', BACK, -2, 2, FLOOR, FLOOR + 8.4, -back + 0.12, BRONZE);
  const pilaster = (F, u, d, half = 1.35) => {
    fbox(out, 'trim', F, u - half, u + half, FLOOR, top, d, d + 0.42, detail > 1 ? CELLA : WARM);
    if (detail < 2) return;
    fbox(out, 'trim', F, u - half - 0.15, u + half + 0.15, FLOOR, FLOOR + 0.95, d, d + 0.6, STONE);
    fbox(out, 'trim', F, u - half - 0.12, u + half + 0.12, CAP - 2.2, CAP - 1.1, d, d + 0.55, SHADE, { bottom: true });
    fbox(out, 'trim', F, u - half - 0.25, u + half + 0.25, CAP - 1.1, CAP, d, d + 0.7, CAPITAL, { bottom: true });
  };
  for (const s of [-1, 1]) {
    for (const u of [1.5, 2.5]) pilaster(FRONT, s * u * DX, front);
    pilaster(BACK, s * 2.5 * DX, -back);
    const F = s > 0 ? EAST : WEST;
    pilaster(F, s > 0 ? -front + 1.4 : front - 1.4, w - 0.1);
    pilaster(F, s > 0 ? -back - 1.4 : back + 1.4, w - 0.1);
    for (let i = 1; i < 15; i++) {
      const z = -AZ + DZ * (i + 0.5);
      niche(out, detail, F, s > 0 ? -z : z, w);
    }
    niche(out, detail, FRONT, s * 2 * DX, front);
    for (const u of [1, 2]) niche(out, detail, BACK, s * u * DX * 0.98, -back);
    if (detail > 1) {
      fbox(out, 'trim', F, s > 0 ? -front : back, s > 0 ? -back : front, FLOOR, FLOOR + 0.8, w, w + 0.22, STONE);
      fbox(out, 'trim', F, s > 0 ? -front : back, s > 0 ? -back : front, FLOOR + 14.2, FLOOR + 14.7, w, w + 0.25, WARM, { bottom: true });
    }
    if (detail > 2)
      for (let y = FLOOR + 1.6; y < top - 1; y += 1.15) {
        if (Math.abs(y - FLOOR - 14.4) < 0.6) continue;
        flat(out, 'stone', F, s > 0 ? -front + 2.8 : back + 2.8, s > 0 ? -back - 2.8 : front - 2.8, y, y + 0.09, w + 0.05, JOINT);
        const a = s < 0 ? -13.05 : 9.95,
          b = s < 0 ? -9.95 : 13.05;
        flat(out, 'stone', FRONT, a, b, y, y + 0.09, front + 0.05, JOINT);
        flat(out, 'stone', FRONT, s < 0 ? -7.2 : 2.75, s < 0 ? -2.75 : 7.2, y, y + 0.09, front + 0.05, JOINT);
        flat(out, 'stone', BACK, s < 0 ? -13.05 : 2.4, s < 0 ? -2.4 : 13.05, y, y + 0.09, -back + 0.05, JOINT);
      }
  }
  if (detail > 1) {
    fbox(out, 'trim', BACK, -2.7, 2.7, FLOOR + 8.4, FLOOR + 9.6, -back, -back + 0.7, STONE, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'trim', BACK, s * 2.35 - 0.35, s * 2.35 + 0.35, FLOOR, FLOOR + 8.4, -back, -back + 0.4, STONE);
  }
  if (detail > 2) {
    // Triqueti's bronze doors: two leaves of framed panels; a grille above them.
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        fbox(out, 'bronze', FRONT, s * 1.25 - 0.95, s * 1.25 + 0.95, FLOOR + 0.6 + i * 2.45, FLOOR + 2.65 + i * 2.45, front - 2.5, front - 2.34, rgb('5c5b49'), { bottom: true });
    for (let i = -2; i <= 2; i++) fbox(out, 'bronze', FRONT, i * 0.95 - 0.06, i * 0.95 + 0.06, FLOOR + 11.5, top, front - 2.52, front - 2.38, GILT);
    for (const y of [14, 17]) fbox(out, 'bronze', FRONT, -2.75, 2.75, FLOOR + y, FLOOR + y + 0.12, front - 2.52, front - 2.36, GILT, { bottom: true });
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) fbox(out, 'bronze', BACK, s * 0.98 - 0.75, s * 0.98 + 0.75, FLOOR + 0.6 + i * 2.6, FLOOR + 2.8 + i * 2.6, -back + 0.1, -back + 0.24, rgb('5c5b49'), { bottom: true });
  }
}

function entablature(out, detail) {
  const hx = AX + 0.95,
    hz = AZ + 0.95;
  if (!detail) {
    box(out, 'trim', [-hx, CAP, -hz], [hx, 26.2, hz], WARM, true);
    box(out, 'trim', [-HALF, 26.2, -END], [HALF, EAVE, END], STONE, true);
    return;
  }
  // The beam on the columns, then the slab whose underside is the ceiling of the walk.
  for (const s of [-1, 1]) {
    box(out, 'trim', [Math.min(s * (AX - 0.95), s * hx), CAP, -hz], [Math.max(s * (AX - 0.95), s * hx), 24.5, hz], PALE, true);
    box(out, 'trim', [-(AX - 0.95), CAP, s > 0 ? AZ - 0.95 : -hz], [AX - 0.95, 24.5, s > 0 ? hz : -AZ + 0.95], PALE, true);
  }
  box(out, 'trim', [-hx + 0.05, 24.2, -hz + 0.05], [hx - 0.05, 26.25, hz - 0.05], detail > 1 ? FRIEZE : WARM, true);
  box(out, 'trim', [-hx - 0.35, 26.2, -hz - 0.35], [hx + 0.35, 26.75, hz + 0.35], STONE, true);
  box(out, 'trim', [-HALF + 0.35, 27.2, -END + 0.35], [HALF - 0.35, 27.75, END - 0.35], PALE, true);
  box(out, 'trim', [-HALF, 27.7, -END], [HALF, EAVE, END], STONE, true);
  box(out, 'trim', [-hx - 0.6, 26.7, -hz - 0.6], [hx + 0.6, 27.25, hz + 0.6], SHADE, true);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    // Beams across the walk, one to a column.
    for (let i = 1; i < 17; i++) {
      const z = -AZ + DZ * i;
      if (z < CELL[1] - 0.6 || z > CELL[2] + 0.6) continue;
      box(out, 'trim', [Math.min(s * 15.4, s * 19.3), CAP + 0.25, z - 0.55], [Math.max(s * 15.4, s * 19.3), 24.3, z + 0.55], WARM, true);
    }
    for (let i = 1; i < 7; i++) {
      const x = -AX + DX * i;
      if (Math.abs(x) < 15) box(out, 'trim', [x - 0.55, CAP + 0.25, s > 0 ? 38 : -AZ + 0.9], [x + 0.55, 24.3, s > 0 ? AZ - 0.9 : -44.2], WARM, true);
    }
  }
  if (detail < 3) return;
  for (const [F, half, d] of [[FRONT, hx, hz], [BACK, hx, hz], [EAST, hz, hx], [WEST, hz, hx]]) {
    // Fasciae of the architrave, the frieze's garlands, dentils and modillions.
    fbox(out, 'trim', F, -half - 0.1, half + 0.1, 23.5, 24, d - 0.02, d + 0.1, PALE, { bottom: true });
    fbox(out, 'trim', F, -half - 0.22, half + 0.22, 24, 24.5, d - 0.02, d + 0.22, PALE, { bottom: true });
    const long = half > 30,
      n = long ? 51 : 21,
      step = (2 * half) / n;
    for (let i = 0; i < n; i++) {
      const u = -half + step * (i + 0.5);
      if (!long && Math.abs(u) < 9.9) continue;
      const g = (a, b, c, e) => flat(out, 'trim', F, u + a * step, u + b * step, 24.62 + c, 24.62 + e, d + 0.03, CAPITAL);
      g(-0.5, -0.36, 0.45, 1.4);
      g(-0.36, -0.14, 0.2, 0.75);
      g(-0.14, 0.14, 0.05, 0.5);
      g(0.14, 0.36, 0.2, 0.75);
      g(-0.1, 0.1, 0.8, 1.3);
    }
    const m = long ? 85 : 35,
      q = (2 * (half + 0.35)) / m;
    for (let i = 0; i < m; i++) {
      const u = -half - 0.35 + q * (i + 0.5);
      flat(out, 'trim', F, u - q * 0.28, u + q * 0.28, 26.3, 26.62, d + 0.42, PALE);
      fbox(out, 'trim', F, u - q * 0.2, u + q * 0.2, 26.85, 27.22, d + 0.58, d + 1.3, PALE, { bottom: true });
    }
  }
  flat(out, 'trim', FRONT, -9.75, 9.75, 24.62, 26.1, hz + 0.05, STONE);
  text(out, 'bronze', FRONT, 'D.O.M.SVB.INVOC.S.M.MAGDALENAE', 0, 24.9, 0.9, 19, hz + 0.09, DARK);
  flat(out, 'trim', BACK, -9.75, 9.75, 24.62, 26.1, hz + 0.05, WARM);
}

function pediments(out, detail) {
  const slope = (RIDGE - EAVE) / HALF;
  for (const [F, carved] of [[FRONT, true], [BACK, false]]) {
    const wall = AZ + 0.7,
      thick = 1.75,
      low = HALF - thick / slope;
    if (!detail) {
      tri(out, 'trim', F.P(-HALF, EAVE, END), F.P(HALF, EAVE, END), F.P(0, RIDGE, END), STONE);
      continue;
    }
    tri(out, 'stone', F.P(-HALF, EAVE - 0.02, wall), F.P(HALF, EAVE - 0.02, wall), F.P(0, RIDGE - 0.4, wall), carved ? SHADE : STONE);
    for (const s of [-1, 1]) {
      // The raking cornice: a bed under the corona.
      const slab = (a, b, d0, d1, color) => {
        // a, b: depth under the roof line, top and bottom.
        const x = (t) => s * (HALF - t / slope);
        const T0 = [x(a), EAVE],
          T1 = [0, RIDGE - a],
          B1 = [0, RIDGE - b],
          B0 = [x(b), EAVE];
        const n = F.normal,
          dir = [n[0], 0, n[1]];
        facing(out, 'trim', [T0, T1, B1, B0].map(([u, y]) => F.P(u, y, d1)), dir, color);
        facing(out, 'trim', [F.P(...B0, d0), F.P(...B1, d0), F.P(...B1, d1), F.P(...B0, d1)], [-s * F.along[0] * 0.3, -1, -s * F.along[1] * 0.3], color);
      };
      slab(0, 0.75, wall - 0.1, END, STONE);
      slab(0.75, thick, wall - 0.1, END - 0.95, detail > 1 ? WARM : STONE);
      if (detail > 2)
        for (let i = 0; i < 17; i++) {
          const u = 1.1 + i * 1.12,
            y = RIDGE - u * slope - 0.75;
          if (y < EAVE + 0.4) continue;
          fbox(out, 'trim', F, s * u - 0.24, s * u + 0.24, y - 0.42, y + 0.04, END - 1.0, END - 0.3, PALE, { bottom: true });
        }
    }
    if (carved) judgement(out, detail, wall);
  }
}

/** Lemaire's Last Judgement: Christ standing, the saved to his right, the damned to his left. */
function judgement(out, detail, wall) {
  const z = wall + 0.75;
  const cast = [
    [0, 5.9, 1.05], [-2.1, 4.9, 1.1], [-3.7, 4.5, 1], [-5, 4.15, 1], [-6.3, 3.7, 1], [-7.6, 2.8, 1.25], [-9, 2.9, 1.05], [-10.3, 2.2, 1.3], [-11.8, 1.7, 1.5],
    [1.7, 2.7, 1.5], [2.9, 4.8, 1.15], [4.4, 4.3, 1.05], [5.7, 3.9, 1.1], [7, 3.2, 1.2], [8.4, 2.7, 1.25], [9.8, 2.5, 1.2], [11.2, 1.9, 1.4],
  ];
  if (detail < 2) {
    facing(out, 'trim', [[-15.5, EAVE, z], [15.5, EAVE, z], [1.4, EAVE + 5.4, z], [-1.4, EAVE + 5.4, z]], [0, 0, 1], FIGURE);
    return;
  }
  cast.forEach(([x, h, wide], i) => figure(out, 'trim', x, EAVE, z + (i % 2) * 0.12, h, FIGURE, { n: detail > 2 ? 8 : 5, wide: wide * 1.3, turn: x < 0 ? 2.7 - (i % 3) * 0.4 : 0.4 + (i % 3) * 0.4, lift: i % 3 ? 0.02 : 0.12 }));
  for (const [x, h, s] of [[-13.6, 1.2, -1], [-15.6, 0.75, -1], [13.1, 1.35, 1], [15.2, 0.8, 1]]) {
    beam(out, 'trim', [x - s * 1.1, EAVE + h * 0.55, z], [x + s * 1.2, EAVE + h * 0.3, z], h * 0.5, 0.6, FIGURE);
    if (detail > 2) {
      beam(out, 'trim', [x - s * 0.9, EAVE + h * 0.4, z], [x - s * 1.15, EAVE + h * 1.0, z], h * 0.42, 0.5, FIGURE);
      sphere(out, 'trim', [x - s * 1.2, EAVE + h * 1.15, z], [0.26, 0.3, 0.26], FIGURE, 6, 4);
    }
  }
}

function roof(out, detail) {
  const slope = (RIDGE - EAVE) / HALF,
    y = (x) => RIDGE - Math.abs(x) * slope;
  for (const s of [-1, 1]) {
    facing(out, 'roof', [[s * HALF, EAVE, -END], [s * HALF, EAVE, END], [0, RIDGE, END], [0, RIDGE, -END]], [0, 1, 0], COPPER);
    if (detail > 1) {
      const w = HALF - 0.9;
      facing(out, 'trim', [[s * HALF, EAVE + 0.06, -END], [s * HALF, EAVE + 0.06, END], [s * w, y(w) + 0.06, END], [s * w, y(w) + 0.06, -END]], [0, 1, 0], WARM);
      for (const e of [-1, 1])
        facing(out, 'trim', [[s * w, y(w) + 0.06, e * END], [0, RIDGE + 0.06, e * END], [0, RIDGE + 0.06, e * (END - 1)], [s * w, y(w) + 0.06, e * (END - 1)]], [0, 1, 0], WARM);
    }
    if (detail > 2)
      for (let i = 1; i < 26; i++) {
        const z = -END + 1 + (i * (2 * END - 2)) / 26;
        facing(out, 'roof', [[s * 22, y(22) + 0.05, z - 0.07], [s * 22, y(22) + 0.05, z + 0.07], [s * 0.3, y(0.3) + 0.05, z + 0.07], [s * 0.3, y(0.3) + 0.05, z - 0.07]], [0, 1, 0], COPPER_DARK);
      }
    if (detail)
      for (const z of [-32, -19, -1, 17]) {
        // Skylights over the three domes and the choir.
        const a = 3.5,
          k = 0.35,
          m = 3.3;
        facing(out, 'glass', [[s * a, y(a) + k, z - m], [s * a, y(a) + k, z + m], [0, RIDGE + k, z + m], [0, RIDGE + k, z - m]], [0, 1, 0], GLASS);
        if (detail < 2) continue;
        facing(out, 'roof', [[s * a, y(a) - 0.1, z - m], [s * a, y(a) - 0.1, z + m], [s * a, y(a) + k, z + m], [s * a, y(a) + k, z - m]], [s, 0, 0], COPPER_DARK);
        for (const e of [-1, 1]) facing(out, 'roof', [[s * a, y(a) - 0.1, z + e * m], [0, RIDGE - 0.1, z + e * m], [0, RIDGE + k, z + e * m], [s * a, y(a) + k, z + e * m]], [0, 0, e], COPPER_DARK);
        if (detail > 2)
          for (let i = 0; i <= 5; i++) {
            const q = z - m + (i * 2 * m) / 5;
            facing(out, 'roof', [[s * a, y(a) + k + 0.05, q - 0.08], [s * a, y(a) + k + 0.05, q + 0.08], [0, RIDGE + k + 0.05, q + 0.08], [0, RIDGE + k + 0.05, q - 0.08]], [0, 1, 0], COPPER_DARK);
          }
      }
  }
}

function model(out, detail) {
  podium(out, detail);
  cella(out, detail);
  columns(out, detail);
  entablature(out, detail);
  pediments(out, detail);
  roof(out, detail);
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
