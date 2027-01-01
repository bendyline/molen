// Penshaw Monument: Penshaw Monument on its hill near Sunderland: a roofless Doric temple in blackened sandstone with seven columns along each side, four across each end, and a pediment at both ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'penshaw_monument',
  title: 'Penshaw Monument',
  anchor: [-1.48098712,54.88304161],
  heading: 7,
  description: 'Penshaw Monument on its hill near Sunderland: a roofless Doric temple in blackened sandstone with seven columns along each side, four across each end, and a pediment at both ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '7a6650', trim: '8a745a', roof: '574a3c', base: '8a7a62', glass: '222222' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    { of: { rect: [0,0,31.6,15.9,0] }, h: 1, floors: 1, face: 'blank', slot: 'base', roof: { type: 'flat' } },
    {
      of: { rect: [0,0,30.8,15.2,0] },
      y: 1,
      h: 0.9,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: '7d6d57',
      roof: { type: 'flat' }
    },
    { of: { rect: [0,0,30.6,15,0] }, h: 15, hidden: true }
  ],
  parts: [
    { t: 'column', at: [-14.4,-6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [-14.4,6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [-9.600000000000001,-6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [-9.600000000000001,6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [-4.800000000000001,-6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [-4.800000000000001,6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [-1.7763568394002505e-15,-6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [-1.7763568394002505e-15,6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [4.799999999999999,-6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [4.799999999999999,6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [9.6,-6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [9.6,6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [14.399999999999997,-6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [14.399999999999997,6.6], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [-14.4,-2.2], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [-14.4,2.2], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [14.4,-2.2], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'column', at: [14.4,2.2], y: 1.9, h: 10.4, r: 0.98, order: 'doric', color: '7a6650' },
    { t: 'box', at: [0,12.3,-6.6], size: [30.900000000000002,1.5,2.1], slot: 'trim', color: '6c5a47' },
    { t: 'box', at: [0,12.3,6.6], size: [30.900000000000002,1.5,2.1], slot: 'trim', color: '6c5a47' },
    { t: 'box', at: [-14.4,12.3,0], size: [2.04,1.46,11.04], slot: 'trim', color: '6c5a47' },
    { t: 'box', at: [14.4,12.3,0], size: [2.04,1.46,11.04], slot: 'trim', color: '6c5a47' },
    { t: 'box', at: [0,13.8,-6.6], size: [30.76,1.3,1.96], slot: 'trim', color: '806b52' },
    { t: 'box', at: [0,13.8,6.6], size: [30.76,1.3,1.96], slot: 'trim', color: '806b52' },
    { t: 'box', at: [-14.4,13.8,0], size: [1.9,1.26,11.179999999999998], slot: 'trim', color: '806b52' },
    { t: 'box', at: [14.4,13.8,0], size: [1.9,1.26,11.179999999999998], slot: 'trim', color: '806b52' },
    { t: 'box', at: [0,15.1,-6.6], size: [31.5,0.5,2.7], slot: 'trim', color: '5e5041' },
    { t: 'box', at: [0,15.1,6.6], size: [31.5,0.5,2.7], slot: 'trim', color: '5e5041' },
    { t: 'box', at: [-14.4,15.1,0], size: [2.64,0.46,10.44], slot: 'trim', color: '5e5041' },
    { t: 'box', at: [14.4,15.1,0], size: [2.64,0.46,10.44], slot: 'trim', color: '5e5041' },
    {
      t: 'sheet',
      slot: 'trim',
      color: '75624d',
      faces: [
        [[-15.6,15.6,-8],[-15.6,15.6,8],[-15.6,19.3,0]],
        [[-13.6,15.6,8],[-13.6,15.6,-8],[-13.6,19.3,0]],
        [[-15.6,15.6,8],[-13.6,15.6,8],[-13.6,19.3,0],[-15.6,19.3,0]],
        [[-13.6,15.6,-8],[-15.6,15.6,-8],[-15.6,19.3,0],[-13.6,19.3,0]],
        [[-15.6,15.6,-8],[-13.6,15.6,-8],[-13.6,15.6,8],[-15.6,15.6,8]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '75624d',
      faces: [
        [[15.6,15.6,-8],[15.6,15.6,8],[15.6,19.3,0]],
        [[13.6,15.6,8],[13.6,15.6,-8],[13.6,19.3,0]],
        [[15.6,15.6,8],[13.6,15.6,8],[13.6,19.3,0],[15.6,19.3,0]],
        [[13.6,15.6,-8],[15.6,15.6,-8],[15.6,19.3,0],[13.6,19.3,0]],
        [[15.6,15.6,-8],[13.6,15.6,-8],[13.6,15.6,8],[15.6,15.6,8]]
      ]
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
