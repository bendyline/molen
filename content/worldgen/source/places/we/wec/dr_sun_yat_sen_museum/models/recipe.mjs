// Dr Sun Yat-sen Museum: Kom Tong Hall, a red-brick Edwardian mansion with a granite ground floor of arches, a bowed front with tall white columns over balconies, and a white balustrade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dr_sun_yat_sen_museum',
  title: 'Dr Sun Yat-sen Museum',
  anchor: [114.15080138,22.28200296],
  heading: 43.025,
  description: 'Kom Tong Hall, a red-brick Edwardian mansion with a granite ground floor of arches, a bowed front with tall white columns over balconies, and a white balustrade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.61,-9.94],[5.95,-10.89],[2.23,-10.83],[-2.89,-9.43],[-7.59,-9.59],[-12.09,-3.5],[-12.13,-2.72],[-10.26,0.08],[-16.13,0.27],[-17.16,1.61],[-16.97,7.48],[-11.69,7.46],[-11.59,10.01],[-4.73,9.66],[-4.85,7.51],[2.58,7.37],[2.65,11.09],[16.94,10.6],[16.48,-10.13]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a44c3a', trim: 'eee9da', roof: '8c8a84', base: 'aaa498', glass: '2c343a', door: '33261e' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 14.6,
      floors: [5,4.8,4.8],
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.64, surround: 'flat', rows: { "0": { style: 'arched', w: 1.8, h: 0.7 } } },
      base: { h: 1.4, out: 0.15 },
      courses: [1,2],
      quoins: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2, coping: 'eee9da' }
    },
    {
      of: 'plan',
      grow: 0.12,
      h: 5.1,
      floors: 1,
      color: 'aaa498',
      face: { style: 'arched', bay: 3, w: 2, h: 0.72 },
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-9.2,-5.6,3.4,16,0] },
      h: 16,
      floors: [5,5.5,5.5],
      y: 0.02,
      face: { style: 'georgian', bay: 2.6, w: 1, rows: { "0": 'blank' } },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'dome', rise: 1.6 }
    },
    {
      of: { rect: [0,-3.5,8,9,0] },
      y: 15.7,
      h: 2.6,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.2 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    }
  ],
  parts: [
    { t: 'column', at: [10.4,-10.9], y: 5.3, h: 8.9, r: 0.36, order: 'ionic' },
    { t: 'column', at: [6,-11.9], y: 5.3, h: 8.9, r: 0.36, order: 'ionic' },
    { t: 'column', at: [2.2,-11.8], y: 5.3, h: 8.9, r: 0.36, order: 'ionic' },
    { t: 'column', at: [-2.7,-10.5], y: 5.3, h: 8.9, r: 0.36, order: 'ionic' },
    { t: 'column', at: [-7.4,-10.6], y: 5.3, h: 8.9, r: 0.36, order: 'ionic' },
    {
      t: 'rods',
      color: 'eee9da',
      slot: 'trim',
      lines: [
        [[10.6,14.3,-10.9],[6,14.3,-11.9],0.45],
        [[10.6,9.9,-10.6],[6,9.9,-11.6],0.16],
        [[10.6,5.2,-10.6],[6,5.2,-11.6],0.22],
        [[6,14.3,-11.9],[2.2,14.3,-11.8],0.45],
        [[6,9.9,-11.6],[2.2,9.9,-11.5],0.16],
        [[6,5.2,-11.6],[2.2,5.2,-11.5],0.22],
        [[2.2,14.3,-11.8],[-2.9,14.3,-10.4],0.45],
        [[2.2,9.9,-11.5],[-2.9,9.9,-10.1],0.16],
        [[2.2,5.2,-11.5],[-2.9,5.2,-10.1],0.22],
        [[-2.9,14.3,-10.4],[-7.6,14.3,-10.6],0.45],
        [[-2.9,9.9,-10.1],[-7.6,9.9,-10.299999999999999],0.16],
        [[-2.9,5.2,-10.1],[-7.6,5.2,-10.299999999999999],0.22]
      ]
    },
    { t: 'door', mass: 2, edge: 11, w: 1.8, h: 3.2 }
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
