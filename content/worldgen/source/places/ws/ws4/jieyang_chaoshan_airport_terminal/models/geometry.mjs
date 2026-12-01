/** Original passenger terminal with a bow-shaped central canopy and two concourse arms. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.37, roughness: 0.5 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque blue terminal glazing',
    metallic: 0.24,
    roughness: 0.34,
  },
};
const white = rgb('e0e0d8');
const pale = rgb('d0d2c9');
const base = rgb('a7aca3');
const edge = rgb('bdc3bd');
const dark = rgb('54717c');
const panes = ['78979e', '6b8895', '83a1a7', '5d7d89'].map(rgb);

function panel(out, slot, pts, tint) {
  for (const p of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const tri = p.map((j) => pts[j]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      tri,
      normalFor(...tri),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

function terminal(out, detail) {
  box(out, 'wall', [-132, -0.6, -39.33], [156, 1.15, 64.61], base);
  box(out, 'wall', [-130.4, 1.05, -38.57], [156.6, 14.59, 30.25], pale);
  box(out, 'glass', [-123.5, 2.4, 29.95], [149.5, 16.17, 31.29], dark);
  const n = [11, 17, 24, 31][detail];
  const profile = (t) => {
    const x = -142 + 310 * t;
    const rise = Math.sin(Math.PI * t);
    return [x, 15.4 + 8.5 * rise, 41.0 + 10.6 * rise, -43.5 - 4.2 * rise];
  };
  for (let i = 0; i < n; i++) {
    const a = profile(i / n),
      b = profile((i + 1) / n);
    const [x, y, z, back] = a,
      [u, v, w, bk] = b;
    panel(
      out,
      'roof',
      [
        [x, y, z],
        [u, v, w],
        [u, v - 1.13, bk],
        [x, y - 1.13, back],
      ],
      i % 3 === 0 ? pale : white,
    );
    panel(
      out,
      'metal',
      [
        [x, y - 1.41, z],
        [u, v - 1.41, w],
        [u, v, w],
        [x, y, z],
      ],
      edge,
    );
    panel(
      out,
      'metal',
      [
        [u, v - 2.6, bk],
        [x, y - 2.6, back],
        [x, y - 1.13, back],
        [u, v - 1.13, bk],
      ],
      edge,
    );
    if (detail >= 2 && i % 3 === 0)
      beam(out, 'metal', [x, y + 0.018, z - 0.2], [x, y - 1.1, back + 0.3], 0.16, 0.11, edge);
  }
  const bays = [8, 17, 23, 30][detail];
  for (let i = 0; i < bays; i++) {
    const x = -120 + (269 * i) / bays;
    const dx = 269 / bays;
    const zz = 31.32;
    box(out, 'glass', [x + 0.07, 3.1, zz], [x + dx - 0.07, 15.78, zz + 0.24], panes[i % 4]);
    if (detail >= 2)
      beam(out, 'metal', [x, 3.15, zz + 0.32], [x, 15.73, zz + 0.32], 0.16, 0.16, pale);
  }
  box(out, 'metal', [-100.49, 9.14, 30.44], [118.41, 9.97, 62.25], edge);
  for (let i = 0; i < (detail ? 13 : 7); i++) {
    const n = detail ? 13 : 7;
    const x = -94 + (209 * i) / (n - 1);
    beam(out, 'wall', [x, 0.74, 59.3], [x + 0.85, 9.25, 59.63], 0.43, 0.47, pale);
  }
  if (detail)
    for (const x of [-51, -28, -4, 20, 47, 72]) {
      box(out, 'glass', [x - 4.62, 1.05, 31.38], [x + 4.62, 4.72, 31.63], dark);
      beam(out, 'metal', [x, 1.05, 31.66], [x, 4.7, 31.66], 0.11, 0.09, pale);
    }
}

function wing(out, detail, sign) {
  const extent = sign > 0 ? 149 : 113;
  const line = (s, x, y, z) => [s * x, y, z];
  const startX = sign * 58.6;
  const endX = sign * extent;
  const low = Math.min(startX, endX),
    high = Math.max(startX, endX);
  box(out, 'wall', [low, -0.44, -86.42], [high, 1.07, -29.84], base);
  box(out, 'glass', [low + 0.8, 0.89, -85.38], [high - 0.59, 10.11, -37.52], dark);
  const pieces = [5, 9, 13, 16][detail];
  for (let i = 0; i < pieces; i++) {
    const x = 58 + ((extent - 58) * i) / pieces;
    const y = 58 + ((extent - 58) * (i + 1)) / pieces;
    const r = (k) => 12.38 + 2.47 * Math.sin((Math.PI * (k - 58)) / (extent - 58));
    const h = (k) => -84.5 - 5.9 * Math.sin((Math.PI * (k - 58)) / (extent - 58));
    const a = line(sign, x, r(x), -36.18),
      b = line(sign, y, r(y), -36.18);
    const c = line(sign, y, r(y) - 1.33, h(y)),
      d = line(sign, x, r(x) - 1.33, h(x));
    panel(out, 'roof', sign > 0 ? [a, b, c, d] : [a, d, c, b], white);
  }
  const count = detail === 3 ? 5 : detail ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.54) / count;
    const x = startX + (endX - startX) * t;
    const z = -84.39;
    box(out, 'wall', [x - 1.8, 0, -96.3], [x + 1.8, 4.86, -94.17], base);
    beam(out, 'glass', [x, 6.18, z], [x + sign * 2.25, 6.02, -103.3], 3.5, 2.65, panes[i % 4]);
    beam(out, 'metal', [x, 7.75, z], [x + sign * 2.25, 7.62, -103.32], 3.61, 0.27, edge);
  }
}

function buildTerminal(out, detail) {
  terminal(out, detail);
  wing(out, detail, -1);
  wing(out, detail, 1);
}
export const buildSkyline = (out) => buildTerminal(out, 0);
export const buildDistrict = (out) => buildTerminal(out, 1);
export const buildStreet = (out) => buildTerminal(out, 2);
export const buildCloseup = (out) => buildTerminal(out, 3);
