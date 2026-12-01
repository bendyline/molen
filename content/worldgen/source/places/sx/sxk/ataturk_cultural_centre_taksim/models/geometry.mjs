/** Original medium-fi Atatürk Cultural Centre Taksim frontage and opera globe. */
import {
  beam,
  chamferedRectangle,
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  ceramic: { slot: 'trim', graph: 'tile_glazed', roughness: 0.58 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.37, roughness: 0.61 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-gray facade reflections',
    roughness: 0.42,
  },
};
const stone = rgb('b5b1a6');
const wall = rgb('797d77');
const dark = rgb('484f50');
const edge = rgb('666f70');
const silver = rgb('969b97');
const roof = rgb('777d77');
const glass = rgb('657e85');
const red = rgb('9f332d');
const redTrim = rgb('b03a30');

function facade(out, detail) {
  const columns = [13, 18, 24, 30][detail];
  const x0 = -43.5,
    x1 = 43.5,
    z = 31.65,
    y0 = 1.17,
    y1 = 23.96;
  for (let i = 0; i <= columns; i++) {
    const x = x0 + (i * (x1 - x0)) / columns;
    const width = detail ? 0.25 : 0.37;
    box(out, 'steel', [x - width, y0, z - 0.49], [x + width, y1, z + 0.17], i % 3 ? dark : edge);
  }
  const rows = [4, 6, 7, 8][detail];
  for (let i = 0; i <= rows; i++) {
    const y = y0 + (i * (y1 - y0)) / rows;
    box(out, 'steel', [x0, y - 0.23, z - 0.66], [x1, y + 0.23, z + 0.21], edge);
  }
  for (const x of [-42.32, 41.12]) {
    box(out, 'glass', [x - 1.44, 1.32, z - 0.71], [x + 1.42, 23.82, z - 0.54], glass);
    if (detail >= 2)
      for (const shift of [-2.1, -0.6, 0.7, 2.18])
        beam(
          out,
          'steel',
          [x + shift, 1.32, z - 0.63],
          [x + shift, 23.54, z - 0.63],
          0.13,
          0.12,
          silver,
        );
  }
  for (const y of [4.9, 10.33, 16.24]) {
    box(out, 'concrete', [-43.0, y - 0.28, 16.3], [-17.0, y, 31.15], stone);
    box(out, 'concrete', [18.4, y - 0.28, 16.3], [43.0, y, 31.15], stone);
    if (detail) {
      beam(out, 'steel', [-41.7, y + 0.76, 31.04], [-18.0, y + 0.76, 31.04], 0.11, 0.1, silver);
      beam(out, 'steel', [19.1, y + 0.76, 31.04], [41.8, y + 0.76, 31.04], 0.11, 0.1, silver);
    }
  }
}

function opera(out, detail) {
  const sections = [12, 19, 28, 38][detail],
    bands = [6, 9, 13, 19][detail];
  sphere(out, 'ceramic', [-1.3, 12.85, 16.7], [13.04, 11.9, 12.63], red, sections, bands);
  if (detail >= 2) {
    const n = detail === 3 ? 12 : 6;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const y = 4 + t * 18.7;
      const a = (y - 12.85) / 11.9;
      const scalar = Math.sqrt(1 - a * a);
      const ring = chamferedRectangle(-1.3, y, 16.7, scalar * 25.4, scalar * 24.5, scalar * 4.1);
      if (i % 2 === 0)
        for (let j = 0; j < ring.length; j++) {
          const p = ring[j],
            q = ring[(j + 1) % ring.length];
          const dx = p[0] + q[0] + 2.6;
          const dz = p[2] + q[2] - 33.4;
          const m = 2 * Math.hypot(dx, dz);
          const step = (v) => [v[0] - dx / m, y, v[2] - dz / m];
          if (j === 2 || j === 3) continue;
          beam(out, 'ceramic', step(p), step(q), 0.035, 0.035, redTrim);
        }
    }
  }
}

function complex(out, detail) {
  box(out, 'concrete', [-44.7, -0.51, -34.1], [45.9, 0.87, 34.0], stone);
  box(out, 'concrete', [-43.85, 0.61, -33.65], [43.84, 22.97, 6.0], wall);
  for (const side of [-1, 1]) {
    const x = side * 43.1;
    box(out, 'concrete', [x - 0.7, 1.24, 5.95], [x + 0.72, 23.81, 31.41], dark);
    if (detail) {
      const k = detail === 3 ? 11 : 7;
      for (let i = 0; i < k; i++) {
        const z = 7.42 + (22 * i) / (k - 1);
        box(
          out,
          'glass',
          [x + side * 0.56 - 0.1, 3.59, z - 0.55],
          [x + side * 0.56 + 0.1, 19.62, z + 0.58],
          glass,
        );
      }
    }
  }
  box(out, 'steel', [-44.16, 22.96, -33.82], [44.2, 24.15, 32.09], edge);
  box(out, 'roof', [-43.63, 24.11, -33.94], [43.7, 25, 31.55], roof);
  box(out, 'concrete', [43.9, 0.1, -35.65], [65.1, 12.8, 14.25], stone);
  box(out, 'roof', [43.93, 12.49, -35.85], [65.52, 13.51, 14.63], roof);
  box(out, 'glass', [44.01, 1.2, 14.19], [64.79, 10.78, 14.5], glass);
  box(out, 'steel', [43.91, 10.83, 13.88], [65.5, 11.53, 15.92], edge);
  if (detail)
    for (const x of [45.5, 48.8, 52.1, 55.4, 58.7, 62, 65.3])
      beam(out, 'steel', [x, 1.1, 14.56], [x, 11.0, 14.56], 0.19, 0.22, dark);
}

function buildAkm(out, detail) {
  complex(out, detail);
  facade(out, detail);
  opera(out, detail);
  const steps = [3, 5, 7, 8][detail];
  for (let i = 0; i < steps; i++)
    box(
      out,
      'concrete',
      [-43.63, -0.17, 30.33],
      [43.62, ((i + 1) * 1.3) / steps, 37.31 - i * 0.49],
      i % 3 ? stone : silver,
    );
}
export const buildSkyline = (out) => buildAkm(out, 0);
export const buildDistrict = (out) => buildAkm(out, 1);
export const buildStreet = (out) => buildAkm(out, 2);
export const buildCloseup = (out) => buildAkm(out, 3);
