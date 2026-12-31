// Mama Kannon: Mama Kannon temple (Ryuonji) in Komaki: a tiled roofed gate with a hung curtain in a white street wall, a main hall under a big grey hip-and-gable roof, lower ranges and a tall stone pagoda in the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mama_kannon',
  title: 'Mama Kannon',
  anchor: [136.90934148,35.29494485],
  heading: 8.13010235,
  description: 'Mama Kannon temple (Ryuonji) in Komaki: a tiled roofed gate with a hung curtain in a white street wall, a main hall under a big grey hip-and-gable roof, lower ranges and a tall stone pagoda in the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e8e2d4', trim: '4a3426', roof: '6b7076', base: '9a948a', glass: '3a332c', door: '5a3a26', wall2: '5c4030' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [10,-12.5,16,13,0] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.2 },
      base: { h: 0.8, out: 0.6 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 36, over: 2, gablet: 0.45 }
    },
    {
      of: { rect: [-10.5,-7,10,16,0] },
      h: 3.4,
      floors: 1,
      y: 0.02,
      face: { style: 'shoji', bay: 2.4 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 28, over: 0.9, dir: 90 }
    },
    {
      of: { rect: [-13,9,11,13,0] },
      h: 3.2,
      floors: 1,
      y: 0.02,
      face: { style: 'shoji', bay: 2.4 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, over: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [-13,0,19.6], size: [0.42,4,0.42], color: '4a3426' },
    { t: 'box', at: [-8,0,19.6], size: [0.42,4,0.42], color: '4a3426' },
    { t: 'box', at: [-13,0,22], size: [0.42,4,0.42], color: '4a3426' },
    { t: 'box', at: [-8,0,22], size: [0.42,4,0.42], color: '4a3426' },
    { t: 'box', at: [-10.5,3.4,20.8], size: [5.8,0.6,3], color: '4a3426' },
    { t: 'prism', of: { rect: [-10.5,20.8,8,5,0] }, h: 1.1, y: 4.05, inset: 1.4, slot: 'roof' },
    { t: 'prism', of: { rect: [-10.5,20.8,5.2,2.2,0] }, h: 1, y: 5.2, inset: 0.8, slot: 'roof' },
    { t: 'ridge', at: [-10.5,20.8], w: 5, y: 6.2, h: 0.5, tail: 0.4, color: '565b60' },
    { t: 'box', at: [-10.5,2.4,22.3], size: [4.4,1,0.1], color: 'eeeae2' },
    { t: 'box', at: [-12,2.7,22.4], size: [0.4,0.4,0.06], color: 'a0302a' },
    { t: 'box', at: [-11,2.7,22.4], size: [0.4,0.4,0.06], color: 'a0302a' },
    { t: 'box', at: [-10,2.7,22.4], size: [0.4,0.4,0.06], color: 'a0302a' },
    { t: 'box', at: [-9,2.7,22.4], size: [0.4,0.4,0.06], color: 'a0302a' },
    { t: 'wall', path: [[-21.4,20.2],[-13.6,21]], thick: 0.4, h: 2.4, color: 'e8e2d4' },
    { t: 'wall', path: [[-7.4,21.4],[-2,22]], thick: 0.4, h: 2.4, color: 'e8e2d4' },
    { t: 'box', at: [-14,0,22.6], size: [0.6,3,0.6], color: 'b8b2a6' },
    { t: 'box', at: [-7,0,22.6], size: [0.6,3,0.6], color: 'b8b2a6' },
    { t: 'relief', mass: 0, edge: 0, y: 2.7, w: 8, h: 0.7, d: 1, color: '2a4a8a' },
    { t: 'steps', mass: 0, edge: 0, n: 4, w: 6, h: 0.8, out: 2 },
    {
      t: 'turned',
      at: [5,4],
      layers: [[0,1.8],[1,1.7],[1.05,1],[2,0.9],[2.05,1],[2.25,0.95],[2.3,0.45],[2.54,0.4],[2.55,0.95],[2.75,0.8999999999999999],[2.8,0.45],[3.04,0.4],[3.05,0.9],[3.25,0.85],[3.3,0.45],[3.54,0.4],[3.55,0.85],[3.75,0.7999999999999999],[3.8,0.45],[4.04,0.4],[4.05,0.8],[4.25,0.75],[4.3,0.45],[4.54,0.4],[4.55,0.75],[4.75,0.7],[4.8,0.45],[5.04,0.4],[5.05,0.7],[5.25,0.6499999999999999],[5.3,0.45],[5.54,0.4],[5.55,0.6499999999999999],[5.75,0.5999999999999999],[5.8,0.45],[6.04,0.4],[6.05,0.6],[6.25,0.5499999999999999],[6.3,0.45],[6.54,0.4],[6.55,0.55],[6.75,0.49999999999999994],[6.8,0.45],[7.04,0.4],[7.1,0.15],[8.4,0.08]],
      color: 'a9a49a'
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
