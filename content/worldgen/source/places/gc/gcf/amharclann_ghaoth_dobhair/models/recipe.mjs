// Amharclann Ghaoth Dobhair: Low white theatre with a thin projecting roof on teal posts, a glazed foyer above broad steps and a white end wall carrying the name and emblem.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amharclann_ghaoth_dobhair',
  title: 'Amharclann Ghaoth Dobhair',
  anchor: [-8.2957234,55.0708117],
  heading: 35.91,
  description: 'Low white theatre with a thin projecting roof on teal posts, a glazed foyer above broad steps and a white end wall carrying the name and emblem.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-5.05,0.65],[-9.73,2.35],[-9.04,16.41],[9.74,17.58],[9.62,-17.58],[-3.84,-18.38]]}],
  parts: []
};

const design = {
  front: 3,
  tone: { wall: 'e8e6de', trim: 'f4f3ee', roof: '7c7e7c', base: '8c8a82', glass: '4a6068', door: '2c4a52' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { bay: 2.2, w: 1.1, h: 0.34, sillAt: 0.48, surround: 'none', frame: '3a4a50' },
      faces: { "3": 'blank' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [4.2,-6,11.4,17,0] },
      y: 4.2,
      h: 1.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'box', at: [9.73,0.9,-9.5], size: [0.1,2.8,1.95], color: '4a6068', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.73,0.9,-7.4], size: [0.1,2.8,1.95], color: '4a6068', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.73,0.9,-5.3], size: [0.1,2.8,1.95], color: '4a6068', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.73,0.9,-3.1999999999999993], size: [0.1,2.8,1.95], color: '4a6068', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.73,0.9,-1.0999999999999996], size: [0.1,2.8,1.95], color: '4a6068', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.73,0.9,1], size: [0.1,2.8,1.95], color: '4a6068', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.73,0.9,3.1000000000000014], size: [0.1,2.8,1.95], color: '4a6068', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.73,0.9,5.200000000000001], size: [0.1,2.8,1.95], color: '4a6068', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.73,0.9,7.300000000000001], size: [0.1,2.8,1.95], color: '4a6068', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.8,0.9,-10.55], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.8,0.9,-8.450000000000001], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.8,0.9,-6.3500000000000005], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.8,0.9,-4.25], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.8,0.9,-2.1500000000000004], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.8,0.9,-0.05000000000000071], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.8,0.9,2.0500000000000007], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.8,0.9,4.15], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.8,0.9,6.25], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.8,0.9,8.350000000000001], size: [0.12,2.8,0.12], color: '2c4a52', deg: 0 },
    { t: 'box', at: [9.74,1.8,10], size: [0.1,1,0.75], color: '39464e', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.74,1.8,11.1], size: [0.1,1,0.75], color: '39464e', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.74,1.8,12.2], size: [0.1,1,0.75], color: '39464e', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.74,1.8,13.3], size: [0.1,1,0.75], color: '39464e', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.74,1.8,14.4], size: [0.1,1,0.75], color: '39464e', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.74,1.8,15.5], size: [0.1,1,0.75], color: '39464e', deg: 0, slot: 'glass' },
    { t: 'box', at: [9.74,1.8,16.6], size: [0.1,1,0.75], color: '39464e', deg: 0, slot: 'glass' },
    { t: 'box', at: [10.6,4.25,-6.2], size: [5,0.45,23.4], color: 'f4f3ee', deg: 0, slot: 'trim' },
    { t: 'box', at: [12.6,0,-17], size: [0.24,4.3,0.24], color: '2f6468', deg: 0 },
    { t: 'box', at: [12.6,0,-11.5], size: [0.24,4.3,0.24], color: '2f6468', deg: 0 },
    { t: 'box', at: [12.6,0,-4], size: [0.24,4.3,0.24], color: '2f6468', deg: 0 },
    { t: 'box', at: [12.6,0,4.8], size: [0.24,4.3,0.24], color: '2f6468', deg: 0 },
    { t: 'box', at: [10.2,0,-14.3], size: [1.1,4.2,6.4], color: 'e8e6de', deg: 0, slot: 'wall' },
    { t: 'box', at: [10.78,2.4,-14.3], size: [0.06,0.4,4.4], color: '2a2c2e', deg: 0, slot: 'trim' },
    { t: 'box', at: [10.78,1.7,-14.3], size: [0.06,0.35,3.6], color: '2a2c2e', deg: 0, slot: 'trim' },
    { t: 'box', at: [10.78,3,-14.3], size: [0.06,0.9,1], color: '4a4c4e', deg: 0, slot: 'trim' },
    { t: 'steps', edge: 3, u: 0.55, n: 4, w: 14, h: 0.9, out: 3.4 },
    { t: 'balustrade', mass: 0, edges: [3], y: 0.6, d: 2.2, color: 'b8bcbc', kind: 'wood' }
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
