// Mechanics Monument: Bronze group of nearly naked workers driving a giant lever press with a flywheel, on a stepped granite pedestal.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mechanics_monument',
  title: 'Mechanics Monument',
  anchor: [-122.3992121,37.7912818],
  heading: 44,
  description: 'Bronze group of nearly naked workers driving a giant lever press with a flywheel, on a stepped granite pedestal.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { base: 'stone_granite', trim: 'stone_limestone' },
  parts: [
    { t: 'box', at: [0,0,0], size: [4.5,0.3,3.7], color: '8f8a7e', slot: 'trim' },
    { t: 'box', at: [0,0.3,0], size: [3.9,0.3,3.15], color: '9b9587', slot: 'trim' },
    { t: 'box', at: [0,0.6,0], size: [3.4,0.22,2.7], color: 'a39d8e', slot: 'trim' },
    { t: 'box', at: [0,0.82,0], size: [3.05,1.35,2.35], color: 'b4ad9c', slot: 'trim' },
    { t: 'box', at: [0,2.17,0], size: [3.2,0.14,2.5], color: 'a9a291', slot: 'trim' },
    { t: 'box', at: [0,2.31,0], size: [3.45,0.34,2.75], color: 'bab3a2', slot: 'trim' },
    { t: 'box', at: [0,1.35,1.19], size: [2.3,0.09,0.02], color: '6f6a5e', slot: 'trim', near: 1 },
    { t: 'box', at: [0,1.57,1.19], size: [1.9999999999999998,0.09,0.02], color: '6f6a5e', slot: 'trim', near: 1 },
    { t: 'box', at: [0,1.79,1.19], size: [1.6999999999999997,0.09,0.02], color: '6f6a5e', slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [0,0.25],
      layers: [[2.65,0.66],[2.9,0.62],[3,0.4],[3.6,0.36],[3.75,0.58],[3.95,0.58]],
      color: '34352c',
      slot: 'trim',
      n: 14
    },
    {
      t: 'sculpt',
      at: [0,0],
      y: 2.62,
      h: 3.2,
      tall: 3.2,
      color: '3b3b31',
      detail: 2,
      shapes: [
        {
          limb: [[0,0.1,-0.5,0.46],[0,0.9,-0.95,0.42],[0,1.9,-0.85,0.38],[0,2.55,-0.3,0.34],[0,2.45,0.25,0.3],[0,2,0.35,0.18]],
          k: 0.08
        },
        { limb: [[0,1.3,0.25,0.3],[0,1.95,0.28,0.26]], k: 0.04 },
        { box: [0,0.18,-0.2], size: [1.7,0.42,1.8], round: 0.08 },
        {
          limb: [[0.45,0.9299999999999997,0.030000000000000027,0.13],[0.45,1.3199999999999998,-0.07450018504813782,0.13],[0.45,1.6054998149518616,-0.3599999999999999,0.13],[0.45,1.71,-0.75,0.13],[0.45,1.6054998149518616,-1.14,0.13],[0.45,1.3199999999999998,-1.4254998149518623,0.13],[0.45,0.9299999999999997,-1.53,0.13],[0.45,0.5399999999999996,-1.4254998149518623,0.13],[0.45,0.2545001850481379,-1.1400000000000003,0.13],[0.45,0.14999999999999947,-0.7500000000000001,0.13],[0.45,0.25450018504813743,-0.3599999999999999,0.13],[0.45,0.5399999999999991,-0.07450018504813805,0.13],[0.45,0.9299999999999997,0.030000000000000027,0.13]],
          k: 0.03
        },
        { limb: [[0.45,0.93,-1.47,0.055],[0.45,0.93,-0.030000000000000027,0.055]], k: 0.02 },
        { limb: [[0.45,0.30646170927520433,-1.11,0.055],[0.45,1.5535382907247959,-0.38999999999999996,0.055]], k: 0.02 },
        {
          limb: [[0.45,0.3064617092752042,-0.3900000000000002,0.055],[0.45,1.5535382907247959,-1.1099999999999999,0.055]],
          k: 0.02
        }
      ]
    },
    { t: 'rods', lines: [[[0,4.75,0.95],[0,6.85,-1.85],0.095]], color: '33342c' },
    {
      t: 'statue',
      at: [1.05,0.55],
      y: 2.65,
      h: 2.2,
      pedestal: [0,0],
      deg: 105,
      wear: 'none',
      hair: 'short',
      color: '34352c',
      arms: [[[0.17,0.66,0.12],[0.13,0.64,0.26],[0.1,0.64,0.3]],[[0.2,0.72,0.1],[0.14,0.73,0.24],[0.11,0.74,0.28]]],
      pose: 'walk'
    },
    {
      t: 'statue',
      at: [-1.05,0.5],
      y: 2.65,
      h: 2.2,
      pedestal: [0,0],
      deg: -105,
      wear: 'none',
      hair: 'short',
      color: '34352c',
      arms: [[[0.18,0.82,0.08],[0.13,0.9,0.2],[0.11,0.93,0.23]],[[0.17,0.63,0.08],[0.11,0.6,0.22],[0.09,0.59,0.26]]],
      pose: 'walk'
    },
    {
      t: 'statue',
      at: [0.42,0.43000000000000005],
      y: 3.1,
      h: 1.95,
      pedestal: [0,0],
      deg: 185,
      wear: 'none',
      hair: 'short',
      color: '34352c',
      arms: [[[0.17,0.92,0.06],[0.14,1.02,0.1],[0.13,1.05,0.12]],[[0.17,0.9,0.08],[0.13,1,0.11],[0.11,1.02,0.13]]],
      pose: 'walk'
    },
    {
      t: 'statue',
      at: [-0.42,-0.32],
      y: 3.7,
      h: 1.95,
      pedestal: [0,0],
      deg: 172,
      wear: 'none',
      hair: 'short',
      color: '34352c',
      arms: [[[0.17,0.92,0.06],[0.14,1.02,0.1],[0.13,1.05,0.12]],[[0.17,0.9,0.08],[0.13,1,0.11],[0.11,1.02,0.13]]],
      pose: 'walk'
    },
    {
      t: 'statue',
      at: [0.4,-1.12],
      y: 4.3,
      h: 1.95,
      pedestal: [0,0],
      deg: 190,
      wear: 'none',
      hair: 'short',
      color: '34352c',
      arms: [[[0.17,0.92,0.06],[0.14,1.02,0.1],[0.13,1.05,0.12]],[[0.17,0.9,0.08],[0.13,1,0.11],[0.11,1.02,0.13]]],
      pose: 'walk'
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
