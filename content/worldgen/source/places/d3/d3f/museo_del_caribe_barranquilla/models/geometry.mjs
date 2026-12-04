import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { floor, foundation, outline } from './plan.mjs';

export const surfaces = {
  stone: { graph: 'concrete_panel', slot: 'wall', roughness: 0.87 },
  footing: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.71, metallic: 0.07 },
  wood: { graph: 'wood_plain', slot: 'trim', roughness: 0.84 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.39 },
};
const pale = rgb('c6ba9f');
const paleMid = rgb('b9ad94');
const ash = rgb('a7a092');
const slab = rgb('aaa491');
const deep = rgb('344447');
const grayBlue = rgb('4c6165');
const silver = rgb('899997');
const timber = rgb('77604a');
const timberDark = rgb('65513d');
const upper = 27.25;
const beamDeck = 5.55;
const front = outline[2][1];
const frontTop = 14.68;
const doorZ = floor.innerZ + 0.04;

function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function point([x, z], y) {
  return [x, y, z];
}
function slice(frontEdge, backEdge) {
  const [a, b, c, d] = outline;
  const xAt = (p, q, z) => p[0] + ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]);
  return [
    [xAt(a, d, backEdge), backEdge],
    [xAt(b, c, backEdge), backEdge],
    [xAt(b, c, frontEdge), frontEdge],
    [xAt(a, d, frontEdge), frontEdge],
  ];
}
const high = [outline[0], outline[1], [13.38, frontTop], [-16.25, frontTop]];
function extrusion(out, bottom, top, bottomY, topY, color, slot) {
  for (const [i, a] of bottom.entries()) {
    const j = (i + 1) % bottom.length;
    quad(
      out,
      slot,
      point(bottom[j], bottomY),
      point(a, bottomY),
      point(top[i], topY),
      point(top[j], topY),
      i === 1 ? ash : color,
    );
  }
}
function cap(out, slot, ring, y, up, color) {
  const [a, b, c, d] = (up ? ring.toReversed() : ring).map((p) => point(p, y));
  quad(out, slot, a, b, c, d, color);
}
function box(out, slot, x0, x1, y0, y1, z0, z1, color) {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
}
function rawFace(out, slot, x0, x1, y0, y1, z0, z1, color) {
  quad(out, slot, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], color);
}
function frontAt(y) {
  return front + ((frontTop - front) * (y - beamDeck)) / (upper - beamDeck);
}
function face(out, slot, x0, x1, y0, y1, depth, tint) {
  rawFace(out, slot, x0, x1, y0, y1, frontAt(y0) + depth, frontAt(y1) + depth, tint);
}
function mass(out) {
  const rear = slice(6.62, -17.8178);
  const entry = slice(front, 10.83);
  extrusion(out, rear, rear, foundation, beamDeck, paleMid, 'footing');
  const entryBody = slice(doorZ, 10.83);
  extrusion(out, entryBody, entryBody, foundation, beamDeck, ash, 'stone');
  cap(out, 'footing', entryBody, foundation, false, ash);
  cap(out, 'footing', outline, beamDeck, false, slab);
  extrusion(out, outline, high, beamDeck, upper, pale, 'stone');
  cap(out, 'roof', high, upper, true, ash);
  box(out, 'stone', entry[0][0], -8.87, foundation, beamDeck, doorZ, front - 0.08, paleMid);
  box(out, 'stone', 8.87, entry[1][0], foundation, beamDeck, doorZ, front - 0.08, paleMid);
  rawFace(
    out,
    'glass',
    -8.86,
    8.86,
    floor.thresholdY,
    beamDeck - 0.36,
    doorZ + 0.035,
    doorZ + 0.035,
    deep,
  );
  for (const x of [-8.86, -6.4, -3.8, -1.2, 1.4, 4, 6.6, 8.86])
    box(
      out,
      'trim',
      x - 0.035,
      x + 0.035,
      floor.thresholdY,
      beamDeck - 0.36,
      doorZ + 0.07,
      doorZ + 0.15,
      silver,
    );
  box(
    out,
    'trim',
    -8.9,
    8.9,
    beamDeck - 0.45,
    beamDeck - 0.355,
    doorZ + 0.135,
    doorZ + 0.2,
    silver,
  );
}
function frontDetails(out, detail) {
  const panel = [-13.35, -3.55, 8.22, 17.27];
  const [x0, x1, y0, y1] = panel;
  face(out, 'glass', x0 - 0.14, x1 + 0.14, y0 - 0.13, y1 + 0.13, 0.055, deep);
  face(out, 'glass', -0.82, 9.66, 10.1, 21.98, 0.063, grayBlue);
  face(out, 'glass', 10.11, 11.61, 8.35, 21.98, 0.062, deep);
  const louvers = [4, 9, 17, 23][detail];
  for (let i = 0; i < louvers; i++) {
    const y = y0 + ((i + 0.24) * (y1 - y0)) / louvers;
    face(
      out,
      'wood',
      x0,
      x1,
      y,
      y + Math.min(0.24, 3 / louvers),
      0.199,
      i % 3 === 0 ? timberDark : timber,
    );
  }
  for (const x of [-0.8, 2.7, 6.17, 9.63])
    face(out, 'trim', x - 0.045, x + 0.045, 10.1, 21.98, 0.152, silver);
  for (const y of [12.91, 16.23, 19.63])
    face(out, 'trim', -0.81, 9.65, y, y + 0.072, 0.153, silver);
  for (const y of [6.58, 18.35, 23.22]) {
    face(out, 'stone', -14.8, -13.55, y, y + 0.083, 0.073, paleMid);
    face(out, 'stone', 11.95, 13.2, y, y + 0.083, 0.074, paleMid);
  }
  if (detail === 0) return;
  for (const [x, color, shift] of [
    [-12.8, '758e70', 0.88],
    [-10.4, 'bc8d49', 0.8],
    [10.0, 'b49f56', -0.75],
    [12.4, '557382', -0.9],
  ]) {
    beam(
      out,
      'trim',
      [x, 0.22, 18.52],
      [x + shift, beamDeck + 0.65, 18.31],
      0.22,
      0.17,
      rgb(color),
    );
  }
}
function sideDetails(out, detail) {
  if (detail === 0) return;
  const count = [0, 5, 10, 14][detail];
  for (const x of [13.87, -17.76]) {
    const panelX = x < 0 ? x - 0.01 : x + 0.14;
    const offset = x < 0 ? -0.07 : 0.07;
    for (const [lo, hi] of [
      [-12.37, 0.3],
      [11.8, 14.8],
    ]) {
      const y0 = 8.84,
        y1 = 15.21;
      const loZ = lo + 0.07,
        hiZ = hi - 0.07;
      box(
        out,
        'glass',
        Math.min(panelX, panelX + offset),
        Math.max(panelX, panelX + offset),
        y0,
        y1,
        lo,
        hi,
        deep,
      );
      for (let j = 0; j < count; j++) {
        const y = y0 + ((j + 0.45) * (y1 - y0)) / count;
        const w = offset * 2.25;
        box(
          out,
          'wood',
          Math.min(panelX, panelX + w),
          Math.max(panelX, panelX + w),
          y,
          y + 0.115,
          loZ,
          hiZ,
          j % 3 === 0 ? timberDark : timber,
        );
      }
    }
  }
}
function approach(out) {
  const { xs, ys, outerZ, innerZ, thresholdY } = floor;
  const steps = 12;
  const stairStart = front - 0.12,
    run = (outerZ - stairStart) / steps;
  const wallBase = -3.55;
  for (const [i, x0] of xs.slice(0, -1).entries()) {
    const x1 = xs[i + 1],
      y0 = ys[i],
      y1 = ys[i + 1];
    const grade = (y, j) => y + ((thresholdY - y) * j) / steps;
    for (let j = 0; j < steps; j++) {
      const z = outerZ - j * run;
      const left = grade(y0, j),
        right = grade(y1, j);
      const nextLeft = grade(y0, j + 1),
        nextRight = grade(y1, j + 1);
      quad(
        out,
        'footing',
        [x0, left, z - run],
        [x0, left, z],
        [x1, right, z],
        [x1, right, z - run],
        slab,
      );
      quad(
        out,
        'footing',
        [x0, left, z - run],
        [x1, right, z - run],
        [x1, nextRight, z - run],
        [x0, nextLeft, z - run],
        ash,
      );
      if (i === 0)
        quad(
          out,
          'footing',
          [x0, wallBase, z - run],
          [x0, wallBase, z],
          [x0, left, z],
          [x0, left, z - run],
          ash,
        );
      if (i === xs.length - 2)
        quad(
          out,
          'footing',
          [x1, wallBase, z],
          [x1, wallBase, z - run],
          [x1, right, z - run],
          [x1, right, z],
          ash,
        );
    }
    quad(
      out,
      'footing',
      [x0, thresholdY, innerZ],
      [x0, thresholdY, stairStart],
      [x1, thresholdY, stairStart],
      [x1, thresholdY, innerZ],
      slab,
    );
    quad(
      out,
      'footing',
      [x0, wallBase, outerZ],
      [x1, wallBase, outerZ],
      [x1, y1, outerZ],
      [x0, y0, outerZ],
      ash,
    );
  }
}
function make(out, detail) {
  mass(out);
  frontDetails(out, detail);
  sideDetails(out, detail);
  approach(out);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
