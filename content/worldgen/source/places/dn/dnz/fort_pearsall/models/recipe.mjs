// Fort Pearsall: Fort Pearsall in Romney: nothing of the 1754 stockade is left. The marker is a low cairn of rough fieldstones beside a white board with a blue rim and the words Fort Pearsall 1754, in Indian Mound Cemetery.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_pearsall',
  title: 'Fort Pearsall',
  anchor: [-78.7667,39.3431],
  heading: 0,
  description: 'Fort Pearsall in Romney: nothing of the 1754 stockade is left. The marker is a low cairn of rough fieldstones beside a white board with a blue rim and the words Fort Pearsall 1754, in Indian Mound Cemetery.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8d857a' },
  mat: { wall: 'stone_granite', base: 'stone_granite' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'rock',
      at: [-1.05,0.1],
      y: 0,
      w: 0.8,
      d: 0.7,
      h: 0.45,
      shape: 'boulder',
      seed: 3,
      rough: 0.1,
      deg: 141,
      color: '8d857a'
    },
    {
      t: 'rock',
      at: [-0.45,0.65],
      y: 0,
      w: 0.9,
      d: 0.6,
      h: 0.4,
      shape: 'boulder',
      seed: 4,
      rough: 0.1,
      deg: 8,
      color: '9a8f7e'
    },
    {
      t: 'rock',
      at: [0.35,0.7],
      y: 0,
      w: 0.8,
      d: 0.7,
      h: 0.42,
      shape: 'boulder',
      seed: 5,
      rough: 0.1,
      deg: 55,
      color: '7c776f'
    },
    {
      t: 'rock',
      at: [1.05,0.25],
      y: 0,
      w: 0.85,
      d: 0.65,
      h: 0.4,
      shape: 'boulder',
      seed: 6,
      rough: 0.1,
      deg: 102,
      color: 'a0978a'
    },
    {
      t: 'rock',
      at: [0.85,-0.55],
      y: 0,
      w: 0.75,
      d: 0.7,
      h: 0.45,
      shape: 'boulder',
      seed: 7,
      rough: 0.1,
      deg: 149,
      color: '8d857a'
    },
    {
      t: 'rock',
      at: [-0.05,-0.7],
      y: 0,
      w: 0.9,
      d: 0.65,
      h: 0.4,
      shape: 'boulder',
      seed: 8,
      rough: 0.1,
      deg: 16,
      color: '9a8f7e'
    },
    {
      t: 'rock',
      at: [-0.8,-0.5],
      y: 0,
      w: 0.7,
      d: 0.7,
      h: 0.42,
      shape: 'boulder',
      seed: 9,
      rough: 0.1,
      deg: 63,
      color: '7c776f'
    },
    {
      t: 'rock',
      at: [0.05,0],
      y: 0,
      w: 0.9,
      d: 0.8,
      h: 0.5,
      shape: 'boulder',
      seed: 10,
      rough: 0.1,
      deg: 110,
      color: 'a0978a'
    },
    {
      t: 'rock',
      at: [-0.5,0.1],
      y: 0.33,
      w: 0.75,
      d: 0.6,
      h: 0.4,
      shape: 'boulder',
      seed: 11,
      rough: 0.1,
      deg: 157,
      color: '8d857a'
    },
    {
      t: 'rock',
      at: [0.45,0.2],
      y: 0.33,
      w: 0.8,
      d: 0.55,
      h: 0.36,
      shape: 'boulder',
      seed: 12,
      rough: 0.1,
      deg: 24,
      color: '9a8f7e'
    },
    {
      t: 'rock',
      at: [0.2,-0.35],
      y: 0.35,
      w: 0.65,
      d: 0.6,
      h: 0.38,
      shape: 'boulder',
      seed: 13,
      rough: 0.1,
      deg: 71,
      color: '7c776f'
    },
    {
      t: 'rock',
      at: [-0.2,-0.2],
      y: 0.33,
      w: 0.6,
      d: 0.55,
      h: 0.36,
      shape: 'boulder',
      seed: 14,
      rough: 0.1,
      deg: 118,
      color: 'a0978a'
    },
    {
      t: 'rock',
      at: [-0.15,0.05],
      y: 0.62,
      w: 0.65,
      d: 0.5,
      h: 0.34,
      shape: 'boulder',
      seed: 15,
      rough: 0.1,
      deg: 165,
      color: '8d857a'
    },
    {
      t: 'rock',
      at: [0.3,-0.05],
      y: 0.6,
      w: 0.5,
      d: 0.45,
      h: 0.3,
      shape: 'boulder',
      seed: 16,
      rough: 0.1,
      deg: 32,
      color: '9a8f7e'
    },
    {
      t: 'rock',
      at: [0.02,0],
      y: 0.86,
      w: 0.45,
      d: 0.4,
      h: 0.28,
      shape: 'boulder',
      seed: 17,
      rough: 0.1,
      deg: 79,
      color: '7c776f'
    },
    { t: 'box', at: [1.55,0,-0.9], size: [0.09,1.25,0.09], color: '39342f', deg: 0 },
    { t: 'box', at: [3.05,0,-0.9], size: [0.09,1.25,0.09], color: '39342f', deg: 0 },
    { t: 'box', at: [2.3,0.95,-0.9], size: [1.94,1.1,0.06], color: '2e4a7c', deg: 0 },
    { t: 'box', at: [2.3,1,-0.87], size: [1.84,1,0.07], color: 'e6e7e4', deg: 0 },
    { t: 'box', at: [2.3,2.02,-0.9], size: [0.9,0.09,0.06], color: '2e4a7c', deg: 0 },
    {
      t: 'sign',
      text: 'FORT PEARSALL 1754',
      at: [2.3,-0.815],
      y: 1.76,
      h: 0.13,
      w: 1.66,
      d: 0.012,
      color: '27437a',
      deg: 0
    },
    { t: 'box', at: [2.3,1.6,-0.828], size: [1.55,0.028,0.012], color: '41598a', deg: 0, near: 2 },
    { t: 'box', at: [2.3,1.5050000000000001,-0.828], size: [1.55,0.028,0.012], color: '41598a', deg: 0, near: 2 },
    { t: 'box', at: [2.3,1.4100000000000001,-0.828], size: [1.2,0.028,0.012], color: '41598a', deg: 0, near: 2 },
    { t: 'box', at: [2.3,1.315,-0.828], size: [1.55,0.028,0.012], color: '41598a', deg: 0, near: 2 },
    { t: 'box', at: [2.3,1.2200000000000002,-0.828], size: [1.55,0.028,0.012], color: '41598a', deg: 0, near: 2 },
    { t: 'box', at: [2.3,1.125,-0.828], size: [1.2,0.028,0.012], color: '41598a', deg: 0, near: 2 }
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
