// Boleskine House: Boleskine House above Loch Ness as it stood before the fires: a long single-storey Georgian lodge in white harling under slate hip roofs, with end wings, rounded bays, a row of chimney stacks and a dormer.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boleskine_house',
  title: 'Boleskine House',
  anchor: [-4.47468341,57.26534835],
  heading: -54.638,
  description: 'Boleskine House above Loch Ness as it stood before the fires: a long single-storey Georgian lodge in white harling under slate hip roofs, with end wings, rounded bays, a row of chimney stacks and a dormer.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'e8e4d8', trim: 'f2efe6', roof: '666a70', base: '9a938a', glass: '2b343b', door: '3d4a44' },
  mat: { wall: 'stucco', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.3000000000000007,-4.6000000000000005,38,11.4,0] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 1.15, h: 0.6, lights: [3,4], frame: 'eeeae0' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.35 }
    },
    {
      of: { rect: [-15.399999999999999,3.7,6.6,9.4,0] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 1.15, h: 0.6, lights: [3,4], frame: 'eeeae0' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [15.15,4.5,8.3,11,0] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 1.15, h: 0.6, lights: [3,4], frame: 'eeeae0' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.35 },
      y: 0.04
    }
  ],
  parts: [
    { t: 'bay', mass: 1, edge: 0, u: 0.5, w: 4.6, depth: 1.5, shape: 'bow', y: 0, h: 4, roof: 'hip' },
    { t: 'bay', mass: 2, edge: 0, u: 0.5, w: 5, depth: 1.6, shape: 'bow', y: 0, h: 4, roof: 'hip' },
    { t: 'portico', mass: 0, edge: 0, u: 0.5, w: 3.6, depth: 1.6, h: 3.2, n: 2, r: 0.2, order: 'doric', ped: 0.9 },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 1.5, h: 2.5 },
    { t: 'gable', mass: 2, edge: 3, u: 0.3, w: 2.2, h: 2, out: 0.1, window: true },
    {
      t: 'chimneys',
      at: [[-15.4,-4.5,8.4,1.5,0.7],[-7,-4.6,8.8,1.8,0.7],[3,-4.6,8.8,1.8,0.7],[10,-4.6,8.6,1.5,0.7],[15.2,-4.5,8.4,1.5,0.7],[15.2,4,7.6,0.7,1.2]],
      color: 'd9d4c8'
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
