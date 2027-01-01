// Railway Museum of Athens: The Railway Museum of Athens: a small white depot front with a blue name board on its flat roof, a flag, a plain door and rows of tall narrow windows along the side, beside the rails.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'railway_museum_of_athens',
  title: 'Railway Museum of Athens',
  anchor: [23.7203475,38.00979685],
  heading: -17.103,
  description: 'The Railway Museum of Athens: a small white depot front with a blue name board on its flat roof, a flag, a plain door and rows of tall narrow windows along the side, beside the rails.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.89,5.43],[-13.5,9.86],[-12.83,10.06],[-13.1,10.96],[13.54,10.79],[12.59,-10.91],[-8.77,-10.35],[-14,4.28]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'e8e8e2', trim: 'f2f2ee', base: 'a8a49a', roof: '9a9c9a', glass: '2f3a44', door: '44505a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 2.1, w: 0.8, h: 0.66, sillAt: 0.14, lights: [1,3], trim: 'c9ccd0', frame: '3a4048' },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank', "4": 'blank', "5": 'blank', "6": 'blank', "7": 'blank' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-14,4.3],[-8.8,-10.3],[-2.8,-8.2],[-8,6.4]] },
      h: 8,
      floors: [4,3.6],
      face: { style: 'modern', bay: 3, w: 1.6, h: 0.5, frame: '3a4048' },
      base: { h: 0.4, out: 0.12 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, u: 0.35, w: 1.5, h: 2.7, steps: 1 },
    { t: 'boxes', slot: 'trim', color: '27364e', at: [[-11.9,8.9,-3.2,8.6,1.25,0.2,-70.3]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4f4f0',
      near: 1,
      at: [[-11.378,9.793,-5.065,0.107,0.107,0.1,109.75789996934225],[-11.523,9.793,-4.662,0.107,0.107,0.1,109.75789996934225],[-11.396,9.686,-5.014,0.214,0.107,0.1,109.75789996934225],[-11.505,9.686,-4.712,0.214,0.107,0.1,109.75789996934225],[-11.378,9.15,-5.065,0.107,0.536,0.1,109.75789996934225],[-11.451,9.471,-4.863,0.107,0.214,0.1,109.75789996934225],[-11.523,9.15,-4.662,0.107,0.536,0.1,109.75789996934225],[-11.61,9.257,-4.42,0.107,0.643,0.1,109.75789996934225],[-11.755,9.257,-4.016,0.107,0.643,0.1,109.75789996934225],[-11.682,9.15,-4.218,0.321,0.107,0.1,109.75789996934225],[-11.932,9.793,-3.522,0.429,0.107,0.1,109.75789996934225],[-11.842,9.579,-3.774,0.107,0.214,0.1,109.75789996934225],[-11.914,9.471,-3.573,0.321,0.107,0.1,109.75789996934225],[-11.987,9.257,-3.371,0.107,0.214,0.1,109.75789996934225],[-11.896,9.15,-3.623,0.429,0.107,0.1,109.75789996934225],[-12.146,9.793,-2.927,0.536,0.107,0.1,109.75789996934225],[-12.073,9.579,-3.129,0.107,0.214,0.1,109.75789996934225],[-12.128,9.471,-2.978,0.429,0.107,0.1,109.75789996934225],[-12.073,9.257,-3.129,0.107,0.214,0.1,109.75789996934225],[-12.146,9.15,-2.927,0.536,0.107,0.1,109.75789996934225],[-12.305,9.257,-2.484,0.107,0.643,0.1,109.75789996934225],[-12.45,9.257,-2.08,0.107,0.643,0.1,109.75789996934225],[-12.378,9.15,-2.282,0.321,0.107,0.1,109.75789996934225],[-12.537,9.793,-1.839,0.107,0.107,0.1,109.75789996934225],[-12.682,9.793,-1.435,0.107,0.107,0.1,109.75789996934225],[-12.555,9.686,-1.788,0.214,0.107,0.1,109.75789996934225],[-12.664,9.686,-1.486,0.214,0.107,0.1,109.75789996934225],[-12.537,9.15,-1.839,0.107,0.536,0.1,109.75789996934225],[-12.609,9.471,-1.637,0.107,0.214,0.1,109.75789996934225],[-12.682,9.15,-1.435,0.107,0.536,0.1,109.75789996934225]]
    },
    { t: 'flag', at: [-12.5,3], y: 8.4, h: 4, color: '3a6ab8' },
    { t: 'wall', path: [[-15.6,3.5],[-10.8,-10]], thick: 0.12, h: 1.3, color: 'eeeeea' },
    { t: 'boxes', slot: 'trim', color: 'e2d8c0', at: [[0,0.9,13.6,9,2.3,2.4,0]] },
    { t: 'boxes', slot: 'trim', color: '7a5a42', at: [[0,0.9,13.6,9.1,1,2.5,0]] },
    { t: 'boxes', slot: 'trim', color: '8a8a86', at: [[0,3.2,13.6,9.4,0.3,2.6,0]] },
    {
      t: 'boxes',
      at: [[-3.3,2.1,14.85,1,0.9,0.06,0],[-1.9,2.1,14.85,1,0.9,0.06,0],[-0.5,2.1,14.85,1,0.9,0.06,0],[0.9,2.1,14.85,1,0.9,0.06,0],[2.3,2.1,14.85,1,0.9,0.06,0]],
      near: 1,
      slot: 'glass'
    },
    { t: 'boxes', slot: 'trim', color: '26262a', at: [[-2.8,0,13.6,1.8,0.9,1.8,0],[2.8,0,13.6,1.8,0.9,1.8,0]] },
    {
      t: 'rods',
      color: '5a524a',
      near: 1,
      lines: [[[-14,0.12,12.9],[13,0.12,12.9],0.09],[[-14,0.12,14.3],[13,0.12,14.3],0.09]]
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
