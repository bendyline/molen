// Bartinney Castle: Bartine Castle on Bartinney Downs: the summit inside the low Iron Age ring is marked by a tapering concrete trig pillar and a small well lined with granite stones. The bank itself is left to the terrain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bartinney_castle',
  title: 'Bartinney Castle',
  anchor: [-5.64537808,50.10674492],
  heading: 4,
  description: 'Bartine Castle on Bartinney Downs: the summit inside the low Iron Age ring is marked by a tapering concrete trig pillar and a small well lined with granite stones. The bank itself is left to the terrain.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '96958c' },
  mat: { wall: 'stone_granite', base: 'stone_granite' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'prism', of: { rect: [0,0,0.56,0.56,0] }, y: 0, h: 1.2, inset: 0.11, color: '96958c' },
    { t: 'box', at: [0,1.2,0], size: [0.3,0.035,0.3], color: '66665f', deg: 0 },
    {
      t: 'rock',
      at: [4.25,1.6],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.34,
      shape: 'boulder',
      seed: 2,
      rough: 0.1,
      deg: 94,
      color: '9a9b98'
    },
    {
      t: 'rock',
      at: [4.12,2.06],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.4,
      shape: 'boulder',
      seed: 3,
      rough: 0.1,
      deg: 141,
      color: '86888a'
    },
    {
      t: 'rock',
      at: [3.75,2.37],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.46,
      shape: 'boulder',
      seed: 4,
      rough: 0.1,
      deg: 8,
      color: 'a6a59f'
    },
    {
      t: 'rock',
      at: [3.28,2.44],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.34,
      shape: 'boulder',
      seed: 5,
      rough: 0.1,
      deg: 55,
      color: '9a9b98'
    },
    {
      t: 'rock',
      at: [2.84,2.24],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.4,
      shape: 'boulder',
      seed: 6,
      rough: 0.1,
      deg: 102,
      color: '86888a'
    },
    {
      t: 'rock',
      at: [2.58,1.84],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.46,
      shape: 'boulder',
      seed: 7,
      rough: 0.1,
      deg: 149,
      color: 'a6a59f'
    },
    {
      t: 'rock',
      at: [2.58,1.36],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.34,
      shape: 'boulder',
      seed: 8,
      rough: 0.1,
      deg: 16,
      color: '9a9b98'
    },
    {
      t: 'rock',
      at: [2.84,0.96],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.4,
      shape: 'boulder',
      seed: 9,
      rough: 0.1,
      deg: 63,
      color: '86888a'
    },
    {
      t: 'rock',
      at: [3.28,0.76],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.46,
      shape: 'boulder',
      seed: 10,
      rough: 0.1,
      deg: 110,
      color: 'a6a59f'
    },
    {
      t: 'rock',
      at: [3.75,0.83],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.34,
      shape: 'boulder',
      seed: 11,
      rough: 0.1,
      deg: 157,
      color: '9a9b98'
    },
    {
      t: 'rock',
      at: [4.12,1.14],
      y: -0.05,
      w: 0.62,
      d: 0.45,
      h: 0.4,
      shape: 'boulder',
      seed: 12,
      rough: 0.1,
      deg: 24,
      color: '86888a'
    },
    {
      t: 'rock',
      at: [3.99,1.78],
      y: 0.24,
      w: 0.52,
      d: 0.34,
      h: 0.24,
      shape: 'boulder',
      seed: 20,
      rough: 0.1,
      deg: 40,
      color: '86888a'
    },
    {
      t: 'rock',
      at: [3.69,2.15],
      y: 0.24,
      w: 0.52,
      d: 0.34,
      h: 0.24,
      shape: 'boulder',
      seed: 21,
      rough: 0.1,
      deg: 87,
      color: 'a6a59f'
    },
    {
      t: 'rock',
      at: [3.22,2.19],
      y: 0.24,
      w: 0.52,
      d: 0.34,
      h: 0.24,
      shape: 'boulder',
      seed: 22,
      rough: 0.1,
      deg: 134,
      color: '9a9b98'
    },
    {
      t: 'rock',
      at: [2.85,1.89],
      y: 0.24,
      w: 0.52,
      d: 0.34,
      h: 0.24,
      shape: 'boulder',
      seed: 23,
      rough: 0.1,
      deg: 1,
      color: '86888a'
    },
    {
      t: 'rock',
      at: [2.81,1.42],
      y: 0.24,
      w: 0.52,
      d: 0.34,
      h: 0.24,
      shape: 'boulder',
      seed: 24,
      rough: 0.1,
      deg: 48,
      color: 'a6a59f'
    },
    {
      t: 'rock',
      at: [3.11,1.05],
      y: 0.24,
      w: 0.52,
      d: 0.34,
      h: 0.24,
      shape: 'boulder',
      seed: 25,
      rough: 0.1,
      deg: 95,
      color: '9a9b98'
    },
    {
      t: 'rock',
      at: [3.58,1.01],
      y: 0.24,
      w: 0.52,
      d: 0.34,
      h: 0.24,
      shape: 'boulder',
      seed: 26,
      rough: 0.1,
      deg: 142,
      color: '86888a'
    },
    {
      t: 'rock',
      at: [3.95,1.31],
      y: 0.24,
      w: 0.52,
      d: 0.34,
      h: 0.24,
      shape: 'boulder',
      seed: 27,
      rough: 0.1,
      deg: 9,
      color: 'a6a59f'
    },
    { t: 'turned', at: [3.4,1.6], layers: [[0,0.5],[0.06,0.5],[0.07,0.02]], n: 10, color: '15130f' }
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
