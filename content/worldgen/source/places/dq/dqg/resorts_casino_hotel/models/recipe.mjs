// Resorts Casino Hotel: Resorts in Atlantic City: the white 1920s Haddon Hall hotel, many tall wings rising round a higher central tower with a stepped gilt-trimmed crown and red RESORTS sign, over a low casino.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'resorts_casino_hotel',
  title: 'Resorts Casino Hotel',
  anchor: [-74.42229046,39.35919446],
  heading: 62.879,
  description: 'Resorts in Atlantic City: the white 1920s Haddon Hall hotel, many tall wings rising round a higher central tower with a stepped gilt-trimmed crown and red RESORTS sign, over a low casino.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-52.05,34.83],[-51.96,57.95],[-22.53,57.73],[-22.83,35.01],[-8.06,35.05],[-8.06,55.8],[20.54,55.67],[20.32,35.33],[66.27,35.26],[66.41,63.34],[85.1,63.32],[85.08,32.96],[125.13,34.8],[125.67,-10.84],[124.43,-10.95],[125.56,-62.77],[-110.58,-62.59],[-109.89,-16.32],[-125.32,-11],[-124.98,-3.57],[-119.1,-3.92],[-119.54,10.12],[-122.43,10.2],[-122.51,18.45],[-119.42,18.48],[-119.15,34.18]]
    },
    { ring: [[-28.07,32.07],[-10,32.25],[-9.66,-13.49],[-27.73,-13.66]] },
    { ring: [[17.61,6.18],[18.52,-13.32],[-9.66,-13.49],[-9.75,6.43]] },
    { ring: [[17.55,12.38],[37.68,12.57],[38.04,-13.45],[18.52,-13.32]] },
    { ring: [[37.63,7.1],[65.93,7.07],[66.22,-13.27],[38.04,-13.45]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e2ded2', trim: 'd7cfba', base: 'd0ccc0', roof: '8a857c', glass: '303a44', door: '2e241c', wall2: 'c3a878' },
  mat: { wall: 'stucco', wall2: 'stone_sandstone', trim: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 6, w: 2.4, h: 0.6 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'plan:1',
      y: 9,
      h: 36,
      floors: 11,
      face: { bay: 3.4, w: 1.3, h: 0.58 },
      courses: [2,9],
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'plan:2',
      y: 9,
      h: 49,
      floors: 15,
      face: { bay: 3.4, w: 1.3, h: 0.58, rows: { "14": { head: 'round' } } },
      courses: [2,12],
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'plan:3',
      y: 9,
      h: 39,
      floors: 12,
      face: { bay: 3.4, w: 1.3, h: 0.58 },
      courses: [2,10],
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'plan:4',
      y: 9,
      h: 33,
      floors: 10,
      face: { bay: 3.4, w: 1.3, h: 0.58 },
      courses: [2],
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { ring: [[-52,54],[-30,54],[-30,10],[-52,10]] },
      y: 9,
      h: 32,
      floors: 10,
      face: { bay: 3.4, w: 1.3, h: 0.58 },
      courses: [2],
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { ring: [[-9,54],[17,54],[17,10],[-9,10]] },
      y: 9.02,
      h: 34,
      floors: 10,
      face: { bay: 3.4, w: 1.3, h: 0.58 },
      courses: [2],
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { ring: [[68,55],[85,55],[85,10],[68,10]] },
      y: 9.04,
      h: 24,
      floors: 7,
      face: { bay: 3.4, w: 1.3, h: 0.58 },
      courses: [2],
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { ring: [[-4,4],[13,4],[13,-10],[-4,-10]] },
      y: 58,
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.7 },
      pilasters: { bay: 3.4, w: 1, d: 0.4, y: 0, under: -1, caps: false, color: 'c3a878' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[0,1],[9,1],[9,-7],[0,-7]] },
      y: 69,
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.2, h: 0.7 },
      slot: 'wall2',
      base: false,
      roof: { type: 'hip', pitch: 30, over: 0.4, color: '7b8a80' }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: 'a93a32',
      lines: [
        [[-6,76,1.6],[-6,82,1.6],0.55],
        [[-6,82,1.6],[-3.8,82,1.6],0.45],
        [[-6,79,1.6],[-3.8,79,1.6],0.45],
        [[-3.8,82,1.6],[-3.8,79,1.6],0.45],
        [[-2.8,76,1.6],[-2.8,82,1.6],0.55],
        [[-2.8,82,1.6],[-0.5999999999999996,82,1.6],0.45],
        [[-2.8,79.4,1.6],[-0.5999999999999996,79,1.6],0.45],
        [[-0.5999999999999996,82,1.6],[-0.5999999999999996,77.6,1.6],0.45],
        [[0.4,76,1.6],[0.4,82,1.6],0.55],
        [[0.4,82,1.6],[2.6,82,1.6],0.45],
        [[0.4,79,1.6],[2.6,79,1.6],0.45],
        [[2.6,82,1.6],[2.6,76.2,1.6],0.45],
        [[3.6,76,1.6],[3.6,82,1.6],0.55],
        [[3.6,82,1.6],[5.800000000000001,82,1.6],0.45],
        [[3.6,79.4,1.6],[5.800000000000001,79,1.6],0.45],
        [[5.800000000000001,82,1.6],[5.800000000000001,79,1.6],0.45],
        [[6.8,76,1.6],[6.8,82,1.6],0.55],
        [[6.8,82,1.6],[9,82,1.6],0.45],
        [[6.8,79,1.6],[9,79,1.6],0.45],
        [[9,82,1.6],[9,77.6,1.6],0.45],
        [[10,76,1.6],[10,82,1.6],0.55],
        [[10,82,1.6],[12.2,82,1.6],0.45],
        [[10,79.4,1.6],[12.2,79,1.6],0.45],
        [[12.2,82,1.6],[12.2,76.2,1.6],0.45]
      ]
    },
    {
      t: 'rods',
      color: '55504a',
      near: 1,
      lines: [
        [[-3,69,2.5],[-3,76,1.6],0.15],
        [[3,69,2.5],[3,76,1.6],0.15],
        [[9,69,2.5],[9,76,1.6],0.15],
        [[11.5,69,2.5],[11.5,76,1.6],0.15]
      ]
    },
    { t: 'canopy', mass: 0, edge: 5, w: 18, depth: 4, y: 4.4, color: 'e8e4da' }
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
