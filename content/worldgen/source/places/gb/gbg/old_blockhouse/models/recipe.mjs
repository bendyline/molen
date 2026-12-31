// Old Blockhouse: Ruined Tudor gun tower on a granite outcrop above Old Grimsby harbour on Tresco. Roofless granite walls with a square-headed doorway stand on a low platform reached by rough stone steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_blockhouse',
  title: 'Old Blockhouse',
  anchor: [-6.3274969,49.9585457],
  heading: 66.801,
  description: 'Ruined Tudor gun tower on a granite outcrop above Old Grimsby harbour on Tresco. Roofless granite walls with a square-headed doorway stand on a low platform reached by rough stone steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[1.52,5.29],[5.7,1.86],[3.81,-5.44],[-4.69,-5.11],[-5.34,5.69]]}], parts: [] };

const design = {
  bury: 1,
  tone: { wall: 'b0a998', wall2: 'a59d8c', roof: '9a9a78', trim: 'b8b1a0', base: '9d978a', glass: '2f3335' },
  mat: { wall: 'stone_granite', roof: 'stone_granite', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 1.7,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: { h: 0.6, out: 0.35 },
      roof: { type: 'flat', color: '8f966c' }
    },
    { of: 'plan', y: 1.7, h: 3.3, hidden: true }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[-4.56,1.6,5.41,1.03,2.9,0.95,-5.4],[-3.59,1.6,5.34,0.98,3.4,1.01,-3.2],[-0.89,1.6,5.17,0.97,3.7,0.95,-5.16],[0.02,1.6,5.1,0.92,3.9,1.01,-2.96],[0.94,1.6,5.03,0.97,3.5,1.07,-5.16],[1.89,1.6,4.6,1.31,2.7,0.9,-40.37],[2.86,1.6,3.8,1.26,1.6,0.96,-38.17],[3.84,1.6,3,1.31,1.15,1.02,-40.37],[4.81,1.6,2.2,1.26,1.1,0.9,-38.17],[5.18,1.6,0.94,1.42,1.1,0.85,-105.85],[4.83,1.6,-0.38,1.37,1.15,0.91,-103.65],[4.47,1.6,-1.7,1.42,1.05,0.97,-105.85],[4.13,1.6,-3.02,1.37,1.2,0.85,-103.65],[3.78,1.6,-4.34,1.42,1.1,0.91,-105.85],[2.75,1.6,-4.98,1.35,1.2,0.9,177.16],[1.45,1.6,-4.94,1.3,1.1,0.96,179.36],[0.15,1.6,-4.9,1.35,1.5,1.02,177.16],[-1.15,1.6,-4.85,1.3,2.4,0.9,179.36],[-2.45,1.6,-4.81,1.35,3,0.96,177.16],[-3.75,1.6,-4.77,1.3,3.3,1.02,179.36],[-4.49,1.6,-3.73,1.39,3.5,0.95,92.04],[-4.56,1.6,-2.39,1.34,3.2,1.01,94.24],[-4.63,1.6,-1.04,1.39,2.5,1.07,92.04],[-4.7,1.6,0.3,1.34,2.1,0.95,94.24],[-4.77,1.6,1.64,1.39,2.7,1.01,92.04],[-4.84,1.6,2.99,1.34,3.1,1.07,94.24],[-4.91,1.6,4.33,1.39,3.2,0.95,92.04],[1.16,1.6,3.85,1.55,3.3,0.8,-94.18],[1.08,1.6,2.35,1.5,2.6,0.86,-91.98],[0.99,1.6,0.85,1.55,1.7,0.92,-94.18],[0.83,1.6,-2.15,1.55,0.9,0.86,-94.18],[0.74,1.6,-3.65,1.5,1.6,0.92,-91.98]]
    },
    { t: 'box', at: [-2.2,4.35,5.26], size: [2.7,0.42,1.02], deg: -3, color: 'bdb6a5' },
    { t: 'box', at: [-2.2,1.55,5.28], size: [1.9,0.3,1.1], deg: -3, color: 'bdb6a5' },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-2.1,-1,6.2,2.3,2.4,1,-2],[-2.15,-1,6.95,2.2,2.1,0.95,3],[-2.05,-1,7.65,2.4,1.8,0.9,-3],[-2.2,-1,8.35,2.1,1.5,0.9,2],[-2.05,-1,9.05,2.3,1.22,0.85,-4]]
    },
    {
      t: 'turned',
      at: [-4.6,6.5],
      n: 7,
      deg: 0,
      layers: [[-1,1.5],[0.9,1.58],[1.6,1.2],[2,0.63]],
      slot: 'base',
      color: '9a9385'
    },
    {
      t: 'turned',
      at: [-5.9,4.6],
      n: 7,
      deg: 23,
      layers: [[-1,1.3],[0.675,1.37],[1.2000000000000002,1.04],[1.5,0.55]],
      slot: 'base',
      color: 'a79f8f'
    },
    {
      t: 'turned',
      at: [0.6,6.4],
      n: 7,
      deg: 46,
      layers: [[-1,1.6],[0.855,1.68],[1.52,1.28],[1.9,0.67]],
      slot: 'base',
      color: '9a9385'
    },
    {
      t: 'turned',
      at: [2.7,5.6],
      n: 7,
      deg: 69,
      layers: [[-1,1.3],[0.5850000000000001,1.37],[1.04,1.04],[1.3,0.55]],
      slot: 'base',
      color: 'a79f8f'
    },
    {
      t: 'turned',
      at: [5.6,3.2],
      n: 7,
      deg: 92,
      layers: [[-1,1.2],[0.49500000000000005,1.26],[0.8800000000000001,0.96],[1.1,0.5]],
      slot: 'base',
      color: '9a9385'
    },
    {
      t: 'turned',
      at: [-6.6,7.6],
      n: 7,
      deg: 115,
      layers: [[-1,1],[0.36000000000000004,1.05],[0.6400000000000001,0.8],[0.8,0.42]],
      slot: 'base',
      color: 'a79f8f'
    },
    {
      t: 'turned',
      at: [-6.1,-1.5],
      n: 7,
      deg: 138,
      layers: [[-1,1.2],[0.49500000000000005,1.26],[0.8800000000000001,0.96],[1.1,0.5]],
      slot: 'base',
      color: '9a9385'
    },
    {
      t: 'turned',
      at: [5.4,-2.6],
      n: 7,
      deg: 161,
      layers: [[-1,1.1],[0.405,1.16],[0.7200000000000001,0.88],[0.9,0.46]],
      slot: 'base',
      color: 'a79f8f'
    },
    {
      t: 'turned',
      at: [1.9,7.9],
      n: 7,
      deg: 184,
      layers: [[-1,0.9],[0.27,0.95],[0.48,0.72],[0.6,0.38]],
      slot: 'base',
      color: '9a9385'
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
