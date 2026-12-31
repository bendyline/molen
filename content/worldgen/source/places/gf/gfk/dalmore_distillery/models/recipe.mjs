// Dalmore Distillery: The Dalmore distillery at Alness on the Cromarty Firth: rough brown stone buildings with steep slate gables, a gable house with a chimney and clock toward the water, kilns with pagoda vents and long stone warehouses.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dalmore_distillery',
  title: 'Dalmore Distillery',
  anchor: [-4.23958139,57.68851891],
  heading: 79,
  description: 'The Dalmore distillery at Alness on the Cromarty Firth: rough brown stone buildings with steep slate gables, a gable house with a chimney and clock toward the water, kilns with pagoda vents and long stone warehouses.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8d775f', wall2: 'a5957c', trim: 'd8d4ca', roof: '3f434a', base: '665a4a', glass: '333e45', door: '3a2e26' },
  mat: { wall: 'stone_drywall', wall2: 'stone_sandstone', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [13.350000000000001,-0.050000000000000044,50.7,7.9,0] },
      h: 6.6,
      floors: 2,
      face: { bay: 3.6, w: 1.2, h: 0.48, lights: [3,3] },
      roof: { type: 'gable', pitch: 44, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [35,-12.9,7.400000000000002,19.8,0] },
      h: 6,
      floors: 2,
      y: 0.02,
      face: { style: 'mill', bay: 3.2 },
      roof: { type: 'gable', pitch: 40, dir: 90 }
    },
    {
      of: { rect: [18.7,-11.5,13.399999999999999,15,0] },
      h: 10.5,
      floors: 3,
      y: 0.02,
      slot: 'wall2',
      face: { style: 'mill', bay: 3.6, w: 0.9 },
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-4.75,-11.25,14.5,18.5,0] },
      h: 8,
      floors: 2,
      y: 0.02,
      face: { style: 'mill', bay: 3.4 },
      roof: { type: 'hip', pitch: 48 }
    },
    {
      of: { rect: [-28.65,-3.3999999999999995,19.299999999999997,9.6,0] },
      h: 5.6,
      floors: 2,
      y: 0.02,
      face: { style: 'mill', bay: 3.6 },
      roof: { type: 'gable', pitch: 38, dir: 0 }
    },
    {
      of: { rect: [-32.75,12.2,10.900000000000002,21.6,0] },
      h: 5.4,
      floors: 2,
      y: 0.02,
      face: { style: 'mill', bay: 3.6 },
      roof: { type: 'gable', pitch: 36, dir: 90 }
    },
    {
      of: { rect: [-15.75,-6.5,7.5,7,0] },
      h: 6,
      floors: 2,
      y: 0.02,
      face: { style: 'mill' },
      roof: { type: 'gable', pitch: 36, dir: 0 }
    },
    {
      of: { rect: [14.5,30.25,23,31.5,0] },
      h: 6.2,
      floors: 2,
      face: { style: 'mill', bay: 3.4, w: 0.8, h: 0.4 },
      roof: { type: 'gable', pitch: 30, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [10.95,-32.75,17.1,20.5,0] },
      h: 8,
      floors: 2,
      face: { style: 'mill', bay: 4 },
      roof: { type: 'hip', pitch: 45 }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[38.2,0,13.4,1.1,1.8,0],[-11,0,9,1,1,0]], pots: true },
    { t: 'clock', at: [38.82,0], deg: -90, y: 7.4, r: 0.6 },
    { t: 'box', at: [-4.75,13.399999999999999,-11.25], size: [2.6,3.4,2.6], color: '4a4440' },
    {
      t: 'turned',
      at: [-4.75,-11.25],
      slot: 'roof',
      color: '34383e',
      n: 4,
      layers: [[16.75,2.9],[17.2,2],[18.6,0.5],[18.9,0.1]]
    },
    { t: 'box', at: [11,14.2,-32.7], size: [2.6,3.4,2.6], color: '4a4440' },
    {
      t: 'turned',
      at: [11,-32.7],
      slot: 'roof',
      color: '34383e',
      n: 4,
      layers: [[17.549999999999997,2.9],[18,2],[19.4,0.5],[19.7,0.1]]
    },
    { t: 'rods', color: 'c4c8ca', lines: [[[25.6,0,-12],[25.6,12.5,-12],0.45],[[25.6,12.5,-12],[23.5,13.6,-12],0.45]] },
    { t: 'door', mass: 0, edge: 0, u: 0.8, w: 1.5, h: 2.5 }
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
