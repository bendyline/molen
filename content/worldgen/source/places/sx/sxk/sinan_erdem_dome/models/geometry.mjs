/** Original Sinan Erdem arena exterior and blue entrance elevation. */
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.77 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.54, metallic: 0.34 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque blue arena glazing',
    roughness: 0.36,
    metallic: 0.18,
  },
};
const gray = rgb('9da29e');
const light = rgb('d0d0c8');
const pale = rgb('c3c5c0');
const white = rgb('d6d4ca');
const dark = rgb('4e666d');
const blue = ['507485', '608496', '6f8e99', '648797'].map(rgb);
const roof = rgb('a4aba9');
const seam = rgb('c1c5bd');
const tau = Math.PI * 2;

function oval(out, slot, n, profile, tint) {
  loft(
    out,
    slot,
    profile.map(([y, w, d, z = 0]) => radialRing(y, w, d, n, [0, z])),
    tint,
  );
}

function envelope(out, detail, n) {
  oval(
    out,
    'concrete',
    n,
    [
      [-0.54, 65.0, 43.7],
      [0.97, 65.6, 44.8],
      [8.73, 63.7, 44.9],
    ],
    gray,
  );
  oval(
    out,
    'glass',
    n,
    [
      [7.73, 63.8, 45.0],
      [14.52, 66.6, 47.1],
    ],
    dark,
  );
  oval(
    out,
    'roof',
    n,
    [
      [12.95, 74.8, 53.78],
      [15.48, 77, 56],
      [18.41, 75.7, 55.5],
      [22.61, 65.0, 48.2, -0.3],
      [25.52, 48.0, 35.9, -1.18],
      [27.6, 26.1, 19.4, -1.83],
    ],
    roof,
  );
  oval(
    out,
    'trim',
    n,
    [
      [14.43, 76.2, 55.6],
      [15.28, 77.1, 56.1],
    ],
    light,
  );
  if (detail >= 2) {
    const nL = detail === 3 ? 16 : 12;
    for (let i = 0; i < nL; i++) {
      const a = (tau * i) / nL;
      const xy = (rx, y, rz, z = 0) => [rx * Math.cos(a), y, z + rz * Math.sin(a)];
      for (const [b, c] of [
        [xy(75.7, 18.42, 55.51), xy(65, 22.63, 48.21, -0.3)],
        [xy(65, 22.63, 48.21, -0.3), xy(48.0, 25.54, 35.93, -1.18)],
        [xy(48.0, 25.54, 35.93, -1.18), xy(26.1, 27.61, 19.43, -1.83)],
      ])
        beam(out, 'trim', b, c, 0.18, 0.11, seam);
    }
  }
  box(out, 'concrete', [-15.7, -0.52, -55.62], [15.7, 11.73, -41.56], gray);
  box(out, 'roof', [-16.7, 11.55, -55.49], [16.7, 12.8, -41.52], pale);
}

function forecourt(out, detail) {
  const steps = [3, 5, 8, 11][detail];
  for (let i = 0; i < steps; i++) {
    const half = 51.1 - i * 0.47;
    box(
      out,
      'concrete',
      [-half, -0.23, 41.1],
      [half, (1.36 * (i + 1)) / steps, 63.16 - i * 1.24],
      i % 3 ? pale : light,
    );
  }
  box(out, 'concrete', [-54.05, 1.13, 40.44], [54.05, 1.52, 53.12], white);
  const panes = [5, 12, 17, 22][detail];
  for (let i = 0; i < panes; i++) {
    const x = -45.1 + (90.2 * i) / panes;
    const dx = 90.2 / panes;
    box(out, 'glass', [x + 0.01, 1.53, 45.2], [x + dx - 0.04, 12.2, 45.8], blue[i % blue.length]);
    if (detail >= 2) beam(out, 'trim', [x, 1.51, 45.86], [x, 12.39, 45.86], 0.14, 0.11, pale);
  }
  box(out, 'trim', [-47.22, 12.14, 45.04], [47.22, 12.66, 48.72], pale);
  box(out, 'trim', [-55.6, 12.72, 47.5], [55.6, 13.04, 50.22], light);
  if (detail)
    for (const y of [5.65, 8.63])
      beam(out, 'trim', [-44.95, y, 45.85], [44.95, y, 45.85], 0.13, 0.11, gray);
  for (const x of [-53.4, -32.5, -11.1, 11.1, 32.5, 53.4]) {
    for (const side of [-1, 1]) {
      const p = x + side * 0.91;
      beam(out, 'concrete', [p, 1.13, 49.85], [p + side * 0.25, 12.95, 49.05], 0.7, 0.72, light);
    }
  }
}
function buildArena(out, detail) {
  envelope(out, detail, [12, 22, 32, 42][detail]);
  forecourt(out, detail);
}
export const buildSkyline = (out) => buildArena(out, 0);
export const buildDistrict = (out) => buildArena(out, 1);
export const buildStreet = (out) => buildArena(out, 2);
export const buildCloseup = (out) => buildArena(out, 3);
