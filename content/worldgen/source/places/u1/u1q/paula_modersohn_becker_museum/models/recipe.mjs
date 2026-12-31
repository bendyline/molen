// Paula Modersohn-Becker Museum: Hoetger's brick expressionist house in the Boettcherstrasse with a stepped gable, a round tower under a brick dome and a relief on the alley wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'paula_modersohn_becker_museum',
  title: 'Paula Modersohn-Becker Museum',
  anchor: [8.80616247,53.07516693],
  heading: -39.806,
  description: 'Hoetger\'s brick expressionist house in the Boettcherstrasse with a stepped gable, a round tower under a brick dome and a relief on the alley wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[2.96,-8.97],[-5.17,-8.75],[-6.02,-8.29],[-6.31,-7.37],[-10.75,-7.1],[-12.42,-7.32],[-14.17,-8.3],[-20.65,-8.11],[-20.04,6.87],[-14.47,6.62],[-14.45,6.87],[-4.25,8.37],[-4.27,6.71],[-0.12,7.61],[8.11,8.39],[8.18,7.74],[19.71,8.48],[21.04,-7.69]],
      holes: [
        [[-14.21,-3.21],[-14.19,1.25],[-3.54,2.18],[-2.69,1.73],[-2.51,0.94],[-2.94,-1.05],[-4.13,-1.58],[-4.73,-2.55]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8e4c38', wall2: '6f8a78', trim: '6e3a2c', base: '5e4438', roof: '6a4a40', glass: '34414a', door: '26302c' },
  mat: { wall: 'brick', wall2: 'metal_copper', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 3,
      face: { style: 'modern', bay: 2.9, w: 2.1, h: 0.66, lights: [3,3], frame: '2e3a34', glass: '53646c' },
      faces: {
        "0": 'blank',
        "17": {
          style: 'modern',
          bay: 2.9,
          w: 2.1,
          h: 0.66,
          lights: [3,3],
          frame: '2e3a34',
          glass: '53646c',
          rows: { "2": 'blank' }
        }
      },
      courseColor: '6e3a2c',
      courses: [1,2],
      cornice: 'corbel',
      courtFace: { style: 'modern', bay: 2.9, w: 2.1, h: 0.66, lights: [3,3], frame: '2e3a34', glass: '53646c' },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-12,-6.8],[-19.5,-6.8],[-19.5,5.8],[-12,5.8]] },
      h: 12.6,
      floors: 3,
      y: 0.02,
      face: { style: 'modern', bay: 2.9, w: 2.1, h: 0.66, lights: [3,3], frame: '2e3a34', glass: '53646c' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 47, dir: 90, verge: 'stepped' }
    },
    {
      of: { circle: [3.6,3.6,3.3,20,0] },
      h: 13.4,
      floors: 3,
      y: 0.04,
      face: { style: 'slits', bay: 2.6, w: 0.7, h: 0.4 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'dome', rise: 4.4, color: '9a5c44' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall2', color: '6f8a78', at: [[9,4.2,-9.1,9,6,0.14]], deg: 0 },
    {
      t: 'boxes',
      slot: 'wall',
      color: '8e4c38',
      at: [[6,7,-9.22,2.4,1.6,0.12],[10.5,8.2,-9.22,3,1,0.12],[12,5.4,-9.22,1.6,1.8,0.12]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '7a3e2e',
      at: [[-1,5,-9.1,2,3,0.2],[-3,8.4,-9.1,1.6,1.8,0.2],[1,9.2,-9.1,1.4,1.4,0.2],[18,6,-8.2,2.4,3.2,0.2]],
      near: 1
    },
    { t: 'boxes', slot: 'glass', color: '3a3428', at: [[9,0,-9.14,7,2.6,0.12]] },
    { t: 'boxes', slot: 'trim', color: '3a2c24', at: [[9,2.7,-9.3,7.6,0.35,0.5]] },
    { t: 'door', mass: 0, edge: 17, u: 0.6, w: 2, h: 2.9, head: 'round' }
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
