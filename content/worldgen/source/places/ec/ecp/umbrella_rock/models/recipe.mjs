// Umbrella Rock: Umbrella Rock near Boti in Ghana: a broad layered sandstone cap that overhangs the narrow neck of the rock below it on every side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'umbrella_rock',
  title: 'Umbrella Rock',
  anchor: [-0.2218281621013333,6.182334161775861],
  heading: 0,
  description: 'Umbrella Rock near Boti in Ghana: a broad layered sandstone cap that overhangs the narrow neck of the rock below it on every side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 4,
  tone: { wall: '8c7767', trim: '8c7767', roof: '8c7767', base: '8c7767', glass: '4a4038' },
  mat: {
    wall: 'stone_sandstone_raw',
    base: 'stone_sandstone_raw',
    trim: 'stone_sandstone_raw',
    roof: 'stone_sandstone_raw'
  },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":2,"hidden":true}],
  parts: [
    {
      t: 'rock',
      at: [-0.4,0],
      w: 12.4,
      d: 10.6,
      y: -1.2,
      h: 6.6,
      color: '87725f',
      seed: 6,
      rough: 0.1,
      shape: [[0,1.02],[0.2,0.96],[0.42,0.86],[0.64,0.74],[0.84,0.62],[1,0.52]]
    },
    {
      t: 'turned',
      at: [0.7,0.2],
      n: 11,
      slot: 'base',
      color: '86715f',
      layers: [[4.7,3.1,2.7],[5.5,5.2,4.5],[6.4,6.5,5.7],[7.6,6.85,5.9],[9,6.6,5.7],[10.1,5.5,4.7],[10.8,3.8,3.3]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-0.28,0],
      n: 13,
      deg: 147,
      slot: 'base',
      color: '8c7766',
      layers: [[-0.8,5.84,5.02],[-0.61,6.14,5.28],[-0.32,6.05,5.28],[-0.16,5.86,5.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-0.38,-0.22],
      n: 12,
      deg: 124,
      slot: 'base',
      color: '806b59',
      layers: [[-0.2,5.76,4.96],[-0.01,6.06,5.22],[0.28,5.97,5.22],[0.44,5.78,4.97]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-0.22,-0.2],
      n: 11,
      deg: 245,
      slot: 'base',
      color: '937e6b',
      layers: [[0.4,5.54,4.76],[0.59,5.84,5.02],[0.88,5.75,5.02],[1.04,5.56,4.78]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-0.33,0.08],
      n: 13,
      deg: 338,
      slot: 'base',
      color: '8c7766',
      layers: [[1,5.56,4.78],[1.19,5.86,5.04],[1.48,5.78,5.04],[1.64,5.58,4.8]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-0.28,-0.1],
      n: 12,
      deg: 24,
      slot: 'base',
      color: '806b59',
      layers: [[1.6,5.15,4.43],[1.79,5.45,4.69],[2.08,5.37,4.69],[2.24,5.17,4.44]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-0.35,-0.04],
      n: 11,
      deg: 266,
      slot: 'base',
      color: '937e6b',
      layers: [[2.2,4.69,4.03],[2.39,4.99,4.29],[2.68,4.91,4.29],[2.84,4.71,4.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-0.25,0.06],
      n: 13,
      deg: 298,
      slot: 'base',
      color: '8c7766',
      layers: [[2.8,4.31,3.71],[2.99,4.61,3.96],[3.28,4.54,3.96],[3.44,4.33,3.72]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-0.61,-0.01],
      n: 12,
      deg: 129,
      slot: 'base',
      color: '806b59',
      layers: [[3.4,3.86,3.32],[3.59,4.16,3.58],[3.88,4.1,3.58],[4.04,3.88,3.34]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-0.23,-0.08],
      n: 11,
      deg: 324,
      slot: 'base',
      color: '937e6b',
      layers: [[4,3.45,2.97],[4.19,3.75,3.23],[4.48,3.69,3.23],[4.64,3.47,2.98]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.48,0],
      n: 13,
      deg: 320,
      slot: 'base',
      color: '8c7766',
      layers: [[4.7,3.91,3.36],[4.87,4.21,3.62],[5.12,4.14,3.62],[5.26,3.93,3.38]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.71,0.26],
      n: 12,
      deg: 148,
      slot: 'base',
      color: '7d6857',
      layers: [[5.22,5.57,4.79],[5.38,5.87,5.05],[5.63,5.78,5.05],[5.77,5.59,4.81]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.93,0.27],
      n: 11,
      deg: 145,
      slot: 'base',
      color: '917c69',
      layers: [[5.73,6.01,5.17],[5.9,6.31,5.43],[6.15,6.22,5.43],[6.29,6.03,5.19]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.68,0.42],
      n: 13,
      deg: 183,
      slot: 'base',
      color: '86705e',
      layers: [[6.25,6.75,5.8],[6.42,7.05,6.06],[6.67,6.94,6.06],[6.81,6.77,5.82]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.87,0.33],
      n: 12,
      deg: 81,
      slot: 'base',
      color: '8c7766',
      layers: [[6.77,6.61,5.68],[6.93,6.91,5.94],[7.18,6.8,5.94],[7.32,6.63,5.7]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.63,0.39],
      n: 11,
      deg: 39,
      slot: 'base',
      color: '7d6857',
      layers: [[7.28,6.91,5.94],[7.45,7.21,6.2],[7.7,7.1,6.2],[7.84,6.93,5.96]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.8,0.38],
      n: 13,
      deg: 131,
      slot: 'base',
      color: '917c69',
      layers: [[7.8,7.04,6.06],[7.97,7.34,6.31],[8.22,7.23,6.31],[8.36,7.06,6.07]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.66,0.12],
      n: 12,
      deg: 18,
      slot: 'base',
      color: '86705e',
      layers: [[8.32,6.62,5.7],[8.48,6.92,5.95],[8.73,6.82,5.95],[8.87,6.64,5.71]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.62,0.42],
      n: 11,
      deg: 25,
      slot: 'base',
      color: '8c7766',
      layers: [[8.83,6.57,5.65],[9,6.87,5.91],[9.25,6.77,5.91],[9.39,6.59,5.67]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.5,0.39],
      n: 13,
      deg: 95,
      slot: 'base',
      color: '7d6857',
      layers: [[9.35,6.07,5.22],[9.52,6.37,5.48],[9.77,6.28,5.48],[9.91,6.09,5.24]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.86,0.28],
      n: 12,
      deg: 253,
      slot: 'base',
      color: '917c69',
      layers: [[9.87,5.46,4.7],[10.03,5.76,4.96],[10.28,5.68,4.96],[10.42,5.48,4.72]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.64,0.1],
      n: 11,
      deg: 149,
      slot: 'base',
      color: '86705e',
      layers: [[10.38,4.28,3.68],[10.55,4.58,3.94],[10.8,4.51,3.94],[10.94,4.3,3.7]]
    },
    {
      t: 'rock',
      at: [-9.5,2.6],
      w: 3.4,
      d: 2.8,
      y: -1.6,
      h: 2.9,
      shape: [[0,1.05],[0.4,0.95],[0.75,0.7],[1,0.3]],
      color: '857060',
      seed: 11,
      rough: 0.12
    },
    {
      t: 'rock',
      at: [7.6,5.2],
      w: 2.6,
      d: 3.2,
      h: 2.2,
      shape: [[0,1.05],[0.4,0.95],[0.75,0.7],[1,0.3]],
      color: '8f7a69',
      seed: 14,
      rough: 0.12
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
