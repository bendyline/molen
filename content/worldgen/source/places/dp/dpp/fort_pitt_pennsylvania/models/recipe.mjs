// Fort Pitt (Pennsylvania): The Fort Pitt Block House: a small five sided brick redoubt at the Point in Pittsburgh, with two dark timber courses pierced by loopholes, a stone door surround and a steep shingled pyramid roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_pitt_pennsylvania',
  title: 'Fort Pitt (Pennsylvania)',
  anchor: [-80.009838,40.4411988],
  heading: 23,
  description: 'The Fort Pitt Block House: a small five sided brick redoubt at the Point in Pittsburgh, with two dark timber courses pierced by loopholes, a stone door surround and a steep shingled pyramid roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-0.75,-3.89],[-3.96,0.19],[-0.33,4.08],[5.28,3.93],[5.25,-3.71]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8c5a4a', roof: '57493d', trim: 'b3aa99', base: '7d7468' },
  mat: { wall: 'brick', roof: 'shingle_cedar' },
  masses: [
    {
      of: 'plan',
      h: 4.5,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      corniceColor: '4a3a2c',
      base: { h: 0.5, out: 0.08, color: '7d7468' },
      roof: { type: 'hip', pitch: 38, over: 0.55 }
    }
  ],
  parts: [
    { t: 'bands', ys: [1.55,3.4], h: 0.34, d: 0.09, color: '4a3a2c' },
    {
      t: 'boxes',
      at: [[5.33,1.66,-2.94,0.5,0.13,0.05,-89.25],[5.33,3.51,-2.94,0.5,0.13,0.05,-89.25],[5.35,1.66,-1.42,0.5,0.13,0.05,-89.25],[5.35,3.51,-1.42,0.5,0.13,0.05,-89.25],[5.37,1.66,0.1,0.5,0.13,0.05,-89.25],[5.37,3.51,0.1,0.5,0.13,0.05,-89.25],[5.39,1.66,1.62,0.5,0.13,0.05,-89.25],[5.39,3.51,1.62,0.5,0.13,0.05,-89.25],[5.41,1.66,3.14,0.5,0.13,0.05,-89.25],[5.41,3.51,3.14,0.5,0.13,0.05,-89.25],[4.6,1.66,4.04,0.5,0.13,0.05,-177.95],[4.6,3.51,4.04,0.5,0.13,0.05,-177.95],[3.2,1.66,4.09,0.5,0.13,0.05,-177.95],[3.2,3.51,4.09,0.5,0.13,0.05,-177.95],[1.8,1.66,4.14,0.5,0.13,0.05,-177.95],[1.8,3.51,4.14,0.5,0.13,0.05,-177.95],[0.4,1.66,4.19,0.5,0.13,0.05,-177.95],[0.4,3.51,4.19,0.5,0.13,0.05,-177.95],[-0.85,1.66,3.7,0.5,0.13,0.05,133.49],[-0.85,3.51,3.7,0.5,0.13,0.05,133.49],[-1.77,1.66,2.72,0.5,0.13,0.05,133.49],[-1.77,3.51,2.72,0.5,0.13,0.05,133.49],[-2.7,1.66,1.75,0.5,0.13,0.05,133.49],[-2.7,3.51,1.75,0.5,0.13,0.05,133.49],[-3.62,1.66,0.77,0.5,0.13,0.05,133.49],[-3.62,3.51,0.77,0.5,0.13,0.05,133.49],[-3.68,1.66,-0.39,0.5,0.13,0.05,51.17],[-3.68,3.51,-0.39,0.5,0.13,0.05,51.17],[-2.86,1.66,-1.41,0.5,0.13,0.05,51.17],[-2.86,3.51,-1.41,0.5,0.13,0.05,51.17],[-2.03,1.66,-2.44,0.5,0.13,0.05,51.17],[-2.03,3.51,-2.44,0.5,0.13,0.05,51.17],[-1.21,1.66,-3.46,0.5,0.13,0.05,51.17],[-1.21,3.51,-3.46,0.5,0.13,0.05,51.17],[0.04,1.66,-3.99,0.5,0.13,0.05,-1.94],[0.04,3.51,-3.99,0.5,0.13,0.05,-1.94],[1.52,1.66,-3.94,0.5,0.13,0.05,-1.94],[1.52,3.51,-3.94,0.5,0.13,0.05,-1.94],[2.99,1.66,-3.89,0.5,0.13,0.05,-1.94],[2.99,3.51,-3.89,0.5,0.13,0.05,-1.94],[4.47,1.66,-3.84,0.5,0.13,0.05,-1.94],[4.47,3.51,-3.84,0.5,0.13,0.05,-1.94]],
      color: '17110d',
      near: 1
    },
    { t: 'door', edge: 2, u: 0.5, w: 1, h: 2, hood: 'pediment', surround: 'flat', color: '3d2c20', trim: 'b3aa99' }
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
