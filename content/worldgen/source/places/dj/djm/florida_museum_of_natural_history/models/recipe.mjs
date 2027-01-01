// Florida Museum of Natural History: A low brown-red brick museum under broad pale metal roofs with deep light eaves and a glazed entrance, with the tall screened Butterfly Rainforest enclosure at one corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'florida_museum_of_natural_history',
  title: 'Florida Museum of Natural History',
  anchor: [-82.3703824,29.63594942],
  heading: 5.194,
  description: 'A low brown-red brick museum under broad pale metal roofs with deep light eaves and a glazed entrance, with the tall screened Butterfly Rainforest enclosure at one corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-58.52,23.06],[-55.16,22.76],[-54.66,25.31],[-33.99,23.43],[-31.2,31.26],[-28.35,31],[-28.04,34.36],[-7.13,32.2],[-6.36,43.59],[14.08,42],[14.81,52.88],[38.07,50.76],[37.32,39.62],[40.39,39.08],[40.89,44.51],[52.26,43.48],[50.45,20.71],[52.78,20.5],[51.68,5.48],[50.83,1.92],[59.36,1.14],[56.12,-8.73],[51.23,-16.63],[45.38,-23.64],[39.43,-28.84],[34.19,-32.02],[34.66,-26.85],[15,-25.32],[14.44,-28.65],[15.94,-29.31],[7.29,-52.76],[-15.92,-44.4],[-9.96,-27.48],[-29.34,-25.72],[-29.67,-29.33],[-37.96,-28.84],[-37.6,-24.97],[-59.08,-23.28],[-55.67,14.2],[-59.3,14.53]]
    }
  ],
  parts: []
};

const design = {
  front: 10,
  tone: { wall: '8c5544', wall2: '9fb0ae', roof: 'c9ccca', trim: 'dfe0dc', base: '7a5a4c', glass: '34444c', door: '2c3438' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 1,
      face: { style: 'modern', bay: 7, w: 2.6, h: 0.45, sillAt: 0.2 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [-24,2,62,52,0] },
      y: 6.2,
      h: 0.9,
      color: 'dfe0dc',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', rise: 4, over: 0.8 }
    },
    {
      of: { rect: [14,22,66,40,0] },
      y: 6.23,
      h: 1.2,
      color: 'dfe0dc',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', rise: 4.2, over: 1 }
    },
    {
      of: { circle: [37,-5,17,14,0] },
      y: 0.02,
      h: 13,
      floors: 3,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.6, glass: '7f9698', frame: 'dfe4e2' },
      cornice: 'band',
      roof: { type: 'dome', rise: 2.8, color: 'aebdbc' }
    }
  ],
  parts: [
    { t: 'box', at: [2,0,53.1], size: [15,4,0.3], color: '34444c', deg: 0 },
    { t: 'box', at: [-5.4,0,53.3], size: [0.14,4,0.12], color: 'dfe0dc', deg: 0 },
    { t: 'box', at: [-3.5500000000000003,0,53.3], size: [0.14,4,0.12], color: 'dfe0dc', deg: 0 },
    { t: 'box', at: [-1.7000000000000002,0,53.3], size: [0.14,4,0.12], color: 'dfe0dc', deg: 0 },
    { t: 'box', at: [0.15000000000000036,0,53.3], size: [0.14,4,0.12], color: 'dfe0dc', deg: 0 },
    { t: 'box', at: [2,0,53.3], size: [0.14,4,0.12], color: 'dfe0dc', deg: 0 },
    { t: 'box', at: [3.8499999999999996,0,53.3], size: [0.14,4,0.12], color: 'dfe0dc', deg: 0 },
    { t: 'box', at: [5.700000000000001,0,53.3], size: [0.14,4,0.12], color: 'dfe0dc', deg: 0 },
    { t: 'box', at: [7.550000000000001,0,53.3], size: [0.14,4,0.12], color: 'dfe0dc', deg: 0 },
    { t: 'box', at: [9.4,0,53.3], size: [0.14,4,0.12], color: 'dfe0dc', deg: 0 },
    { t: 'box', at: [4,4.5,55], size: [24,0.5,4.6], color: 'dfe0dc', deg: 0 },
    { t: 'turned', at: [-7,56.8], color: 'dfe0dc', layers: [[0,0.22],[4.55,0.22]], n: 8 },
    { t: 'turned', at: [1,56.8], color: 'dfe0dc', layers: [[0,0.22],[4.55,0.22]], n: 8 },
    { t: 'turned', at: [9,56.8], color: 'dfe0dc', layers: [[0,0.22],[4.55,0.22]], n: 8 },
    { t: 'turned', at: [15,56.8], color: 'dfe0dc', layers: [[0,0.22],[4.55,0.22]], n: 8 },
    { t: 'box', at: [17,1.2,53.2], size: [6,4,0.15], color: '3f7a78', deg: 0 },
    { t: 'box', at: [29,1.4,52.4], size: [4.4,3.6,0.3], color: '8a2c28', deg: 0 }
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
