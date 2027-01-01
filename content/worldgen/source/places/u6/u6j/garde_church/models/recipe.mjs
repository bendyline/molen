// Garde Church: Garde Church on Gotland: a slim whitewashed west tower whose four steep gables with twin arches carry a tall eight-sided spire of tarred boards, a low nave behind it and a higher chancel with a steep roof and a traceried east window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'garde_church',
  title: 'Garde Church',
  anchor: [18.5823565,57.3171559],
  heading: 87,
  description: 'Garde Church on Gotland: a slim whitewashed west tower whose four steep gables with twin arches carry a tall eight-sided spire of tarred boards, a low nave behind it and a higher chancel with a steep roof and a traceried east window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e2d6', trim: 'b9b09c', roof: '5e5249', base: 'a8a49a', glass: '2c3440', door: '4a2e20', roof2: '4b4540' },
  mat: { wall: 'plaster_lime', roof: 'shingle_cedar', trim: 'stone_limestone', roof2: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,12.7,8.1,8.1,0] },
      h: 19.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: '4b4540' }
    },
    {
      of: { rect: [0,2.1,8.4,13.2,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.35, gableColor: 'e6e2d6' }
    },
    {
      of: { rect: [0,-10.6,9.1,12.4,0] },
      y: 0.04,
      h: 7.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 57, dir: 90, over: 0.35, gableColor: 'e6e2d6' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e6e2d6',
      faces: [
        [[-4.05,19.4,16.75],[4.05,19.4,16.75],[0,25,16.75]],
        [[4.05,19.4,16.75],[4.05,19.4,8.65],[4.05,25,12.7]],
        [[4.05,19.4,8.65],[-4.05,19.4,8.65],[0,25,8.65]],
        [[-4.05,19.4,8.65],[-4.05,19.4,16.75],[-4.05,25,12.7]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '4b4540',
      faces: [
        [[-4.23,19.15,16.93],[0,25.15,16.93],[0,38,12.7]],
        [[0,25.15,16.93],[4.23,19.15,16.93],[0,38,12.7]],
        [[4.23,19.15,16.93],[4.23,25.15,12.7],[0,38,12.7]],
        [[4.23,25.15,12.7],[4.23,19.15,8.47],[0,38,12.7]],
        [[4.23,19.15,8.47],[0,25.15,8.47],[0,38,12.7]],
        [[0,25.15,8.47],[-4.23,19.15,8.47],[0,38,12.7]],
        [[-4.23,19.15,8.47],[-4.23,25.15,12.7],[0,38,12.7]],
        [[-4.23,25.15,12.7],[-4.23,19.15,16.93],[0,38,12.7]]
      ]
    },
    { t: 'finial', at: [0,12.7], y: 37.8, h: 2.4, kind: 'vane' },
    {
      t: 'window',
      at: [-2.2,16.78],
      deg: 0,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-1.3,16.78],
      deg: 0,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [1.3,16.78],
      deg: 0,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [2.2,16.78],
      deg: 0,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-0.41,16.78],
      deg: 0,
      y: 20.2,
      w: 0.66,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [0.41,16.78],
      deg: 0,
      y: 20.2,
      w: 0.66,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-4.08,10.5],
      deg: 90,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-4.08,11.4],
      deg: 90,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-4.08,14],
      deg: 90,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-4.08,14.9],
      deg: 90,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-4.08,12.29],
      deg: 90,
      y: 20.2,
      w: 0.66,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-4.08,13.11],
      deg: 90,
      y: 20.2,
      w: 0.66,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [2.2,8.62],
      deg: 180,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [1.3,8.62],
      deg: 180,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-1.3,8.62],
      deg: 180,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-2.2,8.62],
      deg: 180,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [0.41,8.62],
      deg: 180,
      y: 20.2,
      w: 0.66,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [-0.41,8.62],
      deg: 180,
      y: 20.2,
      w: 0.66,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [4.08,14.9],
      deg: -90,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [4.08,14],
      deg: -90,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [4.08,11.4],
      deg: -90,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [4.08,10.5],
      deg: -90,
      y: 15.9,
      w: 0.72,
      h: 2.5,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [4.08,13.11],
      deg: -90,
      y: 20.2,
      w: 0.66,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    {
      t: 'window',
      at: [4.08,12.29],
      deg: -90,
      y: 20.2,
      w: 0.66,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'b9b09c',
      frame: 'b9b09c',
      glass: '23262a'
    },
    { t: 'window', mass: 0, edge: 0, y: 7.4, w: 0.45, h: 1.3, head: 'round' },
    { t: 'window', mass: 0, edge: 3, y: 9.4, w: 0.45, h: 1.3, head: 'round' },
    { t: 'door', mass: 0, edge: 0, w: 1.9, h: 3.4, head: 'round', surround: 'arch', trim: 'b9b09c', steps: 1 },
    { t: 'window', mass: 1, edge: 1, u: 0.3, y: 2.6, w: 0.75, h: 1.7, head: 'round' },
    { t: 'window', mass: 1, edge: 1, u: 0.74, y: 2.6, w: 0.75, h: 1.7, head: 'round' },
    { t: 'window', mass: 1, edge: 3, u: 0.3, y: 2.6, w: 0.75, h: 1.7, head: 'round' },
    { t: 'window', mass: 1, edge: 3, u: 0.74, y: 2.6, w: 0.75, h: 1.7, head: 'round' },
    { t: 'door', mass: 1, edge: 3, u: 0.5, w: 1.4, h: 2.9, head: 'round', surround: 'arch', trim: 'b9b09c' },
    {
      t: 'portal',
      mass: 2,
      edge: 3,
      u: 0.42,
      w: 3,
      h: 3.6,
      d: 0.45,
      rise: 2.1,
      doorW: 1.5,
      doorH: 3,
      roofColor: 'b9b09c',
      color: 'b9b09c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      u: 0.8,
      y: 2.4,
      w: 1.2,
      h: 4,
      head: 'pointed',
      lights: [2,3],
      surround: 'arch',
      trim: 'b9b09c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      y: 2.6,
      w: 2,
      h: 5.8,
      head: 'pointed',
      lights: [3,4],
      surround: 'arch',
      trim: 'b9b09c'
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
