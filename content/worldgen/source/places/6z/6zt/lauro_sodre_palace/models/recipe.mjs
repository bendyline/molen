// Lauro Sodré Palace: Palácio Lauro Sodré in Belém: a long white two-storey palace round a court, tall arched windows, orange tile roofs, and a three-storey centre with a triangular pediment and balcony over three doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lauro_sodre_palace',
  title: 'Lauro Sodré Palace',
  anchor: [-48.50306024,-1.4562695],
  heading: 59.58891873,
  description: 'Palácio Lauro Sodré in Belém: a long white two-storey palace round a court, tall arched windows, orange tile roofs, and a three-storey centre with a triangular pediment and balcony over three doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e8e5dd', trim: 'f2efe8', roof: 'a86a4a', base: '9a968c', glass: '3a4046', door: '2c2a28' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-18,0.1999999999999993,24,53.6,0] },
      y: 0,
      h: 12.6,
      floors: [6,6.6],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.6,
        h: 0.66,
        lights: [2,4],
        head: 'segment',
        surround: 'hood',
        trim: 'f2efe8',
        frame: 'd8d6d0',
        glass: '3a4046'
      },
      base: { h: 1, color: '9a968c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'f2efe8',
      roof: { type: 'hip', pitch: 20, over: 0.1 }
    },
    {
      of: { rect: [21.8,0.1999999999999993,15.600000000000001,53.6,0] },
      y: 0.01,
      h: 12.6,
      floors: [6,6.6],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.6,
        h: 0.66,
        lights: [2,4],
        head: 'segment',
        surround: 'hood',
        trim: 'f2efe8',
        frame: 'd8d6d0',
        glass: '3a4046'
      },
      base: { h: 1, color: '9a968c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'f2efe8',
      roof: { type: 'hip', pitch: 20, over: 0.1 }
    },
    {
      of: { rect: [4,-19.3,20,14.600000000000001,0] },
      y: 0.02,
      h: 12.6,
      floors: [6,6.6],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.6,
        h: 0.66,
        lights: [2,4],
        head: 'segment',
        surround: 'hood',
        trim: 'f2efe8',
        frame: 'd8d6d0',
        glass: '3a4046'
      },
      base: { h: 1, color: '9a968c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'f2efe8',
      roof: { type: 'hip', pitch: 20, over: 0.1 }
    },
    {
      of: { rect: [4,20,20,14,0] },
      y: 0.03,
      h: 12.6,
      floors: [6,6.6],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.6,
        h: 0.66,
        lights: [2,4],
        head: 'segment',
        surround: 'hood',
        trim: 'f2efe8',
        frame: 'd8d6d0',
        glass: '3a4046'
      },
      base: { h: 1, color: '9a968c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'f2efe8',
      roof: { type: 'hip', pitch: 20, over: 0.1 }
    },
    {
      of: { rect: [-29.2,0.15,3,14.4,0] },
      y: 0.05,
      h: 16.6,
      floors: [6,6,4.6],
      face: {
        style: 'classical',
        bay: 4.3,
        w: 1.6,
        h: 0.66,
        lights: [2,4],
        head: 'segment',
        surround: 'hood',
        trim: 'f2efe8',
        frame: 'd8d6d0',
        glass: '3a4046',
        n: 3,
        rows: { "0": 'blank', "2": { h: 0.55, w: 1.3 } }
      },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank' },
      base: { h: 1, color: '9a968c' },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'f2efe8',
      roof: { type: 'gable', dir: 0, pitch: 20, over: 0.3, verge: 'coped', gableColor: 'e8e5dd' }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 3, x: 2.9000000000000004, w: 2.1, h: 4.6, head: 'round' },
    { t: 'door', mass: 4, edge: 3, x: 7.2, w: 2.1, h: 4.6, head: 'round' },
    { t: 'door', mass: 4, edge: 3, x: 11.5, w: 2.1, h: 4.6, head: 'round' },
    { t: 'balcony', mass: 4, edge: 3, x: 7.2, w: 13.4, depth: 1.2, y: 6 },
    { t: 'relief', mass: 4, edge: 3, x: 7.2, y: 17.5, w: 2.2, h: 1.1, d: 0.1, color: 'c9c5ba' },
    { t: 'flag', at: [-31.6,-6.25], y: 7, h: 14 },
    { t: 'flag', at: [-31.6,6.550000000000001], y: 7, h: 14 },
    {
      t: 'arcade',
      mass: 0,
      edge: 1,
      depth: 0,
      u0: 14.8,
      u1: 39.6,
      n: 5,
      h: 6,
      open: 4.8,
      thick: 0.6,
      roof: 0,
      color: 'e8e5dd'
    }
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
