/** Original medium-fi exterior of the Intuit Dome and its public-facing arena shell. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.54, metallic: 0.34 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque arrival glazing',
    roughness: 0.36,
    metallic: 0.23,
  },
};
const pale = rgb('d5d8d4');
const white = rgb('e7e7e0');
const gray = rgb('a4aaa6');
const dark = rgb('56646a');
const roof = rgb('757d7b');
const black = rgb('526d77');
const shade = ['9ea9a8', '8f9b9e', 'adb5b0', 'abb7b8', 'a5b2b3', '95a3a7'].map(rgb);
const tau = Math.PI * 2;

function face(out, slot, points, tint) {
  for (const order of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const a = order.map((i) => points[i]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      a,
      normalFor(...a),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

function envelope(out, detail, n) {
  const profiles = [
    [6.4, 77.8, 66.9],
    [14.8, 87.7, 74.03],
    [24.55, 93.0, 79.2],
    [34.2, 91.7, 77.7],
    [42.7, 79.65, 68.5],
    [45.46, 67.2, 58.6],
  ];
  const steps = tau / n;
  const at = (row, theta, lift = 0) => {
    const [y, x, z] = profiles[row];
    return [(x + lift) * Math.sin(theta), y, (z + lift) * Math.cos(theta)];
  };
  for (let row = 0; row < profiles.length - 1; row++) {
    const shift = row % 2 ? 0.5 : 0;
    const upperShift = (row + 1) % 2 ? 0.5 : 0;
    for (let i = 0; i < n; i++) {
      const a = (i + shift) * steps,
        b = (i + 1 + shift) * steps;
      const c = (i + 1 + upperShift) * steps,
        d = (i + upperShift) * steps;
      const center = (i + shift + 0.5) % n;
      const front = center < n * 0.095 || center > n * 0.905;
      if (front && row < 2) {
        face(
          out,
          'glass',
          [at(row, a), at(row, b), at(row + 1, c), at(row + 1, d)],
          shade[(i + row * 3) % shade.length],
        );
        continue;
      }
      const tint = shade[(i + Math.floor(row / 2) * 3) % shade.length];
      face(out, 'membrane', [at(row, a), at(row, b), at(row + 1, c), at(row + 1, d)], tint);
      const width = detail === 0 ? 0.023 : 0.013;
      for (const [lo, hi] of [
        [a, c],
        [b, d],
      ]) {
        face(
          out,
          'steel',
          [
            at(row, lo - width, 0.17),
            at(row, lo + width, 0.17),
            at(row + 1, hi + width, 0.17),
            at(row + 1, hi - width, 0.17),
          ],
          row % 2 ? pale : white,
        );
      }
    }
  }
  const loftRing = (y, x, z) => radialRing(y, x, z, n);
  loft(out, 'wall', [loftRing(-0.68, 74.1, 65), loftRing(6.64, 77.81, 66.96)], gray);
  loft(out, 'membrane', [loftRing(45.45, 67.25, 58.8), loftRing(45.72, 67.25, 58.8)], roof);
  loft(out, 'steel', [loftRing(42.59, 79.75, 68.62), loftRing(42.84, 78.85, 68.1)], pale, {
    cap: false,
  });
}

function plaza(out, detail) {
  box(out, 'wall', [-47, -0.28, 68], [47, 0.46, 86.3], gray);
  box(out, 'wall', [-42, 0.42, 70], [42, 0.89, 85.2], pale);
  box(out, 'glass', [-41, 0.69, 63.4], [41, 15.5, 66.51], dark);
  box(out, 'steel', [-44, 15.15, 65.4], [44, 16.06, 74.4], pale);
  if (detail) {
    for (const y of [5.4, 10.6])
      beam(out, 'steel', [-42, y, 66.6], [42, y, 66.6], 0.25, 0.21, gray);
  }
  const count = detail ? 11 : 5;
  for (let i = 0; i < count; i++) {
    const x = -39 + (78 * i) / (count - 1);
    beam(out, 'steel', [x, 0.74, 73.45], [x * 0.99, 15.23, 73.45], 0.6, 0.51, gray);
    if (detail >= 2) beam(out, 'steel', [x, 0.94, 66.65], [x, 15.15, 66.65], 0.14, 0.17, pale);
  }
  if (detail)
    for (const x of [-23, -12, 0, 12, 23])
      box(out, 'glass', [x - 3.2, 0.86, 66.4], [x + 3.2, 3.92, 66.72], black);
}

function solar(out, detail) {
  if (!detail) return;
  const n = [0, 5, 8, 10][detail];
  for (let i = 0; i < n; i++) {
    const x = -39 + (78 * i) / (n - 1);
    const half = 36.8 * Math.sqrt(1 - Math.pow(x / 60, 2));
    box(out, 'glass', [x - 2.87, 45.71, -half], [x + 2.87, 45.77, half], black);
  }
}

function buildDome(out, detail) {
  const n = [12, 22, 34, 46][detail];
  envelope(out, detail, n);
  plaza(out, detail);
  solar(out, detail);
}
export const buildSkyline = (out) => buildDome(out, 0);
export const buildDistrict = (out) => buildDome(out, 1);
export const buildStreet = (out) => buildDome(out, 2);
export const buildCloseup = (out) => buildDome(out, 3);
