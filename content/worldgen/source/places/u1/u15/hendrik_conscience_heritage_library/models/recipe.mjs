// Hendrik Conscience Heritage Library: The Antwerp heritage library on Hendrik Conscienceplein: a banded stone and brick front with tall cross windows and a slate roof, and in the middle the arched niche with the seated statue of Hendrik Conscience above a fountain basin.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hendrik_conscience_heritage_library',
  title: 'Hendrik Conscience Heritage Library',
  anchor: [4.4038104,51.2209187],
  heading: -0.056688,
  description: 'The Antwerp heritage library on Hendrik Conscienceplein: a banded stone and brick front with tall cross windows and a slate roof, and in the middle the arched niche with the seated statue of Hendrik Conscience above a fountain basin.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-4.51,11.39],[-4.48,11.95],[-3.69,12.66],[-2.94,12.62],[-2.79,15.23],[7.12,15.04],[7.51,15.21],[7.46,-15.32],[-5.47,-15.33],[-7.95,-12.95],[-7.7,11.39]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'b8936a', trim: 'd9d3c3', base: 'a6a298', roof: '4c535c', glass: '37424a', door: '3a2c20' },
  mat: { wall: 'brick', base: 'stone_granite', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [5,4.8,4.2],
      base: { h: 1.2, out: 0.1 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'd9d3c3',
      face: { style: 'georgian', bay: 3.3, w: 1.5, h: 0.68, lights: [2,3], surround: 'flat', trim: 'd9d3c3' },
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    }
  ],
  parts: [
    { t: 'bands', ys: [2.2,3.2,4.2,6.2,7.3,8.4,10.9,11.9,12.9], h: 0.3, out: 0.05, color: 'd9d3c3', near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9d3c3',
      at: [[8.05,0,-2.7,1.2,9.4,1.3],[8.05,0,2.7,1.2,9.4,1.3],[8.05,7,0,1.2,2.4,4.1]]
    },
    { t: 'boxes', slot: 'trim', color: 'c9c3b2', at: [[8.15,9.4,0,1.6,0.5,7.2]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9d3c3',
      at: [[8.75,9.9,-3,0.18,0.9,0.18],[8.75,9.9,-2.4,0.18,0.9,0.18],[8.75,9.9,-1.8,0.18,0.9,0.18],[8.75,9.9,-1.2000000000000002,0.18,0.9,0.18],[8.75,9.9,-0.6000000000000001,0.18,0.9,0.18],[8.75,9.9,0,0.18,0.9,0.18],[8.75,9.9,0.5999999999999996,0.18,0.9,0.18],[8.75,9.9,1.2000000000000002,0.18,0.9,0.18],[8.75,9.9,1.7999999999999998,0.18,0.9,0.18],[8.75,9.9,2.3999999999999995,0.18,0.9,0.18],[8.75,9.9,3,0.18,0.9,0.18],[8.75,10.8,0,0.3,0.2,6.6],[8.75,9.9,-3.4,0.45,1.4,0.45],[8.75,9.9,3.4,0.45,1.4,0.45]]
    },
    { t: 'boxes', slot: 'trim', color: '2e2a26', at: [[7.57,1.2,0,0.14,4.9,4]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2e2a26',
      faces: [
        [[7.65,6.05,2],[7.65,6.413549260746835,1.8477590650225735],[7.65,6.7217514421272195,1.4142135623730951],[7.65,6.927685555885722,0.7653668647301797],[7.65,7,1.2246467991473532e-16],[7.65,6.927685555885722,-0.7653668647301795],[7.65,6.7217514421272195,-1.414213562373095],[7.65,6.413549260746835,-1.8477590650225735],[7.65,6.05,-2]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'cfcabc', at: [[9.25,0,0,1.4,2.8,1.8],[9.25,2.8,0,1.7,0.3,2.1]] },
    { t: 'statue', at: [9.25,0], y: 3.1, h: 2.3, pedestal: [0.2,1], color: '5e8a78' },
    { t: 'turned', at: [11.05,0], slot: 'trim', color: 'b9b5a8', layers: [[0,2.2],[0.9,2.3],[1,1.9]] },
    { t: 'boxes', slot: 'trim', color: 'c4bfb0', at: [[8.45,0,-5.6,0.3,1.3,4],[8.45,0,5.6,0.3,1.3,4]] },
    { t: 'dormers', mass: 0, edge: 6, n: 5, w: 1.3, h: 1.4, in: 1.4, roof: 'gable' }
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
