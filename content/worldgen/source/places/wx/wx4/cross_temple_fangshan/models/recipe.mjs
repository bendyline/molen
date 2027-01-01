// Cross Temple, Fangshan: The site of the Cross Temple of the Church of the East in Fangshan as it is today: no standing temple, but a walled yard of rubble stone with old hall platforms and column bases, two tall steles, one inside a wooden fence, and the grey protection tablet by the wooden gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cross_temple_fangshan',
  title: 'Cross Temple, Fangshan',
  anchor: [115.9015031,39.7431095],
  heading: 0,
  description: 'The site of the Cross Temple of the Church of the East in Fangshan as it is today: no standing temple, but a walled yard of rubble stone with old hall platforms and column bases, two tall steles, one inside a wooden fence, and the grey protection tablet by the wooden gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8c857a', base: 'a8a296', roof: '5f6264', door: '6a4a30' },
  mat: { wall: 'stone_drywall', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-2.2,9.5],[10,9.5],[10,-10],[-10,-10],[-10,9.5],[-4.8,9.5]],
      h: 1.7,
      thick: 0.7,
      color: '8c857a'
    },
    {
      t: 'boxes',
      color: '6a4a30',
      at: [[-4.85,0,9.5,0.3,2.5,0.8,0],[-2.15,0,9.5,0.3,2.5,0.8,0],[-3.5,2.5,9.5,3,0.3,0.9,0],[-4.1,0,9.5,1.15,2.3,0.14,0]]
    },
    { t: 'boxes', color: '5f6264', at: [[-3.5,2.8,9.5,3.6,0.25,1.4,0]] },
    { t: 'box', at: [-4.5,0,3], size: [1.7,0.6,1.1], color: 'a8a296' },
    { t: 'box', at: [-4.5,0.6,3], size: [1,2.7,0.32], color: 'c9c5ba' },
    {
      t: 'sculpt',
      at: [-4.5,3],
      y: 3.3000000000000003,
      h: 1,
      color: 'c9c5ba',
      shapes: [
        { box: [0,0.25,0], size: [1.2,0.5,0.45], round: 0.15 },
        { ball: [0,0.55,0], r: [0.45,0.42,0.22] },
        { ball: [0.42,0.4,0], r: 0.2, mirror: true }
      ]
    },
    { t: 'box', at: [5.2,0,-5.2], size: [1.7,0.6,1.1], color: 'a8a296' },
    { t: 'box', at: [5.2,0.6,-5.2], size: [1,2,0.32], color: 'c9c5ba' },
    {
      t: 'sculpt',
      at: [5.2,-5.2],
      y: 2.6,
      h: 1,
      color: 'c9c5ba',
      shapes: [
        { box: [0,0.25,0], size: [1.2,0.5,0.45], round: 0.15 },
        { ball: [0,0.55,0], r: [0.45,0.42,0.22] },
        { ball: [0.42,0.4,0], r: 0.2, mirror: true }
      ]
    },
    {
      t: 'rods',
      color: '8a7258',
      lines: [
        [[-6.1,0,1.8],[-6.1,1.15,1.8],0.06],
        [[-5.3,0,1.8],[-5.3,0.95,1.8],0.06],
        [[-4.5,0,1.8],[-4.5,0.95,1.8],0.06],
        [[-3.6999999999999993,0,1.8],[-3.6999999999999993,0.95,1.8],0.06],
        [[-2.9,0,1.8],[-2.9,1.15,1.8],0.06],
        [[-2.9,0,2.4],[-2.9,0.95,2.4],0.06],
        [[-2.9,0,3],[-2.9,0.95,3],0.06],
        [[-2.9,0,3.5999999999999996],[-2.9,0.95,3.5999999999999996],0.06],
        [[-2.9,0,4.2],[-2.9,1.15,4.2],0.06],
        [[-3.7,0,4.2],[-3.7,0.95,4.2],0.06],
        [[-4.5,0,4.2],[-4.5,0.95,4.2],0.06],
        [[-5.300000000000001,0,4.2],[-5.300000000000001,0.95,4.2],0.06],
        [[-6.1,0,4.2],[-6.1,1.15,4.2],0.06],
        [[-6.1,0,3.6],[-6.1,0.95,3.6],0.06],
        [[-6.1,0,3],[-6.1,0.95,3],0.06],
        [[-6.1,0,2.4000000000000004],[-6.1,0.95,2.4000000000000004],0.06],
        [[-6.1,0.45,1.8],[-2.9,0.45,1.8],0.045],
        [[-6.1,0.9,1.8],[-2.9,0.9,1.8],0.045],
        [[-2.9,0.45,1.8],[-2.9,0.45,4.2],0.045],
        [[-2.9,0.9,1.8],[-2.9,0.9,4.2],0.045],
        [[-2.9,0.45,4.2],[-6.1,0.45,4.2],0.045],
        [[-2.9,0.9,4.2],[-6.1,0.9,4.2],0.045],
        [[-6.1,0.45,4.2],[-6.1,0.45,1.8],0.045],
        [[-6.1,0.9,4.2],[-6.1,0.9,1.8],0.045]
      ]
    },
    { t: 'box', at: [2.4,0,7.2], size: [2.5,0.35,0.8], color: '8b8c88' },
    { t: 'box', at: [2.4,0.35,7.2], size: [2.1,1.35,0.3], color: '999b98' },
    { t: 'box', at: [2.4,0.55,7.37], size: [1.7,0.95,0.05], color: 'd6d5cd' },
    { t: 'sign', text: '1341 - 1365', at: [2.4,7.43], y: 0.8, h: 0.13, color: '7a3326', near: 3, deg: 0 },
    { t: 'boxes', color: 'a29a8b', at: [[0,0,-5.5,8,0.3,4.6,0],[6.6,0,1,3.4,0.25,6,0],[-6.8,0,-3.8,3.2,0.25,5,0]] },
    { t: 'turned', at: [-2.8,-4], color: '8f897d', layers: [[0.3,0.42],[0.55,0.3]] },
    { t: 'turned', at: [0,-4], color: '8f897d', layers: [[0.3,0.42],[0.55,0.3]] },
    { t: 'turned', at: [2.8,-4], color: '8f897d', layers: [[0.3,0.42],[0.55,0.3]] },
    { t: 'turned', at: [-2.8,-7], color: '8f897d', layers: [[0.3,0.42],[0.55,0.3]] },
    { t: 'turned', at: [0,-7], color: '8f897d', layers: [[0.3,0.42],[0.55,0.3]] },
    { t: 'turned', at: [2.8,-7], color: '8f897d', layers: [[0.3,0.42],[0.55,0.3]] }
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
