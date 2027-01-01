// Statue of Martin Luther King Jr. (Newark): Bronze of Martin Luther King Jr. before the justice building in Newark: standing in a suit and tie, the right hand held out as in speech and a tablet held at his left side, on a grey granite block with his name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_martin_luther_king_jr_newark',
  title: 'Statue of Martin Luther King Jr. (Newark)',
  anchor: [-74.17984078,40.73689055],
  heading: -38,
  description: 'Bronze of Martin Luther King Jr. before the justice building in Newark: standing in a suit and tie, the right hand held out as in speech and a tablet held at his left side, on a grey granite block with his name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8a8884', base: '6d6b68', metal: '3b3a35', trim: 'cfccc4' },
  mat: { wall: 'stone_granite', base: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'box', at: [0,0,0], size: [1.35,0.12,1.05], color: '77746f', slot: 'base' },
    { t: 'box', at: [0,0.12,0], size: [1.1,0.8,0.82], color: '6d6b68', slot: 'wall' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c9c6be',
      near: 1,
      at: [[0,0.68,0.415,0.78,0.055,0.012,0],[0,0.57,0.415,0.62,0.055,0.012,0],[0,0.36,0.415,0.7,0.045,0.012,0]]
    },
    {
      t: 'statue',
      at: [0,0],
      y: 0.92,
      h: 2.4,
      pedestal: [0,0],
      color: '3b3a35',
      wear: 'suit',
      hair: 'short',
      detail: 3,
      arms: [[[0.165,0.625,0],[0.11,0.61,0.1],[0.075,0.61,0.11]],[[0.18,0.64,0.03],[0.22,0.68,0.17],[0.235,0.695,0.205]]],
      add: [
        { box: [0.085,0.655,0.118], size: [0.13,0.19,0.022], round: 0.006, turn: [8,0,-8], color: '57402f', k: 0.003 },
        { limb: [[0,0.8,0.066,0.011],[0,0.66,0.072,0.014]], k: 0.004 }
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
