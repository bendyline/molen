// Arnhem Space Centre: The Arnhem Space Centre near Nhulunbuy: a launch site cut out of the bush, with a sounding rocket on its rail, lightning masts, a white arched shelter, sheds and containers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arnhem_space_centre',
  title: 'Arnhem Space Centre',
  anchor: [136.7984369,-12.3876124],
  heading: 0,
  description: 'The Arnhem Space Centre near Nhulunbuy: a launch site cut out of the bush, with a sounding rocket on its rail, lightning masts, a white arched shelter, sheds and containers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: {
    wall: 'dfe0dc',
    wall2: 'b9bcba',
    roof: 'e8e8e3',
    roof2: '9aa0a2',
    trim: 'cfd2d0',
    base: 'a39a8c',
    glass: '35444d',
    door: '5a6266'
  },
  mat: { wall: 'metal_painted', wall2: 'concrete_plain', roof: 'metal_painted', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-58,-192,28,16,0] },
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 6, dir: 0 }
    },
    {
      of: { rect: [-113,-183,24,14,0] },
      h: 4.5,
      floors: 1,
      face: { bay: 6, w: 1.2, h: 0.3 },
      base: false,
      roof: { type: 'gable', pitch: 14, dir: 0, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[66,-97],[47,-97],[39,-92],[36,-87],[39,-81],[47,-76],[66,-76]],
      h: 2.6,
      thick: 2.4,
      slot: 'wall2'
    },
    { t: 'box', at: [55,0,-86.5], size: [12,0.3,9], color: 'a7a49c' },
    {
      t: 'rods',
      color: '5c6266',
      lines: [
        [[52,0.3,-86],[59,15,-86],0.25],
        [[52,0.3,-87.4],[59,15,-87.4],0.25],
        [[57,0.3,-86.7],[56,8.7,-86.7],0.2],
        [[52,0.3,-86],[52.7,1.77,-87.4],0.09],
        [[52.7,1.77,-86],[53.400000000000006,3.24,-87.4],0.09],
        [[53.4,3.2399999999999998,-86],[54.1,4.71,-87.4],0.09],
        [[54.1,4.71,-86],[54.800000000000004,6.18,-87.4],0.09],
        [[54.8,6.18,-86],[55.5,7.65,-87.4],0.09],
        [[55.5,7.6499999999999995,-86],[56.2,9.12,-87.4],0.09],
        [[56.2,9.120000000000001,-86],[56.900000000000006,10.59,-87.4],0.09],
        [[56.9,10.59,-86],[57.6,12.059999999999999,-87.4],0.09],
        [[57.6,12.06,-86],[58.300000000000004,13.53,-87.4],0.09],
        [[58.3,13.530000000000001,-86],[59,15,-87.4],0.09]
      ]
    },
    { t: 'rods', color: 'ecece8', lines: [[[51.5,1,-86.7],[57.3,13.2,-86.7],0.45]] },
    {
      t: 'rods',
      color: 'b0362a',
      lines: [[[57.3,13.2,-86.7],[58.5,15.7,-86.7],0.3],[[52.3,2.7,-86.7],[53.2,4.6,-86.7],0.49]]
    },
    {
      t: 'rods',
      color: '9aa0a4',
      lines: [
        [[29,0,-111],[29.85,22,-110.15],0.12],
        [[31,0,-111],[30.15,22,-110.15],0.12],
        [[31,0,-109],[30.15,22,-109.85],0.12],
        [[29,0,-109],[29.85,22,-109.85],0.12],
        [[29,0,-111],[31,3,-109],0.07],
        [[29.12,3,-110.88],[30.88,6,-109.12],0.07],
        [[29.24,6,-110.76],[30.76,9,-109.24],0.07],
        [[29.36,9,-110.64],[30.64,12,-109.36],0.07],
        [[29.48,12,-110.52],[30.52,15,-109.48],0.07],
        [[29.6,15,-110.4],[30.4,18,-109.6],0.07],
        [[29.72,18,-110.28],[30.28,21,-109.72],0.07]
      ]
    },
    { t: 'rods', color: 'd8d8d4', lines: [[[30,22,-110],[30,27,-110],0.08]] },
    {
      t: 'rods',
      color: '9aa0a4',
      lines: [
        [[77,0,-101],[77.85,22,-100.15],0.12],
        [[79,0,-101],[78.15,22,-100.15],0.12],
        [[79,0,-99],[78.15,22,-99.85],0.12],
        [[77,0,-99],[77.85,22,-99.85],0.12],
        [[77,0,-101],[79,3,-99],0.07],
        [[77.12,3,-100.88],[78.88,6,-99.12],0.07],
        [[77.24,6,-100.76],[78.76,9,-99.24],0.07],
        [[77.36,9,-100.64],[78.64,12,-99.36],0.07],
        [[77.48,12,-100.52],[78.52,15,-99.48],0.07],
        [[77.6,15,-100.4],[78.4,18,-99.6],0.07],
        [[77.72,18,-100.28],[78.28,21,-99.72],0.07]
      ]
    },
    { t: 'rods', color: 'd8d8d4', lines: [[[78,22,-100],[78,27,-100],0.08]] },
    {
      t: 'rods',
      color: '9aa0a4',
      lines: [
        [[67,0,-63],[67.85,22,-62.15],0.12],
        [[69,0,-63],[68.15,22,-62.15],0.12],
        [[69,0,-61],[68.15,22,-61.85],0.12],
        [[67,0,-61],[67.85,22,-61.85],0.12],
        [[67,0,-63],[69,3,-61],0.07],
        [[67.12,3,-62.88],[68.88,6,-61.12],0.07],
        [[67.24,6,-62.76],[68.76,9,-61.24],0.07],
        [[67.36,9,-62.64],[68.64,12,-61.36],0.07],
        [[67.48,12,-62.52],[68.52,15,-61.48],0.07],
        [[67.6,15,-62.4],[68.4,18,-61.6],0.07],
        [[67.72,18,-62.28],[68.28,21,-61.72],0.07]
      ]
    },
    { t: 'rods', color: 'd8d8d4', lines: [[[68,22,-62],[68,27,-62],0.08]] },
    {
      t: 'boxes',
      color: 'e4e4de',
      at: [[20,0,-130,6,2.6,2.5,0],[28,0,-131,6,2.6,2.5,0],[-20,0,-168,12,2.9,3,20],[-4,0,-160,6,2.6,2.5,20],[-88,0,-200,12,2.9,3,0],[6,0,-152,6,2.6,2.5,-30]]
    },
    { t: 'boxes', color: '5d7488', at: [[36,0,-128,6,2.6,2.5,90],[-34,0,-176,6,2.6,2.5,0]] },
    { t: 'door', at: [-43.9,-192], deg: -90, w: 5, h: 2.5 }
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
