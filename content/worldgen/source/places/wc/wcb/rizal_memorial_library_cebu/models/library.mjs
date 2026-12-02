/** Reproducible exterior of Juan Arellano's Rizal Memorial Library in Cebu. */
import {
  ShapeUtils,
  Vector2,
} from '../../../../../../../../packages/client/node_modules/three/build/three.module.js';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import fit from '../map-frame.json' with { type: 'json' };

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.81 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.83 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.49, metallic: 0.16 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.18 },
};
const color = {
  cream: rgb('e9dbb6'),
  light: rgb('f5ebd7'),
  base: rgb('d0c4ab'),
  stone: rgb('e2d5b9'),
  joint: rgb('a79d88'),
  roof: rgb('8f8b80'),
  green: rgb('4f796f'),
  greenDark: rgb('314f49'),
  metal: rgb('627969'),
};
const ring = fit.outline;
const roofLevel = 10.65;

function side(out, key, a, b, lower, upper, tint) {
  quad4(
    out,
    key,
    [a[0], lower, a[1]],
    [a[0], upper, a[1]],
    [b[0], upper, b[1]],
    [b[0], lower, b[1]],
    tint,
  );
}

function roof(out) {
  const vertices = ring.map(([x, z]) => new Vector2(x, z));
  for (const index of ShapeUtils.triangulateShape(vertices, [])) {
    let [a, b, c] = index.map((i) => [ring[i][0], roofLevel, ring[i][1]]);
    if ((b[2] - a[2]) * (c[0] - a[0]) < (b[0] - a[0]) * (c[2] - a[2])) [b, c] = [c, b];
    tri(out, 'roof', a, b, c, color.roof);
  }
}

function panel(out, key, x, z, y, width, height, tint, depth = 0.08) {
  box(out, key, [x - width / 2, y, z], [x + width / 2, y + height, z + depth], tint);
}

function displayArch(out, x, z, y, width, height, detail) {
  const half = width / 2,
    spring = y + height - half,
    detailSegments = detail === 2 ? 12 : 6;
  panel(out, 'stone', x, z, y - 0.1, width + 0.2, height - half + 0.12, color.light);
  panel(out, 'glass', x, z + 0.09, y, width, height - half, color.green);
  for (let i = 0; i < detailSegments; i++) {
    const a = (Math.PI * i) / detailSegments,
      b = (Math.PI * (i + 1)) / detailSegments;
    const center = [x, spring, z + 0.171];
    const at = (radius, t) => [x + radius * Math.cos(t), spring + radius * Math.sin(t), z + 0.171];
    tri(out, 'glass', center, at(half, a), at(half, b), color.green);
    quad4(
      out,
      'stone',
      at(half, a),
      at(half + 0.115, a),
      at(half + 0.115, b),
      at(half, b),
      color.light,
    );
  }
  if (!detail) return;
  panel(out, 'trim', x, z + 0.177, y, 0.051, height - 0.03, color.greenDark, 0.024);
  panel(out, 'trim', x, z + 0.177, spring - 0.015, width, 0.048, color.greenDark, 0.024);
  panel(out, 'trim', x, z + 0.177, y + 0.69, width, 0.045, color.greenDark, 0.024);
}

function returnWindows(out, a, b, detail) {
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (width < 4.8) return;
  const nx = (b[1] - a[1]) / width,
    nz = (a[0] - b[0]) / width;
  const bays = Math.max(1, Math.floor(width / 4.4));
  const offset = 0.024;
  for (const y of [1.17, 4.03, 7.1]) {
    for (let bay = 0; bay < bays; bay++) {
      const center = (bay + 0.5) / bays;
      const p = (t) =>
        a.map((v, i) => v + (b[i] - v) * (center + t / width) + offset * [nx, nz][i]);
      side(out, 'glass', p(-0.63), p(0.63), y, y + 1.46, color.greenDark);
      if (detail === 2) {
        side(out, 'stone', p(-0.77), p(0.77), y - 0.11, y - 0.035, color.light);
        side(out, 'stone', p(-0.77), p(0.77), y + 1.5, y + 1.58, color.light);
      }
    }
  }
}

function shell(out, detail) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    side(out, 'paving', a, b, fit.footing, 0.45, color.base);
    side(out, 'stucco', a, b, 0.45, 10.32, color.cream);
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = (b[1] - a[1]) / n,
      nz = (a[0] - b[0]) / n;
    const edge = (p) => [p[0] + 0.07 * nx, p[1] + 0.07 * nz];
    side(out, 'stone', edge(a), edge(b), 10.18, roofLevel, color.light);
    if (detail && i !== 4 && i !== 2 && i !== 6) returnWindows(out, a, b, detail);
    if (detail) side(out, 'stone', edge(a), edge(b), 3.44, 3.63, color.light);
  }
  roof(out);
  panel(out, 'stone', 0, 4.25, 10.4, 14.98, 0.6, color.light, 0.62);
}

function northAndSouthWings(out, detail) {
  for (const wing of [
    { x: -11.42, z: 12.57 },
    { x: 11.65, z: 13.01 },
  ]) {
    panel(out, 'stucco', wing.x, wing.z, 0, 6.62, 8.83, color.cream, 0.078);
    panel(out, 'stone', wing.x, wing.z + 0.064, 8.81, 6.69, 0.25, color.light, 0.115);
    for (const y of [1.1, 4.12, 7.0]) {
      panel(out, 'stone', wing.x, wing.z + 0.09, y - 0.08, 1.93, 1.63, color.light);
      panel(out, 'glass', wing.x, wing.z + 0.178, y, 1.67, 1.43, color.greenDark);
      if (detail) panel(out, 'trim', wing.x, wing.z + 0.27, y, 0.05, 1.4, color.green, 0.027);
    }
    for (const dx of [-3.09, 3.09]) {
      panel(out, 'stone', wing.x + dx, wing.z + 0.08, 0.44, 0.48, 8.6, color.light, 0.2);
      panel(out, 'stone', wing.x + dx, wing.z + 0.09, 3.32, 0.62, 0.23, color.light, 0.29);
    }
  }
}

function facade(out, detail) {
  const edgeZ = 4.38;
  for (const x of [-5.84, -2.92, 0, 2.92, 5.84])
    displayArch(out, x, edgeZ, 5.16, 2.03, 3.33, detail);
  for (const x of [-7.58, -4.39, -1.46, 1.46, 4.39, 7.58]) {
    panel(out, 'stone', x, edgeZ, 4.4, 0.44, 4.63, color.light, 0.14);
    if (detail) {
      panel(out, 'stone', x, edgeZ + 0.03, 4.44, 0.67, 0.24, color.light, 0.18);
      panel(out, 'stone', x, edgeZ + 0.05, 8.71, 0.62, 0.23, color.light, 0.17);
    }
  }
  panel(out, 'stone', 0, edgeZ - 0.02, 9.29, 15.81, 0.28, color.light, 0.24);
  panel(out, 'stone', 0, edgeZ - 0.02, 9.78, 15.14, 0.28, color.light, 0.37);
  panel(out, 'stone', 0, edgeZ - 0.02, 0.0, 4.45, 2.98, color.light, 0.17);
  panel(out, 'glass', 0, edgeZ + 0.158, 0, 3.63, 2.54, color.greenDark, 0.1);
  for (const x of [-1.24, 0, 1.24])
    panel(out, 'trim', x, edgeZ + 0.24, 0, 0.061, 2.54, color.metal, 0.039);
}

function frontCourtyard(out, detail) {
  // Covered library doorway below the balcony. Visitors reach the balcony by two lateral stair flights.
  box(out, 'stone', [-8.0, 2.78, 4.28], [8.0, 3.115, 9.48], color.light);
  box(out, 'stone', [-4.03, 2.78, 9.46], [4.03, 3.115, 12.4], color.light);
  for (const x of [-6.86, 6.86]) {
    panel(out, 'stone', x, 8.98, 0.02, 0.6, 2.85, color.light, 0.57);
    panel(out, 'stone', x, 8.9, 2.63, 0.78, 0.19, color.light, 0.74);
  }
  const n = detail === 2 ? 19 : detail ? 12 : 4;
  for (const direction of [-1, 1]) {
    const toeHeight = fit.stairToes[direction < 0 ? 0 : 1];
    for (let j = 0; j < n; j++) {
      const a = direction * (7.81 - (3.91 * j) / n),
        b = direction * (7.81 - (3.91 * (j + 1)) / n);
      const top = toeHeight + ((3.115 - toeHeight) * (j + 1)) / n;
      box(
        out,
        'stone',
        [Math.min(a, b), fit.footing, 9.72],
        [Math.max(a, b), top, 12.36],
        color.stone,
      );
    }
  }
  box(out, 'stone', [-4.03, 3.11, 12.27], [4.03, 3.23, 12.42], color.light);
  box(out, 'stone', [-4.03, 3.92, 12.24], [4.03, 4.07, 12.45], color.light);
  for (let j = 0; j <= 14; j++) {
    if (detail === 0 && j % 2) continue;
    const x = -3.94 + (j * 7.88) / 14;
    panel(out, 'stone', x, 12.27, 3.22, detail === 0 ? 0.22 : 0.14, 0.72, color.light, 0.14);
  }
  const [threshold, apronToe] = fit.entryApronHeights;
  quad4(
    out,
    'paving',
    [-2.1, threshold, 4.38],
    [-2.1, apronToe, 12.39],
    [2.1, apronToe, 12.39],
    [2.1, threshold, 4.38],
    color.base,
  );

  // A small original seated figure retains the photo's central silhouette.
  if (detail) {
    panel(out, 'stone', 0, 10.21, 3.115, 1.62, 0.59, color.light, 1.09);
    panel(out, 'stone', 0, 10.29, 3.705, 0.71, 0.44, color.stone, 0.63);
    panel(out, 'stone', 0, 10.3, 4.12, 0.47, 0.51, color.light, 0.32);
    panel(out, 'stone', 0, 10.32, 4.61, 0.26, 0.3, color.light, 0.26);
    panel(out, 'stone', -0.184, 10.55, 3.73, 0.23, 0.36, color.light, 0.58);
    panel(out, 'stone', 0.184, 10.55, 3.73, 0.23, 0.36, color.light, 0.58);
  }
}

function build(out, detail) {
  shell(out, detail);
  northAndSouthWings(out, detail);
  if (detail) {
    facade(out, detail);
  }
  frontCourtyard(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
