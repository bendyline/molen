// Globe of Gottorf: The Globe House in the Neuwerk Garden at Gottorf, home of the walk-in Gottorf Globe: a tall white cube-like house with a wide dark window band at the top, a few small windows below, a roof terrace with a light frame and a mast.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'globe_of_gottorf',
  title: 'Globe of Gottorf',
  anchor: [9.54015417,54.51764644],
  heading: -90,
  description: 'The Globe House in the Neuwerk Garden at Gottorf, home of the walk-in Gottorf Globe: a tall white cube-like house with a wide dark window band at the top, a few small windows below, a roof terrace with a light frame and a mast.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-6.68,2.73],[2.16,3.25],[2.16,2.38],[7.18,2.55],[7.36,-2.3],[2.33,-2.47],[2.5,-3.34],[-6.34,-3.69]] }
  ],
  parts: [{"ring":[[2.16,2.38],[7.18,2.55],[7.36,-2.3],[2.33,-2.47]]}]
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e9e6de', trim: 'f4f2ea', roof: 'b8b4aa', base: 'b0aa9c', glass: '2a343a', door: '4a4a48' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: [3.2,3.2,3],
      face: {
        style: 'modern',
        bay: 3,
        w: 0.9,
        h: 0.3,
        sillAt: 0.4,
        rows: { "2": { style: 'modern', bay: 4, w: 3.4, h: 0.62, sillAt: 0.2, lights: [4,2], frame: '3a3e40', glass: '2a343a' } }
      },
      base: { h: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'part:0',
      h: 13.6,
      floors: [3.2,3.2,3.4,3.6],
      face: {
        style: 'modern',
        bay: 3,
        w: 0.9,
        h: 0.3,
        sillAt: 0.4,
        rows: { "3": { style: 'modern', bay: 4, w: 3.4, h: 0.62, sillAt: 0.2, lights: [4,2], frame: '3a3e40', glass: '2a343a' } }
      },
      base: { h: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'column', at: [3,-2], y: 14.2, h: 1.9, r: 0.09, color: 'f4f2ea' },
    { t: 'column', at: [6.8,-2], y: 14.2, h: 1.9, r: 0.09, color: 'f4f2ea' },
    { t: 'column', at: [3,2], y: 14.2, h: 1.9, r: 0.09, color: 'f4f2ea' },
    { t: 'column', at: [6.8,2], y: 14.2, h: 1.9, r: 0.09, color: 'f4f2ea' },
    { t: 'box', at: [4.9,16.1,0], size: [4.2,0.18,4.4], color: 'f4f2ea', deg: 0 },
    { t: 'rods', color: '6a6e70', lines: [[[5,16.2,0],[5,21,0],0.07]] },
    { t: 'door', mass: 1, edge: 0, w: 1.2, h: 2.3, steps: 6 }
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
