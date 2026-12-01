/** The Astoria studio loft and Leeser's folded addition, oriented from 35th Avenue. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  aluminum: { graph: 'metal_painted', slot: 'trim', roughness: 0.47, metallic: 0.24 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.2 },
};

const ivory = [0.8, 0.777, 0.721];
const shade = [0.61, 0.589, 0.551];
const fin = [0.78, 0.85, 0.88];
const gutter = [0.39, 0.48, 0.52];
const glaze = [0.19, 0.32, 0.37];
const gray = [0.54, 0.57, 0.59];
const ref = 'palette:#ffffff';
const tone = (color, amount) => color.map((value) => value * amount);

function panel(out, slot, points, rgb) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), rgb);
}

function triangle(out, points, color, shrink) {
  const middle = points[0].map((_, axis) => points.reduce((sum, p) => sum + p[axis], 0) / 3);
  const inset = points.map((p) => p.map((value, axis) => value + shrink * (middle[axis] - value)));
  out.addTriangle(
    'aluminum',
    ref,
    inset,
    normalFor(...inset),
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    color,
  );
}

function streetWindow(out, x, y, width, detail) {
  box(out, 'glass', [x, y, 24.99], [x + width, y + 2.78, 25.04], glaze);
  box(out, 'plaster', [x - 0.13, y - 0.14, 25], [x + width + 0.13, y + 0.09, 25.24], ivory);
  if (!detail) return;
  for (let mullion = 1; mullion <= 3; mullion++) {
    const pos = x + (mullion * width) / 4;
    box(out, 'aluminum', [pos - 0.027, y, 25.04], [pos + 0.027, y + 2.79, 25.085], shade);
  }
  box(out, 'aluminum', [x, y + 1.83, 25.04], [x + width, y + 1.89, 25.085], shade);
}

function studio(out, tier) {
  const detail = tier === 'master';
  box(out, 'plaster', [-24, 0, -2], [23, 15.25, 25], ivory);
  box(out, 'plaster', [-24.35, 15.13, -2.26], [23.35, 15.48, 25.35], shade);
  box(out, 'roof', [-23.8, 15.46, -1.9], [22.8, 15.79, 24.85], gray);
  box(out, 'plaster', [-24.25, 0.06, -2.05], [23.25, 0.72, 25.19], shade);
  box(out, 'glass', [-20, 0.62, 25.01], [9.6, 4.77, 25.32], glaze);
  box(out, 'aluminum', [-20.2, 4.7, 25.25], [9.8, 4.89, 25.48], gutter);
  for (let bay = 0; bay < 9; bay++) {
    const x = -21.7 + bay * 4.85;
    if (tier !== 'skyline') streetWindow(out, x, 5.95, 3.65, detail);
    streetWindow(out, x, 10.02, 3.65, detail);
  }
  if (tier === 'skyline') return;
  for (let bay = 1; bay < 10; bay++) {
    const x = -20 + bay * 2.96;
    box(out, 'aluminum', [x - 0.057, 0.64, 25.28], [x + 0.057, 4.77, 25.37], gutter);
  }
  for (const side of [-1, 1]) {
    const x = side === -1 ? -24 : 23;
    for (let bay = 0; bay < 5; bay++) {
      const z = 1.5 + bay * 4.4;
      for (const y of [5.95, 10.02]) {
        box(out, 'glass', [x - 0.032, y, z], [x + 0.032, y + 2.72, z + 3.05], glaze);
      }
    }
  }
}

function roofPoint(t) {
  const bend = Math.max(0, 1 - Math.abs(t - 0.69) / 0.31);
  return [-26 + 51 * t, 14.2 + 5.1 * bend + 2.1 * t, -28.7 + 4.3 * Math.sin(Math.PI * t)];
}

function rearPoint(t, elevation, offset = 0) {
  const [x, y, z] = roofPoint(t);
  return [x, 4.02 + (y - 4.02) * elevation, z + (1 - elevation) * (0.7 + 2.3 * t) + offset];
}

function cladding(out, cols, rows) {
  const across = (col, row) => (col + (col > 0 && col < cols && row % 2 ? 0.5 : 0)) / cols;
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const p = row / rows;
      const q = (row + 1) / rows;
      const points = [
        rearPoint(across(col + 1, row), p),
        rearPoint(across(col, row), p),
        rearPoint(across(col, row + 1), q),
        rearPoint(across(col + 1, row + 1), q),
      ];
      const shape =
        row % 2
          ? [
              [1, 2, 3],
              [0, 1, 3],
            ]
          : [
              [0, 1, 2],
              [0, 2, 3],
            ];
      for (const [index, face] of shape.entries()) {
        const corners = face.map((i) => points[i]);
        const amount = 0.91 + ((col * 19 + row * 7 + index * 29) % 13) * 0.013;
        triangle(
          out,
          corners.map(([x, y, z]) => [x, y, z + 0.065]),
          gutter,
          0,
        );
        triangle(out, corners, tone(fin, amount), row % 3 === 2 ? 0.077 : 0.035);
      }
    }
  }
}

function annex(out, tier) {
  const cols = tier === 'master' ? 32 : tier === 'district' ? 19 : 9;
  const rows = tier === 'master' ? 9 : tier === 'district' ? 6 : 3;
  cladding(out, cols, rows);
  for (let col = 0; col < cols; col++) {
    const a = col / cols;
    const b = (col + 1) / cols;
    const frontA = roofPoint(a);
    const frontB = roofPoint(b);
    const back = (p) => [p[0], 15.5, 0.1];
    panel(out, 'roof', [frontA, frontB, back(frontB), back(frontA)].reverse(), gray);
    const bottomA = rearPoint(a, 0, 0.08);
    const bottomB = rearPoint(b, 0, 0.08);
    const bottom = (p) => [p[0], 0.18, p[2] + 0.32];
    panel(
      out,
      'glass',
      [bottom(bottomB), bottom(bottomA), bottomA, bottomB],
      tone(glaze, 0.87 + (col % 6) * 0.037),
    );
    if (tier === 'skyline') continue;
    const left = [bottomA[0] - 0.032, bottomA[1], bottomA[2] - 0.09];
    const right = [bottomA[0] + 0.032, bottomA[1], bottomA[2] - 0.09];
    panel(
      out,
      'aluminum',
      [right, left, [left[0], 0.18, left[2] + 0.27], [right[0], 0.18, right[2] + 0.27]],
      gutter,
    );
  }
  for (const t of [0, 1]) {
    const [x, y, z] = roofPoint(t);
    const points = [
      [x, 0, z + 2],
      [x, 0, 0.1],
      [x, 15.5, 0.1],
      [x, y, z],
    ];
    panel(out, 'aluminum', t === 0 ? points : points.reverse(), tone(fin, 0.89));
  }
  box(out, 'plaster', [-26, 0, -26.45], [24.7, 0.18, 0], shade);
}

const model = (out, tier) => {
  studio(out, tier);
  annex(out, tier);
};
export const buildMaster = (out) => model(out, 'master');
export const buildDistrict = (out) => model(out, 'district');
export const buildSkyline = (out) => model(out, 'skyline');
