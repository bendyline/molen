import {
  abox,
  quad4 as outwardQuad,
  tri as outwardTriangle,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['frame'];

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.77 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
};

const stone = rgb('a5a295');
const aluminum = rgb('c8c4b5');
const sand = rgb('c3b5a0');
const shadow = rgb('95998d');
const cream = rgb('d8cbb5');
const roofSteel = ['adb0aa', 'b8bdb6', 'aeb4ae', 'a3aaa6'].map(rgb);
const glass = ['598085', '61868c', '586f75', '66868b'].map(rgb);
const access = rgb('686e68');
const halls = [
  { start: -365, end: -145.544, back: -96, front: 59.448, wall: 23.8, ridge: 29.2 },
  { start: -145.544, end: 19, back: -90, front: 58.2, wall: 22.3, ridge: 28.3 },
  { start: 19, end: 177, back: -86, front: 45, wall: 24.4, ridge: 30.4 },
  { start: 177, end: 354, back: -80.1, front: 51.2, wall: 21.1, ridge: 28.6 },
];

const sitePoint = ([x, y, z]) => [-x, y, z];
const quad4 = (out, slot, a, b, c, d, color) =>
  outwardQuad(out, slot, sitePoint(a), sitePoint(d), sitePoint(c), sitePoint(b), color);
const tri = (out, slot, a, b, c, color) =>
  outwardTriangle(out, slot, sitePoint(a), sitePoint(c), sitePoint(b), color);

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, paint) =>
    abox(out, slot, sitePoint([x1, y0, z0]), sitePoint([x0, y1, z1]), paint);
  for (const [i, h] of halls.entries()) {
    const { start, end, back, front, wall, ridge } = h;
    const z = (back + front) / 2;
    box('base', start - 0.14, 0, back - 0.8, end + 0.14, 0.63, front + 0.17, stone);
    box('wall', start, 0.61, back, end, wall, front, i % 2 ? sand : aluminum);
    box('frame', start, wall - 1.13, back - 0.13, end, wall, front + 0.13, cream);
    const lowBack = [start, wall, back - 0.34],
      highBack = [end, wall, back - 0.34];
    const lowRidge = [start, ridge, z],
      highRidge = [end, ridge, z];
    const lowFront = [start, wall, front + 0.23],
      highFront = [end, wall, front + 0.23];
    quad4(out, 'roof', lowBack, lowRidge, highRidge, highBack, roofSteel[i]);
    quad4(
      out,
      'roof',
      lowRidge,
      lowFront,
      highFront,
      highRidge,
      roofSteel[(i + 1) % roofSteel.length],
    );
    tri(out, 'wall', lowBack, lowFront, lowRidge, cream);
    tri(out, 'wall', highBack, highRidge, highFront, cream);
    if (detail === 0) continue;
    for (const y of [5.73, 13.26]) {
      box('frame', start, y, back - 0.15, end, y + 0.33, back + 0.03, shadow);
      box('frame', start, y, front - 0.03, end, y + 0.25, front + 0.19, shadow);
    }
    const bayCount = detail === 1 ? 8 : 13;
    const pitch = (end - start) / bayCount;
    for (let bay = 0; bay < bayCount; bay++) {
      const x = start + bay * pitch + 1.95;
      box('wall', x, 0.65, back - 0.61, x + 6.8, 6.3, back + 0.1, cream);
      box('frame', x + 0.28, 0.91, back - 0.66, x + 6.52, 5.43, back - 0.6, access);
      if (detail > 0) {
        const left = [x, ridge + 0.06, z],
          right = [x + 0.43, ridge + 0.06, z];
        quad4(
          out,
          'roof',
          left,
          [x, wall + 0.08, front + 0.21],
          [x + 0.43, wall + 0.08, front + 0.21],
          right,
          roofSteel[(i + 2) % 4],
        );
        quad4(
          out,
          'roof',
          [x, wall + 0.08, back - 0.3],
          left,
          right,
          [x + 0.43, wall + 0.08, back - 0.3],
          roofSteel[(i + 2) % 4],
        );
      }
    }
  }
  box('wall', -305, 0.63, 44, 309, 11.74, 69, sand);
  box('roof', -306, 11.65, 44, 310, 12.71, 71, roofSteel[0]);
  box('glass', -299, 2.45, 67.6, 296, 8.66, 69.05, glass[0]);
  box('frame', -302, 8.25, 67.4, 303, 9.12, 69.29, cream);
  for (let x = -295; x <= 293; x += detail === 0 ? 52 : detail === 1 ? 26 : 12.9) {
    box('wall', x, 0.65, 68.8, x + 1.3, 11.64, 70.3, cream);
  }
  for (const lobby of [
    { start: -354, end: -242, z0: 49, z1: 91, peak: 28.7, eave: 16.8 },
    { start: 231, end: 349, z0: 43, z1: 90, peak: 25.9, eave: 15.85 },
  ]) {
    const { start, end, z0, z1, peak, eave } = lobby;
    const height = (u) => eave + Math.sin(u * Math.PI) * (peak - eave);
    const glassBase = eave - 0.12;
    const steps = detail === 0 ? 6 : detail === 1 ? 10 : 17;
    box('base', start - 2, 0, z0 - 1, end + 2, 0.75, z1 + 7, stone);
    box('wall', start, 0.74, z0, end, 9.4, z1 - 9, sand);
    box('glass', start, 0.74, z0 + 12, end, glassBase, z1, glass[0]);
    box('frame', start, 0.76, z1 - 0.16, end, 2.8, z1 + 0.16, shadow);
    box('frame', start, 8.1, z1 - 0.16, end, 8.58, z1 + 0.17, cream);
    for (let j = 0; j < steps; j++) {
      const u = j / steps,
        v = (j + 1) / steps;
      const x0 = start + (end - start) * u,
        x1 = start + (end - start) * v;
      const a = [x0, height(u), z1],
        b = [x1, height(v), z1];
      const aRear = [x0, height(u) - 2.5, z0],
        bRear = [x1, height(v) - 2.5, z0];
      quad4(out, 'roof', aRear, a, b, bRear, roofSteel[j % 2]);
      quad4(out, 'glass', [x0, glassBase, z1], [x1, glassBase, z1], b, a, glass[j % glass.length]);
      quad4(out, 'roof', a, b, [x1, height(v) + 0.8, z1], [x0, height(u) + 0.8, z1], aluminum);
      box('frame', x0, 0.75, z1 - 0.19, x0 + 0.21, height(u), z1 + 0.15, cream);
    }
    box('wall', start, 0.73, z0, start + 1.07, eave, z1, cream);
    box('wall', end - 1.07, 0.73, z0, end, eave, z1, cream);
    box('roof', start - 2.3, 8.1, z1 - 0.32, end + 2.3, 9.22, z1 + 8.6, roofSteel[1]);
    for (const u of [0.07, 0.28, 0.52, 0.75, 0.93]) {
      const x = start + (end - start) * u;
      box('frame', x - 0.36, 0.75, z1 + 6.54, x + 0.36, 8.34, z1 + 7.25, cream);
    }
  }
  box('base', -160, 0, 69, -84, 0.45, 100, stone);
  box('glass', -153, 0.45, 64, -93, 11.3, 86, glass[2]);
  box('roof', -155, 11.12, 65, -92, 12.34, 87, roofSteel[1]);
  box('wall', -155, 0.42, 85.7, -150, 11.16, 87.4, cream);
  box('wall', -96, 0.42, 85.7, -92, 11.16, 87.4, cream);
  box('base', 220, 0, -105, 290, 0.63, -78, stone);
  box('glass', 223, 0.62, -103, 287, 9.87, -77, glass[1]);
  box('roof', 221, 9.73, -104, 289, 11.1, -77, roofSteel[0]);
  if (detail === 0) return;
  for (const x of [-294, -223, -81, 38, 114, 213, 298]) {
    box('roof', x, 27, -37, x + 11, 29.53, -27, shadow);
  }
}
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildMaster = layered((out) => make(out, 2), { over: LAYERS });
