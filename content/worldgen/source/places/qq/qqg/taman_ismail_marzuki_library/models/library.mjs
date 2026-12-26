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
const screen = rgb('2b2b2e');
const glass = ['3a3b3f', '403f43', '3b3f46', '44454a'].map(rgb);
const recessedGlass = rgb('566164');
const ribbonGlass = rgb('6f8790');
const canopyGlass = rgb('a9b8bb');
const rail = rgb('b9bdbd');
const grass = [rgb('657852'), rgb('73835c')];
const west = -101;
const east = 101;
const near = 6.68;
const far = -6.68;
const beltLow = 9.6;
const beltHigh = 20.6;
// Glass ribbon between the concrete band and the lower edge of the dark mesh.
const ribbonHigh = 11.4;
const court = -43; // the open terrace runs from the southwest end to here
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

/** Clear canopy on thin rails round the terrace corner. */
function glassCanopy(out, detail) {
  const [x0, x1, z0, z1, y] = [west - 2.6, -86, 4.4, near + 2.5, 6.95];
  abox(out, 'glazing', [x0, y, z0], [x1, y + 0.05, z1], canopyGlass);
  for (const z of [z0, z1 - 0.1])
    abox(out, 'screen', [x0, y - 0.13, z], [x1, y - 0.03, z + 0.1], rail);
  const step = detail === 'closeup' ? 1.45 : 2.9;
  for (let x = x0; x < x1; x += step)
    abox(out, 'screen', [x, y - 0.1, z0], [x + 0.07, y - 0.02, z1], rail);
}

function groundFloor(out, detail) {
  abox(out, 'ground', [west, 0, far], [east, 0.4, near], walkway);
  abox(out, 'concrete', [west, 0.4, far], [west + 9, 4.05, -3.15], concrete);
  abox(out, 'concrete', [west + 9, 0.4, far], [court, 8.4, -3.15], concrete);
  abox(out, 'concrete', [court, 0.4, far], [east, beltLow, -3.15], concrete);
  abox(out, 'concrete', [-43, 0.4, -3.15], [east, beltLow, 5.8], concrete);
  // Southwest end: a plain wall carries an open terrace with coupled columns under a deep band.
  abox(out, 'concrete', [west, 0.4, -3.15], [court, 4.05, near], concrete);
  abox(out, 'concrete', [west, 4.05, near - 0.28], [court, 5.05, near], paleConcrete);
  abox(out, 'concrete', [west, 4.05, -1.4], [west + 0.28, 5.05, near - 0.28], paleConcrete);
  abox(out, 'concrete', [west, 8.4, far], [court, beltLow, near], paleConcrete);
  const pitch = detail === 'skyline' ? 16.8 : 8.4;
  for (let x = west + 0.75; x < court - 1; x += pitch) {
    abox(out, 'concrete', [x, 4.05, 5.05], [x + 1.15, 8.4, 6.2], concrete);
    if (detail === 'skyline') continue;
    abox(out, 'concrete', [x, 4.05, 2.55], [x + 1.15, 8.4, 3.7], concrete);
    abox(out, 'concrete', [x + 0.2, 7.1, 3.7], [x + 0.95, 7.5, 5.05], concrete);
  }
  if (detail !== 'skyline') {
    // Second pair at the rear corner, seen beside the stair, and the low opening of the drive.
    for (const z of [-6.2, -3.9])
      abox(out, 'concrete', [west + 0.05, 0.4, z], [west + 1.2, 8.4, z + 1.15], concrete);
    wallPanel(out, -88, -71, 0.9, 3.1, near + 0.03, screen);
    glassCanopy(out, detail);
  }
  if (detail === 'skyline') return;
  for (const y of [1.2, 4.4, 7.64]) {
    for (let x = -96; x < 93; x += 6.6) {
      wallPanel(out, x, x + 5.7, y, y + 1.35, far - 0.016, recessedGlass);
      if (x > court) wallPanel(out, x, Math.min(x + 5.7, east - 0.2), y, y + 1.37, 5.83, recessedGlass, true);
    }
  }
}

function libraryScreen(out, detail) {
  abox(out, 'concrete', [west, beltLow, far], [east, beltHigh, near - 0.23], concrete);
  // Underside of the mesh, which hangs a little in front of the glass.
  abox(out, 'screen', [west, ribbonHigh - 0.12, near - 0.22], [east, ribbonHigh, near + 0.05], screen);
  const meshCount = { skyline: 20, district: 39, street: 72, closeup: 140 }[detail];
  for (let i = 0; i < meshCount; i++) {
    const left = west + ((east - west) * i) / meshCount;
    const right = west + ((east - west) * (i + 1)) / meshCount;
    const bottom = ribbonHigh;
    wallPanel(out, left, right, beltLow + 0.02, bottom, near - 0.2, ribbonGlass);
    wallPanel(out, left, right, bottom, beltHigh, near, glass[i % glass.length]);
    if (detail !== 'skyline') {
      const width = detail === 'closeup' ? 0.065 : 0.11;
      abox(out, 'screen', [left, bottom - 0.2, near + 0.068],
        [left + width, beltHigh + 0.22, near + 0.205], screen);
      abox(out, 'screen', [left, beltLow, near - 0.23], [left + 0.1, bottom, near - 0.08], screen);
    }
  }
  for (const side of [-1, 1]) {
    const x = side * (east + (side < 0 ? 0.32 : 0.018));
    const count = detail === 'skyline' ? 1 : detail === 'closeup' ? 11 : 7;
    // At the southwest end the mesh is cut on a slant and hangs over the band at the rear corner.
    const lower = (z) =>
      side < 0 ? 8.55 + ((z - far) / (near - far)) * (ribbonHigh + 0.35 - 8.55) : ribbonHigh;
    if (side < 0) {
      const g = west - 0.012;
      quad(out, 'glazing', [g, beltLow, far], [g, beltLow, near - 0.23], [g, ribbonHigh + 0.4, near - 0.23],
        [g, beltLow + 0.2, far], ribbonGlass);
    }
    for (let i = 0; i < count; i++) {
      const start = near + ((far - near) * i) / count;
      const end = near + ((far - near) * (i + 1)) / count;
      const a = [x, lower(start), start];
      const b = [x, lower(end), end];
      const c = [x, beltHigh, end];
      const d = [x, beltHigh, start];
      if (side < 0) quad(out, 'glazing', b, a, d, c, glass[i % glass.length]);
      else quad(out, 'glazing', a, b, c, d, glass[i % glass.length]);
      if (i > 0) {
        abox(out, 'screen', [x - 0.1, lower(start), start - 0.05],
          [x + 0.1, beltHigh + 0.14, start + 0.05], screen);
      }
    }
  }
  if (detail === 'skyline') return;
  for (const y of [ribbonHigh + 1.55, ribbonHigh + 3.7, ribbonHigh + 6.4, beltHigh]) {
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
