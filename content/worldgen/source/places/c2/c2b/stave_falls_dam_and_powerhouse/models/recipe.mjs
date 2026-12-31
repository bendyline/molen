// Stave Falls Dam and Powerhouse: The Stave Falls powerhouse on the Stave River: the old cream-white generating hall, now a visitor centre, with tall rows of windows and pilasters and a teal glass gable over its entrance, and the long low flat-roofed powerhouse with strip windows to the east.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stave_falls_dam_and_powerhouse',
  title: 'Stave Falls Dam and Powerhouse',
  anchor: [-122.35606,49.2286893],
  heading: 5.315,
  description: 'The Stave Falls powerhouse on the Stave River: the old cream-white generating hall, now a visitor centre, with tall rows of windows and pilasters and a teal glass gable over its entrance, and the long low flat-roofed powerhouse with strip windows to the east.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-33.52,-3.56],[30.07,-2.03],[30.53,-24.39],[-33.03,-25.53]] },
    { ring: [[-33.76,4.5],[33.18,6.1],[33.4,-1.95],[-33.52,-3.56]] },
    {
      ring: [[-30.67,29.28],[15.66,30.45],[18.1,27.28],[18.24,16.11],[20.71,9.02],[22.49,9.06],[22.39,5.93],[-29.62,4.69]]
    },
    { ring: [[-15.97,-25.36],[27.78,-24.53],[27.47,-29.98],[-15.88,-30.65]] }
  ],
  ground: {
    x: -38.1,
    z: -35,
    step: 8,
    nx: 23,
    h: [16.7,16.1,15.8,15.4,14.7,13.9,12.8,11.4,9.9,8.5,7.3,6.5,5.7,4.9,4.3,4,5.3,7.4,10,12.6,15.1,17.5,19.1,14.9,14.6,14.3,13.9,13.4,12.5,11.4,9.8,8.3,6.9,6,5.4,4.9,4.2,3.6,3,3.6,4.8,6.8,9.4,12,14.5,16.5,12.4,12.3,11.7,11.2,10.7,9.8,8.9,7.8,6.7,5.8,5.2,4.8,4.4,3.8,3.2,2.5,2.2,2.5,3.7,6.3,9,11.5,13.5,9.2,9.1,8.3,7.6,7,6.4,5.9,5.5,5.3,5.2,5.1,5,4.7,4.1,3.4,2.5,1.2,0.4,0.9,3.2,6.1,8.5,10.4,4.7,3.9,3,2.3,1.8,1.8,2.1,2.8,3.7,4.8,5.2,5.3,5,4.5,3.8,2.8,1,-0.8,-1,0.7,3.5,5.7,7.4,0.2,-1,-2,-2.6,-2.8,-2.2,-1,0.9,2.7,4.5,5.4,5.9,5.6,5.2,4.5,3.2,1,-1.5,-2.4,-1.6,0.7,2.5,3.9,-3.5,-5.4,-6.6,-7.2,-7,-5.7,-3.4,-0.6,2,4.2,5.5,6.4,6.2,5.8,5.2,3.8,1.4,-1.7,-3.5,-3.8,-2.2,-0.7,0.3,-6.1,-8.1,-9.2,-9.6,-9.1,-7.4,-4.3,-1.2,1.7,3.9,5.6,6.8,6.8,6.5,6,4.4,1.8,-1.7,-4.3,-5.7,-5.1,-4.2,-3.4,-8,-10,-11,-11,-9.9,-7.8,-4.1,-0.9,1.9,3.9,5.5,6.9,7.3,7.2,6.7,4.9,2.2,-1.7,-5,-7.4,-7.5,-7,-6.5,-8.6,-10.5,-11.5,-11.2,-9.7,-7.3,-3.4,-0.3,2.3,4,5.6,7.1,7.5,7.4,6.7,4.7,1.9,-2.2,-5.8,-8.8,-9.4,-9.5,-9]
  }
};

const design = {
  front: 1,
  tone: { wall: 'cfccc0', trim: 'e0ded4', roof: '8e8c84', base: '8a867c', glass: '2a3c44', door: '3c5056' },
  mat: { wall: 'concrete_plain', roof: 'membrane' },
  masses: [
    {
      of: 'part:0',
      h: 15,
      floors: [1.4,1,1],
      face: { style: 'classical', bay: 3.4, w: 1.7, h: 0.66, head: 'flat', surround: 'flat', lights: [2,3] },
      pilasters: { bay: 6.8, w: 0.8, d: 0.3 },
      base: { h: 1.2, out: 0.12 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 9, gableColor: 'cfccc0', over: 0.2 }
    },
    {
      of: 'part:1',
      h: 11.6,
      floors: 2,
      face: { style: 'classical', bay: 3.2, w: 1.5, h: 0.62, head: 'flat', surround: 'flat', lights: [2,3] },
      base: { h: 1.2, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:2',
      h: 9,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.6, h: 0.64, head: 'flat', surround: 'flat', lights: [2,3] },
      pilasters: { bay: 6, w: 0.7, d: 0.25 },
      base: { h: 1.2, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: 'part:3',
      h: 6,
      floors: 1,
      face: { style: 'classical', bay: 4, w: 1.6, h: 0.55, head: 'flat', surround: 'flat', lights: [2,3] },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [24.9,13.3,5.400000000000002,10.600000000000001,0] },
      h: 10,
      y: 0.02,
      floors: [1,1.2],
      color: 'e0ded4',
      face: { style: 'curtain', bay: 1.3 },
      cornice: 'band',
      roof: { type: 'gable', pitch: 27, gables: [0,2], gableColor: '4e8a92', over: 0.2, color: 'e4e4de' }
    },
    {
      of: { ring: [[76.1,-16.7],[129.2,-25],[132.6,-3.3],[91.3,3.6],[79.5,5.1]] },
      h: 8.6,
      floors: 2,
      face: { style: 'ribbon', h: 0.34 },
      base: { h: 0.8, out: 0.1 },
      cornice: 'band',
      corniceColor: '8c8a82',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 4, edge: 0, y: 3.4, w: 6, depth: 1.8, color: 'd8dad6' },
    { t: 'door', mass: 4, edge: 0, w: 3.2, h: 3, lights: [4,1] },
    { t: 'turned', at: [92,-12], color: 'b8bab6', layers: [[8.6,0.7],[9.8,0.7],[10,1.1],[10.5,0.2]] },
    { t: 'turned', at: [106,-13], color: 'b8bab6', layers: [[8.6,0.7],[9.8,0.7],[10,1.1],[10.5,0.2]] },
    { t: 'turned', at: [118,-14], color: 'b8bab6', layers: [[8.6,0.7],[9.8,0.7],[10,1.1],[10.5,0.2]] },
    {
      t: 'rods',
      lines: [[[123.5,-0.3,1.6],[123.5,12,1.6],0.09],[[124.5,-0.3,1.6],[124.5,12,1.6],0.09]],
      color: '9aa0a2'
    },
    {
      t: 'rods',
      lines: [
        [[123.5,0,1.6],[124.5,0,1.6],0.04],
        [[123.5,0.85,1.6],[124.5,0.85,1.6],0.04],
        [[123.5,1.7,1.6],[124.5,1.7,1.6],0.04],
        [[123.5,2.55,1.6],[124.5,2.55,1.6],0.04],
        [[123.5,3.4,1.6],[124.5,3.4,1.6],0.04],
        [[123.5,4.25,1.6],[124.5,4.25,1.6],0.04],
        [[123.5,5.1,1.6],[124.5,5.1,1.6],0.04],
        [[123.5,5.95,1.6],[124.5,5.95,1.6],0.04],
        [[123.5,6.8,1.6],[124.5,6.8,1.6],0.04],
        [[123.5,7.6499999999999995,1.6],[124.5,7.6499999999999995,1.6],0.04],
        [[123.5,8.5,1.6],[124.5,8.5,1.6],0.04],
        [[123.5,9.35,1.6],[124.5,9.35,1.6],0.04],
        [[123.5,10.2,1.6],[124.5,10.2,1.6],0.04],
        [[123.5,11.049999999999999,1.6],[124.5,11.049999999999999,1.6],0.04]
      ],
      color: '9aa0a2',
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
