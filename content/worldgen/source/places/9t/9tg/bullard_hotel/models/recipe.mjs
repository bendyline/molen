// Bullard Hotel: The Bullard Hotel in Silver City, built in 1916 at 105 South Bullard Street: a long, narrow two-storey brick block, painted white, with thin dark banding, tall sash windows, a flat parapet and an open two-storey porch with a black name sign in the middle of the street front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bullard_hotel',
  title: 'Bullard Hotel',
  anchor: [-108.2765266,32.7687768],
  heading: -0.104258,
  description: 'The Bullard Hotel in Silver City, built in 1916 at 105 South Bullard Street: a long, narrow two-storey brick block, painted white, with thin dark banding, tall sash windows, a flat parapet and an open two-storey porch with a black name sign in the middle of the street front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[16.05,15.87],[15.99,3.25],[5.15,3.37],[4.95,16.01]]}], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'e6e4dd', trim: '3c3a3c', roof: '6a6862', base: '55525a', glass: '2e383e', door: '2c2a2c' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[5.05,-16.05],[5.05,16.05],[-5.17,16.05],[-5.17,1.9],[-2.6,1.9],[-2.6,-1.9],[-5.17,-1.9],[-5.17,-16.05]] },
      h: 8.2,
      floors: [4.3,3.9],
      face: { style: 'georgian', bay: 3.2, w: 1.15, h: 0.6, lights: [1,2], surround: 'lintel', trim: 'f0eee8', frame: 'd8d6cf' },
      base: { h: 0.55, out: 0.06 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.75, coping: '45434a' }
    },
    {
      of: 'plan',
      y: 0.003,
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1.15, h: 0.6, lights: [1,2], surround: 'lintel', trim: 'f0eee8', frame: 'd8d6cf' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall',
      color: 'e2e0da',
      at: [[-3.9,4.15,0,2.6,0.35,3.84],[-4.95,7.55,0,0.44,1.4,3.84],[-3.9,8.15,0,2.5,0.12,3.84]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'e2e0da',
      near: 1,
      at: [[-4.95,0,-1.72,0.34,4.2,0.3],[-4.95,4.5,-1.72,0.3,3.1,0.26],[-4.95,0,-0.55,0.34,4.2,0.3],[-4.95,4.5,-0.55,0.3,3.1,0.26],[-4.95,0,0.55,0.34,4.2,0.3],[-4.95,4.5,0.55,0.3,3.1,0.26],[-4.95,0,1.72,0.34,4.2,0.3],[-4.95,4.5,1.72,0.3,3.1,0.26]]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: '3f3d42',
      near: 2,
      lines: [
        [[-5,5.4,-1.8],[-5,5.4,1.8],0.04],
        [[-5,4.5,-1.7],[-5,5.4,-1.7],0.02],
        [[-5,4.5,-1.44],[-5,5.4,-1.44],0.02],
        [[-5,4.5,-1.18],[-5,5.4,-1.18],0.02],
        [[-5,4.5,-0.92],[-5,5.4,-0.92],0.02],
        [[-5,4.5,-0.66],[-5,5.4,-0.66],0.02],
        [[-5,4.5,-0.4],[-5,5.4,-0.4],0.02],
        [[-5,4.5,-0.14],[-5,5.4,-0.14],0.02],
        [[-5,4.5,0.12],[-5,5.4,0.12],0.02],
        [[-5,4.5,0.38],[-5,5.4,0.38],0.02],
        [[-5,4.5,0.64],[-5,5.4,0.64],0.02],
        [[-5,4.5,0.9],[-5,5.4,0.9],0.02],
        [[-5,4.5,1.16],[-5,5.4,1.16],0.02],
        [[-5,4.5,1.42],[-5,5.4,1.42],0.02],
        [[-5,4.5,1.68],[-5,5.4,1.68],0.02]
      ]
    },
    { t: 'sign', text: 'BULLARD', at: [-5.24,0], deg: 90, y: 3.55, h: 0.42, color: 'f2efe6', board: '17171a', w: 3.2 },
    { t: 'bands', mass: 0, ys: [0.95,3.75,4.35,7.55,8.35], h: 0.12, out: 0.05, color: '55525a', near: 1 },
    { t: 'bands', mass: 0, ys: [8.7], h: 0.2, out: 0.08, color: '45434a' },
    { t: 'boxes', slot: 'door', color: '3a3236', near: 1, at: [[-2.64,0,0,0.1,2.7,1.9]] }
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
