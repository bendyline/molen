// Bullard Hotel: The Bullard Hotel in Silver City: a two-storey white painted brick block with thin dark banding, tall sash windows under dark lintels, a flat parapet and an open two-storey porch bay with a black name sign in the middle of the street front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bullard_hotel',
  title: 'Bullard Hotel',
  anchor: [-108.27626565,32.76991727],
  heading: 6.71,
  description: 'The Bullard Hotel in Silver City: a two-storey white painted brick block with thin dark banding, tall sash windows under dark lintels, a flat parapet and an open two-storey porch bay with a black name sign in the middle of the street front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-14.92,-8.06],[-15.01,8.38],[14.29,8.22],[14.13,-8.19]]}], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'e6e4dd', trim: '3c3a3c', roof: '6a6862', base: '55525a', glass: '2e383e', door: '2c2a2c' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.1,
      floors: 1,
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.6, lights: [1,2], surround: 'lintel', trim: '57545a', frame: 'd8d6cf' },
      base: { h: 0.6, out: 0.07 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-14.9,-8.1],[-15,8.4],[-3.4,8.35],[-3.4,6],[3.4,6],[3.4,8.3],[14.3,8.2],[14.1,-8.2]] },
      y: 4.1,
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.62, lights: [1,2], surround: 'lintel', trim: '57545a', frame: 'd8d6cf' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 7.9,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'e6e4dd',
      roof: { type: 'flat', parapet: 0.7, coping: '3c3a3c' }
    }
  ],
  parts: [
    { t: 'bands', ys: [3.95], h: 0.18, out: 0.09, color: '3c3a3c' },
    { t: 'bands', ys: [7.95], h: 0.16, out: 0.09, color: '3c3a3c' },
    { t: 'box', at: [-3.2,4.1,8.15], size: [0.26,3.8,0.26], color: 'e6e4dd' },
    { t: 'box', at: [-1.1,4.1,8.15], size: [0.26,3.8,0.26], color: 'e6e4dd' },
    { t: 'box', at: [1.1,4.1,8.15], size: [0.26,3.8,0.26], color: 'e6e4dd' },
    { t: 'box', at: [3.2,4.1,8.15], size: [0.26,3.8,0.26], color: 'e6e4dd' },
    { t: 'box', at: [0,4.9,8.2], size: [6.6,0.12,0.08], color: 'e6e4dd' },
    {
      t: 'boxes',
      at: [[-3,4.1,8.2,0.06,0.8,0.06],[-2.6,4.1,8.2,0.06,0.8,0.06],[-2.2,4.1,8.2,0.06,0.8,0.06],[-1.7999999999999998,4.1,8.2,0.06,0.8,0.06],[-1.4,4.1,8.2,0.06,0.8,0.06],[-1,4.1,8.2,0.06,0.8,0.06],[-0.5999999999999996,4.1,8.2,0.06,0.8,0.06],[-0.19999999999999973,4.1,8.2,0.06,0.8,0.06],[0.20000000000000018,4.1,8.2,0.06,0.8,0.06],[0.6000000000000001,4.1,8.2,0.06,0.8,0.06],[1,4.1,8.2,0.06,0.8,0.06],[1.4000000000000004,4.1,8.2,0.06,0.8,0.06],[1.8000000000000007,4.1,8.2,0.06,0.8,0.06],[2.2,4.1,8.2,0.06,0.8,0.06],[2.6000000000000005,4.1,8.2,0.06,0.8,0.06],[3,4.1,8.2,0.06,0.8,0.06]],
      color: 'e6e4dd'
    },
    { t: 'door', at: [0,8.33], w: 1.8, h: 2.9, color: '3c3a3c' },
    { t: 'sign', mass: 0, edge: 1, u: 0.5, y: 3.25, h: 0.55, text: 'BULLARD', color: 'eeeeea', board: '222224' }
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
