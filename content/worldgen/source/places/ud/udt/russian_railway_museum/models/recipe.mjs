// Russian Railway Museum: The Russian Railway Museum beside Baltiysky station: large glazed halls under broad shallow gables of pale metal, with a raised glass bay at the ridge, brick piers at the corners and a rounded hall at the north end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'russian_railway_museum',
  title: 'Russian Railway Museum',
  anchor: [30.29768671,59.90534356],
  heading: -85.426,
  description: 'The Russian Railway Museum beside Baltiysky station: large glazed halls under broad shallow gables of pale metal, with a raised glass bay at the ridge, brick piers at the corners and a rounded hall at the north end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'c9cbc9', wall2: '8e4a38', trim: 'e4e6e4', roof: 'b9bfc2', base: '6f6a66', glass: '40586a' },
  mat: { wall: 'concrete_panel', wall2: 'brick', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-41,27.9],[5,27.9],[5,-26.9],[-41,-26.9]] },
      h: 9,
      floors: [5.6,3.4000000000000004],
      face: { style: 'curtain', bay: 2.6, w: 2.3, lights: [2,3], glass: '40586a', frame: 'd8dcde' },
      color: 'c9cbc9',
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 19, over: 1.6, color: 'b9bfc2', gableColor: '55707f', gables: [0,2] }
    },
    {
      of: { ring: [[13,23.5],[31,23.5],[31,-18],[13,-18]] },
      h: 7.6,
      floors: [5.6,2],
      face: { style: 'curtain', bay: 2.6, w: 2.3, lights: [2,3], glass: '40586a', frame: 'd8dcde' },
      color: 'c9cbc9',
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 19, over: 1.6, color: 'b9bfc2', gableColor: '55707f', gables: [0,2] }
    },
    {
      of: { ring: [[-42.6,28.4],[-42.3,13.4],[-41.2,13.4],[-41.2,28.4]] },
      h: 8.6,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[5,27.5],[13,26],[13,-24],[5,-27]] },
      h: 6.4,
      floors: 1,
      face: { style: 'curtain', bay: 2.6, w: 2.3, lights: [2,3], glass: '40586a', frame: 'd8dcde' },
      faces: { "1": 'blank', "3": 'blank' },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[31,22.2],[37,18.8],[38.9,15.9],[42.9,6.1],[42.9,-3.6],[39.6,-12.5],[34.8,-19.8],[31,-21]] },
      h: 7.4,
      floors: 1,
      face: { style: 'curtain', bay: 3, w: 2.3, lights: [2,3], glass: '40586a', frame: 'd8dcde' },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-41.6,0,28.3], size: [1.6,8.4,1.6], color: '8e4a38', slot: 'wall2' },
    { t: 'box', at: [5.3,0,28.3], size: [1.6,8.4,1.6], color: '8e4a38', slot: 'wall2' },
    { t: 'box', at: [13,0,24], size: [1.6,8.4,1.6], color: '8e4a38', slot: 'wall2' },
    { t: 'box', at: [31,0,23], size: [1.6,8.4,1.6], color: '8e4a38', slot: 'wall2' },
    { t: 'box', at: [-18,12.8,28.3], size: [7,7.6,1], color: 'e4e6e4', slot: 'trim' },
    { t: 'box', at: [-18,13.200000000000001,28.85], size: [6,6.8,0.1], slot: 'glass', color: '40586a' },
    { t: 'box', at: [22,8.3,23.9], size: [3.6,4,1], color: 'e4e6e4', slot: 'trim' },
    { t: 'box', at: [22,8.700000000000001,24.45], size: [2.6,3.2,0.1], slot: 'glass', color: '40586a' },
    { t: 'box', at: [-30,0,28.15], size: [0.8,6,0.45], color: 'e4e6e4', slot: 'trim' },
    { t: 'box', at: [-19,0,28.15], size: [0.8,6,0.45], color: 'e4e6e4', slot: 'trim' },
    { t: 'box', at: [-6,0,28.15], size: [0.8,6,0.45], color: 'e4e6e4', slot: 'trim' }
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
