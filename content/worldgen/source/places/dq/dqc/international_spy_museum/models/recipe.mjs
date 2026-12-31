// International Spy Museum: The International Spy Museum at L’Enfant Plaza in Washington: a tilted dark box with slim white vertical fins and red braces, a flat red-banded crown with the words SPY MUSEUM, and a tall glazed lobby below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'international_spy_museum',
  title: 'International Spy Museum',
  anchor: [-77.02553597,38.88391021],
  heading: -89.105,
  description: 'The International Spy Museum at L’Enfant Plaza in Washington: a tilted dark box with slim white vertical fins and red braces, a flat red-banded crown with the words SPY MUSEUM, and a tall glazed lobby below.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '30343a', trim: 'd8dbde', roof: '6a6e74', base: '50545a', glass: '54707e', door: '24282c' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-1.5,-1.6,60,29,0] },
      h: 7,
      floors: 1,
      face: { style: 'curtain', bay: 2.4, frame: '3a3e44' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-3.6,-0.2,60,33,0] },
      y: 7,
      h: 20,
      floors: 5,
      face: 'blank',
      faces: { "2": { style: 'ribbon', h: 0.35 }, "3": { style: 'ribbon', h: 0.45 } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [28.6,-4,13.4,24,0] },
      y: 0.02,
      h: 24,
      floors: 6,
      face: { style: 'ribbon', h: 0.5 },
      color: '8a7a6e',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-7,0.7,57,35,0] },
      y: 27,
      h: 4.6,
      floors: 1,
      face: 'blank',
      color: 'c8ccd0',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      near: 1,
      color: '4c525a',
      at: [[-3.6,8,16.36,59.6,0.22,0.1],[-3.6,9.35,16.36,59.6,0.22,0.1],[-3.6,10.7,16.36,59.6,0.22,0.1],[-3.6,12.05,16.36,59.6,0.22,0.1],[-3.6,13.4,16.36,59.6,0.22,0.1],[-3.6,14.75,16.36,59.6,0.22,0.1],[-3.6,16.1,16.36,59.6,0.22,0.1],[-3.6,17.450000000000003,16.36,59.6,0.22,0.1],[-3.6,18.8,16.36,59.6,0.22,0.1],[-3.6,20.15,16.36,59.6,0.22,0.1],[-3.6,21.5,16.36,59.6,0.22,0.1],[-3.6,22.85,16.36,59.6,0.22,0.1],[-3.6,24.200000000000003,16.36,59.6,0.22,0.1],[-3.6,25.55,16.36,59.6,0.22,0.1]]
    },
    { t: 'sheet', color: '5c7a8a', faces: [[[-20,8,16.6],[24,8,16.6],[24,27,17.9],[-20,27,17.9]]] },
    {
      t: 'rods',
      color: 'e4e8ea',
      lines: [
        [[-20,7.2,17.1],[-18.4,27,18.5],0.48],
        [[-15.15,7.2,17.1],[-13.549999999999999,27,18.5],0.48],
        [[-10.3,7.2,17.1],[-8.7,27,18.5],0.48],
        [[-5.450000000000001,7.2,17.1],[-3.8499999999999996,27,18.5],0.48],
        [[-0.6000000000000014,7.2,17.1],[1,27,18.5],0.48],
        [[4.25,7.2,17.1],[5.850000000000001,27,18.5],0.48],
        [[9.099999999999998,7.2,17.1],[10.7,27,18.5],0.48],
        [[13.949999999999996,7.2,17.1],[15.549999999999997,27,18.5],0.48],
        [[18.799999999999997,7.2,17.1],[20.4,27,18.5],0.48],
        [[23.65,7.2,17.1],[25.25,27,18.5],0.48]
      ]
    },
    { t: 'rods', color: 'b4262c', lines: [[[-31,0,17],[-24,27,17.6],0.55],[[26.6,7,16.9],[32,24,13],0.45]] },
    { t: 'box', at: [-7,29.2,18.3], size: [57.2,2.6,0.25], color: 'b4262c' },
    { t: 'sign', text: 'SPY MUSEUM', at: [-7,18.5], deg: 0, y: 29.6, h: 1.8, w: 34, color: 'f4f4f2' },
    { t: 'door', mass: 0, edge: 2, w: 6, h: 3.6 }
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
