// Pope–Leighey House: Frank Lloyd Wright’s Pope–Leighey House: a small L-shaped Usonian house of wide weathered cypress boards and red brick, flat roofs with deep eaves, tall narrow glass doors and a band of cut-out clerestory windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pope_leighey_house',
  title: 'Pope–Leighey House',
  anchor: [-77.13595633,38.7194745],
  heading: -70.346,
  description: 'Frank Lloyd Wright’s Pope–Leighey House: a small L-shaped Usonian house of wide weathered cypress boards and red brick, flat roofs with deep eaves, tall narrow glass doors and a band of cut-out clerestory windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 6,
  tone: { wall: '96785a', wall2: '93503e', trim: '8a6a4a', roof: '625c54', base: '93503e', glass: '232c30', door: '6a4a30' },
  mat: { wall: 'wood_painted_lap', wall2: 'brick', roof: 'membrane', base: 'brick', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-7.1,4.6499999999999995,5.199999999999999,8.1,0] },
      h: 3.4,
      floors: 1,
      base: { h: 0.35, out: 0.18, color: '93503e' },
      cornice: 'none',
      roof: { type: 'flat' },
      faces: {
        "1": {
          style: 'curtain',
          bay: 0.8,
          w: 0.62,
          h: 0.84,
          sillAt: 0.03,
          frame: '8a6a48',
          glass: '232c30',
          lights: [1,1],
          surround: 'none'
        }
      }
    },
    {
      of: { rect: [-6.45,-2.75,6.9,6.699999999999999,0] },
      y: 0.02,
      h: 2.7,
      floors: 1,
      base: { h: 0.35, out: 0.18, color: '93503e' },
      cornice: 'none',
      roof: { type: 'flat' },
      faces: { "3": { style: 'ribbon', h: 0.22, sillAt: 0.5, frame: '6a4a30' } }
    },
    {
      of: { rect: [0.7999999999999998,-1.9,7.6,4.8,0] },
      y: 0.04,
      h: 2.55,
      floors: 1,
      base: { h: 0.35, out: 0.18, color: '93503e' },
      cornice: 'none',
      roof: { type: 'flat' },
      faces: {
        "0": {
          style: 'curtain',
          bay: 0.8,
          w: 0.62,
          h: 0.84,
          sillAt: 0.03,
          frame: '8a6a48',
          glass: '232c30',
          lights: [1,1],
          surround: 'none'
        },
        "2": { style: 'ribbon', h: 0.16, sillAt: 0.72, frame: '6a4a30' }
      }
    },
    {
      of: { rect: [6.85,-1.3,4.5,3.1999999999999997,0] },
      y: 0.06,
      h: 2.5,
      floors: 1,
      base: { h: 0.35, out: 0.18, color: '93503e' },
      cornice: 'none',
      roof: { type: 'flat' },
      slot: 'wall2',
      faces: { "0": { style: 'georgian', n: 1, w: 0.6, h: 0.7, frame: 'eeeae0' } }
    },
    {
      of: { rect: [-5.699999999999999,-7.3999999999999995,5.8,2.5999999999999996,0] },
      y: 0.08,
      h: 2.6,
      floors: 1,
      base: { h: 0.35, out: 0.18, color: '93503e' },
      cornice: 'none',
      roof: { type: 'flat' },
      faces: {
        "2": {
          style: 'curtain',
          bay: 0.8,
          w: 0.62,
          h: 0.84,
          sillAt: 0.03,
          frame: '8a6a48',
          glass: '232c30',
          lights: [1,1],
          surround: 'none'
        }
      }
    },
    {
      of: { rect: [-4.7,-1.6,3,2.8,0] },
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-7.1499999999999995,4.75,7.1,10.100000000000001,0] },
      y: 3.45,
      h: 0.26,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '625c54' }
    },
    {
      of: { rect: [-7.4,-3,10.399999999999999,8,0] },
      y: 2.75,
      h: 0.26,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '625c54' }
    },
    {
      of: { rect: [0.8000000000000003,-1.85,9.2,6.7,0] },
      y: 2.6,
      h: 0.26,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '625c54' }
    },
    {
      of: { rect: [6.9,-1.3,5.800000000000001,4.6,0] },
      y: 2.55,
      h: 0.26,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '625c54' }
    },
    {
      of: { rect: [-5.65,-7.65,7.300000000000001,3.7,0] },
      y: 2.66,
      h: 0.26,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '625c54' }
    }
  ],
  parts: [
    { t: 'box', at: [-4.7,3.3000000000000003,-1.6], size: [1.6,1.3,1.2], color: '93503e', slot: 'wall2' },
    { t: 'fins', mass: 0, edge: 1, bay: 0.8, w: 0.09, d: 0.14, y: 0.35, h: 2.85, color: 'a07c56' },
    { t: 'fins', mass: 2, edge: 0, bay: 0.8, w: 0.09, d: 0.14, y: 0.35, h: 2.1, color: 'a07c56' },
    { t: 'bands', mass: 0, edges: [0,2,3], ys: [0.9,1.45,2,2.55], h: 0.06, out: 0.04, color: '6e5640', near: 2 },
    { t: 'bands', mass: 1, edges: [2,3], ys: [0.8,1.25,2.3], h: 0.06, out: 0.04, color: '6e5640', near: 2 },
    { t: 'bands', mass: 2, edges: [1], ys: [0.8,1.3,1.8], h: 0.06, out: 0.04, color: '6e5640', near: 2 },
    { t: 'bands', mass: 4, edges: [0,1,3], ys: [0.8,1.3,1.8], h: 0.06, out: 0.04, color: '6e5640', near: 2 },
    { t: 'box', at: [-4.45,2.83,1.1], size: [0.05,0.34,0.42], slot: 'glass', bars: false },
    { t: 'box', at: [-4.45,2.83,1.8800000000000001], size: [0.05,0.34,0.42], slot: 'glass', bars: false },
    { t: 'box', at: [-4.45,2.83,2.66], size: [0.05,0.34,0.42], slot: 'glass', bars: false },
    { t: 'box', at: [-4.45,2.83,3.44], size: [0.05,0.34,0.42], slot: 'glass', bars: false },
    { t: 'box', at: [-4.45,2.83,4.220000000000001], size: [0.05,0.34,0.42], slot: 'glass', bars: false },
    { t: 'box', at: [-4.45,2.83,5], size: [0.05,0.34,0.42], slot: 'glass', bars: false },
    { t: 'box', at: [-4.45,2.83,5.779999999999999], size: [0.05,0.34,0.42], slot: 'glass', bars: false },
    { t: 'box', at: [-4.45,2.83,6.5600000000000005], size: [0.05,0.34,0.42], slot: 'glass', bars: false },
    { t: 'box', at: [-4.45,2.83,7.34], size: [0.05,0.34,0.42], slot: 'glass', bars: false },
    { t: 'box', at: [-4.45,2.83,8.120000000000001], size: [0.05,0.34,0.42], slot: 'glass', bars: false }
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
