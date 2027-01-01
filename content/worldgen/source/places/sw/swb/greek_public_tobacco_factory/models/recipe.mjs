// Greek Public Tobacco Factory: The old Public Tobacco Factory on Lenorman Street in Athens: a square three-storey block round a glass-roofed hall, with a brick-red middle front, yellow corner pavilions and sides, tall windows and a large arched iron gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'greek_public_tobacco_factory',
  title: 'Greek Public Tobacco Factory',
  anchor: [23.7104778,37.9980875],
  heading: -43.647,
  description: 'The old Public Tobacco Factory on Lenorman Street in Athens: a square three-storey block round a glass-roofed hall, with a brick-red middle front, yellow corner pavilions and sides, tall windows and a large arched iron gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: {
    wall: 'd9b765',
    wall2: 'b9604a',
    trim: 'e6d3a0',
    roof: '9a928a',
    roof2: '87999a',
    base: 'aaa59a',
    glass: '34444e',
    door: '5c6064'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'membrane', roof2: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-36.5,0,16,50,0] },
      h: 14,
      floors: [5,4.5,4.5],
      slot: 'wall2',
      face: { bay: 4.1, w: 2, h: 0.66, lights: [3,5], surround: 'flat' },
      pilasters: { bay: 8.3, w: 0.8, d: 0.2 },
      base: { h: 1.6, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-36.7,-34.5,16.4,19,0] },
      h: 14.8,
      floors: [5.2,4.8,4.8],
      face: { bay: 4.4, w: 2, h: 0.66, lights: [3,5], surround: 'flat' },
      pilasters: { bay: 9, w: 0.8, d: 0.2 },
      base: { h: 1.6, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-36.7,34.55,16.4,19.1,0] },
      h: 14.8,
      floors: [5.2,4.8,4.8],
      face: { bay: 4.4, w: 2, h: 0.66, lights: [3,5], surround: 'flat' },
      pilasters: { bay: 9, w: 0.8, d: 0.2 },
      base: { h: 1.6, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [37,-0.14999999999999858,16,87.7,0] },
      h: 13.6,
      floors: [5,4.3,4.3],
      face: { bay: 4.4, w: 2, h: 0.66, lights: [3,5], surround: 'flat' },
      base: { h: 1.6, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0.25,-35.95,57.5,15.899999999999999,0] },
      h: 13.6,
      floors: [5,4.3,4.3],
      face: { bay: 4.4, w: 2, h: 0.66, lights: [3,5], surround: 'flat' },
      base: { h: 1.6, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0.25,35.95,57.5,15.899999999999999,0] },
      h: 13.6,
      floors: [5,4.3,4.3],
      face: { bay: 4.4, w: 2, h: 0.66, lights: [3,5], surround: 'flat' },
      base: { h: 1.6, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0.25,0,55.5,54,0] },
      h: 15,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 17, slot: 'roof2', over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: '50605f',
      lines: [
        [[-27.5,15.25,-27],[0.25,23.5,0],0.22],
        [[28,15.25,-27],[0.25,23.5,0],0.22],
        [[28,15.25,27],[0.25,23.5,0],0.22],
        [[-27.5,15.25,27],[0.25,23.5,0],0.22]
      ],
      near: 1
    },
    { t: 'box', at: [0.25,22.6,0], size: [9,1.8,7], color: '87999a' },
    { t: 'door', at: [-44.75,0], deg: 90, w: 4.6, h: 6.4, head: 'round', color: '5c6064', surround: true },
    { t: 'door', at: [-44.75,-16.6], deg: 90, w: 2.4, h: 4.2, head: 'round', color: '5c6064' },
    { t: 'door', at: [-44.75,16.6], deg: 90, w: 2.4, h: 4.2, head: 'round', color: '5c6064' },
    { t: 'wall', path: [[-47,-44],[-47,-4]], h: 1, thick: 0.4, color: 'aaa59a' },
    { t: 'wall', path: [[-47,4],[-47,44]], h: 1, thick: 0.4, color: 'aaa59a' },
    {
      t: 'rods',
      color: '55585a',
      lines: [
        [[-47,2.3,-44],[-47,2.3,-4],0.06],
        [[-47,1,-44],[-47,2.4,-44],0.04],
        [[-47,1,-43],[-47,2.4,-43],0.04],
        [[-47,1,-42],[-47,2.4,-42],0.04],
        [[-47,1,-41],[-47,2.4,-41],0.04],
        [[-47,1,-40],[-47,2.4,-40],0.04],
        [[-47,1,-39],[-47,2.4,-39],0.04],
        [[-47,1,-38],[-47,2.4,-38],0.04],
        [[-47,1,-37],[-47,2.4,-37],0.04],
        [[-47,1,-36],[-47,2.4,-36],0.04],
        [[-47,1,-35],[-47,2.4,-35],0.04],
        [[-47,1,-34],[-47,2.4,-34],0.04],
        [[-47,1,-33],[-47,2.4,-33],0.04],
        [[-47,1,-32],[-47,2.4,-32],0.04],
        [[-47,1,-31],[-47,2.4,-31],0.04],
        [[-47,1,-30],[-47,2.4,-30],0.04],
        [[-47,1,-29],[-47,2.4,-29],0.04],
        [[-47,1,-28],[-47,2.4,-28],0.04],
        [[-47,1,-27],[-47,2.4,-27],0.04],
        [[-47,1,-26],[-47,2.4,-26],0.04],
        [[-47,1,-25],[-47,2.4,-25],0.04],
        [[-47,1,-24],[-47,2.4,-24],0.04],
        [[-47,1,-23],[-47,2.4,-23],0.04],
        [[-47,1,-22],[-47,2.4,-22],0.04],
        [[-47,1,-21],[-47,2.4,-21],0.04],
        [[-47,1,-20],[-47,2.4,-20],0.04],
        [[-47,1,-19],[-47,2.4,-19],0.04],
        [[-47,1,-18],[-47,2.4,-18],0.04],
        [[-47,1,-17],[-47,2.4,-17],0.04],
        [[-47,1,-16],[-47,2.4,-16],0.04],
        [[-47,1,-15],[-47,2.4,-15],0.04],
        [[-47,1,-14],[-47,2.4,-14],0.04],
        [[-47,1,-13],[-47,2.4,-13],0.04],
        [[-47,1,-12],[-47,2.4,-12],0.04],
        [[-47,1,-11],[-47,2.4,-11],0.04],
        [[-47,1,-10],[-47,2.4,-10],0.04],
        [[-47,1,-9],[-47,2.4,-9],0.04],
        [[-47,1,-8],[-47,2.4,-8],0.04],
        [[-47,1,-7],[-47,2.4,-7],0.04],
        [[-47,1,-6],[-47,2.4,-6],0.04],
        [[-47,1,-5],[-47,2.4,-5],0.04],
        [[-47,1,-4],[-47,2.4,-4],0.04],
        [[-47,2.3,4],[-47,2.3,44],0.06],
        [[-47,1,4],[-47,2.4,4],0.04],
        [[-47,1,5],[-47,2.4,5],0.04],
        [[-47,1,6],[-47,2.4,6],0.04],
        [[-47,1,7],[-47,2.4,7],0.04],
        [[-47,1,8],[-47,2.4,8],0.04],
        [[-47,1,9],[-47,2.4,9],0.04],
        [[-47,1,10],[-47,2.4,10],0.04],
        [[-47,1,11],[-47,2.4,11],0.04],
        [[-47,1,12],[-47,2.4,12],0.04],
        [[-47,1,13],[-47,2.4,13],0.04],
        [[-47,1,14],[-47,2.4,14],0.04],
        [[-47,1,15],[-47,2.4,15],0.04],
        [[-47,1,16],[-47,2.4,16],0.04],
        [[-47,1,17],[-47,2.4,17],0.04],
        [[-47,1,18],[-47,2.4,18],0.04],
        [[-47,1,19],[-47,2.4,19],0.04],
        [[-47,1,20],[-47,2.4,20],0.04],
        [[-47,1,21],[-47,2.4,21],0.04],
        [[-47,1,22],[-47,2.4,22],0.04],
        [[-47,1,23],[-47,2.4,23],0.04],
        [[-47,1,24],[-47,2.4,24],0.04],
        [[-47,1,25],[-47,2.4,25],0.04],
        [[-47,1,26],[-47,2.4,26],0.04],
        [[-47,1,27],[-47,2.4,27],0.04],
        [[-47,1,28],[-47,2.4,28],0.04],
        [[-47,1,29],[-47,2.4,29],0.04],
        [[-47,1,30],[-47,2.4,30],0.04],
        [[-47,1,31],[-47,2.4,31],0.04],
        [[-47,1,32],[-47,2.4,32],0.04],
        [[-47,1,33],[-47,2.4,33],0.04],
        [[-47,1,34],[-47,2.4,34],0.04],
        [[-47,1,35],[-47,2.4,35],0.04],
        [[-47,1,36],[-47,2.4,36],0.04],
        [[-47,1,37],[-47,2.4,37],0.04],
        [[-47,1,38],[-47,2.4,38],0.04],
        [[-47,1,39],[-47,2.4,39],0.04],
        [[-47,1,40],[-47,2.4,40],0.04],
        [[-47,1,41],[-47,2.4,41],0.04],
        [[-47,1,42],[-47,2.4,42],0.04],
        [[-47,1,43],[-47,2.4,43],0.04],
        [[-47,1,44],[-47,2.4,44],0.04]
      ],
      near: 2
    }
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
