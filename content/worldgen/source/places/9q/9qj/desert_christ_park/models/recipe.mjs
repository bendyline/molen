// Desert Christ Park: Hillside sculpture garden in Yucca Valley: groups of larger than life white concrete figures from the life of Christ standing on low bases among desert rocks. The layout of the groups is representative.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'desert_christ_park',
  title: 'Desert Christ Park',
  anchor: [-116.4394574,34.12872152],
  heading: 0,
  description: 'Hillside sculpture garden in Yucca Valley: groups of larger than life white concrete figures from the life of Christ standing on low bases among desert rocks. The layout of the groups is representative.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e8e4d8', base: 'bdb6a6', trim: 'e8e4d8' },
  mat: { wall: 'plaster_lime', base: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'boxes', slot: 'base', color: 'd6d1c4', at: [[0,-0.3,0,3.2,0.6,1.7,0]] },
    { t: 'rock', at: [1,-9], w: 4, d: 3, h: 1.6, shape: 'boulder', rough: 0.1, seed: 5, color: 'a89377' },
    { t: 'boxes', slot: 'base', at: [[-8,-0.3,-5,1.2,0.55,1.2,15]] },
    { t: 'boxes', slot: 'base', at: [[-9.3,-0.3,-4,1.2,0.55,1.2,15]] },
    { t: 'boxes', slot: 'base', at: [[8.5,-0.3,-3,1.2,0.55,1.2,15]] },
    { t: 'boxes', slot: 'base', at: [[9.9,-0.3,-2,1.2,0.55,1.2,15]] },
    { t: 'boxes', slot: 'base', at: [[-3.5,-0.3,-12,1.2,0.55,1.2,15]] },
    {
      t: 'statue',
      at: [0.65,0],
      y: 0.3,
      h: 3.1,
      pedestal: [0,0],
      color: 'dcd8cc',
      wear: 'none',
      pose: 'walk',
      hair: 'long',
      beard: 'long',
      detail: 2.5,
      arms: [[[0.27,0.86,0.05],[0.14,0.95,0.09],[0.07,0.975,0.09]],[[0.19,0.64,0.03],[0.27,0.55,0.09],[0.3,0.54,0.1]]],
      add: [
        { skirt: [0,0], y: [0.22,0.62], low: [0.13,0.1], top: [0.09,0.066], folds: 7, depth: 0.1, k: 0.02 },
        { limb: [[0.09,0.8,0.03,0.04],[-0.02,0.68,0.075,0.03],[-0.09,0.56,0.05,0.03]], k: 0.02 }
      ]
    },
    {
      t: 'statue',
      at: [-0.35,0.2],
      y: 0.3,
      h: 1.9,
      pedestal: [0,0],
      color: 'dcd8cc',
      wear: 'dress',
      hair: 'curls',
      arms: [[[0.17,0.66,0.06],[0.05,0.75,0.13],[0.02,0.8,0.12]],"down"],
      detail: 1.6
    },
    {
      t: 'statue',
      at: [-1.15,0.35],
      y: 0.3,
      h: 1.25,
      pedestal: [0,0],
      color: 'dcd8cc',
      wear: 'dress',
      hair: 'curls',
      arms: 'bent',
      deg: 15,
      detail: 1.4
    },
    {
      t: 'statue',
      at: [1,-9],
      y: 1.45,
      h: 3.1,
      pedestal: [0,0],
      color: 'dcd8cc',
      wear: 'robe',
      hair: 'long',
      beard: true,
      arms: 'out',
      detail: 1.3
    },
    {
      t: 'statue',
      at: [-8,-5],
      y: 0.25,
      h: 2.9,
      pedestal: [0,0],
      color: 'dcd8cc',
      wear: 'robe',
      hair: 'long',
      beard: true,
      deg: 60,
      arms: 'pray'
    },
    {
      t: 'statue',
      at: [-9.3,-4],
      y: 0.25,
      h: 2.6,
      pedestal: [0,0],
      color: 'dcd8cc',
      wear: 'dress',
      hair: 'long',
      beard: false,
      deg: 75,
      arms: 'chest',
      hat: 'veil'
    },
    {
      t: 'statue',
      at: [8.5,-3],
      y: 0.25,
      h: 2.9,
      pedestal: [0,0],
      color: 'dcd8cc',
      wear: 'toga',
      hair: 'short',
      beard: true,
      deg: -65,
      arms: ["point","down"]
    },
    {
      t: 'statue',
      at: [9.9,-2],
      y: 0.25,
      h: 2.3,
      pedestal: [0,0],
      color: 'dcd8cc',
      wear: 'dress',
      hair: 'long',
      beard: false,
      deg: -80,
      pose: 'kneel',
      arms: 'pray',
      hat: 'veil'
    },
    {
      t: 'statue',
      at: [-3.5,-12],
      y: 0.25,
      h: 2.2,
      pedestal: [0,0],
      color: 'dcd8cc',
      wear: 'robe',
      hair: 'long',
      beard: true,
      deg: 25,
      pose: 'sit',
      seat: false,
      arms: 'lap'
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
