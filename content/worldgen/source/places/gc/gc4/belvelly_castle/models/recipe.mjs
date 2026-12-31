// Belvelly Castle: Belvelly Castle beside the bridge to Great Island: a tall plain square tower house of grey rubble with a battered foot, small scattered windows, an arched green door, a battlemented top and a gilded metal tree on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'belvelly_castle',
  title: 'Belvelly Castle',
  anchor: [-8.3023932,51.8881333],
  heading: 5.711,
  description: 'Belvelly Castle beside the bridge to Great Island: a tall plain square tower house of grey rubble with a battered foot, small scattered windows, an arched green door, a battlemented top and a gilded metal tree on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8e897d', base: '7d786d', trim: 'b3ab9a', door: '2f6b55', glass: '232a2c', gold: 'c79a2c' },
  mat: { wall: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-6.6,4.9],[7.1,5.2],[7.4,-4.8],[-6.3,-5.1]] },
      h: 21.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '6e6a60' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-6.95,5.25],[7.45,5.58],[7.8,-5.15],[-6.65,-5.48]] },
      y: -0.5,
      h: 4.2,
      inset: 0.36,
      color: '858074'
    },
    {
      t: 'wall',
      path: [[-6.35,4.66],[6.87,4.94],[7.16,-4.56],[-6.06,-4.84]],
      closed: true,
      thick: 0.55,
      y: 21.5,
      h: 0.8,
      color: '8e897d'
    },
    {
      t: 'boxes',
      at: [[-5.88,22.25,4.67,0.95,0.75,0.55,-1.21],[-4.13,22.25,4.71,0.95,0.75,0.55,-1.21],[-2.38,22.25,4.74,0.95,0.75,0.55,-1.21],[-0.63,22.25,4.78,0.95,0.75,0.55,-1.21],[1.12,22.25,4.82,0.95,0.75,0.55,-1.21],[2.87,22.25,4.86,0.95,0.75,0.55,-1.21],[4.62,22.25,4.89,0.95,0.75,0.55,-1.21],[6.37,22.25,4.93,0.95,0.75,0.55,-1.21],[6.91,22.25,3.69,0.95,0.75,0.55,88.25],[6.96,22.25,1.94,0.95,0.75,0.55,88.25],[7.01,22.25,0.19,0.95,0.75,0.55,88.25],[7.07,22.25,-1.56,0.95,0.75,0.55,88.25],[7.12,22.25,-3.31,0.95,0.75,0.55,88.25],[6.66,22.25,-4.57,0.95,0.75,0.55,178.79],[4.91,22.25,-4.61,0.95,0.75,0.55,178.79],[3.16,22.25,-4.64,0.95,0.75,0.55,178.79],[1.41,22.25,-4.68,0.95,0.75,0.55,178.79],[-0.34,22.25,-4.72,0.95,0.75,0.55,178.79],[-2.09,22.25,-4.76,0.95,0.75,0.55,178.79],[-3.84,22.25,-4.79,0.95,0.75,0.55,178.79],[-5.58,22.25,-4.83,0.95,0.75,0.55,178.79],[-6.1,22.25,-3.57,0.95,0.75,0.55,-91.75],[-6.15,22.25,-1.82,0.95,0.75,0.55,-91.75],[-6.21,22.25,-0.07,0.95,0.75,0.55,-91.75],[-6.26,22.25,1.68,0.95,0.75,0.55,-91.75],[-6.31,22.25,3.43,0.95,0.75,0.55,-91.75]],
      color: '8e897d',
      near: 1
    },
    { t: 'box', at: [-6.35,21.5,4.65], size: [1.3,1.9,1.3], color: '8e897d', deg: -1.3 },
    { t: 'box', at: [-6.35,23.4,4.65], size: [0.75,0.55,0.75], color: '8e897d', deg: -1.3 },
    { t: 'box', at: [6.85,21.5,4.95], size: [1.3,1.9,1.3], color: '8e897d', deg: -1.3 },
    { t: 'box', at: [6.85,23.4,4.95], size: [0.75,0.55,0.75], color: '8e897d', deg: -1.3 },
    { t: 'box', at: [7.15,21.5,-4.55], size: [1.3,1.9,1.3], color: '8e897d', deg: -1.3 },
    { t: 'box', at: [7.15,23.4,-4.55], size: [0.75,0.55,0.75], color: '8e897d', deg: -1.3 },
    { t: 'box', at: [-6.05,21.5,-4.85], size: [1.3,1.9,1.3], color: '8e897d', deg: -1.3 },
    { t: 'box', at: [-6.05,23.4,-4.85], size: [0.75,0.55,0.75], color: '8e897d', deg: -1.3 },
    { t: 'door', at: [-6.88,0.5], deg: 90, w: 1.35, h: 2.5, y: 0.1, head: 'round', surround: 'arch', color: '2f6b55' },
    { t: 'window', mass: 0, edge: 3, u: 0.3, y: 7.2, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, u: 0.68, y: 8.6, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, u: 0.45, y: 11.4, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, u: 0.26, y: 13.4, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, u: 0.7, y: 12.6, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, u: 0.58, y: 16.2, w: 0.85, h: 1.5, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, u: 0.3, y: 18.6, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, u: 0.75, y: 18.4, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.22, y: 5.2, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.7, y: 7.6, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.4, y: 11.2, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.78, y: 14.4, w: 0.6, h: 1.1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.3, y: 16.8, w: 0.75, h: 1.2, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.6, y: 19, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.35, y: 6.4, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.65, y: 12.4, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.45, y: 17.2, w: 0.75, h: 1.3, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.3, y: 8, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.6, y: 12, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.45, y: 16.6, w: 0.75, h: 1.3, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.75, y: 18.8, w: 0.32, h: 1, head: 'flat', frame: 'b3ab9a', surround: 'flat' },
    {
      t: 'rods',
      color: 'c79a2c',
      lines: [
        [[-3.2,21.5,1.6],[-3.2,24.5,1.6],0.17],
        [[-3.2,24.3,1.6],[-4.7,25.5,1.6],0.08],
        [[-4.1,25.02,1.6],[-4.63,25.85,1.3],0.05],
        [[-3.2,24.3,1.6],[-4.2,26.2,2],0.08],
        [[-3.8,25.44,1.84],[-4.15,26.55,1.7],0.05],
        [[-3.2,24.3,1.6],[-3.5,26.5,1.4],0.08],
        [[-3.38,25.62,1.48],[-3.49,26.85,1.1],0.05],
        [[-3.2,24.3,1.6],[-2.7,26.4,1.8],0.08],
        [[-2.9,25.56,1.72],[-2.73,26.75,1.5],0.05],
        [[-3.2,24.3,1.6],[-2,26,1.3],0.08],
        [[-2.48,25.32,1.42],[-2.06,26.35,1],0.05],
        [[-3.2,24.3,1.6],[-1.6,25.3,1.7],0.08],
        [[-2.24,24.9,1.66],[-1.68,25.65,1.4],0.05]
      ]
    },
    { t: 'wall', path: [[-8.6,7.2],[-10.2,3.5],[-10.3,-4.8]], thick: 0.5, h: 1.2, color: '7f796c' }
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
