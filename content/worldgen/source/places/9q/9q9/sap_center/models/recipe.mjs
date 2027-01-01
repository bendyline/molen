// SAP Center: The SAP Center in San Jose: a broad arena with ribbed grey-brown metal walls, a low white roof, and a tall glass entrance hall in a white braced steel frame under a glass pyramid roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sap_center',
  title: 'SAP Center',
  anchor: [-121.9013104,37.33284946],
  heading: 81.87,
  description: 'The SAP Center in San Jose: a broad arena with ribbed grey-brown metal walls, a low white roof, and a tall glass entrance hall in a white braced steel frame under a glass pyramid roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-46.12,70.02],[-45.04,55.78],[-10.46,58.8],[-3.48,61.96],[-4.61,73.31],[6.06,74.11],[6.56,67.23],[16.06,67.87],[15.53,74.99],[26.2,75.8],[27.28,66.6],[44.07,63.24],[58.5,64.58],[69.92,55.18],[70.99,40.94],[73.75,35.1],[78.99,6.83],[75.33,-12.88],[78.71,-48.36],[64.32,-65.05],[28.29,-68.04],[4.14,-75.32],[-24.8,-72.51],[-39.23,-73.85],[-50.68,-64.21],[-51.96,-50.24],[-59.08,-28.96],[-79.15,-21.03],[-69.96,0.19],[-58.5,-2.74],[-56.46,4.75],[-59.41,38.86],[-73.25,38.33],[-74.25,47.05],[-66.97,44.74],[-64.92,47.19],[-70.39,51.93],[-59.91,64.21],[-54.24,59.75],[-52.19,62.19],[-55.78,68.88]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 21,
  tone: { wall: '8e8a82', trim: 'dfe1de', base: '4a4a48', roof: 'd6d7d2', glass: '7d929c', door: '2a2e30' },
  mat: { wall: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      face: { style: 'shop', bay: 6, w: 4.6 },
      cornice: 'none',
      base: false,
      color: '6a665e',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: 'plan',
      grow: 0.35,
      y: 5,
      h: 15,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'd6d7d2',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-52,-52],[-10,-66],[40,-56],[62,-20],[62,30],[30,54],[-30,50],[-58,12]] },
      y: 20.05,
      h: 3.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'd6d7d2',
      roof: { type: 'hip', pitch: 4.5 }
    },
    {
      of: { rect: [77,10,18,26,0] },
      y: 0.02,
      h: 23,
      floors: 5,
      slot: 'trim',
      face: { style: 'curtain', bay: 3.2, glass: '8fa6b0', frame: 'dfe1de' },
      base: false,
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 6.5, color: '9fb4bc' }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [2.5,5,7.5,10,12.5], h: 0.22, out: 0.18, color: '77736c' },
    {
      t: 'rods',
      color: 'dfe1de',
      lines: [
        [[86.6,0,-3],[86.6,23,-3],0.35],
        [[86.6,0,5.67],[86.6,23,5.67],0.35],
        [[86.6,0,14.33],[86.6,23,14.33],0.35],
        [[86.6,0,23],[86.6,23,23],0.35]
      ]
    },
    {
      t: 'rods',
      color: 'dfe1de',
      near: 1,
      lines: [
        [[86.6,8,-3],[86.6,15.5,5.667],0.2],
        [[86.6,15.5,-3],[86.6,8,5.667],0.2],
        [[86.6,15.5,-3],[86.6,23,5.667],0.2],
        [[86.6,23,-3],[86.6,15.5,5.667],0.2],
        [[86.6,8,5.667],[86.6,15.5,14.334],0.2],
        [[86.6,15.5,5.667],[86.6,8,14.334],0.2],
        [[86.6,15.5,5.667],[86.6,23,14.334],0.2],
        [[86.6,23,5.667],[86.6,15.5,14.334],0.2],
        [[86.6,8,14.334],[86.6,15.5,23.000999999999998],0.2],
        [[86.6,15.5,14.334],[86.6,8,23.000999999999998],0.2],
        [[86.6,15.5,14.334],[86.6,23,23.000999999999998],0.2],
        [[86.6,23,14.334],[86.6,15.5,23.000999999999998],0.2]
      ]
    },
    { t: 'box', at: [87.1,15.2,10], size: [0.4,5,18], color: 'eceeea' },
    { t: 'sign', at: [87.36,10], deg: -90, y: 16.3, h: 2.8, text: 'SAP CENTER', color: '1c4e8c', w: 17 },
    { t: 'box', at: [88.5,4.6,10], size: [5,0.5,24], color: 'dfe1de' },
    { t: 'box', at: [8,27.9,-6], size: [30,0.35,11], color: 'd9a93a', deg: 30, slot: 'roof' }
  ],
  bury: 1.36
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
