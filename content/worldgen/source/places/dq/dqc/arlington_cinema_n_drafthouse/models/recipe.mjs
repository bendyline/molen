// Arlington Cinema 'N' Drafthouse: The Arlington Cinema ’N’ Drafthouse on Columbia Pike, a tan Art Deco movie house: a tall front with upright ribs and a stepped top, a green upright ARLINGTON sign in the middle and a white marquee over the doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arlington_cinema_n_drafthouse',
  title: 'Arlington Cinema \'N\' Drafthouse',
  anchor: [-77.0873091,38.8627521],
  heading: 342.121,
  description: 'The Arlington Cinema ’N’ Drafthouse on Columbia Pike, a tan Art Deco movie house: a tall front with upright ribs and a stepped top, a green upright ARLINGTON sign in the middle and a white marquee over the doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[8.37,17.16],[13.91,-17.45],[4.35,-17.36],[4.38,-15.16],[-14.44,-15.12],[-14.35,17.15]]}],
  parts: []
};

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'c2b298', trim: 'd6cab2', roof: '6e6a62', base: 'a89a82', glass: '2f383f', door: '26282a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 12.4,
      floors: [4.6,4,3.8],
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 2.2,
        h: 0.58,
        lights: [2,1],
        surround: 'none',
        sill: true,
        frame: '2e3134',
        trim: 'd8ccb4',
        rows: { "0": { style: 'shop', bay: 4.6, w: 3, h: 0.6, frame: '2e3134' } }
      },
      faces: { "4": 'blank', "5": 'blank' },
      base: { h: 0.5, out: 0.06 },
      cornice: 'band',
      corniceColor: 'd6cab2',
      roof: { type: 'flat', parapet: 0.8, coping: 'd6cab2' }
    },
    {
      of: { rect: [-2.95,14.2,8.6,6.4,0] },
      h: 15.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: 'd6cab2' }
    },
    {
      of: { rect: [-9.45,14.6,4.4,5.6,0] },
      h: 14.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: 'd6cab2' }
    },
    {
      of: { rect: [3.55,14.6,4.4,5.6,0] },
      h: 14.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: 'd6cab2' }
    }
  ],
  parts: [
    { t: 'box', at: [-13.72,5,17.36], size: [0.55,8.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [-12.95,5,17.36], size: [0.55,8.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [-12.18,5,17.36], size: [0.55,8.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [-11.03,5,17.36], size: [0.55,9.8,0.28], color: 'd6cab2' },
    { t: 'box', at: [-9.98,5,17.36], size: [0.55,9.8,0.28], color: 'd6cab2' },
    { t: 'box', at: [-8.93,5,17.36], size: [0.55,9.8,0.28], color: 'd6cab2' },
    { t: 'box', at: [-7.88,5,17.36], size: [0.55,9.8,0.28], color: 'd6cab2' },
    { t: 'box', at: [1.98,5,17.36], size: [0.55,9.8,0.28], color: 'd6cab2' },
    { t: 'box', at: [3.02,5,17.36], size: [0.55,9.8,0.28], color: 'd6cab2' },
    { t: 'box', at: [4.07,5,17.36], size: [0.55,9.8,0.28], color: 'd6cab2' },
    { t: 'box', at: [5.13,5,17.36], size: [0.55,9.8,0.28], color: 'd6cab2' },
    { t: 'box', at: [6.34,5,17.36], size: [0.55,8.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [7.13,5,17.36], size: [0.55,8.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [7.91,5,17.36], size: [0.55,8.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [-6.35,5,17.36], size: [0.45,11.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [-5.25,5,17.36], size: [0.45,11.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [-0.6500000000000004,5,17.36], size: [0.45,11.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [0.44999999999999973,5,17.36], size: [0.45,11.1,0.28], color: 'd6cab2' },
    { t: 'box', at: [-2.95,6,17.77], size: [1.7,10.4,1], color: '4d6a58' },
    { t: 'boxes', color: 'd6cab2', at: [[-2.95,16.4,17.77,1.1,0.5,0.8,0]] },
    { t: 'sign', at: [-2.95,18.32], y: 15.2, h: 0.85, text: 'A', color: 'eeeadc', d: 0.05, near: 1 },
    { t: 'sign', at: [-2.95,18.32], y: 14.12, h: 0.85, text: 'R', color: 'eeeadc', d: 0.05, near: 1 },
    { t: 'sign', at: [-2.95,18.32], y: 13.04, h: 0.85, text: 'L', color: 'eeeadc', d: 0.05, near: 1 },
    { t: 'sign', at: [-2.95,18.32], y: 11.959999999999999, h: 0.85, text: 'I', color: 'eeeadc', d: 0.05, near: 1 },
    { t: 'sign', at: [-2.95,18.32], y: 10.879999999999999, h: 0.85, text: 'N', color: 'eeeadc', d: 0.05, near: 1 },
    { t: 'sign', at: [-2.95,18.32], y: 9.799999999999999, h: 0.85, text: 'G', color: 'eeeadc', d: 0.05, near: 1 },
    { t: 'sign', at: [-2.95,18.32], y: 8.719999999999999, h: 0.85, text: 'T', color: 'eeeadc', d: 0.05, near: 1 },
    { t: 'sign', at: [-2.95,18.32], y: 7.639999999999999, h: 0.85, text: 'O', color: 'eeeadc', d: 0.05, near: 1 },
    { t: 'sign', at: [-2.95,18.32], y: 6.559999999999999, h: 0.85, text: 'N', color: 'eeeadc', d: 0.05, near: 1 },
    { t: 'box', at: [-2.95,3.5,18.619999999999997], size: [11,1.9,2.8], color: 'e8e6de' },
    { t: 'boxes', color: '4d6a58', at: [[-2.95,3.4,18.64,11.2,0.14,2.9,0],[-2.95,5.4,18.64,11.2,0.14,2.9,0]] },
    { t: 'sign', at: [-2.95,20.06], y: 4.6, h: 0.6, text: 'ARLINGTON', color: '8a2a24', w: 10, d: 0.04 },
    { t: 'sign', at: [-2.95,20.06], y: 3.8, h: 0.55, text: 'CINEMA \'N\' DRAFTHOUSE', color: '222222', w: 10.4, d: 0.04 },
    { t: 'box', at: [-2.95,0,17.25], size: [8,3.4,0.08], color: '1f2224' },
    { t: 'door', at: [-5.15,17.32], w: 1.8, h: 2.9, color: '3a3e40' },
    { t: 'door', at: [-2.95,17.32], w: 1.8, h: 2.9, color: '3a3e40' },
    { t: 'door', at: [-0.75,17.32], w: 1.8, h: 2.9, color: '3a3e40' },
    { t: 'window', at: [-12.4,17.22], y: 0.7, w: 2.6, h: 2.4, head: 'flat' },
    { t: 'window', at: [6,17.22], y: 0.7, w: 3, h: 2.4, head: 'flat' },
    { t: 'box', at: [10.97,6.4,2], size: [0.12,1.3,3.4], deg: 9, color: 'dfe4da' },
    { t: 'box', at: [11.6,10.2,-2], size: [0.12,1.3,3.4], deg: 9, color: 'dfe4da' }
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
