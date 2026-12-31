// Zhuhai Fisher Girl: Statue on a tawny granite boulder in Xianglu Bay: a slender girl in flowing dress, swaying at the hip, holding a pearl up above her head in both hands.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhuhai_fisher_girl',
  title: 'Zhuhai Fisher Girl',
  anchor: [113.58304528,22.26503068],
  heading: 51,
  description: 'Statue on a tawny granite boulder in Xianglu Bay: a slender girl in flowing dress, swaying at the hip, holding a pearl up above her head in both hands.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'cfc4ac', trim: 'cfc4ac', base: 'c08a52' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', base: 'stone_sandstone' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [0,0],
      w: 7.4,
      d: 5.6,
      h: 3.2,
      shape: [[0,0.82],[0.3,1],[0.65,0.82],[0.9,0.55],[1,0.3]],
      rough: 0.1,
      seed: 4,
      color: 'b39870',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-3.6,1.4],
      w: 2.6,
      d: 2.2,
      h: 1.1,
      shape: 'boulder',
      rough: 0.1,
      seed: 9,
      color: 'a98e6a',
      slot: 'base'
    },
    {
      t: 'sculpt',
      at: [0,0],
      y: 3,
      h: 6.5,
      tall: 6.5,
      shapes: [
        {
          color: 'ab9f88',
          skirt: [0.05,0],
          y: [0,2],
          low: [0.82,0.6],
          top: [0.38,0.33],
          folds: 9,
          depth: 0.14,
          lean: [-0.3,-0.1],
          k: 0.15
        },
        { color: 'ab9f88', limb: [[0.05,1.6,0,0.36],[0.3,2.7,0.02,0.36],[0.34,3.15,0,0.41]], k: 0.25 },
        { color: 'ab9f88', limb: [[0.34,3.2,0,0.36],[0.17,3.75,0.04,0.22],[0,4.35,0.05,0.32]], k: 0.2 },
        { color: 'ab9f88', limb: [[-0.42,4.5,0,0.15],[0.4,4.45,0,0.15]], k: 0.25 },
        { color: 'ab9f88', ball: [0.14,4.3,0.24], r: 0.14 },
        { color: 'ab9f88', ball: [-0.17,4.33,0.24], r: 0.14 },
        { color: 'ab9f88', limb: [[-0.02,4.55,0.02,0.13],[-0.08,4.9,0.06,0.11]], k: 0.1 },
        { color: 'ab9f88', ball: [-0.11,5.14,0.1], r: [0.23,0.3,0.26], turn: [0,0,8], k: 0.08 },
        { color: 'ab9f88', ball: [-0.08,5.25,-0.1], r: [0.27,0.26,0.28], k: 0.08 },
        { color: 'ab9f88', limb: [[0.42,4.5,0,0.14],[0.76,5.2,0.12,0.12],[0.2,5.95,0.18,0.08]], k: 0.06 },
        { color: 'ab9f88', limb: [[-0.44,4.52,0,0.14],[-0.8,5.28,0.12,0.12],[-0.3,5.98,0.18,0.08]], k: 0.06 },
        { color: 'e9e5d8', ball: [-0.05,6.22,0.2], r: 0.27, k: 0.04 },
        {
          color: 'ab9f88',
          limb: [[0.4,4.45,-0.15,0.16],[0.56,3.6,-0.28,0.2],[0.66,2.7,-0.25,0.18],[0.55,1.5,-0.3,0.1]],
          k: 0.12
        },
        { color: 'ab9f88', limb: [[0.04,3.5,0.14,0.09],[0.3,3.22,0.26,0.1],[0.58,3.05,0.02,0.09]], k: 0.16 },
        { color: 'ab9f88', limb: [[0.5,2.9,0.2,0.13],[0.2,1.6,0.42,0.09],[-0.25,0.35,0.6,0.07]], k: 0.1 }
      ],
      color: 'ab9f88',
      detail: 3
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
