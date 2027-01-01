// Boxwood Hall: Boxwood Hall in Elizabeth, New Jersey, built about 1750: a plain two-storey house covered with red shingles, with five bays of white sash windows, a white middle doorway, an arched window above it, a long wood-shingled roof and a brick chimney at each end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boxwood_hall',
  title: 'Boxwood Hall',
  anchor: [-74.2100152,40.6638905],
  heading: -0.420863,
  description: 'Boxwood Hall in Elizabeth, New Jersey, built about 1750: a plain two-storey house covered with red shingles, with five bays of white sash windows, a white middle doorway, an arched window above it, a long wood-shingled roof and a brick chimney at each end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[8.52,5.74],[8.4,-5.62],[-8.53,-5.74],[-8.41,5.62]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a4453a', trim: 'f1eee6', roof: '7a6b58', base: '8b8378', glass: '5a656c', door: 'f1eee6' },
  mat: { wall: 'wood_painted_shingle', trim: 'wood_painted_lap', roof: 'shingle_cedar', base: 'stone_granite' },
  masses: [
    { of: 'plan', h: 1, floors: 1, hidden: true },
    {
      of: { rect: [0,0,16.9,11.3,0] },
      h: 6.3,
      floors: [3.35,2.95],
      face: {
        style: 'georgian',
        w: 1.15,
        h: 0.66,
        sillAt: 0.2,
        lights: [4,6],
        surround: 'flat',
        trim: 'f1eee6',
        frame: 'f1eee6',
        glass: '5a656c',
        bay: 3.4
      },
      faces: {
        "0": {
          style: 'georgian',
          w: 1.15,
          h: 0.66,
          sillAt: 0.2,
          lights: [4,6],
          surround: 'flat',
          trim: 'f1eee6',
          frame: 'f1eee6',
          glass: '5a656c',
          n: 5,
          edge: 0.5,
          skip: [2]
        },
        "1": {
          style: 'georgian',
          w: 1.15,
          h: 0.66,
          sillAt: 0.2,
          lights: [4,6],
          surround: 'flat',
          trim: 'f1eee6',
          frame: 'f1eee6',
          glass: '5a656c',
          n: 3
        },
        "3": {
          style: 'georgian',
          w: 1.15,
          h: 0.66,
          sillAt: 0.2,
          lights: [4,6],
          surround: 'flat',
          trim: 'f1eee6',
          frame: 'f1eee6',
          glass: '5a656c',
          n: 3
        }
      },
      base: { h: 0.45, out: 0.05 },
      cornice: 'simple',
      corniceColor: 'a4453a',
      roof: { type: 'gable', pitch: 33, over: 0.22, gables: [1,3], verge: 'board', trim: 'a4453a' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.25, h: 2.5, color: 'f1eee6', steps: 2, surround: 'none' },
    {
      t: 'relief',
      near: 1,
      mass: 1,
      edge: 0,
      x: 7.609999999999999,
      w: 0.28,
      y: 0.35,
      h: 2.7,
      d: 0.14,
      slot: 'trim',
      color: 'f1eee6'
    },
    { t: 'relief', near: 1, mass: 1, edge: 0, x: 9.29, w: 0.28, y: 0.35, h: 2.7, d: 0.14, slot: 'trim', color: 'f1eee6' },
    { t: 'relief', near: 1, mass: 1, edge: 0, w: 2.2, y: 3.05, h: 0.26, d: 0.26, slot: 'trim', color: 'f1eee6' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 3.85,
      w: 1.15,
      h: 2.15,
      head: 'round',
      surround: 'flat',
      trim: 'f1eee6',
      frame: 'f1eee6',
      glass: '5a656c',
      lights: [3,6]
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 7.589999999999999,
      y: 3.95,
      w: 0.36,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      trim: 'f1eee6',
      frame: 'f1eee6',
      glass: '5a656c',
      lights: [1,5]
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 9.309999999999999,
      y: 3.95,
      w: 0.36,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      trim: 'f1eee6',
      frame: 'f1eee6',
      glass: '5a656c',
      lights: [1,5]
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 1,
      y: 7.1,
      w: 0.9,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      trim: 'f1eee6',
      lights: [2,4]
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 3,
      y: 7.1,
      w: 0.9,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      trim: 'f1eee6',
      lights: [2,4]
    },
    { t: 'chimneys', at: [[-7.6,0.6,12.4,0.9,1.5],[7.6,0.6,12.4,0.9,1.5]], color: '9a5b47' },
    { t: 'rods', near: 1, color: 'e6e4dc', lines: [[[-5.2,0,11],[-5.2,8.6,11],0.1]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'a8383a',
      faces: [
        [[-5.15,8.35,11],[-3.05,8.17,11],[-3.05,8.27,11],[-5.15,8.45,11]],
        [[-5.15,8.15,11],[-3.05,7.97,11],[-3.05,8.07,11],[-5.15,8.25,11]],
        [[-5.15,7.95,11],[-3.05,7.77,11],[-3.05,7.87,11],[-5.15,8.05,11]],
        [[-5.15,7.75,11],[-3.05,7.57,11],[-3.05,7.67,11],[-5.15,7.85,11]],
        [[-5.15,7.55,11],[-3.05,7.37,11],[-3.05,7.47,11],[-5.15,7.65,11]],
        [[-5.15,7.35,11],[-3.05,7.17,11],[-3.05,7.27,11],[-5.15,7.45,11]],
        [[-5.15,7.15,11],[-3.05,6.97,11],[-3.05,7.07,11],[-5.15,7.25,11]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'eeece4',
      faces: [
        [[-5.15,8.25,11],[-3.05,8.07,11],[-3.05,8.17,11],[-5.15,8.35,11]],
        [[-5.15,8.05,11],[-3.05,7.87,11],[-3.05,7.97,11],[-5.15,8.15,11]],
        [[-5.15,7.85,11],[-3.05,7.67,11],[-3.05,7.77,11],[-5.15,7.95,11]],
        [[-5.15,7.65,11],[-3.05,7.47,11],[-3.05,7.57,11],[-5.15,7.75,11]],
        [[-5.15,7.45,11],[-3.05,7.27,11],[-3.05,7.37,11],[-5.15,7.55,11]],
        [[-5.15,7.25,11],[-3.05,7.07,11],[-3.05,7.17,11],[-5.15,7.35,11]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '2f3b63',
      faces: [
        [[-5.15,7.75,11.03],[-4.3,7.68,11.03],[-4.3,8.4,11.03],[-5.15,8.47,11.03]],
        [[-5.15,7.75,10.97],[-4.3,7.68,10.97],[-4.3,8.4,10.97],[-5.15,8.47,10.97]]
      ]
    },
    { t: 'boxes', near: 1, slot: 'door', color: '2f3b31', at: [[6.4,0,9.6,1.4,1.5,0.1],[-7.4,0,9.4,1.1,1.3,0.1]] }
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
