/** Domlur's long road-facing concrete colonnade and raised solar terrace. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.82 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.25 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.72 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Recessed blue-gray Domlur glazing',
    roughness: 0.36,
    metallic: 0.18,
  },
};

const concrete = rgb('c4c5c2');
const white = rgb('dfded7');
const taupe = rgb('929086');
const plinth = rgb('515355');
const brick = rgb('a25e41');
const metal = rgb('9a9d98');
const timber = rgb('94613e');
const roof = rgb('9b9c96');
const solar = rgb('293641');
const glazing = ['486369', '516870', '40585e', '587176', '42595f'].map(rgb);
const columns = [
  -34, -29.8, -27.85, -22, -18.05, -14.1, -12.1, -6.15, -2.2, -0.24, 1.7, 7.8, 13.7, 17.65, 21.7,
  27.1, 33.8,
];
const ground = [
  [-34.77, -13.15],
  [34.83, -7.02],
  [34, 10.2],
  [-34.18, 10.2],
];
const rearAt = (x) => -13.15 + (x + 34.77) * 0.08807;

function rearBlock(out, slot, a, b, front, base, top, color) {
  prism(
    out,
    slot,
    [
      [a, rearAt(a)],
      [b, rearAt(b)],
      [b, front],
      [a, front],
    ],
    base,
    top,
    color,
  );
}

function glazingGrid(out, left, right, floor, top, depth, bays, rows, detail) {
  const w = (right - left) / bays;
  const h = (top - floor) / rows;
  for (let bay = 0; bay < bays; bay++) {
    const a = left + bay * w;
    const b = a + w;
    for (let row = 0; row < rows; row++) {
      const y = floor + h * row;
      const tone = glazing[(bay * 3 + row + Math.round(left + 35)) % glazing.length];
      quad(
        out,
        'glass',
        [[a, y, depth], [b, y, depth], [b, y + h, depth], [a, y + h, depth]],
        [0, 0, 1],
        tone,
      );
    }
    if (detail)
      box(out, 'metal', [a - 0.032, floor, depth], [a + 0.032, top, depth + 0.048], metal);
  }
  if (!detail) return;
  for (let j = 1; j < rows; j++) {
    const y = floor + j * h;
    box(out, 'metal', [left, y - 0.034, depth], [right, y + 0.034, depth + 0.061], metal);
  }
}

function balcony(out, a, b, depth, detail) {
  const floor = 8.35;
  box(out, 'concrete', [a, floor - 0.37, depth - 1.64], [b, floor, depth], white);
  box(out, 'metal', [a, floor + 1.06, depth - 0.1], [b, floor + 1.105, depth - 0.05], metal);
  const spacing = detail >= 2 ? 0.31 : 0.87;
  if (!detail) return;
  const count = Math.ceil((b - a) / spacing);
  for (let i = 1; i < count; i++) {
    const x = a + (i * (b - a)) / count;
    box(
      out,
      'metal',
      [x - 0.018, floor + 0.02, depth - 0.096],
      [x + 0.018, floor + 1.06, depth - 0.056],
      metal,
    );
  }
}

function portal(out, detail) {
  box(out, 'concrete', [-34.18, 10.74, 7.84], [34.05, 11.55, 10.22], concrete);
  for (const x of columns) {
    box(out, 'concrete', [x - 0.29, -0.76, 7.92], [x + 0.29, 11.55, 10.22], concrete);
  }
  if (!detail) {
    box(out, 'glass', [-33.6, 0.95, 7.77], [7.7, 7.18, 7.88], glazing[0]);
    box(out, 'concrete', [-33.6, 7.98, 7.53], [7.7, 8.35, 9.17], white);
    box(out, 'timber', [-33.6, 8.35, 6.36], [7.7, 10.65, 6.58], timber);
    box(out, 'glass', [7.82, 1.0, 7.43], [33.79, 10.65, 7.55], glazing[2]);
    for (const [a, b] of [[13.95, 17.35], [21.95, 26.85]]) {
      box(out, 'concrete', [a, 1.02, 7.58], [b, 5.9, 8.12], white);
    }
    return;
  }
  for (let i = 0; i < columns.length - 1; i++) {
    const a = columns[i] + 0.32;
    const b = columns[i + 1] - 0.32;
    const isDoor = i === 3 || i === 11;
    if (i < 11) {
      glazingGrid(
        out,
        a,
        b,
        isDoor ? 3.45 : 0.95,
        7.16,
        7.88,
        detail ? 3 : 1,
        detail ? 5 : 1,
        detail,
      );
      box(out, 'metal', [a, 7.15, 7.7], [b, 7.99, 7.88], rgb('727673'));
      box(out, 'timber', [a, 8.35, 6.36], [b, 10.65, 6.58], timber);
      balcony(out, a, b, 9.17, detail);
    } else if ([11, 13, 15].includes(i)) {
      glazingGrid(
        out,
        a,
        b,
        isDoor ? 3.35 : 1.48,
        10.6,
        7.55,
        detail ? 3 : 1,
        detail ? 5 : 1,
        detail,
      );
      box(out, 'concrete', [a, 6.52, 7.6], [b, 6.86, 9.07], white);
    } else {
      box(out, 'concrete', [a, 1.02, 7.35], [b, 5.9, 8.12], white);
      glazingGrid(out, a, b, 6.45, 10.6, 7.45, detail ? 2 : 1, detail ? 3 : 1, detail);
    }
  }
}

function doors(out, detail) {
  for (const [x, halfWidth, front, stairBase, main] of [
    [-19.55, 1.83, 8.02, 0.6, true],
    [12.08, 1.28, 7.7, 0.81, false],
  ]) {
    const a = x - halfWidth;
    const b = x + halfWidth;
    const y = 0.96;
    box(out, 'plinth', [a - 0.28, -1.08, front - 0.17], [b + 0.28, y, 10.83], plinth);
    const count = main ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const newHeight = y - ((j + 1) * (y - stairBase)) / (count + 1);
      box(
        out,
        'plinth',
        [a - 0.31, -0.75, 10.82 + j * 0.31],
        [b + 0.31, newHeight, 11.14 + j * 0.31],
        plinth,
      );
    }
    box(out, 'timber', [a, y, front - 0.08], [b, 3.38, front + 0.09], timber);
    const panes = detail ? 4 : 2;
    for (let pane = 0; pane < panes; pane++) {
      const w = (b - a) / panes;
      const low = a + pane * w + 0.06;
      box(
        out,
        'glass',
        [low, y + 0.17, front + 0.09],
        [low + w - 0.12, 3.22, front + 0.115],
        glazing[0],
      );
    }
    if (!main) continue;
    box(out, 'metal', [a - 1.56, 3.46, 7.88], [b + 1.15, 3.64, 11.46], plinth);
    const ties = detail >= 2 ? [-2.91, -0.5, 1.94] : [-2.8, 1.8];
    for (const toe of ties) {
      beam(out, 'metal', [x + toe, 6.72, 8.0], [x + toe, 3.63, 11.39], 0.036, 0.036, metal);
    }
  }
}

function sideAndRoof(out, detail) {
  rearBlock(out, 'concrete', -34.2, 33.88, 6.31, 0.84, 7.94, taupe);
  rearBlock(out, 'concrete', -34.2, 33.88, 6.21, 7.94, 11.21, white);
  rearBlock(out, 'roof', -34.25, 33.91, 7.84, 11.17, 11.49, roof);
  rearBlock(out, 'concrete', 15.7, 33.9, 6.1, 11.2, 12.05, white);
  box(out, 'concrete', [-34.59, 7.92, -11.98], [-28.4, 8.29, 7.35], white);
  box(out, 'brick', [-34.2, 0.9, 4.48], [-32.48, 8, 6.29], brick);
  box(out, 'concrete', [-34.4, 2.51, -10.2], [-34, 3.22, -5.88], white);
  box(out, 'glass', [-34.44, 2.67, -9.95], [-34.04, 3.09, -6.12], glazing[3]);
  if (detail) {
    for (const x of [-30.4, -23.61, -17.44, -10.01, -1.15, 5.3, 13.6, 22.6, 30.3]) {
      const z = rearAt(x);
      beam(
        out,
        'metal',
        [x - 0.9, 5.36, z - 0.035],
        [x + 0.68, 5.36, rearAt(x + 0.68) - 0.035],
        0.56,
        0.13,
        metal,
      );
    }
  }
  box(out, 'concrete', [-13.15, 11.43, -6.37], [3.8, 15.88, -1.7], white);
  for (const [x, z] of [
    [-15.9, -7.65],
    [-15.9, 6.08],
    [-7.45, 6.08],
    [0.9, 6.08],
    [9.2, 6.08],
    [17.55, 6.08],
    [22.55, -7.65],
    [22.55, 6.08],
  ]) {
    box(out, 'metal', [x - 0.09, 11.48, z - 0.09], [x + 0.09, 14.91, z + 0.09], metal);
  }
  box(out, 'roof', [-16.5, 14.76, -8.25], [23.15, 14.99, 6.72], roof);
  const rows = detail ? 7 : 3;
  for (let i = 0; i < rows; i++) {
    const z = -7.95 + (i * 14.35) / rows;
    const width = 13.6 / rows;
    box(out, 'glass', [-15.95, 15.01, z], [22.67, 15.14, z + width], solar);
    if (detail < 2) continue;
    for (const x of [-10.3, -4.9, 0.58, 6.12, 11.6, 17.1]) {
      box(out, 'metal', [x, 15.14, z], [x + 0.035, 15.155, z + width], metal);
    }
  }
}

function buildBic(out, detail) {
  prism(out, 'plinth', ground, -1.22, 0.95, taupe);
  sideAndRoof(out, detail);
  portal(out, detail);
  doors(out, detail);
  quad(
    out,
    'plinth',
    [
      [-33.45, 0.48, 10.22],
      [-21.82, 0.55, 10.22],
      [-21.82, 0.54, 12.3],
      [-33.45, 0.43, 12.3],
    ],
    [0, 1, 0],
    rgb('81827b'),
  );
}

export const buildSkyline = (out) => buildBic(out, 0);
export const buildDistrict = (out) => buildBic(out, 1);
export const buildStreet = (out) => buildBic(out, 2);
export const buildCloseup = (out) => buildBic(out, 3);
