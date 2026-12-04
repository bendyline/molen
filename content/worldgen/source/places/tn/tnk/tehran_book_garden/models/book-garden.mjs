/** The Book Garden's linked halls, planted wedges and west lakeside gallery. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.84, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  edge: { slot: 'roof', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.19 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96, metallic: 0 },
};

const limestone = ['c7c6b7', 'd1cebf', 'b9b7ac', 'c3c2b7'].map(rgb);
const vegetation = ['7c9263', '8c9c69', '798c60', '899567', '819460'].map(rgb);
const blue = ['557277', '648185', '5d7d7f', '6c8789'].map(rgb);
const metal = rgb('8c9997');
const sand = rgb('b4aea0');
const stairs = rgb('bcb9ac');

// Roof blocks follow a shallow crescent along the west exhibition garden.
const profiles = [
  [-275, 25, -15, 10.4, 14.2, 5.2],
  [-238, 43, -32, 11.0, 17.8, 7.6],
  [-194, 62, -44, 12.4, 16.1, 6.1],
  [-153, 70, -47, 11.9, 19.2, 7.7],
  [-110, 80, -49, 13, 17.8, 6.8],
  [-67, 85, -57, 12.9, 20.7, 8.2],
  [-22, 88, -60, 13, 18.2, 7.2],
  [22, 87, -59, 13, 21.8, 8.6],
  [65, 83, -55, 12.25, 19.1, 7.5],
  [110, 75, -48, 12.65, 20.0, 7.5],
  [152, 63, -38, 10.9, 17.3, 6.8],
  [191, 51, -27, 11.2, 18.7, 7.4],
  [232, 34, -16, 10.6, 15.4, 5.6],
  [275, 15, 3, 8.8, 11.2, 3.4],
];

const detail = {
  skyline: { glassCols: 2, glassRows: 1, terraceSteps: 3 },
  district: { glassCols: 5, glassRows: 2, terraceSteps: 5 },
  street: { glassCols: 12, glassRows: 3, terraceSteps: 9 },
  closeup: { glassCols: 18, glassRows: 3, terraceSteps: 14 },
};
const tone = (colors, i) => colors[i % colors.length];
const mix = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((value, k) => mix(value, b[k], t));
const atY = ([x, , z], y) => [x, y, z];
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function wall(out, start, end, options, index, fine) {
  const count = options.glassCols;
  const rows = options.glassRows;
  const facade = (t, y, setback = 0) => [
    mix(start[0], end[0], t),
    mix(0.58, mix(start[1], end[1], t) - 0.54, y),
    mix(start[2], end[2], t) - 0.68 + setback,
  ];
  quad(out, 'paving', atY(start, 0), atY(end, 0), atY(end, 0.59), atY(start, 0.59), sand);
  for (let col = 0; col < count; col++) {
    const a = col / count;
    const b = (col + 1) / count;
    for (let row = 0; row < rows; row++) {
      const p = row / rows;
      const q = (row + 1) / rows;
      quad(
        out,
        'glass',
        facade(a, p),
        facade(b, p),
        facade(b, q),
        facade(a, q),
        tone(blue, col + row + index),
      );
      if (fine && col === 0 && row > 0) {
        beam(out, 'metal', facade(0, p, 0.09), facade(1, p, 0.09), 0.095, 0.11, metal);
      }
    }
    if (fine && col > 0) {
      beam(out, 'metal', facade(a, 0, 0.09), facade(a, 1, 0.09), 0.106, 0.12, metal);
    }
  }
  const stepBack = ([x, y, z]) => [x, y - 0.54, z];
  quad(out, 'stone', stepBack(start), stepBack(end), end, start, tone(limestone, index + 1));
}

function plantedPanel(out, a, b, c, d, tint) {
  quad(out, 'edge', a, b, c, d, limestone[1]);
  const edge = 0.04;
  const lift = ([x, y, z]) => [x, y + 0.045, z];
  const A = lift(blend(a, c, edge));
  const B = lift(b.map((value, axis) => value + edge * (a[axis] + c[axis] - 2 * value)));
  const C = lift(blend(a, c, 1 - edge));
  const D = lift(d.map((value, axis) => value + edge * (a[axis] + c[axis] - 2 * value)));

  quad(out, 'grass', A, B, C, D, tint);
}

function module(out, left, right, index, options, fine) {
  const [x0, front0, back0, eaves0, peak0, backY0] = left;
  const [x1, front1, back1, eaves1, peak1, backY1] = right;
  const frontA = [x0, eaves0, front0];
  const frontB = [x1, eaves1, front1];
  const ridgeA = [x0 + 2.1, peak0, mix(front0, back0, 0.54)];
  const ridgeB = [x1 + 2.1, peak1, mix(front1, back1, 0.54)];
  const backA = [x0, backY0, back0];
  const backB = [x1, backY1, back1];
  wall(out, frontA, frontB, options, index, fine);
  if (index === 6) {
    // Leave a paved transverse strip between the planted portions of this block.
    const frontLeft = blend(frontA, frontB, 0.38);
    const frontRight = blend(frontA, frontB, 0.62);
    const ridgeLeft = blend(ridgeA, ridgeB, 0.38);
    const ridgeRight = blend(ridgeA, ridgeB, 0.62);
    const backLeft = blend(backA, backB, 0.38);
    const backRight = blend(backA, backB, 0.62);
    plantedPanel(out, frontA, frontLeft, ridgeLeft, ridgeA, vegetation[1]);
    plantedPanel(out, frontRight, frontB, ridgeB, ridgeRight, vegetation[2]);
    plantedPanel(out, ridgeA, ridgeLeft, backLeft, backA, vegetation[2]);
    plantedPanel(out, ridgeRight, ridgeB, backB, backRight, vegetation[3]);
    quad(out, 'edge', frontLeft, frontRight, ridgeRight, ridgeLeft, limestone[0]);
    quad(out, 'edge', ridgeLeft, ridgeRight, backRight, backLeft, limestone[1]);
    if (fine) {
      const offset = ([x, y, z]) => [x + 1.1, y + 0.69, z];
      beam(out, 'metal', offset(frontLeft), offset(ridgeLeft), 0.11, 0.12, metal);
      beam(out, 'metal', offset(ridgeLeft), offset(backLeft), 0.11, 0.12, metal);
    }
  } else {
    plantedPanel(out, frontA, frontB, ridgeB, ridgeA, tone(vegetation, index));
    plantedPanel(out, ridgeA, ridgeB, backB, backA, tone(vegetation, index + 1));
  }
  quad(out, 'stone', atY(backB, 0), atY(backA, 0), backA, backB, tone(limestone, index));
  const entry = (p) => [p[0], Math.max(0.55, p[1] * 0.62), p[2] - 0.076];
  quad(
    out,
    'glass',
    [backB[0] - 3.2, 0.65, backB[2] - 0.076],
    [backA[0] + 3.2, 0.65, backA[2] - 0.076],
    [backA[0] + 3.2, entry(backA)[1], entry(backA)[2]],
    [backB[0] - 3.2, entry(backB)[1], entry(backB)[2]],
    blue[2],
  );
  if (index === 0) {
    quad(out, 'stone', atY(backA, 0), atY(frontA, 0), frontA, backA, limestone[1]);
    tri(out, 'stone', backA, frontA, ridgeA, limestone[0]);
  }
  if (index === profiles.length - 2) {
    quad(out, 'stone', atY(frontB, 0), atY(backB, 0), backB, frontB, limestone[1]);
    tri(out, 'stone', frontB, backB, ridgeB, limestone[0]);
  }
  const outsideA = [x0, 0.27, front0 + 11.5];
  const outsideB = [x1, 0.27, front1 + 11.5];
  quad(out, 'paving', outsideA, outsideB, atY(frontB, 0.27), atY(frontA, 0.27), sand);
  quad(out, 'paving', atY(outsideA, 0), atY(outsideB, 0), outsideB, outsideA, sand);
}

function eastStairs(out, options, fine) {
  for (const [x, z, top] of [
    [-128, -46, 7.4],
    [10, -57, 7.5],
    [115, -45, 6.8],
  ]) {
    const count = options.terraceSteps;
    for (let i = 0; i < count; i++) {
      const rear = z - 15 + (i * 15) / count;
      abox(
        out,
        'paving',
        [x - 7.2, 0, rear],
        [x + 7.2, ((i + 1) * top) / count, rear + 15 / count],
        stairs,
      );
    }
    if (fine) {
      for (const dx of [-7, 7]) {
        beam(out, 'metal', [x + dx, 1.04, z - 15], [x + dx, top + 0.94, z], 0.1, 0.1, metal);
      }
    }
  }
}

function build(out, tier) {
  const options = detail[tier];
  const fine = tier === 'street' || tier === 'closeup';
  for (let i = 0; i < profiles.length - 1; i++) {
    module(out, profiles[i], profiles[i + 1], i, options, fine);
  }
  eastStairs(out, options, fine);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
