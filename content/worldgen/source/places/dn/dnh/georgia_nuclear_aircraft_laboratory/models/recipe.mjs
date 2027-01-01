// Georgia Nuclear Aircraft Laboratory: Windowless concrete block house in the Dawson Forest in Georgia, the largest remains of a nuclear aircraft engine test site of the 1950s and 1960s. Thick stained walls stand behind a wire fence, with every opening sealed.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'georgia_nuclear_aircraft_laboratory',
  title: 'Georgia Nuclear Aircraft Laboratory',
  anchor: [-84.14400602,34.35113156],
  heading: 0,
  description: 'Windowless concrete block house in the Dawson Forest in Georgia, the largest remains of a nuclear aircraft engine test site of the 1950s and 1960s. Thick stained walls stand behind a wire fence, with every opening sealed.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[7.69,14.05],[15.58,5.18],[-7.1,-15.03],[-14.99,-5.91]]}],
  parts: [],
  ground: {
    x: -27,
    z: -27.8,
    step: 6,
    nx: 11,
    h: [-1.2,-1.1,-1.1,-1,-1,-1,-1,-1,-1,-1.1,-1.1,-1,-0.9,-0.9,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.9,-0.9,-0.8,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.7,-0.6,-0.5,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.3,-0.2,-0.1,0,0.1,0.1,0.1,0.1,0.1,0.1,0.1,-0.1,0,0.1,0.2,0.3,0.3,0.4,0.4,0.4,0.4,0.4,0.2,0.3,0.4,0.5,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.5,0.6,0.7,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.7,0.8,1,1.1,1.1,1.1,1.1,1.1,1.1,1,1]
  }
};

const design = {
  bury: 2,
  tone: { wall: 'a3a096', roof: '8a897f', trim: '8f8c82', base: '8b887e', door: '5f625e', metal: '9ba0a0' },
  mat: { wall: 'concrete_plain', roof: 'gravel', trim: 'concrete_plain', base: 'concrete_plain', door: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.12 },
      cornice: 'none',
      pilasters: { bay: 6, w: 0.6, d: 0.16, caps: false },
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [-4.1,-4.4,13.4,10.2,41.7] },
      h: 9.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [4.4,0.9,4,3.4,41.7] },
      h: 8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 3, x: 6, w: 2.8, y: 0.1, h: 3.1, d: 0.1, slot: 'trim', color: 'b1ada1' },
    { t: 'relief', mass: 0, edge: 3, x: 14, w: 1.3, y: 0.1, h: 2.3, d: 0.1, slot: 'door', color: '5f625e' },
    { t: 'relief', mass: 0, edge: 3, x: 23, w: 2.8, y: 0.1, h: 3.1, d: 0.1, slot: 'trim', color: 'b1ada1' },
    { t: 'relief', mass: 0, edge: 1, x: 8, w: 1.3, y: 0.1, h: 2.3, d: 0.1, slot: 'door', color: '5f625e' },
    { t: 'relief', mass: 0, edge: 1, x: 20, w: 2.8, y: 0.1, h: 3.1, d: 0.1, slot: 'trim', color: 'b1ada1' },
    { t: 'bands', mass: 0, ys: [3.3], h: 0.12, out: 0.03, color: '8f8c82' },
    { t: 'bands', mass: 1, ys: [7.6], h: 0.12, out: 0.03, color: '8f8c82' },
    {
      t: 'rods',
      color: '9ba0a0',
      lines: [
        [[-23,2.2,-6.2],[-7.2,2.2,-23.8],0.05],
        [[-7.2,2.2,-23.8],[23.7,2.2,3.4],0.05],
        [[23.7,2.2,3.4],[8,2.2,21],0.05],
        [[8,2.2,21],[-23,2.2,-6.2],0.05]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '9ba0a0',
      faces: [
        [[-19.87,-0.5,-9.68],[-19.87,2.22,-9.68],[-19.81,2.22,-9.76],[-19.81,-0.5,-9.76]],
        [[-16.71,-0.5,-13.2],[-16.71,2.22,-13.2],[-16.65,2.22,-13.28],[-16.65,-0.5,-13.28]],
        [[-13.55,-0.5,-16.72],[-13.55,2.22,-16.72],[-13.49,2.22,-16.8],[-13.49,-0.5,-16.8]],
        [[-10.39,-0.5,-20.24],[-10.39,2.22,-20.24],[-10.33,2.22,-20.32],[-10.33,-0.5,-20.32]],
        [[-7.23,-0.5,-23.76],[-7.23,2.22,-23.76],[-7.17,2.22,-23.84],[-7.17,-0.5,-23.84]],
        [[-3.22,-0.5,-20.29],[-3.22,2.22,-20.29],[-3.14,2.22,-20.23],[-3.14,-0.5,-20.23]],
        [[0.48,-0.5,-17.03],[0.48,2.22,-17.03],[0.56,2.22,-16.97],[0.56,-0.5,-16.97]],
        [[4.5,-0.5,-13.49],[4.5,2.22,-13.49],[4.58,2.22,-13.43],[4.58,-0.5,-13.43]],
        [[8.21,-0.5,-10.23],[8.21,2.22,-10.23],[8.29,2.22,-10.17],[8.29,-0.5,-10.17]],
        [[12.23,-0.5,-6.69],[12.23,2.22,-6.69],[12.31,2.22,-6.63],[12.31,-0.5,-6.63]],
        [[15.93,-0.5,-3.43],[15.93,2.22,-3.43],[16.01,2.22,-3.37],[16.01,-0.5,-3.37]],
        [[19.95,-0.5,0.11],[19.95,2.22,0.11],[20.03,2.22,0.17],[20.03,-0.5,0.17]],
        [[23.66,-0.5,3.37],[23.66,2.22,3.37],[23.74,2.22,3.43],[23.74,-0.5,3.43]],
        [[20.59,-0.5,6.88],[20.59,2.22,6.88],[20.53,2.22,6.96],[20.53,-0.5,6.96]],
        [[17.45,-0.5,10.4],[17.45,2.22,10.4],[17.39,2.22,10.48],[17.39,-0.5,10.48]],
        [[14.31,-0.5,13.92],[14.31,2.22,13.92],[14.25,2.22,14],[14.25,-0.5,14]],
        [[11.17,-0.5,17.44],[11.17,2.22,17.44],[11.11,2.22,17.52],[11.11,-0.5,17.52]],
        [[8.03,-0.5,20.96],[8.03,2.22,20.96],[7.97,2.22,21.04],[7.97,-0.5,21.04]],
        [[4.01,-0.5,17.49],[4.01,2.22,17.49],[3.93,2.22,17.43],[3.93,-0.5,17.43]],
        [[0.29,-0.5,14.23],[0.29,2.22,14.23],[0.21,2.22,14.17],[0.21,-0.5,14.17]],
        [[-3.74,-0.5,10.69],[-3.74,2.22,10.69],[-3.82,2.22,10.63],[-3.82,-0.5,10.63]],
        [[-7.46,-0.5,7.43],[-7.46,2.22,7.43],[-7.54,2.22,7.37],[-7.54,-0.5,7.37]],
        [[-11.49,-0.5,3.89],[-11.49,2.22,3.89],[-11.57,2.22,3.83],[-11.57,-0.5,3.83]],
        [[-15.21,-0.5,0.63],[-15.21,2.22,0.63],[-15.29,2.22,0.57],[-15.29,-0.5,0.57]],
        [[-19.24,-0.5,-2.91],[-19.24,2.22,-2.91],[-19.32,2.22,-2.97],[-19.32,-0.5,-2.97]],
        [[-22.96,-0.5,-6.17],[-22.96,2.22,-6.17],[-23.04,2.22,-6.23],[-23.04,-0.5,-6.23]]
      ]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
