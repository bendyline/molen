// Ranevskaya Monument: Monument to the actress Faina Ranevskaya before the Taganrog house where she was born: a life-size bronze of a woman in a long narrow dress holding an open parasol over her shoulder.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ranevskaya_monument',
  title: 'Ranevskaya Monument',
  anchor: [38.9336242,47.2106458],
  heading: 0,
  description: 'Monument to the actress Faina Ranevskaya before the Taganrog house where she was born: a life-size bronze of a woman in a long narrow dress holding an open parasol over her shoulder.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  ground: false,
  tone: { base: '74565a', trim: '74565a', wall: '74565a', roof: '74565a' },
  mat: { base: 'stone_granite', trim: 'stone_granite', wall: 'stone_ashlar' },
  parts: [
    { t: 'turned', at: [0,0], layers: [[0,1.3],[0.12,1.3],[0.12,1.15],[0.18,1.15]], color: '74565a', slot: 'trim', n: 6 },
    {
      t: 'statue',
      at: [0,0],
      y: 0.18,
      h: 1.95,
      pedestal: [0,0],
      color: '5b4a39',
      wear: 'dress',
      hair: 'curls',
      detail: 3,
      arms: [[[0.17,0.67,0.06],[0.08,0.76,0.14],[0.05,0.79,0.14]],[[0.21,0.69,0.02],[0.21,0.76,0.13],[0.19,0.78,0.14]]],
      add: [
        { limb: [[-0.19,0.74,0.14,0.008],[-0.09,0.98,-0.12,0.008]], k: 0.001, color: '3c3026' },
        { ball: [-0.09,0.975,-0.12], r: [0.215,0.2,0.045], k: 0.004, color: '7a6650', turn: [8,14,0] },
        { ball: [-0.09,0.97,-0.07], r: [0.19,0.175,0.035], k: 0.001, cut: true, turn: [8,14,0] },
        { limb: [[-0.09,0.975,-0.09,0.007],[0.11000000000000001,0.975,-0.085,0.007]], k: 0.001, color: '4a3b2c' },
        {
          limb: [[-0.09,0.975,-0.09,0.007],[0.051421356237309535,1.109350288425444,-0.085,0.007]],
          k: 0.001,
          color: '4a3b2c'
        },
        { limb: [[-0.09,0.975,-0.09,0.007],[-0.08999999999999998,1.165,-0.085,0.007]], k: 0.001, color: '4a3b2c' },
        { limb: [[-0.09,0.975,-0.09,0.007],[-0.2314213562373095,1.109350288425444,-0.085,0.007]], k: 0.001, color: '4a3b2c' },
        { limb: [[-0.09,0.975,-0.09,0.007],[-0.29000000000000004,0.975,-0.085,0.007]], k: 0.001, color: '4a3b2c' },
        {
          limb: [[-0.09,0.975,-0.09,0.007],[-0.23142135623730953,0.8406497115745559,-0.085,0.007]],
          k: 0.001,
          color: '4a3b2c'
        },
        {
          limb: [[-0.09,0.975,-0.09,0.007],[-0.09000000000000004,0.7849999999999999,-0.085,0.007]],
          k: 0.001,
          color: '4a3b2c'
        },
        {
          limb: [[-0.09,0.975,-0.09,0.007],[0.05142135623730948,0.8406497115745559,-0.085,0.007]],
          k: 0.001,
          color: '4a3b2c'
        },
        { ball: [-0.09999999999999999,0.995,-0.2], r: 0.022, k: 0.002, color: '3c3026' },
        { limb: [[-0.05,0.8,0.05,0.012],[0,0.74,0.1,0.012],[0.05,0.8,0.05,0.012]], k: 0.004, color: '6a5844' }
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
