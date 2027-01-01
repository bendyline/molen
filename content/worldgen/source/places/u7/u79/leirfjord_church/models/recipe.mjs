// Leirfjord Church: Leirfjord Church: a pale cream timber cross church with steep gables, pointed windows, a gabled porch with a red double door and a slim dark green spire over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leirfjord_church',
  title: 'Leirfjord Church',
  anchor: [12.93780553,66.06215284],
  heading: 108.43494882,
  description: 'Leirfjord Church: a pale cream timber cross church with steep gables, pointed windows, a gabled porch with a red double door and a slim dark green spire over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd8c49a', trim: 'efe3c4', roof: '77736d', base: '8a857c', glass: '39434c', door: '8c2a26' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-10.41,-7.41],[-3.15,-12.39],[9.68,6.34],[2.42,11.31]] },
      h: 6.2,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.1, h: 0.62, sillAt: 0.2, lights: [2,3], surround: 'hood', trim: 'efe3c4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.45, verge: 'board', dir: 55.6 }
    },
    {
      of: { ring: [[-11.42,2.97],[6.9,-9.57],[11.42,-2.97],[-6.9,9.57]] },
      h: 5.6,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.1, h: 0.62, sillAt: 0.2, lights: [2,3], surround: 'hood', trim: 'efe3c4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.45, verge: 'board', dir: -34.4 }
    },
    {
      of: { ring: [[-7.75,-3.18],[-8.37,0.16],[-3.18,7.75],[0.16,8.37],[7.75,3.18],[8.37,-0.16],[3.18,-7.75],[-0.16,-8.37]] },
      h: 4.2,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.1, h: 0.55, sillAt: 0.2, lights: [2,3], surround: 'hood', trim: 'efe3c4' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { ring: [[3.9,10.3],[8.03,7.47],[10.23,10.69],[6.1,13.51]] },
      h: 3.4,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.1, h: 0.62, sillAt: 0.2, lights: [2,3], surround: 'hood', trim: 'efe3c4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.45, verge: 'board', dir: 55.6 },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank', "3": 'blank' }
    },
    {
      of: { ring: [[-11.34,-10.9],[-6.06,-14.51],[-4.14,-11.71],[-9.42,-8.09]] },
      h: 3.6,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.1, h: 0.62, sillAt: 0.2, lights: [2,3], surround: 'hood', trim: 'efe3c4' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.45, verge: 'board', dir: 55.6 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0,0],
      w: 2.6,
      n: 8,
      h: 3.4,
      y: 9.4,
      stages: 1,
      deg: -34,
      belfry: { n: 1, w: 0.55, h: 0.55, head: 'pointed' },
      top: 'spire',
      topH: 6.6,
      topColor: '3f5f52',
      finial: 'vane',
      finialH: 1.4
    },
    { t: 'window', mass: 0, edge: 0, y: 5.2, w: 1.6, h: 2.2, head: 'pointed', surround: 'hood', lights: [2,3] },
    { t: 'door', mass: 3, edge: 0, w: 1.7, h: 2.6, head: 'flat', surround: 'lintel', color: '8c2a26' }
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
