// National Taiwan Museum of Comics: The restored prison staff dormitories that hold the comics museum: single-storey Japanese wooden and plaster houses with dark tiled roofs, and an open tiled pavilion over a pond.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_taiwan_museum_of_comics',
  title: 'National Taiwan Museum of Comics',
  anchor: [120.6744102,24.1338276],
  heading: -0.575538,
  description: 'The restored prison staff dormitories that hold the comics museum: single-storey Japanese wooden and plaster houses with dark tiled roofs, and an open tiled pavilion over a pond.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8a6446', wall2: 'd8d2c2', trim: '6a4a34', roof: '565a5c', base: '8c877c', glass: '3a3c38', door: '4a3222' },
  mat: { wall: 'wood_painted_lap', wall2: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_vertical' },
  masses: [
    {
      of: { ring: [[-4.2,-6],[4.2,-6],[4.2,6],[-4.2,6]] },
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3, w: 1.1, h: 0.4, lights: [2,2], frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[-29.1,0.7],[-18.1,-6.8],[-12.2,1.7],[-23.1,9.5]] },
      h: 3.3,
      floors: 1,
      slot: 'wall',
      face: { bay: 2.6, w: 1.9, h: 0.55, lights: [4,3], surround: 'flat', frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[18.3,-10.3],[30.6,-7.9],[26.9,11.4],[14.5,8.8]] },
      h: 3.3,
      floors: 1,
      slot: 'wall',
      face: { bay: 2.6, w: 1.9, h: 0.55, lights: [4,3], surround: 'flat', frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[38.2,17.4],[42.3,-3.4],[51.7,-1.4],[47.7,19.4]] },
      h: 3.3,
      floors: 1,
      slot: 'wall',
      face: { bay: 2.6, w: 1.9, h: 0.55, lights: [4,3], surround: 'flat', frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[21.8,-28.4],[34,-26.3],[32.6,-17.9],[20.2,-19.9]] },
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3, w: 1.1, h: 0.4, lights: [2,2], frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[-22.8,-36.2],[9.6,-29.3],[8,-20.8],[-24.7,-27.5]] },
      h: 3.3,
      floors: 1,
      slot: 'wall',
      face: { bay: 2.6, w: 1.9, h: 0.55, lights: [4,3], surround: 'flat', frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[-41.6,-18.5],[-33.8,-23.5],[-30.2,-18.1],[-38.2,-12.9]] },
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3, w: 1.1, h: 0.4, lights: [2,2], frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[17.6,29.2],[27.4,23.2],[31.1,29.5],[21.6,35.3]] },
      h: 3.3,
      floors: 1,
      slot: 'wall',
      face: { bay: 2.6, w: 1.9, h: 0.55, lights: [4,3], surround: 'flat', frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[-3.5,35.7],[6.3,29.7],[10.3,35.9],[0.5,41.9]] },
      h: 3.3,
      floors: 1,
      slot: 'wall',
      face: { bay: 2.6, w: 1.9, h: 0.55, lights: [4,3], surround: 'flat', frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[5.5,46.5],[15.2,40.5],[19,46.8],[9.2,52.8]] },
      h: 3.3,
      floors: 1,
      slot: 'wall',
      face: { bay: 2.6, w: 1.9, h: 0.55, lights: [4,3], surround: 'flat', frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[-44.6,30.9],[-27.1,18.3],[-20.8,27.1],[-38.4,39.5]] },
      h: 3.3,
      floors: 1,
      slot: 'wall',
      face: { bay: 2.6, w: 1.9, h: 0.55, lights: [4,3], surround: 'flat', frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    },
    {
      of: { ring: [[-58.7,14.7],[-37.5,0.3],[-33,7.1],[-54,21.4]] },
      h: 3.3,
      floors: 1,
      slot: 'wall',
      face: { bay: 2.6, w: 1.9, h: 0.55, lights: [4,3], surround: 'flat', frame: '6a4a34' },
      base: { h: 0.45, out: 0.08 },
      roof: { type: 'gable', pitch: 28, over: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [42,0,-21], size: [15,0.45,5.4], color: '6e5a46' },
    { t: 'box', at: [35.3,0.45,-23], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [35.3,0.45,-19], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [37.98,0.45,-23], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [37.98,0.45,-19], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [40.66,0.45,-23], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [40.66,0.45,-19], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [43.339999999999996,0.45,-23], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [43.339999999999996,0.45,-19], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [46.019999999999996,0.45,-23], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [46.019999999999996,0.45,-19], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [48.699999999999996,0.45,-23], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [48.699999999999996,0.45,-19], size: [0.2,2.8,0.2], color: '3f3026' },
    { t: 'box', at: [42,3.2,-23], size: [14.4,0.24,0.24], color: '3f3026' },
    { t: 'box', at: [42,3.2,-19], size: [14.4,0.24,0.24], color: '3f3026' },
    {
      t: 'sheet',
      color: '54575a',
      faces: [
        [[34,3.3,-24.3],[34,4.6,-21],[50,4.6,-21],[50,3.3,-24.3]],
        [[34,4.6,-21],[34,3.3,-17.7],[50,3.3,-17.7],[50,4.6,-21]]
      ]
    },
    { t: 'box', at: [42,4.55,-21], size: [16.1,0.2,0.35], color: '45484a' }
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
