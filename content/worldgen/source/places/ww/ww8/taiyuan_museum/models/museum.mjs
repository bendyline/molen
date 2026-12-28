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

// Approximate the five lobes of OSM way 422861196 v2 in the registered local axes.
// Each centre is the middle of the corresponding arc, with rounded radii.
const volumes = [
  { x: -80, z: 44, rx: 26, rz: 26, top: 20.8, lean: -0.52 },
  { x: -46, z: 10, rx: 26, rz: 27, top: 24.1, lean: -1.27 },
  { x: -14, z: -23, rx: 27, rz: 27, top: 27.47, lean: 0.0 },
  { x: 40, z: -42, rx: 22, rz: 31, top: 25.7, lean: 1.42 },
  { x: 85, z: -37, rx: 22, rz: 31, top: 23.03, lean: 2.22 },
];

function pavement(out, level) {
  // Give each drum a plinth, then connect successive centres with low glazed passages.
  for (const [i, { x, z, rx, rz }] of volumes.entries()) {
    const ring = (y, factor) =>
      radialRing(y, rx * factor, rz * factor, [10, 18, 26, 36][level], [x, z]);
    loft(out, 'stone', [ring(0, 0.84), ring(1.48, 0.82)], base);
    if (!i) continue;
    const previous = volumes[i - 1];
    const link = (slot, height, width, depth, color) =>
      beam(out, slot, [previous.x, height, previous.z], [x, height, z], width, depth, color);
    link('stone', 0.74, 16, 1.48, base);
    link('glass', 4.62, 14, 6.32, glass);
    link('roof', 7.96, 14.4, 0.42, slate);
  }
  box(out, 'stone', [-36, 0, -14], [-17, 1.48, 13], base);
  box(out, 'glass', [-34, 1.47, -12], [-19, 9.1, 4], glass);
  box(out, 'bronze', [-35, 8.98, -13], [-18, 9.45, 7], patina[3]);
  if (level === 0) return;
  for (let i = 0; i < 7; i++) {
    const x = -33 + i * 2.2;
    beam(out, 'bronze', [x, 1.48, 4.2], [x, 9, 4.2], 0.13, 0.16, patina[1]);
  }
  for (let i = 0; i < 4; i++)
    box(out, 'stone', [-35, 0, 12.95], [-18, 0.36 * (i + 1), 17.2 - i], base);
}

function lantern(out, volume, index, level) {
  const { x, z, rx, rz, top, lean } = volume;
  const n = [10, 24, 40, 56][level];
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
