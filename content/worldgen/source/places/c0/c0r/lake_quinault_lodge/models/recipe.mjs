// Lake Quinault Lodge: Rustic 1926 lodge in brown cedar shingles with splayed wings, long rows of white-framed windows, steep shake roofs with dormers, a tall central stone chimney and a small lantern on the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lake_quinault_lodge',
  title: 'Lake Quinault Lodge',
  anchor: [-123.84823034,47.46695059],
  heading: -35.218,
  description: 'Rustic 1926 lodge in brown cedar shingles with splayed wings, long rows of white-framed windows, steep shake roofs with dormers, a tall central stone chimney and a small lantern on the ridge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-21.12,2.25],[-29.53,10.65],[-21.88,18.02],[-10.94,6.72],[10.41,7.96],[22.52,20.22],[32.35,10.84],[21.55,0.25],[29.9,-8.43],[18.85,-20.43],[6.2,-8.11],[9.57,-4.49],[-11.36,-4.94],[-25.05,-18.79],[-33.33,-10.56]]
    }
  ],
  parts: [],
  ground: {
    x: -37.8,
    z: -25.4,
    step: 6,
    nx: 14,
    h: [-2.6,-2.6,-2.5,-2.4,-2.4,-2.4,-2.3,-2.2,-2.1,-2.1,-2.1,-2.1,-2.1,-2,-2.1,-2.1,-2,-1.9,-1.9,-1.8,-1.8,-1.7,-1.6,-1.5,-1.5,-1.5,-1.5,-1.5,-1.6,-1.6,-1.5,-1.4,-1.3,-1.3,-1.2,-1.2,-1,-1,-1,-1,-1,-0.9,-1.2,-1.1,-1,-0.9,-0.8,-0.7,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,0,0,0,0.1,0.1,0.2,-0.2,-0.1,0,0.2,0.3,0.4,0.4,0.5,0.5,0.5,0.6,0.6,0.7,0.7,0.4,0.5,0.6,0.7,0.8,0.9,1,1,1,1.1,1,1.1,1.1,1.1,1,1.1,1.2,1.3,1.4,1.5,1.5,1.6,1.6,1.6,1.6,1.6,1.6,1.7,1.5,1.7,1.8,1.9,2,2,2.1,2.1,2.2,2.2,2.2,2.2,2.2,2.2,2.1,2.2,2.3,2.4,2.5,2.6,2.6,2.7,2.7,2.7,2.8,2.8,2.8,2.8]
  }
};

const design = {
  front: 11,
  tone: { wall: '5a4436', trim: 'e9e6dc', roof: '8a847a', base: '77716a', glass: '2f3c42', door: '3c2a20' },
  mat: { wall: 'shingle_cedar', roof: 'shingle_cedar', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: 2,
      face: { style: 'cottage', bay: 2.6, w: 1.5, h: 0.6, frame: 'eeebe2', trim: 'eeebe2', surround: 'flat' },
      cornice: 'eaves',
      corniceColor: 'eeebe2',
      roof: { type: 'gable', pitch: 42, over: 0.7 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'base', color: '7d7872', at: [[0,0,-6,3,16.6,2.2,0],[0,16.6,-6,2.2,1.2,1.6,0]] },
    { t: 'dormers', mass: 0, edges: [3,11,12], bay: 6, w: 2, h: 1.4, roof: 'gable', in: 1 },
    { t: 'boxes', slot: 'wall', at: [[5.5,9,1.5,3,4.6,3,0]] },
    { t: 'turned', at: [5.5,1.5], slot: 'roof', n: 4, deg: 45, layers: [[13.6,2.7],[15.6,0.1]] },
    { t: 'rods', color: '3a3a38', lines: [[[5.5,15.4,1.5],[5.5,17.2,1.5],0.06],[[4.9,16.8,1.5],[6.1,16.8,1.5],0.06]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[-9.526,0,-7.3500000000000005,0.22,3.1799999999999997,0.22,0],[-7.108666666666666,0,-7.3500000000000005,0.22,3.1799999999999997,0.22,0],[-4.691333333333334,0,-7.3500000000000005,0.22,3.1799999999999997,0.22,0],[-2.274,0,-7.3500000000000005,0.22,3.1799999999999997,0.22,0],[-5.9,3.16,-6.2,7.3999999999999995,0.24,2.6,0]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '8a847a',
      faces: [[[-9.6,4.3,-4.9],[-9.6,3.4,-7.8500000000000005],[-2.2,3.4,-7.8500000000000005],[-2.2,4.3,-4.9]]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[2.248,0,-7.15,0.22,3.1799999999999997,0.22,0],[4.6,0,-7.15,0.22,3.1799999999999997,0.22,0],[6.952,0,-7.15,0.22,3.1799999999999997,0.22,0],[4.6,3.16,-6,4.8,0.24,2.6,0]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '8a847a',
      faces: [[[2.2,4.3,-4.7],[2.2,3.4,-7.65],[7,3.4,-7.65],[7,4.3,-4.7]]]
    },
    { t: 'flag', at: [27,8,-12], h: 7, color: 'b03a34' }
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
