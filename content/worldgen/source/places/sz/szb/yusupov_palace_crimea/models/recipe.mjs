// Yusupov Palace (Crimea): Yusupov Palace in Koreiz near Yalta: a pale grey limestone villa with flat parapeted roofs at several heights, a tall central block with arched loggias and balcony, lower arcaded wings, chimneys and stone lions at the steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yusupov_palace_crimea',
  title: 'Yusupov Palace (Crimea)',
  anchor: [34.08950693,44.43242364],
  heading: 0,
  description: 'Yusupov Palace in Koreiz near Yalta: a pale grey limestone villa with flat parapeted roofs at several heights, a tall central block with arched loggias and balcony, lower arcaded wings, chimneys and stone lions at the steps.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-35.04,-5.99],[-26.94,-5.56],[-27.37,4.88],[-22.46,10.64],[-10.1,11.07],[-10.31,19.17],[5.25,19.59],[5.47,6.38],[15.27,6.8],[17.41,8.72],[21.88,3.82],[18.26,0.19],[23.8,-5.99],[27.64,-2.58],[32.54,-7.91],[31.05,-9.4],[35.32,-14.09],[29.56,-19.42],[9.52,2.32],[-2.63,1.9],[-2.42,-3.43],[-9.24,-3.65],[-9.03,-5.35],[-16.49,-5.78],[-16.49,-3.22],[-20.54,-3.22],[-20.33,-6.42],[-18.2,-6.42],[-17.77,-13.67],[-34.83,-14.31]]
    }
  ],
  parts: [],
  ground: {
    x: -39.6,
    z: -24.2,
    step: 6,
    nx: 15,
    h: [1.7,2.3,2.6,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.6,2.2,1.7,1.3,1.7,1.9,1.9,1.9,1.9,1.9,1.9,1.9,1.9,1.9,1.9,1.8,1.3,0.9,0.5,0.9,1,1.1,1.1,1.1,1.1,1.2,1.2,1.1,1.1,1.1,0.9,0.3,-0.2,-0.7,-0.3,0,0.2,0.2,0.2,0.5,0.7,0.5,0.3,0.2,0.2,-0.1,-0.8,-1.5,-1.9,-1.5,-1,-0.7,-0.7,-0.6,-0.2,0.2,-0.1,-0.5,-0.7,-0.7,-1,-1.9,-2.8,-3.2,-2.8,-2.4,-1.9,-1.5,-1.1,-0.9,-0.7,-1,-1.4,-1.7,-1.9,-2.4,-3.2,-4.1,-4.5,-4.2,-3.7,-3.1,-2.3,-1.6,-1.6,-1.5,-1.9,-2.3,-2.7,-3.1,-3.7,-4.6,-5.5,-5.8,-5.3,-4.7,-4.1,-3.4,-2.8,-2.8,-2.8,-3.1,-3.5,-4,-4.5,-5.1,-5.9,-6.8,-7.1,-6.5,-5.7,-5,-4.5,-4.1,-4.1,-4.1,-4.5,-4.9,-5.3,-5.8,-6.4,-7.3,-8.1,-8.4,-7.8,-7.1,-6.4,-6,-5.7,-5.7,-5.7,-6,-6.3,-6.7,-7.1,-7.7,-8.7,-9.7]
  }
};

const design = {
  front: 5,
  tone: { wall: 'cfccc0', trim: 'e2dfd4', base: 'a5a196', roof: 'a8a69c', glass: '2d383f', door: '7a5428' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 8.2,
      floors: 2,
      face: {
        style: 'palazzo',
        bay: 3.6,
        w: 1.35,
        h: 0.62,
        surround: 'hood',
        trim: 'e2dfd4',
        frame: 'e4e2da',
        rows: { "0": { head: 'round', surround: 'arch' } }
      },
      base: { h: 1, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-2.6,11.2,14.6,15,0] },
      y: 0.02,
      h: 14.2,
      floors: [4.6,5,4.6],
      face: {
        style: 'palazzo',
        bay: 3.4,
        w: 1.35,
        h: 0.62,
        surround: 'hood',
        trim: 'e2dfd4',
        frame: 'e4e2da',
        rows: { "0": { head: 'round' }, "2": { head: 'round', surround: 'arch', w: 1.5 } }
      },
      courses: [1,2],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-27,-8,12,9,0] },
      y: 0.03,
      h: 11,
      floors: 3,
      face: {
        style: 'palazzo',
        bay: 3.6,
        w: 1.35,
        h: 0.62,
        surround: 'hood',
        trim: 'e2dfd4',
        frame: 'e4e2da',
        rows: { "0": { head: 'round', surround: 'arch' } }
      },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 0, edge: 17, depth: 0, thick: 0.4, h: 4, bay: 3.6, w: 2.4, open: 3.3, head: 'round', near: 1 },
    { t: 'balcony', mass: 1, edge: 0, w: 9, depth: 1.4, y: 9.4 },
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 3.6, head: 'round', surround: true, y: 1 },
    { t: 'steps', mass: 1, edge: 0, w: 5, n: 6, h: 1, out: 2.4 },
    { t: 'statue', kind: 'lion', pose: 'stand', at: [-6.6,21], h: 1.6, pedestal: [1.4,1.2], color: 'd4d0c6' },
    { t: 'statue', kind: 'lion', pose: 'stand', at: [1.4,21], h: 1.6, pedestal: [1.4,1.2], color: 'd4d0c6' },
    { t: 'chimneys', at: [[-15,4,12.4,1.1,1.1,0],[12,3,11.4,1.1,1.1,0],[-31,-9,14,1.1,1.1,0]] }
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
