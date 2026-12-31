// Church of Saint George, Sofia: The Rotunda of Saint George in Sofia: a red brick drum with arched windows under a low tiled cone, standing on a squat body with round corner apses, with brick ruins in the courtyard round it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_saint_george_sofia',
  title: 'Church of Saint George, Sofia',
  anchor: [23.322861,42.6969059],
  heading: 106,
  description: 'The Rotunda of Saint George in Sofia: a red brick drum with arched windows under a low tiled cone, standing on a squat body with round corner apses, with brick ruins in the courtyard round it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-8.09,-5.71],[-8.5,5.59],[-7.59,5.56],[-7.77,11.32],[6.95,11.67],[7.2,5.42],[8.38,5.54],[8.76,-5.06],[7.86,-5.03],[7.55,-6.09],[6.42,-6.91],[5.02,-6.96],[4.45,-6.57],[4.27,-11.99],[-3.02,-11.96],[-3.17,-6.89],[-4.9,-7.31],[-6.09,-6.74],[-6.49,-5.71]]
    }
  ],
  parts: []
};

const design = {
  front: 13,
  ground: false,
  tone: { wall: 'a86a4c', trim: 'bb8a6c', roof: 'a9603f', base: '8f7a68', glass: '3a3f46', door: '4a3022' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'brick' },
  gutter: false,
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1, h: 1.9, sillAt: 0.42 },
      cornice: 'corbel',
      courses: false,
      roof: { type: 'hip', pitch: 12, over: 0.3 }
    },
    {
      of: { circle: [0.2,-0.3,6.5,20,9] },
      y: 0.02,
      h: 14,
      floors: [8,6],
      face: { style: 'arched', bay: 5, n: 1, w: 1, h: 1.9, sillAt: 0.3, rows: { "0": 'blank' } },
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'cone', rise: 2.6, over: 0.45, finial: 'cross' }
    },
    {
      of: { rect: [0.6,-10.2,7.2,4,0] },
      y: 0.02,
      h: 7.9,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'arched', n: 3, w: 0.9, h: 2.1, sillAt: 0.38 } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 17, dir: 90, over: 0.3 }
    },
    {
      of: { circle: [5.6,-4.6,2.1,10,0] },
      y: 0.03,
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 0.7, h: 1.5 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 0.8, over: 0.25 }
    },
    {
      of: { circle: [-4.6,-5.2,2.1,10,0] },
      y: 0.03,
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 0.7, h: 1.5 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 0.8, over: 0.25 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, w: 1.7, h: 2.9, head: 'round' },
    { t: 'wall', path: [[-13,-8],[-13,-19],[-4,-19]], h: 1.5, thick: 0.8, ragged: 0.4, color: '9c6248', near: 1 },
    { t: 'wall', path: [[5,-19],[14,-19],[14,-9]], h: 1.1, thick: 0.8, ragged: 0.4, color: '9c6248', near: 1 },
    { t: 'wall', path: [[-9,-15.5],[-1.5,-15.5]], h: 1, thick: 0.8, ragged: 0.4, color: '9c6248', near: 1 },
    { t: 'wall', path: [[3,-15.5],[11,-15.5],[11,-11]], h: 1.2, thick: 0.8, ragged: 0.4, color: '9c6248', near: 1 },
    { t: 'wall', path: [[-5,-23],[9,-23]], h: 0.9, thick: 0.8, ragged: 0.4, color: '9c6248', near: 1 }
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
