// Fordell Castle: Fordell Castle: a tall tower house of brown sandstone with crow-stepped gables, a round turret corbelled out of the wall with a conical cap, and a battlemented square tower at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fordell_castle',
  title: 'Fordell Castle',
  anchor: [-3.3712471,56.0536903],
  heading: 356,
  description: 'Fordell Castle: a tall tower house of brown sandstone with crow-stepped gables, a round turret corbelled out of the wall with a conical cap, and a battlemented square tower at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: '98866a', trim: 'b8a585', roof: '565c62', base: '7d6e58', glass: '37414a', door: '4a3226' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,1,11,6.4,0] },
      h: 10.6,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 0.95, h: 0.52, lights: [2,3], surround: 'flat', trim: 'bfae8e', frame: 'eeeade' },
      base: { h: 0.8 },
      roof: { type: 'gable', pitch: 48, dir: 0, verge: 'stepped', over: 0.1 }
    },
    {
      of: { rect: [5.6,0.4,5.4,8,0] },
      h: 13.2,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3,
        w: 0.95,
        h: 0.52,
        lights: [2,3],
        surround: 'flat',
        trim: 'bfae8e',
        frame: 'eeeade',
        n: 1
      },
      base: { h: 0.8 },
      roof: { type: 'gable', pitch: 50, dir: 90, verge: 'stepped', over: 0.1 }
    },
    {
      of: { rect: [-6,-0.2,4.8,6.6,0] },
      h: 14.4,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3,
        w: 0.95,
        h: 0.52,
        lights: [2,3],
        surround: 'flat',
        trim: 'bfae8e',
        frame: 'eeeade',
        n: 1
      },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.55, h: 0.7 } }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0.8,-2.4],
      n: 14,
      color: 'a18f72',
      layers: [[5.8,0.25],[6.4,0.75],[7,0.8],[7.7,1.4],[8,1.5],[12.2,1.5],[12.3,1.75],[12.55,1.75]]
    },
    { t: 'turned', at: [0.8,-2.4], n: 14, slot: 'trim', color: '565c62', layers: [[12.55,1.7],[14.8,0.06]] },
    { t: 'box', at: [0.8,9,-3.9], size: [0.55,0.8,0.12], deg: 0, slot: 'glass' },
    { t: 'box', at: [0.8,10.6,-3.9], size: [0.55,0.8,0.12], deg: 0, slot: 'glass' },
    { t: 'turned', at: [-8,-3.2], n: 10, color: '98866a', layers: [[10.5,0.2],[12,1],[16.4,1],[16.5,1.2],[16.8,1.2]] },
    { t: 'chimneys', at: [[-3,1,18,0.9,1.6],[3,1,17.6,0.9,1.6],[5.6,3.8,18.6,1.6,0.8]], color: '98866a' },
    { t: 'door', mass: 0, edge: 2, u: 0.8, w: 1.4, h: 2.4, head: 'round' }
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
