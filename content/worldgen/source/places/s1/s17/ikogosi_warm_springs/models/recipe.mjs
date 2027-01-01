// Ikogosi Warm Springs: Ikogosi Warm Springs: water spilling from an outlet in a low weathered wall over a slope of grey stones, beside a wooden plank walk with rails.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ikogosi_warm_springs',
  title: 'Ikogosi Warm Springs',
  anchor: [4.9917422,7.5900362],
  heading: 0,
  description: 'Ikogosi Warm Springs: water spilling from an outlet in a low weathered wall over a slope of grey stones, beside a wooden plank walk with rails.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 0.5,
  tone: { base: '7c786a', wall: 'b7b2a2', trim: '8a7356' },
  mat: { base: 'stone_basalt_raw', wall: 'plaster_lime' },
  masses: [],
  parts: [
    {
      t: 'boxes',
      at: [[-2.3,0,-3,3.2,1.7,0.45],[2.3,0,-3,3.2,1.7,0.45],[0,0,-3,1.4,1.05,0.45]],
      color: 'b7b2a2',
      slot: 'wall'
    },
    { t: 'boxes', at: [[0,1.7,-3,7.9,0.14,0.6]], color: '9a968a', slot: 'trim' },
    { t: 'boxes', at: [[0,1.05,-2.95,1.4,0.6,0.3]], color: '2e2c27', slot: 'paint' },
    { t: 'rods', lines: [[[0,1.3,-3],[0,1.25,-2.35],0.13]], color: '4a4640', slot: 'paint' },
    {
      t: 'sheet',
      faces: [
        [[-0.3,1.2,-2.4],[0.3,1.2,-2.4],[0.45,0.55,-1.6],[-0.45,0.55,-1.6]],
        [[-0.45,0.55,-1.6],[0.45,0.55,-1.6],[0.6,0.5,-0.5],[-0.6,0.5,-0.5]],
        [[-0.6,0.5,-0.5],[0.6,0.5,-0.5],[0.7,0.14,0.3],[-0.7,0.14,0.3]],
        [[-0.7,0.14,0.3],[0.7,0.14,0.3],[0.9,0.1,2.2],[-0.9,0.1,2.2]]
      ],
      color: 'd5e0dc',
      slot: 'paint'
    },
    { t: 'turned', at: [0,3.2], layers: [[-0.3,1.7],[0.09,1.7]], color: '56665a' },
    {
      t: 'rock',
      at: [-3.4,-2.4],
      w: 0.5,
      d: 0.5,
      h: 0.75,
      shape: 'boulder',
      rough: 0.1,
      seed: 0,
      color: '8d8878',
      near: 0
    },
    {
      t: 'rock',
      at: [2.87,-0.66],
      w: 0.8,
      d: 1,
      h: 0.71,
      shape: 'boulder',
      rough: 0.1,
      seed: 1,
      color: '75705f',
      near: 1
    },
    {
      t: 'rock',
      at: [-3.01,1.55],
      w: 1.1,
      d: 0.83,
      h: 0.63,
      shape: 'boulder',
      rough: 0.1,
      seed: 2,
      color: '9b9483',
      near: 1
    },
    {
      t: 'rock',
      at: [-0.86,-0.76],
      w: 0.95,
      d: 0.5,
      h: 0.62,
      shape: 'boulder',
      rough: 0.1,
      seed: 4,
      color: '8d8878',
      near: 1
    },
    {
      t: 'rock',
      at: [0.86,0.55],
      w: 0.8,
      d: 0.83,
      h: 0.71,
      shape: 'boulder',
      rough: 0.1,
      seed: 6,
      color: '9b9483',
      near: 0
    },
    {
      t: 'rock',
      at: [-2.27,0.46],
      w: 1.1,
      d: 0.67,
      h: 0.82,
      shape: 'boulder',
      rough: 0.1,
      seed: 7,
      color: '6a6856',
      near: 1
    },
    {
      t: 'rock',
      at: [1.16,3.63],
      w: 0.65,
      d: 0.5,
      h: 0.26,
      shape: 'boulder',
      rough: 0.1,
      seed: 8,
      color: '8d8878',
      near: 1
    },
    {
      t: 'rock',
      at: [-3.21,-0.68],
      w: 0.5,
      d: 0.83,
      h: 0.81,
      shape: 'boulder',
      rough: 0.1,
      seed: 10,
      color: '9b9483',
      near: 1
    },
    {
      t: 'rock',
      at: [-2.18,-0.21],
      w: 0.8,
      d: 0.67,
      h: 0.87,
      shape: 'boulder',
      rough: 0.1,
      seed: 11,
      color: '6a6856',
      near: 1
    },
    {
      t: 'rock',
      at: [2.18,2.87],
      w: 1.1,
      d: 0.5,
      h: 0.32,
      shape: 'boulder',
      rough: 0.1,
      seed: 12,
      color: '8d8878',
      near: 0
    },
    {
      t: 'rock',
      at: [-3.37,3.69],
      w: 0.65,
      d: 1,
      h: 0.36,
      shape: 'boulder',
      rough: 0.1,
      seed: 13,
      color: '75705f',
      near: 1
    },
    {
      t: 'rock',
      at: [-2.15,-2.13],
      w: 0.95,
      d: 0.83,
      h: 0.93,
      shape: 'boulder',
      rough: 0.1,
      seed: 14,
      color: '9b9483',
      near: 1
    },
    {
      t: 'rock',
      at: [2.9,2.15],
      w: 0.8,
      d: 0.5,
      h: 0.38,
      shape: 'boulder',
      rough: 0.1,
      seed: 16,
      color: '8d8878',
      near: 1
    },
    {
      t: 'rock',
      at: [0.98,-1.8],
      w: 0.65,
      d: 0.83,
      h: 0.9,
      shape: 'boulder',
      rough: 0.1,
      seed: 18,
      color: '9b9483',
      near: 0
    },
    {
      t: 'rock',
      at: [-1.21,1.7],
      w: 0.95,
      d: 0.67,
      h: 0.72,
      shape: 'boulder',
      rough: 0.1,
      seed: 19,
      color: '6a6856',
      near: 1
    },
    {
      t: 'rock',
      at: [1.77,2.66],
      w: 0.5,
      d: 0.5,
      h: 0.34,
      shape: 'boulder',
      rough: 0.1,
      seed: 20,
      color: '8d8878',
      near: 1
    },
    {
      t: 'rock',
      at: [1.09,2.43],
      w: 1.1,
      d: 0.83,
      h: 0.56,
      shape: 'boulder',
      rough: 0.1,
      seed: 22,
      color: '9b9483',
      near: 1
    },
    {
      t: 'rock',
      at: [2.48,0.27],
      w: 0.95,
      d: 0.5,
      h: 0.53,
      shape: 'boulder',
      rough: 0.1,
      seed: 24,
      color: '8d8878',
      near: 0
    },
    {
      t: 'rock',
      at: [1.15,2.04],
      w: 0.5,
      d: 1,
      h: 0.49,
      shape: 'boulder',
      rough: 0.1,
      seed: 25,
      color: '75705f',
      near: 1
    },
    {
      t: 'rock',
      at: [3.4,0.25],
      w: 1.1,
      d: 0.67,
      h: 0.84,
      shape: 'boulder',
      rough: 0.1,
      seed: 27,
      color: '6a6856',
      near: 1
    },
    {
      t: 'rock',
      at: [2.3,1.99],
      w: 0.65,
      d: 0.5,
      h: 0.4,
      shape: 'boulder',
      rough: 0.1,
      seed: 28,
      color: '8d8878',
      near: 1
    },
    {
      t: 'rock',
      at: [3.3,3.33],
      w: 0.5,
      d: 0.83,
      h: 0.49,
      shape: 'boulder',
      rough: 0.1,
      seed: 30,
      color: '9b9483',
      near: 0
    },
    {
      t: 'rock',
      at: [1.52,3.43],
      w: 0.8,
      d: 0.67,
      h: 0.58,
      shape: 'boulder',
      rough: 0.1,
      seed: 31,
      color: '6a6856',
      near: 1
    },
    {
      t: 'rock',
      at: [-1.46,3.57],
      w: 1.1,
      d: 0.5,
      h: 0.27,
      shape: 'boulder',
      rough: 0.1,
      seed: 32,
      color: '8d8878',
      near: 1
    },
    {
      t: 'rock',
      at: [-0.56,-1.75],
      w: 0.65,
      d: 1,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 33,
      color: '75705f',
      near: 1
    },
    {
      t: 'rock',
      at: [-4.2,-2.2],
      w: 1.3,
      d: 1.3,
      h: 1.04,
      shape: 'boulder',
      rough: 0.12,
      seed: 60,
      color: '47612f',
      slot: 'paint'
    },
    {
      t: 'rock',
      at: [-3.9,0.2],
      w: 1,
      d: 1,
      h: 0.8,
      shape: 'boulder',
      rough: 0.12,
      seed: 61,
      color: '557033',
      slot: 'paint'
    },
    {
      t: 'rock',
      at: [-3.4,2.6],
      w: 0.9,
      d: 0.9,
      h: 0.7200000000000001,
      shape: 'boulder',
      rough: 0.12,
      seed: 62,
      color: '47612f',
      slot: 'paint'
    },
    {
      t: 'rock',
      at: [2.3,-2.5],
      w: 0.8,
      d: 0.8,
      h: 0.6400000000000001,
      shape: 'boulder',
      rough: 0.12,
      seed: 63,
      color: '557033',
      slot: 'paint'
    },
    {
      t: 'rock',
      at: [-1.9,-3.7],
      w: 1.6,
      d: 1.6,
      h: 1.2800000000000002,
      shape: 'boulder',
      rough: 0.12,
      seed: 64,
      color: '47612f',
      slot: 'paint'
    },
    {
      t: 'rock',
      at: [1.8,-3.8],
      w: 1.5,
      d: 1.5,
      h: 1.2000000000000002,
      shape: 'boulder',
      rough: 0.12,
      seed: 65,
      color: '557033',
      slot: 'paint'
    },
    {
      t: 'boxes',
      at: [[3.4,0.55,4.4,1.5,0.08,0.34,0],[3.4499999999999997,0.55,3.9800000000000004,1.5,0.08,0.34,0],[3.5,0.55,3.5600000000000005,1.5,0.08,0.34,0],[3.55,0.55,3.1400000000000006,1.5,0.08,0.34,0],[3.6,0.55,2.7200000000000006,1.5,0.08,0.34,0],[3.65,0.55,2.3000000000000003,1.5,0.08,0.34,0],[3.7,0.55,1.8800000000000003,1.5,0.08,0.34,0],[3.75,0.55,1.4600000000000004,1.5,0.08,0.34,0],[3.8,0.55,1.0400000000000005,1.5,0.08,0.34,0],[3.85,0.55,0.6200000000000006,1.5,0.08,0.34,0],[3.9,0.55,0.20000000000000018,1.5,0.08,0.34,0],[3.95,0.55,-0.21999999999999975,1.5,0.08,0.34,0],[4,0.55,-0.6399999999999997,1.5,0.08,0.34,0],[4.05,0.55,-1.0599999999999996,1.5,0.08,0.34,0],[4.1,0.55,-1.4799999999999995,1.5,0.08,0.34,0],[4.15,0.55,-1.8999999999999995,1.5,0.08,0.34,0],[4.2,0.55,-2.3199999999999994,1.5,0.08,0.34,0],[4.25,0.55,-2.7399999999999993,1.5,0.08,0.34,0],[4.3,0.55,-3.1599999999999993,1.5,0.08,0.34,0],[4.35,0.55,-3.579999999999999,1.5,0.08,0.34,0],[4.4,0.55,-4,1.5,0.08,0.34,0],[4.45,0.55,-4.42,1.5,0.08,0.34,0],[4.5,0.55,-4.84,1.5,0.08,0.34,0],[4.55,0.55,-5.26,1.5,0.08,0.34,0],[4.6,0.55,-5.68,1.5,0.08,0.34,0],[4.65,0.55,-6.1,1.5,0.08,0.34,0]],
      color: '8a7356',
      slot: 'paint'
    },
    {
      t: 'rods',
      lines: [
        [[2.7,1.45,4.5],[3.95,1.45,-6],0.06],
        [[2.7,0,4.4],[2.7,1.45,4.4],0.07],
        [[2.95,0,2.3200000000000003],[2.95,1.45,2.3200000000000003],0.07],
        [[3.2,0,0.2400000000000002],[3.2,1.45,0.2400000000000002],0.07],
        [[3.45,0,-1.8399999999999999],[3.45,1.45,-1.8399999999999999],0.07],
        [[3.7,0,-3.92],[3.7,1.45,-3.92],0.07],
        [[3.95,0,-6],[3.95,1.45,-6],0.07],
        [[4.1,1.45,4.5],[5.3500000000000005,1.45,-6],0.06],
        [[4.1,0,4.4],[4.1,1.45,4.4],0.07],
        [[4.35,0,2.3200000000000003],[4.35,1.45,2.3200000000000003],0.07],
        [[4.6,0,0.2400000000000002],[4.6,1.45,0.2400000000000002],0.07],
        [[4.8500000000000005,0,-1.8399999999999999],[4.8500000000000005,1.45,-1.8399999999999999],0.07],
        [[5.1000000000000005,0,-3.92],[5.1000000000000005,1.45,-3.92],0.07],
        [[5.3500000000000005,0,-6],[5.3500000000000005,1.45,-6],0.07]
      ],
      color: '6f5b42',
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
