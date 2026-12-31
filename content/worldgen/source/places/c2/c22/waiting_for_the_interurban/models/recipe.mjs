// Waiting for the Interurban: Waiting for the Interurban: cast aluminum commuters and a dog crowded together under a green iron shelter with a pointed lattice roof and globe lamps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'waiting_for_the_interurban',
  title: 'Waiting for the Interurban',
  anchor: [-122.34949338,47.64945508],
  heading: -20,
  description: 'Waiting for the Interurban: cast aluminum commuters and a dog crowded together under a green iron shelter with a pointed lattice roof and globe lamps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a8a498',
    trim: '55605a',
    roof: '55605a',
    base: '8a867c',
    glass: '2e3840',
    door: '3a2c24',
    metal: '55605a',
    gold: 'b8913c'
  },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-3.2,1.8],[3.2,1.8],[3.2,-1.8],[-3.2,-1.8]] },
      y: 0,
      h: 0.12,
      color: '77756e',
      slot: 'wall'
    },
    {
      t: 'rods',
      color: '3f5c50',
      near: 1,
      lines: [
        [[-2.7,2.95,1.6],[-2.7,3.55,0.8],0.045],
        [[-2.7,3.55,0.8],[-2.7,3.95,0],0.045],
        [[-2.7,3.95,0],[-2.7,3.55,-0.8],0.045],
        [[-2.7,3.55,-0.8],[-2.7,2.95,-1.6],0.045]
      ]
    },
    {
      t: 'rods',
      color: '3f5c50',
      near: 1,
      lines: [
        [[-1.35,2.95,1.6],[-1.35,3.55,0.8],0.045],
        [[-1.35,3.55,0.8],[-1.35,3.95,0],0.045],
        [[-1.35,3.95,0],[-1.35,3.55,-0.8],0.045],
        [[-1.35,3.55,-0.8],[-1.35,2.95,-1.6],0.045]
      ]
    },
    {
      t: 'rods',
      color: '3f5c50',
      near: 1,
      lines: [
        [[0,2.95,1.6],[0,3.55,0.8],0.045],
        [[0,3.55,0.8],[0,3.95,0],0.045],
        [[0,3.95,0],[0,3.55,-0.8],0.045],
        [[0,3.55,-0.8],[0,2.95,-1.6],0.045]
      ]
    },
    {
      t: 'rods',
      color: '3f5c50',
      near: 1,
      lines: [
        [[1.35,2.95,1.6],[1.35,3.55,0.8],0.045],
        [[1.35,3.55,0.8],[1.35,3.95,0],0.045],
        [[1.35,3.95,0],[1.35,3.55,-0.8],0.045],
        [[1.35,3.55,-0.8],[1.35,2.95,-1.6],0.045]
      ]
    },
    {
      t: 'rods',
      color: '3f5c50',
      near: 1,
      lines: [
        [[2.7,2.95,1.6],[2.7,3.55,0.8],0.045],
        [[2.7,3.55,0.8],[2.7,3.95,0],0.045],
        [[2.7,3.95,0],[2.7,3.55,-0.8],0.045],
        [[2.7,3.55,-0.8],[2.7,2.95,-1.6],0.045]
      ]
    },
    { t: 'rods', color: '3f5c50', near: 1, lines: [[[-3,2.95,1.6],[3,2.95,1.6],0.07]] },
    { t: 'rods', color: '3f5c50', near: 0, lines: [[[-3,3.95,0],[3,3.95,0],0.07]] },
    { t: 'rods', color: '3f5c50', near: 1, lines: [[[-3,2.95,-1.6],[3,2.95,-1.6],0.07]] },
    { t: 'rods', color: '3f5c50', near: 1, lines: [[[-3,3.55,0.8],[3,3.55,0.8],0.035]] },
    { t: 'rods', color: '3f5c50', near: 1, lines: [[[-3,3.55,-0.8],[3,3.55,-0.8],0.035]] },
    { t: 'rods', color: '3f5c50', near: 0, lines: [[[-2.7,0,-1.35],[-2.7,2.95,-1.35],0.09]] },
    {
      t: 'turned',
      at: [-2.7,-1.35],
      layers: [[0,0.2],[0.45,0.16],[0.6,0.1]],
      color: '3f5c50',
      slot: 'trim',
      n: 8,
      near: 1
    },
    { t: 'rods', color: '3f5c50', near: 1, lines: [[[-2.7,2.3,-1.35],[-2.1500000000000004,2.95,-1.35],0.04]] },
    {
      t: 'rods',
      color: '3f5c50',
      near: 1,
      lines: [
        [[-2.7,2.55,-1.35],[-3.1500000000000004,2.75,-1.35],0.035],
        [[-3.1500000000000004,2.75,-1.35],[-3.2,2.55,-1.35],0.035]
      ]
    },
    {
      t: 'turned',
      at: [-3.2,-1.35],
      layers: [[2.1799999999999997,0.06999999999999999],[2.2399999999999998,0.15000000000000002],[2.38,0.2],[2.52,0.15000000000000002],[2.58,0.04000000000000001]],
      color: 'd8d6c8',
      slot: 'trim',
      n: 8,
      near: 1
    },
    { t: 'rods', color: '3f5c50', near: 0, lines: [[[2.7,0,-1.35],[2.7,2.95,-1.35],0.09]] },
    {
      t: 'turned',
      at: [2.7,-1.35],
      layers: [[0,0.2],[0.45,0.16],[0.6,0.1]],
      color: '3f5c50',
      slot: 'trim',
      n: 8,
      near: 1
    },
    { t: 'rods', color: '3f5c50', near: 1, lines: [[[2.7,2.3,-1.35],[2.1500000000000004,2.95,-1.35],0.04]] },
    {
      t: 'rods',
      color: '3f5c50',
      near: 1,
      lines: [
        [[2.7,2.55,-1.35],[3.1500000000000004,2.75,-1.35],0.035],
        [[3.1500000000000004,2.75,-1.35],[3.2,2.55,-1.35],0.035]
      ]
    },
    {
      t: 'turned',
      at: [3.2,-1.35],
      layers: [[2.1799999999999997,0.06999999999999999],[2.2399999999999998,0.15000000000000002],[2.38,0.2],[2.52,0.15000000000000002],[2.58,0.04000000000000001]],
      color: 'd8d6c8',
      slot: 'trim',
      n: 8,
      near: 1
    },
    { t: 'rods', color: '3f5c50', near: 0, lines: [[[-2.7,0,1.35],[-2.7,2.95,1.35],0.09]] },
    {
      t: 'turned',
      at: [-2.7,1.35],
      layers: [[0,0.2],[0.45,0.16],[0.6,0.1]],
      color: '3f5c50',
      slot: 'trim',
      n: 8,
      near: 1
    },
    { t: 'rods', color: '3f5c50', near: 1, lines: [[[-2.7,2.3,1.35],[-2.1500000000000004,2.95,1.35],0.04]] },
    {
      t: 'rods',
      color: '3f5c50',
      near: 1,
      lines: [
        [[-2.7,2.55,1.35],[-3.1500000000000004,2.75,1.35],0.035],
        [[-3.1500000000000004,2.75,1.35],[-3.2,2.55,1.35],0.035]
      ]
    },
    {
      t: 'turned',
      at: [-3.2,1.35],
      layers: [[2.1799999999999997,0.06999999999999999],[2.2399999999999998,0.15000000000000002],[2.38,0.2],[2.52,0.15000000000000002],[2.58,0.04000000000000001]],
      color: 'd8d6c8',
      slot: 'trim',
      n: 8,
      near: 1
    },
    { t: 'rods', color: '3f5c50', near: 0, lines: [[[2.7,0,1.35],[2.7,2.95,1.35],0.09]] },
    {
      t: 'turned',
      at: [2.7,1.35],
      layers: [[0,0.2],[0.45,0.16],[0.6,0.1]],
      color: '3f5c50',
      slot: 'trim',
      n: 8,
      near: 1
    },
    { t: 'rods', color: '3f5c50', near: 1, lines: [[[2.7,2.3,1.35],[2.1500000000000004,2.95,1.35],0.04]] },
    {
      t: 'rods',
      color: '3f5c50',
      near: 1,
      lines: [
        [[2.7,2.55,1.35],[3.1500000000000004,2.75,1.35],0.035],
        [[3.1500000000000004,2.75,1.35],[3.2,2.55,1.35],0.035]
      ]
    },
    {
      t: 'turned',
      at: [3.2,1.35],
      layers: [[2.1799999999999997,0.06999999999999999],[2.2399999999999998,0.15000000000000002],[2.38,0.2],[2.52,0.15000000000000002],[2.58,0.04000000000000001]],
      color: 'd8d6c8',
      slot: 'trim',
      n: 8,
      near: 1
    },
    {
      t: 'statue',
      at: [-1.22,0.2],
      y: 0.12,
      h: 1.82,
      pedestal: [0,0],
      color: '8f918c',
      detail: 1.6,
      wear: 'coat',
      hair: 'short',
      arms: [[[0.17,0.63,0],[0.1,0.6,0.11],[0.08,0.6,0.14]],[[0.19,0.67,0.08],[0.07,0.84,0.12],[0.045,0.88,0.1]]]
    },
    {
      t: 'statue',
      at: [-0.74,-0.25],
      y: 0.12,
      h: 1.66,
      pedestal: [0,0],
      color: '8f918c',
      detail: 1.6,
      wear: 'dress',
      hat: 'veil',
      arms: ["bent","down"]
    },
    {
      t: 'statue',
      at: [-0.44,0.3],
      y: 0.12,
      h: 1.72,
      pedestal: [0,0],
      color: '8f918c',
      detail: 1.6,
      wear: 'dress',
      hair: 'bun',
      arms: [[[0.18,0.62,0.05],[0.07,0.62,0.15],[0.01,0.63,0.16]],[[0.18,0.64,0.06],[0.08,0.7,0.15],[0.02,0.72,0.16]]],
      add: [
        { ball: [-0.03,0.69,0.13], r: [0.065,0.11,0.055], k: 0.012, color: '7c7f7b' },
        { ball: [-0.05,0.83,0.135], r: 0.045, k: 0.008, color: '8f918c' },
        { limb: [[-0.04,0.62,0.15,0.03],[-0.08,0.5,0.16,0.022]], k: 0.01, color: '7c7f7b' }
      ]
    },
    {
      t: 'statue',
      at: [0.2,0.12],
      y: 0.12,
      h: 2.05,
      pedestal: [0,0],
      color: '8f918c',
      detail: 1.6,
      wear: 'suit',
      hair: 'short',
      arms: ["bent","down"],
      add: [{"box":[0.08,0.57,0.17],"size":[0.09,0.13,0.05],"round":0.012,"color":"7c7f7b"}]
    },
    {
      t: 'statue',
      at: [0.76,-0.24],
      y: 0.12,
      h: 1.74,
      pedestal: [0,0],
      color: '8f918c',
      detail: 1.6,
      wear: 'coat',
      hat: 'brim',
      arms: ["down","down"],
      add: [{"box":[0.17,0.33,0.05],"size":[0.05,0.19,0.24],"round":0.02,"color":"6a6d6a"}]
    },
    {
      t: 'statue',
      at: [1.18,0.26],
      y: 0.12,
      h: 1.68,
      pedestal: [0,0],
      color: '8f918c',
      detail: 1.6,
      wear: 'coat',
      hat: 'cap',
      arms: [[[0.19,0.64,0.04],[0.08,0.66,0.14],[0.03,0.68,0.15]],[[0.19,0.63,0.04],[0.09,0.6,0.14],[0.04,0.61,0.15]]],
      add: [{"ball":[0,0.66,0.15],"r":[0.09,0.08,0.06],"k":0.012,"color":"7c7f7b"}]
    },
    {
      t: 'sculpt',
      at: [0.6,0.72],
      y: 0.12,
      h: 0.74,
      tall: 0.74,
      shapes: [
        { limb: [[0,0.34,-0.22,0.12],[0,0.36,0.08,0.14],[0,0.42,0.2,0.11]], k: 0.03 },
        { limb: [[-0.09,0.3,-0.2,0.06],[-0.09,0.04,-0.22,0.035]], k: 0.02 },
        { limb: [[-0.09,0.32,0.18,0.055],[-0.09,0.04,0.21,0.035]], k: 0.02 },
        { limb: [[0.09,0.3,-0.2,0.06],[0.09,0.04,-0.22,0.035]], k: 0.02 },
        { limb: [[0.09,0.32,0.18,0.055],[0.09,0.04,0.21,0.035]], k: 0.02 },
        { ball: [0,0.6,0.26], r: [0.1,0.125,0.1], k: 0.03 },
        { ball: [0,0.6,0.36], r: 0.028, k: 0.01 },
        { ball: [0.04,0.63,0.345], r: 0.022, k: 0.003, color: '3c3e3c', mirror: true },
        { limb: [[0.085,0.69,0.23,0.035],[0.14,0.6,0.22,0.016]], k: 0.012, mirror: true },
        { limb: [[0,0.4,-0.3,0.035],[0,0.55,-0.42,0.02]], k: 0.015 }
      ],
      color: '7c7f7b',
      detail: 1.2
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
