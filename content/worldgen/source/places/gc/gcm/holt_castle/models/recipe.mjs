// Holt Castle: The stump of a red sandstone castle: a many-sided mass of natural rock carrying courses of squared masonry, with a small arched window, turf and shrubs on top and a timber fence around it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holt_castle',
  title: 'Holt Castle',
  anchor: [-2.8803646,53.0779539],
  heading: 7,
  description: 'The stump of a red sandstone castle: a many-sided mass of natural rock carrying courses of squared masonry, with a small arched window, turf and shrubs on top and a timber fence around it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '9a5c48', trim: 'b08a70', roof: '66743a', base: 'a4634c', glass: '241c18', door: '2a201a' },
  mat: { wall: 'stone_sandstone', base: 'stone_sandstone', roof: 'gravel' },
  masses: [
    {
      of: { ring: [[-12,8.5],[11,9.5],[15,-1],[4,-11],[-13,-7]] },
      y: 3.6,
      h: 4.8,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-13.2,9.6],[11.8,10.7],[16.4,-1.1],[4.4,-12.4],[-14.4,-7.9]] },
      h: 3.7,
      inset: 0.75,
      slot: 'base',
      color: 'a4634c',
      top: '8f5642'
    },
    { t: 'rock', at: [-11,9], w: 4.5, d: 3, h: 2.8, shape: 'crag', rough: 0.1, seed: 1, color: '9c5540' },
    { t: 'rock', at: [-4,10], w: 5.5, d: 2.4, h: 2, shape: 'crag', rough: 0.1, seed: 2, color: '9c5540' },
    { t: 'rock', at: [6,10], w: 5, d: 2.6, h: 3.2, shape: 'crag', rough: 0.1, seed: 3, color: '9c5540' },
    { t: 'rock', at: [13.5,4], w: 3, d: 6, h: 3, shape: 'crag', rough: 0.1, seed: 4, color: '9c5540' },
    { t: 'rock', at: [-13.8,1], w: 2.6, d: 6, h: 2.6, shape: 'crag', rough: 0.1, seed: 5, color: '9c5540' },
    { t: 'window', edge: 0, u: 0.84, y: 2, w: 1.1, h: 1.8, head: 'round', surround: 'arch' },
    { t: 'window', edge: 0, u: 0.3, y: 2.6, w: 0.6, h: 0.6 },
    { t: 'window', edge: 0, u: 0.52, y: 2.6, w: 0.6, h: 0.6 },
    { t: 'rock', at: [-9,6], y: 8.2, w: 5, d: 3, h: 1.4, shape: 'boulder', rough: 0.12, seed: 9, color: '5c6e34' },
    {
      t: 'rock',
      at: [-2,8],
      y: 8.2,
      w: 6,
      d: 3.4,
      h: 1.7999999999999998,
      shape: 'boulder',
      rough: 0.12,
      seed: 10,
      color: '5c6e34'
    },
    { t: 'rock', at: [7,7], y: 8.2, w: 5, d: 3, h: 2.2, shape: 'boulder', rough: 0.12, seed: 11, color: '5c6e34' },
    { t: 'rock', at: [10,0], y: 8.2, w: 4, d: 3, h: 1.4, shape: 'boulder', rough: 0.12, seed: 12, color: '5c6e34' },
    {
      t: 'rock',
      at: [-9,-4],
      y: 8.2,
      w: 6,
      d: 4,
      h: 1.7999999999999998,
      shape: 'boulder',
      rough: 0.12,
      seed: 13,
      color: '5c6e34'
    },
    { t: 'rock', at: [2,-6], y: 8.2, w: 5, d: 3.5, h: 2.2, shape: 'boulder', rough: 0.12, seed: 14, color: '5c6e34' },
    {
      t: 'rods',
      color: '7a6a54',
      lines: [
        [[-17,0,13],[-17,1.2,13],0.09],
        [[-13.9,0,13.1],[-13.9,1.2,13.1],0.09],
        [[-10.8,0,13.2],[-10.8,1.2,13.2],0.09],
        [[-7.699999999999999,0,13.3],[-7.699999999999999,1.2,13.3],0.09],
        [[-4.6,0,13.4],[-4.6,1.2,13.4],0.09],
        [[-1.5,0,13.5],[-1.5,1.2,13.5],0.09],
        [[1.6000000000000014,0,13.6],[1.6000000000000014,1.2,13.6],0.09],
        [[4.699999999999999,0,13.7],[4.699999999999999,1.2,13.7],0.09],
        [[7.800000000000001,0,13.8],[7.800000000000001,1.2,13.8],0.09],
        [[10.899999999999999,0,13.9],[10.899999999999999,1.2,13.9],0.09],
        [[-17,0.6,13],[14,0.6,14],0.06],
        [[-17,1.05,13],[14,1.05,14],0.06],
        [[14,0,14],[14,1.2,14],0.09],
        [[15.2,0,11],[15.2,1.2,11],0.09],
        [[16.4,0,8],[16.4,1.2,8],0.09],
        [[17.6,0,5],[17.6,1.2,5],0.09],
        [[18.8,0,2],[18.8,1.2,2],0.09],
        [[14,0.6,14],[20,0.6,-1],0.06],
        [[14,1.05,14],[20,1.05,-1],0.06],
        [[20,0,-1],[20,1.2,-1],0.09],
        [[18,0,-3.142857142857143],[18,1.2,-3.142857142857143],0.09],
        [[16,0,-5.285714285714286],[16,1.2,-5.285714285714286],0.09],
        [[14,0,-7.428571428571429],[14,1.2,-7.428571428571429],0.09],
        [[12,0,-9.571428571428571],[12,1.2,-9.571428571428571],0.09],
        [[10,0,-11.714285714285714],[10,1.2,-11.714285714285714],0.09],
        [[8,0,-13.857142857142858],[8,1.2,-13.857142857142858],0.09],
        [[20,0.6,-1],[6,0.6,-16],0.06],
        [[20,1.05,-1],[6,1.05,-16],0.06],
        [[6,0,-16],[6,1.2,-16],0.09],
        [[3,0,-15.375],[3,1.2,-15.375],0.09],
        [[0,0,-14.75],[0,1.2,-14.75],0.09],
        [[-3,0,-14.125],[-3,1.2,-14.125],0.09],
        [[-6,0,-13.5],[-6,1.2,-13.5],0.09],
        [[-9,0,-12.875],[-9,1.2,-12.875],0.09],
        [[-12,0,-12.25],[-12,1.2,-12.25],0.09],
        [[-15,0,-11.625],[-15,1.2,-11.625],0.09],
        [[6,0.6,-16],[-18,0.6,-11],0.06],
        [[6,1.05,-16],[-18,1.05,-11],0.06],
        [[-18,0,-11],[-18,1.2,-11],0.09],
        [[-17.875,0,-8],[-17.875,1.2,-8],0.09],
        [[-17.75,0,-5],[-17.75,1.2,-5],0.09],
        [[-17.625,0,-2],[-17.625,1.2,-2],0.09],
        [[-17.5,0,1],[-17.5,1.2,1],0.09],
        [[-17.375,0,4],[-17.375,1.2,4],0.09],
        [[-17.25,0,7],[-17.25,1.2,7],0.09],
        [[-17.125,0,10],[-17.125,1.2,10],0.09],
        [[-18,0.6,-11],[-17,0.6,13],0.06],
        [[-18,1.05,-11],[-17,1.05,13],0.06]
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
