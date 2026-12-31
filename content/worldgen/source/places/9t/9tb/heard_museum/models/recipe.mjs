// Heard Museum: A museum of Native American art in Phoenix: a wide group of low white stucco buildings with red tile roofs round several courts. On the west side, behind a lawn, the auditorium front rises above its wings with three tall round arches and a row of five small ones.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'heard_museum',
  title: 'Heard Museum',
  anchor: [-112.0721997,33.4716654],
  heading: -0.006231,
  description: 'A museum of Native American art in Phoenix: a wide group of low white stucco buildings with red tile roofs round several courts. On the west side, behind a lawn, the auditorium front rises above its wings with three tall round arches and a row of five small ones.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 38,
  tone: {
    wall: 'eee7d8',
    wall2: 'd9cfbc',
    trim: 'f5f0e4',
    roof: 'b4684a',
    roof2: 'b9b2a4',
    base: 'cfc4ae',
    glass: '262b2e',
    door: '3a2e26',
    gold: 'a88a56'
  },
  mat: {
    wall: 'stucco',
    wall2: 'terracotta_screen',
    trim: 'stucco',
    roof: 'tile_ceramic',
    roof2: 'membrane',
    base: 'stucco'
  },
  masses: [
    {
      of: {
        ring: [[-56.76,-54.2],[-51.75,-51.99],[-37.82,-52.08],[-37.76,-43.61],[-23.81,-43.44],[-23.96,-26.76],[-16.24,-26.56],[-16.2,-20.33],[-8.97,-20.37],[-9.01,-26.6],[-6.77,-26.62],[-6.79,-30.6],[-19.25,-30.52],[-19.2,-63.15],[-5.75,-62.99],[-5.89,-45.3],[-1.65,-45.33],[-1.67,-48.07],[7.79,-47.88],[7.71,-60.33],[9.95,-60.34],[9.86,-75.29],[15.09,-75.33],[15.13,-108.95],[-12.02,-109.03],[-12.01,-107.29],[-16.74,-107.26],[-16.71,-102.77],[-18.95,-102.75],[-18.8,-119.2],[-20.79,-119.18],[-20.85,-128.64],[-36.29,-128.55],[-36.46,-116.1],[-43.94,-116.05],[-43.9,-108.83],[-46.88,-108.81],[-46.83,-100.84],[-26.91,-100.71],[-26.76,-77.05],[-46.68,-76.93],[-46.63,-69.46],[-44.39,-69.47],[-44.38,-66.98],[-51.85,-67.18],[-56.87,-71.39],[-65.03,-62.62]]
      },
      h: 5.2,
      floors: 1,
      face: { style: 'modern', bay: 5.4, w: 1.8, h: 0.44, lights: [2,2] },
      faces: {
        "37": { style: 'shop', bay: 3.6, w: 2.2, h: 0.5, sillAt: 0.02, glass: '2c2f30' },
        "38": 'blank',
        "39": { style: 'shop', bay: 3.6, w: 2.2, h: 0.5, sillAt: 0.02, glass: '2c2f30' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2', color: 'b9b2a4', coping: 'd98f6c' }
    },
    {
      of: {
        ring: [[-23.93,18.07],[-23.87,27.79],[-35.32,27.86],[-35.48,42.05],[-15.81,41.93],[-15.84,37.2],[-8.12,37.15],[-8.07,44.62],[22.82,44.68],[22.8,41.45],[-0.12,41.34],[-0.15,37.1],[7.57,37.05],[7.59,39.54],[22.79,39.7],[22.95,25.01],[26.68,24.98],[26.75,36.43],[39.95,36.35],[39.91,-9.72],[37.42,-9.7],[37.34,-22.16],[25.88,-22.09],[25.82,-31.55],[37.78,-31.63],[37.48,-40.34],[35.21,-44.56],[-5.39,-44.81],[-5.48,-19.9],[-39.85,-19.93],[-39.87,17.93]]
      },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.7, h: 0.55, lights: [2,3], surround: 'none' },
      faces: { "7": { style: 'arched', bay: 4.4, w: 2.9, h: 0.68, sillAt: 0.02, lights: [2,3], glass: '2c2f30' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2', color: 'b9b2a4', coping: 'd98f6c' }
    },
    {
      of: { rect: [-21.7,-89,13.399999999999999,11.199999999999989,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 12, top: 1.1, over: 0.35 }
    },
    {
      of: { rect: [-5.75,-91,19.5,26,0] },
      h: 8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, slot: 'roof2', color: 'b9b2a4' }
    },
    {
      of: { rect: [-36.85,-104.80000000000001,19.700000000000003,7.799999999999997,0] },
      y: 5.2,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 0.55 }
    },
    {
      of: { rect: [-36.8,-73.2,19.6,7.400000000000006,0] },
      y: 5.2,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 0.55 }
    },
    {
      of: { rect: [-21.2,-97.85,11.200000000000001,6.299999999999997,0] },
      y: 5.2,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    {
      of: { rect: [-21.2,-80.15,11.200000000000001,6.299999999999997,0] },
      y: 5.2,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    {
      of: { rect: [-28.4,-122.5,14,12.199999999999989,0] },
      y: 5.2,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    {
      of: { rect: [-25.7,34.95,19.4,13.899999999999999,0] },
      y: 5.6,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    {
      of: { rect: [7.3500000000000005,43.025,30.9,3.25,0] },
      y: 5.6,
      h: 0.15,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [33.45,22.15,12.899999999999999,28.299999999999997,0] },
      y: 5.6,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    {
      of: { rect: [7.300000000000001,34.8,30.6,8.399999999999999,0] },
      h: 8.4,
      floors: [4.8,3.6],
      face: { style: 'arched', bay: 4.2, w: 1.3, h: 0.5, lights: [2,3], surround: 'none' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: { rect: [-1.9000000000000004,3,43.8,14,0] },
      h: 7.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, slot: 'roof2', color: 'b9b2a4' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 2.1,
      y: 0.05,
      w: 2.5,
      h: 4.5,
      d: 0.1,
      head: 'round',
      surround: 'arch',
      lights: [1,1],
      trim: 'f5f0e4',
      glass: 'fbf6ea'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 2.1,
      y: 0.05,
      w: 1.95,
      h: 3.95,
      d: 0.2,
      head: 'round',
      surround: 'none',
      lights: [4,4],
      glass: '22282b',
      trim: 'd9d1c0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 5.6,
      y: 0.05,
      w: 2.5,
      h: 4.5,
      d: 0.1,
      head: 'round',
      surround: 'arch',
      lights: [1,1],
      trim: 'f5f0e4',
      glass: 'fbf6ea'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 5.6,
      y: 0.05,
      w: 1.95,
      h: 3.95,
      d: 0.2,
      head: 'round',
      surround: 'none',
      lights: [4,4],
      glass: '22282b',
      trim: 'd9d1c0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 9.1,
      y: 0.05,
      w: 2.5,
      h: 4.5,
      d: 0.1,
      head: 'round',
      surround: 'arch',
      lights: [1,1],
      trim: 'f5f0e4',
      glass: 'fbf6ea'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 9.1,
      y: 0.05,
      w: 1.95,
      h: 3.95,
      d: 0.2,
      head: 'round',
      surround: 'none',
      lights: [4,4],
      glass: '22282b',
      trim: 'd9d1c0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 2,
      y: 7.15,
      w: 0.85,
      h: 1.15,
      head: 'round',
      surround: 'none',
      lights: [1,1],
      trim: 'd9d1c0',
      glass: '9a8258'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 3.8,
      y: 7.15,
      w: 0.85,
      h: 1.15,
      head: 'round',
      surround: 'none',
      lights: [1,1],
      trim: 'd9d1c0',
      glass: '9a8258'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 5.6,
      y: 7.15,
      w: 0.85,
      h: 1.15,
      head: 'round',
      surround: 'none',
      lights: [1,1],
      trim: 'd9d1c0',
      glass: '9a8258'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 7.4,
      y: 7.15,
      w: 0.85,
      h: 1.15,
      head: 'round',
      surround: 'none',
      lights: [1,1],
      trim: 'd9d1c0',
      glass: '9a8258'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 9.2,
      y: 7.15,
      w: 0.85,
      h: 1.15,
      head: 'round',
      surround: 'none',
      lights: [1,1],
      trim: 'd9d1c0',
      glass: '9a8258'
    },
    { t: 'relief', mass: 2, edge: 3, x: 5.6, w: 5.8, y: 5.9, h: 0.5, d: 0.12, color: '8c9298' },
    { t: 'relief', mass: 2, edge: 3, x: 5.6, w: 2.9, y: 5.15, h: 0.22, d: 0.1, color: '8c9298' },
    { t: 'relief', mass: 0, edge: 38, x: 3.05, w: 5.6, y: 3.05, h: 1.55, d: 0.1, slot: 'wall2', color: 'd9cfbc' },
    {
      t: 'relief',
      mass: 0,
      edge: 38,
      x: 1.5999999999999999,
      w: 1.9,
      y: 0.05,
      h: 2.45,
      d: 0.08,
      slot: 'glass',
      color: '2c2f30'
    },
    { t: 'relief', mass: 0, edge: 38, x: 4.5, w: 1.9, y: 0.05, h: 2.45, d: 0.08, slot: 'glass', color: '2c2f30' },
    { t: 'relief', mass: 0, edge: 38, x: 20.6, w: 5.7, y: 3.05, h: 1.55, d: 0.1, slot: 'wall2', color: 'd9cfbc' },
    {
      t: 'relief',
      mass: 0,
      edge: 38,
      x: 19.150000000000002,
      w: 1.9,
      y: 0.05,
      h: 2.45,
      d: 0.08,
      slot: 'glass',
      color: '2c2f30'
    },
    { t: 'relief', mass: 0, edge: 38, x: 22.05, w: 1.9, y: 0.05, h: 2.45, d: 0.08, slot: 'glass', color: '2c2f30' },
    { t: 'relief', mass: 0, edge: 37, x: 3.6, w: 5, y: 3.2, h: 1.4, d: 0.1, slot: 'wall2', color: 'd9cfbc' },
    { t: 'relief', mass: 0, edge: 37, x: 9.8, w: 5, y: 3.2, h: 1.4, d: 0.1, slot: 'wall2', color: 'd9cfbc' },
    { t: 'relief', mass: 0, edge: 37, x: 16, w: 5, y: 3.2, h: 1.4, d: 0.1, slot: 'wall2', color: 'd9cfbc' },
    { t: 'relief', mass: 0, edge: 39, x: 3.6, w: 5, y: 3.2, h: 1.4, d: 0.1, slot: 'wall2', color: 'd9cfbc' },
    { t: 'relief', mass: 0, edge: 39, x: 9.8, w: 5, y: 3.2, h: 1.4, d: 0.1, slot: 'wall2', color: 'd9cfbc' },
    { t: 'relief', mass: 0, edge: 39, x: 16, w: 5, y: 3.2, h: 1.4, d: 0.1, slot: 'wall2', color: 'd9cfbc' },
    { t: 'statue', at: [-38.5,-89], h: 2.3, pedestal: [2.6,0.5] }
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
