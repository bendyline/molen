// Benjaminville Friends Meeting House and Burial Ground: Benjaminville Friends Meeting House, a plain white clapboard Quaker meeting house of the Illinois prairie: a gabled hall with two tall windows and a name board on the gable end, a porch along one long side, chimneys at the gable peaks and a small wing with a dark green roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'benjaminville_friends_meeting_house_and_burial_ground',
  title: 'Benjaminville Friends Meeting House and Burial Ground',
  anchor: [-88.80603424,40.47649551],
  heading: 0,
  description: 'Benjaminville Friends Meeting House, a plain white clapboard Quaker meeting house of the Illinois prairie: a gabled hall with two tall windows and a name board on the gable end, a porch along one long side, chimneys at the gable peaks and a small wing with a dark green roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e6e4dc', roof: '6b6c6a', roof2: '3f5146', trim: 'e6e4dc', base: '8b867c', glass: '39434a', door: '2d2a28' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-3.1,-0.05,13.6,12.3,0] },
      h: 4.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.4, out: 0.05 },
      cornice: 'simple',
      corniceColor: 'e6e4dc',
      roof: { type: 'gable', pitch: 35, dir: 0, over: 0.45, gableColor: 'e6e4dc', verge: 'board' }
    },
    {
      of: { rect: [6.4,-4,6,4.6,0] },
      y: 0.02,
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'e6e4dc',
      roof: { type: 'gable', pitch: 33, dir: 0, over: 0.35, gableColor: 'e6e4dc', color: '3f5146', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-9.9,-2.8],
      deg: 90,
      y: 1.2,
      w: 1,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      lights: [2,4],
      frame: 'f0eee8',
      trim: 'e6e4dc'
    },
    {
      t: 'window',
      at: [-9.9,2.5],
      deg: 90,
      y: 1.2,
      w: 1,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      lights: [2,4],
      frame: 'f0eee8',
      trim: 'e6e4dc'
    },
    { t: 'box', at: [-9.98,3.95,-0.1], size: [0.1,0.5,4.8], color: 'f2f0ea' },
    { t: 'sign', text: 'FRIENDS MEETING HOUSE', at: [-10.06,-0.1], deg: 90, y: 4.06, h: 0.27, color: '34302c', w: 4.5 },
    {
      t: 'window',
      at: [3.7,2.6],
      deg: -90,
      y: 1.2,
      w: 1,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      lights: [2,4],
      frame: 'f0eee8',
      trim: 'e6e4dc'
    },
    {
      t: 'window',
      at: [-7.7,6.12],
      deg: 0.42,
      y: 1.2,
      w: 1,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,4],
      frame: 'f0eee8',
      trim: 'e6e4dc'
    },
    {
      t: 'window',
      at: [1.5,6.18],
      deg: 0.42,
      y: 1.2,
      w: 1,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,4],
      frame: 'f0eee8',
      trim: 'e6e4dc'
    },
    { t: 'door', at: [-4.6,6.18], deg: 0.42, y: 0.45, w: 1.1, h: 2.6, color: 'd8d5cc' },
    { t: 'door', at: [-1.6,6.2], deg: 0.42, y: 0.45, w: 1.1, h: 2.6, color: 'd8d5cc' },
    { t: 'box', at: [-3.11,0.23,7.35], size: [12.95,0.22,2.4], color: '8c877c', deg: 0.42 },
    { t: 'turned', at: [-9.42,8.36], layers: [[0.45,0.13],[3.4,0.1105]], color: 'e6e4dc', n: 8 },
    { t: 'turned', at: [-6.32,8.39], layers: [[0.45,0.13],[3.4,0.1105]], color: 'e6e4dc', n: 8 },
    { t: 'turned', at: [-3.12,8.41], layers: [[0.45,0.13],[3.4,0.1105]], color: 'e6e4dc', n: 8 },
    { t: 'turned', at: [0.08,8.43], layers: [[0.45,0.13],[3.4,0.1105]], color: 'e6e4dc', n: 8 },
    { t: 'turned', at: [3.18,8.46], layers: [[0.45,0.13],[3.4,0.1105]], color: 'e6e4dc', n: 8 },
    { t: 'box', at: [-3.11,3.4,7.35], size: [12.95,0.35,2.4], color: 'e6e4dc', deg: 0.42 },
    { t: 'box', at: [-3.11,3.75,7.45], size: [13.35,0.14,2.6], color: '6b6c6a', deg: 0.42 },
    {
      t: 'window',
      at: [6.4,-6.3],
      deg: 180,
      y: 1.2,
      w: 1,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,4],
      frame: 'f0eee8',
      trim: 'e6e4dc'
    },
    {
      t: 'window',
      at: [1.4,-6.3],
      deg: 180,
      y: 1.2,
      w: 1,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,4],
      frame: 'f0eee8',
      trim: 'e6e4dc'
    },
    {
      t: 'window',
      at: [-3.6,-6.3],
      deg: 180,
      y: 1.2,
      w: 1,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,4],
      frame: 'f0eee8',
      trim: 'e6e4dc'
    },
    {
      t: 'window',
      at: [-7.6,-6.3],
      deg: 180,
      y: 1.2,
      w: 1,
      h: 2.2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,4],
      frame: 'f0eee8',
      trim: 'e6e4dc'
    },
    { t: 'door', at: [9.44,-2.8], deg: -90, y: 0.1, w: 0.95, h: 2.15, color: '2d2a28', surround: 'none' },
    { t: 'door', at: [9.44,-5.1], deg: -90, y: 0.1, w: 0.95, h: 2.15, color: '2d2a28', surround: 'none' },
    { t: 'chimneys', at: [[-9.4,-0.05,10,0.55,0.55,0],[3.2,-0.05,10,0.55,0.55,0]], color: 'b9b2a2', pots: false }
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
