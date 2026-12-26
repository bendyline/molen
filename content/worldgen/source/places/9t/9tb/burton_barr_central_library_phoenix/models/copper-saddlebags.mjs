/**
 * Burton Barr Central Library: a long concrete box between two bowed copper "saddlebags", with a
 * glass front of white sails to the north and one of steel louvers to the south.
 *
 * Frame: +Z runs south, +X east, Y = 0 is the ground, metres. The outer curves of the saddlebags,
 * their ends and both glass fronts follow the mapped outline (site-reference.json). Each saddlebag
 * is cut by a tall stainless slot over the entrance; below the smooth upper panels its copper runs
 * in deep horizontal folds. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup. Photographs and readings: reference-rights/open-review.md.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_panel', slot: 'wall', roughness: 0.86, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.75, metallic: 0.11 },
  copper: { localRef: 'palette:#ffffff', name: 'Weathered copper', slot: 'wall', roughness: 0.62, metallic: 0.25 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.42, metallic: 0.2 },
  sail: { graph: 'fabric_canvas', slot: 'trim', roughness: 0.83, metallic: 0, doubleSided: true },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.29, metallic: 0.2 },
};

const CONCRETE = rgb('b9ad9b'),
  PALE = rgb('c9c1b2'),
  ROOF = rgb('dcd9cf'),
  PANEL = ['6e4d49', '745350', '684743'].map(rgb), // smooth copper above
  FOLD_LIGHT = rgb('594641'),
  FOLD_DARK = rgb('30262a'),
  BASE = rgb('4a3836'),
  END = rgb('5b4744'),
  STEEL = rgb('a9b6bf'),
  WHITE = rgb('dfe2e0'),
  LOUVER = rgb('aeb4b3'),
  FRAME = rgb('4b504f'),
  TRELLIS = rgb('656c6e'),
  SAIL = rgb('ebe4d3'),
  GLASS = rgb('4f7f8c'),
  SHADOW = rgb('26383d');

/** Outer curve of each saddlebag from the mapped outline: x at z, north to south. */
const CURVE = {
  1: [[-46.99, 29.45], [-29.79, 32.59], [-4.12, 34.46], [14.56, 34.12], [40.44, 29.5]],
  [-1]: [[-46.54, -28.6], [-24.63, -31.7], [-7.7, -33.28], [10.48, -33.12], [36.16, -28.76]],
};
const INNER = 25.7, // inner face of the saddlebags, just inside the concrete walls
  SLOT = [-26, -16],
  NORTH = -42, // glass of the north front
  SOUTH = 44.6, // glass of the south front
  FOOT = -0.6,
  FOLDS = [3, 22.2], // the folded copper; smooth panels run from there to the top
  TOP = 30.48,
  ROOF_TOP = 28;

/** The curve through the five mapped points (Lagrange), moved `off` metres out along its normal. */
function shell(side, z, off = 0) {
  const at = (q) =>
    CURVE[side].reduce(
      (sum, [zi, xi], i) =>
        sum + CURVE[side].reduce((m, [zj], j) => (j === i ? m : (m * (q - zj)) / (zi - zj)), xi),
      0,
    );
  const slope = (at(z + 0.05) - at(z - 0.05)) / 0.1,
    k = side / Math.hypot(1, slope);
  return [at(z) + off * k, z - off * k * slope];
}
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function saddlebag(out, side, detail) {
  const ends = [CURVE[side][0][0], CURVE[side][4][0]];
  for (const [a, b, count] of [
    [ends[0], SLOT[0], [2, 3, 5, 6][detail]],
    [SLOT[1], ends[1], [4, 6, 10, 14][detail]],
  ]) {
    const zs = steps(a, b, count);
    const ring = [[side * INNER, a], ...zs.map((z) => shell(side, z)), [side * INNER, b]];
    extrude(out, 'copper', ring, FOOT, TOP, END, { bottom: true, topSlot: 'copper', topColor: BASE });
    // One band of the skin between two heights, `lo` and `hi` metres proud at its lower and upper edge.
    const band = (i, y0, y1, lo, hi, color) => {
      const [p, q, r, s] = [shell(side, zs[i], lo), shell(side, zs[i + 1], lo), shell(side, zs[i + 1], hi), shell(side, zs[i], hi)];
      const points = [[p[0], y0, p[1]], [q[0], y0, q[1]], [r[0], y1, r[1]], [s[0], y1, s[1]]];
      quad4(out, 'copper', ...(side > 0 ? points.reverse() : points), color);
    };
    const folds = [0, 8, 14, 24][detail],
      pitch = (FOLDS[1] - FOLDS[0]) / Math.max(1, folds);
    for (let i = 0; i < count; i++) {
      band(i, FOLDS[1], TOP - 0.05, 0.16, 0.16, PANEL[(i * 2) % 3]);
      band(i, FOLDS[1] - 0.02, FOLDS[1], 0, 0.16, BASE);
      if (!folds) band(i, FOLDS[0], FOLDS[1] - 0.02, 0.06, 0.06, rgb('55413c'));
      for (let k = 0; k < folds; k++) {
        const y = FOLDS[0] + k * pitch,
          depth = detail === 1 ? 0.3 : 0.26;
        band(i, y, y + pitch * 0.42, 0.04, depth, FOLD_DARK);
        band(i, y + pitch * 0.42, y + pitch, depth, 0.04, FOLD_LIGHT);
      }
      band(i, FOOT, FOLDS[0], 0.05, 0.05, BASE);
      // Standing seams of the smooth panels.
      if (detail > 1)
        for (const t of detail === 3 ? [0, 1 / 3, 2 / 3] : [0]) {
          const [x, z] = shell(side, zs[i] + (zs[i + 1] - zs[i]) * t + 0.03, 0.17);
          beam(out, 'copper', [x, FOLDS[1] + 0.05, z], [x, TOP - 0.1, z], 0.09, 0.06, rgb('57403d'));
        }
    }
  }
  slot(out, side, detail);
  northEnd(out, side, ends[0], detail);
}

/** The stainless wall over the entrance, a step behind the copper, with its canopy and screen wall. */
function slot(out, side, detail) {
  const back = [SLOT[0] - 0.4, SLOT[1] + 0.4].map((z) => [z, shell(side, z, -1.1)[0]]);
  const ring = [[side * INNER, back[0][0]], [back[0][1], back[0][0]], [back[1][1], back[1][0]], [side * INNER, back[1][0]]];
  extrude(out, 'steel', ring, FOOT, TOP - 0.25, STEEL, { bottom: true });
  const x = (z, proud) => back[0][1] + ((back[1][1] - back[0][1]) * (z - back[0][0])) / (back[1][0] - back[0][0]) + side * proud;
  const plate = (slotName, z0, z1, y0, y1, proud, color) => {
    const p = [[x(z0, proud), y0, z0], [x(z1, proud), y0, z1], [x(z1, proud), y1, z1], [x(z0, proud), y1, z0]];
    quad4(out, slotName, ...(side > 0 ? p.reverse() : p), color);
  };
  plate('glass', SLOT[0] + 0.8, SLOT[1] - 0.8, 0, 4.4, 0.06, SHADOW);
  if (detail > 1) {
    for (let y = 7; y < TOP - 1; y += 2.6) plate('steel', SLOT[0] + 0.02, SLOT[1] - 0.02, y, y + 0.07, 0.05, rgb('7f8a91'));
    for (const z of [-22.7, -19.3]) plate('steel', z - 0.04, z + 0.04, 4.6, TOP - 0.3, 0.09, rgb('7f8a91'));
  }
  if (detail === 0) return;
  // Screen walls beside the door, and the fan of white beams over it.
  const face = shell(side, -21)[0];
  box(out, 'steel', ...span(face + side * 0.6, face + side * 4.4, FOOT, 4.6, SLOT[0] - 0.9, SLOT[0] - 0.3), STEEL);
  box(out, 'steel', ...span(face + side * 3.8, face + side * 4.4, FOOT, 3.4, SLOT[1] - 0.6, SLOT[1] + 9), STEEL);
  const beams = detail === 1 ? 4 : 9;
  for (let i = 0; i < beams; i++) {
    const t = i / (beams - 1),
      z = SLOT[0] + 0.5 + 8.6 * t;
    beam(out, 'steel', [x(z, -0.2), 4.7, z], [face + side * (4.6 + 1.6 * t), 5.3, z + 1 + 5.6 * t], 0.16, 0.3, WHITE);
  }
}
/** Corners of a box from two unordered x values. */
const span = (xa, xb, y0, y1, z0, z1) => [
  [Math.min(xa, xb), y0, z0],
  [Math.max(xa, xb), y1, z1],
];

/** The narrow north end of a saddlebag: a ladder of windows beside the concrete wall. */
function northEnd(out, side, z, detail) {
  if (detail === 0) return;
  const outer = Math.abs(shell(side, z)[0]);
  const plate = (slotName, u0, u1, y0, y1, proud, color) => {
    const p = [[side * u0, y0, z - proud], [side * u1, y0, z - proud], [side * u1, y1, z - proud], [side * u0, y1, z - proud]];
    quad4(out, slotName, ...(side > 0 ? p.reverse() : p), color);
  };
  for (const y of [5.4, 9.8, 14.2, 18.6, 23]) plate('glass', INNER + 0.5, INNER + 1.9, y, y + 3.2, 0.06, rgb('8fa3a8'));
  plate('glass', outer - 1.7, outer - 0.3, TOP - 2.6, TOP - 0.6, 0.06, rgb('a9b9bd'));
}

/** The concrete box: long side walls that stand free beyond both glass fronts, roof and floors. */
function hall(out, detail) {
  box(out, 'concrete', [-24.6, FOOT, NORTH + 0.05], [24.6, ROOF_TOP - 0.3, SOUTH - 0.05], PALE);
  for (const side of [-1, 1]) {
    const x = side > 0 ? [24.5, 25.5] : [-26.3, -24.5];
    box(out, 'concrete', [x[0], FOOT, -46.3], [x[1], 28.9, 46.1], CONCRETE);
  }
  box(out, 'roof', [-24.9, ROOF_TOP - 0.35, NORTH - 0.4], [24.9, ROOF_TOP, SOUTH + 0.4], ROOF);
  if (detail === 0) return;
  // Round skylights over the columns of the reading room, and the row over the atrium.
  for (const z of [-34, -24, -14, 6, 16, 26, 36])
    for (const px of detail === 1 ? [-15, 0, 15] : [-20, -10, 0, 10, 20])
      tube(out, 'glass', [px, ROOF_TOP - 0.1, z], [px, ROOF_TOP + 0.4, z], 0.85, GLASS, detail === 3 ? 12 : 8);
  for (const px of [-9, 0, 9]) box(out, 'glass', [px - 2.6, ROOF_TOP - 0.1, -6.6], [px + 2.6, ROOF_TOP + 0.7, -1.4], GLASS);
}

/** Floor lines and mullions of a glass front at `z`, looking along `sign`. */
function glazing(out, z, sign, detail) {
  const plane = (slotName, x0, x1, y0, y1, proud, color) => {
    const p = [[x0, y0, z + sign * proud], [x1, y0, z + sign * proud], [x1, y1, z + sign * proud], [x0, y1, z + sign * proud]];
    quad4(out, slotName, ...(sign > 0 ? p : p.reverse()), color);
  };
  plane('glass', -24.4, 24.4, 4.9, ROOF_TOP - 0.4, 0.06, GLASS);
  plane('glass', -24.4, 24.4, 0.3, 4.6, 0.06, SHADOW);
  if (detail === 0) return;
  for (const y of [4.6, 9.4, 13.8, 18.2]) plane('concrete', -24.4, 24.4, y, y + 0.5, 0.12, PALE);
  const bays = [0, 10, 20, 30][detail];
  for (let i = 1; i < bays; i++) {
    const x = -24.4 + (48.8 * i) / bays;
    plane('steel', x - 0.05, x + 0.05, 0.35, ROOF_TOP - 0.45, 0.16, FRAME);
  }
}

/** The steel trellis that carries the roof out past a glass front, on slanted outriggers. */
function trellis(out, z0, z1, detail) {
  box(out, 'steel', [-24.4, 27.35, Math.min(z0, z1)], [24.4, 27.6, Math.max(z0, z1)], TRELLIS);
  if (detail === 0) return;
  const reach = Math.sign(z1 - z0) * 0.9;
  for (const x of steps(-21.6, 21.6, 8)) beam(out, 'steel', [x, 27.05, z0], [x, 27.2, z1 + reach], 0.3, 0.45, LOUVER);
}

function northFront(out, detail) {
  glazing(out, NORTH, -1, detail);
  trellis(out, NORTH, -47.4, detail);
  // Sails: one strip of cloth per bay, tied at five levels and drawn in between them.
  const count = [9, 18, 18, 18][detail],
    pitch = 48.4 / count,
    ties = [5.6, 10.4, 15.2, 20, 25],
    rows = [1, 2, 4, 6][detail];
  for (let i = 0; i < count; i++) {
    const x = -24.2 + pitch * (i + 0.5);
    const edge = (y, t, s) => {
      const half = pitch * (0.14 + 0.34 * (2 * t - 1) ** 2);
      return [x + s * half, y, NORTH - 1.3 - s * 0.55 - 0.7 * (2 * t - 1) ** 2];
    };
    for (let k = 0; k + 1 < ties.length; k++)
      for (let r = 0; r < rows; r++) {
        const [t0, t1] = [r / rows, (r + 1) / rows],
          [y0, y1] = [t0, t1].map((t) => ties[k] + (ties[k + 1] - ties[k]) * t);
        quad4(out, 'sail', edge(y0, t0, 1), edge(y0, t0, -1), edge(y1, t1, -1), edge(y1, t1, 1), SAIL);
      }
  }
  if (detail === 0) return;
  for (const x of [-19.2, -9.6, 0, 9.6, 19.2]) {
    tube(out, 'concrete', [x, FOOT, NORTH - 3.2], [x, 25.6, NORTH - 3.2], 0.42, PALE, detail === 3 ? 10 : 6);
    beam(out, 'steel', [x, 25.5, NORTH - 3.2], [x + 0.6, 27.2, NORTH - 4.8], 0.14, 0.14, WHITE);
  }
  beam(out, 'steel', [-24.4, 25.7, NORTH - 3.9], [24.4, 25.7, NORTH - 3.9], 0.4, 0.4, WHITE);
  if (detail > 1) for (const y of ties.slice(0, -1)) beam(out, 'steel', [-24.3, y, NORTH - 2.7], [24.3, y, NORTH - 2.7], 0.06, 0.06, FRAME);
  // Stainless screen along the pavement.
  box(out, 'steel', [-16, FOOT, -46.6], [13, 4.1, -46.2], STEEL);
}

function southFront(out, detail) {
  glazing(out, SOUTH, 1, detail);
  trellis(out, SOUTH, 48.2, detail);
  const rows = [5, 9, 18, 26][detail];
  for (let i = 0; i < rows; i++) {
    const y = 5.4 + (20.6 * i) / (rows - 1);
    beam(out, 'steel', [-24.3, y, SOUTH + 1.1], [24.3, y, SOUTH + 1.1], 0.5, [0.7, 0.42, 0.2, 0.16][detail], LOUVER);
  }
  if (detail === 0) return;
  for (const x of steps(-24, 24, detail === 1 ? 5 : 10)) beam(out, 'steel', [x, 4.8, SOUTH + 1.5], [x, 27.3, SOUTH + 1.5], 0.14, 0.16, WHITE);
}

function library(out, detail) {
  hall(out, detail);
  for (const side of [-1, 1]) saddlebag(out, side, detail);
  northFront(out, detail);
  southFront(out, detail);
}

const level = (detail, maxTriangles) =>
  layered(outward((out) => library(out, detail), { maxTriangles }), {
    over: ['concrete', 'copper', 'steel', 'glass', 'roof'],
  });
export const buildMaster = level(3, 16000);
export const buildStreet = level(2, 16000);
export const buildDistrict = level(1, 4000);
export const buildSkyline = level(0, 1000);
