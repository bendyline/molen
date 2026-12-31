// Port Erin railway station: The red brick terminus of the Isle of Man steam railway at Port Erin: two steep gabled roofs of red tiles with their gables toward the platform, a lower range between them, and a canopy on slim posts along the track side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'port_erin_railway_station',
  title: 'Port Erin railway station',
  anchor: [-4.7570627,54.0851773],
  heading: -0.629011,
  description: 'The red brick terminus of the Isle of Man steam railway at Port Erin: two steep gabled roofs of red tiles with their gables toward the platform, a lower range between them, and a canopy on slim posts along the track side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'a9503c', wall2: 'e8dcc0', trim: 'ece4cf', roof: '9a4436', base: '8a7f74', glass: '46525a', door: '8c2f2a' },
  mat: { wall: 'brick', wall2: 'stucco', trim: 'wood_painted_lap', roof: 'tile_flat', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-6.5,2.3],[3.4,2.35],[3.4,-5.95],[-5.2,-5.85],[-6.5,-5.4]] },
      h: 3.7,
      floors: 1,
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        lights: [2,2],
        surround: 'lintel',
        trim: 'ece4cf',
        frame: 'ece4cf'
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.35, verge: 'none' }
    },
    {
      of: { ring: [[2.9,2.55],[12.3,2.55],[12.4,-6.1],[2.95,-6]] },
      h: 4.5,
      floors: 1,
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.35,
        h: 0.56,
        head: 'segment',
        lights: [2,2],
        surround: 'lintel',
        trim: 'ece4cf',
        frame: 'ece4cf'
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.55, verge: 'board', trim: '9c2f2a', gableColor: 'e8dcc0' }
    },
    {
      of: { ring: [[-13,5.2],[-5.6,5.2],[-5.55,-6.7],[-13,-1.9]] },
      h: 3.9,
      floors: 1,
      face: {
        style: 'victorian',
        bay: 2.8,
        w: 1.3,
        h: 0.56,
        head: 'segment',
        lights: [2,2],
        surround: 'lintel',
        trim: 'ece4cf',
        frame: 'ece4cf'
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.5, verge: 'board', trim: '9c2f2a', gableColor: 'e8dcc0' }
    },
    {
      of: { ring: [[4.7,-5.9],[12.35,-5.95],[12.4,-10.8],[4.75,-10.9]] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.46 },
      base: { h: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3, slot: 'base', color: '8f8a82' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '9c2f2a',
      at: [[7.62,4.75,2.58,8.9,0.2,0.12],[7.62,6.5,2.58,5.4,0.18,0.12],[7.62,4.8,2.6,0.2,4.2,0.1],[5.3,4.8,2.6,0.16,1.9,0.1],[9.94,4.8,2.6,0.16,1.9,0.1],[-9.3,4.15,5.34,6.9,0.2,0.12],[-9.3,5.6,5.34,4,0.18,0.12],[-9.3,4.2,5.36,0.2,3,0.1],[-11,4.2,5.35,0.16,1.4,0.1],[-7.6,4.2,5.35,0.16,1.4,0.1]]
    },
    { t: 'finial', at: [7.62,9.35,3], h: 1.7, kind: 'spire', color: '9c2f2a' },
    { t: 'finial', at: [-9.3,7.45,5.6], h: 1.6, kind: 'spire', color: '9c2f2a' },
    { near: 1, t: 'finial', at: [7.66,9.35,-6.5], h: 1.4, kind: 'spire', color: '9c2f2a' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8f959a',
      faces: [[[-5.5,2.95,5.5],[12.6,2.95,5.5],[12.6,3.75,2.45],[-5.5,3.75,2.45]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9c2f2a',
      at: [[3.55,2.55,5.42,18.1,0.42,0.1],[-5.1,0,5.15,0.14,2.8,0.14],[-2.217,0,5.15,0.14,2.8,0.14],[0.667,0,5.15,0.14,2.8,0.14],[3.55,0,5.15,0.14,2.8,0.14],[6.433,0,5.15,0.14,2.8,0.14],[9.317,0,5.15,0.14,2.8,0.14],[12.2,0,5.15,0.14,2.8,0.14]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'ece4cf',
      at: [[-5.2,2.4,5.48,0.22,0.3,0.04],[-4.802,2.4,5.48,0.22,0.3,0.04],[-4.405,2.4,5.48,0.22,0.3,0.04],[-4.007,2.4,5.48,0.22,0.3,0.04],[-3.609,2.4,5.48,0.22,0.3,0.04],[-3.211,2.4,5.48,0.22,0.3,0.04],[-2.814,2.4,5.48,0.22,0.3,0.04],[-2.416,2.4,5.48,0.22,0.3,0.04],[-2.018,2.4,5.48,0.22,0.3,0.04],[-1.62,2.4,5.48,0.22,0.3,0.04],[-1.223,2.4,5.48,0.22,0.3,0.04],[-0.825,2.4,5.48,0.22,0.3,0.04],[-0.427,2.4,5.48,0.22,0.3,0.04],[-0.03,2.4,5.48,0.22,0.3,0.04],[0.368,2.4,5.48,0.22,0.3,0.04],[0.766,2.4,5.48,0.22,0.3,0.04],[1.164,2.4,5.48,0.22,0.3,0.04],[1.561,2.4,5.48,0.22,0.3,0.04],[1.959,2.4,5.48,0.22,0.3,0.04],[2.357,2.4,5.48,0.22,0.3,0.04],[2.755,2.4,5.48,0.22,0.3,0.04],[3.152,2.4,5.48,0.22,0.3,0.04],[3.55,2.4,5.48,0.22,0.3,0.04],[3.948,2.4,5.48,0.22,0.3,0.04],[4.345,2.4,5.48,0.22,0.3,0.04],[4.743,2.4,5.48,0.22,0.3,0.04],[5.141,2.4,5.48,0.22,0.3,0.04],[5.539,2.4,5.48,0.22,0.3,0.04],[5.936,2.4,5.48,0.22,0.3,0.04],[6.334,2.4,5.48,0.22,0.3,0.04],[6.732,2.4,5.48,0.22,0.3,0.04],[7.13,2.4,5.48,0.22,0.3,0.04],[7.527,2.4,5.48,0.22,0.3,0.04],[7.925,2.4,5.48,0.22,0.3,0.04],[8.323,2.4,5.48,0.22,0.3,0.04],[8.72,2.4,5.48,0.22,0.3,0.04],[9.118,2.4,5.48,0.22,0.3,0.04],[9.516,2.4,5.48,0.22,0.3,0.04],[9.914,2.4,5.48,0.22,0.3,0.04],[10.311,2.4,5.48,0.22,0.3,0.04],[10.709,2.4,5.48,0.22,0.3,0.04],[11.107,2.4,5.48,0.22,0.3,0.04],[11.505,2.4,5.48,0.22,0.3,0.04],[11.902,2.4,5.48,0.22,0.3,0.04],[12.3,2.4,5.48,0.22,0.3,0.04]]
    },
    { t: 'door', mass: 1, edge: 0, w: 1.7, h: 2.6, lights: [2,2], hood: false },
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 2.5, lights: [2,2] },
    { t: 'door', mass: 2, edge: 3, w: 1.5, h: 2.5, lights: [2,2] },
    { t: 'boxes', slot: 'trim', color: 'ece4cf', at: [[-9.3,3.12,5.34,3.8,0.5,0.12]] },
    { t: 'chimneys', at: [[-2,-1.8,8.2,1.2,0.8],[10.4,-3.2,10,1.1,0.8],[-7.2,-0.6,8.4,0.9,0.8]], color: 'a9503c' }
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
