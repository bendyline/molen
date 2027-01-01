// Koldinghus: Kolding's royal castle: four red-tiled ranges round a court, brick walls over a boulder-stone foot, the tall square Giant's Tower at the north-west corner and the dark oak-shingled bay of the modern restoration.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'koldinghus',
  title: 'Koldinghus',
  anchor: [9.47439439,55.49155469],
  heading: -24.90476881,
  description: 'Kolding\'s royal castle: four red-tiled ranges round a court, brick walls over a boulder-stone foot, the tall square Giant\'s Tower at the north-west corner and the dark oak-shingled bay of the modern restoration.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a96a4c', wall2: 'b08466', trim: 'd9cbb0', roof: 'a04a34', base: '93867a', glass: '333b40', door: '4a3326' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'tile_ceramic', base: 'stone_granite', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-36.5,34],[-24.2,34],[-24.2,-13],[-36.6,-21.2]] },
      h: 15,
      floors: [4.5,4,4],
      face: { bay: 3.6, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat', rows: { "0": { w: 0.8, h: 0.35 } } },
      base: { h: 2.6, out: 0.2 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, over: 0.4, maxGable: 22 },
      y: 0.02
    },
    {
      of: { ring: [[-24.2,34],[17.8,28.8],[13.4,16.2],[-24.2,18.6]] },
      h: 14,
      floors: [4.5,4,4],
      face: { bay: 3.6, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat', rows: { "0": { w: 0.8, h: 0.35 } } },
      base: { h: 2.6, out: 0.2 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, over: 0.4, maxGable: 22 },
      y: 0.02
    },
    {
      of: { ring: [[17.8,28.8],[36.8,-4.2],[21,-10],[13.4,16.2]] },
      h: 14,
      floors: [4.5,4,4],
      face: { bay: 3.6, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat', rows: { "0": { w: 0.8, h: 0.35 } } },
      base: { h: 2.6, out: 0.2 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, over: 0.4, maxGable: 22 },
      y: 0.02
    },
    {
      of: { ring: [[-24.2,-13],[20.6,1],[24,-11.4],[-23.4,-29.8]] },
      h: 14.6,
      floors: [4.5,4,4],
      face: { bay: 3.6, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat', rows: { "0": { w: 0.8, h: 0.35 } } },
      base: { h: 2.6, out: 0.2 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, over: 0.4, maxGable: 22 },
      y: 0.02
    },
    {
      of: { ring: [[-37.3,-21],[-23.1,-21],[-23.1,-35.8],[-37.3,-35.8]] },
      h: 37,
      floors: [5,5,5,5,5,5,4],
      face: { bay: 5, w: 1.2, h: 0.45, lights: [2,3], surround: 'flat', edge: 2 },
      base: { h: 4, out: 0.35 },
      courses: [2,6],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-36.3,38,-34.8], size: [1.1,1.9,1.1], slot: 'trim' },
    { t: 'box', at: [-24.1,38,-34.8], size: [1.1,1.9,1.1], slot: 'trim' },
    { t: 'box', at: [-36.3,38,-22], size: [1.1,1.9,1.1], slot: 'trim' },
    { t: 'box', at: [-24.1,38,-22], size: [1.1,1.9,1.1], slot: 'trim' },
    { t: 'statue', at: [-30.2,-35.3], y: 38.3, h: 2.4, pedestal: [1,0.6], color: '8d8a80' },
    { t: 'statue', at: [-30.2,-21.5], y: 38.3, h: 2.4, pedestal: [1,0.6], color: '8d8a80' },
    { t: 'chimneys', at: [[-30,-2,24,1.2,1],[-30,18,24,1.2,1],[-6,25,22,1.2,1],[2,-15,23,1.2,1]], color: '8d4a38' },
    { t: 'box', at: [28,6.4,12.9], size: [20,7.4,1.6], slot: 'roof', color: '4f3a2e', deg: -60 },
    { t: 'door', mass: 2, edge: 0, w: 3, h: 4, head: 'round' }
  ],
  bury: 0.96
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
