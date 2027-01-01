// Sandgate Castle: Remaining round keep of a Henrician coastal fort in rough brown stone, now capped by a glazed lantern room under a low dark cone roof, with lower curved walls beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sandgate_castle',
  title: 'Sandgate Castle',
  anchor: [1.14882813,51.07343771],
  heading: 45,
  description: 'Remaining round keep of a Henrician coastal fort in rough brown stone, now capped by a glazed lantern room under a low dark cone roof, with lower curved walls beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-3.19,4.29],[-1.59,5.08],[0.01,5.35],[1.73,4.95],[3.19,4.29],[4.25,2.96],[5.04,1.38],[5.31,-0.22],[4.91,-2.21],[3.98,-3.67],[2.52,-4.86],[0.66,-5.39],[-1.2,-5.4],[-2.92,-4.73],[-4.37,-3.54],[-5.17,-1.94],[-5.44,-0.09],[-5.3,1.64],[-4.38,3.1]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: '9c8a6c', trim: 'b2a284', roof: '4a4744', base: '8a7a60', glass: '33424c', metal: 'e4e2da' },
  mat: { wall: 'stone_drywall', roof: 'metal_painted', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 9.6,
      floors: 2,
      face: { style: 'arched', bay: 6, w: 0.8, h: 0.28, rows: { "0": 'blank' } },
      base: { h: 1.4, out: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { circle: [0,0,4,18,0] },
      y: 9.6,
      h: 2.2,
      floors: 1,
      face: { style: 'curtain', bay: 1.1 },
      base: false,
      cornice: 'none',
      color: 'e4e2da',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,4.1,18,0] },
      y: 11.8,
      h: 0.25,
      floors: 1,
      color: 'e4e2da',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'cone', rise: 2.2, over: 0.9 }
    }
  ],
  parts: [
    { t: 'wall', path: [[-4.6,2],[-10,4.6],[-15,3],[-16.6,-3],[-12,-8],[-4,-7.4]], h: 6.4, thick: 1.6 },
    { t: 'wall', path: [[-16,7.4],[-6,9],[5,8.6],[10,3]], h: 2.6, thick: 1 }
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
