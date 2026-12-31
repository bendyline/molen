// Seagull Monument: Granite column on a square pedestal with bronze reliefs, topped by a stone ball and two gilded gulls, in a round basin.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seagull_monument',
  title: 'Seagull Monument',
  anchor: [-111.8928489,40.7697492],
  heading: 0,
  description: 'Granite column on a square pedestal with bronze reliefs, topped by a stone ball and two gilded gulls, in a round basin.',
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
    {
      t: 'wall',
      path: [[4,0],[3.6038754716096766,1.7355349564702325],[2.4939592074349344,3.127325929872119],[0.8900837358252578,3.8997116487272945],[-0.8900837358252573,3.8997116487272945],[-2.493959207434934,3.1273259298721197],[-3.603875471609676,1.735534956470233],[-4,4.898587196589413e-16],[-3.6038754716096766,-1.735534956470232],[-2.493959207434935,-3.1273259298721188],[-0.8900837358252583,-3.8997116487272945],[0.8900837358252569,-3.8997116487272945],[2.4939592074349335,-3.1273259298721197],[3.603875471609676,-1.7355349564702334]],
      closed: true,
      thick: 0.34,
      h: 0.42,
      color: '4b4346',
      slot: 'base'
    },
    { t: 'turned', at: [0,0], layers: [[0,3.82],[0.2,3.82]], color: '5f7f86', slot: 'trim', n: 14 },
    { t: 'turned', at: [0,0], layers: [[0,2.5],[0.55,2.45],[0.55,2.05],[0.75,2]], color: '57494a', slot: 'trim', n: 12 },
    { t: 'box', at: [0,0.75,0], size: [2.7,0.35,2.7], color: 'd2cec5', slot: 'trim' },
    { t: 'box', at: [0,1.1,0], size: [2.35,0.35,2.35], color: 'd8d4cb', slot: 'trim' },
    { t: 'box', at: [0,1.45,0], size: [1.95,2.25,1.95], color: 'dbd7ce', slot: 'trim' },
    { t: 'box', at: [0,3.7,0], size: [2.3,0.2,2.3], color: 'cfcbc2', slot: 'trim' },
    { t: 'box', at: [0,3.9,0], size: [2.55,0.18,2.55], color: 'dedad1', slot: 'trim' },
    { t: 'box', at: [0,4.08,0], size: [1.5,0.3,1.5], color: 'd6d2c9', slot: 'trim' },
    { t: 'box', at: [0,1.7,0.985], size: [1.42,1.75,0.07], color: '4a4536', slot: 'trim', near: 1 },
    { t: 'box', at: [-0.38,1.78,1.04], size: [0.22,1.05,0.08], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [0.05,1.78,1.04], size: [0.22,0.85,0.08], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [0.4,1.78,1.04], size: [0.22,0.7,0.08], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [0.985,1.7,0], size: [0.07,1.75,1.42], color: '4a4536', slot: 'trim', near: 1 },
    { t: 'box', at: [1.04,1.78,-0.38], size: [0.08,1.05,0.22], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [1.04,1.78,0.05], size: [0.08,0.85,0.22], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [1.04,1.78,0.4], size: [0.08,0.7,0.22], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [0,1.7,-0.985], size: [1.42,1.75,0.07], color: '4a4536', slot: 'trim', near: 1 },
    { t: 'box', at: [-0.38,1.78,-1.04], size: [0.22,1.05,0.08], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [0.05,1.78,-1.04], size: [0.22,0.85,0.08], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [0.4,1.78,-1.04], size: [0.22,0.7,0.08], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [-0.985,1.7,0], size: [0.07,1.75,1.42], color: '4a4536', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.04,1.78,-0.38], size: [0.08,1.05,0.22], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [-1.04,1.78,0.05], size: [0.08,0.85,0.22], color: '6a6248', slot: 'trim', near: 2 },
    { t: 'box', at: [-1.04,1.78,0.4], size: [0.08,0.7,0.22], color: '6a6248', slot: 'trim', near: 2 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[4.38,0.58],[4.55,0.55],[4.7,0.42],[6.5,0.4],[10.15,0.31],[10.3,0.4],[10.4,0.34]],
      color: 'dcd8cf',
      slot: 'trim',
      n: 10
    },
    { t: 'box', at: [0,10.4,0], size: [0.98,0.22,0.98], color: 'd6d2c9', slot: 'trim' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[10.62,0.25],[10.72,0.46],[10.98,0.57],[11.24,0.47],[11.38,0.2]],
      color: 'cdc9c0',
      slot: 'trim',
      n: 10
    },
    {
      t: 'sculpt',
      at: [0,0],
      y: 11.2,
      h: 1.62,
      tall: 1.3,
      color: 'c99a2e',
      detail: 3,
      shapes: [
        { limb: [[0.18,0.2,-0.05,0.13],[0.34,0.36,0.18,0.17],[0.45,0.6,0.36,0.085]] },
        { ball: [0.47,0.66,0.42], r: 0.1 },
        { limb: [[0.48,0.65,0.48,0.045],[0.54,0.6,0.62,0.015]], k: 0.01 },
        { limb: [[0.2,0.2,-0.1,0.09],[0.1,0.12,-0.5,0.04]] },
        { limb: [[0.24,0.05,0.1,0.035],[0.3,0.2,0.12,0.05]], k: 0.01 },
        { limb: [[0.34,0.45,0.08,0.09],[0.72,0.82,-0.02,0.06],[1.22,1.22,-0.1,0.028]], k: 0.035 },
        {
          limb: [[0.34,0.45,0.08,0.09],[0.76,0.7799999999999999,-0.09000000000000001,0.06],[1.1199999999999999,1.05,-0.23,0.028]],
          k: 0.035
        },
        {
          limb: [[0.34,0.45,0.08,0.09],[0.7999999999999999,0.74,-0.16,0.06],[1.02,0.8799999999999999,-0.36,0.028]],
          k: 0.035
        },
        { limb: [[0.34,0.45,0.08,0.09],[0.84,0.7,-0.23,0.06],[0.9199999999999999,0.71,-0.49,0.028]], k: 0.035 },
        {
          limb: [[0.34,0.45,0.08,0.09],[0.88,0.6599999999999999,-0.30000000000000004,0.06],[0.82,0.5399999999999999,-0.62,0.028]],
          k: 0.035
        },
        { limb: [[-0.18,0.2,-0.05,0.13],[-0.34,0.36,0.18,0.17],[-0.45,0.6,0.36,0.085]] },
        { ball: [-0.47,0.66,0.42], r: 0.1 },
        { limb: [[-0.48,0.65,0.48,0.045],[-0.54,0.6,0.62,0.015]], k: 0.01 },
        { limb: [[-0.2,0.2,-0.1,0.09],[-0.1,0.12,-0.5,0.04]] },
        { limb: [[-0.24,0.05,0.1,0.035],[-0.3,0.2,0.12,0.05]], k: 0.01 },
        { limb: [[-0.34,0.45,0.08,0.09],[-0.72,0.82,-0.02,0.06],[-1.22,1.22,-0.1,0.028]], k: 0.035 },
        {
          limb: [[-0.34,0.45,0.08,0.09],[-0.76,0.7799999999999999,-0.09000000000000001,0.06],[-1.1199999999999999,1.05,-0.23,0.028]],
          k: 0.035
        },
        {
          limb: [[-0.34,0.45,0.08,0.09],[-0.7999999999999999,0.74,-0.16,0.06],[-1.02,0.8799999999999999,-0.36,0.028]],
          k: 0.035
        },
        { limb: [[-0.34,0.45,0.08,0.09],[-0.84,0.7,-0.23,0.06],[-0.9199999999999999,0.71,-0.49,0.028]], k: 0.035 },
        {
          limb: [[-0.34,0.45,0.08,0.09],[-0.88,0.6599999999999999,-0.30000000000000004,0.06],[-0.82,0.5399999999999999,-0.62,0.028]],
          k: 0.035
        }
      ]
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
