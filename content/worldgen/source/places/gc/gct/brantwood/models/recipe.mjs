// Brantwood: Brantwood, John Ruskin’s house above Coniston Water: an irregular cream-rendered house with low slate roofs, many chimneys, a corner turret bay of wide windows with a balcony, and a taller three-storey wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brantwood',
  title: 'Brantwood',
  anchor: [-3.05905742,54.3535292],
  heading: 45,
  description: 'Brantwood, John Ruskin’s house above Coniston Water: an irregular cream-rendered house with low slate roofs, many chimneys, a corner turret bay of wide windows with a balcony, and a taller three-storey wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 33,
  tone: { wall: 'd9ceb0', trim: 'e8e2d2', roof: '5a6066', base: '8c877b', glass: '303c44', door: '4a3a30' },
  mat: { wall: 'stucco', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-10.6,5.4,9,15.8,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 2.8, w: 1.2, h: 0.55, frame: 'f2efe4' },
      base: { h: 0.5, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.5 }
    },
    {
      of: { rect: [2,2.6,17,11,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 1.25, h: 0.58, frame: 'f2efe4' },
      base: { h: 0.5, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.5 }
    },
    {
      of: { rect: [13.6,3.2,8,9.4,0] },
      y: 0.02,
      h: 9.4,
      floors: 3,
      face: { style: 'georgian', bay: 2.6, w: 1.15, h: 0.55, frame: 'f2efe4' },
      base: { h: 0.5, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.45, gableColor: 'd9ceb0' }
    },
    {
      of: { rect: [-13.2,-5.4,9.4,13,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.5, frame: 'f2efe4' },
      base: { h: 0.5, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.45 }
    },
    {
      of: { circle: [-15.6,-11,3.5,8,22.5] },
      y: 0.02,
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.4, w: 1.5, h: 0.6, frame: 'f2efe4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 2.2 }
    },
    {
      of: { circle: [-14.3,12.4,3.1,8,22.5] },
      y: 0.02,
      h: 6.9,
      floors: 2,
      face: { style: 'georgian', bay: 1.9, w: 1.5, h: 0.66, frame: 'f2efe4', edge: 0.15, lights: [3,3] },
      base: { h: 0.5, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 2, finial: 'ball' }
    }
  ],
  parts: [
    { t: 'balcony', mass: 1, edge: 0, u: 0.2, w: 6, depth: 1.2, y: 3.4 },
    { t: 'bay', mass: 1, edge: 0, u: 0.7, w: 4.4, depth: 1.3, h: 3, y: 0.1, shape: 'cant' },
    { t: 'bay', mass: 2, edge: 0, w: 3.2, depth: 0.9, h: 2.6, y: 3.5, shape: 'box' },
    { t: 'door', mass: 1, edge: 0, u: 0.4, w: 1.4, h: 2.6 },
    { t: 'gable', mass: 1, edge: 0, u: 0.36, w: 3.4, rise: 1.6, window: true },
    {
      t: 'chimneys',
      at: [[-10.6,1,10.2,1.2,0.8,0],[-10,9.6,9.6,1.1,0.8,0],[-2.5,2.6,11,1.6,0.8,0],[6,2.6,11,1.4,0.8,0],[13.6,0.2,13.4,1.4,0.9,0],[-13,-5,11.8,1.5,0.9,0]],
      color: 'd2c6a8',
      pots: true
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
