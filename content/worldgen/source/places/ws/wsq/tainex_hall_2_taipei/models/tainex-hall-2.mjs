/** Stacked exhibition floors, translucent jade louvers and folded conference roof. */

import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.7, metallic: 0.23 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.74, metallic: 0.16 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  sideGlass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.17 },
  entryGlass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.2 },
  garden: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.94, metallic: 0 },
};

const jade = ['617976', '688686', '6e8686', '688084', '728986', '6b8181'].map(rgb);
const glass = ['527479', '638187', '68858a', '5e787c', '769298', '607c80'].map(rgb);
const steel = ['aeb7b6', 'b9c0be', 'a4aeac', 'bec5c3', 'aab4b4', 'bac3c2'].map(rgb);
const mullion = rgb('9caeac');
const stone = rgb('b8b5a7');
const charcoal = rgb('6f827d');
const grass = ['7d906d', '8e9c76', '748668', '829372'].map(rgb);

const wallX = 61.8;
const west = -72.6;
const east = 89.0;
const roofFloor = 30.2;
const detail = {
  skyline: { louvers: 12, floors: 2, foyerCols: 7, rails: false, jointCount: 0, plants: 5 },
  district: { louvers: 35, floors: 4, foyerCols: 14, rails: false, jointCount: 0, plants: 9 },
  street: { louvers: 76, floors: 7, foyerCols: 23, rails: true, jointCount: 3, plants: 13 },
  closeup: { louvers: 126, floors: 9, foyerCols: 34, rails: true, jointCount: 5, plants: 20 },
};
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

function side(out, sideSign, options) {
  const sx = sideSign * wallX;
  const F = sideSign > 0 ? facade([sx, east], [0, -1]) : facade([sx, west], [0, 1]);
  const length = east - west;
  const { louvers, floors } = options;
  quad4(
    out,
    'sideGlass',
    F.P(0, 2.1, -0.16),
    F.P(length, 2.1, -0.16),
    F.P(length, roofFloor, -0.16),
    F.P(0, roofFloor, -0.16),
    jade[3],
  );
  for (let i = 0; i < louvers; i++) {
    const a = (length * i) / louvers;
    const b = (length * (i + 1)) / louvers;
    for (let row = 0; row < floors; row++) {
      const y0 = 2.1 + ((roofFloor - 2.1) * row) / floors;
      const y1 = 2.1 + ((roofFloor - 2.1) * (row + 1)) / floors;
      const shade = (i + (row % 3) * 2 + (sideSign < 0 ? 2 : 0)) % jade.length;
      const bevel = options.rails ? 0.22 + (i % 3) * 0.065 : 0.06;
      quad4(
        out,
        'sideGlass',
        F.P(a, y0, 0.035),
        F.P(b, y0, bevel),
        F.P(b, y1, bevel),
        F.P(a, y1, 0.035),
        jade[shade],
      );
    }
  }
  for (const y of [2.1, 12.7, 21.8, 30.18]) {
    fbox(out, 'trim', F, 0, length, y - 0.16, y + 0.16, 0.02, 0.3, charcoal);
  }
}

function endFoyer(out, options) {
  const foyerZ = east + 1.1;
  const columns = options.foyerCols;
  const F = facade([-wallX, foyerZ], [1, 0]);
  const u = (i) => (2 * wallX * i) / columns;
  const depth = (i) => 2.1 - 2.4 * Math.pow(Math.abs((2 * i) / columns - 1), 1.5);
  for (let i = 0; i < columns; i++) {
    const a = u(i);
    const b = u(i + 1);
    const d0 = depth(i);
    const d1 = depth(i + 1);
    for (let floor = 0; floor < options.floors; floor++) {
      const y0 = 0.82 + (roofFloor * floor) / options.floors;
      const y1 = 0.82 + (roofFloor * (floor + 1)) / options.floors;
      quad4(
        out,
        'entryGlass',
        F.P(a, y0, d0),
        F.P(b, y0, d1),
        F.P(b, y1, d1),
        F.P(a, y1, d0),
        glass[(i + floor * 2) % glass.length],
      );
    }
    if (options.rails)
      fbox(out, 'trim', F, a - 0.063, a + 0.063, 0.82, roofFloor + 0.86, d0, d0 + 0.17, mullion);
  }
  for (const x of [-32, -15.5, 0, 15.5, 32]) {
    abox(out, 'trim', [x - 0.23, 0.9, 94.15], [x + 0.23, 6.2, 94.55], mullion);
  }
  abox(out, 'roof', [-35.1, 5.95, 91.1], [35.1, 6.66, 96.5], steel[1]);
  for (const sign of [-1, 1]) {
    abox(
      out,
      'trim',
      [sign * wallX - 0.21, 0.82, east - 0.35],
      [sign * wallX + 0.21, 31.0, east + 1.3],
      steel[2],
    );
    beam(out, 'trim', [sign * 27.7, 6.52, 94.3], [sign * 34.5, 17.2, 91.43], 0.23, 0.27, steel[0]);
  }
  if (options.rails) {
    for (const sideX of [-1, 1]) {
      for (let i = 1; i < 10; i++) {
        const x = sideX * (2.8 + i * 3.2);
        abox(out, 'trim', [x - 0.063, 0.91, 92.07], [x + 0.063, 3.9, 92.2], mullion);
      }
    }
  }
  // Entry sill and the upper glazed threshold connect the continuous foyer from end to end.
  abox(out, 'paving', [-38, -0.625, 91.3], [38, 0.85, 98], stone);
  abox(out, 'trim', [-61.8, 30.48, 89.05], [61.8, 31.02, 92.3], steel[2]);
}

function conference(out, options) {
  const x0 = -43.0;
  const x1 = 42.2;
  const z0 = -65.0;
  const z1 = 82.4;
  abox(out, 'entryGlass', [x0, roofFloor, z0], [x1, 36.2, z1], glass[0]);
  const profiles = [
    [-69.5, 39.2, 37.1, 42.6, 38.4, 36.7],
    [-50, 42.4, 38.4, 45.32, 40.26, 42.5],
    [-29, 39.5, 40.2, 42.7, 42.5, 37.3],
    [-6, 43.0, 39.0, 46.05, 41.25, 42.3],
    [16.8, 39.35, 40.9, 43.45, 39.88, 37.45],
    [41.9, 42.4, 37.9, 45.14, 42.2, 42.8],
    [61.8, 39.07, 40.0, 43.6, 40.84, 37.3],
    [84.3, 41.3, 38.5, 44.16, 42.1, 41.8],
  ];
  const widthStations = [-46.7, -23.8, -1.2, 19.7, 46.4];
  const crossSections = profiles.map(([z, ...height]) =>
    widthStations.map((x, i) => [x, height[i], z]),
  );
  for (let i = 0; i < crossSections.length - 1; i++) {
    const line0 = crossSections[i];
    const line1 = crossSections[i + 1];
    for (let j = 0; j < widthStations.length - 1; j++) {
      const a = line0[j];
      const b = line1[j];
      const c = line1[j + 1];
      const d = line0[j + 1];
      tri(out, 'roof', a, b, c, steel[(i + j) % steel.length]);
      tri(out, 'roof', a, c, d, steel[(i + j + 1) % steel.length]);
      for (let rib = 1; rib < options.jointCount; rib++) {
        const p = mix(a, d, rib / options.jointCount);
        const q = mix(b, c, rib / options.jointCount);
        beam(
          out,
          'trim',
          [p[0], p[1] + 0.035, p[2]],
          [q[0], q[1] + 0.035, q[2]],
          0.05,
          0.047,
          mullion,
        );
      }
    }
  }
  for (const [i, side] of [0, widthStations.length - 1].entries()) {
    for (let row = 0; row < crossSections.length - 1; row++) {
      const a = crossSections[row][side];
      const b = crossSections[row + 1][side];
      const lowA = [a[0], 35.7, a[2]];
      const lowB = [b[0], 35.7, b[2]];
      const face = [lowA, lowB, b, a];
      if (i) face.reverse();
      quad4(out, 'roof', ...face, steel[(row + i) % steel.length]);
    }
  }
}

function terraces(out, options) {
  for (const side of [-1, 1]) {
    const a = side < 0 ? -60.1 : 47.3;
    const b = side < 0 ? -47.3 : 60.2;
    abox(out, 'paving', [a, roofFloor, -64.8], [b, roofFloor + 0.55, 77.2], stone);
    abox(
      out,
      'garden',
      [a + 1.6, roofFloor + 0.55, -60.3],
      [b - 3.2, roofFloor + 0.72, 73.9],
      grass[1],
    );
    for (let i = 0; i < options.plants; i++) {
      const z = -56.2 + i * (128 / options.plants);
      const x = a + 2.1 + ((i * 5) % 4) * 1.39;
      const h = 0.9 + ((i * 3) % 5) * 0.22;
      abox(
        out,
        'garden',
        [x, roofFloor + 0.72, z],
        [x + 1.55, roofFloor + h + 0.72, z + 3.1],
        grass[i % grass.length],
        { bottom: false },
      );
    }
    if (options.rails) {
      const x = side * 60.3;
      abox(
        out,
        'trim',
        [x - 0.035, roofFloor + 1.42, -64.8],
        [x + 0.035, roofFloor + 1.52, 77.2],
        mullion,
      );
    }
  }
}

function build(out, options) {
  abox(out, 'paving', [-62.2, -0.625, west], [62.2, 2.12, east], stone);
  abox(out, 'paving', [-wallX, 29.93, west], [wallX, roofFloor, east], stone);
  abox(out, 'trim', [-wallX, 2.12, west], [wallX, roofFloor, west + 0.69], charcoal);
  const serviceBays = options.foyerCols;
  const service = facade([wallX, west - 0.035], [-1, 0]);
  for (let i = 0; i < serviceBays; i++) {
    const a = ((i + 0.12) * 2 * wallX) / serviceBays;
    const b = ((i + 0.88) * 2 * wallX) / serviceBays;
    quad4(
      out,
      'sideGlass',
      service.P(a, 21.0, 0.03),
      service.P(b, 21.0, 0.03),
      service.P(b, 26.78, 0.03),
      service.P(a, 26.78, 0.03),
      jade[(i + 3) % jade.length],
    );
    if (options.rails)
      quad4(
        out,
        'entryGlass',
        service.P(a, 3.0, 0.03),
        service.P(b, 3.0, 0.03),
        service.P(b, 8.5, 0.03),
        service.P(a, 8.5, 0.03),
        glass[i % glass.length],
      );
  }
  side(out, 1, options);
  side(out, -1, options);
  endFoyer(out, options);
  terraces(out, options);
  conference(out, options);
  // Three-storey rear service block. The open truss carries the east fly roof.
  abox(out, 'paving', [-36, -0.625, -96], [47, 11.76, -72], charcoal);
  abox(out, 'roof', [-36.5, 11.75, -96.5], [47.5, 12.1, -72], steel[3]);
  abox(out, 'entryGlass', [-46.7, 35.75, 82], [46.4, 38.2, 84.27], glass[2]);
  abox(out, 'trim', [-60, 38.15, 84.22], [60, 44.22, 84.3], steel[2]);
  for (let j = 0; j < 6; j++) {
    const x = -60 + j * 20;
    const peak = [x + 10, 45.8, 97.2],
      l = [x, 40.1, 97.2],
      r = [x + 20, 40.1, 97.2];
    quad4(out, 'roof', l, peak, [x + 10, 44.2, 84.3], [x, 39, 84.3], steel[0]);
    quad4(out, 'roof', peak, r, [x + 20, 39, 84.3], [x + 10, 44.2, 84.3], steel[2]);
    if (options.foyerCols < 10) continue;
    beam(out, 'trim', l, peak, 0.48, 0.6, steel[3]);
    beam(out, 'trim', peak, r, 0.48, 0.6, steel[3]);
    beam(out, 'trim', [x, 30.6, 90], l, 0.44, 0.44, steel[1]);
    if (options.rails) beam(out, 'trim', [x, 30.6, 90], peak, 0.23, 0.25, mullion);
  }
  if (options.foyerCols < 10) return;
  beam(out, 'trim', [60, 30.6, 90], [60, 40.1, 97.2], 0.44, 0.44, steel[1]);
  if (options.rails)
    for (let y = 6.8; y < 30; y += options.rails ? 1.16 : 3.48) {
      for (let j = 0; j < 10; j++) {
        let z = (u) => 90.1 + 2.1 - 2.4 * Math.pow(Math.abs(u / 5 - 1), 1.5) + 0.2;
        beam(
          out,
          'trim',
          [-61.8 + 12.36 * j, y, z(j)],
          [-61.8 + 12.36 * (j + 1), y, z(j + 1)],
          0.155,
          0.36,
          mullion,
        );
      }
    }
}

export const buildSkyline = layered(outward((out) => build(out, detail.skyline)));
export const buildDistrict = layered(outward((out) => build(out, detail.district)));
export const buildStreet = layered(outward((out) => build(out, detail.street)));
export const buildCloseup = layered(outward((out) => build(out, detail.closeup)));
