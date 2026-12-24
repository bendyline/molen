/** Compact skyline geometry for Smith Tower's original mapped plan and measured silhouette. */
import { readFileSync } from 'node:fs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const footprint = JSON.parse(readFileSync(new URL('../footprint.json', import.meta.url), 'utf8'));
const block = outwardRing(
  footprint.features.find(({ id }) => id === '35184424870493').pieces[0].outline,
);
const center = [-0.07, -0.07];
const shaft = outwardRing([
  [-9.30, 7.79], [9.16, 7.79], [9.91, 7.04], [9.91, -7.18],
  [9.16, -7.93], [-9.30, -7.93], [-10.05, -7.18], [-10.05, 7.04],
]);
const grade = footprint.groundRelative.min - 1;
const plinth = 8.25;
const storey = 3.43;
const blockCornice = 72.6;
const blockRoof = 74.25;
const observation = 118;
const eave = 122.4;
const pyramid = 140.05;
const tip = 146.75;
const color = {
  stone: rgb('e2dccd'),
  spandrel: rgb('d1c9b9'),
  underside: rgb('a79f90'),
  granite: rgb('a29d93'),
  glass: rgb('475057'),
  glassWarm: rgb('50575a'),
  roof: rgb('716e68'),
  globe: rgb('9dbbd2'),
  bronze: rgb('6a5638'),
};

function facades(ring) {
  return ring.map((point, index) => wallFace(point, ring[(index + 1) % ring.length]));
}

function cap(out, ring, height, shade, upward) {
  const indices = triangulate(ring.flat());
  for (let index = 0; index < indices.length; index += 3) {
    const face = indices.slice(index, index + 3).map((i) => ring[i]);
    const [a, b, c] = face;
    const normalY = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    if ((normalY > 0) !== upward) face.reverse();
    tri(out, 'wall', ...face.map(([x, z]) => [x, height, z]), shade);
  }
}

function panel(out, face, start, end, low, high, depth, shade) {
  quad4(out, 'wall', face.P(start, low, depth), face.P(end, low, depth),
    face.P(end, high, depth), face.P(start, high, depth), shade);
}

function glazing(out, face, bays, firstFloor, count, top, floorStep = 1) {
  const width = face.length / bays;
  for (let bay = 0; bay < bays; bay++) {
    const center = (bay + 0.5) * width;
    panel(out, face, center - width * 0.34, center + width * 0.34, firstFloor + 0.4, top,
      0.06, bay % 2 ? color.glass : color.glassWarm);
  }
  // Continuous lintel and spandrel bands stand proud of the window planes.
  for (let floor = floorStep; floor < count; floor += floorStep) {
    const sill = firstFloor + floor * storey;
    panel(out, face, 0.09, face.length - 0.09, sill - 0.49, sill + 0.54, 0.17, color.spandrel);
  }
}

function ringOffset(ring, offset) {
  const faces = facades(ring);
  return ring.map((point, i) => {
    const { normal: next } = faces[i];
    const { normal: previous } = faces.at(i - 1);
    const denominator = 1 + next[0] * previous[0] + next[1] * previous[1];
    return point.map((value, axis) => value + offset * (previous[axis] + next[axis]) / denominator);
  });
}

/** Join the exposed profiles into one mitred cornice with no hidden coplanar end caps. */
function cornice(out, ring, rows) {
  const sections = rows.map(([height, inset]) => ringOffset(ring, inset).map(([x, z]) => [x, height, z]));
  for (let row = 1; row < rows.length; row++) {
    const lower = sections[row - 1];
    const upper = sections[row];
    for (let i = 0; i < ring.length; i++) {
      const next = (i + 1) % ring.length;
      quad4(out, 'wall', lower[i], lower[next], upper[next], upper[i], rows[row][2]);
    }
  }
}

function dormers(out, y0, height) {
  const sides = [
    { along: [1, 0], half: 8.16, span: 10.28, counts: [4, 3, 2] },
    { along: [0, -1], half: 10.28, span: 8.16, counts: [3, 2, 1] },
    { along: [-1, 0], half: 8.16, span: 10.28, counts: [4, 3, 2] },
    { along: [0, 1], half: 10.28, span: 8.16, counts: [3, 2, 1] },
  ];
  for (const { along, half, span, counts } of sides) {
    const face = facade(center, along);
    for (const [tier, offset] of [1.9, 6.1, 10.2].entries()) {
      const sill = y0 + offset;
      const depth = (y) => half * (1 - (y - y0) / height) + 0.13;
      const spread = span * (1 - offset / height) * 1.25;
      const count = counts[tier];
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 0 : -spread / 2 + i * spread / (count - 1);
        const shoulder = sill + 0.98;
        const crown = sill + 1.45;
        fan(out, 'wall', [
          face.P(u - 0.43, sill, depth(sill)),
          face.P(u + 0.43, sill, depth(sill)),
          face.P(u + 0.40, shoulder, depth(shoulder)),
          face.P(u, crown, depth(crown)),
          face.P(u - 0.40, shoulder, depth(shoulder)),
        ], color.glass);
      }
    }
  }
}

export function buildSkyline(out) {
  extrude(out, 'wall', block, grade, plinth, color.granite, { top: false });
  extrude(out, 'wall', block, plinth, blockRoof, color.stone, { top: false });
  cap(out, block, grade, color.granite, false);
  cap(out, block, blockRoof, color.roof, true);
  for (const face of facades(block).filter(({ length }) => length >= 4)) {
    const floorStep = face.length < 8 ? 3 : face.normal[1] < -0.95 && face.length < 15 ? 2 : 1;
    glazing(out, face, Math.max(1, Math.round(face.length / 3.7)), plinth, 19, blockCornice - 0.3, floorStep);
    if (face.normal[1] > 0.95 || face.normal[0] > 0.6) {
      panel(out, face, 0.58, face.length - 0.58, 0.1, 3.9, 0.07, color.glass);
    }
  }
  cornice(out, block, [
    [blockCornice, 0],
    [blockCornice + 0.68, 0.46, color.underside],
    [blockCornice + 0.84, 0.84, color.spandrel],
    [blockCornice + 1.30, 0.84, color.stone],
    [blockRoof, 0, color.spandrel],
  ]);

  extrude(out, 'wall', shaft, blockRoof - 2, eave, color.stone, { top: false });
  const shaftStart = plinth + 19 * storey;
  for (const face of facades(shaft).filter(({ length }) => length >= 4)) {
    const bays = Math.abs(face.normal[1]) > 0.9 ? 5 : 4;
    glazing(out, face, bays, shaftStart, 12, shaftStart + 12 * storey);
    for (let bay = 0; bay < bays; bay++) {
      const u = (bay + 0.5) * face.length / bays;
      panel(out, face, u - 0.95, u + 0.95, observation + 0.35, observation + 3.75, 0.07, color.glass);
    }
  }
  cornice(out, shaft, [
    [observation - 1.6, 0],
    [observation - 0.75, 1.35, color.underside],
    [observation - 0.12, 1.35, color.stone],
    [observation + 0.18, 1.01, color.spandrel],
    [observation + 0.25, 0, color.stone],
  ]);
  cornice(out, shaft, [
    [eave - 0.54, 0],
    [eave - 0.21, 0.55, color.underside],
    [eave + 0.18, 0.55, color.stone],
    [eave + 0.25, 0.30, color.spandrel],
  ]);

  const eaves = ringOffset(shaft, 0.30);
  const y0 = eave + 0.25;
  const height = pyramid - y0;
  const collar = Math.min(1, (height - 0.9) / height);
  const point = ([x, z], t) => [x + (center[0] - x) * t, y0 + height * t, z + (center[1] - z) * t];
  for (const [i, a] of eaves.entries()) {
    const b = eaves[(i + 1) % eaves.length];
    quad4(out, 'wall', point(a, 0), point(b, 0), point(b, collar), point(a, collar), color.stone);
  }
  fan(out, 'wall', eaves.map((p) => point(p, collar)), color.stone);
  dormers(out, y0, height);
  lathe(out, 'wall', center, [
    [pyramid - 1.4, 0.95, 0.95],
    [pyramid + 0.15, 1.12, 1.12],
  ], 8, color.bronze);
  const radius = 1.22;
  const sphere = pyramid + 0.15 + radius * 0.92;
  lathe(out, 'wall', center, [
    [sphere - radius, 0, 0],
    [sphere - radius * 0.65, radius * 0.76, radius * 0.76],
    [sphere, radius, radius],
    [sphere + radius * 0.65, radius * 0.76, radius * 0.76],
    [sphere + radius, 0, 0],
  ], 8, color.globe, { capTop: false });
  spire(out, 'wall', center, 0.16, 6, sphere + radius - 0.1, tip - (sphere + radius - 0.1), color.bronze);
}
