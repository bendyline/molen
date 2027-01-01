// West Virginia State Museum: The West Virginia State Museum in the Culture Center on the Capitol grounds: windowless blocks of pale stone, two of them projecting toward the Capitol and raised over shadowed ground floors, with a deep dark glass entrance between them under the recessed middle block.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'west_virginia_state_museum',
  title: 'West Virginia State Museum',
  anchor: [-81.61410019,38.33772849],
  heading: 19.832,
  description: 'The West Virginia State Museum in the Culture Center on the Capitol grounds: windowless blocks of pale stone, two of them projecting toward the Capitol and raised over shadowed ground floors, with a deep dark glass entrance between them under the recessed middle block.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-35.24,19.68],[-17.61,19.55],[-17.53,-19.56],[-34.93,-19.52],[-34.88,-14.55],[-29.48,-14.75],[-29.66,14.44],[-35.14,14.43]]
    }
  ]
};

const design = {
  front: 11,
  tone: { wall: 'cfc3a8', trim: 'd9cfb8', roof: '8d8a84', base: '9a8f7c', door: '2c2e30', glass: '222a2e' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-5.85,0,47.7,63.8,0] },
      h: 15.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [23.6,-21.9,11.2,19.6,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      color: '8c8270',
      face: { style: 'curtain', bay: 2.2, glass: '222a2e', frame: '3c3a36' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [23.6,22.2,11.2,20,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      color: '8c8270',
      face: { style: 'curtain', bay: 2.2, glass: '222a2e', frame: '3c3a36' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [26.3,-22,16.4,20.2,0] },
      y: 4.6,
      h: 13.6,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [26.2,22.4,16.8,20,0] },
      y: 4.6,
      h: 13.2,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [23.5,0.1,11,23.8,0] },
      y: 0.02,
      h: 6.4,
      floors: 1,
      face: { style: 'curtain', bay: 2.2, glass: '222a2e', frame: '3c3a36' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [24,0.1,12,24.2,0] },
      y: 6.45,
      h: 8.2,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:0',
      y: 15.5,
      h: 6.5,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [31.4,0,0.1], size: [4,0.45,22], color: 'b4ab98' },
    { t: 'canopy', mass: 5, edge: 1, w: 14, depth: 2.4, y: 3.6, color: 'b4ab98' },
    { t: 'door', at: [29.02,0.1], deg: -90, w: 4, h: 3, color: '1c2022' },
    { t: 'box', at: [34.53,4.7,-29.69], size: [0.06,13.3,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.53,4.7,-26.39], size: [0.06,13.3,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.53,4.7,-23.09], size: [0.06,13.3,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.53,4.7,-19.79], size: [0.06,13.3,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.53,4.7,-16.490000000000002], size: [0.06,13.3,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.53,4.7,-13.190000000000001], size: [0.06,13.3,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.63,4.7,14.809999999999999], size: [0.06,12.900000000000002,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.63,4.7,18.11], size: [0.06,12.900000000000002,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.63,4.7,21.41], size: [0.06,12.900000000000002,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.63,4.7,24.71], size: [0.06,12.900000000000002,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [34.63,4.7,28.009999999999998], size: [0.06,12.900000000000002,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [30.03,6.6,-9.690000000000001], size: [0.06,7.800000000000001,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [30.03,6.6,-6.390000000000001], size: [0.06,7.800000000000001,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [30.03,6.6,-3.09], size: [0.06,7.800000000000001,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [30.03,6.6,0.20999999999999908], size: [0.06,7.800000000000001,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [30.03,6.6,3.51], size: [0.06,7.800000000000001,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [30.03,6.6,6.809999999999999], size: [0.06,7.800000000000001,0.09], color: 'a89d86', near: 2 },
    { t: 'box', at: [30.03,6.6,10.11], size: [0.06,7.800000000000001,0.09], color: 'a89d86', near: 2 }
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
