// International Church of Cannabis: The International Church of Cannabis in Denver: a red-brown brick church with two unequal square corner towers, the left one taller and grown over with creeper, a central gable with a big arched stained-glass window and three arched doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'international_church_of_cannabis',
  title: 'International Church of Cannabis',
  anchor: [-104.98233503,39.70915958],
  heading: 90,
  description: 'The International Church of Cannabis in Denver: a red-brown brick church with two unequal square corner towers, the left one taller and grown over with creeper, a central gable with a big arched stained-glass window and three arched doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7c5548', trim: 'c6b49a', roof: '56504c', base: '9a8d7c', glass: '2d3550', door: '2b2633' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [0.9,-1.7,13.4,28.4,0] },
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.56, lights: [2,2], surround: 'lintel', trim: 'c6b49a' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 33, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-4.9,14.6,5.4,5.4,0] },
      h: 15.6,
      floors: [4.4,3.4,4.2,3.6],
      y: 0.02,
      face: {
        style: 'georgian',
        bay: 99,
        w: 0.85,
        h: 0.56,
        lights: [2,2],
        surround: 'lintel',
        trim: 'c6b49a',
        n: 2,
        rows: { "3": { style: 'slits', n: 3, w: 0.55, h: 0.62 } }
      },
      courses: [3],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.7, h: 0.5 } }
    },
    {
      of: { rect: [9.2,14.6,5,5,0] },
      h: 11.2,
      floors: [4.4,3.4,3.4],
      y: 0.02,
      face: { style: 'georgian', bay: 99, w: 0.9, h: 0.56, lights: [2,2], surround: 'lintel', trim: 'c6b49a', n: 2 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.6, h: 0.55 } }
    },
    {
      of: { rect: [2.2,13.9,9.1,5.2,0] },
      h: 10.2,
      floors: [4.6,2.6,3],
      y: 0.02,
      face: {
        style: 'georgian',
        bay: 4.2,
        w: 0.95,
        h: 0.66,
        lights: [2,2],
        surround: 'lintel',
        trim: 'c6b49a',
        n: 4,
        rows: { "0": 'blank', "2": 'blank' }
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [2.2,16.6,8.6,0.5,0] },
      h: 4.7,
      floors: 1,
      y: 0.02,
      color: 'c6b49a',
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 0, x: 1.5999999999999996, w: 1.9, h: 3.6, head: 'round', surround: 'arch', steps: 0 },
    { t: 'door', mass: 4, edge: 0, x: 4.3, w: 1.9, h: 3.6, head: 'round', surround: 'arch', steps: 0 },
    { t: 'door', mass: 4, edge: 0, x: 7, w: 1.9, h: 3.6, head: 'round', surround: 'arch', steps: 0 },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      y: 7,
      w: 4.6,
      h: 4.8,
      head: 'round',
      surround: 'arch',
      lights: [4,4],
      glass: '46507a'
    },
    { t: 'box', at: [2.2,12.6,16.62], size: [0.5,1.4,0.2], color: 'c6b49a', deg: 0 },
    { t: 'box', at: [2.2,13,16.64], size: [1.1,0.4,0.2], color: 'c6b49a', deg: 0 },
    {
      t: 'turret',
      at: [-7.6000000000000005,11.899999999999999],
      w: 1.15,
      n: 8,
      h: 2.3,
      y: 15,
      stages: 1,
      top: 'flat',
      color: 'c6b49a',
      parapet: 0.25
    },
    {
      t: 'turret',
      at: [-2.2,11.899999999999999],
      w: 1.15,
      n: 8,
      h: 2.3,
      y: 15,
      stages: 1,
      top: 'flat',
      color: 'c6b49a',
      parapet: 0.25
    },
    {
      t: 'turret',
      at: [-2.2,17.3],
      w: 1.15,
      n: 8,
      h: 2.3,
      y: 15,
      stages: 1,
      top: 'flat',
      color: 'c6b49a',
      parapet: 0.25
    },
    {
      t: 'turret',
      at: [-7.6000000000000005,17.3],
      w: 1.15,
      n: 8,
      h: 2.3,
      y: 15,
      stages: 1,
      top: 'flat',
      color: 'c6b49a',
      parapet: 0.25
    },
    { t: 'buttresses', mass: 1, edges: [0], n: 2, w: 0.7, d: 0.35, h: 14.5 },
    { t: 'ivy', mass: 1, edge: 0, w: 5.6, h: 12.5, thick: 0.45, seed: 11, over: true, color: '4d6234' },
    { t: 'ivy', mass: 1, edge: 3, w: 5, h: 9, seed: 7, color: '4d6234' },
    { t: 'steps', mass: 4, edge: 0, w: 9.6, n: 5, h: 1, out: 2.6 },
    { t: 'box', at: [2.2,0.02,19.55], size: [9.6,0.2,0.2], color: '2f8fb0', deg: 0 },
    { t: 'box', at: [2.2,0.22,19], size: [9.6,0.2,0.2], color: '7a4a96', deg: 0 },
    { t: 'box', at: [2.2,0.42,18.45], size: [9.6,0.2,0.2], color: '2f8fb0', deg: 0 }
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
