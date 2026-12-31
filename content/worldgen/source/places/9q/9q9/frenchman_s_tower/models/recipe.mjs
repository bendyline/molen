// Frenchman's Tower: Frenchman's Tower, a round red brick folly beside the road at Palo Alto: a plain drum with a projecting brick course, a battlemented top and a tall pointed window that is bricked up.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'frenchman_s_tower',
  title: 'Frenchman\'s Tower',
  anchor: [-122.1618926,37.3961269],
  heading: 0,
  description: 'Frenchman\'s Tower, a round red brick folly beside the road at Palo Alto: a plain drum with a projecting brick course, a battlemented top and a tall pointed window that is bricked up.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a8685a', trim: 'b9786a', base: '8f5548' },
  mat: { wall: 'brick' },
  masses: [
    {
      of: {
        ring: [[2.45,0],[2.37,0.63],[2.12,1.22],[1.73,1.73],[1.23,2.12],[0.63,2.37],[0,2.45],[-0.63,2.37],[-1.22,2.12],[-1.73,1.73],[-2.12,1.22],[-2.37,0.63],[-2.45,0],[-2.37,-0.63],[-2.12,-1.23],[-1.73,-1.73],[-1.23,-2.12],[-0.63,-2.37],[0,-2.45],[0.63,-2.37],[1.23,-2.12],[1.73,-1.73],[2.12,-1.23],[2.37,-0.63]]
      },
      h: 8.7,
      face: 'blank',
      base: { h: 0.35, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat', color: '6d5248' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      slot: 'wall',
      color: '8f5548',
      layers: [[8.45,2.47],[8.65,2.6500000000000004],[8.95,2.6500000000000004],[9,2.45]]
    },
    {
      t: 'wall',
      path: [[2.4,0],[2.32,0.62],[2.08,1.2],[1.7,1.7],[1.2,2.08],[0.62,2.32],[0,2.4],[-0.62,2.32],[-1.2,2.08],[-1.7,1.7],[-2.08,1.2],[-2.32,0.62],[-2.4,0],[-2.32,-0.62],[-2.08,-1.2],[-1.7,-1.7],[-1.2,-2.08],[-0.62,-2.32],[0,-2.4],[0.62,-2.32],[1.2,-2.08],[1.7,-1.7],[2.08,-1.2],[2.32,-0.62]],
      closed: true,
      thick: 0.35,
      y: 8.7,
      h: 0.75,
      color: 'a8685a'
    },
    {
      t: 'boxes',
      at: [[2.36,9.42,0.27,0.55,0.45,0.38,-97.35],[1.91,9.42,1.42,0.55,0.45,0.38,-127.23],[0.95,9.42,2.19,0.55,0.45,0.38,-157.52],[-0.27,9.42,2.36,0.55,0.45,0.38,172.65],[-1.42,9.42,1.91,0.55,0.45,0.38,142.77],[-2.19,9.42,0.95,0.55,0.45,0.38,112.48],[-2.36,9.42,-0.27,0.55,0.45,0.38,82.65],[-1.91,9.42,-1.42,0.55,0.45,0.38,52.77],[-0.95,9.42,-2.19,0.55,0.45,0.38,22.48],[0.27,9.42,-2.36,0.55,0.45,0.38,-7.35],[1.42,9.42,-1.91,0.55,0.45,0.38,-37.23],[2.19,9.42,-0.95,0.55,0.45,0.38,-67.52]],
      color: 'a8685a',
      near: 1
    },
    {
      t: 'sheet',
      color: 'bf8d7c',
      slot: 'wall',
      faces: [
        [[-2.12,5.75,-1.3],[-1.3,5.75,-2.12],[-1.3,7.4,-2.12],[-1.52,7.985,-1.97],[-1.76,8.3,-1.76],[-1.97,7.985,-1.52],[-2.12,7.4,-1.3]]
      ]
    },
    {
      t: 'sheet',
      color: '7d4c42',
      slot: 'wall',
      faces: [
        [[-2.06,5.95,-1.47],[-1.47,5.95,-2.06],[-1.47,7.25,-2.06],[-1.62,7.705,-1.94],[-1.79,7.95,-1.79],[-1.94,7.705,-1.62],[-2.06,7.25,-1.47]]
      ]
    },
    {
      t: 'sheet',
      color: 'b9a89c',
      slot: 'wall',
      near: 2,
      faces: [[[-2.4,0.5,-0.58],[-2.14,0.62,-1.23],[-2.21,1.1,-1.11],[-2.42,0.95,-0.51]]]
    },
    {
      t: 'sheet',
      color: 'b9a89c',
      slot: 'wall',
      near: 2,
      faces: [[[-1.47,1.3,-1.99],[-1.17,1.4000000000000001,-2.18],[-1.23,1.8,-2.14],[-1.49,1.675,-1.97]]]
    },
    {
      t: 'sheet',
      color: 'b4a296',
      slot: 'wall',
      near: 2,
      faces: [[[-1.15,0.35,-2.18],[-0.59,0.43,-2.4],[-0.71,0.75,-2.37],[-1.21,0.65,-2.16]]]
    },
    {
      t: 'sheet',
      color: 'b9a89c',
      slot: 'wall',
      near: 2,
      faces: [[[-1.91,2.3,-1.56],[-1.71,2.36,-1.79],[-1.75,2.5999999999999996,-1.74],[-1.93,2.525,-1.54]]]
    },
    {
      t: 'sheet',
      color: 'b9a89c',
      slot: 'wall',
      near: 2,
      faces: [[[-0.46,2.9,-2.43],[-0.21,2.96,-2.46],[-0.26,3.1999999999999997,-2.46],[-0.48,3.125,-2.42]]]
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
