/** Layered baseball bowl, north hotel, and the four closed SkyDome roof panels. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.79, metallic: 0.12 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.09 },
};

const concrete = rgb('a9a79c');
const warm = rgb('b9b6a9');
const shadow = rgb('969b94');
const pav = rgb('999c92');
const lower = rgb('737b75');
const steel = rgb('68736d');
const glass = rgb('4c6062');
const lightGlass = rgb('637676');
const ice = rgb('dddcd1');
const roofColors = ['d6d5cb', 'dddcd1', 'd2d5cc', 'd9dacf'].map(rgb);

const levels = {
  skyline: { ring: 16, bays: 6, roofSides: 8, roofRows: 2, rooms: 3, fans: false },
  district: { ring: 36, bays: 25, roofSides: 14, roofRows: 6, rooms: 10, fans: false },
  street: { ring: 60, bays: 42, roofSides: 24, roofRows: 9, rooms: 17, fans: true },
  closeup: { ring: 84, bays: 62, roofSides: 34, roofRows: 13, rooms: 23, fans: true },
};

const stadiumCenter = -7.9;

function stadiumRing(ax, az, y, subdivisions) {
  return Array.from({ length: subdivisions }, (_, i) => {
    const a = (-2 * Math.PI * i) / subdivisions;
    return [ax * Math.cos(a), y, stadiumCenter + az * Math.sin(a)];
  });
}

function bowl(out, options) {
  const ring = (rx, rz, y) => stadiumRing(rx, rz, y, options.ring);
  const shell = (slot, rx0, rz0, y0, rx1, rz1, y1, color) =>
    loft(out, slot, [ring(rx0, rz0, y0), ring(rx1, rz1, y1)], color, { cap: false });

  // The south pavement is lower than the concourse datum. Keep continuous footing below it.
  const footing = ring(109.55, 111.01, 0).map(([x, , z]) => [
    x,
    -2.1 * Math.min(1, Math.max(0, (-z - 32) / 45)),
    z,
  ]);
  loft(out, 'paving', [footing, ring(109.55, 111.01, 5.8)], pav, { cap: false });
  shell('wall', 107.42, 108.72, 5.72, 107.42, 108.72, 13.07, concrete);
  shell('paving', 109.12, 110.32, 12.98, 109.12, 110.32, 14.96, warm);
  shell('wall', 103.23, 107.2, 14.92, 106.83, 108.06, 26.44, concrete);
  shell('paving', 108.65, 109.67, 26.37, 108.65, 109.67, 28.79, warm);
  shell('wall', 102.7, 104.03, 28.72, 101.9, 104.03, 37.07, shadow);
  shell('trim', 103.3, 104.5, 36.53, 103.3, 104.5, 37.26, steel);
  shell('paving', 109.55, 111.01, 5.8, 107.42, 108.72, 5.8, pav);
  shell('wall', 107.42, 108.72, 13.07, 109.12, 110.32, 12.98, concrete);
  shell('paving', 109.12, 110.32, 14.96, 103.23, 107.2, 14.96, warm);
  shell('wall', 106.83, 108.06, 26.44, 108.65, 109.67, 26.37, concrete);
  shell('paving', 108.65, 109.67, 28.79, 102.7, 104.03, 28.79, warm);
  fan(out, 'wall', ring(103.28, 104.48, 37.23), shadow);
  shell('trim', 100.8, 103.6, 35.7, 99.2, 102.8, 43.0, steel);

  for (let i = 0; i < options.bays; i++) {
    const a = (-2 * Math.PI * i) / options.bays;
    const x = 107.6 * Math.cos(a);
    const z = stadiumCenter + 108.9 * Math.sin(a);
    const F = facade([x, z], [Math.sin(a), -Math.cos(a)]);
    const pitch = (2 * Math.PI * 106) / options.bays;
    const width = pitch * (i % 3 === 2 ? 0.34 : 0.63);
    fbox(out, 'glass', F, -width / 2, width / 2, 6.54, 10.67, -0.32, 0.53, i % 2 ? glass : lower);
    if (options.fans) {
      const bay = facade(
        [102.96 * Math.cos(a), stadiumCenter + 106.6 * Math.sin(a)],
        [Math.sin(a), -Math.cos(a)],
      );
      fbox(out, 'wall', F, -0.55, 0.55, 1.28, 13.55, 0.23, 1.146, warm);
      fbox(out, 'glass', bay, -width * 0.37, width * 0.37, 18.1, 21.4, 0.98, 2.45, lightGlass);
      fbox(out, 'wall', bay, -0.69, 0.69, 14.66, 27.46, 0.24, 4.31, shadow);
    }
  }
}

function hotel(out, options) {
  const west = -53.2;
  const east = 54.3;
  const north = 102.63;
  abox(out, 'wall', [west - 5.1, 5.1, 78.62], [east + 3.4, 22.2, north], concrete);
  abox(out, 'wall', [west, 22.07, 82.8], [east, 43.63, north - 1.43], warm);
  abox(out, 'wall', [west - 0.4, 43.45, 82.66], [east + 0.4, 44.51, north - 1.22], warm);
  abox(out, 'paving', [-58.4, 4.8, 89.14], [57.0, 6.24, north + 0.6], pav);
  abox(out, 'trim', [-31.0, 11.86, north - 2.2], [29.0, 13.06, north + 1.12], steel);
  const front = facade([west, north - 1.44], [1, 0]);
  const pitch = (east - west) / options.rooms;
  for (const y of [23.92, 28.42, 33.07, 37.78]) {
    for (let col = 0; col < options.rooms; col++) {
      const x = (col + 0.52) * pitch;
      fbox(
        out,
        'glass',
        front,
        x - pitch * 0.339,
        x + pitch * 0.339,
        y,
        y + 2.92,
        0.04,
        0.075,
        col % 3 === 0 ? lightGlass : glass,
      );
    }
  }
  const lobby = facade([west, north + 0.01], [1, 0]);
  for (let i = 0; i < options.rooms; i++) {
    const u = (i + 0.51) * pitch;
    fbox(out, 'glass', lobby, u - pitch * 0.35, u + pitch * 0.35, 6.22, 11.6, 0.015, 0.062, glass);
  }
}

const panels = [
  { back: -113.4, front: -55.7, step: -1.43 },
  { back: -55.37, front: -8.45, step: 0 },
  { back: -8.06, front: 38.41, step: -0.63 },
  { back: 38.81, front: 97.38, step: -1.24 },
];

function roofSection(out, panel, panelIndex, options) {
  function P(z, across, drop = 0) {
    const shoulder = Math.min(1, Math.max(0, Math.abs(z + 8) - 33.8) / 72.15);
    const cap = Math.sqrt(1 - shoulder * shoulder);
    const width = Math.max(0.98, 101.9 * cap);
    const camber = Math.pow(Math.max(0, Math.cos((Math.PI * across) / 2)), 0.89);
    return [width * across, 38.65 + 47.35 * camber * cap + panel.step - drop, z];
  }
  const { back, front } = panel;
  const z = (i) => back + ((front - back) * i) / options.roofRows;
  const u = (i) => -1 + (2 * i) / options.roofSides;
  for (let row = 0; row < options.roofRows; row++) {
    const z0 = z(row);
    const z1 = z(row + 1);
    for (let col = 0; col < options.roofSides; col++) {
      const u0 = u(col);
      const u1 = u(col + 1);
      const c = row % 4 === 3 && options.fans ? ice : roofColors[panelIndex];
      quad4(out, 'roof', P(z0, u1), P(z0, u0), P(z1, u0), P(z1, u1), c);
    }
    const eave = (station, side) => {
      const [x, , z] = P(station, side);
      return [x, 34.6, z];
    };
    quad4(out, 'trim', eave(z0, -1), eave(z1, -1), P(z1, -1), P(z0, -1), steel);
    quad4(out, 'trim', eave(z1, 1), eave(z0, 1), P(z0, 1), P(z1, 1), steel);
  }
  for (let col = 0; col < options.roofSides; col++) {
    const u0 = u(col);
    const u1 = u(col + 1);
    quad4(out, 'trim', P(back, u1, 1.81), P(back, u0, 1.81), P(back, u0), P(back, u1), steel);
    quad4(out, 'trim', P(front, u0, 1.81), P(front, u1, 1.81), P(front, u1), P(front, u0), steel);
  }
}

function build(out, options) {
  bowl(out, options);
  hotel(out, options);
  for (const [index, panel] of panels.entries()) roofSection(out, panel, index, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
