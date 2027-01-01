// Kansas Aviation Museum: Wichita's Art Deco municipal airport terminal: buff brick with long rows of dark windows, a higher stepped centre and a square tower carrying a glazed control cab with green trim.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kansas_aviation_museum',
  title: 'Kansas Aviation Museum',
  anchor: [-97.27369213,37.63216692],
  heading: -32.276,
  description: 'Wichita\'s Art Deco municipal airport terminal: buff brick with long rows of dark windows, a higher stepped centre and a square tower carrying a glazed control cab with green trim.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-42.87,12.51],[-30.01,12.52],[-30.01,7.21],[-25.21,7.15],[-25.14,5.25],[-10.69,5.42],[-10.59,14.99],[-2.72,14.93],[-2.66,17.48],[3.51,17.46],[3.32,15.1],[8.43,14.98],[8.4,5.73],[21.26,5.74],[21.1,2.01],[25.89,1.96],[25.87,6.42],[42.99,6.32],[42.93,-12.18],[12.62,-12.02],[12.55,-17.66],[-10.29,-17.82],[-10.36,-12.83],[-24.39,-12.75],[-24.46,-15.3],[-42.96,-15.24]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'd6ae62', trim: 'e2c98e', roof: '8a8478', base: 'a8905e', glass: '2a3840', door: '2a3a3a' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1.6, h: 0.62, surround: 'flat' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0.9500000000000002,-1.5,22.9,23,0] },
      y: 9.2,
      h: 4.8,
      floors: 1,
      face: { style: 'arched', bay: 3.3, w: 1.6, h: 0.7 },
      cornice: 'simple',
      corniceColor: '3f6a62',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [1,-15.35,14,4.699999999999999,0] },
      y: 9.2,
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: '3f6a62',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { apse: [-3,10,6,0,16,0] },
      y: 9.2,
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.2, w: 1.2, h: 0.6 },
      cornice: 'simple',
      corniceColor: '3f6a62',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [5.5,1.5,8,8,0] },
      y: 14,
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 2.2, w: 1 },
      cornice: 'classical',
      corniceColor: '3f6a62',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [5.5,1.5,4.3,8,22.5] },
      y: 21.3,
      h: 3.6,
      floors: 1,
      slot: 'trim',
      color: '3f6a62',
      face: { style: 'curtain', bay: 1.3, glass: '5a86a0', frame: '2f524c' },
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { circle: [5.5,1.5,4.9,8,22.5] },
      y: 25.05,
      h: 0.45,
      floors: 1,
      slot: 'trim',
      color: '3f6a62',
      face: 'blank',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'window', edge: 20, u: 0.5, y: 3.4, w: 10, h: 8.6, head: 'round', surround: 'arch', lights: [6,6] },
    { t: 'door', edge: 20, u: 0.5, w: 3.4, h: 3, lights: [3,1] },
    { t: 'door', edge: 8, w: 2.4, h: 3 },
    { t: 'canopy', edge: 8, w: 5, depth: 2, y: 3.4 },
    { t: 'bands', mass: 0, ys: [8.6], h: 0.35, out: 0.1, color: '3f6a62' },
    { t: 'rods', color: '5a5e62', lines: [[[5.5,25.5,1.5],[5.5,30,1.5],0.09],[[4.4,28.4,1.5],[6.6,28.4,1.5],0.05]] }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
