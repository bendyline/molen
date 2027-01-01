// Eightercua: The Eightercua stone row near Waterville: four weathered standing stones of unequal size in a line on a low grassy bank, the two tall ones together at one end, with small loose boulders about them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eightercua',
  title: 'Eightercua',
  anchor: [-10.1584092,51.8148061],
  heading: 0,
  description: 'The Eightercua stone row near Waterville: four weathered standing stones of unequal size in a line on a low grassy bank, the two tall ones together at one end, with small loose boulders about them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 0.5,
  tone: { base: '75766b', roof2: '5c7236' },
  mat: { base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [-2.9,0],
      w: 2,
      d: 0.9,
      h: 3,
      deg: 0,
      seed: 3,
      shape: [[0,0.72],[0.2,0.85],[0.55,1],[0.82,0.9],[1,0.5]],
      rough: 0.1,
      color: '6b6d63'
    },
    {
      t: 'rock',
      at: [-0.1,0.05],
      w: 1.45,
      d: 0.75,
      h: 2.9,
      deg: 4,
      seed: 8,
      shape: [[0,0.9],[0.3,1],[0.65,0.75],[0.88,0.5],[1,0.18]],
      rough: 0.1,
      color: '65675e'
    },
    {
      t: 'rock',
      at: [2.1,-0.05],
      w: 0.9,
      d: 0.6,
      h: 1.75,
      deg: -5,
      seed: 5,
      shape: [[0,0.8],[0.35,1],[0.7,0.75],[1,0.35]],
      rough: 0.1,
      color: '7b7b70'
    },
    {
      t: 'rock',
      at: [3.9,0],
      w: 1.4,
      d: 0.65,
      h: 1.5,
      deg: 3,
      seed: 11,
      shape: [[0,1],[0.4,0.85],[0.75,0.55],[1,0.25]],
      rough: 0.1,
      color: '828176',
      lean: [0.45,0]
    },
    { t: 'rock', at: [-4.6,0.6], w: 0.9, d: 0.675, h: 0.35, deg: 0, seed: 20, shape: 'boulder', color: '85857c' },
    {
      t: 'rock',
      at: [-3.9,-0.9],
      w: 0.6,
      d: 0.44999999999999996,
      h: 0.3,
      deg: 37,
      seed: 21,
      shape: 'boulder',
      color: '9b9b92'
    },
    { t: 'rock', at: [-1.6,0.8], w: 0.5, d: 0.375, h: 0.25, deg: 74, seed: 22, shape: 'boulder', color: '85857c' },
    {
      t: 'rock',
      at: [1.1,-0.7],
      w: 0.7,
      d: 0.5249999999999999,
      h: 0.3,
      deg: 111,
      seed: 23,
      shape: 'boulder',
      color: '9b9b92'
    },
    {
      t: 'rock',
      at: [3,0.9],
      w: 0.55,
      d: 0.41250000000000003,
      h: 0.22,
      deg: 148,
      seed: 24,
      shape: 'boulder',
      color: '85857c'
    },
    {
      t: 'rock',
      at: [5.3,0.4],
      w: 0.95,
      d: 0.7124999999999999,
      h: 0.4,
      deg: 185,
      seed: 25,
      shape: 'boulder',
      color: '9b9b92'
    },
    {
      t: 'rock',
      at: [6.4,-0.3],
      w: 0.6,
      d: 0.44999999999999996,
      h: 0.28,
      deg: 222,
      seed: 26,
      shape: 'boulder',
      color: '85857c'
    },
    {
      t: 'rock',
      at: [-5.6,-0.2],
      w: 0.7,
      d: 0.5249999999999999,
      h: 0.3,
      deg: 259,
      seed: 27,
      shape: 'boulder',
      color: '9b9b92'
    },
    {
      t: 'rock',
      at: [0.8,0.9],
      w: 0.35,
      d: 0.26249999999999996,
      h: 0.18,
      deg: 296,
      seed: 28,
      shape: 'boulder',
      color: '85857c'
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
