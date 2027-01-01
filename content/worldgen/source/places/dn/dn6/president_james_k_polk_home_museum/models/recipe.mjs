// President James K. Polk Home & Museum: The Polk house: a two-storey Federal house of cream painted brick, three bays wide, with dark green shutters, an arched doorway at the right and a gable roof with chimneys at the ends, with a rear wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'president_james_k_polk_home_museum',
  title: 'President James K. Polk Home & Museum',
  anchor: [-87.03752289,35.61497305],
  heading: -84.806,
  description: 'The Polk house: a two-storey Federal house of cream painted brick, three bays wide, with dark green shutters, an arched doorway at the right and a gable roof with chimneys at the ends, with a rear wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  tone: { wall: 'e6e0d2', trim: 'efece2', roof: '565b60', base: '9a6a58', glass: '37424c', door: '29423a' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [2.6,0.1,9.2,11.7,0] },
      h: 7.6,
      floors: 2,
      face: 'blank',
      base: { h: 0.8, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.25, gableColor: 'e6e0d2' }
    },
    {
      of: { rect: [-4.5,2,5,7.8,0] },
      h: 6.2,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1, surround: 'lintel', shutters: { color: '26402f', kind: 'louvre' } },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [7.23,1.5,3.6], size: [0.08,2.3000000000000003,1.3], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,1.6,3.6], size: [0.06,2.1,1.1], color: '37424c', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.35,2.6500000000000004,3.6], size: [0.04,0.07,1.1], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.35,1.6,3.6], size: [0.04,2.1,0.07], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,3.8000000000000003,3.6], size: [0.14,0.3,1.5], color: 'd9d4c6', deg: 0 },
    { t: 'box', at: [7.28,1.6,2.67], size: [0.1,2.1,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.28,1.6,4.53], size: [0.1,2.1,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.23,4.800000000000001,3.6], size: [0.08,2.1,1.3], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,4.9,3.6], size: [0.06,1.9,1.1], color: '37424c', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.35,5.8500000000000005,3.6], size: [0.04,0.07,1.1], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.35,4.9,3.6], size: [0.04,1.9,0.07], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,6.9,3.6], size: [0.14,0.3,1.5], color: 'd9d4c6', deg: 0 },
    { t: 'box', at: [7.28,4.9,2.67], size: [0.1,1.9,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.28,4.9,4.53], size: [0.1,1.9,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.23,1.5,-0.1], size: [0.08,2.3000000000000003,1.3], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,1.6,-0.1], size: [0.06,2.1,1.1], color: '37424c', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.35,2.6500000000000004,-0.1], size: [0.04,0.07,1.1], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.35,1.6,-0.1], size: [0.04,2.1,0.07], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,3.8000000000000003,-0.1], size: [0.14,0.3,1.5], color: 'd9d4c6', deg: 0 },
    { t: 'box', at: [7.28,1.6,-1.03], size: [0.1,2.1,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.28,1.6,0.8300000000000001], size: [0.1,2.1,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.23,4.800000000000001,-0.1], size: [0.08,2.1,1.3], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,4.9,-0.1], size: [0.06,1.9,1.1], color: '37424c', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.35,5.8500000000000005,-0.1], size: [0.04,0.07,1.1], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.35,4.9,-0.1], size: [0.04,1.9,0.07], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,6.9,-0.1], size: [0.14,0.3,1.5], color: 'd9d4c6', deg: 0 },
    { t: 'box', at: [7.28,4.9,-1.03], size: [0.1,1.9,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.28,4.9,0.8300000000000001], size: [0.1,1.9,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.23,4.800000000000001,-3.8], size: [0.08,2.1,1.3], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,4.9,-3.8], size: [0.06,1.9,1.1], color: '37424c', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.35,5.8500000000000005,-3.8], size: [0.04,0.07,1.1], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.35,4.9,-3.8], size: [0.04,1.9,0.07], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.3,6.9,-3.8], size: [0.14,0.3,1.5], color: 'd9d4c6', deg: 0 },
    { t: 'box', at: [7.28,4.9,-4.7299999999999995], size: [0.1,1.9,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.28,4.9,-2.8699999999999997], size: [0.1,1.9,0.55], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.25,0.8,-3.8], size: [0.1,2.6,1.7], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.33,3.4,-3.8], size: [0.08,0.5,1.5], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.33,3.9,-3.8], size: [0.07,0.25,0.9], color: 'efece2', deg: 0 },
    { t: 'box', at: [7.36,0.8,-3.8], size: [0.06,2.4,1.15], color: '2f4a3c', deg: 0 },
    { t: 'box', at: [7.4,3.25,-3.8], size: [0.05,0.45,1.1], color: '37424c', deg: 0, slot: 'glass' },
    { t: 'box', at: [7.9,0,-3.8], size: [1.4,0.8,2], color: 'a7a29a', deg: 0 },
    { t: 'box', at: [8.5,0,1.6], size: [0.35,0.8,8], color: '8d5444', deg: 0 },
    { t: 'chimneys', at: [[2.6,-5.3,11.4,1.4,0.7,0],[2.6,5.5,11.4,1.4,0.7,0]] }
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
