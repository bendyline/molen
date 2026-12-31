// Monument to the Founders of Kyiv: Monument to the Founders of Kyiv on the Dnipro bank: a bronze boat with a curled stern, the brothers Kyi, Shchek and Khoryv with spears and a bow, and their sister Lybid with arms spread on the prow.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monument_to_the_founders_of_kyiv',
  title: 'Monument to the Founders of Kyiv',
  anchor: [30.56896002,50.42910508],
  heading: 20,
  description: 'Monument to the Founders of Kyiv on the Dnipro bank: a bronze boat with a curled stern, the brothers Kyi, Shchek and Khoryv with spears and a bow, and their sister Lybid with arms spread on the prow.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  ground: false,
  tone: { base: '8c877c', trim: '8a5e4c', wall: '8a5e4c', roof: '8c877c', glass: '56727a' },
  mat: { base: 'stone_granite', trim: 'stone_granite', wall: 'stone_ashlar' },
  parts: [
    { t: 'turned', at: [0,0], layers: [[0,8.5],[0.35,8.5],[0.35,7.9],[0.15,7.8]], color: '8c877c', slot: 'trim', n: 24 },
    { t: 'turned', at: [0,0], slot: 'glass', color: '56727a', layers: [[0.1,7.8],[0.2,7.8]], n: 24 },
    { t: 'box', at: [0,0,0], size: [1.6,1.6,4.2], color: '8a5e4c', slot: 'trim' },
    { t: 'box', at: [0,1.5,0], size: [1.9,0.25,4.8], color: '7c5446', slot: 'trim' },
    {
      t: 'sculpt',
      at: [0,0],
      y: 1.6,
      h: 3.5,
      shapes: [
        {
          limb: [[-4.2,1.15,0,0.3],[-3,0.62,0,0.55],[-1,0.45,0,0.72],[1.2,0.5,0,0.68],[2.8,0.85,0,0.5],[3.9,1.65,0,0.3],[4.45,2.6,0,0.2]],
          k: 0.1,
          color: '3c4138'
        },
        { box: [-0.2,0.92,0], size: [5.6,0.28,1.5], k: 0.12, round: 0.008, color: '4c5246' },
        {
          limb: [[-4.2,1.15,0,0.28],[-4.9,2,0,0.19],[-4.9,2.8,0,0.14],[-4.4,3.05,0,0.11],[-4.15,2.7,0,0.08]],
          k: 0.03,
          color: '3c4138'
        },
        { limb: [[4.45,2.6,0,0.2],[4.85,3.2,0,0.13],[5.15,3.15,0,0.09]], k: 0.03, color: '3c4138' },
        { ball: [-2.6,0.8,0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' },
        { ball: [-1.4,0.8,0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' },
        { ball: [-0.2,0.8,0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' },
        { ball: [1,0.8,0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' },
        { ball: [2.2,0.8,0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' },
        { ball: [-2.6,0.8,-0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' },
        { ball: [-1.4,0.8,-0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' },
        { ball: [-0.2,0.8,-0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' },
        { ball: [1,0.8,-0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' },
        { ball: [2.2,0.8,-0.74], r: [0.42,0.42,0.09], k: 0.03, color: '4c5246' }
      ],
      deg: -90,
      color: '3c4138',
      detail: 2.2
    },
    {
      t: 'statue',
      at: [0.1,-2.4],
      y: 2.45,
      h: 3.2,
      pedestal: [0,0],
      deg: 40,
      color: '3c4138',
      wear: 'coat',
      hair: 'short',
      beard: true,
      hat: 'helmet',
      detail: 1.4,
      arms: [[[0.21,0.78,0.03],[0.22,0.68,0.14],[0.22,0.66,0.16]],"down"],
      add: [{"limb":[[0.22,0.02,0.1,0.011],[0.24,1.5,0.08,0.011]],"k":0.001,"color":"3c4138"}]
    },
    {
      t: 'statue',
      at: [-0.3,-1.1],
      y: 2.45,
      h: 3.45,
      pedestal: [0,0],
      deg: 10,
      color: '3c4138',
      wear: 'coat',
      hair: 'short',
      beard: true,
      hat: 'helmet',
      detail: 1.4,
      arms: [[[0.2,0.83,0.06],[0.2,0.95,0.14],[0.2,0.98,0.16]],[[0.18,0.64,0.01],[0.12,0.6,0.11],[0.09,0.6,0.12]]],
      add: [
        {
          limb: [[0.21,0.55,0.14,0.012],[0.22,0.75,0.24,0.016],[0.2,0.98,0.17,0.016],[0.2,1.21,0.2,0.016],[0.19,1.4,0.06,0.012]],
          k: 0.002,
          color: '3c4138'
        },
        { limb: [[0.21,0.55,0.14,0.005],[0.19,1.4,0.06,0.005]], k: 0.001, color: '3c4138' }
      ]
    },
    {
      t: 'statue',
      at: [0.3,0.1],
      y: 2.45,
      h: 3.25,
      pedestal: [0,0],
      deg: -15,
      color: '3c4138',
      wear: 'coat',
      hair: 'short',
      beard: true,
      hat: 'helmet',
      detail: 1.4,
      arms: ["down",[[0.21,0.78,0.03],[0.22,0.68,0.14],[0.22,0.66,0.16]]],
      add: [
        { limb: [[-0.22,0.02,0.1,0.011],[-0.24,1.5,0.08,0.011]], k: 0.001, color: '3c4138' },
        { ball: [0.16,0.5,0.08], r: [0.11,0.16,0.035], k: 0.006, color: '4c5246' }
      ]
    },
    {
      t: 'statue',
      at: [0,3.05],
      y: 2.9,
      h: 3.6,
      pedestal: [0,0],
      deg: 0,
      color: '3c4138',
      wear: 'dress',
      hair: 'long',
      detail: 2,
      arms: [
        [[0.27,0.81,-0.07],[0.42,0.87,-0.14],[0.47,0.9,-0.16]],
        [[0.27,0.81,-0.07],[0.42,0.87,-0.14],[0.47,0.9,-0.16]]
      ],
      add: [
        { limb: [[0.1,0.77,-0.08,0.05],[0.28,0.7,-0.24,0.035],[0.34,0.55,-0.4,0.018]], k: 0.03, color: '4c5246' },
        { limb: [[-0.1,0.77,-0.08,0.05],[-0.28,0.7,-0.24,0.035],[-0.34,0.55,-0.4,0.018]], k: 0.03, color: '4c5246' },
        { limb: [[0,0.72,-0.1,0.07],[0,0.45,-0.28,0.06],[0,0.22,-0.42,0.025]], k: 0.03, color: '4c5246' }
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
