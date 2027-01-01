// Mont Sainte-Odile Abbey: The convent on Mont Sainte-Odile: red Vosges sandstone ranges with steep slate roofs and dormers, the church, and a slender turret carrying the statue of Saint Odile.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mont_sainte_odile_abbey',
  title: 'Mont Sainte-Odile Abbey',
  anchor: [7.4050337,48.4375622],
  heading: 124,
  description: 'The convent on Mont Sainte-Odile: red Vosges sandstone ranges with steep slate roofs and dormers, the church, and a slender turret carrying the statue of Saint Odile.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -55.6,
    z: -21.9,
    step: 6,
    nx: 13,
    h: [-10,-9.2,-8.6,-8,-7.3,-6.5,-5.9,-5.2,-4.5,-3.8,-3.2,-2.5,-1.9,-8.7,-8.1,-7.5,-6.8,-6.1,-5.4,-4.7,-4,-3.3,-2.6,-1.9,-1.1,-0.5,-8,-7.3,-6.6,-5.9,-5.2,-4.4,-3.6,-2.9,-2.1,-1.4,-0.7,-0.1,0.6,-7.3,-6.6,-5.9,-5.2,-4.4,-3.6,-2.8,-1.9,-1.1,-0.5,0.1,0.7,1.5,-6.8,-6.1,-5.4,-4.6,-3.8,-2.9,-2,-1.2,-0.6,0,0.7,1.4,2,-6.6,-5.8,-5.1,-4.3,-3.4,-2.4,-1.6,-1,-0.3,0.4,0.9,1.6,2.4,-6.4,-5.7,-4.9,-4,-3.1,-2.4,-1.6,-0.8,-0.2,0.3,0.9,1.7,2.3,-6.4,-5.7,-4.8,-4,-3.2,-2.4,-1.6,-1,-0.5,0,0.6,1.2,1.8,-6.6,-5.7,-5,-4.1,-3.3,-2.6,-2,-1.4,-0.8,-0.4,0,0.5,1.2,-6.9,-6,-5.1,-4.3,-3.6,-2.9,-2.3,-1.8,-1.3,-0.9,-0.5,-0.2,0.1]
  }
};

const design = {
  tone: { wall: 'ac7560', trim: 'c99a82', roof: '565d66', base: '8f6150', glass: '333b46', door: '4a2f22' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.6,2,13.6,29,0] },
      h: 11,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.3, h: 0.45 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.35, verge: 'coped' }
    },
    {
      of: { apse: [0.6,-12.4,5.2,270,8,1] },
      y: 0.02,
      h: 10,
      floors: 1,
      face: { style: 'romanesque', bay: 3, w: 1, h: 0.45 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4 }
    },
    {
      of: { rect: [0.6,-6,8,8,0] },
      y: 0.03,
      h: 20,
      floors: [11,4,5],
      face: { style: 'romanesque', bay: 3, w: 1.1, h: 0.55, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 9, finial: 'cross' }
    },
    {
      of: { ring: [[-48,6],[-36,4],[-7,0],[-7,-9],[-22,-8],[-48,-4]] },
      h: 11,
      floors: 3,
      face: { bay: 3.4, w: 1.2, h: 0.55, lights: [2,3], surround: 'flat', head: 'flat', trim: 'c99a82', frame: 'e8e2d6' },
      base: { h: 1 },
      cornice: 'eaves',
      corniceColor: 'c99a82',
      roof: { type: 'gable', pitch: 44, over: 0.35, dir: 0, verge: 'coped' }
    },
    {
      of: { ring: [[-51,2],[-37,3],[-33,20],[-47,23]] },
      h: 11,
      floors: 3,
      face: { bay: 3.4, w: 1.2, h: 0.55, lights: [2,3], surround: 'flat', head: 'flat', trim: 'c99a82', frame: 'e8e2d6' },
      base: { h: 1 },
      cornice: 'eaves',
      corniceColor: 'c99a82',
      roof: { type: 'gable', pitch: 44, over: 0.35, dir: 100, verge: 'coped' }
    },
    {
      of: { rect: [-15,-12,14,8,0] },
      y: 0.02,
      h: 7,
      floors: 2,
      face: { bay: 3.4, w: 1.2, h: 0.55, lights: [2,3], surround: 'flat', head: 'flat', trim: 'c99a82', frame: 'e8e2d6' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 40, over: 0.3 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 3, edge: 1, bay: 4.2, w: 1.2, h: 1.5, roof: 'round' },
    { t: 'dormers', mass: 3, edge: 4, bay: 4.2, w: 1.2, h: 1.5, roof: 'round' },
    { t: 'dormers', mass: 4, edge: 1, bay: 4.2, w: 1.2, h: 1.5, roof: 'round' },
    { t: 'dormers', mass: 4, edge: 3, bay: 4.2, w: 1.2, h: 1.5, roof: 'round' },
    { t: 'rose', mass: 0, edge: 0, y: 11.5, r: 1.3, petals: 8 },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4, head: 'round', surround: 'arch' },
    {
      t: 'tower',
      at: [-27,11],
      w: 3.6,
      n: 8,
      h: 22,
      stages: [3,1],
      belfry: { n: 1, w: 0.7, h: 0.55, head: 'round' },
      top: 'dome',
      topH: 1.6,
      topColor: '565d66'
    },
    { t: 'statue', at: [-27,11], y: 23.4, h: 3.6, color: '4d544c' },
    { t: 'chimneys', at: [[-40,-1,17,1,1],[-20,-2,17,1,1],[-42,14,17,1,1]], color: '8f6150' }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
