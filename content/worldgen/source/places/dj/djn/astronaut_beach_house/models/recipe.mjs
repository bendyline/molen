// Astronaut Beach House: Low flat-roofed beach house among the dune scrub, a raised living floor with a long band of windows toward the sea, a wide roof slab and wooden stairs at one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'astronaut_beach_house',
  title: 'Astronaut Beach House',
  anchor: [-80.57206719,28.57437328],
  heading: 0,
  description: 'Low flat-roofed beach house among the dune scrub, a raised living floor with a long band of windows toward the sea, a wide roof slab and wooden stairs at one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.72,7.71],[10.72,0.89],[7.84,0.89],[7.84,-7.24],[7.31,-7.76],[5.74,-7.76],[4.95,-6.97],[1.28,-6.97],[0.76,-7.76],[-1.6,-8.02],[-2.39,-7.24],[-8.42,-7.24],[-8.42,-5.4],[-9.21,-5.4],[-9.21,-3.3],[-11.04,-3.3],[-11.04,0.37],[-8.95,0.37],[-8.95,7.97]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  tone: { wall: 'c9b8a4', trim: 'e2dbce', roof: 'b4ada0', base: '9c8e7c', glass: '4a5560', door: '6d5844' },
  mat: { wall: 'wood_painted_lap', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: [2.7,3.3],
      face: {
        bay: 2.3,
        w: 1.9,
        h: 0.6,
        sillAt: 0.24,
        lights: [2,1],
        surround: 'none',
        frame: 'e2dbce',
        rows: { "0": { bay: 5, w: 0.9, h: 0.4 } }
      },
      courses: [1],
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.8,
      y: 6,
      h: 0.35,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'e2dbce',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [12,2.55,4.3], size: [2.4,0.2,7], color: '8a6a4c', deg: 0 },
    { t: 'box', at: [13,0,1.2], size: [0.2,2.55,0.2], color: '7a5e44', deg: 0 },
    { t: 'box', at: [13,0,4.3], size: [0.2,2.55,0.2], color: '7a5e44', deg: 0 },
    { t: 'box', at: [13,0,7.4], size: [0.2,2.55,0.2], color: '7a5e44', deg: 0 },
    { t: 'balustrade', mass: 0, edges: [0], y: 2.75, d: 2.4, color: '8a6a4c', kind: 'wood' },
    { t: 'box', at: [12.1,0,8.1], size: [1.6,2.6,0.3], color: '8a6a4c', deg: 0 },
    { t: 'box', at: [12.1,0,8.4], size: [1.6,2.31,0.3], color: '8a6a4c', deg: 0 },
    { t: 'box', at: [12.1,0,8.7], size: [1.6,2.02,0.3], color: '8a6a4c', deg: 0 },
    { t: 'box', at: [12.1,0,9], size: [1.6,1.7300000000000002,0.3], color: '8a6a4c', deg: 0 },
    { t: 'box', at: [12.1,0,9.299999999999999], size: [1.6,1.4400000000000002,0.3], color: '8a6a4c', deg: 0 },
    { t: 'box', at: [12.1,0,9.6], size: [1.6,1.1500000000000001,0.3], color: '8a6a4c', deg: 0 },
    { t: 'box', at: [12.1,0,9.899999999999999], size: [1.6,0.8600000000000003,0.3], color: '8a6a4c', deg: 0 },
    { t: 'box', at: [12.1,0,10.2], size: [1.6,0.5700000000000003,0.3], color: '8a6a4c', deg: 0 },
    { t: 'box', at: [12.1,0,10.5], size: [1.6,0.28000000000000025,0.3], color: '8a6a4c', deg: 0 },
    {
      t: 'rods',
      color: '8a6a4c',
      lines: [[[11.35,3.6,7.9],[11.35,1.1,10.6],0.06],[[12.85,3.6,7.9],[12.85,1.1,10.6],0.06]]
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
