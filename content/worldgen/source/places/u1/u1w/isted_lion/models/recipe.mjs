// Isted Lion: The Isted Lion in Flensburg: a large seated bronze lion with a heavy mane on a tall pale granite pedestal with plaques, raised on three steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'isted_lion',
  title: 'Isted Lion',
  anchor: [9.4297997,54.7852748],
  heading: 0,
  description: 'The Isted Lion in Flensburg: a large seated bronze lion with a heavy mane on a tall pale granite pedestal with plaques, raised on three steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '57493a', trim: 'cfccc4', base: 'c4c1b9', roof: '57493a', door: '33302c' },
  mat: { wall: 'metal_copper', base: 'stone_granite', trim: 'stone_granite' },
  ground: false,
  masses: [],
  parts: [
    { t: 'boxes', slot: 'base', at: [[0,0,0,4.4,0.4,5.4,0],[0,0.4,0,3.7,0.4,4.7,0],[0,0.8,0,3,0.4,4,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[0,1.2,0,2.5,0.35,3.5,0],[0,1.55,0,2.1,2,3.1,0],[0,3.55,0,2.5,0.3,3.5,0],[0,3.85,0,2.2,0.25,3.2,0]]
    },
    {
      t: 'boxes',
      slot: 'door',
      near: 1,
      at: [[0,2,1.57,1.2,1,0.06,0],[1.08,2.3,-0.6,0.06,0.7,0.7,0],[1.08,2.3,0.6,0.06,0.7,0.7,0]]
    },
    {
      t: 'statue',
      at: [0,-0.05],
      y: 4.1,
      h: 2.95,
      pedestal: [0,0],
      kind: 'lion',
      pose: 'sit',
      color: '5d4a37',
      detail: 3,
      add: [
        { ball: [0,0.69,0.1], r: [0.25,0.27,0.17], k: 0.04 },
        { limb: [[0,0.66,0.16,0.19],[0,0.46,0.2,0.13],[0,0.34,0.2,0.07]], k: 0.04 },
        { limb: [[-0.17,0.6,0.15000000000000002,0.055],[-0.18700000000000003,0.47000000000000003,0.2,0.02]], k: 0.015 },
        { limb: [[0.17,0.6,0.15000000000000002,0.055],[0.18700000000000003,0.47000000000000003,0.2,0.02]], k: 0.015 },
        { limb: [[-0.09,0.48000000000000004,0.22000000000000003,0.055],[-0.099,0.35000000000000003,0.27,0.02]], k: 0.015 },
        { limb: [[0.09,0.48000000000000004,0.22000000000000003,0.055],[0.099,0.35000000000000003,0.27,0.02]], k: 0.015 },
        { limb: [[0,0.5599999999999999,0.27,0.055],[0,0.43,0.32,0.02]], k: 0.015 }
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
