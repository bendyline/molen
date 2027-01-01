// Cliffe Castle Museum: Cliffe Castle Museum in Keighley: a Victorian mansion of tan gritstone with mullioned windows, gabled wings and bays, slate roofs, and a tall square battlemented tower over the entrance porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cliffe_castle_museum',
  title: 'Cliffe Castle Museum',
  anchor: [-1.91371822,53.87512699],
  heading: -81.741,
  description: 'Cliffe Castle Museum in Keighley: a Victorian mansion of tan gritstone with mullioned windows, gabled wings and bays, slate roofs, and a tall square battlemented tower over the entrance porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b59f7c', trim: 'd4c29e', roof: '565b62', base: '8f7c60', glass: '39444c', door: '3a2c22' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1.5,5.5,60,30,0] },
      h: 9,
      floors: 2,
      face: { style: 'tudor', bay: 4.4, w: 2.4, h: 0.55, lights: [3,2] },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.2 }
    },
    {
      of: { rect: [1,-15.5,52,11,0] },
      h: 8,
      floors: 2,
      y: 0.02,
      face: { style: 'tudor', bay: 4.6, w: 1.8, h: 0.55 },
      roof: { type: 'gable', pitch: 32 }
    },
    { of: { rect: [-32,10.7,4,5,0] }, h: 5, floors: 1, y: 0.02, face: 'tudor', roof: { type: 'flat', parapet: 0.6 } },
    {
      of: { rect: [-21,20,14,6,0] },
      h: 10.2,
      floors: 2,
      y: 0.02,
      face: { style: 'tudor', bay: 4.4, w: 2.2, h: 0.55, lights: [3,2] },
      courses: [1],
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [21,20,14,6,0] },
      h: 10.2,
      floors: 2,
      y: 0.02,
      face: { style: 'tudor', bay: 4.4, w: 2.2, h: 0.55, lights: [3,2] },
      courses: [1],
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-2,19.6,8,8,0] },
      h: 26,
      floors: [4.6,4.4,4.4,4.2,4.2,4.2],
      y: 0.02,
      face: { style: 'tudor', bay: 2.6, w: 1.5, h: 0.6 },
      courses: [2,4,5],
      quoins: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [1.6,16.2,3,3,0] },
      h: 30,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.6, gap: 0.5, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'portal', mass: 5, edge: 0, w: 5.6, h: 5.6, d: 1.6, doorW: 2.8, doorH: 4, rise: 0.6 },
    { t: 'bay', mass: 5, edge: 0, y: 9, w: 4, depth: 1.1, h: 8.6, shape: 'cant', floors: 2 },
    { t: 'bay', mass: 0, edge: 0, x: 7.5, w: 5, depth: 4.6, h: 8, shape: 'cant', floors: 2 },
    { t: 'bay', mass: 0, edge: 0, x: 49.5, w: 5, depth: 4.6, h: 8, shape: 'cant', floors: 2 },
    {
      t: 'chimneys',
      at: [[-18,6,16,2,0.9],[-8,0,16.5,2,0.9],[14,6,16,2,0.9],[24,0,15.5,2,0.9],[-14,-15.5,13.5,1.6,0.9],[16,-15.5,13.5,1.6,0.9]]
    },
    { t: 'flag', at: [1.6,16.2], y: 30, h: 4, color: 'd8d8d8' }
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
