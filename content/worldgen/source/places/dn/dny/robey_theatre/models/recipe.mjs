// Robey Theatre: The Robey Theatre in Spencer, a movie house running since 1907: a narrow red brick front with cream pilasters and cornices, tall round-headed windows, a dark red marquee over the pavement and an upright ROBEY sign with a fan on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'robey_theatre',
  title: 'Robey Theatre',
  anchor: [-81.3513511,38.8023892],
  heading: -0.548828,
  description: 'The Robey Theatre in Spencer, a movie house running since 1907: a narrow red brick front with cream pilasters and cornices, tall round-headed windows, a dark red marquee over the pavement and an upright ROBEY sign with a fan on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[6.09,17.55],[6,-16.49],[-7.69,-16.57],[-7.67,-8.95],[-5.46,-8.93],[-5.4,17.49]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a5340', trim: 'd8cfb6', roof: '55524e', base: 'b0a794', glass: '2f373c', door: '7a2a2e' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [4.4,7.2],
      face: 'blank',
      base: { h: 0.4, out: 0.06 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'box', at: [-5.45,4.4,17.650000000000002], size: [0.42,6.8,0.2], color: 'd8cfb6' },
    { t: 'box', at: [-1.85,4.4,17.650000000000002], size: [0.42,6.8,0.2], color: 'd8cfb6' },
    { t: 'box', at: [2.35,4.4,17.650000000000002], size: [0.42,6.8,0.2], color: 'd8cfb6' },
    { t: 'box', at: [5.95,4.4,17.650000000000002], size: [0.42,6.8,0.2], color: 'd8cfb6' },
    { t: 'box', at: [0.25,4.2,17.69], size: [11.5,0.32,0.28], color: 'd8cfb6' },
    { t: 'box', at: [0.25,11.15,17.75], size: [11.6,0.4,0.4], color: 'd8cfb6' },
    { t: 'box', at: [0.25,12.45,17.61], size: [11.55,0.18,0.2], color: 'd8cfb6' },
    { t: 'box', at: [-5.2,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-4.8100000000000005,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-4.42,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-4.03,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-3.64,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-3.25,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-2.8600000000000003,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-2.47,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-2.08,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-1.69,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-1.2999999999999998,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-0.9100000000000001,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-0.5200000000000005,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [-0.1299999999999999,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [0.2599999999999998,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [0.6500000000000004,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [1.04,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [1.4299999999999997,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [1.8200000000000003,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [2.21,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [2.6000000000000005,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [2.9899999999999993,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [3.38,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [3.7700000000000005,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [4.159999999999999,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [4.55,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [4.94,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [5.330000000000001,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    { t: 'box', at: [5.72,10.9,17.69], size: [0.18,0.22,0.26], color: 'd8cfb6', near: 2 },
    {
      t: 'window',
      at: [-3.65,17.55],
      y: 5.2,
      w: 2,
      h: 4.9,
      head: 'round',
      surround: 'arch',
      trim: 'd8cfb6',
      frame: '7a2a2e',
      lights: [2,5]
    },
    {
      t: 'window',
      at: [0.25,17.55],
      y: 5.2,
      w: 2,
      h: 4.9,
      head: 'round',
      surround: 'arch',
      trim: 'd8cfb6',
      frame: '7a2a2e',
      lights: [2,5]
    },
    {
      t: 'window',
      at: [4.15,17.55],
      y: 5.2,
      w: 2,
      h: 4.9,
      head: 'round',
      surround: 'arch',
      trim: 'd8cfb6',
      frame: '7a2a2e',
      lights: [2,5]
    },
    { t: 'box', at: [-3.65,5,18.1], size: [3,0.14,1.1], color: '5a2a2a' },
    {
      t: 'rods',
      color: '6a2c2e',
      lines: [
        [[-5.15,6.1,18.630000000000003],[-2.15,6.1,18.630000000000003],0.05],
        [[-5.15,5.1,18.630000000000003],[-5.15,6.1,18.630000000000003],0.025],
        [[-4.8500000000000005,5.1,18.630000000000003],[-4.8500000000000005,6.1,18.630000000000003],0.025],
        [[-4.550000000000001,5.1,18.630000000000003],[-4.550000000000001,6.1,18.630000000000003],0.025],
        [[-4.25,5.1,18.630000000000003],[-4.25,6.1,18.630000000000003],0.025],
        [[-3.95,5.1,18.630000000000003],[-3.95,6.1,18.630000000000003],0.025],
        [[-3.6500000000000004,5.1,18.630000000000003],[-3.6500000000000004,6.1,18.630000000000003],0.025],
        [[-3.3500000000000005,5.1,18.630000000000003],[-3.3500000000000005,6.1,18.630000000000003],0.025],
        [[-3.0500000000000003,5.1,18.630000000000003],[-3.0500000000000003,6.1,18.630000000000003],0.025],
        [[-2.7500000000000004,5.1,18.630000000000003],[-2.7500000000000004,6.1,18.630000000000003],0.025],
        [[-2.4500000000000006,5.1,18.630000000000003],[-2.4500000000000006,6.1,18.630000000000003],0.025],
        [[-2.1500000000000004,5.1,18.630000000000003],[-2.1500000000000004,6.1,18.630000000000003],0.025]
      ],
      near: 1
    },
    { t: 'box', at: [1.1,0,17.580000000000002], size: [8.4,3.6,0.08], color: '6e3034' },
    { t: 'door', at: [-4.5,17.6], w: 1.2, h: 3, color: '7a2a2e' },
    { t: 'door', at: [0.2,17.67], w: 1.8, h: 3, color: '5a2428' },
    { t: 'door', at: [2.3,17.67], w: 1.8, h: 3, color: '5a2428' },
    { t: 'box', at: [-2.2,1.1,17.66], size: [1.1,1.9,0.1], color: 'c8b98e' },
    { t: 'box', at: [4.6,1.1,17.66], size: [1.1,1.9,0.1], color: 'c8b98e' },
    { t: 'box', at: [1.2,3.75,18.85], size: [7.6,1.25,2.6], color: '7a2a2e' },
    { t: 'box', at: [1.2,3.95,20.19], size: [6.8,0.78,0.06], color: 'ece7da' },
    { t: 'box', at: [1.2,3.66,18.87], size: [7.8,0.1,2.72], color: 'd8cfb6' },
    { t: 'box', at: [1.2,5,18.87], size: [7.9,0.16,2.8], color: 'd8cfb6' },
    {
      t: 'sign',
      at: [1.2,20.240000000000002],
      deg: 0,
      y: 4.07,
      h: 0.52,
      text: 'ROBEY THEATRE',
      color: '7a2a2e',
      w: 6.4,
      d: 0.04
    },
    { t: 'box', at: [3.4,5.6,18.85], size: [0.45,5.4,1.6], color: '7a4a2a' },
    { t: 'box', at: [3.4,5.5,18.85], size: [0.55,0.16,1.8], color: 'd8cfb6' },
    { t: 'box', at: [3.4,11,18.85], size: [0.55,0.16,1.8], color: 'd8cfb6' },
    { t: 'turned', at: [3.4,18.85], layers: [[11.1,0.8],[11.6,0.72],[12,0.2]], color: 'd8b866' },
    { t: 'sign', at: [3.15,18.85], deg: 90, y: 6, h: 0.72, text: 'R\nO\nB\nE\nY', color: 'f0e4c0', d: 0.05 },
    { t: 'sign', at: [3.65,18.85], deg: -90, y: 6, h: 0.72, text: 'R\nO\nB\nE\nY', color: 'f0e4c0', d: 0.05 },
    {
      t: 'rods',
      color: '33302c',
      lines: [[[3.4,10.4,17.55],[3.4,10.4,18.1],0.08],[[3.4,6.4,17.55],[3.4,6.4,18.1],0.08]]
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
