// Lower City Mills: The Lower City Mills in Perth: tall tan stone mill buildings with a run of steep slate gables and a square louvred kiln vent with a pointed cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lower_city_mills',
  title: 'Lower City Mills',
  anchor: [-3.4354864,56.3973733],
  heading: 75.964,
  description: 'The Lower City Mills in Perth: tall tan stone mill buildings with a run of steep slate gables and a square louvred kiln vent with a pointed cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b29470', trim: '9c8468', roof: '565a60', base: '7c6c58', glass: '343c42', door: '4a3426', wall2: '6a5a48' },
  mat: { wall: 'stone_sandstone', wall2: 'wood_painted_lap', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-2.1500000000000004,4.6000000000000005,20.3,11.6,0] },
      h: 9,
      floors: 3,
      face: { style: 'mill', bay: 3.4, w: 0.95, h: 0.5 },
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2 }
    },
    {
      of: { rect: [8.05,-5.75,7.9,9.100000000000001,0] },
      h: 9,
      floors: 3,
      y: 0.02,
      face: { style: 'mill', bay: 3.2, w: 0.95, h: 0.5 },
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.2 }
    },
    {
      of: { rect: [10.05,2.5,4.1,11,0] },
      h: 8,
      floors: 3,
      y: 0.02,
      face: { style: 'mill', bay: 3.2, w: 0.9, h: 0.5 },
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2 }
    },
    {
      of: { rect: [-6.449999999999999,-2.8000000000000003,4.3,3.2,0] },
      h: 7,
      floors: 2,
      y: 0.02,
      face: { style: 'mill', bay: 2.4, w: 0.9, h: 0.5 },
      roof: { type: 'gable', pitch: 40, dir: 90 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 2, u: 0.28, w: 6, rise: 3.6, out: 0.15 },
    { t: 'gable', mass: 0, edge: 2, u: 0.62, w: 6, rise: 3.6, out: 0.15 },
    { t: 'gable', mass: 0, edge: 0, u: 0.7, w: 6, rise: 3.6, out: 0.15 },
    { t: 'box', at: [-8,12.6,4.6], size: [2.8,3.2,2.8], color: '6a5a48' },
    { t: 'turned', at: [-8,4.6], slot: 'roof', color: '4a4e54', n: 4, layers: [[15.75,2.5],[16.1,2.3],[17.8,0.1]] },
    { t: 'boxes', color: '3a332c', at: [[-8,13.6,6.02,2,1.6,0.1,0],[-8,13.6,3.18,2,1.6,0.1,0]] },
    { t: 'door', mass: 0, edge: 0, u: 0.3, w: 1.6, h: 2.5 }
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
