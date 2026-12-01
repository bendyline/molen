/** The five distinct, connected lantern volumes built for Taiyuan's municipal museum. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  red: { slot: 'wall', graph: 'metal_painted', metallic: 0.23, roughness: 0.68 },
  bronze: { slot: 'trim', graph: 'metal_copper', metallic: 0.34, roughness: 0.69 },
  stone: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.89 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.18, roughness: 0.45 },
};

const shell = ['ae5350', 'a34e4a', 'ae5f53', '994c47', 'b25b50', 'ab5651'].map(rgb);
const patina = ['6a6254', '826d55', '8c7259', '776556', 'a18b68'].map(rgb);
const slate = rgb('777267');
const base = rgb('aaa396');
const glass = rgb('4a5b5d');

const volumes = [
  { x: -84, z: -5, rx: 25.2, rz: 23.6, top: 20.8, lean: -0.52 },
  { x: -46, z: -1, rx: 23.5, rz: 25.5, top: 24.1, lean: -1.27 },
  { x: -4, z: 1.4, rx: 29.1, rz: 29.6, top: 27.47, lean: 0.0 },
  { x: 44, z: -1, rx: 27.6, rz: 26.9, top: 25.7, lean: 1.42 },
  { x: 87, z: -4, rx: 24.3, rz: 25.6, top: 23.03, lean: 2.22 },
];

function pavement(out, level) {
  loft(
    out,
    'stone',
    [
      [0, 117, 40],
      [1.3, 116.3, 39.65],
      [1.5, 115.6, 39.2],
    ].map(([y, x, z]) => radialRing(y, x, z, [18, 24, 34, 48][level], [0, 2.2])),
    base,
  );
  box(out, 'stone', [-23.2, 0, 26.06], [44.0, 0.5, 49.73], base);
  box(out, 'glass', [-96, 1.48, -10.2], [104.5, 7.9, 9.8], glass);
  box(out, 'glass', [13.7, 1.48, 6.03], [24.6, 9.1, 24.64], glass);
  box(out, 'bronze', [13.0, 8.78, 5.96], [25.8, 9.44, 26.97], patina[3]);
  if (level === 0) return;
  for (let i = 0; i < 7; i++) {
    const x = 13.3 + i * 1.9;
    beam(out, 'bronze', [x, 1.48, 24.8], [x, 8.82, 24.8], 0.13, 0.16, patina[1]);
  }
  for (let i = 0; i < 3; i++)
    box(out, 'stone', [-4.2, i * 0.34, 34.65], [28.9, (i + 1) * 0.34, 48.4 - i * 1.78], base);
}

function lantern(out, volume, index, level) {
  const { x, z, rx, rz, top, lean } = volume;
  const n = [12, 24, 40, 56][level];
  const ring = (y, scale, inset = 0) =>
    radialRing(y, rx * scale + inset, rz * scale + inset, n, [
      x + (lean * y) / top,
      z - (0.95 * y) / top,
    ]);
  const taper = (t) => 0.71 + 0.31 * t - 0.02 * t * t;
  const y0 = 1.36;
  const y1 = top - 0.68;
  const bands = level < 2 ? [0.0, 0.42, 1] : [0.0, 0.18, 0.37, 0.56, 0.75, 0.91, 1];
  const rings = bands.map((t) => ring(y0 + (y1 - y0) * t, taper(t)));
  for (let row = 0; row < bands.length - 1; row++) {
    const a = rings[row];
    const b = rings[row + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const bronze = level > 0 && (i + index * 5 + (level > 1 ? row : 0)) % 9 < 2;
      const points = [a[i], a[j], b[j], b[i]];
      const tint = bronze
        ? patina[(i + row + index) % patina.length]
        : shell[(i + row * 2 + index) % shell.length];
      quad(out, bronze ? 'bronze' : 'red', points, normalFor(...points.slice(0, 3)), tint);
    }
  }
  loft(
    out,
    'bronze',
    [ring(y1 - 0.05, 1, -0.07), ring(top, 1, 0.32), ring(top + 0.03, 1, -0.46)],
    patina[3],
    { cap: false },
  );
  loft(out, 'roof', [ring(top - 0.58, 1, -0.49), ring(top - 0.18, 1, -0.6)], slate);
  if (level < 2) return;
  for (let i = 0; i < n; i += level === 2 ? 2 : 1)
    beam(
      out,
      'bronze',
      ring(y0 + 0.36, taper(0.017), 0.14)[i],
      ring(y1, 1, 0.19)[i],
      0.081,
      0.077,
      patina[2],
    );
  if (level < 3) return;
  const equipmentTop = top - 0.08;
  box(
    out,
    'roof',
    [x - rx * 0.21, top - 0.35, z - 4.9],
    [x + rx * 0.26, equipmentTop, z - 1.7],
    slate,
  );
}

function build(out, level) {
  pavement(out, level);
  for (let index = 0; index < volumes.length; index++) lantern(out, volumes[index], index, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
