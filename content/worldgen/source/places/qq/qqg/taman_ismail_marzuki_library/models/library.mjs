/** Exterior of the long Gedung Ali Sadikin slab and its shaded arts-campus galleries. */
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  screen: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.1 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.13 },
  lawn: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
};

const concrete = rgb('b1b1aa');
const paleConcrete = rgb('c0beb5');
const walkway = rgb('9b9b94');
const roof = rgb('9b9b92');
const screen = rgb('292d31');
const glass = ['343d43', '394349', '39414a', '3d474e'].map(rgb);
const recessedGlass = rgb('566164');
const grass = [rgb('657852'), rgb('73835c')];
const west = -101;
const east = 101;
const near = 6.68;
const far = -6.68;
const beltLow = 9.6;
const beltHigh = 21.65;
const terraceHeights = [
  [-101, 24.1],
  [-79, 26.0],
  [-68, 29.7],
  [-56, 33.2],
  [-43, 36.7],
  [-31, 40.3],
  [-20, 43.8],
  [-9, 47.3],
  [3, 50.8],
];

function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}

function wallPanel(out, x0, x1, y0, y1, z, tint, front = z > 0) {
  const a = [x0, y0, z];
  const b = [x1, y0, z];
  const c = [x1, y1, z];
  const d = [x0, y1, z];
  if (front) quad(out, 'glazing', a, b, c, d, tint);
  else quad(out, 'glazing', b, a, d, c, tint);
}

function groundFloor(out, detail) {
  abox(out, 'ground', [west, 0, far], [east, 0.4, near], walkway);
  abox(out, 'concrete', [west, 0.4, far], [east, beltLow, -3.15], concrete);
  abox(out, 'concrete', [-43, 0.4, -3.15], [east, beltLow, 5.8], concrete);
  // The low southwest end has two accessible open terraces under the dark screened wall.
  for (const y of [3.12, 6.48, 9.2]) {
    abox(out, 'concrete', [west, y - 0.4, -3.2], [-43, y, near], concrete);
    abox(out, 'concrete', [west, y, 6.17], [-43, y + 0.72, near], paleConcrete);
  }
  const pitch = detail === 'skyline' ? 15 : 7.5;
  for (let x = -100.3; x < -44; x += pitch) {
    abox(out, 'concrete', [x, 0.4, 4.95], [x + 0.65, 9.2, 5.68], concrete);
  }
  if (detail === 'skyline') return;
  for (const y of [1.2, 4.4, 7.64]) {
    for (let x = -96; x < 93; x += 6.6) {
      wallPanel(out, x, x + 5.7, y, y + 1.35, far - 0.016, recessedGlass);
      const front = x < -43 ? -3.135 : 5.815;
      wallPanel(out, x, Math.min(x + 5.7, east - 0.2), y, y + 1.37, front, recessedGlass, true);
    }
  }
}

function libraryScreen(out, detail) {
  abox(out, 'concrete', [west, beltLow, far], [east, beltHigh, near - 0.23], concrete);
  const meshCount = { skyline: 20, district: 39, street: 72, closeup: 140 }[detail];
  for (let i = 0; i < meshCount; i++) {
    const left = west + ((east - west) * i) / meshCount;
    const right = west + ((east - west) * (i + 1)) / meshCount;
    const bottom = beltLow + (i % 12 === 4 ? 0.65 : 0.22);
    wallPanel(out, left, right, bottom, beltHigh, near, glass[i % glass.length]);
    if (detail !== 'skyline') {
      const width = detail === 'closeup' ? 0.065 : 0.11;
      abox(out, 'screen', [left, bottom - 0.2, near + 0.068],
        [left + width, beltHigh + 0.22, near + 0.205], screen);
    }
  }
  for (const side of [-1, 1]) {
    const x = side * (east + 0.018);
    const count = detail === 'skyline' ? 1 : 7;
    for (let i = 0; i < count; i++) {
      const start = near + ((far - near) * i) / count;
      const end = near + ((far - near) * (i + 1)) / count;
      const a = [x, beltLow + 0.7, start];
      const b = [x, beltLow + 1.05, end];
      const c = [x, beltHigh, end];
      const d = [x, beltHigh, start];
      if (side < 0) quad(out, 'glazing', b, a, d, c, glass[i % glass.length]);
      else quad(out, 'glazing', a, b, c, d, glass[i % glass.length]);
      if (i > 0) {
        abox(out, 'screen', [x - 0.1, beltLow + 0.63, start - 0.05],
          [x + 0.1, beltHigh + 0.14, start + 0.05], screen);
      }
    }
  }
  if (detail === 'skyline') return;
  for (const y of [beltLow - 0.02, beltLow + 3.64, beltLow + 7.66, beltHigh]) {
    abox(out, 'screen', [west, y, near + 0.026], [east, y + 0.105, near + 0.11], screen);
  }
}

function terraces(out, detail) {
  for (const [i, [start, high]] of terraceHeights.entries()) {
    const end = terraceHeights[i + 1]?.[0] ?? east;
    abox(out, 'concrete', [start, beltHigh, far], [end, high, near - 0.15], paleConcrete);
    const planted = i > 0 && i < terraceHeights.length - 1;
    abox(out, planted ? 'lawn' : 'roof', [start + 0.42, high, far + 0.44],
      [end - 0.24, high + 0.07, near - 0.62], planted ? grass[i % grass.length] : roof);
    for (const z of [far, near - 0.18]) {
      abox(out, 'concrete', [start, high - 0.32, z - 0.11], [end, high + 0.12, z + 0.15], concrete);
    }
    const pitch = detail === 'skyline' ? 12.2 : detail === 'district' ? 5.4 : 2.85;
    for (let x = start + 0.65; x + pitch * 0.5 < end - 0.2; x += pitch) {
      const phase = Math.round((x - start) / pitch) % 4;
      for (let y = beltHigh + 2.25; y + 2.1 < high - 0.45; y += 3.68) {
        const left = x + phase * 0.17;
        const right = left + (detail === 'skyline' ? 1.1 : 0.8 + (phase % 2) * 0.36);
        wallPanel(out, left, right, y, y + 2.1, near - 0.134, recessedGlass);
        if (detail !== 'skyline') wallPanel(out, left, right, y + 0.2, y + 2.18, far - 0.016, recessedGlass);
      }
    }
  }
}

function build(out, detail) {
  groundFloor(out, detail);
  libraryScreen(out, detail);
  terraces(out, detail);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
