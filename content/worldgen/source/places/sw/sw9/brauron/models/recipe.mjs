// Brauron: The sanctuary of Artemis at Brauron: the restored corner of the Doric colonnade of the pi-shaped stoa with its brown stone beams, column stumps and wall footings along the other wings and the foundation of the temple to the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brauron',
  title: 'Brauron',
  anchor: [23.9935975,37.9262719],
  heading: 3,
  description: 'The sanctuary of Artemis at Brauron: the restored corner of the Doric colonnade of the pi-shaped stoa with its brown stone beams, column stumps and wall footings along the other wings and the foundation of the temple to the south.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b9b4a4', trim: 'bfae8c', roof: 'a8784c', base: 'b9b4a4' },
  mat: { wall: 'stone_limestone', trim: 'stone_sandstone', roof: 'stone_sandstone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-11.4,36,19.5,10.4,8] },
      h: 0.7,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', color: 'bcb6a4' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'column', at: [-24,-18], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-21.4,-18], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-18.8,-18], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-16.2,-18], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-13.6,-18], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-11,-18], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-8.399999999999999,-18], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-5.800000000000001,-18], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,-15.4], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,-12.8], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,-10.2], y: 0.45, h: 4.6, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-2,-18], y: 0.45, h: 3, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [0.7000000000000002,-18], y: 0.45, h: 1.4, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [3.4000000000000004,-18], y: 0.45, h: 2.2, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [6.100000000000001,-18], y: 0.45, h: 3, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [8.8,-18], y: 0.45, h: 1.4, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [11.5,-18], y: 0.45, h: 2.2, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [14.200000000000003,-18], y: 0.45, h: 3, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [16.900000000000002,-18], y: 0.45, h: 1.4, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [19.6,-18], y: 0.45, h: 2.2, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,-7.6], y: 0.45, h: 2.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,-5], y: 0.45, h: 0.9, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,-2.3999999999999986], y: 0.45, h: 1.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,0.1999999999999993], y: 0.45, h: 0.9, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,2.8000000000000007], y: 0.45, h: 2.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,5.400000000000002], y: 0.45, h: 1.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,8], y: 0.45, h: 0.9, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,10.600000000000001], y: 0.45, h: 0.9, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,13.200000000000003], y: 0.45, h: 2.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [-24,15.800000000000004], y: 0.45, h: 0.9, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,-15.2], y: 0.45, h: 2.4, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,-12.4], y: 0.45, h: 0.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,-9.600000000000001], y: 0.45, h: 0.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,-6.800000000000001], y: 0.45, h: 0.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,-4], y: 0.45, h: 2.4, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,-1.2000000000000028], y: 0.45, h: 0.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,1.5999999999999979], y: 0.45, h: 0.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,4.399999999999999], y: 0.45, h: 0.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,7.199999999999999], y: 0.45, h: 2.4, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,10], y: 0.45, h: 0.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'column', at: [21.5,12.799999999999997], y: 0.45, h: 0.8, r: 0.38, order: 'doric', color: 'bfae8c' },
    { t: 'boxes', slot: 'roof', color: 'a8784c', at: [[-14.9,5.05,-18,19.2,0.6,0.85],[-24,5.05,-14.3,0.85,0.6,8.3]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'bfae8c',
      at: [[-21,5.65,-18,7,0.8,0.75],[-24,5.65,-15.6,0.75,0.8,4.6],[-18,5.65,-18,0.8,1.1,0.8],[-12.5,5.65,-18,2.4,0.55,0.75]]
    },
    { t: 'boxes', slot: 'wall', at: [[0,0,-18,49,0.45,1.5],[-24,0,0.5,1.5,0.45,35.5],[21.5,0,-2.5,1.5,0.45,29.5]] },
    { t: 'wall', path: [[-29,18],[-29,-24],[27,-24],[27,13]], thick: 0.8, h: 1.1 },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-20,0,-21.3,0.6,0.7,4.6],[-13,0,-21.3,0.6,0.7,4.6],[-6,0,-21.3,0.6,0.7,4.6],[1,0,-21.3,0.6,0.7,4.6],[8,0,-21.3,0.6,0.7,4.6],[15,0,-21.3,0.6,0.7,4.6],[22,0,-21.3,0.6,0.7,4.6]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-6,0,-6,2.6,0.5,1],[-1,0,-4,1,0.6,1],[4,0,-7,3,0.35,1.6],[-12,0,3,1.2,0.7,0.9],[6,0,6,1.8,0.3,1.8],[-16,0,32,1.4,0.7,1.2],[-7,0,39,1.2,0.6,1]]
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
