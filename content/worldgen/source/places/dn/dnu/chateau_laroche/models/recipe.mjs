// Chateau Laroche: Chateau Laroche, the Loveland Castle on the Little Miami River: a small hand-built castle of dark river stone with a slender crenellated tower, a broad rounded bastion, slit windows and an arched door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chateau_laroche',
  title: 'Chateau Laroche',
  anchor: [-84.26599047,39.28357571],
  heading: -80.538,
  description: 'Chateau Laroche, the Loveland Castle on the Little Miami River: a small hand-built castle of dark river stone with a slender crenellated tower, a broad rounded bastion, slit windows and an arched door.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 6 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-7.69,-4.27],[-7.72,-1.68],[-9.62,-1.84],[-9.7,0.51],[-9.02,0.4],[-9.17,2.3],[-9.89,2.18],[-10,4.31],[-10.95,4.24],[-11.18,7.08],[-8.59,7.13],[-8.71,6.44],[-6.13,6.49],[-5.98,4.59],[-3.58,4.88],[-3.16,-1.04],[-5.78,-1.31],[-5.33,-4.19]]
    },
    { ring: [[-5.06,-8.22],[-5.33,-4.19],[7.51,-3.06],[7.74,-7.31]] },
    { ring: [[7.78,-8.48],[7.55,-1.42],[8.66,-0.44],[10.52,-0.51],[11.54,-1.39],[12.07,-8.03]] },
    { ring: [[-11.48,-5.98],[-11.75,-1.95],[-7.72,-1.68],[-7.45,-5.71]] },
    { ring: [[-5.98,4.59],[-6.13,7.88],[-2.82,8.04],[-2.63,4.96]] },
    { ring: [[-5.33,-4.19],[-5.78,-1.31],[-2.47,-1.16],[-2.48,-3.97]] }
  ],
  ground: {
    x: -18.3,
    z: -12.5,
    step: 6,
    nx: 8,
    h: [2.6,2.5,2.3,2.3,2.4,2.5,2.5,2.6,1.5,1.4,1.2,1.2,1.2,1.3,1.3,1.3,0.4,0.3,0.2,0.1,0.1,0.1,0.2,0.2,-0.8,-0.9,-1,-1,-1,-0.9,-0.8,-0.8,-2,-2.1,-2.1,-2.2,-2.1,-2,-1.8,-1.8,-3.3,-3.4,-3.6,-3.6,-3.6,-3.5,-3.4,-3.3]
  }
};

const design = {
  tone: { wall: '6e665a', trim: '8a8070', roof: '7a7468', base: '5e574d', glass: '1e1c1a', door: '3e2a1c' },
  mat: { wall: 'stone_drywall', roof: 'gravel', trim: 'stone_drywall' },
  masses: [
    {
      of: 'part:0',
      h: 7,
      floors: 2,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.42, sillAt: 0.3, surround: 'flat', trim: '8a8070' },
      base: { h: 0.5, out: 0.12 },
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.7, gap: 0.55, h: 0.75, t: 0.4 } },
      y: 0.02
    },
    {
      of: 'part:1',
      h: 6.4,
      floors: 2,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.42, sillAt: 0.3, surround: 'flat', trim: '8a8070' },
      base: { h: 0.5, out: 0.12 },
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.7, gap: 0.55, h: 0.75, t: 0.4 } },
      y: 0.02
    },
    {
      of: 'part:2',
      h: 8.6,
      floors: 3,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.42, sillAt: 0.3, surround: 'flat', trim: '8a8070' },
      base: { h: 0.5, out: 0.12 },
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.7, gap: 0.55, h: 0.75, t: 0.4 } },
      y: 0.02
    },
    {
      of: { circle: [10.2,-3.6,3.6,14,0] },
      h: 8.8,
      floors: 3,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.42, sillAt: 0.3, surround: 'flat', trim: '8a8070' },
      base: { h: 0.5, out: 0.12 },
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.7, gap: 0.55, h: 0.75, t: 0.4 } },
      y: 0.02
    },
    {
      of: 'part:3',
      h: 13,
      floors: 4,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.42, sillAt: 0.3, surround: 'flat', trim: '8a8070' },
      base: { h: 0.5, out: 0.12 },
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.7, gap: 0.55, h: 0.75, t: 0.4 } },
      y: 0.02
    },
    {
      of: 'part:4',
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.42, sillAt: 0.3, surround: 'flat', trim: '8a8070' },
      base: { h: 0.5, out: 0.12 },
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.7, gap: 0.55, h: 0.75, t: 0.4 } },
      y: 0.02
    },
    {
      of: 'part:5',
      h: 8.2,
      floors: 3,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.42, sillAt: 0.3, surround: 'flat', trim: '8a8070' },
      base: { h: 0.5, out: 0.12 },
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.7, gap: 0.55, h: 0.75, t: 0.4 } },
      y: 0.02
    },
    {
      of: { circle: [-3.2,6.4,1.5,10,0] },
      h: 11,
      floors: 4,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.42, sillAt: 0.3, surround: 'flat', trim: '8a8070' },
      base: { h: 0.5, out: 0.12 },
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.7, gap: 0.55, h: 0.75, t: 0.4 } },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.6, h: 2.7, head: 'round', surround: 'arch' },
    {
      t: 'wall',
      path: [[-11,7.8],[-14,7.8],[-14,-6]],
      thick: 0.6,
      h: 3.2,
      crenel: { w: 0.7, gap: 0.55, h: 0.75, t: 0.4 }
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
