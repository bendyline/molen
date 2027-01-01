// Fort Christanna: Fort Christanna monument: an old iron cannon lying on a tapered granite block, with an interpretive panel beside it. Nothing of the fort stands above ground.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_christanna',
  title: 'Fort Christanna',
  anchor: [-77.868611,36.715833],
  heading: 31,
  description: 'Fort Christanna monument: an old iron cannon lying on a tapered granite block, with an interpretive panel beside it. Nothing of the fort stands above ground.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b9bab6', trim: 'b9bab6', base: '8a8b88' },
  mat: { wall: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'boxes', slot: 'base', color: '9a9b96', at: [[0,0,0,2.2,0.4,1.5,0]], near: 0 },
    { t: 'prism', of: { rect: [0,0,1.5,0.95,0] }, y: 0.4, h: 1.25, inset: 0.15, color: 'c2c3be' },
    {
      t: 'rods',
      color: '5e3c30',
      near: 0,
      lines: [
        [[-1.15,1.9,0],[0.2,1.9,0],0.27],
        [[0.2,1.9,0],[1.25,1.9,0],0.2],
        [[-1.35,1.9,0],[-1.15,1.9,0],0.13],
        [[1.15,1.9,0],[1.3,1.9,0],0.25]
      ]
    },
    { t: 'boxes', slot: 'trim', color: '3a3a38', at: [[2.6,0,-1.2,0.1,1,0.1,0],[3.8,0,-1.2,0.1,1,0.1,0]] },
    { t: 'boxes', slot: 'trim', color: 'e8ecee', at: [[3.2,1,-1.2,1.7,0.7,0.12,0]], near: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6a6c68',
      at: [[0,0.8,0.45,0.95,0.05,0.02,0],[0,1,0.44,0.8,0.05,0.02,0],[0,1.2,0.42,0.9,0.05,0.02,0]],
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
