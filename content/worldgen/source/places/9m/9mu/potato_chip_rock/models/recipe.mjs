// Potato Chip Rock: Potato Chip Rock: a thin flake of pale granite reaching out into the air from the top of a big rounded summit boulder.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'potato_chip_rock',
  title: 'Potato Chip Rock',
  anchor: [-116.97422056,33.0092209],
  heading: 11,
  description: 'Potato Chip Rock: a thin flake of pale granite reaching out into the air from the top of a big rounded summit boulder.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 1.5,
  tone: { base: 'b39c7a', roof: 'b8a17e' },
  mat: { base: 'stone_granite' },
  masses: [{"of":{"rect":[1,0,16,16,0]},"h":2,"hidden":true}],
  parts: [
    {
      t: 'crag',
      at: [2.4,0],
      w: 9.6,
      d: 7.6,
      h: 5,
      shape: [1,0.95,0.87,0.74,0.56,0.34],
      seed: 4,
      rough: 0.5,
      beds: 0.15,
      bed: 0.3,
      color: 'b39c7a',
      stain: '96805f',
      cap: 'a99372'
    },
    {
      t: 'crag',
      at: [3.2,0.8],
      w: 13.6,
      d: 9.6,
      h: 4.1,
      shape: [1,0.98,0.93,0.84,0.7,0.46],
      seed: 9,
      rough: 0.5,
      beds: 0.15,
      bed: 0.3,
      color: 'b39c7a',
      stain: '96805f',
      cap: 'a99372',
      detail: 0.8
    },
    {
      t: 'crag',
      at: [8.4,-0.8],
      w: 7.6,
      d: 7,
      h: 2.5,
      shape: [1,0.97,0.88,0.7,0.42],
      seed: 12,
      rough: 0.5,
      beds: 0.15,
      bed: 0.3,
      color: 'b39c7a',
      stain: '96805f',
      cap: 'a99372',
      detail: 0.3
    },
    {
      t: 'crag',
      at: [-2.6,1.6],
      w: 6.4,
      d: 6,
      h: 2.1,
      shape: [1,0.97,0.88,0.7,0.42],
      seed: 17,
      rough: 0.5,
      beds: 0.15,
      bed: 0.3,
      color: 'b39c7a',
      stain: '96805f',
      cap: 'a99372',
      detail: 0.28
    },
    {
      t: 'sheet',
      faces: [
        [[2.6,4.7,-1.3],[1.1,5.25,-1.2],[1.1,5.25,1.2],[2.6,4.7,1.3]],
        [[2.6,3.8,-1.3],[2.6,3.8,1.3],[1.1,4.65,1.2],[1.1,4.65,-1.2]],
        [[2.6,4.7,1.3],[1.1,5.25,1.2],[1.1,4.65,1.2],[2.6,3.8,1.3]],
        [[2.6,4.7,-1.3],[2.6,3.8,-1.3],[1.1,4.65,-1.2],[1.1,5.25,-1.2]],
        [[1.1,5.25,-1.2],[-0.4,5.6,-1.1],[-0.4,5.6,1.1],[1.1,5.25,1.2]],
        [[1.1,4.65,-1.2],[1.1,4.65,1.2],[-0.4,5.18,1.1],[-0.4,5.18,-1.1]],
        [[1.1,5.25,1.2],[-0.4,5.6,1.1],[-0.4,5.18,1.1],[1.1,4.65,1.2]],
        [[1.1,5.25,-1.2],[1.1,4.65,-1.2],[-0.4,5.18,-1.1],[-0.4,5.6,-1.1]],
        [[-0.4,5.6,-1.1],[-1.9,5.8,-0.95],[-1.9,5.8,0.95],[-0.4,5.6,1.1]],
        [[-0.4,5.18,-1.1],[-0.4,5.18,1.1],[-1.9,5.46,0.95],[-1.9,5.46,-0.95]],
        [[-0.4,5.6,1.1],[-1.9,5.8,0.95],[-1.9,5.46,0.95],[-0.4,5.18,1.1]],
        [[-0.4,5.6,-1.1],[-0.4,5.18,-1.1],[-1.9,5.46,-0.95],[-1.9,5.8,-0.95]],
        [[-1.9,5.8,-0.95],[-3.2,5.88,-0.7],[-3.2,5.88,0.7],[-1.9,5.8,0.95]],
        [[-1.9,5.46,-0.95],[-1.9,5.46,0.95],[-3.2,5.6,0.7],[-3.2,5.6,-0.7]],
        [[-1.9,5.8,0.95],[-3.2,5.88,0.7],[-3.2,5.6,0.7],[-1.9,5.46,0.95]],
        [[-1.9,5.8,-0.95],[-1.9,5.46,-0.95],[-3.2,5.6,-0.7],[-3.2,5.88,-0.7]],
        [[-3.2,5.88,-0.7],[-4.3,5.98,-0.28],[-4.3,5.98,0.28],[-3.2,5.88,0.7]],
        [[-3.2,5.6,-0.7],[-3.2,5.6,0.7],[-4.3,5.82,0.28],[-4.3,5.82,-0.28]],
        [[-3.2,5.88,0.7],[-4.3,5.98,0.28],[-4.3,5.82,0.28],[-3.2,5.6,0.7]],
        [[-3.2,5.88,-0.7],[-3.2,5.6,-0.7],[-4.3,5.82,-0.28],[-4.3,5.98,-0.28]],
        [[-4.3,5.98,-0.28],[-4.3,5.82,-0.28],[-4.3,5.82,0.28],[-4.3,5.98,0.28]]
      ],
      color: 'b8a17e',
      slot: 'paint'
    },
    {
      t: 'rock',
      at: [-1.8,3.6],
      w: 1.5,
      d: 1.5,
      h: 1.125,
      shape: 'boulder',
      rough: 0.12,
      seed: 30,
      color: '56603a',
      slot: 'paint',
      near: 1
    },
    {
      t: 'rock',
      at: [0.2,3.9],
      w: 1.2,
      d: 1.2,
      h: 0.8999999999999999,
      shape: 'boulder',
      rough: 0.12,
      seed: 31,
      color: '56603a',
      slot: 'paint',
      near: 1
    },
    {
      t: 'rock',
      at: [-4.6,2],
      w: 1.1,
      d: 1.1,
      h: 0.8250000000000001,
      shape: 'boulder',
      rough: 0.12,
      seed: 32,
      color: '56603a',
      slot: 'paint',
      near: 1
    },
    {
      t: 'rock',
      at: [7.6,3],
      w: 0.9,
      d: 0.9,
      h: 0.675,
      shape: 'boulder',
      rough: 0.12,
      seed: 33,
      color: '8f7e60',
      slot: 'paint',
      near: 1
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
