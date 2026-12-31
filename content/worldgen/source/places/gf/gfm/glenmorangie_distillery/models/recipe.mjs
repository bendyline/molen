// Glenmorangie Distillery: The Glenmorangie distillery at Tain: brown rubble sandstone buildings with a row of steep slate gables, red doors and white windows, a tall pale chimney and the new glass still-house tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glenmorangie_distillery',
  title: 'Glenmorangie Distillery',
  anchor: [-4.0773278,57.8263442],
  heading: -0.45933,
  description: 'The Glenmorangie distillery at Tain: brown rubble sandstone buildings with a row of steep slate gables, red doors and white windows, a tall pale chimney and the new glass still-house tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8c6c5a', trim: 'd9cfc0', roof: '4c5159', base: '6c564a', glass: '31414a', door: 'a02a24' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [13.25,-55,36.9,16,0] },
      h: 8.6,
      floors: 3,
      face: { bay: 3.2, w: 1, h: 0.5, lights: [3,3] },
      roof: { type: 'gable', pitch: 42, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [13.25,-39,36.9,16,0] },
      h: 8.6,
      floors: 3,
      face: { bay: 3.2, w: 1, h: 0.5, lights: [3,3] },
      roof: { type: 'gable', pitch: 42, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [13.25,-23.25,36.9,15.5,0] },
      h: 8.6,
      floors: 3,
      face: { bay: 3.2, w: 1, h: 0.5, lights: [3,3] },
      roof: { type: 'gable', pitch: 42, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-21.1,-13.65,31.8,33.3,0] },
      h: 7.4,
      floors: 2,
      face: { bay: 3.4, w: 1, h: 0.48, lights: [3,3] },
      roof: { type: 'gable', pitch: 36, dir: 90 }
    },
    {
      of: { rect: [-20.25,8,32.5,10,0] },
      h: 6.2,
      floors: 2,
      y: 0.02,
      face: { bay: 3.4, w: 1, h: 0.48 },
      roof: { type: 'gable', pitch: 36, dir: 0 }
    },
    {
      of: { rect: [-17.5,21.5,37,17,0] },
      h: 6.8,
      floors: 2,
      y: 0.02,
      face: { bay: 3.4, w: 1, h: 0.48 },
      roof: { type: 'hip', pitch: 36 }
    },
    {
      of: { rect: [-11.05,48.65,16.5,37.3,0] },
      h: 6.4,
      floors: 2,
      y: 0.02,
      face: { bay: 3.4, w: 1, h: 0.48 },
      roof: { type: 'gable', pitch: 38, dir: 90 }
    },
    {
      of: { rect: [-29.049999999999997,39.3,19.499999999999996,18.6,0] },
      h: 5.4,
      floors: 2,
      y: 0.02,
      face: { bay: 3.4, w: 1, h: 0.48 },
      roof: { type: 'gable', pitch: 34, dir: 0 }
    },
    {
      of: { rect: [3.9,-10.15,18.2,10.7,0] },
      h: 6,
      floors: 2,
      y: 0.02,
      face: { bay: 3.4, w: 1, h: 0.48 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [18,-6.8999999999999995,9.600000000000001,12.6,0] },
      h: 20,
      floors: 6,
      y: 0.02,
      slot: 'trim',
      color: '30363c',
      face: { style: 'curtain', bay: 1.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-12,-36],
      slot: 'trim',
      color: 'd5d7d8',
      n: 12,
      layers: [[0,0.9],[30,0.75],[30.1,0.9],[30.6,0.9]]
    },
    { t: 'box', at: [-21,17.6,-22], size: [2.4,2.6,2.4], color: '7c848a' },
    { t: 'turned', at: [-21,-22], slot: 'roof', color: '3c4148', n: 4, layers: [[20.15,2.2],[21.6,0.1]] },
    { t: 'box', at: [-21,17.6,-6], size: [2.4,2.6,2.4], color: '7c848a' },
    { t: 'turned', at: [-21,-6], slot: 'roof', color: '3c4148', n: 4, layers: [[20.15,2.2],[21.6,0.1]] },
    { t: 'box', at: [13,13.4,-55], size: [2.4,3,2.4], color: '7c848a' },
    { t: 'turned', at: [13,-55], slot: 'roof', color: '3c4148', n: 4, layers: [[16.35,2.2],[17.8,0.1]] },
    { t: 'box', at: [13,13.4,-39], size: [2.4,3,2.4], color: '7c848a' },
    { t: 'turned', at: [13,-39], slot: 'roof', color: '3c4148', n: 4, layers: [[16.35,2.2],[17.8,0.1]] },
    { t: 'door', at: [-37.1,-10], deg: 90, w: 2.4, h: 3 },
    { t: 'door', at: [-37.1,-22], deg: 90, w: 1.6, h: 2.6 },
    { t: 'door', at: [31.85,-55], deg: -90, w: 2.4, h: 3 },
    { t: 'door', at: [31.85,-23], deg: -90, w: 1.6, h: 2.6 }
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
