// Tanoboase Sacred Grove and Shrine: The Tano sacred rock shrine at Tanoboase: a cluster of large rounded grey brown rock domes with darker overhanging caps, a shallow rock shelter and a narrow cleft that climbs between two of them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tanoboase_sacred_grove_and_shrine',
  title: 'Tanoboase Sacred Grove and Shrine',
  anchor: [-1.8574,7.6657],
  heading: 0,
  description: 'The Tano sacred rock shrine at Tanoboase: a cluster of large rounded grey brown rock domes with darker overhanging caps, a shallow rock shelter and a narrow cleft that climbs between two of them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { base: '8a7b6a', wall: '6b4c36', trim: '6b4c36', metal: '8a8c8a' },
  mat: { base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [-7.2,-3],
      w: 12,
      d: 15,
      h: 8,
      shape: [[0,0.95],[0.25,1],[0.55,0.86],[0.8,0.62],[1,0.22]],
      rough: 0.1,
      seed: 3,
      color: '8a7b6a',
      deg: 8,
      lean: [1,0]
    },
    {
      t: 'rock',
      at: [3.6,-4],
      w: 11,
      d: 14,
      h: 9.4,
      shape: [[0,0.95],[0.25,1],[0.55,0.86],[0.8,0.62],[1,0.22]],
      rough: 0.1,
      seed: 8,
      color: '776b5e',
      deg: -12,
      lean: [-0.8,0.4]
    },
    {
      t: 'rock',
      at: [-8.6,-3.8],
      w: 9.4,
      d: 6.6,
      h: 3,
      shape: [[0,0.7],[0.35,1],[0.7,0.92],[1,0.45]],
      rough: 0.1,
      seed: 5,
      color: '6f6356',
      y: 6.4,
      deg: 26
    },
    {
      t: 'rock',
      at: [2.2,-5.6],
      w: 8.6,
      d: 5.4,
      h: 3,
      shape: [[0,0.7],[0.35,1],[0.7,0.92],[1,0.45]],
      rough: 0.1,
      seed: 11,
      color: '6f6356',
      y: 7.8,
      deg: -38
    },
    {
      t: 'rock',
      at: [9.6,3.4],
      w: 12,
      d: 9,
      h: 2.4,
      shape: [[0,0.95],[0.25,1],[0.55,0.86],[0.8,0.62],[1,0.22]],
      rough: 0.1,
      seed: 14,
      color: '9a8771'
    },
    {
      t: 'rock',
      at: [10,0.6],
      w: 9,
      d: 3.5,
      h: 4.6,
      shape: [[0,0.95],[0.25,1],[0.55,0.86],[0.8,0.62],[1,0.22]],
      rough: 0.1,
      seed: 17,
      color: '5f544a'
    },
    {
      t: 'rock',
      at: [9.8,3.2],
      w: 10.6,
      d: 6,
      h: 2.6,
      shape: [[0,0.45],[0.35,1],[0.75,0.9],[1,0.4]],
      rough: 0.1,
      seed: 19,
      color: '8a7b6a',
      y: 4.1
    },
    {
      t: 'rock',
      at: [14.3,1.8],
      w: 3.6,
      d: 4.4,
      h: 5.4,
      shape: [[0,0.95],[0.25,1],[0.55,0.86],[0.8,0.62],[1,0.22]],
      rough: 0.1,
      seed: 23,
      color: '776b5e'
    },
    {
      t: 'rock',
      at: [-13,3],
      w: 7,
      d: 6,
      h: 3.8,
      shape: [[0,0.95],[0.25,1],[0.55,0.86],[0.8,0.62],[1,0.22]],
      rough: 0.1,
      seed: 25,
      color: '776b5e',
      deg: 30
    },
    {
      t: 'rock',
      at: [-5,4.4],
      w: 6.6,
      d: 5,
      h: 2.2,
      shape: [[0,0.95],[0.25,1],[0.55,0.86],[0.8,0.62],[1,0.22]],
      rough: 0.1,
      seed: 27,
      color: '9a8771',
      deg: -15
    },
    { t: 'rock', at: [1.6,4], w: 4, d: 3.4, h: 1.7, shape: 'boulder', rough: 0.1, seed: 29, color: '8a7b6a' },
    {
      t: 'rock',
      at: [-1.6,-9],
      w: 5,
      d: 6,
      h: 5,
      shape: [[0,0.95],[0.25,1],[0.55,0.86],[0.8,0.62],[1,0.22]],
      rough: 0.1,
      seed: 31,
      color: '9a8771'
    },
    { t: 'box', at: [0.3,0,11], size: [0.09,1.6,0.09], color: '8a8c8a' },
    { t: 'box', at: [1.9,0,11], size: [0.09,1.6,0.09], color: '8a8c8a' },
    {
      t: 'sign',
      at: [1.1,11.08],
      deg: 0,
      text: 'TANO SACRED\nGROVE',
      h: 0.2,
      y: 1.1,
      color: 'd9b23c',
      board: '6b4c36',
      w: 2.1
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
