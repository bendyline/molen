// Ballabeg station: Ballabeg station on the Isle of Man Railway: a small green timber hut with a pitched roof and a flat veranda on thin posts over a low platform, with the red Balley Beg Ballabeg name board.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballabeg_station',
  title: 'Ballabeg station',
  anchor: [-4.6737512,54.0913176],
  heading: 51,
  description: 'Ballabeg station on the Isle of Man Railway: a small green timber hut with a pitched roof and a flat veranda on thin posts over a low platform, with the red Balley Beg Ballabeg name board.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '2f5a45', trim: '25473a', roof: '3c6b55', base: '77736a', glass: '2e3a3c', door: '25473a' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-4.14,-5.12],[-3.31,-2.45],[0.71,-3.69],[-0.13,-6.37]] },
      h: 2.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.25, gableColor: '2f5a45', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      faces: [[[-5.79,2.55,-1.67],[0.9,2.55,-3.75],[1.36,2.35,-2.27],[-5.33,2.35,-0.19]]],
      color: '3c6b55',
      slot: 'roof'
    },
    {
      t: 'rods',
      lines: [
        [[-5.33,2.25,-0.19],[1.36,2.25,-2.27],0.09],
        [[-5.79,2.45,-1.67],[-5.33,2.25,-0.19],0.07],
        [[0.9,2.45,-3.75],[1.36,2.25,-2.27],0.07],
        [[-5.26,0.4,-0.32],[-5.26,2.3,-0.32],0.07],
        [[-3.07,0.4,-1],[-3.07,2.3,-1],0.07],
        [[1.23,0.4,-2.34],[1.23,2.3,-2.34],0.07]
      ],
      color: '2f5a45',
      slot: 'paint'
    },
    {
      t: 'rods',
      lines: [
        [[-5.28,2.2,-0.21],[-5.28,1.98,-0.21],0.05],
        [[-5.04,2.2,-0.28],[-5.04,1.98,-0.28],0.05],
        [[-4.81,2.2,-0.35],[-4.81,1.98,-0.35],0.05],
        [[-4.57,2.2,-0.43],[-4.57,1.98,-0.43],0.05],
        [[-4.34,2.2,-0.5],[-4.34,1.98,-0.5],0.05],
        [[-4.1,2.2,-0.57],[-4.1,1.98,-0.57],0.05],
        [[-3.87,2.2,-0.65],[-3.87,1.98,-0.65],0.05],
        [[-3.63,2.2,-0.72],[-3.63,1.98,-0.72],0.05],
        [[-3.39,2.2,-0.79],[-3.39,1.98,-0.79],0.05],
        [[-3.16,2.2,-0.87],[-3.16,1.98,-0.87],0.05],
        [[-2.92,2.2,-0.94],[-2.92,1.98,-0.94],0.05],
        [[-2.69,2.2,-1.02],[-2.69,1.98,-1.02],0.05],
        [[-2.45,2.2,-1.09],[-2.45,1.98,-1.09],0.05],
        [[-2.21,2.2,-1.16],[-2.21,1.98,-1.16],0.05],
        [[-1.98,2.2,-1.24],[-1.98,1.98,-1.24],0.05],
        [[-1.74,2.2,-1.31],[-1.74,1.98,-1.31],0.05],
        [[-1.51,2.2,-1.38],[-1.51,1.98,-1.38],0.05],
        [[-1.27,2.2,-1.46],[-1.27,1.98,-1.46],0.05],
        [[-1.03,2.2,-1.53],[-1.03,1.98,-1.53],0.05],
        [[-0.8,2.2,-1.6],[-0.8,1.98,-1.6],0.05],
        [[-0.56,2.2,-1.68],[-0.56,1.98,-1.68],0.05],
        [[-0.33,2.2,-1.75],[-0.33,1.98,-1.75],0.05],
        [[-0.09,2.2,-1.82],[-0.09,1.98,-1.82],0.05],
        [[0.14,2.2,-1.9],[0.14,1.98,-1.9],0.05],
        [[0.38,2.2,-1.97],[0.38,1.98,-1.97],0.05],
        [[0.62,2.2,-2.04],[0.62,1.98,-2.04],0.05],
        [[0.85,2.2,-2.12],[0.85,1.98,-2.12],0.05],
        [[1.09,2.2,-2.19],[1.09,1.98,-2.19],0.05],
        [[1.32,2.2,-2.26],[1.32,1.98,-2.26],0.05]
      ],
      color: '2f5a45',
      slot: 'paint',
      near: 2
    },
    { t: 'wall', path: [[-9.67,-0.68],[7.52,-6.02]], thick: 4.4, h: 0.38, color: '7d786e' },
    { t: 'wall', path: [[-8.98,1.54],[8.21,-3.81]], thick: 0.2, h: 0.42, color: '5a4634' },
    { t: 'door', mass: 0, edge: 1, u: 0.35, w: 0.95, h: 2.1, color: '25473a' },
    {
      t: 'rods',
      lines: [
        [[-1.78,0.85,-2.6],[-0.07,0.85,-3.14],0.09],
        [[-1.84,1.25,-2.8],[-0.12,1.25,-3.33],0.07],
        [[-1.69,0.35,-2.63],[-1.69,0.85,-2.63],0.06],
        [[-0.16,0.35,-3.11],[-0.16,0.85,-3.11],0.06]
      ],
      color: '3f7058',
      slot: 'paint',
      near: 1
    },
    {
      t: 'rods',
      lines: [[[1.92,0.3,-4.49],[1.92,2.35,-4.49],0.08],[[4.22,0.3,-5.2],[4.22,2.35,-5.2],0.08]],
      color: 'e8e6de',
      slot: 'paint'
    },
    { t: 'box', at: [3.07,1.45,-4.85], size: [2.55,0.8,0.07], deg: 17.3, color: '8e2430', slot: 'paint' },
    { t: 'sign', at: [3.08,-4.8], deg: 17.3, y: 1.57, h: 0.34, w: 2.3, text: 'BALLABEG', color: 'efe6cc' },
    { t: 'sign', at: [3.08,-4.8], deg: 17.3, y: 1.98, h: 0.18, w: 2, text: 'BALLEY BEG', color: 'efe6cc' },
    { t: 'turned', at: [-4.66,-1.4], layers: [[0.38,0.2],[0.72,0.3]], color: 'a4674a', near: 2 },
    { t: 'turned', at: [1.37,-3.58], layers: [[0.38,0.2],[0.72,0.3]], color: 'a4674a', near: 2 },
    { t: 'turned', at: [5.07,-5.15], layers: [[0.38,0.2],[0.72,0.3]], color: 'a4674a', near: 2 },
    { t: 'turned', at: [-6.95,-2.05], layers: [[0.38,0.2],[0.72,0.3]], color: 'a4674a', near: 2 }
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
